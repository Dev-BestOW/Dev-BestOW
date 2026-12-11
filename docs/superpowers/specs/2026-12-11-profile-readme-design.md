# GitHub 프로필 README 리디자인 — "디자인 시스템 스펙 시트"

## 왜

지금 README 는 capsule-render 헤더, typing-svg, 뱃지 나열로 흔한 템플릿처럼 보이고 "나만의 인상"이 없다.
프로필을 보러 오는 사람은 **채용 담당자·동료 개발자**(제품 사용자가 아니라 "나"를 보러 온 사람)다.
첫 화면 3초 안에 "한국 서비스를 위한 디자인 시스템을 만드는 사람"이 읽혀야 한다.

## 목표 / 비목표 / 실패 조건

- 목표: 디자인 시스템 문서처럼 정돈된 인상(그리드·여백·타이포 위계·BestOW UI 토큰 색), 라이트/다크 모두 자연스럽게, 활동량(숫자·최근 글·기여 그래프)이 자동으로 최신 상태.
- 비목표: bestow-ui 설치 안내·제품 문서 역할, 방문자 수 카운터.
- 실패 조건: 외부 이미지 서비스가 꺼지면 깨지는 구조, 접근성 원칙을 말하면서 alt·대비가 부족한 README, 모바일 폭에서 글자가 읽을 수 없게 작아지는 것.

## 제약

- README 에는 CSS·JS 를 쓸 수 없다. 마크다운, GitHub 가 허용하는 일부 HTML, `<img>` 로 띄운 SVG 만.
- `<img>` 안의 SVG 는 웹폰트를 못 불러온다 → 시스템 폰트 스택(`-apple-system, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif`), 모노는 `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`. 보는 OS 마다 글꼴이 조금 다르다는 걸 감안해 텍스트 폭에 여유를 둔다.
- `<img>` 안의 SVG 속 링크는 클릭되지 않는다 → 클릭이 필요한 단위마다 이미지를 나누고 `<a>` 로 감싼다.
- 라이트/다크는 `<picture><source media="(prefers-color-scheme: dark)">` 로 나눈다.
- 바뀌는 데이터는 외부 서비스 없이 GitHub Actions 에서 생성한다.
- 애니메이션은 SVG 안 CSS 로 은은하게, `@media (prefers-reduced-motion: reduce)` 에서 끈다.
- 모든 이미지에 의미 있는 alt, SVG 에 `<title>`/`<desc>`, 글자 대비 WCAG AA(본문 4.5:1, 큰 글자 3:1) 이상.
- 한국어 위주, 영어는 라벨(모노 대문자)처럼 꼭 필요한 곳에만.

## 접근 방식 (검토한 것)

| 방향 | 장점 | 단점 |
| --- | --- | --- |
| A. 미니멀 문서형 (토큰 스펙 시트 헤더 + 번호 라벨 섹션) | 목표 인상에 가장 맞음, 정돈됨 | 개성 절제, 활동량이 안 보임 |
| B. 터미널·코드형 (자기소개를 토큰 파일로) | 동료 개발자에게 재치 있음 | 개발자 README 에서 흔한 형식 → "템플릿 같다" 문제 재발 |
| C. 카드 대시보드형 (벤토 그리드) | 첫 화면 정보량 최대 | 타일마다 생성물이 많아 관리 부담 큼 |

**선택: A 를 뼈대로, C 의 숫자 타일·최근 글 카드를 한 줄씩 섞는다.** (사용자 결정, 2026-12-11)

## 페이지 구성 (위에서 아래로)

```
┌───────────────────────────────────────────────┐
│ BESTOW · PROFILE                    v2026.12  │  hero (정적 SVG, 라이트/다크)
│ 한국 서비스를 위한                              │
│ 디자인 시스템을 만듭니다.                       │
│ Jiwon Seok — Frontend · Accessibility · DS     │
│ COLOR ■■■■■   SPACE ▁▂▃▅▇   TYPE 가가가가       │
└───────────────────────────────────────────────┘
[ 64 컴포넌트 ] [ 539 월 다운로드 ] [ v2.2.0 ]       stats (생성 SVG ×3, 각 링크)
01 — 원칙        3열 표 (텍스트)
02 — 컴포넌트 표본 · 64개 중                       specimen (정적 SVG ×3, 각 문서 링크)
   [PhoneNumberInput] [AgreementGroup] [Button]
03 — 최근 글     [글 카드] [글 카드] [글 카드]     posts (생성 SVG ×3, 각 글 링크)
04 — 활동        기여 그래프 (생성 SVG, 토큰 색으로 재스타일)
05 — 도구 · 연락  모노 텍스트 한 줄 + 링크 (블로그·문서·npm)
```

