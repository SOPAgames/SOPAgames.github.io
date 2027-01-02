// Lo que dice el personaje sale de textos/personaje.csv: cada frase trae en qué momentos sirve (cuando) y qué hace él mientras la piensa (gesto).
// cuando: abre, cumple, saltea; dias3, 7, 14, 30, 100 y 365, por días hechos; racha7, siete corridos; racha30, un mes según sus días; vuelve2, 5 y 8, según cuánto faltó; fue:..., en "Cómo nos fue". "cumple:leer" es solo para ese hábito; "cumple", para cualquiera.
import * as P from './puente.js';
import { leerCSV, enIdioma } from './idiomas.js';
import { codigo } from './util.js';
import { pago, FRASES_PAGAS } from './datos.js';
import { entre } from './cuentas.js';
let base = [], usadas = [], hoyDijo = [];
export async function cargar() { base = leerCSV(await (await fetch('textos/personaje.csv')).text()).filter(x => x.estado !== 'sacado').map(x => ({ id: x.id, texto: enIdioma(x, codigo).replace(/ (?=\d)/g, '\u00a0'), gesto: x.gesto, donde: x.donde, cuando: x.cuando.split(' ') })); usadas = await P.leer('frases') || []; hoyDijo = await P.leer('fraseDelDia') || []; }
export const todas = () => pago() ? base : base.filter(x => !FRASES_PAGAS.includes(x.id));
export const link = f => `${codigo}-${f.id}/`; // la frase va por su número: así nadie manda la suya con nuestro nombre
export const nuevas = () => base.filter(x => x.id[0] === 'n'); // las 113 numeradas aparte, n1 a n113: para recorrerlas en Prueba
// Al marcar, él hace la reacción de ese hábito. Estas frases dirían lo contrario de lo que se ve, y ahí no salen (siguen adentro del hábito): la 4 habla de las zapatillas que tiene puestas; la n39, de no dejar nada escrito; la n47, de no usar las dos manos
// Lo mismo con los momentos: la n100 habla del café, y con la telaraña no tiene; la n95, de su taza de siempre, y con el trofeo la cambia
// Y al marcar ayer, las que hablan de hoy o de mañana
const CHOCAN = { ayer: ['1', '10', 'n72', 'n74'], telarana: ['n100'], trofeo: ['n95'], ejercicio: ['4'], estirar: ['4'], diario: ['n39'], hilo: ['n47'] }; export const choca = (f, id) => !!CHOCAN[id]?.includes(f.id);
export const QUIETAS = ['16']; // "Yo no me moví": con esta no hay reacción, se queda con el gesto de la frase
export const de = (...momentos) => todas().filter(x => momentos.some(m => x.cuando.includes(m)));
export function delHabito(id, hecho, dia) { // la de la nube adentro de un hábito: de las que dice al marcarlo, si hoy ya está, o al saltearlo, si no. Una por día. La 2 no: habla de los días en la página 1, como la excusa que va abajo, y con otro número
  const l = de((hecho ? 'cumple:' : 'saltea:') + id).filter(x => x.id !== '2'), k = l.length ? l : de('cumple'); return k[entre('2026-01-01', dia) % k.length];
}
export function delDia(dia, gesto) { // una por día, la misma aunque la abra muchas veces. gesto: que sea una de las que van con ese gesto
  const vale = x => !gesto || x.gesto === gesto, ya = hoyDijo[0] === dia && todas().find(x => x.id === hoyDijo[1]); if (ya && vale(ya)) return ya; const f = elegir('abre', undefined, undefined, vale); hoyDijo = [dia, f.id]; P.guardar('fraseDelDia', hoyDijo); return f;
}
export function elegir(cuando, id, ahora, vale = () => true) { // cuando: un momento, o varios que valen a la vez. // la que hace más que no dice; a igual tiempo, la propia de ese hábito, y antes que ninguna la que explica el trofeo (t30, t100 y t365). ahora: la que se está viendo, que no se repite
  const l = todas().filter(x => x !== ahora && vale(x) && [].concat(cuando).some(c => x.cuando.includes(c) || x.cuando.includes(`${c}:${id}`))); if (!l.length) return null;
  const hace = x => usadas.lastIndexOf(x.id), propia = x => x.id[0] === 't' ? -1 : x.cuando.some(c => c.endsWith(':' + id)) ? 0 : 1; l.sort((a, b) => hace(a) - hace(b) || propia(a) - propia(b) || Math.random() - .5);
  usadas = [...usadas.filter(x => x !== l[0].id), l[0].id]; P.guardar('frases', usadas); return l[0];
}
