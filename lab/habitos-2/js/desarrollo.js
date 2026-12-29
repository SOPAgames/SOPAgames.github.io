// SOLO PARA PROBAR: pasar los días y ver cada frase. Se saca entero poniendo DESARROLLO en false, en puente.js.
// Al adelantar se trabaja con una copia de los datos: lo de verdad no se toca. Los textos no van a la planilla porque no salen con la app.
import * as P from './puente.js';
import { $, el, fecha } from './util.js';
import { D, elegidos, marcar, guardarAjustes, pago } from './datos.js';
import * as C from './cuentas.js';
import * as F from './frases.js';
import * as H from './hojas.js';
function pasar(n, cumple) {
  if (!P.enPrueba) P.entrarEnPrueba(); const hoy = C.diaDe(P.ahora()); 
  if (cumple) { for (let i = 0; i < n; i++) { const d = C.mas(hoy, i); for (const h of elegidos()) if (C.toca(h, d) && C.marca(D.marcas, h.id, d) !== 0) marcar(h.id, d, 1); } guardarAjustes({ visto: C.mas(hoy, n - 1) }); }
  P.correrDias(n); location.reload();
}
export const avisoNoSuena = () => P.DESARROLLO ? el('p', { className: 'suave', textContent: 'En esta prueba la hora se guarda, pero el aviso no suena.' }) : null;
export function montar({ decir, apertura, cobrar, cambio }) { // lo que hace app.js con cada botón
  const b = $('prueba'); b.hidden = !P.DESARROLLO; if (!P.DESARROLLO) return; const boton = (x, f) => el('button', { type: 'button', onclick: f }, el('span', { textContent: x }));
  b.textContent = P.enPrueba ? 'Prueba: ' + fecha(C.diaDe(P.ahora()), { weekday: 'long', day: 'numeric', month: 'long' }) : 'Prueba';
  const llave = el('input', { type: 'checkbox', className: 'llave', onchange: () => { guardarAjustes({ pago: llave.checked ? 'unico' : null }); cambio(); H.cerrar(); } }), va = f => () => { H.cerrar(); f(); };
  b.onclick = () => { llave.checked = pago(); H.abrir('Prueba', [el('div', { className: 'grupo' }, el('label', { className: 'fila' }, el('span', { textContent: 'Versión completa' }), llave)), el('div', { className: 'grupo opciones' }, boton('Pantalla de apertura', va(apertura)), boton('Pantalla de pago', va(cobrar))), D.ajustes.empezo ? el('div', { className: 'grupo opciones' }, boton('Pasar al día siguiente', () => pasar(1)), boton('Faltar tres días y volver', () => pasar(4)), boton('Cumplir seis días y parar en el séptimo', () => pasar(6, true)), boton('Cumplir un mes y parar en el último día', () => pasar(29, true)), P.enPrueba ? boton('Volver al día de hoy', () => { P.correrDias(null); location.reload(); }) : null) : null,
    el('p', { className: 'suave', textContent: 'Los días adelantados van aparte: al volver a hoy, tus hábitos quedan como estaban.' }),
    D.ajustes.empezo ? el('div', { className: 'grupo opciones' }, ...F.todas().map(f => boton(`${f.id}. ${f.texto}`, () => { H.cerrar(); decir(f); }))) : null], null, 'cerrar'); };
}
