// Pasa las reacciones en el mismo lugar y del mismo tamaño que tienen en Hoy, con la pieza de la app (acompanante.js). Con ?ver=leer arranca en esa, y con ?noche, de noche.
import * as A from './app-ffaf2835/js/acompanante.js';
import * as Asp from './app-ffaf2835/js/aspecto.js';
import * as Bo from './app-ffaf2835/js/boton.js';
import { D } from './app-ffaf2835/js/datos.js';
import { DURA } from './app-ffaf2835/js/reacciones.js';
const $ = id => document.getElementById(id), pide = new URLSearchParams(location.search), CUALES = { meditar: 'Meditar', ejercicio: 'Ejercicio', leer: 'Leer', agua: 'Agua', madrugar: 'Madrugar', diario: 'Diario', agradecer: 'Agradecer', hilo: 'Hilo dental', caminar: 'Caminar', estirar: 'Estirar', estudiar: 'Estudiar' };
let seguidas = 0, sigue = 0;
function ver(id) { // el mismo hábito otra vez la empieza de nuevo
  clearTimeout(sigue); $('cual').textContent = CUALES[id]; for (const b of $('cuales').children) b.setAttribute('aria-pressed', b.id === id); A.mostrar('sillon', true); A.mostrar('r-' + id, true);
  if (seguidas) sigue = setTimeout(() => { const l = Object.keys(CUALES), n = l.indexOf(id) + 1; if (n < l.length) ver(l[n]); else parar(); }, DURA['r-' + id] * 1000 + 1500);
}
const parar = () => { seguidas = 0; clearTimeout(sigue); $('todas').textContent = 'Verlas todas'; };
for (const [id, n] of Object.entries(CUALES)) { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.className = 'boton'; b.textContent = n; b.onclick = () => { parar(); ver(id); }; $('cuales').append(b); }
$('todas').onclick = () => { if (seguidas) return parar(); seguidas = 1; $('todas').textContent = 'Parar'; ver('meditar'); };
const luz = () => { Asp.poner(); A.pintarDeNuevo(); Bo.repasar(); $('luz').textContent = Asp.esNoche() ? 'De día' : 'De noche'; }; $('luz').onclick = () => { D.ajustes.aspecto = Asp.esNoche() ? 'dia' : 'noche'; luz(); };
D.ajustes = { ...D.ajustes, aspecto: pide.has('noche') ? 'noche' : 'dia' }; await document.fonts.ready; A.montar($('personaje')); luz(); A.mostrar('sillon'); Bo.montar(); document.addEventListener('visibilitychange', () => document.hidden ? A.quieto() : A.mover()); if (CUALES[pide.get('ver')]) ver(pide.get('ver'));
