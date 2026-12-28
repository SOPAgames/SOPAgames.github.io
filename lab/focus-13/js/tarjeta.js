// La imagen para compartir: 1080 x 1350. PROVISORIA, igual que el personaje.
import { retrato } from './acompanante.js';
import { color } from './aspecto.js';
import { t } from './util.js';
import { alto as sumaDe, barras as aLapiz } from './barras.js';
export async function tarjeta({ tiempo, etiqueta, cuando, barras, pose }) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), W = c.width = 1080, H = c.height = 1350, letra = getComputedStyle(document.body).fontFamily;
  await Promise.all([tiempo, etiqueta, cuando, t('tarjeta'), t('app')].filter(Boolean).map(x => document.fonts.load(`99px ${letra}`, x))).catch(() => {});
  const alto = barras ? 560 : 720; x.drawImage(retrato(W / 3, H / 3, pose, 3, 30, alto / 3), 0, 0);
  const escribir = (s, y, n, color) => { x.font = `${n}px ${letra}`; while (x.measureText(s).width > W - 120 && n > 20) x.font = `${n -= 4}px ${letra}`; x.fillStyle = color; x.textAlign = 'center'; x.fillText(s, W / 2, y); };
  let y = alto + 250; const tinta = color('tinta'), suave = color('suave'); escribir(tiempo, y, 184, tinta); escribir(t('tarjeta'), y += 82, 60, tinta); if (etiqueta || cuando) escribir(etiqueta || cuando, y += 72, 50, suave);
  if (barras) x.drawImage(aLapiz(380, 72, barras, Math.max(...barras.map(sumaDe)), 28), 160, 1078, 760, 144);
  escribir(t('app'), 1290, 44, suave); return new Promise(ok => c.toBlob(ok, 'image/png'));
}
