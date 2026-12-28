const {chromium}=require('playwright');
const base=`*{margin:0;box-sizing:border-box}body{background:#0d1b2a;color:#f6f4ee;font-family:'Inter Display',Inter;font-weight:800;overflow:hidden;position:relative}`;
const mark=(s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#ffb703"/><path d="M29 52 L44 67 L72 35" fill="none" stroke="#0d1b2a" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const pages={
 'foto-perfil':[800,800,`<style>body{display:grid;place-items:center;width:800px;height:800px}</style>${mark(560)}`],
 'portada':[2560,1440,`<style>.s{position:absolute;left:507px;top:508px;width:1546px;height:424px;display:flex;align-items:center;gap:64px;justify-content:center}h1{font-size:170px;letter-spacing:-5px;line-height:1}p{font-size:50px;font-weight:500;color:#c9d3df;margin-top:22px}</style><div class=s>${mark(270)}<div><h1>Lo Confirmado</h1><p>Qué pasa en el mundo, y qué falta por saber</p></div></div>`],
 'miniatura-video-1':[1280,720,`<style>.t{position:absolute;left:64px;top:56px}h1{font-size:240px;line-height:.9;letter-spacing:-7px}h1 b{color:#ffb703}p{position:absolute;left:64px;bottom:64px;font-size:62px;font-weight:700;background:#ffb703;color:#0d1b2a;padding:14px 30px}.m{position:absolute;right:56px;top:56px}</style><div class=t><h1><b>32</b><br>BOMBAS</h1></div><p>¿Y las pruebas?</p><div class=m>${mark(130)}</div>`]};
(async()=>{const b=await chromium.launch();for(const[n,[w,h,html]]of Object.entries(pages)){const p=await b.newPage({viewport:{width:w,height:h}});await p.setContent(`<meta charset=utf8><style>${base}</style>${html}`);await p.screenshot({path:n+'.png'});}
await b.close()})();
