// Lo que dice el personaje sale de textos/personaje.csv: cada frase trae en qué momentos sirve (cuando) y qué hace él mientras la piensa (gesto).
// cuando: abre, cumple, saltea, racha7, racha30, vuelve. "cumple:leer" es solo para ese hábito; "cumple", para cualquiera.
import * as P from './puente.js';
import { leerCSV, enIdioma } from './idiomas.js';
import { codigo } from './util.js';
import { pago, FRASES_PAGAS } from './datos.js';
let base = [], usadas = [];
export async function cargar() { base = leerCSV(await (await fetch('textos/personaje.csv')).text()).filter(x => x.estado !== 'sacado').map(x => ({ id: x.id, texto: enIdioma(x, codigo).replace(/ (?=\d)/g, '\u00a0'), gesto: x.gesto, cuando: x.cuando.split(' ') })); usadas = await P.leer('frases') || []; }
export const todas = () => pago() ? base : base.filter(x => !FRASES_PAGAS.includes(x.id));
export const link = f => `${codigo}-${f.id}/`; // la frase va por su número: así nadie manda la suya con nuestro nombre
export function delDia(dia) { const l = todas().filter(x => x.cuando.includes('abre')); return l[Math.floor(Date.parse(dia) / 864e5) % l.length]; }
export function elegir(cuando, id, ahora) { // la que hace más que no dice; a igual tiempo, la propia de ese hábito. ahora: la que se está viendo, que no se repite
  const l = todas().filter(x => x !== ahora && (x.cuando.includes(cuando) || x.cuando.includes(`${cuando}:${id}`))); if (!l.length) return null;
  const hace = x => usadas.lastIndexOf(x.id), propia = x => x.cuando.includes(cuando) ? 1 : 0; l.sort((a, b) => hace(a) - hace(b) || propia(a) - propia(b) || Math.random() - .5);
  usadas = [...usadas.filter(x => x !== l[0].id), l[0].id]; P.guardar('frases', usadas); return l[0];
}
