from lib import *
from a2_helpers import simple
G=[]
G.append(simple("twist","Twist","Communication","https://developer.twist.com/",1,"Self-serve integration registration, no review described.","About 30 minutes","None stated","Twist API v3 docs",
 "Public integrations must use OAuth 2. Register an integration, configure a valid OAuth redirect URL, and request scopes; an invalid scope returns a BAD_REQUEST error.",
 ["Twist account","Registered integration","Valid OAuth redirect URL"],
 [("human","Register the integration","Configure the redirect URL."),("agent","Run the OAuth 2 flow","Request only valid scopes.")],
 ["Public integrations must use OAuth 2 authentication (Twist docs).","An invalid scope returns a BAD_REQUEST error."],["Own the Twist account"],[("API v3","https://developer.twist.com/v3/")],[],["Directory listing review was not in the page read."],"medium"))
G.append(simple("mattermost","Mattermost","Communication","https://developers.mattermost.com/",2,"OAuth apps are off by default; a System Admin must enable them.","About 1 hour","Not stated","Mattermost OAuth 2.0 docs",
 "Register your application in Mattermost for a client ID and secret (public clients get only a client ID). OAuth 2.0 applications are off by default: a System Admin must enable them, and only System Admins can mark an app trusted.",
 ["A Mattermost server","System Admin to enable OAuth 2.0 applications","Registered application"],
 [("human","Enable OAuth 2.0 applications","A System Admin does this in System Console."),("agent","Register and run the flow","Public clients use only a client ID.")],
 ["OAuth 2.0 applications are off by default (Mattermost docs).","Only System Admins can set applications as trusted."],["Be or reach a System Admin on the server"],[("OAuth 2.0","https://developers.mattermost.com/integrate/apps/authentication/oauth2/")],[],[],"high"))
G.append(simple("snyk","Snyk","Developer tools","https://docs.snyk.io/snyk-api/oauth2-api",2,"Self-serve client, PKCE mandatory with S256 only.","About 1 hour","Not stated","Snyk OAuth2 API docs",
 "The authorization request needs a code_challenge, and S256 is the only supported method. redirect_uri must match one of the URIs set on the client application exactly. On success the user is redirected with an authorization code.",
 ["Snyk account","Client application with redirect URIs","PKCE implementation"],
 [("human","Create the client application","Set redirect URIs."),("agent","Run PKCE with S256","Plain challenge is not supported.")],
 ["Only the S256 code challenge method is supported (Snyk docs).","redirect_uri must match a configured URI exactly."],["Own the Snyk organization"],[("OAuth2 API","https://docs.snyk.io/snyk-api/oauth2-api")],[],[],"high"))
G.append(simple("openrouter","OpenRouter","Developer tools","https://openrouter.ai/docs/use-cases/oauth-pkce",1,"No registration: PKCE flow returns a user API key.","About 20 minutes","None stated","OpenRouter OAuth PKCE docs",
 "Send users to openrouter.ai/auth with a callback_url and a PKCE code_challenge (S256). PKCE is mandatory because the code can be exchanged for an API key on the user's account. Generate a new code_verifier for every request and never put it in a URL.",
 ["OpenRouter account for the user","callback_url","PKCE implementation"],
 [("agent","Build the PKCE flow","Derive code_challenge, send the user to /auth."),("agent","Exchange the code","The result is an API key on the user's account.")],
 ["PKCE is mandatory: without it anyone holding the code could take the key (OpenRouter docs).","Generate a new code_verifier for every authorization request."],["The end user logs in and authorizes"],[("OAuth PKCE","https://openrouter.ai/docs/use-cases/oauth-pkce")],[],[],"high"))
G.append(simple("evernote","Evernote","Productivity","https://dev.evernote.com/",3,"OAuth 1.0a style flow needing an API key from Evernote.","Not stated","Not stated","Evernote authentication docs",
 "Authentication uses a temporary token request with oauth_consumer_key, nonce and signature, and a callback URL (localhost is fine for development). The user must approve access on the evernote.com domain.",
 ["Evernote API key","Callback URL","Request signing"],
 [("human","Obtain an API key","Evernote issues the key."),("agent","Implement the signed temporary-token flow","Redirect the user to evernote.com to approve.")],
 ["The user must approve access from the Evernote domain, www.evernote.com (Evernote docs)."],["Own the Evernote developer account"],[("Authentication","https://dev.evernote.com/doc/articles/authentication.php")],[],["How API keys are obtained and any production activation were not in the page read."],"low"))
G.append(simple("mixcloud","Mixcloud","Media","https://www.mixcloud.com/developers/",1,"Self-serve app registration.","About 30 minutes","None stated","Mixcloud developer docs",
 "redirect_uri must be one of the URIs you register and is compared as an exact string. Web apps use an https URL, native apps use their own scheme plus PKCE, and local servers use http://127.0.0.1 or [::1] on any port (use the IP, not localhost).",
 ["Mixcloud account","Registered app","Registered redirect URIs"],
 [("human","Register the app","Add redirect URIs in developer tools."),("agent","Run the flow","Native apps must use PKCE.")],
 ["Redirect URIs are compared as exact strings, case and percent-encoding included (Mixcloud docs).","Use 127.0.0.1 or [::1], not localhost."],["Own the Mixcloud account"],[("Developers","https://www.mixcloud.com/developers/")],[],[],"high"))
G.append(simple("digitalocean","DigitalOcean","Developer tools","https://docs.digitalocean.com/reference/api/oauth/",2,"Self-serve apps, confidential or public, with dynamic client registration.","About 1 hour","Not stated","DigitalOcean OAuth docs",
 "Register a confidential app for a client ID and secret, or a public client with no secret that must use PKCE (native, CLI and MCP clients). Public clients can also register dynamically. The callback URL must match one provided at registration.",
 ["DigitalOcean account","Registered application","Callback URL"],
 [("human","Register the application","Choose confidential or public."),("agent","Run the code flow","Public clients require a PKCE code challenge.")],
 ["PKCE code challenge is required for public clients (DigitalOcean docs).","Callback URL must match one given at registration."],["Own the DigitalOcean account"],[("OAuth API","https://docs.digitalocean.com/reference/api/oauth/")],[],[],"high"))
save("a7",G)
