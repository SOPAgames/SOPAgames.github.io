// La pantalla del reloj. Decide qué se ve según la sesión; las cuentas están en motor.js.
import * as M from './motor.js';
import * as P from './puente.js';
import { D, COLORES, cargar, etiqueta, guardarAjustes, guardarCurso, guardarSesion, borrarSesion, reloj, nombreDe, guardarReloj } from './datos.js';
import { $, codigo, varios, t, el, duracion, nota } from './util.js';
import * as A from './acompanante.js';
import * as Dt from './detalles.js';
import * as F from './frases.js';
import * as S from './sonidos.js';
import * as H from './hojas.js';
import * as R from './registro.js';

let tic = 0, frase = null, pantalla = 'reloj';
const ses = () => D.curso.sesion, corre = () => ses()?.estado === 'corriendo', concentrado = () => corre() && ses().tramo === 'trabajo';
const existe = id => D.relojes.find(r => r.id === id), aca = x => x && (!existe(x.reloj) || x.reloj === reloj().id) ? x : null; // aca: la sesión o el cierre, solo si son del reloj que se mira
const poner = (id, x) => { const e = $(id); if (e.textContent !== x) e.textContent = x; };

// ---------- lo que pasa ----------
function arrancar(tramo = 'trabajo') {
  const a = reloj(), ahora = P.ahora(), pomo = a.modo === 'pomodoro', otro = ses(), previo = otro && { ...D.curso }; let cerro = null;
  if (otro) { cerro = M.cerrar(otro, ahora); asentar(cerro); } // corre uno solo: el que estaba se cierra y queda anotado
  const ciclo = M.cicloVigente(D.curso.ciclo, ahora), minutos = tramo !== 'trabajo' ? a.pomo[tramo] : pomo ? a.pomo.trabajo : a.modo === 'cuenta' ? a.cuenta : null;
  S.preparar(); calmar(); frase = tramo === 'trabajo' && !D.historial.size ? F.decir('arranca') : null;
  guardarCurso({ cierre: null, ciclo, sesion: { ...M.crear({ modo: a.modo, tramo, objetivo: minutos && minutos * M.MIN, etiqueta: tramo === 'trabajo' ? a.etiqueta : null, ahora }), reloj: a.id } }); ver();
  if (cerro?.tramo === 'trabajo') nota(cerro.dur < M.LIMITES.minimo ? t('nada') : t('anotado', { r: nombreDe(existe(otro.reloj)), d: duracion(cerro.dur) }), t('deshacer'), () => { borrarSesion(otro.id); guardarCurso(previo); guardarAjustes({ reloj: otro.reloj }); calmar(); ver(); });
}
function pausar() { calmar(); guardarCurso({ sesion: M.pausar(ses(), P.ahora()) }); ver(); }
function seguir() { S.preparar(); calmar(); guardarCurso({ sesion: M.seguir(ses(), P.ahora()) }); ver(); }
function terminar() { calmar(); asentar(M.cerrar(ses(), P.ahora())); ver(); }
function asentar(s) { // una sesión que se cerró, sola o a mano
  if (s.tramo !== 'trabajo') return guardarCurso({ sesion: null, cierre: s.estado === 'completa' ? { tipo: 'descanso', reloj: s.reloj } : null });
  if (s.dur < M.LIMITES.minimo) { guardarCurso({ sesion: null, cierre: null }); return nota(t('nada')); }
  const ciclo = M.cicloVigente(D.curso.ciclo, s.fin), entero = s.modo === 'pomodoro' && s.estado === 'completa';
  guardarSesion(s); guardarCurso({ sesion: null, ciclo: entero ? { hechos: ciclo.hechos + 1, ultimo: s.fin } : ciclo, cierre: { tipo: 'trabajo', id: s.id, reloj: s.reloj, descansa: entero, cortada: s.estado === 'cortada' } });
}
function alDia(avisar) { // pone la sesión en hora; true si se terminó recién
  const s = ses(), r = M.revisar(s, P.ahora()); if (r === s) return false;
  asentar(r); if (existe(s.reloj)) guardarAjustes({ reloj: s.reloj }); if (avisar) { S.fondo(null); if (D.ajustes.campana) S.campana(); P.vibrar(); } return true;
}

