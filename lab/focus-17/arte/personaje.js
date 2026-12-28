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
  zz: 0, puff: 0, dream: 0, talk: 0, baja: 0, manta: 0, antifaz: 0, antB: 0, seco: 0, rot: 0, curva: 0, aplasta: 0, apoyo: 0, piso: 0, cojin: 0, dx: 0, nuca: 0, br: 0, hom: 0 // br: el brillo de los ojos, arriba del todo; hom: el brazo levantado tapa lo que lleva en la cabeza; acostado: curva es cuánto dobla la cabeza hacia arriba, aplasta el golpe, apoyo cuánto se achata contra lo que tiene abajo, piso a qué altura está eso, y cojin cuánto levanta la almohada; antB: el antifaz baja a los ojos; rot: girado entero, en radianes; dx: corrido de costado; nuca: de espaldas, sin cara; baja: los brazos cruzan por abajo; seco: parpadea sin medias tintas, para no parecer adormilado
};
const pulse = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));
const parpadeo = (t, every, seed) => { const i = Math.floor(t / every), o = (t - i * every) - (0.6 + L.hash(i + seed * 99) * (every - 1.3)); return o > 0 && o < 0.17 ? 1 : 0; };

const GESTOS = {
  duerme(t) {
    const c = (t % 4.4) / 4.4, b = c < .42 ? smooth(0, .42, c) : 1 - smooth(.46, 1, c);
    return { sy: .74 + .04 * b, gordo: .02 - .015 * b, lean: -.045, tilt: .035 + .012 * b, fx: -7, fy: .545 + .008 * b, lidL: 1, lidR: 1, arc: 1,
      mw: 9, mc: .32, mo: .1 + .28 * b, mr: 1, blush: .85, aLx: -36, aLy: 62 + 3 * b, aLm: 10, aRx: 38, aRy: 60 + 3 * b, aRm: 10, hoS: 74, hoX: 112, dedos: .8, tuD: .56 - .12 * b, tuL: -.2, pies: 0, manta: 1, zz: 1, baja: 1 };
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
      aLx: 36, aLy: 82, aLm: 20, aRx: -40, aRy: 66, aRm: 20, hoS: 112, hoX: 110, dedos: 1, tuD: -.05 - .15 * inh, tuL: .22, tuS: 1.04, pie: tap, baja: 1, antifaz: 1, puff: q > 3.6 && q < 5.0 ? (q - 3.6) / 1.4 : 0 };
  },
  cuenta(t) {
    const h = pulse(t % 5.2, 2.6, 2.8, 4.2, 4.4), s = Math.sin(t * 1.9), big = pulse(t % 5.2, .5, 1.1, 2.0, 2.6), talk = t % 5.2 < 4.3 ? Math.pow(Math.abs(noise(t * 3.1, 12)), .7) : 0;
    return { sy: 1 + .018 * Math.sin(t * 3.8) + .02 * big, gordo: .0, lean: .05 * s, tilt: .03 * s, hop: 0, zoom: .84, fx: 6 * s, fy: .645, lidL: Math.max(h, parpadeo(t, 3.1, 8)), lidR: Math.max(h, parpadeo(t, 3.1, 8)), arc: h > .3 ? -1 : -.6, lx: .15 * s, ly: -.35 * (1 - h),
      mw: 24 - 3 * talk, mc: .72, mo: .16 + .62 * talk, blush: .85, brow: .7, browY: 7 + 3 * big, browT: -.22, eye: 1.04,
      aLx: lerp(-150, -192, big), aLy: lerp(118 + 10 * Math.sin(t * 3.1), 196, big), aLm: -10, aRx: lerp(158, 192, big), aRy: lerp(178 + 16 * Math.sin(t * 3.7 + 1), 206, big), aRm: -14, tuD: -.12, tuL: -.12 * s, tuS: 1.06, hoS: 160, hoX: 98, dream: 1, talk: 1, seco: 1 };
  }
};

// Cada parte llega con su propio peso: los ojos primero, los brazos y el mechón después
const RES = { sy: [120, .5], gordo: [120, .6], lean: [80, .55], tilt: [80, .55], aLx: [95, .68], aLy: [95, .62], aRx: [85, .68], aRy: [85, .62], aLm: [90, .8], aRm: [90, .8], hoS: [110, .8], hoX: [110, .8], tuD: [70, .28], tuL: [70, .28], zoom: [60, .85], dream: [70, .68], lidL: [900, 1], lidR: [900, 1], pie: [900, .8], mo: [420, .9], puff: null, talk: null, antifaz: null, manta: [130, .62], seco: null, baja: null, arc: [260, 1], fx: [130, .8], fy: [130, .7], zz: [30, 1], rot: null, curva: null, aplasta: null, apoyo: null, piso: null, cojin: null, dx: null, nuca: null, hom: null, antB: null };

