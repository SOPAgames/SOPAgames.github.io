// Lo propio de esta app: él parado, con su carrito de súper. gestos.js es copia de Napodoro y no se toca.
// El carrito se llena con los días del mes, nunca con lo que la persona gasta: no es un reto. En cada apertura cae algo que la vez anterior no estaba.
// Medidas de la escena: 430 de ancho y 350 de alto, desde el medio, con el piso en 0. Las de él son las del cuerpo, 300 x 296, achicadas por Z.
/* global Lapiz, Personaje, Acciones */
import { taza } from './gestos.js';
const { hash, smooth, curve, lerp, clamp } = Lapiz, { ovalo, cerrar, C } = Acciones, G = Personaje.GESTOS, TAU = Math.PI * 2; export const Z = .72, LUGAR = -104;
const ROSA = [246, 150, 172], TERRACOTA = [222, 132, 96], METAL = [150, 164, 196], CREMA = [250, 226, 168];
const pulso = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t)), guino = t => { const n = Math.floor(t / 3.7), q = t - n * 3.7 - hash(n + 5) * 2; return q > .8 && q < .96 ? 1 : 0; };
const pieza = (h, T, p, col, f, sd, o) => { h.relleno(p, { tapa: 1, white: 1 }); if (col) h.relleno(p, { agua: col, f }); T(cerrar(p), { w: 4, p: 2.2, seed: sd, wob: .45, tin: 3, tout: 5, ...o }); };

// ---------- cuánto lleva ----------
export const TOPE = 7; // de ocho: así lo que cae siempre es algo que la vez anterior no estaba
let cuantas = 3, vez = 0, desde = 0; const CAE = .55, ASIENTA = 1.5;
export const cuantos = (dia, largo) => 1 + Math.round((dia - 1) / (largo - 1) * (TOPE - 1));
export function cargar(n, v) { cuantas = n; vez = v; }
export function estrenar() { desde = performance.now() + 900; }
const caida = () => desde ? (performance.now() - desde) / 1000 : 99; // segundos desde que empieza a caer lo nuevo
export const cayendo = () => { const c = caida(); return c > -.1 && c < ASIENTA; };
export const faltaCaer = () => desde ? Math.max(0, ASIENTA - caida()) : 0; // cuánto falta para que lo nuevo quede quieto
const golpe = () => { const c = caida() - CAE; return c > 0 && c < 1.2 ? Math.exp(-c * 5) * Math.cos(c * 17) : 0; };

