// El texto del juego en español, con las mismas claves que en en-US.js. Español neutro, de tú, con palabras sencillas,
// como en Lettersphere. js/i18n.js explica cómo funciona.
//
// Al cambiar algo: deja igual las claves y cada {nombre}, y ejecuta `node tests/texts.mjs`. Los números deben ser los
// mismos que en inglés.
//
// Palabras del juego: deck = mazo, pile = montón, foundation = base, cell = celda, column = columna, suit = palo,
// run = escalera, hidden card = carta tapada, turn up = destapar, deal = partida, Daily Deal = Reto diario,
// Theme Shuffle = Temas al azar.
export default {
  // ---------------- en varios sitios ----------------
  'common.help': 'Ayuda',
  'common.close': 'Cerrar',
  'common.daily': 'Reto diario',

  // ---------------- el menú ----------------
  'menu.card': 'Dar la vuelta a la carta',
  'menu.play': 'Jugar',
  'menu.continue': 'Continuar',
  'menu.games': 'Juegos',
  'menu.dailyWon': '{date}, ganado',
  'menu.calendar': 'Calendario de retos diarios',
  'menu.shuffle': 'Temas al azar',
  'menu.themes': 'Temas',
  'menu.stats': 'Estadísticas',
  'menu.options': 'Opciones',
  'menu.moreGames': 'Más juegos en estos mundos',

  // ---------------- la mesa ----------------
  'bar.menu': 'Menú',
  'bar.new': 'Nueva partida',
  'bar.undo': 'Deshacer',
  'bar.hint': 'Pista',
  'bar.finish': 'Terminar',
  'bar.moves': { one: '{n} mov.', other: '{n} mov.' }, // (hay poco sitio)
  // para lectores de pantalla: las cartas y sus sitios, por palo: diamantes, corazones, picas y tréboles
  'table.board': 'Mesa de solitario',
  'table.deck': 'Mazo',
  'table.cell': 'Celda',
  'table.done': 'Cartas retiradas',
  'table.foundation.0': 'Base de diamantes',
  'table.foundation.1': 'Base de corazones',
  'table.foundation.2': 'Base de picas',
  'table.foundation.3': 'Base de tréboles',
  'card.0': '{rank} de diamantes',
  'card.1': '{rank} de corazones',
  'card.2': '{rank} de picas',
  'card.3': '{rank} de tréboles',
  'card.hidden': 'Carta tapada',

  // ---------------- mensajes cortos sobre la barra ----------------
  'say.shuffling': 'Barajando…',
  'say.thinking': 'Pensando…',
  'say.noMoves': 'No quedan movimientos',
  'say.lost': 'Ya no se puede ganar',
  'say.notSure': 'No es seguro que se pueda ganar',
  'say.noHelp': 'No quedan movimientos útiles',
  'say.noDaily': 'Ahora no se puede preparar el reto diario',
  'say.deckEmpty': 'No quedan cartas en el mazo',
  'say.fillColumns': 'Primero llena las columnas vacías',
  'say.pairFirst': 'Primero quita una pareja',
  'say.noGaps': 'No hay huecos que cerrar',
  'say.canMove': {
    one: 'Ahora solo se puede mover una carta',
    other: 'Ahora solo se pueden mover {n} cartas juntas',
  },
  'say.suit.0': 'Diamantes completos',
  'say.suit.1': 'Corazones completos',
  'say.suit.2': 'Picas completas',
  'say.suit.3': 'Tréboles completos',
  'say.runs': { one: 'Falta una escalera', other: 'Faltan {n} escaleras' },
  'say.peaks': { one: 'Queda un pico', other: 'Quedan {n} picos' },
  'say.columns': { one: 'Queda una columna', other: 'Quedan {n} columnas' },
  'say.shuffleOff': 'Temas al azar desactivado',
  'say.unlocked': 'Todos los temas están desbloqueados. ¡Gracias!',
  'say.noLanguage': 'Ahora no se puede cargar ese idioma',

  // ---------------- ventanas ----------------
  'new.title': 'Nueva partida',
  'new.loss': 'Esta partida contará como perdida.',
  'new.deal': 'Repartir cartas',
  'new.again': 'Repetir esta partida',
  'new.keep': 'Seguir jugando',
  // (una pista, cuando ya no es seguro que se pueda ganar)
  'back.looking': 'Buscando dónde aún podías ganar…',
  'back.found': {
    one: 'Hace un movimiento aún podías ganar.',
    other: 'Hace {n} movimientos aún podías ganar.',
  },
  'back.none': 'Antes tampoco se encontró una manera de ganar.',
  'back.go': { one: 'Deshacer un movimiento', other: 'Deshacer {n} movimientos' },
  'back.hint': 'Ver una pista de todos modos',
  'won.title': '¡Ganaste!',
  'won.daily': 'Reto diario.',
  'won.dailyOf': 'Reto diario del {date}.',
  'won.score': {
    one: '{points} puntos en {time} y {n} movimiento.',
    other: '{points} puntos en {time} y {n} movimientos.',
  },
  'won.count': { one: '{game}: {n} ganada de {played}.', other: '{game}: {n} ganadas de {played}.' },
  'won.watch': 'Ver las cartas',
  'daily.title': '¿Empezar el reto diario?',
  'daily.loss': 'Tu partida en curso contará como perdida.',
  'daily.start': 'Empezar el reto diario',
  'daily.keep': 'Seguir con mi partida',

  // ---------------- el calendario de los retos diarios ----------------
  'calendar.back': 'El mes anterior',
  'calendar.on': 'El mes siguiente',
  'calendar.row': { one: 'Un día seguido', other: '{n} días seguidos' },
  'calendar.most': 'Máximo: {n}',
  'calendar.noRow': 'Gana uno para empezar una racha',
  // (sobre el día elegido)
  'calendar.open': 'Sin ganar todavía',
  'calendar.won': 'Ganado con {points} puntos',
  'calendar.other': 'Ganado en {game}',
  'calendar.here': 'Ahora en la mesa',
  'calendar.done': 'Ganado', // (para lectores de pantalla)
  'calendar.again': 'Jugar otra vez',

  // ---------------- elegir un juego ----------------
  'games.help': 'Cómo jugar a {game}',
  'games.kinds': 'Tipos de {game}',
  'games.inProgress': 'En curso: {what}',
  'games.later': 'Desde la próxima partida: {what}',

  // ---------------- temas, estadísticas y opciones ----------------
  'themes.any': 'Elige uno por mí',
  'themes.favorites': 'Favoritos',
  'themes.favorite': 'Favorito',
  'themes.onlyFavorites': 'Solo estos, al azar',
  'themes.noFavorites': 'Toca el corazón de un tema que te encante y lo encontrarás aquí.',
  'themes.locked': 'Bloqueado',
  'themes.lockedFavorites': 'Los que están bloqueados no salen al azar hasta que los desbloquees.',
  'unlock.title': 'Todos los temas',
  'unlock.about': 'Elige cualquiera de los {n} bloqueados, y los que vengan',
  'unlock.theme': '{theme} es uno de los {n} temas bloqueados.',
  'unlock.themes': 'Hay {n} temas bloqueados, y cada uno tiene su propia baraja.',
  'unlock.text':
    'Una sola compra los desbloquea todos, y también los que vengan. Así puedes elegir el que quieras y quedarte en él todo el tiempo que te guste.',
  'unlock.shuffle': 'Temas al azar pasa por todos los temas de todos modos.',
  'unlock.buy': 'Desbloquear todos los temas',
  'unlock.buyFor': 'Desbloquear todos por {price}',
  'unlock.restore': 'Restaurar compra',
  'unlock.loading': 'Cargando el precio…',
  'unlock.waiting': 'Esperando a Google Play…',
  'unlock.unreachable': 'No se puede conectar con Google Play ahora. Inténtalo más tarde.',
  'unlock.failed': 'La compra no se completó. Inténtalo más tarde.',
  'unlock.pending': 'Google Play todavía espera el pago. Los temas se desbloquearán cuando llegue.',
  'unlock.none': 'No hay nada que restaurar en esta cuenta de Google.',
  'stats.played': 'Partidas jugadas',
  'stats.won': 'Partidas ganadas',
  'stats.rate': '% de victorias',
  'stats.streak': 'Racha actual',
  'stats.bestStreak': 'Mejor racha',
  'stats.bestTime': 'Mejor tiempo',
  'stats.bestMoves': 'Menos movimientos',
  'stats.bestScore': 'Mejor puntuación',
  'stats.daily': 'Retos ganados',
  'stats.reset': 'Borrar estadísticas',
  'global.title': 'Estadísticas globales',
  'global.period': 'Periodo',
  'global.day': 'Hoy',
  'global.week': 'Esta semana',
  'global.month': 'Este mes',
  'global.all': 'Siempre',
  'global.loading': 'Cargando…',
  'global.failed': 'Ahora no se pueden cargar las estadísticas globales.',
  'global.retry': 'Intentar de nuevo',
  'global.players': 'Jugadores',
  'global.started': 'Partidas empezadas',
  'global.won': 'Partidas ganadas',
  'global.left': 'Partidas abandonadas',
  'global.clean': 'Ganadas sin pistas ni deshacer',
  'global.winTime': 'Tiempo medio para ganar',
  'global.time': 'Tiempo jugado',
  'global.moves': 'Movimientos hechos',
  'global.hints': 'Pistas usadas',
  'global.undos': 'Movimientos deshechos',
  'global.topGame': 'Juego más jugado',
  'global.hardest': 'Juego más difícil',
  'global.easiest': 'Juego más fácil',
  'global.topTheme': 'Tema más popular',
  'global.games': 'Partidas por juego',
  'global.ends': 'Ganadas: {won} · Abandonadas: {left}',
  'global.none': 'Todavía nada',
  'global.themes': 'Temas',
  'global.themesNote': 'Los temas que eligieron los jugadores. Temas al azar se cuenta aparte.',
  'global.takePart': 'Contar aquí mis partidas',
  'global.note': 'Solo se envían números, y nada que diga quién eres.',
  'global.utc': 'Cada día empieza a medianoche UTC.',
  'reset.title': '¿Borrar estadísticas?',
  'reset.text': 'Todos los juegos vuelven a cero, también los retos diarios. No se puede deshacer.',
  'reset.yes': 'Borrar',
  'reset.no': 'Cancelar',
  'options.language': 'Idioma (Language)', // (también en inglés, para quien llegó aquí sin saber español)
  'options.winnable': 'Solo partidas ganables',
  'options.baby': 'Modo bebé (partidas fáciles)',
  'options.lightCards': 'Cartas claras en temas oscuros',
  'options.autoFinish': 'Terminar automáticamente',
  'options.leftHanded': 'Mazo a la izquierda',
  'options.sound': 'Sonido',
  'options.vibration': 'Vibración',
  'options.reduceMotion': 'Menos movimiento',
  'options.motionNote': 'Tu dispositivo pide menos movimiento.',
  'options.howToPlay': 'Cómo jugar',
  'options.privacy': 'Privacidad',
  'options.versionBy': 'Atmospheric Solitaire {version} por\u00a0Danny\u00a0Hand',
  'options.backup': 'Copia de seguridad',
  'options.save': 'Guardar',
  'options.saveTo': 'Guardar en un archivo',
  'options.load': 'Cargar',
  'options.loadFrom': 'Cargar un archivo',
  'backup.title': '¿Cargar esta copia?',
  'backup.text':
    'Es del {date}. Sustituye las partidas, las estadísticas y las opciones de este dispositivo.',
  'backup.won': 'Partidas ganadas: {there} en la copia, {here} en este dispositivo.',
  'backup.yes': 'Cargar la copia',
  'backup.no': 'Cancelar',
  'say.backup.saved': 'Copia guardada',
  'say.backup.downloads': 'La copia está en tus descargas',
  'say.backup.loaded': 'Tu copia está cargada',
  'say.backup.wrong': 'Ese archivo no es una copia de este juego',
  'say.backup.failed': 'La copia no se puede guardar ahora',
  'say.backup.noRoom': 'No hay espacio para esta copia',
  // (solo en las apps)
  'options.updateCheck': 'Buscar actualizaciones al abrir',
  'options.updateNow': 'Buscar actualizaciones ahora',
  'say.newest': 'Tienes la última versión',
  'say.noAnswer': 'No se pudo buscar actualizaciones',
  'update.title': 'Hay una versión nueva',
  'update.text': 'Salió la versión {tag}. Tienes la {here}.',
  'update.open': 'Abrir su página',
  'update.later': 'Ahora no',
  'exit.title': '¿Salir del juego?',
  'exit.text': 'Tus cartas se quedan como están.',
  'exit.yes': 'Salir',
  'exit.no': 'Quedarme',

  // ---------------- Ayuda: lo que es igual en todos los juegos ----------------
  'help.sections': 'Secciones',
  'help.overview': 'Los juegos',
  'help.overview.text':
    'Todos son para un solo jugador, y los hay de dos tipos. Toca un juego para ver sus reglas.',
  'group.sort': 'Ordenar las cartas',
  'group.sort.about':
    'Pon todas las cartas en orden, del rey al as. Hay mucho que planear, y una partida lleva su tiempo.',
  'group.clear': 'Despejar la mesa',
  'group.clear.about':
    'Quita cartas hasta que la mesa quede despejada, o casi. Son más rápidos, y fáciles de aprender.',
  'help.basics': 'Lo básico',
  'help.moving': 'Mover una carta',
  'help.moving.text': 'Tócala, y va a donde encaja. O arrástrala tú hasta allí.',
  'help.deck.text': 'Tócalo para sacar más cartas. En cada juego funciona de otra manera.',
  'help.finish.text':
    'En los juegos de ordenar las cartas, este botón aparece cuando solo quedan movimientos fáciles. Tócalo, y las cartas los hacen solas.',
  'help.undo.text': 'Deshace tu último movimiento, luego el anterior, y así sucesivamente.',
  'help.hint.text':
    'Te enseña el siguiente movimiento para ganar. Toca la carta que brilla para hacerlo. Si no encuentra la manera de ganar, lo dice, y puedes volver a donde aún podías ganar o ver un movimiento que ayuda. En {games} también te avisa cuando una partida ya no se puede ganar.',
  'help.new.text':
    'Reparte otras cartas, o las mismas otra vez. La partida que estabas jugando cuenta entonces como perdida.',
  'help.menu.text': 'Aquí puedes ir a otro juego. Cada uno te espera tal como lo dejaste.',
  'help.help.text':
    'Abre esta página en las reglas del juego que estás jugando. El reloj espera mientras tanto.',
  'help.keys': 'Con un teclado',
  'help.keys.text':
    'Z deshace un movimiento, H da una pista, D usa el mazo, N es para una nueva partida y ? abre esta página.',
  'help.keys.full': 'F11 llena toda la pantalla, o vuelve a una ventana.', // (solo en las apps para Windows y Linux)
  'help.deals': 'Partidas',
  'help.winnable.text':
    'Mientras esté activado en Opciones, todas las partidas se pueden ganar. Sin eso, depende de la suerte.',
  'help.baby': 'Modo bebé',
  'help.baby.text': 'También está en Opciones. Solo te da partidas fáciles.',
  'help.daily.text':
    'Cada juego tiene uno nuevo cada día, igual para todos. Siempre se puede ganar. El calendario de al lado tiene los de días anteriores, y muestra cuántos días seguidos has ganado uno.',
  'help.stats.text':
    'Cada juego tiene las suyas. Con 1 y con 3 cartas se cuentan aparte, y también con uno, dos y cuatro palos.',
  'help.by': 'Atmospheric Solitaire es un juego de {site}',
  'help.enjoy': 'Danny espera de corazón que lo disfrutes.',

  // ---------------- Ayuda: los juegos ----------------
  'how.goal': 'Objetivo',
  'how.moving': 'Mover',
  'how.columns': 'Columnas',
  'how.cells': 'Celdas',
  'how.together': 'Mover varias',
  'how.away': 'Descartar',
  'how.pairs': 'Parejas',
  'how.which': 'Qué cartas',
  'how.empty': 'Columnas vacías',
  'how.hidden': 'Cartas tapadas',
  'how.pile': 'El montón de 13',
  'how.deck': 'El mazo',
  'how.noDeck': 'Sin mazo',
  'how.draw': '1 carta o 3 cartas',
  'how.suits': 'Palos',
  'how.choosing': 'Elegir',
  'how.back': 'Recuperar',
  'how.points': 'Puntos',
  'how.tip': 'Consejo',

  'klondike.name': 'Klondike',
  'klondike.about': 'El clásico', // (32 letras como mucho, para la página de juegos)
  'klondike.intro':
    'El clásico que casi todos llaman simplemente Solitario. Un poco de suerte, y un poco de estrategia.',
  'klondike.goal':
    'Completa las cuatro bases del as al rey, cada una con su palo. Son los sitios donde se ve un as tenue.',
  'klondike.columns':
    'Las cartas bajan de una en una, roja sobre negra y negra sobre roja. Las que están en orden pueden moverse juntas.',
  'klondike.empty': 'Ahí solo puede ir un rey, con las cartas que tenga encima o sin ninguna.',
  'klondike.hidden': 'Se destapan en cuanto no tienen nada encima.',
  'klondike.deck':
    'Tócalo para sacar las cartas siguientes. Puedes usar la de arriba. Cuando el mazo se acabe, toca su sitio para volver a empezarlo, tantas veces como quieras.',
  'klondike.draw':
    'Es el número de cartas que salen del mazo cada vez. Con 1 carta es más fácil. Lo eliges en Juegos.',
  'klondike.back': 'La carta de arriba de una base puede volver a una columna, si te ayuda allí.',
  'klondike.points':
    '10 por cada carta en una base, 5 por cada carta tapada que se destapa, y 5 por una carta del mazo que pones en una columna. Recuperar una carta de una base cuesta 15.',
  'klondike.tip': 'Destapa primero las cartas tapadas. Y no vacíes una columna hasta tener un rey para ella.',
  'klondike.option.1': '1 carta',
  'klondike.option.3': '3 cartas',

  'double-klondike.name': 'Klondike doble',
  'double-klondike.choice': 'Doble',
  'double-klondike.about': 'Dos barajas y nueve columnas',
  'double-klondike.intro':
    'Klondike con dos barajas. Lleva más tiempo, pero es más tranquilo: casi todas las partidas se pueden ganar.',
  'double-klondike.goal':
    'Completa las ocho bases del as al rey, dos de cada palo. Son los sitios donde se ve un as tenue.',
  'double-klondike.columns':
    'Las cartas bajan de una en una, roja sobre negra y negra sobre roja. Las que están en orden pueden moverse juntas.',
  'double-klondike.empty': 'Ahí solo puede ir un rey, con las cartas que tenga encima o sin ninguna.',
  'double-klondike.hidden': 'Se destapan en cuanto no tienen nada encima.',
  'double-klondike.deck':
    'Tócalo para sacar la carta siguiente. Puedes usar la de arriba. Cuando el mazo se acabe, toca su sitio para volver a empezarlo, tantas veces como quieras.',
  'double-klondike.back': 'La carta de arriba de una base puede volver a una columna, si te ayuda allí.',
  'double-klondike.points':
    '10 por cada carta en una base, 5 por cada carta tapada que se destapa, y 5 por una carta del mazo que pones en una columna. Recuperar una carta de una base cuesta 15.',
  'double-klondike.tip': 'Las columnas de la derecha tienen más cartas tapadas, así que empieza por ahí.',

  'spider.name': 'Spider',
  'spider.about': 'Forma escaleras de un solo palo',
  'spider.intro':
    'Escaleras largas, y dos barajas para formarlas. Lleva su tiempo: tranquilo con un palo, difícil con cuatro.',
  'spider.goal':
    'Forma ocho escaleras del rey al as, cada una de un solo palo. Una escalera completa se va sola de la mesa.',
  'spider.columns':
    'Cualquier carta puede ir sobre otra que tenga un punto más, sea del palo que sea. Pero solo las del mismo palo se mueven juntas.',
  'spider.empty': 'Ahí puede ir cualquier carta o escalera.',
  'spider.hidden': 'Se destapan en cuanto no tienen nada encima.',
  'spider.deck':
    'Tócalo para poner una carta más en cada columna. Puedes hacerlo cinco veces, pero no mientras haya una columna vacía.',
  'spider.suits':
    'Un palo es ideal para empezar. Con dos hay que planear un poco, y con cuatro es difícil. Los eliges en Juegos.',
  'spider.points':
    '130 por una escalera completa, y 5 por cada carta tapada que se destapa. Al ganar, cada movimiento por debajo de 300 suma un punto más.',
  'spider.tip': 'Ordena por palos donde puedas, y usa las columnas vacías para arreglar las demás.',
  'spider.option.1': '1 palo',
  'spider.option.2': '2 palos',
  'spider.option.4': '4 palos',

  'freecell.name': 'FreeCell',
  'freecell.about': 'Todo está a la vista: planea',
  'freecell.intro':
    'Todas las cartas están a la vista desde el principio. Así que todo es estrategia, casi sin suerte.',
  'freecell.goal':
    'Completa las cuatro bases del as al rey, cada una con su palo. Son los sitios donde se ve un as tenue.',
  'freecell.columns': 'Las cartas bajan de una en una, roja sobre negra y negra sobre roja.',
  'freecell.cells': 'Los cuatro sitios sin as. En cada uno cabe una carta, todo el tiempo que quieras.',
  'freecell.together':
    'Las cartas en orden pueden moverse juntas si hay sitio: cinco mientras todas las celdas estén vacías, menos con cada una que se ocupa, y el doble con una columna vacía.',
  'freecell.empty': 'Ahí puede ir cualquier carta.',
  'freecell.noDeck': 'Todas las cartas están en la mesa desde el principio.',
  'freecell.back': 'La carta de arriba de una base puede volver a una columna, si te ayuda allí.',
  'freecell.points':
    '10 por cada carta en una base. Recuperar una cuesta 15. Al ganar, cada movimiento por debajo de 200 suma un punto más.',
  'freecell.tip': 'Busca primero los ases y los doses, y mantén libres las celdas todo el tiempo que puedas.',

  'eight-off.name': 'Eight Off',
  'eight-off.choice': 'Eight Off',
  'eight-off.about': 'Ocho celdas, y un solo palo',
  'eight-off.intro':
    'El antepasado de FreeCell. Tiene el doble de celdas, pero las cartas solo van sobre otras de su mismo palo.',
  'eight-off.goal':
    'Completa las cuatro bases del as al rey, cada una con su palo. Son los sitios donde se ve un as tenue.',
  'eight-off.columns':
    'Las cartas bajan de una en una dentro del mismo palo, como un 5 de corazones sobre el 6 de corazones.',
  'eight-off.cells':
    'En cada una de las ocho cabe una carta, todo el tiempo que quieras. Cuatro están ocupadas al principio.',
  'eight-off.together': 'Las cartas en orden pueden moverse juntas si hay sitio: una más que celdas vacías.',
  'eight-off.empty': 'Ahí solo puede ir un rey, con las cartas que tenga encima o sin ninguna.',
  'eight-off.noDeck': 'Todas las cartas están en la mesa desde el principio.',
  'eight-off.back': 'La carta de arriba de una base puede volver a una columna, si te ayuda allí.',
  'eight-off.points':
    '10 por cada carta en una base. Recuperar una cuesta 15. Al ganar, cada movimiento por debajo de 200 suma un punto más.',
  'eight-off.tip': 'Con tantas celdas es fácil llenarlas. Mantén vacías dos o tres.',

  'yukon.name': 'Yukon',
  'yukon.about': 'Klondike sin mazo',
  'yukon.intro':
    'Klondike sin mazo. Se pueden mover montones enteros de cartas, aunque no estén en ningún orden.',
  'yukon.goal':
    'Completa las cuatro bases del as al rey, cada una con su palo. Son los sitios donde se ve un as tenue.',
  'yukon.moving':
    'Cualquier carta destapada se puede mover, y todo lo que tiene encima va con ella, en orden o no.',
  'yukon.columns':
    'Va sobre una carta que tenga un punto más y sea del otro color: roja sobre negra, o negra sobre roja.',
  'yukon.empty': 'Ahí solo puede ir un rey, con las cartas que tenga encima o sin ninguna.',
  'yukon.hidden': 'Se destapan en cuanto no tienen nada encima.',
  'yukon.noDeck': 'Todas las cartas están en la mesa desde el principio.',
  'yukon.back': 'La carta de arriba de una base puede volver a una columna, si te ayuda allí.',
  'yukon.points':
    '10 por cada carta en una base, y 5 por cada carta tapada que se destapa. Recuperar una carta de una base cuesta 15. Al ganar, cada movimiento por debajo de 200 suma un punto más.',
  'yukon.tip': 'Destapa las cartas tapadas cuanto antes. Los ases y los doses pueden estar entre ellas.',

  'russian.name': 'Solitario ruso',
  'russian.choice': 'Ruso',
  'russian.about': 'Un Yukon más difícil, por palos',
  'russian.intro': 'El primo difícil de Yukon. Cada carta solo puede ir sobre una: la siguiente de su palo.',
  'russian.goal':
    'Completa las cuatro bases del as al rey, cada una con su palo. Son los sitios donde se ve un as tenue.',
  'russian.moving':
    'Cualquier carta destapada se puede mover, y todo lo que tiene encima va con ella, en orden o no.',
  'russian.columns':
    'Va sobre la carta siguiente del mismo palo, como un 5 de corazones sobre el 6 de corazones.',
  'russian.empty': 'Ahí solo puede ir un rey, con las cartas que tenga encima o sin ninguna.',
  'russian.hidden': 'Se destapan en cuanto no tienen nada encima.',
  'russian.noDeck': 'Todas las cartas están en la mesa desde el principio.',
  'russian.back': 'La carta de arriba de una base puede volver a una columna, si te ayuda allí.',
  'russian.points':
    '10 por cada carta en una base, y 5 por cada carta tapada que se destapa. Recuperar una carta de una base cuesta 15. Al ganar, cada movimiento por debajo de 200 suma un punto más.',
  'russian.tip':
    'No hay muchos movimientos entre los que elegir, así que míralos todos. Uno que destapa una carta suele ser el mejor.',

  'scorpion.name': 'Escorpión',
  'scorpion.about': 'Cuatro escaleras, todo se mueve',
  'scorpion.intro':
    'Tiene las escaleras de Spider, y cualquier carta se puede mover, como en Yukon. Mira bien antes: un mal movimiento puede picar.',
  'scorpion.goal':
    'Forma cuatro escaleras del rey al as, cada una de un solo palo. Una escalera completa se va sola de la mesa.',
  'scorpion.moving':
    'Cualquier carta destapada se puede mover, y todo lo que tiene encima va con ella, en orden o no.',
  'scorpion.columns':
    'Solo va sobre la carta siguiente del mismo palo, como un 5 de corazones sobre el 6 de corazones, si esa no tiene nada encima.',
  'scorpion.empty': 'Ahí puede ir cualquier carta, con todo lo que tenga encima.',
  'scorpion.hidden': 'Se destapan en cuanto no tienen nada encima.',
  'scorpion.deck': 'Solo tiene tres cartas. Tócalo cuando quieras, y van a las tres primeras columnas.',
  'scorpion.points': '130 por una escalera completa, y 5 por cada carta tapada que se destapa.',
  'scorpion.tip':
    'Guarda el mazo hasta que no puedas seguir, porque sus cartas tapan el final de tres columnas.',

  'forty-thieves.name': 'Cuarenta ladrones',
  'forty-thieves.about': 'Dos barajas y mucha paciencia',
  'forty-thieves.intro':
    'Lento y para pensar, con dos barajas. Solo se recorren una vez, así que cada movimiento cuenta.',
  'forty-thieves.goal':
    'Completa las ocho bases del as al rey, dos de cada palo. Son los sitios donde se ve un as tenue.',
  'forty-thieves.columns':
    'Las cartas bajan de una en una dentro del mismo palo, como un 5 de corazones sobre el 6 de corazones. Las que están en orden pueden moverse juntas.',
  'forty-thieves.empty': 'Ahí puede ir cualquier carta.',
  'forty-thieves.deck':
    'Tócalo para sacar la carta siguiente. Puedes usar la de arriba. El mazo solo se puede recorrer una vez.',
  'forty-thieves.back': 'La carta de arriba de una base puede volver a una columna, si te ayuda allí.',
  'forty-thieves.points':
    '10 por cada carta en una base. Recuperar una cuesta 15. Al ganar, cada movimiento por debajo de 300 suma un punto más.',
  'forty-thieves.tip':
    'Una columna vacía vale mucho, así que despeja una pronto. Y no uses el mazo mientras quede algo que hacer en la mesa.',

  'canfield.name': 'Canfield',
  'canfield.about': 'Gasta un montón de 13 cartas',
  'canfield.intro':
    'Pequeño y rápido, con cuatro columnas cortas. El truco es gastar un montón de 13 cartas.',
  'canfield.goal':
    'Completa las cuatro bases, cada una con su palo. Una tiene su primera carta desde el principio, y las demás empiezan con el mismo valor. Después del rey viene el as.',
  'canfield.columns':
    'Las cartas bajan de una en una, roja sobre negra y negra sobre roja, y un rey va sobre un as. Las que están en orden pueden moverse juntas.',
  'canfield.pile': 'Puedes usar la carta de arriba. Luego se destapa la siguiente.',
  'canfield.empty':
    'La carta de arriba del montón va ahí sola. Cuando el montón se acaba, puede ir cualquier carta.',
  'canfield.deck':
    'Tócalo para sacar las tres cartas siguientes. Puedes usar la de arriba. Cuando el mazo se acabe, toca su sitio para volver a empezarlo, tantas veces como quieras.',
  'canfield.back': 'La carta de arriba de una base puede volver a una columna, si te ayuda allí.',
  'canfield.points':
    '10 por cada carta en una base, y 5 por cada carta tapada que se destapa. Recuperar una carta de una base cuesta 15.',
  'canfield.tip': 'Usa las cartas del montón antes que las del mazo, que vuelven a salir.',

  'tripeaks.name': 'TriPeaks',
  'tripeaks.about': 'Despeja tres picos, paso a paso',
  'tripeaks.intro':
    'Rápido y tranquilo. Tres picos para despejar en cadenas largas, un punto más o uno menos cada vez.',
  'tripeaks.goal': 'Despeja los tres picos: todas sus cartas van al montón que está junto al mazo.',
  'tripeaks.moving':
    'Toca una carta que no tenga nada encima. Va al montón si tiene un punto más o uno menos que la de arriba. Los palos no importan, y los ases y los reyes van unos sobre otros.',
  'tripeaks.hidden': 'Se destapan en cuanto no tienen nada encima.',
  'tripeaks.deck':
    '¿No encaja ninguna? Toca el mazo para poner otra carta en el montón. Solo se puede recorrer una vez.',
  'tripeaks.points':
    '10 por una carta, 15 por la siguiente, luego 20, y así hasta que uses el mazo. Por eso las cadenas largas son las que más valen. Una carta tapada que se destapa da 5, y la cima de un pico, 50.',
  'tripeaks.tip': 'Cuando encajen dos cartas, elige la que destape otra.',

  'pyramid.name': 'Pirámide',
  'pyramid.about': 'Busca parejas que sumen 13',
  'pyramid.intro': 'Una pirámide para deshacer, con parejas de cartas que suman 13.',
  'pyramid.goal': 'Despeja la pirámide. Quita de dos en dos las cartas que sumen 13.',
  'pyramid.pairs': 'As y reina, 2 y jota, 3 y 10, 4 y 9, 5 y 8, o 6 y 7. Un rey ya vale 13 por sí solo.',
  'pyramid.which':
    'Las que no tienen nada encima. Una carta también puede irse con la que tiene debajo, si no hay otra encima de esa.',
  'pyramid.deck':
    'Tócalo para sacar una carta que también puedes usar. Se puede recorrer tantas veces como quieras. No importa lo que quede de él al final.',
  'pyramid.choosing':
    'Toca una carta, y se va con la que encaja. Si hay más de una, toca después la que quieras.',
  'pyramid.points':
    '10 por una pareja o un rey, 15 por lo siguiente, luego 20, y así hasta que uses el mazo.',
  'pyramid.tip': 'Quita primero las parejas de dentro de la pirámide. Las cartas del mazo vuelven a salir.',

  'golf.name': 'Golf',
  'golf.about': 'Siete columnas cortas, un montón',
  'golf.intro':
    'Fácil de aprender: como TriPeaks, pero con siete columnas cortas, y con todas las cartas a la vista.',
  'golf.goal': 'Despeja las siete columnas: todas sus cartas van al montón que está junto al mazo.',
  'golf.moving':
    'Toca la última carta de una columna. Va al montón si tiene un punto más o uno menos que la de arriba. Los palos no importan, y los ases y los reyes van unos sobre otros.',
  'golf.deck':
    '¿No encaja ninguna? Toca el mazo para poner otra carta en el montón. Solo se puede recorrer una vez.',
  'golf.points':
    '10 por una carta, 15 por la siguiente, luego 20, y así hasta que uses el mazo. Por eso las cadenas largas son las que más valen.',
  'golf.tip':
    'Puedes ver todas las cartas, así que piensa por adelantado. Una cadena puede subir, bajar y volver a subir.',

  'black-hole.name': 'Agujero negro',
  'black-hole.about': 'Todo acaba en un solo agujero',
  'black-hole.intro':
    'Todas las cartas están a la vista, y todas tienen que ir al agujero del centro, un punto más o uno menos cada vez.',
  'black-hole.goal': 'Mete todas las cartas en el agujero.',
  'black-hole.moving':
    'Toca una carta que no tenga nada encima. Va al agujero si tiene un punto más o uno menos que la que está ahí. Los palos no importan, y los ases y los reyes van unos sobre otros.',
  'black-hole.noDeck':
    'Todas las cartas están en la mesa desde el principio, así que planea varias jugadas antes de empezar.',
  'black-hole.points': '10 por cada carta que va al agujero.',
  'black-hole.tip': 'Un 9 solo puede ir después de un 8 o de un 10, así que no los gastes demasiado pronto.',

  'monte-carlo.name': 'Montecarlo',
  'monte-carlo.about': 'Busca parejas que se toquen',
  'monte-carlo.intro': 'Uno tranquilo para ojos atentos. Busca dos cartas del mismo valor que se toquen.',
  'monte-carlo.goal': 'Quita todas las cartas, de dos en dos.',
  'monte-carlo.pairs':
    'Dos cartas del mismo valor forman pareja si se tocan: una al lado de la otra, una debajo de la otra, o por las esquinas.',
  'monte-carlo.deck':
    'Tócalo para cerrar los huecos. Las cartas avanzan en orden, fila por fila, y otras nuevas llenan el final. Cuando el mazo se acabe, toca su sitio.',
  'monte-carlo.choosing':
    'Toca una carta, y se va con la que encaja. Si hay más de una, toca después la que quieras.',
  'monte-carlo.points': '10 por una pareja, 15 por la siguiente, luego 20, y así hasta que uses el mazo.',
  'monte-carlo.tip': 'Antes de cerrar los huecos, mira qué cartas se van a tocar cuando avancen.',

  'aces-up.name': 'Ases arriba',
  'aces-up.about': 'Descarta todo menos los ases',
  'aces-up.intro':
    'Descarta cartas hasta que solo queden los cuatro ases. Se aprende rápido, y es más difícil de lo que parece.',
  'aces-up.goal': 'Descarta todas las cartas menos los cuatro ases, que aquí son las más altas.',
  'aces-up.away':
    'Toca la última carta de una columna. Se va si otra columna termina en una carta más alta del mismo palo.',
  'aces-up.empty':
    'La última carta de cualquier columna puede ir ahí. Al tocarla se mueve, si no se puede descartar.',
  'aces-up.deck': 'Tócalo para poner una carta más en cada columna. Puedes hacerlo doce veces.',
  'aces-up.points': '10 por una carta, 15 por la siguiente, luego 20, y así hasta que uses el mazo.',
  'aces-up.tip':
    'Una columna vacía te deja llegar a la carta de debajo. También es el mejor sitio para un as.',
};
