import { test } from 'node:test';
import assert from 'node:assert/strict';
import { themes } from '../lib/theme.mjs';
import { renderStat } from '../render/stat.mjs';
import { renderPost } from '../render/post.mjs';
import { renderActivity } from '../render/activity.mjs';
import { renderHero } from '../render/hero.mjs';
import { renderSpecimen } from '../render/specimen.mjs';

const days = Array.from({ length: 31 }, (_, i) => ({ date: `2026-11-${String(i + 1).padStart(2, '0')}`, contributionCount: i % 7 }));
const post = { title: '전화번호 입력칸, 왜 어려울까', date: '2026.12.08', description: '하이픈 자동 입력과 붙여넣기.' };

const cases = {
  stat: (m) => renderStat({ label: 'COMPONENTS', value: '64', caption: '한국 전용 입력 포함' }, m),
  post: (m) => renderPost(post, m),
  activity: (m) => renderActivity(days, m),
  hero: (m) => renderHero(m),
  'specimen-phone': (m) => renderSpecimen('phone', m),
  'specimen-agreement': (m) => renderSpecimen('agreement', m),
  'specimen-button': (m) => renderSpecimen('button', m),
};

for (const [name, render] of Object.entries(cases)) {
  test(`${name}: 라이트/다크 모두 접근 가능한 SVG, 서로 다른 배경`, () => {
    const light = render('light');
    const dark = render('dark');
    for (const s of [light, dark]) {
      assert.ok(s.startsWith('<svg'));
      assert.ok(s.trimEnd().endsWith('</svg>'));
      assert.match(s, /role="img"/);
      assert.doesNotMatch(s, /NaN|undefined/);
    }
    assert.ok(light.includes(themes.light.bg));
    assert.ok(dark.includes(themes.dark.bg));
  });
}

test('post: 특수 문자는 이스케이프된다', () => {
  const s = renderPost({ title: 'A & <B>', date: '2026.12.01', description: '"설명"' }, 'dark');
  assert.match(s, /A &amp; &lt;B&gt;/);
  assert.doesNotMatch(s, /<B>/);
});

test('post: 아주 긴 제목은 … 로 잘린다', () => {
  const s = renderPost({ ...post, title: '가나다라마바사아자차카타파하'.repeat(5) }, 'light');
  assert.match(s, /…/);
});

test('activity: 날마다 점 하나, 모두 0 이어도 숫자가 깨지지 않는다', () => {
  assert.equal((renderActivity(days, 'dark').match(/<circle/g) ?? []).length, 31);
  const zeros = renderActivity(days.map((d) => ({ ...d, contributionCount: 0 })), 'light');
  assert.doesNotMatch(zeros, /NaN|Infinity/);
});

test('hero: 핵심 문구와 토큰 값이 들어 있다', () => {
  const s = renderHero('dark');
  assert.match(s, /디자인 시스템/);
  assert.match(s, /#1d42d8/);
  assert.match(s, /#3b6ff6/);
});

test('post: 제목이 두 줄이면 설명은 한 줄만 (읽기 → 와 겹치지 않게)', () => {
  const long = { title: 'E2E 테스트 간헐 실패 — hydration 전 클릭과 애니메이션', date: '2026.12.10', description: 'CI WebKit 에서만 가끔 깨지던 Playwright 사례 세 가지를 CPU 30배 스로틀로 재현하고 고친 기록입니다.' };
  assert.equal(renderPost(long, 'dark').match(/font-size="13"/g).length, 1);
  assert.equal(renderPost({ ...long, title: '짧은 제목' }, 'dark').match(/font-size="13"/g).length, 2);
});

test('hero: 스와치 위 숫자 라벨은 모두 AA(4.5:1) 이상', async () => {
  const { contrast } = await import('../lib/theme.mjs');
  const s = renderHero('light');
  const pairs = [...s.matchAll(/fill="(#[0-9a-f]{6})"\/>\s*<text[^>]*fill="(#[0-9a-f]{6})">(\d00)</g)];
  assert.equal(pairs.length, 5);
  for (const [, bg, fg, k] of pairs) assert.ok(contrast(fg, bg) >= 4.5, `${k}: ${contrast(fg, bg).toFixed(2)}`);
});
