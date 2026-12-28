// Ilustraciones animadas para las noticias, hechas solo con código (canvas 1920x1080).
// Arte.nombre(ctx, t, dur): dibuja el segundo t de una escena que dura dur. Mismo t = mismo cuadro.
const Arte=(()=>{
const W=1920,H=1080,Y='#ffb703',TAU=Math.PI*2;
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),out=x=>1-Math.pow(1-cl(x),3);
const rg=(c,x,y,r,st)=>{const g=c.createRadialGradient(x,y,0,x,y,Math.max(r,.1));st.forEach(([o,k])=>g.addColorStop(o,k));return g};
const puff=(c,x,y,r,st)=>{if(r<=0)return;c.fillStyle=rg(c,x,y,r,st);c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
const cielo=(c,a,b,h=H)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,H)};
const estrellas=(c,t,h)=>{for(let i=0;i<150;i++){c.globalAlpha=.25+.5*Math.abs(Math.sin(t*1.3+i));c.fillStyle='#dfe8f2';c.fillRect(rnd(i)*W,rnd(i+500)*h,2+rnd(i+90)*2,2+rnd(i+90)*2)}c.globalAlpha=1};
const nubes=(c,t,v,y0,a,s=1,n=9)=>{for(let i=0;i<n;i++){const L=W+1400,x=((rnd(i+s*70)*L-t*v)%L+L)%L-700,y=y0+(rnd(i+s*33)-.5)*230;for(let k=0;k<8;k++){const r=(100+rnd(i*9+k)*150)*s;puff(c,x+(k-4)*85*s,y+(rnd(i*7+k)-.5)*70*s,r,[[0,`rgba(120,150,180,${a})`],[1,'rgba(120,150,180,0)']])}}};
// ---- piezas ----
const jet=(c,x,y,s,rot,t,k=0)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
 const f=1+.16*Math.sin(t*47+k*3)+.1*Math.sin(t*83+k);
 for(const d of[-13,13]){const g=c.createLinearGradient(-150,0,-150-230*f,0);g.addColorStop(0,'#fff3cf');g.addColorStop(.18,Y);g.addColorStop(.55,'rgba(255,90,20,.55)');g.addColorStop(1,'rgba(255,70,10,0)');c.fillStyle=g;c.beginPath();c.moveTo(-148,d-10);c.quadraticCurveTo(-240,d-9,-150-230*f,d);c.quadraticCurveTo(-240,d+9,-148,d+10);c.fill()}
 const P=(col,p)=>{c.fillStyle=col;c.beginPath();p.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fill()};
 for(const m of[1,-1]){P(m>0?'#2b4058':'#48627e',[[62,18*m],[-62,150*m],[-104,150*m],[-92,24*m]]);P(m>0?'#24374c':'#3d556f',[[-98,22*m],[-158,82*m],[-190,82*m],[-160,18*m]])}
 P('#3c546e',[[205,0],[150,-14],[80,-27],[-60,-30],[-150,-25],[-150,25],[-60,30],[80,27],[150,14]]);
 P('#5c7896',[[205,0],[150,-14],[80,-27],[-60,-30],[-150,-25],[-150,-6],[60,-5]]);
 P('#1c2c3e',[[-50,-22],[-118,-46],[-142,-46],[-120,-18]]);P('#16232f',[[-50,22],[-118,46],[-142,46],[-120,18]]);
 c.fillStyle='#ffd166';c.beginPath();c.ellipse(108,0,34,9,0,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.ellipse(114,-3,18,3,0,0,TAU);c.fill();c.restore()};
const dron=(c,x,y,s,rot,t,k=0)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
 const P=(col,p)=>{c.fillStyle=col;c.beginPath();p.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fill()};
 P('#54708d',[[130,0],[-70,-128],[-104,-128],[-82,0]]);P('#33485f',[[130,0],[-70,128],[-104,128],[-82,0]]);
 P('#22344a',[[150,0],[118,-17],[-96,-15],[-96,15],[118,17]]);P('#1a2939',[[-66,-128],[-112,-128],[-120,-140],[-76,-140]]);P('#1a2939',[[-66,128],[-112,128],[-120,140],[-76,140]]);
 c.strokeStyle='rgba(220,232,245,.55)';c.lineWidth=5;const q=Math.cos(t*40+k)*40;c.beginPath();c.moveTo(-104,-q);c.lineTo(-104,q);c.stroke();c.fillStyle='rgba(220,232,245,.10)';c.beginPath();c.ellipse(-104,0,7,42,0,0,TAU);c.fill();
 if((t*1.6+k*.37)%1<.35){puff(c,112,0,46,[[0,'rgba(255,70,50,.95)'],[.2,'rgba(255,60,40,.5)'],[1,'rgba(255,60,40,0)']])}c.restore()};
