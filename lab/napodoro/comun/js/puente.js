// EL PUENTE: el único archivo que habla con el aparato. Al empaquetar la app se cambia este y ninguno más.
// Lo que un navegador no puede hacer está igual, vacío, para que el resto del código ya lo llame.
export const DESARROLLO = true; // EL INTERRUPTOR: en false desaparecen el botón Prueba y todo lo que se pide por la dirección
const pide = new URLSearchParams(DESARROLLO ? location.search : '');
export const rapido = pide.has('rapido'); // para probar: un minuto pasa en un segundo, con datos aparte
export const detalles = pide.has('detalles'); // para verlos seguido: uno cada dos segundos
const PRE = rapido ? 'fprapido:' : 'fp:';
export const ahora = () => Date.now();
export const idioma = () => (navigator.languages?.[0] || navigator.language || 'en');
export const forzado = pide.get('idioma'); // para probar un idioma aunque le falten textos
export const letra = +pide.get('letra') || 0; // para probar: el tamaño de letra del teléfono, en puntos. Lo normal es 17; el más grande, 53
export const largo = pide.has('largo'); // para probar: textos 45% más largos, como en alemán

// Datos. Son asíncronos porque en el teléfono van a serlo.
export async function leer(clave) { try { return JSON.parse(localStorage.getItem(PRE + clave)); } catch { return null; } }
export function guardar(clave, valor) { // en la web queda escrito antes de que la app se esconda
  try { localStorage.setItem(PRE + clave, JSON.stringify(valor)); return Promise.resolve(true); } catch { return Promise.resolve(false); }
}
export function copiarARapido() { for (const k of ['ajustes', 'etiquetas', 'relojes']) { const v = localStorage.getItem('fp:' + k); if (v) localStorage.setItem('fprapido:' + k, v); } }
export function vaciarRapido() { if (rapido) for (const k of Object.keys(localStorage)) if (k.startsWith('fprapido:')) localStorage.removeItem(k); }
export async function claves(prefijo) { return Object.keys(localStorage).filter(k => k.startsWith(PRE + prefijo)).map(k => k.slice(PRE.length)); }
export function alCambiarAfuera(f) { addEventListener('storage', e => { if (e.key?.startsWith(PRE)) f(); }); }

// Cuándo la app deja de estar a la vista y cuándo vuelve
export function alEsconder(f) { document.addEventListener('visibilitychange', () => { if (document.hidden) f(); }); addEventListener('pagehide', f); }
export function alVolver(f) { document.addEventListener('visibilitychange', () => { if (!document.hidden) f(); }); addEventListener('pageshow', e => { if (e.persisted) f(); }); }
export const visible = () => !document.hidden;
const modo = globalThis.matchMedia?.('(prefers-color-scheme: dark)');
export const oscuro = () => !!modo?.matches; // el modo del teléfono, que puede cambiar solo por horario
export const alCambiarModo = f => modo?.addEventListener('change', f);

// Avisos. En la web salen solo si la app sigue andando atrás de otra ventana: con el teléfono bloqueado el navegador la frena. PENDIENTE (al empaquetar): que estas cuatro usen @capacitor/local-notifications, que lo programa en el teléfono
const Av = globalThis.Notification; let tic = 0;
export const puedeAvisar = () => !!Av || DESARROLLO; // en la prueba pregunta igual, para que se vea
export async function pedirAviso() { try { return !!Av && (Av.permission === 'default' ? await Av.requestPermission() : Av.permission) === 'granted'; } catch { return false; } } // el permiso del teléfono: solo justo después de un toque
export function programarAviso({ fecha, titulo, texto }) {
  cancelarAviso(); if (Av?.permission === 'granted') tic = setTimeout(async () => { if (visible()) return; try { const r = await navigator.serviceWorker?.getRegistration(); if (r) await r.showNotification(titulo, { body: texto, icon: 'arte/icono-192.png', tag: 'fin' }); else new Av(titulo, { body: texto }); } catch { /* sin aviso: la campana suena igual */ } }, Math.min(2 ** 31 - 1, fecha - ahora()));
}
export const cancelarAviso = () => clearTimeout(tic);
export function vibrar() { try { navigator.vibrate?.(200); } catch { /* el iPhone no deja desde la web */ } }

// Reloj en la pantalla bloqueada y widgets. PENDIENTE (Claude Code): leen la sesión tal como la arma motor.js
export function relojBloqueado(/* sesion o null */) {}
export function widgets(/* { hoy, semana } en milisegundos */) {}

// Mandar y bajar archivos
export const LINK = 'https://sopa.games/lab/napodoro/'; // LA ÚNICA dirección de las invitaciones. Roque tiene que decidir si las apps cuelgan de Animalada: hacerlo antes de salir, porque los links ya mandados no deberían cambiar
export async function compartirLink(url, text) { // false si solo se pudo copiar
  if (navigator.share) try { await navigator.share(text ? { text, url } : { url }); return true; } catch (e) { if (e.name === 'AbortError') return null; }
  try { await navigator.clipboard.writeText(text ? `${text} ${url}` : url); return false; } catch { return null; }
}
export function puedeCompartir(archivo) { try { return !!navigator.canShare?.({ files: [archivo] }); } catch { return false; } }
export async function compartir(archivo) { // true si se compartió, null si la persona se arrepintió
  if (!puedeCompartir(archivo)) { bajar(archivo); return true; }
  try { await navigator.share({ files: [archivo] }); return true; } catch (e) { if (e.name === 'AbortError') return null; bajar(archivo); return true; }
}
export function bajar(archivo) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(archivo); a.download = archivo.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
export function sinConexion() { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {}); }
