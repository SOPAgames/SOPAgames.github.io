// Los gestos propios de la app, sumados a los de arte/personaje.js. Cada uno es una función del tiempo; el actor suaviza el paso de uno a otro.
// Los que se mueven solo cada tanto llevan ".activo": ahí se dibuja más seguido, y el resto del tiempo se cuida la batería.
/* global Lapiz, Personaje, Acciones */
const { hash, smooth, curve } = Lapiz, G = Personaje.GESTOS, brazos = { aLx: -128, aLy: 72, aLm: 26, aRx: 128, aRy: 72, aRm: 26, hoS: 140, hoX: 108 };
const menosMovimiento = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const pulso = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));
const guino = t => { const n = Math.floor(t / 3.7), q = t - n * 3.7 - hash(n + 5) * 2; return (q > .8 && q < .96) || (hash(n) > .7 && q > 1.12 && q < 1.26) ? 1 : 0; };
const cada = (t, largo, dura, sd) => { const n = Math.floor(t / largo), q = t - n * largo - hash(n * 7 + sd) * (largo - dura); return { n, q: q > 0 && q < dura ? q : -1, azar: hash(n * 13 + sd + 1) }; }; // algo que pasa una vez en cada tanda, en un momento cualquiera

function calma(t) { // sin arrancar: espera, y cada tanto mira a un lado, para arriba, ladea la cabeza o da un saltito
  const e = cada(t, 5.2, 2.6, 3), a = e.q < 0 ? 0 : pulso(e.q, 0, .3, 1.7, 2.1), k = e.azar, lado = hash(e.n * 3) > .5 ? 1 : -1, mira = k < .5 ? a : 0, arriba = k >= .5 && k < .65 ? a : 0, ladea = k >= .65 && k < .82 ? a : 0, salto = k >= .82 && e.q > 0 && e.q < .9 && !menosMovimiento?.matches ? e.q / .9 : 0;
  const vuelve = k < .22 && e.q > 1 ? -1 : 1, s = lado * vuelve, sube = Math.sin(salto * Math.PI); // a veces mira a los dos lados
  return { ...brazos, sy: 1 + .012 * Math.sin(t * 2) + .05 * sube - (salto && (salto < .15 || salto > .85) ? .07 : 0), hop: 26 * sube, fy: .64 + .012 * arriba, fx: 27 * mira * s, lx: 2.2 * mira * s + .12 * Math.sin(t * .7), ly: -1.3 * arriba, tilt: .07 * ladea * lado, lean: .045 * mira * s + .03 * ladea * lado,
    mw: 17, mc: .55 - .3 * arriba, blush: .85, brow: arriba * .9, browY: 5 * arriba, lidL: guino(t), lidR: guino(t), tuL: .06 * Math.sin(t * 1.3) - .2 * mira * s, tuD: -.3 * sube };
}
calma.activo = t => cada(t, 5.2, 2.6, 3).q >= 0;
const dormido = G.duerme;
function duerme(t) { // cada medio minuto, más o menos, se acomoda para el otro lado
  const e = cada(t + 20, 32, 4, 11), b = dormido(t), hecho = e.q >= 0 ? smooth(.9, 2.2, e.q) : t + 20 - e.n * 32 > hash(e.n * 7 + 11) * 28 ? 1 : 0, s = (e.n % 2 ? 1 : -1) * (1 - 2 * hecho), m = e.q < 0 ? 0 : pulso(e.q, 0, .7, 2.2, 3.4);
  return { ...b, sy: b.sy + .07 * m - .05 * (e.q > 2.4 ? pulso(e.q, 2.4, 2.7, 2.8, 3.6) : 0), lean: .045 * s, tilt: -.045 * s + .03 * m * Math.sin(e.q * 7), fx: 9 * s, mo: b.mo * (1 - m), mw: 9 + 4 * m, mc: .32 - .7 * m, tuD: b.tuD - .3 * m, blush: .85 };
}
duerme.activo = t => cada(t + 20, 32, 4, 11).q >= 0;
function rasca(t) { // en pausa: medio dormido, con un ojo más cerrado que el otro, se rasca la cabeza, baja la mano un rato y vuelve
  const q = t % 8.6, a = pulso(q, .1, .7, 4.6, 5.3), r = a > .85 ? Math.sin(t * 15) * (Math.sin(t * 2.6) > -.35 ? 1 : 0) : 0;
  return { ...brazos, sy: 1 + .01 * Math.sin(t * 1.8), fy: .635, fx: -8 * a, tilt: .05 * a, lean: -.02 * a, aRx: 128 - 26 * a + 7 * r, aRy: 72 + 196 * a + 5 * r, aRm: 26 + 26 * a, hoS: 140 + 24 * a, lx: -.5 * a, ly: -.2 * a, lidL: Math.max(.61 + .04 * Math.sin(t * .9), guino(t)), lidR: Math.max(.40 + .05 * Math.sin(t * .9 + 1), guino(t)), slope: -.30, brow: .55, browY: 7, browT: -.3, mw: 9, mc: .25, mr: 1, mo: .22 + .1 * Math.sin(t * .8), blush: .85, tuL: .1 * r - .15 * a, tuD: .18 * a };
}
// lidL no pasa de .66: desde .7, ojo() le saca el brillo y el borde del párpado, y en cada vaivén se le iban y volvían
rasca.activo = t => t % 8.6 < 5.6;
const sorbo = t => pulso(t % 9.4, 3.2, 3.9, 5.4, 6.1);
function cafe(t) { // descanso: toma algo caliente, con las dos manos
  const a = sorbo(t), ah = pulso(t % 9.4, 6.1, 6.4, 7.6, 8);
  return { ...brazos, sy: 1 + .014 * Math.sin(t * 1.7) + .02 * ah, fy: .64 + .012 * a, lean: .012 * Math.sin(t * .8), aLx: -44, aLy: 88 + 50 * a, aLm: 34, aRx: 44, aRy: 88 + 50 * a, aRm: 34, hoS: 134, hoX: 110, lidL: a > .4 || ah > .5 ? 1 : guino(t), lidR: a > .4 || ah > .5 ? 1 : guino(t), arc: a > .4 ? 1 : -1, mw: 17, mc: .6, mo: .22 * ah, blush: .85 + .25 * ah, cheek: .3 * a, ly: .3 * (1 - a), tuL: .06 * Math.sin(t * 1.1), tuD: .1 * a, dedos: 0 };
}
cafe.activo = t => { const q = t % 9.4; return q > 3 && q < 6.6; };
export function taza(hoja, M, T, k, P, t) { // la sostiene entre las manos
  const c = M((P.aLx + P.aRx) / 2, (P.aLy + P.aRy) / 2 + 6), a = -.10 * sorbo(t), C = Math.cos(a), S = Math.sin(a), R = (x, y) => [c[0] + (x * C - y * S) * k, c[1] + (x * S + y * C) * k];
  const l = curve([[-31, -30], [-30, 6], [-24, 27], [0, 31], [24, 27], [30, 6], [31, -30]].map(p => R(p[0], p[1])), false, 2), b = curve([[-31, -30], [0, -23], [31, -30], [0, -37], [-31, -30]].map(p => R(p[0], p[1])), false, 2);
  hoja.relleno(l, { tapa: 1, white: 1 }); hoja.relleno(l, { agua: [92, 112, 200], f: (x, y) => .55 + .4 * smooth(-10, 34, (x - c[0]) / k) * smooth(-30, 30, (y - c[1]) / k) }); hoja.relleno(b, { tapa: 1, white: 1 }); hoja.relleno(b, { agua: [150, 104, 74], f: () => 1 });
  T(l, { w: 4, p: 2.2, seed: 800, wob: .4, tin: 2, tout: 2 }); T(b, { w: 3, p: 1.8, seed: 801, wob: .3, tin: 1, tout: 1 });
  for (let i = 0; i < 2; i++) { const f = (t * .28 + i * .5) % 1, p = []; for (let j = 0; j <= 5; j++) { const u = j / 5; p.push(R(-9 + i * 18 + 6 * Math.sin(u * 5 + t * 1.4 + i * 2), -46 - 26 * f - 26 * u)); } T(curve(p, false, 2), { w: 2.4, p: 1.1 * Math.sin(f * Math.PI), seed: 805 + i, wob: .4, tin: 6, tout: 10 }); }
}
// ---------- al arrancar: cortitos, y terminan durmiendo ----------
const quieto = t => ({ ...brazos, sy: 1 + .01 * Math.sin(t * 2), fy: .64, mw: 14, mc: .2, blush: .85, lidL: .35, lidR: .35 });
function antifaz(t) { // lo tiene en la frente, se lo baja y se duerme así
  if (t > 2.3) return { ...duerme(t), antifaz: 1, antB: 1 };
  const sube = smooth(.35, .75, t), baja = smooth(1, 1.35, t), suelta = smooth(1.55, 1.95, t), m = sube * (1 - suelta), y = 250 - 58 * baja;
  return { ...quieto(t), antifaz: 1, antB: baja, lidL: .35 + .65 * baja, lidR: .35 + .65 * baja, sy: 1 + .03 * m - .05 * suelta, aLx: -128 + 54 * m, aLy: 72 + (y - 72) * m, aLm: 26 + 26 * m, aRx: 128 - 54 * m, aRy: 72 + (y - 72) * m, aRm: 26 + 26 * m, hoS: 140 + 24 * m, mc: .2 + .4 * suelta, tuD: .15 * baja };
}
const golpeSuelo = q => q < 0 ? 0 : Math.exp(-q * 5) * Math.cos(q * 16); // cómo rebota al caer
const TUMBA = 1.8, SUELO = 2.32, canto = a => 146 * Math.cos(a) + 116 * Math.sin(a) - 146, rebote = q => q < 0 ? 0 : Math.exp(-q * 4.2) * Math.sin(q * 13); // cuándo se empieza a caer y cuándo toca; canto: cuánto sube al volcar sobre el borde de abajo; y cómo rebota lo blando
function acostado(t) { // de costado, con la cabeza en la almohada; cada tanto se acomoda
  const c = (t % 4.6) / 4.6, b = c < .42 ? smooth(0, .42, c) : 1 - smooth(.46, 1, c), e = cada(t + 20, 30, 3, 17), m = e.q < 0 ? 0 : pulso(e.q, 0, .5, 1.8, 2.6);
  return { ...brazos, rot: 1.5 + .05 * m * Math.sin(e.q * 6), curva: .72 - .03 * b + .06 * m, aplasta: .035 - .035 * b, apoyo: 1, cojin: 44, hop: -22 + 2 * b, sy: 1 + .012 * b, zoom: .92, dx: -32, fx: -6, fy: .625, lidL: 1, lidR: 1, arc: 1, mw: 9 + 3 * m, mc: .32 - .6 * m, mo: (.1 + .28 * b) * (1 - m), mr: 1, blush: .9,
    aLx: -2 + 12 * m, aLy: 92 + 3 * b, aLm: 34, aRx: 46, aRy: 74, aRm: 22, hoS: 138, hoX: 104, tuL: .5 - .06 * b, tuD: .1, zz: 1 };
}
acostado.activo = t => cada(t + 20, 30, 3, 17).q >= 0;
function cae(t) { // bosteza y se balancea, cae la almohada, se desploma arriba y se acomoda
  const b = pulso(t, .2, .6, 1.15, 1.45), bal = Math.sin(t * 4.6) * smooth(.1, .6, t) * (1 - smooth(TUMBA, TUMBA + .1, t)), q = t - SUELO, zoom = 1 - .08 * smooth(.2, .8, t), susto = pulso(t, 1.32, 1.4, 1.5, 1.7);
  if (q < 0) { const c = Math.max(0, (t - TUMBA) / (SUELO - TUMBA)), r = c * c;
    return { ...quieto(t), zoom, dx: -32 * smooth(.2, .8, t), rot: 1.5 * r, curva: .34 * Math.sin(Math.min(1, c * 1.2) * Math.PI / 2), hop: canto(1.5 * r) - 2 * r, apoyo: r, cojin: 44 * r, sy: 1 + .08 * b - .035 * susto, lean: .055 * bal - .07 * pulso(t, 1.6, 1.78, TUMBA, TUMBA + .12), tilt: .05 * bal, fy: .64 + .02 * b - .02 * smooth(1.2, 1.7, t), fx: 6 * bal,
      lidL: b > .3 || t > 1.62 ? 1 : .5 - .2 * susto, lidR: b > .3 || t > 1.55 ? 1 : .6 - .2 * susto, arc: b > .3 ? -.75 : 1, mw: 9 + 7 * b, mc: .2, mr: 1, mo: 1.05 * b + .12 * r, brow: .9 * b, browY: 8 * b, browT: -.3, aRx: 128 - 66 * b - 40 * r, aRy: 72 + 116 * b + 100 * r, aRm: 26 + 14 * b, aLx: -128 - 30 * r, aLy: 72 + 60 * r, hoS: 140 + 26 * b, tuD: .25 * smooth(1.2, 1.7, t) - .5 * r, tuL: -.2 * bal }; }
  const d = acostado(t), k = 1 - smooth(1.6, 2, q), g = rebote(q), abraza = smooth(.12, .7, q), f = pulso(q, .75, .95, 1.6, 1.95) * Math.sin((q - .75) * 9); // toca y se aplasta, la cabeza se hunde, y se frota contra la almohada
  return { ...d, aplasta: d.aplasta + .30 * g * k, curva: d.curva - .40 * Math.exp(-q * 3.4) * k + .07 * f, rot: d.rot + .035 * f, fx: d.fx + 5 * f, mo: q < .35 ? .3 : q < 2 ? 0 : d.mo, mc: q < 2 ? .5 : d.mc, mw: q < 2 && q > .35 ? 14 : d.mw, aLx: -158 + (d.aLx + 158) * abraza, aLy: 132 + (d.aLy - 132) * abraza, aRx: 88 + (d.aRx - 88) * abraza, aRy: 172 + (d.aRy - 172) * abraza, zz: smooth(1.7, 2.3, q), tuL: d.tuL - .5 * Math.exp(-q * 5) * Math.cos(q * 14) };
}
// ---------- al terminar ----------
// Despierta desde como se haya dormido: tapado, con el antifaz o acostado en la almohada. "cual" es el gesto con que arrancó
const dormia = { duerme: dormido, antifaz: t => ({ ...dormido(t), antifaz: 1, antB: 1 }), cae: acostado }, puesto = antB => ({ antifaz: 1, antB });
const festeja = t => { const p = G.cuenta(t); return { ...p, aLx: Math.max(-172, p.aLx), aRx: Math.min(172, p.aRx), dream: 0, zoom: 1, talk: 0, mo: .5 }; };
function encama(t) { return { ...acostado(t), rot: -1.5, curva: -.6, cojin: 26, piso: 74, hop: 52, zoom: .74, dx: -84, fx: 6, aLx: -46, aLy: 74, aLm: 22, aRx: 2, aRy: 92, aRm: 34, tuL: -.5 }; }
function cama(t) { // rueda, se cae de la cama y se queda como si nada
  const c = Math.min(1, Math.max(0, (t - .7) / .75)), q = t - 1.45, reb = golpeSuelo(q), listo = smooth(.9, 1.5, q), base = { zoom: .74, manta: 0, zz: 0 };
  if (t < .7) { const d = encama(t); return { ...d, rot: d.rot - .10 * smooth(.2, .65, t), zz: 0, mo: 0, mw: 13, mc: .4 }; } // toma envión
  const e = calma(t + 1.7), v = 1 - smooth(0, .3, c);
  return { ...e, ...base, dx: -84 + 206 * c, rot: -1.6 + (1.6 + 6.2832) * c, curva: -.6 * v, apoyo: v, cojin: 26 * v, piso: 74 * v, hop: 56 * (1 - c) + 66 * Math.sin(c * Math.PI), sy: q > 0 ? 1 - .2 * reb : 1 - .1 * Math.sin(c * Math.PI), gordo: q > 0 ? .09 * reb : 0, tuL: q > 0 ? .5 * reb : -.3, lidL: q < .25 ? 1 : .5 * (1 - listo) + e.lidL * listo, lidR: q < .5 ? 1 : .4 * (1 - listo) + e.lidR * listo, fx: q > 0 ? 9 * Math.sin(q * 9) * (1 - listo) + e.fx * listo : 0, mc: -.3 + .85 * listo, mwv: .7 * (1 - listo), mw: 14 };
}
const contento = cual => t => { // se despierta de buen humor
  if (cual === 'duerme') return t < .8 ? { ...dormido(t), zz: 0, mo: 0, mw: 12, mc: .4, lidL: t > .45 ? .5 : 1 } : festeja(t - .8); if (cual === 'antifaz') { const s = smooth(.35, .75, t), m = pulso(t, .1, .35, .8, 1.15), y = 192 + 58 * s; if (t > 1.3) return { ...festeja(t - 1.3), ...puesto(0) }; return { ...quieto(t), ...puesto(1 - s), lidL: s > .6 ? .2 : 1, lidR: s > .6 ? .3 : 1, sy: .96 + .06 * s, mw: 16, mc: .5, aLx: -128 + 54 * m, aLy: 72 + (y - 72) * m, aRx: 128 - 54 * m, aRy: 72 + (y - 72) * m, hoS: 140 + 24 * m }; }
  const c = smooth(.55, 1.25, t), s = 1 - c, d = acostado(t), pasa = Math.sin(c * Math.PI), est = pulso(t, 1.35, 1.75, 2.35, 2.7), z = { zoom: .92, dx: -32 - 18 * c }; if (t < .55) return { ...d, zz: 0, mo: 0, mw: 12, mc: .4, lidL: t > .3 ? .55 : 1, brow: smooth(.2, .4, t) * .8, browY: 5, rot: 1.5 + .05 * smooth(.2, .5, t) }; // abre un ojo y toma envión
  if (t > 2.8) return { ...festeja(t - 2.8), ...z }; const q = quieto(t); // se levanta de la almohada y se estira
  return { ...q, ...z, rot: 1.55 * s - .16 * pasa * c, curva: .7 * s + .25 * pasa, apoyo: s * s, cojin: 44 * s, hop: Math.max(-22, canto(1.55 * s)) + 4 * pasa, sy: 1 + .10 * est - .05 * pulso(t, 1.2, 1.3, 1.3, 1.5), lidL: est > .3 ? 1 : .35 * s + .2, lidR: est > .3 ? 1 : .6 * s + .25, arc: est > .3 ? -.8 : 1, mw: 14, mc: .5, mr: 1, mo: .8 * est, aLx: -128 - 14 * est, aLy: 72 + 200 * est, aRx: 128 + 14 * est, aRy: 72 + 200 * est, hoS: 140 + 40 * est, tuL: .5 * s - .3 * pasa };
};
const sobresalto = cual => t => { // sigue de largo, y de golpe se da cuenta
  const Z = .9, d = dormia[cual](t); if (t < Z) return d; const q = t - Z, s = Math.sin(Math.min(1, q / .5) * Math.PI), aire = q < .5 ? 1 : 0, reb = golpeSuelo(q - .5), susto = 1 - smooth(2, 2.7, q), e = calma(t), mira = q > .8 ? Math.sin((q - .8) * 4.2) : 0, r = cual === 'cae' ? 1 - smooth(0, .34, q) : 0;
  return { ...e, manta: 0, ...(cual === 'antifaz' ? puesto(1 - smooth(0, .12, q)) : {}), ...(cual === 'cae' ? { rot: 1.5 * r, curva: .7 * r, apoyo: r, cojin: 44 * r, zoom: .92, dx: -32 - 18 * (1 - r) } : {}), hop: 42 * s * (menosMovimiento?.matches ? .3 : 1) + (cual === 'cae' ? canto(1.5 * r) + 6 * s : 0), sy: 1 + .08 * s - (aire ? 0 : .16 * reb), gordo: aire ? -.02 : .06 * reb, eye: 1 + .14 * susto, lidL: susto > .1 ? 0 : e.lidL, lidR: susto > .1 ? 0 : e.lidR, fx: 20 * mira * susto + e.fx * (1 - susto), lx: 1.4 * mira * susto + e.lx * (1 - susto), brow: susto, browY: 12 * susto, browT: -.3 * susto, mo: aire ? .9 : .25 * susto, mr: susto > .1 ? 1 : 0, mw: 11 + 6 * (1 - susto), mc: .1 + .45 * (1 - susto), blush: .85 + .4 * (1 - susto) * pulso(q, 2, 2.6, 4, 6),
    aLx: -128 - 52 * aire, aLy: 72 + 120 * aire, aRx: 128 + 52 * aire, aRy: 72 + 120 * aire, hoS: 140 + 20 * aire, tuD: -.4 * s, tuS: 1 + .15 * susto };
};
export const DESPIERTA = { contento: { duerme: 2.4, antifaz: 2.1, cae: 3 }, cama: 3, despertador: 3.4, pegada: 4.2, sobresalto: { duerme: 3.2, antifaz: 3.2, cae: 3.2 } }; // cuántos segundos hasta que ya está despierto y puede pensar algo
// ---------- en el descanso corto ----------
function estira(t) { // se estira para arriba y para los dos lados
  const q = t % 8.4, a = pulso(q, .3, 1.1, 4.6, 5.3), l = pulso(q, 1.5, 2, 2.6, 3) - pulso(q, 3, 3.5, 4.1, 4.6), tie = a > .9 ? Math.sin(q * 30) * .004 : 0, ah = pulso(q, 5.2, 5.5, 6.6, 7.1);
  return { ...brazos, sy: 1 + .10 * a - .05 * ah + .01 * Math.sin(t * 1.8), lean: .13 * l + tie, tilt: .05 * l, fy: .64 + .02 * a, fx: 12 * l, aLx: -128 - 14 * a + 36 * l * a, aLy: 72 + 214 * a, aLm: 26 - 36 * a, aRx: 128 + 14 * a + 36 * l * a, aRy: 72 + 214 * a, aRm: 26 - 36 * a, hoS: 140 + 44 * a, hoX: 108 - 6 * a, lidL: a > .4 || ah > .4 ? 1 : guino(t), lidR: a > .4 || ah > .4 ? 1 : guino(t), arc: a > .4 ? -.8 : -1, mw: 15 + 3 * ah, mc: .3 + .4 * ah, mwv: .4 * a, mo: .2 * ah, blush: .85 + .3 * ah, tuL: -.3 * l, tuD: -.2 * a };
}
estira.activo = t => t % 8.4 < 7.2;
const echa = t => pulso(t % 9, 1.2, 1.9, 5, 5.6);
function riega(t) { // riega la planta; la planta contesta creciendo un poco
  const a = echa(t), h = pulso(t % 9, 5.8, 6.2, 7.6, 8);
  return { ...brazos, zoom: .78, dx: -66, sy: 1 + .012 * Math.sin(t * 1.8), lean: .05 * a, tilt: -.02 * a, fx: 15, fy: .63 - .012 * a, lx: 1.2, ly: .9 - .9 * h, aRx: 150, aRy: 122 + 62 * a, aRm: 8, hoS: 140 + 12 * a, lidL: h > .5 ? 1 : guino(t), lidR: h > .5 ? 1 : guino(t), arc: -1, mw: 15, mc: .5 + .25 * h, mwv: .3 * a, blush: .85 + .25 * h, tuL: .06 * Math.sin(t) };
}
riega.activo = t => t % 9 > 1 && t % 9 < 6.4;
// ---------- más del descanso corto ----------
const mezcla = (a, b, f) => a + (b - a) * f, SOPA = 11, estirado = t => pulso(t % SOPA, 3.3, 5, 7.1, 7.9); // cuánto levantó el fideo que no se termina
const lleva = q => pulso(q, .8, 1.5, 2.7, 3.1); // del bol a la boca: la mano sube girando desde el hombro
function fideos(t) { // come fideos, y hay uno que no se termina nunca: lo levanta todo lo que puede, y sigue en el bol
  const q = t % SOPA, saca = pulso(q, .3, .8, 2.7, 3.1), come = pulso(q, 1.9, 2.1, 2.9, 3.2), e = estirado(t), pie = pulso(q, 5.2, 5.5, 6.8, 7.1), para = pulso(q, 8.1, 8.4, 9.9, 10.4), s = come * Math.sin(t * 13), l = lleva(q), g = mezcla(3.76, 1.77, l), hoS = 134 - 46 * l, hoX = 112 + 5 * l, brinca = pie * Math.abs(Math.sin((q - 5.3) * 6));
  return { ...brazos, zoom: .84, sy: 1 + .07 * e + .03 * brinca - .04 * para + .008 * s, hop: 7 * brinca, fy: .675 + .012 * e, my: 5, tilt: .02 * para - .02 * e, lean: .035 * e, aLx: -62, aLy: 34, aLm: 36, aRx: mezcla(86, hoX + 76 * Math.cos(g), saca) + 74 * e, aRy: mezcla(70, hoS + 76 * Math.sin(g), saca) + 226 * e, aRm: 34 - 40 * e - 14 * l, hoS: hoS + 34 * e, hoX,
    mr: 1, mw: 10 + 1.4 * s, mo: Math.max(.38 * come + .06 * s, .34 * pie), mc: .2 * (1 - para) - .4 * para, mwv: .4 * para, cheek: .5 * come + .25 * s * come, eye: 1 + .10 * e, fx: 12 * e, lx: 1.3 * e, ly: come + .6 * (1 - e) * (1 - para) - 1.4 * e, lidL: para > .6 ? .5 : guino(t) * (1 - e), lidR: para > .6 ? .5 : guino(t) * (1 - e), brow: Math.max(e, para), browY: 9 * e + 2 * para, browT: -.35, blush: .9 + .35 * e, tuL: .05 * s - .15 * e, tuD: .1 * come };
}
fideos.activo = t => t % SOPA < 8.4;
const BOCA = (P, dy) => [P.fx * 1.15 + P.mx, P.fy * 296 - 31 - P.my + (dy || 0)], punta = (P, e, q) => { const a = Personaje.mano(P, 1), b = BOCA(P), l = lleva(q); return [mezcla(mezcla(a[0] - 50, b[0] + 5, l), a[0] - 44, e), mezcla(mezcla(66, b[1] + 1, l), a[1] + 30, e)]; }; // la punta de los palitos sale siempre de la mano
function tazon(h, M, T, k, P, t) { // el bol, y los fideos que suben
  const q = t % SOPA, b = BOCA(P), R = (x, y) => M(-2 + x, 6 + y * .88), v = punta(P, 0, q), sube = smooth(2, 2.9, q), Y = TINTE.mostaza, e = estirado(t);
  const hilo = (a, z, on, fase, sd, w, com) => { const p = []; for (let i = 0; i <= 18; i++) { const u = i / 18; p.push(M(mezcla(a[0], z[0], u) + (com || 0) * Math.sin(u * Math.PI) + on * Math.sin(u * 11 + fase) * Math.sin(Math.min(1, u * 4) * 1.57), mezcla(a[1], z[1], u))); } const c = curve(p, false, 2); T(c, { w: w + 3.4, p: 2.3, seed: sd, wob: .2, tin: 1, tout: 1 }); const g = [], f = []; c.forEach((v, i) => { const m = c[Math.max(0, i - 1)], n = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1, x = -(n[1] - m[1]) / l * w * .42 * Math.max(.72, k), y = (n[0] - m[0]) / l * w * .42 * Math.max(.72, k); g.push([v[0] + x, v[1] + y]); f.push([v[0] - x, v[1] - y]); }); const z2 = g.concat(f.reverse()); h.relleno(z2, blanco); h.relleno(z2, { agua: Y, f: () => 1.1 }); };
  const fondo = curve(ovalo(R(0, 62)[0], R(0, 62)[1], 66 * k, 16 * k, 18), true, 2); pieza(h, T, fondo, Y, () => .5, 900, { w: 3.4 });
  for (let i = 0; i < 5; i++) { const x = -44 + i * 22, l = curve([[x - 15, 60], [x - 8, 72 + 4 * Math.sin(i * 2)], [x + 8, 73], [x + 15, 60]].map(p => R(...p)), false, 2); pieza(h, T, l, Y, () => 1, 901 + i, { w: 3, p: 1.7 }); }
  if (q > .8 && q < 2.9) for (const i of [-1, 0, 1]) { const en = smooth(1.75, 2, q), top = [mezcla(v[0], b[0], en) + 4 * i, mezcla(v[1], b[1], en)], bajo = [13 * i, mezcla(62, b[1] - 4, sube)]; hilo(top, bajo, 5 * (1 - sube), t * 9 + i, 908 + i, 5); }
  if (e > .02) { const z = punta(P, e, q); hilo(z, [18, 62], 9 * (1 - e) + 1.5, t * 5, 912, 6, 20 * e); } // el que no se termina
  const c = curve([[-74, 64], [-68, 30], [-44, 6], [-30, 0], [30, 0], [44, 6], [68, 30], [74, 64], [40, 53], [0, 49], [-40, 53]].map(p => R(...p)), true, 2), o = R(0, 0); pieza(h, T, c, TINTE.rojo, (x, y) => .7 + .35 * smooth(-20, 60, (x - o[0]) / k), 914, { w: 4.6, p: 2.4 });
  T(curve([[-66, 40], [-34, 28], [0, 25], [34, 28], [66, 40]].map(p => R(...p)), false, 2), { w: 3, p: 1.3, seed: 915, wob: .4, tin: 2, tout: 3 });
  for (let i = 0; i < 2; i++) { const f = (t * .26 + i * .5) % 1, p = []; for (let j = 0; j <= 5; j++) { const u = j / 5; p.push(R(-60 + i * 20 + 6 * Math.sin(u * 5 + t * 1.4 + i * 2), 78 + 24 * f + 26 * u)); } T(curve(p, false, 2), { w: 2.6, p: 1.1 * Math.sin(f * Math.PI), seed: 917 + i, wob: .4, tin: 6, tout: 10 }); }
}
function palitos(h, M, T, k, P, t) { const m = Personaje.mano(P, 1), a = [m[0] + 2, m[1] + 2], z = punta(P, estirado(t), t % SOPA); for (const i of [0, 1]) { const dx = z[0] - a[0], dy = z[1] - a[1], n = Math.hypot(dx, dy) || 1, p = [M(a[0] - dx / n * 40 + 7 * i, a[1] - dy / n * 40 + 9 * i), M(z[0] + 3 * i, z[1] + 4 * i)]; T(p, { w: 7.4, p: 2.3, seed: 920 + i, wob: .3, tin: 1, tout: 1 }); } }

