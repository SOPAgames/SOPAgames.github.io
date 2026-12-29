// "Los intentos": él prueba un hábito, una vez, y vuelve al sillón. Este es caminar. Muda, y todo sale de t: sin cuadros guardados.
// El mundo se mide en px, con el sillón en x = 0 y el piso en y = PISO. La cámara (camara) lo acompaña, y al volver se abre: ahí se ve que el sillón estaba a pocos pasos.
// Lo usa como está: el sillón (sillon.js), la pose sentado, el cuerpo de frente (Personaje), el paso (acciones.js) y el árbol, el farol, la nube y el pasto (objetos.js).
/* global Lapiz, Personaje, Acciones, Objetos */
import { conMuebles } from './app/js/sillon.js';
const { smooth, curve, lerp, clamp } = Lapiz, { C, ovalo, cerrar, vivo, lavado, luz, armar, lapiz, brazo, pierna, cuerpo, mechon, cara, sombra, pisada, gota } = Acciones, { COSAS } = Objetos, G = Personaje.GESTOS;
const sin = Math.sin, cos = Math.cos, abs = Math.abs, TAU = Math.PI * 2, k = .6; // k: el tamaño del cuerpo, igual en los dos dibujos
export const ALTO = 380, PISO = 304, DURA = 15.8, NUBE = [2, 262]; // NUBE: de dónde sale lo que piensa al final, ya sentado (x, altura)
const FONDO = PISO - 14, CORDON = PISO + 24, CALLE = PISO + 52, PARADA = 338, BANCO = 540, POSTE = 676, ESQUINA = 712;
const tramo = (t, ...z) => { for (let i = 2; i < z.length; i += 2) if (t < z[i]) return lerp(z[i - 1], z[i + 1], smooth(z[i - 2], z[i], t)); return z[z.length - 1]; }; // segundo, valor, segundo, valor...
const pulso = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t)), rebote = (t, a) => t < a ? 0 : Math.exp(-(t - a) * 6) * cos((t - a) * 17);

// ---------- los tiempos ----------
const SALTA = 2.55, CAE = 3.12, VINCHA = 3.62, GIRA = 4.42, LLEGA = 7.35, SE_SIENTA = 9.28, SENTADO = 9.68, MANO = 10.75, TAXI = 11.75, SALE = 12.2, SILLON = 13.75, SE_VA = 14.3;
const paso = t => tramo(t, 4.62, 0, 4.86, 168, 5.85, 168, 6.45, 72, 7.05, 56, LLEGA, 0), SALIDA = 58; // sale con todo y a mitad de camino ya le pesa
const DIST = [0]; for (let i = 1; i < 900; i++) DIST.push(DIST[i - 1] + paso(i / 100) / 100); const fin = DIST[899], andado = t => { const i = clamp(t * 100, 0, 898), n = Math.floor(i); return lerp(DIST[n], DIST[n + 1], i - n) / fin * (PARADA - SALIDA); };
const viaje = t => tramo(t, SALE, 0, SILLON, 1); // el taxi, del banco al sillón
const taxiX = t => t < TAXI ? lerp(BANCO + 640, BANCO, 1 - Math.pow(1 - clamp((t - 10.95) / (TAXI - 10.95), 0, 1), 2.4)) : t < SE_VA ? lerp(BANCO, 0, viaje(t)) : -900 * Math.pow((t - SE_VA) / 1.2, 2);
export function camara(t) { // x: el medio de lo que se ve; w: cuánto entra a lo ancho
  // al dudar se le acerca
  const sigue = lerp(6, SALIDA + andado(t) + 26, smooth(SALTA, 4.7, t)), llega = smooth(6.2, 7.4, t), duda = pulso(t, 7.6, 8.7, 9.2, 9.75), x = lerp(lerp(sigue, 486, llega), 418, duda);
  return { x: t < SALE ? x : tramo(t, SALE, 486, 12.95, 296, 13.7, 206, SE_VA + .15, 196, 15.35, 0), w: t < 9.8 ? lerp(tramo(t, 0, 326, SALTA, 326, 3.4, 350, 6.1, 340, 7.4, 500), 344, duda) : tramo(t, SALE, 500, 12.95, 664, 13.7, 700, SE_VA + .15, 700, 15.35, 326) };
}

