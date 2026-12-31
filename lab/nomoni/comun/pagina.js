// La página que abre un amigo: él, haciendo lo de esa frase y pensándola. Un toque lo repite.
import * as A from './js/acompanante.js';
import * as Mu from './js/carrito.js';
import * as N from './js/nube.js';
import * as Bo from './js/boton.js';
import { $ } from './js/dom.js';
const { frase, gesto, copiado } = document.body.dataset; let espera; Mu.cargar(4, Math.floor(Math.random() * 8));
const hacer = () => { clearTimeout(espera); A.mostrar('carrito', true); espera = setTimeout(() => A.mostrar(gesto, true), 900); };
A.montar($('personaje')); A.pintarDeNuevo(); A.mostrar('carrito'); N.lugar($('globo')); N.decir(frase); Bo.montar(); hacer(); $('escenario').onclick = hacer;
document.addEventListener('visibilitychange', () => document.hidden ? A.quieto() : A.mover()); addEventListener('pageshow', () => A.mover());
$('reenviar').onclick = async () => { const b = $('reenviar'), antes = b.textContent, url = document.querySelector('link[rel=canonical]').href; // la misma dirección, sin lo que le agregan las redes
  if (navigator.share) try { await navigator.share({ url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); b.textContent = copiado; setTimeout(() => { b.textContent = antes; }, 2500); } catch { /* sin permiso para copiar */ } };
