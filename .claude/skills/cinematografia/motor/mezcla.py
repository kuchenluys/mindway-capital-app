# Mezcla grabaciones reales sincronizadas con las escenas (Luis: el sonido sintético sonaba robótico).
# Uso: python3 mezcla.py escenas.json carpeta_fx salida.wav     escenas.json = [["explosion",0,6],...] (lo crea `node render.js cine`)
# carpeta_fx: explosion explosion2 jet dron lluvia mar sirena gas apagon prensa radar tension viento (.mp3). Si falta una, esa escena queda solo con la tensión.
import json,sys,os,subprocess,wave,numpy as np
SR=48000;E=json.load(open(sys.argv[1]));FX=sys.argv[2];T=max(e[1]+e[2] for e in E)+.6;N=int(T*SR);Y=np.zeros((N,2));seco=np.zeros((N,2));faltan=set()
def lee(n,c={}):
    if n not in c:
        p=f'{FX}/{n}.mp3'
        if not os.path.exists(p):faltan.add(n);c[n]=None
        else:c[n]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').reshape(-1,2)
    return c[n]
def pon(n,t,d,db,ini=0,ent=.15,sal=.5,eco=0,pan=0):
    """n: archivo; t: segundo del video; d: duración; db: volumen RMS deseado del tramo; ini: desde dónde tomar la grabación"""
    x=lee(n)
    if x is None or t>=T:return
    x=x[int(ini*SR):];m=min(int(d*SR),N-int(t*SR))
    while len(x)<m:k=min(int(.4*SR),len(x)//4);r=np.linspace(0,1,k)[:,None];x=np.concatenate([x[:-k],x[-k:]*(1-r)+x[:k]*r,x[k:]])
    x=x[:m].copy();u=np.sqrt((x**2).reshape(-1).mean())+1e-9;x*=10**(db/20)/u
    a=max(1,min(int(ent*SR),m));z=max(1,min(int(sal*SR),m));x[:a]*=np.linspace(0,1,a)[:,None]**.7;x[-z:]*=np.linspace(1,0,z)[:,None]**1.5
    x*=np.array([min(1,1-pan),min(1,1+pan)]);i=int(t*SR);Y[i:i+m]+=x;seco[i:i+m]+=x*eco
pon('tension',0,T,-27,ini=2,ent=1.5,sal=1.2)
GOLPES=((0,2.6),(7.2,3.0),(11.45,2.6),(14.75,3.2)) # estallidos dentro de explosion.mp3: (inicio, duración)
g=0;ant=None
for n,a,d,*mas in E:
    for h in(mas[0] if mas else[]):pon('golpe',a+h,3.6,-22,ent=.002,sal=1.6,eco=.2) # golpes graves opcionales: ["podio",9,4,[1.1]]
    b,q=n.split(':')[0],1.0 # q: la cola se mete un poco en la escena siguiente para que el corte no se oiga
    if b=='explosion':
        for t0,db,pan in((.55,-20,0),(1.75,-24,-.45),(2.5,-22,.45)):
            i,l=GOLPES[g%4];g+=1
            if t0<d:pon('explosion',a+t0-.02,l,db,ini=i,ent=.002,sal=1.2,eco=.55,pan=pan)
        pon('explosion2',a+.53,5,-27,ent=.002,sal=2,eco=.5);pon('gas',a+.9,d-.9+q,-31,ini=3,ent=.8,sal=1.2)
    elif b=='jets':pon('jet',a-(.15 if ant!='jets' else 0),d+.15+q,-21,ini=3.6 if ant!='jets' else 5.6,ent=.25,sal=1,eco=.12)
    elif b=='drones':pon('dron',a-.15,d+.15+.6,-20,ini=.3,ent=.3,sal=.7,eco=.15)
    elif b=='radar':pon('radar',a,d,-27,sal=.3,eco=.35)
    elif b=='barco':pon('mar',a-.3,d+.3+q,-25,ini=4,ent=.5,sal=1);pon('sirena',a+.5,min(d,4.2),-28,ini=.2,ent=.4,sal=1.5,eco=.5)
    elif b=='refineria':pon('gas',a-.2,d+.2+.7,-25,ini=2.6,ent=.5,sal=.8)
    elif b=='apagon':pon('apagon',a+1.25,3.7,-24,ent=.005,sal=1.2,eco=.4)
    elif b=='calle':pon('lluvia',a-.4,d+.4+q,-24,ini=62 if d<20 else 0,ent=.6,sal=1.2)
    elif b=='podio':pon('prensa',a,d+.4,-27,ini=.2,sal=.5,eco=.25)
    elif b=='fotos':
        for i in range(0 if n.endswith(':2')else 5):pon('foto',a+max(0,i*.3-.05),.9,-21,ent=.002,sal=.3,pan=(-.3,.3,-.2,.3,0)[i])
    elif b=='telefono':pon('tono',a+.1,d-.1,-33 if n.endswith(':2')else-37,ent=.1,sal=.3,eco=.2)
    elif b=='reja':pon('reja',a+.3,min(d,4),-22,ent=.05,sal=1,eco=.4)
    elif b=='hangar':pon('sala',a,d+.4,-33,ent=.4,sal=.6,eco=.3);pon('taller',a+.2,d,-29,ent=.2,sal=.5,eco=.35)
    elif b=='satelite':n=='satelite' and pon('escaner',a+.9,2.8,-24,ent=.05,sal=.5,eco=.3);n!='satelite' and pon('gas',a,d+.6,-31,ini=3,ent=.4,sal=.8);pon('viento',a-.2,d+.6,-33,ent=.4,sal=.8)
    elif b=='celda':
        pon('sala',a,d+.4,-33,ent=.3,sal=.6,eco=.5)
        pon('celda' if not n.endswith(':2') else 'cuchara',a+(.2 if not n.endswith(':2') else .35),min(d,4),-21 if not n.endswith(':2') else -26,ent=.03,sal=1,eco=.55)
    elif b=='onu':pon('sala',a,d+.4,-31,ent=.4,sal=.6,eco=.2)
    elif b=='banderas':pon('bandera' if os.path.exists(f'{FX}/bandera.mp3') else 'viento',a-.2,d+.2+.6,-25,ent=.3,sal=.8)
    elif b=='capitolio':pon('viento',a-.2,d+.2+.6,-27,ent=.4,sal=.8)
    ant=b
# eco natural: espacio abierto, con menos brillo a lo lejos
rn=np.random.default_rng(3);m=int(2.8*SR);t=np.arange(m)/SR;n=N+m
f=np.fft.rfftfreq(n,1/SR);k=1/(1+(f/1700)**2)
for c in(0,1):
    ir=rn.standard_normal(m)*np.exp(-t*2.1)*np.clip((t-.035)*25,0,1);ir/=np.sqrt((ir**2).sum())
    Y[:,c]+=np.fft.irfft(np.fft.rfft(seco[:,c],n)*np.fft.rfft(ir,n)*k,n)[:N]*.9
z=int(.5*SR);Y[-z:]*=np.linspace(1,0,z)[:,None]
p=max(np.percentile(np.abs(Y),99.9),1e-6);Y*=min(1.5/p,1.9);Y=np.where(np.abs(Y)>.6,np.sign(Y)*(.6+.36*np.tanh((np.abs(Y)-.6)/.36)),Y)
w=wave.open(sys.argv[3],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((Y*32767).astype('<i2').tobytes());w.close()
print(round(T,1),'s; pico antes del limitador',round(float(p),2),'; faltan:',', '.join(sorted(faltan))or'ninguna')
