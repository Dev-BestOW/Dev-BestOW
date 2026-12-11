import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRss } from '../lib/rss.mjs';
import { replaceBetween, postsMarkdown } from '../lib/readme.mjs';

const xml = `<?xml version="1.0"?><rss><channel><title>BestOW&apos;s Blog</title>
<item><title>BestOW&apos;s 첫 글 &amp; 기록</title><link>https://jiwon-seok.com/posts/a/</link>
<description>설명 &lt;하나&gt;</description><pubDate>Thu, 10 Dec 2026 00:00:00 GMT</pubDate><content:encoded>&lt;p&gt;본문&lt;/p&gt;</content:encoded></item>
<item><title><![CDATA[A & B]]></title><link>https://jiwon-seok.com/posts/b/</link>
<description><![CDATA[둘]]></description><pubDate>Sun, 01 Nov 2026 00:00:00 GMT</pubDate></item>
</channel></rss>`;

test('parseRss: 있는 글만큼, 엔티티·CDATA 를 풀어서', () => {
  const posts = parseRss(xml);
  assert.equal(posts.length, 2);
  assert.deepEqual(posts[0], {
    title: "BestOW's 첫 글 & 기록",
    link: 'https://jiwon-seok.com/posts/a/',
    date: '2026.12.10',
    description: '설명 <하나>',
  });
  assert.equal(posts[1].title, 'A & B');
  assert.equal(posts[1].description, '둘');
  assert.equal(posts[1].date, '2026.11.01');
});

test('parseRss: limit 개까지만', () => {
  assert.equal(parseRss(xml, 1).length, 1);
});

test('replaceBetween: 마커 사이만 바꾼다', () => {
  assert.equal(replaceBetween('a<!-- S -->x<!-- E -->b', '<!-- S -->', '<!-- E -->', 'y'), 'a<!-- S -->\ny\n<!-- E -->b');
});

test('replaceBetween: 마커가 없으면 오류', () => {
  assert.throws(() => replaceBetween('abc', '<!-- S -->', '<!-- E -->', 'y'), /marker not found/);
});

test('postsMarkdown: 글마다 링크·라이트/다크 그림·제목 alt', () => {
  const md = postsMarkdown([
    { title: '그 "따옴표" 글', link: 'https://x/1', date: '2026.12.10' },
    { title: '둘', link: 'https://x/2', date: '2026.12.01' },
    { title: '셋', link: 'https://x/3', date: '2026.11.01' },
  ]);
  assert.equal(md.match(/<a href="https:\/\/x\/\d">/g).length, 3);
  assert.match(md, /output\/post-1-dark\.svg/);
  assert.match(md, /output\/post-3-light\.svg/);
  assert.match(md, /alt="그 &quot;따옴표&quot; 글 — 2026\.12\.10"/);
});
