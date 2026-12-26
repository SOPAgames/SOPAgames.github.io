// Lo que acompaña al reloj. PROVISORIO: el personaje de tinta y color, copiado de la prueba 2.
// El reloj solo le dice qué pasó (mostrar), y esta pieza decide cómo se ve. Se puede cambiar entera sin tocar lo demás.
/* global Lapiz, Personaje */
const brazos = { aLx: -128, aLy: 72, aLm: 26, aRx: 128, aRy: 72, aRm: 26, hoS: 140, hoX: 108 };
const guino = t => { const q = t % 3.7; return q > 3.4 && q < 3.56 ? 1 : 0; };
Object.assign(Personaje.GESTOS, {
  calma: t => ({ ...brazos, sy: 1 + .012 * Math.sin(t * 2), fy: .64, mw: 17, mc: .55, blush: .85, lidL: guino(t), lidR: guino(t), tuL: .06 * Math.sin(t * 1.3), lx: .12 * Math.sin(t * .7) }),
  contento: t => ({ ...Personaje.GESTOS.cuenta(t), dream: 0, zoom: 1, talk: 0, mo: .5 }),
  medio: t => ({ ...Personaje.GESTOS.despierta(4.9), sy: .96 + .01 * Math.sin(t * 1.6) })
});
const POSES = { calma: ['calma', 1.2], duerme: ['duerme', 1.8], pausa: ['medio', 0], queja: ['quejoso', 5.3], sueno: ['cuenta', 1.5], contento: ['contento', 1.5] }; // gesto, y el momento que mejor lo muestra
const RESPIRA = { calma: 1, duerme: 1, pausa: 1 }; // movimientos chicos y lentos: siguen aunque el iPhone pida reducir movimiento. En las demás queda vivo solo el trazo
const DE_GOLPE = { sueno: 1, queja: 1 }; // la nube y el antifaz no se pueden transformar en nada: van por corte
const menosMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
const actor = new Personaje.Actor(), granos = {};
let cv, cx, ojo, hoja, w = 0, h = 0, pose = null, t = 0, cambio = 0, antes = 0, reloj = 0, turno = 0, trazo = 0, desde = 0, papel = [246, 241, 230], tope = 3;

