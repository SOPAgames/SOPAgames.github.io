// "Los intentos": meditar. Una flor, tres respiraciones y la última le sale demasiado bien: flota. Como al sillón no lo suelta, el sillón va con él. Lo que lo frena es una nube, y arriba ya estaba roncando.
/* global Lapiz, Personaje, Acciones, Objetos */
import { k, PISO, FONDO, tramo, pulso, rebote, sentado as pose, deFrente, silla } from './mundo.js';
const { smooth, lerp, clamp } = Lapiz, { COSAS } = Objetos, sin = Math.sin;
export const CIMA = 440, DURA = 12.6, NUBE = [2, 338], FRASE = 'Llegué a otro nivel. Llevé el sillón.', ARRIBA = 250, LARGO = 420;
const BUSCA = .5, CORTA = .78, PONE = 1.3, POSE = 1.75, DESPEGA = 4.95, AGARRA = 6.0, TIRA = 6.5, SUBE = 6.95, CHOCA = 9.35, FLOR = 170;
const ronca = t => sin((t - CHOCA) * 1.75); // sube y baja con cada ronquido
const vuelo = t => { const u = clamp((t - SUBE) / (CHOCA - SUBE), 0, 1); return t < CHOCA ? CIMA * (u * u * (1.7 - .7 * u)) : CIMA - 13 * Math.exp(-(t - CHOCA) * 3.4) * Math.abs(sin((t - CHOCA) * 7)) + 5 * ronca(t) * smooth(CHOCA + .5, CHOCA + 1.6, t); }; // cuánto subió el sillón
export const FOTO = 2.2; // el segundo que se ve en el cuadro quieto y en el dibujito
export const camara = t => { const v = Math.min(CIMA, vuelo(t - .12)); return { x: 6, w: tramo(t, 0, 352, .8, 352, 1.8, 330, 2.6, 330, 5.2, 372, SUBE, 372, 8.4, 400, 9.9, 400, 10.55, 800, 11.45, 800, 12.4, 384), y: lerp(v * lerp(.86, 1, smooth(8, CHOCA, t)), CIMA * .56, pulso(t, 9.9, 10.55, 11.45, 12.4)) }; };

