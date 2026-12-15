// La sala: puerta cerrada, grieta, ventana, sofá, tele con cara, dibujo escondido en cera blanca. Página = 1920×1080.
import { line, fill, dab, text, ellipse, handCircle, smooth, sx, sy, CAM } from './crayon.js';
import { part } from './rig.js';
import { PAL } from './pal.js';
import { hash } from '/core/lib.js';
const K = PAL.crayon, bo = 0.6;
export const SEAT_Y = 705, TOM = [880, SEAT_Y], LUPE = [640, SEAT_Y];
export const WIN = [[1040, 150], [1262, 146], [1266, 392], [1036, 396]];

// p: progreso de dibujo { l: líneas, f: colores }
export function room(F, L, p = { l: 1, f: 1 }, o = {}) {
  const st = { boil: bo };
  // piso
  line(L, [[-40, 842], [600, 836], [1300, 846], [1960, 838]], { w: 7, col: K.ink, seed: 1, draw: p.l, ...st });
  fill(F, [[-40, 846], [1960, 842], [1960, 1100], [-40, 1100]], { col: K.brown, p: 0.32, gap: 14, w: 14, ang: 0.05, seed: 2, draw: p.f, boil: 0 });
  // puerta cerrada (los papás detrás)
  const door = [[110, 842], [112, 330], [322, 326], [320, 842]];
  fill(F, door, { col: K.brown, p: 0.75, gap: 10, w: 12, ang: 1.45, seed: 3, draw: p.f, boil: 0, cross: true, crossP: 0.4 });
  line(L, [...door, door[0]], { w: 7, col: K.ink, seed: 4, draw: p.l, ...st, boil: o.shake ? 2.4 : bo });
  dab(L, 290, 600, 11, { col: K.mustard, p: 0.95, seed: 5, boil: o.shake ? 2.4 : 0 });
  // vidrio de la puerta: luz encendida y las sombras de los papás peleando
  if (p.f > 0.85) parents(F, L, o.argue || 0, o.shake);
  // la luz se escapa por debajo de la puerta
  if (p.f > 0.85) line(L, [[118, 850], [312, 852]], { w: 9, col: K.yellow, p: 0.95, seed: 15, boil: 0.4 });
  // grieta en la pared
  line(L, [[430, 170], [452, 214], [438, 252], [466, 300], [452, 336], [474, 388]], { w: 5, col: K.ink, p: 0.85, seed: 6, draw: p.l, ...st });
  line(L, [[452, 214], [486, 226]], { w: 4, col: K.ink, p: 0.75, seed: 7, draw: p.l, ...st });
  // ventana (noche: garabato índigo suave)
  fill(F, WIN, { col: o.dawn ? K.white : K.indigo, p: o.dawn ? 0.2 : 0.45, gap: 11, w: 12, ang: 0.6, seed: 8, draw: p.f, boil: 0 });
  line(L, [...WIN, WIN[0]], { w: 8, col: K.ink, seed: 9, draw: p.l, ...st });
  line(L, [[1150, 148], [1152, 394]], { w: 6, col: K.ink, seed: 10, draw: p.l, ...st });
  line(L, [[1038, 272], [1264, 268]], { w: 6, col: K.ink, seed: 11, draw: p.l, ...st });
  if (!o.dawn && p.f > 0.9) [[1080, 190], [1220, 210], [1110, 330], [1205, 345]].forEach(([x, y], i) => dab(F, x, y, 4, { col: K.white, p: 1, seed: 12 + i, boil: 0 }));
  // sofá verde
  const back = smooth([[440, 720], [436, 560], [520, 540], [760, 534], [1000, 540], [1084, 560], [1080, 720]], 4);
  fill(F, back, { col: K.green, p: 0.8, gap: 10, w: 12, ang: 0.3, seed: 20, draw: p.f, boil: 0, cross: true, crossP: 0.45 });
  line(L, back, { w: 7.5, col: K.ink, seed: 21, draw: p.l, ...st });
  line(L, [[760, 560], [762, 700]], { w: 5, col: K.ink, p: 0.7, seed: 22, draw: p.l, ...st });
  const seat = [[430, 700], [1090, 700], [1096, 790], [424, 790]];
  fill(F, seat, { col: K.green, p: 0.88, gap: 9, w: 12, ang: -0.3, seed: 23, draw: p.f, boil: 0, cross: true, crossP: 0.5 });
  line(L, [...seat, seat[0]], { w: 7.5, col: K.ink, seed: 24, draw: p.l, ...st });
  [[370, 470], [1050, 1150]].forEach(([a, b], i) => {
    const arm = smooth([[a, 790], [a - 4, 640], [(a + b) / 2, 612], [b + 4, 640], [b, 790]], 4);
    fill(F, arm, { col: K.green, p: 0.9, gap: 9, w: 12, ang: 1.3, seed: 25 + i, draw: p.f, boil: 0 });
    line(L, arm, { w: 7.5, col: K.ink, seed: 27 + i, draw: p.l, ...st });
  });
  [[400, 790], [1120, 790], [700, 790], [820, 790]].forEach(([x, y], i) => line(L, [[x, y], [x - 4, y + 44]], { w: 9, col: K.brown, seed: 30 + i, draw: p.l, ...st }));
  // mesita + tele
  fill(F, [[1370, 768], [1720, 768], [1720, 800], [1370, 800]], { col: K.brown, p: 0.85, gap: 7, w: 9, seed: 40, draw: p.f, boil: 0 });
  line(L, [[1370, 768], [1720, 766], [1720, 800], [1370, 802], [1370, 768]], { w: 7, col: K.ink, seed: 41, draw: p.l, ...st });
  [[1390, 802], [1700, 802]].forEach(([x, y], i) => line(L, [[x, y], [x + (i ? 6 : -6), 842]], { w: 8, col: K.brown, seed: 42 + i, draw: p.l, ...st }));
  tv(F, L, p, o);
}