class Actor {
  constructor() { this.p = Object.assign({}, BASE); this.v = {}; for (const k in BASE) this.v[k] = 0; this.g = 'duerme'; this.t0 = 0; this.vy = 0; }
  meta(t) { return Object.assign({}, BASE, GESTOS[this.g](t - this.t0)); }
  gesto(g, t) { this.g = g; this.t0 = t; }
  corte(g, t) { // cambio de toma: salta a la pose nueva y aterriza con un rebote chico
    this.gesto(g, t); this.asentar(t); const q = this.p; q.sy *= .84; q.gordo += .10; this.v.sy = 1.6; this.v.tuD = -5; q.dream *= .75; q.manta *= 1.12;
  }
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

const COLOR = { indigo: [92, 112, 200], mostaza: [251, 210, 122], ocre: [236, 164, 88], coral: [244, 134, 118], cielo: [132, 190, 234], gris: [156, 164, 190] };
const mancha = (cx, cy, r) => (x, y) => { const d = ((x - cx) * (x - cx) + (y - cy) * (y - cy)) / (r * r); return d < 1 ? (1 - d) * (1 - d) : 0; };

// Una hoja que acuesta todo lo que se le dibuja: lo gira, le dobla el lomo y lo apoya en lo que tenga abajo. Las funciones de color reciben el punto sin acostar
// Sin el lomo doblado ni el piso que lo aplasta, acostado parecía el mismo dibujo girado
const BLANDO = 34, apoya = u => (u >= BLANDO ? u : BLANDO * Math.exp((u - BLANDO) / BLANDO)) - 6, levantaU = v => (v += 6) >= BLANDO ? v : BLANDO + BLANDO * Math.log(Math.max(.4, v) / BLANDO);
function acostada(h, P, cx, base, k) {
  const N = 130, D = 4, h0 = -80, cen = 146 * P.sy, X = [0], Y = [0], C = [], S = [], sr = Math.sin(P.rot), cr = Math.cos(P.rot);
  for (let i = 0; i <= N; i++) { const a = P.rot - P.curva * smooth(80 * P.sy, 285 * P.sy, h0 + i * D); C.push(Math.cos(a)); S.push(Math.sin(a)); X.push(X[i] + S[i] * D); Y.push(Y[i] + C[i] * D); }
  let sx = 0, sy = 0, s = 0, c = 1; const en = q => { const f = clamp((q - h0) / D, 0, N - 1), i = Math.floor(f), u = (q - h0) / D - i; s = S[i]; c = C[i]; sx = X[i] + s * D * u; sy = Y[i] + c * D * u; };
  en(cen); const ox = sx, oy = sy, ax = 1 + .45 * P.aplasta, ay = 1 - P.aplasta;
  const lado = P.rot < 0 ? -1 : 1, bulto = w => P.cojin * smooth(20, 105, w * lado); // la almohada levanta el piso debajo de la cabeza
  const va = p => { const x = (p[0] - cx) / k; let q = (base - p[1]) / k - P.hop; if (P.apoyo) q -= 24 * P.apoyo * Math.max(0, 1 - x * x / 14000) * (1 - smooth(-10, 70, q)); en(q); const w = (sx - ox + x * c) * ax, b = bulto(w); let H = (cen + P.hop + sy - oy - x * s - P.piso) * ay; if (P.apoyo) H = lerp(H, apoya(H - b) + b, P.apoyo); return [cx + w * k, base - (H + P.piso) * k]; };
  let ix = 0, iy = 0; const vuelve = (a, b) => { let u = (base - b) / k - P.piso, z = bulto((a - cx) / k); if (P.apoyo) u = lerp(u, levantaU(u - z) + z, P.apoyo); const w = (a - cx) / k / ax, H = u / ay + P.piso - cen - P.hop; let q = cen + w * sr + H * cr; for (let i = 0; i < 2; i++) { en(q); q += (w - sx + ox) * s + (H - sy + oy) * c; } en(q); ix = cx + ((w - sx + ox) * c - (H - sy + oy) * s) * k; iy = base - (q + P.hop) * k; };
  return { plana: h, variant: h.variant, vida: h.vida, va, trazo: (p, o) => h.trazo(p.map(va), o), relleno: (p, o) => h.relleno(p.map(va), o && o.f ? Object.assign({}, o, { f: (x, y) => { vuelve(x, y); return o.f(ix, iy); } }) : o) };
}
function brazo(S, M, H, r0, r1) { // hombro, codo, mano: devuelve el contorno en U y la punta
  const c = [], n = 12;
  for (let i = 0; i <= n; i++) { const t = i / n, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t; c.push([a * S[0] + b * M[0] + d * H[0], a * S[1] + b * M[1] + d * H[1]]); }
  const izq = [], der = []; let dir;
  for (let i = 0; i <= n; i++) {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, t = i / n;
    const r = lerp(r0, r1, smooth(0, .7, t)) * (1 + .07 * Math.sin(t * Math.PI)); izq.push([c[i][0] + nx * r, c[i][1] + ny * r]); der.push([c[i][0] - nx * r, c[i][1] - ny * r]); dir = Math.atan2(b[1] - a[1], b[0] - a[0]);
  }
  const punta = []; for (let i = 1; i < 8; i++) { const a = dir + Math.PI / 2 - i / 8 * Math.PI; punta.push([H[0] + Math.cos(a) * r1 * 1.06, H[1] + Math.sin(a) * r1 * 1.02]); }
  return { u: curve(izq.filter((_, i) => i % 3 === 0).concat(punta.filter((_, i) => i % 2 === 0), der.filter((_, i) => i % 3 === 0).reverse()), false, 2.5), dir, H, r: r1, c };
}

const mano = (P, s) => { // dónde queda la mano de verdad: si pasa muy cerca del hombro, sale para afuera
  let hx = s < 0 ? P.aLx : P.aRx, hh = s < 0 ? P.aLy : P.aRy; const D = Math.hypot(hx - s * P.hoX, hh - P.hoS);
  if (D < 74) { const f = 1 - D / 74, a = Math.atan2(hh - P.hoS + (P.baja ? -110 : 12) * f, hx - s * P.hoX + s * 74 * f); hx = s * P.hoX + Math.cos(a) * 74; hh = P.hoS + Math.sin(a) * 74; }
  return [hx, hh];
};

/* escena: {w,h,cx,base,k, texto:{s,y,xh}} en px de pantalla */
function dibujar(hoja, P, esc, t, gesto, tg) {
  VERSION = hoja.variant; VIDA = hoja.vida === undefined ? 1 : hoja.vida;
  const k = esc.k * P.zoom, cx = esc.cx + P.dx * k, base = esc.base, lw = Math.max(.72, Math.min(1.15, esc.k)) * lerp(1, P.zoom, .4);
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
  const semi = Math.abs(M(148, 40)[0] - M(-148, 40)[0]) / 2 * (1 + .22 * P.apoyo), mid = (M(148, 40)[0] + M(-148, 40)[0]) / 2, soft = 1 - clamp(P.hop / 60, 0, .6);
  { const X = mid + 16 * k, Y = base + 7 * k, A = semi * 1.05, B = 17 * k; hoja.relleno(ovalo(X, Y, A, B, 26), { agua: COLOR.gris, f: (x, y) => { const d = Math.pow((x - X) / A, 2) + Math.pow((y - Y) / B, 2); return d < 1 ? .95 * (1 - d) * soft : 0; } }); }
  for (let i = 0; i < 3; i++) {
    const f = i / 4, a = semi * (1.06 - .55 * f * f) + noise(i * 1.7, 5) * 9 * k, off = (16 + 6 * f) * k, y = base + (2 + i * 5.5) * k;
    T(curve([[mid - a * .86 + off, y + 1.5 * k], [mid + off, y + 3 * k], [mid + a + off, y - 1 * k]], false, 6), { w: 2.6, p: .8 * (1 - f * .62) * soft, cortes: .5, wob: 1.3, tin: 34, tout: 46, seed: 40 + i });
  }

  if (esc.fondo) esc.fondo(hoja, (x, h) => [esc.cx + x * k, base - h * k], T, k, P); // algo que va atrás y no se mueve con él
  const plana = hoja, gira = Math.abs(P.rot % TAU) > .01 || Math.abs(P.curva) > .01; if (gira) hoja = acostada(hoja, P, cx, base, k);
  // pies
  if (P.pies > .05) for (const s of [-1, 1]) {
    const lift = s > 0 ? P.pie * 9 : 0, c = M(s * 58, 6), rx = 31 * k, ry = 13 * k * P.pies, rot = s > 0 ? -P.pie * .22 : 0;
    c[0] += noise(3.5, VERSION * 77 + s) * 1.6 * VIDA; const f = ovalo(c[0] + s * 2 * k, c[1] + 3 * k - lift * k * .6, rx, ry, 18, rot); hoja.relleno(curve(f, true, 3), { tapa: 1, white: 1 });
    const arc = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.06 - 1.12 * i / 10); const X = Math.cos(a) * rx, Y = Math.sin(a) * ry; arc.push([c[0] + s * 2 * k + X * Math.cos(rot) - Y * Math.sin(rot), c[1] + 3 * k - lift * k * .6 + X * Math.sin(rot) + Y * Math.cos(rot)]); }
    T(curve(arc, false, 2), { w: 4, p: 2.1 * Math.min(1, P.pies), seed: 60 + s, wob: .6, tin: 6, tout: 8 });
  }

  // cuerpo: tapa lo de atrás y pinta de blanco, corrido apenas del trazo como una témpera
  const cerr = cu.concat([M(60, -1), M(0, 1), M(-60, -1)]);
  hoja.relleno(cerr, { tapa: 1 }); hoja.relleno(cerr, { white: 1, dx: -1.6 * lw, dy: -.6 * lw });

  // volumen: rayado que sigue la forma, del lado de la sombra
  const altoP = ALTO * P.sy * k, sombra = (x, y) => { // el color se junta contra el borde y se aclara hacia adentro
    const u = (x - mid) / semi, v = (base - y) / altoP - .42, r = Math.sqrt(u * u + v * v / .34), d = u * .85 - v * .75; return d <= 0 ? 0 : .62 * smooth(.62, 1.08, r) * Math.min(1, d * 1.5); };
  hoja.relleno(cerr, { agua: COLOR.gris, f: sombra });
  for (let i = 0; i < 12; i++) {
    const f = i / 11, h0 = lerp(216, 26, f), len = (10 + 24 * Math.sin(Math.min(1, f * 1.12) * Math.PI * .62)) * (1 + .22 * noise(i * 2.3, 8)), pts = [];
    for (let j = 0; j <= 4; j++) { const q = j / 4, h = Math.max(7, h0 - 30 * q - 6 * q * q); pts.push(M(borde(h) - 5 - len * q, h)); }
    T(curve(pts, false, 3), { w: 2.3, p: .42 + .12 * f, wob: .8, tin: 5, tout: 26 * k, seed: 100 + i });
  }
  // contorno: varios trazos que se pisan, con peso
  T(corte(cu, 0, .53), { w: 4, p: 2.2, seed: 1, tin: 14, tout: 30, cortes: .22, weight: luz(.32) });
  T(corte(cu, .47, 1), { w: 4.4, p: 2.4, seed: 2, tin: 22, tout: 12, cortes: .14, weight: luz(.40) });
  T(corte(cu, .68, .97).map(q => [q[0] + 2.2 * lw, q[1] + 1.2 * lw]), { w: 2.2, p: .9, seed: 4, wob: 1.7, tin: 34, tout: 30, cortes: .5 });
  T(curve([M(-99, 5), M(-62, 0), M(-20, 2.5), M(22, 2), M(64, 0), M(104, 6)], false, 3), { w: 4.6, p: 2.4, seed: 6, wob: .8, tin: 12, tout: 16 });

  mechon(hoja, P, M, T, k);
  if (P.nuca < 1) cara(hoja, P, M, T, k, lw);
  if (P.antifaz) antifaz(hoja, P, M, T, k);
  if (P.manta > .06) manta(hoja, P, M, T, k, cu, base);

  if (esc.encima) esc.encima(hoja, M, gira ? (p, o) => plana.trazo(p, Object.assign({}, o, { w: (o.w || 3) * lw })) : T, k, P); // algo que sostiene: va entre el cuerpo y las manos
  // brazos
  const yo = (s, hx, hh, m) => { // m: cuánto se dobla el codo hacia afuera
    [hx, hh] = mano(P, s);
    const S = M(s * P.hoX, P.hoS), H = M(hx, hh), ex = (s * P.hoX + hx) / 2, eh = (P.hoS + hh) / 2, dx = hx - s * P.hoX, dh = hh - P.hoS, l = Math.hypot(dx, dh) || 1;
    return brazo(S, M(ex + s * m * Math.abs(dh) / l, eh - m * Math.abs(dx) / l), H, 24 * k, 22 * k);
  };
  const orden = [[-1, P.aLx, P.aLy, P.aLm], [1, P.aRx, P.aRy, P.aRm]];
  if (P.manta < .5 && !P.nuca) for (const [s, hx, hh, m] of orden) { // de espaldas no se ven
    const b = yo(s, hx, hh, m), u = vivo(b.u, 21 + s, 1.9 * lw, 46);
    const eje = b.c, R = b.r, tramo = (x, y) => { let m = 1e9, q = 0, n = 0; for (let i = 0; i < 12; i++) { const a = eje[i], c = eje[i + 1], vx = c[0] - a[0], vy = c[1] - a[1], l = vx * vx + vy * vy || 1, f = clamp(((x - a[0]) * vx + (y - a[1]) * vy) / l, 0, 1), px = a[0] + vx * f, py = a[1] + vy * f, d = (px - x) * (px - x) + (py - y) * (py - y); if (d < m) { m = d; q = i + f; n = (x - px) * .45 + (y - py) * .9; } } return [q / 12, n / R]; };
    const al = P.hom * smooth(30, 60, hh - P.hoS); hoja.relleno(u, { tapa: 1, white: 1, f: (x, y) => smooth(lerp(.02, .04, al), lerp(.30, .17, al), tramo(x, y)[0]) }); // cerca del hombro se funde con el cuerpo
    // rayado de la sombra del brazo
    hoja.relleno(u, { agua: COLOR.gris, f: (x, y) => { const q = tramo(x, y); return .62 * smooth(0, 1.15, q[1]) * smooth(.12, .5, q[0]); } });
    T(corte(u, 0, .60), { w: 4.1, p: 2.2, cortes: .16, seed: 21 + s, wob: .75, tin: 30 * k, tout: 16, weight: luz(.28) });
    T(corte(u, .50, 1), { w: 4.1, p: 2.2, cortes: .16, seed: 25 + s, wob: .75, tin: 14, tout: 34 * k, weight: luz(.28) });
    if (P.dedos > .2) for (const g of [-.42, .28]) { // dos dedos apenas marcados
      const a = b.dir + g, r = b.r; T(curve([[b.H[0] + Math.cos(a) * r * 1.0, b.H[1] + Math.sin(a) * r * 1.0], [b.H[0] + Math.cos(a + .05) * r * .68, b.H[1] + Math.sin(a + .05) * r * .68], [b.H[0] + Math.cos(a + .2) * r * .42, b.H[1] + Math.sin(a + .2) * r * .42]], false, 1.5), { w: 3, p: 1.8, seed: 33 + s * 3 + g * 10, wob: .3, tin: 2, tout: 7 });
    }
  }

  if (esc.delante) esc.delante(hoja, M, T, k, P); // algo que va delante de la mano
  if (P.zz > .04) { const G = hoja; hoja = plana; zetas(plana, P, gira ? () => G.va(M(-40, 318)) : M, T, k, t); }
  if (P.puff > 0) bufido(hoja, P, M, T, k);
  if (P.dream > .06) sueno(hoja, P, M, T, k, t, esc);
  if (esc.frase && esc.frase[gesto]) {
    const s = esc.frase[gesto], xh = esc.xh, wT = anchoTexto(s, xh), n = (tg - .7) * 19;
    if (n > 0) escribir(hoja, s, esc.w / 2 - wT / 2, esc.fraseY, xh, { w: xh * .18, p: 2.2, upto: n });
  }
}

