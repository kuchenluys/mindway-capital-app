// Bocetos: ?test=shot&n=1..8 (cuadros clave del storyboard) y ?test=model (hoja de personajes)
import { layer, clear, line, fill, text, CAM } from './crayon.js';
import { group, clearGroup } from './rig.js';
import { tomas, lupe, cloud, sun } from './kids.js';
import { room, waxDrawing, dawnWash, seatFront, TOM, LUPE } from './room.js';
import { PAL } from './pal.js';
const K = PAL.crayon;
const KIDS = group(), SEAT = group(), BG = { f: layer(), l: layer() }, WAX = layer(), WASH = layer(), FX = { f: layer(), l: layer() }, SUBK = layer(), SUBT = layer(), TX = layer();

function sub(str, seed) {
  const g = SUBK.g; g.save(); g.font = '400 54px "Patrick Hand"'; const tw = g.measureText(str).width; g.restore();
  const cx = 960, cy = 1002, hw = tw / 2 + 46, hh = 44;
  g.save(); g.fillStyle = '#000'; g.beginPath();
  for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2; const px = Math.cos(a), py = Math.sin(a); const sq = Math.pow(Math.abs(px), 0.3) * Math.sign(px); const n = 1 + 0.06 * Math.sin(a * 7 + 1.3) + 0.03 * Math.sin(a * 17); const X = cx + sq * hw * n, Y = cy + py * hh * n; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }
  g.closePath(); g.fill(); g.restore();
  text(SUBT, str, cx, cy + 18, { size: 54, col: K.ink, seed, p: 1, stroke: 1.2 });
}

const SHOTS = {
  1: { cam: [960, 540, 1], p: { l: 0.75, f: 0.35 }, kids: false },
  2: { cam: [1540, 610, 2.5], alerta: true, shake: true, tvShake: true, kids: false },
  3: { cam: [770, 560, 1.45], tom: { pose: 'hug', expr: 'worried', look: 0.6 }, lupe: { pose: 'sit', expr: 'neutral', look: 0.4, swing: 1 } },
  4: { cam: [700, 440, 1.75], tom: { pose: 'hug', expr: 'worried', look: 0.5 }, lupe: { pose: 'sit', expr: 'talk', look: -1, swing: 0 }, cloud: { fd: 0.7 }, sub: 'Siempre piensas en catástrofes.' },
  5: { cam: [800, 440, 1.75], tom: { pose: 'sit', expr: 'annoyed', look: 1 }, lupe: { pose: 'sit', expr: 'smile', look: -0.6, swing: -1 }, cloud: {}, sun: { fd: 0.8 }, sub: '¿Y tú? Siempre crees que todos los días son soleados.' },
  6: { cam: [1160, 560, 1.12], tom: { pose: 'sit', expr: 'frown', look: 0.4 }, lupe: { pose: 'point', expr: 'shout', look: 1, swing: 1 }, cloud: {}, sun: {}, alerta: true, sub: 'Escuchando la pinche tele.' },
  7: { cam: [770, 600, 2.6], tom: { pose: 'remote', expr: 'soft', look: 1 }, lupe: { pose: 'sit', expr: 'neutral', look: -0.5 }, tv: 'off' },
  8: { cam: [960, 540, 1], tom: { pose: 'sit', expr: 'soft', look: 0.5 }, lupe: { pose: 'sit', expr: 'happy', swing: 0 }, cloud: { edge: 1 }, sun: { face: true }, tv: 'off', dawn: true, title: true },
};

export function shot(comp, n) {
  const S = SHOTS[n] || SHOTS[1];
  [BG.f, BG.l, WAX, WASH, FX.f, FX.l, SUBK, SUBT].forEach(clear); clearGroup(KIDS); clearGroup(SEAT);
  [CAM.x, CAM.y, CAM.s] = S.cam;
  room(BG.f, BG.l, S.p || { l: 1, f: 1 }, { tv: S.tv, alerta: S.alerta, crawl: 40, shake: S.shake, tvShake: S.tvShake, dawn: S.dawn });
  waxDrawing(WAX);
  if (S.dawn) dawnWash(WASH, 1);
  if (S.kids !== false) {
    tomas(KIDS, { x: TOM[0], y: TOM[1], s: 1, seed: 500, ...S.tom });
    lupe(KIDS, { x: LUPE[0], y: LUPE[1], s: 0.9, seed: 800, ...S.lupe });
  }
  seatFront(SEAT);
  if (S.cloud) cloud(FX.l, FX.f, 600, 300, 110, S.cloud);
  if (S.sun) sun(FX.l, FX.f, 920, 300, 66, S.sun);
  if (S.title) { text(FX.l, 'Días soleados', 660, 130, { size: 92, font: 'Gaegu', weight: 700, col: K.ink, seed: 5, p: 1, stroke: 2 }); }
  if (S.sub) sub(S.sub, 11 + n * 3);
  comp.paperCam(CAM.x, CAM.y, CAM.s);
  comp.begin();
  comp.crayon(BG.f.c); comp.crayon(BG.l.c); comp.crayon(WAX.c);
  if (S.dawn) comp.wash(WASH.c, { color: PAL.wash });
  comp.group(KIDS); comp.group(SEAT);
  comp.crayon(FX.f.c); comp.crayon(FX.l.c);
  comp.knock(SUBK.c); comp.crayon(SUBT.c);
  comp.finish({ vig: 0.28 });
}

