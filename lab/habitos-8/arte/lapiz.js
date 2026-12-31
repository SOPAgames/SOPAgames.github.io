/* Lápiz por código. Cada dibujo se hace de cero, punto por punto:
   los trazos dejan "presión" y el grano del papel decide dónde agarra el grafito. */
(function (root) {
'use strict';

// ---------- azar con semilla y ruido suave ----------
function hash(n) { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; }
function noise(x, seed) { // -1..1
  const i = Math.floor(x), f = x - i, u = f * f * f * (f * (f * 6 - 15) + 10);
  const a = hash(i * 7919 + seed * 104729), b = hash((i + 1) * 7919 + seed * 104729);
  return (a + (b - a) * u) * 2 - 1;
}
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

// ---------- papel: una altura de grano por pixel, repartida pareja entre 0 y 1 ----------
function blurWrap(src, n, r) {
  let a = src; const w = r * 2 + 1;
  for (let pass = 0; pass < 2; pass++) for (const horiz of [true, false]) {
    const b = new Float32Array(n * n);
    for (let j = 0; j < n; j++) {
      let s = 0;
      const at = horiz ? k => a[j * n + ((k + n) % n)] : k => a[((k + n) % n) * n + j];
      for (let k = -r; k <= r; k++) s += at(k);
      for (let i = 0; i < n; i++) { b[horiz ? j * n + i : i * n + j] = s / w; s += at(i + r + 1) - at(i - r); }
    }
    a = b;
  }
  return a;
}
function norm(a) { let m = 0, s = 0; for (const v of a) m += v; m /= a.length; for (const v of a) s += (v - m) * (v - m); s = Math.sqrt(s / a.length) || 1; return a.map(v => (v - m) / s); }
function makeGrain(n, scale) {
  const white = seed => { const a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = hash(i + seed * 1000003); return a; };
  const fine = norm(white(1));
  const tooth = norm(blurWrap(white(2), n, Math.max(1, Math.round(scale * 0.34))));
  const lump = norm(blurWrap(white(3), n, Math.max(2, Math.round(scale * 1.1))));
  const h = new Float32Array(n * n);
  for (let i = 0; i < h.length; i++) h[i] = fine[i] * 0.42 + tooth[i] * 0.95 + lump[i] * 0.34;
  // ecualizar: así "tono 0.3" cubre el 30% del papel
  const idx = new Uint32Array(h.length); for (let i = 0; i < idx.length; i++) idx[i] = i;
  const sorted = Float32Array.from(h).sort(), out = new Float32Array(h.length);
  const lo = sorted[0], hi = sorted[sorted.length - 1], bins = 4096, cdf = new Float32Array(bins + 1);
  let p = 0; for (let b = 0; b <= bins; b++) { const v = lo + (hi - lo) * b / bins; while (p < sorted.length && sorted[p] <= v) p++; cdf[b] = p / sorted.length; }
  for (let i = 0; i < h.length; i++) out[i] = cdf[Math.floor((h[i] - lo) / (hi - lo) * bins)];
  return out;
}

// ---------- curvas ----------
function curve(pts, closed, step) { // Catmull-Rom centrípeta
  step = step || 3; const n = pts.length, out = [];
  if (n === 2 && !closed) return [pts[0].slice(), pts[1].slice()];
  const P = i => closed ? pts[(i + n) % n] : i < 0 ? [2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]] : i >= n ? [2 * pts[n - 1][0] - pts[n - 2][0], 2 * pts[n - 1][1] - pts[n - 2][1]] : pts[i];
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    const t1 = Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])) || 1e-3, t2 = Math.sqrt(Math.hypot(c[0] - b[0], c[1] - b[1])) || 1e-3, t3 = Math.sqrt(Math.hypot(d[0] - c[0], d[1] - c[1])) || 1e-3;
    const m1 = [0, 1].map(k => (c[k] - b[k]) + t2 * ((b[k] - a[k]) / t1 - (c[k] - a[k]) / (t1 + t2)));
    const m2 = [0, 1].map(k => (c[k] - b[k]) + t2 * ((d[k] - c[k]) / t3 - (d[k] - b[k]) / (t2 + t3)));
    const m = Math.max(2, Math.ceil(t2 * t2 / step));
    for (let j = 0; j < m; j++) {
      const t = j / m, T = t * t, U = T * t, h1 = 2 * U - 3 * T + 1, h2 = U - 2 * T + t, h3 = -2 * U + 3 * T, h4 = U - T;
      out.push([h1 * b[0] + h2 * m1[0] + h3 * c[0] + h4 * m2[0], h1 * b[1] + h2 * m1[1] + h3 * c[1] + h4 * m2[1]]);
    }
  }
  out.push(closed ? out[0].slice() : pts[n - 1].slice());
  return out;
}

