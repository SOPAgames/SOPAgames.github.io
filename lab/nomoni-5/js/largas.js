// Las animaciones largas: el premio por anotar y tildar, nunca por gastar. Salen a pantalla entera, una vez por mes cada una, y se cierran cuando la persona quiera.
// Cuál sale en cada momento, y cuáles van gratis, está en datos.js (largaPara).
import * as P from './puente.js';
import { D, guardarAjustes } from './datos.js';
import { $, el, t, codigo, nota } from './util.js';
import * as A from './acompanante.js';
import * as Asp from './aspecto.js';
import { pasar, parar } from './escena.js';
const d = $('larga'); let sigue = null;
export const abierta = () => d.open;
export function abrir(id, alCerrar, clave, mes) { // clave y mes: para no repetirla en ese mes. Desde Prueba van sin eso
  if (d.open) return alCerrar?.(); if (clave) guardarAjustes({ largas: { ...D.ajustes.largas, [clave]: mes } }); sigue = alCerrar; const habla = D.ajustes.frases, listo = $('largaListo');
  const manda = habla && el('button', { type: 'button', className: 'avion', onclick: async () => { if (await P.compartirLink(`${P.LINK}${codigo}-${id}/${Asp.cola('?')}`) === false) nota(t('copiado')); } }); if (manda) { manda.innerHTML = $('mandar').innerHTML; }
  d.classList.remove('termino'); listo.textContent = t('listo'); A.tapar(true); d.showModal(); $('largaCerrar').blur(); pasar($('toma'), id, { frase: habla ? t('escena_' + id) : '', boton: manda, pie: listo.offsetHeight + 22, arriba: 52, alFinal: () => d.classList.add('termino') });
}
$('largaCerrar').setAttribute('aria-label', t('cerrar')); $('largaCerrar').onclick = $('largaListo').onclick = () => d.close();
d.addEventListener('close', () => { parar(); document.body.append($('nota')); A.tapar(false); const f = sigue; sigue = null; f?.(); });
