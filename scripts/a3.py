from lib import *
from a2_helpers import simple
G=[]
G.append(simple('mailchimp','Mailchimp','Marketing','https://mailchimp.com/developer/',2,'Self-serve registered app with a redirect URI.','About 1 hour','Not stated','Mailchimp OAuth 2 guide',
 'Register an app, set a redirect URI reachable by the user\'s browser, and exchange the authorization code. http://127.0.0.1 is allowed for local development.',
 ['Mailchimp account','Registered app (client ID and secret)','Redirect URI'],
 [('human','Register the app in Mailchimp','Get the client ID and secret.'),('agent','Wire the redirect','Use a reachable redirect URI; localhost form is allowed for development.')],
 ['The redirect URI must be reachable by the user\'s browser. For local development the guide permits http://127.0.0.1:3000/ style URIs.'],['Own the Mailchimp account'],[('Access user data with OAuth 2','https://mailchimp.com/developer/marketing/guides/access-user-data-oauth-2/')],[],['Review steps for public apps were not in the page read.']))
G.append(simple('intercom','Intercom','Customer support','https://developers.intercom.com/',2,'OAuth is a setting in the Developer Hub for each development workspace.','About 1 hour','Not stated','Intercom OAuth setup guide',
 'Every development workspace can use OAuth: tick Use OAuth on the Authentication page in the Developer Hub, then add redirect URLs and permissions.',
 ['Intercom Developer Hub app','Redirect URLs','Permissions'],
 [('human','Enable OAuth in the Developer Hub','Tick Use OAuth on the Authentication page.'),('agent','Configure redirect URLs and permissions','The page says you can include testing as well as production redirect URLs.')],
 ['The user sees the permissions you request and approves before being redirected back.'],['Own the Intercom workspace'],[('Setting up OAuth','https://developers.intercom.com/docs/build-an-integration/learn-more/authentication/setting-up-oauth')],[],['Whether Intercom reviews public apps was not in the page read.']))
G.append(simple('docusign','DocuSign','Documents','https://developers.docusign.com/',3,'Authorization code grant needs a user present. Go-live needs more than setup.','Not stated','Not stated in the page read','DocuSign authorization code grant docs',
 'The authorization code grant needs the user present, so it cannot serve autonomous apps. Confidential clients must secure a client secret; public clients use PKCE.',
 ['DocuSign developer account and integration key','Redirect URI','Secure client secret storage, or PKCE for public clients'],
 [('human','Create an integration key','Done in the DocuSign developer account.'),('agent','Choose confidential or public flow','Public flow uses code_challenge and code_verifier with S256.')],
 ['Authorization code grant cannot be used by autonomous applications because the user must be present (DocuSign docs).'],['Own the DocuSign developer account'],[('Authorization code grant','https://developers.docusign.com/platform/auth/authcode/')],[],['Go-live review steps were not in the page read.'],'low'))
G.append(simple('twitch','Twitch','Media','https://dev.twitch.tv/console/apps',1,'Self-serve app registration, no review described.','About 20 minutes','None stated','Twitch app registration docs',
 'Register in the developer console, set a unique name and OAuth redirect URL, and create a client secret for the authorization code flow.',
 ['Twitch account with verified email','Unique application name','Client secret for authorization code flow'],
 [('human','Verify your Twitch email and register','Twitch emails you to verify the account first.'),('human','Create a client secret','Click New Secret to generate it.')],
 ['The application name must be unique among all Twitch applications.'],['Own the Twitch account'],[('Register your app','https://dev.twitch.tv/docs/authentication/register-app/')],[],[],'high'))
G.append(simple('strava','Strava','Fitness','https://www.strava.com/settings/api',2,'Self-serve app with a callback domain. Rate and athlete limits are not in the page read.','About 30 minutes','Not stated','Strava authentication docs',
 'Create an API application with a callback domain. The redirect URI must be within that domain; localhost and 127.0.0.1 are allowed.',
 ['Strava account','Callback domain','Scopes such as activity read or write'],
 [('human','Create the API application','Set the authorization callback domain.'),('agent','Build the authorize URL','Use response_type=code and an approval prompt setting.')],
 ['redirect_uri must be within the callback domain you registered; localhost and 127.0.0.1 are whitelisted (Strava docs).'],['Own the Strava account'],[('Authentication','https://developers.strava.com/docs/authentication/')],[],['Athlete capacity limits were not in the page read.']))
G.append(simple('square','Square','Payments','https://developer.squareup.com/apps',2,'Self-serve. HTTPS redirect required outside sandbox.','About 1 hour','Not stated','Square OAuth API overview',
 'Sellers approve the permissions you request. Use the code flow with a client secret, or PKCE for public clients. The redirect URL must be HTTPS, except localhost in the sandbox.',
 ['Square developer account and app','HTTPS redirect URL','Client secret for the code flow'],
 [('human','Create the app in the Developer Console','Get the application ID and secret.'),('agent','Build the authorization URL','The seller approves the permissions you requested.')],
 ['The OAuth API requires an HTTPS redirect URL; for Sandbox testing you can use HTTP with localhost (Square docs).'],['Own the Square developer account'],[('OAuth API overview','https://developer.squareup.com/docs/oauth-api/overview')],[],['Whether Square reviews apps before production was not in the page read.']))
save('a3',G)
