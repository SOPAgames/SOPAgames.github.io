// La primera vez: él con su carrito, con el nombre de la app en la nube. Después se eligen los fijos y se muestra una vez la pantalla de pago.
import { $, el, t } from './util.js';
import * as A from './acompanante.js';
import * as N from './nube.js';
export function ver(seguir) {
  const nube = el('p', { className: 'globo' }), lugar = el('div', { className: 'escenario' });
  $('bienvenida').replaceChildren(nube, lugar, el('p', { className: 'lema', textContent: t('lema') }), el('button', { type: 'button', className: 'boton', textContent: t('empezar'), onclick: seguir }));
  A.mostrar('carrito', true); A.mudar(lugar); N.lugar(nube); setTimeout(() => { if (nube.isConnected && !$('bienvenida').hidden && !nube.firstChild) logo(nube); }, 700);
}
function logo(nube) { // "No" en tinta y el resto en gris: la letra tiene un solo grosor, así que se destaca con el color
  const x = t('app'), i = s => el('i', { textContent: s }); N.decir(x, false, 'titulo'); nube.querySelector('span').replaceChildren(i(x.slice(0, 2)), i(x.slice(2)));
}
