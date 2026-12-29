// Atajos para la página. Aparte de util.js, que carga las planillas: la página de la invitación usa estos y nada más.
// En japonés y en chino no hay espacios, y el navegador corta el renglón en cualquier letra: acá se separa en palabras, para cortar solo entre ellas.
export function trozos(x, cod) {
  if (!/^(ja|zh)/.test(cod) || !Intl.Segmenter) return x.split(/(?<= )/); const r = []; let pega = true;
  for (const { segment: s } of new Intl.Segmenter(cod, { granularity: 'word' }).segment(x)) { const sigue = /^[\p{Pe}\p{Pf}\p{Po}…⋯ー\s]+$/u.test(s) || (cod === 'ja' ? /^([ぁ-ん]+|性|中|的)$/.test(s) && !/[。、！？…]$/.test(r.at(-1) || '') : /^[了的嗎吗吧呢欸啊著着過过在到完好個个次]$/.test(s) && !/[。，！？⋯…」”]$/.test(r.at(-1) || '')); if (r.length && (pega || sigue)) r[r.length - 1] += s; else r.push(s); pega = /[\p{Ps}\p{Pi}\d]$/u.test(s) || (!sigue && /^\p{Script=Han}$/u.test(r.at(-1))); }
  return r;
}
export function escribir(e, x) { // textContent, y en japonés y chino con los lugares donde se puede cortar
  const cod = document.documentElement.lang; if (e.tagName !== 'OPTION' && /^(ja|zh)/.test(cod) && x.length > 5) e.replaceChildren(...trozos(x, cod).flatMap((s, i) => i ? [document.createElement('wbr'), s] : [s])); else e.textContent = x;
}
export const oraciones = x => x.match(/[^。！？!?.…⋯]+[。！？!?.…⋯]*[」”]?\s*/g) || [x];
export function renglones(x) { // en japonés, coreano y chino cada oración va en su renglón si entra: así no queda una palabra suelta al final
  const cod = document.documentElement.lang; if (!/^(ja|ko|zh)/.test(cod)) return [x]; const l = oraciones(x);
  return l.map(o => el('bdi', { className: 'oracion' }, ...trozos(o, cod).flatMap((s, i) => i && cod !== 'ko' ? [document.createElement('wbr'), s] : [s])));
}
export const ancho = x => [...x].reduce((n, c) => n + (c > '\u1100' && c !== '…' ? 2.2 : 1), 0); // una letra china, japonesa o coreana ocupa lo que dos y pico
export const $ = id => document.getElementById(id);
export function el(tag, props = {}, ...hijos) {
  const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) if (k.startsWith('aria') || k === 'role') e.setAttribute(k, v); else if (k === 'textContent' && v) escribir(e, v); else if (v !== undefined) e[k] = v;
  e.append(...hijos.filter(h => h !== null && h !== undefined)); return e;
}
