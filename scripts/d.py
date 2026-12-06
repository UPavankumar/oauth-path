import sys,re,subprocess,html
RX=re.compile(r'(review|approv|verif|audit|marketplace|listing|partner|publish|production|development mode|sandbox|public|private|unlisted|redirect|callback|scope|business days|weeks|fee|paid|plan|admin|workspace|tier|rate limit)',re.I)
N=int(sys.argv[1])
def get(u):
    t=subprocess.run(['curl','-sL','-m','20','-A','Mozilla/5.0',u],capture_output=True).stdout.decode('utf8','ignore')
    t=re.sub(r'(?is)<(script|style|nav|footer|header|svg)[^>]*>.*?</\1>',' ',t)
    t=re.sub(r'(?i)</(p|li|h\d|tr|div|td)>','\n',t); t=re.sub(r'<[^>]+>',' ',t); t=html.unescape(t)
    return [re.sub(r'\s+',' ',l).strip() for l in t.split('\n') if len(l.strip())>35]
for u in sys.argv[2:]:
    ls=get(u); print('##',u.replace('https://',''),len(ls))
    seen=set();k=0
    for l in ls:
        if RX.search(l) and l[:60] not in seen:
            seen.add(l[:60]); print(' -',l[:210]); k+=1
            if k>=N: break
