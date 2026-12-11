import { themes } from '../lib/theme.mjs';
import { svgDoc, escapeXml, wrapText } from '../lib/svg.mjs';

const lines = (arr, x, y0, lh, attrs) =>
  arr.map((l, i) => `<text x="${x}" y="${y0 + i * lh}" ${attrs}>${escapeXml(l)}</text>`).join('\n');

export function renderPost({ title, date, description = '' }, mode) {
  const t = themes[mode];
  const titleLines = wrapText(title, 232, 17, 2);
  const descLines = description ? wrapText(description, 232, 13, 3 - titleLines.length) : [];
  const descY = 66 + titleLines.length * 24 + 14;
  return svgDoc({
    width: 280, height: 180, theme: t,
    title: `블로그 글: ${title}`, desc: `${date} · ${description}`,
    body: `<text x="24" y="34" class="mono" font-size="11" letter-spacing="1.5" fill="${t.label}">POST · ${escapeXml(date)}</text>
${lines(titleLines, 24, 66, 24, `font-size="17" font-weight="700" fill="${t.text}"`)}
${lines(descLines, 24, descY, 19, `font-size="13" fill="${t.muted}"`)}
<text x="256" y="160" text-anchor="end" font-size="14" fill="${t.accent}">읽기 →</text>`,
  });
}
