// Los textos salen de dos planillas, textos/interfaz.csv y textos/personaje.csv: una fila por texto y una columna por idioma.
// La traducción la hace Roque en la planilla. Una celda vacía sale en inglés.
export const IDIOMAS = ['en', 'es', 'ja', 'ko', 'de', 'zh-Hant', 'zh-Hans'];
export const NOMBRES = { en: 'English', es: 'Español', ja: '日本語', ko: '한국어', de: 'Deutsch', 'zh-Hant': '繁體中文', 'zh-Hans': '简体中文' };
export const estanTodos = (filas, cod) => filas.every(f => f[cod]?.trim());
export function cual(pedido) { // del idioma del teléfono al nuestro
  const p = pedido.toLowerCase(), c = p.startsWith('zh') ? /hant|tw|hk|mo/.test(p) ? 'zh-Hant' : 'zh-Hans' : p.slice(0, 2); return IDIOMAS.includes(c) ? c : 'en';
}
export function leerCSV(t) { // Excel y Google Sheets lo devuelven con coma, punto y coma o tabulador, y con o sin marca al principio
  t = t.replace(/^\ufeff/, ''); const sep = (/[,;\t]/.exec(t) || ',')[0], filas = []; let f = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x === '"') { if (t[i + 1] === '"') { c += x; i++; } else q = false; } else c += x; } else if (x === '"') q = true; else if (x === sep) { f.push(c); c = ''; } else if (x === '\n') { f.push(c.replace(/\r$/, '')); filas.push(f); f = []; c = ''; } else c += x; }
  if (c || f.length) { f.push(c); filas.push(f); }
  const [cab, ...r] = filas; return r.filter(x => x[0]?.trim()).map(x => Object.fromEntries(cab.map((k, i) => [k.trim(), x[i] ?? ''])));
}
export const enIdioma = (fila, cod) => fila[cod]?.trim() || fila.en;
