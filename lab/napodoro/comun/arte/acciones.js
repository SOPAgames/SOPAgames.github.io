/* EL PERSONAJE EN ACCIÓN. Se dibuja entero por código, sin imágenes. Este comentario alcanza para seguirlo.

ARCHIVOS  lapiz.js: el papel y el trazo.  acciones.js (este): el personaje y qué hace.  fondos.js: los paisajes.  index.html: el reloj y los botones.

CÓMO ESTÁ HECHO
- Trazo: lapiz.js deja presión en una hoja (trazo) y pinta zonas (relleno: white tapa lo de atrás, agua es acuarela que tiñe).
  La línea vibra porque hay 6 versiones de cada dibujo (hoja.variant) que se turnan 8 veces por segundo. vivo() además mueve la forma.
- Cuerpo: un huevo, CUERPO, en unidades propias: x de -150 a 150, altura de 0 a 296. armar(P) da tres conversores a pantalla:
  M(x, altura) = un punto del cuerpo;  S(ángulo, altura) = un punto pegado a la superficie;  V(desde, x, y) = un vector suelto.
- Girar: la cara va con S, así que cambiar P.giro (0 de frente, 1.57 de perfil) la da vuelta sola. P.dir = -1 mira a la izquierda.
- Colores en C. Borde negro y grueso solo en el personaje; el fondo lleva línea más fina y clara para no ganarle.

UNA POSE es el objeto P: x, y, k (tamaño), dir, giro, rot (vuelco), sy (estirar; menos de 1 aplasta), gordo, lean, tuD y tuL (mechón),
  lid (ojos cerrados), feliz, mo y mc (boca abierta, sonrisa), redonda (boca en o), ceja, lx y ly (mirada). Lo que falta usa un valor neutro.

UN BUCLE es una función del tiempo, sin cuadros guardados: todo sale de senos y de frac(t / duración), y por eso no tiene costura.
  El peso viene de retrasar las partes: el cuerpo baja apenas después de pisar, y el mechón y la mochila un poco más tarde.
  Si el piso corre, tiene que ir a la velocidad del pie (PASO.v) o de la rueda (BICI.v); si no, patina.

ESCENA NUEVA: se dibuja de atrás para adelante. Ejemplo mínimo, saltando en el lugar:
  function salta(ho, t) {
    const h = Math.abs(sin(t * 4)), P = { x: 196, y: 430 - 50 * h, k: .6, dir: 1, giro: .6, rot: 0, sy: .92 + .12 * h, tuD: .3 - .6 * h, mc: .8 };
    const q = armar(P), T = lapiz(ho, q.lw), hombro = q.S(-1, 134);
    cuerpo(ho, T, q); mechon(ho, T, q); cara(ho, T, q);
    brazo(ho, T, q, hombro, q.V(hombro, -10, 20), q.V(hombro, -30, 60), { seed: 27 }); // hombro, codo, mano
  }
  Después: sumarla a ACCION al final de este archivo, a FONDOS en fondos.js (los planos pueden ir vacíos) y un botón en index.html.

BATERÍA: 15 dibujos por segundo, no 60. Los fondos se pintan una sola vez y después solo se corren. Con la página oculta, para. */
(function (root) {
'use strict';
const L = typeof module !== 'undefined' && module.exports ? require('./lapiz.js') : root.Lapiz;
const { noise, hash, clamp, lerp, smooth, curve } = L;
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, ALTO = 296, W = 393, H = 560; // la escena mide siempre 393 x 560
const pulse = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t)), frac = v => v - Math.floor(v);
const parpadeo = (t, cada, sd) => { const i = Math.floor(t / cada), o = t - i * cada - (.6 + hash(i + sd * 99) * (cada - 1.3)); return o > 0 && o < .17 ? 1 : 0; };
const C = { indigo: [92, 112, 200], mostaza: [251, 205, 104], ocre: [232, 156, 80], coral: [243, 126, 108], rojo: [226, 92, 78], gris: [150, 160, 192],
  cielo: [176, 212, 238], verde: [158, 192, 116], salvia: [186, 208, 164], bosque: [104, 150, 110], pino: [116, 158, 146], tronco: [184, 150, 120], arena: [236, 212, 168], mar: [96, 172, 200], hondo: [58, 126, 176] };

// ---------- mano viva ----------
let VERSION = 0, VIDA = 1;
function vivo(pts, seed, amp, largo) { // la forma misma cambia un poco en cada pasada
  const sd = seed * 61 + VERSION * 1319, G = largo || 62, n = pts.length, out = []; let d = 0, tot = 0;
  const cierra = Math.hypot(pts[0][0] - pts[n - 1][0], pts[0][1] - pts[n - 1][1]) < 1;
  for (let i = 1; i < n; i++) tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const ox = noise(1.5, sd + 7) * amp * .45, oy = noise(2.5, sd + 8) * amp * .45;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (i) d += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    let q = noise(d / G, sd) + .2 * noise(d / (G * .5), sd + 1); if (cierra) q = lerp(q, noise((d - tot) / G, sd) + .2 * noise((d - tot) / (G * .5), sd + 1), smooth(.8, 1, d / tot));
    q *= amp * VIDA; out.push([pts[i][0] - (b[1] - a[1]) / l * q + ox * VIDA, pts[i][1] + (b[0] - a[0]) / l * q + oy * VIDA]);
  }
  return out;
}
const corte = (p, a, b) => { const n = p.length - 1; return p.slice(Math.round(a * n), Math.round(b * n) + 1); };
function ovalo(cx, cy, rx, ry, n, rot) { const o = [], c = cos(rot || 0), s = sin(rot || 0); n = n || 20; for (let i = 0; i < n; i++) { const a = i / n * TAU, x = cos(a) * rx, y = sin(a) * ry; o.push([cx + x * c - y * s, cy + x * s + y * c]); } return o; }
const cerrar = p => p.concat([p[0]]);
const luz = f => (t, nx, ny) => 1 + f * clamp(nx * .62 + ny * .78, -1, 1); // más peso abajo a la derecha
// color aguado con el borde apenas más cargado, como cuando se seca
function lavado(ho, pts, col, d, borde, seed) {
  ho.relleno(pts, { agua: col, f: typeof d === 'function' ? d : () => d });
  if (borde) for (const [b, i] of [['r', 0], ['v', 1], ['z', 2]]) ho.trazo(pts, { buf: b, w: 2.6, p: -Math.log(col[i] / 255) * borde, seed: seed || 9, wob: .5, tin: 6, tout: 6 });
}

