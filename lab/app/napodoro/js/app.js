// La pantalla del reloj. Decide qué se ve según la sesión; las cuentas están en motor.js.
import * as M from './motor.js';
import * as P from './puente.js';
import { D, COLORES, SUENO_LIBRE, cargar, pago, relojes, pomoDe, sonidoDe, etiqueta, guardarAjustes, guardarCurso, guardarSesion, borrarSesion, reloj, nombreDe, guardarReloj } from './datos.js';
import { $, codigo, varios, t, el, ancho, duracion, nota } from './util.js';
import * as A from './acompanante.js';
import * as Dt from './detalles.js';
import * as F from './frases.js';
import * as S from './sonidos.js';
import * as H from './hojas.js';
import * as R from './registro.js';
import * as O from './opciones.js';
import * as Asp from './aspecto.js';
import * as N from './nube.js';
import { DESPIERTA, ASI, DUERME } from './gestos.js';
import * as B from './bienvenida.js';
import * as Dev from './desarrollo.js';
import * as Pro from './pro.js';
import * as Bo from './boton.js';
import * as Su from './suenos.js';

let tic = 0, pantalla = 'reloj', recien = true; // recien: se abrió la app y todavía no se toco el reloj
const ses = () => D.curso.sesion, corre = () => ses()?.estado === 'corriendo', concentrado = () => corre() && ses().tramo === 'trabajo';
const existe = id => D.relojes.find(r => r.id === id), aca = x => x && (!existe(x.reloj) || x.reloj === reloj().id) ? x : null; // aca: la sesión o el cierre, solo si son del reloj que se mira
const poner = (id, x) => { const e = $(id); if (e.textContent !== x) e.textContent = x; };

