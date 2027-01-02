// Las pantallas: Este mes y Ajustes, y lo que él dice en cada momento. Los fijos están en fijos.js; "Cómo nos fue", en fue.js; anotar y corregir, en anotar.js; la apertura, en bienvenida.js; la de pago, en pro.js; las cuentas, en cuentas.js.
import * as P from './puente.js';
import { D, cargar, pago, guardarAjustes, resumen, largaPara } from './datos.js';
import { $, el, t, codigo, nota, sinNota, plata, moneda, MONEDAS, nombreMoneda, nombreMes, semanaEmpieza, hayIdiomas } from './util.js';
import { NOMBRES } from './idiomas.js';
import { monto } from './teclado.js';
import * as A from './acompanante.js';
import * as Mu from './carrito.js';
import * as Asp from './aspecto.js';
import * as N from './nube.js';
import * as Bo from './boton.js';
import * as F from './frases.js';
import * as C from './cuentas.js';
import * as H from './hojas.js';
import * as An from './anotar.js';
import * as Fi from './fijos.js';
import * as B from './bienvenida.js';
import * as Pro from './pro.js';
import * as Fue from './fue.js';
import * as La from './largas.js';
import * as Dev from './desarrollo.js';

let pantalla = 'hoy', hoy = '', ahora = null, repaso = false, seFue = 0, cierre = null; const dichos = new Set(); // ahora: la frase que está pensando; cierre: el mes que terminó, si le toca una animación larga; repaso: desde Prueba, volver a pasar por la apertura
const mes = () => C.mesDe(hoy), primera = () => repaso || !D.ajustes.empezo;

// ---------- él ----------
function decir(f) { if (f) ahora = f; mostrarlo(); }
function mostrarlo() { // qué hace y qué piensa, en la pantalla que se esté mirando
  if (pantalla !== 'hoy' || $('pro').open) return; const habla = ahora && D.ajustes.frases;
  llenarCarrito(mes()); A.mudar($('escenario')); A.mostrar(ahora?.gesto || 'carrito', true); N.lugar($('globo')); N.decir(habla ? ahora.texto : ''); $('mandar').hidden = !habla;
}
const llenarCarrito = m => Mu.cargar(primera() ? 3 : m < mes() ? Mu.TOPE : Mu.cuantos(+hoy.slice(8), C.largoDe(m)), D.ajustes.aperturas); // por el día del mes, nunca por lo que se gastó. Antes de empezar lleva tres cosas, para que se le vea la cara
function otraApertura() { guardarAjustes({ aperturas: (D.ajustes.aperturas + 1) % 8 }); if (!primera()) Mu.estrenar(); }
async function mandar() { if (await P.compartirLink(P.LINK + F.link(ahora) + Asp.cola('?')) === false) nota(t('copiado')); }
function abrirElDia() { // al abrir, y cuando cambia el día con la app abierta
  hoy = C.diaDe(P.ahora()); const v = D.ajustes.visto, antes = v && C.mesDe(v); if (v !== hoy) guardarAjustes({ visto: hoy });
  ahora = v && C.entre(v, hoy) >= 4 ? F.elegir(['vuelve']) : antes && antes !== mes() && resumen(antes).pagado ? F.elegir(Fue.momentosDelCierre(antes)) : F.delDia(hoy);
  cierre = antes && antes < mes() && largaPara('cierre', antes) ? antes : null;
}
function alCerrarElMes() { // espera un poco, para que se vea dónde está
  if (cierre) setTimeout(() => { const m = cierre, id = m && largaPara('cierre', m); if (!id || pantalla !== 'hoy' || document.querySelector('dialog[open]')) return; cierre = null; La.abrir(id, () => { Mu.estrenar(); }, 'cierre', m); }, 900);
}
function anotado(g) {
  const k = `repite:${g.c}`, repite = g.d === hoy && C.vecesEnLaSemana(D.meses, g.c, hoy, semanaEmpieza) === 3 && !dichos.has(hoy + k); // las que cargan al usuario salen a la tercera de la semana, y una sola vez
  let f = repite && F.elegir([k], ahora); if (f) dichos.add(hoy + k); else f = F.elegir(['anota:' + g.c], ahora); decir(f); verHoy(); const caja = $('movidas'), b = caja.querySelector(`[data-g="${g.i}"]`);
  if (!b) return nota(t('anotado', { p: plata(g.m), c: t('cat_' + g.c) }), t('corregir'), () => An.corregir(g, hoy, ver)); // con una fecha vieja no entra en los tres últimos: ahí sí va el aviso
  b.classList.add('recien'); b.querySelector('small').append(' ', el('i', { textContent: t('corregir') })); caja.scrollTop = Math.max(0, b.getBoundingClientRect().bottom - caja.getBoundingClientRect().top + caja.scrollTop - caja.clientHeight + 10); // el aviso es el renglón mismo, a la vista y sin nada encima: tocarlo lo corrige o lo borra
}
function tildado(x) {
  const r = resumen(mes()), gastos = r.lista.filter(y => y.tipo === 'gasto'); decir(F.elegir(x.tipo === 'ingreso' ? ['cobra'] : gastos.length > 1 && !r.pendiente ? ['todo'] : ['tilda:' + x.clase, 'tilda'], ahora));
  const sueldo = x.tipo === 'ingreso' && (x.clase === 'sueldo' || !r.lista.some(y => y.clase === 'sueldo')), k = sueldo ? 'sueldo' : x.tipo === 'gasto' && !r.pendiente ? 'todo' : null, m = mes(), id = k && largaPara(k, m); return id && (despues => La.abrir(id, despues, k, m)); // quien no cargó un sueldo la ve con su otro ingreso
}

