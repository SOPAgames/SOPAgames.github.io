/* El personaje: pose, gestos y dibujo. Usa lapiz.js */
(function (root) {
'use strict';
const L = typeof module !== 'undefined' && module.exports ? require('./lapiz.js') : root.Lapiz;
const { noise, clamp, lerp, smooth, curve, escribir, anchoTexto } = L;
const TAU = Math.PI * 2, ALTO = 296;

// Contorno del cuerpo de pie, de abajo a la izquierda a abajo a la derecha (x, altura)
const CUERPO = [[-90, 3], [-125, 16], [-145, 54], [-149, 108], [-143, 166], [-124, 220], [-86, 268], [-34, 292], [22, 294], [78, 274], [120, 228], [142, 172], [150, 110], [147, 54], [128, 16], [94, 3]];

// ---------- pose base y gestos ----------
const BASE = {
  sy: 1, gordo: 0, lean: 0, tilt: 0, hop: 0, zoom: 1,
  fx: 0, fy: .64, lidL: 0, lidR: 0, slope: 0, arc: 1, eye: 1, lx: 0, ly: 0,
  mw: 23, mc: .5, mo: 0, mr: 0, mwv: 0, mx: 0, my: 0,
  brow: 0, browY: 0, browT: 0, blush: .55, cheek: 0,
  aLx: -128, aLy: 72, aLm: 26, aRx: 128, aRy: 72, aRm: 26, dedos: 1, hoS: 140, hoX: 108,
  tuD: 0, tuL: 0, tuS: 1, pie: 0, pies: 1,
  zz: 0, puff: 0, dream: 0, talk: 0, baja: 0, seco: 0 // baja: los brazos cruzan por abajo; seco: parpadea sin medias tintas, para no parecer adormilado
};
const pulse = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));
const parpadeo = (t, every, seed) => { const i = Math.floor(t / every), o = (t - i * every) - (0.6 + L.hash(i + seed * 99) * (every - 1.3)); return o > 0 && o < 0.17 ? 1 : 0; };

const GESTOS = {
  duerme(t) {
    const c = (t % 4.4) / 4.4, b = c < .42 ? smooth(0, .42, c) : 1 - smooth(.46, 1, c);
    return { sy: .74 + .04 * b, gordo: .02 - .015 * b, lean: -.045, tilt: .035 + .012 * b, fx: -7, fy: .475 + .008 * b, lidL: 1, lidR: 1, arc: 1,
      mw: 9, mc: .32, mo: .1 + .28 * b, mr: 1, blush: .85, aLx: -25, aLy: 34, aLm: 16, aRx: 27, aRy: 30, aRm: 16, hoS: 62, hoX: 99, dedos: .8, tuD: .56 - .12 * b, tuL: -.2, pies: 0, zz: 1, baja: 1 };
  },
  despierta(t) { // se asoma, se estira con un bostezo y se queda cabeceando; el estirón vuelve cada tanto
    const q = t % 10.5, uno = t < 10.5, stir = uno ? pulse(q, .15, .5, .95, 1.15) : 0, ant = pulse(q, 1.0, 1.35, 1.45, 1.7), st = pulse(q, 1.5, 2.1, 3.35, 3.75), rel = pulse(q, 3.5, 3.75, 3.8, 4.3);
    const up = uno ? smooth(1.5, 2.1, q) : 1, low = 1 - up, aw = uno ? smooth(3.0, 3.4, q) : 1 - st;
    const nod = pulse(q, 6.5, 8.3, 8.42, 8.55), slowB = pulse(q, 5.2, 5.45, 5.55, 5.85), jolt = pulse(q, 8.42, 8.55, 8.8, 9.3), sh = st * Math.sin(q * 34) * .006, A = uno ? [-34, 34, 40, 30] : [-128, 72, 128, 72];
    const sube = (a, b, c) => lerp(lerp(a, b, st), c, uno ? up * (1 - st) : 1 - st);
    return { sy: .985 - .20 * low + .115 * st - .07 * ant - .06 * rel - .06 * nod + .05 * jolt, gordo: .02 * low + .05 * nod - .02 * st, lean: -.03 * low + sh + .045 * nod, tilt: .02 * low - .02 * st + .07 * nod,
      fy: .64 - .13 * low + .03 * st - .06 * nod, fx: 5 * nod,
      lidL: clamp((aw > .5 && st < .5 ? .47 : 1) - .5 * stir + slowB * .55 + nod * .55 - jolt * .5, 0, 1), lidR: clamp((aw > .5 && st < .5 ? .36 : 1) + slowB * .66 + nod * .66 - jolt * .35, 0, 1), arc: 1 - 1.75 * st,
      mw: 11 + 5 * st, mc: .2 - .1 * nod, mo: st * 1.0 + .10 * low, mr: 1, blush: .8, brow: st * .9 + (1 - st) * up * .4 * (1 - nod), browY: st * 9 + jolt * 8, browT: -.35,
      aLx: sube(A[0], -180, -128), aLy: sube(A[1], 262, 72), aLm: sube(uno ? 16 : 26, -16, 26), aRx: sube(A[2], 176, 128), aRy: sube(A[3], 272, 72), aRm: sube(uno ? 16 : 26, -16, 26), hoS: sube(uno ? 66 : 140, 184, 140), hoX: sube(94, 104, 108),
      tuD: .5 * low + .1 * up * (1 - st) + .35 * nod - .3 * st, tuL: .15 - .3 * st, tuS: 1 + .12 * st, pies: up };
  },
  quejoso(t) {
    const q = t % 6.4, inh = pulse(q, 2.5, 3.35, 3.5, 3.7), ex = pulse(q, 3.55, 3.75, 4.0, 4.9), look = pulse(q, .9, 1.1, 2.3, 2.5), tap = q > 4.9 && q < 6.2 ? Math.max(0, Math.sin((q - 4.9) * TAU / .43)) : 0;
    return { sy: .945 + .05 * inh - .05 * ex + Math.sin(t * 1.7) * .006, gordo: .05 + .04 * inh, lean: .035 - .02 * look, tilt: -.035 + .025 * look, fx: lerp(17, 3, look), fy: .615 + .02 * inh - .015 * ex,
      lidL: .43 + .1 * inh - .08 * look + parpadeo(t, 3.4, 3), lidR: .37 + .1 * inh - .08 * look + parpadeo(t, 3.4, 3), slope: .07, lx: lerp(.8, 0, look), ly: .1, eye: 1.03,
      mw: 12 - 3 * inh, mc: -.62, mwv: .35 * (1 - inh), mo: ex * .34, mr: 1, my: 1, brow: 1, browY: -7 + 3 * inh, browT: .20, blush: .9 + .45 * inh, cheek: .25 + .75 * inh,
      aLx: 36, aLy: 82, aLm: 20, aRx: -40, aRy: 66, aRm: 20, hoS: 112, hoX: 110, dedos: 1, tuD: -.05 - .15 * inh, tuL: .22, tuS: 1.04, pie: tap, baja: 1, puff: q > 3.6 && q < 5.0 ? (q - 3.6) / 1.4 : 0 };
  },
  cuenta(t) {
    const h = pulse(t % 5.2, 2.6, 2.8, 4.2, 4.4), s = Math.sin(t * 1.9), big = pulse(t % 5.2, .5, 1.1, 2.0, 2.6), talk = t % 5.2 < 4.3 ? Math.pow(Math.abs(noise(t * 3.1, 12)), .7) : 0;
    return { sy: 1 + .018 * Math.sin(t * 3.8) + .02 * big, gordo: .0, lean: .05 * s, tilt: .03 * s, hop: 0, zoom: .84, fx: 6 * s, fy: .645, lidL: Math.max(h, parpadeo(t, 3.1, 8)), lidR: Math.max(h, parpadeo(t, 3.1, 8)), arc: h > .3 ? -1 : -.6, lx: .15 * s, ly: -.35 * (1 - h),
      mw: 24 - 3 * talk, mc: .72, mo: .16 + .62 * talk, blush: .85, brow: .7, browY: 7 + 3 * big, browT: -.22, eye: 1.04,
      aLx: lerp(-150, -192, big), aLy: lerp(118 + 10 * Math.sin(t * 3.1), 196, big), aLm: -10, aRx: lerp(158, 192, big), aRy: lerp(178 + 16 * Math.sin(t * 3.7 + 1), 206, big), aRm: -14, tuD: -.12, tuL: -.12 * s, tuS: 1.06, hoS: 160, hoX: 98, dream: 1, talk: 1, seco: 1 };
  }
};