// ---------- el cuerpo ----------
const CUERPO = [[-90, 3], [-125, 16], [-145, 54], [-149, 108], [-143, 166], [-124, 220], [-86, 268], [-34, 292], [22, 294], [78, 274], [120, 228], [142, 172], [150, 110], [147, 54], [128, 16], [94, 3]];
const PERFIL = CUERPO.slice(9).concat([[60, 0]]);
const radio = h => { for (let i = 0; i < PERFIL.length - 1; i++) if (h <= PERFIL[i][1] && h >= PERFIL[i + 1][1]) { const f = (PERFIL[i][1] - h) / (PERFIL[i][1] - PERFIL[i + 1][1] || 1); return lerp(PERFIL[i][0], PERFIL[i + 1][0], f); } return h > 274 ? 78 * Math.sqrt(Math.max(0, (300 - h) / 26)) : 100; };

/* P: x,y (dónde apoya el cuerpo), k (tamaño), dir (1 derecha, -1 izquierda), giro (0 de frente, 1.57 de perfil), rot (vuelco), sy, gordo, lean */
function armar(P) {
  const f = sin(P.giro), k = P.k, anc = Math.pow(P.sy, -.8), cr = cos(P.rot || 0), sr = sin(P.rot || 0), q = {};
  const pant = (X, Y) => [P.x + P.dir * (X * cr + Y * sr) * k, P.y - (-X * sr + Y * cr) * k];
  const forma = (x, h) => { // visto de costado: la panza va para adelante, la espalda queda más derecha y la frente se retira
    const u = clamp(h / ALTO, 0, 1), panza = Math.exp(-Math.pow((h - 96) / 74, 2));
    return x * (1 - .10 * f) + (x > 0 ? 10 * f * panza : 9 * f * Math.exp(-Math.pow((h - 70) / 60, 2)) * Math.min(1, -x / 100)) - 7 * f * u * u; };
  q.M = (x, h) => { const u = h / ALTO, ab = 1 - smooth(0, .85, u); return pant(forma(x, h) * lerp(1, anc, .55 + .45 * ab) * (1 + (P.gordo || 0) * (.25 + .75 * ab)) + (P.lean || 0) * Math.pow(Math.max(0, u), 1.4) * ALTO, h * P.sy); };
  q.S = (a, h) => { const p = q.M(radio(h) * sin(a + P.giro), h); p.push(cos(a + P.giro)); return p; }; // un punto pegado a la superficie: ángulo desde la nariz y altura
  q.V = (o, x, y) => [o[0] + P.dir * (x * cr + y * sr) * k, o[1] - (-x * sr + y * cr) * k]; // un vector suelto desde o
  q.lw = Math.max(.66, Math.min(1.15, k)); q.k = k; q.f = f; q.P = P; return q;
}
const lapiz = (ho, lw) => (pts, o) => ho.trazo(pts, Object.assign({}, o, { w: (o.w || 3) * lw }));

function rama(S, M, E, r0, r1) { // brazo o pierna: hombro, codo, mano
  const c = [], n = 12, izq = [], der = []; let dir = 0;
  for (let i = 0; i <= n; i++) { const t = i / n, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t; c.push([a * S[0] + b * M[0] + d * E[0], a * S[1] + b * M[1] + d * E[1]]); }
  for (let i = 0; i <= n; i++) {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, t = i / n;
    const r = lerp(r0, r1, smooth(0, .7, t)) * (1 + .07 * sin(t * Math.PI)); izq.push([c[i][0] + nx * r, c[i][1] + ny * r]); der.push([c[i][0] - nx * r, c[i][1] - ny * r]); dir = Math.atan2(b[1] - a[1], b[0] - a[0]);
  }
  const pu = []; for (let i = 1; i < 8; i++) { const a = dir + Math.PI / 2 - i / 8 * Math.PI; pu.push([E[0] + cos(a) * r1 * 1.06, E[1] + sin(a) * r1 * 1.02]); }
  const tr = p => p.filter((_, i) => i % 3 === 0);
  return { u: curve(tr(izq).concat(pu.filter((_, i) => i % 2 === 0), tr(der).reverse()), false, 2.5), izq: curve(tr(izq), false, 2.5), der: curve(tr(der), false, 2.5), dir, H: E, r: r1, c };
}
const eje = (b) => (x, y) => { let m = 1e9, q = 0, n = 0; const e = b.c; for (let i = 0; i < 12; i++) { const a = e[i], c = e[i + 1], vx = c[0] - a[0], vy = c[1] - a[1], l = vx * vx + vy * vy || 1, f = clamp(((x - a[0]) * vx + (y - a[1]) * vy) / l, 0, 1), px = a[0] + vx * f, py = a[1] + vy * f, d = (px - x) * (px - x) + (py - y) * (py - y); if (d < m) { m = d; q = i + f; n = (x - px) * .45 + (y - py) * .9; } } return [q / 12, n / b.r]; };

function brazo(ho, T, q, S, M, E, o) { // o.detras: pasa por atrás del cuerpo
  const b = rama(S, M, E, (o.r || 23) * q.k, (o.r || 23) * .93 * q.k), u = vivo(b.u, o.seed, 1.5 * q.lw, 46), e = eje(b);
  ho.relleno(u, o.detras ? { tapa: 1, white: 1 } : { tapa: 1, white: 1, f: (x, y) => smooth(.02, .28, e(x, y)[0]) }); // cerca del hombro se funde con el cuerpo
  ho.relleno(u, { agua: C.gris, f: (x, y) => { const z = e(x, y); return (o.detras ? .28 : 0) + .66 * smooth(-.1, 1.15, z[1]) * (o.detras ? 1 : smooth(.12, .5, z[0])); } });
  const ti = o.detras ? 4 : 26 * q.k;
  T(corte(u, 0, .60), { w: 4.1, p: 2.2, seed: o.seed, wob: .7, tin: ti, tout: 14, weight: luz(.28) }); T(corte(u, .50, 1), { w: 4.1, p: 2.2, seed: o.seed + 4, wob: .7, tin: 12, tout: ti, weight: luz(.28) });
  if (o.dedos !== 0) for (const g of [-.42, .28]) { const a = b.dir + g, r = b.r; T(curve([1, .7, .44].map((z, i) => [b.H[0] + cos(a + i * .07) * r * z, b.H[1] + sin(a + i * .07) * r * z]), false, 1.5), { w: 3, p: 1.8, seed: o.seed + 9 + g * 10, wob: .3, tin: 1, tout: 6 }); }
}
function pierna(ho, T, q, S, M, E, pie, o) { // pie: inclinación, positiva = punta para arriba
  const k = q.k, d = q.P.dir, lejos = o.lejos ? .34 : 0, a = -pie * d, ca = cos(a), sa = sin(a), R = (x, y) => [E[0] + (x * d * ca - y * sa) * k, E[1] + (x * d * sa + y * ca) * k];
  const z = vivo(curve([[-20, 3], [-17, -10], [0, -16], [20, -13], [36, -3], [37, 9], [22, 13], [0, 13], [-15, 12]].map(p => R(p[0], p[1])), true, 2), o.seed, 1.2, 40), b = rama(S, M, E, 25 * k, 17.5 * k);
  ho.relleno(z, { tapa: 1, white: 1 }); ho.relleno(z, { agua: C.gris, f: (x, y) => lejos + .6 * smooth(-.2, 1.1, ((y - E[1]) / k + 2) / 15) });
  T(cerrar(z), { w: 4, p: 2.2, seed: o.seed, wob: .5, tin: 2, tout: 4, weight: luz(.3) });
  const t = b.izq.concat(b.der.slice().reverse()); ho.relleno(t, { tapa: 1, white: 1 }); const e = eje(b); ho.relleno(t, { agua: C.gris, f: (x, y) => lejos + .5 * smooth(-.1, 1.2, e(x, y)[1]) });
  for (const [l, s] of [[b.izq, 1], [b.der, 2]]) T(vivo(corte(l, 0, .93), o.seed + s, 1, 40), { w: 4, p: 2.1, seed: o.seed + s, wob: .5, tin: 2, tout: 6 });
}

