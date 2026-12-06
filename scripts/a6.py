from lib import *
from a2_helpers import simple
G=[]
G.append(simple("wikimedia","Wikimedia (Wikipedia)","Developer tools","https://www.mediawiki.org/wiki/OAuth",2,"Owner-only consumers need no review; consumers for other users go through a review on the wiki.","About 1 hour","Not stated","Wikimedia OAuth for developers",
 "Register an application, called a consumer, on the wiki. An owner-only consumer needs no review or authorization but only works for your own account; a consumer for other users goes through a review. Effective permissions are the intersection of the consumer's grants and the user's own permissions.",
 ["A Wikimedia account","A registered consumer","Callback URL for public consumers"],
 [("human","Register the consumer","Give enough information for admins and users to judge trust."),("human","Choose owner-only or public","Owner-only skips review but only acts as you."),("agent","Run the OAuth flow","The callback URL is checked as an extra layer of security.")],
 ["Actual permissions are the intersection of the consumer's grants and the user's permissions (Wikimedia docs).","Owner-only consumers do not need to be reviewed or authorized."],["Own the Wikimedia account"],[("OAuth for developers","https://www.mediawiki.org/wiki/OAuth/For_Developers")],[],["Review steps and timing for public consumers were not in the page read."],"high"))
G.append(simple("openstreetmap","OpenStreetMap","Developer tools","https://www.openstreetmap.org/",1,"Self-serve app registration on your profile, no review described.","About 30 minutes","None stated","OpenStreetMap OAuth wiki",
 "Register an OAuth 2 application on your account. Redirect URIs must use https unless they start with http://127.0.0.1, and the out-of-band URI urn:ietf:wg:oauth:2.0:oob is allowed. Scope names differ from the old OAuth 1.0a permissions: the allow_ prefix was dropped.",
 ["OpenStreetMap account","Registered OAuth 2 application","Redirect URIs"],
 [("human","Register the application","List the allowed redirect URIs."),("agent","Pick the scopes","write_changeset_comments is included in write_api but can be requested alone; read_gpx covers private GPS traces.")],
 ["Redirect URIs must be https unless they start with http://127.0.0.1 (OSM wiki).","OAuth 2 scope names drop the allow_ prefix used by OAuth 1.0a."],["Own the OpenStreetMap account"],[("OAuth","https://wiki.openstreetmap.org/wiki/OAuth")],[],[],"high"))
G.append(simple("tumblr","Tumblr","Social","https://www.tumblr.com/docs/en/api/v2",2,"Self-serve app registration; tight daily rate limits.","About 1 hour","Not stated","Tumblr API v2 docs",
 "Register an app to get OAuth credentials for the v2 API. The API is rate limited several ways and answers 429 when a consumer hits one: there is a global limit per consumer, and a user can publish at most 250 new posts, including reblogs, per day.",
 ["Tumblr account","Registered app","Redirect URI"],
 [("human","Register the app","Done in the Tumblr app settings."),("agent","Plan for rate limits","Handle 429 responses and the per-day caps.")],
 ["A user can publish at most 250 new posts per day, including reblogs (Tumblr docs).","Daily limits are per calendar day on Tumblr's server clocks."],["Own the Tumblr account"],[("API v2","https://www.tumblr.com/docs/en/api/v2")],[],["The exact global rate limit numbers were not in the page read."]))
G.append(simple("unsplash","Unsplash","Media","https://unsplash.com/developers",3,"Apps start in demo mode; production rate limits need an approved application.","About 1 hour","Not stated","Unsplash API documentation",
 "Register as a developer and set up your application. New apps start in demo mode; when you are ready for production you follow the Apply for Production instructions, and if approved your rate limit is raised to the full amount.",
 ["Unsplash developer account","Registered application","OAuth for user actions"],
 [("human","Register the application","Build against demo mode first."),("human","Apply for production","Submit the application for a higher rate limit once it follows the guidelines.")],
 ["Production access requires an approved application; demo mode is the default (Unsplash docs)."],["Own the Unsplash developer account","Submit the production application"],[("API documentation","https://unsplash.com/documentation")],[],["Review timing and the demo rate limit numbers were not in the page read."],"high"))
