// SOLO PARA PROBAR: tiempo rápido y saltar a cada situación. Se saca entero poniendo DESARROLLO en false, en puente.js.
// Al saltar se pasa al tiempo rápido, que guarda aparte: nada de esto llega a Tu tiempo. Los textos no van a la planilla porque no salen con la app.
import * as P from './puente.js';
import { $, el } from './util.js';
import { SUENOS } from './suenos.js';
const ira = (rapido, salta) => { const u = new URL(location); u.searchParams[rapido ? 'set' : 'delete']('rapido', ''); u.searchParams[salta ? 'set' : 'delete']('salta', salta); if (rapido && !P.rapido) P.copiarARapido(); location.href = u; };
const LUGARES = [['abre', 'Sin arrancar'], ['arranca', 'Arranca y duerme'], ['pausa', 'Pausa'], ['corta', 'Cortó antes'], ['termina', 'Terminó'], ['descanso', 'Descanso corto'], ...SUENOS.map(s => ['sueno-' + s, 'Descanso largo: ' + s]), ['bienvenida', 'Bienvenida']];
export function montar(abrirHoja, cerrar, saltar) {
  const b = $('prueba'); b.hidden = !P.DESARROLLO; if (!P.DESARROLLO) return;
  b.textContent = P.rapido ? 'Prueba: tiempo rápido' : 'Prueba'; const va = x => { if (!P.rapido) return ira(true, x); cerrar(); saltar(x); };
  b.onclick = () => abrirHoja('Prueba', [el('button', { type: 'button', className: 'boton', textContent: P.rapido ? 'Volver al tiempo normal' : 'Tiempo rápido', onclick: () => ira(!P.rapido) }), el('p', { className: 'suave', textContent: 'Rápido: 25 minutos pasan en 25 segundos, y los descansos en 30. No se anota en Tu tiempo.' }),
    el('p', { className: 'suave', textContent: `Reducir movimiento, en este teléfono: ${matchMedia('(prefers-reduced-motion: reduce)').matches ? 'activado' : 'desactivado'}` }),
    el('div', { className: 'grupo opciones' }, ...LUGARES.map(([k, x]) => el('button', { type: 'button', onclick: () => va(k) }, el('span', { textContent: x }))))], null, 'cerrar');
  const x = new URLSearchParams(location.search).get('salta'); if (x && P.rapido) { const u = new URL(location); u.searchParams.delete('salta'); history.replaceState(null, '', u); saltar(x); }
}
