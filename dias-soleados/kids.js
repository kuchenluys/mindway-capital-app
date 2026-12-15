// Tomás (11) y Lupe (8), sentados en el sofá. Origen local = cadera, sobre el asiento. y negativa = arriba.
import { line, fill, dab, ellipse, handCircle, xf, smooth } from './crayon.js';
import { part, tube, curve } from './rig.js';
import { PAL } from './pal.js';
const K = PAL.crayon, LW = 7;
const lo = (seed, x = {}) => ({ w: LW, seed, col: K.ink, ...x });
const T0 = o => pts => xf(pts, { x: o.x || 0, y: o.y || 0, s: o.s || 1, r: o.r || 0 });

const skin = sd => ({ col: K.peach, p: 0.5, gap: 10, w: 11, ang: 0.6, seed: sd, over: 3 });

// ——— cabeza compartida ———
// o.who, o.expr: neutral | worried | frown | talk | annoyed | smile | happy | soft | shout ; o.look: -1..1 (mirada)
export function head(C, P, o, sd) {
  const who = o.who, ex = o.expr || 'neutral', lk = (o.look || 0) * 7, s = o.s || 1;
  const hx = 0, hy = -215;
  // detrás de la cabeza
  if (who === 'tomas') {
    part(C, P(smooth([[-70, -160], [-62, -205], [-30, -232], [30, -232], [62, -205], [70, -160], [40, -150], [-40, -150]], 5)), { col: K.indigo, p: 0.8, gap: 9, w: 11, ang: 0.4, seed: sd + 1 }, lo(sd + 2));   // capucha
  } else {
    // coletas a los lados
    [-1, 1].forEach((k, i) => {
      const tail = smooth([[k * 52, -238], [k * 92, -226], [k * 112, -196], [k * 104, -168], [k * 84, -176], [k * 70, -206]], 5);
      part(C, P(tail), { col: K.brown, p: 0.85, gap: 8, w: 10, ang: 1.1, seed: sd + 3 + i, over: 2 }, lo(sd + 5 + i));
      part(C, P(handCircle(k * 62, -230, 11, sd + 7 + i, 0, 16)), { col: K.red, p: 0.9, gap: 4, w: 6, seed: sd + 9 + i, over: 1 }, lo(sd + 11 + i, { w: 5 }));
    });
  }
  // cara
  const face = ellipse(hx, hy, 60, 56, 44);
  part(C, P(face), skin(sd + 13), null);
  line(C.l, P(ellipse(hx, hy, 60, 56, 34, -0.15, Math.PI + 0.15)), lo(sd + 14));
  // pelo
  if (who === 'tomas') {
    const hair = [[-62, -206], [-66, -244], [-48, -268], [-36, -258], [-24, -284], [-8, -266], [8, -290], [20, -266], [38, -282], [44, -258], [62, -262], [64, -232], [62, -206], [48, -228], [34, -214], [18, -232], [2, -216], [-14, -234], [-30, -216], [-46, -232]];
    part(C, P(hair), { col: K.ink, p: 0.9, gap: 7, w: 9, ang: 1.25, seed: sd + 15, over: 2 }, null);
    line(C.l, P([...hair.slice(12), hair[0]]), lo(sd + 16, { w: 5.5 }));
  } else {
    const hair = smooth([[-62, -206], [-64, -240], [-40, -268], [0, -276], [40, -268], [64, -240], [62, -206], [44, -232], [20, -238], [0, -230], [-20, -238], [-44, -232]], 4);
    part(C, P(hair), { col: K.brown, p: 0.85, gap: 8, w: 10, ang: 1.1, seed: sd + 15, over: 2 }, null);
    line(C.l, P(hair.slice(Math.floor(hair.length * 0.5))), lo(sd + 16, { w: 5.5 }));
    line(C.l, P([[0, -276], [-6, -240]]), lo(sd + 17, { w: 4, p: 0.7 }));   // raya
  }
  // ojos
  const ey = hy - 2;
  [-21, 21].forEach((x, i) => {
    const X = x + lk;
    if (ex === 'happy') { line(C.l, P([[X - 10, ey + 4], [X - 3, ey - 5], [X + 4, ey - 5], [X + 10, ey + 4]]), lo(sd + 20 + i, { w: 5 })); return; }
    if (ex === 'closed') { line(C.l, P([[X - 10, ey - 1], [X - 3, ey + 5], [X + 4, ey + 5], [X + 10, ey - 1]]), lo(sd + 20 + i, { w: 5 })); return; }
    part(C, P(ellipse(X, ey, 6.5, 8.5, 16)), { col: K.ink, p: 1, gap: 3, w: 5, over: 0.5, seed: sd + 20 + i, ang: 1.3 }, lo(sd + 22 + i, { w: 4 }), { occ: false });
    dab(C.l, ...P([[X + 2.5, ey - 3]])[0], 2.3 * s, { col: K.white, p: 1, seed: sd + 24 + i, gap: 2, w: 3 });
    if (ex === 'soft' || ex === 'worried') {   // párpado a media asta
      line(C.l, P([[X - 10, ey - 6], [X + 10, ey - 6]]), lo(sd + 26 + i, { w: 4.5 }));
    }
  });
  // cejas
  const d = { worried: -6, frown: 7, annoyed: 5, shout: 7 }[ex];   // + = extremo interior baja (enojo), − = sube (preocupación)
  if (d !== undefined) [-21, 21].forEach((x, i) => {
    const X = x + lk, by = ey - 20;
    const pts = i ? [[X - 10, by + d], [X + 10, by]] : [[X - 10, by], [X + 10, by + d]];
    line(C.l, P(pts), lo(sd + 30 + i, { w: 4.5 }));
  });
  // mejillas
  [[-36, 14], [36, 14]].forEach(([x, y], i) => dab(C.f, ...P([[x, hy + y]])[0], 9 * s, { col: K.pink, p: 0.7, seed: sd + 34 + i, sq: 0.7 }));
  // boca
  const my = hy + 28, mx = lk * 0.6;
  if (ex === 'talk' || ex === 'shout') {
    const m = ellipse(mx, my + 2, ex === 'shout' ? 11 : 8, ex === 'shout' ? 12 : 8, 18);
    part(C, P(m), { col: K.red, p: 0.85, gap: 3, w: 4, over: 0.5, seed: sd + 40 }, lo(sd + 41, { w: 4.5 }), { occ: false });
  } else if (ex === 'smile' || ex === 'happy') {
    const m = [[mx - 13, my - 3], [mx - 6, my + 7], [mx + 6, my + 7], [mx + 13, my - 3]];
    part(C, P(m), { col: K.red, p: 0.8, gap: 3, w: 4, over: 0.5, seed: sd + 40 }, lo(sd + 41, { w: 4.5 }), { occ: false });
  } else if (ex === 'frown' || ex === 'worried' || ex === 'annoyed') {
    line(C.l, P([[mx - 9, my + 5], [mx, my - 1], [mx + 9, my + 5]]), lo(sd + 40, { w: 4.5 }));
  } else if (ex === 'soft') {
    line(C.l, P([[mx - 8, my], [mx, my + 3], [mx + 8, my]]), lo(sd + 40, { w: 4.5 }));
  } else {
    line(C.l, P([[mx - 8, my + 1], [mx + 8, my + 1]]), lo(sd + 40, { w: 4.5 }));
  }
}

