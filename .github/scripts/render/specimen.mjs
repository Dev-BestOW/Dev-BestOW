import { themes, palette, contrast } from '../lib/theme.mjs';
import { svgDoc } from '../lib/svg.mjs';

const head = (t, name) => `<text x="24" y="34" class="mono" font-size="11" letter-spacing="1.5" fill="${t.label}">${name}</text>`;
const check = (x, y) => `<path d="M${x + 4.5} ${y + 9.5} l3 3 l6 -7" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;

const KINDS = {
  phone: (t) => ({
    name: 'PhoneNumberInput',
    desc: '전화번호 입력칸 견본. 포커스된 상태로 010-1234-5678 이 입력되어 있다.',
    style: `.ring{animation:breathe 2.8s ease-in-out infinite}@keyframes breathe{50%{opacity:.25}}.caret{animation:blink 1.1s steps(1) infinite}@keyframes blink{50%{opacity:0}}`,
    body: `<rect class="ring" x="21" y="51" width="238" height="50" rx="10" fill="none" stroke="${t.mode === 'dark' ? palette.blue[400] : palette.blue[500]}" stroke-opacity=".55" stroke-width="3"/>
<rect x="24" y="54" width="232" height="44" rx="8" fill="${t.panel}" stroke="${t.accentSolid}" stroke-width="1.5"/>
<text x="40" y="82" class="mono" font-size="15" fill="${t.text}">010-1234-5678</text>
<rect class="caret" x="163" y="66" width="1.5" height="20" fill="${t.accent}"/>
<text x="24" y="126" font-size="12" fill="${t.muted}">숫자만 쳐도 하이픈이 자동으로</text>`,
  }),
  agreement: (t) => ({
    name: 'AgreementGroup',
    desc: '약관 동의 견본. 전체 동의는 체크되어 있고, 선택 항목인 마케팅 수신은 체크되지 않았다.',
    body: `<rect x="24" y="56" width="20" height="20" rx="5" fill="${t.accentSolid}"/>${check(24, 56)}
<text x="54" y="72" font-size="15" font-weight="700" fill="${t.text}">필수 약관 전체 동의</text>
<line x1="24" x2="256" y1="92" y2="92" stroke="${t.border}"/>
<rect x="25" y="106" width="18" height="18" rx="5" fill="none" stroke="${t.label}" stroke-width="1.5"/>
<text x="54" y="120" font-size="14" fill="${t.muted}">(선택) 마케팅 정보 수신</text>`,
  }),
  button: (t) => {
    const ratio = contrast('#ffffff', t.accentSolid).toFixed(1);
    return {
      name: 'Button',
      desc: `버튼 견본. 파란 기본 버튼 "인증번호 받기"(흰 글자 대비 ${ratio}:1)와 테두리만 있는 "취소" 버튼.`,
      body: `<rect x="24" y="54" width="132" height="44" rx="8" fill="${t.accentSolid}"/>
<text x="90" y="81" text-anchor="middle" font-size="15" font-weight="700" fill="#ffffff">인증번호 받기</text>
<rect x="166.5" y="54.5" width="71" height="43" rx="8" fill="none" stroke="${t.label}"/>
<text x="202" y="81" text-anchor="middle" font-size="15" fill="${t.text}">취소</text>
<text x="24" y="126" class="mono" font-size="11" fill="${t.muted}">primary.solid · 대비 ${ratio}:1</text>`,
    };
  },
};

export function renderSpecimen(kind, mode) {
  const t = themes[mode];
  const k = KINDS[kind](t);
  return svgDoc({
    width: 280, height: 150, theme: t, title: `${k.name} 컴포넌트`, desc: k.desc, style: k.style ?? '',
    body: `${head(t, k.name)}\n${k.body}`,
  });
}
