// El botón de abajo de las páginas compartidas: manda la misma dirección. Y el número que venía en ella (?n=107): solo un número, y que entre en lo posible, así de la dirección no sale ningún texto
import { $ } from './js/dom.js';
const { copiado, min, max } = document.body.dataset, m = +(/^\?n=(\d{1,5})(&|$)/.exec(location.search) || [])[1];
export const n = m >= +min && m <= +max ? m : null;
$('reenviar').onclick = async () => { const b = $('reenviar'), antes = b.textContent, url = document.querySelector('link[rel=canonical]').href + (n ? '?n=' + n : ''); // la misma dirección, sin lo que le agregan las redes
  if (navigator.share) try { await navigator.share({ url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); b.textContent = copiado; setTimeout(() => { b.textContent = antes; }, 2500); } catch { /* sin permiso para copiar */ } };
