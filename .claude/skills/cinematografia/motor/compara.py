import json,subprocess,numpy as np
r=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,'f4')
v,g=r('voz.wav'),r('solo-mez.wav');db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1)
def p90(x):
    c=[np.sqrt((q**2).mean()) for q in np.array_split(x,max(1,len(x)//3200))];return round(20*np.log10(np.percentile(c,90)+1e-9),1)
D={}
for e in json.load(open('escenas.json')):
    a,b=int(e[1]*16000),int((e[1]+e[2])*16000);D.setdefault(e[0],[]).append((p90(v[a:b]),p90(g[a:b])))
for k,L in D.items():print(k.ljust(12),' '.join(f'{x[1]-x[0]:.0f}' for x in L),'dB bajo la voz | fondo',L[0][1])
print('voz',db(v),'fondo',db(g))
