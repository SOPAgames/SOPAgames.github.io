// SOLO PARA PROBAR: pasar los días y los meses, y ver cada frase. Se saca entero poniendo DESARROLLO en false, en puente.js.
// Al adelantar o llenar se trabaja con una copia de los datos: lo de verdad no se toca. Los textos no van a la planilla porque no salen con la app.
import * as P from './puente.js';
import { $, el, t, fecha } from './util.js';
import { D, CATEGORIAS, anotar, tildar, guardarFijo, vigentes, guardarAjustes, pago, delMes } from './datos.js';
import * as C from './cuentas.js';
import * as F from './frases.js';
import * as H from './hojas.js';
function llenar(hoy) { // cuatro meses inventados para atrás. El azar es siempre el mismo
  if (!P.enPrueba) P.entrarEnPrueba(); const azar = n => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); }, este = C.mesDe(hoy), PRECIO = { super: 1400, afuera: 700, transporte: 120, casa: 900, compras: 1500, diversion: 600, salud: 450, familia: 800, regalos: 950, otros: 200 }, VAN = [0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 4, 5, 6, 7, 8, 9];
  if (!vigentes(este).length) for (const [tipo, clase, nombre, monto, dia] of [['ingreso', 'sueldo', t('fijo_sueldo'), 68000, 1], ['gasto', 'alquiler', t('fijo_alquiler'), 22000, 5], ['gasto', 'luz', t('fijo_luz'), 2350, 12], ['gasto', 'internet', t('fijo_internet'), 1690, 28]]) guardarFijo(null, { tipo, clase, nombre, monto: monto * 100, dia }, este);
  for (const f of D.fijos) if (f.desde === este) f.desde = C.masMes(este, -4); guardarFijo(D.fijos[0], {}, este);
  for (let i = 0; i <= 125; i++) { const d = C.mas(hoy, -i); if (azar(i) < .25) continue; for (let j = 0; j < (azar(i + 500) > .7 ? 2 : 1); j++) { const c = CATEGORIAS[VAN[Math.floor(azar(i * 7 + j * 31) * VAN.length)]]; anotar({ m: Math.round(PRECIO[c] * (.5 + azar(i * 3 + j)) * 100 / 500) * 500, c, d }); } }
  for (let k = 1; k <= 4; k++) { const m = C.masMes(este, -k); for (const x of C.fijosDe(D.fijos, delMes(m), m)) tildar(x, m, x.dia); }
  guardarAjustes({ empezo: C.masMes(este, -4) + '-01', visto: hoy }); P.correrDias(0); location.reload();
}
const pasar = n => { if (!P.enPrueba) P.entrarEnPrueba(); P.correrDias(n); location.reload(); };
const LARGAS = { puerta: 'La puerta giratoria (al tildar el sueldo)', eco: 'El eco y la polilla (todos los fijos pagos)', ropa: 'Ropa (cierre: Compras)', mascota: 'Mascota (cierre: Familia y mascotas)', delivery: 'Delivery (cierre: Comer afuera)', super: 'Súper (cierre)', transporte: 'Transporte (cierre)', casa: 'Casa (cierre)', diversion: 'Diversión (cierre)', salud: 'Salud y cuidado (cierre)', regalos: 'Regalos (cierre)', otros: 'Otros (cierre)' }, CORTAS = { alcancia: 'La alcancía', avioncito: 'El avioncito', esconde: 'El sobre', precio: 'La etiqueta', bolsaEnorme: 'La bolsa enorme', ticket: 'El ticket', baile: 'El baile', calculadora: 'La calculadora' };
export function montar({ decir, apertura, cobrar, cambio, larga }) { // lo que hace app.js con cada botón
  const b = $('prueba'); b.hidden = !P.DESARROLLO; if (!P.DESARROLLO) return; const boton = (x, f) => el('button', { type: 'button', onclick: f }, el('span', { textContent: x })), hoy = C.diaDe(P.ahora());
  b.textContent = P.enPrueba ? 'Prueba: ' + fecha(hoy, { weekday: 'long', day: 'numeric', month: 'long' }) : 'Prueba';
  const llave = el('input', { type: 'checkbox', className: 'llave', onchange: () => { guardarAjustes({ pago: llave.checked ? 'unico' : null }); cambio(); H.cerrar(); } }), va = f => () => { H.cerrar(); f(); };
  b.onclick = () => { llave.checked = pago(); H.abrir('Prueba', [el('div', { className: 'grupo' }, el('label', { className: 'fila' }, el('span', { textContent: 'Versión completa' }), llave)), el('div', { className: 'grupo opciones' }, boton('Pantalla de apertura', va(apertura)), boton('Pantalla de pago', va(cobrar))),
    D.ajustes.empezo ? el('div', { className: 'grupo opciones' }, boton('Pasar al día siguiente', () => pasar(1)), boton('Pasar diez días', () => pasar(10)), boton('Pasar al mes que viene', () => pasar(C.entre(hoy, C.masMes(C.mesDe(hoy), 1) + '-01'))), boton('Faltar cinco días y volver', () => pasar(5)), boton('Llenar cuatro meses de ejemplo', () => llenar(hoy)), boton('Volver a ganar la primera escena, la de regalo', () => { guardarAjustes({ largas: {}, regalo: null }); H.cerrar(); }), P.enPrueba ? boton('Volver al día de hoy', () => { P.correrDias(null); location.reload(); }) : null) : null,
    el('p', { className: 'suave ayuda', textContent: 'Los días adelantados y los de ejemplo van aparte: al volver a hoy, tus gastos quedan como estaban.' }),
    el('h2', { textContent: 'Animaciones largas' }), el('div', { className: 'grupo opciones' }, ...Object.entries(LARGAS).map(([id, x]) => boton(x, va(() => larga(id))))),
    ...(D.ajustes.empezo ? [el('h2', { textContent: 'Animaciones cortas' }), el('div', { className: 'grupo opciones' }, ...Object.entries(CORTAS).map(([id, x]) => boton(x, va(() => decir(F.todas().find(f => f.gesto === id)))))), el('h2', { textContent: 'Frases' })] : []),
    D.ajustes.empezo ? el('div', { className: 'grupo opciones' }, ...F.todas().map(f => boton(`${f.id}. ${f.texto}`, () => { H.cerrar(); decir(f); }))) : null], null, 'cerrar'); };
}
