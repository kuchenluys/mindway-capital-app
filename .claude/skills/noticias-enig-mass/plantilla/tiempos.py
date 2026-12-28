import re,json,subprocess
off=0;out=[];GAP=.55
tok=lambda s:len(re.findall(r'\w+',s))
for i in range(1,9):
    t=open(f'partes/{i}.txt').read().replace('\n',' ').strip()
    W=json.load(open(f'cruda-{i}.mp3.json'));n=[tok(w[0]) for w in W]
    S=[x.strip() for x in re.findall(r'[^.?!:]+[.?!:]+',t)]
    if sum(n)!=tok(t):print('OJO parte',i,sum(n),tok(t))
    j=0
    for s in S:
        k=tok(s);a=j
        while k>0 and j<len(W):k-=n[j];j+=1
        out.append(dict(part=i,text=s,start=round(off+W[a][1],2),end=round(off+W[j-1][1]+W[j-1][2],2),w=[[w[0],round(off+w[1],2)] for w in W[a:j]]))
    off+=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'voz-{i}.mp3'],capture_output=True,text=True).stdout)+GAP
json.dump(dict(total=off,s=out),open('tiempos.json','w'),ensure_ascii=False)
print(off)
for k,o in enumerate(out):print(k,o['part'],o['start'],round(o['end']-o['start'],1),o['text'])
