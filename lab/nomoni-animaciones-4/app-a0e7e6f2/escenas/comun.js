// Lo que comparten las escenas: cómo se para él, cómo se mueve, la cámara, y con qué se dibuja. Todo sale de t: no hay cuadros guardados.
// Medidas: las del carrito, con el piso en 0 y para arriba. Él va a Z de su tamaño. Q(x, y) es un lugar de la escena; M(x, y), uno de su cuerpo (300 x 296, desde el medio).
// Una escena exporta DURA, FRASE, ALTO (dónde termina su cabeza al final: arriba va la frase), camara(t), con x (el medio) y w (cuánto entra a lo ancho), y dibujar(hoja, t, V).
/* global Lapiz, Personaje, Acciones, Objetos */
import { chango, COSAS } from '../js/carrito.js';
export { chango, COSAS };
const { smooth, curve, lerp, clamp, hash } = Lapiz, { C, ovalo, cerrar, lavado } = Acciones, { sin, cos, PI, max, min, abs } = Math;
export { C, ovalo, cerrar, smooth, curve, lerp, clamp, hash };
export const Z = .72, LUGAR = -104, CREMA = [250, 232, 196], MADERA = [206, 164, 122], METAL = [150, 164, 196], ROSA = [246, 150, 172];

// ---------- moverse ----------
export const tramo = (t, ...z) => { if (t <= z[0]) return z[1]; for (let i = 2; i < z.length; i += 2) if (t < z[i]) return lerp(z[i - 1], z[i + 1], smooth(z[i - 2], z[i], t)); return z[z.length - 1]; }; // segundo, valor, segundo, valor...
export const pulso = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t)), rebote = (t, a, v = 6, w = 17) => t < a ? 0 : Math.exp(-(t - a) * v) * cos((t - a) * w);
export const mover = (t, b, ...pasos) => { // cada paso: [desde, hasta, { lo que cambia }]. Arranca donde quedó el anterior, y null vuelve a como estaba al principio
  const P = { ...b }; for (const [a, z, q] of pasos) if (t > a) { const f = t >= z ? 1 : smooth(a, z, t); for (const c in q) { const v = q[c] === null ? b[c] : q[c]; P[c] = f === 1 ? v : lerp(P[c] ?? Personaje.BASE[c], v, f); } } return P;
};
export const brincos = (t, x, y, ...l) => { // cada uno: [sale, cae, x, y, cuánto se levanta]. pisa: el golpe al caer; aire: 1 en lo más alto; junta: el envión de antes
  let pisa = 0, aire = 0, junta = 0; for (const [a, b, X, Y, h] of l) { junta += smooth(a - .22, a - .06, t) * (1 - smooth(a - .02, a + .08, t)); if (t > a) { const u = clamp((t - a) / (b - a), 0, 1), e = 4 * u * (1 - u); x = lerp(x, X, u); y = lerp(y, Y, u) + h * e; if (u < 1) aire = e; else pisa += rebote(t, b) * min(1, h / 60); } } return { x, y, pisa, aire, junta };
};
export const conPeso = (P, j) => Object.assign(P, { x: j.x, y: j.y, sy: P.sy - .12 * j.pisa + .06 * j.aire - .10 * j.junta, gordo: (P.gordo || 0) + .05 * j.pisa + .04 * j.junta, tuD: (P.tuD || 0) - .35 * j.aire + .3 * j.pisa });
export const cruza = (P, t, ...l) => { for (const [lado, a, b, h] of l) { const u = smooth(a, b, t), c = lado < 0 ? 'aLy' : 'aRy'; P[c] -= h * 4 * u * (1 - u); } return P; }; // al pasar por delante del cuerpo, la mano va por abajo del hombro: por el medio no puede, y saltaba de un lado al otro

// ---------- él ----------
export const parado = t => ({ x: LUGAR, y: 0, sy: 1 + .012 * sin(t * 1.7), gordo: 0, fy: .645, fx: 0, lx: 0, ly: .1, aLx: -132, aLy: 80, aLm: 28, aRx: 132, aRy: 80, aRm: 28, hoS: 138, hoX: 108, mw: 15, mc: .45, blush: .85, lidL: .3, lidR: .34, tuL: .05 * sin(t * 1.1), tuD: 0, mo: 0, brow: 0 });
export const MANIJA = { aRx: 172, aRy: 168, aRm: 18, fx: 22, lx: 1.7 }, enManija = t => ({ ...parado(t), ...MANIJA }); // como está en la app: la mano derecha en el carrito
export const cierra = (P, v = 1) => { P.lidL = max(P.lidL, v); P.lidR = max(P.lidR, v); return P; };
export const guinos = (P, t, ...a) => a.some(x => t > x && t < x + .14) ? cierra(P) : P;

