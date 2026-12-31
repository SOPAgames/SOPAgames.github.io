// Pasa las escenas en pantalla, la que se elija abajo: el fondo se pinta una vez, en pedazos, y en cada cuadro se dibuja solo lo que se mueve. Con la pantalla escondida se frena.
/* global Lapiz, Acciones */
import * as Mu from './app/intentos/mundo.js';
import * as ejercicio from './app/intentos/ejercicio.js';
import * as madrugar from './app/intentos/madrugar.js';
import * as estirar from './app/intentos/estirar.js';
import * as diario from './app/intentos/diario.js';
import * as hilo from './app/intentos/hilo.js';
import * as cama from './app/intentos/cama.js';
import * as estudiar from './app/intentos/estudiar.js';
import * as agua from './app/intentos/agua.js';
import * as agradecer from './app/intentos/agradecer.js';
import * as Asp from './app/js/aspecto.js';
import { D } from './app/js/datos.js';
import { granoDe } from './app/js/acompanante.js';
import { hacer } from './app/js/nube.js';
import * as Bo from './app/js/boton.js';
const $ = id => document.getElementById(id), cv = $('toma'), cx = cv.getContext('2d'), pide = new URLSearchParams(location.search), ESCENAS = { ejercicio, madrugar, estirar, diario, hilo, cama, estudiar, agua, agradecer }, NOMBRES = { hilo: 'Hilo dental', cama: 'La cama' }, PEDAZO = 360;
let E = Mu.REPOSO, w = 0, h = 0, dpr = 1, S = 2, piso = 0, ancho = 0, viva, tela, fondo = new Map(), nubes = [], nube = null, t = 0, antes = 0, reloj = 0, turno = 0, lista = false, tope = 2.4, lentos = 0, aire = 160; // aire: lo que se guarda arriba para la frase
D.ajustes = { aspecto: pide.has('noche') ? 'noche' : 'dia' };
const lienzo = (a, b) => { const c = document.createElement('canvas'); c.width = a; c.height = b; return c; };
const final = () => E.camara(E.DURA > 1e6 ? 0 : E.DURA + 1).w, zoom = c => Math.min(w / c.w, (piso - aire) / E.NUBE[1] * final() / c.w); // en pantallas bajas se ve más chico, para que la frase entre arriba
const nueva = (a, b, sola) => { const o = new Lapiz.Hoja(a, b, S, { ...Asp.hoja(), sola, capa: true, grain: granoDe(2), imageData: (x, y) => new ImageData(x, y) }); o.amp = .8; o.vida = .6; return o; };
const espera = () => new Promise(r => setTimeout(r)), copia = o => { o.revelar(); const l = lienzo(o.W, o.H); l.getContext('2d').putImageData(o.img, 0, 0); return l; };
let hecho = '';
async function preparar() {
  const yo = ++turno; clearTimeout(reloj); lista = false; Asp.poner(); w = $('escena').clientWidth; h = $('escena').clientHeight; dpr = Math.min(3, +pide.get('dpr') || devicePixelRatio || 1); piso = Math.min(h * .66, h - $('pie').offsetHeight - 72); if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  await document.fonts.ready; if (yo !== turno) return; $('frase').replaceChildren(document.createElement('canvas'), E.FRASE); aire = Math.max(130, $('frase').offsetHeight + 66); let x0 = 1e9, x1 = -1e9; ancho = 0; for (let q = 0; q < Math.min(20, E.DURA); q += .1) { const c = E.camara(q), a = w / zoom(c); ancho = Math.max(ancho, a); x0 = Math.min(x0, c.x - a / 2); x1 = Math.max(x1, c.x + a / 2); } ancho = Math.min(E.LARGO || 1e9, Math.ceil(ancho) + 12); // cuánto mundo llega a verse
  S = Math.min(tope, dpr * Math.min(w / 326, (piso - aire) / 262)); lentos = 0;
  const f = $('frase'); f.style.bottom = h - piso + E.NUBE[1] * zoom({ w: final() }) + 44 + 'px'; nube = null; if (E.FRASE) { nube = hacer(f.offsetWidth, f.offsetHeight); const c = f.firstChild; c.width = nube.cuadros[0].width; c.height = nube.cuadros[0].height; c.style.width = nube.W + 'px'; c.style.height = nube.H + 'px'; }
  viva = nueva(ancho, Mu.ALTO + (E.ARRIBA || 0), Asp.esNoche() ? .25 : 1); tela = lienzo(viva.W, viva.H);
  const clave = [S, Asp.esNoche()].join(); if (clave !== hecho) { hecho = clave; fondo = new Map(); nubes = []; const o = nueva(124, 70, 1); for (const n of Mu.NUBES) { Acciones.version(o); Mu.nube(o, 62, 35, n); nubes.push([n, copia(o)]); } } // la calle sirve para todas: se pinta una vez, y de a pedazos, los que hagan falta
  let o = null; for (let x = Mu.QUIETO[0]; x < Mu.QUIETO[1]; x += PEDAZO) if (!fondo.has(x) && x + PEDAZO > x0 && x < x1) { if (E !== Mu.REPOSO) await espera(); if (yo !== turno) return; o ||= nueva(PEDAZO, Mu.ALTO, 1); o.variant = 0; Acciones.version(o); Mu.fijo(o, x); fondo.set(x, copia(o)); }
  lista = true; antes = performance.now(); if (pide.has('seg') && E !== Mu.REPOSO) { t = +pide.get('seg'); cartel(); pintar(); } else cuadro(yo);
}
function pintar() {
  const c = E.camara(t), y = c.y || 0, z = zoom(c), K = z * dpr, medio = cv.width / 2, alto = Y => piso * dpr + (Y - Mu.PISO + y) * K, v = Math.floor(t * 3), x0 = c.x - ancho / 2, Y0 = -(E.ARRIBA || 0) - y; cx.clearRect(0, 0, cv.width, cv.height); // y: cuánto subió la cámara
  for (const [n, l] of nubes) cx.drawImage(l, medio + (n[0] - c.x * Mu.LEJOS - 62) * K, piso * dpr - (n[1] - y * Mu.SUBEN + 35) * K, 124 * K, 70 * K);
  for (const [x, l] of fondo) { const a = Math.round(medio + (x - c.x) * K), b = Math.round(medio + (x + PEDAZO - c.x) * K); if (b > 0 && a < cv.width) cx.drawImage(l, a, alto(0), b - a, Mu.ALTO * K); }
  viva.vida = .42; viva.amp = .62; viva.variant = [0, 3, 1, 4, 2, 5][v % 6]; Acciones.version(viva); E.dibujar(Mu.corrida(viva, -Y0), t, x0, c.x - w / z / 2 < 160);
  const d = viva.revelar(); if (d[2] > d[0]) tela.getContext('2d').putImageData(viva.img, 0, 0, d[0], d[1], d[2] - d[0], d[3] - d[1]); cx.drawImage(tela, medio - ancho / 2 * K, alto(Y0), ancho * K, viva.H / S * K);
  if (nube && t > E.DURA) $('frase').firstChild.getContext('2d').putImageData(nube.cuadros[v % 3], 0, 0);
}
const cartel = () => { const libre = E === Mu.REPOSO; $('frase').classList.toggle('esta', t > E.DURA); $('pie').classList.toggle('espera', !libre && t < E.DURA + 1.4); };
function cuadro(yo) {
  if (yo !== turno) return; if (document.hidden) { antes = performance.now(); reloj = setTimeout(() => cuadro(yo), 400); return; }
  const ya = performance.now(); t += Math.min(.12, (ya - antes) / 1000); antes = ya; cartel(); pintar(); const costo = performance.now() - ya; if (pide.has('mide')) medir(costo);
  if (costo > 48 && ++lentos > 12 && tope > 1.7) { tope = 1.7; preparar(); return; } // un teléfono lento: menos detalle antes que menos cuadros
  reloj = setTimeout(() => requestAnimationFrame(() => cuadro(yo)), Math.max(4, 1000 / (E === Mu.REPOSO || t > E.DURA + 2 ? 12 : 24) - costo - 8));
}
const m = { n: 0, suma: 0, peor: 0 }; function medir(c) { m.n++; m.suma += c; m.peor = Math.max(m.peor, c); if (m.n % 12 === 0) document.title = `t ${t.toFixed(1)}, ${m.n} cuadros, ${(m.suma / m.n).toFixed(0)} ms de promedio, ${m.peor.toFixed(0)} el peor, detalle ${S.toFixed(1)}`; } // con ?mide&dpr=3, en el título
const poner = id => { t = 0; if (E === ESCENAS[id] && lista) { cartel(); antes = performance.now(); return cuadro(++turno); } E = ESCENAS[id]; cartel(); preparar(); };
for (const id in ESCENAS) { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.className = 'boton'; b.textContent = NOMBRES[id] || id[0].toUpperCase() + id.slice(1); b.onclick = () => poner(id); $('cuales').append(b); }
$('luz').onclick = () => { D.ajustes.aspecto = Asp.esNoche() ? 'dia' : 'noche'; $('luz').textContent = Asp.esNoche() ? 'Verlas de noche' : 'Verlas de día'; if (E !== Mu.REPOSO) t = 0; cartel(); preparar().then(() => Bo.repasar()); };
let medida = 0; addEventListener('resize', () => { clearTimeout(medida); medida = setTimeout(() => { if ($('escena').clientWidth !== w || Math.abs($('escena').clientHeight - h) > 1) preparar(); }, 200); }); // abrir o cerrar la barra del navegador no la empieza de nuevo: sigue por donde iba
if (pide.has('noche')) $('luz').textContent = 'Verlas de día';
E = ESCENAS[pide.get('ver')] || E; cartel(); preparar(); Bo.montar(); // ?ver=agua abre esa derecho
