// Las cuentas de los días y las rachas. Sin pantalla ni reloj: reciben todo, y son lo que cubren las pruebas.
// Una marca es 1 (hecho) o 0 (salteado); un día sin marca no está. Las fechas van escritas "2026-12-29", en la hora del lugar.
export const diaDe = ms => { const d = new Date(ms); return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10); };
export const mas = (dia, n) => new Date(Date.parse(dia + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const entre = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5); // días de a hasta b
export const semana = dia => new Date(dia + 'T00:00:00Z').getUTCDay(); // 0 es domingo
export const toca = (h, dia) => !!h.dias[semana(dia)];
export const marca = (marcas, id, dia) => marcas.get(dia)?.[id];
// La racha se guarda: el día que falta no suma, pero tampoco borra. Nunca vuelve a cero
export function racha(marcas, id, hasta) { let n = 0; for (const [d, m] of marcas) if (d <= hasta && m[id] === 1) n++; return n; }
export function seguidos(marcas, id, dia) { let n = 0; while (marca(marcas, id, mas(dia, -n)) === 1) n++; return n; } // días corridos de verdad, para la frase que lo dice
export function faltados(marcas, h, dia) { // cuántas veces le tocó y no lo hizo, desde la última vez que sí. 0 si todavía no lo hizo nunca
  for (let i = 1, n = 0; i <= 400; i++) { const d = mas(dia, -i), m = marca(marcas, h.id, d); if (m === 1) return n; if (toca(h, d)) n++; }
  return 0;
}
export const mesDe = h => Math.round(30 * h.dias.filter(Boolean).length / 7); // cuántas veces lo hace en un mes, según sus días
export function momentoDe(marcas, h, dia) { // qué tiene de especial haberlo marcado hoy, si tiene algo
  if (faltados(marcas, h, dia) >= 2) return 'vuelve';
  if (racha(marcas, h.id, dia) === mesDe(h)) return 'racha30';
  return seguidos(marcas, h.id, dia) === 7 ? 'racha7' : null;
}
export function delMes(mes, empieza) { // las casillas del calendario: null son los huecos de antes del 1
  const uno = mes + '-01', huecos = (semana(uno) - empieza + 7) % 7, l = Array(huecos).fill(null); for (let d = uno; d.startsWith(mes); d = mas(d, 1)) l.push(d); return l;
}
