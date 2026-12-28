// Opciones: idioma y aspecto. Todo se guarda al elegir.
import { D, guardarAjustes } from './datos.js';
import { $, el, t, completos } from './util.js';
import { NOMBRES } from './idiomas.js';
import * as F from './frases.js';
export function ver(alCambiarAspecto) {
  const elegir = (rotulo, vale, ops, f) => { const s = el('select', { onchange: () => f(s.value) }, ...ops.map(([k, x]) => el('option', { value: k, textContent: x }))); s.value = vale; return el('label', { className: 'fila' }, el('span', { textContent: t(rotulo) }), s); };
  $('opciones').replaceChildren(el('h1', { textContent: t('opciones') }), el('div', { className: 'grupo' },
    elegir('idioma', D.ajustes.idioma, [['auto', t('automatico')], ...completos.filter(F.completo).map(k => [k, NOMBRES[k]])], async k => { await guardarAjustes({ idioma: k }); sessionStorage.setItem('pantalla', 'opciones'); location.reload(); }), // los textos se leen al abrir
    elegir('aspecto', D.ajustes.aspecto, [['auto', t('automatico')], ['dia', t('deDia')], ['noche', t('deNoche')]], k => { guardarAjustes({ aspecto: k }); alCambiarAspecto(); })), el('p', { className: 'suave', textContent: t('autoDice') }));
}
