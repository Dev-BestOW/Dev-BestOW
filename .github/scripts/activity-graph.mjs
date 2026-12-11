// 최근 31일 기여 수를 선 그래프 SVG 로 그린다. (외부 의존성 없음, Node 20+)
// 사용법: GITHUB_TOKEN=... node activity-graph.mjs <username> <출력 경로>
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

const [user = 'Dev-BestOW', out = 'dist/activity-graph.svg'] = process.argv.slice(2);
const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error('GITHUB_TOKEN 이 필요합니다');

const DAYS = 31;
const to = new Date();
const from = new Date(to.getTime() - (DAYS + 1) * 86400000);

const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    query: `query($login:String!,$from:DateTime!,$to:DateTime!){
      user(login:$login){contributionsCollection(from:$from,to:$to){
        contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`,
    variables: { login: user, from: from.toISOString(), to: to.toISOString() },
  }),
});
const json = await res.json();
if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors ?? json));

const days = json.data.user.contributionsCollection.contributionCalendar.weeks
  .flatMap((w) => w.contributionDays)
  .slice(-DAYS);

// 레이아웃
const W = 1200, H = 420;
const pad = { top: 70, right: 40, bottom: 60, left: 70 };
const cw = W - pad.left - pad.right;
const ch = H - pad.top - pad.bottom;
const max = Math.max(4, ...days.map((d) => d.contributionCount));
const niceMax = Math.ceil(max / 4) * 4;
const x = (i) => pad.left + (cw * i) / (days.length - 1);
const y = (v) => pad.top + ch - (ch * v) / niceMax;

const C = { bg: '#1a1b27', title: '#3b6ff6', text: '#a9b1d6', grid: '#2a2e45', line: '#3b6ff6', point: '#ffffff' };

const pts = days.map((d, i) => [x(i), y(d.contributionCount)]);
const line = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`).join(' ');
const area = `${line} L${x(days.length - 1).toFixed(1)},${y(0)} L${x(0).toFixed(1)},${y(0)} Z`;

const yTicks = Array.from({ length: 5 }, (_, i) => (niceMax / 4) * i);
const grid = yTicks
  .map((v) => `<line x1="${pad.left}" x2="${W - pad.right}" y1="${y(v)}" y2="${y(v)}" stroke="${C.grid}" stroke-dasharray="4 4"/>
  <text x="${pad.left - 12}" y="${y(v) + 4}" text-anchor="end">${v}</text>`)
  .join('\n  ');
const xLabels = days
  .map((d, i) => (i % 3 === 0 || i === days.length - 1 ? `<text x="${x(i)}" y="${H - pad.bottom + 24}" text-anchor="middle">${Number(d.date.slice(8))}</text>` : ''))
  .join('');
const dots = pts
  .map(([px, py], i) => `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4" fill="${C.point}"><title>${days[i].date}: ${days[i].contributionCount}</title></circle>`)
  .join('');
const total = days.reduce((s, d) => s + d.contributionCount, 0);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
<title id="t">${user} 최근 ${DAYS}일 기여 그래프</title>
<desc id="d">${days[0].date} 부터 ${days.at(-1).date} 까지 기여 ${total}회</desc>
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.line}" stop-opacity=".45"/><stop offset="1" stop-color="${C.line}" stop-opacity="0"/></linearGradient></defs>
<rect width="${W}" height="${H}" rx="10" fill="${C.bg}"/>
<text x="${W / 2}" y="40" text-anchor="middle" fill="${C.title}" font-family="-apple-system,Segoe UI,Helvetica,Arial,sans-serif" font-size="22" font-weight="600">${user}'s Contribution Graph</text>
<g fill="${C.text}" font-family="-apple-system,Segoe UI,Helvetica,Arial,sans-serif" font-size="13">
  ${grid}
  ${xLabels}
  <text x="${W / 2}" y="${H - 14}" text-anchor="middle">Days</text>
  <text transform="translate(22 ${pad.top + ch / 2}) rotate(-90)" text-anchor="middle">Contributions</text>
</g>
<path d="${area}" fill="url(#g)"/>
<path d="${line}" fill="none" stroke="${C.line}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
${dots}
</svg>
`;

await mkdir(dirname(out), { recursive: true });
await writeFile(out, svg);
console.log(`wrote ${out} (${days.length} days, ${total} contributions)`);