// ---------- la hoja ----------
const TONO = new Float32Array(1024); for (let i = 0; i < 1024; i++) TONO[i] = 1 - Math.exp(-(i + .5) / 128 * 1.15);
const EXPT = new Float32Array(1024); for (let i = 0; i < 1024; i++) EXPT[i] = Math.exp(-i / 256); const MENOS = v => EXPT[v > 3.99 ? 1023 : (v * 256) | 0];
const G = 512; // lado del mosaico de grano
const mezclar = (d, a, b, u) => { d[0] = a[0] + (b[0] - a[0]) * u; d[1] = a[1] + (b[1] - a[1]) * u; d[2] = a[2] + (b[2] - a[2]) * u; return d; };
class Hoja {
  // w,h en px de pantalla; s = pixeles reales por px
  constructor(w, h, s, opt) {
    opt = opt || {};
    this.s = s; this.W = Math.round(w * s); this.H = Math.round(h * s);
    const N = this.W * this.H;
    this.opaque = opt.opaque !== false; this.capa = !!opt.capa; this.per = opt.per || 0; // capa: con color pero transparente; per: ancho en que se repite
    this.g = new Float32Array(N);                       // grafito
    if (this.opaque) { this.r = new Float32Array(N); this.v = new Float32Array(N); this.z = new Float32Array(N); this.w = new Float32Array(N); } // acuarela (cuánto rojo, verde y azul se come) y blanco
    this.grain = opt.grain || makeGrain(G, s);
    this.img = opt.imageData(this.W, this.H);
    this.papel = opt.papel || [246, 241, 230];
    this.grafito = opt.grafito || [30, 27, 31];
    this.blanco = opt.blanco || [255, 254, 251];
    this.tiza = opt.tiza || null; this.sola = opt.sola === undefined ? 1 : opt.sola; // de noche: el lápiz que cae sobre el papel sale claro; el que cae sobre lo pintado de blanco sigue siendo tinta. sola: cuánto se ve el agua sin blanco debajo
    this.variant = 0; this.amp = 1.9;
    this.px = new Uint32Array(this.img.data.buffer, this.img.data.byteOffset, N);
    if (this.opaque && !this.capa) { // papel y blanco ya resueltos, para no recalcular lo que no tiene lápiz
      this.t0 = new Uint32Array(G * G); this.t1 = new Uint32Array(G * G);
      const pk = (r, g, b) => (255 << 24 | Math.min(255, b) << 16 | Math.min(255, g) << 8 | Math.min(255, r)) >>> 0;
      for (let i = 0; i < G * G; i++) { const c = this.color(this.grain[i], 0), d = this.color(this.grain[i], 1); this.t0[i] = pk(c[0], c[1], c[2]); this.t1[i] = pk(d[0], d[1], d[2]); }
    }
    this.r0 = new Int32Array(this.H).fill(this.W); this.r1 = new Int32Array(this.H); this.q0 = new Int32Array(this.H).fill(this.W); this.q1 = new Int32Array(this.H); // qué tocó cada renglón, ahora y antes
    this.prev = null; this.reset();
    if (this.opaque && !this.capa) this.paintAll();
  }
  color(ph, ww) { // papel, con o sin blanco encima
    const pt = (ph - 0.5) * 6.5, Pp = this.papel, Wh = this.blanco; let q = this.tiza ? ww : ww * (0.90 + 0.13 * ph); if (q > 1) q = 1; const z = (ph - 0.5) * 3;
    return [0, 1, 2].map(i => { const v = Pp[i] + pt * (i === 2 ? 1.1 : 1); return v + (Wh[i] + z - v) * q; });
  }
  reset() { this.x0 = this.W; this.y0 = this.H; this.x1 = 0; this.y1 = 0; }
  touch(x0, y0, x1, y1) { const a = this.r0, b = this.r1; for (let y = y0; y < y1; y++) { if (x0 < a[y]) a[y] = x0; if (x1 > b[y]) b[y] = x1; }  if (x0 < this.x0) this.x0 = x0; if (y0 < this.y0) this.y0 = y0; if (x1 > this.x1) this.x1 = x1; if (y1 > this.y1) this.y1 = y1; }