// Cada parte llega con su propio peso: los ojos primero, los brazos y el mechón después
const RES = { sy: [120, .5], gordo: [120, .6], lean: [80, .55], tilt: [80, .55], aLx: [95, .68], aLy: [95, .62], aRx: [85, .68], aRy: [85, .62], aLm: [90, .8], aRm: [90, .8], hoS: [110, .8], hoX: [110, .8], tuD: [70, .28], tuL: [70, .28], zoom: [60, .85], dream: [70, .68], lidL: [900, 1], lidR: [900, 1], pie: [900, .8], mo: [420, .9], puff: null, talk: null, seco: null, baja: null, arc: [260, 1], fx: [130, .8], fy: [130, .7], zz: [30, 1] };

class Actor {
  constructor() { this.p = Object.assign({}, BASE); this.v = {}; for (const k in BASE) this.v[k] = 0; this.g = 'duerme'; this.t0 = 0; this.vy = 0; }
  meta(t) { return Object.assign({}, BASE, GESTOS[this.g](t - this.t0)); }
  gesto(g, t) { this.g = g; this.t0 = t; }
  asentar(t) { this.p = this.meta(t); for (const k in this.v) this.v[k] = 0; }
  avanzar(dt, t) {
    const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n;
    const T = this.meta(t);
    for (let i = 0; i < n; i++) for (const k in BASE) {
      const r = RES[k]; if (r === null) { this.p[k] = T[k]; continue; }
      const K = r ? r[0] : 150, z = r ? r[1] : .9;
      let target = T[k]; if (k === 'tuD') target += this.v.sy * .11; if (k === 'tuL') target -= this.v.lean * .5; // el mechón queda atrás del cuerpo
      this.v[k] += (K * (target - this.p[k]) - 2 * z * Math.sqrt(K) * this.v[k]) * h; this.p[k] += this.v[k] * h;
    }
    return this.p;
  }
}

// ---------- dibujo ----------
// Cada versión del dibujo es otra pasada de la mano: la forma misma cambia un poco, y con ella el blanco y el rayado
let VERSION = 0, VIDA = 1;
function vivo(pts, seed, amp, largo) {
  const sd = seed * 61 + VERSION * 1319, W = largo || 62; let d = 0;
  const cierra = Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 1, n = pts.length, out = [];
  let tot = 0; for (let i = 1; i < n; i++) tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const ox = noise(1.5, sd + 7) * amp * .45, oy = noise(2.5, sd + 8) * amp * .45;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (i) d += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    let q = noise(d / W, sd) + .2 * noise(d / (W * .5), sd + 1); if (cierra) { const f = d / tot, q2 = noise((d - tot) / W, sd) + .2 * noise((d - tot) / (W * .5), sd + 1); q = lerp(q, q2, smooth(.8, 1, f)); }
    q *= amp * VIDA; out.push([pts[i][0] - (b[1] - a[1]) / l * q + ox * VIDA, pts[i][1] + (b[0] - a[0]) / l * q + oy * VIDA]);
  }
  return out;
}
function corte(pts, a, b) { const n = pts.length - 1; return pts.slice(Math.round(a * n), Math.round(b * n) + 1); }
function ovalo(cx, cy, rx, ry, n, rot) { const o = [], c = Math.cos(rot || 0), s = Math.sin(rot || 0); n = n || 20; for (let i = 0; i < n; i++) { const a = i / n * TAU, x = Math.cos(a) * rx, y = Math.sin(a) * ry; o.push([cx + x * c - y * s, cy + x * s + y * c]); } return o; }

