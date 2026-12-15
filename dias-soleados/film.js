// Días soleados — línea de tiempo de la muestra (42 s, sin voces: actuación + subtítulos + música)
import { layer, clear, line, text, CAM, BOIL } from './crayon.js';
import { group, clearGroup } from './rig.js';
import { tomas, lupe, cloud, sun } from './kids.js';
import { room, waxDrawing, dawnWash, seatFront, yell, TOM, LUPE } from './room.js';
import { PAL } from './pal.js';
import { clamp, lerp } from '/core/lib.js';
const K = PAL.crayon;
export const DUR = 42;
const pr = (t, a, b) => clamp((t - a) / (b - a));
const eio = u => u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
const flip = (t, hz = 6) => Math.floor(t * hz) % 2 === 0;   // boca que habla (sustitución a 12 fps)

// —— subtítulos: las palabras del libro (sin voz: se sostienen lo suficiente para leer) ——
export const SUBS = [
  { t0: 0.9, t1: 4.9, who: 'narr', text: 'En casa de Tomás y Lupe casi nunca había silencio.' },
  { t0: 13.3, t1: 17.6, who: 'tomas', text: 'Siempre piensas en catástrofes.' },
  { t0: 18.2, t1: 23.6, who: 'lupe', text: '¿Y tú? Siempre crees que todos los días son soleados.' },
  { t0: 24.7, t1: 27.8, who: 'tomas', text: 'Escuchando la pinche tele.' },
];

// —— planos: [inicio, cámara(t)] ——
const SHOTS = [
  [0, () => [960, 540, 1]],
  [5, t => { const u = eio(pr(t, 5, 7.5)); return [lerp(300, 330, u), 540, lerp(1.8, 1.95, u)]; }],   // la puerta: los papás pelean
  [7.5, t => { const u = eio(pr(t, 7.5, 9)); return [1540, 610, lerp(2.25, 2.6, u)]; }],              // la tele
  [9, () => [720, 560, 1.45]],
  [13, t => { const u = eio(pr(t, 13, 15)); return [lerp(780, 740, u), 440, lerp(1.6, 1.8, u)]; }],
  [18, t => { const u = eio(pr(t, 18, 20)); return [lerp(740, 800, u), 440, 1.8]; }],
  [24, t => { const u = eio(pr(t, 24, 25)); return [lerp(860, 1160, u), lerp(520, 560, u), lerp(1.35, 1.12, u)]; }],
  [28, () => [1200, 620, 1.9]],
  [32, () => [960, 540, 1]],
];
const shotAt = t => { let k = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0]) k = i; return k; };

// —— eventos de sonido (los lee mix.py / score.py) ——
export const EV = [];
const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(3), type, ...o });
ev(0, 'paper');
[[0.3, 1.0, -0.6], [1.1, 1.0, 0.0], [1.9, 0.9, 0.6], [2.6, 0.8, 0.4]].forEach(([t, d, pan]) => ev(t, 'scratch', { dur: d, pan }));
[[2.2, 1.2, -0.5], [3.0, 1.4, 0.1], [3.8, 1.0, 0.5]].forEach(([t, d, pan]) => ev(t, 'scribble', { dur: d, pan }));
ev(5.0, 'tv', { dur: 24.0 });                       // estática de la tele (de 5 a 29)
// gritos detrás de la puerta (los globos de grito usan los mismos tiempos)
export const YELLS = [[4.9, 1.0, 400, 330, 70, 0], [5.5, 1.7, 420, 320, 84, 1], [6.1, 1.3, 520, 470, 62, 2], [8.0, 0.9, 0, 0, 0, 3], [10.1, 1.0, 400, 330, 62, 4], [11.6, 1.1, 430, 340, 80, 5], [11.9, 0.9, 380, 480, 56, 6]];
YELLS.forEach(([t, d]) => ev(t, 'shout', { dur: d }));
ev(5.55, 'thud'); ev(6.2, 'thud'); ev(11.65, 'thud');
ev(13.8, 'scratch', { dur: 1.2, pan: -0.3 }); ev(14.6, 'scribble', { dur: 2.6, pan: -0.3 });   // nube de Lupe
ev(19.6, 'scratch', { dur: 1.2, pan: 0.3 }); ev(20.6, 'scribble', { dur: 2.2, pan: 0.3 });    // sol de Tomás
ev(20.6, 'sun');
ev(24.6, 'swish', { pan: 0.4 });
ev(29.0, 'click'); ev(29.0, 'silence', { dur: 2.5 });
ev(32.0, 'scratch', { dur: 1.0, pan: -0.2 });       // borde amarillo de la nube
ev(33.0, 'brush', { dur: 4.0, dir: 1 }); ev(32.7, 'dip');
[35.2, 35.6, 36.0, 36.4, 36.8].forEach((t, i) => ev(t, 'glint', { pan: 0.3 + i * 0.1 }));     // aparece el dibujo blanco
ev(38.0, 'write', { dur: 1.5, pan: -0.3 });
[['A', 0], ['B', 5], ['C', 9], ['D', 13], ['E', 29], ['F', 32]].forEach(([id, t]) => ev(t, 'cue', { id }));

