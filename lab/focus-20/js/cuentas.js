// Las sumas de "Tu tiempo". Los días son textos AAAA-MM-DD, así ningún cambio de hora los corre.
import { diaDe } from './datos.js';
const DIA = 86400000, aFecha = d => new Date(d + 'T00:00:00Z'), aDia = f => f.toISOString().slice(0, 10);
export const hoy = t => { const f = new Date(t); return aDia(new Date(t - f.getTimezoneOffset() * 60000)); };
export const mover = (d, n) => aDia(new Date(aFecha(d).getTime() + n * DIA));
export function periodo(vista, d, empieza) { // los días que entran
  if (vista === 'dia') return [d];
  if (vista === 'semana') { const i = mover(d, -((aFecha(d).getUTCDay() - empieza + 7) % 7)); return Array.from({ length: 7 }, (_, n) => mover(i, n)); }
  const f = aFecha(d), n = new Date(Date.UTC(f.getUTCFullYear(), f.getUTCMonth() + 1, 0)).getUTCDate(); return Array.from({ length: n }, (_, i) => d.slice(0, 8) + String(i + 1).padStart(2, '0'));
}
export const vecino = (vista, d, lado, empieza) => { const p = periodo(vista, d, empieza); return lado < 0 ? mover(p[0], -1) : mover(p.at(-1), 1); };
export function sumar(sesiones, dias) {
  const porDia = new Map(dias.map(d => [d, 0])), partes = new Map(dias.map(d => [d, new Map()])), suma = (m, k, n) => m.set(k, (m.get(k) || 0) + n), porEtiqueta = new Map(), lista = []; let total = 0;
  for (const s of sesiones) { const d = diaDe(s); if (!porDia.has(d)) continue; total += s.dur; suma(porDia, d, s.dur); suma(partes.get(d), s.etiqueta, s.dur); suma(porEtiqueta, s.etiqueta, s.dur); lista.push(s); }
  const orden = [...porEtiqueta].sort((a, b) => b[1] - a[1]); // capas: cada día, de abajo para arriba y siempre en el mismo orden, el de la lista
  return { total, porDia, porEtiqueta: orden, capas: dias.map(d => orden.filter(([e]) => partes.get(d).has(e)).map(([e]) => [e, partes.get(d).get(e)])), lista: lista.sort((a, b) => a.inicio - b.inicio) };
}
export function csv(sesiones, nombre, cabeza) {
  const c = x => { x = String(x); if (/^[=+\-@\t\r]/.test(x)) x = "'" + x; return /[",\n\r]/.test(x) ? '"' + x.replaceAll('"', '""') + '"' : x; };
  const f = s => new Date(s.inicio - s.zona * 60000).toISOString();
  return '\ufeff' + [cabeza, ...[...sesiones].sort((a, b) => a.inicio - b.inicio).map(s => [f(s).slice(0, 10), f(s).slice(11, 16), Math.round(s.dur / 60000), nombre(s.etiqueta)])].map(r => r.map(c).join(',')).join('\r\n');
}
