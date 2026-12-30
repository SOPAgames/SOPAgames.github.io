// "Cómo nos fue": vos contra él, por semana, mes o año, y la tarjeta para mandar. La semana va gratis; el mes y el año, en la completa.
import * as P from './puente.js';
import { D, habito, elegidos, pago } from './datos.js';
import { $, el, t, nota, fecha, rango, semanaEmpieza } from './util.js';
import * as A from './acompanante.js';
import * as N from './nube.js';
import * as C from './cuentas.js';
import * as H from './hojas.js';
import * as F from './frases.js';
import * as L from './palitos.js';
import * as Pro from './pro.js';
import { tarjeta } from './tarjeta.js';

let vista = 'semana', dia = null, hoy = '', nombre = h => h.id, ancho = 0;
const GESTO = { intensa: 'sillon', tranquila: 'brinda', enCurso: 'palmea', iguales: 'sillon', nada: 'brinda', mes: 'palmea', anio: 'sillon' }; // qué hace él con cada frase de cierre
function cierre(r) { // de qué clase fue ese período
   return !r.total ? r.cerrado ? 'nada' : 'iguales' : vista !== 'semana' ? vista : !r.cerrado ? 'enCurso' : r.intenso ? 'intensa' : 'tranquila';
}
const contar = dias => C.resumen(D.marcas, elegidos(), dias, D.ajustes.empezo || hoy, hoy);
function dice(r, k, dias) { // las de esa clase se van turnando, un período cada una: así la de cada semana es siempre la misma, y no se repite hasta que pasaron todas
  const l = [{ texto: t('cierre_' + k), gesto: GESTO[k] }, ...(r.cerrado ? F.de('fue:' + k, k === 'nada' && vista === 'semana' ? 'fue:nadaSemana' : '') : [])]; let n = 0; if (l.length < 2) return l[0];
  for (let d = C.periodo(vista, C.primerDia(D.marcas, D.ajustes.empezo || hoy), semanaEmpieza)[0]; d < dias[0];) { const p = C.periodo(vista, d, semanaEmpieza); if (cierre(contar(p)) === k) n++; d = C.mas(p.at(-1), 1); } return l[n % l.length];
}
function mirar() { // todo lo que se ve, ya contado: lo usan la pantalla y la tarjeta
  const dias = C.periodo(vista, dia, semanaEmpieza), r = contar(dias), dijo = dice(r, cierre(r), dias), fin = dias.at(-1) < hoy ? dias.at(-1) : hoy, f = r.firme && (habito(r.firme.id) || { id: r.firme.id }), e = C.evita(elegidos(), r.firme?.id, dias[0]);
  return { ...r, vista, dias, frase: D.ajustes.frases ? dijo.texto : '', gesto: dijo.gesto, titulo: vista === 'semana' ? rango(dias[0], dias[6]) : vista === 'mes' ? fecha(dias[0], { month: 'long', year: 'numeric' }) : dias[0].slice(0, 4),
    duelo: r.total ? t('duelo', { n: r.total }) : t('dueloCero'), empates: r.total && r.salteados ? t(r.salteados === 1 ? 'empate' : 'empates', { n: r.salteados }) : '', firme: f && { nombre: nombre(f), dice: `${r.firme.n} ${t(r.firme.n === 1 ? 'vez' : 'veces')}` },
    evita: e && { nombre: nombre(e), dice: `${H.EMPIEZA + Math.max(0, C.entre(D.ajustes.empezo || hoy, fin))} ${t('sinHacerlo')}` }, letras: vista === 'anio' ? Array.from({ length: 12 }, (_, i) => fecha(`2026-${String(i + 1).padStart(2, '0')}-01`, { month: 'narrow' })) : Array.from({ length: 7 }, (_, i) => H.letra((semanaEmpieza + i) % 7)) };
}
export const casillas = m => [...Array((C.semana(m.dias[0]) - semanaEmpieza + 7) % 7).fill(null), ...m.porDia];
function dibujo(m) { // el dibujo es una imagen; los números y las letras son texto, para que los lea el lector de pantalla
  const w = Math.floor($('fueDibujo').clientWidth); if (w < 60) return []; const caja = (h, pinta, ...hijos) => { const c = el('div', { className: 'lamina', 'aria-hidden': 'true' }, ...hijos); c.style.height = h + 'px'; c.style.backgroundImage = L.animado(w, h, pinta); return c; }, letras = el('div', { className: 'letras', 'aria-hidden': 'true' }, ...m.letras.map((x, i) => el('small', { textContent: x, className: m.vista === 'semana' && m.dias[i] === hoy ? 'hoy' : '' })));
  const lee = l => el('ul', { className: 'soloLector' }, ...l.map(x => el('li', { textContent: x }))), cuando = d => fecha(d.dia, { weekday: 'long', day: 'numeric', month: 'long' });
  if (m.vista === 'semana') { const h = L.altoSemana(m.porDia); return [caja(h, (...a) => L.semana(...a, m.porDia)), letras, lee(m.porDia.filter(d => d.dia <= hoy).map(d => `${cuando(d)}: ${d.n || (d.salteado ? t('salteado') : 0)}`))]; }
  if (m.vista === 'mes') { const l = casillas(m), h = Math.ceil(l.length / 7) * (innerHeight <= 720 ? 25 : 36); return [letras, caja(h, (...a) => L.mes(...a, l), ...l.map(d => el('span', { textContent: d ? +d.dia.slice(8) : '', className: !d ? '' : d.dia === hoy ? 'hoy' : d.dia > hoy ? 'falta' : '' }))), lee(m.porDia.filter(d => d.n).map(d => `${cuando(d)}: ${d.n}`))]; }
  const l = C.porMes(m.porDia), h = innerHeight <= 720 ? 78 : 108, altos = L.altoAnio(l, h), c = caja(h, (...a) => L.anio(...a, l), ...l.map((x, i) => { const s = el('span', { textContent: x.n || '' }); s.style.paddingBottom = altos[i] + 'px'; return s; })); c.classList.add('barras'); c.classList.toggle('cientos', l.some(x => x.n > 99));
  return [c, letras, lee(l.map((x, i) => [x.n, i]).filter(x => x[0]).map(([n, i]) => `${fecha(`2026-${String(i + 1).padStart(2, '0')}-01`, { month: 'long' })}: ${n}`))];
}
export function ver(h = hoy, comoSeLlama = nombre) {
  if (h !== hoy || !dia) dia = h; hoy = h; nombre = comoSeLlama; if (!pago() && vista !== 'semana') { vista = 'semana'; dia = hoy; } const m = mirar(), otra = n => () => { dia = C.vecino(m.dias, n); if (dia > hoy) dia = hoy; ver(); };
  $('fueVistas').replaceChildren(...['semana', 'mes', 'anio'].map(k => el('button', { type: 'button', 'aria-pressed': k === vista, 'aria-label': t('ver_' + k) + (k === 'semana' || pago() ? '' : `, ${t('completa')}`), onclick: () => { const f = () => { if (k !== vista) dia = hoy; vista = k; ver(); }; if (k === 'semana' || pago()) f(); else Pro.ofrecer(() => { if (pago()) f(); }, 'llevaFue'); } }, t('ver_' + k))));
  $('fueCual').replaceChildren(H.flecha('m14.5 5-7 7 7 7', t('anterior'), otra(-1), m.dias[0] <= C.primerDia(D.marcas, D.ajustes.empezo || hoy)), el('h3', { textContent: m.titulo }), H.flecha('m9.5 5 7 7-7 7', t('siguiente'), otra(1), m.dias.at(-1) >= hoy));
  $('fueDibujo').replaceChildren(...dibujo(m)); $('duelo').textContent = m.duelo; $('empates').textContent = m.empates;
  const lado = (x, q) => el('div', {}, el('span', { textContent: t(x) }), el('b', { textContent: q.nombre }), el('small', { textContent: q.dice })); $('firmes').replaceChildren(...(m.firme && m.evita ? [lado('firme', m.firme), lado('evita', m.evita)] : [])); $('firmes').hidden = !m.firme;
  if (!$('pro').open) { A.mudar($('fueEscena')); A.mostrar(m.gesto, true); N.lugar($('fueNube')); N.decir(m.frase); }
}
async function mandar() { // primero se la muestra: lleva nombres de hábitos, y así se manda sabiendo qué dice
  const b = $('fueMandar'); b.disabled = true; let archivo; try { archivo = await tarjeta(mirar()); } finally { b.disabled = false; } const url = URL.createObjectURL(archivo);
  H.abrir(t('fue'), [el('img', { className: 'tarjeta', src: url, alt: `${mirar().titulo}. ${mirar().duelo}` }), el('button', { type: 'button', className: 'boton', textContent: t('mandar'), onclick: async () => { if (await P.compartir(archivo) === false) nota(t('guardada')); } })], () => URL.revokeObjectURL(url), 'cerrar');
}
export function montar() {
  $('fue').querySelector('h1').textContent = t('fue'); $('fueMandar').lastElementChild.textContent = t('mandar'); $('fueMandar').onclick = mandar;
  addEventListener('resize', () => { if (innerWidth !== ancho && !$('fue').hidden) { ancho = innerWidth; ver(); } });
}
