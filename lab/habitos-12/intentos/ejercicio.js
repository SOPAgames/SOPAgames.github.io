// "Los intentos": ejercicio. Se pone el cinturón, tira de la pesa y la pesa no se entera: el que sube es él. Al caer queda sentado arriba, y resulta que es cómoda.
/* global Lapiz, Personaje, Acciones */
import { tramo, pulso, rebote } from './mundo.js';
import { mover, cruza, brincos, conPeso, cerrados, montar, pieza, caja, enMano, mezcla, ancho, polvo, rayitas, taza, linea, quieto } from './cosas.js';
const { smooth, curve, lerp } = Lapiz, { C, gota } = Acciones, { sin, abs } = Math;
export const DURA = 12.9, NUBE = [2, 278], FRASE = 'Quise levantar pesas. Conseguí otro asiento.', ARRIBA = 40;
const PESA = 520, BARRA = 74, ATA = 2.6, TIRA1 = [3.35, 4.45], TIRA2 = [5.25, 7.0], CAE = 7.22, SACA = 9.0, TOMA = 9.75, APOYA = 11.1, DISCO = [150, 196];
export const FOTO = 6.4;
export const camara = t => ({ x: tramo(t, 0, 6, .7, 6, 2.1, 300, 7.4, 306, 11, 306, 12.4, 250), w: tramo(t, 0, 326, 1, 352, 2.2, 352, 5, 340, 7.6, 340, 11, 340, 12.4, 452) });