const bomba=(c,x,y,rot,s=1)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.fillStyle='#8ea6bf';c.beginPath();c.ellipse(0,0,34,9,0,0,TAU);c.fill();c.fillStyle='#5c7896';c.fillRect(-46,-13,16,26);c.fillStyle=Y;c.fillRect(8,-8,5,16);c.restore()};
const ciudad=(c,base,luz,sem=1)=>{let x=-20,i=0;while(x<W){const w=48+rnd(i+sem)*92,h=55+rnd(i+sem+40)*190;c.fillStyle=i%2?'#0a1420':'#0d1a29';c.fillRect(x,base-h,w,h);
 for(let a=0;a<Math.floor(w/20);a++)for(let b=0;b<Math.floor(h/28);b++){const id=i*97+a*13+b;if(rnd(id)>.45&&luz(x+a*20,id)){c.fillStyle=rnd(id+3)>.3?'#ffcf70':'#ffe6b3';c.fillRect(x+8+a*20,base-h+10+b*28,8,12)}}x+=w+3;i++}};
const grua=(c,x,b,s)=>{c.save();c.translate(x,b);c.scale(s,s);c.strokeStyle='#0a1522';c.fillStyle='#0a1522';c.lineWidth=13;c.beginPath();for(const d of[-55,55]){c.moveTo(d,0);c.lineTo(d*.8,-300)}c.moveTo(-50,-150);c.lineTo(50,-150);c.moveTo(-190,-300);c.lineTo(250,-300);c.moveTo(0,-300);c.lineTo(0,-400);c.stroke();c.lineWidth=5;c.beginPath();c.moveTo(0,-400);c.lineTo(245,-300);c.moveTo(0,-400);c.lineTo(-185,-300);c.moveTo(180,-300);c.lineTo(180,-190);c.stroke();c.fillRect(150,-190,60,34);c.restore()};
const fuego=(c,x,y,t,s,k)=>{if(t<0)return;
 const lz=Math.exp(-t*.7);c.globalCompositeOperation='lighter';puff(c,x,y-90*s,(520+380*out(t*2))*s,[[0,`rgba(255,150,40,${.75*lz+.18})`],[1,'rgba(255,90,10,0)']]);c.globalCompositeOperation='source-over';
 for(let i=0;i<46;i++){const r=rnd(i+k),q=rnd(i+k+60),a=-Math.PI*(.04+.92*r),v=(150+260*q)*s,o=out(t/1.5),px=x+Math.cos(a)*v*o*.85+t*16*s*(q-.2),py=y+Math.sin(a)*v*o*1.05-t*46*s*q,al=cl(t*3)*cl(1.15-t/11)*.62;puff(c,px,py,(60+120*q)*s*(.35+out(t/3)),[[0,`rgba(${58-20*q},${52-14*q},${56-12*q},${al})`],[.6,`rgba(30,32,42,${al*.7})`],[1,'rgba(20,26,36,0)']])}
 c.globalCompositeOperation='lighter';
 for(let i=0;i<40;i++){const r=rnd(i+k+200),q=rnd(i+k+260),a=-Math.PI*(.02+.96*r),o=out(t/.75),v=(60+250*q)*s,l=cl(1-t/(1.5+2.6*rnd(i+k+300)));if(!l)continue;puff(c,x+Math.cos(a)*v*o,y+Math.sin(a)*v*o*1.1-t*30*s,(50+95*q)*s*(.4+.8*out(t*2)),[[0,`rgba(255,${Math.round(225*l+20)},${Math.round(150*l*l)},${.6*l})`],[.45,`rgba(255,${Math.round(110*l+20)},10,${.42*l})`],[1,'rgba(180,30,0,0)']])}
 for(let i=0;i<9;i++){const n=.7+.3*Math.sin(t*13+i*2.1);puff(c,x+(i-4)*34*s,y-26*s*n,62*s*n*cl(t*2),[[0,'rgba(255,190,70,.55)'],[1,'rgba(255,70,0,0)']])}
 c.lineCap='round';for(let i=0;i<70;i++){const a=-Math.PI*(.06+.88*rnd(i+k+400)),v=(320+620*rnd(i+k+450))*s,L=.9+1.9*rnd(i+k+500);if(t>L)continue;const P=u=>[x+Math.cos(a)*v*u,y+Math.sin(a)*v*u+330*s*u*u],[x1,y1]=P(t),[x0,y0]=P(Math.max(0,t-.06));if(y1>y+8)continue;c.strokeStyle=`rgba(255,${190-90*t/L},80,${1-t/L})`;c.lineWidth=(2+4*rnd(i+k+550))*s;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()}
 if(t<.9){c.strokeStyle=`rgba(255,235,200,${.5*(1-t/.9)})`;c.lineWidth=14*(1-t/.9)+1;c.beginPath();c.ellipse(x,y-10,900*s*out(t/.9),240*s*out(t/.9),0,Math.PI,TAU);c.stroke()}
 c.globalCompositeOperation='source-over'};
