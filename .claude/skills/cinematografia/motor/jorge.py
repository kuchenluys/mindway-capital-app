# Voz de Jorge (edge-tts) con autocorrección: a veces dice "quiuba" en vez de "Cuba".
# Mide cada Cuba/cubano/cubana y, si sale mal, cambia cómo se escribe SOLO esa palabra y vuelve a grabar.
import asyncio,os,re,subprocess,certifi
import numpy as np
CA='/root/.ccr/ca-bundle.crt' # certificados del proxy de la nube
if os.path.exists(CA):certifi.where=lambda:CA
import edge_tts
PX=os.environ.get('HTTPS_PROXY')or os.environ.get('https_proxy')
FORMAS=['ku','cu','kú','cuu'];SR=10000;LIMITE=1250 # Hz: "cu" ronda 750 y "quiu" pasa de 1300
async def graba(t):
    W=[];b=b''
    async for c in edge_tts.Communicate(t,'es-MX-JorgeNeural',rate='+4%',pitch='-2Hz',proxy=PX,boundary='WordBoundary').stream():
        if c['type']=='audio':b+=c['data']
        elif c['type']=='WordBoundary':W.append((c['text'],c['offset']/1e7,c['duration']/1e7))
    return b,W
def formantes(x):
    x=np.append(x[0],x[1:]-.97*x[:-1])*np.hamming(len(x));n=12;r=np.correlate(x,x,'full')[len(x)-1:][:n+1]
    m=np.array([[r[abs(i-j)]for j in range(n)]for i in range(n)]);z=np.roots(np.r_[1,-np.linalg.solve(m+np.eye(n)*r[0]*1e-6,r[1:])])
    return sorted(f for f,w in((np.angle(q)*SR/2/np.pi,-np.log(abs(q))*SR/np.pi)for q in z if q.imag>0)if f>200 and w<600)
def mide(b,W):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','-','-ac','1','-ar',str(SR),'-f','s16le','-'],input=b,capture_output=True).stdout,'<i2').astype(float);o=[]
    for w,a,d in W:
        if not re.match(r'[ck][uú]+ba(n[oa]s?)?\b',w.strip('¿¡"(').lower()):continue
        f=[]
        for t in np.arange(a,a+min(d*.65,.25),.01):
            q=x[int(t*SR):int(t*SR)+300]
            if len(q)==300 and q.std()>500:
                z=formantes(q)
                if len(z)>1 and z[0]<450:f.append(z[1])
        o.append(float(np.median(f[:7]))if f else 0)
    return o
def voz(texto,sale):
    P=re.split(r'\b(cu)(?=ba(?:n[oa]s?)?\b)',texto,flags=re.I);n=len(P)//2
    k=[1 if re.match(r'ban',P[2*i+2])else 0 for i in range(n)];mejor=None
    for intento in range(7):
        q=P[:]
        for i in range(n):
            f=FORMAS[k[i]%4];q[2*i+1]=f.capitalize()if P[2*i+1][0]=='C'else f
        b,W=asyncio.run(graba(''.join(q)))
        if len(b)<1000:raise SystemExit('ERROR: Jorge no respondió. Avísale a Luis; no cambies de voz.')
        m=mide(b,W)
        if len(m)!=n:raise SystemExit(f'ERROR: esperaba {n} palabras Cuba/cubano y medí {len(m)}')
        mal=[i for i in range(n)if m[i]>LIMITE or not m[i]]
        if mejor is None or len(mal)<mejor[0]:mejor=(len(mal),b,[P[2*i][-20:]+P[2*i+1]+P[2*i+2][:12]for i in mal],W)
        if not mal:break
        for i in mal:k[i]+=1
    import json;json.dump(mejor[3],open(sale+'.json','w'),ensure_ascii=False)
    open(sale,'wb').write(mejor[1]);print(f'{n} veces Cuba/cubano; intentos {intento+1}; mal pronunciadas: {mejor[2]or"ninguna"}')
    return not mejor[0]