// ---------- lo que se ve ----------
function ver() {
  const a = D.ajustes, r = reloj(), en = ses(), s = aca(en), c = aca(D.curso.cierre), hecha = c?.tipo === 'trabajo' ? D.historial.get(c.id) : null, titulo = D.relojes.length > 1 ? nombreDe(r) : '', ahora = P.ahora(), ciclo = M.cicloVigente(D.curso.ciclo, ahora);
  const corriendo = s?.estado === 'corriendo', descansando = s && s.tramo !== 'trabajo', suelto = !s && !hecha; // suelto: listo para arrancar
  poner('globo', frase || '');
  poner('aviso', s ? s.estado === 'pausa' ? t('enPausa') : descansando ? t('descanso') : titulo : hecha ? t(c.cortada ? 'cortada' : 'hecho') : c ? t('finDescanso') : titulo); $('aviso').classList.toggle('nombre', !!titulo && $('aviso').textContent === titulo);
  $('tiempo').disabled = !suelto; const esPomo = (s || hecha || r).modo === 'pomodoro';
  const enVuelta = ciclo.hechos ? ciclo.hechos % r.pomo.cada || (suelto || (s && !descansando) ? 0 : r.pomo.cada) : 0;
  vueltas = !esPomo ? '' : s && !descansando ? t('vueltaVa', { n: enVuelta + 1, m: r.pomo.cada }) : enVuelta ? t('vueltaHechos', { n: enVuelta, m: r.pomo.cada }) : ''; hora();
  const e = etiqueta(hecha ? hecha.etiqueta : s ? s.etiqueta : r.etiqueta);
  $('modo').hidden = !suelto; poner('modo', t(r.modo)); $('etiqueta').hidden = !!descansando; $('sonido').hidden = !!hecha || !!descansando; $('compartir').hidden = !hecha;
  if (e) { $('etiqueta').lastElementChild.textContent = e.nombre; $('etiqueta').firstElementChild.style.background = COLORES[e.color]; $('etiqueta').setAttribute('aria-label', `${t('etiqueta')}: ${e.nombre}`); }
  $('sonido').classList.toggle('suena', !!a.sonido); $('sonido').setAttribute('aria-label', `${t('sonido')}: ${t(a.sonido || 'silencio')}`);
  const [uno, f1, calmo, dos, f2] = s ? s.estado === 'pausa' ? [t('seguir'), seguir, 0, t('terminar'), terminar] : descansando ? [t('saltar'), terminar, 1] : [t('pausar'), pausar, 1]
    : hecha ? c.descansa ? [t('descansar', { n: r.pomo[M.tramoDeDescanso(ciclo, r.pomo)] }), () => arrancar(M.tramoDeDescanso(ciclo, r.pomo)), 0, t('saltar'), listo] : [t('listo'), listo, 0] : [t(en ? 'cambiar' : 'empezar'), () => arrancar(), 0];
  poner('principal', uno); $('principal').onclick = f1; $('principal').classList.toggle('calmo', !!calmo); poner('segunda', dos || ''); $('segunda').onclick = f2 || null; puntos(!dos, suelto && !en);
  A.mostrar(pose ? pose : en ? en.estado === 'pausa' ? 'pausa' : en.tramo !== 'trabajo' ? 'calma' : 'duerme' : hecha ? 'contento' : 'calma', true);
  if (!H.probando.si) S.fondo(concentrado() ? a.sonido : null);
  const f = M.finPrevisto(en || {}); P.cancelarAviso(); if (f) P.programarAviso({ fecha: f, titulo: t('app'), texto: t(en.tramo !== 'trabajo' ? 'finDescanso' : 'listo') }); P.relojBloqueado(en);
  Dt.mientras(corre() && pantalla === 'reloj' && P.visible()); latir();
}
function listo() { calmar(); guardarCurso({ cierre: null }); ver(); }
let pose = null, vuelvePose; const calmar = () => { pose = null; frase = null; clearTimeout(vuelvePose); }; // una reacción del personaje, que dura un rato
function reaccionar(p, texto, dura) { frase = texto; pose = p; clearTimeout(vuelvePose); if (dura) vuelvePose = setTimeout(() => { pose = null; frase = null; ver(); }, dura); }
let vueltas = '';
function hora() {
  const a = reloj(), en = ses(), s = aca(en), c = aca(D.curso.cierre), hecha = c?.tipo === 'trabajo' && D.historial.get(c.id), ahora = P.ahora();
  const va = en && M.reloj(en.objetivo ? M.restante(en, ahora) : M.transcurrido(en, ahora), !en.objetivo), x = s ? va : hecha ? M.reloj(hecha.dur, true) : M.reloj((a.modo === 'pomodoro' ? a.pomo.trabajo : a.modo === 'cuenta' ? a.cuenta : 0) * M.MIN);
  poner('tiempo', x); $('tiempo').classList.toggle('largo', x.length > 5); $('tiempo').setAttribute('aria-label', $('tiempo').disabled ? x : `${t('tiempo')}: ${x}`);
  poner('vuelta', en && !s ? t(en.estado === 'pausa' ? 'pausadoOtro' : 'corriendoOtro', { r: nombreDe(existe(en.reloj)), x: va }) : vueltas);
  $('irReloj').lastElementChild.textContent = pantalla !== 'reloj' && en ? va : t('reloj');
}
// ---------- pasar de un reloj guardado a otro ----------
function puntos(se, mas) { // un punto por reloj, y el más para sumar otro
  const p = $('paginas'), n = D.relojes.length, i = D.relojes.indexOf(reloj()), clave = `${n} ${mas}`; p.hidden = !se || (n < 2 && !mas);
  if (p.dataset.clave !== clave) {
    p.dataset.clave = clave; p.replaceChildren(...(n > 1 ? D.relojes.map((_, j) => el('button', { type: 'button', className: 'pagina', onclick: () => pasarA(j) })) : []),
      ...(mas ? [el('button', { type: 'button', className: n > 1 ? 'mas' : 'enlace', 'aria-label': t('otroReloj'), textContent: n > 1 ? '+' : `+ ${t('otroReloj')}`, onclick: () => H.otroReloj(ver) })] : []));
  }
  if (n > 1) D.relojes.forEach((r, j) => { p.children[j].toggleAttribute('aria-current', j === i); p.children[j].setAttribute('aria-label', t('relojN', { n: j + 1, m: n, r: nombreDe(r) })); });
}
const menosMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
function correrse(x, suave) { const e = $('pagina').style; e.transition = suave && !menosMovimiento.matches ? 'transform .17s ease-out, opacity .17s' : 'none'; e.transform = x ? `translateX(${x}px)` : ''; e.opacity = 1 - Math.min(1, Math.abs(x) / 240); }
function pasarA(i) {
  const n = D.relojes.length, de = D.relojes.indexOf(reloj()), lado = i > de ? 1 : -1; if (i === de || i < 0 || i >= n) { correrse(0, true); if (i >= n && !ses()) H.otroReloj(ver); return; } // más allá del último: uno nuevo
  const id = D.relojes[i].id, cambia = () => { guardarAjustes({ reloj: id }); ver(); }; if (menosMovimiento.matches) { correrse(0); return cambia(); }
  correrse(-lado * 200, true); setTimeout(() => { cambia(); correrse(lado * 200); $('pagina').offsetWidth; correrse(0, true); }, 150);
}
function deslizar() { // el dedo mueve la hora y lo suyo; el personaje se queda
  const z = $('reloj'); let x = null, y, dx = 0, va = false;
  z.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button) return; x = e.clientX; y = e.clientY; dx = 0; va = false; });
  z.addEventListener('pointermove', e => {
    if (x === null || !e.isPrimary) return; dx = e.clientX - x; if (!va) { if (Math.abs(dx) < 10 || Math.abs(dx) < 1.3 * Math.abs(e.clientY - y)) return; va = true; z.setPointerCapture(e.pointerId); }
    const i = D.relojes.indexOf(reloj()) + (dx < 0 ? 1 : -1); correrse(D.relojes[i] || (i > 0 && !ses()) ? dx : dx * .25);
  });
  for (const f of ['pointerup', 'pointercancel']) z.addEventListener(f, e => { if (x === null || !e.isPrimary) return; x = null; if (!va) return; setTimeout(() => { va = false; }, 60); if (f === 'pointerup' && Math.abs(dx) > 50) pasarA(D.relojes.indexOf(reloj()) + (dx < 0 ? 1 : -1)); else correrse(0, true); });
  z.addEventListener('click', e => { if (va) { va = false; e.stopPropagation(); e.preventDefault(); } }, true); // soltar arriba de un botón no lo aprieta
}
function latir() { // un latido por segundo, justo cuando cambia el número. Escondida, uno solo: cuando termina
  clearTimeout(tic); const s = ses(); if (!M.activa(s)) return; const ahora = P.ahora(), f = M.finPrevisto(s);
  if (s.estado === 'pausa') { if (P.visible()) tic = setTimeout(late, 30000); return; }
  const e = M.transcurrido(s, ahora), paso = (1000 - e % 1000) / M.velocidad() + 4; tic = setTimeout(late, P.visible() ? Math.max(40, paso) : f ? Math.min(2 ** 31 - 1, f - ahora + 20) : 2 ** 30);
}
function late() { if (alDia(true)) { calmar(); ver(); if (pantalla === 'registro') R.ver(); } else { hora(); latir(); } }

