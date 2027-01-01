// La página que abre un amigo: él, haciendo lo de esa frase y pensándola. Un toque lo repite. La excusa de un hábito no la piensa él: va escrita, sin nube.
import * as A from './js/acompanante.js';
import * as N from './js/nube.js';
import * as Bo from './js/boton.js';
import { segun } from './js/cortos.js';
import './js/momentos.js';
import { $ } from './js/dom.js';
import { n, dias, empieza, piensa } from './reenviar.js';
import * as L from './js/palitos.js';
const { con, excusa } = document.body.dataset, gesto = piensa?.[1] || document.body.dataset.gesto, llena = con && n ? con.replace('{n}', n).replace('{v}', n === 1 ? '1 vez' : `${n} veces`).replace(/(\d) /, '$1\u00a0') : '', frase = piensa?.[0] || excusa && llena || document.body.dataset.frase; let espera;
const hacer = () => { clearTimeout(espera); A.mostrar('sillon', true); espera = setTimeout(() => A.mostrar(segun(gesto), true), 900); };
A.montar($('personaje')); A.pintarDeNuevo(); A.mostrar('sillon'); if (excusa) $('globo').textContent = frase; else { N.lugar($('globo')); N.decir(frase); } Bo.montar(); hacer(); $('escenario').onclick = hacer;
if ($('cuanto')) { // Cómo nos fue: cuántas veces cumplió y, si es una semana, los palitos de cada día
  $('cuanto').textContent = llena || (dias ? document.body.dataset.cero : ''); const c = $('dibujo'); if (dias) { const porDia = dias.map(n => ({ n })), h = L.altoSemana(porDia), pinta = () => { c.style.height = h + 'px'; c.style.backgroundImage = L.animado(Math.floor(c.clientWidth), h, (...a) => L.semana(...a, porDia)); }; $('semana').hidden = false; const l = $('letras').children; [...l].map((_, i) => l[(i + empieza) % 7].textContent).forEach((x, i) => { l[i].textContent = x; }); pinta(); addEventListener('resize', pinta); }
}
document.addEventListener('visibilitychange', () => document.hidden ? A.quieto() : A.mover()); addEventListener('pageshow', () => A.mover());
