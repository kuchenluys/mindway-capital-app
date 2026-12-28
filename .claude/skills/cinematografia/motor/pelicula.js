// Arma un video completo: node pelicula.js guion.json salida.mp4   (formato del guion en SKILL.md)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const [,,g,out]=process.argv,G=JSON.parse(fs.readFileSync(g,'utf8')),W='tomas';fs.mkdirSync(W,{recursive:true});
const ff=(...a)=>{const r=spawnSync('ffmpeg',['-y','-loglevel','error',...a],{stdio:'inherit'});if(r.status)throw Error('ffmpeg falló')};
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
(async()=>{let t=0;const E=[],L=[],b=await chromium.launch(),p=await b.newPage({viewport:{width:1920,height:1080}});
for(const[i,e]of G.escenas.entries()){if(e.dur>9)console.log(`AVISO: ${e.escena} dura ${e.dur} s; mejor cambia de cámara`);
 const k=`${W}/${String(i).padStart(2,'0')}-${e.escena.replace(':','-')}-${e.dur}`,toma=k+'.mp4',png=k+'.png',fin=k+'-t.mp4';
 if(!fs.existsSync(toma)){const r=spawnSync(process.execPath,[path.join(__dirname,'cine-render.js'),'video',e.escena,String(e.dur),toma],{stdio:'inherit'});if(r.status||!fs.existsSync(toma))throw Error('no salió la toma '+e.escena)}
 await p.setContent(`<style>*{margin:0;box-sizing:border-box}body{width:1920px;height:1080px;font-family:'Inter Display',Inter,Arial,sans-serif;color:#f6f4ee}.f{position:absolute;left:0;right:0;bottom:0;padding:120px 130px;${e.titulo?'background:linear-gradient(transparent,rgba(5,11,18,.72) 60%)':''}}.l{font-size:128px;font-weight:800;line-height:1.02;letter-spacing:-4px;text-wrap:balance}.m{position:absolute;right:130px;top:84px;font-size:36px;font-weight:700}.n{position:absolute;right:130px;bottom:58px;font-size:32px;font-weight:600;background:rgba(5,11,18,.72);padding:8px 18px}</style><div class=f><div class=l>${esc(e.titulo||'')}</div></div>${G.marca?`<div class=m>${esc(G.marca)}</div>`:''}${G.aviso===false?'':`<div class=n>${esc(G.aviso||'Ilustración hecha por computadora')}</div>`}`);
 await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:png,omitBackground:true});
 ff('-i',toma,'-i',png,'-filter_complex','[0][1]overlay=format=auto,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','18','-r','25',fin);L.push(fin);E.push([e.escena,t,e.dur]);t+=e.dur;console.log(`toma ${i+1}/${G.escenas.length} lista`)}
await b.close();fs.writeFileSync('escenas.json',JSON.stringify(E));fs.writeFileSync(W+'/lista.txt',L.map(x=>`file '${path.resolve(x)}'`).join('\n'));
const r=spawnSync('python3',[path.join(__dirname,'mezcla.py'),'escenas.json',G.fx||'fx','fondo.wav'],{stdio:'inherit'});if(r.status)throw Error('falló la mezcla de sonido');
const v=['-f','concat','-safe','0','-i',W+'/lista.txt','-i','fondo.wav'],fin=['-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-ar','48000','-b:a','192k','-t',String(t),'-movflags','+faststart',out],N='loudnorm=I=-16:TP=-1.5:LRA=11';
if(G.voz)ff(...v,'-i',G.voz,'-filter_complex',`[2]aresample=48000,apad,asplit[a1][a2];[1]volume=.55[f];[f][a1]sidechaincompress=threshold=.03:ratio=8:attack=20:release=400[s];[s][a2]amix=inputs=2:normalize=0,${N}[a]`,...fin);
else ff(...v,'-filter_complex',`[1]${N}[a]`,...fin);console.log('LISTO',out,t,'s')})().catch(e=>{console.error('ERROR',e.message);process.exit(1)});