// La tele: cuerpo gris, pantalla = cara. o.tv: 'on' | 'off'
// frente del cojín: va DELANTE de los niños (así se ven sentados)
export function seatFront(G) {
  const poly = [[428, 748], [1092, 746], [1096, 790], [424, 790]];
  part(G, poly, { col: '#6f8f4e', p: 0.9, gap: 9, w: 12, ang: -0.3, seed: 231, boil: 0, cross: true, crossP: 0.5 }, { w: 7.5, col: K.ink, seed: 232, boil: 0.6 }, { occ: false });
}

export function tv(F, L, p, o) {
  const on = o.tv !== 'off', sh = o.tvShake ? 2.2 : 1;
  line(L, [[1540, 520], [1480, 420]], { w: 6, col: K.ink, seed: 50, draw: p.l, boil: sh });
  line(L, [[1550, 520], [1622, 410]], { w: 6, col: K.ink, seed: 51, draw: p.l, boil: sh });
  dab(L, 1480, 418, 8, { col: K.red, p: 1, seed: 52 }); dab(L, 1622, 408, 8, { col: K.red, p: 1, seed: 53 });
  const body = smooth([[1400, 540], [1540, 518], [1690, 540], [1696, 760], [1398, 764]], 3);
  fill(F, body, { col: K.grey, p: 0.8, gap: 9, w: 12, ang: 0.5, seed: 54, draw: p.f, boil: 0, cross: true, crossP: 0.4 });
  line(L, body, { w: 8, col: K.ink, seed: 55, draw: p.l, boil: sh });
  const scr = [[1430, 562], [1632, 556], [1636, 730], [1428, 736]];
  if (on) {
    // estática: zig-zag azul que hierve fuerte
    fill(F, scr, { col: K.blue, p: 0.78, gap: 6, w: 8, ang: 0.02, seed: 56, draw: p.f, boil: 1.6, cross: true, crossAng: 1.57, crossP: 0.4 });
    for (let i = 0; i < 6; i++) { const y = 580 + i * 26; const pts = []; for (let x = 1440; x <= 1625; x += 16) pts.push([x, y + (hash(x * 0.1 + i) - 0.5) * 14]); line(L, pts, { w: 3.5, col: K.white, p: 0.9, seed: 60 + i, draw: p.f, boil: 2 }); }
  } else {
    fill(F, scr, { col: K.indigo, p: 0.55, gap: 8, w: 10, ang: 0.6, seed: 57, draw: p.f, boil: 0 });
  }
  line(L, [...scr, scr[0]], { w: 6, col: K.ink, seed: 58, draw: p.l, boil: sh });
  // cara: ojos cansados (o cerrados si está apagada) y boca
  if (p.f > 0.6) {
    [1490, 1576].forEach((x, i) => {
      if (on) {
        fill(F, ellipse(x, 618, 22, 18, 20), { col: K.white, p: 1, gap: 4, w: 7, seed: 70 + i, over: 1 });
        line(L, ellipse(x, 618, 22, 18, 26), { w: 5, col: K.ink, seed: 72 + i });
        dab(L, x + 4, 624, 8, { col: K.ink, p: 1, seed: 74 + i });
        line(L, [[x - 24, 612], [x + 24, 606]], { w: 6, col: K.ink, seed: 76 + i });   // párpado pesado
      } else line(L, [[x - 18, 620], [x - 6, 628], [x + 6, 628], [x + 18, 620]], { w: 5, col: K.ink, seed: 78 + i });
    });
    if (on) line(L, [[1494, 680], [1514, 672], [1534, 684], [1554, 672], [1574, 682]], { w: 5.5, col: K.ink, seed: 80 });
    else line(L, [[1512, 678], [1534, 684], [1556, 678]], { w: 5, col: K.ink, seed: 81 });
  }
  if (on && o.alerta) {
    fill(F, [[1436, 700], [1630, 698], [1630, 728], [1436, 730]], { col: K.red, p: 0.95, gap: 5, w: 7, seed: 82, over: 1 });
    text(L, '¡ALERTA! ¡ALERTA!', sx(1533 - (o.crawl || 0)), sy(722), { size: 24 * CAM.s, col: K.white, font: 'Patrick Hand', p: 1, seed: 83 });
  }
}

