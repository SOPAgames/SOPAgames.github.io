// Lo que dice el personaje sale de textos/personaje.csv: cada frase trae en qué momentos sirve (cuando) y qué hace él mientras la piensa (gesto).
// cuando: abre, cumple, saltea; dias3, 7, 14, 30, 100 y 365, por días hechos; racha7, siete corridos; racha30, un mes según sus días; vuelve2, 5 y 8, según cuánto faltó; fue:..., en "Cómo nos fue". "cumple:leer" es solo para ese hábito; "cumple", para cualquiera.
import * as P from './puente.js';
import { leerCSV, enIdioma } from './idiomas.js';
import { codigo } from './util.js';
import { pago, FRASES_PAGAS } from './datos.js';
let base = [], usadas = [], hoyDijo = [];
export async function cargar() { base = leerCSV(await (await fetch('textos/personaje.csv')).text()).filter(x => x.estado !== 'sacado').map(x => ({ id: x.id, texto: enIdioma(x, codigo).replace(/ (?=\d)/g, '\u00a0'), gesto: x.gesto, donde: x.donde, cuando: x.cuando.split(' ') })); usadas = await P.leer('frases') || []; hoyDijo = await P.leer('fraseDelDia') || []; }
export const todas = () => pago() ? base : base.filter(x => !FRASES_PAGAS.includes(x.id));
export const link = f => `${codigo}-${f.id}/`; // la frase va por su número: así nadie manda la suya con nuestro nombre
export const nuevas = () => base.filter(x => x.id[0] === 'n'); // las 113 numeradas aparte, n1 a n113: para recorrerlas en Prueba
export const de = (...momentos) => todas().filter(x => momentos.some(m => x.cuando.includes(m)));
export function delDia(dia) { // una por día, la misma aunque la abra muchas veces
  const ya = hoyDijo[0] === dia && todas().find(x => x.id === hoyDijo[1]); if (ya) return ya; const f = elegir('abre'); hoyDijo = [dia, f.id]; P.guardar('fraseDelDia', hoyDijo); return f;
}
export function elegir(cuando, id, ahora) { // cuando: un momento, o varios que valen a la vez. // la que hace más que no dice; a igual tiempo, la propia de ese hábito. ahora: la que se está viendo, que no se repite
  const l = todas().filter(x => x !== ahora && [].concat(cuando).some(c => x.cuando.includes(c) || x.cuando.includes(`${c}:${id}`))); if (!l.length) return null;
  const hace = x => usadas.lastIndexOf(x.id), propia = x => x.cuando.some(c => c.endsWith(':' + id)) ? 0 : 1; l.sort((a, b) => hace(a) - hace(b) || propia(a) - propia(b) || Math.random() - .5);
  usadas = [...usadas.filter(x => x !== l[0].id), l[0].id]; P.guardar('frases', usadas); return l[0];
}
