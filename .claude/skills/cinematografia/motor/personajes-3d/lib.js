import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export {T,mergeGeometries};
export const W=window.ANCHO||1080,H=window.ALTO||1920;
export const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,k)=>a+(b-a)*k;
export const sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const pop=(a,x,d=.35)=>{x=cl((x-a)/d);if(x<=0)return 0;if(x>=1)return 1;const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
export const V=(x,y,z)=>new T.Vector3(x,y,z);
export const rebote=(x,h)=>{ // caida con rebotes, x en segundos desde que se suelta; devuelve altura
  const g=14,t0=Math.sqrt(2*h/g);if(x<0)return h;if(x<t0)return h-g*x*x/2;x-=t0;let v=g*t0*.34;for(let i=0;i<4;i++){const d=2*v/g;if(x<d)return v*x-g*x*x/2;x-=d;v*=.36}return 0};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
export const lienzo=(w,h,f,srgb=true)=>{const[c,x]=cv(w,h);f(x,w,h);const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.userData={x,c};return t};
// ---- texturas
const ruidoTex=(w,h,n,esc,sem)=>lienzo(w,h,(x)=>{x.fillStyle='#808080';x.fillRect(0,0,w,h);for(let i=0;i<n;i++){const g=rnd(i+sem)*255|0;x.fillStyle=`rgba(${g},${g},${g},.16)`;const r=esc*(.3+rnd(i*3+sem));x.beginPath();x.ellipse(rnd(i*7+sem)*w,rnd(i*11+sem)*h,r,r*(.5+rnd(i)),rnd(i*5)*3,0,7);x.fill()}},false);
export const grano=ruidoTex(512,512,9000,5,1);grano.wrapS=grano.wrapT=T.RepeatWrapping;
export const maderaTex=(c1,c2,sem=0)=>{const t=lienzo(1024,512,(x,w,h)=>{x.fillStyle=c1;x.fillRect(0,0,w,h);for(let i=0;i<260;i++){x.strokeStyle=c2;x.globalAlpha=.05+.22*rnd(i+sem);x.lineWidth=.6+3*rnd(i*3+sem);const y=rnd(i*7+sem)*h,a=4+10*rnd(i*2),f=.004+.006*rnd(i*5+sem);x.beginPath();for(let k=0;k<=w;k+=16)x.lineTo(k,y+a*Math.sin(k*f+i));x.stroke()}x.globalAlpha=.55;for(let j=0;j<=4;j++){x.fillStyle='#160a05';x.fillRect(0,j*h/4-1.5,w,3)}for(let j=0;j<4;j++){x.fillRect(rnd(j+sem+9)*w,j*h/4,3,h/4)}x.globalAlpha=1});t.wrapS=t.wrapT=T.RepeatWrapping;return t};
export const mat=(c,o={})=>{const{rug=.6,met=0,em=0,emC,rel=0,env=1,rep=2,...r}=o;const m=new T.MeshStandardMaterial({color:c,roughness:rug,metalness:met,envMapIntensity:env,...r});if(em){m.emissive=new T.Color(emC||c);m.emissiveIntensity=em}if(rel){const g=grano.clone();g.repeat.set(rep,rep);g.needsUpdate=true;m.bumpMap=g;m.bumpScale=rel;m.roughnessMap=null}return m};
export const luzMat=(c,k=1)=>{const m=new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k)});return m};
// ---- geometria
export const me=(g,m,p,par,sombra=true)=>{const o=new T.Mesh(g,m);if(p)o.position.set(...p);o.castShadow=o.receiveShadow=sombra;par&&par.add(o);return o};
export const caja=(w,h,d,r,m,p,par)=>me(new RoundedBoxGeometry(w,h,d,4,Math.min(r,w/2.01,h/2.01,d/2.01)),m,p,par);
export const bola=(r,m,p,par,s=32)=>me(new T.SphereGeometry(r,s,Math.round(s*.7)),m,p,par);
export const cil=(a,b,h,m,p,par,s=40)=>me(new T.CylinderGeometry(a,b,h,s),m,p,par);
export const gru=(par,p)=>{const g=new T.Group();if(p)g.position.set(...p);par&&par.add(g);return g};
export const tuboG=(pts,rad,n=20,k=10)=>{const c=new T.CatmullRomCurve3(pts),g=new T.TubeGeometry(c,n,1,k,false),a=g.attributes.position,q=new T.Vector3();for(let i=0;i<=n;i++){const u=i/n,P=c.getPointAt(u),r=typeof rad==='number'?rad:rad(u);for(let j=0;j<=k;j++){const x=i*(k+1)+j;q.fromBufferAttribute(a,x).sub(P).multiplyScalar(r).add(P);a.setXYZ(x,q.x,q.y,q.z)}}return g};
// ---- personaje maní
const R=.46;
const sup=(x,y,r=1)=>V(Math.sin(x)*Math.cos(y)*R*r,Math.sin(y)*R*r,Math.cos(x)*Math.cos(y)*R*r);
const parche=(x0,x1,top,bot,m,r,par)=>{const nx=28,ny=7,p=[],ix=[];for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){const x=lerp(x0,x1,i/nx),q=sup(x,lerp(bot(x),top(x),j/ny),r);p.push(q.x,q.y,q.z)}for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=i*(ny+1)+j,b=a+ny+1;ix.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const o=me(g,m,null,par);o.castShadow=false;return o};
const arco=(pts,rad,m,par,r=1.005)=>{const o=me(tuboG(pts.map(([x,y])=>sup(x,y,r)),rad,24,8),m,null,par);return o};
export function mani(o={}){
  const {piel='#e6dcc8',ropa='#dedad0',extrem='#17151a',bigote=true,casco=true,pelo,gorra,audif,lentes,capucha,traje}=o;
  const g=gru(),P={g},neg=mat('#131116',{rug:.42}),mp=mat(piel,{rug:.5,rel:.25,rep:3,em:.05,emC:'#ff9a6a'}),mr=mat(ropa,{rug:.8,rel:.9,rep:5}),mx=mat(extrem,{rug:.5});
  const cu=gru(g,[0,.62,0]);P.cuerpo=cu;
  // cuerpo de pera
  const perf=[[0,-.30],[.16,-.295],[.27,-.24],[.335,-.13],[.35,0],[.325,.14],[.27,.28],[.215,.40],[.17,.47],[0,.49]].map(a=>new T.Vector2(a[0],a[1]));
  const cur=new T.SplineCurve(perf).getPoints(48).map(v=>new T.Vector2(Math.max(0,v.x),v.y));
  const bodyG=new T.LatheGeometry(cur,48);me(bodyG,mr,null,cu);
  const rb=y=>{let b=cur[0];for(const q of cur)if(Math.abs(q.y-y)<Math.abs(b.y-y))b=q;return b.x};
  const bs=(a,y,r=1)=>V(Math.sin(a)*rb(y)*r,y,Math.cos(a)*rb(y)*r);
  if(!capucha){ // cuello, corbata y botones
    const co=mat(traje?'#e8e8ea':'#f6f3ec',{rug:.7}),so=mat(traje?new T.Color(ropa).multiplyScalar(.75):'#d9d4c8',{rug:.75});
    for(const s of[-1,1]){me(tuboG([bs(s*.42,.41,1.05),bs(s*.36,.33,1.06),bs(s*.12,.2,1.05)],u=>.045*(1-u*.72)+.004,16,8),so,null,cu);me(tuboG([bs(s*.5,.45,1.08),bs(s*.15,.4,1.12)],u=>.034*(1-u*.5),8,8),co,null,cu)}
    me(tuboG([bs(0,.4,1.1),bs(0,.36,1.12),bs(0,.24,1.06),bs(0,.1,1.03)],u=>u<.14?.034:.022+.03*u*(u<.93?1:.4),20,8),mat(traje?'#a83232':'#141217',{rug:.5}),null,cu);
    for(let i=0;i<3;i++)bola(.019,mat('#c98a3c',{met:.8,rug:.3}),bs(.17,.02-i*.095,1.01).toArray(),cu,14);
    me(tuboG([bs(.09,.16,1.004),bs(.1,0,1.004),bs(.09,-.2,1.004)],.005,14,6),so,null,cu);
  }else{ // sudadera
    const c2=mat(new T.Color(ropa).multiplyScalar(.82),{rug:.9,rel:.9,rep:4});
    const ca=me(new T.TorusGeometry(.2,.085,14,36),c2,[0,.43,-.02],cu);ca.rotation.x=Math.PI/2-.18;ca.scale.set(1.1,1.1,1);
    for(const s of[-1,1])me(tuboG([bs(s*.25,.36,1.12),bs(s*.24,.24,1.08),bs(s*.27,.12,1.05)],.011,12,6),mat('#f2ead8'),null,cu);
    me(tuboG([bs(-.6,-.02,1.02),bs(-.4,-.1,1.03),bs(.4,-.1,1.03),bs(.6,-.02,1.02)],.012,20,6),c2,null,cu);
  }
  // cabeza
  const ca=gru(g,[0,1.42,0]);P.cabeza=ca;bola(R,mp,null,ca,64);
  // ojos
  P.ojos=[];for(const s of[-1,1]){const c=sup(s*.36,.1,.93),e=gru(ca,c.toArray());e.rotation.y=s*.3;const bl=bola(.108,mat('#f7f5f0',{rug:.18}),[0,0,0],e,32);bl.scale.set(.92,1.12,.62);bl.castShadow=false;const ri=me(new T.TorusGeometry(.1,.0075,10,44),mat('#3a2a26',{rug:.7}),[0,0,.026],e);ri.scale.set(.93,1.13,1);ri.castShadow=false;const pu=gru(e);const pp=bola(.052,mat('#0d0b10',{rug:.12}),[0,0,.045],pu,20);pp.scale.z=.6;pp.castShadow=false;const br=bola(.015,luzMat('#fff',1.6),[.018,.024,.077],pu,10);br.castShadow=false;
    const pa=me(new T.SphereGeometry(.122,28,14,0,Math.PI*2,0,Math.PI/2),mp,null,e);pa.scale.set(.96,1.12,.68);pa.castShadow=false;const pb=me(new T.SphereGeometry(.121,28,14,0,Math.PI*2,0,Math.PI/2),mp,null,e);pb.scale.set(.96,1.12,.68);pb.castShadow=false;
    let pes;if(o.pestanas){pes=me(tuboG([V(-.1,.0,.045),V(0,.0,.088),V(.1,.0,.045),V(s>0?.16:-.0,.03,.0)].slice(0,s>0?4:3),.011,14,6),neg,null,pa)}
    const ab=me(tuboG([sup(s*.36-.2,.03,1.012),sup(s*.36-.11,.15,1.015),sup(s*.36,.19,1.015),sup(s*.36+.11,.15,1.015),sup(s*.36+.2,.03,1.012)],.016,24,8),neg,null,ca);ab.castShadow=false;P.ojos.push({e,pu,pa,pb,s,ab})}
  // cejas
  P.cejas=[-1,1].map(s=>{const b=gru(ca,sup(s*.36,.43,1.02).toArray());b.rotation.set(-.42,s*.36,0,'YXZ');const c=me(tuboG([V(-.1,-.012,0),V(-.02,.022,.018),V(.1,-.012,0)],u=>.013+.018*Math.sin(Math.PI*cl(u*.9+.08)),16,8),pelo?mat(pelo,{rug:.6}):neg,null,b);return{b,s,y0:b.position.y}});
  if(bigote)for(const s of[-1,1])arco([[0,-.17],[s*.1,-.21],[s*.24,-.215],[s*.36,-.14],[s*.385,-.06],[s*.34,-.045]],u=>.008+.036*Math.pow(Math.sin(Math.PI*cl(u*.8+.16)),1.3)*(1-u*.55),neg,ca,1.03);
  // bocas
  const bo={},dentro=mat('#2a0d12',{rug:.5}),die=mat('#fbfaf5',{rug:.25}),leng=mat('#d8615f',{rug:.45}),by=bigote?-.44:-.34;
  const gb=n=>bo[n]=gru(ca);
  gb('linea');arco([[-.13,by+.02],[0,by],[.13,by+.02]],.011,neg,bo.linea);
  gb('mueca');arco([[-.17,by-.05],[-.08,by+.03],[0,by-.02],[.08,by+.035],[.17,by-.04]],.012,neg,bo.mueca);
  gb('triste');arco([[-.15,by-.06],[0,by+.035],[.15,by-.06]],.013,neg,bo.triste);
  gb('lado');arco([[-.1,by-.02],[.05,by-.015],[.17,by+.06]],.013,neg,bo.lado);
  gb('sonrisa');{const a=.27,t=x=>by+.09+.25*x*x/(a),b=x=>t(x)-.24*Math.sqrt(Math.max(0,1-(x/a)**2));parche(-a,a,t,b,dentro,1.012,bo.sonrisa);parche(-a*.93,a*.93,x=>t(x)-.012,x=>Math.max(t(x)-.012-.115*Math.sqrt(Math.max(0,1-(x/(a*.95))**2)),b(x)),die,1.02,bo.sonrisa);parche(-a*.5,a*.5,x=>b(x)+.075*Math.sqrt(Math.max(0,1-(x/(a*.5))**2)),x=>b(x)+.012,leng,1.02,bo.sonrisa)}
  gb('o');{const a=.12,h=.17,c=by-.04;parche(-a,a,x=>c+h*Math.sqrt(Math.max(0,1-(x/a)**2)),x=>c-h*Math.sqrt(Math.max(0,1-(x/a)**2)),dentro,1.012,bo.o);parche(-a*.65,a*.65,x=>c-h*.45+.07*Math.sqrt(Math.max(0,1-(x/(a*.65))**2)),x=>c-h*.45-.05*Math.sqrt(Math.max(0,1-(x/(a*.65))**2)),leng,1.02,bo.o)}
  P.boca=n=>{for(const k in bo)bo[k].visible=k===n};P.bo=bo;
  // tocados
  if(casco){const hw=mat('#dcd6c8',{rug:.7,rel:.5,rep:4}),h=gru(ca,[0,.235,-.05]);h.rotation.x=-.24;h.scale.setScalar(.95);P.casco=h;
    const d=me(new T.SphereGeometry(.485,48,24,0,Math.PI*2,0,Math.PI/2),hw,[0,.05,0],h);d.scale.y=.88;
    me(new T.LatheGeometry([[.43,.09],[.50,.055],[.56,.015],[.61,-.035],[.622,-.05],[.612,-.06],[.55,-.015],[.47,.02],[.43,.03]].map(a=>new T.Vector2(...a)),64),(()=>{const q=hw.clone();q.side=T.DoubleSide;return q})(),null,h);
    const b=me(new T.CylinderGeometry(.483,.497,.105,56,1,true),mat('#b98a55',{rug:.75,rel:.5,side:T.DoubleSide}),[0,.105,0],h);
    me(new T.TorusGeometry(.489,.012,8,56),mat('#94693c'),[0,.158,0],h).rotation.x=Math.PI/2;
    const bt=bola(.05,hw,[0,.48,0],h,20);bt.scale.y=.6;for(let i=0;i<6;i++){const a=i*Math.PI/3+.5,p=[];for(let j=0;j<=6;j++){const f=.3+j/6*1.2;p.push(V(Math.sin(a)*Math.sin(f)*.489,.05+Math.cos(f)*.489*.88,Math.cos(a)*Math.sin(f)*.489))}me(tuboG(p,.006,14,6),mat('#c4bcab'),null,h)}}
  if(pelo){const mh=mat(pelo,{rug:.42,rel:.8,rep:3}),h=gru(ca);P.pelo=h;
    const d=me(new T.SphereGeometry(.497,48,28,0,Math.PI*2,0,Math.PI*.5),mh,[0,.03,-.035],h);d.rotation.x=-.42;
    for(let i=0;i<7;i++){const a=-.95+i*.3;me(tuboG([sup(a*.5+.1,1.15,1.06),sup(a*.8+.06,.85,1.12),sup(a+.02,.56,1.07)],u=>.082*(1-u*.72),14,10),mh,null,h)}
    if(o.mono){bola(.19,mh,[0,.56,-.16],h,28);const l=me(new T.TorusGeometry(.105,.03,10,28),mat('#f0b429',{rug:.4}),[0,.45,-.13],h);l.rotation.x=Math.PI/2-.3;for(const s of[-1,1])me(tuboG([sup(s*1.15,.55,1.04),sup(s*1.3,.15,1.08),sup(s*1.22,-.25,1.03)],u=>.07*(1-u*.8),14,10),mh,null,h)}}
  if(gorra){const mg=mat(gorra,{rug:.95,rel:1.2,rep:7}),h=gru(ca,[0,.2,0]);const d=me(new T.SphereGeometry(.52,40,20,0,Math.PI*2,0,Math.PI/2),mg,[0,.02,-.03],h);d.scale.set(1.04,.55,1.1);const v=me(new T.SphereGeometry(.3,30,14,0,Math.PI*2,0,Math.PI/2),mg,[0,.0,.42],h);v.scale.set(1.15,.25,.8)}
  if(lentes){const ml=mat('#22252c',{met:.6,rug:.3});P.lentes=[];for(const s of[-1,1]){const c=sup(s*.36,.1,1.13),l=gru(ca,c.toArray());l.rotation.y=s*.26;me(new T.TorusGeometry(.142,.014,10,40),ml,null,l);const v=me(new T.CircleGeometry(.136,36),new T.MeshBasicMaterial({color:'#7fd4ff',transparent:true,opacity:.0,depthWrite:false}),[0,0,.004],l,false);P.lentes.push(v)}me(tuboG([sup(-.08,.12,1.13),sup(0,.16,1.15),sup(.08,.12,1.13)],.012,10,6),ml,null,ca)}
  if(audif){const ma=mat('#1b1e25',{rug:.4});const t=me(new T.TorusGeometry(.5,.028,12,40,Math.PI),ma,[0,.02,0],ca);for(const s of[-1,1]){const c=cil(.13,.13,.09,ma,[s*.475,0,0],ca,28);c.rotation.z=Math.PI/2;const c2=cil(.09,.09,.1,mat('#3aa0ff',{em:.5}),[s*.485,0,0],ca,24);c2.rotation.z=Math.PI/2}me(tuboG([V(.49,-.06,.04),V(.44,-.3,.28),sup(.2,-.62,1.12)],.012,16,6),ma,null,ca);bola(.035,ma,sup(.2,-.62,1.12).toArray(),ca,14)}
  // brazos y piernas
  P.br=[-1,1].map(s=>{const m=me(new T.BufferGeometry(),capucha||traje?mr:mx,null,g),h=gru(g);bola(.078,mx,null,h,22).scale.set(1,1.08,.85);const pu=bola(.032,mx,[-s*.066,.03,.03],h,14);pu.scale.y=1.5;return{m,h,s}});
  P.mano=(s,x,y,z,codo=.5)=>{const b=P.br[s<0?0:1],cy=cu.position.y+cu.scale.y*.33-(0),a=V(s*.24,cy,.02).applyAxisAngle(V(0,0,1),cu.rotation.z),c=V(x,y,z),d=a.distanceTo(c),mid=a.clone().add(c).multiplyScalar(.5),L=.74,fl=Math.sqrt(Math.max(0,(L/2)**2-(d/2)**2));mid.add(V(s*fl*(.55+codo*.6),-fl*codo*1.1,-fl*.3));b.m.geometry.dispose();const r=capucha||traje?.062:.034;b.m.geometry=tuboG([a,a.clone().lerp(mid,.55).add(V(s*.02,-.01,0)),mid,mid.clone().lerp(c,.6),c],u=>r*(1-u*.18),20,10);b.h.position.copy(c);b.h.rotation.z=-s*.2};
  P.pi=[-1,1].map(s=>{const m=me(new T.BufferGeometry(),traje?mr:mx,null,g),f=gru(g);const z=bola(.075,mx,[0,.045,.045],f,20);z.scale.set(.95,.62,1.7);return{m,f,s}});
  P.pie=(s,x,y,z)=>{const p=P.pi[s<0?0:1],a=V(s*.13,cu.position.y-.24,0),c=V(x,y+.05,z),k=a.clone().add(c).multiplyScalar(.5).add(V(0,.0,.06+.12*Math.max(0,.36-a.distanceTo(c))*2));p.m.geometry.dispose();p.m.geometry=tuboG([a,k,c],traje?.055:.034,14,10);p.f.position.set(x,y,z)};
  // cara: {boca, parp 0..1 cierre superior, inf cierre inferior, cejaA angulo (+ enojo), cejaY, mirar [x,y], ojo escala, pup}
  P.cara=(f={})=>{const{boca='linea',parp=.12,inf=0,cejaA=0,cejaY=0,mx=0,my=0,ojo=1,pup=1,asim=0}=f;P.boca(boca);for(const e of P.ojos){const cer=parp>.9&&inf>.7;e.ab.visible=cer;e.e.visible=!cer;e.e.scale.setScalar(ojo);e.pu.position.set(mx*.05,my*.055,0);e.pu.scale.set(pup,pup,1);const k=cl(parp+(e.s>0?asim:0));e.pa.rotation.x=lerp(-1.25,.5,k);e.pb.rotation.x=Math.PI-lerp(-1.25,.3,inf)}
    for(const c of P.cejas){c.b.position.y=c.y0+cejaY*.09+(c.s>0?asim*.05:0);c.b.rotation.z=c.s*cejaA*.5}};
  P.reposo=()=>{P.mano(-1,-.42,.42,.1);P.mano(1,.42,.42,.1);P.pie(-1,-.14,0,0);P.pie(1,.14,0,0)};
  P.sentado=()=>{};P.reposo();P.cara();
  return P}
