// "Los intentos": estirar. Quiere tocarse los pies, la panza no lo deja, y de tanto empujar se va rodando. Choca con el farol, vuelve, y termina patas arriba en el sillón: ahí sí, los tiene adelante.
/* global Lapiz, Personaje, Acciones */
import { tramo, pulso, rebote } from './mundo.js';
import { mover, brincos, conPeso, cerrados, montar, pieza, polvo, rayitas, linea, quieto, apoyo, plantas } from './cosas.js';
const { smooth, curve, lerp, clamp } = Lapiz, { C, ovalo, cerrar } = Acciones, { sin, cos, PI, max, abs } = Math;
export const DURA = 13.2, NUBE = [2, 262], FRASE = 'Quise tocarme los pies. Los vi pasar.', ARRIBA = 40;
const MAT = 365, CAEMAT = [.55, .95], RUEDA = [6.0, 7.0], CHOCA = 7.0, SUBE = 8.0, PATAS = 8.55, VUELVE = 11.35, SENTADO = 11.85, POSTE = 505, R = 146;
export const FOTO = 4.2;
export const camara = t => ({ x: tramo(t, 0, 6, .6, 6, 1.7, 214, 5.9, 214, 6.6, 250, 7.1, 250, 8.1, 60, 9, 6), w: tramo(t, 0, 326, .5, 340, 1.7, 352, 5.9, 352, 6.6, 460, 7.6, 460, 8.6, 348, 11.2, 348, 12, 326) });

