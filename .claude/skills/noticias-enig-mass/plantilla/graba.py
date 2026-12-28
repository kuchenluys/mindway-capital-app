import sys,subprocess
from jorge import voz
i=sys.argv[1];c=f'cruda-{i}.mp3'
ok=voz(open(f'partes/{i}.txt').read().replace('\n',' ').strip(),c)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',c,'-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-b:a','192k',f'voz-{i}.mp3'],check=True)
print(i,'bien' if ok else 'REVISA')
