// Opciones: idioma y aspecto. Todo se guarda al elegir.
import { D, guardarAjustes, pago } from './datos.js';
import { $, el, t, nota, completos } from './util.js';
import { NOMBRES } from './idiomas.js';
import * as F from './frases.js';
import * as Pro from './pro.js';
const boton = (k, f) => el('button', { type: 'button', className: k === 'restaurar' ? '' : 'va', onclick: f || (() => nota(t('todavia'))) }, el('span', { textContent: t(k) }));
export function ver(alCambiarAspecto) {
  const elegir = (rotulo, vale, ops, f) => { const s = el('select', { onchange: () => f(s.value) }, ...ops.map(([k, x]) => el('option', { value: k, textContent: x }))); s.value = vale; return el('label', { className: 'fila' }, el('span', { textContent: t(rotulo) }), s); };
  $('opciones').replaceChildren(el('h1', { textContent: t('opciones') }), el('div', { className: 'grupo' },
    elegir('idioma', D.ajustes.idioma, [['auto', t('automatico')], ...completos.filter(F.completo).map(k => [k, NOMBRES[k]])], async k => { await guardarAjustes({ idioma: k }); sessionStorage.setItem('pantalla', 'opciones'); location.reload(); }), // los textos se leen al abrir
    elegir('aspecto', D.ajustes.aspecto, [['auto', t('automatico')], ['dia', t('deDia')], ['noche', t('deNoche')]], k => { guardarAjustes({ aspecto: k }); alCambiarAspecto(); })), el('p', { className: 'suave', textContent: t('autoDice') }),
    el('div', { className: 'grupo opciones' }, pago() ? el('button', { type: 'button', disabled: true, 'aria-pressed': true }, el('span', { textContent: t('completa') })) : boton('completa', () => Pro.ofrecer(null, 'completaLuego')), boton('restaurar'), boton('privacidad'), boton('terminos'))); // las tres últimas, igual que en el pop up: todavía no hacen nada
}