const VISITA = 14, posado = t => pulso(t % VISITA, 2.3, 2.35, 10.8, 10.85);
function pajaro(t) { // se le posa un pájaro en la cabeza, y no se anima ni a respirar
  const q = t % VISITA, ve = pulso(q, .9, 1.5, 2.2, 2.5), p = pulso(q, 2.35, 2.6, 10.9, 11.3), toca = golpeSuelo(q - 2.35) * (q < 4 ? 1 : 0), ah = pulso(q, 11.7, 12.1, 13, 13.6), pica = picotea(q), busca = p * Math.sin(q * 1.15);
  return { ...brazos, zoom: .84, sy: 1 - .05 * toca + (.012 * Math.sin(t * 1.9)) * (1 - p) + .03 * p - .06 * ah, gordo: .03 * p, fy: .635 + .012 * (ve + p) - .02 * ah, fx: 14 * ve, lx: 1.6 * ve + .9 * busca, ly: -1.5 * p - 1.2 * ve - .3 * pica, eye: 1 + .13 * p, lidL: p > .1 ? 0 : ah > .4 ? 1 : guino(t), lidR: p > .1 ? 0 : ah > .4 ? 1 : guino(t), arc: 1, brow: Math.max(p, ve), browY: 9 * p + 3 * pica, browT: -.4, mr: 1, mw: 13 - 5 * p, mc: .35 - .6 * p, mwv: .8 * p, mo: .55 * ah, cheek: .8 * p, blush: .8 + .35 * p,
    aLx: -128 - 30 * p, aLy: 72 + 34 * p + 2 * p * Math.sin(t * 17), aRx: 128 + 30 * p, aRy: 72 + 34 * p + 2 * p * Math.sin(t * 17 + 1), aLm: 26 - 20 * p, aRm: 26 - 20 * p, br: Math.max(p, ve), tuS: 1 - .22 * p, tuD: .1 * p + .12 * pica };
}
const picotea = q => q > 5 && q < 6.3 ? Math.max(0, Math.sin((q - 5) * 9.7)) : 0; pajaro.activo = t => { const q = t % VISITA; return q > .8 && q < 12.2; };
function ave(h, M, T, k, P, t) {
  const q = t % VISITA; if (q < .9 || q > 12.6) return; const llega = smooth(.9, 2.35, q), va = Math.max(0, (q - 10.85) / 1.6), vuela = q < 2.35 || q > 10.85, salta = pulso(q, 7.4, 7.5, 7.6, 7.8), pica = picotea(q), mira = q > 7.6 ? 1 : -1, x0 = -4, y0 = 322 + 14 * Math.sin(Math.min(1, Math.max(0, (q - 7.4) / .4)) * Math.PI);
  const c = M(x0 + 370 * (1 - llega) - 130 * va - 280 * va * va, y0 + 70 * Math.pow(1 - llega, 1.5) + 60 * va + 30 * va * va + (va > 0 ? 7 * Math.sin(t * 12) * Math.min(1, va * 4) : 0)), d = vuela ? -1 : mira, r = 1.12, g = (vuela ? .12 : 0) - .75 * pica + (salta ? .1 : 0) + (!vuela && q > 3.2 && q < 4.6 ? -.22 : 0), C = Math.cos(g), S = Math.sin(g), R = (x, y) => [c[0] + d * (x * C + y * S) * k * r, c[1] - (y * C - x * S + 4) * k * r];
  if (!vuela) for (const x of [-5, 6]) T([[c[0] + x * k * r, c[1] - 9 * k], [c[0] + x * k * r, c[1] + 5 * k]], { w: 3.6, p: 2, seed: 930 + x, wob: .2, tin: 1, tout: 1 });
  pieza(h, T, curve([[-18, 14], [-42, 25], [-44, 15], [-20, 6]].map(p => R(...p)), true, 1.5), TINTE.indigo, () => 1, 932, { w: 3.6 });
  pieza(h, T, curve([[-24, 14], [-14, 32], [2, 40], [10, 50], [24, 51], [31, 39], [28, 22], [16, 7], [-6, 4]].map(p => R(...p)), true, 2), TINTE.cielo, (x, y) => .8 + .3 * smooth(-20, 30, (y - c[1]) / k + 30), 933, { w: 4.4, p: 2.3 }); const pa = curve([[26, 26], [16, 9], [-2, 6], [6, 20]].map(p => R(...p)), true, 2); h.relleno(pa, blanco); h.relleno(pa, { agua: TINTE.mostaza, f: () => .7 });
  pieza(h, T, [R(30, 43), R(44, 37), R(30, 34)], TINTE.ocre, () => 1.2, 935, { w: 3, wob: .2 }); h.relleno(ovalo(...R(21, 42), 2.9 * k * r, (guino(t * 1.7) ? .7 : 3.2) * k * r, 10), { add: 3 });
  const al = vuela ? Math.sin(t * 24) : -.5; pieza(h, T, curve([[4, 26], [-6, 26 + 34 * al], [-26, 24 + 38 * al], [-18, 16 + 6 * al]].map(p => R(...p)), true, 2), TINTE.indigo, () => .95, 936, { w: 3.6 });
  const su = pulso(q, 3.4, 3.7, 9.6, 10); if (su > .1) for (const [i, x, y] of [[0, 118, 262], [1, -122, 246]]) { const f = (q * .42 + i * .5) % 1, g2 = M(x + (i ? -1 : 1) * 16 * f, y - 44 * f), a = Math.sin(f * Math.PI) * su; if (a > .2) { const o = curve([[0, 9], [5.5, -1], [0, -6], [-5.5, -1]].map(p => [g2[0] + p[0] * 1.7 * k, g2[1] - p[1] * 1.7 * k]), true, 2); pieza(h, T, o, TINTE.cielo, () => .8, 940 + i, { w: 2.8, p: 1.7 * a }); } } // transpira
}

