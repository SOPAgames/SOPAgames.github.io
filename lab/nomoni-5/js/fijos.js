// Los fijos: la pestaña, la lista para elegirlos la primera vez, y la hoja de cada uno. Cada mes vuelven a aparecer, y ninguno se da por pagado sin su tic.
import { D, CLASES, FIJOS_GRATIS, vigentes, lleno, pago, guardarFijo, sacarFijo, tildar, destildar, resumen, delMes } from './datos.js';
import { $, el, t, plata, corta, nota } from './util.js';
import { TILDE } from './iconos.js';
import { monto } from './teclado.js';
import * as C from './cuentas.js';
import * as H from './hojas.js';
import * as Pro from './pro.js';
let alTildar = () => {}, alSacar = () => {}; export const montar = f => { ({ alTildar, alSacar } = f); };

// ---------- un renglón: el círculo lo tilda, y el resto abre algo ----------
export function vence(x, hoy) { const e = x.tipo === 'ingreso'; if (x.pago) return t(e ? 'cobradoEl' : 'pagadoEl', { f: corta(x.pago) }); return x.dia === hoy ? t(e ? 'entraHoy' : 'venceHoy') : t(x.dia < hoy ? 'eraEl' : e ? 'entraEl' : 'venceEl', { f: corta(x.dia) }); }
export function renglon(x, mes, hoy, cambio, abrir) {
  const tic = el('button', { type: 'button', className: 'tic', 'aria-pressed': !!x.pago, 'aria-label': t(x.tipo === 'ingreso' ? 'tildarCobro' : 'tildarPago', { n: x.nombre }) }), li = el('li', { className: 'fijo' + (x.pago ? ' hecho' : '') });
  tic.innerHTML = TILDE; tic.onclick = () => {
    if (x.pago) { destildar(x.id, mes); return cambio(); } li.classList.add('hecho'); tic.disabled = true; pagar(x, mes, hoy, x.monto, cambio); // el tic se llega a ver antes de que el renglón se vaya
  };
  li.append(tic, el('button', { type: 'button', className: 'datos', 'aria-label': `${x.nombre}, ${plata(x.monto)}, ${vence(x, hoy)}`, onclick: abrir || (() => otroMonto(x, mes, hoy, cambio)) }, el('span', {}, el('b', { textContent: x.nombre }), el('small', { textContent: vence(x, hoy) })), el('em', { textContent: (x.tipo === 'ingreso' ? '+' : '') + plata(x.monto) }))); return li;
}
export const agrupados = (l, mes, hoy, cambio) => el('ul', { className: 'renglones' }, ...[['entra', 'ingreso'], ['sale', 'gasto']].flatMap(([k, tipo]) => { const van = l.filter(x => x.tipo === tipo); return van.length ? [el('li', { className: 'rotulo' }, el('h3', { textContent: t(k) })), ...van.map(x => renglon(x, mes, hoy, cambio))] : []; }));
function pagar(x, mes, hoy, n, cambio) {
  tildar(x, mes, C.mesDe(hoy) === mes ? hoy : x.dia, n); const larga = C.mesDe(hoy) === mes && alTildar(x); // si toca una animación larga, el aviso con Deshacer sale después
  const aviso = () => nota(t(x.tipo === 'ingreso' ? 'cobrado' : 'pagado1', { n: x.nombre, p: plata(n) }), t('deshacer'), () => { destildar(x.id, mes); cambio(); });
  setTimeout(() => { cambio(); if (larga) setTimeout(() => larga(aviso), 500); else aviso(); }, 420);
}
function otroMonto(x, mes, hoy, cambio) { // vino con otro monto: vale solo para ese mes
  const m = monto(x.monto); H.abrir(x.nombre, [el('p', { className: 'suave ayuda', textContent: t('soloEsteMes') }), el('div', { className: 'cuanto' }, m.numero), m.teclas, el('button', { type: 'button', className: 'boton', textContent: t(x.tipo === 'ingreso' ? 'marcarCobrado' : 'marcarPagado'), onclick: () => { if (!m.valor()) return m.falta(); H.cerrar(); pagar(x, mes, hoy, m.valor(), cambio); } })], null, 'cerrar', 'alta');
}

