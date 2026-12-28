# une las palabras del guion con los tiempos exactos de la transcripción -> palabras.json
import json,re,unicodedata,difflib,sys
n=lambda s:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode()).replace('havana','habana')
G=[w for w in open('guion.txt').read().split()]
T=json.load(open('voz-1_transcript.json'))['word_timestamps'];g=[n(w) for w in G];t=[n(w['word']) for w in T];R=[None]*len(G);k=0
for op,a,b,c,d in difflib.SequenceMatcher(None,g,t,autojunk=False).get_opcodes():
    if op=='equal':
        for i in range(b-a):R[a+i]=(T[c+i]['start'],T[c+i]['end'])
    elif b>a and d>c: # p. ej. "treinta y dos" = "32"
        A,Z=T[c]['start'],T[d-1]['end'];L=[len(x)+1 for x in g[a:b]];s=0
        for i,l in enumerate(L):R[a+i]=(A+(Z-A)*s/sum(L),A+(Z-A)*(s+l)/sum(L));s+=l
        k+=b-a
assert all(R),[G[i] for i,x in enumerate(R) if not x]
json.dump([dict(x=w,a=round(r[0],3),z=round(r[1],3)) for w,r in zip(G,R)],open('palabras.json','w'),ensure_ascii=False);print(len(G),'palabras;',k,'estimadas')
if k>len(G)*.1:sys.exit('REVISA LA VOZ: la transcripción no coincide con el guion')