const PULSO = .62; // un golpe de la música
function baila(t) {
  const b = t / PULSO, n = Math.floor(b / 8) % 3, g = b % 1, baja = Math.pow(Math.abs(Math.cos(b * Math.PI)), 1.6), lado = Math.sin(b * Math.PI), l4 = Math.sin(b * Math.PI / 2), r = { ...brazos, zoom: .84, sy: 1.02 - .075 * baja, gordo: .03 * baja, hop: 9 * (1 - baja), fy: .64, tuL: -.35 * lado, tuD: .2 * baja - .1, lidL: 1, lidR: 1, arc: -1, mw: 17, mc: .7, blush: 1, mo: 0, pie: 0, hoX: 122, hoS: 112 };
  const arriba = (s, y) => ({ [s < 0 ? 'aLx' : 'aRx']: s * 206, [s < 0 ? 'aLy' : 'aRy']: y, [s < 0 ? 'aLm' : 'aRm']: 34 }); // por afuera de los auriculares: cruzándolos, la vincha parecía cortada
  if (n === 0) return { ...r, lean: .10 * lado, tilt: .05 * lado, fx: 12 * lado, aLx: -166, aLy: 68 + 26 * lado, aLm: 26, aRx: 166, aRy: 68 - 26 * lado, aRm: 26 }; // se hamaca
  if (n === 1) { const d = l4 > 0 ? 1 : -1; return { ...r, lean: .07 * d, tilt: -.05 * d, fx: 16 * d, mo: .3, mc: .8, aLx: -140, aLy: 38, aRx: 140, aRy: 38, ...arriba(d, 214 + 10 * baja) }; } // un brazo arriba, y el otro
  return { ...r, hop: 18 * (1 - baja), lean: .045 * lado, fx: 7 * lado, mo: .55 * (g < .5 ? 1 : .6), mc: .8, ...arriba(-1, 208 + 20 * lado), ...arriba(1, 208 - 20 * lado) }; // los dos arriba
}
baila.activo = () => true;
function auriculares(h, M, T, k, P, t) {
  const v = [[-150, 196], [-146, 238], [-118, 280], [-70, 309], [0, 321], [70, 311], [116, 280], [144, 238], [148, 196]], w = v.map(([x, y]) => [x * .945, y - 13]), c = curve(v.map(p => M(...p)), false, 3).concat(curve(w.map(p => M(...p)), false, 3).reverse()); pieza(h, T, c, TINTE.rojo, () => .95, 950, { w: 4 });
  for (const s of [-1, 1]) { const m = (x, y) => M(s * (143 + x), 190 + y); pieza(h, T, curve([m(-15, 30), m(-17, 0), m(-14, -31), m(2, -33), m(4, 0), m(3, 32)], true, 2), TINTE.gris, () => 1.7, 952 + s, { w: 3.6 }); pieza(h, T, curve([m(1, 25), m(17, 18), m(21, -1), m(16, -21), m(1, -27)], true, 2), TINTE.rojo, () => 1.1, 955 + s, { w: 4.2 }); }
  for (let i = 0; i < 3; i++) { const f = (t * .42 + i / 3) % 1, n = Math.floor(t * .42 + i / 3), s = (n + i) % 2 ? 1 : -1, a = Math.sin(Math.min(1, f * 1.15) * Math.PI), p = M(s * (122 + 40 * f), 300 + 58 * f), x = p[0] + 8 * k * Math.sin(f * 9 + i), y = p[1], z = 1.5 * k; if (a < .12) continue; const o = curve(ovalo(x, y, 7 * z, 5 * z, 10, -.4), true, 2); T(cerrar(o), { w: 4, p: 2.2 * a, seed: 966 + i, wob: .2, tin: 1, tout: 1 }); T([[x - 3.5 * z, y + z], [x + 3.5 * z, y - z]], { w: 9 * k, p: 2.4 * a, seed: 969 + i, wob: .1, tin: 1, tout: 1 }); T([[x + 6 * z, y - 1], [x + 7.5 * z, y - 25 * z]], { w: 3.4, p: 2.1 * a, seed: 960 + i, wob: .3, tin: 1, tout: 1 }); T(curve([[x + 7.5 * z, y - 25 * z], [x + 15 * z, y - 20 * z], [x + 16 * z, y - 12 * z]], false, 1), { w: 4.4, p: 2.1 * a, seed: 963 + i, wob: .3, tin: 1, tout: 3 }); }
}