// ---------- Este mes ----------
function entrar() { for (const b of document.querySelectorAll('#numeros b')) { b.style.fontSize = ''; const w = b.closest('#numeros > *').clientWidth - 10; if (w > 20 && b.offsetWidth > w) b.style.fontSize = Math.floor(parseFloat(getComputedStyle(b).fontSize) * w / b.offsetWidth * 10) / 10 + 'px'; } } // un monto largo se achica hasta entrar en su casilla
const verTodo = f => el('button', { type: 'button', className: 'enlace', textContent: t('verTodo'), onclick: f });
function verHoy() {
  const r = resumen(mes()), numero = (k, n) => el('span', {}, el('small', { textContent: t(k) }), el('b', { textContent: plata(n) }));
  const queda = r.queda === null ? el('button', { type: 'button', className: 'queda falta', onclick: tope }, el('span', {}, el('small', { textContent: t('queda') }), el('b', { textContent: t('ponerTope') }))) : el('button', { type: 'button', className: 'queda', onclick: cuenta }, numero(r.queda < 0 ? 'faltan' : r.faltaCobrar ? 'quedaria' : 'queda', Math.abs(r.queda)));
  $('cualMes').textContent = nombreMes(mes()); $('numeros').replaceChildren(el('div', { className: 'pagado' }, numero('pagado', r.pagado)), el('div', { className: r.pendiente ? 'pendiente' : '' }, numero('pendiente', r.pendiente)), queda); entrar();
  const faltan = r.lista.filter(x => !x.pago), gastos = C.ultimos(D.meses.get(mes())?.g), previo = C.masMes(mes(), -1), colgados = +hoy.slice(8) <= 10 && previo >= C.mesDe(D.ajustes.empezo || hoy) ? resumen(previo).lista.filter(x => !x.pago).length : 0;
  const titulo = (k, boton) => el('div', { className: 'titulo' }, el('h2', { textContent: t(k) }), boton || '');
  $('movidas').replaceChildren(
    ...(colgados ? [el('button', { type: 'button', className: 'colgados', onclick: () => { Fue.irA(previo); ir('fue'); }, textContent: t(colgados === 1 ? 'colgado' : 'colgados', { n: colgados, m: nombreMes(previo).toLowerCase() }) })] : []),
    ...(faltan.length ? [titulo('porTildar', faltan.length > 5 ? verTodo(todosLosPendientes) : null), pendientes(faltan.slice(0, 5))] : r.lista.length ? [] : [el('button', { type: 'button', className: 'colgados', textContent: t('sumaFijos'), onclick: () => ir('fijos') })]),
    titulo('ultimos', gastos.length > 3 ? verTodo(todosLosGastos) : null), gastos.length ? An.lista(gastos.slice(0, 3), hoy, verHoy) : el('p', { className: 'suave', textContent: t('ultimosNada') }));
}
const pendientes = (l, cambio = verHoy) => Fi.agrupados(l, mes(), hoy, cambio);
function todosLosPendientes() { const l = resumen(mes()).lista.filter(x => !x.pago); if (!l.length) return H.cerrar(); H.abrir(t('porTildar'), [pendientes(l, () => { verHoy(); if ($('hoja').open) todosLosPendientes(); })], null, 'cerrar'); }
function todosLosGastos() { H.abrir(t('gastosDe', { m: nombreMes(mes()).toLowerCase() }), [An.lista(C.ultimos(D.meses.get(mes())?.g), hoy, () => { verHoy(); todosLosGastos(); })], null, 'cerrar'); }
function cuenta() { // de dónde sale lo que queda
  const r = resumen(mes()), resta = n => (n ? '−' : '') + plata(n), fila = (k, n, clase = '') => el('div', { className: 'fila ' + clase }, el('span', { textContent: t(k) }), el('em', { textContent: n }));
  H.abrir(t('deDonde'), [el('div', { className: 'grupo' }, fila(r.sale === 'tope' ? 'tope' : 'entra', plata(r.base)), fila('pagado', resta(r.pagado)), fila('pendiente', resta(r.pendiente)), fila(r.queda < 0 ? 'faltan' : 'queda', plata(Math.abs(r.queda)), 'final')), r.faltaCobrar ? el('p', { className: 'suave', textContent: t('faltaCobrar', { p: plata(r.faltaCobrar) }) }) : null, r.sale === 'tope' ? el('button', { type: 'button', className: 'enlace', textContent: t('cambiarTope'), onclick: tope }) : null], null, 'cerrar');
}
function tope() {
  const m = monto(D.ajustes.tope), listo = n => { guardarAjustes({ tope: n }); H.cerrar(); ver(); }; H.abrir(t('tope'), [el('p', { className: 'suave ayuda', textContent: t('topeAyuda') }), el('div', { className: 'cuanto' }, m.numero), m.teclas, el('button', { type: 'button', className: 'boton', textContent: t('guardar'), onclick: () => m.valor() ? listo(m.valor()) : m.falta() }), D.ajustes.tope ? el('button', { type: 'button', className: 'enlace', textContent: t('sinTope'), onclick: () => listo(0) }) : null], null, 'cerrar', 'alta');
}

