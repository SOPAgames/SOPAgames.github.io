// Las cuentas de la plata y de los meses. Sin pantalla ni reloj: reciben todo, y son lo que cubren las pruebas.
// La plata va en centésimos y en números enteros, para que 0,10 + 0,20 dé 0,30. Las fechas van escritas "2026-12-30" y los meses "2026-12", en la hora del lugar.
export const diaDe = ms => { const d = new Date(ms); return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10); };
export const mas = (dia, n) => new Date(Date.parse(dia + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const entre = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5); // días de a hasta b
export const mesDe = dia => dia.slice(0, 7);
export const masMes = (mes, n) => new Date(Date.UTC(+mes.slice(0, 4), +mes.slice(5) - 1 + n, 1)).toISOString().slice(0, 7);
export const largoDe = mes => new Date(Date.UTC(+mes.slice(0, 4), +mes.slice(5), 0)).getUTCDate();
export const diaEn = (mes, n) => `${mes}-${String(Math.min(n, largoDe(mes))).padStart(2, '0')}`; // el 31, en un mes corto, es el último día

// Un fijo rige desde el mes en que se cargó y hasta el mes en que se sacó. Lo tildado de cada mes queda anotado aparte, con el nombre y el monto de ese momento:
// así, cambiar o sacar un fijo no toca lo que ya se pagó.
export const rige = (f, mes) => f.desde <= mes && (!f.hasta || mes <= f.hasta);
export function fijosDe(fijos, datos, mes, tope = Infinity) { // tope: cuántos gastos fijos van; los que pasan quedan cerrados y no suman, salvo que ya estén tildados
  let n = 0; const tildes = datos?.f || {}, l = [];
  for (const f of fijos) {
    const p = tildes[f.id]; if (!rige(f, mes) && !p) continue; const cerrado = rige(f, mes) && f.tipo === 'gasto' && !f.sacado && ++n > tope;
    l.push({ id: f.id, tipo: f.tipo, clase: f.clase, nombre: p ? p.n : f.nombre, monto: p ? p.m : f.monto, dia: diaEn(mes, f.dia), pago: p ? p.d : null, cerrado });
  }
  for (const [id, p] of Object.entries(tildes)) if (!fijos.some(f => f.id === id)) l.push({ id, tipo: p.t, clase: p.k, nombre: p.n, monto: p.m, dia: p.d, pago: p.d, cerrado: false });
  return primeroEntra(l);
}
export const primeroEntra = l => ['ingreso', 'gasto'].flatMap(t => l.filter(x => x.tipo === t)); // en toda la app va primero lo que entra y después lo que sale, y adentro, como se fueron cargando
const suma = (l, f = x => x.monto) => l.reduce((n, x) => n + f(x), 0);
export function resumen(fijos, datos, mes, tope, limite) { // limite: el tope de gasto que puso para el mes. Si hay sueldo, manda el sueldo
  const lista = fijosDe(fijos, datos, mes, tope), van = lista.filter(x => !x.cerrado || x.pago), gastos = suma(datos?.g || [], g => g.m), de = (t, pago) => suma(van.filter(x => x.tipo === t && !!x.pago === pago));
  const pagado = gastos + de('gasto', true), pendiente = de('gasto', false), entra = de('ingreso', true) + de('ingreso', false), base = entra || limite || 0;
  return { lista: van, gastos, fijos: de('gasto', true), pagado, pendiente, entra, faltaCobrar: de('ingreso', false), base, sale: entra ? 'sueldo' : base ? 'tope' : null, queda: base ? base - pagado - pendiente : null };
}
export function porCategoria(gastos = []) { // de mayor a menor
  const m = new Map(); for (const g of gastos) { const c = m.get(g.c) || { cat: g.c, total: 0, n: 0 }; c.total += g.m; c.n++; m.set(g.c, c); } return [...m.values()].sort((a, b) => b.total - a.total);
}
export const ultimos = (gastos = []) => gastos.map((g, i) => [g, i]).sort(([a, i], [b, j]) => a.d < b.d ? 1 : a.d > b.d ? -1 : j - i).map(x => x[0]); // el mismo día, el último anotado va primero
export function vecesEnLaSemana(meses, cat, dia, empieza) { // en la semana del almanaque, aunque caiga entre dos meses
  const de = mas(dia, -((new Date(dia + 'T00:00:00Z').getUTCDay() - empieza + 7) % 7)); let n = 0;
  for (const m of new Set([mesDe(de), mesDe(dia)])) for (const g of meses.get(m)?.g || []) if (g.c === cat && g.d >= de && g.d <= dia) n++; return n;
}
