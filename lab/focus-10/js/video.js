// El video para mandarle a un amigo: la frase del día, él que la piensa, bosteza y cae redondo, y el nombre de la app. Cinco segundos, sin sonido.
// Se arma entero en el teléfono, cuadro por cuadro, sin esperar a que pase el tiempo. Si el teléfono no puede hacer video, sale una imagen.
/* global Lapiz, Personaje */
import * as Asp from './aspecto.js';
import { escenaPara, conCosas, granoDe } from './acompanante.js';
import { hacer } from './nube.js';
import { mp4 } from './mp4.js';
import { t } from './util.js';
const W = 360, H = 450, S = 2, FPS = 15, DURA = 5, VUELTA = [0, 3, 1, 4, 2, 5], respira = () => new Promise(ok => setTimeout(ok));
function renglones(x, texto, ancho) { // en japonés y chino no hay espacios: ahí corta por letra
  const p = /\s/.test(texto) ? texto.split(/(?<=\s)/) : [...texto], hacerlo = a => { const r = ['']; for (const s of p) if (r.at(-1) && x.measureText((r.at(-1) + s).trimEnd()).width > a) r.push(s); else r[r.length - 1] += s; return r.map(s => s.trim()); };
  const n = hacerlo(ancho).length, oraciones = texto.split(/(?<=[.?!])\s+/); if (n > 1 && oraciones.length === n && oraciones.every(s => x.measureText(s).width <= ancho)) return oraciones; let a = ancho; while (a > 60 && hacerlo(a - 6).length === n) a -= 6; return hacerlo(a); // el mismo largo en todos los renglones
}
async function escena(frase) {
  const c = document.createElement('canvas'), x = c.getContext('2d', { alpha: false }), letra = getComputedStyle(document.body).fontFamily; c.width = W * S; c.height = H * S; await Promise.all([frase, t('app'), t('queEs')].map(s => document.fonts.load(`40px ${letra}`, s))).catch(() => {});
  x.font = `${25 * S}px ${letra}`; const r = renglones(x, frase, 262 * S), alto = 30, w = Math.max(...r.map(s => x.measureText(s).width)) / S + 44, n = hacer(Math.round(w), r.length * alto + 22, Asp.DIA), nubes = n.cuadros.map(im => { const k = document.createElement('canvas'); k.width = im.width; k.height = im.height; k.getContext('2d').putImageData(im, 0, 0); return k; });
  const arriba = 14, y0 = arriba + r.length * alto + 22 + 34, h = H - 82 - y0, o = new Lapiz.Hoja(W, H, S, { ...Asp.DIA, grain: granoDe(S), imageData: (a, b) => new ImageData(a, b) }), a = new Personaje.Actor(), e = escenaPara(W, h); o.vida = .45; o.amp = .77; e.base += y0; a.gesto('cae', 0); a.asentar(0); let antes = 0;
  const renglon = (s, yy, px, color) => { x.font = `${px * S}px ${letra}`; x.fillStyle = color; x.textAlign = 'center'; x.fillText(s, W * S / 2, yy * S); };
  return { c, cuadro(q) { // q: segundos
    const v = Math.floor(q * 3); a.avanzar(Math.max(0, q - antes), q); antes = q; o.variant = VUELTA[v % 6]; Personaje.dibujar(o, a.p, conCosas({ ...e }, 'cae', q), q, 'cae', 99); o.revelar(); x.putImageData(o.img, 0, 0);
    x.drawImage(nubes[v % 3], Math.round((W - n.W) / 2 * S), (arriba - 6) * S); r.forEach((s, i) => renglon(s, arriba - 6 + n.borde + 11 + alto * (i + .74), 25, '#1e1b1f')); renglon(t('app'), H - 42, 34, '#1e1b1f'); renglon(t('queEs'), H - 14, 17, '#6a636c');
  } };
}
const imagen = c => new Promise(ok => c.toBlob(b => ok(new File([b], t('archivoFrase') + '.png', { type: 'image/png' })), 'image/png'));
async function config() { if (!('VideoEncoder' in window)) return null; for (const codec of ['avc1.640020', 'avc1.4d0020', 'avc1.42e020']) { const c = { codec, width: W * S, height: H * S, bitrate: 2500000, framerate: FPS, avc: { format: 'avc' } }; try { if ((await VideoEncoder.isConfigSupported(c)).supported) return c; } catch { /* el que sigue */ } } return null; }
const hechos = new Map();
export function video(frase) { if (!hechos.has(frase)) hechos.set(frase, armar(frase).catch(e => { hechos.delete(frase); throw e; })); return hechos.get(frase); }
async function armar(frase) { // { archivo, imagen }: imagen es el primer cuadro
  const E = await escena(frase); E.cuadro(0); const foto = await imagen(E.c), cfg = await config(); if (!cfg) return { archivo: foto, imagen: foto };
  const cuadros = [], n = DURA * FPS; let avcC = null, falla = null;
  const enc = new VideoEncoder({ output: (c, m) => { const d = m?.decoderConfig?.description; if (d) avcC = new Uint8Array(d.buffer ? d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength) : d.slice(0)); const datos = new Uint8Array(c.byteLength); c.copyTo(datos); cuadros.push({ datos, clave: c.type === 'key' }); }, error: x => { falla = x; } });
  try {
    enc.configure(cfg); for (let i = 0; i < n && !falla; i++) { if (i) E.cuadro(i / FPS); const f = new VideoFrame(E.c, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) }); enc.encode(f, { keyFrame: i % 30 === 0 }); f.close(); if (i % 2) await respira(); } await enc.flush();
    if (falla || !avcC || !cuadros.length) throw falla || new Error('sin cuadros'); return { archivo: new File(mp4({ w: W * S, h: H * S, fps: FPS, avcC, cuadros }), t('archivoFrase') + '.mp4', { type: 'video/mp4' }), imagen: foto };
  } catch { return { archivo: foto, imagen: foto }; } finally { try { enc.close(); } catch { /* ya estaba cerrado */ } }
}
