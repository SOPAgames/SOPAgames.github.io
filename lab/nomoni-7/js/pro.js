// La versión completa. SIMULADA: no cobra nada. Al empaquetar, comprar() y restaurar llaman a la tienda, y los precios salen de ahí.
// Es la de Napodoro con otros textos. Se sale con la X, que está siempre a la vista. Qué va gratis está arriba de todo en datos.js.
import { guardarAjustes, pago, FIJOS_GRATIS } from './datos.js';
import { $, el, t, nota, dolares } from './util.js';
import * as A from './acompanante.js';
import * as N from './nube.js';
import * as P from './puente.js';
import { diaDe } from './cuentas.js';
export const PRECIOS = { anual: 14.99, mensual: 2.99, unico: 24.99 }; // en dólares, los mismos de Napodoro
const PLANES = ['anual', 'mensual', 'unico'], LLEVA = ['llevaFijos', 'llevaMeses', 'llevaLargas'], n = FIJOS_GRATIS, d = $('pro');
let elegido, alCerrar, espera = 0, volver = () => {}; export const alVolver = f => { volver = f; };
export function ofrecer(cierra, dice = 'proDice') { // dice: qué piensa él, según desde dónde se llegó
  if (pago()) return cierra?.(); elegido = 'anual'; alCerrar = cierra; guardarAjustes({ ofrecido: diaDe(P.ahora()) }); ver(); d.showModal(); d.scrollTop = 0; A.mudar($('proEscena')); A.mostrar('palmea', true); N.lugar($('proNube')); N.decir(t(dice));
}
export const candado = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'candado'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', t('completa')); s.innerHTML = '<path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>'; return s; };
function ver() {
  const chico = k => el('button', { type: 'button', className: 'enlace suave', textContent: t(k), onclick: () => nota(t('todavia')) }), v = Object.fromEntries(PLANES.map(k => [k, dolares(PRECIOS[k])]));
  $('proTexto').replaceChildren(el('h2', { textContent: t('completa') }), el('ul', { className: 'lleva' }, ...LLEVA.map(k => el('li', { textContent: t(k, { n }) }))),
    el('div', { className: 'planes', role: 'radiogroup', 'aria-label': t('completa') }, ...PLANES.map(k => el('button', { type: 'button', role: 'radio', 'aria-checked': k === elegido, onclick: () => { elegido = k; ver(); d.querySelector('[aria-checked=true]').focus(); } }, el('b', { textContent: t('plan_' + k) }), el('span', { textContent: t('cuesta_' + k, { p: v[k] }) })))),
    el('button', { type: 'button', className: 'boton', textContent: t('boton_' + elegido), onclick: comprar }), el('p', { className: 'suave', textContent: t('letra_' + elegido, { p: v[elegido] }) }), P.DESARROLLO ? el('p', { className: 'muestra-aviso', textContent: t('muestra') }) : '',
    el('div', { className: 'legales' }, chico('restaurar'), chico('terminos'), chico('privacidad')));
}
function comprar() { // festeja a su manera
  guardarAjustes({ pago: elegido }); d.classList.add('pagado'); $('proTexto').replaceChildren(); N.decir(t('gracias')); A.mostrar('baile', true); espera = setTimeout(() => d.close(), 8200); // lo que dura el baile; un toque lo cierra antes
}
$('proCerrar').setAttribute('aria-label', t('cerrar')); $('proCerrar').onclick = () => d.close();
d.addEventListener('click', e => { if (d.classList.contains('pagado') && !e.target.closest('button')) d.close(); });
d.addEventListener('close', () => { clearTimeout(espera); d.classList.remove('pagado'); document.body.append($('nota')); const f = alCerrar; alCerrar = null; volver(); f?.(); });