// ——— Tomás: sudadera índigo, encogido, abraza las rodillas ———
// pose: hug | sit | remote | lean
export function tomas(C, o) {
  const P = T0(o), sd = o.seed || 500, pose = o.pose || 'hug';
  const hood = { col: K.indigo, p: 0.78, gap: 10, w: 12, ang: 0.35, seed: sd + 1, over: 4 };
  const jeans = { col: K.blue, p: 0.6, gap: 10, w: 12, ang: 1.2, seed: sd + 2, over: 3 };
  const shoe = { col: K.grey, p: 0.8, gap: 6, w: 8, ang: 0.3, seed: sd + 3, over: 2 };
  // torso
  const torso = smooth([[-50, -150], [50, -150], [58, -60], [56, 8], [-56, 8], [-58, -60]], 4);
  part(C, P(torso), hood, lo(sd + 4));
  line(C.l, P([[-22, -60], [22, -60]]), lo(sd + 5, { w: 4, p: 0.7 }));   // bolsillo canguro
  line(C.l, P([[-10, -150], [-12, -118]]), lo(sd + 6, { w: 4, p: 0.8 })); line(C.l, P([[10, -150], [12, -118]]), lo(sd + 7, { w: 4, p: 0.8 }));   // cordones
  if (pose === 'hug') {
    // rodillas arriba frente al pecho, espinillas bajan al asiento
    [-1, 1].forEach((k, i) => {
      part(C, P(tube(curve([[k * 24, 6], [k * 28, -84], [k * 30, -4]], 5), 40, 36)), jeans, lo(sd + 10 + i));
      part(C, P(ellipse(k * 32, 10, 24, 12, 18)), shoe, lo(sd + 12 + i));
    });
    // brazos rodean las rodillas
    part(C, P(tube(curve([[-50, -130], [-64, -70], [-10, -58], [30, -62]], 5), 26, 24)), hood, lo(sd + 14));
    part(C, P(tube(curve([[50, -130], [64, -72], [14, -64], [-26, -66]], 5), 26, 24)), hood, lo(sd + 15));
  } else {
    // sentado normal, piernas cuelgan del asiento
    [-1, 1].forEach((k, i) => {
      part(C, P(tube(curve([[k * 26, -4], [k * 30, 60], [k * 30, 118]], 5), 36, 32)), jeans, lo(sd + 10 + i));
      part(C, P(ellipse(k * 34, 124, 24, 12, 18)), shoe, lo(sd + 12 + i));
    });
    part(C, P(tube(curve([[-50, -130], [-66, -70], [-52, -14]], 5), 26, 24)), hood, lo(sd + 14));
    part(C, P(handCircle(-52, -8, 12, sd + 16, 0, 18)), skin(sd + 17), lo(sd + 18, { w: 5.5 }));
    if (pose === 'remote') {
      part(C, P(tube(curve([[50, -130], [86, -96], [128, -86]], 5), 26, 24)), hood, lo(sd + 15));
      part(C, P([[122, -104], [176, -110], [178, -84], [124, -78]]), { col: K.grey, p: 0.9, gap: 4, w: 6, seed: sd + 19, over: 1 }, lo(sd + 20, { w: 5 }));
      dab(C.l, ...P([[164, -97]])[0], 4.5 * (o.s || 1), { col: K.red, p: 1, seed: sd + 21, gap: 2, w: 3 });
      part(C, P(handCircle(130, -88, 13, sd + 22, 0, 18)), skin(sd + 23), lo(sd + 24, { w: 5.5 }));
    } else if (pose === 'point') {
      part(C, P(tube(curve([[50, -130], [110, -156], [172, -186]], 5), 26, 24)), hood, lo(sd + 15));
      part(C, P(handCircle(180, -188, 13, sd + 28, 0, 18)), skin(sd + 29), lo(sd + 30, { w: 5.5 }));
      part(C, P(tube([[188, -192], [216, -204]], 10, 9)), skin(sd + 31), lo(sd + 32, { w: 4.5 }));
    } else {
      part(C, P(tube(curve([[50, -130], [66, -70], [52, -14]], 5), 26, 24)), hood, lo(sd + 15));
      part(C, P(handCircle(52, -8, 12, sd + 25, 0, 18)), skin(sd + 26), lo(sd + 27, { w: 5.5 }));
    }
  }
  head(C, P, { ...o, who: 'tomas' }, sd + 100);
}

