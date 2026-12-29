import { $, el } from './dom.js';
export { $, el };
import { cual, leerCSV, enIdioma, estanTodos, IDIOMAS } from './idiomas.js';
import { idioma, largo } from './puente.js';
const filas = leerCSV(await (await fetch('textos/interfaz.csv')).text()), completos = IDIOMAS.filter(i => estanTodos(filas, i)), pedido = cual(idioma());
export const codigo = completos.includes(pedido) ? pedido : completos.includes('en') ? 'en' : 'es', T = Object.fromEntries(filas.map(f => [f.id, enIdioma(f, codigo)])); // por ahora hay textos solo en español
const LOCAL = idioma().slice(0, 2).toLowerCase() === codigo.slice(0, 2) ? idioma() : codigo; // las fechas salen del teléfono
export const semanaEmpieza = (() => { try { const l = new Intl.Locale(LOCAL); return (l.getWeekInfo?.() || l.weekInfo).firstDay % 7; } catch { return codigo === 'es' || codigo === 'de' ? 1 : 0; } })(); // 0 es domingo
export const t = (k, v) => { const x = T[k].replace(/\{(\w+)\}/g, (_, x) => v[x]); return largo ? x + ' ' + x.slice(0, Math.max(3, x.length * .45)) : x; };
export const fecha = (d, o) => new Intl.DateTimeFormat(LOCAL, { timeZone: 'UTC', ...o }).format(d instanceof Date ? d : new Date(d + 'T00:00:00Z'));
export const rango = (a, b) => { const o = { day: 'numeric', month: 'short' }; return a.slice(0, 4) !== b.slice(0, 4) ? `${fecha(a, o)} – ${fecha(b, o)}` : new Intl.DateTimeFormat(LOCAL, { timeZone: 'UTC', ...o }).formatRange(new Date(a + 'T00:00:00Z'), new Date(b + 'T00:00:00Z')); }; // con el cambio de año ponía los dos años, y no entraba
export const dinero = n => new Intl.NumberFormat(LOCAL, { style: 'currency', currency: 'USD', currencyDisplay: 'code' }).format(n);
// El marco de foco es para quien usa teclado. Con el dedo no va: al abrir una hoja, el navegador enfoca su primer botón y lo dejaba enmarcado.
addEventListener('keydown', e => { if (e.key === 'Tab' || e.key.startsWith('Arrow')) document.documentElement.dataset.teclado = ''; }, true);
addEventListener('pointerdown', () => { delete document.documentElement.dataset.teclado; }, true);
let espera;
export function nota(texto, boton, f) { // un aviso corto abajo, con o sin botón
  const n = $('nota'); n.firstElementChild.textContent = texto; const b = n.lastElementChild; b.textContent = boton || ''; b.onclick = () => { n.hidden = true; f(); };
  ([...document.querySelectorAll('dialog[open]')].at(-1) || document.body).append(n); n.hidden = false; clearTimeout(espera); espera = setTimeout(() => { n.hidden = true; }, boton ? 7000 : 3500);
}