export function escenaPara(w, h, conNube) {
  const k = conNube ? Math.min((w - 12) / 350, (h - 20) / 462) : Math.min((w - 12) / 430, (h - 24) / 350), base = Math.round(h - 20 * Math.max(.6, k));
  return { w, h, cx: w / 2, base, k, nube: { x: w / 2 - 4 * k, y: base - 296 * k * .84 - 60 * k - 64 * k, rx: 140 * k, ry: 64 * k } };
}
export const granoDe = s => granos[s] ||= Lapiz.makeGrain(Lapiz.G, s);
const hojaNueva = (w, h, s, papel) => new Lapiz.Hoja(w, h, s, { papel, grain: granoDe(s), imageData: (a, b) => new ImageData(a, b) });
// Papel oscuro: el contorno y las zetas se pierden, porque la tinta es negra. Se resuelve cuando se elija el estilo.
export function montar(canvas) { cv = canvas; cx = cv.getContext('2d'); ojo = new ResizeObserver(medir); ojo.observe(cv.parentElement); }
export function mudar(lugar) { if (cv.parentElement !== lugar) { ojo.disconnect(); lugar.append(cv); ojo.observe(lugar); medir(); } mover(); } // es uno solo: va a la pantalla que se esté mirando
export function papelDe(rgb) { papel = rgb; w = 0; medir(); texturaDelFondo(); }
function texturaDelFondo() { // el mismo papel del dibujo, repetido en toda la app: si no, se ve el rectángulo donde está el personaje
  const s = 2, lado = Lapiz.G / s, H = hojaNueva(lado, lado, s, papel), c = document.createElement('canvas'); c.width = H.W; c.height = H.H; c.getContext('2d').putImageData(H.img, 0, 0);
  document.documentElement.style.setProperty('--grano', `url(${c.toDataURL()}) 0 0 / ${lado}px`);
}
function medir() {
  const r = cv.parentElement.getBoundingClientRect(), W = Math.min(360, Math.floor(r.width)), H = Math.floor(Math.min(r.height, 350));
  if (W < 60 || H < 60 || (W === w && H === h)) return;
  w = W; h = H; const s = Math.max(2, Math.min(tope, Math.ceil(devicePixelRatio || 1)));
  hoja = hojaNueva(w, h, s, papel); hoja.vida = 1.25; hoja.amp = 2.1; cv.width = hoja.W; cv.height = hoja.H; cv.style.width = w + 'px'; cv.style.height = h + 'px';
  if (pose) { pintar(); cx.putImageData(hoja.img, 0, 0); }
}
function pintar() {
  const g = POSES[pose][0], ya = performance.now(); if (ya - desde > 140) { desde = ya; cv.trazo = ++trazo; } hoja.variant = [0, 3, 1, 4, 2, 5][trazo % 6]; // el trazo cambia 6 veces por segundo, se dibuje lo que se dibuje: atado a los dibujos, después de cada toque temblaba acelerado
  Personaje.dibujar(hoja, actor.p, escenaPara(w, h, g === 'cuenta'), t, g, 99);
  if (papel[0] < 128) { const b = hoja.w; for (let i = 0; i < b.length; i++) if (b[i]) b[i] = b[i] > .7 ? 1.2 : b[i] * 1.2; } // sobre oscuro, el blanco tiene que tapar del todo o se ve sucio
  const d = hoja.revelar(); if (d[2] > d[0]) cx.putImageData(hoja.img, 0, 0, d[0], d[1], d[2] - d[0], d[3] - d[1]);
}
export function mostrar(p, seguido) { // seguido: pasa de una pose a la otra; si no, cambia por corte
  if (p === pose) return; const antesP = pose; pose = p; const [g, q] = POSES[p];
  if (menosMovimiento.matches || !antesP) { actor.gesto(g, RESPIRA[p] ? t : t - q); actor.asentar(t); } else if (seguido && !DE_GOLPE[p] && !DE_GOLPE[antesP]) actor.gesto(g, t); else actor.corte(g, t);
  cambio = performance.now(); mover();
}
export function mover() { const yo = ++turno, ya = performance.now(); if (ya - antes > 1000) antes = ya; clearTimeout(reloj); if (hoja && pose && seVe()) cuadro(yo); } // el turno deja un solo bucle vivo: sin él, un toque a destiempo sumaba otro
const seVe = () => !document.hidden && cv.offsetParent !== null;
export function quieto() { turno++; clearTimeout(reloj); }
function cuadro(yo) { // no se congela nunca mientras se ve. La batería se cuida con pocos dibujos por segundo
  if (yo !== turno) return; const ya = performance.now(), dt = Math.min(.4, (ya - antes) / 1000); antes = ya;
  if (!menosMovimiento.matches) { t += dt; actor.avanzar(dt, t); } else if (RESPIRA[pose]) { t += dt; actor.asentar(t); } pintar();
  const costo = performance.now() - ya; if (costo > 90 && tope > 2) { tope = 2; w = 0; medir(); }
  if (!seVe()) return; const doble = !menosMovimiento.matches && (!RESPIRA[pose] || ya - cambio < 1200); // al cambiar de pose y en los gestos grandes, dos dibujos por trazo
  reloj = setTimeout(() => requestAnimationFrame(() => cuadro(yo)), Math.max(10, 1000 / (doble ? 12 : 6) - costo - 8, costo * 1.5)); // en un teléfono lento descansa más de lo que trabaja
}
export function retrato(w, alto, p, s, papelRGB, y, h) { // un dibujo suelto, para la tarjeta: ocupa h, desde y, en una hoja del alto entero
  const H = hojaNueva(w, alto, s, papelRGB), a = new Personaje.Actor(), [g, q] = POSES[p]; H.vida = 1.25; H.amp = 2.1; a.gesto(g, 0); a.asentar(q);
  const e = escenaPara(w, h, g === 'cuenta'); e.base += y; e.nube.y += y; Personaje.dibujar(H, a.p, e, q, g, 99); H.revelar(); const c = document.createElement('canvas'); c.width = H.W; c.height = H.H; c.getContext('2d').putImageData(H.img, 0, 0); return c;
}
