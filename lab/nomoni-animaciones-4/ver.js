// Pasa las animaciones de Nomoni, la que se elija abajo. Con data-solo="ticket,baile" en #escena muestra nada más que esas: así salen las páginas de una tanda. Con ?ver=eco arranca en esa; con &seg=3.5 la deja quieta en ese segundo; con ?noche, de noche; y ?mide pone en el título cuánto tarda cada dibujo.
/* global Lapiz */
import { LARGAS, CORTAS, CIERRES, ESCENAS, vista } from './app-5998e395/escenas/todas.js';
import { cuadro, carro, enManija } from './app-5998e395/escenas/comun.js';
import * as Asp from './app-5998e395/js/aspecto.js';
import { D } from './app-5998e395/js/datos.js';
import { granoDe, montar, pintarDeNuevo } from './app-5998e395/js/acompanante.js';
import { hacer } from './app-5998e395/js/nube.js';
import * as Bo from './app-5998e395/js/boton.js';
const $ = id => document.getElementById(id), cv = $('toma'), cx = cv.getContext('2d'), pide = new URLSearchParams(location.search);
const NOMBRES = { // en el botón, arriba, y cuándo sale
  puerta: ['La puerta', 'La puerta giratoria', 'Al tildar el sueldo. Va en la gratis.'], eco: ['El eco', 'El eco y la polilla', 'Al pagar todos los fijos'], ropa: ['Ropa', 'Ropa', 'Al cerrar el mes, si gastaste más en Compras'], mascota: ['Mascota', 'Mascota', 'Al cerrar el mes, si gastaste más en Familia y mascotas'], delivery: ['Delivery', 'Delivery', 'Al cerrar el mes, si gastaste más en Comer afuera'],
  super: ['Súper', 'Súper', 'Al cerrar el mes, si gastaste más en Súper'], transporte: ['Transporte', 'Transporte', 'Al cerrar el mes, si gastaste más en Transporte'], casa: ['Casa', 'Casa', 'Al cerrar el mes, si gastaste más en Casa'], diversion: ['Diversión', 'Diversión', 'Al cerrar el mes, si gastaste más en Diversión'], salud: ['Salud', 'Salud y cuidado', 'Al cerrar el mes, si gastaste más en Salud y cuidado'], regalos: ['Regalos', 'Regalos', 'Al cerrar el mes, si gastaste más en Regalos'], otros: ['Otros', 'Otros', 'Al cerrar el mes, si gastaste más en Otros'],
  alcancia: ['Alcancía', 'La alcancía', 'Corta'], avioncito: ['Avioncito', 'El avioncito', 'Corta'], esconde: ['Sobre', 'El sobre', 'Corta'], precio: ['Etiqueta', 'La etiqueta', 'Corta'], bolsaEnorme: ['Bolsa', 'La bolsa enorme', 'Corta'], aplasta: ['Factura', 'La factura aplastada', 'Reemplazada por La calculadora'],
  ticket: ['Ticket', 'El ticket', 'Corta. En lugar de los fideos.'], baile: ['Baile', 'El baile', 'Corta. Con el carrito de pareja.'], calculadora: ['Calculadora', 'La calculadora', 'Corta. En lugar de la factura aplastada.'] };