// dibujo infantil escondido en cera blanca (casita, dos niños de palitos, sol)
export function waxDrawing(W) {
  const c = K.white, o = (s) => ({ w: 6, col: c, p: 1, seed: s, wob: 0.6 });
  line(W, [[1430, 420], [1430, 330], [1500, 270], [1570, 330], [1570, 420], [1430, 420]], o(100));
  line(W, [[1488, 420], [1488, 372], [1514, 372], [1514, 420]], o(101));
  line(W, handCircle(1630, 250, 26, 102), o(103));
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; line(W, [[1630 + Math.cos(a) * 34, 250 + Math.sin(a) * 34], [1630 + Math.cos(a) * 48, 250 + Math.sin(a) * 48]], o(104 + i)); }
  [[1606, 1], [1650, 0.8]].forEach(([x, k], i) => {
    const s = 115 + i * 10, hy = 360 - 30 * k;
    line(W, handCircle(x, hy, 11 * k + 3, s), o(s));
    line(W, [[x, hy + 14], [x, hy + 52 * k]], o(s + 1));
    line(W, [[x - 18, hy + 28], [x + 18, hy + 26]], o(s + 2));
    line(W, [[x, hy + 52 * k], [x - 12, hy + 74 * k + 6]], o(s + 3)); line(W, [[x, hy + 52 * k], [x + 12, hy + 74 * k + 6]], o(s + 4));
  });
  line(W, [[1622, 336], [1634, 338]], o(140));   // se toman de la mano
}
// la aguada rosa: bandas que entran por la ventana (u = avance 0–1)
export function dawnWash(Wc, u) {
  const g = Wc.g; g.save(); g.fillStyle = '#000';
  const xR = 1040 + 900 * u;
  for (let k = 0; k < 7; k++) {
    g.globalAlpha = 0.16 + 0.04 * (k % 3);
    const y0 = 90 + k * 8, y1 = 520 - k * 10, x0 = 990 - k * 22, x1 = Math.min(xR, 1930) - k * 30;
    g.beginPath(); g.moveTo(sx(x0), sy(y0));
    for (let x = x0; x <= x1; x += 30) g.lineTo(sx(x), sy(y0 + 9 * Math.sin(x * 0.05 + k) + 5 * hash(x + k)));
    for (let y = y0; y <= y1; y += 30) g.lineTo(sx(x1 + 14 * Math.sin(y * 0.06 + k)), sy(y));
    for (let x = x1; x >= x0; x -= 30) g.lineTo(sx(x), sy(y1 + 9 * Math.sin(x * 0.04 + k * 2) + 6 * hash(x * 3 + k)));
    for (let y = y1; y >= y0; y -= 30) g.lineTo(sx(x0 + 18 * Math.sin(y * 0.05 + k)), sy(y));
    g.closePath(); g.fill();
  }
  // donde entra la luz (la ventana) la tinta se carga más
  g.globalAlpha = 0.35; g.beginPath(); g.moveTo(sx(1030), sy(140)); g.lineTo(sx(1272), sy(136)); g.lineTo(sx(1276), sy(402)); g.lineTo(sx(1026), sy(406)); g.closePath(); g.fill();
  g.restore();
}