// ---------- salir y volver ----------
function esconder() { const s = M.dormir(ses(), P.ahora()); if (s && s !== ses()) guardarCurso({ sesion: s }); A.quieto(); Dt.mientras(false); latir(); }
function volver() {
  const enCurso = ses(), abierta = enCurso || D.historial.get(D.curso.cierre?.id), [s, durmio] = M.despertar(abierta, P.ahora()); // pudo terminar mientras no se veía
  if (s !== abierta) enCurso ? guardarCurso({ sesion: s }) : guardarSesion(s);
  const olvido = M.libreOlvidado(ses(), P.ahora()), termino = alDia(false) || !enCurso;
  if (durmio) { const l = F.decir(durmio); reaccionar(durmio === 'bien' ? 'sueno' : 'queja', l, termino ? 0 : 9000); } else if (termino) calmar();
  ver(); if (pantalla === 'registro') R.ver(); A.mover(); S.revivir();
  if (olvido) H.olvidada(duracion(M.transcurrido(s, P.ahora())), () => { const antes = P.ahora(); asentar(M.cerrar(ses(), antes)); const x = D.historial.get(D.curso.cierre?.id); ver(); if (x) H.sesion(x, () => ver()); });
}
function ir(p) { pantalla = p; $('reloj').hidden = p !== 'reloj'; $('registro').hidden = p !== 'registro'; for (const [id, x] of [['irReloj', 'reloj'], ['irRegistro', 'registro']]) $(id).toggleAttribute('aria-current', x === p); if (p === 'registro') { Dt.mientras(false); R.ver(true); } else { A.mudar($('escenario')); ver(); } hora(); }

