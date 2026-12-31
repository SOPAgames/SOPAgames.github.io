// La página que abre un amigo: él, haciendo lo de esa frase y pensándola. Un toque lo repite. Si es la de "Cómo nos fue", también en qué se fue la plata ese mes, leído de la dirección.
import * as A from './js/acompanante.js';
import * as Mu from './js/carrito.js';
import * as N from './js/nube.js';
import * as Bo from './js/boton.js';
import * as Ma from './js/mandado.js';
import { $ } from './js/dom.js';
const { copiado, frases, cats } = document.body.dataset, vino = frases ? Ma.leer(location.search) : null, lista = JSON.parse(frases || '{}'), suya = vino && Object.hasOwn(lista, vino.frase) ? lista[vino.frase] : null, [frase, gesto] = suya || [document.body.dataset.frase, document.body.dataset.gesto]; let espera; Mu.cargar(4, Math.floor(Math.random() * 8));
const hacer = () => { clearTimeout(espera); A.mostrar('carrito', true); espera = setTimeout(() => A.mostrar(gesto, true), 900); };
A.montar($('personaje')); A.pintarDeNuevo(); A.mostrar('carrito'); N.lugar($('globo')); N.decir(frase); Bo.montar(); hacer(); $('escenario').onclick = hacer;
if (vino?.partes.length) {
  const nombres = JSON.parse(cats), mes = vino.mes && new Intl.DateTimeFormat(document.documentElement.lang, { timeZone: 'UTC', month: 'long', year: 'numeric' }).format(new Date(vino.mes + '-01T00:00:00Z')); $('mes').textContent = mes ? mes[0].toUpperCase() + mes.slice(1) : ''; $('fue').hidden = false;
  const pintar = Ma.dibujar($('barras'), vino.partes, c => nombres[c]); pintar(); addEventListener('resize', pintar);
}
const cola = vino && Ma.escribir(vino.partes.length && vino.mes, vino.partes, suya && vino.frase);
document.addEventListener('visibilitychange', () => document.hidden ? A.quieto() : A.mover()); addEventListener('pageshow', () => A.mover());
$('reenviar').onclick = async () => { const b = $('reenviar'), antes = b.textContent, url = document.querySelector('link[rel=canonical]').href + (cola ? '?' + cola : ''); // la misma dirección, sin lo que le agregan las redes
  if (navigator.share) try { await navigator.share({ url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); b.textContent = copiado; setTimeout(() => { b.textContent = antes; }, 2500); } catch { /* sin permiso para copiar */ } };
