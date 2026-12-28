// Las hojas que suben desde abajo: tiempo, etiquetas, sonido, corregir una sesión y compartir.
import { D, COLORES, LIBRES, pago, pomoDe, sonidoDe, etiqueta, guardarAjustes, guardarEtiqueta, guardarSesion, borrarSesion, reloj, relojNuevo, nombreDe, guardarReloj, borrarReloj } from './datos.js';
import { $, el, t, duracion, nota } from './util.js';
import * as P from './puente.js';
import * as S from './sonidos.js';
import { tarjeta } from './tarjeta.js';
import { video } from './video.js';
import * as Pro from './pro.js';

const hoja = $('hoja'); let alCerrar = null;
export const probando = { si: false }; // con la hoja de sonido abierta manda ella, no el reloj
export function abrir(titulo, contenido, cierra, salida = 'listo', atras) { // atras: la hoja de la que se vino
  $('titulo').textContent = titulo; $('cerrar').textContent = t(salida); $('adentro').replaceChildren(...contenido.filter(Boolean));
  alCerrar = cierra; $('cerrar').onclick = atras || cerrar; if (!hoja.open) hoja.showModal(); hoja.scrollTop = 0;
}
export const cerrar = () => { if (hoja.open) hoja.close(); };
hoja.addEventListener('close', () => { document.body.append($('nota')); const f = alCerrar; alCerrar = null; f?.(); });
hoja.addEventListener('click', e => { if (e.target === hoja && e.clientY < hoja.getBoundingClientRect().top) cerrar(); });
// El teclado del iPhone tapa lo que está pegado abajo: la hoja sube lo que mide el teclado
window.visualViewport?.addEventListener('resize', () => { const v = visualViewport; document.documentElement.style.setProperty('--teclado', Math.max(0, Math.round(innerHeight - v.height - v.offsetTop)) + 'px'); });

const tramos = (ops, vale, f) => el('div', { className: 'tramos', role: 'group' }, ...ops.map(([k, x]) => el('button', { type: 'button', textContent: x, 'aria-pressed': k === vale, onclick: () => f(k) })));
const fila = (texto, control) => el('label', { className: 'fila' }, el('span', { textContent: texto }), control);
const candado = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'candado'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', t('completa')); s.innerHTML = '<path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>'; return s; };
const deLaCompleta = (texto, valor, luego) => el('button', { type: 'button', className: 'fila cerrada', onclick: () => Pro.ofrecer(() => { if (pago()) luego(); }) }, el('span', { textContent: texto }), valor ? el('span', { className: 'suave', textContent: valor }) : null, candado());
const lista = (vals, vale, rotulo, f) => { const s = el('select', { onchange: () => f(+s.value) }, ...[...new Set([...vals, vale])].sort((a, b) => a - b).map(n => el('option', { value: n, textContent: rotulo(n) }))); s.value = vale; return s; };
const min = n => duracion(n * 60000), LAPSOS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 52, 55, 60, 75, 90, 120];
const punto = e => { const i = el('i', { className: 'punto' }); i.style.background = COLORES[e?.color ?? 0]; return i; };