const GIRA = [5.7, 6.9], SIGUE = 8.6, VUELVE = [20, 21.4], LIBRO = 24; // empieza con el libro al revés, se da cuenta y lo gira; desde SIGUE lee como si nada y pasa la página, y en VUELVE busca una posición mejor: queda otra vez al revés
function lee(tt) {
  const t = tt % LIBRO, c = t < SIGUE, q = c ? 0 : t - SIGUE, r = c ? t : q, ren = (r * .62) % 1, va = ren < .82 ? ren / .82 : 1 - (ren - .82) / .18, pasa = pulso(q, 4.6, 5, 5.5, 5.9), si = q > 7.6 && q < 8.8 ? Math.sin((q - 7.6) * 10.5) : t > 21.8 && t < 23 ? Math.sin((t - 21.8) * 10.5) : 0, otra = pulso(t, 19.2, 19.7, 21.2, 21.7);
  const duda = c ? pulso(t, 2.2, 2.7, 4.3, 4.5) : .7 * otra, ladea = c ? pulso(t, 2.4, 3.2, 4.3, 4.6) : -.8 * otra, ah = c ? pulso(t, 4.4, 4.52, 5.7, 6.4) : 0, gi = Math.sin(smooth(...GIRA, t) * Math.PI) + Math.sin(smooth(...VUELVE, t) * Math.PI), disimula = c ? pulso(t, 7, 7.2, 8.2, 8.5) : 0, lado = t < 7.65 ? -1 : 1, lee = (1 - ah) * (1 - disimula) * (1 - .6 * gi);
  return { ...brazos, zoom: .96, sy: 1 + .012 * Math.sin(t * 1.7) - .012 * si + .06 * pulso(t, 4.4, 4.55, 4.7, 5.1), hop: c ? 12 * Math.max(0, Math.sin((t - 4.42) / .32 * Math.PI)) * (t > 4.42 && t < 4.74 ? 1 : 0) : 0, fy: .655 - .014 * si + .02 * ah, fx: 5 * (va - .5) * lee + 12 * ladea + 12 * disimula * lado, tilt: .24 * ladea, lean: .09 * ladea, lx: 2.6 * (va - .5) * (1 - pasa) * lee + 2.4 * disimula * lado, ly: 1.35 - .5 * ah - 1.2 * disimula,
    lidL: ah > .3 || disimula > .3 ? 0 : guino(t) || .26 + .1 * duda, lidR: ah > .3 || disimula > .3 ? 0 : guino(t) || .26 - .12 * duda, eye: 1 + .16 * ah, brow: .9, browY: 2 + 6 * duda + 11 * ah + 4 * disimula, browT: .1 - .3 * duda - .5 * ah, slope: -.05, mw: 12 - 2 * ah, mr: 1, mc: .12 + .5 * Math.abs(si) - .1 * disimula, mwv: .5 * duda + .5 * disimula, mo: .10 * duda + .55 * ah, blush: .85 + .7 * disimula + .3 * ah, cheek: .3 * disimula,
    aLx: -98 + 34 * gi, aLy: 74 + 2 * Math.sin(t * 1.7) + 74 * gi, aLm: 30, aRx: 98 - 42 * pasa - 26 * gi, aRy: 74 + 34 * pasa - 34 * gi, aRm: 30, hoS: 134, hoX: 112, tuL: -.12 * ladea, tuD: .05 - .3 * ah };
}
lee.activo = tt => { const t = tt % LIBRO; return t < SIGUE || (t > 13 && t < 17.6) || t > 19; };
function libro(h, M, T, k, P, tt) {
  const t = tt % LIBRO, g = smooth(...GIRA, t), g2 = smooth(...VUELVE, t), th = Math.PI * (1 - g - g2), C = Math.cos(th), S = Math.sin(th), q = Math.max(0, t - SIGUE), a = q > 4.8 && q < 5.9 ? smooth(4.8, 5.8, q) : -1, y = 2 * Math.sin(tt * 1.7) + 34 * (Math.sin(g * Math.PI) + Math.sin(g2 * Math.PI)) + 3 * pulso(t, 4.4, 4.5, 4.6, 4.9), W = (x, v) => M(x, 38 + v + y), R = (x, v) => W(x * C - (v - 46) * S, 46 + x * S + (v - 46) * C); // W: quieto; R: gira con el libro
  pieza(h, T, curve([[-86, 92], [-46, 100], [0, 91], [46, 100], [86, 92], [86, 0], [46, -8], [0, 1], [-46, -8], [-86, 0]].map(p => R(...p)), true, 1), TINTE.arena, () => .35, 970, { w: 3.2 }); // las hojas asoman
  if (a >= 0) { const x = Math.cos(a * Math.PI) * 84, u = 30 * Math.sin(a * Math.PI); pieza(h, T, curve([[0, 90], [x * .5, 104 + u], [x, 92 + u], [x, 60], [0, 60]].map(p => W(...p)), false, 1.5), TINTE.arena, () => .2, 971, { w: 3 }); }
  for (const s of [-1, 1]) pieza(h, T, curve([[0, 90], [s * 48, 97], [s * 92, 89], [s * 94, 46], [s * 92, 3], [s * 48, -5], [0, 2]].map(p => R(...p)), false, 1), TINTE.verde, (x) => .8 + .3 * smooth(-90, 90, (x - W(0, 0)[0]) / k), 973 + s, { w: 4.6, p: 2.4 });
  T([R(-5, 91), R(-5, 1)], { w: 3, p: 1.7, seed: 976, wob: .3, tin: 1, tout: 1 }); T([R(5, 91), R(5, 1)], { w: 3, p: 1.7, seed: 977, wob: .3, tin: 1, tout: 1 });
  // en la tapa está él, con el título arriba: patas para arriba se nota enseguida
  const V = (x, v) => R(49 + x, 7 + v), z = (p, c, f, sd, o) => pieza(h, T, curve(p.map(e => V(...e)), true, 2), c, () => f, sd, { w: 3.2, p: 1.9, tin: 1, tout: 1, wob: .3, ...o });
  z([[-34, 0], [-35, 80], [35, 80], [34, 0]], TINTE.arena, .3, 978, { w: 2.6, p: 1.2 }); for (const [x, u, v] of [[-22, 22, 71], [-13, 13, 62]]) T([V(x, v), V(u, v)], { w: 5.4, p: 2.4, seed: 990 + v, wob: .4, tin: 1, tout: 1 });
  z([[-12, 42], [-13, 52], [-3, 50], [5, 54], [11, 45], [5, 40]], TINTE.indigo, 1, 979); z([[-24, 4], [-26, 20], [-20, 36], [0, 45], [20, 36], [26, 20], [24, 4], [0, 1]], TINTE.gris, .12, 980);
  for (const s of [-1, 1]) { const o = V(s * 9, 26), c = V(s * 16, 18); h.relleno(ovalo(o[0], o[1], 3.1 * k, 4.4 * k, 10, -th), { add: 3 }); h.relleno(ovalo(c[0], c[1], 4 * k, 3 * k, 10), { agua: TINTE.rojo, f: () => .7 }); } T(curve([V(-5, 18), V(0, 15), V(5, 18)], false, 1), { w: 3, p: 2, seed: 983, wob: .2, tin: 1, tout: 1 });
}

