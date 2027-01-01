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
import { abajoDe } from './mandar.js';
import * as I from './intentos.js';
import * as Dev from './desarrollo.js';
import './reacciones.js';
import './momentos.js';
import { segun } from './cortos.js';

let pantalla = 'hoy', hoy = '', ahora = null, repaso = false, reaccion = null, telarana = false; const dichos = new Set(); // reaccion: { id, frase }, lo último que hizo una sola vez, al marcar o al volver; telarana: volvió después de varios días y todavía no la sopló; hoy: qué día se está mirando; ahora: la frase que está pensando; repaso: desde Prueba, volver a pasar por la apertura
const nombre = h => h.id === 'libre' ? h.nombre || t('miHabito') : t('habito_' + h.id), primera = () => repaso || !D.ajustes.empezo;

// ---------- él ----------
const calma = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function decir(f, hace, id) { ahora = f; reaccion = hace ? { id, frase: f } : null; mostrarlo(hace); } // hace: lo que pasa una sola vez al marcar, y en qué hábito
const reacciona = id => { const g = id === 'libre' ? 'm-caja' : 'r-' + id; return g in A.POSES && !I.viene(id, hoy) && !calma() ? g : null; }; // si está por salir la escena del tercer día, va la escena. Con Reducir movimiento, el gesto de la frase
const suLink = () => P.LINK + F.link(ahora);
function mostrarlo(r) { // qué hace y qué piensa, en la pantalla que se esté mirando. r: una reacción, que pasa una vez; al volver a mirarlo ya está sentado. Los gestos cortos, en cambio, empiezan de nuevo
  if (pantalla !== 'hoy' || $('pro').open || I.enElHabito()) return; const habla = ahora && D.ajustes.frases; if (telarana && typeof r !== 'string') { r = 'm-telarana'; reaccion = { frase: ahora }; } telarana = false;
  A.mudar($('escenario')); A.mostrar(typeof r === 'string' ? r : ahora && ahora !== reaccion?.frase ? segun(ahora.gesto) : 'sillon', true, true); N.lugar($('globo')); N.decir(habla ? ahora.texto : ''); if (habla && ahora.id) abajoDe($('globo'), suLink);
}
function abrirElDia() { // al abrir, y cuando cambia el día con la app abierta
  hoy = C.diaDe(P.ahora()); const v = D.ajustes.visto, falto = v && C.regreso(C.entre(v, hoy) - 1); if (v !== hoy) guardarAjustes({ visto: hoy }); telarana = !!falto && !calma(); ahora = falto ? F.elegir(falto, undefined, undefined, f => !telarana || !F.choca(f, 'telarana')) : F.delDia(hoy);
}

// ---------- Hoy ----------
const DIBUJO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="aro" d="M12.4 3.1C6.9 2.9 2.9 6.9 3 12.200c.1 5.2 4 9 9.2 8.9 5.2-.1 9-4.1 8.9-9.300C21 6.8 17.1 3.1 11.3 3.4"/><path class="si" pathLength="1" d="M7.2 12.300c1.3 1 2.3 2.2 3.3 3.9 1.6-3.7 3.6-6.7 6.7-9.5"/><path class="no" d="M8 12.300c2.6-.4 5.4-.4 8.1-.1"/></svg>';
function verHoy() {
  $('fecha').textContent = fecha(hoy, { weekday: 'long', day: 'numeric', month: 'long' }); const l = elegidos().filter(h => C.toca(h, hoy) || C.marca(D.marcas, h.id, hoy) !== undefined);
  $('mios').firstElementChild.replaceChildren(...l.map(fila)); $('pista').textContent = l.length ? D.ajustes.entro ? '' : t('pista') : t('nadaHoy');
}
function fila(h) { // a la izquierda se marca; el medio abre el hábito; a la derecha, "Hoy no", solo mientras no está marcado
  const m = C.marca(D.marcas, h.id, hoy), n = C.total(D.marcas, h.id, hoy), marca = el('button', { type: 'button', className: 'marca', 'aria-pressed': m === 1, 'aria-label': nombre(h), onclick: () => tocar(h) }); marca.innerHTML = DIBUJO;
  const ver = el('button', { type: 'button', className: 'cual', 'aria-label': t('verHabito', { h: nombre(h), n: H.enTotal(n) }), onclick: () => adentro(h) }, el('span', { textContent: nombre(h) }), el('small', { textContent: H.enTotal(n) }));
  return el('li', { className: 'habito' + (m === 1 ? ' hecho' : m === 0 ? ' salteado' : '') }, marca, ver, m === 1 ? '' : el('button', { type: 'button', className: 'hoyNo', 'aria-pressed': m === 0, 'aria-label': `${t('saltear')}: ${nombre(h)}`, textContent: t('saltear'), onclick: () => saltear(h) }));
}
const adentro = h => { if (!D.ajustes.entro) guardarAjustes({ entro: true }); H.detalle(h, nombre(h), hoy, { cambio: () => { verHoy(); avisar(); }, alCerrar: mostrarlo, alPie: () => Dev.avisoNoSuena(t('avisa_' + h.id)) }); verHoy(); };
function tocar(h) {
  const m = C.marca(D.marcas, h.id, hoy); marcar(h.id, hoy, m === 1 ? null : 1); verHoy(); if (m === 1) { if (reaccion?.id === h.id) mostrarlo(); return; } // desmarcar no dice nada, y si estaba reaccionando a ese, se sienta
  if (A.haciendo('m-trofeo')) return; // sale tres veces en un año: marcar otro no lo corta, y la marca ya quedó
  const k = C.momentosDe(D.marcas, h, hoy).filter(x => !dichos.has(hoy + x)), hito = k.some(C.esHito), r = hito ? calma() ? null : 'm-trofeo' : reacciona(h.id), va = f => !r || !F.choca(f, hito ? 'trofeo' : h.id), f = (k.length && F.elegir(k, h.id, ahora, va)) || F.elegir('cumple', h.id, ahora, va);
  k.forEach(x => dichos.add(hoy + x)); if (f) decir(f, F.QUIETAS.includes(f.id) ? null : r, h.id); if (!hito) I.alCumplir(h.id, hoy); // con varios hábitos que llegan juntos, lo de los siete días se dice una vez. Si el mismo día tocan el trofeo y su escena, va el trofeo, y la escena sale la próxima vez que lo marque
}
function saltear(h) {
  const m = C.marca(D.marcas, h.id, hoy); marcar(h.id, hoy, m === 0 ? null : 0); verHoy(); if (m === 0 || A.haciendo('m-trofeo')) return;
  const f = F.elegir('saltea', h.id, ahora); if (f) decir(f);
}

