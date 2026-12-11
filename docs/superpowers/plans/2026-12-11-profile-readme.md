# 프로필 README 리디자인 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** README 를 "디자인 시스템 스펙 시트" 형태로 바꾸고, 숫자·최근 글·활동 그래프를 Actions 에서 라이트/다크 SVG 로 생성한다.

**Architecture:** `.github/scripts/` 아래 외부 의존성 없는 Node 모듈. 공통 테마/SVG 유틸(lib) + 렌더 함수(render, 순수 함수: 데이터 → SVG 문자열) + 진입점 2개(정적 자산 빌드 `build-static.mjs`, 워크플로용 `generate.mjs`). 정적 SVG 는 로컬에서 생성해 `assets/` 에 커밋, 동적 SVG 는 워크플로가 `output` 브랜치로 배포.

**Tech Stack:** Node 22 (내장 fetch, `node:test`), GitHub Actions, `crazy-max/ghaction-github-pages@v4`

**Spec:** `docs/superpowers/specs/2026-12-11-profile-readme-design.md`

## Global Constraints

- 외부 npm 패키지 없음. 테스트는 `node --test .github/scripts/test/`.
- 모든 SVG: `role="img"`, `<title>` + `<desc>`, 라이트/다크 두 벌(`-light.svg`, `-dark.svg`).
- 폰트 스택 sans: `-apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif` / mono: `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`.
- 다크: bg `#1a1b27`, border `#2a2e45`, 강조 `#93b4fd`. 라이트: bg `#ffffff`, border `#e9ecef`, 강조 `#1d42d8`. 그 외 색은 BestOW UI `palette.blue`/`palette.gray`.
- 글자 대비 AA: 본문 4.5:1, 18.66px bold/24px 이상 3:1.
- 애니메이션은 SVG `<style>` 의 CSS 로만, `@media (prefers-reduced-motion: reduce)` 에서 `animation: none`.
- 패널 폭: 전체 폭 SVG 는 viewBox 너비 880, 3열 타일은 280.

## Review Focus

- 블로그 제목이 매우 길 때(40자 이상, 한·영 혼합) → 두 줄 안에서 `…` 로 잘리고 카드 밖으로 넘치지 않아야 한다. (Task 1 `wrapText` 테스트)
- 제목/설명에 `&`, `<`, `"` 가 들어있을 때 → SVG 가 깨지지 않아야 한다. (Task 1 `escapeXml`, Task 3 렌더 테스트)
- RSS 글이 3개 미만이거나 CDATA 로 감싸져 있을 때 → 있는 만큼만, CDATA 제거된 텍스트로. (Task 2)
- npm·GitHub·RSS 요청 하나가 실패할 때 → 그 항목만 이전 파일 유지, 나머지는 갱신, 프로세스 종료 코드 1. (Task 4)
- README 에 POSTS 마커가 없을 때 → README 를 건드리지 않고 오류. (Task 2 `replaceBetween`)

---

### Task 1: 공통 테마와 SVG 유틸

**Files:**
- Create: `.github/scripts/lib/theme.mjs`, `.github/scripts/lib/svg.mjs`
- Test: `.github/scripts/test/lib.test.mjs`

**Interfaces:**
- Produces:
  - `theme.mjs`: `export const themes: { light: Theme, dark: Theme }` — `Theme = { bg, panel, border, text, muted, label, accent, accentSolid, grid, fontSans, fontMono }`; `export const palette` (BestOW blue/gray 그대로); `export function contrast(fg: string, bg: string): number` (WCAG 상대 휘도 대비)
  - `svg.mjs`: `escapeXml(s: string): string`; `textWidth(s: string, fontSize: number): number` (한글·CJK 1.0em, 그 외 0.56em 추정); `wrapText(s: string, maxWidth: number, fontSize: number, maxLines: number): string[]` (넘치면 마지막 줄 끝 `…`); `svgDoc({ width, height, title, desc, theme, body, style? }): string` (`role="img"`, `aria-labelledby`, 배경 rect rx 12, reduced-motion 규칙 포함)