const VUELTAS = 13;
function yoyo(t) { // juega al yoyó, y termina envuelto
  const q = t % VUELTAS, j = 1 - smooth(5, 5.5, q) + smooth(11.6, 12.4, q), tira = Math.max(0, Math.cos(baj(q) * Math.PI)), gira = pulso(q, 5, 5.3, 7, 7.3), a = pulso(q, 6.7, 7.2, 10.7, 10.85), w = a * Math.sin(q * 9) * pulso(q, 8.2, 8.5, 10.4, 10.7), th = giro(q), uf = golpeSuelo(q - 10.85) * (q > 10.85 ? 1 : 0), mira = pulso(q, 7.3, 7.6, 8.1, 8.4);
  return { ...brazos, zoom: .88, sy: 1 + .012 * Math.sin(t * 2) + .02 * tira * j - .03 * a + .07 * pulso(q, 10.3, 10.7, 10.8, 10.9) - .06 * uf, gordo: -.03 * a + .10 * pulso(q, 10.3, 10.75, 10.8, 10.95), lean: .11 * w + .05 * gira * Math.cos(th), tilt: .05 * w, fy: .64, fx: 14 * j + 26 * gira * Math.cos(th) + 6 * w, lx: 1.2 * j + 1.6 * gira * Math.cos(th), ly: (1.6 * Math.sin(baj(q) * Math.PI) - .1) * j, lidL: mira > .3 || a > .5 ? .0 : guino(t), lidR: mira > .3 || a > .5 ? .0 : guino(t), eye: 1 + .08 * (gira + mira), brow: Math.max(gira, a), browY: 8 * gira + 5 * mira - 5 * a * (1 - mira), browT: -.3 + .45 * a * (1 - mira), mw: 15 - 4 * a, mr: a > .2 || gira > .3 ? 1 : 0, mc: .6 - .75 * a, mwv: .7 * a, mo: .3 * gira + .12 * Math.abs(w), blush: .85 + .4 * a, cheek: .5 * pulso(q, 10.2, 10.5, 10.8, 11),
    aLx: -128 + 22 * a, aLy: 72 + 8 * a, aLm: 26 - 8 * a, aRx: mezcla(154, 106, a) * 1 + 10 * gira * Math.cos(th), aRy: mezcla(176 + 14 * tira, 80, a) + 34 * gira, aRm: mezcla(20, 18, a), hoS: 142, tuL: .1 * w - .2 * gira * Math.cos(th), tuD: -.3 * uf };
}
yoyo.activo = () => true;
const baj = q => q < 5 ? (q / 1.25) % 1 : q > 12.3 ? 0 : 0, giro = q => 6.283 * 3 * smooth(5, 7.1, q); // baj: 0 en la mano, .5 abajo de todo
function hilo(h, M, T, k, P, t) {
  const q = t % VUELTAS, th = giro(q), ata = q > 5 && q < 10.85, mano = [P.aRx + 6, P.aRy - 8], c0 = (x, y, a) => { const e = M(x, y), r = 21 * k, o = curve(ovalo(e[0], e[1], r, r, 16), true, 2); pieza(h, T, o, TINTE.rojo, (X, Y) => .8 + .35 * smooth(-14, 18, (X - e[0]) / k), 990, { w: 4.4, p: 2.3 }); pieza(h, T, curve(ovalo(e[0], e[1], r * .5, r * .5, 12), true, 2), TINTE.mostaza, () => 1.1, 991, { w: 2.8 }); T([[e[0] - Math.cos(a) * r * .8, e[1] - Math.sin(a) * r * .8], [e[0] - Math.cos(a) * r * .55, e[1] - Math.sin(a) * r * .55]], { w: 4, p: 2, seed: 992, wob: .1, tin: 1, tout: 1 }); }, L = { w: 3.6, p: 2.2, wob: .3, tin: 1, tout: 1 };
  if (!ata) { const vuelve = q > 10.85, y = vuelve ? mezcla(30, mano[1] - 22, smooth(11.3, 12.4, q)) : mano[1] - 22 - (mano[1] - 50) * Math.sin(baj(q) * Math.PI), x = mano[0] + (vuelve ? 26 * Math.sin((q - 10.85) * 6) * (1 - smooth(11.6, 12.4, q)) : 0); T(curve([M(...mano), M((mano[0] + x) / 2, (mano[1] + y) / 2), M(x, y)], false, 2), { ...L, seed: 993 }); c0(x, y, q * 14); if (vuelve && q < 11.5) for (let i = 0; i < 3; i++) { const f = (q - 10.85) / .65, s = i % 2 ? 1 : -1; T(curve([[-40, 0], [-10, 12], [20, -10], [46, 4]].map(p => M(p[0] + s * 120 * f, 128 - i * 30 + p[1] - 90 * f * f + 20 * f)), false, 2), { ...L, seed: 995 + i, p: 2 * (1 - f) }); } return; } // el hilo salta
  const N = th / 6.283, alt = i => 158 - 27 * i, ar = (i, u) => [mezcla(146, -146, u) * (1 + .012 * i), alt(i) - 9 * u - 26 * Math.sin(u * Math.PI)], libre = Math.min(3, N); // cada vuelta pasa por delante de derecha a izquierda y vuelve por atrás
  for (let i = 0; i < 3; i++) { const u = Math.min(1, Math.max(0, (libre - i) * 2)); if (u <= .02) continue; const p = []; for (let j = 0; j <= 14; j++) p.push(M(...ar(i, u * j / 14))); T(curve(p, false, 2), { ...L, w: 4.4, p: 2.4, seed: 996 + i }); }
  if (N < 2.98) { const f = N % 1, i = Math.floor(N), an = f * 6.283, x = 196 * Math.cos(an), y = alt(i) - 20 * f - 22 * Math.sin(an); if (f < .5 || Math.abs(x) > 158) { const d = f < .5 ? ar(i, Math.max(0, f * 2 - .12)) : [Math.sign(x) * 150, alt(i) - 9]; T([M(...d), M(x, y)], { ...L, seed: 999 }); c0(x, y, q * 14); } if (i === 0 && f < .5) T([M(...mano), M(146, alt(0))], { ...L, seed: 1000 }); return; }
  const s = 20 * Math.sin(q * 3.2) * Math.exp(-(q - 7) * .35), d = ar(2, .5); T(curve([M(...d), M(d[0] + s * .4, d[1] - 24), M(d[0] + s, d[1] - 50)], false, 2), { ...L, seed: 1001 }); c0(d[0] + s, d[1] - 52, q * 3); // y queda colgando adelante
}
// ---------- más para arrancar, terminar, pausar y cortar ----------
const TERCERA = 4.1;
function ovejas(t) { // cuenta ovejas, y cae en la segunda
  const cuenta = pulso(t, .7, .95, 1.5, 1.8) + .7 * pulso(t, 2.2, 2.5, 2.8, 3.1), x = t < 1.9 ? 1 - 2 * smooth(.3, 1.7, t) : 1 - 2 * smooth(1.95, 3.2, t), sigue = pulso(t, .2, .5, 2.5, 3), s = smooth(.4, 3, t), z = .84 + .16 * smooth(6.6, 7.6, t);
  if (t > 3.45) return { ...duerme(t), zoom: z, dx: -46 * smooth(3.45, 4.1, t) * (1 - smooth(8, 9, t)) }; // le hace lugar a la tercera
  return { ...quieto(t), zoom: z, sy: 1 - .16 * smooth(2.8, 3.4, t) + .02 * cuenta, fx: 20 * x * sigue, lx: 1.5 * x * sigue, ly: -1.1 * sigue, fy: .64 - .05 * smooth(2.7, 3.4, t), lidL: Math.min(1, .2 + .5 * s + .4 * smooth(2.7, 3.1, t)), lidR: Math.min(1, .15 + .45 * s + .5 * smooth(2.8, 3.2, t)), mr: 1, mw: 10, mc: .3, mo: .35 * cuenta, tilt: .07 * smooth(2.6, 3.3, t), aRx: 128 + 24 * cuenta, aRy: 72 + 120 * cuenta, aRm: 26 - 16 * cuenta, tuD: .3 * smooth(2.6, 3.3, t) };
}
function lana(h, T, c, k, d, gi, pasos, sd) { // una oveja chiquita, vista de costado
  const C = Math.cos(gi), S = Math.sin(gi), R = (x, y) => [c[0] + d * (x * C + y * S) * k, c[1] - (y * C - x * S) * k], o = { w: 3.4, p: 1.9, wob: .3, tin: 1, tout: 1 };
  for (const [x, f] of [[-20, 0], [-11, .5], [12, .25], [21, .75]]) { const g = pasos === null ? (x < 0 ? -11 : 11) : 6 * Math.sin((pasos + f) * 6.283); T([R(x, 14), R(x + g, 1)], { ...o, w: 7.4, p: 2.3, seed: sd + x }); }
  const l = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const a = (i + j / 4) / 9 * 6.283, r = .84 + .18 * Math.sin(j / 4 * Math.PI); l.push(R(Math.cos(a) * 35 * r, 27 + Math.sin(a) * 20 * r)); } pieza(h, T, curve(l, true, 2), TINTE.arena, () => .5, sd + 1, { ...o, w: 4 });
  pieza(h, T, curve([[28, 42], [40, 43], [51, 31], [47, 24], [34, 27], [28, 33]].map(p => R(...p)), true, 2), TINTE.gris, () => 1.5, sd + 2, o); pieza(h, T, curve([[30, 40], [21, 36], [22, 30], [31, 34]].map(p => R(...p)), true, 2), TINTE.gris, () => 2, sd + 3, { ...o, w: 3 }); const e = R(40, 36); h.relleno(ovalo(e[0], e[1], 2.6 * k, 3 * k, 8), blanco); h.relleno(ovalo(e[0], e[1], 1.5 * k, 1.9 * k, 8), { add: 3 });
}
function rebano(h, Q, T, k, P, t) { // van por atrás de él: dos saltan, y la tercera llega y no hay nadie contando
  const salto = (a, b, n) => { const f = (t - a) / (b - a); if (f < 0 || f > 1) return; const x = 250 - 500 * f, y = 352 * Math.sin(f * Math.PI) ** .72; lana(h, T, Q(x, y - 14), k * 1.15, -1, -.75 * Math.cos(f * Math.PI), null, 1100 + n * 40); };
  salto(.25, 1.75, 0); salto(1.95, 3.35, 1);
  if (t > TERCERA && t < 8.2) { const x = 300 - 88 * smooth(TERCERA, TERCERA + .9, t) + 100 * smooth(6.9, 8.1, t), anda = t < TERCERA + .9 || t > 6.9; lana(h, T, Q(x, 0), k * 1.15, t > 6.8 ? 1 : -1, t > 5.4 && t < 6 ? .16 * Math.sin((t - 5.4) * 10) : 0, anda ? t * 2 : 0, 1180); }
}
function numero(h, M, T, k, P, t) { // uno, dos
  const v = (a, b, p, sd) => { const o = pulso(t, a, a + .15, b, b + .4); if (o < .1) return; for (const l of p) T(curve(l.map(([x, y]) => M(196 + x, 208 + y + 14 * smooth(a, b + .4, t))), false, 2), { w: 6.4, p: 2.4 * o, seed: sd, wob: .5, tin: 2, tout: 3 }); };
  v(.95, 1.7, [[[-9, 20], [2, 30], [1, -16]]], 1220); v(2.45, 3.0, [[[-13, 18], [-3, 30], [11, 20], [2, 2], [-14, -14], [14, -14]]], 1221);
}
ovejas.activo = t => t < 8.4 || duerme.activo(t);