// ---------- Ajustes ----------
function verAjustes() {
  const a = D.ajustes, fila = (k, c) => el('label', { className: 'fila' }, el('span', { textContent: t(k) }), c), elegir = (l, v, f) => { const s = el('select', { onchange: () => f(s.value) }, ...l.map(([k, x]) => el('option', { value: k, textContent: x }))); s.value = v; return s; }, boton = (k, dice, f) => el('button', { type: 'button', className: 'fila', onclick: f }, el('span', { textContent: t(k) }), el('span', { className: 'valor suave', textContent: dice }));
  const frases = el('input', { type: 'checkbox', className: 'llave', checked: a.frases, onchange: () => guardarAjustes({ frases: frases.checked }) });
  $('ajustes').replaceChildren(el('h1', { textContent: t('ajustes') }),
    el('div', { className: 'grupo' }, fila('moneda', elegir(MONEDAS.map(m => [m, `${nombreMoneda(m)} (${m})`]).sort((x, y) => x[1].localeCompare(y[1])), moneda(), v => { guardarAjustes({ moneda: v }); verAjustes(); })), boton('tope', a.tope ? plata(a.tope) : t('ninguno'), tope)), el('p', { className: 'suave ayuda', textContent: t('topeAyuda') }),
    el('div', { className: 'grupo' }, fila('frases', frases), fila('aspecto', elegir([['dia', 'deDia'], ['noche', 'deNoche'], ['auto', 'automatico']].map(([k, x]) => [k, t(x)]), a.aspecto, v => { guardarAjustes({ aspecto: v }); aspecto(); })), fila('idioma', elegir(hayIdiomas.map(i => [i, NOMBRES[i]]), codigo, v => guardarAjustes({ idioma: v }).then(() => location.reload())))),
    el('div', { className: 'grupo' }, pago() ? el('div', { className: 'fila' }, el('span', { textContent: t('completa') }), el('em', { textContent: t('activa') })) : boton('completa', '', () => Pro.ofrecer(ver))), el('p', { className: 'suave ayuda', textContent: t('dondeQueda') }));
}
function aspecto() { if (Asp.poner()) { A.pintarDeNuevo(); N.dibujar(); Bo.repasar(); if (pantalla === 'fue') ver(); } }

