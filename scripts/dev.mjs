import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { execSync } from 'node:child_process';
execSync('node scripts/build.mjs', { stdio: 'inherit' });
const types = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml' };
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/api/generate') {
    const chunks = []; for await (const c of req) chunks.push(c);
    const mod = await import('./../api/generate.js');
    const fakeRes = { status(c){ res.statusCode = c; return this; }, setHeader:(k,v)=>res.setHeader(k,v), json(o){ res.setHeader('content-type','application/json'); res.end(JSON.stringify(o)); } };
    let body = {}; try { body = JSON.parse(Buffer.concat(chunks).toString() || '{}'); } catch {}
    return mod.default({ method: req.method, body, headers: req.headers }, fakeRes);
  }
  let p = path.join('public', u.pathname === '/' ? 'index.html' : u.pathname);
  if (!fs.existsSync(p)) p = 'public/index.html';
  res.setHeader('content-type', types[path.extname(p)] || 'text/plain'); res.end(fs.readFileSync(p));
}).listen(3000, () => console.log('http://localhost:3000'));
