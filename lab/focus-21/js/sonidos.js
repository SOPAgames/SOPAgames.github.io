// Sonido de fondo y campana. En un navegador se cortan al bloquear el iPhone: para que sigan hace falta código nativo.
// Una grabación reemplaza al sonido generado con solo estar en la carpeta sonidos/, con su nombre: sonidos/LEEME.md
import { generar, SR } from './sonidos-gen.js';
import ARCHIVOS from './archivos.js';
const archivo = k => ARCHIVOS.find(f => f.replace(/\.\w+$/, '') === k);
export const FONDOS = ['ruido', 'olas', 'lluvia', 'tormenta', 'viento', 'musica'];
let ctx = null, salida, vol = .6, quiere = null, suena = null; const hechos = new Map();
export function preparar() { // el iPhone solo deja sonar después de un toque
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C(); salida = ctx.createGain(); salida.gain.value = vol * vol; salida.connect(ctx.destination); try { navigator.audioSession.type = 'ambient'; } catch { /* solo Safari */ } } // ambient: respeta el teléfono en silencio y no corta la música de otra app
  if (ctx.state !== 'running') ctx.resume().catch(() => {}); for (const k of ['fin-tarea', 'fin-descanso', 'boton', 'despierta']) if (archivo(k)) abrir(k); // las campanas, ya cargadas para cuando toque
}
export function revivir() { if (ctx && ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {}); }
export function volumen(v) { vol = v; if (ctx) salida.gain.setTargetAtTime(v * v, ctx.currentTime, .04); }
const abiertos = new Map(), abrir = k => { if (!abiertos.has(k)) abiertos.set(k, fetch('sonidos/' + archivo(k)).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)).catch(() => { abiertos.delete(k); return null; })); return abiertos.get(k); };
function enVuelta(b) { // una grabación, empalmada para que no se note dónde vuelve a empezar: saca el silencio de las puntas, funde el final con el principio y la lleva al volumen de los demás
  const sr = b.sampleRate, c = [0, 1].map(i => b.getChannelData(Math.min(i, b.numberOfChannels - 1))); let i0 = 0, i1 = b.length; const calla = i => Math.abs(c[0][i]) < .002 && Math.abs(c[1][i]) < .002; while (i0 < i1 && calla(i0)) i0++; while (i1 > i0 && calla(i1 - 1)) i1--;
  i1 = Math.min(i1, i0 + 120 * sr); const X = Math.floor(Math.min(3 * sr, (i1 - i0) / 4)), L = i1 - i0 - X; if (L < sr) return b; const o = ctx.createBuffer(2, L, sr); let e = 0, pico = 0; // hasta dos minutos: más ocupa mucha memoria en el teléfono
  c.forEach((y, n) => { const z = o.getChannelData(n); z.set(y.subarray(i0, i0 + L)); for (let i = 0; i < X; i++) { const q = i / X * Math.PI / 2; z[i] = y[i0 + L + i] * Math.cos(q) + y[i0 + i] * Math.sin(q); } for (let i = 0; i < L; i++) { e += z[i] * z[i]; pico = Math.max(pico, Math.abs(z[i])); } });
  const g = Math.min(.12 / Math.sqrt(e / L / 2), .95 / pico); for (const n of [0, 1]) { const z = o.getChannelData(n); for (let i = 0; i < L; i++) z[i] *= g; } return o;
}
const traer = async k => { const b = archivo(k) && await abrir(k); if (!b) return armar(k); if (!hechos.has('de ' + k)) hechos.set('de ' + k, enVuelta(b)); return hechos.get('de ' + k); };
function armar(k) { // se arma aparte, para no trabar la pantalla. Quedan los últimos tres: cada uno ocupa de 3 a 25 megas mientras la app está abierta
  if (!hechos.has(k)) { for (const x of [...hechos.keys()].slice(0, -2)) hechos.delete(x); hechos.set(k, new Promise(ok => {
    const lista = c => { const b = ctx.createBuffer(2, c[0].length, SR); b.copyToChannel(c[0], 0); b.copyToChannel(c[1], 1); ok(b); }, aca = () => lista(generar(k));
    try { const w = new Worker(new URL('sonidos-gen.js', import.meta.url), { type: 'module' }); w.onmessage = e => { lista(e.data); w.terminate(); }; w.onerror = () => { w.terminate(); aca(); }; w.postMessage(k); } catch { aca(); }
  })); } return hechos.get(k);
}
export async function fondo(k) {
  if (k === quiere) return; quiere = k; if (suena) { const { n, g } = suena; suena = null; g.gain.setTargetAtTime(0, ctx.currentTime, .25); n.stop(ctx.currentTime + 1.5); }
  // Con un fondo elegido suena aunque el iPhone esté en silencio; la campana sola respeta el silencio
  try { navigator.audioSession.type = k ? 'playback' : 'ambient'; } catch { /* solo Safari */ }
  if (!k || !ctx) { if (k) quiere = null; return; }
  const b = await traer(k); if (quiere !== k || suena) return; const n = ctx.createBufferSource(), g = ctx.createGain(); n.buffer = b; n.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(1, ctx.currentTime, .5); n.connect(g).connect(salida); n.start(); suena = { n, g };
}
// Quedan estas: las aprobó Roque el 31 de diciembre. Terminar una tarea baja, como quien suelta; terminar el descanso sube, como quien llama
const CAMPANAS = { 'fin-tarea': [[0, 659.3], [.42, 523.3], [.84, 392]], 'fin-descanso': [[0, 440], [.3, 587.3]] };
// Los dos toques, también aprobados: el botón, como un golpecito en madera; despertarlo, un sobresalto que sube y se queda temblando
const TOQUES = {
  boton: (t0, o, g) => { o.frequency.setValueAtTime(620, t0); o.frequency.exponentialRampToValueAtTime(330, t0 + .05); g.gain.linearRampToValueAtTime(.16, t0 + .004); g.gain.exponentialRampToValueAtTime(.0004, t0 + .11); return .13; },
  despierta: (t0, o, g) => { o.frequency.setValueAtTime(300, t0); o.frequency.exponentialRampToValueAtTime(880, t0 + .13); for (let i = 0; i < 7; i++) o.frequency.linearRampToValueAtTime(i % 2 ? 780 : 640 - i * 8, t0 + .19 + i * .045); g.gain.linearRampToValueAtTime(.13, t0 + .03); g.gain.setValueAtTime(.13, t0 + .16); g.gain.exponentialRampToValueAtTime(.0004, t0 + .52); return .55; }
};
export async function toque(k) { // responde a un toque del dedo, así que sale en el momento
  preparar(); if (!ctx) return; const b = archivo(k) && await abrir(k); if (b) return suelto(b);
  const t0 = ctx.currentTime + .005, o = ctx.createOscillator(), g = ctx.createGain(); g.gain.setValueAtTime(0, t0); const dura = TOQUES[k](t0, o, g); o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + dura);
}
const suelto = b => { const n = ctx.createBufferSource(); n.buffer = b; n.connect(ctx.destination); n.start(); };
export async function campana(k) {
  if (!ctx) return; const b = archivo(k) && await abrir(k); if (b) return suelto(b);
  const t0 = ctx.currentTime + .15; CAMPANAS[k].forEach(([d, f]) => { for (const [m, a, c] of [[1, .13, 2.4], [2, .022, 1.1], [3.01, .006, .5]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t0 + d); g.gain.linearRampToValueAtTime(a, t0 + d + .05); g.gain.exponentialRampToValueAtTime(.0004, t0 + d + c); o.connect(g).connect(ctx.destination); o.start(t0 + d); o.stop(t0 + d + c + .1); } });
}
