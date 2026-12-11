// BestOW UI 토큰(packages/tokens)에서 가져온 색과 프로필 SVG 테마.
export const palette = {
  blue: { 50: '#eef4ff', 100: '#dbe6fe', 200: '#bfd3fe', 300: '#93b4fd', 400: '#6090fa', 500: '#3b6ff6', 600: '#2554eb', 700: '#1d42d8', 800: '#1e37af', 900: '#1e338a' },
  gray: { 50: '#f8f9fa', 100: '#f1f3f5', 200: '#e9ecef', 300: '#dee2e6', 400: '#ced4da', 500: '#adb5bd', 600: '#666e76', 700: '#495057', 800: '#343a40', 900: '#212529', 950: '#16181b' },
};

const fontSans = '-apple-system, BlinkMacSystemFont, &quot;Apple SD Gothic Neo&quot;, &quot;Malgun Gothic&quot;, &quot;Noto Sans KR&quot;, sans-serif';
const fontMono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

export const themes = {
  dark: {
    mode: 'dark', bg: '#1a1b27', panel: '#20223a', border: '#2a2e45', grid: '#2a2e45',
    text: '#e6e9f5', muted: '#a9b1d6', label: '#8b95c9', accent: palette.blue[300], accentSolid: palette.blue[600],
    line: palette.blue[500], point: '#ffffff', fontSans, fontMono,
  },
  light: {
    mode: 'light', bg: '#ffffff', panel: palette.gray[50], border: palette.gray[200], grid: palette.gray[200],
    text: palette.gray[900], muted: palette.gray[700], label: palette.gray[600], accent: palette.blue[700], accentSolid: palette.blue[600],
    line: palette.blue[600], point: palette.blue[700], fontSans, fontMono,
  },
};

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG 2.x 대비율 */
export function contrast(fg, bg) {
  const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}