export const parpadeo=(t,s=0)=>{const x=(t+s*1.37)%2.9;return x<.16?Math.sin(x/.16*Math.PI):0};
// ---- gato
export function gato(c='#d98236'){const g=gru(),m=mat(c,{rug:.85,rel:1.2,rep:6}),b=mat('#f3e4cd',{rug:.85}),n=mat('#141114',{rug:.2}),P={g};
  const cu=bola(.27,m,[0,.27,0],g,36);cu.scale.set(.95,1.12,1);const pe=bola(.2,b,[0,.24,.14],g,40);pe.scale.set(.85,1.1,.8);
  const h=gru(g,[0,.66,.08]);P.cabeza=h;const cb=bola(.24,m,null,h,40);cb.scale.set(1.12,.95,.95);
  for(const s of[-1,1]){const o=me(new T.ConeGeometry(.095,.2,24),m,[s*.15,.2,0],h);o.rotation.z=-s*.28;const i=me(new T.ConeGeometry(.055,.13,18),mat('#e8a08a'),[s*.148,.19,.045],h);i.rotation.z=-s*.28;
    const e=bola(.066,mat('#f5f0dc',{rug:.15}),[s*.105,.02,.19],h,24);e.scale.z=.6;const p=bola(.044,n,[s*.105,.015,.217],h,20);p.scale.set(.9,1.15,.5);bola(.013,luzMat('#fff',1.8),[s*.105+.016,.04,.238],h,8);
    bola(.05,b,[s*.036,-.085,.2],h,18).scale.z=.7;for(let j=0;j<3;j++)me(tuboG([V(s*.07,-.085+j*.012,.22),V(s*.2,-.1+j*.035,.21),V(s*.32,-.13+j*.055,.15)],.0035,10,5),b,null,h);
    const pa=bola(.07,b,[s*.11,.06,.2],g,20);pa.scale.set(1,.75,1.4)}
  P.nariz=bola(.022,mat('#c4574f'),[0,-.05,.238],h,12);for(let j=0;j<3;j++)me(tuboG([V(-.05+j*.05,.225,.06),V(-.045+j*.045,.18,.155)],.011,8,6),mat('#8f4a17'),null,h);
  P.cola=me(new T.BufferGeometry(),m,null,g);P.mueve=t=>{P.cola.geometry.dispose();P.cola.geometry=tuboG([V(.1,.1,-.2),V(.36,.08,-.2),V(.46,.26+.03*Math.sin(t*2),-.12),V(.4+.09*Math.sin(t*2.2),.44,-.1)],u=>.05-.015*u,20,10)};P.mueve(0);return P}
