// Las barras a lápiz, para Tu tiempo y para la tarjeta. Quietas: se dibujan una vez. Cada día apila sus etiquetas, con su color, hasta el total.
/* global Lapiz */
import { granoDe } from './acompanante.js';
import * as Asp from './aspecto.js';
export const alto = capas => capas.reduce((n, c) => n + c[1], 0);
const claro = c => Asp.esNoche() ? `rgb(${c.match(/\w\w/g).map(x => Math.min(255, Math.round(parseInt(x, 16) * 1.25))).join(' ')})` : c; // igual que .punto, de noche
export function barras(w, h, dias, tope, ancho = 26) { // dias: por cada uno, [[color, cuánto]...] de abajo para arriba. Devuelve un canvas de w x h, con la línea de base dibujada
  const s = 2, hoja = () => { const H = new Lapiz.Hoja(w, h, s, { ...Asp.suelta(), grain: granoDe(s), imageData: (a, b) => new ImageData(a, b) }); H.amp = 1.2; return H; };
  const colores = new Map(), tinta = hoja(), col = w / dias.length, b = Math.min(ancho, col - 3), piso = h - 4, fino = b < 14, m = fino ? 1 : 2.5, CHICO = 4;
  dias.forEach((capas, i) => {
    const n = alto(capas); if (!n) return; const x = i * col + (col - b) / 2, H = Math.max(CHICO, n / tope * (piso - 5)), y = piso - H, t = { w: fino ? 1.6 : 2.2, p: 2.2, wob: fino ? .25 : .5, tin: 1, tout: 2 };
    let altos = capas.map(c => Math.max(CHICO, c[1] / n * H)); const sobra = H / altos.reduce((a, z) => a + z); altos = altos.map(z => z * sobra); // una etiqueta de pocos minutos igual se ve
    let abajo = piso; capas.forEach(([color], j) => {
      const arriba = abajo - altos[j], zig = []; for (let k = 0, v = abajo - 1; v > arriba + 1; k++, v -= 3.1) zig.push([x + (k % 2 ? b - m : m), v]); if (zig.length === 1) zig.push([x + b - m, abajo - 1.6]);
      if (!colores.has(color)) colores.set(color, hoja()); if (zig.length) colores.get(color).trazo(zig, { w: 3.4, p: 1.5, wob: .5, tin: 1, tout: 2, seed: 20 + i + j * 40 });
      if (j) tinta.trazo([[x, abajo], [x + b, abajo + (fino ? 0 : .5)]], { ...t, w: t.w * .8, p: 1.8, seed: 360 + i + j * 40 }); abajo = arriba;
    });
    tinta.trazo([[x, piso], [x + .4, y - 1]], { ...t, seed: 60 + i }); tinta.trazo([[x - 1, y], [x + b + 1, y + (fino ? 0 : .8)]], { ...t, seed: 160 + i }); tinta.trazo([[x + b, y - .5], [x + b - .3, piso]], { ...t, seed: 260 + i }); // tres trazos sueltos, que se pasan apenas en las esquinas
  });
  tinta.trazo([[1, piso + 1], [w / 2, piso + .4], [w - 1, piso + 1]], { w: 2, p: 1.5, wob: .7, tin: 3, tout: 8, seed: 9 });
  const pasar = (H, color) => { H.revelar(); const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = H.W; c.height = H.H; x.putImageData(H.img, 0, 0); if (color) { x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); } return c; };
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = tinta.W; c.height = tinta.H; for (const [color, H] of colores) x.drawImage(pasar(H, claro(color)), 0, 0); x.drawImage(pasar(tinta), 0, 0); return c;
}