// ---------- armar el cuadro: de atrás para adelante, antes, él (encima va entre el cuerpo y las manos; P.suelo: más para el fondo o más para adelante), delante y despues ----------
export const lugarDe = V => (x, y) => [V.cx + (x - V.x) * V.k, V.base - y * V.k];
export function cuadro(h, t, V, P, o) {
  Acciones.version(h); const k = V.k, Q = lugarDe(V), lw = clamp(k, .72, 1.15) * lerp(1, Z, .4), T = (p, q) => h.trazo(p, { ...q, w: (q.w || 3) * lw }), z = P.zoom || Z, X = { h, t, k, V, P, Q, T, e: { cx: Q(0, 0)[0], base: Q(0, 0)[1], k } };
  o.antes?.(X); const con = (hc, M) => ({ ...X, M, kz: k * z }); // kz: el tamaño de él en la pantalla
  const gira = abs((P.rot || 0) % (2 * PI)) > .01;
  Personaje.dibujar(h, { ...Personaje.BASE, ...P, zoom: z, dx: P.x / z, hop: (P.hop || 0) + (P.y || 0) / z }, { ...X.e, base: Q(0, P.suelo || 0)[1], fondo: () => o.fondo?.(X), encima: (hc, M) => o.encima?.({ ...con(hc, M), hc, gira }), delante: (hc, M) => o.delante?.({ ...con(hc, M), hc, gira }) }, t, 'calma', 99);
  o.despues?.(X);
}
export const carro = (X, o = {}) => chango(X.h, X.e, X.T, { dx: LUGAR / Z }, X.t, false, { off: 0, g: 0, ...o });

// ---------- con qué se dibuja ----------
export const pieza = (X, p, col, f = .8, sd = 1, o) => { const d = typeof f === 'number' ? () => f : f; X.h.relleno(p, { tapa: 1, white: 1 }); if (col) X.h.relleno(p, { agua: col, f: d }); X.T(cerrar(p), { w: 4, p: 2.2, seed: sd, wob: .45, tin: 3, tout: 5, ...o }); };
export const linea = (X, p, o) => X.T(p.length > 2 ? curve(p, false, 2) : p, { w: 3, p: 1.7, wob: .4, tin: 2, tout: 5, seed: 7, ...o });
export const girar = (Q, x, y, g = 0, z = 1, zx = z) => { const c = cos(g), s = sin(g); return (u, v) => Q(x + u * zx * c - v * z * s, y + u * zx * s + v * z * c); }; // para dibujar algo inclinado, más chico o de canto
export const forma = (R, p, paso = 3) => curve(p.map(q => R(...q)), true, paso), recta = (R, p) => p.map(q => R(...q));
export const caja = (R, a, b, c, d, r = 6) => curve([[a, b + r], [a, d - r], [a + r, d], [c - r, d], [c, d - r], [c, b + r], [c - r, b], [a + r, b]].map(p => R(...p)), true, 2); // un rectángulo de puntas redondas
export const luz = (X, a, b, d = .7, e = .35) => { const x0 = X.Q(a, 0)[0], x1 = X.Q(b, 0)[0]; return x => d + e * smooth(x0, x1, x); };
export const punto = (X, c, r, ry = r * 1.25) => X.h.relleno(ovalo(c[0], c[1], r, ry, 10), { add: 2.4 });
export const sombra = (X, x, y, a, b = a * .12, p = .8) => { const c = X.Q(x, y), A = a * X.k, B = b * X.k; X.h.relleno(ovalo(...c, A, B, 22), { agua: C.gris, f: (u, v) => { const d = ((u - c[0]) / A) ** 2 + ((v - c[1]) / B) ** 2; return d < 1 ? p * (1 - d) : 0; } }); };
export const rayitas = (X, x, y, r0, r1, a0, a1, n, p, sd) => { if (p > .08) for (let i = 0; i < n; i++) { const a = lerp(a0, a1, n > 1 ? i / (n - 1) : 0); linea(X, [X.Q(x + cos(a) * r0, y + sin(a) * r0), X.Q(x + cos(a) * r1, y + sin(a) * r1)], { w: 3.4, p: 2 * p, seed: sd + i }); } };
export const polvo = (X, x, y, f, sd, sep = 90, z = 1) => { if (f > 0 && f < 1) for (const s of [-1, 1]) for (const i of [0, 1]) { const c = X.Q(x + s * (sep + (40 + 22 * i) * f), y + (6 + 14 * i) * f * z), r = (7 + 7 * f - 2 * i) * z * X.k; X.T(cerrar(curve(ovalo(c[0], c[1], r * 1.3, r, 9), true, 2)), { w: 2.8, p: 1.6 * (1 - f), seed: sd + s * 2 + i, wob: .5, tin: 1, tout: 3 }); } };
export const sobreMano = (X, lado, dx = 0, dy = 0) => { const m = Personaje.mano(X.P, lado); return X.M(m[0] + dx, m[1] + dy); };
export const deQ = (X, p) => [(p[0] - X.e.cx) / X.k, (X.e.base - p[1]) / X.k]; // de la pantalla a la escena
const LADO = Personaje.CUERPO.slice(8); export const ancho = y => { for (let i = 0; i < LADO.length - 1; i++) if (y <= LADO[i][1] && y >= LADO[i + 1][1]) return lerp(LADO[i][0], LADO[i + 1][0], (LADO[i][1] - y) / (LADO[i][1] - LADO[i + 1][1])); return y > 200 ? 0 : 94; }; // medio cuerpo, a esa altura
export function piso(X, a, b, y = 12) { const p = []; for (let x = a; x <= b; x += 14) p.push(X.Q(x, y + 1.2 * sin(x * .03))); X.T(p, { w: 2.8, p: 1.3, seed: 740, wob: .5, cortes: .2, tin: 20, tout: 20 }); }

