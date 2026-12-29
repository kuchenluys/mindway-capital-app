# bash hojas.sh prefijo  -> 3 fotos por escena en paralelo, hoja de contactos
mkdir -p f; rm -f f/$1_*.jpg
python3 - "$1" "${2:-}" <<'P'
import json,sys,subprocess
L=json.load(open('L.json'));pre=sys.argv[1];sel=sys.argv[2].split(',') if sys.argv[2] else None
if sel:L=[l for l in L if l[0] in sel]
J=[[] for _ in range(4)]
for i,(n,a,b) in enumerate(L):
    for k,v in enumerate((.04,.5,.93)):J[i%4]+=[n,f'{(b-a)*v:.2f}',f'{b-a:.2f}',f'f/{pre}_{i:02d}_{k}.jpg']
P=[subprocess.Popen(['node','foto.js','foto']+j,stdout=subprocess.PIPE,text=True) for j in J if j]
for p in P:
    o=p.communicate()[0];print('\n'.join(x for x in o.splitlines() if 'GPU stall' not in x))
P
