// El botón de abajo de las páginas compartidas: manda la misma dirección. Y lo que venía en ella: un número (?n=107), los siete días (?d=0131000&e=1) y cuál de las frases que ya están en la página (&f=n104). Se revisa cada cosa, así de la dirección no sale ningún texto
import { $ } from './js/dom.js';
const { copiado, min, max, frases } = document.body.dataset, pide = new URLSearchParams(location.search), sirve = (k, x) => x.exec(pide.get(k) || '')?.[0], lista = JSON.parse(frases || '{}'), cual = sirve('f', /^\w{1,12}$/);
const d = frases && sirve('d', /^[0-9a-d]{7}$/), m = d ? [...d].reduce((a, x) => a + parseInt(x, 36), 0) : +sirve('n', /^\d{1,5}$/); export const n = m >= +min && m <= +max ? m : null;
export const dias = d ? [...d].map(x => parseInt(x, 36)) : null, empieza = +sirve('e', /^[0-6]$/) || 0, piensa = Object.hasOwn(lista, cual) ? lista[cual] : null; // piensa: [frase, gesto]
const cola = [d ? `d=${d}&e=${empieza}` : n ? 'n=' + n : '', piensa ? 'f=' + cual : ''].filter(Boolean).join('&');
$('reenviar').onclick = async () => { const b = $('reenviar'), antes = b.textContent, url = document.querySelector('link[rel=canonical]').href + (cola && '?' + cola); // la misma dirección, sin lo que le agregan las redes
  if (navigator.share) try { await navigator.share({ url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); b.textContent = copiado; setTimeout(() => { b.textContent = antes; }, 2500); } catch { /* sin permiso para copiar */ } };
