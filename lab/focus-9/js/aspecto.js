// Día y noche. La noche no se dibuja aparte: es una regla de lapiz.js con otros colores. El lápiz que cae sobre el papel sale claro (tiza),
// y el que cae sobre algo pintado de blanco sigue siendo tinta. Sirve para cualquier dibujo que pinte de blanco su cuerpo antes de las líneas de adentro.
import * as P from './puente.js';
import { D } from './datos.js';
export const DIA = { papel: [246, 241, 230], grafito: [30, 27, 31] }, NOCHE = { papel: [33, 31, 39], blanco: [232, 228, 220], tiza: [184, 178, 174], grafito: [30, 27, 31] };
let noche = false;
export const esNoche = () => noche;
export const hoja = () => noche ? NOCHE : DIA; // para dibujos con papel
export const suelta = () => ({ opaque: false, grafito: noche ? NOCHE.tiza : DIA.grafito }); // para lo que va solo, sobre el fondo de la app
export const color = k => getComputedStyle(document.documentElement).getPropertyValue('--' + k).trim();
export function poner() { // true si cambió
  const a = D.ajustes.aspecto, antes = noche; noche = a === 'noche' || (a === 'auto' && P.oscuro()); document.documentElement.toggleAttribute('data-noche', noche);
  document.querySelector('meta[name=theme-color]').content = noche ? '#211f27' : '#f6f1e6'; document.querySelector('meta[name=color-scheme]').content = noche ? 'only dark' : 'only light'; return noche !== antes;
}