G.append(simple("patreon","Patreon","Social","https://www.patreon.com/portal/registration/register-clients",2,"Self-serve client registration; API v1 retires October 7, 2026.","About 1 hour","Not stated","Patreon developer docs",
 "Register a client on the Clients and API Keys page and build the OAuth redirect flow. Public API v1 retires on October 7, 2026, so create a v2 client and migrate any v1 integration before that date.",
 ["Patreon account","Registered v2 client","Redirect URI"],
 [("human","Register the client","Create it on the Clients and API Keys page."),("agent","Build the OAuth flow","Resolve the OAuth redirect against API v2.")],
 ["Public API v1 stops working after October 7, 2026; migrate to API v2 and create a new v2 client (Patreon docs)."],["Own the Patreon account"],[("Developer documentation","https://docs.patreon.com/")],[],[],"high"))
G.append(simple("sourcehut","SourceHut","Developer tools","https://sourcehut.org/",2,"Self-serve OAuth client; only confidential clients are supported.","About 1 hour","Not stated","SourceHut OAuth documentation",
 "Register an OAuth client on meta.sr.ht. Only confidential clients are supported: public clients are not allowed, which matters for native applications. Scopes are formatted as service/scope:access, such as a service plus SSH_KEYS with an access kind.",
 ["SourceHut account","Registered OAuth client","A server that can hold the secret"],
 [("human","Register the client","Done in meta.sr.ht."),("agent","Format scopes correctly","Use the service/scope:access format per the docs.")],
 ["Only confidential clients are supported; public clients are not allowed (SourceHut docs).","Scope strings use the format service/scope:access kind."],["Own the SourceHut account"],[("OAuth documentation","https://man.sr.ht/meta.sr.ht/oauth.md")],[],[],"high"))
G.append(simple("meetup","Meetup","Social","https://www.meetup.com/api/authentication/",2,"Self-serve OAuth client; strict redirect URL matching rules.","About 1 hour","Not stated","Meetup authentication docs",
 "Register a new OAuth client or add a redirect_uri to an existing one. On authorization, the redirect URL's host and port must exactly match the registered callback URL, and the path must be a subdirectory of it. Members authorize at secure.meetup.com/oauth2/authorize.",
 ["Meetup account","Registered OAuth client","Callback URL"],
 [("human","Register the OAuth client","Set the callback URL; edit an existing client to add redirect URIs."),("agent","Build the authorize redirect","Send members to secure.meetup.com/oauth2/authorize with response_type=code.")],
 ["The redirect URL's host and port must exactly match the callback URL, and its path must be a subdirectory of the callback URL (Meetup docs)."],["Own the Meetup account"],[("Authentication","https://www.meetup.com/api/authentication/")],[],[],"high"))
G.append(simple("drip","Drip","Marketing","https://developer.drip.com/",2,"Private integrations use an API token; public integrations must use OAuth.","About 1 hour","Not stated","Drip API documentation",
 "Private integrations can use your personal API token as the Basic Auth username. Public integrations, where your customers authorize their own Drip accounts, must use OAuth 2: register your application with Drip to receive a client id and secret, and enter a valid callback URL before the application can be activated.",
 ["Drip account","Registered application","Callback URL"],
 [("human","Register the application","Drip supplies the client id and secret."),("agent","Run the OAuth flow","Pass the user's OAuth token as the access_token.")],
 ["A valid callback URL must be entered before the application can be activated (Drip docs).","API tokens are for private integrations only; public integrations must use OAuth."],["Own the Drip account"],[("API documentation","https://developer.drip.com/")],[],["How the application registration is submitted and reviewed was not in the page read."]))
G.append(simple("campaignmonitor","Campaign Monitor","Marketing","https://www.campaignmonitor.com/api/",2,"Self-serve app registration with a documented permission list.","About 1 hour","Not stated","Campaign Monitor getting started guide",
 "Register an application, then run the web_server flow: the user approves, Campaign Monitor redirects back, and you exchange the code with grant_type authorization_code. Client-side apps use the user_agent type, and refresh tokens use the refresh_token grant.",
 ["Campaign Monitor account","Registered application with client secret","Redirect URI"],
 [("human","Register the application","Get the client id and secret."),("agent","Choose web_server or user_agent","web_server for server apps, user_agent for client-side."),("agent","Refresh tokens","Use grant_type refresh_token.")],
 ["Every OAuth application must specify the permissions it needs when requesting access tokens (Campaign Monitor docs)."],["Own the Campaign Monitor account"],[("Getting started","https://www.campaignmonitor.com/api/getting-started/")],[],["Whether Campaign Monitor reviews apps before public use was not in the page read."]))
save("a6",G)