function brazo(S, M, H, r0, r1) { // hombro, codo, mano: devuelve el contorno en U y la punta
  const c = [], n = 12;
  for (let i = 0; i <= n; i++) { const t = i / n, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t; c.push([a * S[0] + b * M[0] + d * H[0], a * S[1] + b * M[1] + d * H[1]]); }
  const izq = [], der = []; let dir;
  for (let i = 0; i <= n; i++) {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, t = i / n;
    const r = lerp(r0, r1, smooth(0, .7, t)) * (1 + .07 * Math.sin(t * Math.PI)); izq.push([c[i][0] + nx * r, c[i][1] + ny * r]); der.push([c[i][0] - nx * r, c[i][1] - ny * r]); dir = Math.atan2(b[1] - a[1], b[0] - a[0]);
  }
  const punta = []; for (let i = 1; i < 8; i++) { const a = dir + Math.PI / 2 - i / 8 * Math.PI; punta.push([H[0] + Math.cos(a) * r1 * 1.06, H[1] + Math.sin(a) * r1 * 1.02]); }
  return { u: curve(izq.filter((_, i) => i % 3 === 0).concat(punta.filter((_, i) => i % 2 === 0), der.filter((_, i) => i % 3 === 0).reverse()), false, 2.5), dir, H, r: r1 };
}

