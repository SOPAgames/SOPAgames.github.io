// Lo que piensa el personaje: una nube de historieta con circulitos que bajan hasta su cabeza. En los sueños la frase va suelta, como una leyenda.
/* global Lapiz, Acciones */
import * as Asp from './aspecto.js';
import { granoDe, cuandoTrace } from './acompanante.js';
import { $, el } from './util.js';
const { curve, hash } = Lapiz, { ovalo, cerrar, vivo } = Acciones, BORDE = 17, COLA = 42, S = 2;
let cuadros = [], dicho = '';
export function decir(texto, suelta) {
  const g = $('globo'), clave = `${texto || ''}|${!!suelta}`; if (clave === dicho) return; dicho = clave; cuadros = [];
  if (!texto) { g.className = ''; g.replaceChildren(); return; }
  g.className = suelta ? 'leyenda' : 'nube'; g.replaceChildren(...(suelta ? [] : [el('canvas', { 'aria-hidden': 'true' })]), el('span', { textContent: texto })); if (!suelta) document.fonts.ready.then(dibujar);
}
export function dibujar() { // tres versiones del mismo dibujo, que se turnan con el trazo del personaje
  const g = $('globo'), c = g.querySelector('canvas'), s = g.querySelector('span'); if (!c || !s.offsetWidth) return;
  const w = s.offsetWidth, h = s.offsetHeight, W = w + BORDE * 2, H = h + BORDE + COLA, x = W / 2, y = BORDE + h / 2, pts = [], forma = [];
  for (let i = 0; i < 240; i++) { const a = i / 240 * Math.PI * 2, C = Math.cos(a), N = Math.sin(a), r = Math.pow(Math.pow(Math.abs(C) / (w / 2), 3.4) + Math.pow(Math.abs(N) / (h / 2), 3.4), -1 / 3.4); forma.push([x + C * r, y + N * r]); }
  let L = 0; const largo = forma.map((p, i) => { const q = forma[(i + 1) % 240], z = L; L += Math.hypot(q[0] - p[0], q[1] - p[1]); return z; }), n = Math.round(L / 46);
  forma.forEach((p, i) => { const a = forma[(i + 239) % 240], b = forma[(i + 1) % 240], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = largo[i] / L * n + .3, k = 11 * Math.pow(Math.sin((u % 1) * Math.PI), .55) * (.75 + .4 * hash(Math.floor(u) % n)); pts.push([p[0] + (b[1] - a[1]) / l * k, p[1] - (b[0] - a[0]) / l * k]); });
  const bolas = [[x + 58, h + BORDE + 16, 8], [x + 48, h + BORDE + 27, 5.5], [x + 41, h + BORDE + 36, 3.4]];
  cuadros = [0, 1, 2].map(v => { const o = new Lapiz.Hoja(W, H, S, { ...Asp.hoja(), capa: true, grain: granoDe(S), imageData: (a, b) => new ImageData(a, b) }); o.variant = v; o.amp = .8; o.vida = .45; Acciones.version(o);
    for (const [f, sd, g] of [[pts, 1, 1], ...bolas.map(([a, b, r], i) => [ovalo(a, b, r * 1.15, r, 12), 5 + i, .8])]) { const z = cerrar(vivo(sd === 1 ? f : curve(f, true, 2), sd, 1, 50)); o.relleno(z, { tapa: 1, white: 1 }); if (sd === 1) o.relleno(z, { agua: [150, 160, 192], f: (a, b) => .30 * Math.max(0, (b - y) / (h / 2)) }); o.trazo(z, { w: 3.4 * g, p: 2.2, seed: sd * 7, wob: .5, tin: 3, tout: 5, cortes: sd === 1 ? .1 : 0 }); }
    o.revelar(); return o.img; });
  c.width = cuadros[0].width; c.height = cuadros[0].height; c.style.cssText = `width:${W}px;height:${H}px;left:${s.offsetLeft - BORDE}px;top:${s.offsetTop - BORDE}px`; turno(0);
}
const turno = n => { const c = cuadros.length && $('globo').querySelector('canvas'); if (c) c.getContext('2d').putImageData(cuadros[n % 3], 0, 0); };
cuandoTrace(turno); addEventListener('resize', dibujar);
