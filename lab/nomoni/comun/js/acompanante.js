// El personaje. PROVISORIO. Es copia del de Napodoro, y lo propio de esta app está en carrito.js: acá solo se lo suma (buscar "Mu.").
// La app solo le dice qué pasó (mostrar), y esta pieza decide cómo se ve. Se puede cambiar entera sin tocar lo demás.
/* global Lapiz, Personaje */
import * as Asp from './aspecto.js';
import * as Su from './suenos.js';
import { taza, lecho, planta, regadera, almohada, USA } from './gestos.js';
import * as Mu from './carrito.js';
import * as Co from './cortas.js';
export const POSES = { calma: ['calma', 1.2], duerme: ['duerme', 1.8], pausa: ['rasca', 2], cafe: ['cafe', 1], estira: ['estira', 1.2], riega: ['riega', 3], fideos: ['fideos', 5], pajaro: ['pajaro', 6], baila: ['baila', 1], lee: ['lee', 2], yoyo: ['yoyo', 8], ovejas: ['ovejas', 12], infla: ['infla', 12], conreloj: ['conreloj', 2], despertador: ['despertador', 9], enpegada: ['enpegada', 2], pegada: ['pegada', 9], espera: ['espera', 2], espalda: ['espalda', 4], antifaz: ['antifaz', 9], cae: ['cae', 9], encama: ['encama', 9], cama: ['cama', 9], vuelta: ['vuelta', 9], queja: ['quejoso', 5.3], sueno: ['cuenta', 1.5], contento: ['contento', 1.5] }; // gesto, y el momento que mejor lo muestra
for (const x of ['duerme', 'antifaz', 'cae']) for (const y of ['contento', 'sobresalto']) POSES[`${y}-${x}`] = [`${y}-${x}`, 9]; // cómo se despierta, según cómo se había dormido
Object.assign(POSES, Mu.POSES, Co.POSES); const conCarrito = p => Mu.conCarrito(p) || Co.es(p);
const RESPIRA = { calma: 1, duerme: 1, carrito: 1 }; // movimientos chicos y lentos: alcanza con pocos dibujos por segundo
const VIDA = .45, TRAZOS = 3; // cuánto vibra el lápiz (el nivel 1 de las pruebas, el que eligió Roque) y cuántas veces por segundo cambia
const esSueno = p => p?.startsWith('sueno-') ? p.slice(6) : null;
let alTrazar = null, entera = false; export const cuandoTrace = f => { alTrazar = f; }; // la nubecita vibra al mismo ritmo
const CORTE = /^(sueno|queja|cama|encama|antifaz|riega|ovejas|infla|conreloj|despertador|enpegada|pegada|espalda|.+-(cae|antifaz|duerme))$/; // lo que no se puede transformar en otra cosa empieza y termina por corte
export function conCosas(e, p, t) { // le suma a la escena lo que usa en ese gesto, y dónde está en el segundo t
  for (const z in USA[p]) e[z] = (H, M, T, k, P) => USA[p][z](H, M, T, k, P, t);
  if (p === 'cafe') e.encima = (H, M, T, k, P) => taza(H, M, T, k, P, t); if (p === 'cama' || p === 'encama') e.fondo = (H, Q, T, k) => lecho(H, Q, T, k, p === 'cama' ? 1 - Lapiz.smooth(.75, 1, t) : 1); if (p.endsWith('cae')) e.fondo = (H, Q, T, k) => almohada(H, Q, T, k, t, p.split('-')[0]);
  if (p === 'riega') { const Q = (x, y) => [e.cx + x * e.k * .78, e.base - y * e.k * .78]; e.encima = (H, M, T, k) => planta(H, T, k, t, Q); e.delante = (H, M, T, k, P) => regadera(H, M, T, k, P, t, Q); } return Mu.conMuebles(e, p, t);
}
const actor = new Personaje.Actor(), granos = {};
let cv, cx, ojo, hoja, w = 0, h = 0, pose = null, t = 0, cambio = 0, antes = 0, reloj = 0, turno = 0, trazo = 0, desde = 0, vieja = false, tope = 3, tam = 0, crece = null, grande = false, empieza = 0, enCorta = false, salto = 0, borde = 0, tapado = false, nacio = 0; // empieza: la animación corta; enCorta: si ahora está en ella, y no en la pausa