/* escena: {w,h,cx,base,k, texto:{s,y,xh}} en px de pantalla */
function dibujar(hoja, P, esc, t, gesto, tg) {
  VERSION = hoja.variant; VIDA = hoja.vida === undefined ? 1 : hoja.vida;
  const k = esc.k * P.zoom, cx = esc.cx, base = esc.base, lw = Math.max(.72, Math.min(1.15, esc.k)) * lerp(1, P.zoom, .4);
  const anc = 1 / Math.pow(P.sy, .8);
  const M = (x, h) => { // cuerpo -> pantalla, con peso: abajo se desparrama, arriba acompaña
    const u = h / ALTO, abajo = 1 - smooth(0, .85, u);
    const X = x * lerp(1, anc, .55 + .45 * abajo) * (1 + P.gordo * (.25 + .75 * abajo)) + P.lean * Math.pow(Math.max(0, u), 1.4) * ALTO;
    const Y = h * P.sy - x * P.tilt * Math.min(1, Math.max(0, u) * 1.5) + P.hop;
    return [cx + X * k, base - Y * k];
  };
  const T = (pts, o) => hoja.trazo(pts, Object.assign({}, o, { w: (o.w || 3) * lw }));
  const luz = (f) => (tt, nx, ny) => 1 + f * clamp(nx * .62 + ny * .78, -1, 1); // más peso abajo a la derecha
  const cu = vivo(curve(CUERPO.map(p => M(p[0], p[1])), false, 3), 11, 2.8 * lw), nC = cu.length;

  // sombra en el piso
  const semi = Math.abs(M(148, 40)[0] - M(-148, 40)[0]) / 2, mid = (M(148, 40)[0] + M(-148, 40)[0]) / 2, soft = 1 - clamp(P.hop / 60, 0, .6);
  for (let i = 0; i < 9; i++) {
    const f = i / 8, a = semi * (1.06 - .55 * f * f) + noise(i * 1.7, 5) * 9 * k, off = (16 + 6 * f) * k, y = base + (1 + i * 3.1) * k;
    T(curve([[mid - a * .86 + off, y + 1.5 * k], [mid + off, y + 3 * k], [mid + a + off, y - 1 * k]], false, 6), { w: 3.6 * k + .6, p: .40 * (1 - f * .62) * soft, wob: 1.3, tin: 34, tout: 46, seed: 40 + i });
  }

  // pies
  if (P.pies > .05) for (const s of [-1, 1]) {
    const lift = s > 0 ? P.pie * 9 : 0, c = M(s * 58, 6), rx = 31 * k, ry = 13 * k * P.pies, rot = s > 0 ? -P.pie * .22 : 0;
    c[0] += noise(3.5, VERSION * 77 + s) * 1.6 * VIDA; const f = ovalo(c[0] + s * 2 * k, c[1] + 3 * k - lift * k * .6, rx, ry, 18, rot); hoja.relleno(curve(f, true, 3), { tapa: 1, white: 1 });
    const arc = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.06 - 1.12 * i / 10); const X = Math.cos(a) * rx, Y = Math.sin(a) * ry; arc.push([c[0] + s * 2 * k + X * Math.cos(rot) - Y * Math.sin(rot), c[1] + 3 * k - lift * k * .6 + X * Math.sin(rot) + Y * Math.cos(rot)]); }
    T(curve(arc, false, 2), { w: 3.1, p: 1.15 * Math.min(1, P.pies), seed: 60 + s, wob: .6, tin: 6, tout: 8 });
  }

  // cuerpo: tapa lo de atrás y pinta de blanco, corrido apenas del trazo como una témpera
  const cerr = cu.concat([M(60, -1), M(0, 1), M(-60, -1)]);
  hoja.relleno(cerr, { tapa: 1 }); hoja.relleno(cerr, { white: 1, dx: -1.6 * lw, dy: -.6 * lw });

  // volumen: rayado que sigue la forma, del lado de la sombra
  const borde = h => { const s = CUERPO.slice(9); for (let i = 0; i < s.length - 1; i++) if (h <= s[i][1] && h >= s[i + 1][1]) { const f = (s[i][1] - h) / (s[i][1] - s[i + 1][1]); return lerp(s[i][0], s[i + 1][0], f * f * (3 - 2 * f) * .4 + f * .6); } return h > 200 ? 100 : 100; };
  for (let i = 0; i < 5; i++) {
    const pts = []; for (let j = 0; j <= 6; j++) { const h = lerp(200 - i * 14, 14 + i * 3, j / 6); pts.push(M(borde(h) - 9 - i * 9.5, h)); }
    T(curve(pts, false, 4), { w: 15 * k, p: .15 - .022 * i, wob: 1.4, tin: 60 * k, tout: 40 * k, seed: 90 + i });
  }
  for (let i = 0; i < 27; i++) {
    const f = i / 26, h0 = lerp(216, 26, f), len = (16 + 44 * Math.sin(Math.min(1, f * 1.12) * Math.PI * .62)) * (1 + .22 * noise(i * 2.3, 8)), pts = [];
    for (let j = 0; j <= 4; j++) { const q = j / 4, h = Math.max(7, h0 - 30 * q - 6 * q * q); pts.push(M(borde(h) - 5 - len * q, h)); }
    T(curve(pts, false, 3), { w: 2.5, p: .30 + .12 * f, wob: .8, tin: 5, tout: 26 * k, seed: 100 + i });
  }
  for (let i = 0; i < 13; i++) { // segunda pasada, cruzada, solo donde es más oscuro
    const f = i / 12, h0 = lerp(96, 12, f), pts = [];
    for (let j = 0; j <= 3; j++) { const q = j / 3, h = Math.max(6, h0 + 9 * q); pts.push(M(borde(h) - 5 - (13 + 22 * f) * q, h)); }
    T(curve(pts, false, 3), { w: 2.2, p: .26, wob: .7, tin: 4, tout: 16 * k, seed: 140 + i });
  }
  for (let i = 0; i < 15; i++) { // panza, contra el piso
    const x = lerp(-70, 92, i / 14); T(curve([M(x + 13, 17 + 4 * noise(i, 3)), M(x + 3, 9), M(x - 9, 4)], false, 3), { w: 2.2, p: .27, wob: .5, tin: 5, tout: 7, seed: 160 + i });
  }

  // contorno: varios trazos que se pisan, con peso
  T(corte(cu, 0, .53), { w: 3.4, p: 1.5, seed: 1, tin: 16, tout: 34, weight: luz(.30) });
  T(corte(cu, .455, 1), { w: 3.7, p: 1.6, seed: 2, tin: 30, tout: 12, weight: luz(.36) });
  T(corte(cu, .10, .37).map(q => [q[0] - 1.9 * lw, q[1] - .3]), { w: 1.8, p: .52, seed: 3, wob: 1.7, tin: 30, tout: 40 });
  T(corte(cu, .66, .95).map(q => [q[0] + 2.0 * lw, q[1] + 1.0 * lw]), { w: 2.2, p: .62, seed: 4, wob: 1.7, tin: 34, tout: 30 });
  T(corte(cu, .80, .995).map(q => [q[0] - 1.4 * lw, q[1] - .8 * lw]), { w: 2.4, p: .7, seed: 5, wob: 1.2, tin: 40, tout: 14 });
  T(curve([M(-99, 5), M(-62, 0), M(-20, 2.5), M(22, 2), M(64, 0), M(104, 6)], false, 3), { w: 3.7, p: 1.55, seed: 6, wob: .8, tin: 12, tout: 16 });

  mechon(hoja, P, M, T, k);
  cara(hoja, P, M, T, k, lw);

  // brazos
  const yo = (s, hx, hh, m) => { // m: cuánto se dobla el codo hacia afuera
    const D = Math.hypot(hx - s * P.hoX, hh - P.hoS); // si la mano pasa muy cerca del hombro, la saca para afuera
    if (D < 74) { const f = 1 - D / 74, a = Math.atan2(hh - P.hoS + (P.baja ? -110 : 12) * f, hx - s * P.hoX + s * 74 * f); hx = s * P.hoX + Math.cos(a) * 74; hh = P.hoS + Math.sin(a) * 74; }
    const S = M(s * P.hoX, P.hoS), H = M(hx, hh), ex = (s * P.hoX + hx) / 2, eh = (P.hoS + hh) / 2, dx = hx - s * P.hoX, dh = hh - P.hoS, l = Math.hypot(dx, dh) || 1;
    return brazo(S, M(ex + s * m * Math.abs(dh) / l, eh - m * Math.abs(dx) / l), H, 24 * k, 22 * k);
  };
  const orden = [[-1, P.aLx, P.aLy, P.aLm], [1, P.aRx, P.aRy, P.aRm]];
  for (const [s, hx, hh, m] of orden) {
    const b = yo(s, hx, hh, m), u = vivo(b.u, 21 + s, 1.9 * lw, 46);
    hoja.relleno(u, { tapa: 1, white: 1 });
    // rayado de la sombra del brazo
    const nU = u.length, m1 = u[Math.round(nU * .3)], m2 = u[Math.round(nU * .7)], lado = m1[0] * .5 + m1[1] > m2[0] * .5 + m2[1]; // qué borde mira al piso
    for (let i = 0; i < 10; i++) {
      const q = Math.round(nU * lerp(.12, .44, i / 9)), a = u[lado ? q : nU - 1 - q], z = u[lado ? nU - 1 - q : q], l = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1, vx = (z[0] - a[0]) / l, vy = (z[1] - a[1]) / l;
      T(curve([[a[0] + vx * 2, a[1] + vy * 2], [a[0] + (vx * 7 - vy * 2) * k, a[1] + (vy * 7 + vx * 2) * k], [a[0] + (vx * 13 - vy * 5) * k, a[1] + (vy * 13 + vx * 5) * k]], false, 2), { w: 2, p: s > 0 ? .30 : .22, wob: .4, tin: 3, tout: 8, seed: 200 + s * 20 + i });
    }
    T(corte(u, 0, .60), { w: 3.3, p: 1.45, seed: 21 + s, wob: .75, tin: 30 * k, tout: 16, weight: luz(.28) });
    T(corte(u, .50, 1), { w: 3.3, p: 1.45, seed: 25 + s, wob: .75, tin: 14, tout: 34 * k, weight: luz(.28) });
    T(corte(u, .30, .62).map(q => [q[0] + 1.5 * lw, q[1] + 1.3 * lw]), { w: 1.7, p: .42, seed: 29 + s, wob: 1.2, tin: 20, tout: 20 });
    if (P.dedos > .2) for (const g of [-.42, .28]) { // dos dedos apenas marcados
      const a = b.dir + g, r = b.r; T(curve([[b.H[0] + Math.cos(a) * r * 1.0, b.H[1] + Math.sin(a) * r * 1.0], [b.H[0] + Math.cos(a + .05) * r * .68, b.H[1] + Math.sin(a + .05) * r * .68], [b.H[0] + Math.cos(a + .2) * r * .42, b.H[1] + Math.sin(a + .2) * r * .42]], false, 1.5), { w: 2.2, p: .95, seed: 33 + s * 3 + g * 10, wob: .3, tin: 2, tout: 7 });
    }
  }

  if (P.zz > .04) zetas(hoja, P, M, T, k, t);
  if (P.puff > 0) bufido(hoja, P, M, T, k);
  if (P.dream > .06) sueno(hoja, P, M, T, k, t, esc);
  if (esc.frase && esc.frase[gesto]) {
    const s = esc.frase[gesto], xh = esc.xh, wT = anchoTexto(s, xh), n = (tg - .7) * 19;
    if (n > 0) escribir(hoja, s, esc.w / 2 - wT / 2, esc.fraseY, xh, { w: xh * .165, p: 1.6, upto: n });
  }
}

