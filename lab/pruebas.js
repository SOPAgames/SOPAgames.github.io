/* La lista de pruebas. Regla: cada versión nueva va en su propia carpeta y se agrega acá.
   Nunca se reemplaza ni se borra una anterior. */
const PRUEBAS = [
  { id: 'nomoni-4', serie: 'nomoni', nombre: 'Nomoni 4', fecha: '31 de diciembre, 13:15', nota: 'Al tomar café, la taza llega a la boca. Cómo nos fue se manda como un link: una página con él animado y las barras del mes, sin montos. Lo que se manda lleva el lugar del App Store. Para verla llena: Prueba, Llenar cuatro meses de ejemplo.' },
  { id: 'nahabit-reacciones-1', serie: 'habitos', nombre: 'Nahabit: las reacciones', fecha: '31 de diciembre, 12:58', nota: 'Lo que hace Nahabit cuando marcás cada hábito: once reacciones cortas, de día y de noche. Tocá una para verla y otra vez para repetirla. Todavía no están en la app.' },
  { id: 'nomoni-3', serie: 'nomoni', nombre: 'Nomoni 3', fecha: '31 de diciembre, 3:19', nota: 'Con el carrito lleno, nada lo tapa a él. El enano va a la derecha, apoyado y medio rotado, y de la armadura queda solo el casco con la pluma. Para ver llenarse el carrito: Prueba, Pasar diez días.' },
  { id: 'habitos-7', serie: 'habitos', nombre: 'Nahabit 7', fecha: '31 de diciembre, 3:08', nota: 'Mandar va siempre debajo de la nube, y todos los hábitos tienen una. Cómo nos fue queda con un solo recuadro, y la semana se manda con sus palitos. Al arrancar ya no salta: en Prueba, Pantalla de apertura.' },
  { id: 'focus-22', serie: 'app', nombre: 'Napodoro 22', fecha: '31 de diciembre, 3:08', nota: 'La tormenta, rehecha: solo lluvia y truenos, que ahora se escuchan bastante más que la lluvia, con el crujido del rayo antes de cada uno. Y el mango de la regadera ya no se sale.' },
  { id: 'habitos-6', serie: 'habitos', nombre: 'Nahabit 6', fecha: '31 de diciembre, 1:30', nota: 'Al abrir un hábito, Nahabit va arriba de todo: con su escena, si ya la ganaste, o en el sillón con una excusa distinta para cada uno. Mandar abre una página con el lugar del App Store. En el brindis, la taza va por delante de la mano.' },
  { id: 'nomoni-2', serie: 'nomoni', nombre: 'Nomoni 2', fecha: '31 de diciembre, 1:12', nota: 'Deja el sillón y sale con el carrito, que se llena con los días del mes. Pagado, pendiente y te quedaría llevan color, y siempre va primero lo que entra. Para ver llenarse el carrito: Prueba, Pasar diez días.' },
  { id: 'focus-21', serie: 'app', nombre: 'Napodoro 21', fecha: '31 de diciembre, 1:04', nota: 'La tormenta suma un poco de viento, por debajo de la lluvia. En los ajustes del Pomodoro, ahora dice Descanso largo cada.' },
  { id: 'focus-20', serie: 'app', nombre: 'Napodoro 20', fecha: '30 de diciembre, 21:18', nota: 'Lluvia, olas y viento rehechos, y una tormenta con truenos. El pop up sale por segunda vez al despertarlo del primer sueño: en Prueba, Primer sueño. En los ajustes del Pomodoro, los dos últimos cambian de lugar.' },
  { id: 'habitos-5', serie: 'habitos', nombre: 'Nahabit 5', fecha: '30 de diciembre, 20:29', nota: 'La lista con círculo, días en total y Hoy no, sin arrastrar. Adentro de cada hábito, las rachas, el calendario con Editar, Recordármelo y su intento. Cómo nos fue entra en una pantalla. En Prueba: Marcar el tercer día, y Abrir un hábito con historia.' },
  { id: 'nomoni-1', serie: 'nomoni', nombre: 'Nomoni 1', fecha: '30 de diciembre, 3:05', nota: 'La primera: anotás un gasto con el monto y la categoría, tildás los fijos y ves cuánto te queda. Con 66 frases, en español e inglés. Para verla llena: Prueba, Llenar cuatro meses de ejemplo.' },
  { id: 'habitos-4', serie: 'habitos', nombre: 'Nahabit 4', fecha: '30 de diciembre, 2:50', nota: 'Con Los intentos adentro, que se ganan al cumplir tres días un hábito, y 113 frases nuevas. El pago se cierra con la X, y lo bloqueado va sin candado, para comparar con la 3. En Prueba: Él intenta caminar, y Recorrer las 113 frases.' },
  { id: 'nahabit-intento-2', serie: 'habitos', nombre: 'Los intentos: caminar, leer y meditar', fecha: '29 de diciembre, 3:15', nota: 'Tres escenas para elegir abajo, aparte de la app. La caminata sale más rápido que en la primera.' },
  { id: 'habitos-3', serie: 'habitos', nombre: 'Nahabit 3', fecha: '29 de diciembre, 2:25', nota: 'La pantalla Cómo nos fue: tu semana contra la de él, con una tarjeta para mandar. El mes y el año, en la completa. Para verla llena: Prueba, Llenar cuatro meses de ejemplo.' },
  { id: 'nahabit-intento-1', serie: 'habitos', nombre: 'Él intenta caminar', fecha: '29 de diciembre, 2:25', nota: 'Una sola escena, aparte de la app: sale decidido, llega al banco de la esquina y vuelve en taxi.' },
  { id: 'habitos-2', serie: 'habitos', nombre: 'Nahabit 2', fecha: '29 de diciembre, 1:30', nota: 'Con su nombre: la apertura, elegir los primeros tres hábitos y la pantalla de pago, simulada. Desde Prueba se cambia entre gratis y completa.' },
  { id: 'habitos-1', serie: 'habitos', nombre: 'App de hábitos 1', fecha: '29 de diciembre, 0:47', nota: 'La primera: marcás tus hábitos y él va a contramano, desde su sillón. Con las 16 frases, y la cama, el sillón y el café animados.' },
  { id: 'fondos-1', serie: 'fondos', nombre: 'Tres fondos para los sueños', fecha: '27 de diciembre, 1:57', nota: 'La misma bici con objetos sueltos, en una mancha de acuarela y adentro de la nubecita.' },
  { id: 'letras-1', serie: 'letras', nombre: 'Letras para comparar', fecha: '27 de diciembre, 0:00', nota: 'La pantalla del reloj con la letra actual y cuatro más dibujadas, también en alemán, japonés, coreano y chino.' },
  { id: 'focus-19', serie: 'app', nombre: 'Napodoro 19', fecha: '29 de diciembre, 12:00', nota: 'En siete idiomas: se suman japonés, coreano, alemán y los dos chinos, con letra manuscrita para cada uno. Se cambia en Opciones, Idioma.' },
  { id: 'focus-18', serie: 'app', nombre: 'Napodoro 18', fecha: '28 de diciembre, 19:45', nota: 'Todas las frases: 61 del día y 80 por momento, con dos para cada sueño. Y corregidos el libro, el pájaro, la hoja y el baile.' },
  { id: 'focus-17', serie: 'app', nombre: 'Napodoro 17', fecha: '28 de diciembre, 18:05', nota: 'La hoja de la lluvia rehecha, piernas cortas en la oveja y el trineo, y corregidos los fideos, el enojo, el pájaro, el baile y el libro.' },
  { id: 'focus-16', serie: 'app', nombre: 'Napodoro 16', fecha: '28 de diciembre, 17:35', nota: 'Once animaciones nuevas, para arrancar, terminar, descansar, pausar y cortar, y las frases corregidas. Trae también los siete sueños de la 15.' },
  { id: 'focus-15', serie: 'app', nombre: 'Napodoro 15', fecha: '28 de diciembre, 17:15', nota: 'Siete sueños nuevos: la cama que vuela, la oveja, el trencito, el trineo, el globo, el buceo y la lluvia. Con los tres de antes, ya son diez.' },
  { id: 'focus-14', serie: 'app', nombre: 'Napodoro 14', fecha: '28 de diciembre, 16:45', nota: 'Suena al tocar el botón y al despertarlo, tu tiempo se comparte con un link, y los fondos se distinguen más, de día y de noche.' },
  { id: 'focus-13', serie: 'app', nombre: 'Napodoro 13', fecha: '28 de diciembre, 15:20', nota: 'El sueño va en una nube grande, el fondo cambia de color según trabajás o descansás, la pausa no se cierra sola y Tu tiempo apila tus temas.' },
  { id: 'focus-12', serie: 'app', nombre: 'Napodoro 12', fecha: '28 de diciembre, 13:00', nota: 'Duerme abajo mientras sueña arriba, el descanso lo empezás vos, y la frase se manda como un link animado.' },
  { id: 'focus-11', serie: 'app', nombre: 'Napodoro 11', fecha: '28 de diciembre, 11:20', nota: 'Al terminar lo ves soñar a pantalla completa y lo despertás vos. Bosque y riego corregidos, y en gratis queda un sueño y el ruido blanco.' },
  { id: 'focus-10', serie: 'app', nombre: 'Napodoro 10', fecha: '28 de diciembre, 2:45', nota: 'Se acuesta en una almohada, al terminar va primero el sueño y después la frase, y se manda la frase que estás viendo.' },
  { id: 'focus-9', serie: 'app', nombre: 'Napodoro 9', fecha: '28 de diciembre, 2:10', nota: 'Con su nombre: bienvenida, pop up de suscripción, animaciones y frases que se turnan, y la frase del día en video para mandar.' },
  { id: 'focus-8', serie: 'app', nombre: 'Focus Pomodoro 8', fecha: '27 de diciembre, 2:30', nota: 'Los sueños avanzan de verdad, y el personaje se mueve aunque el teléfono pida reducir movimiento.' },
  { id: 'focus-7', serie: 'app', nombre: 'Focus Pomodoro 7', fecha: '27 de diciembre, 1:57', nota: 'Una animación por situación, frases en una nubecita, sueños en el descanso largo, bienvenida y un botón de prueba.' },
  { id: 'focus-6', serie: 'app', nombre: 'Focus Pomodoro 6', fecha: '27 de diciembre, 1:15', nota: 'Opciones, con idioma y modo noche. La cuenta atrás se elige en un desplegable, y el viento y la mariposa pasan más seguido.' },
  { id: 'focus-5', serie: 'app', nombre: 'Focus Pomodoro 5', fecha: '27 de diciembre, 0:52', nota: 'Letra Patrick Hand, un solo botón debajo de la hora, el final en grande y barras a lápiz.' },
  { id: 'focus-4', serie: 'app', nombre: 'Focus Pomodoro 4', fecha: '26 de diciembre, 23:50', nota: 'Igual a la 3, con el fondo siempre claro, aunque el teléfono esté en modo oscuro.' },
  { id: 'focus-3', serie: 'app', nombre: 'Focus Pomodoro 3', fecha: '26 de diciembre, 20:25', nota: 'El personaje no se frena, cada tanto pasa algo, y se desliza entre varios relojes guardados.' },
  { id: 'focus-2', serie: 'app', nombre: 'Focus Pomodoro 2', fecha: '26 de diciembre, 19:05', nota: 'Todo lo de la primera tanda: etiquetas, estadísticas, sonidos, tarjeta y el personaje que duerme. Aspecto y personaje provisorios.' },
  { id: 'focus-1', serie: 'app', nombre: 'Focus Pomodoro 1', fecha: '26 de diciembre, 18:54', nota: 'La primera que anduvo. La 2 la reemplaza.' },
  { id: 'personaje-3-acciones', corto: 'acciones', serie: 'acciones', nombre: 'Acciones, en tinta y color', fecha: '26 de diciembre, 18:55', nota: 'Camina en un bosque, anda en bici y se baña en el mar. De costado y en bucle.' },
  { id: 'personaje-2-tinta', corto: 'tinta', serie: 'personaje', nombre: 'Tinta y color', fecha: '26 de diciembre, 17:53', nota: 'Borde más negro, color aguado y cambios de pose por corte.' },
  { id: 'personaje-1-lapiz', corto: 'lápiz', serie: 'personaje', nombre: 'Lápiz', fecha: '26 de diciembre, 17:39', nota: 'Trazo gris con grano, rayado y poses que se transforman.' },
  { id: 'prueba', serie: 'pantalla', nombre: 'Primera pantalla', fecha: '26 de diciembre', nota: 'La prueba técnica con el bicho verde. No es del personaje.' }
];
/* En una prueba del personaje: "todas" vuelve a la lista, y a la derecha está la que sigue, con el mismo gesto y la misma vibración */
function enlacesDePruebas(id, estado, dibujar) {
  const serie = PRUEBAS.filter(p => p.serie === 'personaje'), otra = serie[(serie.findIndex(p => p.id === id) + 1) % serie.length]; // si no es de la serie, lleva a la primera
  const poner = (texto, etiqueta, lado, destino) => {
    const a = document.createElement('a'); a.href = destino(); a.setAttribute('aria-label', etiqueta);
    a.style.cssText = `position:fixed;top:env(safe-area-inset-top);${lado}:0;height:48px;z-index:2;touch-action:manipulation`;
    a.addEventListener('click', () => { a.href = destino(); }); document.body.append(a); dibujar(a, texto); return a;
  };
  poner('todas', 'Todas las pruebas', 'left', () => '../');
  if (otra && otra.id !== id) poner(otra.corto, 'Ver la versión ' + otra.nombre, 'right', () => '../' + otra.id + '/?' + new URLSearchParams(estado()));
}
