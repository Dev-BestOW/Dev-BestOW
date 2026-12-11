import { themes } from '../lib/theme.mjs';
import { svgDoc, escapeXml } from '../lib/svg.mjs';

export function renderStat({ label, value, caption }, mode) {
  const t = themes[mode];
  return svgDoc({
    width: 280, height: 140, theme: t,
    title: `${label}: ${value}`, desc: caption,
    body: `<rect x="24" y="27" width="6" height="6" rx="1" fill="${t.accentSolid}"/>
<text x="38" y="34" class="mono" font-size="11" letter-spacing="1.5" fill="${t.label}">${escapeXml(label)}</text>
<text x="22" y="88" font-size="40" font-weight="700" letter-spacing="-1" fill="${t.text}">${escapeXml(value)}</text>
<text x="24" y="116" font-size="13" fill="${t.muted}">${escapeXml(caption)}</text>`,
  });
}
