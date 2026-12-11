import { themes } from '../lib/theme.mjs';
import { svgDoc } from '../lib/svg.mjs';

export function renderActivity(days, mode) {
  const t = themes[mode];
  const W = 880, H = 300;
  const pad = { top: 64, right: 32, bottom: 44, left: 56 };
  const cw = W - pad.left - pad.right, ch = H - pad.top - pad.bottom;
  const max = Math.max(4, ...days.map((d) => d.contributionCount));
  const top = Math.ceil(max / 4) * 4;
  const x = (i) => pad.left + (cw * i) / Math.max(1, days.length - 1);
  const y = (v) => pad.top + ch - (ch * v) / top;
  const pts = days.map((d, i) => [x(i).toFixed(1), y(d.contributionCount).toFixed(1)]);
  const line = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px},${py}`).join(' ');
  const base = y(0).toFixed(1);
  const total = days.reduce((s, d) => s + d.contributionCount, 0);
  const first = days[0]?.date ?? '', last = days.at(-1)?.date ?? '';
  const grid = [0, 1, 2, 3, 4].map((k) => {
    const v = (top / 4) * k, gy = y(v).toFixed(1);
    return `<line x1="${pad.left}" x2="${W - pad.right}" y1="${gy}" y2="${gy}" stroke="${t.grid}" stroke-dasharray="3 5"/>
<text x="${pad.left - 12}" y="${Number(gy) + 4}" text-anchor="end" class="mono" font-size="11" fill="${t.label}">${v}</text>`;
  }).join('\n');
  const xl = days.map((d, i) => (i % 5 === 0 || i === days.length - 1)
    ? `<text x="${x(i).toFixed(1)}" y="${H - 18}" text-anchor="middle" class="mono" font-size="11" fill="${t.label}">${Number(d.date.slice(8))}</text>` : '').join('');
  const dots = pts.map(([px, py], i) => `<circle cx="${px}" cy="${py}" r="3.5" fill="${t.point}" stroke="${t.bg}" stroke-width="1.5"><title>${days[i].date}: ${days[i].contributionCount}</title></circle>`).join('');
  return svgDoc({
    width: W, height: H, theme: t,
    title: `최근 31일 기여 그래프, 총 ${total}회`, desc: `${first} 부터 ${last} 까지 하루 기여 수 선 그래프`,
    body: `<defs><linearGradient id="ag-${mode}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.line}" stop-opacity=".35"/><stop offset="1" stop-color="${t.line}" stop-opacity="0"/></linearGradient></defs>
<rect x="32" y="27" width="6" height="6" rx="1" fill="${t.accentSolid}"/>
<text x="46" y="34" class="mono" font-size="11" letter-spacing="1.5" fill="${t.label}">ACTIVITY · 최근 31일</text>
<text x="${W - 32}" y="36" text-anchor="end" font-size="14" fill="${t.muted}">기여 <tspan font-weight="700" fill="${t.text}">${total}</tspan>회</text>
${grid}
${xl}
<path d="${line} L${pts.at(-1)?.[0] ?? pad.left},${base} L${pts[0]?.[0] ?? pad.left},${base} Z" fill="url(#ag-${mode})"/>
<path d="${line}" fill="none" stroke="${t.line}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
${dots}`,
  });
}
