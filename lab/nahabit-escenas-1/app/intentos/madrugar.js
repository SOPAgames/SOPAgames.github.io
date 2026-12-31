// "Los intentos": madrugar. Pone cinco despertadores, suenan todos, los mete abajo del almohadón y se sienta arriba. El sillón tiembla, y nunca durmió mejor.
/* global Lapiz, Personaje, Acciones */
import { tramo, pulso, rebote } from './mundo.js';
import { mover, brincos, conPeso, montar, pieza, girar, polvo, linea, quieto } from './cosas.js';
const { smooth, curve, lerp, clamp } = Lapiz, { C, ovalo, cerrar } = Acciones, { sin, cos, PI, max, abs } = Math;
export const DURA = 12.4, NUBE = [2, 270], FRASE = 'Puse cinco alarmas. Hacen muy buen masaje.', ARRIBA = 60;
const PONE = [.62, .95, 1.3, 1.62, 2.02], SUENA = 4.0, BAJA = 5.35, ALZA = [6.0, 6.3], METE = 6.4, CADA = .2, TAPA = [7.62, 7.78], VUELVE = 8.35, SENTADO = 8.85, AFUERA = 345;
export const FOTO = 4.75;
export const camara = t => ({ x: tramo(t, 0, 6, 5.2, 6, 5.9, 84, 8.2, 84, 9, 6), w: tramo(t, 0, 326, 1.2, 326, 2, 346, 5.2, 346, 5.9, 452, 8.2, 452, 9.2, 336) });
const LUGAR = [[-186, 134], [186, 134], [-150, 268], [150, 268], [0, 322]], TINTAS = [C.coral, C.mar, C.mostaza, C.salvia, C.rojo];