const INFLA = 3.7, soplo = t => .16 + .26 * smooth(.6, 1.15, t) + .28 * smooth(1.6, 2.15, t) + .3 * smooth(2.6, 3.35, t);
function infla(t) { // infla la almohada a pulmón, se marea y cae encima
  if (t > INFLA) { const c = cae(t - INFLA + .95), v = 1 - smooth(INFLA, INFLA + .35, t); return { ...c, blush: Math.max(c.blush || 0, 1.25 - .5 * smooth(INFLA + 2, INFLA + 4, t)), aLx: mezcla(c.aLx, -70, v), aLy: mezcla(c.aLy, 96, v), aRx: mezcla(c.aRx, 70, v), aRy: mezcla(c.aRy, 96, v) }; }
  const s = pulso(t, .55, .65, 1.1, 1.2) + pulso(t, 1.55, 1.65, 2.1, 2.2) + pulso(t, 2.55, 2.65, 3.3, 3.45), i = pulso(t, .1, .4, .5, .6) + pulso(t, 1.2, 1.45, 1.5, 1.6) + pulso(t, 2.2, 2.45, 2.5, 2.6), f = soplo(t), r = smooth(.6, 3.3, t), tie = s * Math.sin(t * 40) * .004 * (1 + 2 * r);
  return { ...brazos, zoom: .92, dx: -32 * smooth(.2, 1, t), sy: 1 + .07 * i - .06 * s, gordo: .03 * i, lean: tie + .03 * r * Math.sin(t * 3), fy: .65 + .02 * i - .012 * s, lidL: s > .4 ? 1 : .2 + .3 * r, lidR: s > .4 ? 1 : .2 + .2 * r, arc: 1, brow: Math.max(s, i), browY: 7 * i - 5 * s, browT: .2 * s - .3 * i, mr: 1, mw: 9 + 3 * i, mc: 0, mo: .7 * i + .2 * s, cheek: .3 + 1 * s, blush: .7 + .75 * r, aLx: -44 - 26 * f, aLy: 92, aLm: 30, aRx: 44 + 26 * f, aRy: 92, aRm: 30, hoS: 134, hoX: 112, tuD: -.35 * i + .1 * s, tuS: 1 + .06 * s };
}
infla.activo = t => t < INFLA + 3.7 || acostado.activo(t);
const vuelaCojin = t => clamp((t - INFLA) / .42);
function soplada(h, M, T, k, P, t) { // mientras la infla la tiene agarrada, con el pico en la boca; cuando la suelta cae al costado
  const f = vuelaCojin(t); if (f >= 1) return; const a = soplo(t), b = BOCA(P), A = .48 + .52 * a, B = .22 + .78 * a, g = -.12 * Math.sin(t * 5) * (1 - f) + .5 * Math.sin(f * 3.14), C = Math.cos(g), S = Math.sin(g), cx = mezcla(b[0], 158, f), cy = mezcla(b[1] - 14 - 34 * B, 32, f * f) + 46 * Math.sin(f * Math.PI);
  if (!f) T([M(b[0], b[1] + 2), M(b[0], b[1] - 16)], { w: 9, p: 2.3, seed: 1230, wob: .2, tin: 1, tout: 1 }); cojin(h, (x, y) => { const X = (x - 142) * A * 1.06, Y = (y - 32) * B * 1.12; return M(cx + X * C + Y * S, cy + Y * C - X * S); }, T, k, -.25 * a, 1231);
}
function enElPiso(h, Q, T, k, P, t) { if (vuelaCojin(t) >= 1) almohada(h, Q, T, k, t - INFLA + .95, 'cae'); }

const RING = 1.25, PALMO = 1.62; // hasta cuándo suena, y cuándo le pega
function conreloj(t) { return { ...dormido(t), zoom: .84, dx: -52 }; }
function despertador(t) { // suena, y le pega un manotazo sin abrir los ojos
  const d = dormido(t), z = { zoom: .84, dx: -52 }, r = pulso(t, .3, .35, 1.5, 1.62), q = t - PALMO, g = golpeSuelo(q); if (t < .75) return { ...d, ...z, zz: 0, lean: d.lean + .012 * r * Math.sin(t * 50), mo: 0, mc: -.3, brow: r, browY: -4, browT: .3 };
  const s = smooth(.75, 1.15, t), sube = pulso(t, .8, RING + .1, PALMO - .1, PALMO), queda = 1 - smooth(3, 3.6, t), e = calma(t), l = smooth(2.6, 3.2, t);
  return { ...e, ...z, sy: .9 + .10 * s + .05 * sube - .09 * g * (1 - l), lean: .10 * smooth(PALMO - .15, PALMO, t) * queda - .05 * sube + e.lean * l, tilt: 0, fx: 22 * smooth(1.8, 2.2, t) * queda + e.fx * l, fy: .62 + .02 * s, lidL: t < 2 ? 1 : t < 2.5 ? .55 : e.lidL, lidR: t < 2.15 ? 1 : t < 2.6 ? .45 : e.lidR, lx: 1.4 * smooth(2, 2.3, t) * queda, ly: .8 * smooth(2, 2.3, t) * queda, brow: 1 - l, browY: -5 * (1 - l), browT: .25 * (1 - l), mw: 13, mc: -.3 + .85 * l, mo: 0, blush: .85, aRx: mezcla(128, mezcla(mezcla(128, 190, sube), 206, q > -.12 ? 1 : 0), queda * smooth(.8, 1, t)), aRy: mezcla(72, q > -.12 ? 62 + 10 * g : mezcla(72, 262, sube), queda * smooth(.8, 1, t)), aRm: 6, hoS: 140 + 14 * sube, tuL: -.25 * sube + .3 * g * (1 - l), tuD: 0 };
}
despertador.activo = t => t < 3.8 || calma.activo(t);
function relojito(h, Q, T, k, P, t) { // el despertador, en el piso; en "conreloj" todavía no sonó
  const vive = t < 90, s = vive ? pulso(t, .3, .35, 1.55, PALMO) : 0, q = vive ? t - PALMO : -9, ap = q > -.04 ? .42 + .16 * golpeSuelo(q) : 0, j = s * Math.sin(t * 62) * 3.4, x0 = 164 + j, R = (x, y) => Q(x0 + x * (1 + .55 * ap), y * (1 - ap) + 8 * s * Math.abs(Math.sin(t * 31))), O = (x, y, a, b) => { const p = []; for (let i = 0; i < 18; i++) p.push(R(x + a * Math.cos(i / 18 * 6.283), y + b * Math.sin(i / 18 * 6.283))); return curve(p, true, 2); }, o = { w: 3.6, tin: 1, tout: 1, wob: .3 };
  for (const e of [-1, 1]) T([R(e * 17, 16), R(e * 25, 0)], { w: 6, p: 2.3, seed: 1240 + e, wob: .2, tin: 1, tout: 1 });
  for (const e of [-1, 1]) pieza(h, T, curve([[e * 6, 66], [e * 12, 78], [e * 26, 74], [e * 29, 60]].map(p => R(...p)), true, 2), TINTE.mostaza, () => 1.1, 1242 + e, o); T([R(0, 66), R(3 * Math.sin(t * 62) * s, 82)], { w: 5, p: 2.3, seed: 1245, wob: .1, tin: 1, tout: 1 });
  pieza(h, T, O(0, 38, 34, 32), TINTE.coral, () => 1, 1246, { ...o, w: 4.6 }); pieza(h, T, O(0, 38, 25, 23), TINTE.arena, () => .2, 1247, o); T([R(0, 38), R(0, 55)], { w: 3.4, p: 2.2, seed: 1248, wob: .1, tin: 1, tout: 1 }); T([R(0, 38), R(11, 32)], { w: 4, p: 2.2, seed: 1249, wob: .1, tin: 1, tout: 1 });
  if (s > .3) for (const [x, y, a] of [[-38, 82, 2.4], [0, 98, 1.57], [38, 82, .75]]) { const b = 10 * Math.sin(t * 25 + x), p = Q(164 + x + b * .2, y); T([p, [p[0] + Math.cos(a) * (15 + b * .5) * k, p[1] - Math.sin(a) * (15 + b * .5) * k]], { w: 4, p: 2 * s, seed: 1250 + x, wob: .3, tin: 1, tout: 3 }); }
  if (q > 0 && q < .9) for (let i = 0; i < 4; i++) { const f = q / .9, a = .5 + i * .72, c = Q(164 + Math.cos(a) * 95 * f, 40 + Math.sin(a) * 110 * f - 60 * f * f), r = 14 * k * (1 - f * .4), p = []; for (let j = 0; j < 10; j++) { const u = j / 10 * 6.283 + f * 4, m = j % 2 ? r * .45 : r; p.push([c[0] + Math.cos(u) * m, c[1] + Math.sin(u) * m]); } if (f < .85) pieza(h, T, p, TINTE.mostaza, () => 1.1, 1255 + i, { ...o, w: 2.8, p: 1.8 }); }
  if (q > 1.2 && q < 2.4) { const u = pulso(q, 1.2, 1.25, 2.1, 2.4); T([Q(130, 62), Q(120, 74)], { w: 3, p: 1.4 * u, seed: 1260, wob: .2, tin: 1, tout: 2 }); }
}

