// La bienvenida: tres pantallas, la primera vez. PROVISORIA: el precio y qué incluye la suscripción no están definidos. Acá no se cobra nada ni se pide ningún dato.
import { $, el, t, nota } from './util.js';
import * as A from './acompanante.js';
const PASOS = [['contento', 'hola', 'holaDice'], ['duerme', 'asi', 'asiDice'], ['calma', 'completa', null]];
export function ver(alTerminar, n = 0) {
  const [pose, titulo, texto] = PASOS[n], ultima = n === PASOS.length - 1, lugar = el('div', { className: 'escenario' }), boton = (clave, f, clase = 'boton') => el('button', { type: 'button', className: clase, textContent: t(clave), onclick: f }), todavia = () => nota(t('todavia'));
  const fila = clave => el('div', { className: 'fila' }, el('span', { textContent: t(clave) }), el('span', { className: 'suave', textContent: t('aDefinir') }));
  $('bienvenida').replaceChildren(lugar, el('h1', { textContent: t(titulo) }), texto ? el('p', { textContent: t(texto) }) : el('div', { className: 'grupo' }, fila('incluye'), fila('precio')),
    ...(ultima ? [boton('suscribir', todavia), boton('gratis', alTerminar, 'boton calmo'), el('div', { className: 'legales' }, boton('restaurar', todavia, 'enlace suave'), boton('terminos', todavia, 'enlace suave'), boton('privacidad', todavia, 'enlace suave'))] : [boton('continuar', () => ver(alTerminar, n + 1))]),
    el('div', { className: 'pasos', 'aria-hidden': 'true' }, ...PASOS.map((_, i) => el('i', { className: i === n ? 'este' : '' }))));
  A.mostrar(pose, true); A.mudar(lugar);
}
