// La tarjeta de "Cómo nos fue": una imagen de 1080 de ancho, siempre de día, con lo mismo que se ve en la pantalla.
/* global Lapiz, Personaje */
import { t } from './util.js';
import * as A from './acompanante.js';
import * as Asp from './aspecto.js';
import * as N from './nube.js';
import * as C from './cuentas.js';
import * as L from './palitos.js';
import { casillas } from './fue.js';
const S = 3, W = 360, M = 28, TINTA = '#1e1b1f', SUAVE = '#6a636c', ESCENA = 176, imageData = (a, b) => new ImageData(a, b);
function el(gesto) { // él, en el momento que mejor muestra ese gesto
  const o = new Lapiz.Hoja(W, ESCENA, S, { ...Asp.DIA, capa: true, grain: A.granoDe(S), imageData }), yo = new Personaje.Actor(), [g, s] = A.POSES[gesto]; o.vida = .45; o.amp = .77; yo.gesto(g, 0); yo.asentar(s);
  Personaje.dibujar(o, yo.p, A.conCosas(A.escenaPara(W, ESCENA), gesto, s), s, g, 99); return L.lienzo(o);
}
export async function tarjeta(m) {
  await document.fonts.ready; const sem = m.vista === 'semana', mes = m.vista === 'mes', l = mes ? casillas(m) : null, alto = sem ? L.altoSemana(m.porDia) : mes ? Math.ceil(l.length / 7) * 30 : 104, c = document.createElement('canvas'), x = c.getContext('2d');
  const letra = n => { x.font = `${n}px "Patrick Hand", system-ui, sans-serif`; }, renglones = (s, w) => { const r = []; for (const p of s.split(' ')) { const u = r.length ? r.at(-1) + ' ' + p : p; if (r.length && x.measureText(u).width <= w) r[r.length - 1] = u; else r.push(p); } return r; };
  letra(18); let f = m.frase ? renglones(m.frase, 236) : []; if (f.length === 2) { const w = x.measureText(m.frase).width; f = renglones(m.frase, Math.max(w * .56, ...m.frase.split(' ').map(p => x.measureText(p).width))); if (f.length > 2) f = renglones(m.frase, 236); } // que los dos renglones queden parejos
  const nw = f.length ? Math.max(...f.map(s => x.measureText(s).width)) + 40 : 0, nh = f.length * 23 + 22, arriba = 50 + (f.length ? nh + 22 : 0), dib = arriba + ESCENA + 14 + (mes ? 20 : 0), abajo = dib + alto + (mes ? 0 : 20), pies = [m.firme && `${t('firme')}: ${m.firme.nombre}, ${m.firme.dice}`, m.firme && m.evita && `${t('evita')}: ${m.evita.nombre}`].filter(Boolean), Hh = Math.max(450, Math.ceil(abajo + 46 + (m.empates ? 22 : 0) + pies.length * 23 + 52));
  c.width = W * S; c.height = Hh * S; const papel = new Lapiz.Hoja(W, Hh, S, { ...Asp.DIA, grain: A.granoDe(S), imageData }); x.putImageData(papel.img, 0, 0); x.scale(S, S); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  const pone = (s, X, Y, n, color = TINTA) => { letra(n); for (; n > 11 && x.measureText(s).width > W - M * 1.2; n -= .5) letra(n - .5); x.fillStyle = color; x.fillText(s, X, Y); }, capa = o => x.drawImage(L.lienzo(o), 0, 0, W, Hh), col = (W - M * 2) / m.letras.length;
  pone(m.titulo[0].toUpperCase() + m.titulo.slice(1), W / 2, 36, 19, SUAVE); x.drawImage(el(m.gesto), 0, arriba, W, ESCENA);
  if (f.length) { const n = N.hacer(Math.round(nw), nh, Asp.DIA), q = document.createElement('canvas'); q.width = n.cuadros[0].width; q.height = n.cuadros[0].height; q.getContext('2d').putImageData(n.cuadros[0], 0, 0); x.drawImage(q, (W - n.W) / 2, 60 - n.borde, n.W, n.H); f.forEach((s, i) => pone(s, W / 2, 60 + 28 + i * 23, 18)); }
  const hojas = L.hojas(W, Hh, S, false), an = !sem && !mes ? C.porMes(m.porDia) : null; if (sem) L.semana(...hojas, M, dib, W - M * 2, alto, m.porDia); else if (mes) L.mes(...hojas, M, dib, W - M * 2, alto, l); else L.anio(...hojas, M, dib, W - M * 2, alto, an); hojas.forEach(capa);
  m.letras.forEach((s, i) => pone(s.toUpperCase(), M + col * (i + .5), mes ? dib - 7 : dib + alto + 15, 14, SUAVE)); if (mes) l.forEach((d, i) => { if (d) pone(String(+d.dia.slice(8)), M + col * (i % 7 + .5), dib + 30 * Math.floor(i / 7) + 20, 14, d.n ? TINTA : SUAVE); });
  if (an) { const h = L.altoAnio(an, alto); an.forEach((d, i) => { if (d.n) pone(String(d.n), M + col * (i + .5), dib + alto - h[i] - 4, 13); }); }
  let y = abajo + 34; pone(m.duelo, W / 2, y, 26); if (m.empates) pone(m.empates, W / 2, y += 23, 17, SUAVE); y += 4; for (const s of pies) pone(s, W / 2, y += 23, 17);
  letra(20); const a = t('app'), uno = a.slice(0, 3), w1 = x.measureText(uno).width, w2 = x.measureText(a.slice(3)).width; x.textAlign = 'left'; x.fillStyle = TINTA; x.fillText(uno, (W - w1 - w2) / 2, Hh - 20); x.fillStyle = '#8b838d'; x.fillText(a.slice(3), (W - w1 - w2) / 2 + w1, Hh - 20);
  const blob = await new Promise(f => c.toBlob(f, 'image/png')); return new File([blob], 'nahabit.png', { type: 'image/png' });
}
