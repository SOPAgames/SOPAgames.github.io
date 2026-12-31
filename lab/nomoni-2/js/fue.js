// "Cómo nos fue": en qué se fue la plata de un mes, por categoría, y la tarjeta para mandar. Este mes y el anterior van gratis; los demás, en la completa.
import * as P from './puente.js';
import { D, pago, resumen, primerMes, MESES_GRATIS } from './datos.js';
import { $, el, t, nota, plata, nombreMes } from './util.js';
import { icono } from './iconos.js';
import * as A from './acompanante.js';
import * as An from './anotar.js';
import * as Ba from './barras.js';
import * as C from './cuentas.js';
import * as F from './frases.js';
import * as Fi from './fijos.js';
import * as H from './hojas.js';
import * as N from './nube.js';
import * as Pro from './pro.js';
import { tarjeta } from './tarjeta.js';
let cual = null, hoy = '', abierta = null, ancho = 0, cargar = () => {}; const dichas = new Map(); // dichas: la frase de cada mes queda quieta mientras no cambie lo que la motiva
export const irA = m => { cual = m; abierta = null; };
export function momentosDelCierre(m) { // terminó ese mes. Las que dependen de un dato salen solo si es cierto
  const a = resumen(m), b = resumen(C.masMes(m, -1)); return ['cierre', a.queda === null || a.queda >= 0 ? 'cierre:bien' : '', a.pagado && b.pagado > a.pagado && C.largoDe(m) < C.largoDe(C.masMes(m, -1)) ? 'cierre:menos' : ''].filter(Boolean);
}
function frase(m, r, cats) {
  const momentos = !r.pagado ? ['vacio'] : m < C.mesDe(hoy) ? momentosDelCierre(m) : cats.length ? ['anota:' + cats[0].cat] : ['tilda'], k = m + momentos; if (!dichas.has(k)) dichas.set(k, F.elegir(momentos)); return dichas.get(k); // el mes en curso se comenta por donde más se fue
}
function mirar() { // todo lo que se ve, ya contado: lo usan la pantalla y la tarjeta
  const r = resumen(cual), cats = C.porCategoria(D.meses.get(cual)?.g), f = frase(cual, r, cats), max = Math.max(1, r.fijos, ...cats.map(c => c.total)); return { mes: cual, r, cats, max, frase: D.ajustes.frases && f ? f.texto : '', gesto: f?.gesto || 'carrito' };
}
export function ver(h = hoy) {
  hoy = h; const este = C.mesDe(hoy); if (!cual || cual > este) cual = este; const libre = C.masMes(este, -MESES_GRATIS); if (!pago() && cual < libre) cual = libre;
  const m = mirar(), { r } = m, primero = primerMes(hoy), cambio = () => ver(), otro = n => () => { irA(C.masMes(cual, n)); ver(); }, cierra = !pago() && cual <= libre && cual > primero, antes = H.flecha('m14.5 5-7 7 7 7', t('antes'), cierra ? () => Pro.ofrecer(() => { if (pago()) otro(-1)(); }, 'proDiceMeses') : otro(-1), cual <= primero);
  if (cierra) antes.replaceChildren(Pro.candado()); $('fueCual').replaceChildren(antes, el('h3', { textContent: nombreMes(cual, true) }), H.flecha('m9.5 5 7 7-7 7', t('despues'), otro(1), cual >= este));
  $('fueMandar').hidden = !m.cats.length; $('fueTotal').replaceChildren(...(r.pagado ? [el('b', { textContent: plata(r.pagado) }), el('small', { textContent: r.queda === null ? t('pagadoTotal') : `${t('pagadoTotal')}. ${t(r.queda < 0 ? 'fueFaltaron' : r.faltaCobrar ? 'fueQuedarian' : 'fueQuedan', { p: plata(Math.abs(r.queda)) })}` })] : [el('small', { textContent: t('ultimosNada') })]));
  const w = Math.floor($('fueBarras').clientWidth) - 28, fila = (k, nombre, total, i, adentro) => { // cada una es un botón que abre lo suyo
    const lamina = el('i', { className: 'lamina', 'aria-hidden': 'true' }), li = el('li'), b = el('button', { type: 'button', 'aria-expanded': abierta === k, onclick: () => { abierta = abierta === k ? null : k; ver(); } }, icono(k), el('span', { textContent: nombre }), el('em', { textContent: plata(total) }), lamina); if (w > 60) { lamina.style.height = Ba.ALTO + 'px'; lamina.style.backgroundImage = Ba.animado(w, Ba.ALTO, (z, n) => Ba.barra(z, n, 0, 0, w, total / m.max, i * 7)); }
    li.append(b, abierta === k ? adentro() : ''); return li;
  };
  $('fueBarras').replaceChildren(...m.cats.map((c, i) => fila(c.cat, t('cat_' + c.cat), c.total, i, () => An.lista(C.ultimos(D.meses.get(cual).g.filter(g => g.c === c.cat)), hoy, cambio, true))), ...(r.lista.length ? [fila('fijo', t('fijos'), r.fijos, 11, () => Fi.agrupados(r.lista, cual, hoy, cambio))] : []));
  if (!$('pro').open) { cargar(cual); A.mudar($('fueEscena')); A.mostrar(m.gesto, true); N.lugar($('fueNube')); N.decir(m.frase); }
}
async function mandar() { // primero se la muestra, para saber qué se manda. Lleva las categorías y ningún monto
  const b = $('fueMandar'), m = mirar(); b.disabled = true; let archivo; try { archivo = await tarjeta(m); } finally { b.disabled = false; } const url = URL.createObjectURL(archivo);
  H.abrir(t('fue'), [el('img', { className: 'tarjeta', src: url, alt: `${nombreMes(cual, true)}. ${m.cats.map(c => t('cat_' + c.cat)).join(', ')}` }), el('p', { className: 'suave ayuda', textContent: t('sinMontos') }), el('button', { type: 'button', className: 'boton', textContent: t('mandar'), onclick: async () => { if (await P.compartir(archivo) === false) nota(t('guardada')); } })], () => URL.revokeObjectURL(url), 'cerrar');
}
export function montar(alMirar) { // alMirar: pone en el carrito lo que va en ese mes
  cargar = alMirar;   $('fue').querySelector('h1').textContent = t('fue'); $('fueMandar').lastElementChild.textContent = t('mandar'); $('fueMandar').onclick = mandar;
  addEventListener('resize', () => { if (innerWidth !== ancho && !$('fue').hidden) { ancho = innerWidth; ver(); } });
}
