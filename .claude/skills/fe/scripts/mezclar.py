import numpy as np,subprocess,wave
sr=48000;n=int(sr*18.2667)
def load(f,af='anull'):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af',af,'-ar','48000','-ac','2','-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
def onset(x,a,b):
    m=np.abs(x[int(a*sr):int(b*sr)]).max(1);w=480;e=m[:len(m)//w*w].reshape(-1,w).max(1);d=np.diff(np.log(e+1e-4));return a+(d.argmax()+1)*.01
def fade(x,i,o):
    x=x.copy();a,b=int(i*sr),int(o*sr)
    if a:x[:a]*=np.linspace(0,1,a)[:,None]
    if b:x[-b:]*=np.linspace(1,0,b)[:,None]
    return x
def put(L,x,t):
    i=int(t*sr);m=min(len(x),n-i);L[i:i+m]+=x[:m]
rms=lambda x:np.sqrt((x**2).mean())
A=load('musica-a.mp3');B=load('musica-b.mp3');fx=load('fx.wav')[:n];fx=np.pad(fx,((0,n-len(fx)),(0,0)))
o1=onset(A,6.2,7.1);o2=onset(A,9.7,10.4);o3=onset(A,13,13.8);print('ataques',o1,o2,o3)
for s,(a,b) in dict(oscuro=(2,6),piano=(o1,o3),cuerdas=(o3,17)).items(): print(s,round(20*np.log10(rms(A[int(a*sr):int(b*sr)])),1),'dB')
A=A/rms(A[int(o1*sr):int(o3*sr)])*.075
c=lambda a,b:A[int(a*sr):int(b*sr)]
L1=np.zeros((n,2));put(L1,A,7.2-o1)
st='st.wav'
subprocess.run(['ffmpeg','-v','error','-y','-ss',str(o3-.03),'-i','musica-a.mp3','-af','rubberband=tempo=0.74:transients=smooth',st]);S=load(st)
g=.075/rms(load('musica-a.mp3')[int(o1*sr):int(o3*sr)])
L2=np.zeros((n,2));b0=B[:int(6.9*sr)];put(L2,fade(b0/rms(b0)*.06,.02,.7),0)
put(L2,fade(c(o1-.02,o2+.25),.01,.3),7.18);put(L2,fade(S*g,.01,.3),7.2+o2-o1-.04)
for k,L in(('1',L1),('2',L2)):
    m=fx+L;m[-int(.7*sr):]*=np.linspace(1,0,int(.7*sr))[:,None];m=np.tanh(m)
    print(k,'pico',np.abs(m).max())
    w=wave.open(f'mezcla-{k}.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((m*32000).astype('<i2').tobytes());w.close()
