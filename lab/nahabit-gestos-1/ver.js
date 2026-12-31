// Pasa los gestos cortos en el mismo lugar y del mismo tamaño que tienen en Hoy, con la pieza de la app (acompanante.js). Con ?ver=hunde arranca en ese, y con ?noche, de noche.
// Si no se toca nada, el gesto vuelve cada tanto y en el medio queda quieto, como va a ser en la app.
import * as A from './app-3a358ec2/js/acompanante.js';
import * as Asp from './app-3a358ec2/js/aspecto.js';
import * as Bo from './app-3a358ec2/js/boton.js';
import { D } from './app-3a358ec2/js/datos.js';
import { DURA } from './app-3a358ec2/js/cortos.js';
const $ = id => document.getElementById(id), pide = new URLSearchParams(location.search), CUALES = { amaga: 'Amaga pararse', manta: 'La manta', hunde: 'Se hunde', gira: 'Mira atrás', mechon: 'El mechón', revuelve: 'Busca un café' }, l = Object.keys(CUALES);
let seguidos = false, sigue = 0, cual = null;
function ver(id) { // el mismo otra vez lo empieza de nuevo
  clearTimeout(sigue); cual = id; $('otra').disabled = false; $('cual').textContent = CUALES[id]; for (const b of $('cuales').children) b.setAttribute('aria-pressed', b.id === id); A.mostrar('sillon', true); A.mostrar(id, true);
  if (seguidos) sigue = setTimeout(() => { const n = l.indexOf(id) + 1; if (n < l.length) ver(l[n]); else parar(); }, DURA[id] * 1000 + 1500);
}
const parar = () => { seguidos = false; clearTimeout(sigue); $('todos').textContent = 'Verlos todos'; };
for (const [id, n] of Object.entries(CUALES)) { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.className = 'boton'; b.textContent = n; b.onclick = () => { parar(); ver(id); }; $('cuales').append(b); }
$('otra').disabled = true; $('otra').onclick = () => { parar(); ver(cual); }; $('todos').onclick = () => { if (seguidos) return parar(); seguidos = true; $('todos').textContent = 'Parar'; ver(l[0]); };
const luz = () => { Asp.poner(); A.pintarDeNuevo(); Bo.repasar(); $('luz').textContent = Asp.esNoche() ? 'De día' : 'De noche'; }; $('luz').onclick = () => { D.ajustes.aspecto = Asp.esNoche() ? 'dia' : 'noche'; luz(); };
D.ajustes = { ...D.ajustes, aspecto: pide.has('noche') ? 'noche' : 'dia' }; await document.fonts.ready; A.montar($('personaje')); luz(); A.mostrar('sillon'); Bo.montar(); document.addEventListener('visibilitychange', () => document.hidden ? A.quieto() : A.mover()); if (CUALES[pide.get('ver')]) ver(pide.get('ver'));