function mechon(hoja, P, M, T, k) {
  const O = M(-2, 289), D = clamp(P.tuD, -.4, 1.15), a0 = P.tuL * .8 + P.tilt * -1 + P.lean * .8, S = P.tuS;
  // forma en reposo: un copete batido, dos lóbulos y la punta; "D" lo vuelca para la izquierda
  const F = [[-27, -7], [-34, 9], [-40, 27], [-26, 42], [-5, 40], [5, 27], [17, 35], [33, 30], [37, 15], [27, 1], [22, -8]];
  const R = p => { const h = Math.max(0, p[1]) / 42, an = a0 * h - D * 1.05 * h, x = p[0] * S * (1 + .1 * D * h), y = p[1] * S * (1 - .30 * Math.max(0, D)); const c = Math.cos(an), s = Math.sin(an); return [O[0] + (x * c + y * s) * k, O[1] - (-x * s + y * c) * k]; };
  const c = vivo(curve(F.map(R), false, 2), 31, 1.7 * Math.min(1, k), 34);
  hoja.relleno(c, { tapa: 1, white: 1 });
  for (let i = 0; i < 6; i++) { const f = i / 5; T(curve([R([lerp(34, 24, f), lerp(24, 0, f)]), R([lerp(27, 16, f), lerp(19, -3, f)]), R([lerp(20, 10, f), lerp(17, -5, f)])], false, 2), { w: 2, p: .3, wob: .4, tin: 3, tout: 8, seed: 80 + i }); }
  for (let i = 0; i < 5; i++) { const f = i / 4; T(curve([R([lerp(3, -2, f), lerp(28, 8, f)]), R([lerp(-6, -10, f), lerp(23, 4, f)]), R([lerp(-14, -17, f), lerp(21, 3, f)])], false, 2), { w: 2, p: .26, wob: .4, tin: 3, tout: 8, seed: 88 + i }); }
  T(corte(c, .02, .53), { w: 3.3, p: 1.45, seed: 71, wob: .7, tin: 10, tout: 9 });
  T(corte(c, .50, .985), { w: 3.4, p: 1.5, seed: 72, wob: .7, tin: 7, tout: 12 });
  T(curve([R([5, 28]), R([1, 17]), R([-9, 11]), R([-17, 15])], false, 2), { w: 2.6, p: 1.0, seed: 73, wob: .5, tin: 3, tout: 12 });
  T(corte(c, .12, .36).map(q => [q[0] - 1.6, q[1] - 1]), { w: 1.6, p: .45, seed: 74, wob: 1, tin: 12, tout: 14 });
}

