/* Los paisajes. Cada plano se pinta una vez, se repite de costado y corre a su velocidad:
   lo lejano pálido y sin tinta, lo cercano con línea, y nunca tan negro como el personaje. */
(function (root) {
'use strict';
const nodo = typeof module !== 'undefined' && module.exports, L = nodo ? require('./lapiz.js') : root.Lapiz, A = nodo ? require('./acciones.js') : root.Acciones;
const { noise, hash, clamp, lerp, smooth, curve } = L, { C, vivo, ovalo, cerrar, lavado, corte, W, H, PASO, BICI, MAR, camino, ola } = A, sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;

// repite lo que cruza el borde, para que el final empalme con el principio
const rep = (per, x, ancho, f) => { for (const d of [-per, 0, per]) if (x + d + ancho > 0 && x + d - ancho < per) f(x + d); };
const nper = (x, per, n, sd) => { const a = x / per * TAU; let s = 0; for (let i = 1; i <= n; i++) s += sin(a * i + hash(sd * 13 + i) * TAU) / Math.sqrt(i); return s / 2; }; // ondulación que cierra justo
const linea = (h, p, o) => h.trazo(vivo(p, (o.seed || 1) + 300, .8, 50), Object.assign({ wob: .6, tin: 6, tout: 10, w: 2, p: 1.1 }, o));
const franja = (per, y, abajo, paso) => { const p = []; for (let x = -12; x <= per + 12; x += paso || 6) p.push([x, y(x)]); return p.concat([[per + 12, abajo], [-12, abajo]]); };
function copa(x, y, rx, ry, n, sd) { // follaje o nube: globos que se juntan en punta hacia adentro
  const p = [], c = []; let tot = 0; for (let i = 0; i < n; i++) { c.push(tot); tot += .6 + .8 * hash(sd * 7 + i); }
  for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) { const f = j / 7, sig = i + 1 < n ? c[i + 1] : tot, a = lerp(c[i], sig, f) / tot * TAU + sd, r = .80 + .22 * Math.pow(sin(f * Math.PI), .6) * (.7 + .6 * hash(sd * 3 + i)); p.push([x + cos(a) * rx * r, y + sin(a) * ry * r]); }
  p.push(p[0].slice()); return p;
}
function mata(h, x, y, n, alto, sd, o) { // pasto
  o = o || {}; for (let i = 0; i < n; i++) { const u = (i / (n - 1 || 1) - .5) * 2, a = alto * (.65 + .5 * hash(sd * 11 + i)) * (1 - .3 * Math.abs(u)), X = x + u * n * 1.5; linea(h, curve([[X, y], [X + u * a * .25, y - a * .6], [X + u * a * .7 + a * .12, y - a]], false, 2), { w: o.w || 2.2, p: o.p || 1.1, seed: sd * 3 + i, tin: 1, tout: a * .6, wob: .3 }); }
}
function flor(h, x, y, col, sd, r) { r = r || 3.6; linea(h, [[x - 1, y + 12], [x, y]], { w: 1.8, p: 1, seed: sd, tin: 1, tout: 1, wob: .3 }); const pet = (a, b, z, c, d) => { const o = ovalo(a, b, z, z, 8); h.relleno(o, { tapa: 1, white: 1 }); lavado(h, o, c, d); }; for (let j = 0; j < 5; j++) { const a = j / 5 * TAU + sd; pet(x + cos(a) * r, y + sin(a) * r, r * .85, col, .9); } pet(x, y, r * .6, C.ocre, 1.4); }
function nube(h, x, y, r, sd) { const c = copa(x, y, r, r * .42, 11, sd); h.relleno(c, { tapa: 1, white: 1 }); h.relleno(c, { agua: C.gris, f: (X, Y) => .28 * smooth(-.2, 1, (Y - y) / (r * .42)) }); linea(h, corte(c, 0, 1), { w: 1.8, p: .7, seed: sd, tout: 20, cortes: .35 }); }

// ---------- bosque ----------
function lejosBosque(h, per) {
  for (let i = 0; i < 9; i++) { const x = (i + .5 * hash(i * 3)) / 9 * per, w = 7 + 9 * hash(i + 4), col = i % 2 ? C.pino : C.salvia; rep(per, x, 70, X => {
    lavado(h, curve([[X - w * .4, 0], [X - w * .5, 170], [X - w * .8, 366], [X + w * .9, 366], [X + w * .5, 170], [X + w * .5, 0]], false, 5), col, .55); }); }
  for (let i = 0; i < 13; i++) { const x = hash(i * 5 + 2) * per, y = 20 + 95 * hash(i * 9 + 1), r = 48 + 34 * hash(i); rep(per, x, 110, X => lavado(h, copa(X, y, r * 1.15, r * .8, 11, i), i % 3 ? C.salvia : C.pino, .42, .05, i)); }
  for (let i = 0; i < 9; i++) { const x = hash(i * 7 + 3) * per, r = 30 + 26 * hash(i + 40); rep(per, x, 80, X => lavado(h, copa(X, 334, r * 1.3, r * .75, 11, i + 20), i % 2 ? C.salvia : C.pino, .5)); }
}
function medioBosque(h, per) {
  const n = 4; for (let i = 0; i < n; i++) { const x = (i + .15 + .5 * hash(i * 3 + 1)) / n * per, w = 15 + 7 * hash(i + 8), in1 = (hash(i + 3) - .5) * 26; rep(per, x, 60, X => {
    const iz = curve([[X - w * .7 + in1, -4], [X - w * .62 + in1 * .5, 150], [X - w * .8, 290], [X - w * 1.5, 376]], false, 3), de = curve([[X + w * .7 + in1, -4], [X + w * .62 + in1 * .5, 150], [X + w * .85, 290], [X + w * 1.7, 376]], false, 3), t = iz.concat(de.slice().reverse());
    h.relleno(t, { tapa: 1, white: 1 }); lavado(h, t, C.tronco, (a, b) => .55 + .45 * smooth(-w, w, a - X - in1 * (1 - b / 352)));
    linea(h, iz, { w: 2.4, p: 1.25, seed: i * 9, cortes: .3 }); linea(h, de, { w: 2.8, p: 1.4, seed: i * 9 + 1, cortes: .2 });
    for (let j = 0; j < 9; j++) { const y = 60 + 280 * hash(i * 17 + j), a = X + (hash(j * 3 + i) - .45) * w + in1 * (1 - y / 352); linea(h, [[a, y], [a + 1.5, y + 12 + 12 * hash(j)]], { w: 1.7, p: .7, seed: i * 20 + j, tin: 3, tout: 8 }); }
    if (i % 2) { const y = 168; linea(h, curve([[X + w * .6 + in1 * .4, y + 14], [X + w * 1.8, y - 6], [X + w * 2.9, y - 14]], false, 2), { w: 3, p: 1.2, seed: i + 70, tin: 1 }); lavado(h, copa(X + w * 3.2, y - 18, 15, 9, 8, i), C.verde, .8, .1, i); } }); }
  for (let i = 0; i < 9; i++) { const x = (i + .6 * hash(i * 5)) / 9 * per, y = 14 + 42 * hash(i * 3 + 5), r = 50 + 20 * hash(i + 2), col = [C.verde, C.salvia, C.bosque][i % 3]; rep(per, x, 100, X => { // techo de hojas
    const c = vivo(copa(X, y, r * 1.15, r * .66, 11, i + 50), 80 + i, 1.2, 30); h.relleno(c, { tapa: 1, white: 1 }); lavado(h, c, col, (a, b) => .5 + .4 * smooth(-.6, 1, (b - y) / (r * .6)), .12, i); linea(h, c, { w: 2, p: .85, seed: i + 120, cortes: .55, tout: 24 }); }); }
  for (let i = 0; i < 6; i++) { const x = (i + .7 * hash(i * 5 + 9)) / 6 * per, r = 24 + 14 * hash(i + 12); rep(per, x, 70, X => { const c = vivo(copa(X, 350, r * 1.4, r, 13, i + 80), 90 + i, 1, 30); h.relleno(c, { tapa: 1, white: 1 }); lavado(h, c, i % 2 ? C.verde : C.bosque, (a, b) => .55 + .35 * smooth(330, 366, b), .12, i); linea(h, c, { w: 2, p: .95, seed: i + 140, cortes: .4 }); }); }
}
function pisoBosque(h, per) { // y = 0 es 40 px arriba del pie
  const b1 = x => 20 + 3 * nper(x, per, 5, 2), b2 = x => 78 + 4 * nper(x, per, 6, 5), todo = franja(per, b1, 176);
  h.relleno(todo, { tapa: 1, white: 1 }); lavado(h, todo, C.verde, (x, y) => .62 + .3 * smooth(90, 160, y));
  const send = franja(per, x => b1(x) + 7, 0).slice(0, -2).concat(franja(per, b2, 0).slice(0, -2).reverse()); h.relleno(send, { tapa: 1, white: 1 }); lavado(h, send, C.arena, (x, y) => .62 + .3 * smooth(60, 24, y));
  linea(h, franja(per, x => b1(x) + 7, 0).slice(0, -2), { w: 2, p: 1, seed: 3, cortes: .45 }); linea(h, franja(per, b2, 0).slice(0, -2), { w: 2.3, p: 1.2, seed: 4, cortes: .4 });
  for (let i = 0; i < 15; i++) { const x = hash(i * 3 + 1) * per, y = 36 + 36 * hash(i * 7), r = 2 + 3.4 * hash(i); rep(per, x, 20, X => { const c = ovalo(X, y, r * 1.6, r, 9); lavado(h, c, C.gris, .6); linea(h, corte(cerrar(c), .5, 1), { w: 1.7, p: .9, seed: i + 20, tin: 1, tout: 3 }); }); }
  for (let i = 0; i < 15; i++) { const x = (i + hash(i * 3)) / 15 * per; rep(per, x, 30, X => mata(h, X, i % 2 ? b1(x) + 8 : b2(x) + 4, 5, i % 2 ? 11 : 14, i + 30)); }
  for (const [x, y, s] of [[.22, 96, 1], [.27, 101, .7], [.71, 98, .9]]) rep(per, x * per, 40, X => { // hongos
    const t = curve([[X - 4 * s, y - 4], [X - 5 * s, y + 12 * s], [X + 5 * s, y + 12 * s], [X + 4 * s, y - 4]], false, 2), g = curve([[X - 14 * s, y - 2], [X - 10 * s, y - 13 * s], [X, y - 18 * s], [X + 10 * s, y - 13 * s], [X + 14 * s, y - 2], [X, y + 1]], true, 2);
    h.relleno(t, { tapa: 1, white: 1 }); linea(h, t, { w: 2.2, p: 1.3, seed: 60, tin: 1, tout: 1 }); h.relleno(g, { tapa: 1, white: 1 }); lavado(h, g, C.rojo, .85, .15); for (const [a, b, r] of [[-5, -9, 2.2], [4, -11, 2.6], [8, -5, 1.6]]) h.relleno(ovalo(X + a * s, y + b * s, r * s, r * s, 8), { tapa: 1, white: 1 }); linea(h, cerrar(g), { w: 2.4, p: 1.4, seed: 61, tin: 1, tout: 1 }); });
  for (let i = 0; i < 7; i++) rep(per, (i + .3 + .5 * hash(i)) / 7 * per, 20, X => flor(h, X, 96 + 22 * hash(i * 9), [C.coral, C.mostaza, C.indigo][i % 3], i + 200, 3));
}
function cercaBosque(h, per) { // helechos que pasan por delante, abajo y sin tapar los pies
  for (let i = 0; i < 5; i++) { const x = (i + .55 * hash(i * 3 + 2)) / 5 * per; rep(per, x, 90, X => { for (let j = 0; j < 6; j++) { const u = (j / 5 - .5) * 2, a = 46 + 20 * hash(i * 7 + j), p = curve([[X + u * 8, 108], [X + u * 26, 108 - a * .75], [X + u * 58, 108 - a * (.95 - .45 * Math.abs(u))]], false, 3);
    for (let g = 3; g < p.length - 1; g += 4) { const f = g / p.length, r = 14 * (1 - f * .8), d = [p[g + 1][0] - p[g][0], p[g + 1][1] - p[g][1]], l = Math.hypot(d[0], d[1]) || 1; for (const s of [-1, 1]) { const nx = -d[1] / l * s, ny = d[0] / l * s, e = [p[g][0] + nx * r + d[0] / l * r * .7, p[g][1] + ny * r + d[1] / l * r * .7], c = curve([[p[g][0], p[g][1]], [(p[g][0] + e[0]) / 2 + d[0] / l * 2, (p[g][1] + e[1]) / 2 + d[1] / l * 2], e, [(p[g][0] + e[0]) / 2 - d[0] / l * 2, (p[g][1] + e[1]) / 2 - d[1] / l * 2]], true, 2); h.relleno(c, { white: 1 }); lavado(h, c, C.bosque, .95); } }
    linea(h, p, { w: 2.2, p: 1.1, seed: i * 9 + j, tin: 1, tout: 14 }); } }); }
}

// ---------- bici ----------
function cieloBici(h, per) { for (const [x, y, r, s] of [[.14, 46, 44, 1], [.52, 92, 34, 2], [.83, 38, 38, 3]]) rep(per, x * per, 70, X => nube(h, X, y, r, s)); }
function lejosBici(h, per) {
  for (const [y, a, col, d, sd] of [[52, 26, C.pino, .42, 1], [92, 20, C.salvia, .62, 4]]) { const f = x => y - a * nper(x, per, 3, sd), p = franja(per, f, 190); h.relleno(p, { white: 1, tapa: 1 }); lavado(h, p, col, d); linea(h, p.slice(0, -2), { w: 1.8, p: .55, seed: sd, cortes: .4 }); }
  for (let i = 0; i < 9; i++) { const x = hash(i * 7 + 1) * per, y = 100 - 20 * nper(x, per, 3, 4), a = 22 + 14 * hash(i + 3); rep(per, x, 20, X => { const c = curve([[X, y - a], [X + a * .2, y - a * .45], [X + a * .16, y + 2], [X - a * .16, y + 2], [X - a * .2, y - a * .45]], true, 2); lavado(h, c, C.pino, .9, .1); }); }
  { const x = .62 * per, y = 104 - 20 * nper(.62 * per, per, 3, 4); rep(per, x, 50, X => { const p = [[X - 17, y], [X - 17, y - 17], [X + 17, y - 17], [X + 17, y]], t = [[X - 22, y - 16], [X - 11, y - 31], [X + 12, y - 31], [X + 22, y - 16]]; h.relleno(p, { tapa: 1, white: 1 }); linea(h, p, { w: 1.9, p: .9, seed: 7, tin: 1, tout: 1 }); h.relleno(t, { tapa: 1, white: 1 }); lavado(h, t, C.coral, .9); linea(h, cerrar(t), { w: 1.9, p: .9, seed: 8, tin: 1, tout: 1 }); lavado(h, [[X - 4, y], [X - 4, y - 10], [X + 4, y - 10], [X + 4, y]], C.indigo, .8); }); }
}
function medioBici(h, per) { // campo, cerca y árboles redondos
  const f = x => 74 - 9 * nper(x, per, 4, 9), p = franja(per, f, 240); h.relleno(p, { tapa: 1, white: 1 }); lavado(h, p, C.verde, .55);
  for (let j = 0; j < 4; j++) linea(h, franja(per, x => f(x) + 13 + j * 13 + 2 * nper(x, per, 5, j), 0).slice(0, -2), { w: 1.7, p: .5, seed: 20 + j, cortes: .75 });
  for (let i = 0; i < 4; i++) { const x = (i + .2 + .5 * hash(i * 9)) / 4 * per, y = f(x) + 10, r = 24 + 12 * hash(i + 5); rep(per, x, 60, X => { const t = [[X - 3.5, y], [X - 2.5, y - 26], [X + 2.5, y - 26], [X + 4, y]]; h.relleno(t, { tapa: 1, white: 1 }); lavado(h, t, C.tronco, .9); linea(h, [t[0], t[1]], { w: 1.9, p: 1, seed: i }); linea(h, [t[3], t[2]], { w: 1.9, p: 1, seed: i + 5 }); const c = vivo(copa(X, y - 26 - r * .7, r, r * .92, 13, i + 60), i + 90, 1, 30); h.relleno(c, { tapa: 1, white: 1 }); lavado(h, c, i % 2 ? C.bosque : C.salvia, (a, b) => .5 + .5 * smooth(-.4, 1, ((a - X) * .5 + (b - y + 26 + r * .7) * .8) / r), .12, i); linea(h, c, { w: 2, p: 1, seed: i + 95, cortes: .35 }); }); }
  const n = Math.round(per / 58), g = x => f(x) + 34; for (let i = 0; i < n; i++) { const x = (i + .5) / n * per, y = g(x); rep(per, x, 10, X => { const c = [[X - 2.6, y + 14], [X - 2.4, y - 13], [X + 2.4, y - 13], [X + 2.6, y + 14]]; h.relleno(c, { tapa: 1, white: 1 }); linea(h, cerrar(c), { w: 1.9, p: 1, seed: i + 200, tin: 1, tout: 1, wob: .3 }); }); }
  for (const d of [-7, 3]) linea(h, franja(per, x => g(x) + d, 0).slice(0, -2), { w: 1.9, p: .9, seed: 230 + d, cortes: .2 });
}
function pisoBici(h, per) { // el camino tiene la misma forma que siguen las ruedas. y = 60 es la altura cero
  const k = BICI.k, alt = x => 60 - camino(x / k) * k, luzArriba = x => 46 - camino(x / k) * k * .45, a = franja(per, luzArriba, 230, 4); h.relleno(a, { tapa: 1, white: 1 }); lavado(h, a, C.verde, .8);
  const b = franja(per, x => luzArriba(x) + 5, 230, 4); h.relleno(b, { tapa: 1, white: 1 }); lavado(h, b, C.arena, (x, y) => .7 + .25 * smooth(100, 60, y)); linea(h, b.slice(0, -2), { w: 1.8, p: .9, seed: 1, cortes: .4 });
  linea(h, franja(per, alt, 0, 3).slice(0, -2), { w: 2.1, p: 1.1, seed: 2, wob: .3, cortes: .25 });
  for (const m of [700, 790]) { const X = m * k, y = alt(X); for (let i = 0; i < 5; i++) linea(h, curve([[X - 9 + i * 4, y + 3], [X - 6 + i * 4.6, y + 9]], false, 1), { w: 1.8, p: .8, seed: i + 30, tin: 1, tout: 4 }); }
  const c = franja(per, x => 104 + 4 * nper(x, per, 6, 5), 230); h.relleno(c, { tapa: 1, white: 1 }); lavado(h, c, C.verde, (x, y) => .68 + .2 * smooth(120, 190, y)); linea(h, c.slice(0, -2), { w: 2.2, p: 1.1, seed: 4, cortes: .4 });
  for (let i = 0; i < 13; i++) { const x = hash(i * 3 + 7) * per, y = 72 + 26 * hash(i * 5), r = 1.8 + 2.6 * hash(i); rep(per, x, 12, X => { const o = ovalo(X, y, r * 1.6, r, 8); lavado(h, o, C.gris, .6); linea(h, corte(cerrar(o), .5, 1), { w: 1.6, p: .8, seed: i + 50, tin: 1, tout: 2 }); }); }
  for (let i = 0; i < 14; i++) { const x = (i + hash(i * 3)) / 14 * per; rep(per, x, 30, X => mata(h, X, i % 2 ? luzArriba(x) + 5 : 107, 5, i % 2 ? 9 : 14, i + 60)); }
  for (let i = 0; i < 9; i++) rep(per, (i + .3 + .5 * hash(i)) / 9 * per, 20, X => flor(h, X, 120 + 26 * hash(i * 9), [C.coral, C.mostaza, C.indigo][i % 3], i + 210, 3.4));
}

// ---------- mar ----------
function cieloMar(h, per) { for (const [x, y, r, s] of [[.42, 58, 38, 4], [.86, 30, 44, 5]]) rep(per, x * per, 70, X => nube(h, X, y, r, s)); }
const cresta = (h, per, f, sd, p) => { linea(h, franja(per, f, 0, 4).slice(0, -2), { w: 2.1, p: p, seed: sd, cortes: .30, wob: .4 }); };
function lejosMar(h, per) { // horizonte y un velero
  const p = franja(per, () => 60, 170); h.relleno(p, { tapa: 1, white: 1 }); lavado(h, p, C.mar, (x, y) => .62 + .35 * smooth(60, 150, y)); linea(h, p.slice(0, -2), { w: 1.8, p: .7, seed: 1, cortes: .2 });
  for (let i = 0; i < 26; i++) { const x = hash(i * 3) * per, y = 68 + 74 * hash(i * 7 + 1), l = 8 + (y - 60) * .22; rep(per, x, 40, X => linea(h, curve([[X - l, y], [X, y - 2], [X + l, y]], false, 2), { w: 1.7, p: .55, seed: i + 10, tin: 3, tout: 6 })); }
  rep(per, .3 * per, 40, X => { const c = curve([[X - 16, 58], [X - 11, 66], [X + 11, 66], [X + 17, 57]], false, 2), v1 = [[X + 1, 54], [X + 1, 22], [X + 17, 53]], v2 = [[X - 2, 54], [X - 2, 28], [X - 13, 53]]; for (const [z, col] of [[c, C.coral], [v1, null], [v2, C.mostaza]]) { h.relleno(z, { tapa: 1, white: 1 }); if (col) lavado(h, z, col, .9); linea(h, cerrar(z), { w: 1.9, p: 1, seed: 40, tin: 1, tout: 1, wob: .3 }); } });
}
function medioMar(h, per) {
  for (const [y, a, n, d, sd] of [[26, 5, 9, .60, 1], [58, 7, 7, .74, 5]]) { const f = x => y - a * Math.abs(sin(x / per * Math.PI * n)) * 1.4 - 2 * nper(x, per, 4, sd), p = franja(per, f, 260, 4); h.relleno(p, { tapa: 1, white: 1 }); lavado(h, p, C.mar, (x, Y) => { const q = Y - f(x); return d * (.35 + .75 * smooth(1, 26, q)); }); cresta(h, per, f, sd, .85); }
}
const F0 = 70; // altura cero del agua dentro de su plano
function atrasMar(h, per) { const f = x => F0 - 12 - ola(x - 14) * .92, p = franja(per, f, 330, 4); h.relleno(p, { tapa: 1, white: 1 }); lavado(h, p, C.mar, (x, y) => .55 + .5 * smooth(4, 60, y - f(x))); cresta(h, per, f, 1, 1); }
function frenteMar(h, per) { // el agua que lo tapa de la cintura para abajo
  const f = x => F0 - ola(x) + 2.6 * Math.abs(sin(x / per * Math.PI * 14)), p = franja(per, f, 330, 3); h.relleno(p, { tapa: 1, white: .93 });
  lavado(h, p, C.mar, (x, y) => { const q = y - f(x); return (.25 + .75 * smooth(5, 15, q)) * (1 - .35 * smooth(60, 200, q)); }); lavado(h, p, C.hondo, (x, y) => .55 * smooth(40, 170, y - f(x)) + .22 * smooth(12, 24, ola(x)) * smooth(8, 26, y - f(x))); cresta(h, per, f, 1, 1.35);
  for (let j = 0; j < 3; j++) linea(h, franja(per, x => f(x) + 9 + j * 3 + 2.4 * nper(x, per, 9, j), 0, 4).slice(0, -2), { w: 1.8, p: .7, seed: 5 + j, cortes: .62 + j * .1 }); // espuma
  for (let i = 0; i < 34; i++) { const x = hash(i * 3 + 2) * per, q = 26 + 170 * hash(i * 7 + 1), l = 10 + q * .13; rep(per, x, 60, X => { const y = f(x) + q; h.relleno(curve([[X - l, y], [X, y - 4], [X + l, y], [X, y + 1]], true, 2), { white: .8, tapa: 1 }); linea(h, curve([[X - l, y + 1], [X, y - 2.6], [X + l, y + 1]], false, 2), { w: 1.9, p: .85, seed: i + 60, tin: 3, tout: 8 }); }); }
}

/* cada plano: dibujo, ancho en que se repite, dónde empieza, alto, velocidad en px por segundo (positiva = pasa hacia la izquierda), delante del personaje o detrás */
const v = PASO.v, b = BICI.v * BICI.k, m = -MAR.v;
const FONDOS = {
  bosque: { lava: [[C.mostaza, 240, 190, 210, .50], [C.salvia, 110, 330, 260, .55]], planos: [
    { f: lejosBosque, per: 520, y: 62, h: 366, v: v * .28 }, { f: medioBosque, per: 640, y: 50, h: 384, v: v * .6 }, { f: pisoBosque, per: 780, y: 392, h: 168, v }, { f: cercaBosque, per: 900, y: 436, h: 120, v: v * 1.55, delante: 1 }] },
  bici: { lava: [[C.cielo, 150, 150, 260, .85], [C.mostaza, 318, 128, 62, .42]], sol: [318, 128, 25], planos: [
    { f: cieloBici, per: 560, y: 70, h: 130, v: b * .05 }, { f: lejosBici, per: 620, y: 208, h: 190, v: b * .16 }, { f: medioBici, per: 720, y: 270, h: 160, v: b * .46 }, { f: pisoBici, per: BICI.largo * BICI.k, y: BICI.y - 60, h: 200, v: b }] },
  mar: { lava: [[C.cielo, 200, 150, 300, .9], [C.mostaza, 92, 150, 66, .42]], sol: [92, 150, 27], planos: [
    { f: cieloMar, per: 560, y: 76, h: 110, v: 5 }, { f: lejosMar, per: 600, y: 178, h: 160, v: m * .10 }, { f: medioMar, per: 560, y: 262, h: 160, v: m * .42, sube: 3 }, { f: atrasMar, per: MAR.per, y: MAR.y - F0 - 14, h: 250, v: m }, { f: frenteMar, per: MAR.per, y: MAR.y - F0 + 2, h: 250, v: m, delante: 1 }] }
};
// el lavado del cielo y el sol: quieto, detrás de todo
function cielo(h, e) {
  for (const [c, x, y, r, d] of e.lava) h.relleno([[0, 0], [W, 0], [W, H], [0, H]], { agua: c, f: (X, Y) => { const q = Math.hypot((X - x) / (r * 1.25), (Y - y) / r); const s = e.sol && c === C.cielo ? smooth(20, 95, Math.hypot(X - e.sol[0], Y - e.sol[1])) : 1; return q < 1 ? d * s * (1 - q * q) : 0; } });
  if (e.sol) { const [x, y, r] = e.sol, c = curve(ovalo(x, y, r, r, 14), true, 2); h.relleno(c, { tapa: 1, white: 1 }); lavado(h, c, C.mostaza, 1.25, .2); linea(h, cerrar(c), { w: 2, p: .9, seed: 9, cortes: .2 }); }
}
// la mancha de pintura: el paisaje vive adentro, con borde de pincel seco, y alrededor queda el papel
function mancha(X, Y) { // distancia al borde, positiva adentro
  const cx = W / 2, cy = 312, a = Math.atan2(Y - cy, X - cx), ax = 185, ay = 234, n = 5; const r = Math.pow(Math.pow(Math.abs(X - cx) / ax, n) + Math.pow(Math.abs(Y - cy) / ay, n), 1 / n);
  return (1 - r) * 190 + 7 * noise(X / 23, 71) * (Math.abs(sin(a)) > .77 ? 1 : 0) + 6 * noise(Y / 20, 72) * (Math.abs(cos(a)) > .5 ? 1 : 0) + 3 * noise((X + Y) / 6, 73);
}
const api = { FONDOS, cielo, mancha };
if (nodo) module.exports = api; else root.Fondos = api;
})(this);
