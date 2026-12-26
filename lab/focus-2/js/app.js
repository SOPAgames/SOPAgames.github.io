// La pantalla del reloj. Decide qué se ve según la sesión; las cuentas están en motor.js.
import * as M from './motor.js';
import * as P from './puente.js';
import { D, COLORES, cargar, etiqueta, guardarAjustes, guardarCurso, guardarSesion } from './datos.js';
import { $, T, t, duracion, nota } from './util.js';
import * as A from './acompanante.js';
import * as F from './frases.js';
import * as S from './sonidos.js';
import * as H from './hojas.js';
import * as R from './registro.js';

let tic = 0, frase = null, pantalla = 'reloj';
const ses = () => D.curso.sesion, corre = () => ses()?.estado === 'corriendo', concentrado = () => corre() && ses().tramo === 'trabajo';
const poner = (id, x) => { const e = $(id); if (e.textContent !== x) e.textContent = x; };

// ---------- lo que pasa ----------
function arrancar(tramo = 'trabajo') {
  const a = D.ajustes, ahora = P.ahora(), pomo = a.modo === 'pomodoro', ciclo = M.cicloVigente(D.curso.ciclo, ahora);
  const minutos = tramo !== 'trabajo' ? a.pomo[tramo] : pomo ? a.pomo.trabajo : a.modo === 'cuenta' ? a.cuenta : null;
  S.preparar(); calmar(); frase = tramo === 'trabajo' && !D.historial.size ? F.decir('arranca') : null;
  guardarCurso({ cierre: null, ciclo, sesion: M.crear({ modo: a.modo, tramo, objetivo: minutos && minutos * M.MIN, etiqueta: tramo === 'trabajo' ? a.etiqueta : null, ahora }) }); ver();
}
function pausar() { calmar(); guardarCurso({ sesion: M.pausar(ses(), P.ahora()) }); ver(); }
function seguir() { S.preparar(); calmar(); guardarCurso({ sesion: M.seguir(ses(), P.ahora()) }); ver(); }
function terminar() { calmar(); asentar(M.cerrar(ses(), P.ahora())); ver(); }
function asentar(s) { // una sesión que se cerró, sola o a mano
  if (s.tramo !== 'trabajo') return guardarCurso({ sesion: null, cierre: s.estado === 'completa' ? { tipo: 'descanso' } : null });
  if (s.dur < M.LIMITES.minimo) { guardarCurso({ sesion: null, cierre: null }); return nota(t('nada')); }
  const ciclo = M.cicloVigente(D.curso.ciclo, s.fin), entero = s.modo === 'pomodoro' && s.estado === 'completa';
  guardarSesion(s); guardarCurso({ sesion: null, ciclo: entero ? { hechos: ciclo.hechos + 1, ultimo: s.fin } : ciclo, cierre: { tipo: 'trabajo', id: s.id, descansa: entero, cortada: s.estado === 'cortada' } });
}
function alDia(avisar) { // pone la sesión en hora; true si se terminó recién
  const s = ses(), r = M.revisar(s, P.ahora()); if (r === s) return false;
  asentar(r); if (avisar) { S.fondo(null); if (D.ajustes.campana) S.campana(); P.vibrar(); } return true;
}

