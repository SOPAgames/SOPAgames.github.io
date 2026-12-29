// "Tu tiempo": día, semana y mes, con el reparto por etiqueta y las sesiones del día.
import { D, COLORES, etiqueta, diaDe, pago } from './datos.js';
import * as Pro from './pro.js';
import * as C from './cuentas.js';
import { $, el, escribir, ancho, t, codigo, nota, varios, semanaEmpieza, duracion, fecha, partes } from './util.js';
import * as P from './puente.js';
import * as H from './hojas.js';
import * as A from './acompanante.js';
import * as F from './frases.js';
import { barras } from './barras.js';

let vista = 'dia', dia = null, cambiado = null;
const hoy = () => C.hoy(P.ahora()), dias = () => C.periodo(vista, dia, semanaEmpieza);
const nombre = id => etiqueta(id)?.nombre ?? t('trabajo');
const desde = () => C.periodo('semana', hoy(), semanaEmpieza)[0], completa = f => { if (pago()) f(); else Pro.ofrecer(() => { if (pago()) f(); }); }; // gratis se ve la semana en curso; lo demás se sigue guardando
function titulo(p) {
  if (vista === 'dia') return dia === hoy() ? t('hoy') : dia === C.mover(hoy(), -1) ? t('ayer') : fecha(dia, { weekday: 'long', day: 'numeric', month: 'long' });
  return vista === 'semana' ? partes(p[0], p.at(-1), { day: 'numeric', month: 'short' }) : fecha(dia, { month: 'long', year: 'numeric' });
}
const punto = id => { const i = el('i', { className: 'punto' }); i.style.background = COLORES[etiqueta(id)?.color ?? 0]; return i; };
const alto = ms => { const h = ms / 3600000; return [.25, .5, 1, 2, 3, 4, 6, 8, 12, 16, 24].find(x => x >= h) * 3600000 || ms; };
export function ver(volverAHoy) {
  if (volverAHoy || !dia) dia = hoy(); if (!pago() && (vista === 'mes' || dia < desde())) { if (vista === 'mes') vista = 'semana'; dia = hoy(); } const p = dias(), r = C.sumar(D.historial.values(), p), hay = r.total > 0;
  $('vistas').replaceChildren(...['dia', 'semana', 'mes'].map(k => el('button', { type: 'button', textContent: t(k), 'aria-pressed': k === vista, onclick: () => { const f = () => { vista = k; ver(); }; if (k === 'mes') completa(f); else f(); } })));
  $('cual').replaceChildren(...(vista === 'semana' ? titulo(p).split(/(?<=[–～~至])\s*/).map(x => el('bdi', {}, x + ' ')) : [titulo(p)])); $('despues').disabled = p.at(-1) >= hoy(); $('antes').setAttribute('aria-label', t('anterior')); $('despues').setAttribute('aria-label', t('siguiente'));
  $('total').hidden = !hay; $('total').textContent = duracion(r.total); $('total').style.setProperty('--letras', ancho($('total').textContent).toFixed(1)); $('vacio').hidden = hay;
  if (!hay) { $('vacio').lastElementChild.textContent = F.decir(D.historial.size ? 'periodo vacio' : 'vacio') || ''; A.mostrar('calma', true); A.mudar($('vacio').firstElementChild); }
  const tope = alto(Math.max(...r.porDia.values()));
  $('barras').replaceChildren(...(vista === 'dia' || !hay ? [] : [el('div', { className: 'tope', 'aria-hidden': 'true' }, el('span', { textContent: duracion(tope) })), lapiz(r, tope), ...p.map((d, i) => { // tocar un día lo abre
    const n = r.porDia.get(d), rotulo = vista === 'semana' ? fecha(d, { weekday: 'narrow' }) : i % 7 === 0 ? String(i + 1) : '', texto = `${fecha(d, { weekday: 'short', day: 'numeric', month: 'short' })}: ${duracion(n)}`;
    return el('button', { type: 'button', title: texto, 'aria-label': texto, disabled: d > hoy(), onclick: () => { vista = 'dia'; dia = d; ver(); } }, el('small', { textContent: rotulo })); })]));
  $('reparto').replaceChildren(...(r.porEtiqueta.length > 1 || (hay && vista !== 'dia') ? r.porEtiqueta : []).map(([id, n]) => el('li', {}, punto(id), el('span', { textContent: nombre(id) }), el('em', { textContent: duracion(n) }))));
  $('lista').replaceChildren(...(vista === 'dia' ? r.lista : []).map(s => el('li', {}, el('button', { type: 'button', onclick: () => H.sesion(s, refrescar) }, el('time', { textContent: fecha(new Date(s.inicio - s.zona * 60000), { timeStyle: 'short' }) }), punto(s.etiqueta), el('span', { textContent: nombre(s.etiqueta) }), el('em', { textContent: duracion(s.dur) })))));
  $('agregar').hidden = vista !== 'dia'; $('compartirPeriodo').hidden = !hay; $('exportar').hidden = !D.historial.size;
}
const capas = r => r.capas.map(l => l.map(([e, n]) => [COLORES[etiqueta(e)?.color ?? 0], n]));
const lapiz = (r, tope) => { const c = barras($('barras').clientWidth || 335, 150, capas(r), tope); c.setAttribute('aria-hidden', 'true'); return c; };
const refrescar = s => { cambiado(); if (s) dia = diaDe(s); ver(); }; // va al día de lo que se acaba de cargar o corregir
export function montar(f) {
  cambiado = f; let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth !== ancho && !$('registro').hidden) { ancho = innerWidth; ver(); } }); for (const [id, k] of [['agregar', 'agregar'], ['exportar', 'exportar']]) escribir($(id), t(k));
  $('antes').onclick = () => { const d = C.vecino(vista, dia, -1, semanaEmpieza), f = () => { dia = d; ver(); }; if (d < desde()) completa(f); else f(); }; $('despues').onclick = () => { dia = C.vecino(vista, dia, 1, semanaEmpieza); if (dia > hoy()) dia = hoy(); ver(); };
  $('agregar').onclick = () => H.sesion(null, refrescar, dia);
  $('compartirPeriodo').onclick = async () => { // un link, como las frases: el tiempo va en el mensaje y, en la dirección, solo los minutos. Nunca qué estuvo haciendo
    const p = dias(), ms = C.sumar(D.historial.values(), p).total, ahora = hoy() >= p[0] && hoy() <= p.at(-1); if (await P.compartirLink(`${P.LINK}${F.lengua(codigo)}-${vista}/?m=${Math.max(1, Math.round(ms / 60000))}`, t((ahora ? 'avance_' : 'pasado_') + vista, { t: duracion(ms) })) === false) nota(t('copiado'));
  }; $('compartirPeriodo').lastElementChild.textContent = t('mandar');
  $('exportar').onclick = () => completa(() => P.compartir(new File([C.csv(D.historial.values(), nombre, varios('columna'))], t('archivo') + '.csv', { type: 'text/csv' })));
}
