/* Cosas sueltas para las escenas de los sueños: un árbol, un farol, una ola. Van sobre el papel, sin paisaje pintado.
   Los objetos no saben de la acción: cada uno se apoya en (x, y) y se puede poner en cualquier escena.
   ESCENAS dice qué cosas pasan en cada acción de acciones.js. Un plano se pinta una vez, se repite cada "per" y corre a "v" px por segundo. */
(function (root) {
'use strict';
const nodo = typeof module !== 'undefined' && module.exports, L = nodo ? require('./lapiz.js') : root.Lapiz, A = nodo ? require('./acciones.js') : root.Acciones;
const { noise, hash, lerp, smooth, curve } = L, { C, vivo, ovalo, cerrar, lavado, corte, PASO, BICI, MAR, camino, ola } = A, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
const linea = (h, p, o) => h.trazo(vivo(p, (o.seed || 1) + 300, .8, 50), Object.assign({ wob: .5, tin: 4, tout: 8, w: 3, p: 1.8 }, o));
const pinta = (h, p, col, d, o) => { h.relleno(p, { tapa: 1, white: 1 }); lavado(h, p, col, d); linea(h, cerrar(p), Object.assign({ tin: 1, tout: 2 }, o)); };
function copa(x, y, rx, ry, n, sd) { const p = []; for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) { const f = j / 7, a = (i + f) / n * TAU + sd, r = .80 + .22 * Math.pow(sin(f * Math.PI), .6) * (.75 + .5 * hash(sd * 3 + i)); p.push([x + cos(a) * rx * r, y + sin(a) * ry * r]); } p.push(p[0].slice()); return p; }

const COSAS = {
  arbol(h, x, y, e, sd) { const r = 46 * e, t = [[x - 7 * e, y], [x - 5 * e, y - 62 * e], [x + 5 * e, y - 62 * e], [x + 8 * e, y]]; h.relleno(t, { tapa: 1, white: 1 }); lavado(h, t, C.tronco, .95); linea(h, [t[0], t[1]], { seed: sd }); linea(h, [t[3], t[2]], { seed: sd + 1 });
    const cy = y - 62 * e - r * .62, c = copa(x, cy, r, r * .94, 9, sd); h.relleno(c, { tapa: 1, white: 1 }); lavado(h, c, sd % 2 ? C.verde : C.bosque, (a, b) => .55 + .5 * smooth(-.5, 1, ((a - x) * .5 + (b - cy) * .8) / r), .12, sd); linea(h, c, { w: 3.3, p: 2, seed: sd + 2, cortes: .12 }); linea(h, curve([[x - r * .3, cy + r * .1], [x - r * .1, cy + r * .28], [x + r * .16, cy + r * .2]], false, 2), { w: 2.2, p: 1, seed: sd + 3 }); },
  pino(h, x, y, e, sd) { const t = [[x - 5 * e, y], [x - 4 * e, y - 24 * e], [x + 4 * e, y - 24 * e], [x + 6 * e, y]]; h.relleno(t, { tapa: 1, white: 1 }); lavado(h, t, C.tronco, .95); linea(h, [t[0], t[1]], { seed: sd }); linea(h, [t[3], t[2]], { seed: sd + 1 });
    for (let i = 0; i < 3; i++) { const w = (44 - i * 11) * e, b = y - (20 + i * 38) * e, a = b - 58 * e, c = curve([[x, a], [x + w * .5, b - 22 * e], [x + w, b], [x + w * .3, b + 5 * e], [x - w * .3, b + 5 * e], [x - w, b], [x - w * .5, b - 22 * e], [x, a]], false, 2); h.relleno(c, { tapa: 1, white: 1 }); lavado(h, c, C.pino, (p, q) => .7 + .45 * smooth(-w, w, p - x)); linea(h, c, { w: 3.2, p: 1.9, seed: sd + 3 + i, tin: 1, tout: 2 }); } },
  farol(h, x, y, e, sd) { linea(h, [[x, y], [x, y - 118 * e]], { w: 5, p: 2.3, seed: sd, tin: 1, tout: 1 }); linea(h, [[x - 11 * e, y], [x + 11 * e, y]], { w: 5, p: 2.2, seed: sd + 1, tin: 1, tout: 1 });
    const Y = y - 118 * e, v = [[x - 9 * e, Y], [x - 14 * e, Y - 30 * e], [x + 14 * e, Y - 30 * e], [x + 9 * e, Y]]; h.relleno(ovalo(x, Y - 15 * e, 44 * e, 44 * e, 20), { agua: C.mostaza, f: (a, b) => .8 * Math.max(0, 1 - Math.hypot(a - x, b - Y + 15 * e) / (44 * e)) }); pinta(h, v, C.mostaza, 1.3, { seed: sd + 2 }); pinta(h, [[x - 18 * e, Y - 30 * e], [x - 6 * e, Y - 42 * e], [x + 6 * e, Y - 42 * e], [x + 18 * e, Y - 30 * e]], C.gris, 1.6, { seed: sd + 3 }); },
  nube(h, x, y, e, sd) { const c = copa(x, y, 44 * e, 19 * e, 9, sd); h.relleno(c, { tapa: 1, white: 1 }); h.relleno(c, { agua: C.gris, f: (a, b) => .35 * smooth(-.2, 1, (b - y) / (19 * e)) }); linea(h, c, { w: 2.6, p: 1.4, seed: sd, cortes: .2 }); },
  pasto(h, x, y, e, sd) { for (let i = 0; i < 5; i++) { const u = (i / 4 - .5) * 2, a = 13 * e * (.7 + .5 * hash(sd * 11 + i)); linea(h, curve([[x + u * 7, y], [x + u * 7 + u * a * .25, y - a * .6], [x + u * 7 + u * a * .7 + a * .12, y - a]], false, 2), { w: 2.4, p: 1.4, seed: sd * 3 + i, tin: 1, tout: a * .6, wob: .3 }); } },
  piedra(h, x, y, e, sd) { pinta(h, curve([[x - 9 * e, y], [x - 6 * e, y - 7 * e], [x + 2 * e, y - 9 * e], [x + 9 * e, y - 3 * e], [x + 10 * e, y]], false, 2), C.gris, .8, { w: 2.6, seed: sd }); },
  flor(h, x, y, e, sd) { linea(h, [[x - 1, y], [x, y - 14 * e]], { w: 2.2, p: 1.4, seed: sd, tin: 1, tout: 1 }); const Y = y - 16 * e, col = [C.coral, C.mostaza, C.indigo][sd % 3]; for (let j = 0; j < 5; j++) { const a = j / 5 * TAU + sd, o = ovalo(x + cos(a) * 4.4 * e, Y + sin(a) * 4.4 * e, 3.8 * e, 3.8 * e, 8); h.relleno(o, { tapa: 1, white: 1 }); lavado(h, o, col, .9); linea(h, cerrar(o), { w: 1.7, p: 1, seed: sd + j, wob: .2, tin: 1, tout: 1 }); } const o = ovalo(x, Y, 2.6 * e, 2.6 * e, 8); h.relleno(o, { tapa: 1, white: 1 }); lavado(h, o, C.ocre, 1.4); },
  hongo(h, x, y, e, sd) { pinta(h, curve([[x - 5 * e, y - 12 * e], [x - 6 * e, y], [x + 6 * e, y], [x + 5 * e, y - 12 * e]], false, 2), C.arena, .5, { w: 2.6, seed: sd }); const g = curve([[x - 16 * e, y - 11 * e], [x - 11 * e, y - 24 * e], [x, y - 29 * e], [x + 11 * e, y - 24 * e], [x + 16 * e, y - 11 * e], [x, y - 8 * e]], true, 2); pinta(h, g, C.rojo, .9, { w: 3, p: 1.9, seed: sd + 1 }); for (const [a, b, r] of [[-6, -18, 2.6], [4, -21, 3], [9, -14, 1.9]]) h.relleno(ovalo(x + a * e, y + b * e, r * e, r * e, 8), { tapa: 1, white: 1 }); },
  velero(h, x, y, e, sd) { const m = (a, b) => [x + a * e, y + b * e]; for (const [z, col] of [[[m(1, -12), m(1, -62), m(26, -13)], C.arena], [[m(-3, -12), m(-3, -52), m(-21, -13)], C.mostaza], [curve([m(-25, -8), m(-17, 5), m(17, 5), m(27, -9)], false, 2), C.coral]]) pinta(h, z, col, .9, { w: 2.7, p: 1.7, seed: sd++ }); }
};
// Pisos: una línea de lápiz, no un suelo pintado. El de la bici sigue la misma forma que las ruedas
const franja = (per, y, paso) => { const p = []; for (let x = -12; x <= per + 12; x += paso || 6) p.push([x, y(x)]); return p; };
const PISOS = {
  camino(h, per, y0) { linea(h, franja(per, x => y0 - camino(x / BICI.k) * BICI.k + 1, 3), { w: 3, p: 1.9, seed: 2, wob: .3, cortes: .12 }); },
  tierra(h, per, y0) { linea(h, franja(per, x => y0 + 5 + 2 * sin(x / per * TAU * 3)), { w: 3, p: 1.7, seed: 3, cortes: .3 }); },
  agua(h, per, y0, f) { // de la cintura para abajo lo tapa el agua, que se pierde hacia abajo
    const sup = x => y0 - ola(x - (f ? 14 : 0)) * (f ? .92 : 1) + (f ? -13 : 2.6 * Math.abs(sin(x / per * Math.PI * 14))), p = franja(per, sup, 4), hondo = f ? 60 : 104, z = p.concat([[per + 12, y0 + hondo], [-12, y0 + hondo]]); h.relleno(z, { tapa: 1, white: 1 });
    lavado(h, z, C.mar, (x, y) => (f ? .45 : .30) + .75 * smooth(5, 44, y - sup(x))); linea(h, p, { w: f ? 2.6 : 3.6, p: f ? 1.4 : 2.1, seed: f ? 4 : 1, cortes: .14, wob: .4 });
    if (!f) for (let i = 0; i < 16; i++) { const x = (i + hash(i)) / 16 * per, q = 22 + 52 * hash(i * 7 + 1); if (x > 26 && x < per - 26) linea(h, curve([[x - 14, sup(x) + q + 1], [x, sup(x) + q - 4], [x + 14, sup(x) + q + 1]], false, 2), { w: 2.4, p: 1.3, seed: i + 60, tin: 3, tout: 7 }); }
  }
};
// Lo que está plantado en el piso corre a la velocidad del piso: si no, parece que patina. Más lento va solo lo que está lejos
const b = BICI.v * BICI.k, v = PASO.v, m = -MAR.v;
const ESCENAS = { // ventana: qué franja de la escena se ve. cosas: [cuál, x, y, tamaño]
  bici: { ventana: [166, 446], ancho: 262, planos: [
    { per: 980, y: 166, h: 90, v: b * .1, cosas: [['nube', 250, 22, .9], ['nube', 740, 20, .75]] },
    { per: BICI.largo * BICI.k * 2, y: 206, h: 220, v: b, cosas: [['arbol', 130, 1.05], ['farol', 430, 1.1], ['arbol', 690, .8], ['farol', 960, 1.1], ['arbol', 1190, .95]].map(([c, x, e]) => [c, x, 219 - camino(x / BICI.k) * BICI.k, e]) },
    { per: BICI.largo * BICI.k, y: 372, h: 76, v: b, piso: ['camino', 52], cosas: [['pasto', 60, 50, 1], ['piedra', 210, 60, 1], ['flor', 300, 66, 1], ['pasto', 470, 60, 1.1], ['flor', 560, 52, .9]] }] },
  bosque: { ventana: [78, 456], ancho: 262, planos: [ // árboles bastante más altos que él, y el piso más arriba que sus pies: si no, pisaba los hongos
    { per: 960, y: 32, h: 386, v, cosas: [['pino', 130, 377, 2.15], ['arbol', 420, 377, 2.25], ['pino', 640, 377, 1.7], ['arbol', 850, 377, 1.75]] },
    { per: 780, y: 354, h: 72, v, piso: ['tierra', 48], cosas: [['hongo', 120, 54, 1.1], ['pasto', 210, 52, 1.1], ['flor', 330, 62, 1.1], ['piedra', 440, 56, 1.1], ['pasto', 560, 52, 1.2], ['hongo', 660, 60, .8]] }] },
  mar: { ventana: [176, 466], ancho: 262, planos: [
    { per: 900, y: 176, h: 80, v: 5, cosas: [['nube', 330, 36, 1], ['nube', 760, 44, .8]] },
    { per: 700, y: 256, h: 110, v: m * .5, cosas: [['velero', 60, 96, 1]] },
    { per: MAR.per, y: 336, h: 124, v: m, piso: ['agua', 56, 1], cosas: [] },
    { per: MAR.per, y: 336, h: 164, v: m, piso: ['agua', 58, 0], cosas: [], delante: 1 }] }
};
function plano(h, p) { if (p.piso) PISOS[p.piso[0]](h, p.per, p.piso[1], p.piso[2]); p.cosas.forEach(([c, x, y, e], i) => { for (const d of [-p.per, 0, p.per]) if (x + d > -120 && x + d < p.per + 120) COSAS[c](h, x + d, y, e, 40 + i * 13); }); }
const api = { COSAS, PISOS, ESCENAS, plano };
if (nodo) module.exports = api; else root.Objetos = api;
})(this);
