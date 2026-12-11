import { escapeXml } from './svg.mjs';

export const OUTPUT_BASE = 'https://raw.githubusercontent.com/Dev-BestOW/Dev-BestOW/output';
export const POSTS_START = '<!-- POSTS:START -->';
export const POSTS_END = '<!-- POSTS:END -->';

export function replaceBetween(text, startMarker, endMarker, content) {
  const s = text.indexOf(startMarker);
  const e = text.indexOf(endMarker, s + startMarker.length);
  if (s < 0 || e < 0) throw new Error('marker not found');
  return `${text.slice(0, s + startMarker.length)}\n${content}\n${text.slice(e)}`;
}

/** 라이트/다크 <picture> 를 링크로 감싼 마크업 */
export const pictureLink = ({ href, name, alt, width }) =>
  `<a href="${escapeXml(href)}"><picture><source media="(prefers-color-scheme: dark)" srcset="${name}-dark.svg" /><img src="${name}-light.svg" alt="${escapeXml(alt)}" width="${width}" /></picture></a>`;

export const postsMarkdown = (posts) =>
  posts
    .map((p, i) => pictureLink({ href: p.link, name: `${OUTPUT_BASE}/post-${i + 1}`, alt: `${p.title} — ${p.date}`, width: '32%' }))
    .join('\n');
