// Lo propio de esta app: el sillón, el café en el sillón y la cama que se tiende con él adentro. gestos.js es copia de Napodoro y no se toca.
// Las medidas de los muebles son las del cuerpo: 300 de ancho y 296 de alto. Q(x, y) va desde el medio, con el piso en 0.
/* global Lapiz, Personaje, Acciones */
import { taza, lecho } from './gestos.js';
const { hash, smooth, curve, lerp } = Lapiz, { ovalo, cerrar, C } = Acciones, G = Personaje.GESTOS, Z = .8, ASIENTO = 56;
export const pulso = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t)), guino = t => { const n = Math.floor(t / 3.7), q = t - n * 3.7 - hash(n + 5) * 2; return q > .8 && q < .96 ? 1 : 0; };
export const pieza = (h, T, p, col, f, sd, o) => { h.relleno(p, { tapa: 1, white: 1 }); h.relleno(p, { agua: col, f }); T(cerrar(p), { w: 4.4, p: 2.2, seed: sd, wob: .5, tin: 3, tout: 5, ...o }); };

export const hundido = t => ({ zoom: Z, hop: ASIENTO, sy: .95 + .014 * Math.sin(t * 1.5), gordo: .02, fy: .63, aLx: -176, aLy: 86, aLm: 18, aRx: 176, aRy: 86, aRm: 18, hoS: 134, hoX: 110, dedos: 1, mw: 15, mc: .45, blush: .85, lidL: Math.max(.30, guino(t)), lidR: Math.max(.34, guino(t)) });
const TANDA = 6.4;
export function sillon(t) { // sentado, sin hacer nada: mira a un lado, suspira o se hunde un poco más
  const n = Math.floor(t / TANDA), q = t % TANDA, k = hash(n * 13 + 4), s = hash(n * 3 + 1) > .5 ? 1 : -1, a = pulso(q, 2.4, 2.8, 4.4, 4.9), mira = k < .5 ? a : 0, sus = k >= .5 && k < .8 ? pulso(q, 2.4, 3, 3.2, 3.6) : 0, ex = k >= .5 && k < .8 ? pulso(q, 3.4, 3.7, 4.2, 5) : 0, pie = k >= .8 ? a * Math.max(0, Math.sin(q * 9)) : 0, b = hundido(t);
  return { ...b, sy: b.sy + .05 * sus - .05 * ex, gordo: b.gordo + .03 * ex, fx: 26 * mira * s, lx: 2 * mira * s, tilt: .03 * mira * s, mo: .22 * ex, mr: ex > .1 ? 1 : 0, cheek: .5 * sus, pie: 1.5 * pie, tuL: .05 * Math.sin(t * 1.1) - .15 * mira * s, tuD: .1 * ex };
}
sillon.activo = t => { const q = t % TANDA; return q > 2.2 && q < 5.2; };
function palmea(t) { // le da dos palmaditas al apoyabrazos, y te mira
  const q = t % 6.2, va = pulso(q, .5, .9, 2.5, 3), golpe = va * Math.abs(Math.sin((q - .8) * 5.2)), b = hundido(t), mira = pulso(q, .3, .7, 2, 2.4), contento = pulso(q, 2.3, 2.6, 4.4, 4.9);
  return { ...b, aRx: 176 + 10 * va, aRy: 90 + 48 * golpe, aRm: 18 + 10 * va, hoS: 134 + 6 * golpe, lean: .035 * va, fx: 28 * mira, lx: 1.7 * mira, ly: .7 * mira, lidL: contento > .5 ? 1 : b.lidL, lidR: contento > .5 ? 1 : b.lidR, arc: contento > .5 ? -1 : 1, mw: 15 + 4 * contento, mc: .5 + .2 * contento, blush: .85 + .2 * contento, tuD: -.12 * golpe };
}
palmea.activo = t => t % 6.2 < 5;
const alza = t => pulso(t % 9.4, .5, 1.1, 2.1, 2.7);
function brinda(t) { // levanta el café como quien brinda, y toma. La taza llega a la boca, no a los ojos: 29 de subida, y no más
  const a = alza(t), s = pulso(t % 9.4, 3.2, 3.9, 5.4, 6.1), ah = pulso(t % 9.4, 6.1, 6.4, 7.6, 8), b = hundido(t);
  return { ...b, sy: b.sy + .03 * a + .02 * ah, aLx: -44 - 132 * a, aLy: 88 + 29 * s - 2 * a, aLm: 34 - 16 * a, aRx: 44 + 158 * a, aRy: 88 + 29 * s + 78 * a, aRm: 34 - 10 * a, tilt: .05 * a, lean: .03 * a, fx: 10 * a, lx: a, dedos: .3 * a, lidL: s > .4 || ah > .5 ? 1 : a > .4 ? .12 : b.lidL, lidR: s > .4 || ah > .5 ? 1 : a > .4 ? .6 : b.lidR, arc: s > .4 ? 1 : -1, brow: a, browY: 5 * a, browT: -.2 * a, mw: 16 + 3 * a, mc: .6, mo: .22 * ah, cheek: .3 * s, blush: .85 + .2 * ah, tuD: .1 * s };
}
brinda.activo = t => { const q = t % 9.4; return q > .4 && q < 6.6; };
function zapatillas(t) { // estrena zapatillas, sentado: mueve los pies y se los mira
  const q = t % 7, m = pulso(q, .8, 1.2, 3.4, 3.8), b = hundido(t); return { ...b, tilt: .02 * m * Math.sin(q * 4), fy: b.fy - .02 * m, ly: 1.1 * m, lidL: Math.max(b.lidL, .34 * m), lidR: Math.max(b.lidR, .34 * m), mw: 16 + 3 * m, mc: .5 + .15 * m };
}
zapatillas.activo = t => t % 7 < 4;