const elegirEtiqueta = vale => { const s = el('select', {}, ...D.etiquetas.filter(e => !e.archivada || e.id === vale).map(e => el('option', { value: e.id, textContent: e.nombre }))); s.value = vale; return s; };
export function tiempo(cambio, nuevo) { // el reloj que se está mirando, que se guarda solo; o uno nuevo, que se guarda con el botón
  const a = nuevo || reloj(), varios = nuevo || (pago() && D.relojes.length > 1), otraVez = () => { cambio(); tiempo(cambio, nuevo); }, pm = pomoDe(a), dejar = c => { if (nuevo) Object.assign(nuevo, c); else { guardarReloj(Object.assign(a, c)); cambio(); } }, poner = c => { dejar(c); tiempo(cambio, nuevo); hoja.querySelector('[aria-pressed=true]').focus(); }, pomo = c => poner({ pomo: { ...a.pomo, ...c } });
  const cuerpo = {
    pomodoro: () => el('div', { className: 'grupo' },
      fila(t('trabajo'), lista(LAPSOS, a.pomo.trabajo, min, n => pomo({ trabajo: n }))),
      ...(pago() ? [fila(t('corto'), lista([1, 2, 3, 5, 8, 10, 15, 17, 20, 30], a.pomo.corto, min, n => pomo({ corto: n }))),
      fila(t('largo'), lista(Array.from({ length: 12 }, (_, i) => 5 * (i + 1)), a.pomo.largo, min, n => pomo({ largo: n }))),
      fila(t('cada'), lista([2, 3, 4, 5, 6, 8], a.pomo.cada, n => t('cadaN', { n }), n => pomo({ cada: n })))] : [deLaCompleta(t('corto'), min(pm.corto), otraVez), deLaCompleta(t('largo'), min(pm.largo), otraVez), deLaCompleta(t('cada'), t('cadaN', { n: pm.cada }), otraVez)])),
    cuenta: () => el('div', { className: 'grupo' }, fila(t('trabajo'), lista([...LAPSOS, 150, 180], a.cuenta, min, n => poner({ cuenta: n })))),
    libre: () => el('p', { textContent: t('libreDice') })
  }[a.modo]();
  const nombre = varios && el('input', { type: 'text', value: a.nombre, placeholder: nombreDe({ etiqueta: a.etiqueta }), maxLength: 24, enterKeyHint: 'done', autocomplete: 'off', oninput: () => dejar({ nombre: nombre.value.trim() }) }), e = D.etiquetas.find(x => x.id === a.etiqueta);
  if (nombre) nombre.onkeydown = k => { if (k.key === 'Enter') { k.preventDefault(); nombre.blur(); } };
  const cual = !pago() ? deLaCompleta(t('etiqueta'), '', otraVez) : el('button', { type: 'button', className: 'fila', onclick: () => etiquetas(a.etiqueta, id => dejar({ etiqueta: id }), false, () => tiempo(cambio, nuevo)) }, el('span', { textContent: t('etiqueta') }), el('span', { className: 'valor' }, punto(e), el('span', { textContent: e?.nombre || '' })));
  abrir(t(nuevo ? 'otroReloj' : 'tiempo'), [el('div', { className: 'grupo' }, nombre ? fila(t('nombre'), nombre) : null, cual), tramos(['pomodoro', 'cuenta', 'libre'].map(k => [k, t(k)]), a.modo, modo => poner({ modo })), cuerpo,
    nuevo ? el('button', { type: 'button', className: 'boton', textContent: t('guardar'), onclick: () => { guardarReloj(nuevo); guardarAjustes({ reloj: nuevo.id }); cambio(); cerrar(); } }) : null,
    varios && !nuevo ? el('button', { type: 'button', className: 'enlace peligro', textContent: t('borrarReloj'), onclick: () => { const i = borrarReloj(a.id); cambio(); cerrar(); nota(t('relojBorrado', { r: nombreDe(a) }), t('deshacer'), () => { guardarReloj(a, i); guardarAjustes({ reloj: a.id }); cambio(); }); } }) : null], null, nuevo ? 'cancelar' : 'listo');
}
export function otroReloj(cambio) { tiempo(cambio, relojNuevo({ etiqueta: (D.etiquetas.find(e => !e.archivada && !D.relojes.some(r => r.etiqueta === e.id)) || {}).id }));
}