function cara(hoja, P, M, T, k, lw) {
  const H = P.fy * ALTO, sep = 51, per = P.fx;
  // rubor: rayitas de lápiz coral
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
    const f = i / 6 - .5, X = s * (sep + 30) * (1 - .10 * s * per / 20) + per * .9 + f * 34 * (1 + .25 * P.cheek), a = 15 * Math.sqrt(1 - f * f * 3.2) * (1 + .3 * P.cheek);
    const c = M(X, H - 31); T([[c[0] + a * .42 * k, c[1] - a * k * .62], [c[0] - a * .42 * k, c[1] + a * k * .62]], { buf: 'c', w: 4.6, p: .62 * P.blush, wob: .6, tin: 5, tout: 7, seed: 300 + i + s * 10 });
  }
  if (P.cheek > .2) for (const s of [-1, 1]) { const X = s * (sep + 42) + per * .9; T(curve([M(X + s * 10, H - 12), M(X + s * 19, H - 30), M(X + s * 9, H - 49)], false, 2), { w: 2.2, p: .7 * P.cheek, wob: .4, tin: 8, tout: 8, seed: 320 + s }); }

  for (const s of [-1, 1]) ojo(hoja, P, M, T, k, s, H, sep, per);

  // boca
  const c = M(per * 1.15 + P.mx, H - 30 - P.my), w = P.mw * k, q = P.mc * P.mw * .62 * k, o = clamp(P.mo, 0, 1.2);
  if (o > .09) {
    const alto = (P.mr ? 30 : 21) * o * k * (P.mr && P.mw < 14 && o < .5 ? .75 : 1), pts = [];
    const W = P.mr ? w * (1.0 - .18 * o) : w, yT = P.mr ? -alto * .55 : 0;
    const arriba = [], abajo = [];
    for (let i = 0; i <= 8; i++) { const x = i / 4 - 1, z = Math.sqrt(Math.max(0, 1 - x * x)); arriba.push([c[0] + x * W, c[1] + (P.mr ? -z * alto * .55 : -q * .25 * (x * x) * 1 + q * .25 * z)]); abajo.push([c[0] + x * W, c[1] + (P.mr ? z * alto * .75 : -q * .25 * (x * x) + z * (alto + q * .55))]); }
    const cont = curve(arriba.concat(abajo.slice(1, -1).reverse()), true, 2);
    hoja.relleno(cont, { tapa: 1, white: 1 }); hoja.relleno(cont, { add: .85 });
    const n = Math.max(3, Math.round(W / 3)); for (let i = 1; i < n; i++) { const f = i / n * 8, a = arriba[Math.floor(f)], b = abajo[Math.floor(f)]; T([[a[0] + 2, a[1] + 1.5], [b[0] - 1, b[1] - 1.5]], { w: 2.6, p: .55, wob: .3, tin: 2, tout: 2, seed: 340 + i }); }
    if (o > .28) { const l = ovalo(c[0], (P.mr ? c[1] + alto * .62 : c[1] + alto + q * .42), W * .52, alto * .34, 16).filter(z => true), tongue = curve(l, true, 2).map(z => { const x = clamp((z[0] - c[0]) / W, -.98, .98), lim = c[1] + (P.mr ? Math.sqrt(1 - x * x) * alto * .75 : -q * .25 * x * x + Math.sqrt(1 - x * x) * (alto + q * .55)) - 1.8; return [z[0], Math.min(z[1], lim)]; }); hoja.relleno(tongue, { tapa: 1, white: 1 }); hoja.relleno(tongue, { add: .95, buf: 'c' }); }
    T(cont, { w: 2.7, p: 1.25, wob: .35, tin: 2, tout: 2, seed: 350 });
  } else {
    const pts = []; for (let i = 0; i <= 6; i++) { const x = i / 3 - 1; pts.push([c[0] + x * w, c[1] + q * (.5 - x * x) + Math.sin(x * 4.4) * P.mwv * 4.2 * k]); }
    T(curve(pts, false, 1.5), { w: 3.3, p: 1.45, wob: .3, tin: 4, tout: 5, seed: 351 });
    if (P.mc > .35) for (const s of [-1, 1]) { const e = pts[s < 0 ? 0 : 6]; T([[e[0] - s * .5 * k + s * 2, e[1] - 3.4 * k], [e[0] - s * 1.6 * k, e[1] + 2.6 * k]], { w: 2.2, p: .8, wob: .15, tin: 1, tout: 3, seed: 353 + s }); }
  }

  // cejas
  if (P.brow > .06) for (const s of [-1, 1]) {
    const X = s * sep + per, Y = H + 34 + P.browY, d = P.browT * 11, a = M(X - s * 12, Y - d), b = M(X + s * 1, Y + 1.5 + (P.browT < 0 ? 2.5 : 0)), e = M(X + s * 14, Y + d);
    T(curve(s < 0 ? [e, b, a] : [a, b, e], false, 1.5), { w: 3.7, p: 1.5 * P.brow, wob: .35, tin: 4, tout: 5, seed: 360 + s });
  }
}

function ojo(hoja, P, M, T, k, s, H, sep, per) {
  let lid = clamp(s < 0 ? P.lidL : P.lidR, 0, 1); if (P.seco) lid = lid > .42 ? 1 : 0;
  const c = M(s * sep + per + s * -.04 * per, H), rx = 15.5 * k * P.eye * (1 + .05 * VIDA * noise(6.5, VERSION * 53 + s)), ry = 22 * k * P.eye * (1 + .05 * VIDA * noise(7.5, VERSION * 53 + s));
  c[0] += P.lx * 3.4 * k + noise(4.5, VERSION * 53 + s) * 1.1 * VIDA; c[1] += P.ly * 4 * k + noise(5.5, VERSION * 53 + s) * 1.1 * VIDA;
  if (lid > .86) { // cerrado: una curva con peso
    const a = P.arc, W = rx * 1.36, y0 = c[1] + (a > 0 ? ry * .16 : ry * .12), pts = [];
    for (let i = 0; i <= 6; i++) { const x = i / 3 - 1; pts.push([c[0] + x * W, y0 + a * (.62 - x * x) * ry * .5]); }
    const e = curve(pts, false, 1.5); T(e, { w: 3.9, p: 1.5, wob: .3, tin: 6, tout: 7, seed: 400 + s });
    T(corte(e, .2, .85).map(q => [q[0], q[1] + (a > 0 ? 1.1 : -1.1)]), { w: 2.2, p: .8, wob: .5, tin: 6, tout: 7, seed: 403 + s });
    if (a > .5) for (const g of [.62, .98]) { const x = s * g, X = c[0] + x * W, Y = y0 + a * (.62 - x * x) * ry * .5; T([[X, Y], [X + s * 3.6 * k, Y + 5.4 * k]], { w: 2.1, p: .95, wob: .15, tin: .5, tout: 4, seed: 406 + s + g * 9 }); }
    return;
  }
  const corteY = -1 + lid * 1.55, sl = P.slope * s * -1, top = [], bot = [];
  for (let i = 0; i <= 12; i++) { const x = -Math.cos(i / 12 * Math.PI), z = Math.sqrt(Math.max(0, 1 - x * x)); const lt = lid > .03 ? corteY + sl * x * 1.0 + .10 * x * x : -2; const b = z; let a = Math.max(-z, Math.min(lt, b)); top.push([c[0] + x * rx, c[1] + a * ry]); bot.push([c[0] + x * rx, c[1] + b * ry]); }
  const cont = top.concat(bot.slice(1, -1).reverse());
  hoja.relleno(cont, { tapa: 1, white: 1 }); hoja.relleno(cont, { add: 1.55 });
  for (let i = 1; i < 7; i++) { const j = i * 2 - 1, a = top[Math.min(12, j + 1)], b = bot[j]; if (b[1] - a[1] > 5) T([[a[0], a[1] + 2], [b[0], b[1] - 2]], { w: 3.0, p: .75, wob: .5, tin: 2, tout: 3, seed: 410 + i + s * 8 }); }
  T(curve(bot.filter((_, i) => i % 2 === 0), false, 2), { w: 2.5, p: 1.35, wob: .35, tin: 1, tout: 2, seed: 430 + s });
  T(curve(top.filter((_, i) => i % 2 === 0), false, 2), { w: 2.5, p: 1.35, wob: .35, tin: 1, tout: 2, seed: 433 + s });
  const bx = c[0] + rx * .24, by = c[1] - ry * .40, cut = c[1] + (corteY + sl * .24) * ry; // brillo
  if (lid < .25 || by - rx * .3 > cut + 1) { const r = rx * .31; hoja.relleno(ovalo(bx, by, r, r * 1.2, 14, .3), { tapa: 1, white: 1 }); }
  else if (lid < .7) { const r = rx * .2; hoja.relleno(ovalo(bx, cut + ry * .42, r, r, 12), { tapa: 1, white: 1 }); }
  if (lid > .1) { // párpado
    const a = [], W = rx * 1.3; for (let i = 0; i <= 4; i++) { const x = i / 2 - 1; a.push([c[0] + x * W, c[1] + Math.max(-1.04, corteY + sl * x * 1.0 + .10 * x * x) * ry]); }
    T(curve(a, false, 2), { w: 3.6, p: 1.45, wob: .3, tin: 4, tout: 5, seed: 436 + s });
    if (lid < .7 && P.slope < .1) T(curve(a.map((q, i) => [lerp(c[0], q[0], .8), q[1] - 6.5 * k - (i === 2 ? 2 : 0) * k]), false, 2), { w: 1.8, p: .5, wob: .4, tin: 6, tout: 8, seed: 439 + s });
  }
}