// ---------- lo que pasa ----------
function otroSueno() { const u = D.ajustes.sueno, l = pago() ? Su.SUENOS.filter(x => x !== u) : [SUENO_LIBRE], s = l[Math.random() * l.length | 0]; guardarAjustes({ sueno: s }); return s; } // sin repetir el anterior
function arrancar(tramo = 'trabajo') {
  const a = reloj(), ahora = P.ahora(), pomo = a.modo === 'pomodoro', otro = ses(), previo = otro && { ...D.curso }; let cerro = null;
  if (otro) { cerro = M.cerrar(otro, ahora); asentar(cerro); } // corre uno solo: el que estaba se cierra y queda anotado
  const ciclo = M.cicloVigente(D.curso.ciclo, ahora), minutos = tramo !== 'trabajo' ? pomoDe(a)[tramo] : pomo ? a.pomo.trabajo : a.modo === 'cuenta' ? a.cuenta : null;
  S.preparar(); recien = false; const sueno = tramo === 'largo' ? otroSueno() : undefined;
  guardarCurso({ cierre: null, ciclo, sesion: { ...M.crear({ modo: a.modo, tramo, objetivo: minutos && minutos * M.MIN, etiqueta: tramo === 'trabajo' && pago() ? a.etiqueta : null, ahora }), reloj: a.id, sueno, gesto: tramo === 'trabajo' ? otroGesto('arranca') : tramo === 'corto' ? otroGesto('descanso') : undefined } }); ver();
  if (cerro?.tramo === 'trabajo') nota(cerro.dur < M.LIMITES.minimo ? t('nada') : t('anotado', { r: nombreDe(existe(otro.reloj)), d: duracion(cerro.dur) }), t('deshacer'), () => { borrarSesion(otro.id); guardarCurso(previo); guardarAjustes({ reloj: otro.reloj }); ver(); });
}
function pausar() { guardarCurso({ sesion: M.pausar(ses(), P.ahora()) }); ver(); }
function seguir() { S.preparar(); guardarCurso({ sesion: M.seguir(ses(), P.ahora()) }); ver(); }
function despertar() { // lo despierta la persona; el descanso lo empieza después, cuando quiera
  const c = D.curso.cierre; if (!D.historial.has(c?.id)) return ver(); S.preparar(); guardarCurso({ cierre: { ...c, despierto: true } }); if (!D.ajustes.ofrecido) guardarAjustes({ ofrecido: 'falta' }); ver();
}
function ofrecer() { // la versión completa sale por segunda y última vez cuando se terminó el descanso del primer sueño, lo haya hecho entero o lo haya saltado
  if (pago() || D.ajustes.ofrecido !== 'falta' || ses() || pantalla !== 'reloj' || !P.visible() || document.querySelector('dialog[open]')) return; guardarAjustes({ ofrecido: true }); Pro.ofrecer();
}
const terminoDescanso = () => { if (D.curso.cierre?.tipo === 'descanso') setTimeout(() => { if (D.curso.cierre?.tipo === 'descanso') ofrecer(); }, 1800); }; // primero se ve que terminó
function empezarA() { // el botón Empezar. La primera vez pregunta si avisa; el modo libre no termina solo, así que no hay qué avisar
  if (D.ajustes.aviso || ses() || reloj().modo === 'libre' || !P.puedeAvisar()) return arrancar();
  H.aviso(si => { guardarAjustes({ aviso: si ? 'si' : 'no' }); arrancar(); if (si) P.pedirAviso().then(ok => { if (ok) ver(); else if (P.DESARROLLO) nota('Muestra: el aviso llega con la app del iPhone'); }); });
}
const HACE_RATO = 30 * M.MIN;
function limpio() { // sin sesión ni cierre: listo para empezar. Lo que estaba corriendo se anota, salvo un reloj libre que quedó olvidado
  const s = ses(); if (s && !M.libreOlvidado(s, P.ahora())) { const r = M.revisar(s, P.ahora()); asentar(r === s ? M.cerrar(s, P.ahora()) : r); } guardarCurso({ sesion: null, cierre: null }); fin = {}; quiere = situo = null; recien = true;
}
function terminar() { const era = ses().tramo; asentar(M.cerrar(ses(), P.ahora())); ver(); if (era !== 'trabajo') ofrecer(); }
function asentar(s) { // una sesión que se cerró, sola o a mano
  if (s.tramo !== 'trabajo') return guardarCurso({ sesion: null, cierre: s.estado === 'completa' ? { tipo: 'descanso', reloj: s.reloj, fin: s.fin } : null });
  if (s.dur < M.LIMITES.minimo) { guardarCurso({ sesion: null, cierre: null }); return nota(t('nada')); }
  const ciclo = M.cicloVigente(D.curso.ciclo, s.fin), entero = s.modo === 'pomodoro' && s.estado === 'completa';
  guardarSesion(s); guardarCurso({ sesion: null, ciclo: entero ? { hechos: ciclo.hechos + 1, ultimo: s.fin } : ciclo, cierre: { tipo: 'trabajo', id: s.id, reloj: s.reloj, descansa: entero, cortada: s.estado === 'cortada' } });
}
function alDia(avisar) { // pone la sesión en hora; true si se terminó recién
  const s = ses(), r = M.revisar(s, P.ahora()); if (r === s) return false;
  asentar(r); if (existe(s.reloj)) guardarAjustes({ reloj: s.reloj }); if (avisar) { S.fondo(null); if (D.ajustes.campana) S.campana(s.tramo === 'trabajo' ? 'fin-tarea' : 'fin-descanso'); P.vibrar(); } return true;
}