// ---------- él ----------
const TANDA = 6.8, empuje = t => { const q = t % TANDA; return q < 2 ? 0 : smooth(2, 3.3, q) - smooth(4.1, 5.8, q); }, rodando = t => { const q = t % TANDA; return pulso(q, 1.95, 2.2, 3.2, 3.5) + .7 * pulso(q, 4.1, 4.4, 5.5, 5.9); };
const parado = t => { // la mano derecha en la manija
  const e = empuje(t), va = rodando(t), c = caida(), arriba = c > -.5 && c < CAE ? 1 : 0, paso = va * Math.sin(t * 9), lean = .035 * va + .02 * e;
  return { zoom: Z, dx: LUGAR / Z + 11 * e, sy: 1 + .012 * Math.sin(t * 1.7) - .02 * va, lean, hop: 2.2 * Math.abs(paso), pie: Math.max(0, paso), fy: .645, fx: 22, lx: 1.7, ly: .1 - 1.3 * arriba,
    aLx: -132, aLy: 80 + 4 * paso, aLm: 28, aRx: 172 - 135 * lean, aRy: 168, aRm: 18, hoS: 138, hoX: 108, dedos: 1, mw: 15, mc: .45, blush: .85, brow: .9 * arriba, browY: 5 * arriba, lidL: Math.max(arriba ? 0 : .30, guino(t)), lidR: Math.max(arriba ? 0 : .34, guino(t)), tuL: -.12 * va + .05 * Math.sin(t * 1.1) };
};
function carrito(t) { // empuja un poco, la rueda se le va, lo trae de vuelta y la mira
  const q = t % TANDA, n = Math.floor(t / TANDA), b = parado(t), rueda = pulso(q, 3, 3.3, 4, 4.3), aVos = pulso(q, 5.9, 6.1, 6.6, 6.8) * (hash(n * 7 + 3) > .4 ? 1 : 0);
  return { ...b, ly: b.ly + 1.5 * rueda, fy: b.fy - .012 * rueda, mc: b.mc - .4 * rueda, fx: b.fx - 20 * aVos, lx: b.lx - 1.6 * aVos };
}
carrito.activo = t => { const q = t % TANDA; return q > 1.8 && q < 6; };
function palmea(t) { // le da dos palmaditas a la manija, y te mira
  const q = t % 6.8, va = pulso(q, .5, .9, 2.5, 3), g = va * Math.abs(Math.sin((q - .8) * 5.2)), b = { ...parado(0), sy: 1 + .012 * Math.sin(t * 1.7) }, mira = pulso(q, .2, .6, 4.6, 5.2), contento = pulso(q, 2.3, 2.6, 4.2, 4.7);
  return { ...b, aRy: b.aRy + 40 * g, hoS: 138 + 6 * g, lean: b.lean + .02 * va, fx: b.fx - 14 * mira, lx: b.lx - 1.5 * mira, lidL: contento > .5 ? 1 : Math.max(.3, guino(t)), lidR: contento > .5 ? 1 : Math.max(.34, guino(t)), arc: contento > .5 ? -1 : 1, mw: 15 + 4 * contento, mc: .5 + .2 * contento, blush: .85 + .2 * contento, tuD: -.12 * g };
}
palmea.activo = t => t % 6.8 < 5;
const alza = t => pulso(t % 9.4, .5, 1.1, 2.1, 2.7);
function brinda(t) { // una mano en el carrito, y con la otra levanta el café y toma
  const a = alza(t), s = pulso(t % 9.4, 3.2, 3.9, 5.4, 6.1), ah = pulso(t % 9.4, 6.1, 6.4, 7.6, 8), b = { ...parado(0), sy: 1 + .012 * Math.sin(t * 1.7) }, cierra = s > .4 || ah > .5;
  return { ...b, sy: b.sy + .03 * a + .02 * ah, aLx: lerp(-62 - 96 * a, -16, s), aLy: 96 + 106 * a + 15 * s, aLm: 30 - 20 * a, tilt: -.04 * a, fx: b.fx - 24 * a - 18 * s, lx: b.lx - 2 * a, lidL: cierra ? 1 : a > .4 ? .5 : Math.max(.3, guino(t)), lidR: cierra ? 1 : a > .4 ? .12 : Math.max(.34, guino(t)), arc: s > .4 ? 1 : -1, brow: a, browY: 5 * a, browT: -.2 * a, mw: 16 + 3 * a, mc: .6, mo: .22 * ah, cheek: .3 * s, blush: .85 + .2 * ah, tuD: .1 * s };
}
brinda.activo = t => { const q = t % 9.4; return q > .4 && q < 6.6; };
function zapatillas(t) { // estrena zapatillas: mueve la punta y se las mira
  const q = t % 7, m = pulso(q, .8, 1.2, 3.4, 3.8), b = { ...parado(0), sy: 1 + .012 * Math.sin(t * 1.7) }; return { ...b, pies: 0, fx: b.fx - 16 * m, fy: b.fy - .02 * m, ly: 1.3 * m, lx: b.lx - 1.4 * m, tilt: .02 * m * Math.sin(q * 4), lidL: Math.max(.34, guino(t)), lidR: Math.max(.36, guino(t)), mw: 16 + 3 * m, mc: .5 + .15 * m };
}
zapatillas.activo = t => t % 7 < 4;
function puestas(h, M, T, k, t) { // de punta, mirando apenas para el carrito
  const q = t % 7, m = pulso(q, .8, 1.2, 3.4, 3.8), z = k; for (const s of [-1, 1]) {
    const g = -m * .32 * Math.max(0, Math.sin(q * 5.2 + (s < 0 ? 1.6 : 0))), c = M(s * 60 + 4, 0), A = (x, y) => { const X = x + 30, a = X * Math.cos(g) + y * Math.sin(g), b = -X * Math.sin(g) + y * Math.cos(g); return [c[0] + (a - 30) * z, c[1] - (b - 6) * z]; };
    pieza(h, T, curve([[-36, 6], [-37, 30], [-22, 38], [0, 33], [22, 28], [42, 18], [44, 5], [0, 3]].map(p => A(...p)), true, 3), C.coral, () => .95, 2020 + s);
    pieza(h, T, curve([[-38, 7], [0, 8], [45, 8], [46, -4], [0, -6], [-38, -4]].map(p => A(...p)), true, 3), null, null, 2022 + s, { w: 3.2 }); for (const x of [-6, 6]) T([A(x, 34 - x * .3), A(x + 9, 22)], { w: 2.8, p: 1.5, seed: 2030 + s * 5 + x, wob: .3, tin: 2, tout: 2 });
  }
}

