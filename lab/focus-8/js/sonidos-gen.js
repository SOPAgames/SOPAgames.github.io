// Los sonidos de fondo, hechos con cuentas: no hay grabaciones. Cada uno es una vuelta que empalma consigo misma.
// Todo lo que varía lento da un número entero de ciclos por vuelta; por eso no se nota dónde vuelve a empezar.
export const SR = 32000;
const DURA = { ruido: 12, olas: 36, tormenta: 48, viento: 36, musica: 48 }, TAU = Math.PI * 2;
const azar = s => () => { s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
const pasa = f => 1 - Math.exp(-TAU * f / SR);
const rosa = r => { let a = 0, b = 0, c = 0; return () => { const w = r() * 2 - 1; a = .99765 * a + w * .099; b = .963 * b + w * .2965; c = .57 * c + w * 1.0527; return (a + b + c + w * .1848) * .2; }; };

function continuo(L, X, semilla, muestra) { // ruido: la cola se funde con el comienzo
  const y = new Float32Array(L + X), f = muestra(azar(semilla)), pre = SR; for (let i = -pre; i < 0; i++) f((i + L) / SR); for (let i = 0; i < L + X; i++) y[i] = f(i / SR);
  const o = y.slice(0, L); for (let i = 0; i < X; i++) { const q = i / X * Math.PI / 2; o[i] = y[L + i] * Math.cos(q) + y[i] * Math.sin(q); } return o;
}
const FUENTE = {
  ruido: r => { let l = 0; const k = pasa(7000); return () => l += k * ((r() * 2 - 1) - l); },
  olas: (r, lado) => { // dos tandas de olas que se cruzan: 3 y 4 por vuelta
    const n = rosa(r); let g = 0, a = 0; const ola = (t, p, d) => { const x = ((t + d) % p) / p; return x < .3 ? Math.pow(x / .3, 2.2) : Math.exp(-(x - .3) * 5.2) * (1 - Math.pow((x - .3) / .7, 6)); };
    return t => { const e = ola(t, 12, 2 + lado * .25) + .7 * ola(t, 9, 6 - lado * .3), x = n(); g += pasa(260 + 3600 * Math.min(1, e) ** 1.6) * (x - g); a += pasa(180) * (x - a); return g * (.10 + .95 * e) + a * .35; };
  },
  tormenta: r => { // lluvia pareja con gotas sueltas
    const n = rosa(r); let g = 0, a = 0, gota = 0, f = 0, tono = 0; return t => { const x = n(); g += pasa(5200) * (x - g); a += pasa(420) * (x - a); if (r() < 90 / SR) { gota = .1 + .25 * r(); tono = TAU * (1400 + 2600 * r()) / SR; f = 0; } gota *= .9955; f += tono; return (g - a * .8) * (.85 + .15 * Math.sin(TAU * t * 2 / 48)) + gota * Math.sin(f) * .3; };
  },
  viento: (r, lado) => { // un filtro que resuena y va paseando
    const n = rosa(r); let b = 0, l = 0, g = 0; const s = (t, k, d) => Math.sin(TAU * (t * k / 36 + d)); return t => { const m = .5 + .22 * s(t, 3, lado * .06) + .17 * s(t, 5, .3) + .11 * s(t, 8, .7 + lado * .08), c = 2 * Math.sin(Math.PI * (190 + 620 * m * m) / SR), x = n(); l += c * b; b += c * (x - l - .28 * b); g += pasa(150) * (x - g); return b * (.12 + .75 * m * m) + g * .45; };
  }
};
function sumarTruenos(L, izq, der) { const r = azar(77); for (const [t0, fuerza, pan] of [[7, .9, .4], [23, .55, .7], [36, .75, .55]]) { let g = 0, h = 0; const D = 9 * SR, golpes = Array.from({ length: 6 }, () => [r() * 2.6, .4 + r() * .6]); for (let i = 0; i < D; i++) { const t = i / SR; let e = 0; for (const [q, a] of golpes) if (t > q) e += a * Math.min(1, (t - q) / .09) * Math.exp(-(t - q) * 1.15); g += pasa(110) * ((r() * 2 - 1) - g); h += pasa(150) * (g - h); const y = h * e * fuerza * 5.5 * Math.min(1, (9 - t) / 2), j = (t0 * SR + i) % L; izq[j] += y * (1.3 - pan); der[j] += y * (.3 + pan); } } }
function musica(L) { // cuatro acordes largos y notas sueltas; lo que pasa del final cae al principio
  const izq = new Float32Array(L), der = new Float32Array(L), r = azar(5), hz = n => 440 * 2 ** ((n - 69) / 12);
  const nota = (t0, n, d, v, pan, env, arm) => { // cada seno sale del anterior (y2 = 2cos(w)y1 - y0), que es mucho más rápido que calcularlo; la envolvente, cada 64
    const N = Math.floor(d * SR), s0 = Math.floor(t0 * SR), y = new Float32Array(N); for (const [k, a, des] of arm) { const w = TAU * hz(n) / SR * k * (1 + des), c = 2 * Math.cos(w); let y0 = -Math.sin(w), y1 = 0; for (let i = 0; i < N; i++) { y[i] += a * y1; const z = c * y1 - y0; y0 = y1; y1 = z; } }
    let e1 = env(0, d) * v; for (let i = 0; i < N; i += 64) { const e0 = e1; e1 = env(Math.min(N, i + 64) / SR, d) * v; for (let q = 0; q < 64 && i + q < N; q++) { const x = y[i + q] * (e0 + (e1 - e0) * q / 64), j = (s0 + i + q) % L; izq[j] += x * (1 - pan); der[j] += x * pan; } } };
  const colchon = (t, d) => Math.max(0, Math.sin(Math.PI * Math.min(1, t / d))) ** 1.3, tecla = (t, d) => Math.min(1, t / .012) * Math.exp(-t * 1.25) * Math.max(0, Math.min(1, (d - t) / .3));
  [[38, 57, 61, 64, 66], [35, 54, 57, 62, 66], [43, 55, 59, 62, 66], [45, 55, 59, 62, 64]].forEach((ac, i) => { ac.forEach((n, q) => { nota(i * 12 - 2 + 48, n, 16, q ? .10 : .17, .3 + .4 * (q % 3) / 2, colchon, [[1, 1, 0], [1, .8, .0011], [2, .22, -.0007], [3, .06, 0]]); });
    const escala = [66, 69, 71, 74, 76, 78, 81]; let t = i * 12 + .8 + r(); while (t < i * 12 + 11) { const n = escala[Math.floor(r() * escala.length)], v = .10 + .07 * r(), p = .25 + .5 * r(); for (let e = 0; e < 4; e++) nota(t + e * .62, n, 4, v * .42 ** e, e % 2 ? 1 - p : p, tecla, [[1, 1, 0], [2, .25, 0], [4, .05, 0]]); t += [1.2, 1.8, 2.4, 3][Math.floor(r() * 4)]; } });
  return [izq, der];
}
export function generar(nombre) {
  const L = DURA[nombre] * SR; let c = nombre === 'musica' ? musica(L) : [0, 1].map(lado => continuo(L, SR * 2, 11 + lado * 90, r => FUENTE[nombre](r, lado)));
  if (nombre === 'tormenta') sumarTruenos(L, ...c);
  let e = 0, pico = 0; for (const x of c) for (let i = 0; i < L; i++) { e += x[i] * x[i]; pico = Math.max(pico, Math.abs(x[i])); }
  const g = Math.min(.12 / Math.sqrt(e / L / 2), .95 / pico); for (const x of c) for (let i = 0; i < L; i++) x[i] *= g; return c;
}
if (typeof WorkerGlobalScope !== 'undefined') self.onmessage = e => { const c = generar(e.data); self.postMessage(c, c.map(x => x.buffer)); };