// Las siluetas de los papás en el vidrio de la puerta. a = fase de discusión (0 = quietos; >0 manotean)
const GLASS = [[148, 372], [284, 370], [286, 520], [146, 522]];
export function parents(F, L, a, shake) {
  fill(F, GLASS, { col: K.yellow, p: 0.9, gap: 6, w: 9, ang: 0.3, seed: 300, boil: 0, over: 1 });
  const b = shake ? 2.4 : 0.6, ph = a > 0 ? Math.floor(a * 6) % 2 : 0;
  const sil = { col: K.ink, p: 0.95, gap: 4, w: 7, ang: 1.2, seed: 0, boil: b, over: 1 };
  // papá (izq., más alto) y mamá (der.)
  [[190, 404, 1, 0], [246, 414, 0.9, 1]].forEach(([x, hy, k, i]) => {
    fill(F, handCircle(x, hy, 15 * k, 310 + i, 0, 18), { ...sil, seed: 311 + i * 10 });
    fill(F, [[x - 20 * k, hy + 18], [x + 20 * k, hy + 18], [x + 24 * k, 522], [x - 24 * k, 522]], { ...sil, seed: 312 + i * 10 });
    const dir = i ? -1 : 1, up = a > 0 ? (ph === i ? -34 : -6) : 22;
    // brazo que manotea hacia el otro
    line(L, [[x + dir * 14 * k, hy + 26], [x + dir * 30 * k, hy + 24 + up * 0.5], [x + dir * 40 * k, hy + 14 + up]], { w: 9, col: K.ink, p: 1, seed: 313 + i * 10, boil: b });
    line(L, [[x - dir * 16 * k, hy + 26], [x - dir * 26 * k, hy + 60]], { w: 9, col: K.ink, p: 1, seed: 314 + i * 10, boil: b });
  });
  line(L, [...GLASS, GLASS[0]], { w: 6, col: K.ink, seed: 301, boil: 0.6 });
}
// Globo de grito que sale de la puerta: picos rojos + garabato enredado + "¡#@%!". u = crecimiento 0–1
export function yell(L, F, x, y, r, u, seed = 1, str = '¡#@%!') {
  if (u <= 0) return;
  const k = 0.35 + 0.65 * Math.min(1, u * 1.6), R = r * k, pts = [];
  for (let i = 0; i <= 22; i++) { const a = i / 22 * Math.PI * 2; const rr = R * (i % 2 ? 0.62 : 1) * (1 + 0.12 * Math.sin(i * 3.1 + seed)); pts.push([x + Math.cos(a) * rr * 1.25, y + Math.sin(a) * rr * 0.85]); }
  fill(F, pts, { col: K.white, p: 1, gap: 6, w: 9, ang: 0.2, seed: seed + 1, boil: 2.2, over: 1 });
  line(L, pts, { w: 8, col: K.red, p: 1, seed: seed + 2, boil: 2.4 });
  text(L, str, sx(x), sy(y + R * 0.2), { size: R * 0.62 * CAM.s, col: K.ink, font: 'Patrick Hand', p: 1, seed: seed + 3 });
}