// ---------- la pestaña ----------
export function ver(hoy, cambio) {
  const mes = C.mesDe(hoy), l = C.fijosDe(D.fijos, D.meses.get(mes), mes, pago() ? Infinity : FIJOS_GRATIS), r = resumen(mes), lugar = $('fijos'), van = tipo => l.filter(x => x.tipo === tipo);
  const grupo = (k, x, total) => x.length ? [el('div', { className: 'titulo' }, el('h2', { textContent: t(k) }), el('em', { textContent: plata(total) })), el('ul', { className: 'renglones' }, ...x.map(y => { const f = D.fijos.find(z => z.id === y.id); return y.cerrado && !y.pago ? cerrado(y, cambio) : renglon(y, mes, hoy, cambio, f && !f.sacado ? () => hoja(f, {}, hoy, cambio) : () => {}); }))] : [];
  const quedan = Math.max(0, FIJOS_GRATIS - vigentes(mes).filter(f => f.tipo === 'gasto').length);
  lugar.replaceChildren(el('h1', { textContent: t('fijos') }), l.length ? '' : el('p', { className: 'suave ayuda', textContent: t('fijosNada') }), ...grupo('entra', van('ingreso'), r.entra), ...grupo('sale', van('gasto'), r.fijos + r.pendiente), el('button', { type: 'button', className: 'boton', textContent: t('sumarFijo'), onclick: () => sumar(hoy, cambio) }), pago() || !l.length ? '' : el('p', { className: 'suave ayuda', textContent: quedan === 0 ? t('gratisLleno', { n: FIJOS_GRATIS }) : t(quedan === 1 ? 'gratisQueda' : 'gratisQuedan', { n: quedan }) }));
}
const cerrado = (y, cambio) => el('li', { className: 'fijo cerrada' }, el('button', { type: 'button', className: 'datos', onclick: () => Pro.ofrecer(cambio) }, Pro.candado(), el('span', {}, el('b', { textContent: y.nombre }), el('small', { textContent: t('noSuma') })), el('em', { textContent: plata(y.monto) })));
const OTROS = { alquiler: 1, luz: 10, agua: 10, internet: 10, telefono: 10, suscripcion: 5, gimnasio: 5, seguro: 10, sueldo: 1, otro: 10 }; // qué día propone; se cambia en la hoja
function opciones(hoy, elige) { // los que se ofrecen: los comunes que todavía no cargó, y uno libre de cada lado
  const mes = C.mesDe(hoy), hay = new Set(vigentes(mes).map(f => f.clase)), una = (tipo, clase) => { const no = tipo === 'gasto' && lleno(mes), b = el('button', { type: 'button', className: 'fila' + (no ? ' cerrada' : ''), onclick: () => elige({ tipo, clase }, no) }, el('span', { textContent: t(clase === 'otro' ? tipo === 'gasto' ? 'otroGasto' : 'otroIngreso' : 'fijo_' + clase) }), no ? Pro.candado() : el('i', { className: 'mas', 'aria-hidden': 'true', textContent: '+' })); return b; };
  return [el('h2', { textContent: t('entra') }), el('div', { className: 'grupo' }, hay.has('sueldo') ? null : una('ingreso', 'sueldo'), una('ingreso', 'otro')), el('h2', { textContent: t('sale') }), el('div', { className: 'grupo' }, ...CLASES.filter(c => c === 'suscripcion' || !hay.has(c)).map(c => una('gasto', c)), una('gasto', 'otro'))]; // primero lo que entra: sin el sueldo no hay cuánto queda
}
function sumar(hoy, cambio) { H.abrir(t('sumarFijo'), opciones(hoy, (x, no) => no ? (H.cerrar(), Pro.ofrecer(() => { cambio(); if (pago()) sumar(hoy, cambio); })) : hoja(null, x, hoy, cambio)), null, 'cerrar'); }

// ---------- la hoja de uno: monto, nombre y día ----------
export function hoja(f, x, hoy, cambio) {
  const mes = C.mesDe(hoy), clase = f?.clase || x.clase, tipo = f?.tipo || x.tipo, libre = clase === 'otro', m = monto(f?.monto || 0), nombre = el('input', { type: 'text', value: f?.nombre || (libre ? '' : t('fijo_' + clase)), placeholder: t(tipo === 'gasto' ? 'otroGasto' : 'otroIngreso'), maxLength: 24, enterKeyHint: 'done', autocomplete: 'off', onkeydown: k => { if (k.key === 'Enter') nombre.blur(); } });
  const dia = el('select', {}, ...Array.from({ length: 31 }, (_, i) => el('option', { value: i + 1, textContent: t('elDia', { n: i + 1 }) }))); dia.value = f?.dia || OTROS[clase] || 1; const fila = (k, c) => el('label', { className: 'fila' }, el('span', { textContent: t(k) }), c);
  const guardar = () => { if (!m.valor()) return m.falta(); guardarFijo(f, { tipo, clase, nombre: nombre.value.trim() || nombre.placeholder, monto: m.valor(), dia: +dia.value }, mes); H.cerrar(); cambio(); };
  const sacar = f && el('button', { type: 'button', className: 'enlace peligro', textContent: t('sacarFijo'), onclick: () => { const vuelve = sacarFijo(f, mes); H.cerrar(); alSacar(f); cambio(); nota(t('sacado', { n: f.nombre }), t('deshacer'), () => { vuelve(); cambio(); }); } });
  H.abrir(f?.nombre || t(libre ? tipo === 'gasto' ? 'otroGasto' : 'otroIngreso' : 'fijo_' + clase), [el('div', { className: 'cuanto' }, m.numero), el('div', { className: 'grupo' }, fila('nombre', nombre), fila(tipo === 'gasto' ? 'diaVence' : 'diaEntra', dia)), m.teclas, el('button', { type: 'button', className: 'boton', textContent: t('guardar'), onclick: guardar }), sacar], null, 'cerrar', 'alta');
}

// ---------- la primera vez ----------
export function elegir(hoy, seguir) {
  const mes = C.mesDe(hoy), otra = () => elegir(hoy, seguir), mios = C.primeroEntra(vigentes(mes)), lugar = $('elegir');
  lugar.replaceChildren(el('h1', { textContent: t('elegiFijos') }), el('p', { className: 'suave', textContent: t(pago() ? 'elegiAyudaPaga' : 'elegiAyuda', { n: FIJOS_GRATIS }) }),
    mios.length ? el('div', { className: 'grupo elegidos' }, ...mios.map(f => el('button', { type: 'button', className: 'fila', onclick: () => hoja(f, {}, hoy, otra) }, el('span', { textContent: f.nombre }), el('em', { textContent: (f.tipo === 'ingreso' ? '+' : '') + plata(f.monto) })))) : '',
    ...opciones(hoy, (x, no) => no ? Pro.ofrecer(otra) : hoja(null, x, hoy, otra)));
  $('empezar').textContent = t(mios.length ? 'empezar' : 'saltear'); $('empezar').onclick = seguir; $('pie').hidden = false;
}
