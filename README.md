# Trampas de Apertura ♞

**▶ Demo online:** https://amedgit.github.io/chess_academy/ · **Código:** https://github.com/amedgit/chess_academy

Dos laboratorios en uno: **celadas** para aprender a no caer y **lecciones de aperturas clásicas** para construir un repertorio con fundamento. Todo funciona en el navegador, sin cuentas y sin backend, con datos públicos de Lichess y también sin conexión.

- **11 trampas** clásicas · **165 jugadas** verificadas.
- **12 aperturas** · **48 variantes** · **892 jugadas** de teoría.
- 6 modos: 3 de celadas + 3 de aperturas.
- **Estética editorial de revista** (papel cálido, tinta, bosque y tomate): tipografía serif en titulares, sombras de imprenta y el tablero como portada.
- **Tablero grande y protagonista**: ocupa todo el alto disponible, con marco de tinta, barra vertical de evaluación, nota de Stockfish junto a la dificultad, 4 temas (Verde clásico, Madera, Azul noche, Piedra) y biblioteca plegable en escritorio. Arrastrar y soltar, jugadas legales, promoción (incluida la subpromoción a caballo), flechas y resaltados.
- Progreso, sellos, XP y rangos guardados en `localStorage`.
- **Datos de Lichess en cada posición**: explorador de maestros, evaluación de Stockfish en la nube, partidas reales y frecuencia de la línea. Termómetro de la trampa en el momento crítico.
- **Explorador de Lichess por nivel** (opcional): pega un token personal y consulta estadísticas de todos los niveles o por franjas de rating.
- **Radar de celadas**: analiza tus últimas partidas públicas de Lichess por usuario o importa un PGN y descubre en qué trampas caes, cuáles tiendes y qué aperturas juegas.
- **Puzzle del día y Lichess TV** en directo.
- **Jugar la posición contra Stockfish** (WASM local, sin servidor).
- **Compartir progreso** con una tarjeta PNG generada en el navegador.
- **PWA**: instalable y funcional sin conexión.
- Diseño responsive, sonido opcional y atajos de teclado.

---

## Abrir la página