- [ ] **Step 1: 실패하는 테스트 작성**
  - `contrast('#ffffff','#000000')` ≈ 21 (소수 1자리)
  - 모든 테마에서 `contrast(text,bg) >= 4.5`, `contrast(muted,bg) >= 4.5`, `contrast(label,bg) >= 4.5`, `contrast(accent,bg) >= 4.5`
  - `escapeXml('a&b<"c">')` === `'a&amp;b&lt;&quot;c&quot;&gt;'`
  - `wrapText('짧은 제목', 300, 16, 2)` 는 `['짧은 제목']`
  - 60자 한글 제목, maxWidth 240, fontSize 16, maxLines 2 → 길이 2, 둘째 줄이 `…` 로 끝나고 각 줄 `textWidth <= 240`
  - `svgDoc(...)` 결과에 `role="img"`, `<title id=`, `<desc id=`, `prefers-reduced-motion` 포함
- [ ] **Step 2:** `node --test .github/scripts/test/` → 모듈 없음으로 FAIL
- [ ] **Step 3:** 두 모듈 구현 (색 값은 Global Constraints, 대비 미달이면 테스트가 잡도록 muted/label 을 조정)
- [ ] **Step 4:** 테스트 PASS
- [ ] **Step 5:** 커밋 `✨ 프로필 SVG 공통 테마·유틸`

### Task 2: RSS 파싱과 README 구간 교체

**Files:**
- Create: `.github/scripts/lib/rss.mjs`, `.github/scripts/lib/readme.mjs`
- Test: `.github/scripts/test/data.test.mjs`

**Interfaces:**
- Produces:
  - `parseRss(xml: string, limit = 3): Array<{ title, link, date: 'YYYY.MM.DD', description }>` — `<item>` 순서대로, CDATA·엔티티(`&amp; &lt; &gt; &quot; &apos; &#NN;`) 해제
  - `replaceBetween(text: string, startMarker: string, endMarker: string, content: string): string` — 마커 사이를 `\n{content}\n` 로 교체, 마커 없으면 `Error('marker not found')`
  - `postsMarkdown(posts): string` — 각 글을 `<a href="{link}"><picture>…post-{i}-dark/light.svg…<img alt="{title} — {date}" width="32%"></picture></a>` 로, `raw.githubusercontent.com/Dev-BestOW/Dev-BestOW/output/` 기준
- [ ] **Step 1: 실패하는 테스트**
  - 실제 블로그 형식 item 2개짜리 XML(하나는 `<![CDATA[A & B]]>` 제목) → 길이 2, 그 제목은 `'A & B'`, 다른 제목의 `&apos;` 는 `'` 로, `pubDate 'Thu, 10 Dec 2026 00:00:00 GMT'` → `'2026.12.10'`
  - `replaceBetween('a<!-- S -->x<!-- E -->b', '<!-- S -->','<!-- E -->','y')` === `'a<!-- S -->\ny\n<!-- E -->b'`
  - 마커 없음 → throws `/marker not found/`
  - `postsMarkdown` 결과에 링크 3개, `alt=` 에 제목 포함, 제목 속 `"` 가 `&quot;`
- [ ] **Step 2:** FAIL 확인
- [ ] **Step 3:** 구현 (정규식 기반 파서로 충분: 이 RSS 하나만 다룬다)
- [ ] **Step 4:** PASS
- [ ] **Step 5:** 커밋 `✨ RSS 파싱·README 구간 교체`

### Task 3: 렌더 함수 (stat · post · activity · hero · specimen)

**Files:**
- Create: `.github/scripts/render/stat.mjs`, `render/post.mjs`, `render/activity.mjs`, `render/hero.mjs`, `render/specimen.mjs`
- Modify: `.github/scripts/activity-graph.mjs` → 삭제 (렌더는 `render/activity.mjs`, 데이터는 Task 4)
- Test: `.github/scripts/test/render.test.mjs`

