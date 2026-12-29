import {T} from './lib.js';import {dibuja,libera} from './post.js';import {E} from './escenas.js';
let n0,o0;window.pinta=(n,t,d)=>{if(n!==n0){if(o0)libera(o0.s);o0=E[n]();n0=n}o0.pinta(t,d,t/d);o0.cam.updateMatrixWorld();dibuja(o0,t)};window.listo=1;