// ---------- Hábitos ----------
function verElegir() {
  const p = primera(); $('tope').hidden = !p || pago(); $('tope').textContent = t('tope', { n: HABITOS_GRATIS }); $('pie').hidden = !p || pantalla !== 'elegir'; $('elegir').querySelector('h1').textContent = t(p ? 'elegi' : 'habitos'); $('empezar').disabled = !elegidos().length;
  $('todos').replaceChildren(...HABITOS.map(filaElegir));
}
let conDias = null;
function filaElegir(id) {
  const h = habito(id), si = elegidos().includes(h), libre = id === 'libre', li = el('li'), poner = (c, foco) => { guardarHabito(id, c); const n = filaElegir(id); li.replaceWith(n); n.querySelector(foco)?.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); $('empezar').disabled = !elegidos().length; }; // cambia solo su renglón
  const llave = el('input', { type: 'checkbox', className: 'llave', checked: si, 'aria-label': t('habito_' + id), onclick: v => { if (si || !lleno()) return; v.preventDefault(); Pro.ofrecer(() => { if (!pago()) return; guardarHabito(id, { activo: true }); verElegir(); }); }, onchange: () => poner({ activo: llave.checked }, libre && llave.checked ? 'input[type=text]' : '.llave') });
  const escribe = libre && si ? el('input', { type: 'text', value: h.nombre || '', placeholder: t('habito_libre'), maxLength: 22, enterKeyHint: 'done', autocomplete: 'off', 'aria-label': t('habito_libre'), oninput: () => guardarHabito(id, { nombre: escribe.value.trim() }), onkeydown: k => { if (k.key === 'Enter') escribe.blur(); } }) : null;
  li.append(escribe ? el('div', { className: 'fila' }, escribe, llave) : el('label', { className: 'fila' }, el('span', { textContent: libre && h?.nombre || t('habito_' + id) }), llave));
  const dias = Array.from({ length: 7 }, (_, i) => (semanaEmpieza + i) % 7), abierto = id === conDias;
  if (si) li.append(el('button', { type: 'button', className: 'cuando' + (abierto ? ' abierto' : ''), 'aria-expanded': abierto, textContent: h.dias.every(Boolean) ? t('todosLosDias') : dias.filter(d => h.dias[d]).map(H.cortoDe).join(', '), onclick: () => { const otro = conDias; conDias = abierto ? null : id; if (otro && otro !== id) { const i = HABITOS.indexOf(otro); $('todos').children[i].replaceWith(filaElegir(otro)); } poner({}, '.cuando'); } })); // se abre de a uno, para que la lista quede corta
  if (si && abierto) li.append(el('div', { className: 'semana' }, ...dias.map((d, i) => el('button', { type: 'button', textContent: H.letra(d), 'aria-label': H.largoDe(d), 'aria-pressed': !!h.dias[d], onclick: () => { const x = [...h.dias]; x[d] = x[d] ? 0 : 1; if (x.some(Boolean)) poner({ dias: x }, `.semana button:nth-child(${i + 1})`); } })))); // al menos un día queda
  return li;
}
const empezar = () => D.ajustes.ofrecido ? entrar() : Pro.ofrecer(entrar, 'llevaHabitos', true); // el precio se muestra una vez, antes de entrar; si ya lo vio al tocar el cuarto, no se repite
let llegando = 0;
function entrar(de, pago) { // la primera vez que se llega a Hoy. Va enseguida a su lugar, y si pagó brinda ahí mismo; lo demás aparece después, alrededor, y él no se mueve ni cambia de gesto: la frase de ese día se elige según lo que ya está haciendo
  repaso = false; guardarAjustes({ empezo: D.ajustes.empezo || hoy, visto: hoy }); const frase = de ? F.delDia(hoy, pago ? 'brinda' : 'palmea') : ahora, c = document.body.classList, g = $('globo'); c.add('llegando'); ahora = frase; ir('hoy', true); if (de) A.venirDe(de);
  if (!pago) { g.offsetWidth; c.remove('llegando'); return; }
  $('piensa').style.minHeight = $('piensa').offsetHeight + 'px'; ahora = { texto: t('gracias'), gesto: 'brinda' }; mostrarlo(); ahora = frase; // el lugar de la nube queda reservado para la frase: con otro alto, él cambiaría de tamaño
  llegando = setTimeout(() => { g.classList.add('yendose'); c.remove('llegando'); llegando = setTimeout(() => { llego(); mostrarlo(); }, 300); }, 4200);
}
function llego() { clearTimeout(llegando); document.body.classList.remove('llegando'); $('globo').classList.remove('yendose'); $('piensa').style.minHeight = ''; }