// ---- utileria
const cobre=()=>mat('#c8713a',{met:.92,rug:.27,env:1.5});
const caraMon=()=>lienzo(512,512,(x)=>{x.fillStyle='#808080';x.fillRect(0,0,512,512);x.strokeStyle='#d8d8d8';x.lineWidth=14;x.beginPath();x.arc(256,256,214,0,7);x.stroke();x.fillStyle='#fff';x.font='300px Lilita';x.textAlign='center';x.textBaseline='middle';x.fillText('1¢',256,272);for(let i=0;i<44;i++){const a=i/44*6.283;x.beginPath();x.arc(256+190*Math.cos(a),256+190*Math.sin(a),5,0,7);x.fill()}},false);
let _cm;export function moneda(r=.2,k=1){_cm=_cm||caraMon();const g=gru(),m=cobre();const f=mat('#d07a40',{met:.88,rug:.3,env:1.5});f.bumpMap=_cm;f.bumpScale=7;f.map=lienzo(256,256,(x)=>{x.fillStyle='#e9a06a';x.fillRect(0,0,256,256);x.fillStyle='#7d3c17';x.font='150px Lilita';x.textAlign='center';x.textBaseline='middle';x.fillText('1¢',128,136);x.fillStyle='#ffd0a0';x.fillText('1¢',126,133)});f.color.set('#f0b088');
  const c=me(new T.CylinderGeometry(r,r,r*.15,64),[m,f,f],null,g);c.rotation.set(Math.PI/2,Math.PI/2,0);for(const s of[-1,1])me(new T.TorusGeometry(r*.955,r*.05,10,64),m,[0,0,s*r*.075],g);return g} // de frente a +z