function mechon(hoja, P, M, T, k) {
  const O = M(-2, 289), D = clamp(P.tuD, -.4, 1.15), a0 = P.tuL * .8 + P.tilt * -1 + P.lean * .8, S = P.tuS;
  // forma en reposo: un copete batido, dos lóbulos y la punta; "D" lo vuelca para la izquierda
  const F = [[-27, -7], [-34, 9], [-40, 27], [-26, 42], [-5, 40], [5, 27], [17, 35], [33, 30], [37, 15], [27, 1], [22, -8]];
  const R = p => { const h = Math.max(0, p[1]) / 42, an = a0 * h - D * 1.05 * h, x = p[0] * S * (1 + .1 * D * h), y = p[1] * S * (1 - .30 * Math.max(0, D)); const c = Math.cos(an), s = Math.sin(an); return [O[0] + (x * c + y * s) * k, O[1] - (-x * s + y * c) * k]; };
  const c = vivo(curve(F.map(R), false, 2), 31, 1.7 * Math.min(1, k), 34);
  hoja.relleno(c, { tapa: 1, white: 1 });
  const pu = R([0, 42]), ax = pu[0] - O[0], ay = pu[1] - O[1], a2 = ax * ax + ay * ay; // el color nace en la punta y se pierde hacia la raíz
  hoja.relleno(c.map(q => [lerp(O[0] + ax * .4, q[0], .93), lerp(O[1] + ay * .4, q[1], .93)]), { agua: COLOR.indigo, f: (x, y) => { const u = ((x - O[0]) * ax + (y - O[1]) * ay) / a2, v = Math.abs((x - O[0]) * ay - (y - O[1]) * ax) / a2; const d = Math.sqrt(((x - O[0]) * (x - O[0]) + (y - O[1]) * (y - O[1])) / a2); return 1.15 * smooth(.2, 1.08, lerp(u, d, .45 * smooth(.25, .6, d)) + .06 * v); } });
  T(corte(c, .02, .53), { w: 4.1, p: 2.3, seed: 71, wob: .7, tin: 10, tout: 9 });
  T(corte(c, .50, .985), { w: 4.2, p: 2.4, seed: 72, wob: .7, tin: 7, tout: 12 });
  T(curve([R([5, 28]), R([1, 17]), R([-9, 11]), R([-17, 15])], false, 2), { w: 3.3, p: 1.8, seed: 73, wob: .5, tin: 3, tout: 12 });
}