**Interfaces:**
- Consumes: Task 1 `themes`, `svgDoc`, `escapeXml`, `wrapText`
- Produces (모두 `(…, mode: 'light'|'dark') => string`):
  - `renderStat({ label, value, caption }, mode)` — 280×140, 모노 대문자 라벨, 값 36px bold, 캡션 muted
  - `renderPost({ title, date, description }, mode)` — 280×170, 라벨 `POST · {date}`, 제목 17px bold 최대 2줄, 설명 13px muted 최대 2줄
  - `renderActivity(days: Array<{date, contributionCount}>, mode)` — 880×300, 기존 그래프와 같은 구성(영역+선+점), 토큰 색, 제목 대신 라벨 `ACTIVITY · 최근 31일 · 기여 {total}회`
  - `renderHero(mode)` — 880×340: 라벨 `BESTOW · PROFILE` / `v2026.12`, 문구 두 줄 "한국 서비스를 위한" / "디자인 시스템을 만듭니다."(둘째 줄 "디자인 시스템" 강조색), 부제 `Jiwon Seok — Frontend · Accessibility · Design System`, 아래 3구역 COLOR(blue 900·700·500·300·100 스와치+이름), SPACE(4·8·12·16·24·32 막대), TYPE(가 xs·md·xl·3xl·4xl). 스와치 순차 fade-in 애니메이션
  - `renderSpecimen(kind: 'phone'|'agreement'|'button', mode)` — 280×150, 라벨=컴포넌트 이름, phone: 포커스 링 숨쉬기 애니메이션 + `010-1234-5678`, agreement: 체크된 "전체 동의" + 빈 "(선택) 마케팅 수신", button: primary solid `#2554eb` 위 흰 글자 "인증번호 받기"
- [ ] **Step 1: 실패하는 테스트** — 각 렌더 함수 × 두 모드:
  - 결과가 `<svg` 로 시작, `</svg>` 로 끝남, `role="img"` 포함
  - `renderPost({ title: 'A & <B>', … })` 결과에 `A &amp; &lt;B&gt;` 포함, 이스케이프 안 된 `<B>` 없음
  - 60자 제목 post 결과에 `…` 포함
  - `renderActivity` 31일 입력 → `<circle` 31개, 전부 0이어도 NaN 없음(`/NaN/` 불일치)
  - 다크/라이트 결과가 서로 다름(배경색 문자열로 확인)
- [ ] **Step 2:** FAIL 확인
- [ ] **Step 3:** 구현
- [ ] **Step 4:** PASS
- [ ] **Step 5:** 커밋 `✨ 프로필 SVG 렌더러`

### Task 4: 진입점 — 정적 자산 빌드와 워크플로 생성

**Files:**
- Create: `.github/scripts/build-static.mjs`, `.github/scripts/generate.mjs`
- Create (생성물, 커밋): `assets/hero-{light,dark}.svg`, `assets/specimen-{phone,agreement,button}-{light,dark}.svg`
- Test: `.github/scripts/test/generate.test.mjs`

**Interfaces:**
- Consumes: Task 2·3 전부
- Produces:
  - `build-static.mjs`: 실행 시 `assets/` 에 정적 SVG 8개 기록
  - `generate.mjs`: `export async function generate({ outDir, prevDir, readmePath, fetchImpl, token }): Promise<{ failed: string[] }>`; CLI 로 실행 시 `outDir=dist`, `prevDir=prev`, `readmePath=README.md`, `failed.length` 면 `process.exitCode = 1`
  - 작업 단위(각각 독립 실패 처리): `components`(GitHub contents API 디렉터리 수), `version`(npm latest), `downloads`(npm last-month), `posts`(RSS → post 1..3 + README 구간), `activity`(GraphQL, 기존 쿼리). 실패한 단위의 파일은 `prevDir` 에서 `outDir` 로 복사(없으면 생략). `posts` 실패 시 README 는 건드리지 않음
  - stat 문구: components → `{label:'COMPONENTS', value:'64', caption:'한국 전용 입력 포함'}`, downloads → `{label:'DOWNLOADS · 30D', value:'539', caption:'@bestow-ui/react'}`, version → `{label:'LATEST', value:'v2.2.0', caption:'npm 배포 버전'}` (값은 데이터, 천 단위 쉼표)