// ---------- lo que está quieto: se pinta una vez ----------
const mueble = (h, p, col, d, o) => { h.relleno(p, { tapa: 1, white: 1 }); lavado(h, p, col, d); h.trazo(cerrar(p), { w: 3.1, p: 2, wob: .5, tin: 1, tout: 2, ...o }); };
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
export const NUBES = [[-190, 330, .9, 21], [150, 285, .75, 25], [330, 420, 1, 28], [-60, 520, .8, 31], [240, 610, .85, 33], [470, 300, .8, 36]], LEJOS = .3; // x y altura desde el piso; corren a menos de un tercio, porque están lejos
export const nube = (h, x, y, [, , e, s]) => COSAS.nube(h, x, y, e, s);

// ---------- él ----------
const ANCHO = h => 120 - (h - 228) * .92; // medio cuerpo a la altura de la frente
function vincha(h, T, S, alto, vuela, lado, t) { // S(ángulo desde el frente, altura) da el punto en la piel; lado: hacia dónde quedan las puntas del nudo
  const ar = [], ab = [], me = []; for (let i = 0; i <= 10; i++) { const a = -1.5 + i * .3, b = -5 * cos(a); ar.push(S(a, alto + 11 + b)); ab.push(S(a, alto - 11 + b)); me.push(S(a, alto + b)); }
  const n = S(lado * 1.5, alto), lz = k * 1; for (const [d, s] of [[0, 760], [1, 763]]) { const f = sin(t * (6 + 5 * vuela) + d * 1.3), L = (u, w) => [n[0] + lado * (u * lerp(.42, 1, vuela) + 3) * lz, n[1] + (w + u * lerp(1.05, .16, vuela) * (d ? 1 : .8) + 5 * f * vuela * u / 40 - (d ? 0 : 9 * vuela)) * lz], z = curve([L(0, -5), L(22, -8), L(48, -9), L(54, 3), L(46, 8), L(20, 5), L(0, 5)], false, 2); h.relleno(z, { tapa: 1, white: 1 }); lavado(h, z, C.rojo, .95); T(cerrar(z), { w: 3.4, p: 1.9, seed: s, wob: .3, tin: 1, tout: 1 }); }
  const z = curve(ar, false, 2).concat(curve(ab, false, 2).reverse()); h.relleno(z, { tapa: 1, white: 1 }); lavado(h, z, C.rojo, .95); T(curve(me, false, 2), { w: 5.4, p: .0, seed: 766 }); h.relleno(curve(me.map(p => [p[0], p[1] - 1.6]), false, 2).concat(curve(me.map(p => [p[0], p[1] + 1.6]), false, 2).reverse()), { tapa: 1, white: 1 });
  T(curve(ar, false, 2), { w: 3.8, p: 2, seed: 767, wob: .4, tin: 1, tout: 1 }); T(curve(ab, false, 2), { w: 3.8, p: 2, seed: 768, wob: .4, tin: 1, tout: 1 });
}
const sentado = t => { const q = Math.max(0, t - DURA - 1.5), b = G.sillon(q); return { ...b, sy: b.sy - .014 * sin(q * 1.5) + .014 * sin(t * 1.5), lidL: q ? b.lidL : .30, lidR: q ? b.lidR : .34 }; }; // la pose de la app. Los gestos sueltos (mira, suspira) vuelven cuando la escena terminó
const pestaneo = (t, ...a) => a.some(x => t > x && t < x + .13) ? 1 : 0;
function deFrente(ho, t, x0, P, o = {}) { // el cuerpo de la app. P: lo que cambia de la pose sentado
  const p = { ...Personaje.BASE, ...P, zoom: 1 }, X = (o.x || 0) - x0, e = { cx: X, base: o.base || PISO, k, fondo: o.fondo, encima: (h, M, T, kk, q) => { if (o.vincha) vincha(h, T, (a, y) => M(ANCHO(y) * sin(a) * .97, y), o.vincha, o.vuela || 0, o.lado || -1, t); o.encima?.(h, M, T, kk, q); } };
  Personaje.dibujar(ho, p, e, t, 'sillon', 99);
}
function silla(ho, x0) { const e = conMuebles({ cx: -x0, base: PISO, k: k / .8 }, 'sillon', 0); return e; }
const suelta = (ho, e, t) => { Acciones.version(ho); const T = lapiz(ho, .69); e.fondo(ho, null, T); return () => e.encima(ho, null, T, k, null); };

