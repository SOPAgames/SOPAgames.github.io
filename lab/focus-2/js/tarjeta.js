// La imagen para compartir: 1080 x 1350. PROVISORIA, igual que el personaje.
import { retrato } from './acompanante.js';
import { t } from './util.js';
export async function tarjeta({ tiempo, etiqueta, cuando, barras, pose }) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), W = c.width = 1080, H = c.height = 1350, letra = 'ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
  const alto = barras ? 560 : 720; x.drawImage(retrato(W / 3, H / 3, pose, 3, [246, 241, 230], 30, alto / 3), 0, 0);
  const escribir = (s, y, n, peso, color) => { x.font = `${peso} ${n}px ${letra}`; while (x.measureText(s).width > W - 120 && n > 20) x.font = `${peso} ${n -= 4}px ${letra}`; x.fillStyle = color; x.textAlign = 'center'; x.fillText(s, W / 2, y); };
  let y = alto + 250; escribir(tiempo, y, 170, 700, '#1e1b1f'); escribir(t('tarjeta'), y += 78, 52, 500, '#1e1b1f'); if (etiqueta || cuando) escribir(etiqueta || cuando, y += 72, 44, 500, '#6a636c');
  if (barras) { const m = Math.max(...barras), a = barras.length, an = 760 / a, b = Math.min(56, an * .7), piso = 1215; x.fillStyle = '#4d63c4'; barras.forEach((n, i) => { const h = n / m * 130; if (h) { x.beginPath(); x.roundRect(160 + i * an + (an - b) / 2, piso - h, b, h, [Math.min(12, h, b / 2), Math.min(12, h, b / 2), 0, 0]); x.fill(); } }); x.fillStyle = '#d9d0bd'; x.fillRect(160, piso, 760, 3); }
  escribir(t('app'), 1290, 38, 600, '#6a636c'); return new Promise(ok => c.toBlob(ok, 'image/png'));
}