const SUELTA = 3.35, enpegada = t => acostado(t);
function pegada(t) { // se levanta, y la almohada viene pegada a la cara
  const b = G['contento-cae'](Math.min(t, 1.3)); if (t < 1.3) return b; const e = calma(t + 1), q = t - SUELTA, tira = pulso(t, 2.6, 2.9, 3.2, 3.35), l = smooth(3.7, 4.3, t), busca = Math.sin((t - 1.4) * 2.9) * pulso(t, 1.4, 1.7, 2.3, 2.6), n = pulso(t, 2.35, 2.6, 3.3, 3.5), ay = golpeSuelo(q);
  return { ...e, zoom: .92, dx: -50, sy: 1 + .012 * Math.sin(t * 2) - .03 * tira + .05 * ay * (1 - l), lean: -.05 * tira + .03 * busca + .02 * (1 - l) * smooth(1.3, 1.6, t), tilt: .06 * (1 - smooth(SUELTA, SUELTA + .2, t)), fx: mezcla(-14 * busca + 16 * n, e.fx, l), lx: mezcla(-1.2 * busca + 2.4 * n, e.lx, l), ly: 0, fy: .635, lidL: t < 1.7 ? .45 : l > .5 ? e.lidL : guino(t), lidR: q < 0 ? .5 : q < .45 ? .8 : e.lidR, brow: 1 - l, browY: 5 * n + 6 * smooth(0, .1, q) * (1 - l), browT: -.25, mr: 1 - l > .5 ? 1 : 0, mw: 11 + 5 * l, mc: .1 + .45 * l, mwv: .5 * (1 - l) * smooth(1.3, 1.6, t), mo: .35 * pulso(q, 0, .06, .35, .6), blush: .85 + .5 * smooth(0, .2, q) * (1 - smooth(1.5, 3, q)), aLx: -128, aLy: 72, aRx: mezcla(128, 168, tira), aRy: mezcla(72, 172, tira), aRm: mezcla(26, 4, tira), tuL: mezcla(-.25, e.tuL, l) };
}
pegada.activo = t => t < 5 || calma.activo(t + 1);
function pegote(h, M, T, k, P, t) { // va con la cabeza, rotada y todo
  const sube = smooth(.55, 1.2, t); if (t < .62 || t > SUELTA) return; const T2 = (p, o) => h.trazo(p, { ...o, w: (o.w || 3) * .9 }), tira = pulso(t, 2.6, 2.9, 3.3, 3.35), x0 = mezcla(168, 86, sube) + 18 * tira, y0 = 196 + 2 * Math.sin(t * 9) * sube * (t < 1.7 ? 1 : 0), g = .10 + .10 * tira;
  cojin(h, (x, y) => { const X = (x - 142) * .92, Y = (y - 32) * .98, C = Math.cos(1.5708 + g), S = Math.sin(1.5708 + g); return M(x0 + X * C - Y * S, y0 + X * S + Y * C); }, T2, k, .35, 1270);
  if (tira > .2) for (const d of [-34, 0, 34]) T2([M(x0 - 44, y0 + d), M(x0 - 44 - 13 * tira, y0 + d * 1.1)], { w: 3, p: 1.6 * tira, seed: 1275 + d, wob: .3, tin: 1, tout: 1 });
}
function suelta(h, Q, T, k, P, t) { // antes de levantarse, y después de despegarse
  if (t < .62 || t > 90) return cojin(h, (x, y) => Q((x - 142) * 1.12 + 126, y * 1.25 + 3), T, k, 1 - smooth(.5, .7, t > 90 ? 0 : t), 880); const q = t - SUELTA; if (q < 0) return; const f = Math.min(1, q / .4), g = 1.67 * (1 - f), reb = golpeSuelo(q - .4), C = Math.cos(g), S = Math.sin(g), cx = mezcla(70, 142, f), cy = mezcla(196, 40, f * f) + 24 * Math.sin(f * Math.PI);
  cojin(h, (x, y) => { const X = (x - 142) * 1.05, Y = (y - 32) * 1.2 * (1 - .2 * (f === 1 ? reb : 0)); return Q(cx + X * C - Y * S, cy + X * S + Y * C); }, T, k, 0, 880);
}

const GOLPEA = 6.6;
function espera(t) { // en pausa, de brazos cruzados, moviendo el pie
  const q = t % GOLPEA, toca = q < 4.4 ? Math.max(0, Math.sin(q / .44 * 6.283)) : 0, mira = pulso(q, 1.6, 1.9, 3.4, 3.7), sus = pulso(q, 4.7, 5.1, 5.3, 5.5), ex = pulso(q, 5.35, 5.5, 5.8, 6.3), ab = pulso(q, 3.7, 3.9, 4.5, 4.8);
  return { ...brazos, sy: .98 + .012 * Math.sin(t * 1.8) + .045 * sus - .035 * ex + .004 * toca, gordo: .02 * sus, lean: .03 - .05 * mira + .003 * toca, tilt: -.02 + .03 * mira, fx: 6 - 26 * mira, fy: .635 + .015 * sus - .01 * ex, lx: -1.5 * mira, ly: .9 * ab, lidL: Math.max(.46 - .1 * mira, guino(t)), lidR: Math.max(.52 - .1 * mira, guino(t)), slope: -.05, brow: 1, browY: 1 + 5 * mira + 4 * sus, browT: -.06, mw: 12, mc: -.28, mwv: .25, mx: 5 * (1 - mira), mr: 1, mo: .3 * ex, cheek: .6 * sus, blush: .85, aLx: 36, aLy: 84, aLm: 20, aRx: -40, aRy: 68, aRm: 20, hoS: 114, hoX: 110, baja: 1, pie: 1.7 * toca, tuL: .1 - .15 * mira, tuD: .06 * toca - .1 * sus };
}
espera.activo = t => t % GOLPEA < 6.4;

const ESPIA = 8.4;
function espalda(t) { // cortó antes: se da vuelta, enojado
  const gira = smooth(.75, 1.1, t), q = (t - 1.2) % ESPIA, esp = t > 1.2 ? pulso(q, 5, 5.25, 6.6, 6.85) : 0, res = t > 1.2 ? pulso(q, 2.2, 2.6, 2.8, 3.3) : 0, m = pulso(t, .7, .85, .95, 1.15) + pulso(q, 4.95, 5.08, 5.1, 5.3) * (t > 1.2 ? 1 : 0) + pulso(q, 6.6, 6.72, 6.74, 6.95) * (t > 1.2 ? 1 : 0), toca = t > 1.6 && (q < 2 || (q > 3.4 && q < 4.8)) ? Math.max(0, Math.sin(q / .4 * 6.283)) : 0;
  const cara = { lidL: .42, lidR: .42, slope: .22, brow: 1, browY: -8, browT: .42, mw: 12, mc: -.75, mr: 1, blush: 1.1, cheek: .5 };
  if (t < .92) return { ...brazos, ...cara, zoom: .84, dx: -26 * smooth(.4, .92, t), sy: .97 - .05 * m, fx: 54 * smooth(.55, .95, t), fy: .625, baja: 1, aLx: 36, aLy: 84, aLm: 20, aRx: -40, aRy: 68, aRm: 20, hoS: 114, hoX: 110, tuL: -.3 * gira };
  return { ...brazos, ...cara, zoom: .84, nuca: esp > .5 ? .5 : 1, dx: -26, fx: esp > .5 ? 40 + 6 * esp : 46, lx: 1.7, fy: .63, sy: .97 - .06 * m + .045 * res - .02 * pulso(q, 2.8, 3, 3.1, 3.6) + .008 * Math.sin(t * 2), gordo: .02 + .02 * res, lean: -.02 + .045 * esp, tilt: .02 * esp, pie: 1.6 * toca, tuL: .2 - .5 * esp, tuD: .05 };
}
espalda.activo = () => true;
function codos(h, Q, T, k, P, t) { if (t < .92) return; for (const s of [-1, 1]) { const p = curve([[s * 118, 146], [s * 152, 132], [s * 172, 104], [s * 156, 84], [s * 120, 82]].map(([x, y]) => Q(x + P.lean * y, y * P.sy)), false, 2); pieza(h, T, p, TINTE.gris, () => s > 0 ? .6 : .25, 1280 + s, { w: 4.4 }); } }
function bronca(h, M, T, k, P, t) { // la espalda en sombra con el cachete y el ojo asomando, y el garabato al costado
  if (P.nuca >= 1) deEspaldas(h, M, T, k, P);
  const f = smooth(1.05, 1.5, t); if (f <= 0) return; const n = Math.floor(t * 12), j = i => hash(n * 17 + i) - .5, golpe = Math.pow(Math.abs(Math.sin(t * 5.2)), 3), c = M(172 + 7 * j(1) + 5 * Math.sin(t * 6.1), 278 + 7 * j(2) + 8 * golpe), L = 74, p = [], late = (.92 + .22 * golpe) * (.4 + .6 * f), gira = .35 * Math.sin(t * 3.4), C = Math.cos(gira), S = Math.sin(gira);
  for (let i = 0; i <= L * f; i++) { const u = i / L, a = u * 6.283 * 6.3 + .5 * Math.sin(u * 23) - t * 7, r = (15 + 15 * Math.abs(Math.sin(u * 9.7 + 1 + t * 1.3)) + 5 * j(i + 9)) * late, x = 1.36 * r * Math.cos(a) + 13 * Math.sin(u * 14 + t * 2), y = .9 * r * Math.sin(a) + 8 * Math.cos(u * 11 - t * 2); p.push([c[0] + (x * C - y * S) * k, c[1] - (x * S + y * C) * k]); }
  if (p.length > 2) { const l = curve(p, false, 2); h.trazo(l, { w: 6.4, p: 2.9, seed: 1290, wob: .5, tin: 2, tout: 3 }); h.trazo(l, { w: 3, p: 2, seed: 1289, wob: 1.2, tin: 2, tout: 3 }); }
  if (f > .9) for (const [a, i] of [[-.45, 0], [.35, 1], [1.15, 2], [1.95, 3]]) { const b = a + gira * .5, r0 = 56 + 12 * golpe, r1 = r0 + 13 + 11 * golpe, q = r => [c[0] + Math.cos(b) * r * 1.08 * k, c[1] - Math.sin(b) * r * .95 * k], l = [q(r0), q(r1)]; T(l, { w: 5, p: 2.4, seed: 1291 + i, wob: .3, tin: 1, tout: 3 }); }
}
function deEspaldas(h, M, T, k, P) { // de tres cuartos: del lado para el que se da vuelta asoma la cara, y el resto es espalda
  const borde = Personaje.CUERPO.map(p => M(p[0] * .985, p[1])), cu = curve(borde, true, 3), x0 = M(0, 100)[0], H = P.fy * 296;
  h.relleno(cu, { agua: TINTE.gris, f: (x, y) => { const u = (x - x0) / k, v = (M(0, 150)[1] - y) / k; return (.17 + .20 * smooth(40, -130, u) + .10 * smooth(40, -140, v)) * (1 - smooth(40, 118, u + .10 * v)); } });
  for (let i = 0; i < 9; i++) { const v = 236 - i * 23, l = 30 + 16 * Math.sin(i / 8 * Math.PI), x = -58 + 15 * Math.sin(i * 1.3) - 12 * (i / 8); T(curve([M(x + l * .7, v + 8), M(x, v - 6), M(x - l * .8, v - 28)], false, 2), { w: 2.6, p: .85, seed: 1300 + i, wob: .7, tin: 6, tout: 14 }); } // rayado de la espalda
  const c = M(127, H - 31), F = (x, y) => Math.max(0, 1 - Math.hypot((x - c[0]) / (17 * k), (y - c[1]) / (15 * k))), z = curve([M(104, H - 14), M(126, H - 12), M(borde2(H - 22), H - 22), M(borde2(H - 46), H - 46), M(118, H - 50), M(103, H - 34)], true, 2); h.relleno(z, { agua: TINTE.coral || TINTE.rojo, f: (x, y) => 1.5 * smooth(0, .6, F(x, y)) });
  const e = M(116, H + 1), rx = 7.4 * k, ry = 19 * k, top = [], bot = []; for (let i = 0; i <= 10; i++) { const u = i / 5 - 1, w = Math.sqrt(Math.max(0, 1 - u * u)); top.push([e[0] + u * rx, e[1] + Math.max(-w, -.28 + .34 * -u) * ry]); bot.push([e[0] + u * rx, e[1] + w * ry]); } const o = curve(top.concat(bot.slice(1, -1).reverse()), true, 1.5); h.relleno(o, blanco); h.relleno(o, { add: 3 }); T(cerrar(o), { w: 2.4, p: 1.4, seed: 1310, wob: .2, tin: 1, tout: 1 }); const b = M(119, H - 1); h.relleno(ovalo(b[0], b[1], 1.7 * k, 2.6 * k, 8), blanco);
  T(curve([M(103, H + 24), M(116, H + 17), M(128, H + 8)], false, 1.5), { w: 5, p: 2.5, seed: 1311, wob: .3, tin: 3, tout: 3 }); // la ceja, enojada
}
const borde2 = h => { const s = Personaje.CUERPO.slice(9); for (let i = 0; i < s.length - 1; i++) if (h <= s[i][1] && h >= s[i + 1][1]) return mezcla(s[i][0], s[i + 1][0], (s[i][1] - h) / (s[i][1] - s[i + 1][1])) - 3; return 100; };

