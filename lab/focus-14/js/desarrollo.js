// SOLO PARA PROBAR: tiempo rápido y saltar a cada situación. Se saca entero poniendo DESARROLLO en false, en puente.js.
// Al saltar se pasa al tiempo rápido, que guarda aparte: nada de esto llega a Tu tiempo. Los textos no van a la planilla porque no salen con la app.
import * as P from './puente.js';
import { $, el } from './util.js';
import { SUENOS } from './suenos.js';
import * as S from './sonidos.js';
import { guardarAjustes, pago, SUENO_LIBRE } from './datos.js';
const ira = (rapido, salta) => { const u = new URL(location); u.searchParams[rapido ? 'set' : 'delete']('rapido', ''); u.searchParams[salta ? 'set' : 'delete']('salta', salta); if (rapido && !P.rapido) P.copiarARapido(); location.href = u; };
const LUGARES = [['abre', 'Sin arrancar'], ['arranca:duerme', 'Arranca: se tapa'], ['arranca:antifaz', 'Arranca: se baja el antifaz'], ['arranca:cae', 'Arranca: bosteza y cae redondo'], ['pausa', 'Pausa'], ['corta', 'Cortó antes'], ['termina:contento:duerme', 'Termina: se despierta, tapado'], ['termina:contento:antifaz', 'Termina: se despierta, con antifaz'], ['termina:contento:cae', 'Termina: se levanta de la almohada'], ['termina:cama', 'Termina: se cae de la cama'], ['termina:sobresalto:cae', 'Termina: sigue de largo, en la almohada'], ['termina:sobresalto:duerme', 'Termina: sigue de largo, tapado'],
  ['descanso:cafe', 'Descanso: toma café'], ['descanso:estira', 'Descanso: se estira'], ['descanso:riega', 'Descanso: riega la planta'], ...SUENOS.map(s => ['sueno:' + s, 'Descanso largo: ' + s]), ['mandar', 'Compartir la frase del día'], ['pro', 'Pop up de suscripción'], ['bienvenida', 'Bienvenida']];
export function montar(H, saltar, alCambiarPago) {
  const b = $('prueba'); b.hidden = !P.DESARROLLO; if (!P.DESARROLLO) return;
  b.textContent = P.rapido ? 'Prueba: tiempo rápido' : 'Prueba'; const va = x => { if (!P.rapido) return ira(true, x); H.cerrar(); saltar(x); }, dice = x => el('p', { className: 'suave', textContent: x });
  const llave = el('input', { type: 'checkbox', className: 'llave', onchange: () => { guardarAjustes({ pago: llave.checked ? 'unico' : null }); alCambiarPago(); } });
  b.onclick = () => { llave.checked = pago(); H.abrir('Prueba', [el('button', { type: 'button', className: 'boton', textContent: P.rapido ? 'Volver al tiempo normal' : 'Tiempo rápido', onclick: () => ira(!P.rapido) }), dice('Rápido: 25 minutos pasan en 25 segundos, y los descansos en 30. No se anota en Tu tiempo.'),
    el('div', { className: 'grupo' }, el('label', { className: 'fila' }, el('span', { textContent: 'Versión completa' }), llave)), el('div', { className: 'grupo opciones' }, ...LUGARES.filter(([k]) => pago() || !k.startsWith('sueno:') || k === 'sueno:' + SUENO_LIBRE).map(([k, x]) => el('button', { type: 'button', onclick: () => va(k) }, el('span', { textContent: x })))),
    el('div', { className: 'grupo opciones' }, ...[['fin-tarea', 'Campana: fin de tarea'], ['fin-descanso', 'Campana: fin de descanso'], ['boton', 'Toque: botón'], ['despierta', 'Toque: despertarlo']].map(([k, x]) => el('button', { type: 'button', onclick: () => { S.preparar(); if (k.startsWith('fin')) S.campana(k); else S.toque(k); } }, el('span', { textContent: x })))),
    dice(`Reducir movimiento, en este teléfono: ${matchMedia('(prefers-reduced-motion: reduce)').matches ? 'activado' : 'desactivado'}`)], null, 'cerrar'); };
  const x = new URLSearchParams(location.search).get('salta'); if (x && P.rapido) { const u = new URL(location); u.searchParams.delete('salta'); history.replaceState(null, '', u); saltar(x); }
}
