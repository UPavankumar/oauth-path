const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const app = $('#app');
const LABELS = ['', 'Easy', 'Moderate', 'Needs review', 'Hard', 'Gated'];
let DB = null;

async function load() {
  if (DB) return DB;
  const r = await fetch('/guides.json'); DB = await r.json(); return DB;
}
const meter = (d) => `<span class="meter d${d}" title="Difficulty ${d} of 5: ${LABELS[d]}">${[1,2,3,4,5].map(i => `<i class="${i <= d ? 'f' : ''}"></i>`).join('')}</span>`;
const li = (a) => (a || []).map(x => `<li>${esc(x)}</li>`).join('');
const safeUrl = (u) => /^https?:\/\//i.test(u) ? esc(u) : '#';

// ---- share encoding (live guides live in the link, nothing is stored server-side)
const b64 = {
  async enc(obj) {
    const cs = new Blob([JSON.stringify(obj)]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    const buf = new Uint8Array(await new Response(cs).arrayBuffer());
    let s = ''; buf.forEach(b => s += String.fromCharCode(b));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },
  async dec(str) {
    const s = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
    const buf = Uint8Array.from(s, c => c.charCodeAt(0));
    const ds = new Blob([buf]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return JSON.parse(await new Response(ds).text());
  }
};

function setNav(n) { document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === n)); }

async function library() {
  setNav('library'); document.title = 'OAuth Path: setup and approval guides for provider OAuth apps';
  const { guides } = await load();
  const cats = [...new Set(guides.map(g => g.category))].sort();
  const st = { q: '', cat: '', diff: '', sort: 'name' };
  const needsReview = guides.filter(g => g.difficulty >= 3).length;
  app.innerHTML = `
  <section class="hero">
    <h1>Know the path to an approved OAuth app before you start.</h1>
    <p>Pick an app to see how hard setup is, how long it takes including approval, what blocks you, and what an agent can do versus where you must step in. Not in the library? <a href="/#/generate">Generate a guide</a> for any app.</p>
    <div class="stats"><span class="stat"><b>${guides.length}</b> guides</span><span class="stat"><b>${cats.length}</b> categories</span><span class="stat"><b>${needsReview}</b> need review or gating</span></div>
  </section>
  <div class="bar"><input type="search" id="q" placeholder="Search apps, e.g. Slack, Google, HubSpot" aria-label="Search guides">
    <select id="diff" aria-label="Difficulty"><option value="">Any difficulty</option>${[1,2,3,4,5].map(i => `<option value="${i}">${i} · ${LABELS[i]}</option>`).join('')}</select>
    <select id="sort" aria-label="Sort"><option value="name">Sort: A to Z</option><option value="easy">Sort: easiest first</option><option value="hard">Sort: hardest first</option></select></div>
  <div class="chips" id="chips"></div><div class="grid" id="grid"></div>`;
  const chips = $('#chips');
  chips.innerHTML = ['All', ...cats].map(c => `<button class="chip ${c === 'All' ? 'on' : ''}" data-c="${esc(c)}">${esc(c)}</button>`).join('');
  const draw = () => {
    let r = guides.filter(g => (!st.cat || g.category === st.cat) && (!st.diff || g.difficulty === +st.diff) && (!st.q || (g.name + ' ' + g.category + ' ' + g.summary).toLowerCase().includes(st.q)));
    if (st.sort === 'easy') r.sort((a, b) => a.difficulty - b.difficulty || a.name.localeCompare(b.name));
    if (st.sort === 'hard') r.sort((a, b) => b.difficulty - a.difficulty || a.name.localeCompare(b.name));
    $('#grid').innerHTML = r.length ? r.map(g => `<a class="card" href="/#/app/${esc(g.slug)}"><div class="row"><span class="cat">${esc(g.category)}</span>${meter(g.difficulty)}</div><h3>${esc(g.name)}</h3><p>${esc(g.summary)}</p><div class="row"><span class="tag">${LABELS[g.difficulty]}</span><span class="ver">${esc(g.time.approval_wait)}</span></div></a>`).join('')
      : `<div class="empty" style="grid-column:1/-1">No guide for that yet. <a href="/#/generate?app=${encodeURIComponent(st.q)}">Generate one for “${esc(st.q || 'your app')}”</a>.</div>`;
  };
  $('#q').oninput = e => { st.q = e.target.value.trim().toLowerCase(); draw(); };
  $('#diff').onchange = e => { st.diff = e.target.value; draw(); };
  $('#sort').onchange = e => { st.sort = e.target.value; draw(); };
  chips.onclick = e => { const b = e.target.closest('.chip'); if (!b) return; st.cat = b.dataset.c === 'All' ? '' : b.dataset.c; chips.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b)); draw(); };
  draw();
}

