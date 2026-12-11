const decode = (s) => {
  const cdata = s.match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/);
  if (cdata) return cdata[1].trim();
  return s.trim()
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&(lt|gt|quot|apos);/g, (_, e) => ({ lt: '<', gt: '>', quot: '"', apos: "'" })[e])
    .replace(/&amp;/g, '&');
};

const field = (item, tag) => {
  const m = item.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`));
  return m ? decode(m[1]) : '';
};

const pad = (n) => String(n).padStart(2, '0');

/** RSS 2.0 의 <item> 을 순서대로 읽는다 (jiwon-seok.com 의 피드 형식 기준) */
export function parseRss(xml, limit = 3) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, limit).map(([, item]) => {
    const d = new Date(field(item, 'pubDate'));
    return {
      title: field(item, 'title'),
      link: field(item, 'link'),
      date: Number.isNaN(d.getTime()) ? '' : `${d.getUTCFullYear()}.${pad(d.getUTCMonth() + 1)}.${pad(d.getUTCDate())}`,
      description: field(item, 'description'),
    };
  });
}
