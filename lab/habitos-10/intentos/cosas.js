// Lo que comparten las nueve escenas que vinieron después: ejercicio, madrugar, estirar, diario, hilo, cama, estudiar, agua y agradecer.
// Medidas: las del cuerpo, con el sillón en x = 0 y el piso en y = 0 (para arriba, sube). Q(x, y) es un lugar de la escena; S(x, y), uno del sillón, que se puede inclinar o subir; M(x, y), uno del cuerpo. Si él está girado, lo que va pegado al cuerpo se dibuja con hc y T2, que giran con él.
/* global Lapiz, Personaje, Acciones */
import { k, PISO, sentado, deFrente, rebote } from './mundo.js';
import { atras, brazos, pieza } from '../js/sillon.js';
const { smooth, curve, lerp, clamp } = Lapiz, { C, ovalo, cerrar } = Acciones, { sin, cos, PI } = Math, LW = .72;
export { pieza };

// ---------- moverse ----------
export const mover = (t, b, ...pasos) => { // cada paso: [desde, hasta, { lo que cambia }]. Arranca donde quedó el anterior, y null vuelve a estar sentado sin hacer nada
  const P = { ...b }; for (const [a, z, q] of pasos) if (t > a) { const f = t >= z ? 1 : smooth(a, z, t); for (const c in q) { const v = q[c] === null ? b[c] : q[c]; P[c] = f === 1 ? v : lerp(P[c] ?? Personaje.BASE[c], v, f); } } return P;
};
export const brincos = (t, x, y, ...l) => { // cada uno: [sale, cae, x, y, cuánto se levanta]. pisa: el golpe al caer; aire: 1 en lo más alto; junta: el envión de antes
  let pisa = 0, aire = 0, junta = 0; for (const [a, b, X, Y, h] of l) { junta += smooth(a - .22, a - .06, t) * (1 - smooth(a - .02, a + .08, t)); if (t > a) { const u = clamp((t - a) / (b - a), 0, 1), e = 4 * u * (1 - u); x = lerp(x, X, u); y = lerp(y, Y, u) + h * e; if (u < 1) aire = e; else pisa += rebote(t, b) * Math.min(1, h / 60); } } return { x, y, pisa, aire, junta };
};
export const conPeso = (P, j) => Object.assign(P, { dx: j.x, hop: j.y, sy: P.sy - .12 * j.pisa + .06 * j.aire - .10 * j.junta, gordo: P.gordo + .05 * j.pisa + .04 * j.junta, tuD: (P.tuD || 0) - .35 * j.aire + .3 * j.pisa }); // lleva esos brincos al cuerpo
export const cruza = (P, t, ...l) => { for (const [lado, a, b, h] of l) { const u = smooth(a, b, t), c = lado < 0 ? 'aLy' : 'aRy'; P[c] -= h * 4 * u * (1 - u); } return P; }; // al cruzar delante del cuerpo, la mano pasa por abajo del hombro: por el medio no puede, y saltaba de un lado al otro
export const cerrados = (t, ...z) => { for (let i = 0; i < z.length; i += 2) if (t > z[i] && t < z[i + 1]) return 1; return 0; };

// ---------- armar el cuadro ----------
export function montar(ho, t, x0, P, o) { // o.sofa: { gira, eje, y, x }; fuera: él no está en el sillón. Lo demás, de atrás para adelante: antes, asiento, medio, cuerpo, encima, delante, despues
  const s = o.sofa || {}, g = s.gira || 0, eje = s.eje ?? -180, c = cos(g), n = sin(g), Q = (x, y) => [x * k - x0, PISO - y * k], S = (x, y) => { const u = x - eje; return Q(eje + u * c - y * n + (s.x || 0), u * n + y * c + (s.y || 0)); }, T = (p, q) => ho.trazo(p, { ...q, w: (q.w || 3) * LW });
  const X = { h: ho, T, Q, S, k, t, P }, con = (h, M) => ({ ...X, h: h.plana || h, hc: h, M, T2: (p, q) => h.trazo(p, { ...q, w: (q.w || 3) * LW }) }), sofa1 = () => { atras(ho, S, T); o.asiento?.(X); }, sofa2 = () => brazos(ho, S, T);
  o.antes?.(X); if (o.fuera) { if (o.visto !== false) { sofa1(); sofa2(); } o.medio?.(X); }
  deFrente(ho, t, x0, P, { base: PISO - (o.base || 0) * k, fondo: o.fuera ? null : sofa1, encima: (h, M) => { const Y = con(h, M); o.cuerpo?.(Y); if (!o.fuera) sofa2(); o.encima?.(Y); }, delante: (h, M) => o.delante?.(con(h, M)) }); o.despues?.(X);
}