export const monG=(r,s=20)=>{const g=new T.LatheGeometry([[0,-.075],[.86,-.075],[.88,-.1],[1,-.09],[1,.09],[.88,.1],[.86,.075],[0,.075]].map(a=>new T.Vector2(a[0]*r,a[1]*r)),s);return g};
export const monedas=(n,r,par,s=20)=>{const o=new T.InstancedMesh(monG(r,s),cobre(),n);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;par&&par.add(o);return o};
export function telefono(w=1,h=2,pint,px=512){const g=gru(),d=w*.09;caja(w,h,d,w*.1,mat('#1a1c22',{met:.6,rug:.28}),null,g);const t=lienzo(px,Math.round(px*h/w),(x,a,b)=>pint&&pint(x,a,b,0));const m=new T.MeshBasicMaterial({map:t});const s=me(new RoundedBoxGeometry(w*.92,h*.955,.01,4,.004),m,[0,0,d/2+.001],g,false);caja(w*.26,w*.045,.006,.003,mat('#050506'),[0,h*.445,d/2+.008],g);
  return{g,t,brillo:k=>m.color.setScalar(k),pinta:(tt)=>{const{x,c}=t.userData;x.save();x.clearRect(0,0,c.width,c.height);pint(x,c.width,c.height,tt);x.restore();t.needsUpdate=true}}}
