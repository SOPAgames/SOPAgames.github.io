// La página que abre un amigo: él, haciendo lo de esa frase y pensándola. Un toque lo repite.
import * as A from './js/acompanante.js';
import * as N from './js/nube.js';
import * as Bo from './js/boton.js';
import { $ } from './js/dom.js';
import './reenviar.js';
const { frase, gesto } = document.body.dataset; let espera;
const hacer = () => { clearTimeout(espera); A.mostrar('sillon', true); espera = setTimeout(() => A.mostrar(gesto, true), 900); };
A.montar($('personaje')); A.pintarDeNuevo(); A.mostrar('sillon'); N.lugar($('globo')); N.decir(frase); Bo.montar(); hacer(); $('escenario').onclick = hacer;
document.addEventListener('visibilitychange', () => document.hidden ? A.quieto() : A.mover()); addEventListener('pageshow', () => A.mover());
