from lib import *
def simple(slug,name,cat,site,d,why,setup,wait,basis,summary,reqs,steps,gotchas,hm,sources,blocked=None,unknown=None,conf='medium'):
    return g(slug,name,cat,site,d,why,setup,wait,basis,summary,reqs,steps,gotchas,AGENT_STD,hm,sources,blocked,unknown,conf)
