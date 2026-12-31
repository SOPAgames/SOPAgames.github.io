// Anotar un gasto: el monto y en qué, nada más. Tocar la categoría ya lo guarda. La misma hoja sirve para corregir uno.
import { CATEGORIAS, anotar, borrar, cambiar } from './datos.js';
import { $, el, t, corta, plata, nota } from './util.js';
import { icono } from './iconos.js';
import { monto } from './teclado.js';
import * as H from './hojas.js';
function cuando(dia, hoy, cambia) { // la fecha va sola en hoy; tocarla abre el almanaque del teléfono
  const dice = el('span', { textContent: dia === hoy ? t('hoyDia') : corta(dia) }), i = el('input', { type: 'date', value: dia, max: hoy, 'aria-label': t('fecha'), onchange: () => { if (!i.value || i.value > hoy) return; dice.textContent = i.value === hoy ? t('hoyDia') : corta(i.value); cambia(i.value); } });
  i.addEventListener('click', () => { try { i.showPicker(); } catch { /* lo abre solo */ } }); return el('label', { className: 'cuando' }, dice, i);
}
const casillas = (cual, f) => el('div', { className: 'categorias', role: 'group', 'aria-label': t('enQue') }, ...CATEGORIAS.map(c => el('button', { type: 'button', 'aria-pressed': c === cual, onclick: () => f(c) }, icono(c), el('span', { textContent: t('cat_' + c) }))));
export function nuevo(hoy, listo) {
  let dia = hoy, van; const m = monto(0, v => { $('titulo').textContent = t(v ? 'enQue' : 'cuanto'); van.classList.toggle('espera', !v); });
  van = casillas(null, c => { if (!m.valor()) return m.falta(); const g = anotar({ m: m.valor(), c, d: dia }); H.cerrar(); listo(g); }); van.classList.add('espera');
  H.abrir(t('cuanto'), [el('div', { className: 'cuanto' }, m.numero, cuando(dia, hoy, d => { dia = d; })), van, m.teclas], null, 'cerrar', 'alta');
}
export function corregir(g, hoy, listo) { // lo que se toca queda al cerrar, como en los ajustes del teléfono
  let c = g.c, dia = g.d, fuera = false; const m = monto(g.m), van = casillas(c, k => { c = k; [...van.children].forEach((b, i) => b.setAttribute('aria-pressed', CATEGORIAS[i] === k)); });
  H.abrir(t('corregir'), [el('div', { className: 'cuanto' }, m.numero, cuando(dia, hoy, d => { dia = d; })), van, m.teclas, el('button', { type: 'button', className: 'enlace peligro', textContent: t('borrar'), onclick: () => { fuera = true; const vuelve = borrar(g); H.cerrar(); nota(t('borrado'), t('deshacer'), () => { vuelve(); listo(); }); } })],
    () => { if (!fuera && (m.valor() !== g.m || c !== g.c || dia !== g.d)) cambiar(g, { m: m.valor() || g.m, c, d: dia }); listo(); }, 'listo', 'alta');
}
// sola: ya se sabe de qué categoría son
export const lista = (l, hoy, vuelve, sola) => el('ul', { className: 'renglones' }, ...l.map(g => { const dia = g.d === hoy ? t('hoyDia') : corta(g.d), b = el('button', { type: 'button', className: 'datos', onclick: () => corregir(g, hoy, vuelve) }, sola ? '' : icono(g.c), el('span', {}, ...(sola ? [el('b', { textContent: dia })] : [el('b', { textContent: t('cat_' + g.c) }), el('small', { textContent: dia })])), el('em', { textContent: plata(g.m) })); b.dataset.g = g.i; return el('li', { className: 'gasto' }, b); }));
