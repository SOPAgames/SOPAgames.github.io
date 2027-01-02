// La hoja que sube desde abajo, y la de cada hábito: arriba, Nahabit con ese hábito (intentos.js); después, las rachas, el calendario y "Recordármelo".
import { D, HORAS, guardarHabito, marcar } from './datos.js';
import { $, el, t, fecha, semanaEmpieza } from './util.js';
import * as C from './cuentas.js';
import * as I from './intentos.js';
const hoja = $('hoja'); let alCerrar = null;
export function abrir(titulo, contenido, cierra, salida = 'listo') {
  const nueva = !hoja.open || $('titulo').textContent !== titulo; $('titulo').textContent = titulo; $('cerrar').textContent = t(salida); $('adentro').replaceChildren(...contenido.filter(Boolean));
  alCerrar = cierra; $('cerrar').onclick = cerrar; if (!hoja.open) hoja.showModal(); if (nueva) hoja.scrollTop = 0; // al corregir un día no salta arriba
}
export const cerrar = () => { if (hoja.open) hoja.close(); };
hoja.addEventListener('close', () => { document.body.append($('nota')); const f = alCerrar; alCerrar = null; f?.(); });
hoja.addEventListener('click', e => { if (e.target === hoja && e.clientY < hoja.getBoundingClientRect().top) cerrar(); });
export const flecha = (d, aria, f, no) => { const b = el('button', { type: 'button', className: 'flecha', 'aria-label': aria, onclick: f, disabled: no }); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`; return b; };
const cuantos = n => t(n === 1 ? 'dia' : 'dias', { n });
export const enTotal = n => t(n === 1 ? 'total1' : 'total', { n });
export function detalle(h, nombre, hoy, { cambio, alPie, alCerrar: cierra, cartel }, mes = hoy.slice(0, 7), edita = false) { // cambio: después de tocar algo; alPie: lo que solo sale en Prueba; cartel: lo de arriba, que no se rehace al corregir un día
  const otra = (m = mes, e = edita) => detalle(h, nombre, hoy, { cambio, alPie, alCerrar: cierra, cartel: arriba }, m, e), r = C.rachas(D.marcas, h, hoy), arriba = cartel?.que === I.queVa(h.id, hoy) ? cartel : I.cartel(h, nombre, hoy, () => otra()), corre = k => C.mas(mes + '-15', k * 30).slice(0, 7), lado = (k, n) => el('div', {}, el('span', { textContent: t(k) }), el('strong', { textContent: n }), el('small', { textContent: cuantos(n) }));
  const dia = d => { // sin "Editar" los días se miran y no se tocan
    if (!d) return el('i'); const v = C.marca(D.marcas, h.id, d), toca = edita && d <= hoy, clase = ['dia', v === 1 && 'hecho', v === 0 && 'salteado', d === hoy && 'hoy', d > hoy && 'falta', !C.toca(h, d) && 'libre'].filter(Boolean).join(' '), dice = fecha(d, { day: 'numeric', month: 'long' }) + (v === undefined ? '' : ', ' + t(v ? 'hecho' : 'salteado'));
    return toca ? el('button', { type: 'button', className: clase, textContent: +d.slice(8), 'aria-pressed': v === 1, 'aria-label': dice, onclick: () => { marcar(h.id, d, v === 1 ? null : 1); cambio(); otra(); } }) : el('span', { className: clase, role: 'img', textContent: +d.slice(8), 'aria-label': dice });
  };
  const llave = el('input', { type: 'checkbox', className: 'llave', checked: !!h.aviso, 'aria-label': t('recordar'), onchange: () => { guardarHabito(h.id, { aviso: llave.checked, hora: h.hora || HORAS[h.id] }); cambio(); otra(); } }), hora = h.aviso ? el('input', { type: 'time', value: h.hora, 'aria-label': t('recordarHora'), onchange: () => { if (!hora.value) { hora.value = h.hora; return; } guardarHabito(h.id, { hora: hora.value }); cambio(); } }) : null;
  abrir(nombre, [arriba.caja, arriba.regalo, arriba.excusa, el('div', { className: 'rachas' }, lado('rachaActual', r.actual), lado('rachaMejor', r.mejor)), el('p', { className: 'suave totales', textContent: enTotal(C.total(D.marcas, h.id, hoy)) }),
    el('div', { className: 'almanaque' }, el('div', { className: 'periodo' }, flecha('m14.5 5-7 7 7 7', t('antes'), () => otra(corre(-1))), el('h3', { textContent: fecha(mes + '-01', { month: 'long', year: 'numeric' }) }), flecha('m9.5 5 7 7-7 7', t('despues'), () => otra(corre(1)), mes >= hoy.slice(0, 7))), el('button', { type: 'button', className: 'enlace editar', 'aria-pressed': edita, textContent: t(edita ? 'listo' : 'editar'), onclick: () => otra(mes, !edita) })),
    el('div', { className: 'mes' + (edita ? ' editando' : '') }, ...Array.from({ length: 7 }, (_, i) => el('small', { textContent: letra((semanaEmpieza + i) % 7) })), ...C.delMes(mes, semanaEmpieza).map(dia)),
    el('div', { className: 'grupo aparte' }, el('div', { className: 'fila' }, el('span', { textContent: t('recordar') }), hora || '', llave)), h.aviso ? alPie?.() : null], () => { I.sacar(); cierra?.(); }, 'cerrar'); if (arriba !== cartel) arriba.montar(); else arriba.alDia();
}
export const letra = d => fecha(C.mas('2026-01-04', d), { weekday: 'narrow' }); // el 4 de enero de 2026 fue domingo
export const largoDe = d => fecha(C.mas('2026-01-04', d), { weekday: 'long' });
export const cortoDe = d => fecha(C.mas('2026-01-04', d), { weekday: 'short' });
