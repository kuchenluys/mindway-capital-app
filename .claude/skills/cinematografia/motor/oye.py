# python3 oye.py p0.wav p1.wav ... : transcribe y compara con guion.txt
import sys,re,difflib,unicodedata
from faster_whisper import WhisperModel
n=lambda s:re.findall(r'\w+',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
m=WhisperModel('base',compute_type='int8',cpu_threads=4);b=[]
for f in sys.argv[1:]:s,_=m.transcribe(f,language='es',beam_size=1,condition_on_previous_text=False);b+=n(' '.join(x.text for x in s))
a=n(open('guion.txt').read());d=difflib.SequenceMatcher(None,a,b,autojunk=False)
print('coincide',round(d.ratio()*100,1),'%')
for t,i,j,k,l in d.get_opcodes():
    if t!='equal':print(' '.join(a[i:j]),'->',' '.join(b[k:l]))
