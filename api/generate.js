// POST /api/generate  { app: "Notion" | "https://notion.so" }
// Pipeline: find docs (web search) -> fetch pages -> Groq gpt-oss-120b writes a guide using ONLY the fetched text.
// Anything the sources do not support must come back as "unknown". No data is stored.

const MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
const UA = 'Mozilla/5.0 (compatible; OAuthGuideBot/1.0)';

const clean = (html) => html
  .replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<nav[\s\S]*?<\/nav>/gi, ' ').replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
  .replace(/<(br|\/p|\/li|\/h[1-6]|\/tr|\/div)>/gi, '\n').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();

async function get(url, ms = 9000) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { headers: { 'user-agent': UA, accept: 'text/html,*/*' }, signal: ctl.signal, redirect: 'follow' });
    if (!r.ok) return null;
    return { url: r.url, text: await r.text() };
  } catch { return null; } finally { clearTimeout(t); }
}

async function search(q) {
  const r = await get('https://www.bing.com/search?q=' + encodeURIComponent(q) + '&setlang=en', 10000);
  if (!r) return [];
  const out = []; const re = /href="https:\/\/www\.bing\.com\/ck\/a\?[^"]*?[&;]u=a1([A-Za-z0-9_-]+)[^"]*"/g; let m;
  while ((m = re.exec(r.text)) && out.length < 10) {
    try {
      const u = Buffer.from(m[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
      if (/^https?:\/\/[^"\s]+$/.test(u) && !/bing\.com/.test(u) && !out.includes(u)) out.push(u);
    } catch {}
  }
  return out;
}

// Fallback when search is unavailable: plausible developer-docs locations for the domain (each is fetched and must return readable text).
function guesses(domain) {
  const root = domain.replace(/^www\./, '');
  return [`https://developers.${root}/`, `https://developer.${root}/`, `https://docs.${root}/`, `https://${root}/developers`, `https://${root}/developers/docs`, `https://${root}/docs/api`, `https://${root}/api`];
}

const SKIP = /(reddit\.com|quora\.com|youtube\.com|medium\.com|stackoverflow\.com|linkedin\.com|facebook\.com|twitter\.com|x\.com|pinterest)/i;

function systemPrompt() {
  return `You write setup guides for developers who must create an OAuth app with a third-party provider so their AI agent or product can let users connect that provider.
Use ONLY the SOURCES text supplied by the user message. Never use outside knowledge for facts such as URLs, scope names, review times, or fees. If the sources do not say, write "Not stated in sources" for that field and lower confidence. Never invent approval times. Do not name example scopes, endpoints, menu paths or fees unless they appear in the SOURCES. If the sources lack setup steps, say so in the step detail and in unknowns rather than filling in typical industry practice. The time.basis field must say which source supports the estimate or that none does.
Return a single JSON object with exactly these keys:
{
 "name": string, "category": string, "website": string,
 "summary": string (2 sentences),
 "oauth_supported": "yes" | "no" | "unclear",
 "difficulty": integer 1-5 (1 = self-serve in minutes, 3 = needs account verification or app review of some kind, 5 = partner/contract gated),
 "difficulty_reason": string,
 "time": {"setup": string, "approval_wait": string, "basis": string},
 "requirements": [string],
 "steps": [{"title": string, "detail": string, "who": "agent" | "human"}],
 "gotchas": [string],
 "agent_can": [string], "human_must": [string],
 "if_blocked": [string],
 "sources": [{"title": string, "url": string (must be one of the SOURCE urls)}],
 "confidence": "high" | "medium" | "low",
 "unknowns": [string]
}
"who": "human" for actions needing the developer's identity, login, 2FA, legal agreements, payment, ID or business verification, or CAPTCHA. "agent" for reading docs, preparing redirect URIs and scope lists, drafting review submissions, writing config, testing the token exchange once credentials exist.
If the sources show the provider has no OAuth, say so and set oauth_supported to "no". Keep each string under 300 characters. 5-9 steps.`;
}

export default async function handler(req, res) {
  res.setHeader('cache-control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const key = process.env.GROQ_API_KEY;
  if (!key) return res.status(503).json({ error: 'Live generation is not configured on this deployment (GROQ_API_KEY missing).' });
  const input = String(req.body?.app || '').trim().slice(0, 120);
  if (input.length < 2) return res.status(400).json({ error: 'Enter an app name or website.' });

  const steps = [];
  try {
    const q = input.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    const queries = [`${q} developer API OAuth authentication create app`, `${q} OAuth app review approval verification requirements`, `${q} developers docs OAuth 2.0`];
    const found = (await Promise.all(queries.map(search))).flat();
    const urls = [];
    for (const u of found) if (!SKIP.test(u) && !urls.includes(u)) urls.push(u);
    const dom = /\./.test(q) ? q : q.toLowerCase().replace(/[^a-z0-9]/g, '') + '.com';
    for (const u of guesses(dom)) if (!urls.includes(u)) urls.push(u);
    const devish = (u) => /(developer|docs|api|oauth|auth)/i.test(u) ? 0 : 1;
    urls.sort((a, b) => devish(a) - devish(b));
    steps.push(`search: ${urls.length} candidate pages`);
    let jinaBudget = 3;
    const load = async (u, useJina) => {
      const p = await get(u); let text = p ? clean(p.text) : '', url = p ? p.url : u;
      if (text.length < 1500 && useJina && jinaBudget-- > 0) {
        const j = await get('https://r.jina.ai/' + u, 25000);
        if (j && j.text.length > text.length) text = j.text.replace(/\]\(https?:[^)]*\)/g, ']').replace(/\s+/g, ' ').trim();
      }
      if (text.length < 500) return null;
      const score = (text.match(/oauth|authoriz|client[_ ]id|redirect ur|app review|verification/gi) || []).length;
      return { url, text, score, raw: p ? p.text : '' };
    };
    const first = (await Promise.all(urls.slice(0, 14).map((u) => load(u, devish(u) === 0)))).filter(Boolean);
    // one hop: follow same-site links that look like auth/app-registration pages
    const seenU = new Set(first.map((f) => f.url));
    const hop = [];
    for (const f of first.filter((f) => devish(f.url) === 0)) {
      const host = new URL(f.url).hostname.split('.').slice(-2).join('.');
      for (const m of f.raw.matchAll(/href="([^"#]+)"/g)) {
        let u; try { u = new URL(m[1].replace(/&amp;/g, '&'), f.url).href; } catch { continue; }
        if (!u.includes(host) || seenU.has(u) || hop.includes(u) || !/(oauth|authenticat|authoriz|register-?(an-?)?app|app-review|create-?(an-?)?app|getting-started|apps?\/?$)/i.test(u) || /\.(png|jpg|svg|css|js)$/i.test(u)) continue;
        hop.push(u);
      }
    }
    const second = (await Promise.all(hop.slice(0, 6).map((u) => load(u, true)))).filter(Boolean);
    const brand = (/\./.test(q) ? q.split('.').filter((x) => !/^(www|developer|developers|dev|docs|api|apis|support|help)$/i.test(x))[0] || q.split('.')[0] : q.toLowerCase().split(/\s+/)[0]).toLowerCase();
    const pages = [...first, ...second].filter((p) => p.score >= 2 && p.text.toLowerCase().includes(brand)).sort((a, b) => b.score - a.score).slice(0, 4).map((p) => ({ url: p.url, text: p.text.slice(0, 5500) }));
    steps.push(`fetched: ${pages.length} readable pages`);
    if (!pages.length) return res.status(422).json({ error: 'Could not read any documentation for that app. Try the provider\'s developer docs URL.', trace: steps });

    const sourcesText = pages.map((p, i) => `SOURCE ${i + 1} url=${p.url}\n${p.text}`).join('\n\n=====\n\n');
    const body = {
      model: MODEL, temperature: 0.1, response_format: { type: 'json_object' }, max_tokens: 8000, reasoning_effort: 'low',
      messages: [{ role: 'system', content: systemPrompt() }, { role: 'user', content: `App requested: ${input}\n\nSOURCES\n${sourcesText}` }]
    };
    const call = () => fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' }, body: JSON.stringify(body) });
    let r = await call();
    if (r.status === 429) { const wait = Math.min(15, Math.max(2, Number(r.headers.get('retry-after')) || 6)); steps.push(`rate limited, retrying in ${wait}s`); await new Promise((ok) => setTimeout(ok, wait * 1000)); r = await call(); }
    if (!r.ok) return res.status(502).json({ error: r.status === 429 ? 'The model is rate limited right now. Try again in a minute.' : `Model call failed (${r.status}).`, trace: steps });
    const data = await r.json();
    const guide = JSON.parse(data.choices[0].message.content);
    const allowed = new Set(pages.map(p => p.url));
    guide.sources = (guide.sources || []).filter(s => allowed.has(s.url));
    if (!guide.sources.length) guide.sources = pages.map(p => ({ title: p.url, url: p.url }));
    guide.slug = 'live-' + q.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    guide.live = true;
    guide.verified = { date: new Date().toISOString().slice(0, 10), method: `Generated live by ${MODEL} from ${pages.length} fetched pages. Setup was not attempted.`, confidence: guide.confidence || 'low' };
    guide.trace = steps;
    return res.status(200).json({ guide });
  } catch (e) {
    return res.status(500).json({ error: 'Generation failed. ' + (e?.message || ''), trace: steps });
  }
}