function zetas(hoja, P, M, T, k, t) {
  const o = M(96, 250), n = 3, per = 5.4;
  for (let i = 0; i < n; i++) {
    const f = ((t / per + i / n) % 1), a = pulse(f, .02, .16, .72, .98) * P.zz; if (a < .05) continue;
    const z = (9 + 15 * f) * k, x = o[0] + (6 + 58 * f + 9 * Math.sin(f * 7 + i)) * k, y = o[1] - 104 * f * k, r = .16 * Math.sin(f * 6 + i), c = Math.cos(r), s = Math.sin(r), R = (u, v) => [x + (u * c - v * s) * z, y + (u * s + v * c) * z];
    const id = Math.floor(t / per + i / n) * 7 + i, o1 = { w: 2.0 + 1.3 * f, p: 1.25 * a, wob: .35, tin: 2, tout: 3 };
    T([R(-.5, -.55), R(.48, -.6)], Object.assign({ seed: 500 + id }, o1)); T([R(.5, -.6), R(-.52, .5)], Object.assign({ seed: 501 + id }, o1)); T([R(-.55, .5), R(.56, .46)], Object.assign({ seed: 502 + id }, o1));
  }
}

function bultos(LOB, x, y, z) { // contorno de círculos que se pisan: cada bulto dibuja solo su parte de afuera
  const n = LOB.length;
  return LOB.map((l, i) => { const A1 = LOB[(i + n - 1) % n], B1 = LOB[(i + 1) % n], cr = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy) || 1, m = (D * D + a[2] * a[2] - b[2] * b[2]) / (2 * D), h = Math.sqrt(Math.max(0, a[2] * a[2] - m * m)); return [a[0] + dx * m / D + dy / D * h, a[1] + dy * m / D - dx / D * h]; };
    const p = cr(A1, l), q = cr(l, B1); let g0 = Math.atan2(p[1] - l[1], p[0] - l[0]), g1 = Math.atan2(q[1] - l[1], q[0] - l[0]); while (g1 < g0) g1 += TAU; const o = []; for (let j = 0; j <= 9; j++) { const g = lerp(g0, g1, j / 9); o.push([x + (l[0] + Math.cos(g) * l[2]) * z, y + (l[1] + Math.sin(g) * l[2]) * z]); } return curve(o, false, 1.5); });
}

function bufido(hoja, P, M, T, k) { // un soplido corto que sale para el costado
  const f = P.puff, a = pulse(f, 0, .06, .5, 1), c = M(P.fx + 150 + 26 * smooth(0, .8, f), P.fy * ALTO - 30 + 12 * f), z = lerp(.55, 1.05, smooth(0, .6, f)) * k;
  const B = bultos([[-11, 1, 7], [-3, -7, 9], [9, -3, 8.5], [8, 7, 7], [-3, 7, 7.5]], c[0], c[1], z);
  if (f < .55) hoja.relleno([].concat(...B), { tapa: 1, white: 1 });
  B.forEach((q, i) => T(q, { w: 2.6, p: 1.3 * a, wob: .4, tin: 3, tout: 4, seed: 520 + i }));
}

function nube(cx, cy, rx, ry, n, bulto, fase) { // lóbulos sobre una elipse
  const arcs = [];
  for (let i = 0; i < n; i++) {
    const a = (i + fase) / n * TAU, b = (i + 1 + fase) / n * TAU, p = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry], q = [cx + Math.cos(b) * rx, cy + Math.sin(b) * ry], m = (a + b) / 2, amp = bulto * (1 + .3 * noise(i * 1.9 + fase, 4));
    const N = [Math.cos(m), Math.sin(m) * 1.0], s = []; for (let j = 0; j <= 6; j++) { const u = j / 6, z = Math.sin(u * Math.PI); s.push([lerp(p[0], q[0], u) + N[0] * amp * Math.pow(z, .72) + (u - .5) * (q[0] - p[0]) * .22 * z, lerp(p[1], q[1], u) + N[1] * amp * Math.pow(z, .72) + (u - .5) * (q[1] - p[1]) * .22 * z]); }
    arcs.push(vivo(curve(s, false, 2), 41 + i, .9, 30));
  }
  return arcs;
}