// La remera a rayas: puesta (sigue el contorno de él, sin taparlo) o suelta
export function remera(X, { manga = 0, col = C.coral, sd = 3000 } = {}) {
  const { M, kz } = X, w = y => ancho(y) * .975, L = [], R = []; for (const y of [150, 130, 108, 84, 62, 44]) { L.push([-w(y), y]); R.push([w(y), y]); }
  const cuello = [[-62, 146], [-30, 133], [0, 129], [30, 133], [62, 146]], p = curve([...L.reverse(), ...cuello, ...R, [70, 37], [0, 34], [-70, 37]].map(q => M(...q)), true, 3), y0 = M(0, 44)[1];
  X.h.relleno(p, { tapa: 1, white: 1 }); X.h.relleno(p, { agua: col, f: (x, y) => { const v = ((y0 - y) / kz / 21 + 9) % 1; return .95 * smooth(.06, .14, v) * (1 - smooth(.54, .62, v)) + .1; } }); X.h.relleno(p, { agua: C.gris, f: x => .5 * smooth(60, 145, (x - M(0, 0)[0]) / kz) });
  X.T(curve([[-120, 156], ...cuello, [120, 156]].map(q => M(...q)), false, 3), { w: 4, p: 2.2, seed: sd, wob: .4 }); X.T(curve([[-140, 47], [-70, 37], [0, 34], [70, 37], [142, 47]].map(q => M(...q)), false, 3), { w: 3.6, p: 1.9, seed: sd + 1, wob: .4 });
}
export function remeraSuelta(X, x, y, g, z, col = C.coral, sd = 3010, raya = 1, zx = z) {
  const R = girar(X.Q, x, y, g, z, zx), p = curve([[-34, 46], [-70, 30], [-58, 4], [-38, 14], [-40, -48], [0, -52], [40, -48], [38, 14], [58, 4], [70, 30], [34, 46], [0, 34]].map(q => R(...q)), true, 2), o = R(0, 0), a = X.k * z, s = sin(g), c = cos(g);
  X.h.relleno(p, { tapa: 1, white: 1 }); X.h.relleno(p, { agua: col, f: raya ? (u, v) => { const q = ((-(u - o[0]) * s - (v - o[1]) * c) / a / 17 + 20) % 1; return .95 * smooth(.06, .14, q) * (1 - smooth(.54, .62, q)) + .1; } : () => .85 }); X.T(cerrar(p), { w: 3.8, p: 2.1, seed: sd, wob: .4 });
}
export function etiqueta(X, c, g, z = 1, sd = 3020) { // la del precio, con su hilo. c: de dónde cuelga, en la pantalla; g: cuánto se hamaca
  const k = X.k * z, R = (x, y) => [c[0] + (x * cos(g) + y * sin(g)) * k, c[1] + (y * cos(g) - x * sin(g)) * k]; X.T([R(0, 0), R(0, 16)], { w: 2.6, p: 1.8, seed: sd, wob: .3, tin: 1, tout: 1 });
  const p = [[-7, 13], [7, 13], [14, 22], [14, 50], [-14, 50], [-14, 22]].map(q => R(...q)); pieza(X, p, CREMA, .5, sd + 1, { w: 3.2, p: 2 }); punto(X, R(0, 20), 2.4 * k, 2.4 * k); X.T([R(-7, 31), R(7, 31)], { w: 2.8, p: 1.7, seed: sd + 2, wob: .5, tin: 1, tout: 2 }); X.T([R(-7, 40), R(3, 40)], { w: 2.8, p: 1.7, seed: sd + 3, wob: .5, tin: 1, tout: 2 });
}
export function sobre(X, x, y, o = {}) { // una cuenta: el sobre, y si tiene patas, también cara
  const z = o.z || 1, R = girar(X.Q, x, y, o.g || 0, z), t = X.t, col = o.col || [236, 226, 206], sd = o.sd || 3100;
  if (o.patas) for (const s of [-1, 1]) { const a = o.paso ? 9 * sin(o.paso + (s > 0 ? PI : 0)) : 0, l = o.paso ? max(0, 6 * cos(o.paso + (s > 0 ? PI : 0))) : 0; linea(X, [R(s * 15, 20), R(s * 15 + a * .5, 10), R(s * 15 + a, l)], { w: 3.6, p: 2, seed: sd + 20 + s, tin: 1, tout: 1 }); linea(X, [R(s * 15 + a - 2, l), R(s * 15 + a + 8 * (o.mira || 1), l)], { w: 4.4, p: 2.2, seed: sd + 22 + s, tin: 1, tout: 1 }); }
  const b = o.patas ? 18 : 0; pieza(X, caja(R, -42, b, 42, b + 54, 4), col, .5, sd); linea(X, [R(-40, b + 52), R(0, b + 24), R(40, b + 52)], { w: 3.2, p: 1.9, seed: sd + 1 }); pieza(X, recta(R, [[20, b + 7], [20, b + 20], [33, b + 20], [33, b + 7]]), C.coral, 1, sd + 2, { w: 2.4, p: 1.5 });
  if (o.patas) { const m = (o.mira || 1) * 4, ya = b + 17, cerrado = o.cierra; for (const s of [-1, 1]) { if (cerrado) linea(X, [R(m + s * 10 - 4, ya), R(m + s * 10, ya + 3), R(m + s * 10 + 4, ya)], { w: 3.2, p: 2, seed: sd + 5 + s, tin: 1, tout: 1 }); else punto(X, R(m + s * 10, ya), 2.9 * X.k * z); if (o.serio) linea(X, [R(m + s * 15, ya + 9), R(m + s * 5, ya + 5)], { w: 3.4, p: 2, seed: sd + 7 + s, tin: 1, tout: 1 }); } linea(X, [R(m - 4, ya - 9 - (o.serio ? 1 : -1)), R(m, ya - 9), R(m + 4, ya - 9 - (o.serio ? 1 : -1))], { w: 2.8, p: 1.8, seed: sd + 10, tin: 1, tout: 1 }); }
}