// ---------- lo que se ve ----------
function ver() {
  const r = reloj(), pm = pomoDe(r), son = sonidoDe(), en = ses(), s = aca(en), c = aca(D.curso.cierre), hecha = c?.tipo === 'trabajo' ? D.historial.get(c.id) : null, ahora = P.ahora(), ciclo = M.cicloVigente(D.curso.ciclo, ahora);
  const suena = !en && !!hecha && !c.cortada && !c.despierto; if (suena && (pantalla === 'registro' || pantalla === 'opciones')) return ir('reloj'); // terminó: se lo ve soñar a pantalla completa, hasta que la persona lo despierta
  $('sonando').hidden = !suena || pantalla !== 'reloj'; $('reloj').inert = document.querySelector('nav').inert = suena; $('masSuenos').hidden = pago(); if (suena) poner('logrado', t('hechoT', { t: duracion(hecha.dur) }));
  const corriendo = s?.estado === 'corriendo', descansando = s && s.tramo !== 'trabajo', suelto = !s && !hecha; // suelto: listo para arrancar
  if (P.rapido) M.velocidad(descansando ? 10 : 60); if (en || hecha) recien = false;
  poner('aviso', s ? s.estado === 'pausa' ? t('enPausa') : descansando ? t('descanso') : '' : hecha ? t(c.cortada ? 'cortada' : 'hecho') : c ? t('finDescanso') : ''); $('aviso').classList.toggle('callado', !!hecha); // al terminar lo dice la letra grande; esto queda para el lector de pantalla
  $('tiempo').disabled = !suelto; $('editar').hidden = !suelto || !!en; const esPomo = (s || hecha || r).modo === 'pomodoro';
  const enVuelta = ciclo.hechos ? ciclo.hechos % pm.cada || (suelto || (s && !descansando) ? 0 : pm.cada) : 0;
  const falta = enVuelta ? pm.cada - enVuelta : 0;
  vueltas = [hecha ? duracion(hecha.dur) : '', !esPomo ? '' : s && !descansando ? t('vueltaVa', { n: enVuelta + 1, m: pm.cada }) : falta ? t(falta === 1 ? 'falta' : 'faltan', { n: falta }) : suelto && nuevo() ? t('primero', { n: pm.trabajo, m: pm.corto }) : ''].filter(Boolean).join('\n'); hora();
  const e = etiqueta(hecha ? hecha.etiqueta : s ? s.etiqueta : r.etiqueta);
  $('que').hidden = !!descansando || (!pago() && !suelto); $('que').firstElementChild.hidden = !pago(); $('sonido').hidden = !!hecha || !!descansando;
  const [bola, quien, modo] = $('que').children; bola.style.background = COLORES[e?.color ?? 0]; quien.textContent = pago() ? r.nombre || e?.nombre || t('etiqueta') : ''; modo.textContent = suelto ? t(r.modo) : ''; // un solo botón: de qué es, y cómo cuenta
  $('sonido').classList.toggle('suena', !!son); $('sonido').setAttribute('aria-label', `${t('sonido')}: ${t(son || 'silencio')}`);
  const [uno, f1, dos, f2] = s ? s.estado === 'pausa' ? [t('seguir'), seguir, t('terminar'), terminar] : descansando ? [t('saltar'), terminar] : [t('pausar'), pausar]
    : hecha ? c.descansa ? [t(M.tramoDeDescanso(ciclo, pm) === 'largo' ? 'descansarLargo' : 'descansar'), () => arrancar(M.tramoDeDescanso(ciclo, pm)), t('saltarChico'), listo] : [t('listo'), listo] : [t(en ? 'cambiar' : 'empezar'), empezarA];
  poner('principal', uno); $('principal').onclick = f1; poner('segunda', dos || ''); $('segunda').onclick = f2 || null; puntos();
  const [pose, cuando, clave] = situacion(en, hecha, c), mira = pantalla === 'reloj'; if (mira && !$('pro').open) { A.mudar($(suena ? 'durmiendo' : 'escenario')); if (suena) $('globitos').dataset.duerme = pose; if (suena) { N.rodear($('nubeSueno')); Su.correr($('soñado'), sonado(hecha.id), A.granoDe, true); } else Su.parar(); } if (mira) A.mostrar(pose, true); if (mira && clave !== situo) { situo = clave; pensar(cuando, pose, en); }
  Asp.momento(corre() ? concentrado() ? 'trabajo' : 'descanso' : null); if (!H.probando.si) S.fondo(concentrado() ? son : null);
  const f = M.finPrevisto(en || {}); P.cancelarAviso(); if (f && D.ajustes.aviso === 'si') P.programarAviso({ fecha: f, titulo: t('app'), texto: en.tramo !== 'trabajo' ? t('finDescanso') : t('hechoT', { t: duracion(en.objetivo) }) }); P.relojBloqueado(en);
  pasaAlgo(); latir();
}
const pasaAlgo = () => { const b = pantalla === 'bienvenida'; Dt.mientras(P.visible() && !$('pro').open && (b || (corre() && pantalla === 'reloj')), b); }; // el viento y la mariposa
function listo() { const soño = D.curso.cierre?.despierto; guardarCurso({ cierre: null }); ver(); if (soño) ofrecer(); }
let situo = null, guion = [];
// Qué hace el personaje en cada situación. Van alternando, sin repetir la última; la que toco queda guardada con la sesión
const GESTOS = { arranca: ['duerme', 'antifaz', 'cae', 'ovejas', 'infla'], pausa: ['pausa', 'espera'], corta: ['queja', 'espalda'], termina: ['contento', 'cama', 'sobresalto', 'despertador', 'pegada'], descanso: ['cafe', 'estira', 'riega', 'fideos', 'pajaro', 'baila', 'lee', 'yoyo'] }; let fijo = []; // fijo: los que pide el panel de prueba
function otroGesto(k) { const u = D.ajustes.ultimos || {}, l = GESTOS[k].filter(x => x !== u[k]), x = fijo.find(y => GESTOS[k].includes(y)) || l[Math.random() * l.length | 0]; fijo = fijo.filter(y => y !== x); guardarAjustes({ ultimos: { ...u, [k]: x } }); return x; }
// Al despertarlo: fase 1, se despierta; fase 2, ya despierto, piensa la frase
let fin = {}, pensada = null, quiere = null; const finalDe = id => fin.id === id ? fin : (fin = { id, fase: 1, x: otroGesto('termina'), visto: D.ajustes.ultimos.arranca || 'duerme' }, fin.como = ASI[fin.visto] || fin.visto, fin);
const poseFinal = f => DUERME[f.x] ? f.x : `${f.x}-${f.como}`, duermeAsi = f => DUERME[f.x] || f.visto; // mientras sueña ya está como se va a despertar: si no, al tocar el botón aparecía una cama de la nada
const toco = {}, unaDe = (k, id) => (toco[k]?.id === id ? toco[k] : (toco[k] = { id, x: otroGesto(k) })).x; // la misma mientras dure esa pausa o ese corte
let visto = {}; const sonado = id => (visto.id === id && (pago() || visto.s === SUENO_LIBRE) ? visto : (visto = { id, s: otroSueno() })).s;
function situacion(en, hecha, c) { // pose, de dónde sale su frase, y cuándo se elige otra
  if (en) { if (en.estado === 'pausa') return [unaDe('pausa', en.id + en.pausas.length), null, 'pausa']; if (en.tramo === 'largo') { const s = pago() && Su.SUENOS.includes(en.sueno) ? en.sueno : SUENO_LIBRE; return ['sueno-' + s, 'sueno ' + s, en.id + s]; } return en.tramo === 'corto' ? [en.gesto || 'cafe', 'descanso', en.id] : [en.gesto || 'duerme', en.pausas.length ? null : 'arranca', en.id + en.pausas.length]; }
  if (hecha) return c.cortada ? [unaDe('corta', hecha.id), 'corta', 'fin ' + hecha.id] : !c.despierto ? [duermeAsi(finalDe(hecha.id)), null, 'sueña ' + hecha.id] : [poseFinal(finalDe(hecha.id)), 'termina', 'fin ' + hecha.id]; return ['calma', recien ? 'abre' : null, recien ? 'abre' : 'calma'];
}
const luego = (s, f) => guion.push(setTimeout(f, s * 1000)), decir = x => { quiere = x; if (pantalla === 'reloj') { N.lugar($('globo')); x(); } }, manda = x => { pensada = x; $('mandar').hidden = !x; };
function pensar(cuando, pose, en) { // la nubecita: qué piensa, y en qué momento
  guion.forEach(clearTimeout); guion = []; manda(null); $('piensa').classList.toggle('alta', cuando === 'termina'); // alta: guarda el lugar de la nube que va a venir, para que él no cambie de tamaño
  if (cuando === 'termina') { decir(() => N.decir('')); const d = DESPIERTA[fin.x]; return fin.fase === 2 ? despierto() : luego(d[fin.como] || d, despierto); }
  if (cuando === 'arranca') { if (M.transcurrido(en, P.ahora()) / M.velocidad() > 6000) return decir(() => N.decir('')); { const x = F.decir('arranca'); decir(() => N.decir(x)); manda(x); } return luego(7, () => { decir(() => N.decir('')); manda(null); }); } // concentrado no piensa nada
  const x = cuando === 'abre' ? F.delDia(P.ahora()) : cuando && F.decir(cuando); decir(() => N.decir(x, pose.startsWith('sueno-'))); manda(x); // toda frase se puede compartir: cada una tiene su página
}
function despierto() { fin.fase = 2; const x = fin.frase ||= F.decir('termina'); decir(() => N.decir(x)); manda(x); }
async function mandar() { if (await P.compartirLink(P.LINK + F.link(pensada, codigo)) === false) nota(t('copiado')); } // la frase que se está viendo, para un amigo: un link a una página que lo muestra a él pensándola
function apurar() { // un toque en la pantalla salta derecho a la frase
  if (pantalla !== 'reloj' || situo !== 'fin ' + fin.id || fin.fase !== 1) return; guion.forEach(clearTimeout); guion = []; A.alFinal(); despierto();
}
function saltar(a) { // para probar: arma la situación de verdad, en los datos del tiempo rápido
  const [que, cual, como] = a.split(':'); if (que === 'nueva') { P.vaciarRapido(); return location.reload(); } fijo = [cual, como]; guardarCurso({ sesion: null, cierre: null }); if (que === 'bienvenida') { guardarAjustes({ ofrecido: false }); return ir(que); } if (que === 'primera') guardarAjustes({ pago: null, ofrecido: false }); const r = reloj(); if (r.modo !== 'pomodoro') guardarReloj({ ...r, modo: 'pomodoro' }); if (pantalla !== 'reloj') ir('reloj'); situo = null;
  if (que === 'pro') { guardarAjustes({ pago: null }); recien = true; ver(); return Pro.ofrecer(); } if (que === 'mandar') { recien = true; ver(); return mandar(); }
  if (que === 'abre') { recien = true; return ver(); } if (que === 'descanso') return arrancar('corto'); M.velocidad(60);
  if (que === 'sueno') { arrancar('largo'); guardarCurso({ sesion: { ...ses(), sueno: cual } }); return ver(); }
  arrancar(); const atras = ms => guardarCurso({ sesion: { ...ses(), inicio: ses().inicio - ms } }); if (que === 'pausa') { atras(8000); pausar(); } if (que === 'corta') { atras(12000); terminar(); } if (que === 'termina' || que === 'primera') { atras(ses().objetivo / 60); alDia(false); ver(); A.alFinal(); }
}
let vueltas = ''; const nuevo = () => ![...D.historial.values()].some(s => s.modo === 'pomodoro' && s.estado === 'completa'); // hasta terminar el primero, debajo de la hora dice cómo es
function hora() {
  const a = reloj(), en = ses(), s = aca(en), c = aca(D.curso.cierre), hecha = c?.tipo === 'trabajo' && D.historial.get(c.id), ahora = P.ahora();
  const va = en && M.reloj(en.objetivo ? M.restante(en, ahora) : M.transcurrido(en, ahora), !en.objetivo), x = s ? va : hecha ? t(c.cortada ? 'cortada' : 'hecho') : M.reloj((a.modo === 'pomodoro' ? a.pomo.trabajo : a.modo === 'cuenta' ? a.cuenta : 0) * M.MIN);
  poner('tiempo', x); const b = $('tiempo'); b.className = !hecha || s ? x.length > 5 ? 'largo' : '' : ancho(x) > 14 ? 'festejo minimo' : ancho(x) > 8 ? 'festejo medio' : 'festejo'; b.setAttribute('aria-label', b.disabled ? x : `${t('tiempo')}: ${x}`);
  poner('vuelta', en && !s ? t(en.estado === 'pausa' ? 'pausadoOtro' : 'corriendoOtro', { r: nombreDe(existe(en.reloj)), x: va }) : vueltas);
  $('irReloj').lastElementChild.textContent = pantalla !== 'reloj' && en ? va : t('reloj');
}
// ---------- pasar de un reloj guardado a otro ----------
function puntos() { // un punto por reloj, y el más para sumar otro: siempre están, pase lo que pase con el reloj
  const p = $('paginas'), l = relojes(), n = l.length, i = l.indexOf(reloj());
  if (p.dataset.n !== String(n)) {
    p.dataset.n = n; p.replaceChildren(...(n > 1 ? l.map((_, j) => el('button', { type: 'button', className: 'pagina', onclick: () => pasarA(j) })) : []),
      el('button', { type: 'button', className: n > 1 ? 'mas' : 'enlace', 'aria-label': t('otroReloj'), textContent: n > 1 ? '+' : `+ ${t('otroReloj')}`, onclick: otroReloj }));
  }
  if (n > 1) l.forEach((r, j) => { p.children[j].toggleAttribute('aria-current', j === i); p.children[j].setAttribute('aria-label', t('relojN', { n: j + 1, m: n, r: nombreDe(r) })); });
}
const menosMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
function correrse(x, suave) { const e = $('pagina').style; e.transition = suave && !menosMovimiento.matches ? 'transform .17s ease-out, opacity .17s' : 'none'; e.transform = x ? `translateX(${x}px)` : ''; e.opacity = 1 - Math.min(1, Math.abs(x) / 240); }
const otroReloj = () => pago() ? H.otroReloj(ver) : Pro.ofrecer(() => { if (pago()) H.otroReloj(ver); });
function pasarA(i) {
  const l = relojes(), n = l.length, de = l.indexOf(reloj()), lado = i > de ? 1 : -1; if (i === de || i < 0 || i >= n) { correrse(0, true); if (i >= n) otroReloj(); return; } // más allá del último: uno nuevo
  const id = l[i].id, cambia = () => { guardarAjustes({ reloj: id }); ver(); }; if (menosMovimiento.matches) { correrse(0); return cambia(); }
  correrse(-lado * 200, true); setTimeout(() => { cambia(); correrse(lado * 200); $('pagina').offsetWidth; correrse(0, true); }, 150);
}
function deslizar() { // el dedo mueve la hora y lo suyo; el personaje se queda
  const z = $('reloj'); let x = null, y, dx = 0, va = false;
  z.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button) return; x = e.clientX; y = e.clientY; dx = 0; va = false; });
  z.addEventListener('pointermove', e => {
    if (x === null || !e.isPrimary) return; dx = e.clientX - x; if (!va) { if (Math.abs(dx) < 10 || Math.abs(dx) < 1.3 * Math.abs(e.clientY - y)) return; va = true; z.setPointerCapture(e.pointerId); }
    const i = relojes().indexOf(reloj()) + (dx < 0 ? 1 : -1); correrse(relojes()[i] || i > 0 ? dx : dx * .25);
  });
  for (const f of ['pointerup', 'pointercancel']) z.addEventListener(f, e => { if (x === null || !e.isPrimary) return; x = null; if (!va) return; setTimeout(() => { va = false; }, 60); if (f === 'pointerup' && Math.abs(dx) > 50) pasarA(relojes().indexOf(reloj()) + (dx < 0 ? 1 : -1)); else correrse(0, true); });
  z.addEventListener('click', e => { if (va) { va = false; e.stopPropagation(); e.preventDefault(); } }, true); // soltar arriba de un botón no lo aprieta
}
function latir() { // un latido por segundo, justo cuando cambia el número. Escondida, uno solo: cuando termina
  clearTimeout(tic); const s = ses(); if (!M.activa(s)) return; const ahora = P.ahora(), f = M.finPrevisto(s);
  if (s.estado === 'pausa') return;
  const e = M.transcurrido(s, ahora), paso = (1000 - e % 1000) / M.velocidad() + 4; tic = setTimeout(late, P.visible() ? Math.max(40, paso) : f ? Math.min(2 ** 31 - 1, f - ahora + 20) : 2 ** 30);
}
function late() { if (alDia(true)) { ver(); terminoDescanso(); if (pantalla === 'registro') R.ver(); } else { hora(); latir(); } }

