// Lo que comparten las escenas de "Los intentos": la calle, el sillón, y él sentado y de frente.
// El mundo se mide en px, con el sillón en x = 0 y el piso en y = PISO; para arriba, y baja. Todo sale de t: sin cuadros guardados.
// Una escena exporta: DURA y FRASE; NUBE, de dónde sale lo que piensa al final (x, altura); camara(t), con x (el medio de lo que se ve), w (cuánto entra a lo ancho) e y (cuánto subió); y dibujar(hoja, t, x0, visto).
// Si dibuja más arriba que la hoja, ARRIBA dice cuánto; si lo que se mueve es angosto, LARGO evita gastar una hoja ancha.
/* global Lapiz, Personaje, Acciones, Objetos */
import { conMuebles } from './app/js/sillon.js';
const { smooth, curve, lerp } = Lapiz, { C, cerrar, lavado, lapiz } = Acciones, { COSAS } = Objetos, G = Personaje.GESTOS, sin = Math.sin, cos = Math.cos;
export const k = .6, ALTO = 380, PISO = 304; // k: el tamaño del cuerpo
export const FONDO = PISO - 14, CORDON = PISO + 24, CALLE = PISO + 52, BANCO = 540, POSTE = 676, ESQUINA = 712;
export const tramo = (t, ...z) => { for (let i = 2; i < z.length; i += 2) if (t < z[i]) return lerp(z[i - 1], z[i + 1], smooth(z[i - 2], z[i], t)); return z[z.length - 1]; }; // segundo, valor, segundo, valor...
export const pulso = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t)), rebote = (t, a) => t < a ? 0 : Math.exp(-(t - a) * 6) * cos((t - a) * 17);

// ---------- lo que está quieto: se pinta una vez ----------
export const mueble = (h, p, col, d, o) => { h.relleno(p, { tapa: 1, white: 1 }); lavado(h, p, col, d); h.trazo(cerrar(p), { w: 3.1, p: 2, wob: .5, tin: 1, tout: 2, ...o }); };
function banco(h, x, y) { // largo: apoya los brazos en el respaldo, como en su sillón
  const m = (a, b) => [x + a, y - b], tabla = (b, c, s) => mueble(h, [m(-122, b), m(-121, c), m(121, c + 1), m(122, b)], C.tronco, 1, { seed: s, w: 3.4 });
  for (const s of [-1, 1]) { h.trazo([m(s * 92, -4), m(s * 90, 30)], { w: 7, p: 2.4, seed: 700 + s, wob: .3, tin: 1, tout: 1 }); h.trazo([m(s * 80, 26), m(s * 84, 92)], { w: 5, p: 2.2, seed: 703 + s, wob: .3, tin: 1, tout: 1 }); h.trazo([m(s * 92 - 9, -4), m(s * 92 + 9, -4)], { w: 5, p: 2.2, seed: 706 + s, wob: .2, tin: 1, tout: 1 }); }
  tabla(74, 90, 710); tabla(52, 68, 713); tabla(24, 36, 716);
}
function poste(h, x, y) { // el cartel de la esquina: dos chapas cruzadas, con renglones en vez de nombres
  h.trazo([[x, y], [x, y - 186]], { w: 6, p: 2.4, seed: 720, wob: .4, tin: 1, tout: 1 }); h.trazo([[x - 10, y], [x + 10, y]], { w: 6, p: 2.2, seed: 721, wob: .2, tin: 1, tout: 1 });
  for (const [a, b, c, s, col] of [[-62, 34, 160, 6, C.verde], [-22, 58, 134, -7, C.cielo]]) { const m = (u, w) => [x + u, y - c - w - u * s / 60]; mueble(h, [m(a, -10), m(a, 11), m(b, 11), m(b, -10)], col, 1, { seed: 723 + s }); h.trazo([m(a + 12, 1), m(b - 14, 1)], { w: 3.2, p: 1.5, seed: 733 + s, wob: .9, cortes: .3, tin: 1, tout: 3 }); }
}
const DOBLA = [[ESQUINA - 46, CORDON], [ESQUINA - 12, CORDON - 4], [ESQUINA + 8, CORDON - 20], [ESQUINA + 20, FONDO - 4]];
function vereda(h, x0) { // una línea atrás y el cordón adelante, que en la esquina dobla; después, la senda para cruzar
  const X = p => [p[0] - x0, p[1]], raya = (p, o) => h.trazo(p.map(X), { wob: .5, tin: 6, tout: 8, ...o }), recta = (y, a, b, f) => { const p = []; for (let x = a; x <= b; x += 12) p.push([x, y + 1.3 * sin(x * .021 + f)]); return p; };
  raya(recta(FONDO, -800, ESQUINA + 20, 0), { w: 3, p: 1.6, seed: 740, cortes: .26 });
  for (const d of [0, 9]) raya(recta(CORDON + d, -800, ESQUINA - 46, 1).concat(curve(DOBLA.map(p => [p[0] + d * .7, p[1] + d * (p[1] < CORDON - 8 ? .2 : 1)]), false, 3)), { w: d ? 2.4 : 3.2, p: d ? 1.2 : 1.9, seed: 742 + d, cortes: .1 });
  for (let i = 0; i < 4; i++) { const x = ESQUINA + 44 + i * 40, z = [[x + 12, FONDO + 6], [x + 32, FONDO + 6], [x + 14, CALLE - 4], [x - 10, CALLE - 4]].map(X); h.relleno(z, { white: .9 }); h.relleno(z, { agua: C.gris, f: () => .16 }); h.trazo(cerrar(z), { w: 2.2, p: 1.1, seed: 750 + i, wob: .6, tin: 1, tout: 2 }); }
}
export const QUIETO = [-790, 1010]; // de dónde a dónde hay cosas
export function fijo(h, x0) {
  vereda(h, x0); const pon = (c, x, y, e, sd) => COSAS[c](h, x - x0, y, e, sd);
  pon('pino', -262, FONDO, 1.25, 31); pon('arbol', 236, FONDO, 1.45, 44); pon('farol', 372, FONDO, 1.42, 61); pon('pasto', 176, FONDO, 1, 5); pon('pasto', 300, FONDO + 1, 1.1, 7); pon('flor', 412, FONDO + 2, 1, 9); pon('piedra', -190, FONDO, 1.1, 12);
  pon('pino', 930, FONDO, 1.15, 35); banco(h, BANCO - x0, PISO - 2); poste(h, POSTE - x0, FONDO + 3);
}
export const NUBES = [[-190, 330, .9, 21], [150, 285, .75, 25], [330, 420, 1, 28], [-60, 520, .8, 31], [240, 610, .85, 33], [470, 300, .8, 36]], LEJOS = .3, SUBEN = .8; // x y altura desde el piso; corren a menos de un tercio, porque están lejos
export const nube = (h, x, y, [, , e, s]) => COSAS.nube(h, x, y, e, s);