// ---------- ir, salir y volver ----------
function empezar() { if (!D.ajustes.ofrecido && !pago()) return Pro.ofrecer(empezar); repaso = false; guardarAjustes({ empezo: D.ajustes.empezo || hoy, visto: hoy }); otraApertura(); ir('hoy'); } // el precio se muestra antes de entrar; si ya lo vio por un candado, no se repite
function ver() { llenarCarrito(mes()); ({ bienvenida: () => B.ver(empezar), hoy: verHoy, fijos: () => Fi.ver(hoy, ver), fue: () => Fue.ver(hoy), ajustes: verAjustes })[pantalla](); mostrarlo(); }
function ir(p) {
  pantalla = p; for (const x of ['bienvenida', 'hoy', 'fijos', 'fue', 'ajustes']) { $(x).hidden = x !== p; $('ir' + x[0].toUpperCase() + x.slice(1))?.toggleAttribute('aria-current', x === p); } sinNota(); document.querySelector('nav').hidden = primera(); ver(); if (p !== 'hoy') $(p).scrollTop = 0;
  if (p === 'fue' && !pago() && !D.ajustes.vioFue && D.ajustes.ofrecido !== hoy && resumen(mes()).pagado) { guardarAjustes({ vioFue: true }); Pro.ofrecer(); } // la segunda y última vez que sale sola: con algo para ver, y nunca el mismo día que ya la vio
}
function volver() { if (C.diaDe(P.ahora()) !== hoy) { H.cerrar(); const m = mes(); abrirElDia(); if (m !== mes()) Fue.irA(mes()); ver(); alCerrarElMes(); } if (seFue && Date.now() - seFue > 6e4 && pantalla === 'hoy') { otraApertura(); llenarCarrito(mes()); } seFue = 0; A.mover(); } // más de un minuto afuera cuenta como volver a abrir
async function arrancar() {
  document.documentElement.lang = codigo; document.title = t('app'); D.falla = () => nota(t('falla')); await Promise.all([cargar(), F.cargar()]);
  Asp.poner(); A.montar($('personaje')); A.pintarDeNuevo(); Bo.montar(); P.alCambiarModo(aspecto); abrirElDia(); otraApertura();
  for (const [id, x, p] of [['irHoy', 'esteMes', 'hoy'], ['irFijos', 'fijos', 'fijos'], ['irFue', 'fue', 'fue'], ['irAjustes', 'ajustes', 'ajustes']]) { $(id).lastElementChild.textContent = t(x); $(id).onclick = () => { Fue.irA(mes()); ir(p); }; }
  $('mandar').lastElementChild.textContent = t('mandar'); $('mandar').onclick = mandar; $('anotar').textContent = t('anotar'); $('anotar').onclick = () => An.nuevo(hoy, anotado);
  Fi.montar({ alTildar: tildado, alSacar: f => { if (f.clase === 'suscripcion') ahora = F.elegir(['cancela']); } });
  Fue.montar(llenarCarrito); Pro.alVolver(ver); ir(primera() ? 'bienvenida' : 'hoy'); document.documentElement.toggleAttribute('data-lista', true); alCerrarElMes();
  Dev.montar({ decir: f => { ir('hoy'); decir(f); }, apertura: () => { repaso = true; guardarAjustes({ pago: null, ofrecido: null, vioFue: false }); ir('bienvenida'); }, cobrar: () => { guardarAjustes({ pago: null }); Pro.ofrecer(); }, cambio: ver, larga: id => La.abrir(id) });
  P.alEsconder(() => { A.quieto(); seFue ||= Date.now(); }); P.alVolver(volver); P.alCambiarAfuera(async () => { await cargar(); ver(); }); addEventListener('resize', entrar); document.fonts.ready.then(entrar); setInterval(() => { if (P.visible()) volver(); }, 60000); P.sinConexion();
}
arrancar();
