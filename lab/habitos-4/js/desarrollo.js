// SOLO PARA PROBAR: pasar los días y ver cada frase. Se saca entero poniendo DESARROLLO en false, en puente.js.
// Al adelantar o llenar se trabaja con una copia de los datos: lo de verdad no se toca. Los textos no van a la planilla porque no salen con la app.
import * as P from './puente.js';
import { $, el, fecha } from './util.js';
import { D, elegidos, marcar, guardarAjustes, pago, INTENTOS, FRASES_PAGAS } from './datos.js';
import * as C from './cuentas.js';
import * as F from './frases.js';
import * as H from './hojas.js';
import * as I from './intentos.js';
function llenar() { // cuatro meses inventados para atrás, con días flojos, días sin nada y algún salteado
  if (!P.enPrueba) P.entrarEnPrueba(); const hoy = C.diaDe(P.ahora()), azar = n => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
  for (let i = 1; i <= 120; i++) { const d = C.mas(hoy, -i), animo = azar(i); elegidos().forEach((h, j) => { if (!C.toca(h, d) || C.marca(D.marcas, h.id, d) !== undefined) return; const x = azar(i * 7 + j * 31); if (animo > .12 && x < .72 - j * .06) marcar(h.id, d, 1); else if (x > .93) marcar(h.id, d, 0); }); }
  guardarAjustes({ empezo: C.mas(hoy, -120) }); P.correrDias(0); location.reload();
}
function pasar(n, cumple) {
  if (!P.enPrueba) P.entrarEnPrueba(); const hoy = C.diaDe(P.ahora()); 
  if (cumple) { for (let i = 0; i < n; i++) { const d = C.mas(hoy, i); for (const h of elegidos()) if (C.toca(h, d) && C.marca(D.marcas, h.id, d) !== 0) marcar(h.id, d, 1); } guardarAjustes({ visto: C.mas(hoy, n - 1) }); }
  P.correrDias(n); location.reload();
}
let numero = 1;
function recorrer(decir) { // queda abajo, sobre las pestañas, para ir leyéndolas en su lugar y anotar el número de las que no van
  const l = F.nuevas(), caja = el('div', { id: 'recorrer' }), ir = n => { numero = Math.min(l.length, Math.max(1, n || numero)); const f = l[numero - 1]; cual.value = numero; donde.textContent = f.donde + (FRASES_PAGAS.includes(f.id) ? ' (completa)' : ''); decir(f); }, boton = (x, dice, f) => el('button', { type: 'button', textContent: x, 'aria-label': dice, onclick: f });
  const cual = el('input', { type: 'text', inputMode: 'numeric', 'aria-label': 'Número de frase', onchange: () => { ir(parseInt(cual.value, 10)); cual.blur(); }, onfocus: () => cual.select() }), donde = el('small', {});
  $('recorrer')?.remove(); caja.append(boton('‹', 'Anterior', () => ir(numero - 1)), el('div', {}, el('p', {}, cual, ' de ' + l.length), donde), boton('›', 'Siguiente', () => ir(numero + 1)), boton('×', 'Cerrar', () => caja.remove())); document.body.append(caja); $('irHoy').click(); ir(numero);
}
export const avisoNoSuena = () => P.DESARROLLO ? el('p', { className: 'suave', textContent: 'En esta prueba la hora se guarda, pero el aviso no suena.' }) : null;
export function montar({ decir, apertura, cobrar, cambio }) { // lo que hace app.js con cada botón
  const b = $('prueba'); b.hidden = !P.DESARROLLO; if (!P.DESARROLLO) return; const boton = (x, f) => el('button', { type: 'button', onclick: f }, el('span', { textContent: x }));
  b.textContent = P.enPrueba ? 'Prueba: ' + fecha(C.diaDe(P.ahora()), { weekday: 'long', day: 'numeric', month: 'long' }) : 'Prueba';
  const llave = el('input', { type: 'checkbox', className: 'llave', onchange: () => { guardarAjustes({ pago: llave.checked ? 'unico' : null }); cambio(); H.cerrar(); } }), va = f => () => { H.cerrar(); f(); };
  b.onclick = () => { llave.checked = pago(); H.abrir('Prueba', [el('div', { className: 'grupo' }, el('label', { className: 'fila' }, el('span', { textContent: 'Versión completa' }), llave)), el('div', { className: 'grupo opciones' }, boton('Pantalla de apertura', va(apertura)), boton('Pantalla de pago', va(cobrar))), el('div', { className: 'grupo opciones' }, ...INTENTOS.map(id => boton('Él intenta ' + id, va(() => I.ver(id))))), D.ajustes.empezo ? el('div', { className: 'grupo opciones' }, boton('Pasar al día siguiente', () => pasar(1)), boton('Faltar tres días y volver', () => pasar(4)), boton('Pasar una semana sin marcar nada', () => pasar(7)), boton('Cumplir dos días y parar en el tercero', () => pasar(2, true)), boton('Cumplir seis días y parar en el séptimo', () => pasar(6, true)), boton('Cumplir un mes y parar en el último día', () => pasar(29, true)), boton('Llenar cuatro meses de ejemplo', llenar), P.enPrueba ? boton('Volver al día de hoy', () => { P.correrDias(null); location.reload(); }) : null) : null,
    el('p', { className: 'suave', textContent: 'Los días adelantados y los de ejemplo van aparte: al volver a hoy, tus hábitos quedan como estaban.' }),
    D.ajustes.empezo ? el('div', { className: 'grupo opciones' }, boton('Recorrer las 113 frases nuevas, por número', va(() => recorrer(decir))), ...F.todas().filter(f => f.id[0] !== 'n').map(f => boton(`${f.id}. ${f.texto}`, () => { H.cerrar(); decir(f); }))) : null], null, 'cerrar'); };
}