const SOLO = document.getElementById('escena').dataset.solo?.split(',');
const QUIETO = { DURA: 1e9, ALTO: 262, FRASE: '', camara: () => ({ x: 0, w: 446 }), dibujar: (h, t, V) => cuadro(h, t, V, enManija(t), { encima: X => carro(X) }) }; // antes de elegir
let E = QUIETO, w = 0, h = 0, S = 2, piso = 0, alto = 0, hoja = null, nube = null, t = 0, antes = 0, reloj = 0, turno = 0, tope = 2.5, lentos = 0;
D.ajustes = { ...D.ajustes, aspecto: pide.has('noche') ? 'noche' : 'dia' };
function preparar() {
  const yo = ++turno; clearTimeout(reloj); w = $('escena').clientWidth; h = $('escena').clientHeight; S = Math.min(tope, Math.max(1.5, +pide.get('dpr') || devicePixelRatio || 1)); piso = Math.round(h - $('pie').offsetHeight - Math.max(58, h * .1)); lentos = 0;
  const f = $('frase'), cabeza = document.querySelector('header').getBoundingClientRect().bottom; f.replaceChildren(document.createElement('canvas'), E.FRASE); alto = Math.min(piso - cabeza - (E.FRASE ? f.offsetHeight + 62 : 26), 470); nube = null;
  if (E.FRASE) { f.style.top = Math.max(cabeza + 20, piso - vista(E, E.DURA + 1, w, piso, alto).k * E.ALTO - f.offsetHeight - 40) + 'px'; nube = hacer(f.offsetWidth, f.offsetHeight); const c = f.firstChild; c.width = nube.cuadros[0].width; c.height = nube.cuadros[0].height; c.style.width = nube.W + 'px'; c.style.height = nube.H + 'px'; }
  hoja = new Lapiz.Hoja(w, Math.min(h, piso + 110), S, { ...Asp.hoja(), sola: Asp.esNoche() ? .25 : 1, capa: true, grain: granoDe(2), imageData: (a, b) => new ImageData(a, b) }); hoja.vida = .45; hoja.amp = .77; cv.width = hoja.W; cv.height = hoja.H; cv.style.width = w + 'px'; cv.style.height = hoja.H / S + 'px';
  antes = performance.now(); if (pide.has('seg') && E !== QUIETO) { t = +pide.get('seg'); pintar(); } else cuadroNuevo(yo);
}
function pintar() {
  const v = Math.floor(t * 3); hoja.variant = [0, 3, 1, 4, 2, 5][v % 6]; E.dibujar(hoja, t, vista(E, t, w, piso, alto)); const d = hoja.revelar(); if (d[2] > d[0]) cx.putImageData(hoja.img, 0, 0, d[0], d[1], d[2] - d[0], d[3] - d[1]);
  $('frase').classList.toggle('esta', !!nube && t > E.DURA - .2); if (nube && t > E.DURA - .3) $('frase').firstChild.getContext('2d').putImageData(nube.cuadros[v % 3], 0, 0);
}
function cuadroNuevo(yo) { // con la pantalla escondida se frena; en un teléfono lento, menos detalle antes que menos cuadros
  if (yo !== turno) return; if (document.hidden) { antes = performance.now(); reloj = setTimeout(() => cuadroNuevo(yo), 400); return; }
  const ya = performance.now(); t += Math.min(.12, (ya - antes) / 1000); antes = ya; pintar(); const costo = performance.now() - ya; if (pide.has('mide')) medir(costo); if (costo > 50 && ++lentos > 12 && tope > 1.7) { tope = 1.7; return preparar(); }
  reloj = setTimeout(() => requestAnimationFrame(() => cuadroNuevo(yo)), Math.max(4, 1000 / (t > E.DURA + 1 || E === QUIETO ? 12 : 26) - costo - 8));
}
const m = { n: 0, suma: 0, peor: 0 }; function medir(c) { m.n++; m.suma += c; m.peor = Math.max(m.peor, c); if (m.n % 12 === 0) document.title = `t ${t.toFixed(1)}, ${m.n} cuadros, ${(m.suma / m.n).toFixed(0)} ms de promedio, ${m.peor.toFixed(0)} el peor, detalle ${S.toFixed(1)}`; }
const grupo = cortas => { $('largas').hidden = cortas; $('cortas').hidden = !cortas; $('verLargas').setAttribute('aria-pressed', !cortas); $('verCortas').setAttribute('aria-pressed', cortas); Bo.repasar(); };
function poner(id) { E = ESCENAS[id]; t = 0; $('cual').textContent = NOMBRES[id][1]; $('cuando').textContent = NOMBRES[id][2]; $('frase').classList.remove('esta'); for (const b of document.querySelectorAll('.boton')) b.setAttribute('aria-pressed', b.id === id); preparar(); }
if (SOLO) $('verLargas').hidden = $('verCortas').hidden = true;
for (const [en, l] of SOLO ? [['largas', Object.fromEntries(SOLO.map(x => [x, 1]))]] : [['largas', { ...LARGAS, ...CIERRES }], ['cortas', CORTAS]]) for (const id in l) { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.className = 'boton'; b.textContent = NOMBRES[id][0]; b.onclick = () => poner(id); $(en).append(b); }
$('verLargas').onclick = () => grupo(false); $('verCortas').onclick = () => grupo(true);
const luz = () => { Asp.poner(); pintarDeNuevo(); Bo.repasar(); $('luz').textContent = Asp.esNoche() ? 'De día' : 'De noche'; }; $('luz').onclick = () => { D.ajustes.aspecto = Asp.esNoche() ? 'dia' : 'noche'; luz(); preparar(); }; // sigue por donde iba
let medida = 0; addEventListener('resize', () => { clearTimeout(medida); medida = setTimeout(() => { if ($('escena').clientWidth !== w || Math.abs($('escena').clientHeight - h) > 1) preparar(); }, 200); });
await document.fonts.ready; { const fuera = document.createElement('div'); fuera.append(document.createElement('canvas')); montar(fuera.firstChild); } luz(); const ver = pide.get('ver'); if (CORTAS[ver] && !SOLO) grupo(true); if (ESCENAS[ver]) poner(ver); else preparar(); Bo.montar();