// ---------- el sillón: el respaldo y el asiento van atrás de él; los apoyabrazos, entre el cuerpo y las manos ----------
const luz = (x0, x1) => x => .72 + .32 * smooth(x0, x1, x);
export function atras(h, Q, T) {
  const f = luz(Q(-200, 0)[0], Q(200, 0)[0]); for (const s of [-1, 1]) T([Q(s * 176, 12), Q(s * 180, -7)], { w: 9, p: 2.6, seed: 2000 + s, wob: .2, tin: 1, tout: 1 });
  pieza(h, T, curve([[-172, 30], [-182, 150], [-170, 252], [-118, 290], [0, 300], [118, 290], [170, 252], [182, 150], [172, 30]].map(p => Q(...p)), false, 3), C.verde, f, 2002);
  T(curve([[-150, 120], [-154, 200], [-140, 250], [-100, 270], [0, 277], [100, 270], [140, 250], [154, 200], [150, 120]].map(p => Q(...p)), false, 3), { w: 2.6, p: 1.1, seed: 2003, wob: .8, tin: 10, tout: 14, cortes: .3 });
  pieza(h, T, curve([[-152, 8], [-154, 40], [-146, 62], [-60, 68], [60, 68], [146, 62], [154, 40], [152, 8], [0, 4]].map(p => Q(...p)), true, 3), C.verde, x => f(x) + .12, 2004);
}
export function brazos(h, Q, T) {
  const f = luz(Q(-240, 0)[0], Q(240, 0)[0]); for (const s of [-1, 1]) {
    pieza(h, T, curve([[136, 8], [133, 70], [136, 104], [152, 126], [184, 134], [216, 126], [232, 102], [233, 60], [226, 8], [180, 3]].map(p => Q(s * p[0], p[1])), true, 3), C.verde, x => f(x) + .05, 2010 + s, { w: 4.6 });
    T(curve([[158, 98], [172, 112], [194, 112], [208, 96], [202, 80], [184, 76], [172, 86], [180, 96]].map(p => Q(s * p[0], p[1])), false, 2), { w: 2.8, p: 1.4, seed: 2014 + s, wob: .5, tin: 3, tout: 8 });
  }
}
function puestas(h, M, T, k, P, t) { // las zapatillas, de frente: la suela blanca y la punta de color
  const q = t % 7, m = pulso(q, .8, 1.2, 3.4, 3.8); for (const s of [-1, 1]) {
    const c = M(s * 58, 14), g = s * (.16 + .22 * m * Math.sin(q * 5.2)), A = (x, y) => [c[0] + (x * Math.cos(g) - y * Math.sin(g)) * k, c[1] + (x * Math.sin(g) + y * Math.cos(g)) * k], o = (rx, ry, y) => curve(ovalo(0, 0, rx, ry, 14).map(p => A(p[0], p[1] + y)), true, 2);
    pieza(h, T, o(35, 33, -5), C.coral, () => .95, 2020 + s); pieza(h, T, o(27, 24, 0), C.gris, () => .1, 2022 + s, { w: 3 }); for (const y of [-9, 0, 9]) T([A(-14, y), A(14, y)], { w: 2.6, p: 1.4, seed: 2030 + s * 5 + y, wob: .3, tin: 2, tout: 2 });
  }
}