function cara(hoja, P, M, T, k, lw) {
  const H = P.fy * ALTO, sep = 51, per = P.fx;
  // rubor: una mancha aguada en cada cachete
  for (const s of [-1, 1]) { const X = s * (sep + 30) * (1 - .10 * s * per / 20) + per * .9, c = M(X, H - 30), r = 19 * k * (1 + .25 * P.cheek), x = c[0] + noise(1.5, VERSION * 31 + s) * 1.4, y = c[1] + noise(2.5, VERSION * 31 + s) * 1.4, F = mancha(x, y, r); hoja.relleno(ovalo(x, y, r, r, 18), { agua: COLOR.coral, f: (a, b) => F(a, b) * (.95 * P.blush + .7 * P.cheek) }); }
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
    hoja.relleno(cont, { tapa: 1, white: 1 }); hoja.relleno(cont, { add: 1.9 });
    const n = Math.max(3, Math.round(W / 3)); for (let i = 1; i < n; i++) { const f = i / n * 8, a = arriba[Math.floor(f)], b = abajo[Math.floor(f)]; T([[a[0] + 2, a[1] + 1.5], [b[0] - 1, b[1] - 1.5]], { w: 2.6, p: .55, wob: .3, tin: 2, tout: 2, seed: 340 + i }); }
    if (o > .28) { const l = ovalo(c[0], (P.mr ? c[1] + alto * .62 : c[1] + alto + q * .42), W * .52, alto * .34, 16).filter(z => true), tongue = curve(l, true, 2).map(z => { const x = clamp((z[0] - c[0]) / W, -.98, .98), lim = c[1] + (P.mr ? Math.sqrt(1 - x * x) * alto * .75 : -q * .25 * x * x + Math.sqrt(1 - x * x) * (alto + q * .55)) - 1.8; return [z[0], Math.min(z[1], lim)]; }); hoja.relleno(tongue, { tapa: 1, white: 1 }); hoja.relleno(tongue, { agua: COLOR.coral, f: () => 1.15 }); }
    T(cont, { w: 3.4, p: 2.2, wob: .35, tin: 2, tout: 2, seed: 350 });
  } else {
    const pts = []; for (let i = 0; i <= 6; i++) { const x = i / 3 - 1; pts.push([c[0] + x * w, c[1] + q * (.5 - x * x) + Math.sin(x * 4.4) * P.mwv * 4.2 * k]); }
    T(curve(pts, false, 1.5), { w: 4.1, p: 2.3, wob: .3, tin: 4, tout: 5, seed: 351 });
    if (P.mc > .35) for (const s of [-1, 1]) { const e = pts[s < 0 ? 0 : 6]; T([[e[0] - s * .5 * k + s * 2, e[1] - 3.4 * k], [e[0] - s * 1.6 * k, e[1] + 2.6 * k]], { w: 2.8, p: 1.6, wob: .15, tin: 1, tout: 3, seed: 353 + s }); }
  }

  // cejas
  if (P.brow > .06) for (const s of [-1, 1]) {
    const X = s * sep + per, Y = H + 34 + P.browY, d = P.browT * 11, a = M(X - s * 12, Y - d), b = M(X + s * 1, Y + 1.5 + (P.browT < 0 ? 2.5 : 0)), e = M(X + s * 14, Y + d);
    T(curve(s < 0 ? [e, b, a] : [a, b, e], false, 1.5), { w: 4.6, p: 2.2 * P.brow, wob: .35, tin: 4, tout: 5, seed: 360 + s });
  }
}