export const rr=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)};
export function candado(s=.2){const g=gru(),b=caja(s,s*.82,s*.42,s*.12,mat('#e0362c',{rug:.35,met:.2}),[0,0,0],g);const a=me(new T.TorusGeometry(s*.3,s*.075,14,30,Math.PI),mat('#cfd4dc',{met:.9,rug:.25}),[0,s*.42,0],g);bola(s*.1,mat('#33090a'),[0,.0,s*.2],g,16);return{g,a}}
export function freidora(){const g=gru(),P={g},m=mat('#26313a',{rug:.32,met:.15}),m2=mat('#11161b',{rug:.4});caja(.86,.98,.86,.2,m,[0,.52,0],g);caja(.8,.08,.8,.04,m2,[0,.04,0],g);const pa=caja(.6,.24,.03,.05,mat('#070a0d',{rug:.12}),[0,.79,.425],g);pa.rotation.x=-.03;const d=lienzo(256,96,x=>{x.fillStyle='#05080a';x.fillRect(0,0,256,96);x.fillStyle='#ff8b3d';x.font='68px Lilita';x.textAlign='center';x.fillText('200°',128,72)});me(new T.PlaneGeometry(.42,.16),new T.MeshBasicMaterial({map:d}),[0,.79,.444],g,false);
  const c=gru(g);P.cajon=c;caja(.7,.46,.08,.06,m,[0,.36,.43],c);caja(.16,.09,.24,.04,m2,[0,.42,.58],c);caja(.62,.36,.6,.05,m2,[0,.34,.12],c);
  const n=70,p=new T.InstancedMesh(new RoundedBoxGeometry(.05,.05,.34,2,.012),mat('#f2b33d',{rug:.55,em:.12,emC:'#ff8800'}),n),q=new T.Object3D();for(let i=0;i<n;i++){q.position.set((rnd(i)-.5)*.42,.52+rnd(i+50)*.13,.1+(rnd(i+99)-.5)*.36);q.rotation.set((rnd(i*3)-.5)*1.4,rnd(i*5)*3.1,(rnd(i*7)-.5)*.8);q.updateMatrix();p.setMatrixAt(i,q.matrix)}p.castShadow=true;c.add(p);return P}
