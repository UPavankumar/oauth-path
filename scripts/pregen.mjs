// Pre-generate library guides with the same pipeline the live endpoint uses.
// usage: GROQ_API_KEY=... node scripts/pregen.mjs "Name[|domain]" ...   (concurrency 3)
import fs from 'node:fs';
import h from '../api/generate.js';
const items = process.argv.slice(2);
const run = async (item) => {
  const [name, dom] = item.split('|');
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const f = `data/generated/${slug}.json`;
  if (fs.existsSync(f)) return console.log('skip', slug);
  let out = null;
  const res = { s: 200, status(c) { this.s = c; return this; }, setHeader() {}, json(o) { out = { s: this.s, o }; } };
  await h({ method: 'POST', body: { app: dom || name } }, res);
  if (!out || out.s !== 200) return console.log('FAIL', slug, out?.o?.error, (out?.o?.trace || []).slice(-1));
  const g = out.o.guide;
  if (g.oauth_supported === 'no' || (g.sources || []).length < 1) return console.log('REJECT', slug, g.oauth_supported);
  g.slug = slug; g.name = name; g.live = false; g.generated = true; delete g.trace;
  g.verified.method = `Drafted by ${g.verified.method.match(/by (\S+)/)?.[1] || 'a language model'} (Groq) on ${g.verified.date} from ${g.sources.length} provider pages fetched that day. Not hand-reviewed and setup was not attempted. Anything the pages did not state is marked uncertain.`;
  fs.writeFileSync(f, JSON.stringify(g, null, 1));
  console.log('ok', slug, g.difficulty, g.sources.length, g.verified.confidence);
};
const q = [...items]; 
await Promise.all([0, 1, 2].map(async () => { while (q.length) await run(q.shift()); }));
