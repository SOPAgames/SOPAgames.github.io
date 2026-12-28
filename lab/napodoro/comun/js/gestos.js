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
export const DESPIERTA = { contento: { duerme: 2.4, antifaz: 2.1, cae: 3 }, cama: 3, sobresalto: { duerme: 3.2, antifaz: 3.2, cae: 3.2 } }; // cuántos segundos hasta que ya está despierto y puede pensar algo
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
Object.assign(G, { calma, duerme, rasca, cafe, antifaz, cae, encama, cama, estira, riega, vuelta, contento: festeja });
for (const x of Object.keys(dormia)) { G['contento-' + x] = contento(x); G['sobresalto-' + x] = sobresalto(x); G['contento-' + x].activo = t => t < 4 || t % 5.2 < 4.4; G['sobresalto-' + x].activo = t => (t > .8 && t < 4.4) || (t >= 4.4 && calma.activo(t)); }