// ---------- Ajustes ----------
function verAjustes() {
  const a = D.ajustes, fila = (k, c) => el('label', { className: 'fila' }, el('span', { textContent: t(k) }), c), llave = k => { const i = el('input', { type: 'checkbox', className: 'llave', checked: a[k], onchange: () => guardarAjustes({ [k]: i.checked }) }); return i; };
  const asp = el('select', { onchange: () => { guardarAjustes({ aspecto: asp.value }); aspecto(); } }, ...[['dia', 'deDia'], ['noche', 'deNoche'], ['auto', 'automatico']].map(([k, x]) => el('option', { value: k, textContent: t(x) }))); asp.value = a.aspecto;
  $('ajustes').replaceChildren(...[el('h1', { textContent: t('ajustes') }), el('div', { className: 'grupo' }, fila('frases', llave('frases')), fila('aspecto', asp))]);
}
const avisar = () => P.programarAvisos(elegidos().filter(h => h.aviso).map(h => ({ id: h.id, hora: h.hora, dias: h.dias, titulo: t('app'), texto: t('avisa_' + h.id) }))); // con cada cambio se vuelve a pasar la lista entera
function aspecto() { if (Asp.poner()) { A.pintarDeNuevo(); N.dibujar(); Bo.repasar(); if (pantalla === 'fue') ver(); } }

// ---------- ir, salir y volver ----------
function ver() { ({ bienvenida: () => B.ver(() => ir('elegir')), hoy: verHoy, elegir: verElegir, fue: () => Fue.ver(hoy, nombre), ajustes: verAjustes })[pantalla](); mostrarlo(); }
function ir(p, sigue) { if (!sigue) llego(); pantalla = p; $('bienvenida').hidden = p !== 'bienvenida'; for (const x of ['hoy', 'elegir', 'fue', 'ajustes']) { $(x).hidden = x !== p; $('ir' + x[0].toUpperCase() + x.slice(1)).toggleAttribute('aria-current', x === p); } $('pie').hidden = true; document.querySelector('nav').hidden = primera(); ver(); }
function volver() { if (C.diaDe(P.ahora()) !== hoy) { H.cerrar(); abrirElDia(); ver(); } A.mover(); }
async function arrancar() {
  document.documentElement.lang = codigo; document.title = t('app'); D.falla = () => nota(t('falla')); await Promise.all([cargar(), F.cargar()]);
  Asp.poner(); A.montar($('personaje')); A.pintarDeNuevo(); Bo.montar(); P.alCambiarModo(aspecto); abrirElDia();
  for (const [id, x, p] of [['irHoy', 'hoy', 'hoy'], ['irElegir', 'habitos', 'elegir'], ['irFue', 'fue', 'fue'], ['irAjustes', 'ajustes', 'ajustes']]) { $(id).lastElementChild.textContent = t(x); $(id).onclick = () => ir(p); }
  $('empezar').textContent = t('empezar'); $('empezar').onclick = empezar;
  Fue.montar(); Pro.alVolver(ver); ir(primera() ? 'bienvenida' : 'hoy'); document.documentElement.toggleAttribute('data-lista', true); avisar(); Dev.montar({ decir: (f, hace) => { ir('hoy'); decir(f, hace); }, apertura: () => { repaso = true; guardarAjustes({ pago: null, ofrecido: false }); ir('bienvenida'); }, cobrar: () => { guardarAjustes({ pago: null }); Pro.ofrecer(); }, cambio: ver, abrir: id => { ir('hoy'); adentro(elegidos().find(h => h.id === id) || elegidos()[0]); } });
  P.alEsconder(A.quieto); P.alVolver(volver); P.alCambiarAfuera(async () => { await cargar(); ver(); }); setInterval(() => { if (P.visible()) volver(); }, 60000); P.sinConexion();
}
arrancar();
