// El monto en grande y su teclado de números. Es propio porque el del iPhone tarda en subir y tapa media pantalla: así los números quedan siempre abajo, al alcance del pulgar.
import { el, t, escrita, plata, decimales, coma } from './util.js';
export function monto(inicial, cambio = () => {}) { // devuelve { numero, teclas, valor(), falta() }
  let x = inicial ? String(inicial / 100) : '', virgen = !!inicial; const dec = decimales(); // virgen: al corregir, la primera tecla empieza de nuevo
  const valor = () => Math.round((+x || 0) * 100), numero = el('output', { className: 'monto', 'aria-live': 'polite' });
  const ver = () => { const s = virgen ? plata(inicial) : escrita(x); numero.textContent = s; numero.classList.toggle('vacio', !valor()); numero.dataset.largo = s.length > 13 ? 3 : s.length > 9 ? 2 : 1; };
  const toca = k => {
    if (k === 'borra') x = x.slice(0, -1); else { if (virgen) x = ''; const [e, d] = x.split('.'); if (k === '.') { if (d === undefined) x = (e || '0') + '.'; } else if (d !== undefined ? d.length + k.length <= 2 : e.length + k.length <= 10) x = x === '0' ? (k === '00' ? '0' : k) : x === '' && k === '00' ? '' : x + k; }
    virgen = false; ver(); cambio(valor());
  };
  const tecla = (k, cara = k, aria) => { const b = el('button', { type: 'button', className: 'tecla', onclick: () => toca(k) }, cara); if (aria) b.setAttribute('aria-label', aria); return b; }, flecha = el('i'); flecha.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.6c4-.3 7.7-.3 11.6 0 .4 4.3.4 8.5 0 12.8-3.9.3-7.7.3-11.6 0L3 12.1ZM11.8 9.4l4.9 5.1M16.8 9.3l-5.1 5.3"/></svg>';
  const teclas = el('div', { className: 'teclas' }, ...'123456789'.split('').map(k => tecla(k)), dec ? tecla('.', coma, t('coma')) : tecla('00'), tecla('0'), tecla('borra', flecha, t('borraTecla')));
  const fisico = e => { if (!teclas.isConnected) return removeEventListener('keydown', fisico); if (e.target.matches?.('input, select') || e.metaKey || e.ctrlKey) return; if (/^\d$/.test(e.key)) toca(e.key); else if ((e.key === ',' || e.key === '.') && dec) toca('.'); else if (e.key === 'Backspace') toca('borra'); };
  addEventListener('keydown', fisico); ver();
  return { numero, teclas, valor, falta() { numero.classList.remove('falta'); numero.offsetWidth; numero.classList.add('falta'); } };
}
