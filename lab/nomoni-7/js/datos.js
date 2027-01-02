// Lo que queda guardado: ajustes, los fijos, y lo de cada mes (los gastos anotados y los fijos tildados), partido por mes.
import * as P from './puente.js';
import * as C from './cuentas.js';
export const CATEGORIAS = ['super', 'afuera', 'transporte', 'casa', 'compras', 'diversion', 'salud', 'familia', 'regalos', 'otros']; // el nombre de cada una está en la planilla, con "cat_" adelante
export const CLASES = ['alquiler', 'luz', 'agua', 'internet', 'telefono', 'suscripcion', 'gimnasio', 'seguro']; // los fijos que se ofrecen, con "fijo_" adelante; además están "sueldo" y "otro"
// Qué va gratis: anotar sin límite, tres gastos fijos, los ingresos fijos, y este mes y el anterior en "Cómo nos fue", y la primera animación larga que le toque, sea cual sea (regalo, más abajo). En la completa, todo.
export const FIJOS_GRATIS = 3, MESES_GRATIS = 1;
const AJUSTES = { aspecto: 'dia', frases: true, idioma: null, moneda: null, tope: 0, empezo: null, visto: null, pago: null, ofrecido: null, vioFue: false, aperturas: 0, largas: {}, regalo: null }; // moneda e idioma: null, los del teléfono; pago: qué plan tiene; ofrecido: el último día que vio la pantalla de pago; vioFue: si ya le salió sola en "Cómo nos fue"; aperturas: de cuántas viene, que dice qué cae en el carrito; largas: en qué mes salió cada animación larga; regalo: la primera que vio, que en gratis le queda
export const D = { ajustes: { ...AJUSTES }, fijos: [], meses: new Map(), falla: null };
export async function cargar() {
  D.ajustes = { ...AJUSTES, ...await P.leer('ajustes') }; D.ajustes.regalo ||= D.ajustes.largas?.sueldo ? 'puerta' : D.ajustes.largas?.todo ? 'eco' : null; /* quien viene de una prueba de antes se queda con la que ya vio */ D.fijos = await P.leer('fijos') || []; D.meses = new Map();
  for (const k of await P.claves('mes:')) D.meses.set(k.slice(4), { g: [], f: {}, ...await P.leer(k) });
}
const escribir = (k, v) => P.guardar(k, v).then(ok => { if (!ok) D.falla?.(); });
export const guardarAjustes = c => { Object.assign(D.ajustes, c); return escribir('ajustes', D.ajustes); };
export const pago = () => !!D.ajustes.pago;
export const tope = () => pago() ? Infinity : FIJOS_GRATIS;
const nuevo = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const guardarMes = mes => escribir('mes:' + mes, D.meses.get(mes));
export function delMes(mes) { if (!D.meses.has(mes)) D.meses.set(mes, { g: [], f: {} }); return D.meses.get(mes); }
export const resumen = mes => C.resumen(D.fijos, D.meses.get(mes), mes, tope(), D.ajustes.tope);
export const primerMes = hoy => [...D.meses].filter(([, x]) => x.g.length || Object.keys(x.f).length).reduce((a, [m]) => m < a ? m : a, C.mesDe(D.ajustes.empezo || hoy));

// ---------- las animaciones largas: cuál sale, si sale ----------
export const AL_CERRAR = { compras: 'ropa', familia: 'mascota', afuera: 'delivery', super: 'super', transporte: 'transporte', casa: 'casa', diversion: 'diversion', salud: 'salud', regalos: 'regalos', otros: 'otros' }; // por la categoría en la que más se fue, sin contar los fijos
export function largaPara(momento, mes) { // momento: sueldo, todo (pagó todos los fijos) o cierre (terminó ese mes). Una vez por mes cada una. En gratis, solo la de regalo; si todavía no vio ninguna, es esta
  const id = momento === 'sueldo' ? 'puerta' : momento === 'todo' ? 'eco' : AL_CERRAR[C.porCategoria(D.meses.get(mes)?.g)[0]?.cat]; return id && (pago() || !D.ajustes.regalo || D.ajustes.regalo === id) && D.ajustes.largas?.[momento] !== mes ? id : null;
}
export const verLarga = (id, momento, mes) => guardarAjustes({ largas: { ...D.ajustes.largas, [momento]: mes }, regalo: D.ajustes.regalo || id }); // también se anota si pagó: si después deja de pagar, le queda la primera

// ---------- los gastos: { i: número propio, m: monto, c: categoría, d: día } ----------
export function anotar(g) { const x = { i: nuevo(), ...g }; delMes(C.mesDe(x.d)).g.push(x); guardarMes(C.mesDe(x.d)); return x; }
export function borrar(g) { const mes = C.mesDe(g.d), x = delMes(mes), n = x.g.findIndex(y => y.i === g.i); if (n < 0) return null; x.g.splice(n, 1); guardarMes(mes); return () => { x.g.splice(n, 0, g); guardarMes(mes); }; } // devuelve cómo deshacerlo
export function cambiar(g, c) { if (c.d && C.mesDe(c.d) !== C.mesDe(g.d)) { borrar(g); const n = { ...g, ...c }; delMes(C.mesDe(n.d)).g.push(n); guardarMes(C.mesDe(n.d)); return n; } Object.assign(g, c); guardarMes(C.mesDe(g.d)); return g; }

// ---------- los fijos: { id, tipo: gasto o ingreso, clase, nombre, monto, dia: del 1 al 31, desde y hasta: meses } ----------
export const vigentes = mes => D.fijos.filter(f => C.rige(f, mes) && !f.sacado);
export const lleno = mes => vigentes(mes).filter(f => f.tipo === 'gasto').length >= tope();
export function guardarFijo(f, c, mes) { // sin f, es uno nuevo
  if (!f) { f = { id: nuevo(), desde: mes, ...c }; D.fijos.push(f); } else { const p = D.meses.get(mes)?.f[f.id]; if (p) { if (p.m === f.monto) p.m = c.monto ?? p.m; p.n = c.nombre ?? p.n; guardarMes(mes); } Object.assign(f, c); } // si ya estaba tildado este mes, la corrección también vale para este mes, salvo que se haya pagado con otro monto
  escribir('fijos', D.fijos); return f;
}
export function sacarFijo(f, mes) { const antes = f.hasta; f.hasta = D.meses.get(mes)?.f[f.id] ? mes : C.masMes(mes, -1); f.sacado = true; escribir('fijos', D.fijos); return () => { f.hasta = antes; delete f.sacado; escribir('fijos', D.fijos); }; } // lo pagado de antes queda en su mes
export function tildar(x, mes, dia, monto = x.monto) { delMes(mes).f[x.id] = { m: monto, d: dia, n: x.nombre, t: x.tipo, k: x.clase }; guardarMes(mes); }
export function destildar(id, mes) { delete delMes(mes).f[id]; guardarMes(mes); const f = D.fijos.find(x => x.id === id); if (f?.sacado && f.hasta === mes) { f.hasta = C.masMes(mes, -1); escribir('fijos', D.fijos); } }