// ---------- salir y volver ----------
function esconder() { const s = M.dormir(ses(), P.ahora()); if (s && s !== ses()) guardarCurso({ sesion: s }); A.quieto(); Su.parar(); Dt.mientras(false); latir(); }
function volver() {
  Asp.letra(); // pudo cambiar el tamaño de letra en los ajustes del teléfono
  const enCurso = ses(), abierta = enCurso || D.historial.get(D.curso.cierre?.id), [s] = M.despertar(abierta, P.ahora()); // pudo terminar mientras no se veía
  if (s !== abierta) enCurso ? guardarCurso({ sesion: s }) : guardarSesion(s);
  const olvido = M.libreOlvidado(ses(), P.ahora()); alDia(false); const c = D.curso.cierre, cuando = D.historial.get(c?.id)?.fin ?? c?.fin ?? 0; if (c && (c.tipo !== 'trabajo' || c.cortada || c.despierto) && P.ahora() - cuando > HACE_RATO) guardarCurso({ cierre: null }); // lo de hace rato ya no viene al caso: sin esto, la app abría en el "Quedó anotado" de la vez pasada
  ver(); if (pantalla === 'registro') R.ver(); A.mover(); S.revivir(); terminoDescanso();
  if (olvido) H.olvidada(duracion(M.transcurrido(s, P.ahora())), () => { const antes = P.ahora(); asentar(M.cerrar(ses(), antes)); const x = D.historial.get(D.curso.cierre?.id); ver(); if (x) H.sesion(x, () => ver()); });
}
function ir(p) { pantalla = p; $('reloj').hidden = p !== 'reloj'; $('registro').hidden = p !== 'registro'; $('opciones').hidden = p !== 'opciones'; $('bienvenida').hidden = p !== 'bienvenida'; $('sonando').hidden = true; $('reloj').inert = document.querySelector('nav').inert = false; document.querySelector('nav').hidden = p === 'bienvenida'; for (const [id, x] of [['irReloj', 'reloj'], ['irRegistro', 'registro'], ['irOpciones', 'opciones']]) $(id).toggleAttribute('aria-current', x === p); if (p !== 'bienvenida') Dt.lugar($('reloj'), $('escenario')); if (p !== 'reloj') { Su.parar(); if (p === 'registro') R.ver(true); else if (p === 'opciones') O.ver(aspecto); else { limpio(); B.ver(() => { guardarAjustes({ saludado: 2 }); limpio(); ir('reloj'); }); } pasaAlgo(); } else { N.lugar($('globo')); quiere?.(); ver(); terminoDescanso(); } hora(); }