// ——— Lupe: vestido mostaza, tenis rojos, pies que se balancean ———
// pose: sit | point | lean ; o.swing: fase -1..1 de los pies
export function lupe(C, o) {
  const P = T0(o), sd = o.seed || 800, pose = o.pose || 'sit', sw = o.swing ?? 0;
  const dress = { col: K.mustard, p: 0.75, gap: 10, w: 12, ang: -0.4, seed: sd + 1, over: 4 };
  const sneak = { col: K.red, p: 0.85, gap: 6, w: 8, ang: 0.3, seed: sd + 2, over: 2 };
  // piernas colgando (columpio alternado)
  [-1, 1].forEach((k, i) => {
    const a = (i ? -sw : sw) * 14;
    const leg = curve([[k * 20, 0], [k * 22 + a * 0.4, 70], [k * 22 + a, 128]], 5);
    part(C, P(tube(leg, 24, 22)), skin(sd + 3 + i), lo(sd + 5 + i));
    line(C.l, P([[k * 22 + a - 11, 108], [k * 22 + a + 11, 108]]), lo(sd + 7 + i, { w: 4, col: K.white, p: 1 }));   // calcetín
    part(C, P(ellipse(k * 24 + a, 134, 20, 11, 18)), sneak, lo(sd + 9 + i));
  });
  // vestido acampanado
  const body = smooth([[-38, -140], [38, -140], [46, -80], [66, 16], [0, 24], [-66, 16], [-46, -80]], 4);
  part(C, P(body), dress, lo(sd + 11));
  line(C.l, P([[-56, 2], [-30, 10], [0, 4], [30, 10], [56, 2]]), lo(sd + 12, { w: 4, p: 0.6 }));
  // brazos
  if (pose === 'ears') {
    [-1, 1].forEach((k, i) => {
      part(C, P(tube(curve([[k * 38, -128], [k * 82, -150], [k * 66, -206]], 5), 20, 18)), skin(sd + 13 + i * 5), lo(sd + 14 + i * 5));
      part(C, P(handCircle(k * 62, -214, 13, sd + 15 + i * 5, 0, 18)), skin(sd + 16 + i * 5), lo(sd + 17 + i * 5, { w: 5.5 }));
    });
    head(C, P, { ...o, who: 'lupe' }, sd + 100);
    // las manos van encima de la cabeza (orejas tapadas)
    [-1, 1].forEach((k, i) => part(C, P(handCircle(k * 60, -212, 14, sd + 60 + i, 0, 18)), skin(sd + 62 + i), lo(sd + 64 + i, { w: 5.5 })));
    return;
  }
  part(C, P(tube(curve([[-38, -128], [-56, -70], [-48, -20]], 5), 20, 18)), skin(sd + 13), lo(sd + 14));
  part(C, P(handCircle(-48, -14, 11, sd + 15, 0, 18)), skin(sd + 16), lo(sd + 17, { w: 5.5 }));
  if (pose === 'point') {
    part(C, P(tube(curve([[38, -128], [96, -150], [160, -178]], 5), 20, 18)), skin(sd + 18), lo(sd + 19));
    part(C, P(handCircle(166, -180, 11, sd + 20, 0, 18)), skin(sd + 21), lo(sd + 22, { w: 5.5 }));
    part(C, P(tube([[172, -184], [198, -196]], 9, 8)), skin(sd + 23), lo(sd + 24, { w: 4.5 }));   // dedo
  } else {
    part(C, P(tube(curve([[38, -128], [56, -70], [48, -20]], 5), 20, 18)), skin(sd + 18), lo(sd + 19));
    part(C, P(handCircle(48, -14, 11, sd + 20, 0, 18)), skin(sd + 21), lo(sd + 22, { w: 5.5 }));
  }
  head(C, P, { ...o, who: 'lupe' }, sd + 100);
}