function cuerpo(ho, T, q) {
  const { M, k, lw } = q, d = q.P.dir, cu = vivo(curve(CUERPO.map(p => M(p[0], p[1])), false, 3), 11, 2.4 * lw), cerr = cu.concat([M(60, -1), M(0, 1), M(-60, -1)]);
  ho.relleno(cerr, { tapa: 1, white: 1 });
  const a = M(-148, 70), b = M(148, 70), mid = (a[0] + b[0]) / 2, semi = Math.abs(b[0] - a[0]) / 2, piso = (a[1] + b[1]) / 2 + 70 * k, alto = ALTO * q.P.sy * k;
  ho.relleno(cerr, { agua: C.gris, f: (x, y) => { const u = (x - mid) / semi, v = (piso - y) / alto - .42, r = Math.sqrt(u * u + v * v / .34), e = u * .85 - v * .75; return e <= 0 ? 0 : .66 * smooth(.6, 1.08, r) * Math.min(1, e * 1.5); } });
  for (let i = 0; i < 9; i++) { // rayado del lado de la sombra, siempre a la derecha
    const f = i / 8, h0 = lerp(196, 26, f), len = (10 + 22 * sin(Math.min(1, f * 1.12) * Math.PI * .62)) * (1 + .22 * noise(i * 2.3, 8)), pts = [];
    for (let j = 0; j <= 4; j++) { const z = j / 4, h = Math.max(7, h0 - 30 * z - 6 * z * z); pts.push(M(d * (radio(h) - 6 - len * z), h)); } T(curve(pts, false, 3), { w: 2.4, p: .5 + .12 * f, wob: .7, tin: 5, tout: 22 * k, seed: 100 + i });
  }
  const c = d > 0 ? cu : cu.slice().reverse(); // el lado pesado del contorno también queda a la derecha
  T(corte(c, 0, .53), { w: 4.1, p: 2.3, seed: 1, tin: 12, tout: 26, cortes: .16, weight: luz(.32) }); T(corte(c, .47, 1), { w: 4.6, p: 2.5, seed: 2, tin: 20, tout: 10, cortes: .10, weight: luz(.40) });
  T(corte(c, .70, .96).map(p => [p[0] + 2 * lw, p[1] + 1.2 * lw]), { w: 2.2, p: .9, seed: 4, wob: 1.6, tin: 30, tout: 26, cortes: .5 });
  T(curve([M(-99, 5), M(-62, 0), M(-20, 2.5), M(22, 2), M(64, 0), M(104, 6)], false, 3), { w: 4.6, p: 2.4, seed: 6, wob: .8, tin: 10, tout: 14 });
}

function mechon(ho, T, q) {
  const P = q.P, O = q.M(-4 - 6 * q.f, 288), D = clamp(P.tuD || 0, -.5, 1.3), a0 = P.tuL || 0;
  const F = [[-27, -7], [-34, 9], [-40, 27], [-26, 42], [-5, 40], [5, 27], [17, 35], [33, 30], [37, 15], [27, 1], [22, -8]];
  const R = p => { const h = Math.max(0, p[1]) / 42, an = a0 * h - D * 1.05 * h, x = p[0] * (1 - .12 * q.f) * (1 + .1 * D * h), y = p[1] * (1 - .30 * Math.max(0, D)), c = cos(an), s = sin(an); return q.V(O, x * c + y * s, -x * s + y * c); };
  const c = vivo(curve(F.map(R), false, 2), 31, 1.5 * Math.min(1, q.k), 34), pu = R([0, 42]), ax = pu[0] - O[0], ay = pu[1] - O[1], a2 = ax * ax + ay * ay;
  ho.relleno(c, { tapa: 1, white: 1 });
  ho.relleno(c.map(z => [lerp(O[0] + ax * .4, z[0], .94), lerp(O[1] + ay * .4, z[1], .94)]), { agua: C.indigo, f: (x, y) => { const u = ((x - O[0]) * ax + (y - O[1]) * ay) / a2, d = Math.sqrt(((x - O[0]) * (x - O[0]) + (y - O[1]) * (y - O[1])) / a2); return 1.2 * smooth(.2, 1.08, lerp(u, d, .45 * smooth(.25, .6, d))); } });
  T(corte(c, .02, .53), { w: 4.1, p: 2.3, seed: 71, wob: .6, tin: 8, tout: 8 }); T(corte(c, .50, .985), { w: 4.2, p: 2.4, seed: 72, wob: .6, tin: 6, tout: 10 });
  T(curve([R([5, 28]), R([1, 17]), R([-9, 11]), R([-17, 15])], false, 2), { w: 3.3, p: 1.8, seed: 73, wob: .4, tin: 2, tout: 9 });
}

