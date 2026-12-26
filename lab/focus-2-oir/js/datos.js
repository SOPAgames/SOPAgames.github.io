// Lo que queda guardado: ajustes, etiquetas, la sesión en curso y el historial partido por mes.
import * as P from './puente.js';
export const COLORES = ['#4d63c4', '#d9603f', '#2a9d8f', '#c4850f', '#8b4fb3', '#6a9a2a']; // probados para daltonismo en este orden
const AJUSTES = { modo: 'pomodoro', cuenta: 25, pomo: { trabajo: 25, corto: 5, largo: 15, cada: 4 }, etiqueta: 'e1', sonido: null, volumen: .6, campana: true };
export const D = { ajustes: null, etiquetas: [], curso: null, historial: new Map(), falla: null };

export async function cargar(nombres) {
  const a = await P.leer('ajustes'); D.ajustes = { ...AJUSTES, ...a, pomo: { ...AJUSTES.pomo, ...a?.pomo } };
  D.etiquetas = await P.leer('etiquetas') || nombres.map((nombre, i) => ({ id: 'e' + (i + 1), nombre, color: i, archivada: false }));
  if (!etiqueta(D.ajustes.etiqueta) || etiqueta(D.ajustes.etiqueta).archivada) D.ajustes.etiqueta = D.etiquetas.find(e => !e.archivada)?.id;
  D.curso = { sesion: null, cierre: null, ciclo: null, ...await P.leer('curso') };
  D.historial = new Map();
  for (const k of await P.claves('hist:')) for (const s of await P.leer(k) || []) D.historial.set(s.id, s);
}
const escribir = (k, v) => P.guardar(k, v).then(ok => { if (!ok) D.falla?.(); });
export const guardarAjustes = c => { Object.assign(D.ajustes, c); escribir('ajustes', D.ajustes); };
export const guardarCurso = c => { Object.assign(D.curso, c); escribir('curso', D.curso); };
export const etiqueta = id => D.etiquetas.find(e => e.id === id);
export function guardarEtiqueta(e) {
  const i = D.etiquetas.findIndex(x => x.id === e.id); if (i < 0) D.etiquetas.push(e); else D.etiquetas[i] = e; escribir('etiquetas', D.etiquetas);
}
// El día de una sesión es el día en que empezó, en la hora del lugar donde estabas
export const diaDe = s => new Date(s.inicio - s.zona * 60000).toISOString().slice(0, 10);
const guardarMes = mes => escribir('hist:' + mes, [...D.historial.values()].filter(s => diaDe(s).startsWith(mes)));
export function guardarSesion(s) {
  const antes = D.historial.get(s.id), mes = diaDe(s).slice(0, 7); D.historial.set(s.id, s); guardarMes(mes);
  if (antes && diaDe(antes).slice(0, 7) !== mes) guardarMes(diaDe(antes).slice(0, 7));
}
export function borrarSesion(id) { const s = D.historial.get(id); if (!s) return; D.historial.delete(id); guardarMes(diaDe(s).slice(0, 7)); }
