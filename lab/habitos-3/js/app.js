// Las pantallas: Hoy, Hábitos y Ajustes. "Cómo nos fue" está en fue.js. La apertura está en bienvenida.js, y la de pago, en pro.js. La hoja de cada hábito está en hojas.js, y las cuentas, en cuentas.js.
import * as P from './puente.js';
import { D, HABITOS, cargar, habito, elegidos, lleno, pago, HABITOS_GRATIS, guardarHabito, guardarAjustes, marcar } from './datos.js';
import { $, el, t, codigo, nota, fecha, semanaEmpieza } from './util.js';
import * as A from './acompanante.js';
import * as Asp from './aspecto.js';
import * as N from './nube.js';
import * as Bo from './boton.js';
import * as F from './frases.js';
import * as C from './cuentas.js';
import * as H from './hojas.js';
import * as B from './bienvenida.js';
import * as Pro from './pro.js';
import * as Fue from './fue.js';
import * as Dev from './desarrollo.js';

let pantalla = 'hoy', hoy = '', ahora = null, repaso = false; const dichos = new Set(); // hoy: qué día se está mirando; ahora: la frase que está pensando; repaso: desde Prueba, volver a pasar por la apertura
const nombre = h => h.id === 'libre' ? h.nombre || t('miHabito') : t('habito_' + h.id), primera = () => repaso || !D.ajustes.empezo;

// ---------- él ----------
function decir(f) { ahora = f; mostrarlo(); }
function mostrarlo() { // qué hace y qué piensa, en la pantalla que se esté mirando
  if (pantalla !== 'hoy' || $('pro').open) return; const habla = ahora && D.ajustes.frases;
  A.mudar($('escenario')); A.mostrar(ahora?.gesto || 'sillon', true); N.lugar($('globo')); N.decir(habla ? ahora.texto : ''); $('mandar').hidden = !habla;
}
async function mandar() { if (await P.compartirLink(P.LINK + F.link(ahora)) === false) nota(t('copiado')); }
function abrirElDia() { // al abrir, y cuando cambia el día con la app abierta
  hoy = C.diaDe(P.ahora()); const v = D.ajustes.visto, falto = v && C.entre(v, hoy) >= 3; if (v !== hoy) guardarAjustes({ visto: hoy }); ahora = falto ? F.elegir('vuelve') : F.delDia(hoy);
}

// ---------- Hoy ----------
const DIBUJO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="aro" d="M12.4 3.1C6.9 2.9 2.9 6.9 3 12.200c.1 5.2 4 9 9.2 8.9 5.2-.1 9-4.1 8.9-9.300C21 6.8 17.1 3.1 11.3 3.4"/><path class="si" pathLength="1" d="M7.2 12.300c1.3 1 2.3 2.2 3.3 3.9 1.6-3.7 3.6-6.7 6.7-9.5"/><path class="no" d="M8 12.300c2.6-.4 5.4-.4 8.1-.1"/></svg>';
function verHoy() {
  $('fecha').textContent = fecha(hoy, { weekday: 'long', day: 'numeric', month: 'long' }); const l = elegidos().filter(h => C.toca(h, hoy) || C.marca(D.marcas, h.id, hoy) !== undefined);
  $('mios').firstElementChild.replaceChildren(...l.map(fila)); $('pista').textContent = l.length ? D.ajustes.deslizo ? '' : t('pista') : t('nadaHoy');
}
function fila(h) {
  const m = C.marca(D.marcas, h.id, hoy), n = C.racha(D.marcas, h.id, hoy), marca = el('button', { type: 'button', className: 'marca', 'aria-pressed': m === 1, onclick: () => tocar(h) }), li = el('li', { className: 'habito' + (m === 1 ? ' hecho' : m === 0 ? ' salteado' : '') });
  marca.innerHTML = DIBUJO; marca.append(el('span', { textContent: nombre(h) }), m === 0 ? el('small', { textContent: t('salteado') }) : '');
  const ver = el('button', { type: 'button', className: 'cuantos', 'aria-label': t('verHabito', { h: nombre(h), n }), onclick: () => H.detalle(h, nombre(h), hoy, verHoy, () => saltear(h)) }, el('em', { textContent: n || '' })), corre = el('div', {}, marca, ver);
  li.append(el('p', { 'aria-hidden': 'true' }, el('span', { textContent: t('saltear') }), el('span', { textContent: t('saltear') })), corre); deslizar(li, corre, () => saltear(h)); return li;
}
function tocar(h) {
  const m = C.marca(D.marcas, h.id, hoy); marcar(h.id, hoy, m === 1 ? null : 1); verHoy(); if (m === 1) return; // desmarcar no dice nada
  const k = C.momentoDe(D.marcas, h, hoy), f = (k && !dichos.has(hoy + k) && F.elegir(k, h.id, ahora)) || F.elegir('cumple', h.id, ahora); dichos.add(hoy + k); if (f) decir(f); // con varios hábitos que llegan juntos, lo de los siete días se dice una vez
}
function saltear(h) {
  const m = C.marca(D.marcas, h.id, hoy); marcar(h.id, hoy, m === 0 ? null : 0); if (!D.ajustes.deslizo) guardarAjustes({ deslizo: true }); verHoy(); if (m === 0) return;
  const f = F.elegir('saltea', h.id, ahora); if (f) decir(f);
}
const LEJOS = 72, menosMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
function deslizar(li, e, f) { // de costado, para cualquiera de los dos lados. Hacia arriba y abajo es de la lista
  let x = null, y, dx = 0, va = false; const correr = (n, suave) => { e.style.transition = suave && !menosMovimiento.matches ? 'transform .18s ease-out' : 'none'; e.style.transform = n ? `translateX(${n}px)` : ''; li.classList.toggle('pasa', Math.abs(n) > LEJOS); };
  li.addEventListener('pointerdown', v => { if (!v.isPrimary || v.button) return; x = v.clientX; y = v.clientY; dx = 0; va = false; });
  li.addEventListener('pointermove', v => { if (x === null || !v.isPrimary) return; dx = v.clientX - x; if (!va) { if (Math.abs(dx) < 10 || Math.abs(dx) < 1.3 * Math.abs(v.clientY - y)) return; va = true; li.setPointerCapture(v.pointerId); } correr(Math.sign(dx) * Math.min(Math.abs(dx), LEJOS + (Math.abs(dx) - LEJOS) * .3)); });
  for (const k of ['pointerup', 'pointercancel']) li.addEventListener(k, v => { if (x === null || !v.isPrimary) return; x = null; if (!va) return; setTimeout(() => { va = false; }, 60); correr(0, true); if (k === 'pointerup' && Math.abs(dx) > LEJOS) setTimeout(f, menosMovimiento.matches ? 0 : 180); });
  li.addEventListener('click', v => { if (va) { va = false; v.stopPropagation(); v.preventDefault(); } }, true); // soltar arriba de un botón no lo aprieta
}

