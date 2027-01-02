// SOLO PARA PROBAR: pasar los días y ver cada frase. Se saca entero poniendo DESARROLLO en false, en puente.js.
// Al adelantar o llenar se trabaja con una copia de los datos: lo de verdad no se toca. Los textos no van a la planilla porque no salen con la app.
import * as P from './puente.js';
import { $, el, t, fecha } from './util.js';
import { D, HABITOS, HORAS, elegidos, guardarHabito, marcar, guardarAjustes, pago, INTENTOS, FRASES_PAGAS } from './datos.js';
import * as C from './cuentas.js';
import * as F from './frases.js';
import * as H from './hojas.js';
import * as I from './intentos.js';
import { segun } from './cortos.js';
const ABRE = 'nahprueba-abrir'; // qué hábito abrir después de recargar
function diaDos() { // los doce con ayer y anteayer hechos, y ninguna escena ganada: al marcar hoy sale. En gratis quedan los hábitos elegidos, y la primera que se marca es el regalo; en la completa, los doce
  if (!P.enPrueba) P.entrarEnPrueba(); const hoy = C.diaDe(P.ahora()), mios = elegidos().map(h => h.id).filter(id => INTENTOS.includes(id)), van = pago() || !mios.length ? INTENTOS : mios; for (const id of HABITOS) guardarHabito(id, van.includes(id) ? { activo: true, dias: [1, 1, 1, 1, 1, 1, 1] } : { activo: false });
  for (const d of [...D.marcas.keys()]) for (const id of INTENTOS) marcar(id, d, null); for (const id of INTENTOS) for (const n of [1, 2]) marcar(id, C.mas(hoy, -n), 1); guardarAjustes({ intentos: [], regalo: null, empezo: C.mas(hoy, -2), visto: hoy }); P.correrDias(0); location.reload();
}
function llenar(abre) { // cuatro meses inventados para atrás, con días flojos, días sin nada y algún salteado
  if (!P.enPrueba) P.entrarEnPrueba(); const hoy = C.diaDe(P.ahora()), azar = n => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
  for (let i = 1; i <= 120; i++) { const d = C.mas(hoy, -i), animo = azar(i); elegidos().forEach((h, j) => { if (!C.toca(h, d) || C.marca(D.marcas, h.id, d) !== undefined) return; const x = azar(i * 7 + j * 31); if (animo > .12 && x < .72 - j * .06) marcar(h.id, d, 1); else if (x > .93) marcar(h.id, d, 0); }); }
  guardarAjustes({ empezo: C.mas(hoy, -120) }); if (abre) sessionStorage.setItem(ABRE, abre); P.correrDias(0); location.reload();
}
function pasar(n, cumple) {
  if (!P.enPrueba) P.entrarEnPrueba(); const hoy = C.diaDe(P.ahora()); 
  if (cumple) { for (let i = 0; i < n; i++) { const d = C.mas(hoy, i); for (const h of elegidos()) if (C.toca(h, d) && C.marca(D.marcas, h.id, d) !== 0) marcar(h.id, d, 1); } guardarAjustes({ visto: C.mas(hoy, n - 1) }); }
  P.correrDias(n); location.reload();
}
function dejarEn(n) { // los elegidos, a uno de llegar a n: al marcar el primero de hoy sale el trofeo
  if (!P.enPrueba) P.entrarEnPrueba(); const hoy = C.diaDe(P.ahora()), l = elegidos(); for (const d of [...D.marcas.keys()]) for (const h of l) marcar(h.id, d, null); for (let i = 1; i < n; i++) for (const h of l) marcar(h.id, C.mas(hoy, -i), 1);
  guardarAjustes({ empezo: C.mas(hoy, -n), visto: hoy, intentos: [...INTENTOS], regalo: D.ajustes.regalo || l.find(h => INTENTOS.includes(h.id))?.id || null }); P.correrDias(0); location.reload();
}
const MOMENTOS = [['La telaraña, al volver después de varios días', '16', 'm-telarana'], ['El trofeo de los 30 días', 't30', 'm-trofeo'], ['El trofeo de los 100 días', 't100', 'm-trofeo'], ['El trofeo del año', 't365', 'm-trofeo'], ['La caja, al marcar el hábito libre', 'n64', 'm-caja']];
let numero = 1;
function recorrer(decir) { // queda abajo, sobre las pestañas, para ir leyéndolas en su lugar y anotar el número de las que no van
  const l = F.nuevas(), caja = el('div', { id: 'recorrer' }), ir = n => { numero = Math.min(l.length, Math.max(1, n || numero)); const f = l[numero - 1]; cual.value = numero; donde.textContent = f.donde + (FRASES_PAGAS.includes(f.id) ? ' (completa)' : ''); decir(f); }, boton = (x, dice, f) => el('button', { type: 'button', textContent: x, 'aria-label': dice, onclick: f });
  const cual = el('input', { type: 'text', inputMode: 'numeric', 'aria-label': 'Número de frase', onchange: () => { ir(parseInt(cual.value, 10)); cual.blur(); }, onfocus: () => cual.select() }), donde = el('small', {});
  $('recorrer')?.remove(); caja.append(boton('‹', 'Anterior', () => ir(numero - 1)), el('div', {}, el('p', {}, cual, ' de ' + l.length), donde), boton('›', 'Siguiente', () => ir(numero + 1)), boton('×', 'Cerrar', () => caja.remove())); document.body.append(caja); $('irHoy').click(); ir(numero);
}
export const avisoNoSuena = x => P.DESARROLLO ? el('p', { className: 'suave', textContent: `En esta prueba no suena. Diría: “${x}”` }) : null;
export const noSuena = () => P.DESARROLLO ? ' En esta prueba no suena.' : '';
export function montar({ decir, oferta, apertura, cobrar, cambio, abrir }) { // lo que hace app.js con cada botón
  const b = $('prueba'); b.hidden = !P.DESARROLLO; if (!P.DESARROLLO) return; const boton = (x, f) => el('button', { type: 'button', onclick: f }, el('span', { textContent: x }));
  b.textContent = P.enPrueba ? 'Prueba: ' + fecha(C.diaDe(P.ahora()), { weekday: 'long', day: 'numeric', month: 'long' }) : 'Prueba';
  const id = sessionStorage.getItem(ABRE); if (id) { sessionStorage.removeItem(ABRE); abrir(id); }
  const llave = el('input', { type: 'checkbox', className: 'llave', onchange: () => { guardarAjustes({ pago: llave.checked ? 'unico' : null }); cambio(); H.cerrar(); } }), va = f => () => { H.cerrar(); f(); };
  b.onclick = () => { llave.checked = pago(); H.abrir('Prueba', [el('div', { className: 'grupo' }, el('label', { className: 'fila' }, el('span', { textContent: 'Versión completa' }), llave)), D.ajustes.empezo ? el('div', { className: 'grupo opciones' }, boton(pago() ? 'Marcar el tercer día, y que salga la escena' : 'Marcar el tercer día: la primera escena, de regalo', diaDos)) : null, el('div', { className: 'grupo opciones' }, boton('Pantalla de apertura', va(apertura)), boton('Pantalla de pago', va(cobrar))), el('div', { className: 'grupo opciones' }, ...MOMENTOS.map(([x, id, g]) => boton(x, va(() => decir(F.todas().find(f => f.id === id), segun(g)))))), el('div', { className: 'grupo opciones' }, ...INTENTOS.map(id => boton(`Nahabit intenta ${id}`, va(() => I.ver(id)))), ...INTENTOS.map(id => boton(`En gratis, si no es la de regalo: cómo se asoma ${id}`, va(() => { if (pago()) { guardarAjustes({ pago: null }); cambio(); } I.asomar(id); })))), D.ajustes.empezo ? el('div', { className: 'grupo opciones' }, ...[30, 100, 365].map(n => boton(`Quedar a un día de los ${n}: al marcar, el trofeo`, () => dejarEn(n))), boton('Abrir un hábito con cuatro meses de historia', () => llenar(elegidos()[0]?.id)), boton('La oferta de Recordármelo, debajo del primer hábito', va(oferta)), boton('Textos de Recordármelo', () => H.abrir('Recordármelo', [el('ul', { className: 'grupo textos' }, ...HABITOS.map(x => el('li', {}, el('small', { textContent: HORAS[x] }), el('span', { textContent: t('avisa_' + x) }))))], null, 'cerrar'))) : null, D.ajustes.empezo ? el('div', { className: 'grupo opciones' }, boton('Pasar al día siguiente', () => pasar(1)), boton('Faltar tres días y volver, con la telaraña', () => pasar(4)), boton('Pasar una semana sin marcar nada', () => pasar(7)), boton('Cumplir dos días y parar en el tercero', () => pasar(2, true)), boton('Cumplir seis días y parar en el séptimo', () => pasar(6, true)), boton('Cumplir un mes y parar en el último día', () => pasar(29, true)), boton('Llenar cuatro meses de ejemplo', () => llenar()), P.enPrueba ? boton('Volver al día de hoy', () => { P.correrDias(null); location.reload(); }) : null) : null,
    el('p', { className: 'suave', textContent: 'Los días adelantados y los de ejemplo van aparte: al volver a hoy, tus hábitos quedan como estaban.' }),
    D.ajustes.empezo ? el('div', { className: 'grupo opciones' }, boton('Recorrer las 113 frases nuevas, por número', va(() => recorrer(decir))), ...F.todas().filter(f => f.id[0] !== 'n').map(f => boton(`${f.id}. ${f.texto}`, () => { H.cerrar(); decir(f); }))) : null], null, 'cerrar'); };
}