function ojo(hoja, P, M, T, k, s, H, sep, per) {
  let lid = clamp(s < 0 ? P.lidL : P.lidR, 0, 1); if (P.seco) lid = lid > .42 ? 1 : 0;
  const c = M(s * sep + per + s * -.04 * per, H), rx = 15.5 * k * P.eye * (1 + .05 * VIDA * noise(6.5, VERSION * 53 + s)), ry = 22 * k * P.eye * (1 + .05 * VIDA * noise(7.5, VERSION * 53 + s));
  c[0] += P.lx * 3.4 * k + noise(4.5, VERSION * 53 + s) * 1.1 * VIDA; c[1] += P.ly * 4 * k + noise(5.5, VERSION * 53 + s) * 1.1 * VIDA;
  if (lid > .86) { // cerrado: una curva con peso
    const a = P.arc, W = rx * 1.36, y0 = c[1] + (a > 0 ? ry * .16 : ry * .12), pts = [];
    for (let i = 0; i <= 6; i++) { const x = i / 3 - 1; pts.push([c[0] + x * W, y0 + a * (.62 - x * x) * ry * .5]); }
    const e = curve(pts, false, 1.5); T(e, { w: 4.9, p: 2.5, wob: .3, tin: 6, tout: 7, seed: 400 + s });
    T(corte(e, .2, .85).map(q => [q[0], q[1] + (a > 0 ? 1.1 : -1.1)]), { w: 2.2, p: .8, wob: .5, tin: 6, tout: 7, seed: 403 + s });
    if (a > .5) for (const g of [.62, .98]) { const x = s * g, X = c[0] + x * W, Y = y0 + a * (.62 - x * x) * ry * .5; T([[X, Y], [X + s * 3.6 * k, Y + 5.4 * k]], { w: 2.7, p: 1.8, wob: .15, tin: .5, tout: 4, seed: 406 + s + g * 9 }); }
    return;
  }
  const corteY = -1 + lid * 1.55, sl = P.slope * s * -1, top = [], bot = [];
  for (let i = 0; i <= 12; i++) { const x = -Math.cos(i / 12 * Math.PI), z = Math.sqrt(Math.max(0, 1 - x * x)); const lt = lid > .03 ? corteY + sl * x * 1.0 + .10 * x * x : -2; const b = z; let a = Math.max(-z, Math.min(lt, b)); top.push([c[0] + x * rx, c[1] + a * ry]); bot.push([c[0] + x * rx, c[1] + b * ry]); }
  const cont = top.concat(bot.slice(1, -1).reverse());
  hoja.relleno(cont, { tapa: 1, white: 1 }); hoja.relleno(cont, { add: 2.6 });
  for (let i = 1; i < 7; i++) { const j = i * 2 - 1, a = top[Math.min(12, j + 1)], b = bot[j]; if (b[1] - a[1] > 5) T([[a[0], a[1] + 2], [b[0], b[1] - 2]], { w: 3.0, p: .75, wob: .5, tin: 2, tout: 3, seed: 410 + i + s * 8 }); }
  T(curve(bot.filter((_, i) => i % 2 === 0), false, 2), { w: 2.5, p: 1.35, wob: .35, tin: 1, tout: 2, seed: 430 + s });
  T(curve(top.filter((_, i) => i % 2 === 0), false, 2), { w: 2.5, p: 1.35, wob: .35, tin: 1, tout: 2, seed: 433 + s });
  const bx = c[0] + rx * .24 * (1 - P.br), by = c[1] - ry * (.40 + .24 * P.br), cut = c[1] + (corteY + sl * .24) * ry; // brillo
  if (lid < .25 || by - rx * .3 > cut + 1) { const r = rx * .31; hoja.relleno(ovalo(bx, by, r, r * 1.2, 14, .3), { tapa: 1, white: 1 }); }
  else if (lid < .7) { const r = rx * .2; hoja.relleno(ovalo(bx, cut + ry * .42, r, r, 12), { tapa: 1, white: 1 }); }
  if (lid > .1) { // párpado
    const a = [], W = rx * 1.3; for (let i = 0; i <= 4; i++) { const x = i / 2 - 1; a.push([c[0] + x * W, c[1] + Math.max(-1.04, corteY + sl * x * 1.0 + .10 * x * x) * ry]); }
    T(curve(a, false, 2), { w: 4.4, p: 2.3, wob: .3, tin: 4, tout: 5, seed: 436 + s });
    if (lid < .7 && P.slope < .1) T(curve(a.map((q, i) => [lerp(c[0], q[0], .8), q[1] - 6.5 * k - (i === 2 ? 2 : 0) * k]), false, 2), { w: 2, p: .9, wob: .4, tin: 6, tout: 8, seed: 439 + s });
  }
}