function guideView(g, { live = false, shareUrl = '' } = {}) {
  document.title = `${g.name} OAuth app setup guide | OAuth Path`;
  const v = g.verified || {};
  app.innerHTML = `
  <a class="crumb" href="/#/">← All guides</a>
  <div class="g-head"><div class="row" style="justify-content:flex-start;gap:10px"><span class="cat tag">${esc(g.category || 'App')}</span>${g.live || live ? '<span class="tag live">Generated live</span>' : ''}</div>
    <h1>${esc(g.name)}</h1><p>${esc(g.summary)}</p></div>
  <div class="facts">
    <div class="fact"><small>Difficulty</small><b>${meter(g.difficulty)} ${LABELS[g.difficulty] || ''}</b><span>${esc(g.difficulty_reason || '')}</span></div>
    <div class="fact"><small>Setup effort</small><b>${esc(g.time?.setup)}</b></div>
    <div class="fact"><small>Approval wait</small><b>${esc(g.time?.approval_wait)}</b>${g.time?.basis ? `<span>${esc(g.time.basis)}</span>` : ''}</div>
    <div class="fact"><small>Confidence</small><b style="text-transform:capitalize">${esc(v.confidence || 'unknown')}</b><span>Checked ${esc(v.date || 'n/a')}</span></div>
  </div>
  ${g.oauth_supported === 'no' ? '<div class="notice err">The sources suggest this provider does not offer OAuth for third-party apps. Read the sources before planning around it.</div>' : ''}
  <div class="actions" style="margin:0 0 18px">
    <button class="btn" id="share">Copy share link</button>
    ${g.website ? `<a class="btn sec" href="${safeUrl(g.website)}" target="_blank" rel="noopener">Provider site</a>` : ''}
    <button class="btn sec" onclick="window.print()">Print / save PDF</button>
  </div>
  <div class="panel"><h2>Step by step</h2><ol class="steps">${(g.steps || []).map(s => `<li><b>${esc(s.title)} <span class="who ${esc(s.who)}">${s.who === 'human' ? 'You' : 'Agent'}</span></b><p>${esc(s.detail)}</p></li>`).join('')}</ol></div>
  <div class="cols"><div class="panel agent-box"><h2>An agent can</h2><ul>${li(g.agent_can)}</ul></div><div class="panel human-box"><h2>You must</h2><ul>${li(g.human_must)}</ul></div></div>
  <div class="cols"><div class="panel"><h2>Requirements</h2><ul>${li(g.requirements)}</ul></div><div class="panel"><h2>Gotchas</h2><ul>${li(g.gotchas)}</ul></div></div>
  ${(g.if_blocked || []).length ? `<div class="panel"><h2>If you get blocked</h2><ul>${li(g.if_blocked)}</ul></div>` : ''}
  ${(g.unknowns || []).length ? `<div class="panel"><h2>Still uncertain</h2><ul>${li(g.unknowns)}</ul></div>` : ''}
  <div class="panel src"><h2>Sources</h2><ul>${(g.sources || []).map(s => `<li><a href="${safeUrl(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url)}</a></li>`).join('')}</ul>
    <p class="ver"><b>How this was checked:</b> ${esc(v.method || 'Not stated')}</p></div>`;
  $('#share').onclick = async (e) => {
    const url = shareUrl || location.href; try { await navigator.clipboard.writeText(url); e.target.textContent = 'Link copied'; } catch { prompt('Copy this link', url); }
  };
  window.scrollTo(0, 0);
}

async function appRoute(slug) {
  setNav('library');
  const { guides } = await load();
  const g = guides.find(x => x.slug === slug);
  if (!g) { app.innerHTML = `<div class="empty">No guide called “${esc(slug)}”. <a href="/#/">Back to library</a> or <a href="/#/generate?app=${encodeURIComponent(slug)}">generate one</a>.</div>`; return; }
  guideView(g);
}

async function generate(params) {
  setNav('generate'); document.title = 'Generate a guide | OAuth Path';
  app.innerHTML = `<section class="hero"><h1>Generate a guide for any app.</h1><p>Type an app name or website. An agent searches for its developer docs, reads them, and writes a guide from what it found, with sources. Takes about 15 to 30 seconds.</p></section>
  <form class="gen" id="f"><input type="text" id="app" placeholder="App name or website, e.g. Typeform or typeform.com" value="${esc(params.get('app') || '')}" aria-label="App name or website" required><button class="btn" id="go">Generate guide</button></form>
  <div id="out"></div>`;
  $('#f').onsubmit = async (e) => {
    e.preventDefault(); const name = $('#app').value.trim(); if (!name) return;
    const go = $('#go'); go.disabled = true;
    $('#out').innerHTML = `<p class="trace"><span class="spin"></span>Searching for docs, reading pages, writing the guide…</p>`;
    try {
      const r = await fetch('/api/generate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ app: name }) });
      const j = await r.json();
      if (!r.ok) throw Object.assign(new Error(j.error || 'Failed'), { trace: j.trace });
      const payload = await b64.enc(j.guide);
      const url = `${location.origin}/#/g/${payload}`;
      history.replaceState(null, '', `/#/g/${payload}`);
      guideView(j.guide, { live: true, shareUrl: url });
      const t = document.createElement('p'); t.className = 'trace'; t.textContent = 'Agent trace: ' + (j.guide.trace || []).join(' → '); app.appendChild(t);
    } catch (err) {
      $('#out').innerHTML = `<div class="notice err">${esc(err.message)}${err.trace ? `<div class="trace">${esc(err.trace.join(' → '))}</div>` : ''}</div>`;
    } finally { go.disabled = false; }
  };
  if (params.get('app')) $('#app').focus();
}

