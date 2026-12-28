// Los gestos propios de la app, sumados a los de arte/personaje.js. Cada uno es una función del tiempo; el actor suaviza el paso de uno a otro.
// Los que se mueven solo cada tanto llevan ".activo": ahí se dibuja más seguido, y el resto del tiempo se cuida la batería.
/* global Lapiz, Personaje, Acciones */
const { hash, smooth, curve } = Lapiz, G = Personaje.GESTOS, brazos = { aLx: -128, aLy: 72, aLm: 26, aRx: 128, aRy: 72, aRm: 26, hoS: 140, hoX: 108 };
const menosMovimiento = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const pulso = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));
const guino = t => { const n = Math.floor(t / 3.7), q = t - n * 3.7 - hash(n + 5) * 2; return (q > .8 && q < .96) || (hash(n) > .7 && q > 1.12 && q < 1.26) ? 1 : 0; };
const cada = (t, largo, dura, sd) => { const n = Math.floor(t / largo), q = t - n * largo - hash(n * 7 + sd) * (largo - dura); return { n, q: q > 0 && q < dura ? q : -1, azar: hash(n * 13 + sd + 1) }; }; // algo que pasa una vez en cada tanda, en un momento cualquiera

function calma(t) { // sin arrancar: espera, y cada tanto mira a un lado, para arriba, ladea la cabeza o da un saltito
  const e = cada(t, 5.2, 2.6, 3), a = e.q < 0 ? 0 : pulso(e.q, 0, .3, 1.7, 2.1), k = e.azar, lado = hash(e.n * 3) > .5 ? 1 : -1, mira = k < .5 ? a : 0, arriba = k >= .5 && k < .65 ? a : 0, ladea = k >= .65 && k < .82 ? a : 0, salto = k >= .82 && e.q > 0 && e.q < .9 && !menosMovimiento?.matches ? e.q / .9 : 0;
  const vuelve = k < .22 && e.q > 1 ? -1 : 1, s = lado * vuelve, sube = Math.sin(salto * Math.PI); // a veces mira a los dos lados
  return { ...brazos, sy: 1 + .012 * Math.sin(t * 2) + .05 * sube - (salto && (salto < .15 || salto > .85) ? .07 : 0), hop: 26 * sube, fy: .64 + .012 * arriba, fx: 27 * mira * s, lx: 2.2 * mira * s + .12 * Math.sin(t * .7), ly: -1.3 * arriba, tilt: .07 * ladea * lado, lean: .045 * mira * s + .03 * ladea * lado,
    mw: 17, mc: .55 - .3 * arriba, blush: .85, brow: arriba * .9, browY: 5 * arriba, lidL: guino(t), lidR: guino(t), tuL: .06 * Math.sin(t * 1.3) - .2 * mira * s, tuD: -.3 * sube };
}
calma.activo = t => cada(t, 5.2, 2.6, 3).q >= 0;
const dormido = G.duerme;
function duerme(t) { // cada medio minuto, más o menos, se acomoda para el otro lado
  const e = cada(t + 20, 32, 4, 11), b = dormido(t), hecho = e.q >= 0 ? smooth(.9, 2.2, e.q) : t + 20 - e.n * 32 > hash(e.n * 7 + 11) * 28 ? 1 : 0, s = (e.n % 2 ? 1 : -1) * (1 - 2 * hecho), m = e.q < 0 ? 0 : pulso(e.q, 0, .7, 2.2, 3.4);
  return { ...b, sy: b.sy + .07 * m - .05 * (e.q > 2.4 ? pulso(e.q, 2.4, 2.7, 2.8, 3.6) : 0), lean: .045 * s, tilt: -.045 * s + .03 * m * Math.sin(e.q * 7), fx: 9 * s, mo: b.mo * (1 - m), mw: 9 + 4 * m, mc: .32 - .7 * m, tuD: b.tuD - .3 * m, blush: .85 };
}
duerme.activo = t => cada(t + 20, 32, 4, 11).q >= 0;
function rasca(t) { // en pausa: se rasca la cabeza, baja la mano un rato y vuelve
  const q = t % 8.6, a = pulso(q, .1, .7, 4.6, 5.3), r = a > .85 ? Math.sin(t * 15) * (Math.sin(t * 2.6) > -.35 ? 1 : 0) : 0;
  return { ...brazos, sy: 1 + .01 * Math.sin(t * 1.8), fy: .635, fx: -8 * a, tilt: .05 * a, lean: -.02 * a, aRx: 128 - 26 * a + 7 * r, aRy: 72 + 196 * a + 5 * r, aRm: 26 + 26 * a, hoS: 140 + 24 * a, lx: -.9 * a, ly: -1.1 * a, lidL: guino(t), lidR: guino(t), mw: 13, mc: .05, mwv: .45 * a, brow: .9 * a, browY: 4 * a, browT: -.12, blush: .85, tuL: .1 * r - .15 * a, tuD: .18 * a };
}
rasca.activo = t => t % 8.6 < 5.6;
const sorbo = t => pulso(t % 9.4, 3.2, 3.9, 5.4, 6.1);
function cafe(t) { // descanso: toma algo caliente, con las dos manos
  const a = sorbo(t), ah = pulso(t % 9.4, 6.1, 6.4, 7.6, 8);
  return { ...brazos, sy: 1 + .014 * Math.sin(t * 1.7) + .02 * ah, fy: .64 + .012 * a, lean: .012 * Math.sin(t * .8), aLx: -44, aLy: 88 + 50 * a, aLm: 34, aRx: 44, aRy: 88 + 50 * a, aRm: 34, hoS: 134, hoX: 110, lidL: a > .4 || ah > .5 ? 1 : guino(t), lidR: a > .4 || ah > .5 ? 1 : guino(t), arc: a > .4 ? 1 : -1, mw: 17, mc: .6, mo: .22 * ah, blush: .85 + .25 * ah, cheek: .3 * a, ly: .3 * (1 - a), tuL: .06 * Math.sin(t * 1.1), tuD: .1 * a, dedos: 0 };
}
cafe.activo = t => { const q = t % 9.4; return q > 3 && q < 6.6; };
export function taza(hoja, M, T, k, P, t) { // la sostiene entre las manos
  const c = M((P.aLx + P.aRx) / 2, (P.aLy + P.aRy) / 2 + 6), a = -.10 * sorbo(t), C = Math.cos(a), S = Math.sin(a), R = (x, y) => [c[0] + (x * C - y * S) * k, c[1] + (x * S + y * C) * k];
  const l = curve([[-31, -30], [-30, 6], [-24, 27], [0, 31], [24, 27], [30, 6], [31, -30]].map(p => R(p[0], p[1])), false, 2), b = curve([[-31, -30], [0, -23], [31, -30], [0, -37], [-31, -30]].map(p => R(p[0], p[1])), false, 2);
  hoja.relleno(l, { tapa: 1, white: 1 }); hoja.relleno(l, { agua: [92, 112, 200], f: (x, y) => .55 + .4 * smooth(-10, 34, (x - c[0]) / k) * smooth(-30, 30, (y - c[1]) / k) }); hoja.relleno(b, { tapa: 1, white: 1 }); hoja.relleno(b, { agua: [150, 104, 74], f: () => 1 });
  T(l, { w: 4, p: 2.2, seed: 800, wob: .4, tin: 2, tout: 2 }); T(b, { w: 3, p: 1.8, seed: 801, wob: .3, tin: 1, tout: 1 });
  for (let i = 0; i < 2; i++) { const f = (t * .28 + i * .5) % 1, p = []; for (let j = 0; j <= 5; j++) { const u = j / 5; p.push(R(-9 + i * 18 + 6 * Math.sin(u * 5 + t * 1.4 + i * 2), -46 - 26 * f - 26 * u)); } T(curve(p, false, 2), { w: 2.4, p: 1.1 * Math.sin(f * Math.PI), seed: 805 + i, wob: .4, tin: 6, tout: 10 }); }
}
// ---------- al arrancar: cortitos, y terminan durmiendo ----------
const quieto = t => ({ ...brazos, sy: 1 + .01 * Math.sin(t * 2), fy: .64, mw: 14, mc: .2, blush: .85, lidL: .35, lidR: .35 });
function antifaz(t) { // lo tiene en la frente, se lo baja y se duerme así
  if (t > 2.3) return { ...duerme(t), antifaz: 1, antB: 1 };
  const sube = smooth(.35, .75, t), baja = smooth(1, 1.35, t), suelta = smooth(1.55, 1.95, t), m = sube * (1 - suelta), y = 250 - 58 * baja;
  return { ...quieto(t), antifaz: 1, antB: baja, lidL: .35 + .65 * baja, lidR: .35 + .65 * baja, sy: 1 + .03 * m - .05 * suelta, aLx: -128 + 54 * m, aLy: 72 + (y - 72) * m, aLm: 26 + 26 * m, aRx: 128 - 54 * m, aRy: 72 + (y - 72) * m, aRm: 26 + 26 * m, hoS: 140 + 24 * m, mc: .2 + .4 * suelta, tuD: .15 * baja };
}
const golpeSuelo = q => q < 0 ? 0 : Math.exp(-q * 5) * Math.cos(q * 16); // cómo rebota al caer
function cae(t) { // bosteza y cae redondo
  const b = pulso(t, .3, .75, 1.55, 1.9), c = Math.min(1, Math.max(0, (t - 2.05) / .42)), q = t - 2.47, reb = golpeSuelo(q), r = 1.42 * c * c, res = q > 0 ? Math.sin(q * 1.4) : 0, duro = q > .4 ? 1 : 0;
  return { ...quieto(t), rot: r - (q > 0 ? .10 * Math.max(0, reb) * (1 - Math.min(1, q)) : 0), sy: 1 + .09 * b - (q > 0 ? .13 * reb : 0) + .02 * res, gordo: q > 0 ? .06 * reb : 0, hop: 30 * Math.sin(c * Math.PI) + 13 * c + (q > 0 ? 14 * Math.max(0, -reb) : 0), lean: -.05 * pulso(t, 1.75, 2, 2.05, 2.2), fy: .64 + .02 * b,
    lidL: t < .3 ? .4 : 1, lidR: t < .3 ? .4 : 1, arc: b > .3 ? -.75 : 1, mw: 9 + 7 * b, mc: .3, mr: 1, mo: 1.05 * b + (duro ? .16 + .1 * res : 0), brow: .9 * b, browY: 8 * b, browT: -.3,
    aRx: 128 - 66 * b - 26 * c, aRy: 72 + 116 * b + 20 * c, aRm: 26 + 14 * b, aLx: -128 - 40 * b, aLy: 72 + 150 * b, hoS: 140 + 26 * b, tuD: .3 * c, zz: duro };
}
// ---------- al terminar ----------
function cama(t) { // se cae de la cama, da una vuelta y se queda como si nada
  const c = Math.min(1, Math.max(0, (t - 1.25) / .62)), q = t - 1.87, reb = golpeSuelo(q), listo = smooth(.9, 1.5, q), d = dormido(t), base = { zoom: .74, manta: 0, zz: 0 };
  if (t < 1.05) return { ...d, ...base, ...brazos, hoS: 120, hop: 74, dx: -78, zz: 1 };
  const e = calma(t + 1.7);
  return { ...e, ...base, dx: -78 + 200 * c, rot: 6.2832 * c, hop: 74 * (1 - c) + 62 * Math.sin(c * Math.PI), sy: (q > 0 ? 1 - .2 * reb : .9) * (listo ? 1 : 1), gordo: q > 0 ? .09 * reb : 0, tuL: q > 0 ? .5 * reb : -.3, lidL: q < .25 ? 1 : .5 * (1 - listo) + e.lidL * listo, lidR: q < .5 ? 1 : .4 * (1 - listo) + e.lidR * listo, fx: q > 0 ? 9 * Math.sin(q * 9) * (1 - listo) + e.fx * listo : 0, mc: -.3 + .85 * listo, mwv: .7 * (1 - listo), mw: 14 };
}
function sobresalto(t) { // sigue de largo, y de golpe se da cuenta
  if (t < 1.7) return dormido(t); const q = t - 1.7, s = Math.sin(Math.min(1, q / .5) * Math.PI), aire = q < .5 ? 1 : 0, reb = golpeSuelo(q - .5), susto = 1 - smooth(2, 2.7, q), e = calma(t), mira = q > .8 ? Math.sin((q - .8) * 4.2) : 0;
  return { ...e, manta: 0, hop: 42 * s * (menosMovimiento?.matches ? .3 : 1), sy: 1 + .08 * s - (aire ? 0 : .16 * reb), gordo: aire ? -.02 : .06 * reb, eye: 1 + .14 * susto, lidL: susto > .1 ? 0 : e.lidL, lidR: susto > .1 ? 0 : e.lidR, fx: 20 * mira * susto + e.fx * (1 - susto), lx: 1.4 * mira * susto + e.lx * (1 - susto), brow: susto, browY: 12 * susto, browT: -.3 * susto, mo: aire ? .9 : .25 * susto, mr: susto > .1 ? 1 : 0, mw: 11 + 6 * (1 - susto), mc: .1 + .45 * (1 - susto), blush: .85 + .4 * (1 - susto) * pulso(q, 2, 2.6, 4, 6),
    aLx: -128 - 52 * aire, aLy: 72 + 120 * aire, aRx: 128 + 52 * aire, aRy: 72 + 120 * aire, hoS: 140 + 20 * aire, tuD: -.4 * s, tuS: 1 + .15 * susto };
}
// ---------- en el descanso corto ----------
function estira(t) { // se estira para arriba y para los dos lados
  const q = t % 8.4, a = pulso(q, .3, 1.1, 4.6, 5.3), l = pulso(q, 1.5, 2, 2.6, 3) - pulso(q, 3, 3.5, 4.1, 4.6), tie = a > .9 ? Math.sin(q * 30) * .004 : 0, ah = pulso(q, 5.2, 5.5, 6.6, 7.1);
  return { ...brazos, sy: 1 + .10 * a - .05 * ah + .01 * Math.sin(t * 1.8), lean: .13 * l + tie, tilt: .05 * l, fy: .64 + .02 * a, fx: 12 * l, aLx: -128 - 14 * a + 36 * l * a, aLy: 72 + 214 * a, aLm: 26 - 36 * a, aRx: 128 + 14 * a + 36 * l * a, aRy: 72 + 214 * a, aRm: 26 - 36 * a, hoS: 140 + 44 * a, hoX: 108 - 6 * a, lidL: a > .4 || ah > .4 ? 1 : guino(t), lidR: a > .4 || ah > .4 ? 1 : guino(t), arc: a > .4 ? -.8 : -1, mw: 15 + 3 * ah, mc: .3 + .4 * ah, mwv: .4 * a, mo: .2 * ah, blush: .85 + .3 * ah, tuL: -.3 * l, tuD: -.2 * a };
}
estira.activo = t => t % 8.4 < 7.2;
const echa = t => pulso(t % 9, 1.2, 1.9, 5, 5.6);
function riega(t) { // riega la planta; la planta contesta creciendo un poco
  const a = echa(t), h = pulso(t % 9, 5.8, 6.2, 7.6, 8);
  return { ...brazos, zoom: .78, dx: -66, sy: 1 + .012 * Math.sin(t * 1.8), lean: .05 * a, tilt: -.02 * a, fx: 15, fy: .63 - .012 * a, lx: 1.2, ly: .9 - .9 * h, aRx: 150, aRy: 122 + 62 * a, aRm: 8, hoS: 140 + 12 * a, lidL: h > .5 ? 1 : guino(t), lidR: h > .5 ? 1 : guino(t), arc: -1, mw: 15, mc: .5 + .25 * h, mwv: .3 * a, blush: .85 + .25 * h, tuL: .06 * Math.sin(t) };
}
riega.activo = t => t % 9 > 1 && t % 9 < 6.4;
function vuelta(t) { // al suscribirse: se da vuelta y sigue durmiendo
  const d = dormido(t), m = pulso(t, .5, .85, 1.15, 1.6), n = smooth(.6, 1.2, t); return { ...d, sy: d.sy + .10 * m, fx: -7 + 46 * n, lean: -.045 + .10 * n, tilt: .035 - .08 * n, lidL: 1, lidR: 1, nuca: t > 1 ? 1 : 0, tuL: -.2 + .5 * n, mo: d.mo * (1 - m) };
}
const dura = n => t => t < n; antifaz.activo = dura(3); cae.activo = dura(4); vuelta.activo = dura(2.4); cama.activo = t => t < 5 || calma.activo(t + 1.7); sobresalto.activo = t => (t > 1.6 && t < 5) || (t >= 5 && calma.activo(t));