function aspecto() { if (Asp.poner()) { A.pintarDeNuevo(); N.dibujar(); N.rodear($('nubeSueno')); N.globitos($('globitos')); Bo.repasar(); if (pantalla === 'registro') R.ver(); } }
function tocar() { // al reabrir con el reloj corriendo, el sonido vuelve recién con un toque: es regla del iPhone
  if (corre()) { S.preparar(); if (concentrado() && !H.probando.si) S.fondo(sonidoDe()); }
}

// ---------- arranque ----------
async function empezar() {
  document.documentElement.lang = codigo; document.title = t('app');
  D.falla = () => nota(t('falla')); await Promise.all([cargar(varios('etiqueta')), F.cargar(codigo)]);
  if (D.ajustes.sonido && !S.FONDOS.includes(D.ajustes.sonido)) guardarAjustes({ sonido: D.ajustes.sonido === 'tormenta' ? 'lluvia' : null }); // un sonido que ya no está. La tormenta se sacó en la 23: sigue la lluvia
  if (existe(ses()?.reloj)) guardarAjustes({ reloj: ses().reloj }); A.montar($('personaje')); Asp.letra(); addEventListener('resize', Asp.letra); Dt.montar($('detalle')); deslizar(); Asp.poner(); A.pintarDeNuevo(); N.globitos($('globitos')); P.alCambiarModo(aspecto); S.volumen(D.ajustes.volumen);
  $('irRegistro').lastElementChild.textContent = t('registro');
  $('irOpciones').lastElementChild.textContent = t('opciones'); $('irOpciones').onclick = () => ir('opciones'); $('irReloj').onclick = () => ir('reloj'); $('irRegistro').onclick = () => ir('registro');
  $('tiempo').onclick = $('editar').onclick = () => H.tiempo(ver); $('editar').setAttribute('aria-label', t('editarReloj')); $('mandar').lastElementChild.textContent = t('mandar'); $('mandar').onclick = () => mandar(); $('despertame').textContent = t('despertame'); $('despertame').onclick = despertar; $('masSuenos').textContent = t('masSuenos'); $('masSuenos').onclick = () => { guardarAjustes({ ofrecido: true }); Pro.ofrecer(); }; Pro.alVolver(() => { if (pantalla !== 'bienvenida') ir(pantalla); }); Bo.montar();
  $('que').onclick = () => { const s = aca(ses()), h = !s && aca(D.curso.cierre)?.id, r = reloj(); if (!s && !h) return H.tiempo(ver); if (!pago()) return; // listo para arrancar se elige todo; después, solo a qué va lo que se está contando
    H.etiquetas(s ? s.etiqueta : D.historial.get(h).etiqueta, id => { if (D.relojes.length < 2) guardarReloj({ ...r, etiqueta: id }); if (s) guardarCurso({ sesion: { ...ses(), etiqueta: id } }); else if (h) guardarSesion({ ...D.historial.get(h), etiqueta: id }); ver(); }); };
  $('sonido').onclick = () => H.sonido(ver, concentrado);
  R.montar(() => { if (D.curso.cierre?.id && !D.historial.has(D.curso.cierre.id)) guardarCurso({ cierre: null }); });
  P.alEsconder(esconder); P.alVolver(volver); P.alCambiarAfuera(async () => { await cargar(varios('etiqueta')); ver(); }); addEventListener('click', tocar); addEventListener('click', e => { const b = e.target.closest?.('.boton'); if (b) S.toque(b.id === 'despertame' ? 'despierta' : 'boton'); }, true); $('reloj').addEventListener('click', apurar); addEventListener('pointerup', tocar);
  ir('reloj'); volver(); if (sessionStorage.getItem('pantalla')) { ir(sessionStorage.getItem('pantalla')); sessionStorage.removeItem('pantalla'); } document.documentElement.toggleAttribute('data-lista', true); if (D.ajustes.saludado !== 2) ir('bienvenida'); Dev.montar(H, saltar, () => { situo = null; ir(pantalla); }); P.sinConexion();
}
empezar();