// —— capas ——
const KIDS = group(), SEAT = group(), BG = { f: layer(), l: layer() }, WAX = layer(), WASH = layer(), FX = { f: layer(), l: layer() }, SUBK = layer(), SUBT = layer();

function state(t, sh) {
  const S = { tom: { pose: 'sit', expr: 'neutral', look: 0.6 }, lupe: { pose: 'sit', expr: 'worried', look: 0.6, swing: 0 }, kids: true, room: { l: 1, f: 1 }, tv: 'on' };
  if (sh === 0) { S.kids = false; S.room = { l: pr(t, 0.3, 3.4), f: pr(t, 2.2, 4.8) }; }
  if (sh === 1) { S.kids = false; }
  if (sh === 2) { S.kids = false; S.alerta = true; S.crawl = ((t - 5) * 70) % 260 - 60; S.tvShake = (t > 8.0 && t < 8.9); S.shake = S.tvShake; }
  if (sh === 3) {
    // los dos escuchan: Tomás encogido abrazando sus rodillas, Lupe mira la puerta y se tapa los oídos
    S.tom = { pose: 'hug', expr: 'worried', look: t > 10.2 ? -1 : 0.4 };
    S.lupe = { pose: 'sit', expr: 'worried', look: t > 10.2 ? -1 : 0.7, swing: 0 };
    if (t > 11.6) { S.lupe = { pose: 'ears', expr: 'closed', look: 0, swing: 0, dy: -6 }; S.tom.expr = 'frown'; }
  }
  if (sh === 4) {
    S.tom = { pose: 'sit', expr: t > 13.4 && t < 15.0 ? (flip(t) ? 'talk' : 'neutral') : 'neutral', look: -1 };
    S.lupe = { pose: 'sit', expr: t > 16.4 ? 'annoyed' : 'worried', look: t > 16.4 ? 1 : 0.6, swing: 0 };
    S.cloud = { ld: pr(t, 13.8, 15.0), fd: pr(t, 14.6, 17.2) };
  }
  if (sh === 5) {
    S.lupe = { pose: 'sit', expr: t > 18.3 && t < 20.4 ? (flip(t) ? 'talk' : 'annoyed') : 'annoyed', look: 1, swing: 0 };
    S.tom = { pose: 'sit', expr: t > 20.8 ? 'smile' : 'neutral', look: -0.8 };
    S.cloud = {}; S.sun = { ld: pr(t, 19.6, 20.8), fd: pr(t, 20.6, 22.8), rays: pr(t, 22.4, 23.4) };
  }
  if (sh === 6) {
    const pt = t > 24.6;
    S.tom = { pose: pt ? 'point' : 'sit', expr: t > 24.8 && t < 26.2 ? (flip(t) ? 'shout' : 'frown') : (pt ? 'frown' : 'smile'), look: 1 };
    S.lupe = { pose: 'sit', expr: 'frown', look: 1, swing: 0 };
    S.cloud = {}; S.sun = {}; S.alerta = true; S.crawl = ((t - 5) * 70) % 260 - 60; S.tvShake = t > 25 && t < 26;
  }
  if (sh === 7) {
    S.tom = { pose: 'remote', expr: t > 29.4 ? 'soft' : 'frown', look: 1 };
    S.lupe = { pose: 'sit', expr: t > 30.2 ? 'neutral' : 'frown', look: t > 30.2 ? 1 : 0.8, swing: 0 };
    S.cloud = {}; S.sun = {};
    S.tv = t >= 29.0 ? 'off' : 'on'; S.alerta = t < 29.0; S.crawl = ((t - 5) * 70) % 260 - 60;
  }
  if (sh === 8) {
    S.tv = 'off'; S.dawn = t > 34.0;
    S.tom = { pose: 'sit', expr: t > 34.5 ? 'happy' : 'soft', look: -0.6 };
    S.lupe = { pose: 'sit', expr: t > 36.6 ? 'smile' : 'soft', look: t > 36.6 ? 0.8 : 0.4, swing: t > 37.5 ? Math.sin(t * 5) : 0 };
    S.cloud = { edge: pr(t, 32.0, 33.0) }; S.sun = { face: t > 35.0 };
    S.wash = pr(t, 33.0, 37.0); S.title = pr(t, 38.0, 39.5);
  }
  return S;
}

