from lib import *
from a2_helpers import simple
G=[]
G.append(simple("webex","Webex (Cisco)","Communication","https://developer.webex.com/",1,"Self-serve integration, no review described.","About 30 minutes","None stated","Webex Login with Webex docs",
 "Create an integration and direct the user to the authorization endpoint with response_type=code, client_id, scope, state and redirect_uri. The user signs in and the server appends the code to the redirect URI fragment. Device Grant flow covers TVs but not OpenID Connect scopes.",
 ["Webex developer account","Integration","Redirect URI"],
 [("human","Create the integration","Scopes are optional for Login with Webex."),("agent","Run the code flow","Exchange the code for tokens.")],
 ["Device Grant flow does not support OpenID Connect scopes (Webex docs)."],["Own the Webex account"],[("Login with Webex","https://developer.webex.com/docs/login-with-webex")],[],[],"high"))
G.append(simple("amazon","Login with Amazon","Commerce","https://developer.amazon.com/loginwithamazon/console/site/lwa/overview.html",2,"Self-serve app; PKCE required for browser-based apps.","About 1 hour","Not stated","Login with Amazon authorization code grant docs",
 "Direct the browser to the Amazon authorization URI. scope must be profile, profile:user_id, postal_code or a combination. PKCE is required for browser-based apps and recommended everywhere, S256 recommended.",
 ["Amazon developer account","Login with Amazon app","Redirect URI"],
 [("human","Create the app in the developer console","Get client ID and secret."),("agent","Run the code flow with PKCE","Browsers cannot store client_secret safely.")],
 ["PKCE is required for browser-based apps (Amazon docs).","scope must be one of the profile scopes listed."],["Own the Amazon developer account"],[("Authorization code grant","https://developer.amazon.com/docs/login-with-amazon/authorization-code-grant.html")],[],[],"high"))
G.append(simple("pinterest-v2","Pinterest API","Social","https://developers.pinterest.com/",3,"Apps are reviewed; Trial access is granted after approval.","About 1 hour","Not stated","Pinterest authentication docs",
 "Application requests are reviewed by Pinterest and you get an email when approved or denied. Approved Trial apps appear on My apps. redirect_uri values must exactly match those in the app profile. Trial apps can mint test tokens that expire after 24 hours.",
 ["Pinterest account","App submission for review","Registered redirect URIs"],
 [("human","Submit the app for review","Pinterest emails the decision."),("agent","Run OAuth or mint a test token","Test tokens expire after 24 hours.")],
 ["Apps must be reviewed and approved before access (Pinterest docs).","redirect_uri must exactly match the app profile."],["Own the Pinterest account"],[("Authentication","https://developers.pinterest.com/docs/getting-started/authentication/")],[],["Review timing was not stated in the page read."],"high"))
save("a8",G)
