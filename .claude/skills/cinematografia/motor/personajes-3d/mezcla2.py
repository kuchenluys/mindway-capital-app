import numpy as np,subprocess
from snd import lee,SR
from numpy.fft import rfft,irfft
D=62.4;N=int(D*SR);X={}
def g(n):
    if n not in X:X[n]=lee(f'fx/{n}.mp3')
    return X[n]
fxb=np.zeros((N+SR*4,2),np.float32);amb=np.zeros_like(fxb);mus=np.zeros_like(fxb)
def pon(bus,n,t,ini=0,dur=None,db=0,pan=0,vel=1,fi=.004,fo=.12,abs_=False):
    a=g(n);a=a[int(ini*SR):int((ini+dur)*SR) if dur else None].copy()
    if vel!=1:
        q=np.arange(0,len(a)-1,vel);i=q.astype(int);f=(q-i)[:,None];a=a[i]*(1-f)+a[i+1]*f
    p=np.abs(a).max()+1e-9;a=a/p*10**(db/20)
    k=min(int(fi*SR),len(a)//2);a[:k]*=np.linspace(0,1,k)[:,None];k=min(int(fo*SR),len(a)//2);a[-k:]*=np.linspace(1,0,k)[:,None]
    a[:,0]*=min(1,1-pan);a[:,1]*=min(1,1+pan)
    i=int(t*SR);j=0
    if i<0:j=-i;i=0
    e=min(len(bus),i+len(a)-j);bus[i:e]+=a[j:j+e-i].astype(np.float32)
def f(n,t,**k):
    if n=='golpe':k.setdefault('dur',1.3);k['fo']=1.0;k['db']-=5
    if n=='vibra':k['db']-=5
    if n=='boveda':k['db']-=3
    k['db']-=1.5;pon(fxb,n,t,**k)
wh=lambda t,db=-17,vel=1.25:f('whoosh',t-.82/vel,db=db,vel=vel)
CO=[(0,1.9),(1.94,2.3),(4.34,2.1)]
def coin(t,i=0,db=-11,vel=1,pan=0):
    a,d=CO[i%3];f('moneda',t-.04,ini=a,dur=min(d,1.3),db=db,vel=vel,pan=pan,fo=.3)
# 1 candados
for i,t in enumerate([.35,.72,1.05,1.4]):f('candado',t+.10-.08,dur=.8,db=-9-i%2,vel=1+.06*i,pan=[-.3,.2,-.3,.2][i])
wh(2.2);f('puerta',2.3,ini=.3,dur=1.9,db=-11,fo=.5)
wh(4.72);coin(5.3,0,-14,1.1);coin(5.85,1,-12);
f('teclas',7.46,ini=.76,dur=1.45,db=-13,fo=.1);f('ping',9.06,db=-13,vel=1.2)
wh(9.4,-19);f('vibra',9.45,ini=0,dur=.75,db=-10);f('ping',9.5,db=-10)
coin(10.1,0,-10);
coin(13.86,1,-10,1);coin(14.88,2,-10,1.04,-.2);coin(15.12,0,-14,1.1,.3)
wh(15.15,-20);f('gato',15.62,ini=3.6,dur=1.3,db=-11,fo=.3)
wh(17.74);f('monedas',17.95,ini=.5,dur=4.2,db=-9,fo=.8);f('golpe',20.22,db=-15);
wh(22.42);f('monedas',22.45,ini=3.4,dur=1.7,db=-12,vel=1.1,fo=.4)
f('golpe',23.94,db=-12);pon(amb,'teclas',23.96,ini=2,dur=2.05,db=-22);wh(24.95,-20)
wh(26.0,-13,.8);f('ping',27.1,db=-19,vel=1.4)
for i in range(6):f('ping',27.15+i*.06,db=-25,vel=1.3+.08*i,pan=(-1)**i*.4)
wh(30.3,-12,.75);f('golpe',30.46,db=-9);pon(amb,'gente',29.48,ini=20,dur=4.0,db=-17,fi=.4,fo=.4)
for i,t in enumerate([33.41,33.71,33.98,34.31]):f('ping',t,db=-15,vel=.8-.04*i);f('vibra',t,dur=.3,db=-17)
wh(35.7,-19)
for i in range(9):f('ping',35.8+i*.17,db=-20,vel=1.1+.09*((i*5)%4),pan=((i*3)%5-2)*.18)
f('boveda',40.91-.10,ini=0,dur=3.2,db=-4,fo=1.0);f('golpe',40.75,db=-9);coin(41.4,2,-15)
f('golpe',42.05,db=-9,vel=.85);pon(amb,'lluvia',42.1,ini=5,dur=7.3,db=-19,fi=.25,fo=.5)
coin(45.95,1,-15,.9,-.2);coin(47.75,2,-13,.88,-.3);coin(48.15,0,-24,.9);coin(48.8,1,-15,.86);f('golpe',47.0,db=-13)
f('celda',50.34-.10,ini=5.6,dur=2.3,db=-6,fo=.6);f('golpe',50.28,db=-12)
for t in (51.66,52.60,53.55):f('vibra',t,dur=.6,db=-9)
wh(51.76,-20);f('vibra',54.58,dur=.78,db=-11);f('golpe',56.12,db=-6);f('ping',54.6,db=-14)
wh(56.52,-19);f('ping',57.15,db=-18,vel=.7)
for i in range(3):coin(57.8+i*.13,i,-15,1.15,.2+.2*i)
f('golpe',59.04,db=-17,vel=1.3);wh(59.72,-20)
pon(amb,'freir',59.72,ini=1,dur=2.7,db=-21,fi=.15,fo=.3);f('crunch',60.95-.86,db=-10);f('crunch',61.62-.86,db=-13,vel=1.0)
# musica: comedia / tension / comedia
pon(mus,'pizz',0,ini=0,dur=23.98,db=-12,fi=.01,fo=.25);pon(mus,'drone',23.9,ini=4,dur=5.7,db=-14,fi=.5,fo=.8)
pon(mus,'pizz',35.7,ini=11.1,dur=5.2,db=-14,fi=.05,fo=.12);pon(mus,'drone',29.2,ini=20,dur=6.6,db=-13,fi=.6,fo=.5);pon(mus,'drone',42.1,ini=8,dur=9.6,db=-10,fi=.4,fo=.4)
pon(mus,'pizz',51.7,ini=22.16,dur=3.75,db=-14,fi=.02,fo=.08);pon(mus,'pizz',56.6,ini=29.54,dur=5.8,db=-13,fi=.3,fo=.35)
# eco de sala corto en efectos
rng=np.random.default_rng(3);L=int(.9*SR);ir=rng.standard_normal((L,2))*np.exp(-np.arange(L)/SR*7)[:,None];ir/=np.sqrt((ir**2).sum(0));n=1<<int(np.ceil(np.log2(len(fxb)+L)))
hum=irfft(rfft(fxb,n,axis=0)*rfft(ir,n,axis=0),n,axis=0)[:len(fxb)]*.16
v=lee('voz.wav');voz=np.zeros((len(fxb),2),np.float32);voz[:len(v)]=v[:len(voz)];voz*=.72/np.abs(voz).max()
# la musica baja cuando hay voz
h=480;e=np.array([np.sqrt((voz[i:i+h]**2).mean()) for i in range(0,len(voz),h)]);d=np.zeros_like(e);y=0
for i,q in enumerate(e):
    z=min(1,q/.05);y+=(z-y)*(.25 if z>y else .035);d[i]=y
d=np.interp(np.arange(len(voz)),np.arange(len(d))*h,d)[:,None]
m=voz+mus*(1.0-.5*d)+amb*(1-.25*d)+(fxb+hum)*(1-.42*d)
m=m[:N];k=int(.25*SR);m[-k:]*=np.linspace(1,0,k)[:,None]
def rms(a):return 20*np.log10(np.sqrt((a**2).mean())+1e-9)
print('voz',rms(voz[:N]),'mus',rms((mus*(1-.5*d))[:N]),'fx',rms(fxb[:N]),'amb',rms(amb[:N]))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','mix.wav'],input=m.astype(np.float32).tobytes())
import json
for w,a,b in json.load(open('palabras.json')):
    i,j=int(a*SR),int(b*SR);r=rms(((fxb+hum)*.58+amb*.75+mus*.5)[i:j])-rms(voz[i:j])
    if r>-7:print(w,round(a,2),round(r,1),end=' | ')
