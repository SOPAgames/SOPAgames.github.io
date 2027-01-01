// Cobraste: la puerta giratoria. La plata entra, saluda, y sale por la otra puerta, donde la esperan las cuentas. Es la gratis.
import { tramo, pulso, rebote, mover, enManija, cierra, guinos, cuadro, carro, pieza, linea, girar, forma, recta, caja, luz, punto, sombra, rayitas, polvo, sobre, piso, C, ovalo, smooth, curve, lerp, Z } from './comun.js';
const { sin, cos, PI, max, abs } = Math;
export const DURA = 11.9, ALTO = 262, FRASE = 'La plata entró, saludó y siguió de largo.';
const YO = -66, A = -262, B = 352, GOLPEA = .35, ABRE = 1.25, LLEGA = 3.5, SALUDA = 3.75, SIGUE = 5.3, ESPERAN = 6.3, SALE = 7.9, CIERRA = 8.75;
export const FOTO = 4.3;
export const camara = t => ({ x: tramo(t, 0, -112, 2.4, -112, 3.5, -64, 5.3, -64, 6.9, 158, 9.2, 158, 10.3, 40), w: tramo(t, 0, 430, 2.4, 430, 3.5, 396, 5.3, 396, 6.9, 530, 9.2, 530, 10.3, 470) });
const abreA = t => smooth(ABRE, ABRE + .35, t) * (1 - smooth(2.6, 2.9, t)), abreB = t => smooth(ESPERAN, ESPERAN + .35, t) * (1 - smooth(CIERRA - .22, CIERRA, t) ** 2);
function puerta(X, x, a, col, sd, adentro) {
  const { Q } = X, g = a * 1.75, c = cos(g), s = sin(g), W = 92; pieza(X, recta(Q, [[x - 56, 10], [x - 56, 208], [x + 56, 208], [x + 56, 10]]), C.arena, .7, sd); pieza(X, recta(Q, [[x - 46, 10], [x - 46, 198], [x + 46, 198], [x + 46, 10]]), a > .01 ? C.hondo : col, a > .01 ? .85 : .9, sd + 1, { w: 3.4 });
  if (a > .01) adentro?.(); const H = [x - 46, 0], u = W * c, d = 17 * s, hoja = [[H[0], 10], [H[0], 198], [H[0] + u, 198 + d * .5], [H[0] + u, 10 - d]]; pieza(X, recta(Q, hoja), col, luz(X, x - 60, x + 50, .7, .35), sd + 2);
  const V = (p, y) => Q(H[0] + u * p, lerp(10 - d * p, 198 + d * .5 * p, y)); if (abs(c) > .25) for (const [b, e] of [[.1, .46], [.56, .9]]) { const q = [V(.2, b), V(.2, e), V(.8, e), V(.8, b), V(.2, b)]; X.T(q, { w: 2.6, p: 1.3, seed: sd + 4 + b * 10, wob: .5, tin: 1, tout: 2 }); } const m = V(.88, .5); pieza(X, ovalo(...m, 5.5 * X.k, 5.5 * X.k, 12), C.mostaza, 1, sd + 6, { w: 2.8 });
}
const plata = t => { // por dónde va: sale de la puerta, pasa adelante de él, y se va por la otra
  const x = tramo(t, 1.5, A + 4, 1.9, A + 14, LLEGA, -36, SIGUE, -36, SALE - .15, B - 22, SALE + .15, B + 3), y = tramo(t, 1.55, 16, 2.5, -60, 6.5, -60, SALE, 16); return [x, y];
};
const adentroA = t => t > ABRE && t < 1.75, adentroB = t => t > SALE && t < CIERRA;
function billetes(X) {
  const { t, k } = X; const [x, y] = plata(t), v = Math.hypot(plata(t + .05)[0] - plata(t - .05)[0], plata(t + .05)[1] - plata(t - .05)[1]) * 10, anda = smooth(20, 80, v), paso = x * .16, z = lerp(1.06, .86, smooth(-50, 16, y)), sal = pulso(t, SALUDA, SALUDA + .22, 4.85, 5.1), de = pulso(t, LLEGA, LLEGA + .25, 5.0, 5.3), bota = anda * abs(sin(paso)) * 5, R = girar(X.Q, x, y + bota * .6, .05 * anda * sin(paso) - .07 * sal);
  const q = (a, b) => R(a * z, b * z); sombra(X, x + 4, y + 1, 50 * z, 8 * z, .8); for (const s of [-1, 1]) { const f = paso + (s > 0 ? PI : 0), a = 13 * sin(f) * anda, l = max(0, 9 * cos(f)) * anda; linea(X, [q(s * 15, 24), q(s * 15 + a * .4, 12), q(s * 15 + a, l)], { w: 4, p: 2.1, seed: 3200 + s, tin: 1, tout: 1 }); linea(X, [q(s * 15 + a - 3, l), q(s * 15 + a + 10, l)], { w: 5, p: 2.3, seed: 3203 + s, tin: 1, tout: 1 }); }
  const br = (s, p) => linea(X, p.map(e => q(...e)), { w: 3.8, p: 2.1, seed: 3206 + s, tin: 1, tout: 1 }); br(-1, [[-40, 46], [-52, 36 + 6 * sin(paso) * anda], [-46, 24]]);
  for (const i of [2, 1, 0]) pieza(X, caja(q, -40 + i * 3, 20 + i * 5, 40 + i * 3, 62 + i * 5, 4), C.verde, .75 + .12 * i, 3210 + i, { w: 3.6 }); pieza(X, recta(q, [[-13, 20], [-13, 62], [13, 62], [13, 20]]), C.arena, .55, 3214, { w: 3 }); // el fajo, con su faja
  for (const s of [-1, 1]) pieza(X, ovalo(...q(s * 27, 41), 6.5 * k * z, 9 * k * z, 14), C.bosque, .5, 3215 + s, { w: 2.2, p: 1.3 });
  const m = lerp(5, 0, de), yo = de > .5; for (const s of [-1, 1]) { const c = q(m + s * 8, 46); if (sal > .6) linea(X, [q(m + s * 8 - 4, 45), q(m + s * 8, 49), q(m + s * 8 + 4, 45)], { w: 3.4, p: 2, seed: 3218 + s, tin: 1, tout: 1 }); else punto(X, c, 3 * k * z); } linea(X, [q(m - 6, 36), q(m, 32), q(m + 6, 36)], { w: 3, p: 1.9, seed: 3221, tin: 1, tout: 1 });
  const al = 30 * sal, G = girar((a, b) => q(a, b), 6 + 20 * sal, 72 + al, -.35 * sal); pieza(X, forma(G, [[-22, 2], [-19, 20], [-8, 27], [10, 27], [20, 20], [22, 2], [0, -2]]), C.indigo, .95, 3224, { w: 3.6 }); pieza(X, forma(G, [[-35, 3], [-20, 6], [0, 5], [20, 6], [35, 3], [20, -4], [0, -5], [-20, -4]]), C.indigo, 1.1, 3225, { w: 3.6 }); // el bombín
  br(1, sal > .05 ? [[42, 46], [52, lerp(36, 66, sal)], [lerp(46, 44, sal), lerp(24, 76 + al * .8, sal)]] : [[42, 46], [54, 36 - 6 * sin(paso) * anda], [47, 24]]); if (yo && sal > .5) rayitas({ ...X, Q: (a, b) => q(a, b) }, 62, 104, 10, 20, -.2, 1.3, 3, sal, 3228);
}
function esperan(X, delante) { // las cuentas, del otro lado. Cuando llega, la reciben entre todas
  const { t } = X, al = smooth(SALE - .5, SALE - .1, t); if (delante === undefined) sobre(X, B + 4, 34 + 6 * abs(sin(t * 8)) * al, { patas: 1, z: .66, mira: -1, serio: al < .5, cierra: al > .5, sd: 3240, col: C.cielo }); for (const [i, x] of [[0, -23], [1, 24]]) { const se = smooth(SALE, SALE + .2, t), sal = 6 * abs(sin(t * 9 + i)) * al; sobre(X, B + x + (i ? 2 : -2) * se, 12 + sal, { patas: 1, z: .56, mira: t > SALE + .15 && i === 0 ? 1 : -1, serio: al < .5, cierra: al > .5, sd: 3270 + i * 30, col: [[236, 226, 206], C.arena][i] }); }
}
export function dibujar(h, t, V) {
  const b = { ...enManija(t), x: YO }, saluda = pulso(t, 4.1, 4.3, 6.6, 6.9), hola = pulso(t, 4.1, 4.3, 5.4, 5.7), da = pulso(t, 4.75, 4.95, 5.55, 5.8), choca = rebote(t, CIERRA, 7, 20);
  const P = mover(t, b, [GOLPEA, GOLPEA + .2, { fx: -24, lx: -2, lidL: .06, lidR: .06, brow: 1, browY: 5 }], [1.5, 1.75, { mo: .4, mw: 17, blush: 1.15, browY: 9, eye: 1.07, ly: .5 }], [2.3, 3.4, { fx: 4, lx: 0, ly: 1.5, mo: .22 }], [4.05, 4.3, { aLx: -176, aLy: 206, aLm: 6, mo: .45 }], [4.75, 4.95, { fx: 24, lx: 1.5, ly: .9 }], [5.5, 6.5, { fx: 30, lx: 2.2, ly: 1, mo: .15, mw: 12 }], [6.4, 6.8, { mc: -.1, browT: -.35, browY: 7 }], [CIERRA, CIERRA + .1, { lidL: 1, lidR: 1, mo: 0 }], [9.0, 9.15, { lidL: .05, lidR: .05 }], [9.4, 9.9, { aLx: null, aLy: null, aLm: null }], [9.95, 10.25, { fx: 0, lx: 0, ly: .1, lidL: .3, lidR: .34, brow: 0, browY: 0, browT: 0, eye: 1, mc: .6, mw: 18, blush: 1 }]);
  if (hola > .1) P.aLx -= 9 * sin(t * 13) * hola; P.aRy += 26 * abs(sin((t - 4.75) * 9)) * da; P.hop = 7 * max(0, choca) * (t > CIERRA ? 1 : 0); P.sy += .02 * saluda * sin(t * 6) - .03 * choca; P.tuD = -.15 * pulso(t, 1.5, 1.7, 2.2, 2.6) + .4 * choca; if (t > 10.3) P.tilt = .03 * sin(min1(t - 10.3) * PI); guinos(P, t, 2.95, 7.6, 10.9);
  cuadro(h, t, V, P, {
    antes: X => { piso(X, -420, A - 58); piso(X, A + 58, B - 58); piso(X, B + 58, 560); puerta(X, A, abreA(t), C.coral, 3260, () => { if (adentroA(t)) billetes(X); }); puerta(X, B, abreB(t), C.indigo, 3280, () => { esperan(X); if (adentroB(t)) { billetes(X); esperan(X, 1); } }); const g = pulso(t, GOLPEA - .05, GOLPEA, .55, .65) + pulso(t, .72, .77, .95, 1.05); rayitas(X, A, 118, 16, 32, .5, 2.6, 4, g, 3300); const c = pulso(t, CIERRA, CIERRA + .05, CIERRA + .25, CIERRA + .45); rayitas(X, B, 112, 70, 92, -.5, .6, 3, c, 3306); rayitas(X, B, 112, 70, 92, PI - .6, PI + .5, 3, c, 3310); },
    encima: X => carro(X, { off: YO + 104, g: .5 * da * sin(t * 18) + .5 * choca }), despues: X => { if (t >= 1.75 && t <= SALE) billetes(X); }
  });
}
const min1 = x => Math.min(1, x);