// ——— pensamientos coloreados ———
// nube de garabatos gris (draw 0–1), borde amarillo opcional
export function cloud(L, F, x, y, r, o = {}) {
  const pts = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2; const b = 1 + 0.16 * Math.abs(Math.sin(a * 3.5)); pts.push([x + Math.cos(a) * r * 1.35 * b, y + Math.sin(a) * r * 0.78 * b]); }
  fill(F, pts, { col: K.grey, p: 0.8, gap: 7, w: 10, ang: 0.4, seed: o.seed || 61, draw: o.fd ?? 1, cross: true, crossP: 0.6, over: 8 });
  line(L, pts, { w: 7, col: K.indigo, p: 0.85, seed: (o.seed || 61) + 2, draw: o.ld ?? 1 });
  // gotas que caen
  if ((o.fd ?? 1) > 0.8) [[-0.4, 0], [0.05, 1], [0.45, 2]].forEach(([u, i]) => { const dx = x + u * r * 1.3, dy = y + r * 0.95 + (i % 2) * 18; line(L, [[dx, dy], [dx - 6, dy + 26]], { w: 5, col: K.blue, p: 0.9, seed: 70 + i }); });
  if (o.edge) {   // el borde que mira al sol se vuelve amarillo
    const arc = []; for (let i = 0; i <= 30; i++) { const a = -1.15 + 2.3 * i / 30; const b = 1 + 0.16 * Math.abs(Math.sin(a * 3.5)); arc.push([x + Math.cos(a) * r * 1.35 * b, y + Math.sin(a) * r * 0.78 * b]); }
    line(L, arc, { w: 14, col: K.yellow, p: 1, seed: 75, draw: o.edge });
  }
}
// sol amarillo con rayos
export function sun(L, F, x, y, r, o = {}) {
  fill(F, handCircle(x, y, r, 81, 0), { col: K.yellow, p: 0.88, gap: 7, w: 10, seed: 82, draw: o.fd ?? 1, cross: true, crossP: 0.5 });
  line(L, handCircle(x, y, r, 83), { w: 7, col: K.mustard, p: 0.95, seed: 84, draw: o.ld ?? 1 });
  const n = 10, rd = o.rays ?? 1;
  for (let i = 0; i < n * rd; i++) { const a = i / n * Math.PI * 2 + 0.2; line(L, [[x + Math.cos(a) * r * 1.22, y + Math.sin(a) * r * 1.22], [x + Math.cos(a) * r * 1.62, y + Math.sin(a) * r * 1.62]], { w: 7, col: K.yellow, p: 1, seed: 90 + i }); }
  if (o.face) {
    dab(L, x - r * 0.3, y - r * 0.1, 5, { col: K.ink, p: 1, seed: 96 }); dab(L, x + r * 0.3, y - r * 0.1, 5, { col: K.ink, p: 1, seed: 97 });
    line(L, [[x - r * 0.3, y + r * 0.28], [x, y + r * 0.42], [x + r * 0.3, y + r * 0.28]], { w: 5, col: K.ink, seed: 98 });
  }
}
