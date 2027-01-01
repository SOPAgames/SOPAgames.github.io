// La hoja que sube desde abajo. alCerrar corre al cerrarla de cualquier forma: con el botón, tocando afuera o con Escape.
import { $, el, t } from './util.js';
const hoja = $('hoja'); let alCerrar = null;
export function abrir(titulo, contenido, cierra, salida = 'listo', clase = '') {
  hoja.className = clase; $('titulo').textContent = titulo; $('cerrar').textContent = t(salida); $('adentro').replaceChildren(...contenido.filter(Boolean));
  alCerrar = cierra; $('cerrar').onclick = cerrar; if (!hoja.open) hoja.showModal(); hoja.scrollTop = 0;
}
export const cerrar = () => { if (hoja.open) hoja.close(); };
hoja.addEventListener('close', () => { document.body.append($('nota')); const f = alCerrar; alCerrar = null; f?.(); });
hoja.addEventListener('click', e => { if (e.target === hoja && e.clientY < hoja.getBoundingClientRect().top) cerrar(); });
export const flecha = (d, aria, f, no) => { const b = el('button', { type: 'button', className: 'flecha', 'aria-label': aria, onclick: f, disabled: no }); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`; return b; };
