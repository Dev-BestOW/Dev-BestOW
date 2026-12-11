// 워크플로가 12시간마다 실행: 숫자·최근 글·활동 그래프 SVG 를 만들고 README 최근 글 구간을 갱신한다.
// 사용법: GITHUB_TOKEN=... node .github/scripts/generate.mjs
import { mkdir, writeFile, readFile, copyFile, readdir, appendFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { renderStat } from './render/stat.mjs';
import { renderPost } from './render/post.mjs';
import { renderActivity } from './render/activity.mjs';
import { parseRss } from './lib/rss.mjs';
import { replaceBetween, postsMarkdown, POSTS_START, POSTS_END } from './lib/readme.mjs';

const USER = 'Dev-BestOW';
const PKG = '@bestow-ui/react';
const MODES = ['light', 'dark'];

async function getOk(fetchImpl, url, init) {
  const res = await fetchImpl(url, init);
  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  return res;
}

const stat = (name, data) => Object.fromEntries(MODES.map((m) => [`stat-${name}-${m}.svg`, renderStat(data, m)]));

const JOBS = {
  async components({ fetchImpl, token }) {
    const res = await getOk(fetchImpl, `https://api.github.com/repos/${USER}/BestOW-UI/contents/packages/react/src/components`, {
      headers: { Authorization: `bearer ${token}`, Accept: 'application/vnd.github+json' },
    });
    const n = (await res.json()).filter((e) => e.type === 'dir').length;
    return { files: stat('components', { label: 'COMPONENTS', value: n.toLocaleString('en-US'), caption: '한국 전용 입력 포함' }) };
  },
  async version({ fetchImpl }) {
    const { version } = await (await getOk(fetchImpl, `https://registry.npmjs.org/${PKG}/latest`)).json();
    return { files: stat('version', { label: 'LATEST', value: `v${version}`, caption: 'npm 배포 버전' }) };
  },
  async downloads({ fetchImpl }) {
    const { downloads } = await (await getOk(fetchImpl, `https://api.npmjs.org/downloads/point/last-month/${PKG}`)).json();
    return { files: stat('downloads', { label: 'DOWNLOADS · 30D', value: downloads.toLocaleString('en-US'), caption: PKG }) };
  },
  async posts({ fetchImpl }) {
    const posts = parseRss(await (await getOk(fetchImpl, 'https://jiwon-seok.com/rss.xml')).text(), 3);
    if (!posts.length) throw new Error('RSS 에 글이 없음');
    const files = {};
    posts.forEach((p, i) => MODES.forEach((m) => { files[`post-${i + 1}-${m}.svg`] = renderPost(p, m); }));
    return { files, readmeBlock: postsMarkdown(posts) };
  },
  async activity({ fetchImpl, token }) {
    const to = new Date();
    const from = new Date(to.getTime() - 32 * 86400000);
    const res = await getOk(fetchImpl, 'https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`,
        variables: { login: USER, from: from.toISOString(), to: to.toISOString() },
      }),
    });
    const json = await res.json();
    if (json.errors) throw new Error(JSON.stringify(json.errors));
    const days = json.data.user.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays).slice(-31);
    return { files: Object.fromEntries(MODES.map((m) => [`activity-graph-${m}.svg`, renderActivity(days, m)])) };
  },
};

const PREFIX = { components: 'stat-components-', version: 'stat-version-', downloads: 'stat-downloads-', posts: 'post-', activity: 'activity-graph-' };

async function keepPrevious(name, prevDir, outDir) {
  const prev = await readdir(prevDir).catch(() => []);
  for (const f of prev.filter((f) => f.startsWith(PREFIX[name]) && f.endsWith('.svg'))) await copyFile(join(prevDir, f), join(outDir, f));
}

/** 배포 전에 확인: 꼭 있어야 하는 생성물 중 빠진 것 (글 카드는 최소 1개) */
export async function missingFiles(outDir) {
  const have = new Set(await readdir(outDir).catch(() => []));
  const need = ['components', 'downloads', 'version'].flatMap((n) => MODES.map((m) => `stat-${n}-${m}.svg`))
    .concat(MODES.map((m) => `activity-graph-${m}.svg`), MODES.map((m) => `post-1-${m}.svg`));
  return need.filter((f) => !have.has(f));
}

export async function generate({ outDir, prevDir, readmePath, fetchImpl = fetch, token }) {
  await mkdir(outDir, { recursive: true });
  const failed = [];
  for (const [name, job] of Object.entries(JOBS)) {
    try {
      const { files, readmeBlock } = await job({ fetchImpl, token });
      for (const [f, svg] of Object.entries(files)) await writeFile(join(outDir, f), svg);
      if (readmeBlock) {
        const readme = await readFile(readmePath, 'utf8');
        await writeFile(readmePath, replaceBetween(readme, POSTS_START, POSTS_END, readmeBlock));
      }
    } catch (err) {
      console.error(`✗ ${name}: ${err.message}`);
      failed.push(name);
      await keepPrevious(name, prevDir, outDir);
    }
  }
  return { failed };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN 이 필요합니다');
  const { failed } = await generate({ outDir: 'dist', prevDir: 'prev', readmePath: 'README.md', token });
  console.log(failed.length ? `실패: ${failed.join(', ')}` : '모두 생성');
  const missing = await missingFiles('dist');
  if (missing.length) console.error(`배포 중단 — 빠진 파일: ${missing.join(', ')}`);
  // 워크플로가 배포 여부를 판단한다
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `complete=${missing.length === 0}\n`);
  if (failed.length || missing.length) process.exitCode = 1;
}
