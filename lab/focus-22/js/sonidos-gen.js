// Los sonidos de fondo, hechos con cuentas: no hay grabaciones. Cada uno es una vuelta que empalma consigo misma.
// Todo lo que varía lento da un número entero de ciclos por vuelta; por eso no se nota dónde vuelve a empezar.
export const SR = 32000;
const DURA = { ruido: 12, olas: 48, lluvia: 48, tormenta: 96, viento: 48, musica: 48 }; // segundos
const TAU = Math.PI * 2;
const azar = s => () => { s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
const pasa = f => 1 - Math.exp(-TAU * f / SR);
const rosa = r => { let a = 0, b = 0, c = 0; return () => { const w = r() * 2 - 1; a = .99765 * a + w * .099; b = .963 * b + w * .2965; c = .57 * c + w * 1.0527; return (a + b + c + w * .1848) * .2; }; };

function continuo(L, X, semilla, muestra) { // ruido: la cola se funde con el comienzo
  const y = new Float32Array(L + X), f = muestra(azar(semilla)), pre = SR; for (let i = -pre; i < 0; i++) f((i + L) / SR); for (let i = 0; i < L + X; i++) y[i] = f(i / SR);
  const o = y.slice(0, L); for (let i = 0; i < X; i++) { const q = i / X * Math.PI / 2; o[i] = y[L + i] * Math.cos(q) + y[i] * Math.sin(q); } return o;
}
const FUENTE = { ruido: r => { let l = 0; const k = pasa(7000); return () => l += k * ((r() * 2 - 1) - l); } };
const lento = (t, D, d, ...ondas) => ondas.reduce((n, [k, a], i) => n + a * Math.sin(TAU * (t * k / D + d + i * .37)), 0); // k vueltas enteras por ciclo: empalma
const cada32 = f => { let k = 0; return t => { if (!(k++ & 31)) f(t); }; }; // lo que cambia lento se calcula cada 32 muestras

// Un golpecito: un soplido muy corto que hace resonar algo chico. Va a los dos oídos con una diferencia mínima de tiempo y de volumen, que es como se ubica un sonido.
function golpe(c, L, r, t, f, tau, v, sube = 0) {
  const pan = r(), i0 = Math.floor(t * SR), N = Math.ceil(tau * SR * 5), R = Math.exp(-1 / (tau * SR)), sopla = Math.max(2, tau * SR * .7), w = TAU * f / SR; if (!sube) v /= Math.sqrt(1 + sopla * .1); let k = 2 * R * Math.cos(w), y1 = 0, y2 = 0;
  const vi = v * Math.cos(pan * Math.PI / 2) * Math.sin(w), vd = v * Math.sin(pan * Math.PI / 2) * Math.sin(w), di = Math.floor(pan * 18), dd = 18 - di; let a = (i0 + di) % L, b = (i0 + dd) % L;
  for (let i = 0; i < N; i++) { const y = (i < sopla ? (sube ? !i : (r() * 2 - 1) * .8) : 0) + k * y1 - R * R * y2; if (sube && !(i & 15)) k = 2 * R * Math.cos(w * (1 + sube * i / N)); y2 = y1; y1 = y; c[0][a] += y * vi; c[1][b] += y * vd; if (++a === L) a = 0; if (++b === L) b = 0; }
}
const reparte = (r, D, porSegundo, f) => { for (let t = -Math.log(1 - r()) / porSegundo; t < D; t -= Math.log(1 - r()) / porSegundo) f(t); }; // al azar, sin ritmo

function lluvia(L, { semilla = 21, cuantas = 1, oscura = 1, seca = false } = {}) { // la cortina de lejos, miles de gotas a media distancia, algunas cerca y unas pocas en un charco
  const D = L / SR, fuerza = t => 1 + lento(t, D, .1, [2, .13], [5, .10], [9, .06]);
  const c = [0, 1].map(lado => continuo(L, SR * 2, semilla + lado * 90, r => {
    const n = rosa(r); let g = 0, h = 0, b = 0, b0 = 0, m = 1; const kg = pasa(5400 / oscura), kh = pasa(650), kb = pasa(260), k0 = pasa(90), pone = cada32(t => { m = fuerza(t) * (1 + lento(t, D, .4 + lado * .3, [3, .05], [7, .04])); });
    return t => { pone(t); const x = n(); g += kg * (x - g); h += kh * (g - h); b += kb * (x - b); b0 += k0 * (b - b0); return ((g - h) * .62 + (b - b0) * .42) * m; };
  }));
  const r = azar(semilla + 5);
  reparte(r, D, 1500 * cuantas, t => { if (r() * 1.25 >= fuerza(t)) return; if (!seca) return golpe(c, L, r, t, 1100 * 7 ** r() / oscura ** .5, .0003 + .0014 * r() * r(), Math.min(.42, .075 * r() ** -.5)); // muchas chicas y pocas grandes
    const f = 1700 * 3.6 ** r(); golpe(c, L, r, t, f, 1.6 / (Math.PI * f), Math.min(.5, .1 * r() ** -.5)); }); // seca: cada gota es un toque sin nota. Lo que resuena es lo que suena a agua que corre
  if (seca) return c;
  reparte(r, D, 16 * cuantas, t => { const v = .07 + .2 * r() * r(), f = 380 * 4.5 ** r(); golpe(c, L, r, t, f, .003 + .006 * r(), v); golpe(c, L, r, t, f * 4, .0012, v * .5); }); // cerca, sobre algo blando
  reparte(r, D, 1.6, t => golpe(c, L, r, t, 900 + 1500 * r(), .008 + .012 * r(), .05 + .1 * r(), .25 + .4 * r())); // en un charco: la burbuja suena para arriba
  return c;
}

function olas(L) { // rompen distinto cada una, y al volver dejan la espuma
  const D = L / SR, r0 = azar(33), tanda = (n, a0, a1, d0) => Array.from({ length: n }, (_, i) => ({ t: d0 + (i + (r0() - .5) * .3) * D / n, p: D / n * (.92 + .2 * r0()), a: a0 + (a1 - a0) * r0(), lado: (r0() - .5) * .7 })), L_ = [...tanda(4, .8, 1.12, 1), ...tanda(5, .42, .8, 6)];
  const mira = (t, lado, o) => { o.e = o.rompe = o.espuma = o.sube = 0; for (const w of L_) { const x = ((t - w.t - lado * w.lado) % D + D) % D / w.p; if (x >= 1) continue; const z = (x - .3) / .7;
    if (z < 0) { o.e += w.a * (x / .3) ** 2.2; o.sube += w.a * Math.sin(Math.PI * x / .3) ** 2; } else { const fin = 1 - z ** 6; o.e += w.a * Math.exp(-z * 3.64) * fin; o.rompe += w.a * Math.min(1, z * 40) * Math.exp(-z * 11); o.espuma += w.a * Math.min(1, z * 7) * Math.exp(-z * 2.6) * (1 - z) ** 1.2; } } return o; };
  const c = [0, 1].map(lado => continuo(L, SR * 2, 11 + lado * 90, r => {
    const n = rosa(r), o = {}; let g = 0, a = 0, h = 0, k = 0, ve = 0, vh = 0, va = 0; const ka = pasa(170), kh = pasa(2600), pone = cada32(t => { mira(t, lado, o); k = pasa(260 + 3600 * Math.min(1, o.e) ** 1.6 + 1800 * o.rompe); ve = .10 + .95 * o.e; vh = .10 * o.rompe + .13 * o.espuma; va = .35 + .35 * o.sube; });
    return t => { pone(t); const x = n(); g += k * (x - g); a += ka * (x - a); h += kh * (x - h); return g * ve + a * va + (x - h) * vh; };
  }));
  const r = azar(38), o = {}; reparte(r, D, 1100, t => { if (r() < mira(t, .5, o).espuma) golpe(c, L, r, t, 1500 * 4 ** r(), .0004 + .0012 * r(), .05 * Math.min(5, r() ** -.5)); }); // las burbujas de la espuma, reventando
  return c;
}

function viento(L) { // un filtro que resuena y va paseando, con ráfagas desparejas y hojas que se mueven un poco después
  const D = L / SR; return [0, 1].map(lado => continuo(L, SR * 2, 11 + lado * 90, r => {
    const n = rosa(r); let b = 0, l = 0, b2 = 0, l2 = 0, g = 0, h = 0, q = 0, q2 = 0, m = .5, atras = .2, c1 = 0, c2 = 0, v1 = 0, vh = 0; const kg = pasa(150), kh = pasa(2400), kq = pasa(1.3) * 32;
    const pone = cada32(t => { q += kq * ((r() * 2 - 1) - q); q2 += kq * (q - q2); m = Math.max(.06, .5 + lento(t, D, lado * .06, [4, .20], [7, .15], [11, .10], [18, .05])); m = Math.max(.05, m * (1 + 2.2 * q2)); atras += .0035 * (m * m * m - atras); c1 = 2 * Math.sin(Math.PI * (190 + 620 * m * m) / SR); c2 = 2 * Math.sin(Math.PI * (430 + 1250 * m * m) / SR); v1 = .12 + .75 * m * m; vh = .16 * Math.min(1, atras); });
    return t => { pone(t); const x = n(); l += c1 * b; b += c1 * (x - l - .34 * b); l2 += c2 * b2; b2 += c2 * (x - l2 - .8 * b2); g += kg * (x - g); h += kh * (x - h); return (b + b2 * .30) * v1 + g * .45 + (x - h) * vh; };
  }));
}

// Un trueno, como se arma de verdad: el rayo mide kilómetros, y el ruido de cada pedazo llega cuando le toca. Donde queda de costado llega mucho junto, y retumba; después vuelven los ecos.
const LEJOS = 8000; // se arma con menos detalle: casi todo es grave
function trueno(semilla, km) {
  const r = azar(semilla), P = [], normal = () => (r() + r() + r() - 1.5) * 1.4; let x = km * 1000, y = normal() * 300, z = 0, dx = normal() * .5, dy = normal() * .5, dz = 1, T = 0, techo = 2600 + 1400 * r();
  for (let i = 0; i < 26000; i++) { if (!(i % 48)) { const arriba = z > techo; dx += normal() * .5 + (arriba ? .10 : 0); dy += normal() * .5; dz += normal() * .4 + (arriba ? -.25 : .16); const n = Math.hypot(dx, dy, dz); dx /= n; dy /= n; dz /= n; T = Math.round((28 + 6 * km) * (.7 + .6 * r())); } const q = .5 * r(); x += dx * q; y += dy * q; z = Math.max(0, z + dz * q); P.push([x, y, z, T]); } // pasos cortos y desparejos: con pasos iguales zumbaba, como una nota
  const cerca = P.reduce((n, [a, b, c]) => Math.min(n, Math.hypot(a, b, c)), Infinity), eco = Array.from({ length: 34 }, () => [.12 - 2.1 * Math.log(1 - r()), r() < .5 ? -1 : 1, r() * .02]).filter(e => e[0] < 8);
  return [-2, 2].map((oido, lado) => { // dos oídos a cuatro metros: por eso se siente ancho
    const N = 22 * LEJOS, s = new Float32Array(N), o = new Float32Array(N); for (const [a, b, c, T] of P) { const d = Math.hypot(a, b + oido, c), i0 = Math.floor((d - cerca + 10) / 340 * LEJOS), v = cerca / d; if (i0 + T < N) for (let k = 0; k < T; k++) s[i0 + k] += v * (1 - 2 * k / (T - 1)); }
    let l1 = 0, l2 = 0, b = 0, m = 0, m2 = 0, eb = 0, em = 0; const M = new Float32Array(N), km_ = 1 - Math.exp(-TAU * 420 / LEJOS); // el aire se come lo agudo, y más cuanto más viaja
    for (let i = 0; i < N; i++) { const t = i / LEJOS, k = 1 - Math.exp(-TAU * (420 + 3000 * Math.exp(-t / 5) / km ** .6) / LEJOS); l1 += k * (s[i] - l1); l2 += k * (l1 - l2); b += .012 * (l2 - b); m += km_ * (l1 - m); m2 += km_ * (l1 - m - m2); M[i] = l1 - m - m2; s[i] = (l2 - b) * Math.min(1, t / .03); eb += s[i] * s[i]; em += M[i] * M[i]; }
    const g = MEDIOS * Math.sqrt(eb / em); for (let i = 0; i < N; i++) s[i] += g * M[i]; // el parlante del teléfono casi no da los graves: sin estos medios, ahí el trueno no se oía
    for (const [t, g, dif] of eco) { const d = Math.floor((t + dif * lado) * LEJOS), v = g * .5 * Math.exp(-t / 2.6); for (let i = 0; i < N - d; i++) o[i + d] += v * s[i]; }
    let pico = 0; for (let i = 0; i < N; i++) { o[i] += s[i]; pico = Math.max(pico, Math.abs(o[i])); } for (let i = 0; i < N; i++) o[i] = Math.tanh(4 * o[i] / pico) * Math.min(1, (N - i) / LEJOS / 3); return o;
  });
}
function crujido(c, L, r, t, km, v) { // el rayo, justo antes del trueno: chasquidos desparejos, cada vez más juntos y más fuertes, y el golpe
  const chispa = (t, tau, v) => { const N = Math.ceil(tau * SR * 6), i0 = Math.floor(t * SR), pan = .2 + .6 * r(), kg = pasa(4400 / (1 + .14 * km)), kh = pasa(450), vi = v * Math.cos(pan * Math.PI / 2), vd = v * Math.sin(pan * Math.PI / 2); let a = 0, b = 0, h = 0;
    for (let i = 0; i < N; i++) { a += kg * ((r() * 2 - 1) - a); b += kg * (a - b); h += kh * (b - h); const y = (b - h) * Math.min(1, i / 12) * Math.exp(-i / (tau * SR)), j = (i0 + i + L) % L; c[0][j] += y * vi; c[1][j] += y * vd; } };
  const dura = .5 + .35 * r(); for (let x = 0; x < dura;) { const u = x / dura; chispa(t - dura + x, .0015 + .006 * r(), v * (.9 + 2.4 * u * u) * (.35 + r() * r())); x += .005 * 16 ** r() * (1.25 - u); }
  for (let i = 0, x = 0; i < 5; i++) { chispa(t + x, .025 + .05 * r(), v * 3 * (1 - .13 * i)); x += .02 + .06 * r(); }
  reparte(r, 1.6, 26, x => chispa(t + .2 + x, .002 + .01 * r(), v * 1.6 * Math.exp(-x * 1.8) * (.2 + r() * r()))); // lo que sigue crujiendo adentro del trueno
}
function tormenta(L) { // lluvia y truenos, nada más: ni viento ni agua que corre. La lluvia va baja, para que manden los cinco truenos, cada uno con el crujido de su rayo
  const c = lluvia(L, { semilla: 61, cuantas: 1.3, oscura: 1.35, seca: true }), paso = SR / LEJOS; for (const y of c) for (let i = 0; i < L; i++) y[i] *= LLUVIA;
  for (const [t, semilla, km, v] of [[5, 7, 2.4, .9], [25, 3, 4.5, .72], [43, 12, 1.6, 1], [64, 5, 5, .76], [79, 9, 3, .82]]) { crujido(c, L, azar(semilla + 100), t, km, v * RAYO); trueno(semilla, km).forEach((y, lado) => { const i0 = Math.round((t + .22) * SR); for (let i = 0; i < (y.length - 1) * paso; i++) { const q = i / paso, j = Math.floor(q); c[lado][(i0 + i) % L] += v * TRUENO * (y[j] + (y[j + 1] - y[j]) * (q - j)); } }); }
  for (const y of c) for (let i = 0; i < L; i++) { const x = Math.abs(y[i]); if (x > .6) y[i] = Math.sign(y[i]) * (.6 + .35 * Math.tanh((x - .6) / .35)); } // los picos se redondean, no se cortan
  return c;
}
const LLUVIA = .42, TRUENO = .75, RAYO = 1, MEDIOS = 1.4;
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
  const L = DURA[nombre] * SR; const arma = { olas, lluvia, tormenta, viento, musica }[nombre], c = arma ? arma(L) : [0, 1].map(lado => continuo(L, SR * 2, 11 + lado * 90, r => FUENTE[nombre](r)));
  let e = 0, pico = 0; for (const x of c) for (let i = 0; i < L; i++) { e += x[i] * x[i]; pico = Math.max(pico, Math.abs(x[i])); }
  const g = Math.min(.12 / Math.sqrt(e / L / 2), .95 / pico); for (const x of c) for (let i = 0; i < L; i++) x[i] *= g; return c;
}
if (typeof WorkerGlobalScope !== 'undefined') self.onmessage = e => { const c = generar(e.data); self.postMessage(c, c.map(x => x.buffer)); };
