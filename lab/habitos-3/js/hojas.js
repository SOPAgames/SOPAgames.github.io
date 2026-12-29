// La hoja que sube desde abajo, y la de cada hábito: tu racha al lado de la de él, y el mes.
import { D, marcar } from './datos.js';
import { $, el, t, fecha, semanaEmpieza } from './util.js';
import * as C from './cuentas.js';
const hoja = $('hoja'); let alCerrar = null;
export function abrir(titulo, contenido, cierra, salida = 'listo') {
  $('titulo').textContent = titulo; $('cerrar').textContent = t(salida); $('adentro').replaceChildren(...contenido.filter(Boolean));
  alCerrar = cierra; $('cerrar').onclick = cerrar; if (!hoja.open) hoja.showModal(); hoja.scrollTop = 0;
}
export const cerrar = () => { if (hoja.open) hoja.close(); };
hoja.addEventListener('close', () => { document.body.append($('nota')); const f = alCerrar; alCerrar = null; f?.(); });
hoja.addEventListener('click', e => { if (e.target === hoja && e.clientY < hoja.getBoundingClientRect().top) cerrar(); });
export const flecha = (d, aria, f, no) => { const b = el('button', { type: 'button', className: 'flecha', 'aria-label': aria, onclick: f, disabled: no }); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`; return b; };
export const EMPIEZA = 43; // con cuántos días sin hacer nada arranca él: los mismos de la frase de la página 1
export function detalle(h, nombre, hoy, cambio, saltear, mes = hoy.slice(0, 7)) {
  const otra = m => detalle(h, nombre, hoy, cambio, saltear, m), n = C.racha(D.marcas, h.id, hoy), suya = EMPIEZA + Math.max(0, C.entre(D.ajustes.empezo || hoy, hoy)), corre = k => C.mas(mes + '-15', k * 30).slice(0, 7), m = C.marca(D.marcas, h.id, hoy);
  const lado = (quien, num, dice) => el('div', {}, el('span', { textContent: quien }), el('strong', { textContent: num }), el('small', { textContent: dice }));
  const dia = d => { if (!d) return el('i'); const v = C.marca(D.marcas, h.id, d); return el('button', { type: 'button', className: ['dia', v === 1 && 'hecho', v === 0 && 'salteado', d === hoy && 'hoy', !C.toca(h, d) && 'libre'].filter(Boolean).join(' '), textContent: +d.slice(8), disabled: d > hoy, 'aria-pressed': v === 1, 'aria-label': fecha(d, { day: 'numeric', month: 'long' }) + (v === undefined ? '' : ', ' + t(v ? 'hecho' : 'salteado')), onclick: () => { marcar(h.id, d, v === 1 ? null : 1); cambio(); otra(mes); } }); };
  abrir(nombre, [el('div', { className: 'rachas' }, lado(t('vos'), n, t(n === 1 ? 'dia' : 'dias')), lado(t('el'), suya, t('sinHacerlo'))),
    el('div', { className: 'periodo' }, flecha('m14.5 5-7 7 7 7', t('antes'), () => otra(corre(-1))), el('h3', { textContent: fecha(mes + '-01', { month: 'long', year: 'numeric' }) }), flecha('m9.5 5 7 7-7 7', t('despues'), () => otra(corre(1)), mes >= hoy.slice(0, 7))),
    el('div', { className: 'mes' }, ...Array.from({ length: 7 }, (_, i) => el('small', { textContent: letra((semanaEmpieza + i) % 7) })), ...C.delMes(mes, semanaEmpieza).map(dia)),
    C.toca(h, hoy) && m !== 1 ? el('button', { type: 'button', className: 'enlace', textContent: t(m === 0 ? 'noSaltear' : 'saltearHoy'), onclick: () => { saltear(); cerrar(); } }) : null]);
}
export const letra = d => fecha(C.mas('2026-01-04', d), { weekday: 'narrow' }); // el 4 de enero de 2026 fue domingo
export const largoDe = d => fecha(C.mas('2026-01-04', d), { weekday: 'long' });
export const cortoDe = d => fecha(C.mas('2026-01-04', d), { weekday: 'short' });
