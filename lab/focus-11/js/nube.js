// Lo que piensa el personaje: una nube de historieta con circulitos que bajan hasta su cabeza. Adentro va una frase, o unos segundos de un sueño.
// En el descanso largo la frase va suelta, como una leyenda, porque el sueño ya ocupa la pantalla.
/* global Lapiz, Acciones */
import * as Asp from './aspecto.js';
import * as Su from './suenos.js';
import { granoDe, cuandoTrace } from './acompanante.js';
import { $, el } from './util.js';
const { curve, hash } = Lapiz, { ovalo, cerrar, vivo } = Acciones, BORDE = 17, COLA = 42, S = 2;
let g = null, cuadros = [], lazo = 0, t = 0; const dichos = new WeakMap();
export function lugar(e) { g = e; clearTimeout(lazo); dibujar(); sonar(); } // la nube es una sola: va a la pantalla que se esté mirando
function poner(clave, clase, ...hijos) { if (dichos.get(g) === clave) return false; dichos.set(g, clave); cuadros = []; clearTimeout(lazo); g.className = clase; g.replaceChildren(...hijos); if (clase.includes('nube')) document.fonts.ready.then(dibujar); return true; }
const fondo = () => el('canvas', { className: 'contorno', 'aria-hidden': 'true' });
export function decir(texto, suelta, clase = '') { if (!texto) return poner('', ''); poner(`${texto}|${!!suelta}`, suelta ? 'leyenda' : 'nube ' + clase, ...(suelta ? [] : [fondo()]), el('span', { textContent: texto })); }
export function irse() { // el sueño se borra entero antes de que aparezca otra cosa
  const e = g; if (!e.firstChild) return; e.classList.add('yendose'); dichos.set(e, 'yendose'); setTimeout(() => { if (dichos.get(e) !== 'yendose') return; dichos.set(e, ''); e.className = ''; e.replaceChildren(); }, 320);
}
export function escena(id) { if (poner('sueño ' + id, 'nube escena', fondo(), el('span', {}, el('canvas', { className: 'suenito', 'aria-hidden': 'true' })))) sonar(); }
function sonar() { // el sueño de adentro se mueve solo; con la pantalla escondida se frena
  clearTimeout(lazo); const id = /^sueño (.*)/.exec(dichos.get(g))?.[1], c = g?.querySelector('.suenito'); if (!id || !c) return; let antes = performance.now(), n = 0;
  const cuadro = () => {
    if (!c.isConnected) return; const ya = performance.now(); if (document.hidden || !c.offsetWidth) { antes = ya; lazo = setTimeout(cuadro, 400); return; }
    const d = Math.min(3, devicePixelRatio || 1), w = c.offsetWidth, h = c.offsetHeight; if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); Su.soltar(); } if (!Su.listo(id, 'nube')) Su.preparar(id, w, h, d, granoDe, 'nube', true);
    t += Math.min(.2, (ya - antes) / 1000); antes = ya; Su.pintar(c.getContext('2d'), t, [0, 3, 1, 4, 2, 5][(n = Math.floor(t * 3)) % 6], .45); const costo = performance.now() - ya; lazo = setTimeout(cuadro, Math.max(20, 62 - costo));
  }; cuadro();
}
export function hacer(w, h, colores = Asp.hoja()) { // las tres versiones del contorno para un texto de w x h; también las usa el video
  const W = w + BORDE * 2, H = h + BORDE + COLA, x = W / 2, y = BORDE + h / 2, pts = [], forma = [];
  for (let i = 0; i < 240; i++) { const a = i / 240 * Math.PI * 2, C = Math.cos(a), N = Math.sin(a), r = Math.pow(Math.pow(Math.abs(C) / (w / 2), 3.4) + Math.pow(Math.abs(N) / (h / 2), 3.4), -1 / 3.4); forma.push([x + C * r, y + N * r]); }
  let L = 0; const largo = forma.map((p, i) => { const q = forma[(i + 1) % 240], z = L; L += Math.hypot(q[0] - p[0], q[1] - p[1]); return z; }), n = Math.round(L / 46);
  forma.forEach((p, i) => { const a = forma[(i + 239) % 240], b = forma[(i + 1) % 240], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = largo[i] / L * n + .3, k = 11 * Math.pow(Math.sin((u % 1) * Math.PI), .55) * (.75 + .4 * hash(Math.floor(u) % n)); pts.push([p[0] + (b[1] - a[1]) / l * k, p[1] - (b[0] - a[0]) / l * k]); });
  const bolas = [[x + 58, h + BORDE + 16, 8], [x + 48, h + BORDE + 27, 5.5], [x + 41, h + BORDE + 36, 3.4]];
  return { W, H, borde: BORDE, cuadros: [0, 1, 2].map(v => { const o = new Lapiz.Hoja(W, H, S, { ...colores, capa: true, grain: granoDe(S), imageData: (a, b) => new ImageData(a, b) }); o.variant = v; o.amp = .8; o.vida = .45; Acciones.version(o);
    for (const [f, sd, q] of [[pts, 1, 1], ...bolas.map(([a, b, r], i) => [ovalo(a, b, r * 1.15, r, 12), 5 + i, .8])]) { const z = cerrar(vivo(sd === 1 ? f : curve(f, true, 2), sd, 1, 50)); o.relleno(z, { tapa: 1, white: 1 }); if (sd === 1) o.relleno(z, { agua: [150, 160, 192], f: (a, b) => .30 * Math.max(0, (b - y) / (h / 2)) }); o.trazo(z, { w: 3.4 * q, p: 2.2, seed: sd * 7, wob: .5, tin: 3, tout: 5, cortes: sd === 1 ? .1 : 0 }); }
    o.revelar(); return o.img; }) };
}
export function dibujar() { // se turnan con el trazo del personaje
  const c = g?.querySelector('.contorno'), s = g?.querySelector('span'); if (!c || !s.offsetWidth) return; const o = hacer(s.offsetWidth, s.offsetHeight); cuadros = o.cuadros;
  c.width = cuadros[0].width; c.height = cuadros[0].height; c.style.cssText = `width:${o.W}px;height:${o.H}px;left:${s.offsetLeft - BORDE}px;top:${s.offsetTop - BORDE}px`; turno(0);
}
const turno = n => { const c = cuadros.length && g.querySelector('.contorno'); if (c) c.getContext('2d').putImageData(cuadros[n % 3], 0, 0); };
cuandoTrace(turno); addEventListener('resize', dibujar);