function colchoneta(X) { // cae enrollada y se estira sola
  const { h, T, Q, t } = X, a = smooth(CAEMAT[0], CAEMAT[1], t), ab = smooth(1.1, 1.6, t); if (t < CAEMAT[0]) return; const y = 420 * (1 - a * a) + 10 * max(0, rebote(t, CAEMAT[1])) * (t > CAEMAT[1] ? 1 : 0), x1 = MAT - 190, x2 = lerp(x1 + 30, MAT + 190, ab);
  if (ab > .02) { const p = [[x1, 8], [x2, 8], [x2 - 16, -22], [x1 - 26, -22]].map(q => Q(...q)); pieza(h, T, p, C.coral, () => .85, 3200, { w: 4 }); linea(X, [Q(x1 - 6, -14), Q(x2 - 20, -14)], { w: 2.4, p: 1, seed: 3201 }); }
  const r = lerp(34, 13, ab), c = Q(x2, y + r - 12), g = -ab * 9; pieza(h, T, curve(ovalo(c[0], c[1], r * X.k, r * X.k, 18), true, 2), C.coral, () => 1.1, 3202, { w: 4 }); const e = []; for (let i = 0; i <= 14; i++) { const q = i / 14, an = g + q * 11, z = r * X.k * (.82 - .7 * q); e.push([c[0] + cos(an) * z, c[1] + sin(an) * z]); } T(curve(e, false, 2), { w: 2.8, p: 1.7, seed: 3203, wob: .2, tin: 1, tout: 2 });
}
export function dibujar(ho, t, x0, visto) {
  const b = quieto(t, DURA), j = brincos(t, 0, 56, [1.25, 1.75, MAT, 0, 96]);
  const baja1 = pulso(t, 3.0, 3.35, 3.95, 4.1), baja2 = smooth(4.75, 5.0, t) * (1 - smooth(RUEDA[0], RUEDA[0] + .1, t)), emp = baja2 * abs(sin((t - 4.8) * 7.4)), baja = max(baja1, baja2), te = sin(t * 44) * baja, rodando = t > RUEDA[0] - .5 && t < SENTADO;
  const parado = { aLx: -140, aLy: 74, aLm: 26, aRx: 140, aRy: 74, aRm: 26 }, abajo = { aLx: -78, aLy: 40, aLm: 34, aRx: 78, aRy: 40, aRm: 34 }, boli = { aLx: -96, aLy: 66, aLm: 20, aRx: 96, aRy: 66, aRm: 20 };
  const P = mover(t, { ...b, blush: .85 }, [.2, .35, { lidL: .05, lidR: .05, brow: .9, browY: 7, browT: -.15, fx: 18, lx: 1.5 }], [1.25, 1.5, { ...parado, aLy: 140, aRy: 140 }], [1.8, 2.0, { ...parado, fx: 0, lx: 0, browY: 4 }],
    [2.05, 2.45, { aLx: -96, aLy: 330, aLm: -14, aRx: 96, aRy: 330, aRm: -14, hoS: 176, lidL: 1, lidR: 1, arc: -1, sy: 1.07, gordo: -.03 }], [2.95, 3.35, { ...abajo, hoS: 122, lidL: .1, lidR: .1, arc: 1, sy: .86, gordo: .07, fy: .57, ly: 2, brow: 1, browY: -6, browT: .3, mc: -.3, mw: 12 }], [3.95, 4.15, { ...parado, hoS: 134, sy: 1, gordo: .02, fy: .61, ly: 1.8, browY: 4, browT: -.2 }], [4.45, 4.6, { ly: 0, browT: .4, browY: -7, fy: .63 }],
    [4.7, 5.0, { ...abajo, hoS: 118, lidL: 1, lidR: 1, arc: -1, sy: .85, gordo: .08, fy: .56, cheek: 1, blush: 1.4, mwv: .8, mw: 16, mc: -.5 }], [5.55, 5.65, { lidL: 0, lidR: 0, cheek: .2, browT: -.3, browY: 10, mwv: 0, mo: .35, mr: 1, mw: 11, ly: 0 }], [RUEDA[0], RUEDA[0] + .15, { ...boli, hoS: 130, sy: .94, gordo: .03, fy: .62, lidL: 1, lidR: 1, arc: -1, browY: -4, mo: 0, mwv: .8 }],
    [PATAS, PATAS + .15, { aLx: -178, aLy: 210, aLm: 0, aRx: 178, aRy: 210, aRm: 0, lidL: 1, lidR: 1 }], [9.0, 9.1, { lidL: 0, lidR: 0, arc: 1, browY: 7, mwv: 0, mc: -.1, mw: 12, ly: 2.4, blush: 1.1 }], [9.9, 10.05, { lidL: .3, lidR: .34, brow: .5, browY: 2, mc: .6, mw: 16 }], [VUELVE - .25, VUELVE, { lidL: 1, lidR: 1, ly: 0 }], [VUELVE, VUELVE + .3, { aLx: -170, aLy: 150, aRx: 170, aRy: 150 }], [SENTADO, SENTADO + .25, { aLx: null, aLy: null, aLm: null, aRx: null, aRy: null, aRm: null, hoS: null, sy: null, gordo: null, fy: null, brow: 0, blush: .85, cheek: 0, mw: null, mc: null }], [12.45, 12.6, { lidL: null, lidR: null }]);
  conPeso(P, j); P.sy -= .035 * emp; P.lean = .008 * te; P.pie = (1.1 * abs(sin(t * 9))) * pulso(t, 3.35, 3.45, 3.9, 4) + abs(sin(t * 10)) * baja2 * .8;
  // rueda: x va con el giro, para que no patine
  let rot = 0, x = P.dx, y = P.hop; const eje = 146 * P.sy;
  if (t > 5.5 && t < RUEDA[0]) { const u = smooth(5.5, RUEDA[0], t); rot = .30 * u * u + .03 * sin(t * 22) * u; x += 20 * u * u; y = apoyo(rot, P.sy); }
  if (t >= RUEDA[0] && t < CHOCA) { const u = clamp((t - RUEDA[0]) / (CHOCA - RUEDA[0]), 0, 1), q = u * u * .55 + u * .45; x = lerp(MAT + 20, POSTE, q); rot = lerp(.30, 2.2, q); y = apoyo(rot, P.sy); }
  if (t >= CHOCA && t < SUBE) { const u = (t - CHOCA) / (SUBE - CHOCA), q = u * (1.25 - .25 * u); x = lerp(POSTE, 268, q); rot = lerp(2.2, 2.2 - 2 * PI * .52, q); y = 34 * 4 * max(0, u / .3 * (1 - u / .3)) * .5 * (u < .3 ? 1 : 0) + apoyo(rot, P.sy); }
  if (t >= SUBE && t < VUELVE) { const u = clamp((t - SUBE) / (PATAS - SUBE), 0, 1); x = lerp(268, 0, u); y = lerp(apoyo(2.2 - 2 * PI * .52, P.sy), 62, u) + 210 * u * (1 - u); rot = lerp(2.2 - 2 * PI * .52, -PI, u); if (t > PATAS) { rot = -PI + .05 * sin((t - PATAS) * 9) * Math.exp(-(t - PATAS) * 2); P.sy -= .10 * rebote(t, PATAS); } }
  if (t >= VUELVE && t < SENTADO) { const u = smooth(VUELVE, SENTADO, t); x = 0; y = lerp(62, 56, u) + 150 * u * (1 - u); rot = -PI - PI * u; } if (t >= SENTADO) { x = 0; y = 56; P.sy -= .12 * rebote(t, SENTADO); P.gordo += .05 * rebote(t, SENTADO); P.tilt = .05 * sin((t - SENTADO) * 8) * Math.exp(-(t - SENTADO) * 1.8); }
  P.dx = x; P.hop = y; P.rot = rot; const arriba = pulso(t, PATAS, PATAS + .2, VUELVE - .1, VUELVE); if (arriba) { P.pie = 1.6 * abs(sin(t * 5)) * pulso(t, 9.2, 9.3, 10.9, 11); P.tuS = 1 - .6 * arriba; }
  montar(ho, t, x0, P, { fuera: t > 1.3 && t < SUBE + .3, visto, sofa: { gira: .02 * rebote(t, PATAS) * (t > PATAS ? 1 : 0) }, base: t > 1.7 && t < SUBE ? -6 : 0, antes: colchoneta,
    encima: X => { if (abs(rot) > .5 && t < SENTADO - .1) plantas(X, arriba); }, delante: X => { const { Q } = X; if (baja > .3) for (const s of [-1, 1]) rayitas(X, x, 150, 176, 200, s > 0 ? -.5 : PI - .1, s > 0 ? .1 : PI + .5, 3, baja * (sin(t * 21) > -.3 ? 1 : 0), 3210 + s * 5); // no llega
      const v = pulso(t, RUEDA[0] + .15, 6.3, CHOCA - .05, CHOCA) - pulso(t, CHOCA + .15, 7.35, SUBE - .1, SUBE); if (abs(v) > .1) for (const i of [0, 1, 2]) linea(X, [Q(x - Math.sign(v) * (178 + 8 * i), 70 + i * 62), Q(x - Math.sign(v) * (226 + 18 * (i % 2)), 70 + i * 62)], { p: 1.8 * abs(v), seed: 3220 + i });
      rayitas(X, POSTE + 130, 150, 26, 60, -.9, .9, 4, pulso(t, CHOCA, CHOCA + .04, CHOCA + .15, CHOCA + .3), 3225); polvo(X, 0, 70, (t - PATAS) / .4, 3230, 190); polvo(X, 0, 66, (t - SENTADO) / .4, 3233, 190); } });
}
