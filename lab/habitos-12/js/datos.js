// Lo que queda guardado: ajustes, los hábitos elegidos y las marcas, partidas por mes.
import * as P from './puente.js';
import { entre } from './cuentas.js';
export const HABITOS = ['leer', 'agua', 'caminar', 'ejercicio', 'meditar', 'madrugar', 'cama', 'estudiar', 'diario', 'estirar', 'hilo', 'agradecer', 'libre']; // los 12 y el libre; el nombre de cada uno está en la planilla, con "habito_" adelante
// Qué va gratis, aprobado por Roque el 29 de diciembre: tres hábitos con la app entera y la semana de "Cómo nos fue". El mes y el año, en la completa.
// FRASES_PAGAS son números de textos/personaje.csv. Las de marcar van todas gratis: hay de 3 a 5 por hábito, y con menos ya se repetirían en la primera semana
export const HABITOS_GRATIS = 3, FRASES_PAGAS = 'n7 n8 n9 n10 n11 n12 n13 n14 n15 n16 n17 n18 n19 n69 n71 n73 n74 n75 n91 n93 n95 n97 n99 n101 n103 n105 n107 n108 n110 n111 n112 n113'.split(' '), INTENTOS = HABITOS.filter(x => x !== 'libre'), DIAS_INTENTO = 3; // los intentos: las escenas que hay, y a los cuántos días cumplidos se ganan. En gratis se regala la primera que se gane, sea del hábito que sea (regalo, más abajo)
export const HORAS = { leer: '22:00', agua: '11:00', caminar: '08:00', ejercicio: '18:00', meditar: '08:30', madrugar: '06:30', cama: '09:00', estudiar: '17:00', diario: '21:30', estirar: '09:30', hilo: '22:30', agradecer: '21:00', libre: '20:00' }; // a qué hora arranca "Recordármelo" en cada uno, hasta que la persona la cambie
export const LLEVA = { leer: [43, 'sillon'], agua: [74, 'brinda'], caminar: [61, 'zapatillas'], ejercicio: [128, 'sillon'], meditar: [52, 'sillon'], madrugar: [512, 'sillon'], cama: [97, 'sillon'], estudiar: [230, 'sillon'], diario: [205, 'sillon'], estirar: [146, 'sillon'], hilo: [380, 'sillon'], agradecer: [88, 'palmea'], libre: [26, 'sillon'] }; // "Nahabit lleva N días...": con cuántos arranca en cada hábito, y qué hace mientras tanto. La excusa está en la planilla, con "lleva_" adelante
export const CIERRE = { intensa: 'sillon', tranquila: 'brinda', enCurso: 'palmea', iguales: 'sillon', nada: 'brinda', mes: 'palmea', anio: 'sillon' }; // "Cómo nos fue": qué hace él con cada frase de cierre. Están en la planilla, con "cierre_" adelante
const AJUSTES = { aspecto: 'dia', frases: true, empezo: null, visto: null, entro: false, pago: null, ofrecido: false, intentos: [], regalo: null, avisoOfrecido: false }; // pago: qué plan tiene; ofrecido: si ya vio la pantalla de pago; intentos: los que ya se ganaron; regalo: el primero de todos, que en gratis se ve entero y no cambia más; avisoOfrecido: si ya se le ofreció Recordármelo al marcar, que pasa una sola vez; entro: si ya abrió un hábito, y no hace falta explicarlo; empezo: el primer día; visto: el último día que se abrió
export const D = { ajustes: null, habitos: [], marcas: new Map(), falla: null };
export async function cargar() {
  D.ajustes = { ...AJUSTES, ...await P.leer('ajustes') }; D.ajustes.regalo ||= regaloDe(D.ajustes.intentos); D.habitos = await P.leer('habitos') || []; D.marcas = new Map();
  for (const k of (await P.claves('dias:')).sort()) for (const [d, m] of Object.entries(await P.leer(k) || {})) D.marcas.set(d, m);
}
// Quien viene de una prueba de antes, donde la gratis era siempre caminar: si ya la había visto, es la suya; si no, la primera que ganó
export const regaloDe = ganados => ganados.includes('caminar') ? 'caminar' : ganados[0] || null;
export const entera = id => pago() || !D.ajustes.regalo || D.ajustes.regalo === id; // si esa escena, ya ganada, se ve entera. Sin regalo todavía, es esta
export const anotarIntento = id => { if (!D.ajustes.intentos.includes(id)) guardarAjustes({ intentos: [...D.ajustes.intentos, id], regalo: D.ajustes.regalo || id }); }; // al verla por primera vez. También se anota si pagó: si después deja de pagar, le queda la primera
const escribir = (k, v) => P.guardar(k, v).then(ok => { if (!ok) D.falla?.(); });
export const guardarAjustes = c => { Object.assign(D.ajustes, c); return escribir('ajustes', D.ajustes); };
export const habito = id => D.habitos.find(h => h.id === id);
export const pago = () => !!D.ajustes.pago;
export const elegidos = () => HABITOS.map(habito).filter(h => h?.activo).slice(0, pago() ? undefined : HABITOS_GRATIS); // si deja de pagar, los que pasan del tope se esconden y no se borran
export const lleva = (id, dia) => LLEVA[id][0] + Math.max(0, entre(D.ajustes.empezo || dia, dia)); // cuántos días lleva Nahabit hasta ese día: sube uno por día
export const lleno = () => !pago() && elegidos().length >= HABITOS_GRATIS;
export function guardarHabito(id, c) { // sacar uno no borra lo que tenía marcado: si vuelve, vuelve con sus días
  let h = habito(id); if (!h) D.habitos.push(h = { id, dias: [1, 1, 1, 1, 1, 1, 1], activo: false, aviso: false, hora: HORAS[id] }); Object.assign(h, c); return escribir('habitos', D.habitos);
}
export function marcar(id, dia, v) { // v: 1 hecho, 0 salteado, null nada
  const m = { ...D.marcas.get(dia) }; if (v === null) delete m[id]; else m[id] = v; if (Object.keys(m).length) D.marcas.set(dia, m); else D.marcas.delete(dia);
  const mes = dia.slice(0, 7); return escribir('dias:' + mes, Object.fromEntries([...D.marcas].filter(([d]) => d.startsWith(mes))));
}