// ---------- él ----------
const ANCHO = h => 120 - (h - 228) * .92; // medio cuerpo a la altura de la frente
export const piel = M => (a, y) => M(ANCHO(y) * sin(a) * .97, y); // un punto de la frente, por ángulo y altura
export const sentado = (t, fin = 0) => { const q = Math.max(0, t - fin), b = G.sillon(q); return { ...b, sy: b.sy - .014 * sin(q * 1.5) + .014 * sin(t * 1.5), lidL: q ? b.lidL : .30, lidR: q ? b.lidR : .34 }; }; // la pose de la app. Los gestos sueltos (mira, suspira) vuelven cuando la escena terminó
export const pestaneo = (t, ...a) => a.some(x => t > x && t < x + .13) ? 1 : 0;
export function deFrente(ho, t, x0, P, o = {}) { // el cuerpo de la app. P: lo que cambia de la pose sentado
  const p = { ...Personaje.BASE, ...P, zoom: o.z || 1 }, X = (o.x || 0) - x0, e = { cx: X, base: o.base || PISO, k, fondo: o.fondo, delante: o.delante, encima: (h, M, T, kk, q) => o.encima?.(h, M, T, kk, q) };
  Personaje.dibujar(ho, p, e, t, 'sillon', 99);
}
export function silla(ho, x0, sube = 0) { const e = conMuebles({ cx: -x0, base: PISO - sube, k: k / .8 }, 'sillon', 0); return e; }
export const suelta = (ho, e, t) => { Acciones.version(ho); const T = lapiz(ho, .69); e.fondo(ho, null, T); return () => e.encima(ho, null, T, k, null); };
export const corrida = (h, dy) => dy ? { plana: h.plana, get variant() { return h.variant; }, get vida() { return h.vida; }, trazo: (p, o) => h.trazo(p.map(z => [z[0], z[1] + dy]), o), relleno: (p, o) => h.relleno(p.map(z => [z[0], z[1] + dy]), o && o.f ? { ...o, f: (x, y) => o.f(x, y - dy) } : o) } : h; // la misma hoja, corrida: para lo que pasa más arriba de la calle
export const REPOSO = { DURA: 1e9, FRASE: '', NUBE: [2, 262], camara: () => ({ x: 6, w: 326 }), dibujar(ho, t, x0) { const e = silla(ho, x0); deFrente(ho, t, x0, sentado(t), { fondo: (h, _, T) => e.fondo(h, _, T), encima: (h, M, T, q, p) => e.encima(h, M, T, q, p) }); } }; // antes de elegir una escena