// ---------- de las siete de cierre de mes ----------
export const recorrido = (vel, hasta) => { const l = [0]; for (let i = 1; i <= hasta * 100; i++) l.push(l[i - 1] + vel(i / 100) / 100); return t => { const q = clamp(t * 100, 0, l.length - 1.001), i = Math.floor(q); return lerp(l[i], l[i + 1], q - i); }; }; // de la velocidad, cuánto anduvo
export const camina = (P, d, v) => { const p = d * .075; P.lean = (P.lean || 0) + .05 * v; P.y = (P.y || 0) + 5 * abs(sin(p)) * min(1, v * 2); P.pie = max(0, sin(p)) * min(1, v * 3); P.aRx -= 135 * .05 * v; P.tuL -= .25 * v; return P; }; // empujando el carrito
export function moneda(X, x, y, r, gi = 0, sd = 5000, g = 0) { const c = X.Q(x, y), a = Math.max(.14, abs(cos(gi))), R = r * X.k; pieza(X, ovalo(...c, R * a, R, 18, g), C.mostaza, 1.05, sd, { w: 3.4 }); if (a > .5) X.T(ovalo(...c, R * .62 * a, R * .62, 14, g), { w: 2.2, p: 1.2, seed: sd + 1, tin: 1, tout: 1 }); }
export function monedaPiso(X, x, y, r, sd = 5010) { const c = X.Q(x, y); pieza(X, ovalo(...c, r * X.k, r * .42 * X.k, 18), C.mostaza, 1.05, sd, { w: 3.4 }); X.T(ovalo(...c, r * .6 * X.k, r * .22 * X.k, 12), { w: 2, p: 1.1, seed: sd + 1, tin: 1, tout: 1 }); } // acostada
export function gota(X, x, y, r, col = C.mar, sd = 5020) { const R = (a, b) => X.Q(x + a * r, y + b * r); pieza(X, curve([[0, 2], [.75, .35], [.7, -.55], [0, -1], [-.7, -.55], [-.75, .35]].map(q => R(...q)), true, 1.5), col, 1, sd, { w: 2.8, p: 1.8 }); }
export const bocaDe = X => { const P = X.P; return [P.fx * 1.15 + (P.mx || 0), P.fy * 296 - 30]; }; // dónde está la boca, en medidas de su cuerpo: lo que come tiene que llegar hasta acá
const VUELTA = 900, CALLE = [['arbol', 60, 1.35, 44], ['farol', 250, 1.5, 61], ['pino', 392, 1.15, 31], ['pasto', 150, 1, 5], ['flor', 318, 1.1, 9], ['arbol', 560, 1.15, 45], ['piedra', 470, 1.2, 12], ['farol', 716, 1.5, 62], ['pasto', 640, 1.1, 7], ['pino', 830, 1.3, 33]];
export function calle(X, d) { // pasa por atrás y da la vuelta
  const { h, Q, k } = X, { COSAS } = Objetos, m = X.V.cx / k + 90; for (const [c, x, e, sd] of CALLE) { let u = ((x - d - X.V.x) % VUELTA + VUELTA) % VUELTA; if (u > VUELTA / 2) u -= VUELTA; if (abs(u) < m) COSAS[c](h, ...Q(u + X.V.x, 26), e * k, sd); }
  const raya = (y, o) => { const p = []; for (let x = -m; x <= m; x += 16) p.push(Q(X.V.x + x, y + 1.3 * sin((x + d) * .021))); X.T(p, { wob: .5, tin: 6, tout: 8, ...o }); }; raya(24, { w: 3, p: 1.5, seed: 740, cortes: .2 }); raya(-34, { w: 3.2, p: 1.8, seed: 742, cortes: .1 }); raya(-43, { w: 2.4, p: 1.2, seed: 743, cortes: .1 });
  for (let i = -5; i < 6; i++) { const u = ((i * 130 - d) % 1430 + 1430 + 715) % 1430 - 715; if (abs(u) < m) X.T([Q(X.V.x + u + 12, 22), Q(X.V.x + u - 14, -32)], { w: 2.2, p: .9, seed: 745 + i, wob: .4, tin: 2, tout: 4 }); } // las baldosas
}
export const mordida = (p, x, y, r) => p.map(q => { const dx = q[0] - x, dy = q[1] - y, d = Math.hypot(dx, dy); return d >= r || d < .01 ? q : [x + dx / d * r, y + dy / d * r]; }); // le saca un bocado redondo a una forma (en la pantalla)
export function tubo(X, p, w, col, sd) { // una manguera: p, el medio, en la pantalla; w, medio ancho. Con un trazo grueso, de noche cambiaba de color al salir de arriba de él
  const q = curve(p, false, 3), A = [], B = []; q.forEach((c, i) => { const m = q[max(0, i - 1)], n = q[min(q.length - 1, i + 1)], l = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1, x = -(n[1] - m[1]) / l * w * X.k, y = (n[0] - m[0]) / l * w * X.k; A.push([c[0] + x, c[1] + y]); B.push([c[0] - x, c[1] - y]); }); pieza(X, A.concat(B.reverse()), col, .95, sd, { w: 3 });
}
