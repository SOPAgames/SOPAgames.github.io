// El reloj, sin pantalla. Todo sale de restar horas: no hay ningún contador que se pueda atrasar.
// Una sesión es un objeto simple, que después también leen el widget y la pantalla bloqueada.
export const MIN = 60000, HORA = 60 * MIN;
export const LIMITES = {
  minimo: MIN,               // menos que esto no se anota
  pausaOlvidada: 30 * MIN,   // la sesión se cierra sola con lo hecho
  libreOlvidado: 4 * HORA,   // al volver, pregunta cuánto fue de verdad
  siestaMinima: 20000,       // salir y volver enseguida no cuenta como despertarlo
  siestaBuena: 10 * MIN,     // desde acá cuenta un sueño
  cicloNuevo: 4 * HORA       // tanto rato sin pomodoros empieza la cuenta de nuevo
};
let F = 1; // solo para probar: con 60, un minuto pasa en un segundo
export const velocidad = f => { if (f) F = f; return F; };

const azar = () => Math.random().toString(36).slice(2, 8);
export function crear({ modo, tramo = 'trabajo', objetivo = null, etiqueta = null, ahora, zona = new Date(ahora).getTimezoneOffset() }) {
  return { v: 1, id: ahora.toString(36) + azar(), modo, tramo, inicio: ahora, fin: null, zona, objetivo, pausas: [], estado: 'corriendo', etiqueta, siestas: [] };
}
const enPausa = (s, hasta) => s.pausas.reduce((n, p) => n + Math.max(0, Math.min(p.f ?? hasta, hasta) - p.i), 0);
export function transcurrido(s, ahora) {
  const hasta = s.fin ?? ahora, n = Math.max(0, hasta - s.inicio - enPausa(s, hasta)) * F;
  return s.objetivo ? Math.min(n, s.objetivo) : n;
}
export const restante = (s, ahora) => s.objetivo ? s.objetivo - transcurrido(s, ahora) : null;
export const finPrevisto = s => s.objetivo && s.estado === 'corriendo' ? s.inicio + enPausa(s, Infinity) + s.objetivo / F : null;
export const activa = s => !!s && (s.estado === 'corriendo' || s.estado === 'pausa');

export function pausar(s, ahora) { return s.estado === 'corriendo' ? { ...s, estado: 'pausa', pausas: [...s.pausas, { i: ahora, f: null }] } : s; }
export function seguir(s, ahora) {
  return s.estado === 'pausa' ? { ...s, estado: 'corriendo', pausas: s.pausas.map(p => p.f === null ? { ...p, f: Math.max(ahora, p.i) } : p) } : s;
}
export function cerrar(s, ahora) { // cortar antes: queda el tiempo real
  if (!activa(s)) return s;
  const p = s.estado === 'pausa' ? s.pausas.at(-1) : null, fin = p ? p.i : Math.max(ahora, s.inicio);
  const c = { ...s, estado: s.modo === 'libre' ? 'completa' : 'cortada', fin, pausas: p ? s.pausas.slice(0, -1) : s.pausas };
  return { ...c, dur: transcurrido(c, fin) };
}
export function revisar(s, ahora) { // pone la sesión al día, haya estado la app abierta o no
  if (!activa(s)) return s;
  if (s.estado === 'pausa') return (ahora - s.pausas.at(-1).i) * F >= LIMITES.pausaOlvidada ? cerrar(s, ahora) : s;
  const f = finPrevisto(s);
  return f && ahora >= f ? { ...s, estado: 'completa', fin: f, dur: s.objetivo } : s;
}
export const libreOlvidado = (s, ahora) => activa(s) && s.modo === 'libre' && s.estado === 'corriendo' && transcurrido(s, ahora) >= LIMITES.libreOlvidado;

// El sueño del personaje: se duerme cuando la app deja de verse y se despierta cuando vuelve. Sin sensores.
export function dormir(s, ahora) { return s && s.estado === 'corriendo' && s.tramo === 'trabajo' && !s.siestas.some(x => x.f === null) ? { ...s, siestas: [...s.siestas, { i: ahora, f: null }] } : s; }
export function despertar(s, ahora) { // devuelve la sesión y cómo durmió: null, 'poco' o 'bien'
  const x = s?.siestas?.find(y => y.f === null); if (!x) return [s, null];
  const durmio = (ahora - x.i) * F, meta = Math.min(LIMITES.siestaBuena, s.objetivo ? s.objetivo * .8 : Infinity);
  return [{ ...s, siestas: s.siestas.map(y => y === x ? { i: x.i, f: ahora } : y) }, durmio >= meta ? 'bien' : durmio >= LIMITES.siestaMinima ? 'poco' : null];
}

// Pomodoro: cuántos van en esta vuelta y qué descanso toca
export function cicloVigente(c, ahora) { return c && (ahora - c.ultimo) * F < LIMITES.cicloNuevo ? c : { hechos: 0, ultimo: ahora }; }
export function tramoDeDescanso(ciclo, pomo) { return ciclo.hechos > 0 && ciclo.hechos % pomo.cada === 0 ? 'largo' : 'corto'; }

export function reloj(ms, arriba) { // cuenta atrás redondea para arriba; libre, para abajo
  const s = Math.max(0, arriba ? Math.floor(ms / 1000) : Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, z = n => String(n).padStart(2, '0');
  return h ? `${h}:${z(m)}:${z(s % 60)}` : `${z(m)}:${z(s % 60)}`;
}