// ---------- lo que lleva: cada cosa tiene su lugar, y se dibuja desde donde se apoya, para arriba ----------
const trazo = (T, R, p, sd, o) => T(curve(p.map(q => R(...q)), false, 2), { w: 3, p: 1.7, seed: sd, wob: .4, tin: 3, tout: 5, ...o }), forma = (R, p) => curve(p.map(q => R(...q)), true, 3), recta = (R, p) => p.map(q => R(...q)).concat([R(...p[0])]);
const punto = (h, R, x, y, r) => h.relleno(ovalo(...R(x, y), r, r * 1.25, 10), { add: 2.4 });
const luz = (R, a, b, d = .7, e = .35) => { const x0 = R(a, 0)[0], x1 = R(b, 0)[0]; return x => d + e * smooth(x0, x1, x); };
export const COSAS = {
  remo(h, T, R) {
    pieza(h, T, recta(R, [[-5, 0], [-5, 168], [5, 168], [5, 0]]), C.ocre, () => .85, 2100, { w: 3.6 });
    pieza(h, T, forma(R, [[-6, 160], [-19, 186], [-21, 226], [-12, 246], [0, 250], [12, 246], [21, 226], [19, 186], [6, 160]]), C.mostaza, luz(R, -20, 20), 2101);
    h.relleno(forma(R, [[-20, 216], [-20, 230], [-12, 246], [0, 250], [12, 246], [20, 230], [20, 216], [0, 218]]), { agua: C.coral, f: () => .95 }); trazo(T, R, [[-20, 216], [0, 219], [20, 216]], 2102); trazo(T, R, [[0, 172], [0, 206]], 2103, { p: 1 });
  },
  lampara(h, T, R) {
    pieza(h, T, recta(R, [[-4, 0], [-4, 196], [4, 196], [4, 0]]), METAL, () => .8, 2110, { w: 3.4 });
    pieza(h, T, curve([[-22, 246], [-44, 190], [0, 183], [44, 190], [22, 246], [0, 250]].map(q => R(...q)), true, 6), C.mostaza, luz(R, -40, 40, .55, .5), 2111);
    trazo(T, R, [[-41, 197], [0, 190], [41, 197]], 2112, { p: 1.1 }); trazo(T, R, [[24, 188], [25, 164]], 2113, { w: 2.4 }); T(ovalo(...R(25, 160), 2.4, 2.4, 8), { w: 2.6, p: 1.8, seed: 2114 });
  },
  cactus(h, T, R) {
    const v = [104, 168, 118], brazo = (s, y, a) => pieza(h, T, forma(R, [[s * 14, y], [s * 42, y - 2], [s * 50, y + 8], [s * 50, y + a], [s * 42, y + a + 9], [s * 33, y + a], [s * 32, y + 18], [s * 14, y + 18]]), v, luz(R, -50, 50), 2120 + s);
    brazo(-1, 62, 30); brazo(1, 84, 34); pieza(h, T, forma(R, [[-19, 0], [-21, 70], [-19, 130], [-10, 146], [0, 149], [10, 146], [19, 130], [21, 70], [19, 0]]), v, luz(R, -20, 20), 2123);
    for (const [x, y] of [[-8, 126], [7, 112], [-7, 94], [8, 76], [-8, 58], [7, 44], [-42, 88], [42, 112]]) trazo(T, R, [[x - 3, y - 3], [x + 3, y + 3]], 2124 + y, { w: 2.6, p: 1.6, tin: 1, tout: 1 });
    pieza(h, T, forma(R, [[-11, 148], [-13, 158], [-5, 156], [0, 165], [5, 156], [13, 158], [11, 148], [0, 144]]), ROSA, () => 1.1, 2128, { w: 3 });
  },
  flamenco(h, T, R) {
    pieza(h, T, forma(R, [[-58, 0], [-62, 26], [-50, 46], [-14, 52], [26, 50], [42, 57], [55, 70], [54, 40], [46, 8], [0, -4]]), ROSA, luz(R, -60, 60, .8, .3), 2130); trazo(T, R, [[4, 30], [22, 36], [42, 32]], 2131); trazo(T, R, [[10, 18], [26, 23], [40, 19]], 2132, { p: 1.2 });
    pieza(h, T, forma(R, [[-46, 30], [-50, 66], [-38, 96], [-34, 118], [-48, 122], [-64, 112], [-74, 122], [-70, 144], [-46, 154], [-20, 144], [-10, 120], [-14, 92], [-24, 66], [-20, 36]]), ROSA, luz(R, -70, -10, .85, .3), 2133);
    pieza(h, T, forma(R, [[-68, 140], [-84, 134], [-92, 116], [-86, 104], [-78, 114], [-68, 120]]), CREMA, () => .5, 2134, { w: 3.4 }); h.relleno(forma(R, [[-91, 118], [-92, 110], [-86, 104], [-79, 113], [-82, 119]]), { add: 2 }); punto(h, R, -53, 135, 2.6 * R.k);
  },
  casco(h, T, R) { // de armadura: el cuello, la cabeza, la visera con su bisagra, y la pluma
    pieza(h, T, forma(R, [[4, 96], [12, 116], [2, 136], [-22, 142], [-46, 128], [-58, 102], [-56, 78], [-46, 72], [-42, 92], [-28, 108], [-12, 106]]), C.coral, () => 1, 2142); trazo(T, R, [[-2, 112], [-10, 124], [-28, 122], [-46, 100]], 2141, { p: 1.1 });
    pieza(h, T, forma(R, [[-31, 26], [-38, 58], [-28, 88], [0, 101], [28, 88], [38, 58], [31, 26], [0, 20]]), METAL, luz(R, -36, 36, .4, .45), 2143); trazo(T, R, [[0, 100], [1, 88], [0, 76]], 2144, { p: 1.2 });
    pieza(h, T, forma(R, [[-41, 68], [-38, 40], [-22, 20], [0, 10], [22, 20], [38, 40], [41, 68], [20, 74], [0, 76], [-20, 74]]), METAL, luz(R, -38, 38, .75, .5), 2145);
    h.relleno(forma(R, [[-31, 60], [0, 65], [31, 60], [31, 50], [0, 54], [-31, 50]]), { add: 2.2 }); for (const x of [-15, -5, 5, 15]) trazo(T, R, [[x, 41], [x * .9, 29]], 2146 + x, { w: 2.8, tin: 1, tout: 1 });
    pieza(h, T, forma(R, [[-30, 18], [-40, 2], [0, -6], [40, 2], [30, 18], [0, 11]]), METAL, luz(R, -38, 38, .55, .4), 2170, { w: 3.6 });
  },
  enano(h, T, R) {
    pieza(h, T, forma(R, [[-34, 0], [-38, 30], [-28, 58], [0, 66], [28, 58], [38, 30], [34, 0]]), C.indigo, luz(R, -36, 36), 2150); pieza(h, T, forma(R, [[-25, 56], [-26, 78], [0, 92], [26, 78], [25, 56], [0, 48]]), [248, 196, 160], () => .6, 2151, { w: 3 });
    pieza(h, T, forma(R, [[-29, 72], [-32, 50], [-20, 26], [0, 12], [20, 26], [32, 50], [29, 72], [14, 62], [0, 66], [-14, 62]]), C.gris, () => .12, 2152); pieza(h, T, ovalo(...R(0, 68), 7 * R.k, 6 * R.k, 14), C.coral, () => .7, 2153, { w: 3 });
    pieza(h, T, curve([[-33, 80], [-24, 104], [-10, 134], [10, 156], [16, 128], [24, 102], [33, 80], [0, 86]].map(q => R(...q)), true, 3), C.rojo, luz(R, -30, 30, .85, .3), 2154); for (const x of [-11, 11]) punto(h, R, x, 76, 2.5 * R.k);
  },
  trompeta(h, T, R) { // la campana para arriba
    pieza(h, T, forma(R, [[-22, 20], [-24, 84], [-10, 96], [18, 96], [30, 84], [30, 24], [16, 12], [-10, 12]]), C.mostaza, () => .8, 2160, { w: 3.6 }); pieza(h, T, forma(R, [[-9, 30], [-10, 76], [2, 83], [16, 76], [16, 32], [4, 25]]), C.ocre, () => .35, 2161, { w: 3 });
    for (const y of [38, 53, 68]) pieza(h, T, recta(R, [[28, y - 5], [28, y + 5], [43, y + 5], [43, y - 5]]), C.gris, () => .4, 2162 + y, { w: 2.8 });
    pieza(h, T, curve([[-8, 60], [-8, 118], [-16, 140], [-40, 160], [0, 154], [40, 160], [18, 140], [9, 118], [9, 60]].map(q => R(...q)), true, 4), C.mostaza, luz(R, -36, 36, .8, .5), 2166); pieza(h, T, ovalo(...R(0, 159), 41 * R.k, 11 * R.k, 26, -R.a), C.ocre, () => 1.05, 2167, { w: 3.6 });
  },
  melon(h, T, R) {
    pieza(h, T, forma(R, [[-46, 34], [-40, 58], [-20, 72], [0, 75], [20, 72], [40, 58], [46, 34], [38, 10], [0, 0], [-38, 10]]), [216, 206, 104], luz(R, -44, 44, .75, .45), 2170);
    for (const x of [-26, -9, 9, 26]) trazo(T, R, [[x * .4, 72], [x * 1.15, 38], [x * .7, 6]], 2171 + x, { w: 2.6, p: 1.1 }); trazo(T, R, [[0, 73], [3, 82], [11, 86]], 2179, { w: 4.4, p: 2.2, tout: 2 });
  }
};
const ORDEN = ['cactus', 'flamenco', 'trompeta', 'enano', 'lampara', 'melon', 'casco', 'remo']; // en qué orden van cayendo
export const loQueLleva = (n, v) => Array.from({ length: n }, (_, i) => ORDEN[(((v - i) % 8) + 8) % 8]); // la primera es la que cae
// dónde va cada una: x, altura del fondo, cuánto se inclina, cuánto mide, y de atrás para adelante. Ninguna llega hasta él, y a la derecha de 130 ninguna pasa de 260 de alto: ahí arriba está el botón Compartir
const DONDE = { lampara: [56, 74, 0, .98, 0], remo: [100, 76, 0, .88, 1], trompeta: [138, 105, .04, .82, 2], cactus: [164, 106, .06, .84, 3], flamenco: [142, 102, 0, .82, 4], casco: [74, 116, -.04, .74, 5], melon: [122, 104, .04, .8, 6], enano: [162, 120, .31, .84, 7] };