function subTo(t) {
  const S = SUBS.find(s => t >= s.t0 && t < s.t1); if (!S) return;
  const rv = pr(t, S.t0, S.t0 + 0.35 + S.text.length * 0.012);
  const g = SUBK.g; g.save(); g.font = '400 54px "Patrick Hand"'; const tw = g.measureText(S.text).width; g.restore();
  const cx = 960, cy = 1002, hw = tw / 2 + 46, hh = 44;
  g.save(); g.fillStyle = '#000'; g.beginPath();
  for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2; const px = Math.cos(a), py = Math.sin(a); const sq = Math.pow(Math.abs(px), 0.3) * Math.sign(px); const n = 1 + 0.06 * Math.sin(a * 7 + 1.3) + 0.03 * Math.sin(a * 17); const X = cx + sq * hw * n, Y = cy + py * hh * n; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }
  g.closePath(); g.fill(); g.restore();
  text(SUBT, S.text, cx, cy + 18, { size: 54, col: K.ink, reveal: rv, seed: 11 + S.t0 * 3, p: 1, stroke: 1.2 });
}

export function frame(comp, t) {
  const sh = shotAt(t), S = state(t, sh);
  const Y = YELLS.filter(([t0, d]) => t >= t0 && t < t0 + d);
  if (Y.length) S.shake = true;
  const argue = t > 4.8 && t < 29.0 ? (Y.length ? t * 1.6 : t * 0.35) : 0;
  BOIL.amp = (t > 29.0 && t < 33.0) ? 0.5 : 1;   // el silencio calma el hervor
  [BG.f, BG.l, WAX, WASH, FX.f, FX.l, SUBK, SUBT].forEach(clear); clearGroup(KIDS); clearGroup(SEAT);
  [CAM.x, CAM.y, CAM.s] = SHOTS[sh][1](t);
  room(BG.f, BG.l, S.room, { tv: S.tv, alerta: S.alerta, crawl: S.crawl, shake: S.shake, tvShake: S.tvShake, dawn: S.dawn, argue });
  waxDrawing(WAX);
  if (S.wash) dawnWash(WASH, S.wash);
  if (S.kids) {
    tomas(KIDS, { x: TOM[0], y: TOM[1] + (S.tom.dy || 0), s: 1, seed: 500, ...S.tom });
    lupe(KIDS, { x: LUPE[0], y: LUPE[1] + (S.lupe.dy || 0), s: 0.9, seed: 800, ...S.lupe });
  }
  if (S.kids) seatFront(SEAT);
  if (S.cloud) cloud(FX.l, FX.f, 600, 300, 110, S.cloud);
  if (S.sun) sun(FX.l, FX.f, 920, 300, 66, S.sun);
  Y.forEach(([t0, d, x, y, r, i]) => { if (r) yell(FX.l, FX.f, x, y, r, pr(t, t0, t0 + 0.25) * (1 - pr(t, t0 + d - 0.15, t0 + d)), 400 + i * 7); });
  if (S.title) text(FX.l, 'Días soleados', 660, 130, { size: 92, font: 'Gaegu', weight: 700, col: K.ink, seed: 5, p: 1, stroke: 2, reveal: S.title });
  subTo(t);
  comp.paperCam(CAM.x, CAM.y, CAM.s);
  comp.begin();
  comp.crayon(BG.f.c); comp.crayon(BG.l.c); comp.crayon(WAX.c);
  if (S.wash) comp.wash(WASH.c, { color: PAL.wash });
  if (S.kids) comp.group(KIDS);
  comp.group(SEAT);
  comp.crayon(FX.f.c); comp.crayon(FX.l.c);
  comp.knock(SUBK.c); comp.crayon(SUBT.c);
  comp.finish({ vig: 0.28 });
}