// La cara va pegada a la superficie: al girar, el ojo de lejos se angosta y se acerca al borde
function cara(ho, T, q) {
  const { S, k, P } = q, h = (P.fy || .635) * ALTO, OJO = .36;
  for (const s of [-1, 1]) { // rubor: una mancha despareja y rayitas de lápiz coral, no un círculo
    const a = s * (OJO + .31), c = S(a, h - 31), tope = S(Math.PI / 2 - P.giro - .06, h - 31)[0]; if (c[2] < .36) continue;
    const e = Math.min(1, c[2] + .12), j = i => noise(i + .5, VERSION * 31 + s * 5) * 1.2 * VIDA, X = c[0] + j(1), Y = c[1] + j(2), rr = 22 * k, lim = p => [P.dir > 0 ? Math.min(p[0], tope) : Math.max(p[0], tope), p[1]];
    const z = vivo(curve([[-21, 2], [-15, -10], [-2, -12], [9, -14], [20, -5], [18, 7], [5, 9], [-7, 14], [-17, 11]].map(p => lim([X + p[0] * k * e * P.dir, Y + p[1] * k])), true, 2), 50 + s, 1.5 * k / .6, 15);
    lavado(ho, z, C.coral, (x, y) => (P.rubor || 1) * (.78 - .62 * Math.min(1, Math.hypot((x - X) / e, (y - Y) * 1.3) / rr)));
    for (const i of [-1.5, -.5, .5, 1.5]) { const l = [lim([X + (i * 8 + 5) * k * e, Y - (9 - i) * k]), lim([X + (i * 8 - 4) * k * e, Y + (8 + i) * k])]; for (const [b, n] of [['r', 0], ['v', 1], ['z', 2]]) ho.trazo(l, { buf: b, w: 2.6 * q.lw, p: -Math.log(C.coral[n] / 255) * 1.1, seed: 58 + i * 2 + s * 9, wob: .4, tin: 2, tout: 5 }); }
  }
  for (const s of [-1, 1]) ojo(ho, T, q, S(s * OJO, h), s);
  if (P.ceja) for (const s of [-1, 1]) { const g = z => S(s * OJO + z, h + 35 + P.ceja * 6 - 22 * z * z * 4), c = S(s * OJO, h); if (c[2] > .2) T(curve([g(-.11), g(0), g(.11)], false, 1.5), { w: 4.4, p: 2.1, wob: .3, tin: 3, tout: 4, seed: 360 + s }); }
  // boca
  const an = P.ancho || .165, mo = P.mo || 0, mc = P.mc === undefined ? .7 : P.mc, y0 = h - 30, b = (z, dh) => S(z * an, y0 + dh);
  if (mo > .08) {
    const up = [], dn = []; for (let i = 0; i <= 8; i++) { const x = i / 4 - 1, z = Math.sqrt(Math.max(0, 1 - x * x)); up.push(b(x, P.redonda ? z * 11 * mo : 5 * x * x - 1)); dn.push(b(x, P.redonda ? -z * 19 * mo : 5 * x * x - 1 - z * (6 + 21 * mo))); }
    const c = curve(up.concat(dn.slice(1, -1).reverse()).map(p => [p[0], p[1]]), true, 2); ho.relleno(c, { tapa: 1, white: 1 }); ho.relleno(c, { add: 2.6 });
    if (mo > .35) { const l = b(.1, P.redonda ? -13 * mo : -5 - 17 * mo), xs = c.map(p => p[0]), an2 = (Math.max(...xs) - Math.min(...xs)) / 2, ton = ovalo(l[0], l[1], an2 * .55, 6.5 * mo * k, 14); ho.relleno(ton, { tapa: 1, white: 1 }); ho.relleno(ton, { agua: C.coral, f: () => 1.15 }); }
    T(cerrar(c), { w: 3.2, p: 2.2, wob: .3, tin: 1, tout: 1, seed: 350 });
  } else {
    const p = []; for (let i = 0; i <= 6; i++) { const x = i / 3 - 1; p.push(b(x, -14 * mc * (.5 - x * x))); }
    T(curve(p.map(z => [z[0], z[1]]), false, 1.5), { w: 4.2, p: 2.4, wob: .3, tin: 3, tout: 4, seed: 351 });
  }
}
function ojo(ho, T, q, c, s) {
  const P = q.P, k = q.k, e = c[2]; if (e < .14) return;
  const lid = clamp(P.lid || 0, 0, 1) > .5 ? 1 : 0, N = i => noise(i + .5, VERSION * 53 + s), rx = 15.5 * k * Math.pow(e, .8) * (1 + .05 * VIDA * N(6)), ry = 22 * k * (1 + .05 * VIDA * N(7));
  const x0 = c[0] + (P.lx || 0) * 3.4 * k * P.dir + N(4) * .8 * VIDA, y0 = c[1] - (P.ly || 0) * 4 * k + N(5) * .8 * VIDA;
  if (lid) { const a = P.feliz ? -1 : 1, G = rx * 1.36, p = []; for (let i = 0; i <= 6; i++) { const x = i / 3 - 1; p.push([x0 + x * G, y0 + a * (.62 - x * x) * ry * .5]); } const l = curve(p, false, 1.5); T(l, { w: 4.9, p: 2.5, wob: .3, tin: 4, tout: 5, seed: 400 + s }); return; }
  const o = curve(ovalo(x0, y0, rx, ry, 12, -.05 * P.dir + (P.rot || 0) * P.dir), true, 2);
  ho.relleno(o, { tapa: 1, white: 1 }); ho.relleno(o, { add: 3 }); T(cerrar(o), { w: 2.4, p: 1.5, wob: .3, tin: 1, tout: 1, seed: 430 + s });
  ho.relleno(ovalo(x0 + rx * .26, y0 - ry * .40, rx * .32, Math.max(rx * .38, ry * .22), 12, .3), { tapa: 1, white: 1 });
}
function sombra(ho, T, x, y, a, b, d) { ho.relleno(ovalo(x, y, a, b, 26), { agua: C.gris, f: (X, Y) => { const r = Math.pow((X - x) / a, 2) + Math.pow((Y - y) / b, 2); return r < 1 ? d * (1 - r) : 0; } }); }

