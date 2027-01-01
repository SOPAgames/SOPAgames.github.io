// Las animaciones cortas de ../escenas/ adentro de la app: hace una mientras piensa la frase, descansa un rato con el carrito, y la repite.
// Cuál va con cada frase está en textos/personaje.csv, en la columna gesto.
import { CORTAS } from '../escenas/todas.js';
export const POSES = { alcancia: ['carrito', 2], avioncito: ['carrito', 2], esconde: ['carrito', 2], precio: ['carrito', 2], bolsaEnorme: ['carrito', 2], ticket: ['carrito', 2], baile: ['carrito', 2], calculadora: ['carrito', 2] }; // el gesto de la pausa
export const es = p => p in POSES;
const calma = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'); export const segun = p => es(p) && calma?.matches ? 'carrito' : p; // con Reducir movimiento, se queda con el carrito
const PAUSA = 13.6; // dos vueltas justas del gesto del carrito: así termina quieto, y la escena arranca desde ahí
const PUESTA = { precio: 7 }; // tiene el buzo puesto de punta a punta: en la pausa sigue en la escena, si no, el buzo desaparecía
export function enQue(p, s) { // en qué segundo de la escena va, o null si descansa. s: cuánto hace que empezó
  if (s < 0) return p in PUESTA ? 0 : null; const d = CORTAS[p].DURA, q = s % (d + (PUESTA[p] || PAUSA)); return q < d || p in PUESTA ? q : null;
}
export const ANCHO = 446; // cuánto entra a lo ancho con la cámara quieta
export function dibujar(hoja, p, q, e, corrido) { const E = CORTAS[p], c = E.camara(q); E.dibujar(hoja, q, { cx: e.cx + corrido, x: c.x, base: e.base, k: e.k * ANCHO / c.w }); }
