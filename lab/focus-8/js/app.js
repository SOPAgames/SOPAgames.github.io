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
import * as O from './opciones.js';
import * as Asp from './aspecto.js';
import * as N from './nube.js';
import * as B from './bienvenida.js';
import * as Dev from './desarrollo.js';
import { SUENOS } from './suenos.js';

let tic = 0, pantalla = 'reloj', recien = true; // recien: se abrió la app y todavía no se tocó el reloj
const ses = () => D.curso.sesion, corre = () => ses()?.estado === 'corriendo', concentrado = () => corre() && ses().tramo === 'trabajo';
const existe = id => D.relojes.find(r => r.id === id), aca = x => x && (!existe(x.reloj) || x.reloj === reloj().id) ? x : null; // aca: la sesión o el cierre, solo si son del reloj que se mira
const poner = (id, x) => { const e = $(id); if (e.textContent !== x) e.textContent = x; };

// ---------- lo que pasa ----------
function arrancar(tramo = 'trabajo') {
  const a = reloj(), ahora = P.ahora(), pomo = a.modo === 'pomodoro', otro = ses(), previo = otro && { ...D.curso }; let cerro = null;
  if (otro) { cerro = M.cerrar(otro, ahora); asentar(cerro); } // corre uno solo: el que estaba se cierra y queda anotado
  const ciclo = M.cicloVigente(D.curso.ciclo, ahora), minutos = tramo !== 'trabajo' ? a.pomo[tramo] : pomo ? a.pomo.trabajo : a.modo === 'cuenta' ? a.cuenta : null;
  S.preparar(); recien = false; let sueno; if (tramo === 'largo') { const l = SUENOS.filter(x => x !== D.ajustes.sueno); sueno = l[Math.random() * l.length | 0]; guardarAjustes({ sueno }); } // sin repetir el anterior
  guardarCurso({ cierre: null, ciclo, sesion: { ...M.crear({ modo: a.modo, tramo, objetivo: minutos && minutos * M.MIN, etiqueta: tramo === 'trabajo' ? a.etiqueta : null, ahora }), reloj: a.id, sueno } }); ver();
  if (cerro?.tramo === 'trabajo') nota(cerro.dur < M.LIMITES.minimo ? t('nada') : t('anotado', { r: nombreDe(existe(otro.reloj)), d: duracion(cerro.dur) }), t('deshacer'), () => { borrarSesion(otro.id); guardarCurso(previo); guardarAjustes({ reloj: otro.reloj }); calmar(); ver(); });
}
function pausar() { guardarCurso({ sesion: M.pausar(ses(), P.ahora()) }); ver(); }
function seguir() { S.preparar(); guardarCurso({ sesion: M.seguir(ses(), P.ahora()) }); ver(); }
function terminar() { asentar(M.cerrar(ses(), P.ahora())); ver(); }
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
  const a = D.ajustes, r = reloj(), en = ses(), s = aca(en), c = aca(D.curso.cierre), hecha = c?.tipo === 'trabajo' ? D.historial.get(c.id) : null, ahora = P.ahora(), ciclo = M.cicloVigente(D.curso.ciclo, ahora);
  const corriendo = s?.estado === 'corriendo', descansando = s && s.tramo !== 'trabajo', suelto = !s && !hecha; // suelto: listo para arrancar
  if (P.rapido) M.velocidad(descansando ? 10 : 60); if (en || hecha) recien = false;
  poner('aviso', s ? s.estado === 'pausa' ? t('enPausa') : descansando ? t('descanso') : '' : hecha ? t(c.cortada ? 'cortada' : 'hecho') : c ? t('finDescanso') : ''); $('aviso').classList.toggle('callado', !!hecha); // al terminar lo dice la letra grande; esto queda para el lector de pantalla
  $('tiempo').disabled = !suelto; const esPomo = (s || hecha || r).modo === 'pomodoro';
  const enVuelta = ciclo.hechos ? ciclo.hechos % r.pomo.cada || (suelto || (s && !descansando) ? 0 : r.pomo.cada) : 0;
  const falta = enVuelta ? r.pomo.cada - enVuelta : 0;
  vueltas = [hecha ? duracion(hecha.dur) : '', !esPomo ? '' : s && !descansando ? t('vueltaVa', { n: enVuelta + 1, m: r.pomo.cada }) : falta ? t(falta === 1 ? 'falta' : 'faltan', { n: falta }) : ''].filter(Boolean).join('\n'); hora();
  const e = etiqueta(hecha ? hecha.etiqueta : s ? s.etiqueta : r.etiqueta);
  $('que').hidden = !!descansando; $('sonido').hidden = !!hecha || !!descansando; $('compartir').hidden = !hecha;
  const [bola, quien, modo] = $('que').children; bola.style.background = COLORES[e?.color ?? 0]; quien.textContent = r.nombre || e?.nombre || ''; modo.textContent = suelto ? t(r.modo) : ''; // un solo botón: de qué es, y cómo cuenta
  $('sonido').classList.toggle('suena', !!a.sonido); $('sonido').setAttribute('aria-label', `${t('sonido')}: ${t(a.sonido || 'silencio')}`);
  const [uno, f1, calmo, dos, f2] = s ? s.estado === 'pausa' ? [t('seguir'), seguir, 0, t('terminar'), terminar] : descansando ? [t('saltar'), terminar, 1] : [t('pausar'), pausar, 1]
    : hecha ? c.descansa ? [t('descansar', { n: r.pomo[M.tramoDeDescanso(ciclo, r.pomo)] }), () => arrancar(M.tramoDeDescanso(ciclo, r.pomo)), 0, t('saltar'), listo] : [t('listo'), listo, 0] : [t(en ? 'cambiar' : 'empezar'), () => arrancar(), 0];
  poner('principal', uno); $('principal').onclick = f1; $('principal').classList.toggle('calmo', !!calmo); poner('segunda', dos || ''); $('segunda').onclick = f2 || null; puntos();
  const [pose, cuando, clave] = situacion(en, hecha, c); if (clave !== situo) { situo = clave; frase = cuando && F.decir(cuando); } if (pantalla === 'reloj') { A.mostrar(pose, true); N.decir(frase, pose.startsWith('sueno-')); }
  if (!H.probando.si) S.fondo(concentrado() ? a.sonido : null);
  const f = M.finPrevisto(en || {}); P.cancelarAviso(); if (f) P.programarAviso({ fecha: f, titulo: t('app'), texto: t(en.tramo !== 'trabajo' ? 'finDescanso' : 'listo') }); P.relojBloqueado(en);
  Dt.mientras(corre() && pantalla === 'reloj' && P.visible()); latir();
}
function listo() { guardarCurso({ cierre: null }); ver(); }
let frase = null, situo = null;
// Las siete situaciones: qué hace el personaje, de dónde sale su frase y cuándo se elige otra
function situacion(en, hecha, c) {
  if (en) { if (en.estado === 'pausa') return ['pausa', null, 'pausa']; if (en.tramo === 'largo') { const s = SUENOS.includes(en.sueno) ? en.sueno : SUENOS[0]; return ['sueno-' + s, 'sueno ' + s, en.id + s]; } return en.tramo === 'corto' ? ['descanso', 'descanso', en.id] : ['duerme', null, 'duerme']; }
  if (hecha) return c.cortada ? ['queja', 'corta', hecha.id] : ['contento', 'termina', hecha.id]; return ['calma', recien ? 'abre' : null, recien ? 'abre' : 'calma'];
}
function saltar(a) { // para probar: arma la situación de verdad, en los datos del tiempo rápido
  guardarCurso({ sesion: null, cierre: null }); if (a === 'bienvenida') return ir(a); const r = reloj(); if (r.modo !== 'pomodoro') guardarReloj({ ...r, modo: 'pomodoro' }); if (pantalla !== 'reloj') ir('reloj');
  if (a === 'abre') { recien = true; situo = null; return ver(); } if (a === 'descanso') return arrancar('corto'); M.velocidad(60);
  if (a.startsWith('sueno-')) { arrancar('largo'); guardarCurso({ sesion: { ...ses(), sueno: a.slice(6) } }); return ver(); }
  arrancar(); const atras = ms => guardarCurso({ sesion: { ...ses(), inicio: ses().inicio - ms } }); if (a === 'pausa') { atras(8000); pausar(); } if (a === 'corta') { atras(12000); terminar(); } if (a === 'termina') { atras(ses().objetivo / 60); alDia(false); ver(); }
}
let vueltas = '';
function hora() {
  const a = reloj(), en = ses(), s = aca(en), c = aca(D.curso.cierre), hecha = c?.tipo === 'trabajo' && D.historial.get(c.id), ahora = P.ahora();
  const va = en && M.reloj(en.objetivo ? M.restante(en, ahora) : M.transcurrido(en, ahora), !en.objetivo), x = s ? va : hecha ? t(c.cortada ? 'cortada' : 'hecho') : M.reloj((a.modo === 'pomodoro' ? a.pomo.trabajo : a.modo === 'cuenta' ? a.cuenta : 0) * M.MIN);
  poner('tiempo', x); const b = $('tiempo'); b.className = !hecha || s ? x.length > 5 ? 'largo' : '' : x.length > 14 ? 'festejo minimo' : x.length > 8 ? 'festejo medio' : 'festejo'; b.setAttribute('aria-label', b.disabled ? x : `${t('tiempo')}: ${x}`);
  poner('vuelta', en && !s ? t(en.estado === 'pausa' ? 'pausadoOtro' : 'corriendoOtro', { r: nombreDe(existe(en.reloj)), x: va }) : vueltas);
  $('irReloj').lastElementChild.textContent = pantalla !== 'reloj' && en ? va : t('reloj');
}
// ---------- pasar de un reloj guardado a otro ----------
function puntos() { // un punto por reloj, y el más para sumar otro: siempre están, pase lo que pase con el reloj
  const p = $('paginas'), n = D.relojes.length, i = D.relojes.indexOf(reloj());
  if (p.dataset.n !== String(n)) {
    p.dataset.n = n; p.replaceChildren(...(n > 1 ? D.relojes.map((_, j) => el('button', { type: 'button', className: 'pagina', onclick: () => pasarA(j) })) : []),
      el('button', { type: 'button', className: n > 1 ? 'mas' : 'enlace', 'aria-label': t('otroReloj'), textContent: n > 1 ? '+' : `+ ${t('otroReloj')}`, onclick: () => H.otroReloj(ver) }));
  }
  if (n > 1) D.relojes.forEach((r, j) => { p.children[j].toggleAttribute('aria-current', j === i); p.children[j].setAttribute('aria-label', t('relojN', { n: j + 1, m: n, r: nombreDe(r) })); });
}
const menosMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
function correrse(x, suave) { const e = $('pagina').style; e.transition = suave && !menosMovimiento.matches ? 'transform .17s ease-out, opacity .17s' : 'none'; e.transform = x ? `translateX(${x}px)` : ''; e.opacity = 1 - Math.min(1, Math.abs(x) / 240); }
function pasarA(i) {
  const n = D.relojes.length, de = D.relojes.indexOf(reloj()), lado = i > de ? 1 : -1; if (i === de || i < 0 || i >= n) { correrse(0, true); if (i >= n) H.otroReloj(ver); return; } // más allá del último: uno nuevo
  const id = D.relojes[i].id, cambia = () => { guardarAjustes({ reloj: id }); ver(); }; if (menosMovimiento.matches) { correrse(0); return cambia(); }
  correrse(-lado * 200, true); setTimeout(() => { cambia(); correrse(lado * 200); $('pagina').offsetWidth; correrse(0, true); }, 150);
}
function deslizar() { // el dedo mueve la hora y lo suyo; el personaje se queda
  const z = $('reloj'); let x = null, y, dx = 0, va = false;
  z.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button) return; x = e.clientX; y = e.clientY; dx = 0; va = false; });
  z.addEventListener('pointermove', e => {
    if (x === null || !e.isPrimary) return; dx = e.clientX - x; if (!va) { if (Math.abs(dx) < 10 || Math.abs(dx) < 1.3 * Math.abs(e.clientY - y)) return; va = true; z.setPointerCapture(e.pointerId); }
    const i = D.relojes.indexOf(reloj()) + (dx < 0 ? 1 : -1); correrse(D.relojes[i] || i > 0 ? dx : dx * .25);
  });
  for (const f of ['pointerup', 'pointercancel']) z.addEventListener(f, e => { if (x === null || !e.isPrimary) return; x = null; if (!va) return; setTimeout(() => { va = false; }, 60); if (f === 'pointerup' && Math.abs(dx) > 50) pasarA(D.relojes.indexOf(reloj()) + (dx < 0 ? 1 : -1)); else correrse(0, true); });
  z.addEventListener('click', e => { if (va) { va = false; e.stopPropagation(); e.preventDefault(); } }, true); // soltar arriba de un botón no lo aprieta
}
function latir() { // un latido por segundo, justo cuando cambia el número. Escondida, uno solo: cuando termina
  clearTimeout(tic); const s = ses(); if (!M.activa(s)) return; const ahora = P.ahora(), f = M.finPrevisto(s);
  if (s.estado === 'pausa') { if (P.visible()) tic = setTimeout(late, 30000); return; }
  const e = M.transcurrido(s, ahora), paso = (1000 - e % 1000) / M.velocidad() + 4; tic = setTimeout(late, P.visible() ? Math.max(40, paso) : f ? Math.min(2 ** 31 - 1, f - ahora + 20) : 2 ** 30);
}
function late() { if (alDia(true)) { ver(); if (pantalla === 'registro') R.ver(); } else { hora(); latir(); } }

