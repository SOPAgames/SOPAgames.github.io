// Atajos para la página. Aparte de util.js, que carga las planillas: la página de la invitación usa estos y nada más.
export const $ = id => document.getElementById(id);
export function el(tag, props = {}, ...hijos) {
  const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) if (k.startsWith('aria') || k === 'role') e.setAttribute(k, v); else if (v !== undefined) e[k] = v;
  e.append(...hijos.filter(h => h !== null && h !== undefined)); return e;
}
