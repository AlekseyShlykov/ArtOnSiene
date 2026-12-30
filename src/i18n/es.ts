import type { Strings } from './en';
const s = (n: number) => (n === 1 ? '' : 's');
export const es: Strings = {
  locale: 'es-ES',
  money: { plain: (x) => `${x}\u00a0dólares`, million: (x, v) => `${x}\u00a0${v === 1 ? 'millón' : 'millones'} de\u00a0dólares`, billion: null, to: ' – ' }, // en español, mil millones no son un billón
  date: { circa: (y) => `hacia ${y}`, mid: (d) => `mediados de la década de ${d}`, reworked: (y, then) => `${y}, retocado en ${then}` },
  title: 'Antes de ser obras maestras',
  opening: {
    narrative: 'A orillas del Sena, los vendedores ofrecen cuadros sin nombre ni precio. Elige los que recordará la historia.',
    begin: 'Empezar el viaje', resume: 'Continuar el viaje', restart: 'Empezar de nuevo',
    damaged: 'No se pudo leer tu partida guardada, así que empezará una nueva.',
    confirmTitle: '¿Empezar de nuevo?', confirmBody: (n) => (n === 1 ? 'Se sustituirá el cuadro que has reunido.' : n ? `Se sustituirán los ${n} cuadros que has reunido.` : 'Se sustituirá tu viaje actual.'),
    confirmYes: 'Empezar de nuevo', confirmNo: 'Conservar mi viaje',
  },
  intro: { place: (year) => `Quai de Montebello, ${year}`, walk: 'Empezar el paseo' },
  hud: { choice: (n, of) => `${n} de ${of}`, progress: (n, of) => `Elección ${n} de ${of}`, collection: (n) => `Colección\u00a0(${n})`, sound: 'Sonido', soundOn: 'Activar el sonido', soundOff: 'Quitar el sonido', settings: 'Ajustes' },
  choose: { question: '¿Qué cuadro resistirá el paso del tiempo?', painting: (n, of) => `Cuadro ${n} de ${of}`, selected: (n) => `Cuadro ${n} seleccionado`, look: 'Ver de cerca', take: 'Me lo llevo' },
  inspect: { zoomIn: 'Ampliar', zoomOut: 'Reducir', fit: 'Ver entero', previous: 'Anterior', next: 'Siguiente', close: 'Volver a los cuadros', closeCollection: 'Volver a tu colección', help: 'Para ampliar, usa la rueda, separa los dedos, toca dos veces o pulsa más o menos. Para mover el cuadro, arrástralo o usa las flechas. Desliza el dedo para ver otro cuadro.', loading: 'Cargando la imagen detallada' },
  image: { failed: 'Este cuadro no se ha cargado.', retry: 'Reintentar' },
  reveal: { found: 'Has reconocido una obra maestra.', other: 'La historia eligió otro cuadro.', added: 'El cuadro se ha añadido a tu colección.', yours: 'Tu cuadro', history: 'La elección de la historia', both: 'Tu cuadro y la elección de la historia', rest: 'También en el puesto', onward: 'Seguir junto al Sena', chapterEnd: 'Siguiente época', finish: 'Ver tu colección', source: 'Ver en el museo' },
  summary: { score: (n, of) => `${n} de ${of} reconocido${s(n)} por la historia`, onward: (year) => `Seguir hasta ${year}` },
  results: {
    title: 'Tu colección', recognized: 'reconocidos por la historia', chance: (n) => `Al azar habrías acertado unos\u00a0${n}.`,
    value: 'Valor estimado', coverage: (n, of) => (n === of ? `Según los ${of} cuadros` : `Según ${n} de tus ${of} cuadros`), noValue: 'No hay datos de mercado suficientes para estimar un total.', valueInfo: 'Sobre esta estimación',
    valueNote: 'Es una estimación hipotética y educativa, basada en resultados de subastas disponibles y en obras comparables. Es posible que los cuadros de los museos nunca lleguen al mercado. Estas cifras no son una tasación profesional.',
    best: 'Valor estimado más alto', artists: 'Artistas', often: 'Elegido más veces', eras: 'Por época', eraScore: (n, of) => `${n} de ${of}`,
    share: 'Compartir el resultado', again: 'Empezar de nuevo', credits: 'Créditos', reflection: 'La historia recuerda, el mercado pone precio y los museos conservan. Ninguno puede decidir qué cuadro significa más para ti.',
    titles: ['Observador curioso', 'Coleccionista independiente', 'Ojo experto', 'Cazador de obras maestras', 'Coleccionista visionario'],
  },
  share: {
    title: 'Compartir el resultado', portrait: 'Post', story: 'Historia', landscape: 'Ancho', picture: 'Enviar imagen', download: 'Descargar imagen', native: 'Compartir', link: 'Copiar enlace', text: 'Copiar texto', copied: 'Copiado', failed: 'No ha funcionado. Inténtalo de nuevo.', close: 'Cerrar', alt: 'Tu tarjeta de resultado',
    score: (n, of) => `${n} de ${of} obras maestras`, value: (v) => `Valor estimado de la colección: ${v}`, coverage: (n, of) => `según ${n} de ${of} cuadros`, invite: '¿Sabrías reconocer una obra maestra antes que el mundo?',
  },
  collection: {
    title: 'Tu colección', empty: 'Aquí colgará el primer cuadro que te lleves a casa.', recognised: 'Reconocido por la historia', close: 'Volver al paseo', look: 'Ver de cerca', unknownValue: 'Sin estimación fiable',
    show: 'Mostrar', all: 'Todos los cuadros', found: 'Reconocidos por la historia', others: 'Otros cuadros', sort: 'Ordenar por', order: 'Orden de elección', date: 'Fecha', artist: 'Artista', value: 'Valor estimado', none: 'Aquí no hay cuadros.',
  },
  settings: { title: 'Ajustes', language: 'Idioma', sound: 'Sonido', volume: 'Volumen', motion: 'Animación del paseo', motionSystem: 'Como en mi dispositivo', motionFull: 'Completa', motionReduced: 'Movimiento reducido', restart: 'Empezar de nuevo', credits: 'Créditos', close: 'Cerrar', analytics: 'Compartir estadísticas anónimas del juego', opening: 'Volver a la página de inicio' },
  consent: { text: '¿Puede este juego enviar estadísticas anónimas? No se recogen nombres, ubicaciones ni datos del dispositivo.', yes: 'Permitir', no: 'No, gracias' },
  privacy: { title: 'Privacidad', body: ['Tu viaje se guarda solo en este navegador.', 'El juego no recoge nombres, direcciones de correo, ubicaciones ni huellas digitales del dispositivo.'], none: 'Esta copia del juego no envía estadísticas.', remote: 'Esta copia del juego puede enviar estadísticas anónimas, pero solo si estás de acuerdo. Puedes cambiar tu respuesta en Ajustes.' },
  credits: {
    title: 'Créditos', by: 'Creado por', author: 'Alex Shlykov', site: 'https://buildtounderstand.dev/', siteName: 'buildtounderstand.dev',
    museums: 'Cuadros', count: (n) => `${n} cuadro${s(n)}`, policy: 'Uso de las imágenes', collection: 'Colección del museo', via: (r) => `Archivos de imagen: ${r}`, show: 'Mostrar todos los cuadros (revela las respuestas)',
    endorse: 'Los museos no han participado en la creación de este juego ni lo respaldan.',
    methodTitle: 'Sobre el juego',
    method: [
      'Todos los cuadros son reales. «Reconocido por la historia» se refiere a exposiciones, críticas o influencias documentadas, no a la calidad ni al precio.',
      'Los vendedores y sus ventas son ficticios. El muelle, el río y Notre-Dame siguen mapas e imágenes de la época; las personas, los árboles y los puestos son una interpretación.',
      'Los valores son estimaciones aproximadas a partir de resultados públicos de subastas, no tasaciones.',
      'El juego está traducido del inglés. Los títulos oficiales figuran en las páginas de los museos.',
    ],
    otherTitle: 'Otros créditos',
    other: ['Geometría del mapa: © colaboradores de OpenStreetMap, Open Database License.', 'Tipografía: PT Sans, de ParaType, SIL Open Font License.', 'Los escenarios y el sonido se crearon para este juego.'],
    close: 'Cerrar',
  },
  loading: 'Preparando la escena',
};
