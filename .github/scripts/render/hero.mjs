import { themes, palette } from '../lib/theme.mjs';
import { svgDoc } from '../lib/svg.mjs';

const SWATCHES = [900, 700, 500, 300, 100];
const SPACE = [4, 8, 12, 16, 24, 32];
const TYPE = [[12, 400], [16, 400], [20, 600], [30, 700], [36, 700]];

export function renderHero(mode) {
  const t = themes[mode];
  const sw = SWATCHES.map((k, i) => {
    // 500 은 흰 글자 4.38:1 로 AA 미달이라 검정 (4.8:1)
    const fg = k >= 700 ? '#ffffff' : k === 500 ? '#000000' : palette.blue[900];
    return `<g class="in" style="animation-delay:${0.15 + i * 0.12}s"><rect x="${40 + i * 64}" y="272" width="56" height="44" rx="6" fill="${palette.blue[k]}"/>
<text x="${46 + i * 64}" y="309" class="mono" font-size="10" fill="${fg}">${k}</text></g>`;
  }).join('\n');
  const sp = SPACE.map((v, i) => `<rect class="in" style="animation-delay:${0.8 + i * 0.08}s" x="${420 + i * 22}" y="${316 - v * 1.375}" width="10" height="${v * 1.375}" rx="2" fill="${t.line}"/>`).join('\n');
  let tx = 640;
  const ty = TYPE.map(([size, weight], i) => {
    const el = `<text x="${tx}" y="314" font-size="${size}" font-weight="${weight}" fill="${i === TYPE.length - 1 ? t.accent : t.text}">가</text>`;
    tx += size + 12;
    return el;
  }).join('\n');
  return svgDoc({
    width: 880, height: 340, theme: t,
    title: '한국 서비스를 위한 디자인 시스템을 만듭니다',
    desc: 'Jiwon Seok, 프론트엔드·접근성·디자인 시스템. BestOW UI 의 색(blue 900~100), 간격(4~32px), 글자 크기 토큰 견본.',
    style: `.in{animation:rise .6s ease-out both}@keyframes rise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`,
    body: `<rect x="40" y="38" width="6" height="6" rx="1" fill="${t.accentSolid}"/>
<text x="54" y="45" class="mono" font-size="12" letter-spacing="2" fill="${t.label}">BESTOW · PROFILE</text>
<text x="840" y="45" text-anchor="end" class="mono" font-size="12" letter-spacing="2" fill="${t.label}">v2026.12</text>
<text x="38" y="118" font-size="42" font-weight="700" letter-spacing="-1.5" fill="${t.text}">한국 서비스를 위한</text>
<text x="38" y="170" font-size="42" font-weight="700" letter-spacing="-1.5" fill="${t.text}"><tspan fill="${t.accent}">디자인 시스템</tspan>을 만듭니다.</text>
<text x="40" y="206" font-size="16" fill="${t.muted}">Jiwon Seok — Frontend · Accessibility · Design System</text>
<line x1="40" x2="840" y1="234" y2="234" stroke="${t.border}"/>
<text x="40" y="258" class="mono" font-size="11" letter-spacing="1.5" fill="${t.label}">COLOR / BLUE</text>
<text x="420" y="258" class="mono" font-size="11" letter-spacing="1.5" fill="${t.label}">SPACE</text>
<text x="640" y="258" class="mono" font-size="11" letter-spacing="1.5" fill="${t.label}">TYPE</text>
${sw}
${sp}
${ty}`,
  });
}