function dePerfil(ho, t, x0) { // de la marcha a la duda: acá tiene piernas
  const D = andado(t), f = D / 92, brio = 1 - smooth(5.7, 6.5, t), fre = smooth(LLEGA - .3, LLEGA + .1, t), nace = smooth(GIRA + .05, 4.75, t), anda = nace * (1 - fre), dos = c => cos(2 * TAU * (f - c)), uno = c => sin(TAU * (f - c));
  const salto = t > SE_SIENTA, u = clamp((t - SE_SIENTA) / (SENTADO - SE_SIENTA), 0, 1), agacha = pulso(t, SE_SIENTA - .2, SE_SIENTA - .04, SE_SIENTA, SE_SIENTA + .08);
  const jadeo = smooth(5.9, 6.6, t) * (1 - smooth(8.7, 9, t)), resp = sin(t * 9.5) * jadeo, quieto = smooth(LLEGA, LLEGA + .25, t);
  const banco1 = pulso(t, 8.02, 8.1, 8.42, 8.5), banco2 = smooth(8.82, 8.9, t), mira = Math.max(banco1, banco2), lejos = pulso(t, LLEGA + .2, LLEGA + .3, 7.98, 8.06) + pulso(t, 8.44, 8.52, 8.78, 8.86);
  const base = PISO + 12, alza = 39 * nace * (1 - .75 * u), atras = pulso(t, GIRA, GIRA + .12, 4.62, 4.8);
  const P = { x: SALIDA + D - x0 + 2.5 * uno(.1) * anda + (BANCO - PARADA) * (u * u * (3 - 2 * u)), y: base - (alza - 7 * dos(.075) * anda * lerp(.6, 1.5, brio)) * k - 74 * sin(u * Math.PI) - 32 * u + 10 * agacha, k, dir: 1,
    giro: lerp(.05, .74, smooth(GIRA, 4.62, t)) + .05 * uno(.2) * anda - .7 * smooth(.1, .8, u), rot: lerp(-.03, .09, 1 - brio) * anda + .05 * uno(.30) * anda * (1 + brio) - .09 * atras + .06 * jadeo * quieto + .055 * mira * quieto * (1 - u), sy: 1 - .036 * dos(.10) * anda * (1 + .8 * brio) - .10 * atras - .16 * agacha + .035 * resp + .05 * sin(u * Math.PI), gordo: .03 * dos(.10) * anda + .06 * agacha - .02 * resp, lean: -.05 * brio * anda + .05 * (1 - brio) * (1 - u),
    tuD: lerp(.62, .02, brio) * (1 - .5 * smooth(8.8, 9, t)) + .24 * dos(.24) * anda - .5 * sin(u * Math.PI), tuL: -.13 * uno(.42) * anda, lid: pestaneo(t, 5.2, 7.72, 8.5, 9.02), ly: -4 * mira + 1.2 * lejos, lx: 1.4 * mira + 1.5 * lejos, fy: .635 - .022 * mira + .008 * lejos, ceja: brio > .5 ? -1.5 : mira > .5 ? .9 : jadeo > .3 ? .6 : 0,
    mc: .08 + .6 * smooth(9.0, 9.12, t), mo: jadeo * (.46 + .22 * resp) * (1 - mira), redonda: jadeo > .02 && t < 8.9 ? 1 : 0, ancho: jadeo > .02 && t < 8.9 && mira < .9 ? .075 : lerp(.12, .16, smooth(9, 9.1, t)), rubor: 1 + .7 * jadeo };
  const q = armar(P), T = lapiz(ho, q.lw), { M, S, V } = q, X = SALIDA + D - x0, pi = [f, f + .5].map((z, i) => { const p = pisada(z), g = i ? 1 : -1; return { x: p.x * anda, y: p.y * anda * (1 + .9 * brio), a: p.a * anda, g }; });
  sombra(ho, T, P.x + 6, base + 3, 128 * k, 13, .9 * (1 - .5 * sin(u * Math.PI)));
  const pata = (i, dx, dy) => { const p = pi[i], bx = (X + (P.x - X) * u) + (dx + p.x) * k, A = [bx + 16 * k * sin(u * Math.PI), base + (dy - 12 - p.y - 0) * k - (1 - nace) * 4 - (104 * sin(u * Math.PI) + 26 * u) * k], B = M(dx * .9 + p.x * .22, 24), cod = [(A[0] + B[0]) / 2 + (9 + p.y * .7) * k, (A[1] + B[1]) / 2]; pierna(ho, T, q, B, cod, A, p.a - .3 * sin(u * Math.PI), { seed: 60 + i * 5, lejos: i }); };
  const br = s => { const w = sin(TAU * (f - .02)) * s * anda; return [w * lerp(.7, 1.35, brio), Math.max(0, w) * lerp(.6, 2.1, brio)]; }, cae = jadeo * 10, vuela = sin(u * Math.PI);
  pata(1, 26, -9); { const [w, a] = br(-1), A = S(1.25, 128), E = V(A, 26 + 40 * w + 20 * vuela, -56 - cae + 26 * a + 90 * vuela); brazo(ho, T, q, V(A, -50, -8), V(A, -4 + 10 * w, -40 - 4 * a), E, { seed: 21, detras: 1 }); }
  pata(0, -22, 5); cuerpo(ho, T, q); mechon(ho, T, q); cara(ho, T, q); vincha(ho, T, (a, h) => S(clamp(a, -1.5, 1.5) - P.giro, h), 246 - 6 * jadeo, anda * lerp(.35, 1, brio) + vuela, -1, t);
  { const [w, a] = br(1), A = S(-1.32 + .5 * (1 - smooth(GIRA, 4.6, t)), 146), E = V(A, 14 + 46 * w - 62 * vuela, -76 - cae * .5 + 26 * a + 7 * Math.max(0, -w) + 120 * vuela); brazo(ho, T, q, A, V(A, 5 * w - 6 * vuela, -46 - 5 * a), E, { seed: 27 }); }
  if (jadeo > .5) for (const i of [0, 1]) { const z = (t * 1.15 + i * .5) % 1, a = S(1.1 - i * 2.2 * .55, 268); if (t < 8.6) gota(ho, T, a[0] + (i ? -26 : 20) * z, a[1] - 12 - 30 * z + 62 * z * z, 3.1 * smooth(0, .15, z) * (1 - smooth(.8, 1, z)), 770 + i, 1.2); }
}

