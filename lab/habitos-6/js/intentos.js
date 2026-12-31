// "Los intentos": Nahabit prueba un hábito que vos ya cumpliste tres días, no hace falta que seguidos. La escena sale sola al marcar el tercero, y queda arriba de todo adentro de ese hábito.
// Las de la completa, en gratis, muestran un cuadro quieto, y al tocarlo se abre el pago. Cuáles hay, cuáles van gratis y a los cuántos días se ganan está arriba de todo en datos.js.
import * as P from './puente.js';
import { D, guardarAjustes, pago, lleva, LLEVA, INTENTOS, INTENTOS_GRATIS, DIAS_INTENTO } from './datos.js';
import { $, el, t, codigo, nota } from './util.js';
import * as A from './acompanante.js';
import * as C from './cuentas.js';
import * as Pro from './pro.js';
import { pasar, parar, ESCENAS } from './escena.js';
const d = $('intento'), nombre = id => t('habito_' + id), abierto = id => pago() || INTENTOS_GRATIS.includes(id), ganado = (id, hoy) => C.total(D.marcas, id, hoy) >= DIAS_INTENTO, anotado = id => D.ajustes.intentos.includes(id); // anotado: ya se vio una vez, y no se pierde aunque después se corrija un día
const anotar = id => { if (!anotado(id)) guardarAjustes({ intentos: [...D.ajustes.intentos, id] }); };
export function alCumplir(id, hoy) { // espera un poco, para que se vea la marca
  if (INTENTOS.includes(id) && !anotado(id)) setTimeout(() => {
    if (anotado(id) || !ganado(id, hoy) || document.querySelector('dialog[open]')) return; // si no sale ahora, sale la próxima vez que lo marque
    anotar(id); mostrar(id);
  }, 900);
}
export const mostrar = id => abierto(id) ? ver(id) : asomar(id);
function abrir(id, opciones) { d.setAttribute('aria-label', nombre(id)); d.showModal(); A.quieto(); pasar($('toma'), id, { pie: 132, ...opciones }); }
export function ver(id) {
  d.className = 'espera'; $('toma').onclick = null; abrir(id, { callado: !D.ajustes.frases, alFinal: () => d.classList.remove('espera') });
  $('intentoMandar').textContent = t('mandar'); $('intentoMandar').onclick = async () => { if (await P.compartirLink(`${P.LINK}${codigo}-${id}/`) === false) nota(t('copiado')); };
}
export function asomar(id) { // el cuadro quieto, que igual respira. Tocar en cualquier lado abre el pago, y si paga, la escena sale ahí mismo
  const f = () => { d.close(); Pro.ofrecer(() => { if (pago()) ver(id); }, 'llevaIntentos'); }; d.className = 'asoma'; abrir(id, { callado: true, quieta: ESCENAS[id].FOTO });
  $('intentoDice').textContent = t('intentoTambien', { h: nombre(id).toLowerCase() }); $('intentoMandar').textContent = t('intentoVer'); $('intentoMandar').onclick = $('toma').onclick = f;
}
// ---------- arriba de todo, adentro del hábito ----------
// Si la escena ya se ganó, pasa ahí mismo; en gratis, las de la completa van quietas y abren el pago. Si no, Nahabit en el sillón. Debajo, su excusa para ese hábito y Mandar
const AVION = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 4 3.5 10.6l6.4 2.6M20.5 4l-6 16-4.6-6.8M20.5 4 9.9 13.2"/></svg>'; let lugar = null;
export const queVa = (id, hoy) => !INTENTOS.includes(id) || !(anotado(id) || ganado(id, hoy)) ? 'sillon' : abierto(id) ? 'escena' : 'cuadro';
export const enElHabito = () => !!lugar?.classList.contains('escenario'); // él está en la hoja, y no en Hoy
export function sacar() { if (lugar) parar(lugar); lugar = null; A.mover(); }
export function cartel(id, nombreDe, hoy, rehacer) { // montar() va con la hoja ya abierta: antes no se sabe cuánto mide
  const que = queVa(id, hoy), n = lleva(id, hoy), sillon = que === 'sillon', cuadro = que === 'cuadro', aca = el('div', { className: sillon ? 'escenario' : 'toma' }), habla = D.ajustes.frases, pagar = () => Pro.ofrecer(() => { if (pago()) rehacer(); }, 'llevaIntentos');
  const manda = async () => { if (await P.compartirLink(P.LINK + codigo + (sillon ? `-lleva-${id}/?n=${n}` : `-${id}/`)) === false) nota(t('copiado')); }, boton = el('button', { type: 'button', className: cuadro ? 'enlace' : 'avion', onclick: cuadro ? pagar : manda });
  if (cuadro) boton.textContent = t('intentoVer'); else { boton.innerHTML = AVION; boton.append(el('span', { textContent: t('mandar') })); }
  const pasa = () => pasar(aca, id, { suelo: .9, pie: -26, arriba: cuadro ? 40 : 112, callado: cuadro || !habla, quieta: cuadro ? ESCENAS[id].FOTO : undefined }); if (!sillon) aca.onclick = cuadro ? pagar : pasa;
  const caja = el('div', { className: 'cartel con-' + que }, aca, cuadro ? el('p', { className: 'tambien', textContent: t('intentoTambien', { h: nombreDe.toLowerCase() }) }) : null, el('div', { className: 'excusa' }, el('p', { textContent: habla ? t('lleva_' + id, { n }).replace(/(\d) /, '$1\u00a0') : '' }), sillon && !habla ? null : boton));
  return { que, caja, montar: () => { if (lugar) parar(lugar); lugar = aca; if (sillon) { A.mudar(aca); A.mostrar(LLEVA[id][1], true); } else { anotar(id); A.quieto(); pasa(); } } };
}
$('intentoCerrar').setAttribute('aria-label', t('cerrar')); $('intentoCerrar').onclick = () => d.close();
d.addEventListener('close', () => { if (d.open) return; parar(); document.body.append($('nota')); A.mover(); });
