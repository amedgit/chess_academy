/* ============================================================
   Catálogo de trampas de apertura
   ------------------------------------------------------------
   Cada trampa se describe con:
     id, name, eco, family, difficulty (1-3), side, result
     tagline, intro, keyIdea, finishNote
     moves[]  -> { san, note, verdict, arrows, circles }
     criticalPly -> índice (0-based) de la jugada en la que la
                    víctima cae en la trampa
     safe[]   -> jugadas que evitan la trampa en ese momento
   ============================================================ */

export const FAMILIES = [
  { id: 'abiertas', name: 'Abiertas', desc: '1.e4 e5' },
  { id: 'semiabiertas', name: 'Semiabiertas', desc: '1.e4 sin ...e5' },
  { id: 'cerradas', name: 'Cerradas', desc: '1.d4 y peón de dama' },
  { id: 'flancos', name: 'Flancos', desc: '1.c4 y sistemas de flanco' },
];

export const TRAPS = [
  /* ---------------------------------------------------------- */
  {
    id: 'mate-del-pastor',
    name: 'Mate del Pastor',
    eco: 'C20',
    family: 'abiertas',
    difficulty: 1,
    side: 'white',
    result: 'mate',
    tagline: 'El clásico de los clásicos: mate en cuatro jugadas.',
    intro:
      'Todo el mundo cae alguna vez. Aprende a darlo, a defenderte y a reconocer la señal: dama en h5 y alfil en c4 apuntando a f7.',
    keyIdea:
      'f7 solo lo defiende el rey. Si la dama llega a h5 y el alfil a c4, la amenaza Qxf7# es real: hay que defender f7 o golpear a la dama.',
    finishNote:
      'Mate en cuatro. La pareja dama + alfil contra f7 es letal si el rival se descuida.',
    moves: [
      { san: 'e4', note: 'Ocupa el centro y abre el alfil de f1 y la dama.', verdict: 'book' },
      { san: 'e5', note: 'Respuesta simétrica: las negras también pelean el centro.', verdict: 'book' },
      { san: 'Bc4', note: 'El alfil apunta a f7, la casilla más frágil del rey negro.', verdict: 'good', arrows: [['c4', 'f7']] },
      { san: 'Nc6', note: 'Desarrolla el caballo y defiende e5. Correcto.', verdict: 'book' },
      { san: 'Qh5', note: 'La dama sale demasiado pronto... pero crea una amenaza inmediata: Qxf7#.', verdict: 'trap', arrows: [['h5', 'f7']], circles: ['f7'] },
      { san: 'Nf6', note: 'Desarrolla atacando la dama, pero ignora el mate. Había que jugar 3...g6 o 3...Qe7.', verdict: 'blunder', circles: ['f7'] },
      { san: 'Qxf7#', note: '¡Mate! La dama captura en f7 protegida por el alfil de c4. El rey no puede comer.', verdict: 'best', circles: ['f7', 'e8'] },
    ],
    criticalPly: 5,
    safe: [
      { san: 'g6', note: '3...g6 golpea la dama y cierra la diagonal del mate.' },
      { san: 'Qe7', note: '3...Qe7 defiende f7 con la dama y despeja el camino.' },
    ],
  },

  /* ---------------------------------------------------------- */
  {
    id: 'mate-del-loco',
    name: 'Mate del Loco',
    eco: 'A00',
    family: 'abiertas',
    difficulty: 1,
    side: 'black',
    result: 'mate',
    tagline: 'El mate más rápido posible: dos jugadas.',
    intro:
      'No es una apertura, es un accidente. Pero conocerlo te vacuna para siempre: mover los peones de f y g sin necesidad puede ser fatal.',
    keyIdea:
      'Los peones de f y g son la armadura del rey. Al avanzar f3 y g4 se abren la diagonal h4-e1 y la casilla g3, y la dama negra entra sin oposición.',
    finishNote:
      'Mate en dos. El rey blanco nunca tuvo escapatoria: la diagonal h4-e1 quedó abierta y sin casilla de bloqueo.',
    moves: [
      { san: 'f3', note: 'Debilita la diagonal e1-h4 y no desarrolla nada. Una jugada que regala la seguridad del rey.', verdict: 'blunder' },
      { san: 'e5', note: 'Abre la dama y el alfil. Las negras aceptan el regalo.', verdict: 'book' },
      { san: 'g4', note: 'El error definitivo: quita la casilla g3 para bloquear y abre la diagonal del mate.', verdict: 'blunder', arrows: [['h4', 'e1']], circles: ['h4'] },
      { san: 'Qh4#', note: '¡Mate! La dama llega a h4 y el rey blanco no tiene escapatoria.', verdict: 'best', arrows: [['h4', 'e1']], circles: ['h4', 'e1'] },
    ],
    criticalPly: 2,
    safe: [
      { san: 'Nc3', note: '2.Nc3 desarrolla y deja g3 libre para bloquear un futuro jaque; el mate del loco ya no existe.' },
    ],
  },

  /* ---------------------------------------------------------- */
  {
    id: 'mate-de-legal',
    name: 'Mate de Légal',
    eco: 'C41',
    family: 'abiertas',
    difficulty: 2,
    side: 'white',
    result: 'mate',
    tagline: 'Sacrifica la dama... y da mate.',
    intro:
      'La celada de Légal demuestra que el material no importa cuando el rey queda atrapado. Un clásico del siglo XVIII que sigue funcionando.',
    keyIdea:
      'Un caballo en e5 y un alfil en c4 apuntan a f7. Si el rival acepta la dama en d1, la red de mate se cierra sola: Bxf7+, Ke7, Nd5#.',
    finishNote:
      'Mate de Légal: la dama se entrega, pero el rey negro queda ahogado por sus propias piezas.',
    moves: [
      { san: 'e4', note: 'El peón de rey, como siempre.', verdict: 'book' },
      { san: 'e5', note: 'Las negras replican en el centro.', verdict: 'book' },
      { san: 'Nf3', note: 'Desarrollo natural y control de e5.', verdict: 'book' },
      { san: 'd6', note: 'La defensa Philidor: sólida, pero deja el alfil de c8 algo encerrado.', verdict: 'book' },
      { san: 'Bc4', note: 'Otra vez el alfil apunta a f7.', verdict: 'good' },
      { san: 'Bg4', note: 'Clava el caballo de f3... y entra en la trampa.', verdict: 'book' },
      { san: 'Nc3', note: 'Desarrollo. La trampa empieza a tejerse.', verdict: 'book' },
      { san: 'g6', note: 'Debilita las casillas oscuras y permite el golpe táctico. Mejor 4...Nf6.', verdict: 'blunder' },
      { san: 'Nxe5', note: '¡Sacrificio! El caballo toma e5. Si las negras aceptan la dama, hay mate.', verdict: 'trap', circles: ['e5'] },
      { san: 'Bxd1', note: 'El error fatal: capturar la dama. Había que jugar 5...dxe5 y conformarse con un peón de menos.', verdict: 'blunder', arrows: [['g4', 'd1']] },
      { san: 'Bxf7+', note: 'Jaque. El rey no puede capturar el alfil: el caballo de e5 lo protege.', verdict: 'best' },
      { san: 'Ke7', note: 'La única casilla: d7 está controlada por el caballo de e5.', verdict: 'only' },
      { san: 'Nd5#', note: '¡Mate! El caballo de c3 remata y el de e5 cubre d7. La dama era un anzuelo.', verdict: 'best', circles: ['e7'] },
    ],
    criticalPly: 9,
    safe: [
      { san: 'dxe5', note: '5...dxe5 captura el caballo y evita el mate. Las blancas ganan un peón, pero el rey está a salvo.' },
    ],
  },

  /* ---------------------------------------------------------- */
  {
    id: 'gambito-blackburne',
    name: 'Gambito Blackburne-Shilling',
    eco: 'C50',
    family: 'abiertas',
    difficulty: 2,
    side: 'black',
    result: 'mate',
    tagline: 'El caballo en d4 es un anzuelo.',
    intro:
      'Un sacrificio de peón que invita a comer... y termina en mate. Una de las celadas más antiguas y eficaces contra jugadores ambiciosos.',
    keyIdea:
      'El caballo en d4 ofrece e5 como cebo. Si las blancas lo toman, la dama entra en g5 con doble amenaza y el rey queda atrapado por sus propias piezas.',
    finishNote:
      'Mate de Blackburne-Shilling: el caballo salta a f3 y la dama cubre todas las salidas. El rey está ahogado por sus propias piezas.',
    moves: [
      { san: 'e4', note: 'Las blancas toman el centro.', verdict: 'book' },
      { san: 'e5', note: 'Las negras responden con la simétrica.', verdict: 'book' },
      { san: 'Nf3', note: 'Ataca e5 y desarrolla.', verdict: 'book' },
      { san: 'Nc6', note: 'Defiende e5 y desarrolla.', verdict: 'book' },
      { san: 'Bc4', note: 'El alfil entra en la diagonal del futuro mate.', verdict: 'good' },
      { san: 'Nd4', note: 'El anzuelo: el caballo salta a d4 invitando a tomar e5. La idea es ...Qg5 si las blancas pican.', verdict: 'trap', circles: ['d4', 'e5'] },
      { san: 'Nxe5', note: 'Pica el anzuelo. Lo correcto era 4.Nxd4 exd4 o 4.d3, sin regalar el ataque.', verdict: 'blunder' },
      { san: 'Qg5', note: 'La dama entra con doble amenaza: g2 y e5. El ataque ya es imparable.', verdict: 'trap', arrows: [['g5', 'g2'], ['g5', 'e5']] },
      { san: 'Nxf7', note: 'El caballo sigue comiendo, pero la dama negra ya manda.', verdict: 'blunder' },
      { san: 'Qxg2', note: 'La dama toma g2 y amenaza la torre de h1. El rey blanco pierde su escudo.', verdict: 'best', arrows: [['g5', 'g2']] },
      { san: 'Rf1', note: 'Salva la torre, pero el rey sigue atrapado en el centro.', verdict: 'only' },
      { san: 'Qxe4+', note: 'Jaque. La dama centraliza y prepara el salto del caballo a f3.', verdict: 'best' },
      { san: 'Be2', note: 'Bloquea el jaque... y sella su destino.', verdict: 'blunder' },
      { san: 'Nf3#', note: '¡Mate! El caballo salta a f3, la dama cubre f3 y el rey no tiene ni una casilla libre.', verdict: 'best', circles: ['f3', 'e1'] },
    ],
    criticalPly: 6,
    safe: [
      { san: 'Nxd4', note: '4.Nxd4 exd4 cambia los caballos y desactiva la celada por completo.' },
      { san: 'd3', note: '4.d3 protege e4 y quita veneno al salto ...Nd4.' },
    ],
  },

  /* ---------------------------------------------------------- */
  {
    id: 'gambito-stafford',
    name: 'Gambito Stafford',
    eco: 'C42',
    family: 'abiertas',
    difficulty: 2,
    side: 'black',
    result: 'mate',
    tagline: 'El gambito que devora incautos en el ajedrez rápido.',
    intro:
      'Una de las celadas más peligrosas en partidas rápidas. Un pequeño descuido en f2 y el ataque se vuelve un mate de manual.',
    keyIdea:
      'f2 es el talón de Aquiles antes del enroque. Con el alfil en c5 y el caballo cerca de e4, los sacrificios en f2 valen más que cualquier dama.',
    finishNote:
      'Mate del Stafford: dos alfiles y un caballo contra un rey sin escapatoria. La dama blanca en d8 no sirve de nada.',
    moves: [
      { san: 'e4', note: 'Las blancas abren el centro.', verdict: 'book' },
      { san: 'e5', note: 'Las negras aceptan el reto.', verdict: 'book' },
      { san: 'Nf3', note: 'Ataca e5.', verdict: 'book' },
      { san: 'Nf6', note: 'La defensa Petrov: contraataca e4 en lugar de defender e5.', verdict: 'book' },
      { san: 'Nxe5', note: 'Las blancas aceptan el peón. Es la línea principal, no un error.', verdict: 'good' },
      { san: 'Nc6', note: 'El gambito: las negras entregan e5 a cambio de iniciativa y desarrollo.', verdict: 'trap' },
      { san: 'Nxc6', note: 'Cambia el caballo para evitar ...Nxe4.', verdict: 'book' },
      { san: 'dxc6', note: 'Recaptura con el peón de d, abriendo la columna d para la dama.', verdict: 'book' },
      { san: 'd3', note: 'Defiende e4 y prepara el desarrollo. Pero descuida el flanco rey.', verdict: 'book' },
      { san: 'Bc5', note: 'El alfil apunta a f2, la casilla más sensible del campo blanco.', verdict: 'trap', arrows: [['c5', 'f2']] },
      { san: 'Bg5', note: 'Error: clava el caballo, pero deja f2 y e4 sin defensa. Lo correcto era 6.Be2.', verdict: 'blunder', circles: ['f2'] },
      { san: 'Nxe4', note: '¡Golpe! El caballo toma e4 y ataca el alfil de g5. La celada se cierra.', verdict: 'best', circles: ['e4'] },
      { san: 'Bxd8', note: 'La dama parece gratis, pero es el anzuelo. Las negras ya tienen la red de mate.', verdict: 'blunder' },
      { san: 'Bxf2+', note: 'Jaque. El alfil se sacrifica y el rey debe salir al centro.', verdict: 'best', arrows: [['c5', 'f2']] },
      { san: 'Ke2', note: 'El rey no puede tomar f2: el caballo de e4 lo protege.', verdict: 'only' },
      { san: 'Bg4#', note: '¡Mate! El otro alfil entra y el rey queda atrapado entre sus propias piezas.', verdict: 'best', circles: ['e2'] },
    ],
    criticalPly: 10,
    safe: [
      { san: 'Be2', note: '6.Be2 desarrolla y protege f2; el golpe ...Nxe4 ya no funciona.' },
    ],
  },

  /* ---------------------------------------------------------- */
  {
    id: 'trampa-de-owen',
    name: 'Trampa de Owen',
    eco: 'B00',
    family: 'semiabiertas',
    difficulty: 2,
    side: 'white',
    result: 'mate',
    tagline: 'El alfil en g2 que firma tu sentencia.',
    intro:
      'La defensa Owen puede parecer inocente hasta que las negras muerden el anzuelo de g2. Entonces la dama blanca entra con jaque y todo arde.',
    keyIdea:
      'La descubierta gxh7+ abre la diagonal h5-e8 de la dama y el peón de h7 protege al alfil en g6. Una red de mate muy elegante.',
    finishNote:
      'Mate de Owen: la descubierta gxh7+ y el alfil en g6, protegido por el peón, rematan la faena.',
    moves: [
      { san: 'e4', note: 'Las blancas toman el centro.', verdict: 'book' },
      { san: 'b6', note: 'La defensa Owen: el alfil saldrá por la gran diagonal.', verdict: 'book' },
      { san: 'd4', note: 'Centro sólido y espacio.', verdict: 'book' },
      { san: 'Bb7', note: 'El alfil apunta a g2, la casilla más débil del enroque blanco.', verdict: 'book', arrows: [['b7', 'g2']] },
      { san: 'Bd3', note: 'Desarrolla y prepara el ataque contra h7.', verdict: 'good' },
      { san: 'f5', note: 'Las negras buscan contrajuego... pero debilitan e8-h5.', verdict: 'trap' },
      { san: 'exf5', note: 'Las blancas aceptan el peón. El alfil de b7 ya tiene la mira puesta en g2.', verdict: 'good' },
      { san: 'Bxg2', note: 'El anzuelo: el alfil muerde g2 y ataca la torre. Pero la dama blanca ya tiene la puerta abierta.', verdict: 'trap', arrows: [['b7', 'g2']] },
      { san: 'Qh5+', note: '¡Jaque! La diagonal h5-e8 está abierta porque el peón de f7 se marchó.', verdict: 'best', arrows: [['h5', 'e8']] },
      { san: 'g6', note: 'Bloqueo forzado... y debilita todavía más las casillas negras.', verdict: 'only' },
      { san: 'fxg6', note: 'El peón amenaza g7 y deja la dama lista para la descubierta.', verdict: 'best' },
      { san: 'Nf6', note: 'Desarrollo natural, pero permite el golpe. El caballo ataca la dama, sí, pero no salva al rey.', verdict: 'blunder' },
      { san: 'gxh7+', note: '¡Descubierta! El peón abandona g6 y la dama da jaque por la diagonal h5-e8.', verdict: 'best', arrows: [['h5', 'e8']] },
      { san: 'Nxh5', note: 'Las negras capturan la dama... pero el alfil ya tiene la casilla g6.', verdict: 'only' },
      { san: 'Bg6#', note: '¡Mate! El alfil, protegido por el peón de h7, remata. La dama era un señuelo.', verdict: 'best', circles: ['g6', 'e8'] },
    ],
    criticalPly: 7,
    safe: [
      { san: 'Nf6', note: '4...Nf6! desarrolla y renuncia a g2; sin el alfil en g2 no hay mate.' },
    ],
  },

  /* ---------------------------------------------------------- */
  {
    id: 'gambito-englund',
    name: 'Gambito Englund',
    eco: 'A40',
    family: 'cerradas',
    difficulty: 2,
    side: 'black',
    result: 'mate',
    tagline: 'Un peón de regalo con mucho veneno.',
    intro:
      'El Gambito Englund entrega el peón de e5 a cambio de una iniciativa feroz. Si las blancas se confían, la dama negra acaba en c1.',
    keyIdea:
      'La diagonal b4-e1 es una autopista hacia el rey. Si las blancas no la bloquean con Nc3, la dama negra se cuela y el mate llega por la primera fila.',
    finishNote:
      'Mate del Englund: la dama entra en c1, el caballo no puede ayudar y el rey blanco no tiene una sola casilla.',
    moves: [
      { san: 'd4', note: 'Las blancas cierran el centro.', verdict: 'book' },
      { san: 'e5', note: 'El gambito: las negras entregan un peón por actividad inmediata.', verdict: 'trap' },
      { san: 'dxe5', note: 'Las blancas aceptan. Es lo más natural.', verdict: 'book' },
      { san: 'Nc6', note: 'Ataca el peón de e5 y desarrolla.', verdict: 'book' },
      { san: 'Nf3', note: 'Defiende e5.', verdict: 'book' },
      { san: 'Qe7', note: 'La dama apunta a b4 y e5. La celada está montada.', verdict: 'trap', arrows: [['e7', 'b4']] },
      { san: 'Bf4', note: 'Desarrollo natural... pero deja libre la diagonal b4-e1. Lo correcto era 4.Nc3, bloqueando esa diagonal.', verdict: 'blunder', arrows: [['b4', 'e1']] },
      { san: 'Qb4+', note: 'Jaque. La dama entra por la autopista y desordena toda la defensa blanca.', verdict: 'best', arrows: [['b4', 'e1']] },
      { san: 'Bd2', note: 'Bloqueo forzado. El alfil queda mal situado y la dama negra ya ha ganado un tiempo.', verdict: 'only' },
      { san: 'Qxb2', note: 'La dama se queda con b2 y amenaza la torre de a1. El rey sigue sin enrocar.', verdict: 'best' },
      { san: 'Bc3', note: 'Ataca la dama... pero c3 es una encerrona: el alfil tapa la defensa de su propio rey.', verdict: 'blunder' },
      { san: 'Bb4', note: 'La clavada decisiva. El alfil ataca c3 y la dama blanca no puede defender todo.', verdict: 'best' },
      { san: 'Qd2', note: 'Defiende el alfil, pero sobrecarga la dama y despeja la primera fila.', verdict: 'blunder' },
      { san: 'Bxc3', note: 'Elimina al defensor. La primera fila blanca queda a merced de la dama.', verdict: 'best' },
      { san: 'Qxc3', note: 'Recaptura obligada... y el camino a c1 queda libre.', verdict: 'only' },
      { san: 'Qc1#', note: '¡Mate! La dama entra en c1 y el rey no puede escapar ni capturar. El peón de e5 fue un regalo envenenado.', verdict: 'best', circles: ['c1', 'e1'] },
    ],
    criticalPly: 6,
    safe: [
      { san: 'Nc3', note: '4.Nc3! bloquea la diagonal b4-e1; el jaque ...Qb4+ ya no existe.' },
    ],
  },

  /* ---------------------------------------------------------- */
  {
    id: 'arca-de-noe',
    name: 'El Arca de Noé',
    eco: 'C60',
    family: 'abiertas',
    difficulty: 3,
    side: 'black',
    result: 'material',
    tagline: 'El alfil que entra... y no sale.',
    intro:
      'Una trampa posicional de la Ruy Lopez: no hay mate, pero el alfil de b3 desaparece del tablero. Ideal para aprender a ganar piezas con paciencia.',
    keyIdea:
      'Un alfil en b3 con peones en a2 y c2 puede quedarse sin casillas. ...c5-c4 y el peón de b5 lo encierran: no siempre hace falta mate para ganar.',
    finishNote:
      'El Arca de Noé: el alfil de b3 queda atrapado. Solo puede entregarse en a4 o c4, y en ambos casos las negras ganan una pieza.',
    moves: [
      { san: 'e4', note: 'Las blancas toman el centro.', verdict: 'book' },
      { san: 'e5', note: 'La respuesta clásica.', verdict: 'book' },
      { san: 'Nf3', note: 'Ataca e5.', verdict: 'book' },
      { san: 'Nc6', note: 'Defiende e5.', verdict: 'book' },
      { san: 'Bb5', note: 'La Ruy Lopez: presión sobre el caballo de c6.', verdict: 'book' },
      { san: 'a6', note: 'La Morphy: pregunta al alfil qué piensa hacer.', verdict: 'book' },
      { san: 'Ba4', note: 'El alfil se queda en la diagonal, pero empieza a quedarse sin espacio.', verdict: 'book' },
      { san: 'd6', note: 'Consolida e5 y prepara ...b5.', verdict: 'book' },
      { san: 'd4', note: 'Las blancas abren el centro... y caen en la trampa del Arca. Mejor 5.d3 o 5.c3, sin regalar el alfil.', verdict: 'blunder' },
      { san: 'b5', note: 'El peón ataca al alfil y le quita la casilla a4. La encerrona empieza.', verdict: 'best', arrows: [['b5', 'a4']] },
      { san: 'Bb3', note: 'El alfil se retira a b3... justo donde quedará atrapado.', verdict: 'only' },
      { san: 'Nxd4', note: 'Golpe táctico: el caballo toma d4 y abre la columna d.', verdict: 'best' },
      { san: 'Nxd4', note: 'Las blancas recapturan, pero el caballo queda colgando.', verdict: 'book' },
      { san: 'exd4', note: 'El peón de e5 toma el caballo y despeja la casilla c5 para el golpe final.', verdict: 'best' },
      { san: 'Qxd4', note: 'La dama recaptura el peón. Parece natural, pero el alfil de b3 ya no tiene salvación.', verdict: 'blunder' },
      { san: 'c5', note: '¡El golpe del Arca! El peón ataca la dama y abre la diagonal del alfil de c8.', verdict: 'best', circles: ['c5', 'b3'] },
      { san: 'Qd5', note: 'La dama se retira, pero el cerco al alfil continúa.', verdict: 'only' },
      { san: 'Be6', note: 'Desarrollo con tempo: el alfil ataca la dama y controla c4.', verdict: 'best' },
      { san: 'Qc6+', note: 'La dama busca contrajuego con jaque.', verdict: 'book' },
      { san: 'Bd7', note: 'Bloqueo y desarrollo. La trampa sigue en pie.', verdict: 'only' },
      { san: 'Qd5', note: 'La dama vuelve a d5, pero ya es tarde para el alfil.', verdict: 'book' },
      { san: 'c4', note: '¡Cierre! El alfil de b3 queda sin casillas: a4 está controlada por b5 y c4 por el peón. Pieza perdida.', verdict: 'best', circles: ['b3', 'c4'] },
    ],
    criticalPly: 8,
    safe: [
      { san: 'd3', note: '5.d3 es la continuación sólida: no regala el centro ni permite ...Nxd4 con tempo.' },
      { san: 'c3', note: '5.c3 prepara d4 con apoyo y evita la secuencia del Arca.' },
    ],
  },

  /* ---------------------------------------------------------- */
  {
    id: 'trampa-reti',
    name: 'Trampa Réti (Caro-Kann)',
    eco: 'B15',
    family: 'semiabiertas',
    difficulty: 3,
    side: 'white',
    result: 'mate',
    tagline: 'Sacrificio de dama en d8 y mate de alfiles.',
    intro:
      'Puro fuego: la dama se entrega en d8 para atraer al rey y dos alfiles cierran la red. Una de las celadas más espectaculares de la Caro-Kann.',
    keyIdea:
      'Una columna abierta hacia el rey vale más que la dama. Si el rey enemigo se queda en el centro, busca sacrificios en d8 y remata con los alfiles.',
    finishNote:
      'Trampa Réti: la dama se sacrifica en d8, el rey sale a caminar y el alfil remata en d8. Imparable.',
    moves: [
      { san: 'e4', note: 'Las blancas abren con el peón de rey.', verdict: 'book' },
      { san: 'c6', note: 'La Caro-Kann: sólida y flexible.', verdict: 'book' },
      { san: 'd4', note: 'Centro fuerte.', verdict: 'book' },
      { san: 'd5', note: 'Las negras atacan e4.', verdict: 'book' },
      { san: 'Nc3', note: 'Defiende e4 y desarrolla.', verdict: 'book' },
      { san: 'dxe4', note: 'Las negras cambian en el centro.', verdict: 'book' },
      { san: 'Nxe4', note: 'Recaptura natural.', verdict: 'book' },
      { san: 'Nf6', note: 'Desarrolla atacando e4.', verdict: 'book' },
      { san: 'Qd3', note: 'Una jugada poco ortodoxa: la dama mira d8 y prepara el sacrificio. La idea es Qd8+ si el caballo abandona f6.', verdict: 'trap', arrows: [['d3', 'd8']] },
      { san: 'e5', note: 'Las negras contraatacan el centro... y abren la columna d.', verdict: 'book' },
      { san: 'dxe5', note: 'Las blancas capturan al paso.', verdict: 'book' },
      { san: 'Qa5+', note: 'Jaque molesto. Parece una buena jugada.', verdict: 'book' },
      { san: 'Bd2', note: 'Bloqueo. La dama negra queda expuesta.', verdict: 'book' },
      { san: 'Qxe5', note: 'Recupera el peón, pero pierde tiempo y deja al rey en el centro.', verdict: 'book' },
      { san: 'O-O-O', note: '¡Enroque largo con amenaza! La torre de d1 presiona la columna d y la dama blanca ya está lista.', verdict: 'best', arrows: [['d1', 'd8']] },
      { san: 'Nxe4', note: 'Captura "gratis"... pero abre la columna d y la diagonal del alfil. Lo correcto era 8...Be7.', verdict: 'blunder', circles: ['d8'] },
      { san: 'Qd8+', note: '¡Sacrificio de dama! Atrae al rey a d8 para que los alfiles hagan el resto.', verdict: 'best', arrows: [['d3', 'd8']] },
      { san: 'Kxd8', note: 'Forzado: no hay otra forma de responder al jaque.', verdict: 'only' },
      { san: 'Bg5+', note: 'Jaque doble: el alfil entra y la torre de d1, ahora con la columna abierta, también ataca al rey.', verdict: 'best' },
      { san: 'Kc7', note: 'El rey busca refugio. Si 10...Ke8, entonces 11.Rd8#.', verdict: 'only' },
      { san: 'Bd8#', note: '¡Mate! El alfil se planta en d8, protegido por la torre, y el rey no tiene escapatoria.', verdict: 'best', circles: ['d8', 'c7'] },
    ],
    criticalPly: 15,
    safe: [
      { san: 'Be7', note: '8...Be7! desarrolla y evita el sacrificio ...Qd8+; la dama blanca no tiene entrada.' },
    ],
  },

  /* ---------------------------------------------------------- */
  {
    id: 'defensa-damiano',
    name: 'Defensa Damiano',
    eco: 'C40',
    family: 'abiertas',
    difficulty: 2,
    side: 'white',
    result: 'mate',
    tagline: 'El rey sale a pasear... y no vuelve.',
    intro:
      '2...f6 es un error de libro. Castigarlo es un ejercicio de ataque de manual: cada jaque empuja al rey por todo el tablero hasta la red de mate.',
    keyIdea:
      'f6 debilita la diagonal e8-h5 y no desarrolla nada. Cuando el rey pierde el enroque, cada jaque gana un tiempo y lo empuja hacia el mate.',
    finishNote:
      'Mate de Damiano: el rey negro paseó por e7, f7, g6 y h6, pero no pudo escapar. El peón de h4 y el alfil de c1 cerraron la red.',
    moves: [
      { san: 'e4', note: 'El peón de rey.', verdict: 'book' },
      { san: 'e5', note: 'La respuesta simétrica.', verdict: 'book' },
      { san: 'Nf3', note: 'Ataca e5.', verdict: 'book' },
      { san: 'f6', note: 'La defensa Damiano: debilita e8-h5, no desarrolla y deja el rey sin refugio. Un error de principiante.', verdict: 'blunder', arrows: [['h5', 'e8']] },
      { san: 'Nxe5', note: '¡Sacrificio! Si las negras toman, la dama entra con jaque y el rey emprende un viaje sin retorno.', verdict: 'trap' },
      { san: 'fxe5', note: 'Las negras aceptan... y abren la columna f y la diagonal de la dama.', verdict: 'blunder' },
      { san: 'Qh5+', note: 'Jaque. La diagonal h5-e8 está abierta y el rey no puede defender f7 y e5 a la vez.', verdict: 'best', arrows: [['h5', 'e8']] },
      { san: 'Ke7', note: 'El rey pierde el enroque para siempre.', verdict: 'only' },
      { san: 'Qxe5+', note: 'La dama recupera el peón con jaque y obliga al rey a seguir caminando.', verdict: 'best' },
      { san: 'Kf7', note: 'El rey busca cobijo, pero no hay ninguna casilla segura.', verdict: 'only' },
      { san: 'Bc4+', note: 'Jaque. El alfil se suma a la cacería y el rey debe salir al descubierto.', verdict: 'best' },
      { san: 'Kg6', note: 'El rey se aventura por el centro. La red se estrecha.', verdict: 'only' },
      { san: 'Qf5+', note: 'Jaque. La dama controla h5 y f7, empujando al rey hacia la esquina.', verdict: 'best' },
      { san: 'Kh6', note: 'Única. El rey llega a la esquina, pero allí le espera el alfil de c1.', verdict: 'only' },
      { san: 'd4+', note: '¡Descubierta! El peón abre la diagonal del alfil c1 hacia h6 y da jaque.', verdict: 'best', arrows: [['c1', 'h6']] },
      { san: 'g5', note: 'El único bloqueo posible... y el peón queda clavado en la diagonal.', verdict: 'only' },
      { san: 'h4', note: 'La amenaza hxg5# es imparable. El peón de g5 no puede moverse sin abrir la diagonal.', verdict: 'best', circles: ['g5', 'h6'] },
      { san: 'Kg7', note: 'El rey escapa de la esquina, pero no del mate.', verdict: 'only' },
      { san: 'Qf7+', note: 'Jaque. La dama se planta en f7, protegida por el alfil de c4.', verdict: 'best' },
      { san: 'Kh6', note: 'Única. El rey vuelve a h6... justo donde el peón de h4 lo espera.', verdict: 'only' },
      { san: 'hxg5#', note: '¡Mate! El peón toma g5, da jaque y el alfil de c1 lo protege. El rey no tiene escapatoria.', verdict: 'best', circles: ['g5', 'h6'] },
    ],
    criticalPly: 3,
    safe: [
      { san: 'Nc6', note: '2...Nc6 desarrolla y defiende e5; la defensa Damiano es innecesaria y peligrosa.' },
    ],
  },

  /* ---------------------------------------------------------- */
  {
    id: 'trampa-de-lasker',
    name: 'Trampa de Lasker',
    eco: 'D08',
    family: 'cerradas',
    difficulty: 3,
    side: 'black',
    result: 'material',
    tagline: 'La subpromoción más famosa del ajedrez.',
    intro:
      'En la Trampa de Lasker, un peón corona... ¡caballo! El jaque resultante gana la dama blanca. Una obra maestra de táctica del Contragambito Albin.',
    keyIdea:
      'Cuando un peón corona, no siempre quieres una dama. La subpromoción a caballo da jaque, evita el cambio de damas y conserva la iniciativa. Después, el alfil remata con un jaque doble.',
    finishNote:
      'Trampa de Lasker: la subpromoción a caballo fue la clave. El alfil entra con jaque y la dama blanca cae. Una jugada para recordar toda la vida.',
    moves: [
      { san: 'd4', note: 'Las blancas cierran el centro.', verdict: 'book' },
      { san: 'd5', note: 'Las negras ocupan el centro.', verdict: 'book' },
      { san: 'c4', note: 'El Gambito de Dama: las blancas atacan d5.', verdict: 'book' },
      { san: 'e5', note: 'El Contragambito Albin: las negras entregan un peón por iniciativa.', verdict: 'trap' },
      { san: 'dxe5', note: 'Las blancas aceptan el peón.', verdict: 'book' },
      { san: 'd4', note: 'El peón de d avanza y se convierte en una cuña peligrosa.', verdict: 'best' },
      { san: 'e3', note: 'Jugada descuidada. Lo normal es 4.Nf3, desarrollando y controlando el peón.', verdict: 'blunder' },
      { san: 'Bb4+', note: 'Jaque. El alfil entra y obliga a bloquear con el alfil de c1.', verdict: 'best' },
      { san: 'Bd2', note: 'Bloqueo forzado. El alfil queda clavado y la trampa sigue su curso.', verdict: 'only' },
      { san: 'dxe3', note: '¡El sacrificio de peón! Las negras entregan el alfil a cambio de abrir la columna y acercar el peón a la coronación.', verdict: 'trap' },
      { san: 'Bxb4', note: 'El error fatal: tomar el alfil. Lo correcto era 6.fxe3, aceptar peones doblados y seguir vivo.', verdict: 'blunder' },
      { san: 'exf2+', note: 'Jaque. El peón sigue avanzando y el rey debe salir.', verdict: 'best' },
      { san: 'Ke2', note: 'El rey no puede tomar f2: 7.Kxf2 Qxd1 ganaría la dama.', verdict: 'only' },
      { san: 'fxg1=N+', note: '¡La jugada estrella! Subpromoción a caballo: da jaque, evita el cambio de damas y deja al rey blanco sin defensa.', verdict: 'best', circles: ['g1'] },
      { san: 'Rxg1', note: 'La torre captura al caballo, pero el alfil de c8 ya tiene la diagonal libre.', verdict: 'only' },
      { san: 'Bg4+', note: '¡Jaque doble! El alfil ataca al rey en e2 y, al mismo tiempo, a la dama de d1. La dama blanca está perdida.', verdict: 'best', arrows: [['g4', 'd1'], ['g4', 'e2']] },
    ],
    criticalPly: 10,
    safe: [
      { san: 'fxe3', note: '6.fxe3! acepta peones doblados pero cierra la columna y evita la subpromoción. Las blancas están algo peor, pero vivas.' },
    ],
  },
];

export const getTrap = (id) => TRAPS.find((t) => t.id === id);
export const sideName = (side) => (side === 'white' ? 'blancas' : 'negras');
export const opposite = (side) => (side === 'white' ? 'black' : 'white');
