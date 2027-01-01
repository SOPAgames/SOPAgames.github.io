// Lo que comparten las páginas que abre un amigo: la noche, si quien la mandó la estaba viendo de noche, y el botón para mandársela a otro.
import * as Asp from './js/aspecto.js';
import { D } from './js/datos.js';
import { $ } from './js/dom.js';
if (!document.querySelector('meta[name=color-scheme]')) { const m = document.createElement('meta'); m.name = 'color-scheme'; document.head.append(m); } // por si el navegador guardó la página de antes
D.ajustes = { ...D.ajustes, aspecto: document.documentElement.hasAttribute('data-noche') ? 'noche' : 'dia' }; Asp.poner(); // lo lee la página apenas abre
export function reenviar(cola) { $('reenviar').onclick = async () => {
  const b = $('reenviar'), antes = b.textContent, todo = [cola, Asp.cola('')].filter(Boolean).join('&'), url = document.querySelector('link[rel=canonical]').href + (todo && '?' + todo); // la misma dirección, sin lo que le agregan las redes
  if (navigator.share) try { await navigator.share({ url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); b.textContent = document.body.dataset.copiado; setTimeout(() => { b.textContent = antes; }, 2500); } catch { /* sin permiso para copiar */ } }; }