**Demo online:** [amedgit.github.io/chess_academy](https://amedgit.github.io/chess_academy/).

**Opción 1 — doble clic.** Abre `index.html` directamente. El JavaScript está empaquetado en `js/app.bundle.js` y los datos de Lichess en `js/lichess-data.js`, así que las lecciones y el entrenador funcionan sin servidor. El radar, el puzzle del día, la TV, el service worker (PWA) y Stockfish necesitan abrirse por `http://` o `https://`.

**Opción 2 — servidor local** (recomendado si vas a editar o probar todo):

```bash
npm run serve
# http://127.0.0.1:8899
```

También vale cualquier servidor estático: `python3 -m http.server`, `npx serve`, etc. En producción funciona en GitHub Pages, Cloudflare Pages, Netlify o cualquier hosting estático (todo son archivos).

---

## Las dos bibliotecas

El selector de la parte superior de la biblioteca cambia entre **Celadas** y **Aperturas**.

- En **Celadas** practicas la trampa desde los tres papeles: aprenderla, tenderla y defenderte.
- En **Aperturas** estudias una línea clásica con sus variantes: primero con explicaciones, después reproduciéndola de memoria y, por último, encontrando el error.

### Modos de celadas

| Modo | Qué haces |
| --- | --- |
| **Aprender** | Recorres la línea jugada a jugada. Cada movimiento tiene su explicación, su veredicto (`!!`, `!?`, `??`) y flechas cuando las necesita. |
| **Atacar** | Juegas el bando que tiende la trampa. El rival comete sus errores; tú tienes que encontrar cada golpe. Si fallas, te da una pista y puedes reintentar. |
| **Defenderte** | La app te sienta en la silla de la víctima, justo en el momento crítico. Una jugada decide: caes en la celada o te salvas. |

### Modos de aperturas

| Modo | Qué haces |
| --- | --- |
| **Lección** | Recorres la variante con una nota por jugada, las jugadas clave marcadas con ★ y el plan de la apertura. |
| **Practicar** | Juegas el bando que elijas y la app responde por el otro. Tienes que reproducir la variante de memoria. |
| **Reto** | La app juega un fragmento de la línea y te muestra una **candidata** que no es la jugada de la teoría. Tú tienes que encontrar la jugada correcta. |

En **Practicar** puedes cambiar de bando con el selector **Blancas / Negras**: la app responde por el contrario. La lección y el reto usan el bando que toca en la línea.

Cada trampa tiene tres sellos: **Aprender**, **Atacar** y **Defenderte**.
Cada variante de apertura tiene otros tres: **Lección**, **Práctica** y **Reto**.

| Sello | XP |
| --- | --- |
| Trampa: Aprender | 15 |
| Trampa: Atacar | 30 |
| Trampa: Defenderte | 25 |
| Apertura: Lección | 10 |
| Apertura: Práctica | 20 |
| Apertura: Reto | 15 |

El rango sube con la XP total: Peón → Caballo → Alfil → Torre → Dama → Rey → Gran Maestro.

> El progreso se guarda en el navegador (`localStorage`). El botón «Borrar progreso» está en el diálogo de ayuda (`?`).

---

## Datos de Lichess (Plan A: sin backend)

Todo lo que usa Lichess es público y se consulta desde el navegador. No hay servidor propio ni claves en el repositorio.

### En cada lección: «Datos de Lichess»

| Qué verás | De dónde sale |
| --- | --- |
| **Explorador de maestros**: % blancas/tablas/negras, jugadas más frecuentes y partidas reales | `https://explorer.lichess.ovh/masters` (abierto sin cuenta desde noviembre de 2026) |
| **Frecuencia de la línea**: % de partidas que juegan la siguiente jugada de la teoría | Datos precalculados del explorador de maestros |
| **Termómetro de la trampa**: % que juega el error en la posición crítica y % de las defensas correctas | Datos precalculados del explorador de maestros (o de Lichess por nivel si usas token) |
| **Evaluación en la nube**: nota, barra, línea principal y profundidad | `https://lichess.org/api/cloud-eval` |
| **Analizar en Lichess** | Enlace a `lichess.org/analysis/{fen}` con la posición actual |
| **Base de datos Lichess por nivel** (opcional) | `https://explorer.lichess.ovh/lichess` con tu token personal |

Además, el tablero principal muestra una **barra vertical de evaluación** a la izquierda (desde el punto de vista de las blancas, se invierte al girar el tablero) y un **badge con la nota** junto a la dificultad. El botón de la paleta (junto a «Analizar en Lichess») cambia entre cuatro temas: Verde clásico, Madera, Azul noche y Piedra. El botón ☰ pliega/despliega la biblioteca en escritorio para dar más espacio al tablero; ambos ajustes se recuerdan en `localStorage` (`trampas-view-v1`).

Los datos de maestros y la evaluación en la nube se **precalculan** con `npm run lichess:update` para las 796 posiciones únicas de las líneas (784 tienen algún dato; el resto muestra «sin datos» con enlace al análisis) y se guardan en `js/lichess-data.js`. Así la web sigue siendo estática, rápida y offline.

**Importante (cambio de Lichess de 2026):** el explorador de partidas de Lichess (`/lichess`) exige autenticación desde marzo de 2026; el de maestros (`/masters`) volvió a abrirse en noviembre de 2026. Por eso, sin token se muestra la base de maestros y, si quieres estadísticas por nivel (todos, ≤1400, 1600–1800, 2000, ≥2200), elige una opción «Lichess · …» en el desplegable **Base de datos** y pega un token personal creado en `https://lichess.org/account/oauth/token`. El token se guarda solo en tu navegador (`localStorage`), se envía únicamente a `explorer.lichess.ovh` y el límite de Lichess es de 20 peticiones/minuto (la web encola y cachea 12 h).

### Radar de celadas (botón 🎯 de la barra superior)

- **Usuario de Lichess**: descarga sus últimas partidas públicas con `GET https://lichess.org/api/games/user/{usuario}` (NDJSON) y las analiza con `chess.js`. No requiere login. Lichess puede rechazar peticiones con *user-agents* automatizados; desde un navegador normal funciona.
- **Importar PGN**: pega o arrastra un archivo `.pgn` con una o varias partidas. Funciona 100 % offline (no sale del navegador).
- Detecta en qué celadas **caíste**, cuáles **tendiste** o **esquivaste**, y qué aperturas juegas (con V/E/D si analizas un usuario). Cada tarjeta enlaza a la lección o a la práctica (ataque/defensa).
- Solo analiza partidas estándar desde la posición inicial; ignora variantes y posiciones personalizadas.

### Puzzle del día, Lichess TV y retransmisiones (botón 📺)

- **Puzzle del día**: `GET https://lichess.org/api/puzzle/daily`; se muestra el tablero con el último movimiento resaltado, rating, temas traducidos y enlaces para resolverlo o analizarlo en Lichess. Se guarda el último para consultarlo sin conexión.
- **Lichess TV**: iframe oficial `https://lichess.org/tv/frame?theme=brown&bg=dark&lang=es`, más canales en directo (`/api/tv/channels`).
- **Retransmisiones**: `GET https://lichess.org/api/broadcast/top`.

### Jugar contra Stockfish (botón ♟ de la esquina del tablero)

- Abre la posición que estás viendo en un tablero aparte y juegas contra **Stockfish 10 (WASM)** cargado en tu navegador (`js/engine/stockfish.js` + `stockfish.wasm`).
- Eliges bando (Blancas/Negras), nivel (Fácil/Medio/Difícil/Experto), puedes reiniciar, deshacer, girar y ver la evaluación y las jugadas.
- Es un motor GPLv3 (ver `THIRD_PARTY_NOTICES.md` y `js/engine/LICENSE-stockfish.txt`).

### Compartir progreso y PWA

- **Compartir progreso** (en el diálogo `?`): genera una tarjeta PNG con rango, XP y progreso; permite descargarla, copiarla o compartirla con `navigator.share`.
- **PWA**: `manifest.webmanifest`, iconos en `icons/` y service worker `sw.js`. Cachea la app, los datos precalculados y las respuestas GET de la API de Lichess; si no hay conexión, todo lo precalculado y el último puzzle siguen disponibles. Si publicas cambios importantes, sube la constante `VERSION` de `sw.js`.

### Privacidad

- El progreso, el token opcional, la caché del explorador, el último puzzle y los ajustes de vista (tema del tablero y biblioteca plegada, clave `trampas-view-v1`) viven en `localStorage`.
- El radar de PGN no envía nada; el de usuario solo consulta partidas públicas a Lichess.
- No hay analítica, cookies de terceros ni servidor propio. El iframe de Lichess TV es el único contenido externo embebido.

---

## Catálogo

### Celadas (11 trampas · 165 jugadas)

| # | Trampa | ECO | Resultado | Bando |
| --- | --- | --- | --- | --- |
| 1 | Mate del Pastor | C20 | Mate | Blancas |
| 2 | Mate del Loco | A00 | Mate | Negras |
| 3 | Mate de Légal | C41 | Mate | Blancas |
| 4 | Gambito Blackburne-Shilling | C50 | Mate | Negras |
| 5 | Gambito Stafford | C42 | Mate | Negras |
| 6 | Trampa de Owen | B00 | Mate | Blancas |
| 7 | Gambito Englund | A40 | Mate | Negras |
| 8 | El Arca de Noé | C60 | Gana pieza | Negras |
| 9 | Trampa Réti (Caro-Kann) | B15 | Mate | Blancas |
| 10 | Defensa Damiano | C40 | Mate | Blancas |
| 11 | Trampa de Lasker | D08 | Gana pieza | Negras |

### Aperturas (12 aperturas · 48 variantes · 892 jugadas)

| Apertura | ECO | Variantes |
| --- | --- | --- |
| Apertura Italiana | C50-C59 | Giuoco Piano · Giuoco Pianissimo · Gambito Evans · Defensa de los Dos Caballos |
| Ruy Lopez (Española) | C60-C99 | Cerrada (Morphy) · Defensa Berlín · Ataque Marshall · Variante Abierta |
| Defensa Siciliana | B20-B99 | Najdorf · Dragón · Scheveningen · Sveshnikov |
| Defensa Francesa | C00-C19 | Clásica · Winawer · Tarrasch · Avance |
| Defensa Caro-Kann | B10-B19 | Clásica · Avance · Cambio · Ataque Panov |
| Gambito de Dama | D06-D69 | Ortodoxa · Eslava · Semieslava (Moscú) · Aceptado |
| Defensa India de Rey | E60-E99 | Clásica · Sämisch · Cuatro Peones · Averbakh |
| Apertura Inglesa | A10-A39 | Simétrica · Reversa Siciliana · Sistema Botvinnik · Inglesa con d4 |
| Defensa Nimzoindia | E20-E59 | Rubinstein · Sämisch · Leningrado · Sistema 4.Qc2 |
| Defensa Grünfeld | D80-D99 | Cambio clásico · Sistema Ruso · Cambio con O-O-O · Sistema moderno |
| Defensa Escandinava | B01 | Línea 3...Qa5 · 3...Qd6 · 3...Qd8 · Gambito 2...Nf6 |
| Apertura London | D02 | London clásico · contra la India de Rey · contra ...c5 · con ...c6 y ...Bf5 |

Las líneas de celadas están verificadas con [`chess.js`](https://github.com/jhlywa/chess.js): legalidad, SAN canónico, turnos, mates y defensas alternativas. Las 48 variantes de apertura pasan el mismo control de legalidad y SAN.

---

## Estructura del proyecto

```
.
├── index.html                # Interfaz
├── manifest.webmanifest      # PWA
├── sw.js                     # Service worker (offline)
├── icons/                    # Iconos PWA (192, 512, apple-touch)
├── css/styles.css            # Diseño completo, responsive
├── js/
│   ├── data.js               # Catálogo de trampas
│   ├── openings.js           # Catálogo de aperturas y variantes  ← aquí se añaden
│   ├── board.js              # Tablero: piezas, arrastre, flechas, promoción
│   ├── sound.js              # Efectos con WebAudio
│   ├── lichess.js            # Cliente de APIs públicas de Lichess y caché
│   ├── radar.js              # Detección de trampas/aperturas en partidas y PGN
│   ├── engine.js             # Envoltorio de Stockfish (Web Worker)
│   ├── lichess-data.js       # Datos precalculados (generado; 784 posiciones con datos)
│   ├── app.js                # Modos, progreso, render, eventos y funciones nuevas
│   ├── app.bundle.js         # Build listo para el navegador (generado)
│   ├── engine/               # Stockfish 10 WASM + licencia GPLv3
│   ├── vendor/chess.js       # Motor de reglas (ESM, local)
│   └── pieces/*.svg          # Piezas cburnett (12 SVG)
└── tools/
    ├── validate.mjs          # Valida las trampas
    ├── validate-openings.mjs # Valida aperturas y variantes
    ├── build.mjs             # Empaqueta js/app.js → js/app.bundle.js
    ├── fetch-lichess.mjs     # Regenera js/lichess-data.js (maestros + cloud eval)
    ├── check.mjs             # Pruebas rápidas de líneas
    └── *.cjs                 # Tests de humo con Playwright
```

### Editar y compilar

El navegador carga `js/app.bundle.js` y `js/lichess-data.js`. Si tocas `js/*.js` (menos `lichess-data.js`) o `css/styles.css`:

```bash
cd tools && npm install     # solo la primera vez (esbuild + chess.js + playwright-core, y las deps de fetch-lichess.mjs)
cd ..
npm run build               # regenera js/app.bundle.js
npm run watch               # o modo vigilancia
npm run validate            # valida trampas + aperturas
npm run lichess:update      # regenera js/lichess-data.js (incremental; --refresh para todo)
```

- `fetch-lichess.mjs` usa la caché HTTP de `tools/.cache/lichess/` (ignorada por git), así que puedes interrumpirlo y relanzarlo. Tarda unos minutos y necesita conexión. Opciones: `node tools/fetch-lichess.mjs --refresh`, `--limit=20`.
- Si añades trampas o variantes nuevas, ejecuta `npm run lichess:update` para que sus posiciones tengan datos.
- El CSS y los SVG no necesitan build. Si cambias archivos estáticos importantes, sube `VERSION` en `sw.js` para invalidar la caché PWA.
- Para probar todo en local: `npm run serve` y abre `http://127.0.0.1:8899`.

---

## Añadir una trampa nueva

Añade un objeto a `TRAPS` en `js/data.js`:

```js
{
  id: 'mi-trampa',
  name: 'Mi trampa',
  eco: 'C99',
  family: 'abiertas',        // abiertas | semiabiertas | cerradas | flancos
  difficulty: 2,             // 1..3
  side: 'white',             // bando que ejecuta la trampa
  result: 'mate',            // mate | material
  tagline: 'Una frase corta.',
  intro: 'Qué va a aprender el usuario.',
  keyIdea: 'La lección de fondo.',
  finishNote: 'Cómo termina y por qué funciona.',
  moves: [
    { san: 'e4', note: 'Explicación.', verdict: 'book' }, // book|good|trap|best|blunder|only
    // ...
  ],
  criticalPly: 5,            // índice 0-based de la jugada de la víctima
  safe: [{ san: 'g6', note: 'Defensa que evita la celada.' }],
}
```

- La última jugada debe ser del bando `side`.
- Si `result` es `'mate'`, la posición final debe ser mate real.
- `criticalPly` debe ser el turno del bando contrario a `side`.

## Añadir una apertura o variante

Añade un objeto a `OPENINGS` en `js/openings.js`:

```js
{
  id: 'mi-apertura',
  name: 'Mi apertura',
  eco: 'C99',
  family: 'abiertas',        // abiertas | semiabiertas | cerradas | flancos
  side: 'white',             // bando de la lección y la práctica por defecto
  tagline: 'Una frase corta.',
  intro: 'Qué es y por qué importa.',
  keyIdea: 'La idea central.',
  plans: ['Plan 1', 'Plan 2', 'Plan 3'],
  structure: 'Estructura de peones típica.',
  variations: [
    {
      id: 'mi-variante',
      name: 'Mi variante',
      eco: 'C99',
      difficulty: 2,
      idea: 'La idea de la variante.',
      plan: 'El plan para ambos bandos.',
      finish: 'Cómo queda la posición y qué se juega después.',
      line: [
        { san: 'e4', note: 'Explicación.', key: true }, // key marca la jugada con ★
        // ...
      ],
    },
  ],
}
```

- La línea puede acabar en jugada de cualquiera de los dos bandos; la práctica y el reto terminan cuando se agota la línea o cuando toca la jugada clave.
- En **Practicar** se puede elegir Blancas o Negras; en **Lección** se usa el bando `side`.
- El **Reto** elige una jugada marcada con `key` (a partir del cuarto ply) y muestra una candidata legal que no es la de la línea. Cuantas más jugadas `key` tenga la variante, más posiciones tendrá el reto.
- Usa el SAN que produce `chess.js` (`O-O`, `fxg1=N+`, etc.).

Valida y compila:

```bash
npm run validate
npm run build
```

El validador comprueba ids duplicados, campos obligatorios, legalidad, SAN canónico, estructura de la línea, flechas/círculos y que las notas no estén vacías.

---

## Notas de diseño y límites

- **Los modos de entrenamiento son guiones verificados**, no partidas libres. En Defenderte, cualquier jugada que no sea el anzuelo cuenta como «te salvaste»: es una lección de reconocimiento. Para jugar de verdad desde cualquier posición está el botón **♟ Jugar la posición** contra Stockfish.
- **La práctica de aperturas es reproducción de la línea**, no una partida libre: la app responde con el guion. Puedes elegir el bando.
- **El Reto usa una candidata generada automáticamente** (una jugada legal distinta de la de la teoría), no un error validado por un motor.
- **Los datos de maestros no son estadísticas de tu nivel**: son partidas de maestros. Para ver tu franja de rating hace falta el token personal opcional (el explorador general de Lichess pide autenticación desde 2026). Por eso muchos termómetros marcan 0 % en maestros: los maestros no caen en esas trampas.
- **El radar solo reconoce las 11 trampas y las 48 variantes del catálogo**, y solo posiciones estándar desde el inicio. No detecta transposiciones ni errores fuera de la teoría.
- **El radar de usuario depende de la API de Lichess**: si el navegador es automatizado o Lichess limita las peticiones, puede responder 404/429. El PGN funciona siempre offline.
- **Stockfish es la versión 10 (WASM)** para mantener la web ligera (~1,4 MB con fallback). Juega bien, pero no es la última versión ni tiene NNUE.
- **El explorador de maestros y cloud eval se actualizan cuando ejecutas `npm run lichess:update`.** La fecha de actualización se muestra en el panel de datos. Si una posición no tiene evaluación en la nube, se enlaza al análisis de Lichess.
- **El progreso es local.** No hay cuentas ni servidor. Borrar los datos del navegador borra el progreso (y el token si lo guardaste).
- **La subpromoción está soportada** (Trampa de Lasker) y el selector de promoción ofrece caballo.
- **Accesibilidad**: foco visible, `prefers-reduced-motion`, textos alternativos y atajos (`←`, `→`, `Espacio`, `F`).

### Próximos pasos sugeridos

- Token/OAuth opcional para estadísticas de tu propia cuenta y sincronización del progreso (Plan B).
- Más aperturas: Holandesa, India de Dama, Ataque Indio de Rey, Escocesa, Vienesa.
- Errores curados por variante para el Reto, con explicación de por qué la candidata es mala.
- Repetición espaciada: proponer justo las variantes que estás a punto de olvidar.
- Radar con transposiciones y aperturas fuera del catálogo.
- Exportar/importar progreso y PGN.

---

## Créditos

- Piezas: [cburnett](https://github.com/lichess-org/lila/tree/master/public/piece/cburnett), CC BY-SA 3.0, vía [lichess.org](https://lichess.org).
- Reglas y SAN: [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause).
- Datos y servicios: [Lichess](https://lichess.org) (explorador de maestros y de partidas, evaluación en la nube, API de partidas, puzzle del día, TV y retransmisiones). Este proyecto no está afiliado a Lichess.
- Motor: [Stockfish.js](https://github.com/nmrugg/stockfish.js) 10 (GPLv3), copia de la licencia en `js/engine/LICENSE-stockfish.txt`.
- Tipografías: las del sistema.
- Textos, líneas y diseño: hechos para este proyecto.

Hecho para entrenar la memoria táctica, entender las aperturas clásicas y no volver a caer en el mate del pastor. ♟️
