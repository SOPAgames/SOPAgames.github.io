// Pasa una animación larga (../escenas/) en el lugar que le den, con su frase en la nube al final. La usan la app (largas.js) y la página que abre un amigo.
/* global Lapiz */
import { LARGAS, vista } from '../escenas/todas.js';
import * as Asp from './aspecto.js';
import { granoDe } from './acompanante.js';
import { hacer } from './nube.js';
import { el } from './dom.js';
let E = null, caja, cv, cx, f, o = {}, w = 0, h = 0, S = 2, piso = 0, alto = 0, hoja = null, nube = null, t = 0, antes = 0, reloj = 0, turno = 0, tope = 2.5, lentos = 0, termino = false;
const calma = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
export function pasar(lugar, id, opciones) { // opciones: frase (vacía si no van); boton, el de Compartir, que aparece con la nube; pie, lo que ocupan los botones de abajo; arriba, lo que ocupa la X; alFinal
  parar(); E = LARGAS[id]; o = opciones; caja = lugar; cv = el('canvas', { role: 'img' }); cx = cv.getContext('2d'); f = el('p', { role: 'status' }); caja.replaceChildren(cv, f, o.boton || ''); t = calma?.matches ? E.DURA - .1 : 0; termino = false; preparar(); // con Reducir movimiento va derecho al final
}
export function parar() { turno++; clearTimeout(reloj); if (caja) { caja.classList.remove('lista', 'dicha'); caja.replaceChildren(); } E = caja = hoja = nube = null; }
async function preparar() {
  const yo = ++turno; clearTimeout(reloj); await document.fonts.ready; if (yo !== turno) return; w = caja.clientWidth; h = caja.clientHeight; if (!w || !h) return; lentos = 0; nube = null;
  S = Math.min(tope, Math.max(1.5, devicePixelRatio || 1)); piso = Math.round(h - o.pie - Math.max(34, h * .07)); f.replaceChildren(el('canvas', { 'aria-hidden': 'true' }), o.frase); const fh = o.frase ? f.offsetHeight : 0, baja = o.boton ? 62 : 42, arriba = o.arriba || 0;
  alto = Math.min(piso - arriba - (fh ? fh + baja + 20 : 20), 470);
  if (fh) { const y = Math.max(arriba + 18, piso - vista(E, E.DURA + 1, w, piso, alto).k * E.ALTO - fh - baja), c = f.firstChild; f.style.top = y + 'px'; if (o.boton) o.boton.style.top = y + fh + 18 + 'px'; nube = hacer(f.offsetWidth, fh); c.width = nube.cuadros[0].width; c.height = nube.cuadros[0].height; c.style.width = nube.W + 'px'; c.style.height = nube.H + 'px'; }
  hoja = new Lapiz.Hoja(w, Math.min(h, piso + 110), S, { ...Asp.hoja(), sola: Asp.esNoche() ? .25 : 1, capa: true, grain: granoDe(2), imageData: (a, b) => new ImageData(a, b) }); hoja.vida = .45; hoja.amp = .77; cv.width = hoja.W; cv.height = hoja.H; cv.style.width = w + 'px'; cv.style.height = hoja.H / S + 'px';
  antes = performance.now(); cuadro(yo); caja.classList.add('lista');
}
function pintar() {
  const v = Math.floor(t * 3); hoja.variant = [0, 3, 1, 4, 2, 5][v % 6]; E.dibujar(hoja, t, vista(E, t, w, piso, alto)); const d = hoja.revelar(); if (d[2] > d[0]) cx.putImageData(hoja.img, 0, 0, d[0], d[1], d[2] - d[0], d[3] - d[1]);
  if (nube && t > E.DURA - .3) { f.firstChild.getContext('2d').putImageData(nube.cuadros[v % 3], 0, 0); caja.classList.toggle('dicha', t > E.DURA - .2); }
}
function cuadro(yo) { // con la pantalla escondida se frena; en un teléfono lento, menos detalle antes que menos cuadros
  if (yo !== turno) return; if (document.hidden) { antes = performance.now(); reloj = setTimeout(() => cuadro(yo), 400); return; }
  const ya = performance.now(); t += Math.min(.12, (ya - antes) / 1000); antes = ya; pintar(); if (t > E.DURA && !termino) { termino = true; o.alFinal?.(); } const costo = performance.now() - ya; if (costo > 50 && ++lentos > 12 && tope > 1.7) { tope = 1.7; return preparar(); }
  reloj = setTimeout(() => requestAnimationFrame(() => cuadro(yo)), Math.max(4, 1000 / (t > E.DURA + 1 ? 12 : 26) - costo - 8));
}
let medida = 0; globalThis.addEventListener?.('resize', () => { clearTimeout(medida); medida = setTimeout(() => { if (E && (caja.clientWidth !== w || Math.abs(caja.clientHeight - h) > 1)) preparar(); }, 200); }); // al girar el teléfono sigue por donde iba
