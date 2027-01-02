// Día y noche. La noche no se dibuja aparte: es una regla de lapiz.js con otros colores. El lápiz que cae sobre el papel sale claro (tiza),
// y el que cae sobre algo pintado de blanco sigue siendo tinta. Sirve para cualquier dibujo que pinte de blanco su cuerpo antes de las líneas de adentro.
import * as P from './puente.js';
import { D } from './datos.js';
export const DIA = { papel: [246, 241, 230], grafito: [30, 27, 31] }, NOCHE = { papel: [43, 43, 46], blanco: [232, 228, 220], tiza: [184, 178, 174], grafito: [30, 27, 31] };
let noche = false;
export const esNoche = () => noche;
export const hoja = () => noche ? NOCHE : DIA; // para dibujos con papel
export const suelta = () => ({ opaque: false, grafito: noche ? NOCHE.tiza : DIA.grafito }); // para lo que va solo, sobre el fondo de la app
export const color = k => getComputedStyle(document.documentElement).getPropertyValue('--' + k).trim();
const barra = () => { document.querySelector('meta[name=theme-color]').content = document.body ? getComputedStyle(document.body).backgroundColor : ''; }; // la franja de arriba del iPhone sigue al fondo
const TOPE = .064; // la letra sigue el tamaño elegido en el iPhone hasta donde entra la pantalla del reloj: unos 25 puntos en uno común, contra 17 de fábrica. Los tamaños de Accesibilidad llegan a 53, y ahí el reloj se salía
export function letra() {
  const e = document.documentElement, tope = Math.max(17, Math.min(innerWidth, 480) * TOPE); e.style.fontSize = P.letra ? P.letra + 'px' : ''; if (parseFloat(getComputedStyle(e).fontSize) > tope) e.style.fontSize = tope + 'px';
}
let pasos = 0;
export function momento(k) { // 'trabajo' o 'descanso' con el reloj corriendo; si no, nada. El color cambia de a poco (piel.css), y la franja lo va siguiendo
  const d = document.documentElement.dataset, b = document.body; if ((d.momento || '') === (k || '')) return; b.classList.add('cambia'); b.offsetWidth; if (k) d.momento = k; else delete d.momento;
  clearInterval(pasos); let n = 0; pasos = setInterval(() => { barra(); if (++n > 14) { clearInterval(pasos); b.classList.remove('cambia'); } }, 200);
}
export function poner() { // true si cambió
  const a = D.ajustes.aspecto, antes = noche; document.body?.classList?.remove('cambia'); noche = a === 'noche' || (a === 'auto' && P.oscuro()); document.documentElement.toggleAttribute('data-noche', noche);
  barra(); document.querySelector('meta[name=color-scheme]').content = noche ? 'only dark' : 'only light'; return noche !== antes;
}
