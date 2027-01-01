// La página que abre un amigo cuando le mandan una animación larga. Un toque la repite.
import { reenviar } from './comun.js';
import * as A from './js/acompanante.js';
import * as Bo from './js/boton.js';
import { pasar } from './js/escena.js';
import { $ } from './js/dom.js';
const { larga, frase } = document.body.dataset, hacer = () => pasar($('toma'), larga, { frase, pie: -20, arriba: 0 });
A.texturaDelFondo(); Bo.montar(); reenviar(); hacer(); $('toma').onclick = hacer;
