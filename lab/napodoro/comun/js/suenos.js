// Los sueños: el personaje haciendo algo (arte/acciones.js) entre cosas sueltas (arte/objetos.js), sobre el papel de la app.
/* global Lapiz, Acciones, Objetos */
import * as Asp from './aspecto.js';
export const SUENOS = Object.keys(Objetos.ESCENAS);
const W = Acciones.W, lienzo = (a, b) => { const c = document.createElement('canvas'); c.width = a; c.height = b; return c; };
let clara = false, cual = null, S = 0, K = 0, E = null, hoja, actor, frente, planos = [], obra = 0, grano, dueno = null;
const nueva = (w, h, per, sola) => new Lapiz.Hoja(w, h, S, { ...(clara ? Asp.DIA : Asp.hoja()), sola, capa: true, per, grain: grano(S), imageData: (a, b) => new ImageData(a, b) });
const seVa = p => p.piso?.[0] === 'agua' || p.piso?.[0] === 'papeles'; // el piso que se pierde hacia abajo
const zoom = (w, h) => Math.min(w / (E.ancho || W), h / (E.ventana[1] - E.ventana[0]));
export function preparar(id, w, h, dpr, granoDe, quien, enNube = false) { // quien: es uno solo, y lo usan el personaje y la nubecita. En la nubecita siempre es de día, porque va sobre blanco. Los planos se pintan de a uno, para no trabar
  soltar(); clara = enNube; cual = id; dueno = quien; E = Objetos.ESCENAS[id]; grano = granoDe; K = zoom(w, h); S = Math.min(3, dpr * K);
  hoja = nueva(W, E.ventana[1] + 30, 0, Asp.esNoche() && !clara ? .25 : 1); actor = lienzo(hoja.W, hoja.H); planos = E.planos.map(() => null); let i = 0;
  const paso = () => { const p = E.planos[i], H = nueva(p.per, p.h, p.per); H.amp = .8; H.vida = .6; H.variant = 0; Acciones.version(H); Objetos.plano(H, p); H.revelar(); const c = lienzo(H.W, H.H), x = c.getContext('2d'); x.putImageData(H.img, 0, 0);
    if (seVa(p)) { x.globalCompositeOperation = 'destination-in'; const g = x.createLinearGradient(0, H.H * .5, 0, H.H * .97); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(0, 0, H.W, H.H); }
    planos[i++] = c; if (i < E.planos.length) obra = setTimeout(paso, 16); }; paso();
}
export function soltar() { clearTimeout(obra); cual = E = hoja = actor = frente = null; planos = []; }
let lazo = 0, suT = 0;
export const parar = () => clearTimeout(lazo);
export function correr(c, id, granoDe, enNube) { // un sueño que se mueve solo en su lienzo, aparte de él: es uno a la vez. Con la pantalla escondida se frena
  parar(); let antes = performance.now(); const quien = enNube ? 'nube' : 'arriba';
  const cuadro = () => {
    if (!c.isConnected) return; const ya = performance.now(); if (document.hidden || !c.offsetWidth) { antes = ya; lazo = setTimeout(cuadro, 400); return; }
    const d = Math.min(3, devicePixelRatio || 1), w = c.offsetWidth, h = c.offsetHeight; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); soltar(); } if (!listo(id, quien)) preparar(id, w, h, d, granoDe, quien, enNube);
    suT += Math.min(.2, (ya - antes) / 1000); antes = ya; pintar(c.getContext('2d'), suT, [0, 3, 1, 4, 2, 5][Math.floor(suT * 3) % 6], .45); const costo = performance.now() - ya; lazo = setTimeout(cuadro, Math.max(16, (enNube ? 62 : 50) - costo, costo * .6));
  }; cuadro();
}
export const listo = (id, quien) => cual === id && dueno === quien;
export function pintar(cx, t, variante, vida) {
  const cv = cx.canvas, [y0, y1] = E.ventana, z = zoom(cv.width, cv.height), x0 = (cv.width - W * z) / 2, base = cv.height - (y1 - y0) * z;
  hoja.vida = vida * .88; hoja.amp = 1.3 * vida; hoja.variant = variante; Acciones.version(hoja); Acciones.ACCION[cual](hoja, t);
  const d = hoja.revelar(); actor.getContext('2d').putImageData(hoja.img, 0, 0, d[0], d[1], d[2] - d[0], d[3] - d[1]); cx.clearRect(0, 0, cv.width, cv.height);
  // Los planos y él parten del mismo lugar (x0): contando los planos desde el borde de la pantalla, las ruedas subían corridas de la loma
  const grupo = del => E.planos.forEach((p, i) => { const im = planos[i]; if (!im || !!p.delante !== del) return; const an = Math.round(p.per * z); const b = !p.llano && E.baja, m = b ? cv.height * .3 : 0; let x = Math.round(x0 - ((p.v * t % p.per) + p.per) % p.per * z); while (x > -m) x -= an; if (b) { const px = x0 + b.x * z, py = base + (b.y - y0) * z; cx.save(); cx.translate(px, py); cx.rotate(b.baja); cx.translate(-px, -py); } for (; x < cv.width + m; x += an) if (x + an > -m) cx.drawImage(im, x, Math.round(base + (p.y - y0) * z), an, Math.round(p.h * z)); if (b) cx.restore(); });
  grupo(false); cx.drawImage(actor, 0, y0 * S, actor.width, actor.height - y0 * S, x0, base, W * z, (actor.height / S - y0) * z); grupo(true);
  if (E.planos.some(seVa)) { const g = cx.createLinearGradient(0, cv.height - 85 * z, 0, cv.height); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); cx.globalCompositeOperation = 'destination-in'; cx.fillStyle = g; cx.fillRect(0, 0, cv.width, cv.height); cx.globalCompositeOperation = 'source-over'; } // el agua se va borrando: si no, se corta en línea recta
}