// ---------- lo que se ve ----------
function ver() {
  const a = D.ajustes, s = ses(), c = D.curso.cierre, hecha = c?.tipo === 'trabajo' ? D.historial.get(c.id) : null, ahora = P.ahora(), ciclo = M.cicloVigente(D.curso.ciclo, ahora);
  const corriendo = s?.estado === 'corriendo', descansando = s && s.tramo !== 'trabajo', suelto = !s && !hecha; // suelto: listo para arrancar
  poner('globo', frase || '');
  poner('aviso', s ? s.estado === 'pausa' ? t('enPausa') : descansando ? t('descanso') : '' : hecha ? t(c.cortada ? 'cortada' : 'hecho') : c ? t('finDescanso') : '');
  hora();
  $('tiempo').disabled = !suelto; $('puntos').style.visibility = a.modo === 'pomodoro' || s?.modo === 'pomodoro' ? '' : 'hidden';
  const enVuelta = ciclo.hechos ? ciclo.hechos % a.pomo.cada || (suelto || (s && !descansando) ? 0 : a.pomo.cada) : 0;
  $('puntos').replaceChildren(...Array.from({ length: a.pomo.cada }, (_, i) => { const p = document.createElement('i'); if (i < enVuelta) p.className = 'va'; return p; })); $('puntos').setAttribute('aria-label', t('vuelta', { n: enVuelta, m: a.pomo.cada }));
  const e = etiqueta(hecha ? hecha.etiqueta : s ? s.etiqueta : a.etiqueta);
  $('modo').hidden = !suelto; poner('modo', t(a.modo)); $('etiqueta').hidden = !!descansando; $('sonido').hidden = !!hecha || !!descansando; $('compartir').hidden = !hecha;
  if (e) { $('etiqueta').lastElementChild.textContent = e.nombre; $('etiqueta').firstElementChild.style.background = COLORES[e.color]; $('etiqueta').setAttribute('aria-label', `${t('etiqueta')}: ${e.nombre}`); }
  $('sonido').classList.toggle('suena', !!a.sonido); $('sonido').setAttribute('aria-label', `${t('sonido')}: ${t(a.sonido || 'silencio')}`);
  const [uno, f1, calmo, dos, f2] = s ? s.estado === 'pausa' ? [t('seguir'), seguir, 0, t('terminar'), terminar] : descansando ? [t('saltar'), terminar, 1] : [t('pausar'), pausar, 1]
    : hecha ? c.descansa ? [t('descansar', { n: a.pomo[M.tramoDeDescanso(ciclo, a.pomo)] }), () => arrancar(M.tramoDeDescanso(ciclo, a.pomo)), 0, t('saltar'), listo] : [t('listo'), listo, 0] : [t('empezar'), () => arrancar(), 0];
  poner('principal', uno); $('principal').onclick = f1; $('principal').classList.toggle('calmo', !!calmo); poner('segunda', dos || ''); $('segunda').onclick = f2 || null;
  A.mostrar(pose ? pose : s ? s.estado === 'pausa' ? 'pausa' : descansando ? 'calma' : 'duerme' : hecha ? 'contento' : 'calma', true);
  if (!H.probando.si) S.fondo(concentrado() ? a.sonido : null);
  const f = M.finPrevisto(s || {}); P.cancelarAviso(); if (f) P.programarAviso({ fecha: f, titulo: t('app'), texto: t(descansando ? 'finDescanso' : 'listo') }); P.relojBloqueado(s);
  latir();
}
function listo() { calmar(); guardarCurso({ cierre: null }); ver(); }
let pose = null, vuelvePose; const calmar = () => { pose = null; frase = null; clearTimeout(vuelvePose); }; // una reacción del personaje, que dura un rato
function reaccionar(p, texto, dura) { frase = texto; pose = p; clearTimeout(vuelvePose); if (dura) vuelvePose = setTimeout(() => { pose = null; frase = null; ver(); }, dura); }
function hora() {
  const a = D.ajustes, s = ses(), c = D.curso.cierre, hecha = c?.tipo === 'trabajo' && D.historial.get(c.id), ahora = P.ahora();
  const x = s ? M.reloj(s.objetivo ? M.restante(s, ahora) : M.transcurrido(s, ahora), !s.objetivo) : hecha ? M.reloj(hecha.dur, true) : M.reloj((a.modo === 'pomodoro' ? a.pomo.trabajo : a.modo === 'cuenta' ? a.cuenta : 0) * M.MIN);
  poner('tiempo', x); $('tiempo').classList.toggle('largo', x.length > 5); $('tiempo').setAttribute('aria-label', $('tiempo').disabled ? x : `${t('tiempo')}: ${x}`);
  $('irReloj').lastElementChild.textContent = pantalla !== 'reloj' && s ? x : t('reloj');
}
function latir() { // un latido por segundo, justo cuando cambia el número. Escondida, uno solo: cuando termina
  clearTimeout(tic); const s = ses(); if (!M.activa(s)) return; const ahora = P.ahora(), f = M.finPrevisto(s);
  if (s.estado === 'pausa') { if (P.visible()) tic = setTimeout(late, 30000); return; }
  const e = M.transcurrido(s, ahora), paso = (1000 - e % 1000) / M.velocidad() + 4; tic = setTimeout(late, P.visible() ? Math.max(40, paso) : f ? Math.min(2 ** 31 - 1, f - ahora + 20) : 2 ** 30);
}
function late() { if (alDia(true)) { calmar(); ver(); if (pantalla === 'registro') R.ver(); } else { hora(); latir(); } }