// ---------- el taxi ----------
const AUTO = [[-232, 20], [-238, 34], [-235, 52], [-222, 66], [-196, 74], [-160, 80], [-147, 92], [-126, 130], [-112, 139], [-60, 143], [40, 144], [98, 141], [112, 132], [130, 88], [140, 82], [172, 78], [184, 64], [186, 40], [182, 20]];
function taxi(h, x, t, y, cabeceo) {
  const c = cos(cabeceo), s = sin(cabeceo), m = (a, b) => [x + a * c - (b - 30) * s, y - 30 - (b - 30) * c - a * s], T = (p, o) => h.trazo(p, { wob: .5, tin: 2, tout: 3, w: 3, p: 1.9, ...o }), forma = (p, col, d, o) => { const z = vivo(p, o.seed, .8, 60); h.relleno(z, { tapa: 1, white: 1 }); if (col) lavado(h, z, col, d); T(cerrar(z), { tin: 1, tout: 1, ...o }); }, R = [-158, 116];
  h.relleno(ovalo(x - 20, y + 2, 214, 11, 30), { agua: C.gris, f: (a, b) => { const r = Math.pow((a - x + 20) / 214, 2) + Math.pow((b - y - 2) / 11, 2); return r < 1 ? 1.3 * (1 - r) : 0; } });
  forma([m(-122, 137), m(-120, 160), m(-68, 162), m(-66, 142)], C.arena, .25, { seed: 800, w: 3.4 }); // el cartel
  const L = (p, d) => T(p.map(z => m(d + z[0], z[1])), { w: 3.6, p: 2.4, seed: 801 + d, wob: .15, tin: .5, tout: .5 }); L([[0, 156], [9, 156.5]], -117); L([[4.5, 156], [4.5, 145]], -117); L([[0, 145], [4.5, 156.5], [9, 145]], -104); L([[2, 149], [7, 149]], -104); L([[0, 157], [9, 145]], -92); L([[9, 157], [0, 145]], -92); L([[3, 157], [3, 145]], -80);
  const cu = curve(AUTO.map(p => m(p[0], p[1])), false, 3); forma(cu, C.mostaza, (a, b) => .95 + .4 * smooth(y - 70, y - 20, b), { seed: 805, w: 4.8, p: 2.4 });
  const vidrio = (p, sd) => { const z = p.map(q => m(q[0], q[1])); forma(z, C.cielo, .75, { seed: sd, w: 3.2 }); }; vidrio([[-140, 90], [-120, 128], [-66, 131], [-66, 90]], 810); vidrio([[-54, 90], [-54, 131], [30, 131], [30, 90]], 811); vidrio([[42, 90], [42, 131], [94, 129], [116, 90]], 812);
  { const o = ovalo(...m(-98, 101), 13, 14, 16); h.relleno(o, { tapa: 1, white: 1 }); T(cerrar(o), { w: 2.8, p: 1.8, seed: 813 }); forma([m(-114, 108), m(-110, 120), m(-90, 121), m(-84, 108)], C.indigo, 1, { seed: 814, w: 2.8 }); T([m(-120, 107), m(-106, 107)], { w: 3.4, p: 2, seed: 815, wob: .2, tin: 1, tout: 1 }); h.relleno(ovalo(...m(-104, 101), 1.7, 2.4, 8), { add: 3 }); T([m(-113, 90), m(-110, 97), m(-103, 90)], { w: 2.6, p: 1.6, seed: 816, wob: .2 }); } // el chofer, con gorra: ni mira
  for (let i = 0; i < 30; i++) for (const j of [0, 1]) if ((i + j) % 2) { const a = -196 + i * 12; h.relleno([m(a, 58 + j * 6), m(a, 64 + j * 6), m(a + 12, 64 + j * 6), m(a + 12, 58 + j * 6)], { add: 1.5 }); } // la franja a cuadros
  for (const b of [58, 70]) T([m(-198, b), m(166, b)], { w: 2.2, p: 1.4, seed: 820 + b, wob: .3 }); for (const a of [-60, 36]) T([m(a, 88), m(a + 1, 24)], { w: 2.6, p: 1.5, seed: 825 + a }); for (const a of [-76, 20]) T([m(a - 12, 80), m(a, 80)], { w: 4, p: 2, seed: 829 + a, tin: 1, tout: 1 });
  forma(ovalo(...m(-228, 52), 6, 9, 14), C.arena, .5, { seed: 830, w: 2.8 }); T([m(-240, 24), m(-196, 22)], { w: 5.4, p: 2.2, seed: 831 }); T([m(148, 22), m(190, 24)], { w: 5.4, p: 2.2, seed: 832 });
  for (const [i, a] of R.entries()) { const o = [x + a, y - 27], g = -x / 27; forma(ovalo(o[0], o[1], 27, 27, 24), C.gris, 2.6, { seed: 834 + i, w: 5, p: 2.4 }); forma(ovalo(o[0], o[1], 14, 14, 18), C.arena, .3, { seed: 836 + i, w: 3 }); for (let j = 0; j < 5; j++) { const z = g + j * TAU / 5; h.relleno(ovalo(o[0] + 8.4 * cos(z), o[1] + 8.4 * sin(z), 2.3, 2.3, 8), { add: 3 }); } }
}
function humo(h, x, y, f) { if (f <= 0 || f >= 1) return; for (let i = 0; i < 3; i++) { const r = (5 + 9 * f) * (1 - i * .2), o = ovalo(x + 14 + i * 17 * f + 34 * f, y - 26 - i * 9 * f - 12 * f, r, r * .85, 12); h.relleno(o, { white: .8 * (1 - f) }); h.relleno(o, { agua: C.gris, f: () => .5 * (1 - f) }); h.trazo(cerrar(o), { w: 2.4, p: 1.4 * (1 - f), seed: 850 + i, wob: .4, tin: 1, tout: 2 }); } }

