// EL PUENTE: el único archivo que habla con el aparato. Al empaquetar la app se cambia este y ninguno más.
// Lo que un navegador no puede hacer está igual, vacío, para que el resto del código ya lo llame.
export const DESARROLLO = true; // EL INTERRUPTOR: en false desaparece el botón Prueba, con todo lo suyo
const pide = new URLSearchParams(DESARROLLO ? location.search : '');
// Para probar se puede adelantar el almanaque. Va con datos aparte, que empiezan siendo una copia de los de verdad: ver desarrollo.js
const DIAS = 'nahprueba:corrido', corrido = DESARROLLO ? localStorage.getItem(DIAS) : null; export let enPrueba = corrido !== null;
let PRE = enPrueba ? 'nahprueba:' : 'nah:';
export const ahora = () => Date.now() + (+corrido || 0) * 864e5;
export function correrDias(n) { // null: volver al día de verdad y borrar lo de la prueba
  if (n === null) { for (const k of Object.keys(localStorage)) if (k.startsWith('nahprueba:')) localStorage.removeItem(k); return; }
  localStorage.setItem(DIAS, (+corrido || 0) + n);
}
export function entrarEnPrueba() { for (const k of Object.keys(localStorage)) if (k.startsWith('nah:')) localStorage.setItem('nahprueba:' + k.slice(4), localStorage.getItem(k)); PRE = 'nahprueba:'; enPrueba = true; }
export const idioma = () => (navigator.languages?.[0] || navigator.language || 'es');
export const largo = pide.has('largo'); // para probar: textos 45% más largos, como en alemán

// Datos. Son asíncronos porque en el teléfono van a serlo.
export async function leer(clave) { try { return JSON.parse(localStorage.getItem(PRE + clave)); } catch { return null; } }
export function guardar(clave, valor) { // en la web queda escrito antes de que la app se esconda
  try { localStorage.setItem(PRE + clave, JSON.stringify(valor)); return Promise.resolve(true); } catch { return Promise.resolve(false); }
}
export async function claves(prefijo) { return Object.keys(localStorage).filter(k => k.startsWith(PRE + prefijo)).map(k => k.slice(PRE.length)); }
export function alCambiarAfuera(f) { addEventListener('storage', e => { if (e.key?.startsWith(PRE)) f(); }); }

// Cuándo la app deja de estar a la vista y cuándo vuelve
export function alEsconder(f) { document.addEventListener('visibilitychange', () => { if (document.hidden) f(); }); addEventListener('pagehide', f); }
export function alVolver(f) { document.addEventListener('visibilitychange', () => { if (!document.hidden) f(); }); addEventListener('pageshow', e => { if (e.persisted) f(); }); }
export const visible = () => !document.hidden;
const modo = globalThis.matchMedia?.('(prefers-color-scheme: dark)');
export const oscuro = () => !!modo?.matches; // el modo del teléfono, que puede cambiar solo por horario
export const alCambiarModo = f => modo?.addEventListener('change', f);

// "Recordármelo", uno por hábito. PENDIENTE (Claude Code): @capacitor/local-notifications, con el sonido por defecto del teléfono. Recibe la lista entera y reemplaza la anterior. En la web se guarda la hora y no suena
export function programarAvisos(/* [{ id: 'leer', hora: '22:00', dias: [1, 1, 1, 1, 1, 1, 1], titulo, texto }], con dias desde el domingo */) {}

// Mandar
export const LINK = 'https://sopa.games/lab/habitos/'; // LA ÚNICA dirección de las frases compartidas. Falta decidir si cuelga de Animalada o de SOPA: cambia los links ya mandados
export async function compartirLink(url, text) { // false si solo se pudo copiar
  if (navigator.share) try { await navigator.share(text ? { text, url } : { url }); return true; } catch (e) { if (e.name === 'AbortError') return null; }
  try { await navigator.clipboard.writeText(text ? `${text} ${url}` : url); return false; } catch { return null; }
}
export async function compartir(archivo) { // true si se mandó, null si se arrepintió, false si solo se pudo bajar
  let puede = false; try { puede = !!navigator.canShare?.({ files: [archivo] }); } catch { /* no puede */ }
  if (puede) try { await navigator.share({ files: [archivo] }); return true; } catch (e) { if (e.name === 'AbortError') return null; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(archivo); a.download = archivo.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return false;
}
export function sinConexion() { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {}); }