  /* Un trazo. pts en px de pantalla.
     w: ancho; p: presión; wob: temblor de la mano; tin/tout: largo en que apoya y levanta;
     cortes: de 0 a 1, cuánto levanta la mano; weight(t,nx,ny): modula grosor según la zona */
  trazo(pts, o) {
    const s = this.s, buf = this[o.buf || 'g'], W = this.W, H = this.H;
    if (!buf || pts.length < 2) return;
    const seed = (o.seed || 1) * 31 + this.variant * 977;
    let L = 0; const acc = [0];
    for (let i = 1; i < pts.length; i++) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); acc.push(L); }
    if (L < 0.01) return;
    const w = o.w || 3, p = o.p === undefined ? 1 : o.p, wob = (o.wob === undefined ? 1 : o.wob) * this.amp;
    const tin = Math.min(o.tin === undefined ? 10 : o.tin, L * 0.45), tout = Math.min(o.tout === undefined ? 16 : o.tout, L * 0.45);
    const step = Math.max(0.3, w * 0.19);           // px de pantalla
    const n = Math.ceil(L / step), dl = L / n;
    let k = 0;
    const ox = noise(3.3, seed + 5) * wob * 0.45, oy = noise(7.7, seed + 6) * wob * 0.45;
    for (let i = 0; i <= n; i++) {
      const d = i * dl; while (k < pts.length - 2 && acc[k + 1] < d) k++;
      const a = pts[k], b = pts[k + 1], sl = acc[k + 1] - acc[k] || 1e-6, f = (d - acc[k]) / sl;
      const tx = (b[0] - a[0]) / sl, ty = (b[1] - a[1]) / sl;
      const off = wob * (noise(d / 58, seed) * 1.0 + noise(d / 19, seed + 1) * 0.32 + noise(d / 5, seed + 2) * 0.07);
      const x = (a[0] + (b[0] - a[0]) * f - ty * off + ox) * s, y = (a[1] + (b[1] - a[1]) * f + tx * off + oy) * s;
      let pr = 1; if (d < tin) pr *= smooth(-0.15, 1, d / tin); if (L - d < tout) pr *= smooth(-0.08, 1, (L - d) / tout);
      if (o.cortes) { pr *= smooth(-.02, .10, noise(d / 41, seed + 11) + 1 - o.cortes); if (pr < .03) continue; } // la mano levanta apenas
      const m = 1 + 0.17 * noise(d / 33, seed + 3) + 0.09 * noise(d / 8, seed + 4);
      const wg = o.weight ? o.weight(d / L, -ty, tx) : 1;
      const r = Math.max(0.55, w * 0.5 * s * (0.55 + 0.45 * pr) * m * wg + 0.35);
      const q = p * pr * m * (0.75 + 0.25 * wg) * dl * s / (1.07 * r);
      const ix0 = Math.max(0, Math.ceil(x - r)), ix1 = Math.min(W - 1, Math.floor(x + r)), iy0 = Math.max(0, Math.ceil(y - r)), iy1 = Math.min(H - 1, Math.floor(y + r));
      if (ix0 > ix1 || iy0 > iy1) continue;
      this.touch(ix0, iy0, ix1 + 1, iy1 + 1);
      const ir = 1 / (r * r);
      for (let yy = iy0; yy <= iy1; yy++) { const dy = (yy - y) * (yy - y); let j = yy * W + ix0; for (let xx = ix0; xx <= ix1; xx++, j++) { const e = 1 - ((xx - x) * (xx - x) + dy) * ir; if (e > 0) buf[j] += q * e * e; } }
    }
  }

  /* Rellena un contorno. mode 'tapa': borra lo de abajo (goma). white: pinta blanco. add: suma presión a buf */
  relleno(pts, o) {
    const s = this.s, W = this.W, H = this.H, SS = 3; o = o || {};
    let y0 = 1e9, y1 = -1e9, X0 = 1e9, X1 = -1e9;
    const dx = o.dx || 0, dy = o.dy || 0, P = pts.map(p => { const x = (p[0] + dx) * s, y = (p[1] + dy) * s; if (y < y0) y0 = y; if (y > y1) y1 = y; if (x < X0) X0 = x; if (x > X1) X1 = x; return [x, y]; });
    y0 = Math.max(0, Math.floor(y0)); y1 = Math.min(H - 1, Math.ceil(y1)); X0 = Math.max(0, Math.floor(X0) - 1); X1 = Math.min(W, Math.ceil(X1) + 1);
    if (y0 > y1 || X0 > X1) return;
    this.touch(X0, y0, X0, y1 + 1);
    const cov = this._cov || (this._cov = new Float32Array(W + 2)), n = P.length;
    const target = o.add ? this[o.buf || 'g'] : null, rows = (y1 - y0 + 1) * SS, cr = new Array(rows);
    for (let i = 0, j = n - 1; i < n; j = i++) { // cruces de cada arista con cada renglón
      let a = P[j], b = P[i]; const dir = a[1] < b[1] ? 1 : -1; if (dir < 0) { const q = a; a = b; b = q; }
      if (a[1] === b[1]) continue;
      const f = Math.max(0, Math.ceil((a[1] - y0 + 0.5) * SS - 0.5)), l = Math.min(rows - 1, Math.ceil((b[1] - y0 + 0.5) * SS - 0.5) - 1), m = (b[0] - a[0]) / (b[1] - a[1]);
      for (let r = f; r <= l; r++) (cr[r] || (cr[r] = [])).push([a[0] + (y0 + (r + 0.5) / SS - 0.5 - a[1]) * m, dir]);
    }
    const { g, r: aR, v: aV, z: aZ, w: bl } = this, ag = o.agua, kR = ag && -Math.log(ag[0] / 255) , kV = ag && -Math.log(ag[1] / 255), kZ = ag && -Math.log(ag[2] / 255), wt = o.white || 0, add = o.add || 0;
    for (let y = y0; y <= y1; y++) {
      let lo = 1e9, hi = -1;
      const r0 = cr[(y - y0) * SS], r1 = cr[(y - y0) * SS + 1], r2 = cr[(y - y0) * SS + 2];
      if (!ag && !o.f && r0 && r1 && r2 && r0.length === 2 && r1.length === 2 && r2.length === 2) { // renglón simple: el medio va de una
        for (const xs of [r0, r1, r2]) if (xs[0][0] > xs[1][0]) { const q = xs[0]; xs[0] = xs[1]; xs[1] = q; }
        const ma = Math.max(r0[0][0], r1[0][0], r2[0][0], 0), mb = Math.min(r0[1][0], r1[1][0], r2[1][0], W - 1), ia = Math.ceil(ma), ib = Math.floor(mb);
        if (ib - ia > 24) {
          const f = y * W + ia, l = y * W + ib; this.touch(X0, y, X1 + 1, y + 1);
          if (o.tapa) { g.fill(0, f, l); aR.fill(0, f, l); aV.fill(0, f, l); aZ.fill(0, f, l); bl.fill(0, f, l); }
          if (wt) bl.fill(wt, f, l);
          if (target) for (let j = f; j < l; j++) target[j] += add;
          for (const [pa, pb, izq] of [[0, ia, true], [ib, W, false]]) for (const xs of [r0, r1, r2]) {
            const a = clamp(izq ? xs[0][0] : ib, pa, pb), b = clamp(izq ? ia : xs[1][0], pa, pb); if (b <= a) continue;
            for (let x = Math.floor(a); x < b; x++) cov[x] += (Math.min(b, x + 1) - Math.max(a, x)) / SS;
          }
          for (const [a, b] of [[Math.floor(Math.max(0, Math.min(r0[0][0], r1[0][0], r2[0][0]))), ia], [ib, Math.min(W, Math.ceil(Math.max(r0[1][0], r1[1][0], r2[1][0])) + 1)]]) for (let x = a, j = y * W + a; x < b; x++, j++) {
            let c = cov[x]; cov[x] = 0; if (c <= 0) continue; if (c > 0.999) c = 1;
            if (o.tapa) { const k = 1 - c; g[j] *= k; aR[j] *= k; aV[j] *= k; aZ[j] *= k; if (!wt) bl[j] *= k; }
            if (wt) bl[j] += (wt - bl[j]) * c; if (target) target[j] += add * c;
          }
          continue;
        }
      }
      for (let q = 0; q < SS; q++) {
        const xs = cr[(y - y0) * SS + q]; if (!xs) continue;
        xs.sort((a, b) => a[0] - b[0]);
        let wn = 0;
        for (let i = 0; i < xs.length - 1; i++) {
          wn += xs[i][1]; if (!wn) continue;
          const a = clamp(xs[i][0], X0, X1), b = clamp(xs[i + 1][0], X0, X1); if (b <= a) continue;
          const ia = Math.floor(a), ib = Math.floor(b); if (ia < lo) lo = ia; if (ib > hi) hi = ib;
          if (ia === ib) cov[ia] += (b - a) / SS; else { cov[ia] += (ia + 1 - a) / SS; for (let x = ia + 1; x < ib; x++) cov[x] += 1 / SS; cov[ib] += (b - ib) / SS; }
        }
      }
      if (hi >= 0) this.touch(lo, y, Math.min(W, hi + 1), y + 1);
      if (ag) { // color aguado: o.f da la densidad en cada punto, y el grano la deja despareja
        const Q = 8, gr = this.grain, prow = (y & 511) * G, F = x => { const X = x / s, Y = y / s, d = o.f(X, Y); return d > 0 ? d * this.nube(X, Y) : 0; }; let a = 0, b = F(lo);
        for (let x = lo, j = y * W + lo, i = 0; x <= hi && x < W; x++, j++, i++) {
          if (i % Q === 0) { a = b; b = F(x + Q); }
          let c = cov[x]; cov[x] = 0; if (c <= 0) continue; if (c > 1) c = 1;
          const dn = (a + (b - a) * (i % Q) / Q) * c * (.66 + .66 * gr[prow + (x & 511)]); if (dn <= 0) continue;
          aR[j] += dn * kR; aV[j] += dn * kV; aZ[j] += dn * kZ;
        }
        cov[hi] = 0; continue;
      }
      for (let x = lo, j = y * W + lo, i = 0, fa = 0; x <= hi; x++, j++, i++) {
        let c = cov[x]; cov[x] = 0; if (o.f) { if (i % 6 === 0) fa = o.f((x + 3) / s, y / s); c *= fa; } if (c <= 0) continue; if (c > 0.999) c = 1; if (x >= W) continue;
        if (o.tapa) { const k = 1 - c; g[j] *= k; aR[j] *= k; aV[j] *= k; aZ[j] *= k; if (!wt) bl[j] *= k; }
        if (wt) bl[j] += (wt - bl[j]) * c;
        if (target) target[j] += add * c;
      }
    }
  }

  // Lo desparejo del agua. Si la hoja se repite, el final se funde con el principio y no se ve la unión
  nube(X, Y) {
    const p = this.per, va = p ? 0 : this.variant; // en los fondos el agua queda quieta: si titila, distrae del personaje
    const n = X => 1 + .20 * noise(X / 27 + .8 * noise(Y / 21, 3), 5 + va) + .17 * noise(Y / 24 + .8 * noise(X / 19, 4), 6 + va);
    if (!p) return n(X); X = ((X % p) + p) % p; return X < p - 70 ? n(X) : lerp(n(X), n(X - p), (X - p + 70) / 70);
  }

  // Convierte presión en grafito según el grano, y devuelve el rectángulo cambiado
  revelar() {
    let r = [Math.floor(this.x0), Math.floor(this.y0), Math.ceil(this.x1), Math.ceil(this.y1)];
    if (r[0] >= r[2]) r = [0, 0, 0, 0];
    const p = this.prev, d = p && p[2] > p[0] ? (r[2] > r[0] ? [Math.min(r[0], p[0]), Math.min(r[1], p[1]), Math.max(r[2], p[2]), Math.max(r[3], p[3])] : p) : r;
    const W = this.W, data = this.img.data, gr = this.grain, v = this.variant, gx = (v * 137) & 511, gy = (v * 211) & 511;
    const { g, r: aR, v: aV, z: aZ, w, px, t0, t1 } = this, tinta = this.grafito, Z = this.tiza, KZ = [0, 0, 0], Wh = this.blanco, Pp = this.papel;
    for (let y = d[1]; y < d[3]; y++) {
      const row = ((y + gy) & 511) * G, prow = (y & 511) * G, xa = Math.min(this.r0[y], this.q0[y]), xb = Math.min(W, Math.max(this.r1[y], this.q1[y]));
      this.q0[y] = this.r0[y]; this.q1[y] = this.r1[y]; this.r0[y] = W; this.r1[y] = 0; if (xa >= xb) continue;
      for (let x = xa, j = y * W + xa, o = j * 4; x < xb; x++, j++, o += 4) {
        const e = g[j];
        if (this.capa) { if (e < .004 && w[j] < .004 && aR[j] + aV[j] + aZ[j] < .004) { px[j] = 0; continue; } } else if (this.opaque) { if (e < 0.004 && aR[j] + aV[j] + aZ[j] < 0.004) { const q = w[j]; if (q === 0) { px[j] = t0[prow + (x & 511)]; continue; } if (q === 1) { px[j] = t1[prow + (x & 511)]; continue; } } }
        else if (e < 0.004) { px[j] = 0; continue; }
        const h = gr[row + ((x + gx) & 511)];
        let a = 0;
        if (e > 0.004) { const t = e > 7.9 ? 1 : TONO[(e * 128) | 0]; let q = (t * 1.72 - h * .92) * 2.3; q = q < 0 ? 0 : q > 1 ? 1 : q; a = q * (0.42 + 0.58 * t); }
        const K = Z && a > 0 && this.opaque ? mezclar(KZ, tinta, Z, w[j] > 1 ? 0 : 1 - w[j]) : tinta;
        if (this.capa) { // color y opacidad de cada punto: lo pintado de blanco tapa, el agua sola tiñe lo de atrás
          const A = w[j] > 1 ? 1 : w[j], tr = MENOS(aR[j]), tv = MENOS(aV[j]), tz = MENOS(aZ[j]), m = Math.min(tr, tv, tz), z = (gr[prow + (x & 511)] - .5) * 5, q = (1 - A) * 255 * this.sola, B = A + (1 - A) * (1 - m) * this.sola, al = B + (1 - B) * a;
          if (al < .004) { px[j] = 0; continue; }
          const n = 1 - a, f = 1 / al;
          data[o] = ((A * (Wh[0] + z) * tr + q * (tr - m)) * n + K[0] * a) * f; data[o + 1] = ((A * (Wh[1] + z) * tv + q * (tv - m)) * n + K[1] * a) * f; data[o + 2] = ((A * (Wh[2] + z) * tz + q * (tz - m)) * n + K[2] * a) * f; data[o + 3] = al * 255; continue;
        }
        if (!this.opaque) { data[o] = K[0]; data[o + 1] = K[1]; data[o + 2] = K[2]; data[o + 3] = a * 255; continue; }
        const ph = gr[prow + (x & 511)], pt = (ph - 0.5) * 6.5;
        let R = Pp[0] + pt, Gn = Pp[1] + pt, Bl = Pp[2] + pt * 1.1;
        const ww = w[j]; if (ww > 0) { let q = Z ? ww : ww * (0.90 + 0.13 * ph); if (q > 1) q = 1; const z = (ph - 0.5) * 3; R += (Wh[0] + z - R) * q; Gn += (Wh[1] + z - Gn) * q; Bl += (Wh[2] + z - Bl) * q; }
        if (aR[j] + aV[j] + aZ[j] > 0.003) { R *= MENOS(aR[j]); Gn *= MENOS(aV[j]); Bl *= MENOS(aZ[j]); }
        if (a > 0) { R += (K[0] - R) * a; Gn += (K[1] - Gn) * a; Bl += (K[2] - Bl) * a; }
        data[o] = R; data[o + 1] = Gn; data[o + 2] = Bl; data[o + 3] = 255;
      }
      const f = y * W + xa, l = y * W + xb; g.fill(0, f, l); if (this.opaque) { aR.fill(0, f, l); aV.fill(0, f, l); aZ.fill(0, f, l); w.fill(0, f, l); }
    }
    this.prev = r; this.reset();
    return d;
  }
  paintAll() { this.touch(0, 0, this.W, this.H); this.revelar(); }
}