export const vapor=(par,n,c='#ffffff',op=.12)=>{const tx=lienzo(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});const L=[...Array(n)].map((_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:tx,color:c,transparent:true,opacity:op,depthWrite:false,rotation:rnd(i)*6}));par.add(s);return s});return{L,sube:(t,x,y,z,alto,an,vel=.35,k=1)=>L.forEach((s,i)=>{const u=(t*vel*(.8+.4*rnd(i))+rnd(i*3))%1;s.position.set(x+(rnd(i*5)-.5)*an+Math.sin(t+i)*.05,y+u*alto,z+(rnd(i*7)-.5)*an*.5);s.scale.setScalar((.25+u*.7)*an);s.material.opacity=op*k*Math.sin(Math.PI*u)}),nube:(t,f)=>L.forEach((s,i)=>f(s,i,t))}};
export const polvo=(par,n,c,ex,r=.012,k=2)=>{const o=new T.InstancedMesh(new T.SphereGeometry(r,6,5),luzMat(c,k),n);o.frustumCulled=false;par.add(o);const q=new T.Object3D();return t=>{for(let i=0;i<n;i++){q.position.set((rnd(i)-.5)*ex[0]+ex[3]+.15*Math.sin(t*.5+i),(((rnd(i*3)+t*.02*(1+rnd(i)))%1))*ex[1]+ex[4],(rnd(i*7)-.5)*ex[2]+ex[5]);q.scale.setScalar(.35+rnd(i*9)*.9);q.updateMatrix();o.setMatrixAt(i,q.matrix)}o.instanceMatrix.needsUpdate=true}};
export const haz=(par,a,b,r0,r1,c,op=.18)=>{const d=a.distanceTo(b),g=new T.CylinderGeometry(r0,r1,d,40,1,true),m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(c)},o:{value:op}},vertexShader:'varying float u;varying vec3 n,p;void main(){u=uv.y;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);p=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:'uniform vec3 c;uniform float o;varying float u;varying vec3 n,p;void main(){float f=pow(abs(dot(normalize(n),normalize(p))),2.);gl_FragColor=vec4(c*o*f*u*u,1.);}'});const o=new T.Mesh(g,m);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),a.clone().sub(b).normalize());par.add(o);return o};
// ---- luces y camara
export const foco=(s,p,a,c,k,o={})=>{const{ang=.6,pen=.7,som=true,rad=5,tam=1536}=o,l=new T.SpotLight(c,k,0,ang,pen,1.6);l.position.set(...p);l.target.position.set(...a);s.add(l,l.target);if(som){l.castShadow=true;l.shadow.mapSize.set(tam,tam);l.shadow.radius=rad;l.shadow.bias=-.0012;l.shadow.normalBias=.06;l.shadow.camera.near=.5;l.shadow.camera.far=40}return l};
export const punto=(s,p,c,k,d=0)=>{const l=new T.PointLight(c,k,d,1.8);l.position.set(...p);s.add(l);return l};
export const camara=(fov=32)=>{const c=new T.PerspectiveCamera(fov,W/H,.6,120);c.userData.ve=(a,b)=>{c.position.set(...a);c.lookAt(...b)};return c};
export const ver=(c,A,B,k,mano=0,t=0)=>{const p=A[0].map((v,i)=>lerp(v,B[0][i],k)),q=A[1].map((v,i)=>lerp(v,B[1][i],k));p[0]+=mano*Math.sin(t*1.3)*.02;p[1]+=mano*Math.sin(t*1.7+1)*.015;c.position.set(...p);c.lookAt(...q);c.updateMatrixWorld()};
export const mira=(o,x,y,z)=>o.lookAt(x,y,z);
