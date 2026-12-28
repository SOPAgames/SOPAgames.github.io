// El botón principal, dibujado como el personaje: cuerpo blanco, borde a lápiz que se mueve y una sombra chica rayada.
// Son tres dibujos en una sola imagen, uno debajo del otro, y el CSS los turna. Así no hace falta ningún reloj, y sirve para cualquier .boton que aparezca.
/* global Lapiz, Acciones */
import * as Asp from './aspecto.js';
import { granoDe } from './acompanante.js';
const { curve } = Lapiz, { cerrar, vivo } = Acciones, S = 2, hechos = new Map(), M = 5;
function dibujo(w, h, calmo) {
  const c = document.createElement('canvas'); c.width = w * S; c.height = h * S * 3; const x = c.getContext('2d'), r = (h - M * 2) / 2, x0 = M + r, x1 = w - M - r, y = h / 2, p = [];
  for (let i = 0; i <= 14; i++) { const a = Math.PI / 2 + i / 14 * Math.PI; p.push([x0 + Math.cos(a) * r, y + Math.sin(a) * r]); } for (let i = 1; i < 12; i++) p.push([x0 + (x1 - x0) * i / 12, M - Math.sin(i / 12 * Math.PI) * 1.6]);
  for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + i / 14 * Math.PI; p.push([x1 + Math.cos(a) * r, y + Math.sin(a) * r]); } for (let i = 1; i < 12; i++) p.push([x1 + (x0 - x1) * i / 12, h - M + Math.sin(i / 12 * Math.PI) * 1.2]);
  for (let v = 0; v < 3; v++) {
    const o = new Lapiz.Hoja(w, h, S, { ...Asp.hoja(), capa: true, grain: granoDe(S), imageData: (a, b) => new ImageData(a, b) }); o.variant = v; o.amp = .8; o.vida = .45; Acciones.version(o); const z = cerrar(vivo(curve(p, true, 3), 900, 1.1, 70));
    if (!calmo) { o.relleno(z, { tapa: 1, white: 1 }); const d = (a, b) => Math.max(0, (a - x1) / r * .62 + (b - y) / r * .8), f = (a, b) => { const u = a > x1 ? d(a, b) : Math.max(0, (b - y) / r) * .8; return .75 * Lapiz.smooth(.38, 1, u); }; o.relleno(z, { agua: [150, 160, 192], f });
      for (let i = 0; i < 9; i++) { const a = x1 + r * .15 - i * 8.5; o.trazo([[a + r * .5, y + r * (.42 + .02 * i)], [a + r * .5 - 7 - i * .5, y + r * .86]], { w: 2.2, p: .62 - i * .04, seed: 910 + i, wob: .5, tin: 3, tout: 7 }); } }
    o.trazo(z, { w: calmo ? 3 : 4.4, p: calmo ? 1.9 : 2.5, seed: 901, wob: .6, tin: 6, tout: 12, cortes: .08 }); if (!calmo) o.trazo(Acciones.corte(z, .42, .98).map(q => [q[0] - .6, q[1] - 1.6]), { w: 2, p: .9, seed: 903, wob: 1.2, tin: 24, tout: 30, cortes: .4 });
    o.revelar(); x.putImageData(o.img, 0, Math.round(h * S * v));
  }
  return `url(${c.toDataURL()})`;
}
function vestir(b) {
  const w = b.offsetWidth, h = b.offsetHeight; if (w < 60 || h < 30) return; const calmo = b.classList.contains('calmo'), k = [w, h, calmo, Asp.esNoche()].join(); if (b.dataset.dibujo === k) return;
  if (!hechos.has(k)) hechos.set(k, dibujo(w, h, calmo)); b.dataset.dibujo = k; b.style.backgroundImage = hechos.get(k);
}
const mide = new ResizeObserver(l => { for (const x of l) vestir(x.target); }), todos = () => document.querySelectorAll('.boton');
export const repasar = () => todos().forEach(vestir); // al pasar de día a noche
export function montar() {
  const ver = () => todos().forEach(b => { if (!b.dataset.mide) { b.dataset.mide = 1; mide.observe(b); } vestir(b); }); ver();
  new MutationObserver(ver).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
}
