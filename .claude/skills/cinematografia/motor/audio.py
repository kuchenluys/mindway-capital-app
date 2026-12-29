# une las partes de voz (0.55 s de pausa) y marca golpes graves en frases clave: python3 audio.py 3 12 31 ...
import subprocess,json,sys,glob
n=len(glob.glob('voz-?.mp3'));a=[];f=''
for i in range(1,n+1):a+=['-i',f'voz-{i}.mp3'];f+=f'[{i-1}]aresample=48000,aformat=channel_layouts=mono,apad=pad_dur=0.55[a{i}];'
subprocess.run(['ffmpeg','-y','-v','error',*a,'-filter_complex',f+''.join(f'[a{i}]' for i in range(1,n+1))+f'concat=n={n}:v=0:a=1','voz.wav'],check=True)
E=json.load(open('escenas.json'));T=json.load(open('tiempos.json'))['s']
for k in map(int,sys.argv[1:]):
    t=T[k]['start']
    for e in E:
        if e[1]<=t<e[1]+e[2]:e[3:]=[(e[3] if len(e)>3 else [])+[round(t-e[1],2)]];break
json.dump(E,open('escenas-fx.json','w'))