const borde = h => { const s = CUERPO.slice(9); for (let i = 0; i < s.length - 1; i++) if (h <= s[i][1] && h >= s[i + 1][1]) { const f = (s[i][1] - h) / (s[i][1] - s[i + 1][1]); return lerp(s[i][0], s[i + 1][0], f * f * (3 - 2 * f) * .4 + f * .6); } return 100; };

function manta(hoja, P, M, T, k, cu, base) { // mantita: el borde de arriba sube y baja con la respiración
  const m = clamp(P.manta, 0, 1.1), Y = x => 80 * m + 6 * Math.sin(x * .034 + .6) - 9 * Math.pow(x / 150, 2), pts = [];
  for (let i = 0; i <= 10; i++) { const x = lerp(-149, 151, i / 10); pts.push(M(x, Y(x))); }
  const arr = curve(pts, false, 3), pa = arr[0], pb = arr[arr.length - 1], baja = (p, s) => curve([p, [p[0] + s * 8 * k, lerp(p[1], base, .45)], [p[0] + s * 13 * k, lerp(p[1], base, .86)], [p[0] + s * 5 * k, base + 7 * k]], false, 3), izq = baja(pa, -1), der = baja(pb, 1), b0 = [pa[0] - 5 * k], b1 = [pb[0] + 5 * k];
  const ab = []; for (let i = 0; i <= 8; i++) { const f = i / 8; ab.push([lerp(b1[0], b0[0], f), base + (7 + 2.4 * Math.sin(f * 17) * Math.sin(f * Math.PI)) * k]); }
  const c = vivo(arr.concat(der.slice(1), curve(ab, false, 3).slice(1), izq.slice().reverse().slice(1)), 71, 1.7, 52), n = arr.length;
  hoja.relleno(c, { tapa: 1, white: 1 });
  const cx = (b0[0] + b1[0]) / 2, semi = (b1[0] - b0[0]) / 2, alto = 96 * k * m * P.sy + 6, D = c.map(q => [lerp(cx, q[0], .992), lerp(base - alto * .45, q[1], .97)]);
  hoja.relleno(D, { agua: COLOR.mostaza, f: (x, y) => { const u = (x - cx) / semi, v = (base - y) / alto; return .55 + .55 * smooth(.35, 1.02, Math.abs(u + .12)) + .4 * (1 - smooth(0, .55, v)) - .3 * (1 - smooth(0, .7, Math.hypot((u + .32) * 1.6, v - .55))); } });
  const raya = (x, y) => { const u = (x - cx) / semi, q = (u * 7.2 + .10 * Math.sin(y * .05)) % 1, w = q < 0 ? q + 1 : q; return .8 * smooth(.30, .37, w) * (1 - smooth(.58, .66, w)); }; hoja.relleno(D, { agua: COLOR.ocre, f: raya });
  T(corte(c, 0, n / c.length), { w: 4.2, p: 2.3, seed: 720, wob: .8, tin: 10, tout: 10 }); T(c.slice(n - 1), { w: 4.2, p: 2.2, seed: 721, wob: .8, tin: 8, tout: 10, cortes: .12 });
  T(c.slice(3, n - 3).map(q => [q[0], q[1] + 8 * k]), { w: 2, p: 1.1, seed: 722, wob: .9, tin: 12, tout: 16, cortes: .45 });
  if (m > .5) for (const s of [-1, 1]) { // las manos agarran el borde
    const h = M(s * 40 + 1, Y(s * 40) - 3), g = vivo(curve([[-22, 6], [-21, -9], [-9, -18], [8, -18], [20, -9], [21, 6], [12, 17], [-1, 19], [-14, 16]].map(q => [h[0] + q[0] * k, h[1] + q[1] * k]), true, 2), 77 + s, 1.1, 30);
    hoja.relleno(g, { tapa: 1, white: 1 }); hoja.relleno(g, { agua: COLOR.gris, f: (x, y) => .6 * smooth(-.1, 1.1, ((x - h[0]) * .4 + (y - h[1]) * .9) / (19 * k)) });
    T(g.concat(corte(g, 0, .08)), { w: 4, p: 2.3, seed: 760 + s, wob: .4, tin: 4, tout: 5 });
    for (const d of [-7, 6]) T(curve([[h[0] + d * k, h[1] + 17 * k], [h[0] + d * .9 * k, h[1] + 11 * k], [h[0] + d * .7 * k, h[1] + 6 * k]], false, 1.5), { w: 2.9, p: 1.9, seed: 765 + s * 3 + d, wob: .3, tin: 1, tout: 5 });
  }
  for (const [x, a] of [[-118, 30], [128, 34], [92, 20]]) T(curve([M(x, Y(x) * .72), M(x + (x < 0 ? -9 : 9), Y(x) * .4), M(x + (x < 0 ? -10 : 12), Y(x) * .4 - a * .5)], false, 2), { w: 2.6, p: 1.6, seed: 725 + x, wob: .5, tin: 3, tout: 9 });
}

