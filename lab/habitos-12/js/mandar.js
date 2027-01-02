// "Compartir" (hasta la 11, "Mandar"): el avioncito. Va siempre abajo de la nube, en el mismo lugar y a la misma distancia, en toda la app: lo pidió Roque. Vive adentro del renglón de la nube, así la sigue adonde vaya (habitos.css, "Compartir").
import * as P from './puente.js';
import { el, t, nota } from './util.js';
const AVION = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 4 3.5 10.6l6.4 2.6M20.5 4l-6 16-4.6-6.8M20.5 4 9.9 13.2"/></svg>';
export function boton(link) { // link: devuelve la dirección, y si lleva, el mensaje que la acompaña
  const b = el('button', { type: 'button', className: 'avion', onclick: async e => { e.stopPropagation(); if (await P.compartirLink(...[].concat(link())) === false) nota(t('copiado')); } }); b.innerHTML = AVION; b.append(t('mandar')); return b;
}
export function abajoDe(nube, link) { // después de cada N.decir(): si no hay nube, no hay nada que mandar
  const s = nube.querySelector('span'); if (!s) return; const ya = s.querySelector('.avion'), b = boton(link); if (ya) ya.onclick = b.onclick; else s.append(b);
}
