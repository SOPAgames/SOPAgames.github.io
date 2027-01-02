// Pasa una escena de "Los intentos" en el lugar que le den: el fondo se pinta una vez, en pedazos, y en cada cuadro se dibuja solo lo que se mueve.
// La usan la app (intentos.js) y la página que abre un amigo (compartir/intento.js). Con la pantalla escondida se frena.
/* global Lapiz, Acciones */
import * as Mu from '../intentos/mundo.js';
import * as caminar from '../intentos/caminar.js';
import * as leer from '../intentos/leer.js';
import * as meditar from '../intentos/meditar.js';
import * as ejercicio from '../intentos/ejercicio.js';
import * as madrugar from '../intentos/madrugar.js';
import * as estirar from '../intentos/estirar.js';
import * as diario from '../intentos/diario.js';
import * as hilo from '../intentos/hilo.js';
import * as cama from '../intentos/cama.js';
import * as estudiar from '../intentos/estudiar.js';
import * as agua from '../intentos/agua.js';
import * as agradecer from '../intentos/agradecer.js';
import * as Asp from './aspecto.js';
import { granoDe } from './acompanante.js';
import { hacer } from './nube.js';
export const ESCENAS = { caminar, leer, meditar, ejercicio, madrugar, estirar, diario, hilo, cama, estudiar, agua, agradecer };
const PEDAZO = 360, arriba = () => Math.min(piso * .55, Math.max(o.arriba || (h < 500 ? h * .28 : 190), o.callado ? 0 : alto + (o.arriba ? 46 : h < 500 ? 60 : 117))), lienzo = (a, b) => { const c = document.createElement('canvas'); c.width = a; c.height = b; return c; }; // arriba: lo que se guarda para la frase, sin que pise la X, aunque lleve tres renglones. Nunca más de la mitad del lugar, así él no queda mínimo
let E = null, caja, cv, cx, f, o = {}, w = 0, h = 0, dpr = 1, S = 2, piso = 0, ancho = 0, viva, tela, fondo = [], nubes = [], nube = null, t = 0, antes = 0, reloj = 0, turno = 0, tope = 2.4, lentos = 0, termino = false, alto = 0;
const alFin = () => E.camara(o.quieta ?? E.DURA + 1), final = () => alFin().w, zoom = c => Math.min(w / c.w, (piso - arriba()) / E.NUBE[1] * final() / c.w); // en pantallas bajas se ve más chico, para que la frase entre arriba
const nueva = (a, b, sola) => { const x = new Lapiz.Hoja(a, b, S, { ...Asp.hoja(), sola, capa: true, grain: granoDe(2), imageData: (p, q) => new ImageData(p, q) }); x.amp = .8; x.vida = .6; return x; };
const espera = () => new Promise(r => setTimeout(r)), copia = x => { x.revelar(); const l = lienzo(x.W, x.H); l.getContext('2d').putImageData(x.img, 0, 0); return l; };
export function pasar(lugar, id, opciones = {}) { // opciones: pie, lo que ocupan los botones de abajo; arriba, lo que se guarda para la frase, si el lugar es chico; suelo, a qué altura va el piso; callado, sin la frase; boton, el de Mandar, que va abajo de la nube; libre, algo que va escrito encima, para que ninguna nubecita del cielo le quede atrás; quieta, un segundo de la escena en el que se queda, sin avanzar; alFinal
  parar(); E = ESCENAS[id]; o = opciones; caja = lugar; cv = lienzo(1, 1); cx = cv.getContext('2d'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', E.FRASE); f = document.createElement('p'); f.setAttribute('role', 'status'); caja.replaceChildren(cv, f); t = o.quieta || 0; termino = false; return preparar();
}
export function parar(solo) { if (solo && solo !== caja) return; turno++; clearTimeout(reloj); if (caja) { caja.classList.remove('lista'); caja.replaceChildren(); } E = caja = viva = tela = nube = null; fondo = []; nubes = []; }
async function preparar() {
  const yo = ++turno; clearTimeout(reloj); nube = null; f.replaceChildren(); if (!o.callado) f.replaceChildren(lienzo(1, 1), E.FRASE, ...(o.boton ? [o.boton] : [])); await document.fonts.ready; if (yo !== turno) return; alto = f.offsetHeight; w = caja.clientWidth; h = caja.clientHeight; dpr = Math.min(3, devicePixelRatio || 1); piso = Math.min(h * (o.suelo || .66), h - (o.pie || 0) - 62); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  let x0 = 1e9, x1 = -1e9; ancho = 0; for (let q = 0; q < E.DURA; q += .1) { const c = E.camara(q), a = w / zoom(c); ancho = Math.max(ancho, a); x0 = Math.min(x0, c.x - a / 2); x1 = Math.max(x1, c.x + a / 2); } ancho = Math.min(E.LARGO || 1e9, Math.ceil(ancho) + 12); // cuánto mundo llega a verse
  S = Math.min(tope, dpr * Math.min(w / 326, (piso - Math.min(160, arriba())) / 262)); lentos = 0; if (!o.callado) { f.style.bottom = h - piso + E.NUBE[1] * zoom({ w: final() }) + (o.arriba ? 32 : 44) + 'px'; nube = hacer(f.offsetWidth, f.offsetHeight); const c = f.firstChild; c.width = nube.cuadros[0].width; c.height = nube.cuadros[0].height; c.style.width = nube.W + 'px'; c.style.height = nube.H + 'px'; }
  viva = nueva(ancho, Mu.ALTO + (E.ARRIBA || 0), Asp.esNoche() ? .25 : 1); tela = lienzo(viva.W, viva.H); const ya = [], cielo = []; { const x = nueva(124, 70, 1); for (const n of Mu.NUBES) { Acciones.version(x); Mu.nube(x, 62, 35, n); if (!tapa(n)) cielo.push([n, copia(x)]); } }
  let x = null; for (let a = Mu.QUIETO[0]; a < Mu.QUIETO[1]; a += PEDAZO) if (a + PEDAZO > x0 && a < x1) { await espera(); if (yo !== turno) return; x ||= nueva(PEDAZO, Mu.ALTO, 1); x.variant = 0; Acciones.version(x); Mu.fijo(x, a); ya.push([a, copia(x)]); }
  fondo = ya; nubes = cielo; antes = performance.now(); cuadro(yo); caja.classList.add('lista');
}
function tapa([X, Y]) { // si al final, o en el cuadro quieto, esa nubecita queda detrás de lo escrito, en esa escena no va
  const c = alFin(), z = zoom(c), x = w / 2 + (X - c.x * Mu.LEJOS) * z, y = piso - (Y - (c.y || 0) * Mu.SUBEN) * z, r = caja.getBoundingClientRect();
  return [o.boton, o.libre].some(e => { if (!e?.isConnected) return false; const a = e.getBoundingClientRect(); return x + 50 * z > a.left - r.left && x - 50 * z < a.right - r.left && y + 26 * z > a.top - r.top && y - 26 * z < a.bottom - r.top; });
}
function pintar() {
  const c = E.camara(t), y = c.y || 0, z = zoom(c), K = z * dpr, medio = cv.width / 2, alto = Y => piso * dpr + (Y - Mu.PISO + y) * K, v = Math.floor(t * 3), x0 = c.x - ancho / 2, Y0 = -(E.ARRIBA || 0) - y; cx.clearRect(0, 0, cv.width, cv.height); // y: cuánto subió la cámara
  for (const [n, l] of nubes) cx.drawImage(l, medio + (n[0] - c.x * Mu.LEJOS - 62) * K, piso * dpr - (n[1] - y * Mu.SUBEN + 35) * K, 124 * K, 70 * K);
  for (const [x, l] of fondo) { const a = Math.round(medio + (x - c.x) * K), b = Math.round(medio + (x + PEDAZO - c.x) * K); if (b > 0 && a < cv.width) cx.drawImage(l, a, alto(0), b - a, Mu.ALTO * K); }
  viva.vida = .42; viva.amp = .62; viva.variant = [0, 3, 1, 4, 2, 5][v % 6]; Acciones.version(viva); E.dibujar(Mu.corrida(viva, -Y0), t, x0, c.x - w / z / 2 < 160);
  const d = viva.revelar(); if (d[2] > d[0]) tela.getContext('2d').putImageData(viva.img, 0, 0, d[0], d[1], d[2] - d[0], d[3] - d[1]); cx.drawImage(tela, medio - ancho / 2 * K, alto(Y0), ancho * K, viva.H / S * K);
  if (nube && t > E.DURA) f.firstChild.getContext('2d').putImageData(nube.cuadros[v % 3], 0, 0);
}
function cuadro(yo) {
  if (yo !== turno) return; if (document.hidden) { antes = performance.now(); reloj = setTimeout(() => cuadro(yo), 400); return; }
  const ya = performance.now(); if (o.quieta === undefined) t += Math.min(.12, (ya - antes) / 1000); antes = ya; f.classList.toggle('esta', !!nube && t > E.DURA); pintar(); if (t > E.DURA + 1 && !termino) { termino = true; o.alFinal?.(); } const costo = performance.now() - ya;
  if (costo > 48 && ++lentos > 12 && tope > 1.7) { tope = 1.7; preparar(); return; } // un teléfono lento: menos detalle antes que menos cuadros
  reloj = setTimeout(() => requestAnimationFrame(() => cuadro(yo)), Math.max(4, 1000 / (t > E.DURA + 2 ? 12 : 24) - costo - 8));
}
let medida = 0; addEventListener('resize', () => { clearTimeout(medida); medida = setTimeout(() => { if (E && (caja.clientWidth !== w || Math.abs(caja.clientHeight - h) > 1)) preparar(); }, 200); }); // al girar el teléfono sigue por donde iba
