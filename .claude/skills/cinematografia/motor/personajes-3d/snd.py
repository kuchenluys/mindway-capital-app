import subprocess,numpy as np,glob,os
SR=48000
def lee(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,2).copy()
if __name__=='__main__':
    for f in sorted(glob.glob('fx/*.mp3')):
        a=np.abs(lee(f)).max(1);h=SR//50;e=np.array([a[i:i+h].max() for i in range(0,len(a)-h,h)]);p=e.max()
        on=[i/50 for i in range(1,len(e)) if e[i]>.3*p and e[max(0,i-8):i].max()<.45*e[i]]
        print(os.path.basename(f),f'{len(a)/SR:.1f}s pico{p:.2f} pico_en{e.argmax()/50:.2f} ini{np.argmax(e>.05*p)/50:.2f}','golpes',on[:14])
