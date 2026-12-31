// La página que abre un amigo cuando le mandan una escena de "Los intentos". Un toque la repite.
import * as A from './js/acompanante.js';
import * as Bo from './js/boton.js';
import { pasar } from './js/escena.js';
import { $ } from './js/dom.js';
import './reenviar.js';
const hacer = () => pasar($('toma'), document.body.dataset.intento, { suelo: .9, pie: -26, arriba: innerHeight <= 620 ? 116 : 146 });
A.texturaDelFondo(); Bo.montar(); hacer(); $('toma').onclick = hacer;
