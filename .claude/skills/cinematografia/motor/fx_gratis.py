# Sonidos reales gratuitos (BigSoundBank, CC0: uso comercial, sin Content ID) para mezcla.py. Uso: python3 fx_gratis.py fx
# Plan B cuando Higgsfield no esté activo. Licencia: https://bigsoundbank.com/licenses.html
import sys,os,subprocess,numpy as np,urllib.request,time
O=sys.argv[1];C='fx-crudos';os.makedirs(O,exist_ok=True);os.makedirs(C,exist_ok=True);SR=48000
def lee(i,vel=1,a=0,d=None,f=''):
    p=f'{C}/{i}.mp3'
    if not os.path.exists(p):
        b=urllib.request.urlopen(urllib.request.Request(f'https://bigsoundbank.com/UPLOAD/mp3/{i}.mp3',headers={'User-Agent':'Mozilla/5.0'}),timeout=90).read();open(p,'wb').write(b);time.sleep(.3)
    af=f'aresample={SR},asetrate={int(SR*vel)},aresample={SR}'+(','+f if f else '')
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-af',af,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').reshape(-1,2).copy()
    x=x[int(a*SR):];return x[:int(d*SR)] if d else x
def n(x,db=-18):return x*10**(db/20)/(np.sqrt((x**2).mean())+1e-9)
def fin(x,e=.01,s=.3):
    x=x.copy();a=max(1,int(e*SR));z=min(len(x),int(s*SR));x[:a]*=np.linspace(0,1,a)[:,None];x[-z:]*=np.linspace(1,0,z)[:,None];return x
def capa(T,*L):
    y=np.zeros((int(T*SR),2))
    for x,t in L:
        i=int(t*SR);m=min(len(x),len(y)-i)
        if m>0:y[i:i+m]+=x[:m]
    return y
def bucle(x,T,k=1.):
    k=int(k*SR);r=np.linspace(0,1,k)[:,None]
    while len(x)<T*SR:x=np.concatenate([x[:-k],x[-k:]*(1-r)**.5+x[:k]*r**.5,x[k:]])
    return x[:int(T*SR)]
def aprieta(x,k=2.2): # baja los picos para que suene fuerte sin tapar lo demás
    r=np.sqrt((x**2).mean(1));r=np.sqrt((x[r>r.max()*.05]**2).mean());return np.tanh(x/(r*k))*r*k
def guarda(nm,x):
    x=x*.89/np.abs(x).max();subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-b:a','256k',f'{O}/{nm}.mp3'],input=x.astype('f4').tobytes(),check=True);print(nm,round(len(x)/SR,1),'s')
AG='treble=g=7:f=2500'
# avión: tres pasadas reales encadenadas
P=[fin(n(lee(i,v,a,6.4,AG)),.9,1.4) for i,v,a in(('3004',1,2.4),('3008',1.08,2),('3006',.92,2),('3005',1,2))]
guarda('jet',capa(21,*[(p,k*4.9) for k,p in enumerate(P)]))
# explosiones: detonación + estallido lejano + trueno cercano, en los tiempos que espera mezcla.py
def golpe(tr,v,a,d):
    return fin(capa(d,(n(lee('1808',.6),-8),0),(n(lee('1807',.45),-8),.01),(n(lee('1023',.8,0,1.2),-14),0),(fin(n(lee(tr,v,a,d,'treble=g=9:f=1500,bass=g=-4:f=90'),-13),.004,.8),.02),(fin(n(lee('1341',.9,0,d,'treble=g=6:f=1800'),-21),.05,.8),.08)),.001,.7)
guarda('explosion',aprieta(capa(18.2,(golpe('3181',.85,.6,2.6),0),(golpe('3182',.85,3.2,3),7.2),(golpe('3180',.9,0,2.6),11.45),(golpe('3115',.8,1.6,3.2),14.75))))
guarda('explosion2',aprieta(fin(lee('3181',.6,.5,14,'lowpass=f=1600,treble=g=5:f=500'),.004,3)))
guarda('gas',capa(30,(bucle(n(lee('1341',1,2),-18),30),0),(bucle(n(lee('0987',1),-20),30),0)))
guarda('dron',bucle(lee('3546',1,5,24),24));guarda('lluvia',lee('1290',1,0,78));guarda('radar',lee('1920',.8))
guarda('prensa',capa(20,(n(lee('3515',1,5,20),-27),0),(bucle(n(lee('2389',1,0,5),-20),20,.4),0)))
guarda('foto',capa(1,(lee('0307'),0)));guarda('tono',bucle(lee('0766',1,.2,2.8),12,.1))
guarda('tension',capa(80,(bucle(n(lee('0697',.5,2,80,'lowpass=f=220'),-19),80,3),0),(bucle(n(lee('1714',.6,0,80,'lowpass=f=700'),-23),80,3),0)))
guarda('viento',lee('0146',1,40,38));guarda('bandera',lee('1633'));guarda('sala',bucle(lee('0174'),20))
guarda('reja',aprieta(capa(5,(fin(n(lee('2355',.8,0,1.9),-22),.1,.4),0),(n(lee('2355',.55,.75,1.8),-12),2.45),(n(lee('0359',.8,0,1.2),-24),2.6))))
guarda('golpe',aprieta(fin(capa(4.5,(n(lee('2341',.45),-12),0),(n(lee('1484',.5,0,4),-19),0)),.002,2)))