function antifaz(hoja, P, M, T, k) { // el antifaz de dormir, subido a la frente: tiene los ojos más tranquilos que él
  const h = P.fy * ALTO + 63 - 64 * P.antB, c = M(P.fx * lerp(.7, 1, P.antB) + 4 * (1 - P.antB), h), a = -.09 * (1 - P.antB) - P.tilt * .8, z = 1 + .24 * P.antB, C = Math.cos(a) * z, S = Math.sin(a) * z, R = (x, y) => [c[0] + (x * C - y * S) * k, c[1] + (x * S + y * C) * k];
  for (const s of [-1, 1]) for (const d of [-4, 4]) { const e = M(s * (borde(h - 10 + d) - 2) , h - 10 + d), i = R(s * 58, d * 1.5); T(curve([i, [lerp(i[0], e[0], .5), lerp(i[1], e[1], .5) - 2.5 * k], e], false, 2), { w: 2.8, p: 1.8, seed: 740 + s * 3 + d, wob: .5, tin: 2, tout: 5 }); }
  const F = [[0, -15], [30, -21], [57, -14], [65, 3], [52, 20], [28, 22], [9, 10], [-9, 10], [-28, 22], [-52, 20], [-65, 3], [-57, -14], [-30, -21]].map(q => R(q[0], q[1])), b = vivo(curve(F, true, 2), 61, 1.3, 40);
  hoja.relleno(b, { tapa: 1, white: 1 });
  hoja.relleno(b.map(q => [lerp(c[0], q[0], .965), lerp(c[1], q[1], .93)]), { agua: COLOR.indigo, f: (x, y) => { const u = (x - c[0]) / (66 * k), v = (y - c[1]) / (22 * k); return .35 + .9 * smooth(.1, 1.1, Math.hypot(u, v) * .75 + (u + v) * .22); } });
  T(b.concat(corte(b, 0, .06)), { w: 4, p: 2.3, seed: 750, wob: .5, tin: 4, tout: 5 });
  for (const s of [-1, 1]) { T(curve([R(s * 32 - 13, -2), R(s * 32, 6), R(s * 32 + 13, -2)], false, 1.5), { w: 3.4, p: 2.2, seed: 752 + s, wob: .25, tin: 3, tout: 4 }); for (const g of [-7, 7]) T([R(s * 32 + g, 4), R(s * 32 + g * 1.35, 9)], { w: 2.4, p: 1.9, seed: 755 + s + g, wob: .15, tin: 1, tout: 2 }); }
}