// ---------- con qué se dibuja ----------
export const linea = (X, p, o) => X.T(curve(p, false, 2), { w: 3, p: 1.7, wob: .4, tin: 2, tout: 5, ...o });
export const caja = (R, a, b, c, d, r = 6) => curve([[a, b + r], [a, d - r], [a + r, d], [c - r, d], [c, d - r], [c, b + r], [c - r, b], [a + r, b]].map(p => R(...p)), true, 2); // un rectángulo de puntas redondas
export const girar = (Q, x, y, g, z = 1) => { const c = cos(g), s = sin(g); return (u, v) => Q(x + (u * c - v * s) * z, y + (u * s + v * c) * z); }; // para dibujar algo inclinado: (x, y) es su medio
export const enMano = (X, lado, dx = 0, dy = 0) => { const m = Personaje.mano(X.P, lado); return X.M(m[0] + dx, m[1] + dy); };
export const mezcla = (a, b, f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
const LADO = Personaje.CUERPO.slice(8); export const ancho = y => { for (let i = 0; i < LADO.length - 1; i++) if (y <= LADO[i][1] && y >= LADO[i + 1][1]) return lerp(LADO[i][0], LADO[i + 1][0], (LADO[i][1] - y) / (LADO[i][1] - LADO[i + 1][1])); return y > 200 ? 0 : 94; }; // medio cuerpo, a esa altura
export const apoyo = (rot, sy = 1) => { const c = cos(rot), s = sin(rot), m = 146 * sy; let b = 1e9; for (const [x, y] of Personaje.CUERPO) b = Math.min(b, m + (y * sy - m) * c - x * s); return -b; }; // cuánto hay que subirlo para que, girado, no se hunda en el piso
export function plantas(X, abre, t = X.t) { // los pies vistos de abajo: patas arriba, o rodando
  for (const s of [-1, 1]) { const z = .25 * sin(t * 6 + s) * abre, c = X.M(s * 60, -2), o = curve(ovalo(c[0], c[1], 34 * k, 27 * k, 16, z), true, 2); X.hc.relleno(o, { tapa: 1, white: 1 }); X.hc.relleno(o, { agua: C.gris, f: () => .32 }); X.T2(cerrar(o), { w: 4, p: 2.2, seed: 2900 + s, wob: .4, tin: 2, tout: 3 }); for (const d of [-15, -5, 6, 16]) X.T2([[c[0] + d * k, c[1] + 22 * k], [c[0] + d * .8 * k, c[1] + 13 * k]], { w: 3, p: 1.7, seed: 2903 + d + s * 40, wob: .2, tin: 1, tout: 2 }); }
}
export const polvo = (X, x, y, f, sd, sep = 150) => { if (f > 0 && f < 1) for (const s of [-1, 1]) { const c = X.Q(x + s * (sep + 50 * f), y + 16 * f), r = (9 + 9 * f) * k; X.T(curve(ovalo(c[0], c[1], r * 1.3, r, 9), true, 2), { w: 2.8, p: 1.5 * (1 - f), seed: sd + s, wob: .5, tin: 1, tout: 3 }); } };
export const rayitas = (X, x, y, r0, r1, a0, a1, n, p, sd) => { if (p > .08) for (let i = 0; i < n; i++) { const a = lerp(a0, a1, n > 1 ? i / (n - 1) : 0); linea(X, [X.Q(x + cos(a) * r0, y + sin(a) * r0), X.Q(x + cos(a) * r1, y + sin(a) * r1)], { w: 3.4, p: 1.9 * p, seed: sd + i }); } };
export function cordon(X, p, w, col, sd) { // hilo, soga: borde de lápiz y color adentro
  X.T(p, { w: w + 5, p: 2.4, seed: sd, wob: .2, tin: 1, tout: 1 }); const a = [], b = [], g = w * .46 * LW; p.forEach((v, i) => { const m = p[Math.max(0, i - 1)], n = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1, x = -(n[1] - m[1]) / l * g, y = (n[0] - m[0]) / l * g; a.push([v[0] + x, v[1] + y]); b.push([v[0] - x, v[1] - y]); });
  const z = a.concat(b.reverse()); X.h.relleno(z, { tapa: 1, white: 1 }); X.h.relleno(z, { agua: col, f: () => 1.1 });
}
export function taza(X, c, giro = 0, humo = 1) { // la de siempre. c: el medio, en la pantalla
  const { h, T, t } = X, a = cos(giro), s = sin(giro), R = (x, y) => [c[0] + (x * a - y * s) * k, c[1] + (x * s + y * a) * k], l = curve([[-31, -30], [-30, 6], [-24, 27], [0, 31], [24, 27], [30, 6], [31, -30]].map(p => R(...p)), false, 2), b = curve([[-31, -30], [0, -23], [31, -30], [0, -37], [-31, -30]].map(p => R(...p)), false, 2);
  h.relleno(l, { tapa: 1, white: 1 }); h.relleno(l, { agua: C.indigo, f: (x, y) => .55 + .4 * smooth(-10, 34, (x - c[0]) / k) * smooth(-30, 30, (y - c[1]) / k) }); h.relleno(b, { tapa: 1, white: 1 }); h.relleno(b, { agua: [150, 104, 74], f: () => 1 }); T(l, { w: 4, p: 2.2, seed: 800, wob: .4, tin: 2, tout: 2 }); T(b, { w: 3, p: 1.8, seed: 801, wob: .3, tin: 1, tout: 1 });
  if (humo > .1) for (let i = 0; i < 2; i++) { const f = (t * .28 + i * .5) % 1, p = []; for (let j = 0; j <= 5; j++) { const u = j / 5; p.push([c[0] + (-9 + i * 18 + 6 * sin(u * 5 + t * 1.4 + i * 2) + 34 * s) * k, c[1] + (-44 - 22 * f - 24 * u) * k]); } T(curve(p, false, 2), { w: 2.4, p: 1.1 * humo * sin(f * PI), seed: 805 + i, wob: .4, tin: 6, tout: 10 }); }
}
export const quieto = (t, dura) => sentado(t, dura + 60);