// o lo usan solo las escenas: off, cuánto está corrido; va, cuánto traquetea; rueda, lo que anduvo; cosas, qué lleva, por nombre; g, un golpe; vuela, lo que todavía está en el aire: { cosa: [x, altura, giro] } desde su lugar; a, cuánto se inclina; zx, de canto al girar sobre sí mismo (1 derecho, -1 al revés); parte, 'atras' (hasta lo que lleva) o 'adelante'
export function chango(h, e, T, P, t, activo, o = {}) { // el carrito entero, de atrás para adelante
  const k = e.k, off = o.off ?? P.dx * Z - LUGAR, va = o.va ?? (activo ? rodando(t) : 0), g = o.g ?? golpe(), a = va * (.022 * Math.sin(t * 15) - .012) + .02 * g + (o.a || 0), zx = o.zx ?? 1, X0 = 58, ca = Math.cos(a), sa = Math.sin(a), tira = 5 * va * Math.sin(t * 7.5);
  const Q = (x, y) => { const X = x - X0; return [e.cx + (120 + (X0 - 120 + X * ca + y * sa) * zx + off) * k, e.base - (y * ca - X * sa * 1) * k]; }, fino = (p, sd, o) => T(p, { w: 3, p: 1.7, seed: sd, wob: .4, tin: 2, tout: 3, ...o });
  if (o.parte !== 'adelante') {
  { const c = Q(120, -4), A = 112 * k * Math.max(.3, Math.abs(zx)), B = 11 * k; h.relleno(ovalo(...c, A, B, 26), { agua: C.gris, f: (x, y) => { const d = ((x - c[0]) / A) ** 2 + ((y - c[1]) / B) ** 2; return d < 1 ? .9 * (1 - d) : 0; } }); }
  T(curve([Q(52, 137), Q(130, 143), Q(210, 148)], false, 4), { w: 3.4, p: 1.9, seed: 2200, wob: .4 }); // el borde de atrás
  const lleva = (o.cosas || loQueLleva(cuantas, vez)).map((c, i) => [c, i]).sort((x, y) => DONDE[x[0]][4] - DONDE[y[0]][4]);
  for (const [c, i] of lleva) {
    const [x, y, an, m] = DONDE[c], cc = caida(), cae = !o.cosas && i === 0 && cc < CAE; if (!o.cosas && i === 0 && cc < 0) continue;
    const [vx, vy, vg] = o.vuela?.[c] || [0, 0, 0], alto = cae ? 300 * (1 - (cc / CAE) ** 2) : vy, s = hash(i * 7 + 2), an2 = an + vg + (cae ? (x > 130 ? -.3 : .35) * (1 - cc / CAE) : 0) + va * .035 * Math.sin(t * 7.5 + s * 6) + .05 * g * (s - .5), co = Math.cos(an2), si = Math.sin(an2), ox = x + vx, oy = y + alto + (i ? 7 : 4) * Math.max(0, -g);
    const R = (u, v) => Q(ox + (u * co + v * si) * m, oy + (v * co - u * si) * m); R.k = k * m; R.a = -an2; COSAS[c](h, T, R);
  }
  } if (o.parte === 'atras') return Q;
  const canasto = [[38, 126], [208, 134], [188, 66], [60, 60]].map(p => Q(...p)), en = (u, v) => { const l = (a, b) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], A = l(canasto[0], canasto[1]), B = l(canasto[3], canasto[2]); return [A[0] + (B[0] - A[0]) * v, A[1] + (B[1] - A[1]) * v]; }, cont = canasto.concat([canasto[0]]);
  h.relleno(cont, { tapa: 1, white: 1 }); h.relleno(cont, { agua: C.cielo, f: () => .42 });
  for (const u of [.13, .27, .41, .55, .69, .83]) fino([en(u, 0), en(u, 1)], 2210 + u * 100, { w: 2.5, p: 1.35 }); for (const v of [.36, .68]) fino([en(0, v), en(1, v)], 2220 + v * 100, { w: 2.5, p: 1.35 }); T(cont, { w: 4.2, p: 2.3, seed: 2230, wob: .4 });
  const rim = [[32, 132], [211, 141], [212, 129], [34, 120]]; pieza(h, T, recta(Q, rim), C.coral, () => 1, 2231, { w: 3.6 });
  T(curve([Q(62, 62), Q(52, 40), Q(60, 28), Q(120, 26), Q(196, 27)], false, 3), { w: 5, p: 2.4, seed: 2232, wob: .4 }); fino([Q(186, 66), Q(178, 28)], 2233, { w: 4.4, p: 2.2 }); // las patas
  T(curve([Q(36, 126), Q(26, 134), Q(12, 135)], false, 2), { w: 5, p: 2.4, seed: 2234, wob: .3 }); pieza(h, T, curve([[28, 142], [6, 141], [1, 134], [6, 127], [28, 128]].map(p => Q(...p)), true, 2), C.coral, () => 1, 2235, { w: 3.6 }); // la manija
  const vuelta = (o.rueda ?? -off) / 13, rueda = (x, giro, sd) => { const c = Q(x, 13), an = .34 + .66 * Math.abs(Math.cos(giro)) * Math.abs(zx), r = 13 * k, o = ovalo(c[0], c[1], r * an, r, 20, giro ? .5 * Math.sin(giro) : 0); pieza(h, T, o.concat([o[0]]), C.gris, () => .75, sd, { w: 4 }); for (const z of [0, Math.PI / 2]) { const A = vuelta + z; T([[c[0] + Math.cos(A) * r * .55 * an, c[1] + Math.sin(A) * r * .55], [c[0] - Math.cos(A) * r * .55 * an, c[1] - Math.sin(A) * r * .55]], { w: 2.4, p: 1.5, seed: sd + 1 + z, wob: .2, tin: 1, tout: 1 }); } };
  rueda(66, 0, 2240); rueda(188 + tira, .95 + va * 1.1 * Math.sin(t * 15), 2245); // la de adelante nunca apunta para donde va
  if (va > .3) for (const s of [0, 1]) T([Q(208 + s * 9, 22 - s * 10), Q(217 + s * 10, 27 - s * 9)], { w: 2.6, p: 1.6 * va, seed: 2250 + s, wob: .3, tin: 1, tout: 3 });
  return Q;
}

