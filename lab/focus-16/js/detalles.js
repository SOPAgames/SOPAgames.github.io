// Cosas chicas que pasan cada tanto mientras corre el reloj. Entre una y otra no se dibuja nada: solo queda un temporizador.
// Para sumar una: una línea en DETALLES. pinta(hoja, p, z, cx) recibe p de 0 a 1 y z = { w, h, alto, lado, azar }, y deja tinta en la hoja;
// si devuelve una función, esa pone el color debajo de la tinta. "alto" es la altura por donde cruza; "lado" ya está resuelto: se dibuja siempre de izquierda a derecha.
/* global Lapiz */
import * as P from './puente.js';
import { granoDe } from './acompanante.js';
import * as Asp from './aspecto.js';
const { curve, noise, smooth } = Lapiz, TAU = Math.PI * 2, E = 1000;
const PRIMERO = [6, 14], ENTRE = [15, 45], SEGUIDO = [2, 6], POR_SEGUNDO = 12; // segundos, al azar entre los dos
const DETALLES = {
  viento: { dura: 4.2, pinta: viento },
  mariposa: { dura: 9, pinta: mariposa }
};
const azar = (a, b) => a + Math.random() * (b - a);
let cv, escena, prende = false, seguidos = false, espera = 0, turno = 0, antes = [];

function viento(H, p, z) { // dos o tres soplidos de puntitos, y uno termina en rulo
  const n = 2 + (z.azar > .5), largo = z.w * .62;
  for (let i = 0; i < n; i++) {
    const x0 = z.w * (.02 + .16 * i), y0 = z.alto + (i - 1) * 21, rulo = i === 1, pts = [];
    for (let j = 0; j <= 14; j++) { const f = j / 14; pts.push([x0 + largo * f * (rulo ? .74 : 1 - i * .12), y0 + 7 * Math.sin(f * 5 + i * 2 + z.azar * 6)]); }
    if (rulo) { const [x, y] = pts.at(-1); for (let j = 1; j <= 9; j++) { const a = j / 9 * TAU * .86, r = 15 - j * .75; pts.push([x + Math.sin(a) * r + 2, y - 15 + Math.cos(a) * r]); } }
    const c = curve(pts, false, 2), frente = (p * 1.85 - i * .12) * c.length, cola = c.length * .62;
    for (let k = 0; k + 4 < c.length; k += 7) { const a = (frente - k) / cola; if (a <= 0 || a >= 1) continue; H.trazo(c.slice(k, k + 4), { w: 2.7, p: 1.7 * smooth(0, .18, a) * (1 - smooth(.6, 1, a)), wob: .3, tin: 1, tout: 2, seed: 40 + k + i * 97 }); }
  }
}
function mariposa(H, p, z) { // revolotea: sube al aletear y planea un poco
  const seg = p * 9, x = -26 + (z.w + 52) * (p + .035 * Math.sin(seg * 1.9)), y = z.alto + 24 * noise(seg * .7, 3 + z.azar * E | 0) + 8 * Math.sin(seg * 2.6), planea = Math.sin(seg * 1.3 + z.azar * 6) > .55;
  const abre = planea ? .86 : .22 + .78 * Math.abs(Math.sin(seg * 8.2)), g = .30 + .25 * noise(seg * .8, 9), c = Math.cos(g), s = Math.sin(g), k = 1.04;
  const L = (a, b) => [x + (a * c - b * s) * k, y + (a * s + b * c) * k], alas = [];
  for (const d of [-1, 1]) { const q = d * abre; alas.push([[0, -2], [q * 5, -13], [q * 14, -17], [q * 17, -9], [q * 9, -1]], [[0, 1], [q * 9, 1], [q * 13, 8], [q * 8, 14], [q * 2, 8]]); }
  const cs = alas.map(a => curve(a.map(([u, v]) => L(u, v)), true, 1.5));
  cs.forEach((a, i) => H.trazo(a, { w: 1.9, p: 1.9, wob: .22, tin: 2, tout: 3, seed: 60 + i }));
  H.trazo(curve([L(0, -7), L(.6, 1), L(0, 9)], false, 1), { w: 3, p: 2.6, wob: .1, tin: 1, tout: 3, seed: 70 });
  for (const d of [-1, 1]) H.trazo(curve([L(0, -7), L(d * 2.5, -12), L(d * 6, -15)], false, 1), { w: 1.7, p: 2.6, wob: .1, tin: 0, tout: 1, seed: 72 + d });
  return cx => cs.forEach((a, i) => { cx.beginPath(); a.forEach(([u, v], j) => j ? cx.lineTo(u, v) : cx.moveTo(u, v)); cx.closePath(); const g = cx.createRadialGradient(x, y, 2, x, y, 24 * k), q = i % 2 ? '246 176 100' : '112 131 212'; g.addColorStop(0, `rgb(${q} / .5)`); g.addColorStop(1, `rgb(${q} / .95)`); cx.fillStyle = g; cx.translate(.9, .9); cx.fill(); cx.translate(-.9, -.9); }); // corrido apenas del borde, como la acuarela
}

