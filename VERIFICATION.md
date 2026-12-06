# Verification log (2026-12-06)

Scope: a sample check of the guidance against the live source pages, plus the deployed app. No provider OAuth app was registered, so no setup attempt or approval wait was measured.

## Claims re-checked against sources
| Guide | Claim | Source | Result |
|---|---|---|---|
| Google | Sensitive scope verification "up to 10 days" | developers.google.com ... sensitive-scope-verification | Confirmed |
| Google | Restricted scope verification "several weeks"; brand verification 2-3 business days | ... restricted-scope-verification | Confirmed |
| PayPal | Review "typically a few weeks" | developer.paypal.com log-in-with-paypal integrate | Confirmed |
| Dropbox | After 50 linked users you have two weeks to apply for production | dropbox.com developer-guide | Confirmed |
| All library guides | 98 of 100 cited URLs return 200 | scripts/check-links.mjs | eBay and Campaign Monitor return 403 to bots; not re-verified by the checker |

## Corrected
- Salesforce and Typeform drafts made by the live pipeline cited unrelated Android and Apple review pages and said the sources had no OAuth information. They were removed from the library (library is now 78: 77 hand-written plus 1 model-drafted (Zendesk)).
- The pipeline now drops fetched pages that do not mention the requested app's name.
- The How it works page named LLaMA. The model is openai/gpt-oss-120b on Groq. Fixed.

## Could not verify
- Real approval waits (nothing was submitted to any provider).
- The Composio managed OAuth directory list is rendered by JavaScript; guides do not yet say which apps Composio manages.
- Live generation fails for apps whose docs cannot be fetched (Typeform, Pipedrive tested).
