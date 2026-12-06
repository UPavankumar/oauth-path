// Validates guides and writes public/guides.json (single file the UI loads).
import fs from 'node:fs';
import path from 'node:path';
const dir = path.resolve('data/guides');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
const guides = [];
for (const f of files) {
  const g = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  for (const g1 of Array.isArray(g) ? g : [g]) guides.push(g1);
}
const req = ['slug','name','category','difficulty','summary','time','requirements','steps','gotchas','agent_can','human_must','sources','verified'];
const errs = [];
const seen = new Set();
for (const g of guides) {
  for (const k of req) if (g[k] === undefined) errs.push(`${g.slug||g.name}: missing ${k}`);
  if (seen.has(g.slug)) errs.push(`dup slug ${g.slug}`); seen.add(g.slug);
  if (!(g.difficulty >= 1 && g.difficulty <= 5)) errs.push(`${g.slug}: difficulty 1-5`);
  if (!g.sources?.length) errs.push(`${g.slug}: no sources`);
}
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
guides.sort((a, b) => a.name.localeCompare(b.name));
fs.writeFileSync('public/guides.json', JSON.stringify({ generated: new Date().toISOString(), count: guides.length, guides }));
console.log(`built ${guides.length} guides`);
