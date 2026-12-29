// Pasa la escena en pantalla: el fondo se pinta una vez, en pedazos, y en cada cuadro se dibuja solo lo que se mueve. Con la pantalla escondida se frena.
/* global Lapiz, Acciones */
import * as E from './caminar.js?v=be2ec1c7';
import * as Asp from './app/js/aspecto.js';
import { D } from './app/js/datos.js';
import { granoDe } from './app/js/acompanante.js';
import { hacer } from './app/js/nube.js';
import * as Bo from './app/js/boton.js';
const $ = id => document.getElementById(id), cv = $('toma'), cx = cv.getContext('2d'), pide = new URLSearchParams(location.search), FRASE = 'Salí a caminar. Llegué hasta el taxi.', AL_PIE = 132, PEDAZO = 360;
let w = 0, h = 0, dpr = 1, S = 2, piso = 0, ancho = 0, viva, tela, fondo = [], nubes = [], nube = null, t = 0, antes = 0, reloj = 0, turno = 0, lista = false, tope = 2.4, lentos = 0;
D.ajustes = { aspecto: pide.has('noche') ? 'noche' : 'dia' };
const lienzo = (a, b) => { const c = document.createElement('canvas'); c.width = a; c.height = b; return c; };
const zoom = c => Math.min(w / c.w, (piso - 160) / 262 * 326 / c.w); // en pantallas bajas se ve más chico, para que la frase entre arriba
const nueva = (a, b, sola) => { const o = new Lapiz.Hoja(a, b, S, { ...Asp.hoja(), sola, capa: true, grain: granoDe(2), imageData: (x, y) => new ImageData(x, y) }); o.amp = .8; o.vida = .6; return o; };
const espera = () => new Promise(r => setTimeout(r));
async function preparar() {
  const yo = ++turno; clearTimeout(reloj); lista = false; Asp.poner(); w = $('escena').clientWidth; h = $('escena').clientHeight; dpr = Math.min(3, +pide.get('dpr') || devicePixelRatio || 1); piso = Math.min(h * .66, h - AL_PIE - 62); cv.width = w * dpr; cv.height = h * dpr;
  let x0 = 1e9, x1 = -1e9; ancho = 0; for (let q = 0; q < E.DURA; q += .1) { const c = E.camara(q), a = w / zoom(c); ancho = Math.max(ancho, a); x0 = Math.min(x0, c.x - a / 2); x1 = Math.max(x1, c.x + a / 2); } ancho = Math.ceil(ancho) + 12; // cuánto mundo llega a verse
  S = Math.min(tope, dpr * zoom({ w: 326 })); lentos = 0;
  $('frase').style.bottom = h - piso + E.NUBE[1] * zoom({ w: 326 }) + 44 + 'px'; await document.fonts.ready;
  const f = $('frase'); f.replaceChildren(document.createElement('canvas'), FRASE); nube = hacer(f.offsetWidth, f.offsetHeight); const c = f.firstChild; c.width = nube.cuadros[0].width; c.height = nube.cuadros[0].height; c.style.width = nube.W + 'px'; c.style.height = nube.H + 'px';
  viva = nueva(ancho, E.ALTO, Asp.esNoche() ? .25 : 1); tela = lienzo(viva.W, viva.H); fondo = []; nubes = [];
  { const o = nueva(PEDAZO, E.ALTO, 1); for (let x = E.QUIETO[0]; x < E.QUIETO[1]; x += PEDAZO) { if (x + PEDAZO < x0 || x > x1) continue; await espera(); if (yo !== turno) return; o.variant = 0; Acciones.version(o); E.fijo(o, x); o.revelar(); const l = lienzo(o.W, o.H); l.getContext('2d').putImageData(o.img, 0, 0); fondo.push([x, l]); } }
  { const o = nueva(124, 70, 1); for (const n of E.NUBES) { Acciones.version(o); E.nube(o, 62, 35, n); o.revelar(); const l = lienzo(o.W, o.H); l.getContext('2d').putImageData(o.img, 0, 0); nubes.push([n, l]); } }
  lista = true; antes = performance.now(); if (pide.has('seg')) { t = +pide.get('seg'); cartel(); pintar(); } else cuadro(yo);
}
function pintar() {
  const c = E.camara(t), z = zoom(c), K = z * dpr, medio = cv.width / 2, y0 = piso * dpr - E.PISO * K, v = Math.floor(t * 3), x0 = c.x - ancho / 2; cx.clearRect(0, 0, cv.width, cv.height);
  for (const [n, l] of nubes) cx.drawImage(l, medio + (n[0] - c.x * E.LEJOS - 62) * K, piso * dpr - (n[1] + 35) * K, 124 * K, 70 * K);
  for (const [x, l] of fondo) { const a = Math.round(medio + (x - c.x) * K), b = Math.round(medio + (x + PEDAZO - c.x) * K); if (b > 0 && a < cv.width) cx.drawImage(l, a, y0, b - a, E.ALTO * K); }
  viva.vida = .42; viva.amp = .62; viva.variant = [0, 3, 1, 4, 2, 5][v % 6]; Acciones.version(viva); E.dibujar(viva, t, x0, c.x - w / z / 2 < 160);
  const d = viva.revelar(); if (d[2] > d[0]) tela.getContext('2d').putImageData(viva.img, 0, 0, d[0], d[1], d[2] - d[0], d[3] - d[1]); cx.drawImage(tela, medio - ancho / 2 * K, y0, ancho * K, E.ALTO * K);
  if (t > E.DURA) $('frase').firstChild.getContext('2d').putImageData(nube.cuadros[v % 3], 0, 0);
}
const cartel = () => { $('frase').classList.toggle('esta', t > E.DURA); $('pie').classList.toggle('espera', t < E.DURA + 1.4); };
function cuadro(yo) {
  if (yo !== turno) return; if (document.hidden) { antes = performance.now(); reloj = setTimeout(() => cuadro(yo), 400); return; }
  const ya = performance.now(); t += Math.min(.12, (ya - antes) / 1000); antes = ya; cartel(); pintar(); const costo = performance.now() - ya; if (pide.has('mide')) medir(costo);
  if (costo > 48 && ++lentos > 12 && tope > 1.7) { tope = 1.7; preparar(); return; } // un teléfono lento: menos detalle antes que menos cuadros
  reloj = setTimeout(() => requestAnimationFrame(() => cuadro(yo)), Math.max(4, 1000 / (t > E.DURA + 2 ? 12 : 24) - costo - 8));
}
const m = { n: 0, suma: 0, peor: 0 }; function medir(c) { m.n++; m.suma += c; m.peor = Math.max(m.peor, c); if (m.n % 12 === 0) document.title = `t ${t.toFixed(1)}, ${m.n} cuadros, ${(m.suma / m.n).toFixed(0)} ms de promedio, ${m.peor.toFixed(0)} el peor, detalle ${S.toFixed(1)}`; } // con ?mide&dpr=3, en el título
$('otra').onclick = () => { t = 0; cartel(); if (lista) { antes = performance.now(); cuadro(++turno); } };
$('luz').onclick = () => { D.ajustes.aspecto = Asp.esNoche() ? 'dia' : 'noche'; $('luz').textContent = Asp.esNoche() ? 'Verla de noche' : 'Verla de día'; t = 0; cartel(); preparar().then(() => Bo.repasar()); };
let medida = 0; addEventListener('resize', () => { clearTimeout(medida); medida = setTimeout(() => { if ($('escena').clientWidth !== w || Math.abs($('escena').clientHeight - h) > 1) preparar(); }, 200); }); // abrir o cerrar la barra del navegador no la empieza de nuevo: sigue por donde iba
if (pide.has('noche')) $('luz').textContent = 'Verla de día';
preparar(); Bo.montar();