// ---- escenas ----
return{
 jets(c,t,d){cielo(c,'#081220','#27425f');estrellas(c,t,620);puff(c,1540,210,300,[[0,'rgba(230,238,248,.28)'],[1,'rgba(230,238,248,0)']]);puff(c,1540,210,64,[[0,'#eef3f8'],[.93,'#dbe5ef'],[1,'rgba(219,229,239,0)']]);nubes(c,t,120,820,.13);
  const v=out(t/2.2),X=-420+v*1330+t*26,b=Math.sin(t*1.1)*14;const f=[[X,470+b,1.35,0],[X-370,300-b*.7,.98,1],[X-400,690+b*.8,1.02,2]];
  c.strokeStyle='rgba(215,228,242,.13)';c.lineCap='round';f.forEach(([x,y,s])=>{for(const m of[-1,1]){const g=c.createLinearGradient(x-1300,0,x-120*s,0);g.addColorStop(0,'rgba(215,228,242,0)');g.addColorStop(1,'rgba(215,228,242,.3)');c.strokeStyle=g;c.lineWidth=6*s;c.beginPath();c.moveTo(x-1300,y+148*m*s-20);c.lineTo(x-100*s,y+148*m*s);c.stroke()}});
  for(const[i,q]of[[0,2.4],[1,2.9],[2,3.4]]){const u=t-q;if(u>0)bomba(c,f[0][0]-30+u*150-i*30,f[0][1]+40+u*60+230*u*u,.25+u*.42,1.25)}
  f.slice().reverse().forEach(([x,y,s,k])=>jet(c,x,y,s,-.035+Math.sin(t*.9+k)*.02,t,k));nubes(c,t,900,985,.2,1.5,7)},
 drones(c,t,d){cielo(c,'#060d17','#1f3650');estrellas(c,t,600);for(let i=0;i<3;i++){const a=-Math.PI/2+Math.sin(t*.55+i*2.2)*.5,x=350+i*620;c.save();c.translate(x,1010);c.rotate(a);const g=c.createLinearGradient(0,0,1250,0);g.addColorStop(0,'rgba(255,240,200,.30)');g.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=g;c.beginPath();c.moveTo(0,-9);c.lineTo(1250,-120);c.lineTo(1250,120);c.lineTo(0,9);c.fill();c.restore()}
  ciudad(c,H,()=>1,5);for(let i=10;i>=0;i--){const s=.3+.052*(10-i),x=-420+out(t/3.2)*(560+(i*5%11)*138+rnd(i+7)*50)+t*(16+24*s),y=120+(i*4%11)*54+Math.sin(t*1.6+i)*12;dron(c,x,y,s,.1+Math.sin(t+i)*.03,t,i)}},
 explosion(c,t,d){const T0=.7,u=t-T0,k=u>0?Math.exp(-u*2.2)*22:0;c.save();c.translate(Math.sin(t*71)*k,Math.cos(t*63)*k);c.translate(W/2,H/2);const z=1.04+.05*t/Math.max(d,1);c.scale(z,z);c.translate(-W/2,-H/2);
  cielo(c,'#070e19','#2a3f57',820);estrellas(c,t,420);const l=u>0?.3+.7*Math.exp(-u*.5):0;if(l)puff(c,1010,800,1250,[[0,`rgba(255,120,30,${.5*l})`],[1,'rgba(255,80,10,0)']]);
  c.save();c.globalAlpha=.75;ciudad(c,808,()=>1,11);c.restore();fuego(c,1010,806,u,1.22,1);fuego(c,560,812,u-1.1,.72,900);fuego(c,1420,812,u-1.9,.82,1700);
  grua(c,270,828,1);grua(c,1690,828,1.12);c.fillStyle='#0a1522';for(let i=0;i<4;i++){const x=690+i*170;c.fillRect(x,765,150,62);c.beginPath();c.moveTo(x-6,767);c.lineTo(x+75,728);c.lineTo(x+156,767);c.fill()}c.fillRect(-60,822,W+120,20);
  const g=c.createLinearGradient(0,840,0,H);g.addColorStop(0,'#14283b');g.addColorStop(1,'#07101a');c.fillStyle=g;c.fillRect(-60,842,W+120,320);
  c.globalCompositeOperation='lighter';for(let i=0;i<95;i++){const y=850+rnd(i+31)*225,q=(y-842)/230,x=1010+(rnd(i+77)-.5)*(500+900*q)+Math.sin(t*2+i)*16,w=(60+190*rnd(i+5))*(.5+q);c.fillStyle=u>0?`rgba(255,${120+60*rnd(i)|0},40,${(.06+.3*l)*rnd(i+8)*(.6+.4*Math.sin(t*5+i))})`:`rgba(150,180,210,${.06*rnd(i+8)})`;c.fillRect(x-w/2,y,w,3+5*q)}c.globalCompositeOperation='source-over';
  if(u<0)for(const[i,x]of[[0,1010],[1,1060]]){const p=t/T0;bomba(c,x-120*(1-p)-i*40,200+600*p*p-i*70,1.3,1.2)}c.restore();
  if(u>0&&u<.5){c.fillStyle=`rgba(255,244,220,${.85*(1-u/.5)})`;c.fillRect(0,0,W,H)}},
 radar(c,t,d){cielo(c,'#07111c','#0d2233');const x=1180,y=490,R=430,a=t*1.5-1.6;puff(c,x,y,R*1.25,[[0,'rgba(255,183,3,.10)'],[1,'rgba(255,183,3,0)']]);c.lineWidth=3;for(let i=1;i<5;i++){c.strokeStyle='rgba(255,183,3,.6)';c.beginPath();c.arc(x,y,R*i/4,0,TAU);c.stroke()}c.beginPath();c.moveTo(x-R,y);c.lineTo(x+R,y);c.moveTo(x,y-R);c.lineTo(x,y+R);c.stroke();
  for(let i=0;i<48;i++){c.fillStyle=`rgba(255,183,3,${.5*(1-i/48)**2})`;c.beginPath();c.moveTo(x,y);c.arc(x,y,R,a-(i+1)*.028,a-i*.028);c.fill()}c.strokeStyle=Y;c.lineWidth=5;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R);c.stroke();
  for(let i=0;i<7;i++){const b=rnd(i+3)*TAU,r=R*(.93-.055*t*(.5+rnd(i+9))-.3*rnd(i+1)),e=((a-b)%TAU+TAU)%TAU,k=Math.max(.3,Math.exp(-e*.35));const px=x+Math.cos(b)*r,py=y+Math.sin(b)*r;puff(c,px,py,38,[[0,`rgba(255,80,50,${k})`],[.25,`rgba(255,80,50,${k*.8})`],[1,'rgba(255,80,50,0)']]);c.strokeStyle=`rgba(255,120,90,${k*.8})`;c.lineWidth=3;c.strokeRect(px-24,py-24,48,48)}},
 apagon(c,t,d){cielo(c,'#050b13','#152a40');estrellas(c,t,560);const p=(t-1.2)/2.6;ciudad(c,900,(x,i)=>x/W+rnd(i+2)*.12>p||(rnd(i+44)>.985),21);ciudad(c,H+10,(x,i)=>x/W+rnd(i+2)*.12+.05>p||(rnd(i+44)>.985),63)}
}})();
const arte=(n,nota='Ilustración hecha por computadora')=>`<canvas class=arte data-arte="${n}" width=1920 height=1080></canvas><div class=nota>${nota}</div>`;
const pintarArte=(raiz,t,dur)=>raiz.querySelectorAll('[data-arte]').forEach(e=>{const c=e.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';Arte[e.dataset.arte](c,Math.max(0,t),dur)});
