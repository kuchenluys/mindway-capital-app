# Sonido hecho con código para cada escena cinematográfica (sin música ni efectos de otros).
# Uso: python3 sonido.py escenas.json salida.wav     escenas.json = [["explosion",0,6],["jets:2",6,5],...]  (escena, inicio, duración)
import json,sys,wave,numpy as np
SR=48000;g=np.random.default_rng(7)
def fil(x,lo=0,hi=None):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);k=np.ones(len(f))
    if hi:k*=1/(1+(f/hi)**4)
    if lo:k*=1-1/(1+(f/lo)**4)
    return np.fft.irfft(X*k,len(x))
def nor(x):return x/(np.abs(x).max()+1e-9)
def ruido(n,lo,hi):return nor(fil(g.standard_normal(n),lo,hi))
def lento(n,a=.6,b=1.,hz=.5):return a+(b-a)*(np.interp(np.arange(n)/SR*hz,np.arange(200),g.random(200)))
def boom(n,f=1.):
    t=np.arange(n)/SR;s=np.sin(2*np.pi*(34*t+26*(1-np.exp(-t*7))/7*f))*np.exp(-t*1.5)
    return nor(np.tanh(2.2*(s+.9*ruido(n,20,240)*np.exp(-t*1.7)+.7*ruido(n,200,3800)*np.exp(-t*9)+.22*ruido(n,60,900)*np.exp(-t*.55))))
def pon(y,x,t0,v):
    i=int(t0*SR)
    if i<len(y):m=min(len(x),len(y)-i);y[i:i+m]+=x[:m]*v
def capa(b,d):
    n=int(d*SR);t=np.arange(n)/SR;y=np.zeros(n)
    if b=='explosion':
        for a,v in((.55,1.),(1.75,.62),(2.5,.75)):
            if a<d:pon(y,boom(int((d-a)*SR)),a,v)
        y+=.10*ruido(n,300,5000)*(g.random(n)>.9985).cumsum()*0+.13*ruido(n,80,1400)*lento(n,.2,1,6)*np.clip((t-.6)*2,0,1)
    elif b=='jets':
        r=ruido(n,60,2600)*lento(n,.7,1,3)+.5*ruido(n,25,130);y+=.62*r*(.65+.35*np.sin(np.pi*np.clip(t/d,0,1)))+.03*np.sin(2*np.pi*(2350*t+30*np.sin(t)))
    elif b=='drones':
        for k in range(4):
            f=(88+5*k)*(1+.012*np.sin(t*(.9+.3*k)+k));p=2*np.pi*np.cumsum(f)/SR;y+=.13*np.tanh(3*np.sin(p)+1.4*np.sin(2*p)+.8*np.sin(3*p))*lento(n,.6,1,2)
        y=fil(y,60,1900)+.05*ruido(n,200,1200)
    elif b=='radar':
        w=2*np.pi/1.35
        for a in np.arange(.3,d,w/4):m=int(.9*SR);u=np.arange(m)/SR;pon(y,np.sin(2*np.pi*1180*u)*np.exp(-u*7),a,.13)
        y+=.05*np.sin(2*np.pi*60*t)+.03*ruido(n,100,600)
    elif b in('barco','refineria'):
        y+=.22*ruido(n,60,700)*(.55+.45*np.sin(2*np.pi*.16*t))+.12*ruido(n,25,80)
        if b=='barco'and d>3:m=int(2.6*SR);u=np.arange(m)/SR;pon(y,fil(np.tanh(sum(np.sin(2*np.pi*f*u)for f in(82,110,164))),50,600)*np.clip(u*4,0,1)*np.clip((2.6-u)*1.5,0,1),.5,.13)
        if b=='refineria':y+=.24*ruido(n,70,900)*lento(n,.4,1,9)
    elif b=='apagon':
        k=np.clip(1-(t-1.3)/2.5,0,1);y+=.12*(np.sin(2*np.pi*60*t)+.6*np.sin(2*np.pi*120*t)+.3*np.sin(2*np.pi*180*t))*k
        for i in range(6):
            a=1.35+i*.4
            if a<d:pon(y,boom(int(.7*SR),.4)*np.exp(-np.arange(int(.7*SR))/SR*6),a,.38)
    elif b=='calle':
        y+=.26*ruido(n,700,7500)+.05*ruido(n,60,300)
    elif b=='podio':
        y+=.05*ruido(n,150,1500)*lento(n,.5,1,4)
        for i in range(9):
            a=.5+i*.62
            if a<d:m=int(.09*SR);pon(y,ruido(m,1500,9000)*np.exp(-np.arange(m)/SR*55),a,.16)
    elif b=='banderas':
        y+=.24*ruido(n,90,900)*lento(n,.2,1,5)+.10*ruido(n,30,140)
    else:y+=.12*ruido(n,30,260)*lento(n,.4,1,.8)
    q=int(.12*SR);e=np.ones(n);e[:q]=np.linspace(0,1,q);z=min(n//3,int(.35*SR));e[-z:]*=np.linspace(1,0,z);return y*e
def fondo(T):
    n=int(T*SR);t=np.arange(n)/SR;y=np.zeros(n)
    for f,v in((36.7,1),(55,.6),(73.4,.5),(110,.16),(116.5,.10)):y+=v*np.sin(2*np.pi*f*t+.6*np.sin(t*.21+f))*(.7+.3*np.sin(t*.13*(1+f/90)))
    y=nor(y)*.16;b=60/72
    for a in np.arange(0,T,b*2):
        for o,v in((0,.17),(.28,.11)):m=int(.5*SR);u=np.arange(m)/SR;pon(y,np.sin(2*np.pi*(46*u+1.6*(1-np.exp(-u*22))))*np.exp(-u*9),a+o,v)
    return y
E=json.load(open(sys.argv[1]));T=max(a+d for _,a,d in E)+.6;L=fondo(T);R=L.copy()
for i,(n,a,d) in enumerate(E):
    x=capa(n.split(':')[0],d);k=int(.011*SR);pon(L,x,a,1);pon(R,np.roll(x,k)*.96,a,1)
    if i and n.split(':')[0]!='explosion':m=int(.7*SR);u=np.arange(m)/SR;w=ruido(m,200,3000)*np.exp(-((u-.42)/.13)**2);pon(L,w,max(0,a-.42),.13);pon(R,w,max(0,a-.40),.13)
y=np.stack([L,R],1);y=np.tanh(y*1.05)*.89;w=wave.open(sys.argv[2],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype('<i2').tobytes());w.close();print(round(T,1),'s')
