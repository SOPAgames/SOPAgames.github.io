// La primera vez: él duerme y sueña el nombre de la app. Después se ofrece la versión completa, una vez, con la cruz a mano.
import { $, el, t } from './util.js';
import * as A from './acompanante.js';
import * as N from './nube.js';
import * as Pro from './pro.js';
import * as Dt from './detalles.js';
import { D } from './datos.js';
export function ver(alTerminar) {
  const nube = el('p', { className: 'globo' }), lugar = el('div', { className: 'escenario' });
  $('bienvenida').replaceChildren(nube, lugar, el('p', { className: 'lema', textContent: t('lema') }), el('button', { type: 'button', className: 'boton', textContent: t('empezar'), onclick: () => { Dt.mientras(false); Pro.ofrecer(alTerminar); } }));
  Dt.lugar($('bienvenida'), lugar); A.mostrar('duerme', true); A.mudar(lugar); N.lugar(nube); setTimeout(() => { if (nube.isConnected && !$('bienvenida').hidden && !nube.firstChild) N.decir(t('app'), false, 'titulo'); }, 700);
}
