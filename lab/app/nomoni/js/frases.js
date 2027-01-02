// Lo que dice el personaje sale de textos/personaje.csv: cada frase trae en qué momentos sirve (cuando) y qué hace él mientras la piensa (gesto).
// cuando: abre, vuelve, vacio · anota:super (al anotar en esa categoría), repite:afuera (la tercera vez en la semana) · tilda (cualquier fijo), tilda:luz, todo (el último), cobra, cancela
// cierre (terminó el mes), y las que dependen de un dato: cierre:menos (gastó menos y el mes tuvo menos días), cierre:bien (no se pasó).
import * as P from './puente.js';
import { leerCSV, enIdioma } from './idiomas.js';
import { codigo } from './util.js';
let base = [], usadas = [];
export async function cargar() { base = leerCSV(await (await fetch('textos/personaje.csv')).text()).filter(x => x.gesto).map(x => ({ id: x.id, texto: enIdioma(x, codigo), gesto: x.gesto, cuando: x.cuando.split(' ') })); usadas = await P.leer('frases') || []; } // las guardadas aparte no tienen gesto
export const todas = () => base;
export const link = f => `${codigo}-${f.id}/`; // la frase va por su número: así nadie manda la suya con nuestro nombre
export function delDia(dia) { const l = base.filter(x => x.cuando.includes('abre')); return l[Math.floor(Date.parse(dia) / 864e5) % l.length]; }
export function elegir(momentos, ahora) { // la que hace más que no dice; a igual tiempo, la del primer momento de la lista. ahora: la que se está viendo, que no se repite
  const l = base.filter(x => x !== ahora && x.cuando.some(c => momentos.includes(c))); if (!l.length) return null;
  const hace = x => usadas.lastIndexOf(x.id), lugar = x => momentos.findIndex(m => x.cuando.includes(m)); l.sort((a, b) => hace(a) - hace(b) || lugar(a) - lugar(b) || Math.random() - .5);
  usadas = [...usadas.filter(x => x !== l[0].id), l[0].id]; P.guardar('frases', usadas); return l[0];
}