function reloj(X, x, y, g, i, suena, z = .92) { // (x, y): donde apoya
  const t = X.t, j = suena * sin(t * 62 + i * 2) * 4, R0 = girar(X.Q, x + j, y + suena * 7 * abs(sin(t * 31 + i)), g + suena * .06 * sin(t * 40 + i), z), O = (r, s) => curve(ovalo(0, 0, r, r, 16).map(p => R0(p[0], p[1] + 38)), true, 2), { h, T } = X, o = { w: 3.4, tin: 1, tout: 1, wob: .3 }, sd = 3100 + i * 12;
  for (const e of [-1, 1]) { T([R0(e * 17, 14), R0(e * 25, 0)], { w: 6, p: 2.3, seed: sd + e, wob: .2, tin: 1, tout: 1 }); pieza(h, T, curve([[e * 6, 68], [e * 12, 80], [e * 27, 76], [e * 30, 61]].map(p => R0(...p)), true, 2), C.gris, () => 1.2, sd + 3 + e, o); }
  T([R0(0, 68), R0(4 * sin(t * 62) * suena, 84)], { w: 5, p: 2.3, seed: sd + 5, wob: .1, tin: 1, tout: 1 }); pieza(h, T, O(34), TINTAS[i], () => 1.05, sd + 6, { ...o, w: 4.6 }); pieza(h, T, O(24), C.arena, () => .18, sd + 7, o); T([R0(0, 38), R0(0, 55)], { w: 3.4, p: 2.2, seed: sd + 8, wob: .1, tin: 1, tout: 1 }); T([R0(0, 38), R0(-10, 32)], { w: 4, p: 2.2, seed: sd + 9, wob: .1, tin: 1, tout: 1 });
  if (suena > .5) for (const [a, b, d] of [[-34, 84, 2.4], [0, 100, 1.57], [34, 84, .75]]) if (sin(t * 19 + a + i) > -.4) { const p = R0(a, b), q = R0(a + cos(d) * 18, b + sin(d) * 18); T([p, q], { w: 4, p: 2, seed: sd + 10 + a, wob: .2, tin: 1, tout: 3 }); }
}
const mete = i => METE + i * CADA, ORDEN = [1, 3, 4, 2, 0]; // primero los que le quedan más cerca
const tiembla = t => smooth(TAPA[1], TAPA[1] + .1, t); // cuánto se mueve todo, con los cinco sonando ahí abajo
function almohadon(X) { // el del asiento: se levanta de un lado, y después queda con cinco bultos que no paran
  const { h, T, S, t } = X, g = .52 * smooth(...ALZA, t) * (1 - smooth(...TAPA, t) ** 2); if (t < ALZA[0]) return; const lleno = smooth(TAPA[0], TAPA[1], t), sienta = 1 - .55 * smooth(SENTADO - .05, SENTADO + .05, t), c = cos(g), s = sin(g), R = (x, y) => S(-152 + (x + 152) * c - (y - 8) * s, 8 + (x + 152) * s + (y - 8) * c), A = [], tr = tiembla(t);
  if (g > .03) { const m = S(-20, 60), a = 116 * X.k, b = 13 * X.k; h.relleno(ovalo(m[0], m[1], a, b, 22), { agua: C.pino, f: (x, y) => 1.5 * smooth(0, .3, g) * max(0, 1 - ((x - m[0]) / a) ** 2 - ((y - m[1]) / b) ** 2) }); }
  for (let i = 0; i <= 20; i++) { const x = -146 + 292 * i / 20, u = i / 4 * PI; A.push(R(x, 66 + lleno * sienta * (15 + 13 * abs(sin(u)) + 5 * tr * sin(t * 44 + i * 1.7)) - 5 * (abs(x) > 140 ? 1 : 0))); }
  const ab = 31 * lleno, p = curve([R(-152, 10 + ab), R(-154, 40 + ab * .5), ...A, R(154, 40 + ab * .5), R(152, 10 + ab), R(0, 5 + ab)], true, 3), x0 = X.Q(-200, 0)[0], x1 = X.Q(200, 0)[0]; pieza(h, T, p, C.verde, x => .84 + .32 * smooth(x0, x1, x), 3170, { w: 4.4 });
  if (tr > .5) for (const x of [-88, -30, 30, 88]) linea(X, [R(x, 72), R(x + 3, 58)], { w: 2.8, p: 1.3 * sienta, seed: 3172 + x, tin: 2, tout: 6 });
}
function relojes(X, donde) { const { t } = X; for (let n = 0; n < 5; n++) { const i = donde === 'dentro' ? n : 4 - n, [x, y] = LUGAR[i], a = PONE[i]; if (t < a - .16) continue; const cae = clamp((t - a + .16) / .16, 0, 1), m = mete(ORDEN.indexOf(i)), u = clamp((t - m) / .36, 0, 1); 
    const adentro = u > .62, quien = adentro ? 'dentro' : u > 0 ? 'delante' : i === 4 ? 'cabeza' : i > 1 ? 'dentro' : 'delante'; if (quien !== donde) continue; const X1 = lerp(-70 + n * 38, -112 + n * 56, smooth(...TAPA, t)), s = smooth(SUENA, SUENA + .06, t), cab = i === 4 && !u ? X.P.hop + X.P.sy * 280 : y;
    reloj(X, lerp(x, X1, u) + (i === 4 && !u ? X.P.dx || 0 : 0), lerp(cab + 90 * (1 - cae * cae) + 7 * max(0, rebote(t, a, 9, 22)) * (t > a ? 1 : 0), lerp(34, 6, smooth(...TAPA, t)), u * u) + 150 * u * (1 - u), (i === 4 || u ? 0 : [.05, -.05, .12, -.12][i]) + 5 * u * (x > 0 ? 1 : -1) * (1 - smooth(...TAPA, t)), i, s * (t > TAPA[1] ? .45 : 1), lerp(.92, .74, smooth(...TAPA, t))); } }