// ==================== BOSQUE ====================
const PASO = { T: 1.02, S: 92, apoyo: .6, k: .6, y: 432, x: 190 }; PASO.v = PASO.S / (PASO.apoyo * PASO.T) * PASO.k; // el piso corre justo a la velocidad del pie apoyado: no patina
function pisada(p) { // recorrido del pie: x adelante, y altura, a inclinación
  p = frac(p); const S = PASO.S, A = PASO.apoyo;
  if (p < A) { const q = p / A; return { x: S * (.5 - q), y: 10 * smooth(.80, 1, q), a: .42 * (1 - smooth(0, .16, q)) - .62 * smooth(.74, 1, q) }; }
  const q = (p - A) / (1 - A), e = q * q * (3 - 2 * q); return { x: S * (e - .5) - 5 * sin(q * Math.PI * 2), y: 10 * (1 - q) + 27 * Math.pow(sin(q * Math.PI), .9), a: lerp(-.62, .42, smooth(.05, .8, q)) };
}
function bosque(ho, t) {
  const f = t / PASO.T, k = PASO.k, dos = c => cos(2 * TAU * (f - c)), uno = c => sin(TAU * (f - c));
  const baj = dos(.075), mira = pulse(t % 9, 3.2, 3.7, 6.2, 6.8), sil = pulse((t + 3) % 9, 0, .3, 2.6, 2.9);
  const P = { x: PASO.x + 2.5 * uno(.1), y: PASO.y - (39 - 7 * baj) * k, k, dir: 1, giro: .74 + .05 * uno(.2) - .10 * mira, rot: .035 + .050 * uno(.30), sy: 1 - .036 * dos(.10), gordo: .035 * dos(.10), lean: .018 * dos(.2),
    tuD: .10 + .24 * dos(.24), tuL: -.13 * uno(.42), lid: parpadeo(t, 3.3, 4), mc: .75, mo: sil * .34, redonda: sil > .1, ancho: sil > .1 ? .055 : .165, ly: 1.1 * mira, lx: .5 * mira, ceja: mira > .5 ? mira : 0 };
  const q = armar(P), T = lapiz(ho, q.lw), { M, S, V } = q, pi = [pisada(f), pisada(f + .5)];
  for (const [i, z] of [[1, 9], [0, -6]]) { const p = pi[i]; sombra(ho, T, PASO.x + p.x * k + 8, PASO.y + (3 - z * .35), 34 * k * (1 - p.y / 90), 6, .5 * (1 - p.y / 60)); }
  sombra(ho, T, P.x + 6, PASO.y + 3, 128 * k, 13, .9);
  const pata = (i, dx, dy) => { const p = pi[i], A = [PASO.x + (dx + p.x) * k, PASO.y + (dy - 12 - p.y) * k], B = M(dx * .9 + p.x * .22, 24), cod = [(A[0] + B[0]) / 2 + (9 + p.y * .5) * k, (A[1] + B[1]) / 2]; pierna(ho, T, q, B, cod, A, p.a, { seed: 60 + i * 5, lejos: i }); };
  hojas(ho, T, t);
  // brazo de lejos y mochila, atrás del cuerpo
  const br = s => { const w = sin(TAU * (f - .02)) * s; return [w, Math.max(0, w)]; };
  pata(1, 26, -9);
  { const [w, u] = br(-1), A = S(1.25, 128), E = V(A, 26 + 40 * w, -56 + 24 * u); brazo(ho, T, q, V(A, -50, -8), V(A, -4 + 10 * w, -40), E, { seed: 21, detras: 1 }); } // el hombro queda tapado por el cuerpo: asoma solo del codo para abajo
  mochila(ho, T, q, dos(.20));
  pata(0, -22, 5);
  cuerpo(ho, T, q); mechon(ho, T, q); cara(ho, T, q);
  // tirante de la mochila: sale de arriba, pasa por delante del hombro y vuelve por abajo del brazo hasta la espalda. El brazo sale por el medio
  { const z = [[-2.28, 196], [-1.86, 218], [-1.44, 208], [-1.10, 178], [-.98, 142], [-1.08, 106], [-1.44, 80], [-1.9, 67], [-2.35, 62]], eje = curve(z.map(p => S(p[0], p[1])), false, 3), a = [], b = [], g = 6.5 * k;
    eje.forEach((p, i) => { const u = eje[Math.max(0, i - 1)], v = eje[Math.min(eje.length - 1, i + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, x = -(v[1] - u[1]) / l * g, y = (v[0] - u[0]) / l * g; a.push([p[0] + x, p[1] + y]); b.push([p[0] - x, p[1] - y]); });
    const cinta = a.concat(b.slice().reverse()); ho.relleno(cinta, { tapa: 1, white: 1 }); lavado(ho, cinta, C.ocre, 1); T(a, { w: 3.6, p: 1.9, seed: 520, wob: .5, tin: 3, tout: 3 }); T(b, { w: 3.6, p: 1.9, seed: 528, wob: .5, tin: 3, tout: 3 }); }
  { const [w, u] = br(1), A = S(-1.32, 146), E = V(A, 14 + 46 * w, -76 + 22 * u + 7 * Math.max(0, -w)); brazo(ho, T, q, A, V(A, 0 + 5 * w, -46), E, { seed: 27 }); }
  if (sil > .3) for (let i = 0; i < 2; i++) nota(T, S(.02, 158), (t * .7 + i * .5) % 1, i, k); // va silbando
}
function nota(T, o, f, i, k) {
  const x = o[0] + 22 + f * 44 + 6 * sin(f * 7 + i), y = o[1] - 6 - f * 62, a = 1.9 * smooth(0, .15, f) * (1 - smooth(.7, 1, f)), z = .8 + .3 * i; if (a < .1) return;
  T(curve(cerrar(ovalo(x, y, 4.4 * z, 3.2 * z, 8, -.4)), false, 1), { w: 4.6, p: a, seed: 540 + i, wob: .3, tin: 1, tout: 1 }); T([[x + 4 * z, y - 1], [x + 5 * z, y - 17 * z]], { w: 3, p: a, seed: 542 + i, wob: .3, tin: 1, tout: 2 }); T(curve([[x + 5 * z, y - 17 * z], [x + 10 * z, y - 13 * z], [x + 11 * z, y - 7 * z]], false, 1), { w: 3.2, p: a, seed: 544 + i, wob: .3, tin: 1, tout: 4 });
}
function mochila(ho, T, q, b) {
  const O = q.M(-136, 58), R = (x, y) => q.V(O, x, y - 3 * b * smooth(0, 60, y)), c = vivo(curve([[18, 0], [-22, -2], [-42, 14], [-46, 62], [-40, 108], [-16, 126], [22, 122]].map(p => R(p[0], p[1])), false, 2), 81, 1.4, 44);
  ho.relleno(c, { tapa: 1, white: 1 }); const lo = R(-44, 30), hi = R(0, 122);
  lavado(ho, c, C.mostaza, (x, y) => .75 + .35 * smooth(hi[1], lo[1], y), .3, 82); T(c, { w: 4.2, p: 2.3, seed: 83, wob: .6, tin: 6, tout: 6, weight: luz(.3) });
  const s = curve([R(-45, 74), R(-30, 64), R(-8, 62), R(20, 64)], false, 2); T(s, { w: 3.4, p: 2, seed: 84, wob: .5, tin: 2, tout: 5 });
  const e = R(-22, 63); const h = ovalo(e[0], e[1], 5.5 * q.k, 6.5 * q.k, 10); ho.relleno(h, { tapa: 1, white: 1 }); lavado(ho, h, C.rojo, 1); T(cerrar(h), { w: 2.6, p: 1.8, seed: 85, wob: .2, tin: 1, tout: 1 });
  // manta enrollada arriba
  const m = vivo(curve([[-44, 122], [-52, 134], [-44, 147], [0, 150], [22, 146], [22, 124], [-10, 121]].map(p => R(p[0], p[1])), true, 2), 86, 1.2, 30); ho.relleno(m, { tapa: 1, white: 1 }); lavado(ho, m, C.indigo, .8, .25, 87); T(cerrar(m), { w: 4, p: 2.2, seed: 88, wob: .5, tin: 2, tout: 3 });
  T(curve([R(-40, 142), R(-45, 135), R(-39, 129), R(-34, 135), R(-39, 138)], false, 1), { w: 2.6, p: 1.7, seed: 89, wob: .3, tin: 1, tout: 3 });
}
function hojas(ho, T, t) { // caen despacio y se van con el camino
  for (let i = 0; i < 4; i++) {
    const d = 6.2 + i * .9, f = frac(t / d + i * .29), n = Math.floor(t / d + i * .29), x0 = 130 + 290 * hash(n * 7 + i * 31), x = x0 - PASO.v * .75 * f * d * .62 + 16 * sin(f * 11 + i), y = 96 + 330 * f, a = sin(f * 11 + i + 1) * .9 + i, r = 6.4, op = smooth(0, .06, f) * (1 - smooth(.92, 1, f));
    if (op < .1 || x < 24 || x > 372) continue; const cs = cos(a), sn = sin(a), R = (u, v) => [x + (u * cs - v * sn), y + (u * sn + v * cs)], c = curve([R(-r, 0), R(-r * .2, -r * .55), R(r * 1.1, 0), R(-r * .2, r * .55)], true, 1);
    ho.relleno(c, { white: op }); lavado(ho, c, i % 2 ? C.ocre : C.mostaza, 1.1 * op); T(cerrar(c), { w: 2.4, p: 1.4 * op, seed: 560 + i, wob: .3, tin: 1, tout: 1 }); T([R(-r * 1.6, 0), R(r * .5, 0)], { w: 2, p: 1.1 * op, seed: 565 + i, wob: .2, tin: 1, tout: 2 });
  }
}

// ==================== BICICLETA ====================
const BICI = { k: .5, y: 424, x: 196, v: 300, R: 62, eje: 122, largo: 1310 }; // largo: cada cuánto se repite el camino, en unidades del personaje
const camino = x => { const a = x / BICI.largo * TAU, b = ((x % BICI.largo) + BICI.largo) % BICI.largo; return 9 * sin(a) + 5 * sin(2 * a + 1) + 13 * Math.exp(-Math.pow((b - 700) / 30, 2)) + 9 * Math.exp(-Math.pow((b - 790) / 26, 2)); }; // lomas suaves y dos montículos
const apoya = x => { let m = -99; for (let u = -54; u <= 54; u += 6) m = Math.max(m, camino(x + u) + Math.sqrt(BICI.R * BICI.R - u * u) - BICI.R); return m; }; // a qué altura queda una rueda ahí: es redonda, así que toca el montículo antes de tenerlo debajo
function bici(ho, t) {
  const B = BICI, k = B.k, s = t * B.v, c0 = s + B.x / k, hT = apoya(c0 - B.eje), hD = apoya(c0 + B.eje), rot = -Math.atan2(hD - hT, B.eje * 2), hM = (hT + hD) / 2;
  const golpe = (apoya(c0 + B.eje + 26) - apoya(c0 + B.eje - 26)) / 26, tarde = (apoya(c0 - B.eje - 10) - apoya(c0 - B.eje - 60)) / 26, g = -s / B.R, pe = s / B.R / 1.35, vi = t * 5.4;
  const cr = cos(rot), sr = sin(rot), m = (x, h) => [B.x + (x * cr + h * sr) * k, B.y - (hM + (-x * sr + h * cr)) * k], sube = 5 * sin(2 * pe) * .5 - tarde * 6;
  const as = m(-34, 118 + sube), wo = pulse((t + 1.5) % 7, 0, .35, 2.4, 2.8);
  const P = { x: as[0], y: as[1], k, dir: 1, giro: .98 - .16 * wo, rot: rot + .15 + .022 * sin(2 * pe + .6) + golpe * .05, sy: .99 + .012 * sin(2 * pe) - .06 * clamp(tarde, -1, 1), gordo: .03 + .06 * clamp(tarde, -1, 1), lean: .015 * sin(2 * pe),
    tuD: .72 + .10 * sin(vi) + .05 * sin(vi * 2.3) - .3 * tarde, tuL: 0, lid: Math.max(parpadeo(t, 3.6, 2), wo > .5 ? 1 : 0), feliz: wo > .5, mc: .8, mo: Math.max(.5 * wo, .55 * clamp(Math.abs(golpe) * 1.6 - .25, 0, 1)), ancho: .17 };
  const q = armar(P), T = lapiz(ho, q.lw), { M, S, V } = q;
  sombra(ho, T, B.x + 6, B.y - camino(c0) * k * .6 + 3, 104, 9, 1);
  const ped = a => { const z = pe + a; return [16 + 25 * sin(z), 66 + 25 * cos(z)]; }, pata = (a, dx, se, le) => { const p = ped(a), A = m(p[0] - 4, p[1] + 17), D = M(dx, 26), n = [(A[0] + D[0]) / 2 + 22 * k, (A[1] + D[1]) / 2 - 10 * k]; pierna(ho, T, q, D, n, A, -.12 - .22 * sin(pe + a + .5) - rot, { seed: se, lejos: le }); };
  const tubo = (a, b, w) => { const p = m(a[0], a[1]), z = m(b[0], b[1]), l = Math.hypot(z[0] - p[0], z[1] - p[1]) || 1, nx = -(z[1] - p[1]) / l * w * k, ny = (z[0] - p[0]) / l * w * k, c = [[p[0] + nx, p[1] + ny], [z[0] + nx, z[1] + ny], [z[0] - nx, z[1] - ny], [p[0] - nx, p[1] - ny]]; ho.relleno(c, { tapa: 1, white: 1 }); lavado(ho, c, C.rojo, .95); T([c[0], c[1]], { w: 2.9, p: 1.9, seed: a[0] + 700, wob: .4, tin: 1, tout: 2 }); T([c[3], c[2]], { w: 2.9, p: 1.9, seed: a[0] + 701, wob: .4, tin: 1, tout: 2 }); };
  // banderín, pedalier y pierna de lejos
  { const a = m(-B.eje - 6, B.R), b = m(-B.eje - 62 - 5 * sin(vi * .7), 282); T(curve([a, m(-B.eje - 22, 160), b], false, 3), { w: 2.8, p: 1.9, seed: 710, wob: .4, tin: 1, tout: 1 });
    const on = (i, y) => [b[0] - i * 42 * k, b[1] + (y * (1 - i * .92) + 7 * i * sin(vi * 1.6 + i * 3.4) + 14 * y / 30) * k], up = [], dn = []; for (let i = 0; i <= 4; i++) { up.push(on(i / 4 * 1.15, 0)); dn.push(on(i / 4 * 1.15, 34)); } const c = curve(up, false, 2).concat(curve(dn, false, 2).reverse()); ho.relleno(c, { tapa: 1, white: 1 }); lavado(ho, c, C.mostaza, 1.1, .2, 712); T(cerrar(c), { w: 3, p: 1.9, seed: 713, wob: .4, tin: 1, tout: 2 }); }
  const pd = (a, se) => { const c = m(16, 66), p = ped(a), e = m(p[0], p[1]); T([c, e], { w: 4.4, p: 2.2, seed: se, wob: .2, tin: 1, tout: 1 }); T([m(p[0] - 16, p[1]), m(p[0] + 16, p[1])], { w: 5, p: 2.2, seed: se + 1, wob: .2, tin: 1, tout: 1 }); };
  pd(Math.PI, 720); pata(Math.PI, 34, 65, 1);
  { const A = S(.75, 138), E = m(136, 212); brazo(ho, T, q, A, V(A, 26, -34), E, { seed: 21, detras: 1, r: 21 }); }
  for (const [x, a0] of [[-B.eje, 0], [B.eje, .3]]) rueda(ho, T, m(x, B.R), B.R * k, -g + a0, k, x);
  tubo([-B.eje, B.R], [16, 66], 4); tubo([16, 66], [-26, 128], 5); tubo([-B.eje, B.R], [-24, 116], 3.4); tubo([16, 66], [88, 146], 5); tubo([-22, 112], [84, 152], 5); tubo([B.eje, B.R], [84, 164], 4.4);
  { const p = [m(83, 160), m(80, 196), m(100, 214), m(132, 208)]; T(curve(p, false, 2), { w: 5.4, p: 2.4, seed: 730, wob: .3, tin: 1, tout: 1 }); }
  { const a = vivo(curve([[-62, 126], [-58, 116], [-26, 114], [6, 119], [4, 127], [-30, 130]].map(z => m(z[0], z[1])), true, 2), 731, .8, 30); ho.relleno(a, { tapa: 1, white: 1 }); ho.relleno(a, { add: 2.4 }); T(cerrar(a), { w: 3, p: 2, seed: 732, wob: .3, tin: 1, tout: 1 }); }
  canasto(ho, T, m, k, golpe, vi);
  { const c = m(16, 66), r = 13 * k; const o = ovalo(c[0], c[1], r, r, 12); ho.relleno(o, { tapa: 1, white: 1 }); lavado(ho, o, C.gris, .9); T(cerrar(o), { w: 3, p: 2, seed: 734, wob: .2, tin: 1, tout: 1 }); }
  pd(0, 722); pata(0, -4, 60, 0);
  cuerpo(ho, T, q); mechon(ho, T, q); cara(ho, T, q);
  { const A = S(-1.18, 134), E = m(124, 204); brazo(ho, T, q, A, V(A, 66, -44), E, { seed: 27, r: 21 }); }
  for (let i = 0; i < 4; i++) { const f = frac(t * 1.9 + i * .37), n = Math.floor(t * 1.9 + i * .37), y = lerp(200, 392, hash(n * 5 + i * 17)), x = 96 - f * 60, l = 20 + 22 * hash(n + i); T([[x, y], [x - l, y + 1]], { w: 2.6, p: 1.2 * sin(f * Math.PI), seed: 740 + i, wob: .6, tin: 6, tout: 14 }); } // viento
  for (let i = 0; i < 3; i++) { const f = frac(t * 2.1 + i / 3), p = m(-B.eje - 16 - f * 62, 4 + f * 16), r = (4 + 11 * f) * .9; T(curve(corte(cerrar(ovalo(p[0], p[1], r, r * .8, 10)), .3, 1), false, 1.5), { w: 2.4, p: 1.3 * (1 - f), seed: 745 + i, wob: .5, tin: 2, tout: 6 }); } // polvo
}
function rueda(ho, T, c, r, a, k, id) {
  const o = vivo(cerrar(curve(ovalo(c[0], c[1], r, r, 22), true, 2)), 750 + id, .8, 40);
  ho.relleno(o, { white: .30 }); for (let i = 0; i < 8; i++) { const z = a + i / 8 * TAU; T([[c[0] + cos(z) * 3, c[1] + sin(z) * 3], [c[0] + cos(z) * r * .93, c[1] + sin(z) * r * .93]], { w: 1.8, p: 1.3, seed: 755 + i, wob: .3, tin: 1, tout: 1 }); }
  { const z = a + TAU / 16, p = ovalo(c[0] + cos(z) * r * .66, c[1] + sin(z) * r * .66, r * .15, r * .15, 10); ho.relleno(p, { tapa: 1, white: 1 }); lavado(ho, p, C.mostaza, 1.3); T(cerrar(p), { w: 2, p: 1.4, seed: 754, wob: .2, tin: 1, tout: 1 }); } // un reflector: es lo que se sigue con la vista cuando gira
  T(o, { w: 5.6, p: 2.5, seed: 751 + id, wob: .4, tin: 1, tout: 1, weight: luz(.2) }); T(cerrar(curve(ovalo(c[0], c[1], r * .88, r * .88, 18), true, 2)), { w: 2, p: 1.2, seed: 752 + id, wob: .5, tin: 1, tout: 1 }); T(cerrar(ovalo(c[0], c[1], 2.4, 2.4, 8)), { w: 4, p: 2.2, seed: 753, wob: .1, tin: 1, tout: 1 });
}
function canasto(ho, T, m, k, g, vi) {
  const sa = clamp(-g * 10, -3, 9), R = (x, y) => m(100 + x, 150 + y + sa * .4), fl = (x, y, c, i) => { const z = R(x + 3 * sin(vi * .6 + i), y + sa); T([R(x * .7 + 10, 44), z], { w: 2.4, p: 1.5, seed: 765 + i, wob: .4, tin: 1, tout: 1 }); for (let j = 0; j < 5; j++) { const a = j / 5 * TAU + i, o = ovalo(z[0] + cos(a) * 7 * k, z[1] + sin(a) * 7 * k, 6.4 * k, 6.4 * k, 8); ho.relleno(o, { tapa: 1, white: 1 }); lavado(ho, o, c, .8); T(cerrar(o), { w: 2, p: 1.3, seed: 770 + i * 5 + j, wob: .2, tin: 1, tout: 1 }); } ho.relleno(ovalo(z[0], z[1], 5 * k, 5 * k, 8), { tapa: 1, white: 1 }); lavado(ho, ovalo(z[0], z[1], 5 * k, 5 * k, 8), C.ocre, 1.2); };
  fl(24, 74, C.coral, 0); fl(46, 82, C.mostaza, 1); fl(62, 68, C.indigo, 2);
  const c = vivo(curve([[4, 52], [12, 6], [20, 0], [56, 0], [64, 6], [74, 52]].map(z => R(z[0], z[1])), false, 2), 760, .8, 30); ho.relleno(c, { tapa: 1, white: 1 }); lavado(ho, c, C.ocre, .75, .3, 761);
  T(cerrar(c), { w: 3.6, p: 2.1, seed: 762, wob: .4, tin: 1, tout: 2 }); T([R(1, 52), R(77, 52)], { w: 4.6, p: 2.2, seed: 763, wob: .4, tin: 1, tout: 1 });
  for (let i = 0; i < 4; i++) T([R(14 + i * 14, 48), R(20 + i * 10.5, 4)], { w: 1.8, p: 1.1, seed: 780 + i, wob: .3, tin: 1, tout: 2 }); for (const y of [34, 18]) T([R(9, y), R(69, y)], { w: 1.8, p: 1.1, seed: 785 + y, wob: .3, tin: 1, tout: 2 });
}

// ==================== MAR ====================
const MAR = { k: .58, y: 392, x: 202, v: 92, per: 620 }; // en px de la escena
const ola = x => { const a = x / MAR.per * TAU, b = ((x % MAR.per) + MAR.per) % MAR.per; return 5 * sin(2 * a) + 3.5 * sin(5 * a + 1) + 27 * Math.exp(-Math.pow((b - 330) / 62, 2)); }; // marejada chica y una ola grande
function mar(ho, t) {
  const k = MAR.k, X = MAR.x - t * MAR.v, alt = [-80, -40, 0, 0, 40, 80].reduce((z, d) => z + ola(X + d) / 6, 0) * 1.12, pen = (ola(X + 48) - ola(X - 48)) / 96, // flota sobre todo el ancho del aro, no sobre un punto
     viene = ola(X - 105), cr = smooth(7, 19, alt), ve = smooth(8, 24, viene) * (1 - cr), baja = smooth(8, 24, ola(X + 85)) * (1 - cr);
  const w = t * 2.6, giro = Math.atan(pen) * .85; // mira a la izquierda, de donde vienen las olas
  const P = { x: MAR.x, y: MAR.y - alt + 65 * k, k, dir: -1, giro: .66 - .12 * cr, rot: giro + .02 * sin(w * .8), sy: 1 + .05 * cr - .05 * baja + .008 * sin(w), gordo: .04 * baja, lean: .03 * cr,
    tuD: .1 + .32 * cr - .25 * baja + .05 * sin(w), tuL: .08 * sin(w * .8), lid: Math.max(parpadeo(t, 3.1, 6), cr > .55 ? 1 : 0), feliz: cr > .4, mc: .75, mo: Math.max(.75 * cr, .30 * ve), redonda: ve > .5 && cr < .3, ancho: ve > .5 && cr < .3 ? .07 : .18, ceja: ve > .4 ? ve : 0, ly: .4 * ve };
  const q = armar(P), T = lapiz(ho, q.lw), { M, S, V } = q;
  const A = (a, rx, ry, dy) => V(M(0, 92), cos(a) * rx, sin(a) * ry + dy); // salvavidas alrededor de la panza
  gomon(ho, T, A, q, true);
  { const h = S(1.25, 158), u = lerp(0, 1, cr), E = V(h, lerp(40, 40, u), lerp(-46 + 5 * sin(w * 1.3), 82 + 9 * sin(t * 13), u)); brazo(ho, T, q, h, V(h, lerp(30, 44, u), lerp(-14, 18, u)), E, { seed: 21, detras: 1 }); }
  cuerpo(ho, T, q); mechon(ho, T, q); cara(ho, T, q); gomon(ho, T, A, q, false);
  { const h = S(-1.0, 160), u = cr, pa = sin(w * 1.9), E = V(h, lerp(-26 + 20 * cos(w * 1.9), -52, u), lerp(-64 + 15 * pa, 74 + 9 * sin(t * 13 + 1), u)); brazo(ho, T, q, h, V(h, lerp(-40, -46, u), lerp(-22, 14, u)), E, { seed: 27 });
  }
  // agua que salta cuando pasa la cresta
  const lle = ((X - 330) % MAR.per + MAR.per) % MAR.per, dt = (MAR.per - lle) % MAR.per / MAR.v - .15; // segundos desde que la cresta lo pasó
  if (dt > 0 && dt < .95) for (let i = 0; i < 13; i++) { const s = i % 2 ? 1 : -1, vx = s * (34 + 70 * hash(i * 3)), vy = 130 + 120 * hash(i * 5 + 1), x = MAR.x + s * (92 + 34 * hash(i * 11)) + vx * dt, y = MAR.y - 26 - vy * dt + 310 * dt * dt; if (y < MAR.y + 12) gota(ho, T, x, y, 2.2 + 2.6 * hash(i * 7), 600 + i, Math.atan2(-vy + 620 * dt, vx)); }
}
function gota(ho, T, x, y, r, sd, a) { const c = ovalo(x, y, r * 1.6, r * .8, 8, a || 0); ho.relleno(c, { tapa: 1, white: 1 }); lavado(ho, c, C.mar, .55); T(cerrar(c), { w: 2.2, p: 1.5, seed: sd, wob: .2, tin: 1, tout: 1 }); }
function gomon(ho, T, A, q, atras) { // un aro acostado: primero la mitad de atrás, después la de adelante. Los extremos se juntan solos
  const a0 = atras ? 0 : Math.PI, linea = (rx, ry, dy, a, b, n) => { const p = []; for (let i = 0; i <= n; i++) p.push(A(lerp(a, b, i / n), rx, ry, dy)); return p; }, F = [181, 60, 0], D = [137, 25, 7], a1 = a0 + Math.PI;
  const l = curve(linea(...F, a0, a1, 18), false, 3), m = curve(linea(...D, a0, a1, 18), false, 3), sd = 90 + (atras ? 1 : 0), L1 = vivo(l, sd, 1, 60), M1 = vivo(m, sd + 5, 1, 60), c = L1.concat(M1.slice().reverse());
  ho.relleno(c, { tapa: 1, white: 1 });
  for (let i = 0; i < 4; i++) { const a = a0 + (i + .28) / 4 * Math.PI, b = a + Math.PI / 4 * .48, lado = (e, s) => [.25, .5, .75].map(g => A(e + .05 * sin(g * Math.PI), lerp(F[0], D[0], g), lerp(F[1], D[1], g), lerp(F[2], D[2], g))); lavado(ho, linea(...F, a, b, 6).concat(lado(b), linea(...D, b, a, 6), lado(a).reverse()), C.rojo, .95, .2, sd + i); }
  if (!atras) { const o = A(0, 0, 0, 0); ho.relleno(c, { agua: C.gris, f: (x, y) => { const u = (x - o[0]) / (181 * q.k), g = (y - o[1]) / q.k / Math.max(.3, Math.sqrt(Math.max(0, 1 - u * u))); return .8 * smooth(34, 66, g + u * 12); } }); } else ho.relleno(c, { agua: C.gris, f: () => .45 });
  T(L1, { w: 4.4, p: 2.4, seed: sd, wob: .5, tin: 1, tout: 1, weight: luz(.25) }); T(M1, { w: 3.8, p: 2.2, seed: sd + 2, wob: .5, tin: 1, tout: 1 });
}

const api = { L, C, W, H, PASO, BICI, MAR, camino, ola, vivo, ovalo, corte, cerrar, lavado, luz, frac, pulse, ACCION: { bosque, bici, mar }, version(ho) { VERSION = ho.variant; VIDA = ho.vida === undefined ? 1 : ho.vida; } };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Acciones = api;
})(this);