export function dibujar(ho, t, x0) {
  const b = pose(t, DURA + 60), alto = vuelo(t), idea = pulso(t, .22, .3, POSE - .1, POSE + .1), busca = pulso(t, BUSCA - .08, CORTA - .06, CORTA + .02, CORTA + .3), lleva = pulso(t, CORTA + .06, PONE - .06, PONE + .06, PONE + .3), zen = smooth(PONE + .15, POSE, t) * (1 - smooth(AGARRA - .02, AGARRA + .22, t)), agarra = smooth(AGARRA, AGARRA + .24, t), cierra = t > POSE - .05;
  const aire = tramo(t, POSE + .1, 0, 2.45, .28, 2.95, .02, 3.6, .55, 4.1, .1, DESPEGA, 1, 6.6, .92, 8.2, .8, CHOCA, .8), infla = aire + .06 * smooth(CHOCA, CHOCA + 1, t) * ronca(t), entra = pulso(t, POSE + .1, 2.3, 2.42, 2.5) + pulso(t, 2.95, 3.3, 3.56, 3.65) + pulso(t, 4.1, 4.5, DESPEGA, DESPEGA + .2), sale = pulso(t, 2.48, 2.56, 2.8, 2.95) + pulso(t, 3.64, 3.72, 3.95, 4.1);
  const pop = rebote(t, DESPEGA), solo = tramo(t, DESPEGA, 0, DESPEGA + .42, 34, 5.7, 30, TIRA, 40, SUBE, 26, SUBE + .5, 16) + 3 * sin(t * 2.6) * smooth(DESPEGA + .4, DESPEGA + .8, t) * (1 - smooth(TIRA, SUBE, t)), tironea = pulso(t, TIRA, TIRA + .1, SUBE - .05, SUBE + .1), ch = t > CHOCA ? rebote(t, CHOCA) : 0, duerme = smooth(7.9, 8.1, t), vaiven = sin(t * 1.3) * smooth(SUBE, SUBE + .8, t);
  const Z = 1 + .13 * infla, GX = 188 / Z / (1 + (b.gordo + .34 * infla) * .8), GY = (53 - solo) / k / Z, e = silla(ho, x0, alto + 1.6 * Math.abs(sin(t * 31)) * tironea);
  const P = { ...b, hop: (b.hop + (solo + alto) / k) / Z, sy: b.sy + .05 * infla + .04 * idea * rebote(t, .3) - .14 * ch - .04 * sale + .03 * tironea * sin(t * 31) * .6, gordo: b.gordo + .34 * infla + .05 * ch - .02 * pop, lean: .17 * busca + .012 * vaiven, tilt: .06 * busca + .03 * vaiven, fx: 15 * busca, lx: 2.2 * busca, ly: -1.1 * busca, fy: b.fy + .012 * zen,
    lidL: cierra ? 1 : t < .24 ? .3 : 0, lidR: cierra ? 1 : t < .24 ? .34 : 0, arc: 1, brow: Math.max(idea * (1 - zen), .9 * zen * (1 - duerme)), browY: lerp(-4 + 10 * (t < .5 ? 1 : 0), 8 + 5 * entra, zen), browT: lerp(.38 * smooth(.45, .55, t), -.3, zen), mw: lerp(13, 11, entra), mc: lerp(idea ? -.1 : .45, .35, cierra ? 1 : 0) * (1 - entra), mo: .26 * sale + duerme * (.11 + .08 * ronca(t)), mr: 1, cheek: clamp(1.1 * entra + .55 * infla * (1 - duerme), 0, 1.2), blush: .85 + .2 * infla,
    aLx: lerp(lerp(b.aLx, -186, zen), -GX, agarra), aLy: lerp(lerp(b.aLy, 168 + 8 * entra, zen), GY, agarra), aLm: lerp(lerp(18, 46, zen), 34, agarra), aRx: lerp(lerp(lerp(lerp(b.aRx, 262, busca), 62, lleva), 186, zen), GX, agarra), aRy: lerp(lerp(lerp(lerp(b.aRy, -22, busca), 300, lleva), 168 + 8 * entra, zen), GY, agarra), aRm: lerp(lerp(lerp(18, 60, lleva), 46, zen), 34, agarra),
    hoS: 134 + 18 * lleva, tuD: -.12 * entra + .35 * pop + .75 * smooth(SUBE, SUBE + .6, t) * (1 - smooth(CHOCA - .5, CHOCA, t)) + .6 * smooth(CHOCA - .05, CHOCA + .05, t), tuL: .1 * vaiven, zz: duerme };
  if (t < CORTA) COSAS.flor(ho, FLOR - x0, FONDO + 9, 1.7, 45); // la que crece al lado del sillón
  if (t > 7.6) { const s = t > CHOCA ? 16 * Math.exp(-(t - CHOCA) * 2.6) * Math.abs(sin((t - CHOCA) * 5)) + 5 * ronca(t) * smooth(CHOCA + .5, CHOCA + 1.6, t) : 0; COSAS.nube(ho, 10 - x0, PISO - CIMA - 270 - s, 2.7, 58); } // la nube que hace de techo
  deFrente(ho, t, x0, P, { z: Z, fondo: (h, _, T) => e.fondo(h, _, T), encima: (h, M, T, q, p) => { if (t >= PONE) { const z = M(50, 274); COSAS.flor(h, z[0], z[1] + 3, 1.7, 45); } e.encima(h, M, T, q, p); },
    delante: (h, M) => { if (t >= CORTA && t < PONE) { const m = Personaje.mano(P, 1), z = M(m[0], m[1] + 6); COSAS.flor(h, z[0], z[1], 1.7, 45); } } });
}
