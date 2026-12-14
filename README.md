# OAuth Path

Setup and approval guides for provider OAuth apps. Look up an app, get a guide you can use and share, and know what to do next.

**Live:** https://oauth-path-wine.vercel.app  
**Repo:** https://github.com/UPavankumar/oauth-path

A deep dive on OAuth setup friction across 78 providers: what each one asks for, how long approval takes, and which steps an agent can do versus which need a human.

## What it does

- **Library**: Pre-written guides (see the count on the home page), each with difficulty (1 to 5), setup effort, approval wait, requirements, step-by-step with who does each step (agent or you), gotchas, a list of sources and a "how this was checked" note.
- **Live generation**: type any app name or website. The server searches for developer docs, fetches and reads the pages, and asks a Groq-hosted model (`openai/gpt-oss-120b`) to write a guide using only that text. The guide travels inside its share link, so nothing is stored.
- **Shareable**: every guide has a copyable link. Live guides are encoded in the URL fragment.

## Run locally

```bash
node -v   # 18+
export GROQ_API_KEY=...   # only needed for live generation
npm run dev               # http://localhost:3000
```

`npm run build` validates `data/guides/*.json` and writes `public/guides.json`.

## Deploy

Vercel: import the repo, set `GROQ_API_KEY`, deploy. `vercel.json` runs the build and serves `public/` with `api/generate.js` as the function.

## Layout

```
data/guides/*.json   guide library (source of truth)
public/              static UI (index.html, app.js, style.css)
api/generate.js      live generation endpoint
scripts/             build, dev server, link checker, test helper
```

## Key decisions

- **Library guides cite sources and say what they could not confirm.** Review times are included only when a cited page states a number. Otherwise the guide says "Not stated".
- **The model never gets to supply facts.** The live endpoint passes fetched page text to the model, tells it to use only that text and to write "Not stated in sources" otherwise, and drops any source URL the model returns that was not actually fetched.
- **No database.** Live guides are compressed into the share URL. Simple to host, nothing to leak.
- **Agent vs human split** is part of every guide: an agent can read docs, prepare scopes and redirect URLs, write and test the flow; a human must own the account, accept legal terms, pass identity or business checks, and submit reviews.
- **Plain static front end, one function.** No framework, fast load, easy to read.

## Limitations

- Guides describe the documented path. No production OAuth app was registered per provider and no approval wait was measured.
- Two cited pages (eBay, Campaign Monitor) return 403 to the automated link checker; they were read through a text proxy when written. The live generator cannot read pages that block fetching (for example Typeform and Pipedrive docs) and says so instead of guessing.
- Provider docs change. Each guide shows the date it was checked. Re-check before relying on a number.
- Live generation depends on the docs being fetchable. Pages that need JavaScript are read through a public reader (`r.jina.ai`) as a fallback, and some sites still cannot be read. In that case the endpoint says so instead of guessing.
- Search uses a public search page, which can rate limit or change.
- The model is rate limited on Groq's free tier. The endpoint retries once.
- Not every provider is in the library. See the count on the home page.
