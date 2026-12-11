import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { generate } from '../generate.mjs';

const rss = `<rss><channel>${[1, 2, 3, 4].map((i) => `<item><title>글 ${i}</title><link>https://jiwon-seok.com/posts/${i}/</link><description>설명 ${i}</description><pubDate>Thu, 0${i} Dec 2026 00:00:00 GMT</pubDate></item>`).join('')}</channel></rss>`;
const days = Array.from({ length: 35 }, (_, i) => ({ date: `2026-11-${String((i % 30) + 1).padStart(2, '0')}`, contributionCount: i % 5 }));

function fakeFetch(failing = []) {
  return async (url) => {
    const u = String(url);
    const key = u.includes('graphql') ? 'activity' : u.includes('contents/') ? 'components' : u.includes('downloads') ? 'downloads'
      : u.includes('registry.npmjs') ? 'version' : u.includes('rss') ? 'posts' : 'unknown';
    const body = {
      activity: { data: { user: { contributionsCollection: { contributionCalendar: { weeks: [{ contributionDays: days }] } } } } },
      components: [...Array(64)].map((_, i) => ({ type: 'dir', name: `C${i}` })).concat([{ type: 'file', name: 'index.ts' }]),
      downloads: { downloads: 12345 },
      version: { version: '2.2.0' },
      posts: rss,
    }[key];
    if (failing.includes(key)) return new Response('boom', { status: 500 });
    return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status: 200 });
  };
}

async function setup() {
  const dir = await mkdtemp(join(tmpdir(), 'gen-'));
  const outDir = join(dir, 'dist'), prevDir = join(dir, 'prev'), readmePath = join(dir, 'README.md');
  await mkdir(prevDir);
  await writeFile(join(prevDir, 'stat-downloads-light.svg'), 'PREV-LIGHT');
  await writeFile(join(prevDir, 'stat-downloads-dark.svg'), 'PREV-DARK');
  await writeFile(readmePath, 'head\n<!-- POSTS:START -->\nold\n<!-- POSTS:END -->\ntail\n');
  return { outDir, prevDir, readmePath };
}

test('모두 성공: 14개 SVG, 실패 없음, README 최근 글 갱신', async () => {
  const p = await setup();
  const { failed } = await generate({ ...p, fetchImpl: fakeFetch(), token: 't' });
  assert.deepEqual(failed, []);
  const files = (await readdir(p.outDir)).sort();
  assert.equal(files.length, 14);
  assert.ok(files.includes('stat-components-dark.svg'));
  assert.ok(files.includes('post-3-light.svg'));
  assert.ok(!files.includes('post-4-light.svg'));
  const readme = await readFile(p.readmePath, 'utf8');
  assert.match(readme, /https:\/\/jiwon-seok\.com\/posts\/1\//);
  assert.doesNotMatch(readme, /\nold\n/);
  assert.match(await readFile(join(p.outDir, 'stat-components-light.svg'), 'utf8'), />64</);
  assert.match(await readFile(join(p.outDir, 'stat-downloads-light.svg'), 'utf8'), />12,345</);
  assert.match(await readFile(join(p.outDir, 'stat-version-dark.svg'), 'utf8'), />v2\.2\.0</);
});

test('다운로드만 실패: 그 항목만 이전 파일 유지, 나머지 갱신', async () => {
  const p = await setup();
  const { failed } = await generate({ ...p, fetchImpl: fakeFetch(['downloads']), token: 't' });
  assert.deepEqual(failed, ['downloads']);
  assert.equal(await readFile(join(p.outDir, 'stat-downloads-light.svg'), 'utf8'), 'PREV-LIGHT');
  assert.equal(await readFile(join(p.outDir, 'stat-downloads-dark.svg'), 'utf8'), 'PREV-DARK');
  assert.match(await readFile(join(p.outDir, 'stat-components-light.svg'), 'utf8'), />64</);
});

test('RSS 실패: README 는 그대로', async () => {
  const p = await setup();
  const before = await readFile(p.readmePath, 'utf8');
  const { failed } = await generate({ ...p, fetchImpl: fakeFetch(['posts']), token: 't' });
  assert.deepEqual(failed, ['posts']);
  assert.equal(await readFile(p.readmePath, 'utf8'), before);
});

test('스크립트 경로 없이(-e) import 해도 죽지 않는다', async () => {
  const { spawnSync } = await import('node:child_process');
  const url = new URL('../generate.mjs', import.meta.url).href;
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(url)})`], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});

test('missingFiles: 배포 전에 빠진 생성물을 알려준다', async () => {
  const { missingFiles } = await import('../generate.mjs');
  const p = await setup();
  await generate({ ...p, fetchImpl: fakeFetch(), token: 't' });
  assert.deepEqual(await missingFiles(p.outDir), []);
  const q = await setup();
  await generate({ ...q, prevDir: join(q.prevDir, 'none'), fetchImpl: fakeFetch(['downloads']), token: 't' });
  assert.deepEqual(await missingFiles(q.outDir), ['stat-downloads-light.svg', 'stat-downloads-dark.svg']);
});