- 원칙(01)·도구·연락(05)은 **진짜 텍스트**로 둔다. 검색·복사·스크린리더에 그대로 읽히고, "접근성을 말하는 사람"의 README 답게.
- 섹션 제목은 `## 01 — 원칙` 형태의 실제 마크다운 제목(앵커·목차 유지). 이모지 헤더는 쓰지 않는다.

## 시각 규칙 (BestOW UI 토큰에서 가져옴)

- 색: `palette.blue` 50~900, `palette.gray` 50~950. 다크 배경 `#1a1b27`(기존 그래프와 동일), 패널 테두리 `#2a2e45`. 라이트 배경 `#ffffff`, 테두리 `gray.200`.
- 강조 텍스트: 다크 `blue.300 #93b4fd`, 라이트 `blue.700 #1d42d8` (토큰 문서의 `primary.text` 와 같은 선택).
- 라벨: 모노 11~12px, 자간 넓게, 대문자. 다크 `#8b95c9` 이상 밝기로 AA 확인.
- 간격: 4·8·12·16·24·32 (space 토큰), 모서리: 8(입력·버튼), 12(패널).
- 헤더 토큰 시각화는 실제 토큰 값(blue 900/700/500/300/100, space 1~8, fontSize xs~4xl)을 그대로 쓴다.
- 애니메이션(헤더만, 은은하게): 스와치가 순서대로 나타나고, 표본의 PhoneNumberInput 포커스 링이 천천히 숨쉬듯. reduced-motion 이면 정지 상태.

## 생성물과 위치

- `main` 브랜치(정적, 손으로 만든 SVG): `assets/hero-{light,dark}.svg`, `assets/specimen-{phone,agreement,button}-{light,dark}.svg`
- `output` 브랜치(Actions 가 12시간마다 생성, 기존 snake 와 같은 방식): `activity-graph-{light,dark}.svg`, `stat-{components,downloads,version}-{light,dark}.svg`, `post-{1,2,3}-{light,dark}.svg`
- 데이터 출처:
  - 컴포넌트 수: GitHub API `repos/Dev-BestOW/BestOW-UI/contents/packages/react/src/components` 의 디렉터리 수 (공개 저장소, 현재 64)
  - 버전: `registry.npmjs.org/@bestow-ui/react/latest`
  - 월 다운로드: `api.npmjs.org/downloads/point/last-month/@bestow-ui/react`
  - 최근 글: `https://jiwon-seok.com/rss.xml` 상위 3개 (제목·날짜·설명 한 줄)
- 최근 글 링크는 글이 바뀔 때마다 달라지므로, 워크플로가 README 의 `<!-- POSTS:START -->` ~ `<!-- POSTS:END -->` 구간을 다시 써서 main 에 커밋한다(바뀐 게 있을 때만). `GITHUB_TOKEN` 으로 한 푸시는 워크플로를 다시 트리거하지 않는다.
- 스크립트: `.github/scripts/` 아래 Node 20+ 기본 기능만(외부 패키지 없음). 공통 테마(색·폰트)는 한 파일에서 가져다 쓴다.
- 데이터 가져오기 실패 시: 해당 SVG 는 이전 값을 유지해야 한다 → 생성 전에 output 브랜치의 기존 파일을 내려받아 두고, 실패한 항목만 그대로 둔다. 워크플로 자체는 실패로 표시해 알 수 있게 한다.

## 없애는 것

capsule-render 헤더·푸터, typing-svg, shields 뱃지(기술 스택·npm), komarev 조회수 배지, snake 애니메이션.
snake 는 "템플릿 같은" 인상의 대표 요소라 뺀다(제안 — 원하면 04 활동 섹션 아래 유지). 기술 스택은 05 의 텍스트 한 줄로 대체.

## 보관

기존 README 는 지우지 않고 `archive/README-2026-12.md` 로 옮겨 둔다(사용자 요청). 내용은 그대로, 맨 위에 보관 날짜 한 줄만 주석으로.

## 확인 방법

1. 로컬: 모든 SVG 를 라이트/다크로 렌더링해 GitHub 프로필 폭(약 830px)과 모바일 폭(약 380px)에서 미리보기 페이지로 확인, 스크린샷을 사용자에게 보여준다.
2. 글자 대비는 스크립트로 계산해 AA 미만이 없는지 확인.
3. 푸시 후 워크플로 성공, `output` 브랜치 생성물 200 응답, 실제 프로필 페이지를 라이트/다크로 확인.

## 빌더에게 맡기는 것

- SVG 세부 레이아웃(정확한 좌표·폰트 크기), 숫자 타일 문구 다듬기, 글 카드에서 제목이 길 때 말줄임 규칙(두 줄까지, 넘으면 …).
- 표본 SVG 의 세부 모양은 bestow-ui 실제 컴포넌트(문서 사이트) 모습을 참고해 맞춘다.
