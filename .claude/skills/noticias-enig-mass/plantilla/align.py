import re,json,subprocess
t=open('guion.txt').read().strip()
marks=['Treinta y dos bombas.','Vamos por orden.','Ahora, la pregunta incómoda.','Pero esto no empezó anoche.','Y sin luz, no hay','Te prometí tres señales.']
idx=[t.index(m) for m in marks]+[len(t)]
GAP=0.55
def sents(s): return [x.strip() for x in re.findall(r'[^.?!:]+[.?!:]+',s.replace('\n',' ')) if x.strip()]
def w(s):
    return len(s)+4*s.count(',')+7
off=0;out=[]
for i in range(6):
    f=f'voz-{i+1}.mp3'
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
    e=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','silencedetect=noise=-32dB:d=0.1','-f','null','-'],capture_output=True,text=True).stderr
    st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',e)];en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',e)]
    sil=[(a,b) for a,b in zip(st,en) if b<d-.1]
    S=sents(t[idx[i]:idx[i+1]]);W=[w(s) for s in S];n=len(S)
    # DP: elegir silencio para cada fin de frase
    rate=d/sum(W);best={(-1):(0,0.0,[])}
    # estado: indice de silencio -> (costo, inicio, ruta)
    state={-1:(0,0.0,[])}
    for k in range(n-1):
        new={}
        for j,(a,b) in enumerate(sil):
            c=min(((co+((a-s)-W[k]*rate)**2/(W[k]*rate)*2-min(b-a,.6)*1.2,b,p+[(s,a)]) for q,(co,s,p) in state.items() if q<j),default=None,key=lambda x:x[0])
            if c:new[j]=c
        state=new
    c=min(((co+((d-s)-W[-1]*rate)**2/(W[-1]*rate)*2,p+[(s,d)]) for co,s,p in state.values()),key=lambda x:x[0])
    for s,(a,b) in zip(S,c[1]): out.append(dict(part=i+1,text=s,start=round(off+a,2),end=round(off+b,2),local=round(b,2)))
    off+=d+GAP
json.dump(dict(total=off,s=out),open('tiempos.json','w'),ensure_ascii=False,indent=0)
print(off)
for k,o in enumerate(out):print(k,o['part'],o['start'],o['local'],o['text'][:60])
