// "Los intentos": Nahabit prueba un hábito que vos ya cumpliste tres días, no hace falta que seguidos. La escena sale sola al marcar el tercero, y queda adentro de ese hábito.
// Las de la completa, en gratis, muestran un cuadro quieto, y al tocarlo se abre el pago. Cuáles hay, cuáles van gratis y a los cuántos días se ganan está arriba de todo en datos.js.
import * as P from './puente.js';
import { D, guardarAjustes, pago, INTENTOS, INTENTOS_GRATIS, DIAS_INTENTO } from './datos.js';
import { $, el, t, codigo, nota } from './util.js';
import * as A from './acompanante.js';
import * as Asp from './aspecto.js';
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
export function tapa(id, hoy) { // adentro del hábito: un dibujito, para volver a verla. Antes de ganarla no se anuncia
  if (!INTENTOS.includes(id) || !(anotado(id) || ganado(id, hoy))) return null;
  return el('button', { type: 'button', className: 'grupo tapita', onclick: () => { anotar(id); mostrar(id); } }, el('img', { src: `arte/intento-${id}${Asp.esNoche() ? '-noche' : ''}.webp`, alt: '', width: 104, height: 78 }), el('span', { textContent: t('intentoTapa') }), el('i', { className: 'valor', 'aria-hidden': 'true' }));
}
$('intentoCerrar').setAttribute('aria-label', t('cerrar')); $('intentoCerrar').onclick = () => d.close();
d.addEventListener('close', () => { if (d.open) return; parar(); document.body.append($('nota')); A.mover(); });