// ---------- salir y volver ----------
function esconder() { const s = M.dormir(ses(), P.ahora()); if (s && s !== ses()) guardarCurso({ sesion: s }); A.quieto(); Dt.mientras(false); latir(); }
function volver() {
  const enCurso = ses(), abierta = enCurso || D.historial.get(D.curso.cierre?.id), [s] = M.despertar(abierta, P.ahora()); // pudo terminar mientras no se veía
  if (s !== abierta) enCurso ? guardarCurso({ sesion: s }) : guardarSesion(s);
  const olvido = M.libreOlvidado(ses(), P.ahora()); alDia(false);
  ver(); if (pantalla === 'registro') R.ver(); A.mover(); S.revivir();
  if (olvido) H.olvidada(duracion(M.transcurrido(s, P.ahora())), () => { const antes = P.ahora(); asentar(M.cerrar(ses(), antes)); const x = D.historial.get(D.curso.cierre?.id); ver(); if (x) H.sesion(x, () => ver()); });
}
function ir(p) { pantalla = p; $('reloj').hidden = p !== 'reloj'; $('registro').hidden = p !== 'registro'; $('opciones').hidden = p !== 'opciones'; $('bienvenida').hidden = p !== 'bienvenida'; document.querySelector('nav').hidden = p === 'bienvenida'; for (const [id, x] of [['irReloj', 'reloj'], ['irRegistro', 'registro'], ['irOpciones', 'opciones']]) $(id).toggleAttribute('aria-current', x === p); if (p !== 'reloj') { Dt.mientras(false); if (p === 'registro') R.ver(true); else if (p === 'opciones') O.ver(aspecto); else B.ver(() => { guardarAjustes({ saludado: true }); ir('reloj'); }); } else { A.mudar($('escenario')); ver(); N.dibujar(); } hora(); }