// ---------- letra manuscrita, hecha con los mismos trazos ----------
const A = [[[.85, .85], [.5, 1], [.13, .75], [.08, .3], [.35, 0], [.7, .2], [.85, .6], [.87, .98]], [[.87, .98], [.84, .4], [.92, .06], [1.08, .06]]];
const E = [[[.1, .5], [.5, .55], [.82, .7], [.62, .99], [.28, .92], [.07, .5], [.25, .06], [.55, 0], [.9, .2]]];
const N = [[[.1, 1], [.13, .5], [.12, .02]], [[.12, .55], [.38, .97], [.66, .82], [.68, .35], [.72, .02]]];
const LETRAS = {
  B: [1.24, [[[.17, 1.74], [.18, .9], [.15, .02]], [[.0, 1.7], [.6, 1.72], [.86, 1.36], [.62, .98], [.2, .92]], [[.2, .92], [.78, .88], [1.05, .5], [.72, .06], [.02, .02]]]],
  M: [1.62, [[[.12, .02], [.2, .9], [.26, 1.72]], [[.26, 1.72], [.5, 1.05], [.76, .5]], [[.76, .5], [1.02, 1.1], [1.28, 1.74]], [[1.28, 1.74], [1.34, .9], [1.42, .02]]]],
  d: [1.1, [[[.8, .8], [.5, 1], [.13, .75], [.1, .28], [.4, 0], [.8, .3]], [[.83, 1.85], [.82, .5], [.92, .03]]]],
  l: [.42, [[[.14, 1.85], [.13, .5], [.24, .02]]]],
  z: [.86, [[[.1, .97], [.42, 1], [.74, .96]], [[.74, .96], [.4, .48], [.08, .04]], [[.08, .04], [.45, .02], [.8, .06]]]],
  a: [1.12, A], 'á': [1.12, A.concat([[[.42, 1.3], [.72, 1.62]]])],
  b: [1, [[[.14, 1.85], [.1, 1], [.1, .05]], [[.1, .5], [.42, .98], [.78, .8], [.8, .32], [.48, 0], [.1, .14]]]],
  c: [.92, [[[.8, .8], [.5, 1], [.15, .75], [.1, .3], [.4, 0], [.82, .16]]]],
  C: [1.32, [[[1.15, 1.45], [.75, 1.78], [.27, 1.45], [.1, .8], [.35, .15], [.8, 0], [1.2, .25]]]],
  D: [1.38, [[[.17, 1.72], [.19, .9], [.16, .02]], [[-.02, 1.7], [.62, 1.66], [1.13, 1.2], [1.1, .5], [.62, .06], [.02, .02]]]],
  e: [.98, E], 'é': [.98, E.concat([[[.38, 1.3], [.68, 1.62]]])],
  i: [.42, [[[.14, 1], [.14, .35], [.24, .02]], [[.1, 1.42], [.2, 1.46], [.13, 1.36], [.2, 1.4]]]],
  j: [.6, [[[.36, 1], [.37, .2], [.3, -.45], [-.02, -.55]], [[.33, 1.42], [.43, 1.46], [.36, 1.36], [.43, 1.4]]]],
  m: [1.24, [[[.1, 1], [.13, .5], [.12, .02]], [[.12, .55], [.34, .97], [.55, .82], [.57, .02]], [[.57, .55], [.8, .97], [1.02, .82], [1.05, .3], [1.1, .02]]]],
  n: [.88, N], 'ñ': [.88, N.concat([[[.08, 1.34], [.26, 1.5], [.48, 1.36], [.68, 1.52]]])],
  o: [.98, [[[.5, 1], [.13, .76], [.1, .25], [.45, 0], [.82, .25], [.8, .76], [.46, 1.0], [.3, .93]]]],
  p: [1, [[[.12, 1], [.13, .2], [.12, -.62]], [[.12, .55], [.42, .99], [.8, .8], [.8, .3], [.5, 0], [.14, .18]]]],
  q: [1.08, [[[.82, .85], [.5, 1], [.13, .75], [.1, .28], [.4, 0], [.82, .35]], [[.84, 1], [.84, .1], [.88, -.62]]]],
  r: [.72, [[[.12, 1], [.15, .5], [.14, .02]], [[.14, .5], [.36, .92], [.66, .95]]]],
  s: [.8, [[[.68, .84], [.42, 1], [.15, .8], [.38, .54], [.66, .3], [.46, .01], [.08, .12]]]],
  S: [1.12, [[[.95, 1.5], [.6, 1.78], [.2, 1.45], [.52, .96], [.93, .55], [.62, .03], [.08, .2]]]],
  t: [.76, [[[.35, 1.55], [.33, .3], [.48, .02], [.72, .12]], [[.06, 1.02], [.66, 1.06]]]],
  u: [1.02, [[[.1, 1], [.12, .3], [.38, .01], [.72, .32], [.79, 1]], [[.79, 1], [.79, .3], [.94, .03]]]],
  '.': [.42, [[[.06, .06], [.2, .1], [.13, .0], [.08, .08], [.2, .03]]]], ' ': [.62, []]
};
function anchoTexto(t, x) { let w = 0; for (const ch of t) w += (LETRAS[ch] || LETRAS[' '])[0] * x; return w; }
function escribir(hoja, t, x, y, xh, o) { // y = línea de base, xh = alto de la letra chica
  o = o || {}; let i = 0; const upto = o.upto === undefined ? 1e9 : o.upto;
  for (const ch of t) {
    const L = LETRAS[ch] || LETRAS[' ']; if (i >= upto) break;
    const jy = noise(i * 0.7, 91) * xh * 0.07, k = 1 + noise(i * 1.3, 17) * 0.05;
    L[1].forEach((st, q) => {
      const pts = curve(st.map(p => [x + (p[0] + p[1] * 0.07) * xh * k, y + jy - p[1] * xh * k]), false, 1.5);
      hoja.trazo(pts, { w: o.w || 1.9, p: o.p || 1.3, wob: 0.32, tin: 1.5, tout: 4, seed: 700 + i * 9 + q, buf: o.buf });
    });
    x += L[0] * xh; i++;
  }
}

const api = { hash, noise, clamp, lerp, smooth, makeGrain, curve, Hoja, escribir, anchoTexto, G };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Lapiz = api;
})(this);
