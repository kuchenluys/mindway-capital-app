const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');
const html=fs.readFileSync('video.html','utf8').replace('__ARTE__',()=>fs.readFileSync('arte.js','utf8')).replace('__MAP__',()=>fs.readFileSync('map.json','utf8')).replace('__T__',()=>fs.readFileSync('tiempos.json','utf8'));
const [,,mode,a,b,out]=process.argv;(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));await p.setContent(html);await p.evaluate(()=>document.fonts.ready);
if(mode==='check'){const st=await p.evaluate(()=>starts);fs.mkdirSync('chk',{recursive:true});for(let i=0;i<st.length;i++){const t=st[i][1]-.15;await p.evaluate(t=>seek(t),t);
 const bad=await p.evaluate(()=>{const r=[];document.querySelectorAll('.sc').forEach(s=>{if(s.style.display!=='flex')return;s.querySelectorAll('div').forEach(e=>{if(e.closest('.map')||e.classList.contains('franja'))return;const b=e.getBoundingClientRect();if(b.right>1800||b.bottom>1045||b.top<60||e.scrollWidth>e.clientWidth+3)r.push(e.className+':'+e.textContent.slice(0,25)+' '+[b.top,b.right,b.bottom].map(Math.round))})});return r});if(bad.length)console.log(i,bad.join(' | '));
 await p.screenshot({path:`chk/${String(i).padStart(2,'0')}.jpg`,type:'jpeg',quality:80})}}
else{const f=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','25','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-threads','1',out],{stdio:['pipe','inherit','inherit']});
 for(let i=+a;i<+b;i++){await p.evaluate(t=>seek(t),i/25);const s=await p.screenshot({type:'jpeg',quality:92});if(!f.stdin.write(s))await new Promise(r=>f.stdin.once('drain',r))}
 f.stdin.end();await new Promise(r=>f.on('close',r))}
await br.close()})();