export function escenaPara(w, h, conNube, fijo) { // fijo: el tamaño, si no sale del lugar
  const k = fijo || (conNube ? Math.min((w - 12) / 350, (h - 20) / 462) : Math.min((w - 12) / 430, (h - 24) / 350)), base = Math.round(h - 20 * Math.max(.6, k));
  return { w, h, cx: w / 2, base, k, nube: { x: w / 2 - 4 * k, y: base - 296 * k * .84 - 60 * k - 64 * k, rx: 140 * k, ry: 64 * k } };
}
export const granoDe = s => granos[s] ||= Lapiz.makeGrain(Lapiz.G, s);
const hojaNueva = (w, h, s, capa) => new Lapiz.Hoja(w, h, s, { ...Asp.hoja(), capa, grain: granoDe(s), imageData: (a, b) => new ImageData(a, b) });
export function montar(canvas) { cv = canvas; cx = cv.getContext('2d'); ojo = new ResizeObserver(medir); ojo.observe(cv.parentElement); }
export function mudar(lugar) { if (cv.parentElement !== lugar) { ojo.disconnect(); lugar.append(cv); ojo.observe(lugar); tam = nacio = 0; } medir(); mover(); } // es uno solo: va a la pantalla que se esté mirando
export function pintarDeNuevo() { vieja = true; medir(); texturaDelFondo(); } // al arrancar y al pasar de día a noche
export function texturaDelFondo() { // el grano del papel, repetido en toda la app. Va transparente, y el personaje también: así el color de fondo puede cambiar solo
  const s = 2, W = Lapiz.G, g = granoDe(s), im = new ImageData(W, W), c = document.createElement('canvas'), claro = Asp.hoja().papel[0]; c.width = c.height = W;
  for (let i = 0; i < W * W; i++) { const d = (g[i] - .5) * 6.5, v = d > 0 ? 255 : 0; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255 * Math.min(.4, d > 0 ? d / Math.max(14, 255 - claro) : -d / claro); }
  c.getContext('2d').putImageData(im, 0, 0); document.documentElement.style.setProperty('--grano', `url(${c.toDataURL()}) 0 0 / ${W / s}px`);
}
function medir() { // el sueño ocupa todo el ancho de la pantalla; él, no más de 360. Arriba de él sobra un poco de hoja, para que saltar o cambiar de tamaño no lo corte
  const lugar = cv.parentElement, r = { width: lugar.offsetWidth, height: lugar.offsetHeight }, sue = !!esSueno(pose), enReloj = lugar.id === 'escenario' || lugar.id === 'fueEscena', W = sue ? Math.min(560, Math.floor(enReloj ? innerWidth : r.width)) : Math.min(360, Math.floor(r.width)), util = Math.floor(sue && !enReloj ? r.height : Math.min(r.height, 350)), H = util + (sue || !enReloj ? 0 : Math.min(110, lugar.offsetTop));
  if (W < 60 || util < 60) return; const k = escenaPara(W, util).k; if (!sue && k !== (crece ? crece.a : tam)) { nacio ||= performance.now(); crece = tam && W === w && !grande && performance.now() - nacio > 1500 ? { de: tam, a: k, desde: performance.now() } : null; if (!crece) tam = k; } // si cambia el lugar, el tamaño pasa de a poco. Recién llegado a una pantalla no: aparecía grande, con la nubecita encima de la cara
  if (W === w && H === h && sue === grande && !vieja) return; vieja = false; grande = sue;
  w = W; h = H; const s = Math.max(2, Math.min(tope, Math.ceil(devicePixelRatio || 1)));
  hoja = sue ? null : hojaNueva(w, h, s, true); if (hoja) { hoja.vida = VIDA; hoja.amp = 1.7 * VIDA; } else Su.soltar(); cv.width = sue ? w * s : hoja.W; cv.height = sue ? h * s : hoja.H; cv.style.width = w + 'px'; cv.style.height = h + 'px';
  entera = true; if (pose) pintar();
}
const crecer = ya => { if (crece) { const u = Math.min(1, (ya - crece.desde) / 800); tam = crece.de + (crece.a - crece.de) * u * u * (3 - 2 * u); if (u === 1) crece = null; } return tam; };
function pintar() {
  const ya = performance.now(), sue = esSueno(pose); if (ya - desde > 1000 / TRAZOS - 25) { desde = ya; cv.trazo = ++trazo; alTrazar?.(trazo); } const va = [0, 3, 1, 4, 2, 5][trazo % 6]; // el trazo lleva su propio ritmo, se dibuje lo que se dibuje: atado a los dibujos, después de cada toque temblaba acelerado
  if (sue) { if (!Su.listo(sue, 'el')) Su.preparar(sue, w, h, Math.min(3, devicePixelRatio || 1), granoDe, 'el'); entera = true; return Su.pintar(cx, t, va, VIDA); }
  if (corta(ya, va)) return; const g = POSES[pose][0], esc = conCosas(escenaPara(w, h, false, crecer(ya)), Co.es(pose) ? 'carrito' : pose, t - actor.t0); hoja.variant = va;
  Personaje.dibujar(hoja, actor.p, esc, t, g, 99); revelar();
}
function revelar() { const d = hoja.revelar(); if (entera) { entera = false; cx.putImageData(hoja.img, 0, 0); } else if (d[2] > d[0]) cx.putImageData(hoja.img, 0, 0, d[0], d[1], d[2] - d[0], d[3] - d[1]);
}
function corta(ya, va) { // las animaciones cortas dibujan la escena entera. Devuelve si dibujó
  const q = Co.es(pose) ? Co.enQue(pose, t - empieza) : null, e = escenaPara(w, h, false, tam); if (Co.es(pose)) Mu.conMuebles(e, 'carrito', 0); const b = Co.es(pose) ? Math.max(0, Math.round((w - Co.ANCHO * e.k) / 2 / w * 1000) / 10 - 5) : 0; if (b !== borde) { borde = b; cv.style.setProperty('--borde', b + '%'); } // en un lugar bajo sobra ancho, y se veía entrar y salir de la nada lo que va de costado
  if (q === null) { if (enCorta) { enCorta = false; if (Co.es(pose)) { actor.gesto('carrito', t); actor.asentar(t); } } return false; }
  if (!enCorta) { enCorta = true; salto = actor.p.dx * Mu.Z - Mu.LUGAR; if (Math.abs(salto) > 12) salto = 0; } // si justo estaba empujando, vuelve de a poco a su lugar
  e.k = escenaPara(w, h, false, crecer(ya)).k; Mu.conMuebles(e, 'carrito', 0); hoja.variant = va; Co.dibujar(hoja, pose, q, e, salto * e.k * (1 - Lapiz.smooth(0, .35, q))); revelar(); return true;
}
export function tapar(v) { tapado = v; if (v) quieto(); else mover(); } // con una animación larga encima no se dibuja
export function mostrar(p, seguido) { // seguido: pasa de una pose a la otra; si no, cambia por corte
  p = Co.segun(p); if (p === pose) return; const enMedio = enCorta; enCorta = false; if (Co.es(p)) empieza = t + (p === 'precio' ? 0 : Mu.faltaCaer() + .25); const antesP = esSueno(pose) ? null : pose; pose = p; cv.classList.toggle('sueno', !!esSueno(p)); cambio = performance.now(); if (!!esSueno(p) !== grande) medir(); if (esSueno(p)) return mover(); if (antesP === null) Su.soltar(); const [g, q] = POSES[p];
  if (!antesP) { actor.gesto(g, RESPIRA[p] ? t : t - q); actor.asentar(t); } else if (seguido && !enMedio && conCarrito(p) === conCarrito(antesP) && !(CORTE.test(p) || CORTE.test(antesP) || antesP === 'cae')) actor.gesto(g, t); else actor.corte(g, t);
  mover();
}
export function alFinal() { const [g, q] = POSES[pose] || []; if (g) { actor.gesto(g, t - q); actor.asentar(t); mover(); } } // va derecho al final del gesto
export function mover() { const yo = ++turno, ya = performance.now(); if (ya - antes > 1000) antes = ya; clearTimeout(reloj); if (w && pose && seVe()) cuadro(yo); } // el turno deja un solo bucle vivo: sin él, un toque a destiempo sumaba otro
const seVe = () => !document.hidden && !tapado && cv.offsetParent !== null;
export function quieto() { turno++; clearTimeout(reloj); }
function cuadro(yo) { // no se congela nunca mientras se ve. La batería se cuida con pocos dibujos por segundo
  if (yo !== turno) return; const ya = performance.now(), dt = Math.min(.4, (ya - antes) / 1000); antes = ya;
  t += dt; actor.avanzar(dt, t); pintar();
  const costo = performance.now() - ya; if (costo > 90 && tope > 2) { tope = 2; w = 0; medir(); }
  if (!seVe()) return; const activo = Personaje.GESTOS[POSES[pose]?.[0]]?.activo, enSueno = esSueno(pose), doble = (activo ? activo(t - actor.t0) : !RESPIRA[pose]) || ya - cambio < 1200; // al cambiar de pose y en los gestos grandes, dos dibujos por trazo
  reloj = setTimeout(() => requestAnimationFrame(() => cuadro(yo)), Math.max(10, 1000 / (crece ? 30 : enSueno ? 20 : Mu.cayendo() || enCorta ? 24 : doble ? 12 : 6) - costo - 8, costo * (enSueno || enCorta ? .6 : 1.5))); // en los sueños, 20: con 12 los rayos de la bici caían casi en el mismo lugar en cada dibujo, y la rueda parecía quieta. Y en un teléfono lento descansa más de lo que trabaja
}
