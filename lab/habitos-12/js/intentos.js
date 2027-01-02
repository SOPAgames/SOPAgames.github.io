// "Los intentos": Nahabit prueba un hábito que vos ya cumpliste tres días, no hace falta que seguidos. La escena sale sola al marcar el tercero, y queda arriba de todo adentro de ese hábito.
// En gratis se ve entera la primera que se gane, sea del hábito que sea, y queda para siempre; las demás muestran un cuadro quieto, y al tocarlo se abre el pago. Cuáles hay, a los cuántos días se ganan y cuál es el regalo está en datos.js.
import * as P from './puente.js';
import { D, pago, lleva, entera, anotarIntento as anotar, INTENTOS, DIAS_INTENTO } from './datos.js';
import { $, el, t, codigo } from './util.js';
import * as A from './acompanante.js';
import * as N from './nube.js';
import * as F from './frases.js';
import * as C from './cuentas.js';
import * as Pro from './pro.js';
import { pasar, parar, ESCENAS } from './escena.js';
import { boton, abajoDe } from './mandar.js';
import { segun } from './cortos.js';
const d = $('intento'), linkDe = id => `${P.LINK}${codigo}-${id}/`, nombre = id => t('habito_' + id), ganado = (id, hoy) => C.total(D.marcas, id, hoy) >= DIAS_INTENTO, anotado = id => D.ajustes.intentos.includes(id); // anotado: ya se vio una vez, y no se pierde aunque después se corrija un día
export const viene = (id, hoy) => INTENTOS.includes(id) && !anotado(id) && ganado(id, hoy); // si al marcarlo hoy sale la escena
export function alCumplir(id, hoy) { // espera un poco, para que se vea la marca
  if (INTENTOS.includes(id) && !anotado(id)) setTimeout(() => {
    if (anotado(id) || !ganado(id, hoy) || document.querySelector('dialog[open]') || A.haciendo('m-trofeo')) return; // si no sale ahora, sale la próxima vez que lo marque
    anotar(id); if (entera(id)) ver(id, !pago()); else asomar(id);
  }, 900);
}
function abrir(id, opciones) { d.setAttribute('aria-label', nombre(id)); d.showModal(); A.quieto(); pasar($('toma'), id, { pie: 132, ...opciones }); }
export function ver(id, regalo) { // regalo: la primera vez que se ve, en gratis. Cuando termina sale, abajo, la línea que lo dice
  const r = $('intentoRegalo'); r.textContent = regalo && D.ajustes.frases ? t('intentoRegalo') : ''; r.className = ''; d.className = ''; $('toma').onclick = null; abrir(id, { callado: !D.ajustes.frases, boton: boton(() => linkDe(id)), pie: r.textContent ? 72 : 40, suelo: .76, alFinal: () => { r.className = 'esta'; } });
}
export function asomar(id) { // el cuadro quieto, que igual respira. Tocar en cualquier lado abre el pago, y si paga, la escena sale ahí mismo
  const f = () => { d.close(); Pro.ofrecer(() => { if (pago()) ver(id); }, 'llevaIntentos'); }; d.className = 'asoma'; abrir(id, { callado: true, quieta: ESCENAS[id].FOTO, libre: $('intentoDice') });
  $('intentoDice').textContent = t('intentoTambien', { h: nombre(id).toLowerCase() }); $('intentoMandar').textContent = t('intentoVer'); $('intentoMandar').onclick = $('toma').onclick = f;
}
// ---------- arriba de todo, adentro del hábito ----------
// Si la escena ya se ganó, pasa ahí mismo; en gratis, las que no son el regalo van quietas y abren el pago. Si no, Nahabit con una frase sobre ese hábito. Mandar, abajo de la nube; y más abajo, a todo el ancho, su excusa
let lugar = null;
export const queVa = (id, hoy) => !INTENTOS.includes(id) || !(anotado(id) || ganado(id, hoy)) ? 'sillon' : entera(id) ? 'escena' : 'cuadro';
export const enElHabito = () => !!lugar?.classList.contains('escenario'); // él está en la hoja, y no en Hoy
export function sacar() { if (lugar) parar(lugar); lugar = null; A.mover(); }
export function cartel(h, nombreDe, hoy, rehacer) { // montar() va con la hoja ya abierta: antes no se sabe cuánto mide
  const id = h.id, que = queVa(id, hoy), sillon = que === 'sillon', cuadro = que === 'cuadro', aca = el('div', { className: sillon ? 'escenario' : 'toma' }), nube = el('p', { className: '' }), habla = D.ajustes.frases, pagar = () => Pro.ofrecer(() => { if (pago()) rehacer(); }, 'llevaIntentos');
  const pasa = () => pasar(aca, id, { suelo: .9, pie: -26, arriba: cuadro ? caja.querySelector('.tambien').offsetHeight + 10 : 112, callado: cuadro || !habla, quieta: cuadro ? ESCENAS[id].FOTO : undefined, libre: caja.querySelector('.tambien'), boton: boton(() => linkDe(id)) }); if (!sillon) aca.onclick = cuadro ? pagar : pasa;
  const alDia = otra => { if (!sillon) return; const f = F.delHabito(id, C.marca(D.marcas, id, hoy) === 1, hoy); A.mostrar(segun(f.gesto), true, otra); N.decir(habla ? f.texto : ''); abajoDe(nube, () => P.LINK + F.link(f)); }; // se vuelve a mirar al corregir un día
  const caja = el('div', { className: 'cartel con-' + que }, sillon ? nube : null, aca, cuadro ? el('div', { className: 'tambien' }, el('p', { textContent: t('intentoTambien', { h: nombreDe.toLowerCase() }) }), el('button', { type: 'button', className: 'enlace', textContent: t('intentoVer'), onclick: pagar })) : null), excusa = habla ? el('p', { className: 'excusa', textContent: t('lleva_' + id, { n: lleva(id, hoy) }).replace(/(\d) /, '$1\u00a0') }) : null;
  const regalo = que === 'escena' && !anotado(id) && !pago() && habla ? el('p', { className: 'suave regalo', textContent: t('intentoRegalo') }) : null; // ganada corrigiendo un día: se ve por primera vez acá
  return { que, caja, regalo, excusa, alDia, montar: () => { if (lugar) parar(lugar); lugar = aca; if (sillon) { A.mudar(aca); N.lugar(nube); alDia(true); } else { anotar(id); A.quieto(); pasa(); } } };
}
$('intentoCerrar').setAttribute('aria-label', t('cerrar')); $('intentoCerrar').onclick = () => d.close();
d.addEventListener('close', () => { if (d.open) return; parar(); document.body.append($('nota')); A.mover(); });
