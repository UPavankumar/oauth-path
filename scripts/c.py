# usage: c.py url::regex [url::regex ...]  prints sentences matching regex
import sys,re,urllib.request,html
cache={}
def get(u):
    if u in cache: return cache[u]
    r=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'})
    t=urllib.request.urlopen(r,timeout=20).read().decode('utf8','ignore')
    t=re.sub(r'(?is)<(script|style|nav|footer|header)[^>]*>.*?</\1>',' ',t)
    t=re.sub(r'(?i)</(p|li|h\d|tr|div|td)>','\n',t); t=re.sub(r'<[^>]+>',' ',t); t=html.unescape(t)
    cache[u]=[re.sub(r'\s+',' ',l).strip() for l in t.split('\n') if len(l.strip())>25]; return cache[u]
for a in sys.argv[1:]:
    u,rx=a.split('::',1)
    try: ls=get(u)
    except Exception as e: print('##',u[-60:],'ERR',str(e)[:50]); continue
    hits=[l for l in ls if re.search(rx,l,re.I)][:2]
    print('##',u[-55:],'|',rx); [print('   ',h[:300]) for h in hits] or None
    if not hits: print('    (none)')
