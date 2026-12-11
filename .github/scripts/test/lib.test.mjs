import { test } from 'node:test';
import assert from 'node:assert/strict';
import { themes, contrast } from '../lib/theme.mjs';
import { escapeXml, textWidth, wrapText, svgDoc } from '../lib/svg.mjs';

test('contrast: 흰색과 검정은 21:1', () => {
  assert.equal(Math.round(contrast('#ffffff', '#000000') * 10) / 10, 21);
});

for (const [mode, t] of Object.entries(themes)) {
  test(`${mode} 테마의 글자 색은 모두 배경 대비 AA(4.5:1) 이상`, () => {
    for (const key of ['text', 'muted', 'label', 'accent']) {
      for (const bg of [t.bg, t.panel]) {
        const c = contrast(t[key], bg);
        assert.ok(c >= 4.5, `${mode}.${key} on ${bg} = ${c.toFixed(2)}`);
      }
    }
  });
}

test('escapeXml 은 & < > " 를 엔티티로 바꾼다', () => {
  assert.equal(escapeXml('a&b<"c">'), 'a&amp;b&lt;&quot;c&quot;&gt;');
});

test('wrapText: 짧은 제목은 한 줄 그대로', () => {
  assert.deepEqual(wrapText('짧은 제목', 300, 16, 2), ['짧은 제목']);
});

test('wrapText: 긴 한글 제목은 두 줄로 자르고 … 로 끝난다', () => {
  const long = '가나다라마바사아자차카타파하'.repeat(5).slice(0, 60);
  const lines = wrapText(long, 240, 16, 2);
  assert.equal(lines.length, 2);
  assert.ok(lines[1].endsWith('…'));
  for (const l of lines) assert.ok(textWidth(l, 16) <= 240, `${l} = ${textWidth(l, 16)}`);
});

test('wrapText: 한·영 혼합 긴 제목도 폭 안에 들어간다', () => {
  const mixed = 'E2E 테스트 간헐 실패 — hydration 전 클릭과 애니메이션, 그리고 WebKit 에서만 생기는 문제';
  const lines = wrapText(mixed, 240, 17, 2);
  assert.ok(lines.length <= 2);
  for (const l of lines) assert.ok(textWidth(l, 17) <= 240);
});

test('svgDoc 은 접근 가능한 SVG 문서를 만든다', () => {
  const s = svgDoc({ width: 100, height: 50, title: '제목', desc: '설명', theme: themes.dark, body: '<g/>' });
  assert.ok(s.startsWith('<svg'));
  assert.match(s, /role="img"/);
  assert.match(s, /<title id="/);
  assert.match(s, /<desc id="/);
  assert.match(s, /prefers-reduced-motion/);
});

test('textWidth: 굵은 영문 대문자는 넉넉하게 잡는다 (W 20개가 280px 카드를 넘친다고 판단)', () => {
  assert.ok(textWidth('W'.repeat(20), 17) > 280);
  const lines = wrapText('WWWWWWWWWWWWWWWWWWWW MMMMMMMMMMMMMMMMMMMM', 232, 17, 2);
  for (const l of lines) assert.ok(textWidth(l, 17) <= 232);
});