// El café con las dos manos es el de gestos.js, pero la taza sube hasta la boca y no hasta los ojos
const aDosManos = G.cafe, cafe = t => { const b = aDosManos(t), y = 88 + (b.aLy - 88) * .6; return { ...b, aLy: y, aRy: y }; }; cafe.activo = aDosManos.activo;
export const GESTOS = { carrito, palmea, brinda, zapatillas, cafe }; Object.assign(G, GESTOS);
export const POSES = { carrito: ['carrito', 1], palmea: ['palmea', 1.2], brinda: ['brinda', 1.5], zapatillas: ['zapatillas', 2] };
export const conCarrito = p => p in POSES; // comparten el carrito: de una a otra se pasa sin corte
export function conMuebles(e, p, t) {
  if (conCarrito(p)) e.k = Math.min(e.k * 1.08, e.w * .9 / 430); // en una pantalla angosta, los bordes del lienzo se esfuman y le comían la punta al remo
  if (conCarrito(p)) e.encima = (h, M, T, k, P) => { if (p === 'zapatillas') puestas(h, M, T, k, t); chango(h, e, T, P, t, p === 'carrito'); if (p === 'brinda') { const m = Personaje.mano(P, -1), x = m[0] + 20, y = m[1] + 8; taza(h, M, T, k, { aLx: x, aRx: x, aLy: y, aRy: y }, t); } };
  return e;
}
