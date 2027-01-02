// Lo que queda guardado: ajustes, etiquetas, la sesión en curso y el historial partido por mes.
import * as P from './puente.js';
export const COLORES = ['#4d63c4', '#d9603f', '#2a9d8f', '#c4850f', '#8b4fb3', '#6a9a2a']; // probados para daltonismo en este orden
const AJUSTES = { reloj: 'r1', sonido: null, volumen: .6, campana: true, idioma: 'auto', aspecto: 'dia', pago: null, ofrecido: false, aviso: null }, RELOJ = { nombre: '', modo: 'pomodoro', cuenta: 25, pomo: { trabajo: 25, corto: 5, largo: 15, cada: 4 } }; // reloj: cuál se está mirando. ofrecido: si ya vio la versión completa después del primer descanso; 'falta' es que ya soñó y la ve cuando termine el descanso. aviso: 'si' o 'no', lo que contestó en el primer Empezar
export const D = { ajustes: null, relojes: [], etiquetas: [], curso: null, historial: new Map(), falla: null };

// Gratis: un reloj, elegir cuánto dura la concentración, un sueño, un sonido y el registro de la semana. Lo que alguien ya cargó no se borra nunca: se esconde, y vuelve al pagar
export const pago = () => !!D.ajustes.pago, relojes = () => pago() ? D.relojes : D.relojes.slice(0, 1), pomoDe = r => pago() ? r.pomo : { ...RELOJ.pomo, trabajo: r.pomo.trabajo };
export const LIBRES = ['ruido'], SUENO_LIBRE = 'bici', sonidoDe = () => pago() || LIBRES.includes(D.ajustes.sonido) ? D.ajustes.sonido : null;
export async function cargar(nombres) {
  const a = await P.leer('ajustes'); D.ajustes = { ...AJUSTES, ...a };
  D.etiquetas = await P.leer('etiquetas') || nombres.map((nombre, i) => ({ id: 'e' + (i + 1), nombre, color: i, archivada: false }));
  D.relojes = (await P.leer('relojes') || [{ id: 'r1', modo: a?.modo, cuenta: a?.cuenta, pomo: a?.pomo, etiqueta: a?.etiqueta }]).map(relojNuevo); // hasta la versión 2 había uno solo, dentro de los ajustes
  D.curso = { sesion: null, cierre: null, ciclo: null, ...await P.leer('curso') };
  D.historial = new Map();
  for (const k of await P.claves('hist:')) for (const s of await P.leer(k) || []) D.historial.set(s.id, s);
}
const escribir = (k, v) => P.guardar(k, v).then(ok => { if (!ok) D.falla?.(); });
export const guardarAjustes = c => { Object.assign(D.ajustes, c); return escribir('ajustes', D.ajustes); };
export const guardarCurso = c => { Object.assign(D.curso, c); escribir('curso', D.curso); };
// Los relojes guardados. Corre uno solo a la vez: la sesión en curso es una
export function relojNuevo(r) { const c = Object.fromEntries(Object.entries(r || {}).filter(x => x[1] !== undefined)), e = etiqueta(c.etiqueta); return { id: 'r' + Date.now().toString(36), ...RELOJ, ...c, pomo: { ...RELOJ.pomo, ...c.pomo }, etiqueta: e && !e.archivada ? e.id : D.etiquetas.find(x => !x.archivada)?.id }; }
export const reloj = () => relojes().find(r => r.id === D.ajustes.reloj) || D.relojes[0];
export const nombreDe = r => r.nombre || etiqueta(r.etiqueta)?.nombre || '';
export function guardarReloj(r, i = D.relojes.length) { const j = D.relojes.findIndex(x => x.id === r.id); if (j < 0) D.relojes.splice(i, 0, r); else D.relojes[j] = r; escribir('relojes', D.relojes); }
export function borrarReloj(id) { const i = D.relojes.findIndex(r => r.id === id); D.relojes.splice(i, 1); escribir('relojes', D.relojes); if (D.ajustes.reloj === id) guardarAjustes({ reloj: D.relojes[Math.max(0, i - 1)].id }); return i; }
export const etiqueta = id => D.etiquetas.find(e => e.id === id);
export function guardarEtiqueta(e) {
  const i = D.etiquetas.findIndex(x => x.id === e.id); if (i < 0) D.etiquetas.push(e); else D.etiquetas[i] = e; escribir('etiquetas', D.etiquetas);
  if (e.archivada) for (const r of D.relojes) if (r.etiqueta === e.id) guardarReloj(relojNuevo(r)); // pasa a la primera que quede
}
// El día de una sesión es el día en que empezó, en la hora del lugar donde estabas
export const diaDe = s => new Date(s.inicio - s.zona * 60000).toISOString().slice(0, 10);
const guardarMes = mes => escribir('hist:' + mes, [...D.historial.values()].filter(s => diaDe(s).startsWith(mes)));
export function guardarSesion(s) {
  const antes = D.historial.get(s.id), mes = diaDe(s).slice(0, 7); D.historial.set(s.id, s); guardarMes(mes);
  if (antes && diaDe(antes).slice(0, 7) !== mes) guardarMes(diaDe(antes).slice(0, 7));
}
export function borrarSesion(id) { const s = D.historial.get(id); if (!s) return; D.historial.delete(id); guardarMes(diaDe(s).slice(0, 7)); }