export function etiquetas(vale, elegir, editando, atras) {
  const l = D.etiquetas.filter(e => editando || !e.archivada).sort((a, b) => a.archivada - b.archivada), volver = () => etiquetas(vale, elegir, editando, atras), listo = atras || cerrar;
  const grupo = el('div', { className: 'grupo opciones' }, ...l.map(e => el('button', { type: 'button', className: e.archivada ? 'archivada' : '', ...(editando ? {} : { 'aria-pressed': e.id === vale }), onclick: () => { if (editando) editor(e, volver); else { elegir(e.id); listo(); } } }, punto(e), el('span', { textContent: e.nombre }), e.archivada ? el('small', { textContent: t('archivada') }) : null)));
  abrir(t('etiqueta'), [grupo, el('button', { type: 'button', className: 'enlace', textContent: t('nueva'), onclick: () => editor(null, id => { if (id && !editando) { elegir(id); listo(); } else volver(); }) }),
    editando ? null : el('button', { type: 'button', className: 'enlace suave', textContent: t('editar'), onclick: () => etiquetas(vale, elegir, true, atras) })], null, 'listo', atras);
}
function editor(e, volver) {
  let color = e?.color ?? D.etiquetas.length % COLORES.length;
  const nombre = el('input', { type: 'text', value: e?.nombre || '', maxLength: 24, enterKeyHint: 'done', autocomplete: 'off' });
  const colores = el('div', { className: 'colores', role: 'group', 'aria-label': t('color') }, ...COLORES.map((c, i) => { const b = el('button', { type: 'button', 'aria-label': `${t('color')} ${i + 1}`, 'aria-pressed': i === color, onclick: () => { color = i; [...colores.children].forEach((x, j) => x.setAttribute('aria-pressed', j === i)); } }); b.style.background = c; return b; }));
  const guardar = extra => { const n = nombre.value.trim(); if (!n) return nombre.focus(); const id = e?.id || 'e' + Date.now().toString(36); guardarEtiqueta({ id, archivada: false, ...e, nombre: n, color, ...extra }); volver(id); };
  const ultima = e && !e.archivada && D.etiquetas.filter(x => !x.archivada).length < 2;
  nombre.onkeydown = k => { if (k.key === 'Enter') { k.preventDefault(); guardar(); } };
  abrir(e ? t('editar') : t('nueva'), [el('div', { className: 'grupo' }, fila(t('nombre'), nombre), colores), el('button', { type: 'button', className: 'boton', textContent: t('guardar'), onclick: () => guardar() }),
    e && !ultima ? el('button', { type: 'button', className: 'enlace', textContent: t(e.archivada ? 'recuperar' : 'archivar'), onclick: () => guardar({ archivada: !e.archivada }) }) : null, e && !e.archivada && !ultima ? el('p', { className: 'suave', textContent: t('archivaDice') }) : null], null, 'cancelar');
  if (!e) nombre.focus();
}

export function sonido(cambio, sonando) { // con el reloj corriendo queda sonando; si no, se escucha mientras la hoja está abierta
  const a = D.ajustes;
  const ops = el('div', { className: 'grupo opciones' }), dibujar = () => ops.replaceChildren(...[null, ...S.FONDOS].map(k => k && !pago() && !LIBRES.includes(k) ? deLaCompleta(t(k), '', () => { cambio(); sonido(cambio, sonando); }) : el('button', { type: 'button', 'aria-pressed': k === sonidoDe(), onclick: () => { guardarAjustes({ sonido: k }); S.preparar(); S.fondo(k); dibujar(); ops.querySelector('[aria-pressed=true]').focus(); cambio(); } }, el('span', { textContent: t(k || 'silencio') }))));
  dibujar(); const vol = el('input', { type: 'range', min: 0, max: 100, value: a.volumen * 100, oninput: () => S.volumen(vol.value / 100), onchange: () => guardarAjustes({ volumen: vol.value / 100 }) });
  const llave = el('input', { type: 'checkbox', className: 'llave', checked: a.campana, onchange: () => { guardarAjustes({ campana: llave.checked }); if (llave.checked) { S.preparar(); S.campana(); } } });
  abrir(t('sonido'), [ops, el('div', { className: 'grupo' }, fila(t('volumen'), vol), fila(t('campana'), llave))], () => { probando.si = false; if (!sonando()) S.fondo(null); });
  probando.si = true;
}