// ---------- las cosas que usa ----------
const { ovalo, cerrar, C: TINTE } = Acciones, blanco = { tapa: 1, white: 1 };
const pieza = (h, T, p, col, f, sd, o) => { h.relleno(p, blanco); h.relleno(p, { agua: col, f }); T(cerrar(p), { w: 4, p: 2.2, seed: sd, wob: .5, tin: 3, tout: 5, ...o }); };
export function lecho(h, Q, T, k) { // la cama de la que se cae
  const c = curve([[-246, 4], [-246, 58], [-232, 70], [60, 70], [74, 58], [74, 4]].map(p => Q(...p)), false, 1.5), piso = Q(0, 0)[1];
  pieza(h, T, c, TINTE.indigo, (x, y) => .5 + .45 * smooth(60, 0, (piso - y) / k), 820); const m = curve([[-120, 72], [-118, 40], [-60, 34], [0, 40], [60, 34], [76, 40], [72, 71]].map(p => Q(...p)), false, 2); pieza(h, T, m, TINTE.mostaza, () => .9, 821);
  const a = curve([[-236, 74], [-242, 92], [-226, 104], [-170, 102], [-160, 88], [-168, 74]].map(p => Q(...p)), true, 2); pieza(h, T, a, TINTE.gris, (x, y) => .35, 822); for (const x of [-230, 58]) T([Q(x, 4), Q(x, -9)], { w: 6, p: 2.4, seed: 823 + x, wob: .2, tin: 1, tout: 1 });
}
export function regadera(h, M, T, k, P, t, Q) { // la planta en el piso y la regadera en la mano
  const a = echa(t), crece = 1 + .10 * smooth(2, 5.6, t % 9) * (1 - smooth(8.2, 9, t % 9)), px = 204, viento = .05 * Math.sin(t * 1.3), H = (x, y) => Q(px + x + (y - 50) * viento, 50 + (y - 50) * crece);
  T(curve([H(0, 50), H(-3, 86), H(2, 124)], false, 3), { w: 4, p: 2.2, seed: 830, wob: .4, tin: 1, tout: 2 });
  for (const [y, s, l] of [[70, -1, 46], [82, 1, 50], [102, -1, 40], [112, 1, 36]]) { const p = curve([H(0, y), H(s * l * .4, y + 20), H(s * l, y + 20), H(s * l * .7, y + 4)], true, 2); pieza(h, T, p, TINTE.verde, () => .95, 831 + y, { w: 3.2 }); }
  { const f = H(2, 134); for (let i = 0; i < 5; i++) { const g = i / 5 * 6.283 + .3, o = curve(ovalo(f[0] + Math.cos(g) * 11 * k, f[1] + Math.sin(g) * 11 * k, 9 * k, 9 * k, 10), true, 2); pieza(h, T, o, TINTE.coral, () => .9, 850 + i, { w: 2.6, p: 1.6 }); } pieza(h, T, curve(ovalo(f[0], f[1], 7 * k, 7 * k, 10), true, 2), TINTE.mostaza, () => 1.2, 856, { w: 2.6 }); }
  pieza(h, T, curve([[-34, 56], [-26, 2], [26, 2], [34, 56]].map(p => Q(px + p[0], p[1])), false, 2), TINTE.ocre, (x) => .7 + .4 * smooth(-20, 30, (x - Q(px, 0)[0]) / k), 860); T([Q(px - 38, 56), Q(px + 38, 56)], { w: 5, p: 2.4, seed: 861, wob: .4, tin: 1, tout: 1 });
  const m = M(P.aRx + 4, P.aRy + 6), g = .55 * a, c = Math.cos(g), s = Math.sin(g), R = (x, y) => [m[0] + (x * c - y * s) * k, m[1] + (x * s + y * c) * k];
  T(curve([R(-20, 2), R(-8, -26), R(26, -24), R(32, 8)], false, 2), { w: 4.4, p: 2.2, seed: 865, wob: .3, tin: 1, tout: 1 }); pieza(h, T, curve([R(40, 34), R(72, 2), R(80, 8), R(52, 46)], false, 1), TINTE.cielo, () => .7, 866); pieza(h, T, curve([R(-14, 4), R(-18, 50), R(48, 50), R(44, 4)], false, 1.5), TINTE.cielo, (x) => .6 + .4 * smooth(0, 50, (x - m[0]) / k), 867);
  if (a > .7) { const b = R(78, 4), fin = H(-14, 54); for (let i = 0; i < 6; i++) { const f = (t * 1.7 + i / 6) % 1, x = b[0] + (2 + 9 * (i % 3)) * k * (.4 + f), y = b[1] + (fin[1] - b[1]) * f * f + 6 * k; T([[x, y], [x + 1 * k, y + 10 * k]], { w: 4.8, p: 2.6, seed: 870 + i, wob: .1, tin: 1, tout: 2 }); } }
}
Object.assign(G, { calma, duerme, rasca, cafe, antifaz, cae, cama, sobresalto, estira, riega, vuelta, contento: t => { const p = G.cuenta(t); return { ...p, aLx: Math.max(-172, p.aLx), aRx: Math.min(172, p.aRx), dream: 0, zoom: 1, talk: 0, mo: .5 }; } });