export const ASI = { ovejas: 'duerme', infla: 'cae' }; // cómo queda dormido, para saber cómo se despierta
export const DUERME = { cama: 'encama', despertador: 'conreloj', pegada: 'enpegada' }; // estos finales ya se ven venir mientras sueña: si no, las cosas aparecían de la nada
export const USA = { fideos: { encima: tazon, delante: palitos }, pajaro: { encima: ave }, baila: { encima: auriculares }, lee: { encima: libro }, yoyo: { delante: hilo },
  ovejas: { fondo: rebano, encima: numero }, infla: { fondo: enElPiso, encima: soplada }, conreloj: { fondo: (h, Q, T, k, P) => relojito(h, Q, T, k, P, 99) }, despertador: { fondo: relojito }, enpegada: { fondo: (h, Q, T, k, P) => suelta(h, Q, T, k, P, 99) }, pegada: { fondo: suelta, encima: pegote }, espalda: { fondo: codos, encima: bronca } }; // lo que lleva cada uno: encima va entre el cuerpo y los brazos; delante, sobre las manos

function vuelta(t) { // al suscribirse: se da vuelta y sigue durmiendo
  const d = dormido(t), m = pulso(t, .5, .85, 1.15, 1.6), n = smooth(.6, 1.2, t); return { ...d, sy: d.sy + .10 * m, fx: -7 + 46 * n, lean: -.045 + .10 * n, tilt: .035 - .08 * n, lidL: 1, lidR: 1, nuca: t > 1 ? 1 : 0, tuL: -.2 + .5 * n, mo: d.mo * (1 - m) };
}
const dura = n => t => t < n; antifaz.activo = dura(3); cae.activo = t => t < 4.6 || acostado.activo(t); vuelta.activo = dura(2.4); cama.activo = t => t < 5 || calma.activo(t + 1.7); 

// ---------- las cosas que usa ----------
const { ovalo, cerrar, C: TINTE } = Acciones, blanco = { tapa: 1, white: 1 };
const pieza = (h, T, p, col, f, sd, o) => { h.relleno(p, blanco); h.relleno(p, { agua: col, f }); T(cerrar(p), { w: 4, p: 2.2, seed: sd, wob: .5, tin: 3, tout: 5, ...o }); };
export function lecho(h, Q, T, k, peso) { // la cama de la que se cae
  const c = curve([[-246, 4], [-246, 58], [-232, 70], [60, 70], [74, 58], [74, 4]].map(p => Q(...p)), false, 1.5), piso = Q(0, 0)[1];
  pieza(h, T, c, TINTE.indigo, (x, y) => .5 + .45 * smooth(60, 0, (piso - y) / k), 820); const m = curve([[-120, 72], [-118, 40], [-60, 34], [0, 40], [60, 34], [76, 40], [72, 71]].map(p => Q(...p)), false, 2); pieza(h, T, m, TINTE.mostaza, () => .9, 821);
cojin(h, (x, y) => Q(-x - 48, 71 + y * .86), T, k, peso, 822); for (const x of [-230, 58]) T([Q(x, 4), Q(x, -9)], { w: 6, p: 2.4, seed: 823 + x, wob: .2, tin: 1, tout: 1 });
}
export function planta(h, T, k, t, Q) {
  const a = echa(t), crece = 1 + .10 * smooth(2, 5.6, t % 9) * (1 - smooth(8.2, 9, t % 9)), px = 204, viento = .05 * Math.sin(t * 1.3), H = (x, y) => Q(px + x + (y - 50) * viento, 50 + (y - 50) * crece);
  T(curve([H(0, 50), H(-3, 86), H(2, 124)], false, 3), { w: 4, p: 2.2, seed: 830, wob: .4, tin: 1, tout: 2 });
  for (const [y, s, l] of [[70, -1, 46], [82, 1, 50], [102, -1, 40], [112, 1, 36]]) { const p = curve([H(0, y), H(s * l * .4, y + 20), H(s * l, y + 20), H(s * l * .7, y + 4)], true, 2); pieza(h, T, p, TINTE.verde, () => .95, 831 + y, { w: 3.2 }); }
  { const f = H(2, 134); for (let i = 0; i < 5; i++) { const g = i / 5 * 6.283 + .3, o = curve(ovalo(f[0] + Math.cos(g) * 11 * k, f[1] + Math.sin(g) * 11 * k, 9 * k, 9 * k, 10), true, 2); pieza(h, T, o, TINTE.coral, () => .9, 850 + i, { w: 2.6, p: 1.6 }); } pieza(h, T, curve(ovalo(f[0], f[1], 7 * k, 7 * k, 10), true, 2), TINTE.mostaza, () => 1.2, 856, { w: 2.6 }); }
  pieza(h, T, curve([[-34, 56], [-26, 2], [26, 2], [34, 56]].map(p => Q(px + p[0], p[1])), false, 2), TINTE.ocre, (x) => .7 + .4 * smooth(-20, 30, (x - Q(px, 0)[0]) / k), 860); T([Q(px - 38, 56), Q(px + 38, 56)], { w: 5, p: 2.4, seed: 861, wob: .4, tin: 1, tout: 1 });
}
export function regadera(h, M, T, k, P, t, Q) { // va delante de la mano
  const a = echa(t), px = 204, H = (x, y) => Q(px + x, y);
  const m = M(P.aRx + 4, P.aRy + 6), g = .55 * a, c = Math.cos(g), s = Math.sin(g), R = (x, y) => [m[0] + (x * c - y * s) * k, m[1] + (x * s + y * c) * k];
  T(curve([R(-20, 2), R(-8, -26), R(26, -24), R(32, 8)], false, 2), { w: 4.4, p: 2.2, seed: 865, wob: .3, tin: 1, tout: 1 }); pieza(h, T, curve([R(40, 34), R(72, 2), R(80, 8), R(52, 46)], false, 1), TINTE.cielo, () => .7, 866); pieza(h, T, curve([R(-14, 4), R(-18, 50), R(48, 50), R(44, 4)], false, 1.5), TINTE.cielo, (x) => .6 + .4 * smooth(0, 50, (x - m[0]) / k), 867);
  if (a > .7) { const b = R(78, 4), fin = H(-14, 54); for (let i = 0; i < 6; i++) { const f = (t * 1.7 + i / 6) % 1, x = b[0] + (2 + 9 * (i % 3)) * k * (.4 + f), y = b[1] + (fin[1] - b[1]) * f * f + 6 * k; T([[x, y], [x + 1 * k, y + 10 * k]], { w: 4.8, p: 2.6, seed: 870 + i, wob: .1, tin: 1, tout: 2 }); } }
}
export function almohada(h, Q, T, k, t, cual) { // cae del cielo cuando él bosteza, y la cabeza la hunde. Si ya estaba acostado, está desde el principio
  const cayendo = cual === 'cae', f = cayendo ? clamp((t - .95) / .42) : 1; if (f <= 0) return; const q = cayendo ? t - 1.37 : 9, reb = golpeSuelo(q), peso = cayendo ? smooth(SUELO - .04, SUELO + .1, t) * (1 + .5 * rebote(t - SUELO)) : cual === 'contento' ? 1 - smooth(.6, 1.05, t) : cual === 'sobresalto' ? 1 - smooth(.9, 1.05, t) : 1, a = (1 - f * f) * 330, g = -.35 * (1 - f), al = 80 * (1 - .22 * reb), an = 1 + .12 * reb;
  cojin(h, (x, y) => { const X = (x - 142) * an * 1.12, Y = y * al / 64, C = Math.cos(g), S = Math.sin(g); return Q(126 + X * C + Y * S, a + 3 + Y * C - X * S); }, T, k, peso, 880);
}
const clamp = x => Math.min(1, Math.max(0, x));
function cojin(h, R, T, k, peso, sd) { // de x 74 a 210 y 64 de alto; peso: cuánto se hunde en el medio
  const y = v => v * (1 - .30 * peso), p = curve([[74, 6], [66, 34], [78, y(58) + 6 * peso], [108, y(62)], [142, 64 - 32 * peso], [176, y(62) + 4 * peso], [206, y(58) + 8 * peso], [218, 34], [210, 6], [176, 0], [108, 0]].map(q => R(...q)), true, 2), b = R(142, 0)[1];
  pieza(h, T, p, TINTE.cielo, (x, yy) => .30 + .55 * smooth(44, 4, (b - yy) / k), sd); for (const [x, s] of [[82, 1], [203, -1]]) T(curve([R(x, 36), R(x + 9 * s, 32), R(x + 17 * s, 31)], false, 2), { w: 2.6, p: 1.3, seed: sd + x, wob: .3, tin: 2, tout: 8 });
}
Object.assign(G, { calma, duerme, rasca, cafe, antifaz, cae, encama, cama, estira, riega, fideos, pajaro, baila, lee, yoyo, ovejas, infla, conreloj, despertador, enpegada, pegada, espera, espalda, vuelta, contento: festeja });
for (const x of Object.keys(dormia)) { G['contento-' + x] = contento(x); G['sobresalto-' + x] = sobresalto(x); G['contento-' + x].activo = t => t < 4 || t % 5.2 < 4.4; G['sobresalto-' + x].activo = t => (t > .8 && t < 4.4) || (t >= 4.4 && calma.activo(t)); }
