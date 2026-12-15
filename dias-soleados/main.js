// Entrada: sin parámetros = la película; ?test=shot&n=1..8 | ?test=model = bocetos
import { makeComp } from './gl.js';
import { BOIL } from './crayon.js';
const Q = new URLSearchParams(location.search);
const comp = makeComp(document.getElementById('gl'));
window.DUR = 1;
await Promise.all(['400 40px "Patrick Hand"', '700 40px Gaegu'].map(f => document.fonts.load(f)));
const test = Q.get('test');
if (test) {
  const SB = await import('./sb.js');
  window.render = t => { BOIL.step = Math.floor(t * 12 + 1e-6); if (test === 'model') SB.model(comp); else SB.shot(comp, +(Q.get('n') || 1)); };
} else {
  const M = await import('./film.js');
  window.DUR = M.DUR; window.EV = M.EV; window.SUBS = M.SUBS;
  window.render = t => { BOIL.step = Math.floor(t * 12 + 1e-6); M.frame(comp, t); };
}
window.READY = true;
