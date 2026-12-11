// 고정 SVG(헤더·컴포넌트 견본)를 assets/ 에 만든다. 디자인을 바꾼 뒤 로컬에서 실행하고 커밋한다.
// 사용법: node .github/scripts/build-static.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import { renderHero } from './render/hero.mjs';
import { renderSpecimen } from './render/specimen.mjs';

await mkdir('assets', { recursive: true });
for (const m of ['light', 'dark']) {
  await writeFile(`assets/hero-${m}.svg`, renderHero(m));
  for (const k of ['phone', 'agreement', 'button']) await writeFile(`assets/specimen-${k}-${m}.svg`, renderSpecimen(k, m));
}
console.log('assets/ 에 8개 생성');
