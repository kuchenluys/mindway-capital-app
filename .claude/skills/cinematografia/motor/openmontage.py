# Voz y puente con OpenMontage (gratis, sin claves).
#   python openmontage.py jorge guion.txt voz-1.mp3          voz principal: Jorge (edge-tts, +4%, -2Hz)
# OPENMONTAGE = carpeta del proyecto clonado.
#   python openmontage.py voz guion.txt voz-1.mp3 [voz]      voz de Piper, ya limpiada para video
#   python openmontage.py palabras voz-1.mp3                 -> voz-1_transcript.json, tiempo exacto de cada palabra
#   python openmontage.py revisar video.mp4 ancho alto       control de calidad + cuadros en qa/
import os,sys,subprocess
O=os.environ.get('OPENMONTAGE','/home/user/calesthio/openmontage');sys.path.insert(0,O)
os.environ['PATH']=os.path.dirname(sys.executable)+os.pathsep+os.environ['PATH']
def ok(r):
    if not r.success:sys.exit('ERROR '+str(r.error))
    return r.data
m,a=sys.argv[1],sys.argv[2:]
if m=='jorge':
    import certifi,asyncio
    ca='/root/.ccr/ca-bundle.crt' # certificados del proxy de la nube
    if os.path.exists(ca):certifi.where=lambda:ca
    import edge_tts
    px=os.environ.get('HTTPS_PROXY')or os.environ.get('https_proxy')
    asyncio.run(edge_tts.Communicate(open(a[0],encoding='utf-8').read(),'es-MX-JorgeNeural',rate='+4%',pitch='-2Hz',proxy=px).save('voz-cruda.mp3'))
    if os.path.getsize('voz-cruda.mp3')<1000:sys.exit('ERROR: Jorge no respondió. Avísale a Luis; no cambies de voz.')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','voz-cruda.mp3','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-b:a','192k',a[1]],check=True);print('LISTO',a[1])
elif m=='voz':
    from tools.audio.piper_tts import PiperTTS
    v=a[2]if len(a)>2 else'es_MX-ald-medium';D=os.path.abspath('voces');os.makedirs(D,exist_ok=True)
    if not os.path.exists(f'{D}/{v}.onnx'):subprocess.run([sys.executable,'-m','piper.download_voices',v,'--data-dir',D],check=True)
    t=PiperTTS();t._voice_data_dir=lambda:D
    ok(t.execute(dict(text=' '.join(open(a[0],encoding='utf-8').read().split()),model=v,length_scale=1.05,sentence_silence=.35,output_path='voz-cruda.wav')))
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','voz-cruda.wav','-af','highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1.2:g=1.5,loudnorm=I=-16:TP=-1.5','-ar','48000','-b:a','192k',a[1]],check=True);print('LISTO',a[1])
elif m=='palabras':
    from tools.analysis.transcriber import Transcriber
    d=ok(Transcriber().execute(dict(input_path=a[0],model_size='small',language='es',output_dir='.')));print(' '.join(w['word'].strip()for w in d['word_timestamps']))
elif m=='revisar':
    from tools.analysis.visual_qa import VisualQA
    q=VisualQA();d=ok(q.execute(dict(operation='probe',input_path=a[0],checks=['resolution','duration','audio_present','pixel_format'],expected=dict(width=int(a[1]),height=int(a[2]),pixel_format='yuv420p',has_audio=True))));print(d)
    T=[round(d['duration']*(i+.5)/10,2)for i in range(10)];print(ok(q.execute(dict(operation='audio_levels',input_path=a[0],timestamps=T))));ok(q.execute(dict(operation='review',input_path=a[0],timestamps=T,output_dir='qa')));print('mira los cuadros de qa/')
