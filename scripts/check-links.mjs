// Checks that every source URL in the library still resolves. Usage: node scripts/check-links.mjs
import fs from 'node:fs';
const { guides } = JSON.parse(fs.readFileSync('public/guides.json', 'utf8'));
const urls = [...new Set(guides.flatMap(g => g.sources.map(s => s.url)))];
let bad = 0;
await Promise.all(urls.map(async (u) => {
  try {
    const r = await fetch(u, { redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) { bad++; console.log(r.status, u); }
  } catch (e) { bad++; console.log('ERR', u, e.message); }
}));
console.log(`${urls.length - bad}/${urls.length} source links OK`);
