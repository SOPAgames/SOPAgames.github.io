// Pasa los momentos en el mismo lugar y del mismo tamaño que tienen en Hoy, con la pieza de la app (acompanante.js). Con ?ver=trofeo arranca en ese, y con ?noche, de noche.
// Cada uno pasa una sola vez. La caja queda puesta, con los pies arriba, hasta que se toca otra cosa.
import * as A from './app-ea8db68e/js/acompanante.js';
import * as Asp from './app-ea8db68e/js/aspecto.js';
import * as Bo from './app-ea8db68e/js/boton.js';
import { D } from './app-ea8db68e/js/datos.js';
import { DURA } from './app-ea8db68e/js/momentos.js';
const $ = id => document.getElementById(id), pide = new URLSearchParams(location.search), CUALES = { telarana: 'Volvés después de días', trofeo: 'Llegás a 30, 100 o 365', caja: 'Marcás tu hábito libre' }, l = Object.keys(CUALES);
let seguidos = false, sigue = 0, cual = null;
function ver(id) { // el mismo otra vez lo empieza de nuevo
  clearTimeout(sigue); cual = id; $('otra').disabled = false; $('cual').textContent = CUALES[id]; for (const b of $('cuales').children) b.setAttribute('aria-pressed', b.id === id); A.mostrar('sillon', true); A.mostrar(`m-${id}`, true);
  if (seguidos) sigue = setTimeout(() => { const n = l.indexOf(id) + 1; if (n < l.length) ver(l[n]); else parar(); }, DURA[`m-${id}`] * 1000 + 1500);
}
const parar = () => { seguidos = false; clearTimeout(sigue); $('todos').textContent = 'Verlos todos'; };
for (const [id, n] of Object.entries(CUALES)) { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.className = 'boton'; b.textContent = n; b.onclick = () => { parar(); ver(id); }; $('cuales').append(b); }
$('otra').disabled = true; $('otra').onclick = () => { parar(); ver(cual); }; $('todos').onclick = () => { if (seguidos) return parar(); seguidos = true; $('todos').textContent = 'Parar'; ver(l[0]); };
const luz = () => { Asp.poner(); A.pintarDeNuevo(); Bo.repasar(); $('luz').textContent = Asp.esNoche() ? 'De día' : 'De noche'; }; $('luz').onclick = () => { D.ajustes.aspecto = Asp.esNoche() ? 'dia' : 'noche'; luz(); };
D.ajustes = { ...D.ajustes, aspecto: pide.has('noche') ? 'noche' : 'dia' }; await document.fonts.ready; A.montar($('personaje')); luz(); A.mostrar('sillon'); Bo.montar(); document.addEventListener('visibilitychange', () => document.hidden ? A.quieto() : A.mover()); if (CUALES[pide.get('ver')]) ver(pide.get('ver'));
