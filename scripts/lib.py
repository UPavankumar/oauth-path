import json,os
OUT=os.path.join(os.path.dirname(__file__),'..','data','guides')
os.makedirs(OUT,exist_ok=True)
DATE='2026-12-06'
METHOD='Written from the cited provider documentation, fetched and read on 2026-12-06. Setup was not attempted against the provider. Review times appear only where a cited page states them.'
PREP=('agent','Plan the integration','Read the docs below and list the scopes you really need, the redirect URLs for each environment, and the data you will store.')
TEST=('agent','Test the flow end to end','After you hand over the client ID and secret, an agent can store them as secrets, run the authorization and token exchange, and report any redirect or scope errors.')
def g(slug,name,cat,site,d,why,setup,wait,basis,summary,reqs,steps,gotchas,aic,hm,sources,blocked=None,unknown=None,conf='medium'):
    guide=dict(slug=slug,name=name,category=cat,website=site,difficulty=d,difficulty_reason=why,
      time=dict(setup=setup,approval_wait=wait,basis=basis),summary=summary,requirements=reqs,
      steps=[dict(who=w,title=t,detail=x) for (w,t,x) in [PREP]+steps+[TEST]],
      gotchas=gotchas,agent_can=aic,human_must=hm,if_blocked=blocked or [],unknowns=unknown or [],
      sources=[dict(title=a,url=b) for a,b in sources],
      verified=dict(date=DATE,method=METHOD,confidence=conf))
    return guide
def save(name,guides):
    with open(os.path.join(OUT,name+'.json'),'w') as f: json.dump(guides,f,indent=1,ensure_ascii=False)
    print(name,len(guides))
AGENT_STD=['Read the provider docs and draft the scope list, redirect URLs and consent-screen text','Write and test the authorization-code and token-refresh code','Store the client ID and secret as environment secrets once you provide them','Draft any review or verification submission text for you to check']
