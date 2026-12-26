import es from '../textos/es.js';
import en from '../textos/en.js';
import { idioma, largo } from './puente.js';
const IDIOMAS = [en, es]; // sumar uno: textos/xx.js, textos/personaje-xx.csv y acá. El primero es para los que no están
export const T = IDIOMAS.find(x => idioma().toLowerCase().startsWith(x.codigo)) || en;
const LOCAL = idioma().toLowerCase().startsWith(T.codigo) ? idioma() : T.codigo;
export const t = (k, v) => { const x = T[k].replace(/\{(\w+)\}/g, (_, x) => v[x]); return largo ? x + ' ' + x.slice(0, Math.max(3, x.length * .45)) : x; };
export const $ = id => document.getElementById(id);
export function el(tag, props = {}, ...hijos) {
  const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) if (k.startsWith('aria') || k === 'role') e.setAttribute(k, v); else if (v !== undefined) e[k] = v;
  e.append(...hijos.filter(h => h !== null && h !== undefined)); return e;
}
export function duracion(ms) { const n = ms > 0 ? Math.max(1, Math.round(ms / 60000)) : 0, h = Math.floor(n / 60), m = n % 60; return h ? m ? t('hmin', { h, n: m }) : t('h', { h }) : t('min', { n }); }
export const fecha = (d, o) => new Intl.DateTimeFormat(LOCAL, { timeZone: 'UTC', ...o }).format(d instanceof Date ? d : new Date(d + 'T00:00:00Z'));
export const partes = (a, b, o) => new Intl.DateTimeFormat(LOCAL, { timeZone: 'UTC', ...o }).formatRange(new Date(a + 'T00:00:00Z'), new Date(b + 'T00:00:00Z'));
let espera;
export function nota(texto, boton, f) { // un aviso corto abajo, con o sin botón
  const n = $('nota'); n.firstElementChild.textContent = texto; const b = n.lastElementChild; b.textContent = boton || ''; b.onclick = () => { n.hidden = true; f(); };
  (document.querySelector('dialog[open]') || document.body).append(n); n.hidden = false; clearTimeout(espera); espera = setTimeout(() => { n.hidden = true; }, boton ? 7000 : 3500);
}