// ——— hoja de personajes ———
function label(s, x, y, size = 28, o = {}) { text(TX, s, x, y, { size, col: K.ink, p: 0.9, ...o }); }
export function model(comp) {
  [BG.f, BG.l, TX, FX.f, FX.l].forEach(clear); clearGroup(KIDS);
  CAM.x = 960; CAM.y = 540; CAM.s = 1;
  label('TOMÁS y LUPE  —  hoja de personajes v1', 40, 60, 48, { align: 'left', font: 'Gaegu', weight: 700 });
  label('"Días soleados"  ·  crayón de libro infantil  ·  contorno café oscuro, nunca negro', 960, 58, 26, { align: 'left', p: 0.6 });
  // poses de cuerpo
  tomas(KIDS, { x: 190, y: 470, s: 0.95, pose: 'hug', expr: 'worried', seed: 1000 });
  label('Tomás · 11 · encogido', 190, 540);
  tomas(KIDS, { x: 470, y: 400, s: 0.95, pose: 'remote', expr: 'soft', look: 1, seed: 1100 });
  label('apaga la tele', 490, 560);
  lupe(KIDS, { x: 780, y: 400, s: 0.95, pose: 'sit', expr: 'smile', swing: 1, seed: 1200 });
  label('Lupe · 8 · pies al aire', 780, 560);
  lupe(KIDS, { x: 1020, y: 400, s: 0.95, pose: 'point', expr: 'shout', look: 1, seed: 1300 });
  label('señala la tele', 1060, 560);
  line(BG.l, [[40, 600], [1880, 600]], { w: 3, col: K.blue, p: 0.5, seed: 3 });
  // expresiones (solo cabezas: se dibuja el cuerpo fuera de cuadro y se encuadra la cabeza)
  const ex = [['worried', 'preocupado'], ['annoyed', 'molesto'], ['talk', 'habla'], ['soft', 'aliviado']];
  ex.forEach(([e, lab], i) => { const x = 110 + i * 200; tomas(KIDS, { x, y: 960, s: 0.8, pose: 'sit', expr: e, seed: 2000 + i * 40 }); label(lab, x, 1060, 24); });
  const ex2 = [['neutral', 'tranquila'], ['smile', 'sonríe'], ['shout', 'reclama'], ['happy', 'feliz']];
  ex2.forEach(([e, lab], i) => { const x = 960 + i * 200; lupe(KIDS, { x, y: 960, s: 0.8, pose: 'sit', expr: e, seed: 3000 + i * 40 }); label(lab, x, 1060, 24); });
  // pensamientos + paleta
  cloud(FX.l, FX.f, 1430, 230, 90, {});
  sun(FX.l, FX.f, 1730, 230, 60, {});
  label('la nube de él', 1430, 390, 24); label('el sol de ella', 1730, 390, 24);
  Object.entries(K).forEach(([k, c], i) => {
    const x = 1300 + (i % 6) * 96, y = 440 + Math.floor(i / 6) * 70;
    fill(BG.f, [[x, y], [x + 60, y], [x + 60, y + 40], [x, y + 40]], { col: c, p: 0.85, seed: 300 + i, gap: 8, w: 10 });
    if (k === 'white') line(BG.l, [[x, y], [x + 60, y], [x + 60, y + 40], [x, y + 40], [x, y]], { w: 3, col: K.blue, p: 0.4, seed: 350 });
  });
  comp.paperCam(960, 540, 1);
  comp.begin();
  comp.crayon(BG.f.c); comp.crayon(BG.l.c);
  comp.group(KIDS);
  comp.crayon(FX.f.c); comp.crayon(FX.l.c); comp.crayon(TX.c);
  comp.finish({ vig: 0.18 });
}