function pasar(cual) {
  const yo = ++turno, r = cv.parentElement.getBoundingClientRect(), esc = escena.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(esc.bottom - r.top);
  if (w < 60 || h < 120 || !esc.height) return seguir(seguidos ? SEGUIDO : ENTRE); const s = 2; // alcanza para algo que pasa, y su grano ya está hecho
  const H = new Lapiz.Hoja(w, h, s, { ...Asp.suelta(), grain: granoDe(s), imageData: (a, b) => new ImageData(a, b) }), cx = cv.getContext('2d');
  cv.width = H.W; cv.height = H.H; cv.style.width = w + 'px'; cv.style.height = h + 'px'; H.amp = 1.6;
  const z = { w, h, alto: Math.max(40, esc.top - r.top + esc.height * azar(.08, .3)), azar: Math.random() }, alReves = Math.random() < .5, t0 = performance.now(), dura = DETALLES[cual].dura * E;
  const cuadro = () => {
    if (yo !== turno) return; const p = (performance.now() - t0) / dura; if (p >= 1) { limpiar(); return seguir(seguidos ? SEGUIDO : ENTRE); }
    H.variant = Math.floor((performance.now() - t0) / 167) % 6; const color = DETALLES[cual].pinta(H, p, z), d = H.revelar();
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, H.W, H.H); if (d[2] > d[0]) cx.putImageData(H.img, 0, 0, d[0], d[1], d[2] - d[0], d[3] - d[1]);
    if (color) { cx.globalCompositeOperation = 'destination-over'; cx.setTransform(s, 0, 0, s, 0, 0); color(cx); cx.globalCompositeOperation = 'source-over'; }
    espera = setTimeout(() => requestAnimationFrame(cuadro), E / POR_SEGUNDO - 12);
  };
  cv.style.transform = alReves ? 'scaleX(-1)' : ''; cuadro();
}
const limpiar = () => { cv.width = cv.height = 0; }; // suelta la memoria hasta el próximo
function elegir() { // al azar, pero nunca el mismo tres veces seguidas
  const k = Object.keys(DETALLES), l = k.filter(x => !(antes[0] === x && antes[1] === x)), x = l[Math.random() * l.length | 0]; antes = [x, antes[0]]; return x;
}
function seguir([a, b]) { clearTimeout(espera); if (prende) espera = setTimeout(() => pasar(elegir()), (P.detalles ? 2 : azar(a, b)) * E); }
export function montar(canvas) { cv = canvas; limpiar(); }
export function lugar(vista, por) { escena = por; if (cv.parentElement !== vista) { vista.append(cv); turno++; limpiar(); } } // en qué pantalla pasan, y por arriba de qué
export function mientras(si, seguido = false) { // si: hay que mostrarlos y se está viendo. seguido: en la bienvenida, donde se está poco
  if (si === prende && seguido === seguidos) return; prende = si; seguidos = seguido; turno++; clearTimeout(espera); limpiar(); if (si) seguir(seguido ? SEGUIDO : PRIMERO);
}
