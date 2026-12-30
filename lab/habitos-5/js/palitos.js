// Los dibujos a lápiz de "Cómo nos fue", para la pantalla y para la tarjeta: la semana en palitos, el mes con los días rodeados y el año en barras.
// Cada uno recibe dos hojas (azul: lo cumplido; tinta: lo demás), dónde va y los días. Un día sin nada no lleva ninguna marca.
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
const filas = dias => Math.max(1, ...dias.map(d => Math.ceil(d.n / 5))), FILA = [46, 34, 28];
export const altoSemana = dias => { const f = filas(dias); return f * FILA[Math.min(f, 3) - 1] + 10; };
export function semana(azul, tinta, x, y, w, h, dias) { // de a cinco, como se cuenta en la pared: cuatro palitos y uno que los cruza
  const col = w / dias.length, f = filas(dias), alto = FILA[Math.min(f, 3) - 1], piso = y + h - 5, paso = Math.min(8.5, (col - 14) / 3.6);
  dias.forEach((d, i) => {
    const cx = x + col * (i + .5); if (!d.n && d.salteado) tinta.trazo([[cx - 8, piso - alto / 2 + 1], [cx + 8, piso - alto / 2]], { w: 2.6, p: 1.1, wob: .5, tin: 2, tout: 4, seed: 700 + i });
    for (let r = 0, queda = d.n; queda > 0; r++, queda -= 5) { const k = Math.min(4, queda), b = piso - 5 - r * alto, a = b - alto + 10, x0 = cx - (k - 1) * paso / 2;
      for (let j = 0; j < k; j++) azul.trazo([[x0 + j * paso + 1, a + (j * 7 % 3)], [x0 + j * paso - .6, b - (j * 5 % 3)]], { w: 3.8, p: 2, wob: .6, tin: 2, tout: 5, seed: 20 + i * 40 + r * 9 + j });
      if (queda >= 5) azul.trazo([[x0 - 6, b - 5], [x0 + 3 * paso + 6, a + 5]], { w: 3.8, p: 2, wob: .7, tin: 2, tout: 6, seed: 26 + i * 40 + r * 9 }); }
  });
  tinta.trazo([[x + 2, piso + 1], [x + w / 2, piso], [x + w - 2, piso + 1]], { w: 2.2, p: 1.2, wob: .8, tin: 4, tout: 9, seed: 9 });
}
export function mes(azul, tinta, x, y, w, h, casillas) { // casillas: siete por renglón, null las de antes del 1. Cuantos más cumplió ese día, más vueltas le da el lápiz
  const col = w / 7, alto = h / Math.ceil(casillas.length / 7), r = Math.min(col, alto) / 2 - 2.5, tope = Math.max(1, ...casillas.map(d => d?.n || 0));
  casillas.forEach((d, i) => {
    if (!d) return; const cx = x + col * (i % 7 + .5), cy = y + alto * (Math.floor(i / 7) + .5); if (!d.n) { if (d.salteado) tinta.trazo([[cx - 6, cy + r - 1], [cx + 6, cy + r - 1.500]], { w: 2.2, p: 1, wob: .4, tin: 2, tout: 3, seed: 700 + i }); return; }
    const vueltas = tope === 1 ? 1 : 1 + Math.round(2 * (d.n - 1) / (tope - 1)), p = [], n = Math.round(24 * (vueltas + .12)); for (let k = 0; k <= n; k++) { const a = -1.9 + k / 24 * Math.PI * 2 + i, q = r - 1.700 * Math.sin(k / 9 + i) - .5 * vueltas; p.push([cx + Math.cos(a) * q * 1.04, cy + Math.sin(a) * q * .96]); }
    azul.trazo(p, { w: 2.7, p: 1.7, wob: .9, tin: 3, tout: 8, seed: 40 + i });
  });
}
export function anio(azul, tinta, x, y, w, h, meses) {
  const col = w / 12, b = Math.min(20, col - 6), piso = y + h - 4, tope = Math.max(1, ...meses.map(m => m.n));
  meses.forEach((m, i) => { if (!m.n) return; const x0 = x + col * i + (col - b) / 2, H = Math.max(6, m.n / tope * (h - 26)), a = piso - H, zig = [], t = { w: 2, p: 2, wob: .4, tin: 1, tout: 2 }; for (let k = 0, v = piso - 2; v > a + 1; k++, v -= 3.1) zig.push([x0 + (k % 2 ? b - 2 : 2), v]); if (zig.length > 1) azul.trazo(zig, { w: 3.4, p: 1.5, wob: .5, tin: 1, tout: 2, seed: 20 + i });
    tinta.trazo([[x0, piso], [x0 + .4, a - 1]], { ...t, seed: 60 + i }); tinta.trazo([[x0 - 1, a], [x0 + b + 1, a + .6]], { ...t, seed: 160 + i }); tinta.trazo([[x0 + b, a - .5], [x0 + b - .3, piso]], { ...t, seed: 260 + i }); });
  tinta.trazo([[x + 2, piso + 1], [x + w / 2, piso], [x + w - 2, piso + 1]], { w: 2.2, p: 1.2, wob: .8, tin: 4, tout: 9, seed: 9 });
}
export const altoAnio = (m, h) => { const tope = Math.max(1, ...m.map(x => x.n)); return m.map(x => x.n ? Math.max(6, x.n / tope * (h - 26)) + 6 : 0); }; // a qué altura va el número de cada barra