async function sharedRoute(payload) {
  setNav('generate');
  try { guideView(await b64.dec(payload), { live: true, shareUrl: location.href }); }
  catch { app.innerHTML = '<div class="empty">That share link is damaged. <a href="/#/generate">Generate a new guide</a>.</div>'; }
}

function about() {
  setNav('about'); document.title = 'How it works | OAuth Path';
  app.innerHTML = `<section class="hero"><h1>How it works</h1></section>
  <div class="panel"><h2>What an OAuth app is</h2><p>When your agent connects to a user's Slack, Google or HubSpot account, the provider needs to know which app is asking. You register that app with the provider (an <b>OAuth app</b> or client), receive a client ID and secret, and declare redirect URLs and scopes. Users approve it on a consent screen. Some providers then review the app before the public can use it. That review is where setup turns from an hour into weeks.</p></div>
  <div class="panel"><h2>The library</h2><p>Each library guide was written from the provider's own developer documentation. It lists the sources, the date it was checked and a confidence level. Difficulty runs from 1 (self-serve in minutes) to 5 (partner or contract gated). Review times are reported only when a source states them. When one does not, the guide says so.</p></div>
  <div class="panel"><h2>Live generation</h2><p>For an app outside the library, an agent searches for the provider's developer docs, fetches the top pages, and a language model (Groq, openai/gpt-oss-120b) writes the guide using only the fetched text. Anything the sources do not support is marked uncertain. The guide travels inside its share link, so nothing is stored on a server.</p></div>
  <div class="panel"><h2>Managed OAuth apps and why guides matter</h2><p>Composio can provide the OAuth app for some toolkits ("managed OAuth"), so you register nothing. For the rest you bring your own OAuth app, and that is where this library helps: it covers the registration and approval path. Check whether a toolkit is managed in <a href="https://docs.composio.dev/toolkits/managed-auth" target="_blank" rel="noopener">Composio's managed OAuth directory</a>. This project does not yet read that directory automatically.</p></div>
  <div class="panel"><h2>Sample check against sources</h2><p>On 2026-12-06 a sample of stated claims was re-checked against the live pages: Google sensitive scopes "up to 10 days" and restricted scopes "several weeks" (confirmed), PayPal "a few weeks" (confirmed), Dropbox "50 linked users, two weeks to apply" (confirmed). Two auto-generated library drafts (Salesforce, Typeform) cited unrelated pages, so they were removed and a relevance check was added. Details are in VERIFICATION.md in the repo.</p></div>
  <div class="panel"><h2>What was and was not tested</h2><p>Guides describe the documented path. Nobody registered a real production app for each provider, and no approval waits were measured by this project. Where a guide gives a duration, it comes from the cited page.</p></div>`;
}

async function route() {
  const [path, qs] = (location.hash.slice(1) || '/').split('?');
  const params = new URLSearchParams(qs || '');
  try {
    if (path === '/' || path === '') return await library();
    if (path.startsWith('/app/')) return await appRoute(decodeURIComponent(path.slice(5)));
    if (path.startsWith('/g/')) return await sharedRoute(path.slice(3));
    if (path === '/generate') return await generate(params);
    if (path === '/about') return about();
    return await library();
  } catch (e) { app.innerHTML = `<div class="empty">Something went wrong loading this page. <a href="/#/">Back to library</a></div>`; }
}
window.addEventListener('hashchange', route); route();
