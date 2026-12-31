// La tarjeta de "Cómo nos fue": una imagen de 1080 de ancho, siempre de día, con él, su frase y las cinco categorías más grandes. Nunca lleva montos.
/* global Lapiz, Personaje */
import { t, nombreMes } from './util.js';
import * as A from './acompanante.js';
import * as Asp from './aspecto.js';
import * as N from './nube.js';
import * as Ba from './barras.js';
const S = 3, W = 360, M = 30, TINTA = '#1e1b1f', SUAVE = '#6a636c', ESCENA = 180, FILA = 46, imageData = (a, b) => new ImageData(a, b);
function el(gesto) { // él, en el momento que mejor muestra ese gesto
  const o = new Lapiz.Hoja(W, ESCENA, S, { ...Asp.DIA, capa: true, grain: A.granoDe(S), imageData }), yo = new Personaje.Actor(), [g, s] = A.POSES[gesto]; o.vida = .45; o.amp = .77; yo.gesto(g, 0); yo.asentar(s);
  Personaje.dibujar(o, yo.p, A.conCosas(A.escenaPara(W, ESCENA), gesto, s), s, g, 99); return Ba.lienzo(o);
}
export async function tarjeta(m) {
  await document.fonts.ready; const cats = m.cats.slice(0, 5), c = document.createElement('canvas'), x = c.getContext('2d'), letra = n => { x.font = `${n}px "Patrick Hand", system-ui, sans-serif`; };
  const renglones = (s, w) => { const r = []; for (const p of s.split(' ')) { const u = r.length ? r.at(-1) + ' ' + p : p; if (r.length && x.measureText(u).width <= w) r[r.length - 1] = u; else r.push(p); } return r; };
  letra(19); let f = m.frase ? renglones(m.frase, 250) : []; if (f.length === 2) { const g = renglones(m.frase, x.measureText(m.frase).width * .57); if (g.length === 2) f = g; } // que los dos renglones queden parejos
  const nw = f.length ? Math.max(...f.map(s => x.measureText(s).width)) + 42 : 0, nh = f.length * 24 + 22, arriba = 50 + (f.length ? nh + 22 : 0), dib = arriba + ESCENA + 48, Hh = dib + cats.length * FILA + 52;
  c.width = W * S; c.height = Hh * S; const papel = new Lapiz.Hoja(W, Hh, S, { ...Asp.DIA, grain: A.granoDe(S), imageData }); x.putImageData(papel.img, 0, 0); x.scale(S, S); x.textBaseline = 'alphabetic';
  const pone = (s, X, Y, n, color = TINTA, donde = 'center') => { letra(n); x.textAlign = donde; x.fillStyle = color; x.fillText(s, X, Y); };
  pone(nombreMes(m.mes, true), W / 2, 36, 19, SUAVE); x.drawImage(el(m.gesto), 0, arriba, W, ESCENA);
  if (f.length) { const n = N.hacer(Math.round(nw), nh, Asp.DIA), q = document.createElement('canvas'); q.width = n.cuadros[0].width; q.height = n.cuadros[0].height; q.getContext('2d').putImageData(n.cuadros[0], 0, 0); x.drawImage(q, (W - n.W) / 2, 60 - n.borde, n.W, n.H); f.forEach((s, i) => pone(s, W / 2, 60 + 29 + i * 24, 19)); }
  pone(t('seFue'), W / 2, dib - 14, 22); const hojas = Ba.hojas(W, Hh, S, false); cats.forEach((k, i) => { pone(t('cat_' + k.cat), M + 2, dib + i * FILA + 16, 18, TINTA, 'left'); Ba.barra(...hojas, M, dib + i * FILA + 20, W - M * 2, k.total / cats[0].total, i * 7); }); hojas.forEach(o => x.drawImage(Ba.lienzo(o), 0, 0, W, Hh));
  letra(20); const a = t('app'), uno = a.slice(0, 2), w1 = x.measureText(uno).width, w2 = x.measureText(a.slice(2)).width; pone(uno, (W - w1 - w2) / 2, Hh - 20, 20, TINTA, 'left'); pone(a.slice(2), (W - w1 - w2) / 2 + w1, Hh - 20, 20, '#8b838d', 'left');
  const blob = await new Promise(r => c.toBlob(r, 'image/png')); return new File([blob], 'nomoni.png', { type: 'image/png' });
}
