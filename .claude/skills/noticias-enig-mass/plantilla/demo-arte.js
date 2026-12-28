// node demo-arte.js [salida.mp4]  -> muestra de todas las ilustraciones, sin voz
const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');
const E=[['jets',5,'Aviones de combate'],['drones',5,'¿Dónde están los drones?'],['radar',4,'Bajo vigilancia'],['explosion',6,'Explosiones en el puerto'],['apagon',5,'Un país a oscuras']];
(async()=>{const out=process.argv[2]||'demo.mp4',b=await chromium.launch(),p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));
const css=fs.readFileSync('video.html','utf8').match(/<style>[\s\S]*?<\/style>/)[0];
await p.setContent(`<!doctype html><meta charset=utf8>${css}<div id=root></div><script>${fs.readFileSync('arte.js','utf8')}\nwindow.pon=(n,x)=>root.innerHTML='<div class=sc style="display:flex">'+arte(n)+'<div class=franja><div class=l>'+x+'</div></div></div>';window.pinta=(t,d)=>pintarArte(root,t,d)<\/script>`);await p.evaluate(()=>document.fonts.ready);
const f=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','25','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
for(const[n,d,x]of E){await p.evaluate(([n,x])=>pon(n,x),[n,x]);for(let i=0;i<d*25;i++){await p.evaluate(([t,d])=>pinta(t,d),[i/25,d]);const s=await p.screenshot({type:'jpeg',quality:90});if(!f.stdin.write(s))await new Promise(r=>f.stdin.once('drain',r))}}
f.stdin.end();await new Promise(r=>f.on('close',r));await b.close()})();
