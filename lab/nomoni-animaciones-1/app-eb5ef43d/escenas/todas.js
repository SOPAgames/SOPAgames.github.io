// Las once: cinco largas y seis cortas. Todavía no las usa la app: se miran en ../../escenas/
import * as puerta from './puerta.js';
import * as eco from './eco.js';
import * as ropa from './ropa.js';
import * as mascota from './mascota.js';
import * as delivery from './delivery.js';
import { alcancia, avioncito, esconde, precio, bolsaEnorme, aplasta } from './cortas.js';
export const LARGAS = { puerta, eco, ropa, mascota, delivery }, CORTAS = { alcancia, avioncito, esconde, precio, bolsaEnorme, aplasta }, ESCENAS = { ...LARGAS, ...CORTAS };
// Cómo se ve la escena en una pantalla: w de ancho, el piso a la altura base, y alto, lo que hay libre arriba del piso cuando él termina
export function vista(E, t, w, base, alto) { const c = E.camara(t), fin = E.camara(E.DURA + 1).w, k = Math.min(w / c.w, alto / E.ALTO * fin / c.w); return { cx: w / 2, x: c.x, base, k }; }
