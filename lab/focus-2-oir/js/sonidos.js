// Sonido de fondo y campana. En un navegador se cortan al bloquear el iPhone: para que sigan hace falta código nativo.
import { generar, SR } from './sonidos-gen.js';
export const FONDOS = ['ruido', 'olas', 'tormenta', 'viento', 'musica'];
let ctx = null, salida, vol = .6, quiere = null, suena = null; const hechos = new Map();
export function preparar() { // el iPhone solo deja sonar después de un toque
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C(); salida = ctx.createGain(); salida.gain.value = vol * vol; salida.connect(ctx.destination); }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
export function revivir() { if (ctx && ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {}); }
export function volumen(v) { vol = v; if (ctx) salida.gain.setTargetAtTime(v * v, ctx.currentTime, .04); }
function traer(k) { // se arma una vez, aparte, para no trabar la pantalla
  if (!hechos.has(k)) hechos.set(k, new Promise(ok => {
    const lista = c => { const b = ctx.createBuffer(2, c[0].length, SR); b.copyToChannel(c[0], 0); b.copyToChannel(c[1], 1); ok(b); }, aca = () => lista(generar(k));
    try { const w = new Worker(new URL('sonidos-gen.js', import.meta.url), { type: 'module' }); w.onmessage = e => { lista(e.data); w.terminate(); }; w.onerror = () => { w.terminate(); aca(); }; w.postMessage(k); } catch { aca(); }
  })); return hechos.get(k);
}
export async function fondo(k) {
  if (k === quiere) return; quiere = k; if (suena) { const { n, g } = suena; suena = null; g.gain.setTargetAtTime(0, ctx.currentTime, .25); n.stop(ctx.currentTime + 1.5); }
  // Con un fondo elegido suena aunque el iPhone esté en silencio; la campana sola respeta el silencio
  try { navigator.audioSession.type = k ? 'playback' : 'ambient'; } catch { /* solo Safari */ }
  if (!k || !ctx) { if (k) quiere = null; return; }
  const b = await traer(k); if (quiere !== k || suena) return; const n = ctx.createBufferSource(), g = ctx.createGain(); n.buffer = b; n.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(1, ctx.currentTime, .5); n.connect(g).connect(salida); n.start(); suena = { n, g };
}
export function campana() {
  if (!ctx) return; const t0 = ctx.currentTime + .15; [[0, 659.3], [.28, 830.6], [.56, 987.8]].forEach(([d, f]) => { for (const [k, a, c] of [[1, .22, 1.6], [2.01, .05, .7], [3.02, .02, .35]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0, t0 + d); g.gain.linearRampToValueAtTime(a, t0 + d + .012); g.gain.exponentialRampToValueAtTime(.0004, t0 + d + c); o.connect(g).connect(ctx.destination); o.start(t0 + d); o.stop(t0 + d + c + .1); } });
}
/*TEMP*/ if (new URLSearchParams(location.search).has('oir')) { let an, d; setInterval(() => { const p = document.getElementById('prueba'); p.hidden = false; if (!ctx) { p.textContent = 'sin ctx'; return; } if (!an) { an = ctx.createAnalyser(); an.fftSize = 8192; salida.connect(an); d = new Float32Array(8192); } an.getFloatTimeDomainData(d); let e = 0; for (const x of d) e += x * x; p.textContent = `${ctx.state} t=${ctx.currentTime.toFixed(1)} fondo=${quiere} suena=${!!suena} rms=${Math.sqrt(e / d.length).toFixed(4)}`; }, 300); }
