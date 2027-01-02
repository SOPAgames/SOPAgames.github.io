// La versión completa. SIMULADA: no cobra nada. Al empaquetar, comprar() y restaurar llaman a la tienda, y los precios salen de ahí.
// Es la de Napodoro con otros textos. Para seguir gratis se cierra con la X, que es la única salida. Qué va gratis está arriba de todo en datos.js.
import { D, guardarAjustes, pago, HABITOS_GRATIS } from './datos.js';
import { $, el, t, nota, dinero } from './util.js';
import * as A from './acompanante.js';
import * as N from './nube.js';
import * as P from './puente.js';
export const PRECIOS = { anual: 14.99, mensual: 2.99, unico: 24.99 }; // PROVISORIOS: en dólares, los de Napodoro. Roque no los definió para esta app
const PLANES = ['anual', 'mensual', 'unico'], LLEVA = { llevaHabitos: 'proDice', llevaFue: 'proDiceFue', llevaIntentos: '', llevaFrases: '' }, n = HABITOS_GRATIS, d = $('pro');
export const falta = k => nota(t(k === 'restaurar' ? 'todavia' : 'sinEscribir')); // lo que todavía no está, dicho tal cual: el cobro es simulado, y Roque frenó la redacción de la letra chica. También lo usa Ajustes
let elegido, desde, alCerrar, brindaAlla = false, donde = null, espera = 0, volver = () => {}; export const alVolver = f => { volver = f; };
export function ofrecer(cierra, por = 'llevaHabitos', alla) { // por: qué se tocó. Eso va primero en la lista, y de eso habla él. De los intentos todavía no tiene frase. alla: al pagar no brinda acá sino en la pantalla a la que se llega, y cierra() recibe dónde estaba él y si pagó
  if (pago()) return cierra?.(); elegido = 'anual'; desde = por; alCerrar = cierra; brindaAlla = alla; donde = null; guardarAjustes({ ofrecido: true }); ver(); d.showModal(); d.scrollTop = 0; A.mudar($('proEscena')); A.mostrar('palmea', true); N.lugar($('proNube')); N.decir(D.ajustes.frases && LLEVA[por] ? t(LLEVA[por], { n }) : '');
}
function ver() {
  const chico = k => el('button', { type: 'button', className: 'enlace suave', textContent: t(k), onclick: () => falta(k) }), v = Object.fromEntries(PLANES.map(k => [k, dinero(PRECIOS[k])]));
  $('proTexto').replaceChildren(el('h2', { textContent: t('completa') }), el('ul', { className: 'lleva' }, ...Object.keys(LLEVA).sort((a, b) => (b === desde) - (a === desde)).map(k => el('li', { textContent: t(k, { n }) }))),
    el('div', { className: 'planes', role: 'radiogroup', 'aria-label': t('completa') }, ...PLANES.map(k => el('button', { type: 'button', role: 'radio', 'aria-checked': k === elegido, onclick: () => { elegido = k; ver(); d.querySelector('[aria-checked=true]').focus(); } }, el('b', { textContent: t('plan_' + k) }), el('span', { textContent: t('cuesta_' + k, { p: v[k] }) })))),
    el('button', { type: 'button', className: 'boton', textContent: t('boton_' + elegido), onclick: comprar }), el('p', { className: 'suave', textContent: t('letra_' + elegido, { p: v[elegido] }) }), P.DESARROLLO ? el('p', { className: 'muestra-aviso', textContent: 'Muestra: no se cobra nada' }) : '',
    el('div', { className: 'legales' }, chico('restaurar'), chico('terminos'), chico('privacidad')));
}
function comprar() { // festeja a su manera: levanta el café, sin pararse
  guardarAjustes({ pago: elegido }); if (brindaAlla) return cerrar(); d.classList.add('pagado'); $('proTexto').replaceChildren(); N.decir(t('gracias')); A.mostrar('brinda', true); espera = setTimeout(() => { d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350 }).onfinish = () => d.close(); }, 4200);
}
$('proCerrar').setAttribute('aria-label', t('cerrar')); $('proCerrar').onclick = cerrar;
function cerrar() { donde = A.donde(); d.close(); }
d.addEventListener('close', () => { clearTimeout(espera); d.classList.remove('pagado'); document.body.append($('nota')); const f = alCerrar; alCerrar = null; volver(); f?.(donde, pago()); });
