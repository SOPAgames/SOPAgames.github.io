// Las barras a lápiz, para Tu tiempo y para la tarjeta. Quietas: se dibujan una vez.
/* global Lapiz */
import { granoDe } from './acompanante.js';
import * as Asp from './aspecto.js';
export function barras(w, h, valores, tope, ancho = 26) { // devuelve un canvas de w x h, con la línea de base dibujada
  const s = 2, hoja = () => { const H = new Lapiz.Hoja(w, h, s, { ...Asp.suelta(), grain: granoDe(s), imageData: (a, b) => new ImageData(a, b) }); H.amp = 1.2; return H; };
  const color = hoja(), tinta = hoja(), col = w / valores.length, b = Math.min(ancho, col - 3), piso = h - 4, fino = b < 14;
  valores.forEach((n, i) => {
    if (!n) return; const x = i * col + (col - b) / 2, alto = Math.max(4, n / tope * (piso - 5)), y = piso - alto, zig = [], paso = 3.1, m = fino ? 1 : 2.5;
    for (let k = 0, v = piso - 1; v > y + 1; k++, v -= paso) zig.push([x + (k % 2 ? b - m : m), v]);
    if (zig.length > 1) color.trazo(zig, { w: 3.4, p: 1.5, wob: .5, tin: 1, tout: 2, seed: 20 + i });
    const t = { w: fino ? 1.6 : 2.2, p: 2.2, wob: fino ? .25 : .5, tin: 1, tout: 2 }; // tres trazos sueltos, que se pasan apenas en las esquinas
    tinta.trazo([[x, piso], [x + .4, y - 1]], { ...t, seed: 60 + i }); tinta.trazo([[x - 1, y], [x + b + 1, y + (fino ? 0 : .8)]], { ...t, seed: 160 + i }); tinta.trazo([[x + b, y - .5], [x + b - .3, piso]], { ...t, seed: 260 + i });
  });
  tinta.trazo([[1, piso + 1], [w / 2, piso + .4], [w - 1, piso + 1]], { w: 2, p: 1.5, wob: .7, tin: 3, tout: 8, seed: 9 });
  const pasar = H => { H.revelar(); const c = document.createElement('canvas'); c.width = H.W; c.height = H.H; c.getContext('2d').putImageData(H.img, 0, 0); return c; }, c = pasar(color), x = c.getContext('2d');
  x.globalCompositeOperation = 'source-in'; x.fillStyle = Asp.color('azul'); x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over'; x.drawImage(pasar(tinta), 0, 0); return c;
}
