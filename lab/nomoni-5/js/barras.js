// Las barras a lápiz de "Cómo nos fue", para la pantalla y para la página que se manda. Se dibujan en dos hojas: azul, el relleno; tinta, el borde.
/* global Lapiz */
import { granoDe } from './acompanante.js';
import * as Asp from './aspecto.js';
const AZUL = { dia: [77, 99, 196], noche: [152, 169, 246] }, VIDA = .45;
export function hojas(w, h, s, noche, v = 0) { return [noche ? AZUL.noche : AZUL.dia, noche ? Asp.NOCHE.tiza : Asp.DIA.grafito].map(c => { const o = new Lapiz.Hoja(w, h, s, { opaque: false, grafito: c, grain: granoDe(s), imageData: (a, b) => new ImageData(a, b) }); o.variant = v; o.amp = .8; o.vida = VIDA; return o; }); }
export const lienzo = o => { o.revelar(); const c = document.createElement('canvas'); c.width = o.W; c.height = o.H; c.getContext('2d').putImageData(o.img, 0, 0); return c; };
export function animado(w, h, pinta) { // tres dibujos en una imagen, que el CSS turna: es como el botón
  const s = 2, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w * s; c.height = h * s * 3;
  for (let v = 0; v < 3; v++) { const l = hojas(w, h, s, Asp.esNoche(), v); pinta(...l, 0, 0, w, h); for (const o of l) x.drawImage(lienzo(o), 0, h * s * v); } return `url(${c.toDataURL()})`;
}
export const ALTO = 20;
export function barra(azul, tinta, x, y, w, parte, semilla = 0) { // parte: de 0 a 1, contra la más larga
  const W = Math.max(9, (w - 6) * parte), a = y + 4, b = y + ALTO - 3, x0 = x + 3, zig = [], o = { w: 2.2, p: 2, wob: .5, tin: 1, tout: 3 }; for (let k = 0, v = x0 + 2; v < x0 + W - 1; k++, v += 3.1) zig.push([v, k % 2 ? a + 2 : b - 2]); if (zig.length > 1) azul.trazo(zig, { w: 3.4, p: 1.5, wob: .5, tin: 1, tout: 2, seed: 20 + semilla });
  tinta.trazo([[x0, b], [x0 + .5, a - 1]], { ...o, seed: 60 + semilla }); tinta.trazo([[x0 - 1, a], [x0 + W / 2, a - .8], [x0 + W, a + .4]], { ...o, seed: 160 + semilla }); tinta.trazo([[x0 + W, a - .5], [x0 + W - .4, b + 1]], { ...o, seed: 260 + semilla }); tinta.trazo([[x0 + W, b], [x0 + W / 2, b + .8], [x0 - 1, b - .3]], { ...o, seed: 360 + semilla });
}
