export const escapeXml = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const isWide = (ch) => /[ᄀ-ᇿ　-鿿가-힯＀-￯—…]/.test(ch);

/** 시스템 폰트 기준 대략적인 글자 폭(px). 한글·CJK 1em, 굵은 영문 대문자 넉넉히, 그 외 0.56em */
const em = (ch) => (isWide(ch) ? 1 : ch === ' ' ? 0.3 : /[WM]/.test(ch) ? 0.95 : /[A-Z0-9]/.test(ch) ? 0.72 : 0.56);
export const textWidth = (s, fontSize) => [...s].reduce((w, ch) => w + em(ch) * fontSize, 0);

/** 폭 안에서 줄바꿈하고, maxLines 를 넘으면 마지막 줄을 … 로 끝낸다 */
export function wrapText(s, maxWidth, fontSize, maxLines) {
  const words = s.trim().split(/\s+/);
  const lines = [];
  let cur = '';
  const pushWord = (w) => {
    const next = cur ? `${cur} ${w}` : w;
    if (textWidth(next, fontSize) <= maxWidth) { cur = next; return; }
    if (cur) { lines.push(cur); cur = ''; }
    // 단어 하나가 폭보다 길면 글자 단위로 자른다
    for (const ch of w) {
      if (textWidth(cur + ch, fontSize) > maxWidth) { lines.push(cur); cur = ''; }
      cur += ch;
    }
  };
  words.forEach(pushWord);
  if (cur) lines.push(cur);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last && textWidth(`${last}…`, fontSize) > maxWidth) last = [...last].slice(0, -1).join('');
  kept[maxLines - 1] = `${last.trimEnd()}…`;
  return kept;
}

let seq = 0;
/** role="img" + title/desc, 배경, reduced-motion 규칙을 갖춘 SVG 문서 */
export function svgDoc({ width, height, title, desc, theme, body, style = '' }) {
  const id = `s${(seq++).toString(36)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${id}t ${id}d">
<title id="${id}t">${escapeXml(title)}</title>
<desc id="${id}d">${escapeXml(desc)}</desc>
<style>
text{font-family:${theme.fontSans}}
.mono{font-family:${theme.fontMono}}
${style}
@media (prefers-reduced-motion: reduce){*{animation:none!important}}
</style>
<rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="12" fill="${theme.bg}" stroke="${theme.border}"/>
${body}
</svg>
`;
}
