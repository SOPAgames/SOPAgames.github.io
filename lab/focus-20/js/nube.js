// Lo que piensa el personaje: una nube de historieta con circulitos que bajan hasta su cabeza. Adentro va una frase, o unos segundos de un sueño.
// En el descanso largo la frase va suelta, como una leyenda, porque el sueño ya ocupa la pantalla.
/* global Lapiz, Acciones */
import * as Asp from './aspecto.js';
import * as Su from './suenos.js';
import { granoDe, cuandoTrace } from './acompanante.js';
import { el, renglones } from './dom.js';
const { curve, hash } = Lapiz, { ovalo, cerrar, vivo } = Acciones, BORDE = 17, COLA = 42, GRAN = 26, S = 2;
let g = null, cuadros = []; const dichos = new WeakMap();
export function lugar(e) { g = e; dibujar(); sonar(); } // la nube es una sola: va a la pantalla que se esté mirando
function poner(clave, clase, ...hijos) { if (dichos.get(g) === clave) return false; dichos.set(g, clave); cuadros = []; if (g.className.includes('escena')) Su.parar(); g.className = clase; g.replaceChildren(...hijos); if (clase.includes('nube')) document.fonts.ready.then(dibujar); return true; }
const fondo = () => el('canvas', { className: 'contorno', 'aria-hidden': 'true' });
export function decir(texto, suelta, clase = '') { if (!texto) return poner('', ''); poner(`${texto}|${!!suelta}`, suelta ? 'leyenda' : 'nube ' + clase, ...(suelta ? [] : [fondo()]), el('span', {}, ...renglones(texto))); }
export function escena(id) { if (poner('sueño ' + id, 'nube escena', fondo(), el('span', {}, el('canvas', { className: 'suenito', 'aria-hidden': 'true' })))) sonar(); }
function sonar() { const id = /^sueño (.*)/.exec(dichos.get(g))?.[1], c = g?.querySelector('.suenito'); if (id && c) Su.correr(c, id, granoDe, true); }
export function hacer(w, h, colores = Asp.hoja(), gran) { // las tres versiones del contorno para un texto de w x h; también las usa la vista previa del link. gran: la que rodea el sueño, con lomos más grandes y sin circulitos
  const B = gran ? GRAN : BORDE, W = w + B * 2, H = h + B + (gran ? B : COLA), x = W / 2, y = B + h / 2, pts = [], forma = [];
  for (let i = 0; i < 240; i++) { const a = i / 240 * Math.PI * 2, C = Math.cos(a), N = Math.sin(a), r = Math.pow(Math.pow(Math.abs(C) / (w / 2), 3.4) + Math.pow(Math.abs(N) / (h / 2), 3.4), -1 / 3.4); forma.push([x + C * r, y + N * r]); }
  let L = 0; const largo = forma.map((p, i) => { const q = forma[(i + 1) % 240], z = L; L += Math.hypot(q[0] - p[0], q[1] - p[1]); return z; }), n = Math.round(L / (gran ? 78 : 46));
  forma.forEach((p, i) => { const a = forma[(i + 239) % 240], b = forma[(i + 1) % 240], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = largo[i] / L * n + .3, k = (gran ? 18 : 11) * Math.pow(Math.sin((u % 1) * Math.PI), .55) * (.75 + .4 * hash(Math.floor(u) % n)); pts.push([p[0] + (b[1] - a[1]) / l * k, p[1] - (b[0] - a[0]) / l * k]); });
  const bolas = gran ? [] : [[x + 58, h + B + 16, 8], [x + 48, h + B + 27, 5.5], [x + 41, h + B + 36, 3.4]], sombra = gran ? (a, b) => .26 * Math.max(0, (b - y) / (h / 2) - .55) * 2 : (a, b) => .30 * Math.max(0, (b - y) / (h / 2));
  const cuadro = v => { const o = new Lapiz.Hoja(W, H, S, { ...colores, capa: true, grain: granoDe(S), imageData: (a, b) => new ImageData(a, b) }); o.variant = v; o.amp = .8; o.vida = .45; Acciones.version(o);
    for (const [f, sd, q] of [[pts, 1, 1], ...bolas.map(([a, b, r], i) => [ovalo(a, b, r * 1.15, r, 12), 5 + i, .8])]) { const z = cerrar(vivo(sd === 1 ? f : curve(f, true, 2), sd, 1, 50)); o.relleno(z, { tapa: 1, white: 1 }); if (sd === 1) o.relleno(z, { agua: [150, 160, 192], f: sombra }); o.trazo(z, { w: (gran ? 4.2 : 3.4) * q, p: 2.2, seed: sd * 7, wob: .5, tin: 3, tout: 5, cortes: sd === 1 ? .1 : 0 }); }
    o.revelar(); return o.img; };
  return { W, H, borde: B, forma, cuadro, cuadros: gran ? [] : [0, 1, 2].map(cuadro) };
}
export function dibujar() { // se turnan con el trazo del personaje
  const c = g?.querySelector('.contorno'), s = g?.querySelector('span'); if (!c || !s.offsetWidth) return; const o = hacer(s.offsetWidth, s.offsetHeight); cuadros = o.cuadros;
  c.width = cuadros[0].width; c.height = cuadros[0].height; c.style.cssText = `width:${o.W}px;height:${o.H}px;left:${s.offsetLeft - BORDE}px;top:${s.offsetTop - BORDE}px`; turno(0);
}
const turno = n => { if (gran?.cuadros.length && gran.c.offsetWidth) gran.c.getContext('2d').putImageData(gran.cuadros[n % gran.cuadros.length], 0, 0); const c = cuadros.length && g.querySelector('.contorno'); if (c) c.getContext('2d').putImageData(cuadros[n % 3], 0, 0); };
let gran = null;
export function rodear(caja) { // la nube del sueño a pantalla completa: el contorno en el primer lienzo de la caja, y el sueño, en el segundo, recortado con la misma forma
  const [c, sueno] = caja.children, w = caja.offsetWidth - GRAN * 2 - 8, h = caja.offsetHeight - GRAN * 2 - 4, clave = [w, h, Asp.esNoche()].join(); if (w < 60 || h < 60 || gran?.clave === clave) return;
  const o = hacer(w, h, Asp.hoja(), true), yo = gran = { clave, c, cuadros: [o.cuadro(0)] }; c.width = yo.cuadros[0].width; c.height = yo.cuadros[0].height; c.style.cssText = `width:${o.W}px;height:${o.H}px;left:4px;top:2px`; c.getContext('2d').putImageData(yo.cuadros[0], 0, 0);
  for (const v of [1, 2]) setTimeout(() => { if (gran === yo) yo.cuadros.push(o.cuadro(v)); }, 900 + v * 250); // de a uno y cuando ya terminó de aparecer, para no trabar
  const m = document.createElement('canvas'), x = m.getContext('2d'); m.width = w; m.height = h; for (let i = 0; i <= 12; i++) { x.globalAlpha = i === 12 ? 1 : .22; const e = 1 - i * .009; x.beginPath(); for (const [a, b] of o.forma) x.lineTo(w / 2 + (a - o.W / 2) * e, h / 2 + (b - GRAN - h / 2) * e); x.fill(); } // el borde se esfuma
  const url = `url(${m.toDataURL()}) 0 0 / 100% 100%`; sueno.style.cssText = `width:${w}px;height:${h}px;left:${4 + GRAN}px;top:${2 + GRAN}px;-webkit-mask:${url};mask:${url}`;
}
document.fonts?.addEventListener?.('loadingdone', () => dibujar()); // la letra puede llegar después de medir el globo
cuandoTrace(turno); addEventListener('resize', () => { dibujar(); if (gran) rodear(gran.c.parentElement); });
export function globitos(c) { // tres circulitos que bajan del sueño grande hasta él
  const W = 90, H = 62; c.width = W * S; c.height = H * S * 3; [0, 1, 2].forEach(v => { const o = new Lapiz.Hoja(W, H, S, { ...Asp.hoja(), capa: true, grain: granoDe(S), imageData: (a, b) => new ImageData(a, b) }); o.variant = v; o.amp = .8; o.vida = .45; Acciones.version(o);
    [[58, 14, 11], [38, 34, 7.5], [25, 51, 4.6]].forEach(([a, b, r], i) => { const z = cerrar(vivo(curve(ovalo(a, b, r * 1.15, r, 12), true, 2), 5 + i, 1, 50)); o.relleno(z, { tapa: 1, white: 1 }); o.trazo(z, { w: 3, p: 2.2, seed: (5 + i) * 7, wob: .5, tin: 3, tout: 5 }); }); o.revelar(); c.getContext('2d').putImageData(o.img, 0, H * S * v); });
}