// ---------- la cama se tiende sola, con él adentro ----------
const CAMA = .94, TAPA = [.7, 1.7], ASOMA = [3, 3.5];
function tiende(t) { // duerme destapado; la manta le pasa por arriba y queda la cama hecha, con un bulto; después asoma
  const b = G.encama(t), as = smooth(...ASOMA, t); return { ...b, zoom: CAMA, zz: t < .6 ? b.zz : 0, mo: 0, lidL: t < ASOMA[0] ? 1 : Math.max(.36, guino(t)), lidR: t < ASOMA[0] ? 1 : Math.max(.42, guino(t)), mw: 12, mc: .15, lx: 0, ly: -.3 * as };
}
tiende.activo = t => t < 4.4;
const BULTO = [[-272, 84], [-260, 186], [-238, 252], [-186, 296], [-110, 322], [-30, 335], [40, 322], [82, 276], [97, 186], [92, 62]], alto = x => { for (let i = 1; i < BULTO.length; i++) if (x <= BULTO[i][0] || i === BULTO.length - 1) { const [a, b] = [BULTO[i - 1], BULTO[i]]; return lerp(a[1], b[1], smooth(a[0] - 8, b[0] + 8, x)); } };
function manta(h, Q, k, t) { // lo que lo tapa: sube desde los pies hasta el mechón, y después baja hasta dejarle la cara afuera
  const x0 = lerp(lerp(96, -272, smooth(...TAPA, t)), -58, smooth(...ASOMA, t)); if (x0 > 88) return; h = h.plana || h; // sin girar con él
  const T = (p, o) => h.trazo(p, { ...o, w: o.w * .9 }), as = t - TAPA[1], sopla = 1 + .012 * Math.sin(t * 1.5) + (as > 0 ? .06 * Math.exp(-as * 4) * Math.cos(as * 14) : .05), Y = x => 70 + (alto(x) - 70) * sopla, X = [x0, ...BULTO.map(p => p[0]).filter(x => x > x0 + 12 && x < 90)];
  const cima = X.map(x => Q(x, Y(x))), borde = [[96, 190 * sopla], [98, 90], [94, 34], [40, 28], [-20, 34], [-90, 27], [-170, 34], [-240, 29]].filter(p => p[0] > x0 + 14), izq = [[x0 - 4, 31], [x0 - 9, lerp(31, Y(x0), .5)]], forma = curve(cima.concat(borde.map(p => Q(...p)), izq.map(p => Q(...p)), [cima[0]]), false, 3), cx = Q(0, 0)[0];
  h.relleno(forma, { tapa: 1, white: 1 }); h.relleno(forma, { agua: C.mostaza, f: x => .75 + .35 * smooth(-200, 110, (x - cx) / k) }); h.relleno(forma, { agua: C.ocre, f: x => { const u = ((x - cx) / k + 300) / 46 % 1; return .8 * smooth(.30, .37, u) * (1 - smooth(.58, .66, u)); } });
  const doblez = curve([[x0, Y(x0)], [x0 + 26, Y(x0 + 26) + 2], [x0 + 20, lerp(31, Y(x0), .5)], [x0 + 24, 31], [x0 - 4, 30], [x0 - 9, lerp(31, Y(x0), .5)], [x0, Y(x0)]].map(p => Q(...p)), false, 3); h.relleno(doblez, { tapa: 1, white: 1 }); h.relleno(doblez, { agua: C.cielo, f: () => .3 });
  T(forma, { w: 5, p: 2.3, seed: 2040, wob: .6, tin: 3, tout: 5 }); T(cerrar(doblez), { w: 3.6, p: 2, seed: 2041, wob: .5, tin: 3, tout: 4 });
}

export const GESTOS = { sillon, palmea, brinda, zapatillas, tiende }; Object.assign(G, GESTOS);
export const POSES = { sillon: ['sillon', 1], palmea: ['palmea', 1.2], brinda: ['brinda', 1.5], zapatillas: ['zapatillas', 2], tiende: ['tiende', 5] };
export const MAS = {}; // lo que se suma desde afuera: reacciones.js
export const sentado = p => p in MAS || (p in POSES && p !== 'tiende'); // comparten el sillón: de una a otra se pasa sin corte
export function conMuebles(e, p, t) {
  if (MAS[p]) return MAS[p](e, t);
  const cafe = (h, M, T, k, P, delante) => { const a = Math.max(0, Math.min(1, (P.aRx - 44) / 158)); if (a > .06 !== delante) return; const m = Personaje.mano(P, 1), x = m[0] - lerp(44, 25, a), y = m[1] + 9 * a; taza(h, M, T, k, { aLx: x, aRx: x, aLy: y, aRy: y }, t); };
  if (sentado(p)) { const Q = (x, y) => [e.cx + x * e.k * Z, e.base - y * e.k * Z]; e.fondo = (h, _, T) => atras(h, Q, T);
    e.encima = (h, M, T, k, P) => { if (p === 'zapatillas') puestas(h, M, T, k, P, t); brazos(h, Q, T); if (p === 'brinda') cafe(h, M, T, k, P, false); }; if (p === 'brinda') e.delante = (h, M, T, k, P) => cafe(h, M, T, k, P, true); } // la taza va con la mano derecha: entre las dos manos la tapan un poco; al brindar la otra la suelta y va por delante. Se mira dónde está el brazo de verdad, que llega un poco después que alza()
  if (p === 'tiende') { const z = e.k * CAMA; e.cx += 82 * z; const Q = (x, y) => [e.cx + x * z, e.base - y * z]; e.fondo = (h, q, T, k) => lecho(h, q, T, k, 1); e.delante = h => manta(h, Q, z, t); }
  return e;
}
