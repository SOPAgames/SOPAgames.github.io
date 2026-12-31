// La página que abre un amigo: él, haciendo lo de esa frase y pensándola. Un toque lo repite. La excusa de un hábito no la piensa él: va escrita, sin nube.
import * as A from './js/acompanante.js';
import * as N from './js/nube.js';
import * as Bo from './js/boton.js';
import { $ } from './js/dom.js';
import { n } from './reenviar.js';
const { con, gesto, excusa } = document.body.dataset, frase = con && n ? con.replace('{n}', n).replace('{v}', n === 1 ? '1 vez' : `${n} veces`).replace(/(\d) /, '$1\u00a0') : document.body.dataset.frase; let espera;
const hacer = () => { clearTimeout(espera); A.mostrar('sillon', true); espera = setTimeout(() => A.mostrar(gesto, true), 900); };
A.montar($('personaje')); A.pintarDeNuevo(); A.mostrar('sillon'); if (excusa) $('globo').textContent = frase; else { N.lugar($('globo')); N.decir(frase); } Bo.montar(); hacer(); $('escenario').onclick = hacer;
document.addEventListener('visibilitychange', () => document.hidden ? A.quieto() : A.mover()); addEventListener('pageshow', () => A.mover());