// ---------- la escena, de atrás para adelante ----------
export function dibujar(ho, t, x0, visto = true) { // x0: qué x del mundo cae en el borde izquierdo de la hoja; visto: si el sillón está en cuadro
  const e = silla(ho, x0);
  if (t < CAE + .02 && t < 2.8) { // en el sillón: se le ocurre, se decide y toma envión
    const idea = smooth(1.15, 1.25, t), firme = smooth(1.85, 2.0, t), env = pulso(t, 2.2, 2.48, 2.52, 2.62), sube = t < SALTA ? 0 : (t - SALTA) / (CAE - SALTA), b = sentado(t);
    const P = { ...b, dx: (SALIDA / k) * sube, hop: 56 + 250 * sube * (1 - sube) * 1.0 - 36 * sube, sy: b.sy + .07 * idea * rebote(t, 1.2) + .03 * idea - .17 * env + .10 * (sube > 0 ? 1 : 0), gordo: b.gordo + .06 * env, lidL: idea ? pestaneo(t, 1.62) : .30, lidR: idea ? pestaneo(t, 1.62) : .34, brow: idea, browY: 9 * idea * (1 - firme) - 5 * firme, browT: -.2 * idea * (1 - firme) + .42 * firme, mw: 15 - 3 * firme, mc: .45 * (1 - idea) - .12 * firme, mo: .16 * idea * (1 - firme), mr: 1, tuD: -.42 * idea * (1 - firme) * (1 + rebote(t, 1.2)) + .3 * env, aLx: lerp(-176, -150, env + sube), aRx: lerp(176, 150, env + sube), aLy: 86 - 14 * env + 150 * sube, aRy: 86 - 14 * env + 150 * sube, fy: b.fy + .012 * idea + .02 * firme * pulso(t, 1.9, 2.0, 2.05, 2.2) * -3 };
    if (sube > .3) { suelta(ho, e, t)(); deFrente(ho, t, x0, P); } else deFrente(ho, t, x0, P, { fondo: (h, _, T) => e.fondo(h, _, T), encima: (h, M, T, q, p) => e.encima(h, M, T, q, p) }); return;
  }
  const enTaxi = t > 10.95, base = PISO, llega = t >= SENTADO;
  if (t < GIRA + .02) { // cae parado, se calza la vincha y queda convencido
    if (visto) suelta(ho, e, t)(); const sube = clamp((t - SALTA) / (CAE - SALTA), 0, 1), aire = t < CAE, golpe = rebote(t, CAE), pone = smooth(CAE + .12, VINCHA - .14, t), baja = smooth(VINCHA - .12, VINCHA + .02, t), tac = rebote(t, VINCHA + .02), jarra = smooth(VINCHA + .12, VINCHA + .3, t), b = sentado(t), arriba = pone * (1 - jarra), my = lerp(330, 262, baja);
    const infla = pulso(t, 3.95, 4.15, GIRA - .1, GIRA);
    deFrente(ho, t, x0, { ...b, dx: 0, hop: aire ? 56 + 250 * sube * (1 - sube) - 36 * sube - 20 * sube : 0, sy: aire ? 1.05 : 1.0 - .2 * golpe + .05 * tac + .035 * infla, gordo: aire ? 0 : .08 * golpe - .02 * infla, lidL: pulso(t, VINCHA - .05, VINCHA, VINCHA + .08, VINCHA + .12) > .5 ? 1 : 0, lidR: pulso(t, VINCHA - .05, VINCHA, VINCHA + .08, VINCHA + .12) > .5 ? 1 : 0, arc: 1, brow: 1 - arriba * .9, browY: -7, browT: .42, mw: 12, mc: -.12, blush: .85, tuD: aire ? .5 : -.35 * golpe + .5 * baja * (1 - jarra) - .1 * infla,
      aLx: aire ? -170 : lerp(lerp(-150, -86, pone), -136, jarra), aLy: aire ? 150 : lerp(lerp(90, my, pone), 66, jarra), aLm: lerp(30, 58, jarra), aRx: aire ? 170 : lerp(lerp(150, 86, pone), 136, jarra), aRy: aire ? 150 : lerp(lerp(90, my, pone), 66, jarra), aRm: lerp(30, 58, jarra), hoS: 140, hoX: 108, fy: .63, ly: 0, lx: 0 },
      { x: SALIDA * (aire ? sube : 1), base: PISO + 12 * (aire ? sube : 1), vincha: pone > .6 ? lerp(316, 246, baja) - 5 * tac : 0 }); return;
  }
  if (!llega) { if (visto) suelta(ho, e, t)(); dePerfil(ho, t, x0); return; }
  // sentado: en el banco, en el taxi y otra vez en el sillón es la misma pose. No se baja nunca
  const v = viaje(t), va = t > SALE && t < SILLON, x = lerp(BANCO, 0, v), b = sentado(t), vel = Math.max(0, (viaje(t + .02) - viaje(t - .02)) / .04) / 1.25, golpe = rebote(t, SENTADO) , ah = pulso(t, 9.95, 10.12, 10.3, 10.6), sus = pulso(t, 9.8, 9.98, 10.0, 10.12), mano = pulso(t, MANO, MANO + .16, TAXI - .1, TAXI + .15), arr = rebote(t, SALE + .06) * (t > SALE + .06 ? 1 : 0), fren = rebote(t, SILLON) * (t > SILLON ? 1 : 0), abre = smooth(14.95, 15.05, t), hunde = pulso(t, 15.35, 15.52, 15.6, 15.8), enSillon = t > 13.2;
  const cerrado = t > 9.9 && !abre, P = { ...b, sy: b.sy - .13 * golpe * (t < 10.8) + .045 * sus - .035 * ah - .05 * hunde + .03 * (va ? sin(t * 21) * .35 * vel : 0), gordo: b.gordo + .05 * golpe * (t < 10.8) + .02 * ah + .02 * hunde, lidL: cerrado ? 1 : Math.max(b.lidL, pestaneo(t, 15.2)), lidR: cerrado ? 1 : Math.max(b.lidR, pestaneo(t, 15.2)), arc: 1, mo: .22 * ah + .16 * hunde, mr: ah + hunde > .1 ? 1 : 0, cheek: .5 * sus, mw: 15, mc: .5, lean: -.05 * fren * .8 + .06 * vel * .6 + .05 * arr * .4, tilt: 0, fy: b.fy + .012 * smooth(SALE - .2, SALE, t) * (1 - abre), tuD: .85 * -vel * 0 + .1 * hunde - .2 * golpe, tuL: .75 * vel + .12 * vel * sin(t * 15) + .3 * fren * (t < 15),
    aRx: lerp(b.aRx, 214, mano), aRy: lerp(b.aRy, 270 + 8 * sin(t * 9) * pulso(t, 10.9, 11, 11.4, 11.5), mano), aRm: lerp(b.aRm, -8, mano) };
  const banda = { x, lado: t > SALE + .12 ? 1 : -1, vincha: 246, vuela: clamp(vel, 0, 1) }; if (enTaxi && t < SE_VA) { P.hop = b.hop + 3 * arr; }
  if (enSillon) deFrente(ho, t, x0, P, { ...banda, fondo: (h, _, T) => { const z = silla(ho, x0); z.fondo(h, _, T); }, encima: t > SILLON - .05 ? (h, M, T, q, p) => silla(ho, x0).encima(h, M, T, q, p) : (h, M, T) => silla(ho, x0).encima(h, M, T) });
  else { if (visto) suelta(ho, e, t)(); deFrente(ho, t, x0, P, banda); }
  if (enTaxi && t < SE_VA + 1.15) { const X = taxiX(t); taxi(ho, X - x0, t, CALLE + (va || t > SE_VA ? 1.2 * sin(t * 23) : 0), .022 * rebote(t, TAXI - .08) * (t > TAXI - .08 ? 1 : 0) - .02 * arr + .024 * fren * (t < SE_VA ? 1 : 0)); humo(ho, X - x0 + 186, CALLE, (t - SALE) / .8); humo(ho, X - x0 + 186, CALLE, (t - SE_VA) / .8); }
}