// ---------- Hábitos ----------
function verElegir() {
  const p = primera(); $('tope').hidden = !p || pago(); $('tope').textContent = t('tope', { n: HABITOS_GRATIS }); $('pie').hidden = !p || pantalla !== 'elegir'; $('elegir').querySelector('h1').textContent = t(p ? 'elegi' : 'habitos'); $('empezar').disabled = !elegidos().length;
  $('todos').replaceChildren(...HABITOS.map(filaElegir));
}
let conDias = null;
function filaElegir(id) {
  const h = habito(id), si = elegidos().includes(h), libre = id === 'libre', li = el('li'), poner = (c, foco) => { const antes = lleno(); guardarHabito(id, c); if (lleno() !== antes) { verElegir(); return $('todos').children[HABITOS.indexOf(id)].querySelector(foco)?.focus({ preventScroll: true }); } const n = filaElegir(id); li.replaceWith(n); n.querySelector(foco)?.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); $('empezar').disabled = !elegidos().length; }; // cambia solo su renglón, salvo que aparezcan o se vayan los candados
  if (!si && lleno()) { li.append(el('button', { type: 'button', className: 'fila cerrada', onclick: () => Pro.ofrecer(() => { if (!pago()) return; guardarHabito(id, { activo: true }); verElegir(); }) }, el('span', { textContent: libre && h?.nombre || t('habito_' + id) }), Pro.candado())); return li; }
  const llave = el('input', { type: 'checkbox', className: 'llave', checked: si, 'aria-label': t('habito_' + id), onchange: () => poner({ activo: llave.checked }, libre && llave.checked ? 'input[type=text]' : '.llave') });
  const escribe = libre && si ? el('input', { type: 'text', value: h.nombre || '', placeholder: t('habito_libre'), maxLength: 22, enterKeyHint: 'done', autocomplete: 'off', 'aria-label': t('habito_libre'), oninput: () => guardarHabito(id, { nombre: escribe.value.trim() }), onkeydown: k => { if (k.key === 'Enter') escribe.blur(); } }) : null;
  li.append(escribe ? el('div', { className: 'fila' }, escribe, llave) : el('label', { className: 'fila' }, el('span', { textContent: libre && h?.nombre || t('habito_' + id) }), llave));
  const dias = Array.from({ length: 7 }, (_, i) => (semanaEmpieza + i) % 7), abierto = id === conDias;
  if (si) li.append(el('button', { type: 'button', className: 'cuando' + (abierto ? ' abierto' : ''), 'aria-expanded': abierto, textContent: h.dias.every(Boolean) ? t('todosLosDias') : dias.filter(d => h.dias[d]).map(H.cortoDe).join(', '), onclick: () => { const otro = conDias; conDias = abierto ? null : id; if (otro && otro !== id) { const i = HABITOS.indexOf(otro); $('todos').children[i].replaceWith(filaElegir(otro)); } poner({}, '.cuando'); } })); // se abre de a uno, para que la lista quede corta
  if (si && abierto) li.append(el('div', { className: 'semana' }, ...dias.map((d, i) => el('button', { type: 'button', textContent: H.letra(d), 'aria-label': H.largoDe(d), 'aria-pressed': !!h.dias[d], onclick: () => { const x = [...h.dias]; x[d] = x[d] ? 0 : 1; if (x.some(Boolean)) poner({ dias: x }, `.semana button:nth-child(${i + 1})`); } })))); // al menos un día queda
  return li;
}
function empezar() { if (!D.ajustes.ofrecido) return Pro.ofrecer(empezar); repaso = false; guardarAjustes({ empezo: D.ajustes.empezo || hoy, visto: hoy }); ir('hoy'); } // el precio se muestra una vez, antes de entrar; si ya lo vio por un candado, no se repite