function aspecto() { if (Asp.poner()) { A.pintarDeNuevo(); N.dibujar(); if (pantalla === 'registro') R.ver(); } }
function tocar() { // al reabrir con el reloj corriendo, el sonido vuelve recién con un toque: es regla del iPhone
  if (corre()) { S.preparar(); if (concentrado() && !H.probando.si) S.fondo(D.ajustes.sonido); }
}

// ---------- arranque ----------
async function empezar() {
  document.documentElement.lang = codigo; document.title = t('app');
  D.falla = () => nota(t('falla')); await Promise.all([cargar(varios('etiqueta')), F.cargar(codigo)]);
  if (existe(ses()?.reloj)) guardarAjustes({ reloj: ses().reloj }); A.montar($('personaje')); Dt.montar($('detalle')); deslizar(); Asp.poner(); A.pintarDeNuevo(); P.alCambiarModo(aspecto); S.volumen(D.ajustes.volumen);
  $('irRegistro').lastElementChild.textContent = t('registro'); $('compartir').setAttribute('aria-label', t('compartir'));
  $('irOpciones').lastElementChild.textContent = t('opciones'); $('irOpciones').onclick = () => ir('opciones'); $('irReloj').onclick = () => ir('reloj'); $('irRegistro').onclick = () => ir('registro');
  $('tiempo').onclick = () => H.tiempo(ver);
  $('que').onclick = () => { const s = aca(ses()), h = !s && aca(D.curso.cierre)?.id, r = reloj(); if (!s && !h) return H.tiempo(ver); // listo para arrancar se elige todo; después, solo a qué va lo que se está contando
    H.etiquetas(s ? s.etiqueta : D.historial.get(h).etiqueta, id => { if (D.relojes.length < 2) guardarReloj({ ...r, etiqueta: id }); if (s) guardarCurso({ sesion: { ...ses(), etiqueta: id } }); else if (h) guardarSesion({ ...D.historial.get(h), etiqueta: id }); ver(); }); };
  $('sonido').onclick = () => H.sonido(ver, concentrado);
  $('compartir').onclick = () => { const h = D.historial.get(D.curso.cierre.id); H.compartir({ tiempo: duracion(h.dur), etiqueta: etiqueta(h.etiqueta)?.nombre, pose: h.siestas?.some(x => (x.f - x.i) * M.velocidad() >= M.LIMITES.siestaBuena) ? 'sueno' : 'contento' }); };
  R.montar(() => { if (D.curso.cierre?.id && !D.historial.has(D.curso.cierre.id)) guardarCurso({ cierre: null }); });
  P.alEsconder(esconder); P.alVolver(volver); P.alCambiarAfuera(async () => { await cargar(varios('etiqueta')); ver(); }); addEventListener('click', tocar); addEventListener('pointerup', tocar);
  ir('reloj'); volver(); if (sessionStorage.getItem('pantalla')) { ir(sessionStorage.getItem('pantalla')); sessionStorage.removeItem('pantalla'); } document.documentElement.toggleAttribute('data-lista', true); if (!D.ajustes.saludado) ir('bienvenida'); Dev.montar(H.abrir, H.cerrar, saltar); P.sinConexion();
}
empezar();