function sueno(hoja, P, M, T, k, t, esc) {
  const d = clamp(P.dream, 0, 1.15), C = esc.nube, rx = C.rx * d, ry = C.ry * d, cx = C.x, cy = C.y + (1 - Math.min(1, d)) * 60 + Math.sin(t * .9) * 2.5;
  const ini = M(96, 292); // globitos desde la cabeza
  [[.12, .20], [.47, .30], [.86, .42]].forEach(([f, r], i) => { if (d < .3 + i * .2) return; const e = [cx + rx * .62, cy + ry * 1.12], x = lerp(ini[0], e[0], f) + 10 * Math.sin(f * 3), y = lerp(ini[1], e[1], f), R = 17 * r * esc.k * 1.25, o = curve(ovalo(x, y, R * 1.15, R, 12, -.2), true, 2); hoja.relleno(o, { tapa: 1, white: 1 }); T(o.concat(corte(o, 0, .15)), { w: 2.5, p: 1.05, wob: .5, tin: 3, tout: 5, seed: 600 + i }); });
  const arcs = nube(cx, cy, rx, ry, 11, 15 * d * esc.k, .3), all = [].concat(...arcs);
  hoja.relleno(all, { tapa: 1, white: 1 });
  for (let i = 0; i < 7; i++) { const v = (i / 6 - .5) * 1.5, W = Math.sqrt(1 - v * v) * rx * .95; T([[cx - W, cy + v * ry + 3], [cx + W, cy + v * ry - 3]], { buf: 'b', w: 17 * esc.k, p: .20, wob: 1.2, tin: 14, tout: 18, seed: 640 + i }); }
  // cielo: rayado azul en diagonal, sin tocar el borde
  const inc = .42; for (let i = 0; i < 50; i++) { const u = (i / 49 * 2 - 1) * 1.26, X = cx + u * rx; const pts = []; for (let j = 0; j <= 20; j++) { const v = j / 10 - 1, y = cy + v * ry, x = X - v * ry * inc; const e = Math.pow((x - cx) / rx, 2) + v * v; if (e < 1.02 - .10 * noise(i * 1.1, 6)) pts.push([x, y]); } if (pts.length > 2) T([pts[0], pts[pts.length - 1]], { buf: 'b', w: 7, p: .72, wob: 1, tin: 9, tout: 14, seed: 610 + i }); }
  arcs.forEach((a, i) => { T(a, { w: 3.3, p: 1.45, wob: .7, tin: 6, tout: 8, seed: 660 + i, weight: (q, nx, ny) => 1 + .25 * clamp(ny * .8 + nx * .5, -1, 1) }); });
  // él, hecho nube
  const z = esc.k * .95 * d, nx = cx + Math.sin(t * .55) * rx * .16, ny = cy + ry * .20 + Math.sin(t * 1.3) * 3.5;
  const LOB = [[-62, 6, 17], [-40, -12, 20], [-6, -23, 28], [33, -13, 21], [59, 5, 18], [36, 16, 15], [6, 19, 16], [-27, 18, 15]]; // x, y, radio de cada bulto
  const aire = bultos(LOB, nx, ny, z);
  const cN = [].concat(...aire);
  const me = [[-15, 44], [-20, 57], [-10, 69], [2, 65], [6, 57], [16, 62], [22, 52], [13, 43]].map(q => [nx + (q[0] - 5) * z, ny - q[1] * z]), mc = curve(me, false, 2);
  hoja.relleno(mc, { tapa: 1, white: 1 }); hoja.relleno(cN, { tapa: 1, white: 1 }); T(mc, { w: 2.3, p: 1.15, wob: .3, tin: 3, tout: 3, seed: 680 });
  for (let i = 0; i < 10; i++) { const x = nx + lerp(-18, 70, i / 9) * z, y = ny + lerp(22, 8, Math.max(0, i - 5) / 4) * z; T([[x, y - 7 * z], [x - 7 * z, y + 4 * z]], { w: 1.9, p: .34, wob: .3, tin: 3, tout: 4, seed: 690 + i }); }
  aire.forEach((a, i) => T(a, { w: 2.5, p: 1.2, wob: .3, tin: 3, tout: 4, seed: 670 + i, weight: (q, vx, vy) => 1 + .25 * clamp(vy, -1, 1) }));
  for (const s of [-1, 1]) { T(curve([[nx + (s * 19 - 6) * z, ny - 8 * z], [nx + s * 19 * z, ny - 14 * z], [nx + (s * 19 + 6) * z, ny - 8 * z]], false, 1.5), { w: 2.6, p: 1.45, wob: .15, tin: 2, tout: 3, seed: 684 + s }); T([[nx + (s * 31 + 2) * z, ny - 4 * z], [nx + (s * 31 - 2) * z, ny + 3 * z]], { buf: 'c', w: 5.5, p: .7, wob: .2, tin: 2, tout: 2, seed: 686 + s }); }
  T(curve([[nx - 6 * z, ny - 3 * z], [nx, ny + 1.5 * z], [nx + 6 * z, ny - 3 * z]], false, 1.5), { w: 2.5, p: 1.35, wob: .15, tin: 2, tout: 2, seed: 688 });
}

function escena(w, h, reservaAbajo, arriba) {
  arriba = arriba || 0; const util = h - reservaAbajo, k = Math.min(w * .70 / 296, (util - arriba - 24) / 540), k2 = clamp(k, .3, 1.5);
  const base = Math.round(util - 74 * k2 - 8 - Math.max(0, util - arriba - 24 - 540 * k2) * .42), nubeRy = 64 * k2;
  return { w, h, cx: w / 2, base, k: k2, xh: 15.5 * k2, fraseY: base + 62 * k2, nube: { x: w / 2 - 4 * k2, y: base - 296 * k2 * .84 - 60 * k2 - nubeRy, rx: 140 * k2, ry: nubeRy },
    frase: { quejoso: 'Cinco minutos más...', cuenta: 'Soñé que era una nube.' } };
}

const api = { Actor, GESTOS, dibujar, escena, BASE };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Personaje = api;
})(this);
