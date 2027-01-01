// Lo que se manda desde "Cómo nos fue": es-fue/?m=2026-12&c=bkafh2&f=14. m: el mes; c: hasta cinco categorías, de mayor a menor, cada una con una letra y un escalón; f: el número de la frase.
// Va sin montos, y no se pueden calcular: cada barra se mide contra la más larga, redondeada a veinte escalones. La app escribe la dirección, y la página que abre un amigo la lee.
import { el } from './dom.js';
import * as Ba from './barras.js';
const LETRAS = { super: 'a', afuera: 'b', transporte: 'c', casa: 'd', compras: 'e', diversion: 'f', salud: 'g', familia: 'h', regalos: 'i', otros: 'j' }, PASOS = 20, TOPE = 5; // una letra no se cambia ni se usa para otra: rompería los links ya mandados
export const partes = cats => cats.slice(0, TOPE).map(c => ({ cat: c.cat, n: Math.max(1, Math.round(c.total / cats[0].total * PASOS)) }));
export const escribir = (mes, l, frase) => [mes && `m=${mes}`, l.length && `c=${l.map(x => LETRAS[x.cat] + x.n.toString(36)).join('')}`, frase && `f=${frase}`].filter(Boolean).join('&');
export function leer(cola) { // se revisa cada cosa: de la dirección no sale ningún texto
  const q = new URLSearchParams(cola), sirve = (k, x) => x.exec(q.get(k) || '')?.[0], c = sirve('c', /^(?:[a-j][1-9a-k]){1,5}$/) || '', l = (c.match(/../g) || []).map(x => ({ cat: Object.keys(LETRAS).find(k => LETRAS[k] === x[0]), n: parseInt(x[1], 36) }));
  return { mes: sirve('m', /^20\d\d-(?:0[1-9]|1[0-2])$/), partes: new Set(l.map(x => x.cat)).size === l.length ? l : [], frase: sirve('f', /^\d{1,4}$/) };
}
export function dibujar(ul, l, nombre) { // devuelve cómo pintarlas: las barras necesitan saber cuánto lugar tienen
  const laminas = l.map(() => el('i', { className: 'lamina', 'aria-hidden': 'true' })); ul.replaceChildren(...l.map((x, i) => el('li', {}, el('span', { textContent: nombre(x.cat) }), laminas[i])));
  return () => laminas.forEach((b, i) => { const w = Math.floor(b.clientWidth); if (w < 40) return; b.style.height = Ba.ALTO + 'px'; b.style.backgroundImage = Ba.animado(w, Ba.ALTO, (z, n) => Ba.barra(z, n, 0, 0, w, l[i].n / PASOS, i * 7)); });
}
