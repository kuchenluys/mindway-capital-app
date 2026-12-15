// Entrada: ?test=shot&n=1..8 | ?test=model
import { makeComp } from './gl.js';
import { BOIL } from './crayon.js';
const Q = new URLSearchParams(location.search);
const comp = makeComp(document.getElementById('gl'));
window.DUR = 1;
await Promise.all(['400 40px "Patrick Hand"', '700 40px Gaegu'].map(f => document.fonts.load(f)));
const SB = await import('./sb.js');
const test = Q.get('test') || 'shot';
window.render = t => { BOIL.step = Math.floor(t * 12 + 1e-6); if (test === 'model') SB.model(comp); else SB.shot(comp, +(Q.get('n') || 1)); };
window.READY = true;
