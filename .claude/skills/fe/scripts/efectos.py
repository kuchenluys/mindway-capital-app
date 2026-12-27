import numpy as np,wave
sr=48000;n=int(sr*18.2667);t=np.arange(n)/sr;R=np.random.RandomState(3)
L=np.zeros((n,2))
def filt(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/sr);g=1/(1+(f/hi)**4)*(1-1/(1+(f/max(lo,1))**4));return np.fft.irfft(F*g,len(x))
def env(pts): return np.interp(t,*zip(*pts))
def put(x,t0,g=1,pan=0):
    i=int(t0*sr);m=min(len(x),n-i); L[i:i+m,0]+=x[:m]*g*(1-pan);L[i:i+m,1]+=x[:m]*g*(1+pan)
nz=lambda d:R.randn(int(d*sr))
def T(d):return np.arange(int(d*sr))/sr
def boom(d,f0=95,f1=34,k=3.2):
    x=T(d);ph=2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-x*9))/sr;y=np.sin(ph)*np.exp(-k*x)+filt(nz(d),40,900)[:len(x)]*np.exp(-16*x)*2.2;return np.tanh(1.6*y)
def whoosh(d,lo,hi): x=T(d);return filt(nz(d),lo,hi)*np.sin(np.pi*x/d)**2
# rain + drone
for c in(0,1):
    rn=filt(R.randn(n),900,9000);L[:,c]+=rn/rn.std()*.028*env([(0,1),(6.2,1),(6.9,.12),(14.2,.08),(17.8,0),(18.3,0)])
dr=sum(np.sin(2*np.pi*f*t+p)*a for f,p,a in((36.7,0,1),(55,1,.7),(58.3,2,.45),(110.5,.5,.16),(116.6,1.5,.13)))
dr*=.045*(1+.25*np.sin(2*np.pi*.8*t))*env([(0,.6),(1.2,1),(4.2,.9),(5.7,1.25),(6.25,1.3),(6.45,0),(18.3,0)]);L+=dr[:,None]
# heartbeat, hits
for h in(.10,.32): put(boom(.5,70,42,9),h,.32)
put(whoosh(.35,300,3500),.30,.5);put(boom(1.4),.53,.75);put(whoosh(.5,200,2500),.58,.35,.2)
put(whoosh(.55,150,5000),1.28,.75);put(boom(2.2,80,30,2),1.70,.9)
put(boom(1.6,85,32,2.6),3.63,.8);cr=nz(.5)*np.exp(-9*T(.5));put(filt(cr,500,5000),3.63,.35)
for h in(4.55,4.95,5.35): put(boom(.7,75,40,6),h,.55);put(filt(nz(.3)*np.exp(-14*T(.3)),1500,7000),h,.16)
put(filt(nz(1.0),200,6000)*(T(1.0)/1.0)**2.5,5.25,.45);put(boom(2.6,90,28,1.7),6.25,1.0);put(filt(nz(2.0)*np.exp(-2.2*T(2.0)),400,7000),6.27,.42)
# bell on touch
def bell(f,d=3): x=T(d);return sum(np.sin(2*np.pi*f*m*x)*a*np.exp(-k*x) for m,a,k in((1,1,1.5),(2,.4,2.5),(3.01,.2,4),(4.2,.1,6)))
for f,d0 in((587.3,0),(880,.06),(1174.7,.13)): put(bell(f),3.18+d0,.075,.2)
# simple reverb
ir=R.randn(int(1.8*sr),2)*np.exp(-3.4*T(1.8))[:,None];m=2**20*2
for c in(0,1):
    w=np.fft.irfft(np.fft.rfft(L[:,c],m)*np.fft.rfft(filt(ir[:,c],150,5000),m),m)[:n];L[:,c]+=w/np.abs(w).max()*.16
L[-int(.15*sr):]*=np.linspace(1,0,int(.15*sr))[:,None]
L=np.tanh(L*1.15);L*=.62/np.abs(L).max()
w=wave.open('fx.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((L*32767).astype('<i2').tobytes())
