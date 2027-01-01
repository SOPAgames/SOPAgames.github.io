// Cinco largas y ocho cortas, y GUARDADAS: las que Roque reemplazó, que no se tiran. Las cortas entran a la app por ../js/cortas.js, y las largas, por ../js/largas.js. Sueltas se miran en ../../escenas/
import * as puerta from './puerta.js';
import * as eco from './eco.js';
import * as ropa from './ropa.js';
import * as mascota from './mascota.js';
import * as delivery from './delivery.js';
import * as super_ from './super.js';
import * as transporte from './transporte.js';
import * as casa from './casa.js';
import * as diversion from './diversion.js';
import * as salud from './salud.js';
import * as regalos from './regalos.js';
import * as otros from './otros.js';
import { alcancia, avioncito, esconde, precio, bolsaEnorme, aplasta } from './cortas.js';
import { ticket, baile, calculadora } from './cortas-2.js';
export const LARGAS = { puerta, eco, ropa, mascota, delivery }, CORTAS = { alcancia, avioncito, esconde, precio, bolsaEnorme, ticket, baile, calculadora }, GUARDADAS = { aplasta }, CIERRES = { super: super_, transporte, casa, diversion, salud, regalos, otros }, ESCENAS = { ...LARGAS, ...CORTAS, ...GUARDADAS, ...CIERRES };
// Cómo se ve la escena en una pantalla: w de ancho, el piso a la altura base, y alto, lo que hay libre arriba del piso cuando él termina
export function vista(E, t, w, base, alto) { const c = E.camara(t), fin = E.camara(E.DURA + 1).w, k = Math.min(w / c.w, alto / E.ALTO * fin / c.w); return { cx: w / 2, x: c.x, base, k }; }
