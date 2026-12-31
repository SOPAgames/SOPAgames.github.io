import { $, el } from './dom.js';
export { $, el };
import { cual, leerCSV, enIdioma, estanTodos, IDIOMAS } from './idiomas.js';
import { idioma, delTelefono, zona, largo } from './puente.js';
import { D } from './datos.js';
const filas = leerCSV(await (await fetch('textos/interfaz.csv')).text()), completos = IDIOMAS.filter(i => estanTodos(filas, i)), pedido = cual(idioma());
export const hayIdiomas = completos, codigo = completos.includes(pedido) ? pedido : completos.includes('en') ? 'en' : 'es', T = Object.fromEntries(filas.map(f => [f.id, enIdioma(f, codigo)]));
export const t = (k, v) => { const x = T[k].replace(/\{(\w+)\}/g, (_, x) => v[x]); return largo ? x + ' ' + x.slice(0, Math.max(3, x.length * .45)) : x; };

// ---------- el lugar: de ahí salen la moneda y cómo se escriben los números. El iPhone en español de Latinoamérica dice "es-419", sin país: entonces se mira la zona horaria ----------
const ZONAS = { Montevideo: 'UY', Buenos_Aires: 'AR', Argentina: 'AR', Santiago: 'CL', Bogota: 'CO', Lima: 'PE', Mexico_City: 'MX', Monterrey: 'MX', Tijuana: 'MX', Cancun: 'MX', Asuncion: 'PY', La_Paz: 'BO', Guayaquil: 'EC', Caracas: 'VE', Panama: 'PA', Costa_Rica: 'CR', Guatemala: 'GT', Santo_Domingo: 'DO', Sao_Paulo: 'BR', Madrid: 'ES', London: 'GB', New_York: 'US', Chicago: 'US', Denver: 'US', Los_Angeles: 'US' };
const region = (() => { let r; try { r = new Intl.Locale(delTelefono()).region; } catch { /* sin país */ } if (/^[A-Z]{2}$/.test(r || '')) return r; const z = zona(); return Object.entries(ZONAS).find(([k]) => z.includes(k))?.[1]; })();
const LOCAL = region ? `${codigo}-${region}` : codigo;
const PAISES = { USD: 'US EC SV PA PR', EUR: 'ES DE FR IT PT NL BE AT IE FI GR SK SI EE LV LT LU MT CY HR', GBP: 'GB', UYU: 'UY', ARS: 'AR', BRL: 'BR', CLP: 'CL', COP: 'CO', PEN: 'PE', MXN: 'MX', PYG: 'PY', BOB: 'BO', VES: 'VE', CRC: 'CR', GTQ: 'GT', HNL: 'HN', NIO: 'NI', DOP: 'DO', CAD: 'CA', AUD: 'AU', NZD: 'NZ', CHF: 'CH LI', JPY: 'JP', KRW: 'KR', CNY: 'CN', TWD: 'TW', HKD: 'HK', SGD: 'SG', INR: 'IN', SEK: 'SE', NOK: 'NO', DKK: 'DK', PLN: 'PL', CZK: 'CZ', HUF: 'HU', RON: 'RO', TRY: 'TR', ILS: 'IL', ZAR: 'ZA', AED: 'AE', THB: 'TH', IDR: 'ID', MYR: 'MY', PHP: 'PH', VND: 'VN' };
export const MONEDAS = Object.keys(PAISES), delLugar = MONEDAS.find(m => PAISES[m].split(' ').includes(region)) || 'USD';
export const moneda = () => D.ajustes.moneda || delLugar;
export const nombreMoneda = m => { try { const n = new Intl.DisplayNames(LOCAL, { type: 'currency' }).of(m); return n[0].toUpperCase() + n.slice(1); } catch { return m; } };
export const decimales = () => new Intl.NumberFormat('en', { style: 'currency', currency: moneda() }).resolvedOptions().maximumFractionDigits ? 2 : 0;
export const coma = (() => { try { return new Intl.NumberFormat(LOCAL).formatToParts(1.5).find(p => p.type === 'decimal').value; } catch { return '.'; } })();
const formato = (n, c) => new Intl.NumberFormat(LOCAL, { style: 'currency', currency: moneda(), currencyDisplay: 'narrowSymbol', minimumFractionDigits: c, maximumFractionDigits: c }).format(n);
export const plata = n => formato(n / 100, decimales() && n % 100 ? 2 : 0); // de centésimos a "$ 1.250" o "$ 12,50": sin decimales de más
export const escrita = x => { const [e, d] = x.split('.'); const s = formato(+e || 0, 0); return d === undefined ? s : s.replace(/(\d)(?=\D*$)/, `$1${coma}${d}`); }; // lo que se va tecleando, con su coma a medio poner
export const dolares = n => new Intl.NumberFormat(LOCAL, { style: 'currency', currency: 'USD', currencyDisplay: 'code' }).format(n); // los precios de la versión completa

export const semanaEmpieza = (() => { try { const l = new Intl.Locale(LOCAL); return (l.getWeekInfo?.() || l.weekInfo).firstDay % 7; } catch { return codigo === 'es' || codigo === 'de' ? 1 : 0; } })(); // 0 es domingo
export const fecha = (d, o) => new Intl.DateTimeFormat(LOCAL, { timeZone: 'UTC', ...o }).format(d instanceof Date ? d : new Date(d + 'T00:00:00Z'));
export const corta = d => fecha(d, { day: 'numeric', month: 'short' }).replace(/\.$/, ''), nombreMes = (m, conAnio) => { const x = fecha(m + '-01', conAnio ? { month: 'long', year: 'numeric' } : { month: 'long' }); return x[0].toUpperCase() + x.slice(1); };
// El marco de foco es para quien usa teclado. Con el dedo no va: al abrir una hoja, el navegador enfoca su primer botón y lo dejaba enmarcado.
addEventListener('keydown', e => { if (e.key === 'Tab' || e.key.startsWith('Arrow')) document.documentElement.dataset.teclado = ''; }, true);
addEventListener('pointerdown', () => { delete document.documentElement.dataset.teclado; }, true);
let espera; export const sinNota = () => { $('nota').hidden = true; };
export function nota(texto, boton, f) { // un aviso corto abajo, con o sin botón
  const n = $('nota'); n.firstElementChild.textContent = texto; const b = n.lastElementChild; b.textContent = boton || ''; b.onclick = () => { n.hidden = true; f(); };
  ([...document.querySelectorAll('dialog[open]')].at(-1) || document.body).append(n); n.hidden = false; clearTimeout(espera); espera = setTimeout(() => { n.hidden = true; }, boton ? 6000 : 3500);
}