export function dibujar(ho, t, x0, visto) {
  const b = quieto(t, DURA), tr = tiembla(t), fin = tr * smooth(SENTADO, SENTADO + .1, t), v = sin(t * 47), v2 = sin(t * 39 + 1), asusta = pulso(t, SUENA + .02, SUENA + .1, 4.5, 4.62), j = brincos(t, 0, 56, [SUENA + .04, SUENA + .36, 0, 56, 46], [BAJA, 5.8, AFUERA, 0, 86], [VUELVE, SENTADO, 0, 76, 96]), ronca = smooth(10.5, 10.9, t), dur = smooth(2.75, 2.95, t) * (1 - smooth(SUENA, SUENA + .04, t)), zz = max(dur * smooth(2.8, 3.2, t), ronca), res = sin(t * 1.8);
  const parado = { aLx: -140, aLy: 74, aLm: 26, aRx: 140, aRy: 74, aRm: 26 }, P = mover(t, { ...b, blush: .85 }, [.2, .32, { lidL: .05, lidR: .05, brow: .8, browY: 5 }], [.4, .58, { aLx: -196, aLy: 128, fx: -20, lx: -1.5 }], [.68, .8, { aLx: null, aLy: null }], [.74, .92, { aRx: 196, aRy: 128, fx: 20, lx: 1.5 }], [1.0, 1.12, { aRx: null, aRy: null }], [1.08, 1.26, { aLx: -182, aLy: 246, fx: -22, lx: -1.4, ly: -1 }], [1.36, 1.5, { aLx: null, aLy: null }], [1.4, 1.58, { aRx: 182, aRy: 246, fx: 22, lx: 1.4 }], [1.68, 1.8, { aRx: null, aRy: null, fx: 0, lx: 0, ly: -1.5 }],
    [2.12, 2.3, { ly: 0, lidL: .3, lidR: .34, brow: 0, mc: .7, mw: 18 }], [2.6, 2.8, { lidL: 1, lidR: 1, mw: 9, mc: .32, mr: 1, tilt: .04, sy: b.sy - .05 }], [SUENA, SUENA + .07, { lidL: 0, lidR: 0, eye: 1.16, brow: 1, browY: 11, browT: -.3, mo: .6, mw: 12, tilt: 0, sy: b.sy + .04, aLx: -186, aLy: 160, aRx: 186, aRy: 160 }],
    [4.5, 4.7, { aLx: -112, aLy: 214, aLm: 40, aRx: 112, aRy: 214, aRm: 40, hoX: 118, lidL: 1, lidR: 1, eye: 1, arc: -1, browY: -7, browT: .45, mo: 0, mc: -.6, mw: 16, mwv: .9, sy: b.sy - .03 }], [5.15, 5.25, { lidL: .1, lidR: .1, arc: 1 }], [5.35, 5.6, { ...parado, aLy: 130, aRy: 130, hoX: 110, mwv: 0, mw: 12, mc: -.2 }], [5.7, 5.9, { ...parado, fx: -24, lx: -1.6, ly: .6 }],
    [5.85, 6.0, { aLx: -206, aLy: 60, aLm: 4, lean: -.05 }], [...ALZA, { aLx: -204, aLy: 190, lean: 0 }], [METE, METE + .15, { fx: -28, ly: .2 }], [...TAPA, { aLx: -214, aLy: 78, lean: -.06 }], [7.95, 8.15, { ...parado, lean: 0, brow: 1, browY: 5, browT: -.1, ly: .8 }], [VUELVE, VUELVE + .3, { aLx: -176, aLy: 150, aRx: 176, aRy: 150, fx: 0, lx: 0, ly: 0, mc: .1 }], [SENTADO, SENTADO + .15, { aLx: null, aLy: null, aLm: null, aRx: null, aRy: null, aRm: null, lidL: 0, lidR: 0, browY: 9 }],
    [9.55, 9.75, { browY: 5, lidL: .4, lidR: .46, mc: .6, mw: 16 }], [10.3, 10.5, { brow: 0, lidL: 1, lidR: 1, mc: .55, mw: 12, mr: 1, blush: 1.1 }]);
  conPeso(P, j); P.sy += zz * .012 * res; P.mo = max(P.mo || 0, dur * (.12 + .07 * res), ronca * (.12 + .08 * res)); P.zz = zz; P.tuS = 1 - .75 * smooth(PONE[4] - .05, PONE[4], t) * (1 - smooth(mete(2), mete(2) + .1, t)); P.lean = (P.lean || 0) + .010 * asusta * v; if (fin) { P.dx += 2.2 * v * fin; P.hop += 1.6 * v2 * fin; P.gordo += .012 * v2 * fin; P.tuL = .22 * v * fin; P.tuD += .08 * v2; } // con los cinco abajo, tiembla entero
  const sofa = { x: 1.5 * sin(t * 43) * tr, y: 1.6 * max(0, sin(t * 51)) * tr, gira: .005 * sin(t * 37) * tr }, fuera = t > BAJA + .1 && t < VUELVE + .35;
  montar(ho, t, x0, P, { sofa, fuera, visto, asiento: X => { relojes(X, 'dentro'); almohadon(X); }, encima: X => { relojes(X, 'cabeza'); if (!fuera) relojes(X, 'delante'); }, medio: X => relojes(X, 'delante'), delante: X => {
    if (tr) for (const s of [-1, 1]) for (const i of [0, 1, 2]) if (sin(t * 21 + i * 2 + s) > -.3) linea(X, [X.Q(s * (246 + i * 5), 30 + i * 44), X.Q(s * (258 + i * 5), 40 + i * 44), X.Q(s * (249 + i * 5), 50 + i * 44), X.Q(s * (262 + i * 5), 60 + i * 44)], { p: 1.7 * tr, seed: 3180 + i + s * 4 }); // zumba
    polvo(X, AFUERA, 4, (t - 5.8) / .4, 3190, 110); polvo(X, 0, 74, (t - TAPA[1]) / .4, 3194, 130); } });
}
