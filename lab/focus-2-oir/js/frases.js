// Lo que dice el personaje sale de un CSV. Elige al azar entre las que sirven y no repite hasta agotarlas.
import * as P from './puente.js';
export function leerCSV(t) {
  const filas = []; let f = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x === '"') { if (t[i + 1] === '"') { c += x; i++; } else q = false; } else c += x; } else if (x === '"') q = true; else if (x === ',') { f.push(c); c = ''; } else if (x === '\n') { f.push(c.replace(/\r$/, '')); filas.push(f); f = []; c = ''; } else c += x; }
  if (c || f.length) { f.push(c); filas.push(f); }
  const [cab, ...r] = filas; return r.filter(x => x.length === cab.length).map(x => Object.fromEntries(cab.map((k, i) => [k, x[i]])));
}
let base = [], usadas = {};
export async function cargar(cod) { try { base = leerCSV(await (await fetch(`textos/personaje-${cod}.csv`)).text()).filter(x => x.estado !== 'borrador' && x.estado !== 'sacado'); } catch { base = []; } usadas = await P.leer('frases') || {}; }
export function decir(cuando) {
  const l = base.filter(x => x.cuando === cuando); if (!l.length) return null;
  let u = usadas[cuando] || [], libres = l.filter(x => !u.includes(x.id)); if (!libres.length) { const ultima = u.at(-1); u = []; libres = l.filter(x => l.length < 2 || x.id !== ultima); }
  const x = libres[Math.floor(Math.random() * libres.length)]; usadas[cuando] = [...u, x.id]; P.guardar('frases', usadas); return x.texto;
}
