// La versión completa. SIMULADA: no cobra nada. Al empaquetar, comprar() y restaurar llaman a la tienda, y los precios salen de ahí.
import { D, guardarAjustes, pago, reloj } from './datos.js';
import { $, el, t, nota, dinero } from './util.js';
import * as A from './acompanante.js';
import * as N from './nube.js';
import * as P from './puente.js';
import { SUENOS } from './suenos.js';
export const PRECIOS = { anual: 14.99, mensual: 2.99, unico: 24.99 }; // en dólares, los que fijó Roque
const PLANES = ['anual', 'mensual', 'unico'], LLEVA = ['llevaTiempos', 'llevaRelojes', 'llevaSuenos', 'llevaSonidos', 'llevaHistorial'];
const d = $('pro'); let elegido, alCerrar, espera = 0;
export function ofrecer(cierra) { // con el reloj corriendo no aparece nunca
  if (pago()) return cierra?.(); if (D.curso.sesion) return nota(t('esCompleta')); elegido = 'anual'; alCerrar = cierra; ver(); d.showModal(); d.scrollTop = 0; A.mudar($('proEscena')); A.mostrar('duerme', true); N.lugar($('proNube')); N.escena(SUENOS[Math.random() * SUENOS.length | 0]);
}
export let volver = () => {}; export const alVolver = f => { volver = f; };
function ver() {
  const chico = (k, f) => el('button', { type: 'button', className: 'enlace suave', textContent: t(k), onclick: f || (() => nota(t('todavia')))}), v = Object.fromEntries(PLANES.map(k => [k, dinero(PRECIOS[k])]));
  $('proTexto').replaceChildren(el('h2', { textContent: t('completa') }), el('ul', { className: 'lleva' }, ...LLEVA.map(k => el('li', { textContent: t(k) }))),
    el('div', { className: 'planes', role: 'radiogroup', 'aria-label': t('completa') }, ...PLANES.map(k => el('button', { type: 'button', role: 'radio', 'aria-checked': k === elegido, onclick: () => { elegido = k; ver(); d.querySelector('[aria-checked=true]').focus(); } }, el('b', { textContent: t('plan_' + k) }), el('span', { textContent: t('cuesta_' + k, { p: v[k] }) }), k === 'anual' ? el('small', { textContent: t('dosSemanas') }) : null))),
    el('button', { type: 'button', className: 'boton', textContent: t('boton_' + elegido), onclick: comprar }), el('p', { className: 'suave', textContent: t('letra_' + elegido, { p: v[elegido] }) }), P.DESARROLLO ? el('p', { className: 'muestra-aviso', textContent: 'Muestra: no se cobra nada' }) : '', el('div', { className: 'legales' }, chico('restaurar'), chico('terminos'), chico('privacidad')));
}
function comprar() { // festeja a su manera: se da vuelta y sigue durmiendo
  guardarAjustes({ pago: elegido, reloj: reloj().id }); d.classList.add('pagado'); $('proTexto').replaceChildren(el('h2', { textContent: t('gracias') })); N.decir(''); A.mostrar('vuelta', true); espera = setTimeout(() => d.close(), 3600);
}
$('proCerrar').setAttribute('aria-label', t('cerrar')); $('proCerrar').onclick = () => d.close(); d.addEventListener('close', () => { clearTimeout(espera); d.classList.remove('pagado'); document.body.append($('nota')); const f = alCerrar; alCerrar = null; volver(); f?.(); });
