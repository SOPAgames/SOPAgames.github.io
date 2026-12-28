import { IDIOMAS, cual, leerCSV, enIdioma, estanTodos } from './idiomas.js';
import { idioma, largo, forzado, leer } from './puente.js';
const filas = leerCSV(await (await fetch('textos/interfaz.csv')).text()), elegido = (await leer('ajustes'))?.idioma;
export const completos = IDIOMAS.filter(i => estanTodos(filas, i)); // los que se ofrecen: un idioma a medio traducir no aparece
const pedido = forzado ? cual(forzado) : completos.includes(elegido) ? elegido : cual(idioma());
export const codigo = completos.includes(pedido) || (forzado && filas.some(f => f[pedido]?.trim())) ? pedido : 'en', T = Object.fromEntries(filas.map(f => [f.id, enIdioma(f, codigo)])); // sin traducción, también las fechas van en inglés
if (/^(ja|ko|zh)/.test(codigo)) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `letras/${codigo}/letra.css` })); // Patrick Hand no trae estas letras
const LOCAL = idioma().slice(0, 2).toLowerCase() === codigo.slice(0, 2) ? idioma() : codigo; // las fechas y las horas salen del teléfono
export const semanaEmpieza = (() => { try { const l = new Intl.Locale(LOCAL); return (l.getWeekInfo?.() || l.weekInfo).firstDay % 7; } catch { return codigo === 'es' || codigo === 'de' ? 1 : 0; } })(); // 0 es domingo
export const varios = k => Object.keys(T).filter(x => new RegExp(`^${k}\\d$`).test(x)).map(x => T[x]); // etiqueta1, etiqueta2...
export const t = (k, v) => { const x = T[k].replace(/\{(\w+)\}/g, (_, x) => v[x]); return largo ? x + ' ' + x.slice(0, Math.max(3, x.length * .45)) : x; };
export const $ = id => document.getElementById(id);
export function el(tag, props = {}, ...hijos) {
  const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) if (k.startsWith('aria') || k === 'role') e.setAttribute(k, v); else if (v !== undefined) e[k] = v;
  e.append(...hijos.filter(h => h !== null && h !== undefined)); return e;
}
export function duracion(ms) { const n = ms > 0 ? Math.max(1, Math.round(ms / 60000)) : 0, h = Math.floor(n / 60), m = n % 60; return h ? m ? t('hmin', { h, n: m }) : t('h', { h }) : t('min', { n }); }
export const dinero = n => new Intl.NumberFormat(LOCAL, { style: 'currency', currency: 'USD', currencyDisplay: 'code' }).format(n);
export const fecha = (d, o) => new Intl.DateTimeFormat(LOCAL, { timeZone: 'UTC', ...o }).format(d instanceof Date ? d : new Date(d + 'T00:00:00Z'));
export const partes = (a, b, o) => new Intl.DateTimeFormat(LOCAL, { timeZone: 'UTC', ...o }).formatRange(new Date(a + 'T00:00:00Z'), new Date(b + 'T00:00:00Z'));
// El marco de foco es para quien usa teclado. Con el dedo no va: al abrir una hoja, el navegador enfoca su primer botón y lo dejaba enmarcado.
addEventListener('keydown', e => { if (e.key === 'Tab' || e.key.startsWith('Arrow')) document.documentElement.dataset.teclado = ''; }, true);
addEventListener('pointerdown', () => { delete document.documentElement.dataset.teclado; }, true);
let espera;
export function nota(texto, boton, f) { // un aviso corto abajo, con o sin botón
  const n = $('nota'); n.firstElementChild.textContent = texto; const b = n.lastElementChild; b.textContent = boton || ''; b.onclick = () => { n.hidden = true; f(); };
  ([...document.querySelectorAll('dialog[open]')].at(-1) || document.body).append(n); n.hidden = false; clearTimeout(espera); espera = setTimeout(() => { n.hidden = true; }, boton ? 7000 : 3500);
}