// ---------- salir y volver ----------
function esconder() { const s = M.dormir(ses(), P.ahora()); if (s && s !== ses()) guardarCurso({ sesion: s }); A.quieto(); latir(); }
function volver() {
  const enCurso = ses(), abierta = enCurso || D.historial.get(D.curso.cierre?.id), [s, durmio] = M.despertar(abierta, P.ahora()); // pudo terminar mientras no se veía
  if (s !== abierta) enCurso ? guardarCurso({ sesion: s }) : guardarSesion(s);
  const olvido = M.libreOlvidado(ses(), P.ahora()), termino = alDia(false) || !enCurso;
  if (durmio) { const l = F.decir(durmio); reaccionar(durmio === 'bien' ? 'sueno' : 'queja', l, termino ? 0 : 9000); } else if (termino) calmar();
  ver(); if (pantalla === 'registro') R.ver(); A.mover(); S.revivir();
  if (olvido) H.olvidada(duracion(M.transcurrido(s, P.ahora())), () => { const antes = P.ahora(); asentar(M.cerrar(ses(), antes)); const x = D.historial.get(D.curso.cierre?.id); ver(); if (x) H.sesion(x, () => ver()); });
}
function ir(p) { pantalla = p; $('reloj').hidden = p !== 'reloj'; $('registro').hidden = p !== 'registro'; for (const [id, x] of [['irReloj', 'reloj'], ['irRegistro', 'registro']]) $(id).toggleAttribute('aria-current', x === p); if (p === 'registro') R.ver(true); else ver(); hora(); }

function tocar() { // al reabrir con el reloj corriendo, el sonido vuelve recién con un toque: es regla del iPhone
  if (corre()) { S.preparar(); if (concentrado() && !H.probando.si) S.fondo(D.ajustes.sonido); } else A.mover();
}

// ---------- arranque ----------
async function empezar() {
  if (P.rapido) M.velocidad(60);
  document.documentElement.lang = T.codigo; document.title = t('app'); const oscuro = matchMedia('(prefers-color-scheme: dark)');
  const tema = () => { const o = (P.temaPedido() || (oscuro.matches ? 'oscuro' : 'claro')) === 'oscuro'; document.documentElement.dataset.tema = o ? 'oscuro' : 'claro'; document.querySelector('meta[name=theme-color]').content = o ? '#1c1a1f' : '#f6f1e6'; A.papelDe(o ? [28, 26, 31] : [246, 241, 230]); };
  D.falla = () => nota(t('falla')); await Promise.all([cargar(T.etiquetas), F.cargar(T.codigo)]);
  A.montar($('personaje')); tema(); oscuro.addEventListener('change', tema); S.volumen(D.ajustes.volumen);
  $('irRegistro').lastElementChild.textContent = t('registro'); $('compartir').setAttribute('aria-label', t('compartir'));
  $('irReloj').onclick = () => ir('reloj'); $('irRegistro').onclick = () => ir('registro');
  $('tiempo').onclick = $('modo').onclick = () => H.tiempo(ver);
  $('etiqueta').onclick = () => { const s = ses(), h = !s && D.curso.cierre?.id; H.etiquetas(s ? s.etiqueta : h ? D.historial.get(h).etiqueta : D.ajustes.etiqueta, id => { guardarAjustes({ etiqueta: id }); if (ses()) guardarCurso({ sesion: { ...ses(), etiqueta: id } }); else if (h) guardarSesion({ ...D.historial.get(h), etiqueta: id }); ver(); }); };
  $('sonido').onclick = () => H.sonido(ver, concentrado);
  $('compartir').onclick = () => { const h = D.historial.get(D.curso.cierre.id); H.compartir({ tiempo: duracion(h.dur), etiqueta: etiqueta(h.etiqueta)?.nombre, pose: h.siestas?.some(x => (x.f - x.i) * M.velocidad() >= M.LIMITES.siestaBuena) ? 'sueno' : 'contento' }); };
  R.montar(() => { if (D.curso.cierre?.id && !D.historial.has(D.curso.cierre.id)) guardarCurso({ cierre: null }); });
  P.alEsconder(esconder); P.alVolver(volver); P.alCambiarAfuera(async () => { await cargar(T.etiquetas); ver(); }); addEventListener('click', tocar); addEventListener('pointerup', tocar);
  $('prueba').hidden = !P.rapido; $('prueba').textContent = t('rapido'); ir('reloj'); volver(); P.sinConexion();
}
empezar();
