// Lo que dice el personaje sale de un CSV. Elige al azar entre las que sirven y no repite hasta agotarlas.
import * as P from './puente.js';
import { leerCSV, enIdioma, estanTodos } from './idiomas.js';
let base = [], usadas = {};
export async function cargar(cod) { try { base = leerCSV(await (await fetch('textos/personaje.csv')).text()).filter(x => x.estado !== 'borrador' && x.estado !== 'sacado').map(x => ({ ...x, texto: enIdioma(x, cod) })); } catch { base = []; } usadas = await P.leer('frases') || {}; }
export const completo = cod => estanTodos(base, cod);
export function delDia(ahora) { // la misma para todos, según la fecha del teléfono
  const l = base.filter(x => x.cuando === 'abre'), d = new Date(ahora); return l.length ? l[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % l.length].texto : null;
}
export const lengua = cod => completo(cod) ? cod : 'en'; // en qué idioma están las páginas
export const link = (texto, cod) => `${lengua(cod)}-${base.find(x => x.texto === texto)?.id}/`; // la frase va por su número, no escrita: así nadie manda la suya con nuestro nombre
export function decir(cuando) {
  const l = base.filter(x => x.cuando === cuando); if (!l.length) return null;
  let u = usadas[cuando] || [], libres = l.filter(x => !u.includes(x.id)); if (!libres.length) { const ultima = u.at(-1); u = []; libres = l.filter(x => l.length < 2 || x.id !== ultima); }
  const x = libres[Math.floor(Math.random() * libres.length)]; usadas[cuando] = [...u, x.id]; P.guardar('frases', usadas); return x.texto;
}
