import json,re
T=json.load(open('tiempos.json'));f=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t%3600//60,t%60,round(t%1*1000)%1000)
o=[]
for s in T['s']:
    w=s['text'].split();n=max(1,-(-len(s['text'])//72));k=-(-len(w)//n);P=[w[i:i+k] for i in range(0,len(w),k)]
    L=sum(len(' '.join(p)) for p in P);a=s['start'];d=s['end']-a
    for p in P:
        b=a+d*len(' '.join(p))/L;o.append((a,b,' '.join(p)));a=b
for k,(a,b,t) in enumerate(o):o[k]=(a,b,t.replace('equis ocho','X8').replace('Catorce y Medio','14ymedio'))
open('subtitulos.srt','w').write('\n'.join(f'{i+1}\n{f(a)} --> {f(b)}\n{t}\n' for i,(a,b,t) in enumerate(o)))
