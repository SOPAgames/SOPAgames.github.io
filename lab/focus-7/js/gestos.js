// Los gestos propios de la app, sumados a los de arte/personaje.js. Cada uno es una función del tiempo; el actor suaviza el paso de uno a otro.
// Los que se mueven solo cada tanto llevan ".activo": ahí se dibuja más seguido, y el resto del tiempo se cuida la batería.
/* global Lapiz, Personaje */
const { hash, smooth, curve } = Lapiz, G = Personaje.GESTOS, brazos = { aLx: -128, aLy: 72, aLm: 26, aRx: 128, aRy: 72, aRm: 26, hoS: 140, hoX: 108 };
const menosMovimiento = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const pulso = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));
const guino = t => { const n = Math.floor(t / 3.7), q = t - n * 3.7 - hash(n + 5) * 2; return (q > .8 && q < .96) || (hash(n) > .7 && q > 1.12 && q < 1.26) ? 1 : 0; };
const cada = (t, largo, dura, sd) => { const n = Math.floor(t / largo), q = t - n * largo - hash(n * 7 + sd) * (largo - dura); return { n, q: q > 0 && q < dura && !menosMovimiento?.matches ? q : -1, azar: hash(n * 13 + sd + 1) }; }; // algo que pasa una vez en cada tanda, en un momento cualquiera

function calma(t) { // sin arrancar: espera, y cada tanto mira a un lado, para arriba, ladea la cabeza o da un saltito
  const e = cada(t, 5.2, 2.6, 3), a = e.q < 0 ? 0 : pulso(e.q, 0, .3, 1.7, 2.1), k = e.azar, lado = hash(e.n * 3) > .5 ? 1 : -1, mira = k < .5 ? a : 0, arriba = k >= .5 && k < .65 ? a : 0, ladea = k >= .65 && k < .82 ? a : 0, salto = k >= .82 && e.q > 0 && e.q < .9 ? e.q / .9 : 0;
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
Object.assign(G, { calma, duerme, rasca, cafe, contento: t => { const p = G.cuenta(t); return { ...p, aLx: Math.max(-172, p.aLx), aRx: Math.min(172, p.aRx), dream: 0, zoom: 1, talk: 0, mo: .5 }; } });
