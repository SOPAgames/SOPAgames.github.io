// "Los intentos": él prueba un hábito que vos ya cumpliste tres días, no hace falta que seguidos. La escena sale sola al ganarla, y queda en "Cómo nos fue".
// Cuáles hay, cuáles van gratis y a los cuántos días se ganan está arriba de todo en datos.js.
import * as P from './puente.js';
import { D, guardarAjustes, pago, INTENTOS, INTENTOS_GRATIS, DIAS_INTENTO } from './datos.js';
import { $, el, t, codigo, nota } from './util.js';
import * as A from './acompanante.js';
import * as C from './cuentas.js';
import * as Pro from './pro.js';
import { pasar, parar } from './escena.js';
const d = $('intento'), nombre = id => t('habito_' + id), abierto = id => pago() || INTENTOS_GRATIS.includes(id), van = (id, hoy) => Math.min(DIAS_INTENTO, C.racha(D.marcas, id, hoy)), anotado = id => D.ajustes.intentos.includes(id); // anotado: se ganó una vez, y no se pierde aunque después se corrija un día
export function alCumplir(id, hoy) { // espera un poco, para que se vea la marca
  if (INTENTOS.includes(id) && !anotado(id)) setTimeout(() => {
    if (anotado(id) || van(id, hoy) < DIAS_INTENTO || document.querySelector('dialog[open]')) return; // si no sale ahora, sale la próxima vez que lo marque
    guardarAjustes({ intentos: [...D.ajustes.intentos, id] }); if (abierto(id)) ver(id); else nota(t('intentoGanado', { h: nombre(id).toLowerCase() }));
  }, 900);
}
export function ver(id) {
  d.classList.add('espera'); d.setAttribute('aria-label', nombre(id)); d.showModal(); A.quieto(); pasar($('toma'), id, { pie: 132, callado: !D.ajustes.frases, alFinal: () => d.classList.remove('espera') });
  $('intentoMandar').textContent = t('mandar'); $('intentoMandar').onclick = async () => { if (await P.compartirLink(`${P.LINK}${codigo}-${id}/`) === false) nota(t('copiado')); };
}
export function lista(hoy) { // en "Cómo nos fue". Lo de la completa se ve igual que lo demás, y al tocarlo abre la pantalla de pago
  const fila = id => { const si = anotado(id) || van(id, hoy) >= DIAS_INTENTO, dice = si ? t('intentoVer') : t('intentoVa', { n: van(id, hoy), m: DIAS_INTENTO }), toca = !abierto(id) ? () => Pro.ofrecer(() => { if (pago() && si) ver(id); }, 'llevaIntentos') : si ? () => ver(id) : null;
    return el('li', {}, el(toca ? 'button' : 'div', toca ? { type: 'button', className: 'fila', onclick: toca } : { className: 'fila' }, el('span', { textContent: nombre(id) }), el('span', { className: toca ? 'valor' : 'suave', textContent: dice }))); };
  $('intentos').replaceChildren(el('h3', { textContent: t('intentos') }), el('p', { textContent: t('intentosComo', { n: DIAS_INTENTO }) }), el('ul', { className: 'grupo' }, ...INTENTOS.map(fila)));
}
$('intentoCerrar').setAttribute('aria-label', t('cerrar')); $('intentoCerrar').onclick = () => d.close();
d.addEventListener('close', () => { parar(); document.body.append($('nota')); A.mover(); });