- [ ] **Step 1: 실패하는 테스트** (`fetchImpl` 가짜 주입, 임시 디렉터리)
  - 모든 요청 성공 → `outDir` 에 stat 6·post 6·activity 2 = 14개 파일, `failed` 빈 배열, README 구간에 새 링크
  - npm downloads 요청만 500 → `failed` = `['downloads']`, `prevDir` 의 `stat-downloads-*.svg` 가 그대로 복사됨, 나머지 갱신
  - RSS 실패 → README 내용 변경 없음
- [ ] **Step 2:** FAIL 확인
- [ ] **Step 3:** 구현
- [ ] **Step 4:** PASS, 그리고 `node .github/scripts/build-static.mjs` 로 assets 생성, `GITHUB_TOKEN=$(gh auth token) node .github/scripts/generate.mjs` 를 스크래치 README 복사본으로 실제 실행해 14개 생성 확인
- [ ] **Step 5:** 커밋 `✨ 프로필 정적 자산·생성 스크립트`

### Task 5: README·보관·워크플로

**Files:**
- Move: `README.md` → `archive/README-2026-12.md` (맨 위 `<!-- 2026-12-11 리디자인 전 README 보관 -->`)
- Create: `README.md`
- Rename/Modify: `.github/workflows/snake.yml` → `.github/workflows/profile.yml`

**Interfaces:**
- Consumes: Task 4 파일 이름, Task 2 마커 `<!-- POSTS:START -->` / `<!-- POSTS:END -->`

- [ ] **Step 1:** README 작성 — 스펙의 페이지 구성 순서. 이미지 전부 `<picture>` 로 라이트/다크, 링크: hero → `https://bestow-ui.com`, stat components/version → npm 패키지, downloads → npm 패키지, specimen → `https://bestow-ui.com/components/phone-number-input`(존재 확인 후, 없으면 `https://bestow-ui.com`)… , 활동 → 프로필. 01 원칙은 3열 표(제목 굵게 + 한 문장), 05 는 모노 코드 한 줄 스택 + 블로그·문서·npm 링크. POSTS 구간은 Task 4 실행 결과로 채움. alt 는 내용 설명형("컴포넌트 64개, 한국 전용 입력 포함" 등)
- [ ] **Step 2:** 워크플로 — 이름 `Profile`, 같은 트리거(12시간·수동·main push), 단계: checkout → `output` 브랜치를 `prev/` 로 checkout(`continue-on-error`) → setup-node 22 → `node --test .github/scripts/test/` → `node .github/scripts/generate.mjs`(id: gen, `continue-on-error: true`) → README 변경 시 커밋·푸시(`github-actions[bot]`, 메시지 `📝 최근 글 갱신`) → `ghaction-github-pages` 로 `dist` 배포 → gen 실패면 마지막에 `exit 1`. snake 단계 제거, `permissions: contents: write`
- [ ] **Step 3:** 로컬 확인 — 미리보기 HTML(스크래치)에 README 를 `gh api /markdown` 으로 렌더하고 이미지 경로를 로컬 파일로 바꿔 830px·380px, 라이트/다크 스크린샷. 깨진 이미지·넘치는 글자 없음
- [ ] **Step 4:** 커밋 `💄 프로필 README 스펙 시트로 리디자인` → 푸시(사용자 승인 받은 상태) → 워크플로 성공, `output` 의 14개 파일 200, 실제 프로필 라이트/다크 스크린샷을 사용자에게 보여줌
