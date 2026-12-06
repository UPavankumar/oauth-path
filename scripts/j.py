import sys,re,subprocess,concurrent.futures as cf
RX=re.compile(r'(app review|review process|approv|verif|audit|production|development|sandbox|business days|weeks|partner|marketplace|publish|rate limit|limited to|requires|must be)',re.I)
def f(u):
    t=subprocess.run(['curl','-sL','-m','40','https://r.jina.ai/'+u],capture_output=True).stdout.decode('utf8','ignore')
    t=re.sub(r'\]\(https?:[^)]*\)',']',t)
    ls=[re.sub(r'\s+',' ',l).strip() for l in t.split('\n') if len(l.strip())>40]
    out=[];seen=set()
    for l in ls:
        if RX.search(l) and l[:50] not in seen: seen.add(l[:50]); out.append(' - '+l[:220])
        if len(out)>=int(sys.argv[1]): break
    return '## '+u.replace('https://','')+' ('+str(len(ls))+')\n'+'\n'.join(out)
with cf.ThreadPoolExecutor(8) as ex:
    for r in ex.map(f,sys.argv[2:]): print(r)
