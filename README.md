# OAuth Path

Setup and approval guides for provider OAuth apps. Look up an app, get a guide you can use and share, and know which steps an agent can do and which need a human.

**Live:** https://oauth-path-wine.vercel.app

A deep dive on OAuth setup friction across 78 providers: what each one asks for, how long approval takes, and where the human is genuinely required.

## What it does

- **Library of 78 guides.** Each one carries difficulty (1 to 5), setup effort, approval wait, requirements, step-by-step instructions with each step marked `agent` or `human`, gotchas, the sources it was written from, and a "how this was checked" note.
- **Live generation.** Type any app name or website. The server searches for developer documentation, fetches and reads the pages, and asks a Groq-hosted model (`openai/gpt-oss-120b`) to write a guide using only that text. The finished guide travels inside its share link, so nothing is stored.
- **Shareable by construction.** Live guides are compressed into the URL fragment. No database, nothing to leak, nothing to expire.

## How the agent-vs-human split works

Every step says who does it, because that is the part people get wrong when they hand OAuth setup to an agent:

- **Agent:** read the docs, prepare scopes and redirect URIs, draft the review submission, write and test the token exchange once credentials exist.
- **Human:** own the account, accept the legal terms, pass identity or business verification, pay fees, solve CAPTCHAs, submit for review.

The guide also lists what to do when blocked (if the provider has no self-serve path at all) and how confident it is.

## How generation works

```
app name → 3 searches → candidate doc URLs (developer/docs/api paths tried as a fallback)
         → fetch each page (public reader as a fallback for JS-heavy sites)
         → drop pages that don't mention the app
         → gpt-oss-120b writes JSON against a fixed schema, sources limited to fetched URLs
         → any source URL the model returns that wasn't actually fetched is dropped
```

The model is never allowed to supply facts. If the sources don't state an approval time, the guide says "Not stated in sources" and lowers its confidence, rather than filling in typical industry practice.

## Numbers

- 78 guides in the library (77 hand-written, 1 model-drafted).
- 98 of 100 cited URLs returned 200 to the link checker; eBay and Campaign Monitor return 403 to bots and were read through a text proxy when written. `VERIFICATION.md` has the sample re-check.
- Live generation runs on Groq's free tier, retries once, and reports its steps (`search: N candidate pages`, pages fetched, pages skipped) in the response.

## Run locally

```bash
node -v                      # 18+
export GROQ_API_KEY=...      # only needed for live generation
npm run dev                  # http://localhost:3000
npm run build                # validates data/guides/*.json and writes public/guides.json
```

## Deploy

Import the repo into Vercel, set `GROQ_API_KEY`, deploy. `vercel.json` runs the build and serves `public/` with `api/generate.js` as the serverless function.

## Layout

```
data/guides/*.json   guide library (source of truth)
public/              static UI (index.html, app.js, style.css)
api/generate.js      live generation endpoint
scripts/             build, dev server, link checker
VERIFICATION.md      what was re-checked against sources, and what could not be
```

## Limitations

- Guides describe the documented path. No production OAuth app was registered per provider, so no approval wait was measured.
- The live generator cannot read pages that block fetching (Typeform and Pipedrive docs were tested) and says so instead of guessing.
- Search uses a public search page, which can rate limit or change.
- Provider docs change. Each guide shows the date it was checked; re-check before relying on a number.