function tocar() { // al reabrir con el reloj corriendo, el sonido vuelve recién con un toque: es regla del iPhone
  if (corre()) { S.preparar(); if (concentrado() && !H.probando.si) S.fondo(D.ajustes.sonido); }
}

// ---------- arranque ----------
async function empezar() {
  if (P.rapido) M.velocidad(60);
  document.documentElement.lang = codigo; document.title = t('app'); const oscuro = matchMedia('(prefers-color-scheme: dark)');
  const tema = () => { const o = (P.temaPedido() || (oscuro.matches ? 'oscuro' : 'claro')) === 'oscuro'; document.documentElement.dataset.tema = o ? 'oscuro' : 'claro'; document.querySelector('meta[name=theme-color]').content = o ? '#1c1a1f' : '#f6f1e6'; A.papelDe(o ? [28, 26, 31] : [246, 241, 230]); };
  D.falla = () => nota(t('falla')); await Promise.all([cargar(varios('etiqueta')), F.cargar(codigo)]);
  if (existe(ses()?.reloj)) guardarAjustes({ reloj: ses().reloj }); A.montar($('personaje')); Dt.montar($('detalle')); deslizar(); tema(); oscuro.addEventListener('change', tema); S.volumen(D.ajustes.volumen);
  $('irRegistro').lastElementChild.textContent = t('registro'); $('compartir').setAttribute('aria-label', t('compartir'));
  $('irReloj').onclick = () => ir('reloj'); $('irRegistro').onclick = () => ir('registro');
  $('tiempo').onclick = $('modo').onclick = () => H.tiempo(ver);
  $('etiqueta').onclick = () => { const s = aca(ses()), h = !s && aca(D.curso.cierre)?.id, r = reloj(); H.etiquetas(s ? s.etiqueta : h ? D.historial.get(h).etiqueta : r.etiqueta, id => { if (!s && !h || D.relojes.length < 2) guardarReloj({ ...r, etiqueta: id }); if (s) guardarCurso({ sesion: { ...ses(), etiqueta: id } }); else if (h) guardarSesion({ ...D.historial.get(h), etiqueta: id }); ver(); }); };
  $('sonido').onclick = () => H.sonido(ver, concentrado);
  $('compartir').onclick = () => { const h = D.historial.get(D.curso.cierre.id); H.compartir({ tiempo: duracion(h.dur), etiqueta: etiqueta(h.etiqueta)?.nombre, pose: h.siestas?.some(x => (x.f - x.i) * M.velocidad() >= M.LIMITES.siestaBuena) ? 'sueno' : 'contento' }); };
  R.montar(() => { if (D.curso.cierre?.id && !D.historial.has(D.curso.cierre.id)) guardarCurso({ cierre: null }); });
  P.alEsconder(esconder); P.alVolver(volver); P.alCambiarAfuera(async () => { await cargar(varios('etiqueta')); ver(); }); addEventListener('click', tocar); addEventListener('pointerup', tocar);
  $('prueba').hidden = !P.rapido; $('prueba').textContent = t('rapido'); ir('reloj'); volver(); P.sinConexion();
}
empezar();