function zetas(hoja, P, M, T, k, t) {
  const o = M(96, 250), n = 3, per = 5.4;
  for (let i = 0; i < n; i++) {
    const f = ((t / per + i / n) % 1), a = pulse(f, .02, .16, .72, .98) * P.zz; if (a < .05) continue;
    const z = (9 + 15 * f) * k, x = o[0] + (6 + 58 * f + 9 * Math.sin(f * 7 + i)) * k, y = o[1] - 104 * f * k, r = .16 * Math.sin(f * 6 + i), c = Math.cos(r), s = Math.sin(r), R = (u, v) => [x + (u * c - v * s) * z, y + (u * s + v * c) * z];
    const id = Math.floor(t / per + i / n) * 7 + i, o1 = { w: 2.6 + 1.5 * f, p: 2.1 * a, wob: .35, tin: 2, tout: 3 };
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
  B.forEach((q, i) => T(q, { w: 3.3, p: 2.1 * a, wob: .4, tin: 3, tout: 4, seed: 520 + i }));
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
  [[.12, .20], [.47, .30], [.86, .42]].forEach(([f, r], i) => { if (d < .3 + i * .2) return; const e = [cx + rx * .62, cy + ry * 1.12], x = lerp(ini[0], e[0], f) + 10 * Math.sin(f * 3), y = lerp(ini[1], e[1], f), R = 17 * r * esc.k * 1.25, o = curve(ovalo(x, y, R * 1.15, R, 12, -.2), true, 2); hoja.relleno(o, { tapa: 1, white: 1 }); T(o.concat(corte(o, 0, .15)), { w: 3.2, p: 2, wob: .5, tin: 3, tout: 5, seed: 600 + i }); });
  const arcs = nube(cx, cy, rx, ry, 11, 15 * d * esc.k, .3), all = [].concat(...arcs);
  hoja.relleno(all, { tapa: 1, white: 1 });
  // cielo aguado: se junta en los bordes y deja un filo blanco contra el trazo; el sol le da el calor
  const dentro = all.map(q => [lerp(cx, q[0], .945), lerp(cy, q[1], .90)]), sx = cx - rx * .62, sy0 = cy - ry * .25, sr = 14 * esc.k * d;
  hoja.relleno(dentro, { agua: COLOR.cielo, f: (x, y) => { const u = (x - cx) / rx, v = (y - cy) / ry, r = Math.sqrt(u * u + v * v), l = Math.hypot(x - sx, y - sy0) / (sr * 3); return (.38 + .75 * smooth(.3, 1.1, r)) * (.12 + .88 * smooth(.3, 1, l)); } });
  const sol = vivo(curve(ovalo(sx, sy0, sr, sr, 12), true, 2), 57, .8, 24); hoja.relleno(sol, { tapa: 1, white: 1 }); hoja.relleno(sol, { agua: COLOR.mostaza, f: (x, y) => .7 + .9 * smooth(.2, 1, Math.hypot(x - sx + sr * .3, y - sy0 + sr * .3) / sr) }); T(sol, { w: 2.8, p: 2, wob: .3, tin: 3, tout: 3, seed: 640 });
  arcs.forEach((a, i) => { T(a, { w: 4, p: 2.2, cortes: .14, wob: .7, tin: 6, tout: 8, seed: 660 + i, weight: (q, nx, ny) => 1 + .25 * clamp(ny * .8 + nx * .5, -1, 1) }); });
  // él, hecho nube
  const z = esc.k * .95 * d, nx = cx + Math.sin(t * .55) * rx * .16, ny = cy + ry * .20 + Math.sin(t * 1.3) * 3.5;
  const LOB = [[-62, 6, 17], [-40, -12, 20], [-6, -23, 28], [33, -13, 21], [59, 5, 18], [36, 16, 15], [6, 19, 16], [-27, 18, 15]]; // x, y, radio de cada bulto
  const aire = bultos(LOB, nx, ny, z);
  const cN = [].concat(...aire);
  const me = [[-15, 44], [-20, 57], [-10, 69], [2, 65], [6, 57], [16, 62], [22, 52], [13, 43]].map(q => [nx + (q[0] - 5) * z, ny - q[1] * z]), mc = curve(me, false, 2);
  hoja.relleno(mc, { tapa: 1, white: 1 }); hoja.relleno(cN, { tapa: 1, white: 1 }); hoja.relleno(mc, { agua: COLOR.indigo, f: (x, y) => 1.1 * smooth(38, 66, (ny - y) / z) }); T(mc, { w: 2.8, p: 2, wob: .3, tin: 3, tout: 3, seed: 680 });
  hoja.relleno(cN, { agua: COLOR.gris, f: (x, y) => .6 * smooth(2, 34, (y - ny) / z + (x - nx) / z * .18) });
  aire.forEach((a, i) => T(a, { w: 3.1, p: 2.1, wob: .3, tin: 3, tout: 4, seed: 670 + i, weight: (q, vx, vy) => 1 + .25 * clamp(vy, -1, 1) }));
  for (const s of [-1, 1]) { T(curve([[nx + (s * 19 - 6) * z, ny - 8 * z], [nx + s * 19 * z, ny - 14 * z], [nx + (s * 19 + 6) * z, ny - 8 * z]], false, 1.5), { w: 3, p: 2.2, wob: .15, tin: 2, tout: 3, seed: 684 + s }); const mx = nx + s * 32 * z, my = ny - 1 * z; hoja.relleno(ovalo(mx, my, 8 * z, 8 * z, 12), { agua: COLOR.coral, f: (a, b) => 1.5 * mancha(mx, my, 8 * z)(a, b) }); }
  T(curve([[nx - 6 * z, ny - 3 * z], [nx, ny + 1.5 * z], [nx + 6 * z, ny - 3 * z]], false, 1.5), { w: 2.9, p: 2.1, wob: .15, tin: 2, tout: 2, seed: 688 });
}

function escena(w, h, reservaAbajo, arriba) {
  arriba = arriba || 0; const util = h - reservaAbajo, k = Math.min(w * .70 / 296, (util - arriba - 24) / 540), k2 = clamp(k, .3, 1.5);
  const base = Math.round(util - 74 * k2 - 8 - Math.max(0, util - arriba - 24 - 540 * k2) * .42), nubeRy = 64 * k2;
  return { w, h, cx: w / 2, base, k: k2, xh: 15.5 * k2, fraseY: base + 62 * k2, nube: { x: w / 2 - 4 * k2, y: base - 296 * k2 * .84 - 60 * k2 - nubeRy, rx: 140 * k2, ry: nubeRy },
    frase: { quejoso: 'Cinco minutos más...', cuenta: 'Soñé que era una nube.' } };
}

const api = { Actor, GESTOS, dibujar, escena, mano, CUERPO, BASE };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Personaje = api;
})(this);
