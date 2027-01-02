// Las cuentas de los días y las rachas. Sin pantalla ni reloj: reciben todo, y son lo que cubren las pruebas.
// Una marca es 1 (hecho) o 0 (salteado); un día sin marca no está. Las fechas van escritas "2026-12-29", en la hora del lugar.
export const CIERRA = 3, madruga = ms => new Date(ms).getHours() < CIERRA; // el día cierra a las 3 de la mañana, no a medianoche: lo que se marca a las 00:30 es del día que termina
export const diaDe = ms => { const d = new Date(ms); return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate() - madruga(ms))).toISOString().slice(0, 10); };
export const diasDeAviso = (dias, hora) => +hora.slice(0, 2) < CIERRA ? dias.map((_, i) => dias[(i + 6) % 7]) : dias; // un aviso de las 00:30 del lunes suena, en el almanaque, el martes
export const mas = (dia, n) => new Date(Date.parse(dia + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const entre = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5); // días de a hasta b
export const semana = dia => new Date(dia + 'T00:00:00Z').getUTCDay(); // 0 es domingo
export const toca = (h, dia) => !!h.dias[semana(dia)];
export const marca = (marcas, id, dia) => marcas.get(dia)?.[id];
// El total: todos los días cumplidos. El que falta no suma, pero tampoco borra, así que nunca baja. No es una racha
export function total(marcas, id, hasta) { let n = 0; for (const [d, m] of marcas) if (d <= hasta && m[id] === 1) n++; return n; }
export function rachas(marcas, h, hoy) { // las rachas de verdad: días seguidos, la de ahora y la mejor. Un día que no le toca ni suma ni corta; hoy, mientras no esté marcado, tampoco; "Hoy no" corta
  let actual = 0, mejor = 0; const dias = [...marcas.keys()].filter(d => d <= hoy && marca(marcas, h.id, d) === 1).sort(); if (!dias.length) return { actual, mejor };
  for (let d = dias[0]; d <= hoy; d = mas(d, 1)) { const m = marca(marcas, h.id, d); if (m === 1) mejor = Math.max(mejor, ++actual); else if (toca(h, d) && (d !== hoy || m === 0)) actual = 0; } return { actual, mejor };
}
export function seguidos(marcas, id, dia) { let n = 0; while (marca(marcas, id, mas(dia, -n)) === 1) n++; return n; } // días corridos de verdad, para la frase que lo dice
export function faltados(marcas, h, dia) { // cuántas veces le tocó y no lo hizo, desde la última vez que sí. 0 si todavía no lo hizo nunca
  for (let i = 1, n = 0; i <= 400; i++) { const d = mas(dia, -i), m = marca(marcas, h.id, d); if (m === 1) return n; if (toca(h, d)) n++; }
  return 0;
}
export const mesDe = h => Math.round(30 * h.dias.filter(Boolean).length / 7); // cuántas veces lo hace en un mes, según sus días
export const regreso = n => n < 2 ? null : n < 4 ? 'vuelve2' : n < 8 ? 'vuelve5' : 'vuelve8'; // n son los días que pasaron sin nada
export const esHito = m => /^dias(30|100|365)$/.test(m); // los momentos que llevan trofeo
export function momentosDe(marcas, h, dia) { // qué tiene de especial haberlo marcado hoy: todos los momentos que valen, o ninguno
  const n = total(marcas, h.id, dia), l = []; if (!esHito('dias' + n) && faltados(marcas, h, dia) >= 2) { let n = 0; while (marca(marcas, h.id, mas(dia, -n - 1)) !== 1) n++; return [regreso(n)]; }
  if (n === mesDe(h)) l.push('racha30'); if (seguidos(marcas, h.id, dia) === 7) l.push('racha7'); if ([3, 7, 14, 30, 100, 365].includes(n)) l.push('dias' + n); return l;
}
export function delMes(mes, empieza) { // las casillas del calendario: null son los huecos de antes del 1
  const uno = mes + '-01', huecos = (semana(uno) - empieza + 7) % 7, l = Array(huecos).fill(null); for (let d = uno; d.startsWith(mes); d = mas(d, 1)) l.push(d); return l;
}

// ---------- "Cómo nos fue" ----------
export function periodo(vista, dia, empieza) { // todos los días de la semana, el mes o el año en que cae ese día
  if (vista === 'semana') { const a = mas(dia, -((semana(dia) - empieza + 7) % 7)); return Array.from({ length: 7 }, (_, i) => mas(a, i)); }
  const pre = dia.slice(0, vista === 'mes' ? 7 : 4), l = []; for (let d = pre + (vista === 'mes' ? '-01' : '-01-01'); d.startsWith(pre); d = mas(d, 1)) l.push(d); return l;
}
export const vecino = (dias, n) => n < 0 ? mas(dias[0], -1) : mas(dias.at(-1), 1); // un día del período de al lado
export const primerDia = (marcas, empezo) => [...marcas.keys()].reduce((a, d) => d < a ? d : a, empezo); // lo más viejo que hay para ver
export function resumen(marcas, habitos, dias, empezo, hoy) { // habitos: los elegidos hoy. Cuenta todo lo marcado, también de uno que después se sacó
  const suma = {}, porDia = dias.map(dia => { let n = 0, salteado = 0; if (dia <= hoy) for (const [id, v] of Object.entries(marcas.get(dia) || {})) if (v === 1) { n++; suma[id] = (suma[id] || 0) + 1; } else if (v === 0) salteado++; return { dia, n, salteado }; });
  const suman = porDia.reduce((n, d) => n + d.n, 0), salteados = porDia.reduce((n, d) => n + d.salteado, 0), orden = Object.keys(suma).sort((a, b) => suma[b] - suma[a] || total(marcas, b, hoy) - total(marcas, a, hoy)), desde = primerDia(marcas, empezo);
  let tocaban = 0; for (const d of dias) if (d >= desde && d <= hoy) for (const h of habitos) if (toca(h, d) && marca(marcas, h.id, d) !== 0) tocaban++; // lo salteado no cuenta como que faltó
  return { total: suman, salteados, porDia, firme: orden.length ? { id: orden[0], n: suma[orden[0]] } : null, cerrado: dias.at(-1) <= hoy, intenso: suman > 0 && (suman * 2 >= tocaban || suman >= dias.length * 2) };
}
export function porMes(porDia) { const l = Array.from({ length: 12 }, () => ({ n: 0 })); for (const d of porDia) l[+d.dia.slice(5, 7) - 1].n += d.n; return l; }
