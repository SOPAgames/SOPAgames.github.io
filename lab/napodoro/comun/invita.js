// La página que abre un amigo: él piensa la frase, bosteza y cae redondo. Un toque lo despierta y empieza de nuevo.
import * as A from './js/acompanante.js';
import * as N from './js/nube.js';
import * as Bo from './js/boton.js';
import { $ } from './js/dom.js';
const { frase: fija, copiado, avance, tope, min, hmin, h } = document.body.dataset, m = +(/^\?m=(\d{1,5})(&|$)/.exec(location.search) || [])[1]; // solo un número, y que entre en el período: de la dirección no sale ningún texto
const va = avance && m >= 1 && m <= +tope, pone = (x, v) => x.replace(/\{(\w)\}/g, (_, k) => v[k]), H = Math.floor(m / 60), M = m % 60, frase = va ? pone(avance, { t: (H ? M ? pone(hmin, { h: H, n: M }) : pone(h, { h: H }) : pone(min, { n: M })).replaceAll(' ', '\u00a0') }) : fija; let guion = [], duerme = false;
const luego = (s, f) => guion.push(setTimeout(f, s * 1000));
function empezar() { guion.forEach(clearTimeout); guion = []; duerme = false; luego(5.5, () => A.mostrar('cae', true)); luego(8.5, () => { duerme = true; }); }
A.montar($('personaje')); A.pintarDeNuevo(); A.mostrar('calma'); N.lugar($('globo')); N.decir(frase); Bo.montar(); empezar();
$('escenario').onclick = () => { if (!duerme) return; A.mostrar('contento-cae', true); empezar(); guion.forEach(clearTimeout); guion = []; luego(5, () => A.mostrar('calma', true)); luego(9, () => { empezar(); }); };
document.addEventListener('visibilitychange', () => document.hidden ? A.quieto() : A.mover()); addEventListener('pageshow', () => A.mover());
$('reenviar').onclick = async () => { const b = $('reenviar'), antes = b.textContent, url = document.querySelector('link[rel=canonical]').href + (va ? '?m=' + m : ''); // la misma dirección, sin lo que le agregan las redes
  if (navigator.share) try { await navigator.share({ url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); b.textContent = copiado; setTimeout(() => { b.textContent = antes; }, 2500); } catch { /* sin permiso para copiar */ } };
