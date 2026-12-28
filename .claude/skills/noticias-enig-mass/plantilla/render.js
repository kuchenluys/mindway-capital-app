const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');
const html=fs.readFileSync('video.html','utf8').replace('__MAP__',()=>fs.readFileSync('map.json','utf8')).replace('__T__',()=>fs.readFileSync('tiempos.json','utf8'));
const dir=(i,n)=>`cine/${String(i).padStart(2,'0')}-${n.replace(':','-')}`;const pon=async(p,t)=>{const c=await p.evaluate(t=>cineAhora(t),t);if(!c)return;const d=dir(c.i,c.n);if(!fs.existsSync(d))return;const L=fs.readdirSync(d).length;await p.evaluate(([i,b])=>ponCine(i,b),[c.i,fs.readFileSync(`${d}/${String(Math.min(c.f,L-1)).padStart(4,'0')}.jpg`).toString('base64')])};
// node render.js cine: calcula las escenas cinematográficas. Después: check y render.
const [,,mode,a,b,out]=process.argv;(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));await p.setContent(html);await p.evaluate(()=>document.fonts.ready);
if(mode==='cine'){const L=await p.evaluate(()=>cineLista());await br.close();const T=[],U={};fs.writeFileSync('escenas.json',JSON.stringify(L.map(s=>[s.n,s.t,s.d])));for(const s of L){if(s.d>9)console.log(`AVISO: ${s.n} dura ${s.d}`);U[s.n]=Math.max(U[s.n]||0,s.d)}
 for(const s of L){const D=dir(s.i,s.n);fs.mkdirSync('cine',{recursive:true});if(!fs.existsSync(D))fs.symlinkSync('../unicas/'+s.n.replace(':','-'),D)}
 for(const[n,d]of Object.entries(U)){const D='unicas/'+n.replace(':','-'),N=Math.ceil(d*25);fs.mkdirSync(D,{recursive:true});for(let k=0;k<N;k+=60){const z=Math.min(N,k+60);let falta=false;for(let q=k;q<z;q++)if(!fs.existsSync(`${D}/${String(q).padStart(4,'0')}.jpg`))falta=true;if(falta)T.push([n,d,D,k,z])}}
 console.log(Object.keys(U).length,'escenas únicas;',Object.values(U).reduce((a,b)=>a+Math.ceil(b*25),0),'cuadros');
 const go=async()=>{let x;while(x=T.shift())await new Promise(r=>spawn(process.execPath,['cine-render.js','cuadros',...x.map(String)],{stdio:'inherit'}).on('close',r))};await Promise.all([go(),go(),go()]);return}
if(mode==='check'){const st=await p.evaluate(()=>starts);fs.mkdirSync('chk',{recursive:true});for(let i=0;i<st.length;i++){const t=st[i][1]-.15;await p.evaluate(t=>seek(t),t);await pon(p,t);
 const bad=await p.evaluate(()=>{const r=[];document.querySelectorAll('.sc').forEach(s=>{if(s.style.display!=='flex')return;s.querySelectorAll('div').forEach(e=>{if(e.closest('.map')||e.classList.contains('franja'))return;const b=e.getBoundingClientRect();if(b.right>1800||b.bottom>1045||b.top<60||e.scrollWidth>e.clientWidth+3)r.push(e.className+':'+e.textContent.slice(0,25)+' '+[b.top,b.right,b.bottom].map(Math.round))})});return r});if(bad.length)console.log(i,bad.join(' | '));
 await p.screenshot({path:`chk/${String(i).padStart(2,'0')}.jpg`,type:'jpeg',quality:80})}}
else{const f=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','25','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-threads','1',out],{stdio:['pipe','inherit','inherit']});
 for(let i=+a;i<+b;i++){await p.evaluate(t=>seek(t),i/25);await pon(p,i/25);const s=await p.screenshot({type:'jpeg',quality:92});if(!f.stdin.write(s))await new Promise(r=>f.stdin.once('drain',r))}
 f.stdin.end();await new Promise(r=>f.on('close',r))}
await br.close()})();