// ---------- Ajustes ----------
function verAjustes() {
  const a = D.ajustes, fila = (k, c) => el('label', { className: 'fila' }, el('span', { textContent: t(k) }), c), llave = (k, f) => { const i = el('input', { type: 'checkbox', className: 'llave', checked: a[k], onchange: () => { guardarAjustes({ [k]: i.checked }); f?.(); } }); return i; };
  const hora = el('input', { type: 'time', value: a.hora, onchange: () => { if (hora.value) { guardarAjustes({ hora: hora.value }); avisar(); } } }), asp = el('select', { onchange: () => { guardarAjustes({ aspecto: asp.value }); aspecto(); } }, ...[['dia', 'deDia'], ['noche', 'deNoche'], ['auto', 'automatico']].map(([k, x]) => el('option', { value: k, textContent: t(x) }))); asp.value = a.aspecto;
  $('ajustes').replaceChildren(...[el('h1', { textContent: t('ajustes') }), el('div', { className: 'grupo' }, fila('aviso', llave('aviso', () => { avisar(); verAjustes(); })), a.aviso ? fila('hora', hora) : null), a.aviso ? Dev.avisoNoSuena() : null, el('div', { className: 'grupo' }, fila('frases', llave('frases')), fila('aspecto', asp))].filter(Boolean));
}
const avisar = () => P.programarAviso(D.ajustes.aviso ? { hora: D.ajustes.hora, titulo: t('app') } : null);
function aspecto() { if (Asp.poner()) { A.pintarDeNuevo(); N.dibujar(); Bo.repasar(); if (pantalla === 'fue') ver(); } }

// ---------- ir, salir y volver ----------
function ver() { ({ bienvenida: () => B.ver(() => ir('elegir')), hoy: verHoy, elegir: verElegir, fue: () => Fue.ver(hoy, nombre), ajustes: verAjustes })[pantalla](); mostrarlo(); }
function ir(p) { pantalla = p; $('bienvenida').hidden = p !== 'bienvenida'; for (const x of ['hoy', 'elegir', 'fue', 'ajustes']) { $(x).hidden = x !== p; $('ir' + x[0].toUpperCase() + x.slice(1)).toggleAttribute('aria-current', x === p); } $('pie').hidden = true; document.querySelector('nav').hidden = primera(); ver(); }
function volver() { if (C.diaDe(P.ahora()) !== hoy) { H.cerrar(); abrirElDia(); ver(); } A.mover(); }
async function arrancar() {
  document.documentElement.lang = codigo; document.title = t('app'); D.falla = () => nota(t('falla')); await Promise.all([cargar(), F.cargar()]);
  Asp.poner(); A.montar($('personaje')); A.pintarDeNuevo(); Bo.montar(); P.alCambiarModo(aspecto); abrirElDia();
  for (const [id, x, p] of [['irHoy', 'hoy', 'hoy'], ['irElegir', 'habitos', 'elegir'], ['irFue', 'fue', 'fue'], ['irAjustes', 'ajustes', 'ajustes']]) { $(id).lastElementChild.textContent = t(x); $(id).onclick = () => ir(p); }
  $('mandar').lastElementChild.textContent = t('mandar'); $('mandar').onclick = mandar; $('empezar').textContent = t('empezar'); $('empezar').onclick = empezar;
  Fue.montar(); Pro.alVolver(ver); ir(primera() ? 'bienvenida' : 'hoy'); document.documentElement.toggleAttribute('data-lista', true); avisar(); Dev.montar({ decir: f => { ir('hoy'); decir(f); }, apertura: () => { repaso = true; guardarAjustes({ pago: null, ofrecido: false }); ir('bienvenida'); }, cobrar: () => { guardarAjustes({ pago: null }); Pro.ofrecer(); }, cambio: ver });
  P.alEsconder(A.quieto); P.alVolver(volver); P.alCambiarAfuera(async () => { await cargar(); ver(); }); setInterval(() => { if (P.visible()) volver(); }, 60000); P.sinConexion();
}
arrancar();