function pesa(X, lado) { // atrás del cuerpo va la barra; los discos, adelante de todo
  const { h, T, Q, t } = X, x = PESA, tie = 1.1 * sin(t * 47) * (pulso(t, ...TIRA1.map((v, i) => v + (i ? -.1 : .1)).flatMap(v => [v, v + .05])) + pulso(t, TIRA2[0] + .1, TIRA2[0] + .3, TIRA2[1] - .1, TIRA2[1])) * .5, y = tie, R = (a, b) => Q(x + a, b + y);
  if (!lado) { pieza(h, T, caja(R, -226, BARRA - 6, 226, BARRA + 6, 5), C.gris, () => 1, 3000, { w: 3.6 }); return; }
  for (const s of [-1, 1]) { const D = (a, b, c, e, r) => caja((u, v) => R(s * u, v), a, b, c, e, r); pieza(h, T, D(DISCO[1] - 2, BARRA - 50, DISCO[1] + 21, BARRA + 50, 8), C.coral, () => .95, 3002 + s, { w: 4 }); pieza(h, T, D(DISCO[0], 0, DISCO[1], BARRA * 2, 12), C.indigo, (a, b) => .8 + .4 * smooth(BARRA * 2, 0, (Q(0, 0)[1] - b) / X.k), 3005 + s, { w: 4.8 }); T([R(s * 162, 22), R(s * 161, 118)], { w: 3, p: 1.1, seed: 3008 + s, wob: .4, tin: 6, tout: 10 }); pieza(h, T, D(138, BARRA - 13, 151, BARRA + 13, 4), C.gris, () => 1.3, 3011 + s, { w: 3.2 }); }
}
function cinturon(X) { // lo cierra con un tirón, y le corta la panza en dos
  const { t, h, T, M } = X, f = smooth(ATA - .5, ATA - .05, t); if (t < ATA - .5) return; const y = 110, W = ancho(y) + 3, ar = [], ab = []; for (let i = 0; i <= 12; i++) { const u = i / 6 - 1, a = abs(u) < 1 - f ? null : u; if (a === null) continue; const d = -9 * (1 - u * u); ar.push([u * W, y + 17 + d]); ab.push([u * W, y - 17 + d]); }
  const tira = (A, B, sd) => { if (A.length > 1) pieza(h, T, curve(A.map(p => M(...p)), false, 2).concat(curve(B.map(p => M(...p)), false, 2).reverse()), C.tronco, () => 1.15, sd, { w: 4 }); };
  if (f < 1) for (const s of [-1, 1]) tira(ar.filter(p => p[0] * s > 0), ab.filter(p => p[0] * s > 0), 3020 + s); else { tira(ar, ab, 3020); pieza(h, T, caja(M, -24, y - 30, 24, y + 11, 5), C.mostaza, () => 1.1, 3022, { w: 4 }); pieza(h, T, caja(M, -12, y - 19, 12, y, 3), C.tronco, () => 1.4, 3023, { w: 2.8 }); }
}
export function dibujar(ho, t, x0, visto) {
  const b = quieto(t, DURA), f1 = pulso(t, TIRA1[0], TIRA1[0] + .25, TIRA1[1] - .12, TIRA1[1]), f2 = pulso(t, TIRA2[0], TIRA2[0] + .3, TIRA2[1] - .02, TIRA2[1] + .05), f = Math.max(f1, f2), te = sin(t * 46) * f, sube = 78 * smooth(TIRA2[0] + .55, TIRA2[1] - .3, t) * (t < TIRA2[1] ? 1 : 0), j = brincos(t, 0, 56, [1.05, 1.5, 285, 0, 70], [1.68, 2.05, PESA, 0, 60]);
  if (t >= TIRA2[1]) { const u = smooth(TIRA2[1], CAE, t); j.y = lerp(78, 0, u * u) + (t > CAE ? 0 : 0); j.y = t < CAE ? lerp(94, BARRA + 8, u * u) : BARRA + 8; j.pisa = rebote(t, CAE); } else j.y += sube;
  const parado = { aLx: -140, aLy: 74, aLm: 26, aRx: 140, aRy: 74, aRm: 26 }, agarra = { aLx: -92, aLy: BARRA, aLm: 8, aRx: 92, aRy: BARRA, aRm: 8 };
  const P = mover(t, b, [.25, .4, { lidL: 0, lidR: 0, brow: 1, browY: 8, browT: -.2 }], [.5, .75, { fx: 26, lx: 1.8 }], [.8, .95, { browY: -5, browT: .35, mc: 0 }], [1.05, 1.3, { ...parado, aLy: 130, aRy: 130, fx: 14 }], [1.75, 2.1, { ...parado, fx: 0, lx: 0 }],
    [ATA - .55, ATA - .42, { aLx: -136, aLy: 104, aRx: 136, aRy: 104 }], [ATA - .4, ATA - .05, { aLx: -34, aLy: 104, aRx: 34, aRy: 104, cheek: .8, lidL: .3, lidR: .3 }], [ATA + .1, ATA + .3, { cheek: 0, lidL: .1, lidR: .1 }], [2.95, 3.25, { ...agarra, ly: 1.2 }],
    [TIRA1[0], TIRA1[0] + .2, { lidL: 1, lidR: 1, arc: -1, brow: 1, browT: .5, browY: -9, mc: -.6, mw: 17, mwv: .9, cheek: 1, blush: 1.35, ly: 0 }], [TIRA1[1], TIRA1[1] + .15, { lidL: .1, lidR: .1, arc: 1, mo: .4, mr: 1, mw: 11, mwv: 0, cheek: 0, browT: -.25, browY: 3 }], [4.75, 4.85, { mo: 0, mc: -.2, ly: 1.3 }], [5.0, 5.2, { browT: .45, browY: -8, ly: 0 }],
    [TIRA2[0], TIRA2[0] + .2, { lidL: 1, lidR: 1, arc: -1, mc: -.6, mw: 18, mwv: .9, cheek: 1.1, blush: 1.6 }], [6.15, 6.25, { lidL: 0, lidR: 0, arc: 1, browT: -.3, browY: 9, ly: 1.6, mw: 11 }], [TIRA2[1], TIRA2[1] + .2, { aLx: -176, aLy: 170, aLm: 10, aRx: 176, aRy: 170, aRm: 10, mo: .5, mr: 1, mwv: 0, cheek: 0, ly: 0 }],
    [CAE + .1, CAE + .35, { aLx: -166, aLy: 88, aLm: 18, aRx: 166, aRy: 88, aRm: 18, mo: 0, mc: 0, blush: 1.1 }], [7.75, 7.85, { fx: -20, lx: -1.6, ly: .8 }], [8.1, 8.2, { fx: 20, lx: 1.6 }], [8.45, 8.6, { fx: 0, lx: 0, ly: 0, browT: 0, browY: 4, lidL: null, lidR: null, mc: .6, mw: 17 }],
    [SACA - .3, SACA, { aRx: 178, aRy: 20, aRm: 4, fx: 12 }], [SACA + .12, SACA + .4, { aRx: 176, aRy: 158, aRm: 10, brow: 0, fx: 4 }], [SACA + .42, TOMA, { aRx: 42, aRy: 112, aRm: 26, fx: 0 }], [TOMA, TOMA + .2, { aRy: 119, lidL: 1, lidR: 1, arc: 1, cheek: .35 }], [TOMA + .75, TOMA + .95, { aRy: 110, arc: -1, cheek: 0, mc: .7, mo: .2, mr: 0 }], [APOYA - .45, APOYA, { aRx: 180, aRy: 109, aRm: 18, mo: 0 }], [APOYA + .15, APOYA + .3, { lidL: null, lidR: null, arc: 1 }]);
  cruza(P, t, [1, SACA + .42, TOMA, 88], [1, APOYA - .45, APOYA, 66]); P.blush ??= .85; conPeso(P, j); P.sy += .07 * f1 + .03 * f2 + .012 * te + .03 * pulso(t, TIRA1[1], TIRA1[1] + .1, 4.6, 4.8) * sin(t * 9); P.lean = (P.lean || 0) + .012 * te; P.tuD += .25 * f; P.tuL = .1 * te; P.gordo -= .02 * f;
  if (f2 > .02 || (t > 3 && t < TIRA2[1])) { const y = (BARRA - (P.hop - 0)) / P.sy; P.aLy = lerp(P.aLy, y, smooth(3, 3.25, t)); P.aRy = lerp(P.aRy, y, smooth(3, 3.25, t)); } // las manos no sueltan la barra: el que se va para arriba es él
  if (f2 && P.hop > 8) { P.pie = 0; } const conTaza = t > SACA - .02, puesta = smooth(APOYA - .04, APOYA + .02, t);
  montar(ho, t, x0, P, { fuera: t > 1.15, visto, cuerpo: X => cinturon(X), base: t > 1.7 ? -4 : 0, medio: X => { if (t > CAE - .05) { pesa(X, 0); } }, encima: X => { if (t <= CAE - .05) pesa(X, 0); if (t <= 7.6) pesa(X, 1); },
    delante: X => { const T0 = () => { if (!conTaza) return; const m = enMano(X, 1, -26, -4), q = X.Q(PESA + 174, BARRA * 2 + 30); taza(X, mezcla(m, q, puesta), -.3 * pulso(t, TOMA + .05, TOMA + .25, TOMA + .7, TOMA + .9) + .1 * rebote(t, APOYA + .03, 5, 20) * (t > APOYA ? 1 : 0), smooth(SACA + .3, SACA + .6, t)); };
      if (t < SACA + .4) { T0(); if (t > 7.6) pesa(X, 1); } else { pesa(X, 1); T0(); }
      if (f > .3) for (const s of [-1, 1]) for (const i of [0, 1]) linea(X, [X.Q(PESA + s * (232 + i * 16), 40 + i * 30), X.Q(PESA + s * (244 + i * 18), 62 + i * 34)], { p: 1.6 * f * (sin(t * 23 + i) > -.2 ? 1 : 0), seed: 3030 + i + s * 3 });
      if (f > .4) for (const s of [-1, 1]) { const z = (t * 1.5 + (s > 0 ? .5 : 0)) % 1, a = X.M(s * 92, 262); gota(ho, X.T, a[0] + s * 30 * z, a[1] - 16 * z + 40 * z * z, 3.4 * smooth(0, .15, z) * (1 - smooth(.75, 1, z)), 3040 + s, 1.2); }
      polvo(X, PESA, 4, (t - 2.05) / .4, 3050, 120); } });
}