const paraCampo = (ms, zona) => new Date(ms - zona * 60000).toISOString().slice(0, 16);
export function sesion(s, cambio, dia) { // corregir una que está, o cargar una a mano
  const nueva = !s, ahora = P.ahora(), zona = s?.zona ?? new Date(ahora).getTimezoneOffset();
  s = s || { v: 1, id: ahora.toString(36) + 'm', modo: 'mano', tramo: 'trabajo', inicio: dia && paraCampo(ahora, zona).slice(0, 10) !== dia ? Date.parse(dia + 'T09:00Z') + zona * 60000 : ahora - 25 * 60000, zona, objetivo: null, pausas: [], siestas: [], estado: 'completa', etiqueta: reloj().etiqueta, dur: 25 * 60000 };
  const cual = elegirEtiqueta(s.etiqueta);
  const empezo = el('input', { type: 'datetime-local', value: paraCampo(s.inicio, zona) }), dur = el('input', { type: 'number', inputMode: 'numeric', min: 1, max: 1440, value: Math.max(1, Math.round(s.dur / 60000)) });
  const guardar = () => {
    const n = Math.round(+dur.value), antes = paraCampo(s.inicio, zona) === empezo.value; if (!(n >= 1 && n <= 1440)) return nota(t('rango')); if (!empezo.value) return nota(t('faltaFecha'));
    const inicio = antes ? s.inicio : Date.parse(empezo.value + 'Z') + zona * 60000; // la hora se escribe en la del lugar donde se hizo
    const igual = n === Math.max(1, Math.round(s.dur / 60000)), d = igual ? s.dur : n * 60000; if (inicio + (igual && antes ? 0 : d) > ahora + 60000) return nota(t('futuro'));
    const cambiada = nueva || !igual || !antes; const nuevo = { ...s, inicio, dur: d, fin: cambiada ? inicio + d : s.fin, pausas: cambiada ? [] : s.pausas, etiqueta: cual.value, corregida: s.corregida || cambiada }; guardarSesion(nuevo); cambio(nuevo); cerrar();
  };
  abrir(t(nueva ? 'agregar' : 'sesion'), [el('div', { className: 'grupo' }, pago() ? fila(t('etiqueta'), cual) : null, fila(t('empezo'), empezo), fila(t('duracion'), dur)), el('button', { type: 'button', className: 'boton', textContent: t('guardar'), onclick: guardar }),
    nueva ? null : el('button', { type: 'button', className: 'enlace peligro', textContent: t('borrar'), onclick: () => { borrarSesion(s.id); cambio(); cerrar(); nota(t('borrada'), t('deshacer'), () => { guardarSesion(s); cambio(s); }); } })], null, 'cancelar');
}

export function olvidada(tiempoTexto, corregir) { // el reloj libre quedó corriendo horas
  abrir(t('olvidada'), [el('p', { textContent: t('olvidadaDice', { t: tiempoTexto }) }), el('button', { type: 'button', className: 'boton', textContent: t('corregir'), onclick: corregir }), el('button', { type: 'button', className: 'enlace', textContent: t('sigo'), onclick: cerrar })]);
}

export async function compartir(datos) { // la imagen se arma antes del toque: el iPhone solo abre el menú si la tiene lista
  const img = el('img', { className: 'muestra', alt: `${datos.tiempo} ${t('tarjeta')}` }), boton = el('button', { type: 'button', className: 'boton', disabled: true, textContent: t('mandar') }); let archivo, url, con = false, turno = 0;
  const armar = async () => { const yo = ++turno, b = await tarjeta({ ...datos, etiqueta: con ? datos.etiqueta : null }); if (yo !== turno) return; archivo = new File([b], t('imagen') + '.png', { type: 'image/png' }); URL.revokeObjectURL(url); img.src = url = URL.createObjectURL(b); boton.disabled = false; boton.textContent = t(P.puedeCompartir(archivo) ? 'mandar' : 'bajar'); };
  const llave = datos.etiqueta ? el('input', { type: 'checkbox', className: 'llave', onchange: () => { con = llave.checked; armar(); } }) : null; boton.onclick = async () => { if (await P.compartir(archivo)) cerrar(); };
  abrir(t('mandar'), [img, llave ? el('div', { className: 'grupo' }, fila(t('conEtiqueta'), llave)) : null, boton], () => URL.revokeObjectURL(url), 'cerrar'); await armar();
}

export async function mandar(frase, deHoy) { // la frase que se está viendo, para un amigo. El video se arma antes del toque, por la misma razón que la tarjeta
  let archivo, urls = []; const u = f => { const x = URL.createObjectURL(f); urls.push(x); return x; }, lugar = el('div', { className: 'muestra' }), boton = el('button', { type: 'button', className: 'boton', disabled: true, textContent: t('preparando') }); boton.onclick = async () => { if (await P.compartir(archivo)) cerrar(); };
  abrir(t(deHoy ? 'fraseDeHoy' : 'mandar'), [lugar, boton], () => urls.forEach(URL.revokeObjectURL), 'cerrar'); await new Promise(ok => setTimeout(ok, 60)); const r = await video(frase); archivo = r.archivo; const esVideo = archivo.type.startsWith('video'); if (!lugar.isConnected) return;
  lugar.replaceChildren(esVideo ? el('video', { src: u(archivo), poster: u(r.imagen), autoplay: true, loop: true, muted: true, playsInline: true, 'aria-label': frase }) : el('img', { src: u(archivo), alt: frase })); boton.disabled = false; boton.textContent = t(P.puedeCompartir(archivo) ? 'mandar' : esVideo ? 'bajarVideo' : 'bajar');
}
