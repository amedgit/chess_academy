# Trampas de Apertura ♞

**▶ Demo online:** https://amedgit.github.io/chess_academy/ · **Código:** https://github.com/amedgit/chess_academy

Dos laboratorios en uno: **celadas** para aprender a no caer y **lecciones de aperturas clásicas** para construir un repertorio con fundamento. Todo funciona en el navegador, sin cuentas, sin motor y sin conexión.

- **11 trampas** clásicas · **165 jugadas** verificadas.
- **12 aperturas** · **48 variantes** · **892 jugadas** de teoría.
- 6 modos: 3 de celadas + 3 de aperturas.
- Tablero propio con arrastrar y soltar, jugadas legales, promoción (incluida la subpromoción a caballo), flechas y resaltados.
- Progreso, sellos, XP y rangos guardados en `localStorage`.
- Diseño responsive, sonido opcional y atajos de teclado.

---

## Abrir la página

**Demo online:** [amedgit.github.io/chess_academy](https://amedgit.github.io/chess_academy/).

**Opción 1 — doble clic.** Abre `index.html` directamente. El JavaScript está empaquetado en `js/app.bundle.js`, así que no necesitas servidor ni instalar nada.

**Opción 2 — servidor local** (recomendado si vas a editar):

```bash
npm run serve
# http://127.0.0.1:8899
```

También vale cualquier servidor estático: `python3 -m http.server`, `npx serve`, etc.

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
├── css/styles.css            # Diseño completo, responsive
├── js/
│   ├── data.js               # Catálogo de trampas
│   ├── openings.js           # Catálogo de aperturas y variantes  ← aquí se añaden
│   ├── board.js              # Tablero: piezas, arrastre, flechas, promoción
│   ├── sound.js              # Efectos con WebAudio
│   ├── app.js                # Modos, progreso, render y eventos
│   ├── app.bundle.js         # Build listo para el navegador (generado)
│   ├── vendor/chess.js       # Motor de reglas (ESM, local)
│   └── pieces/*.svg          # Piezas cburnett (12 SVG)
└── tools/
    ├── validate.mjs          # Valida las trampas
    ├── validate-openings.mjs # Valida aperturas y variantes
    ├── build.mjs             # Empaqueta js/app.js → js/app.bundle.js
    ├── check.mjs             # Pruebas rápidas de líneas
    └── *.cjs                 # Tests de humo con Playwright
```

### Editar y compilar

El navegador carga `js/app.bundle.js`. Si tocas `js/data.js`, `js/openings.js`, `js/app.js`, `js/board.js` o `css/styles.css`:

```bash
cd tools && npm install     # solo la primera vez (esbuild + chess.js + playwright-core)
cd ..
npm run build               # regenera js/app.bundle.js
npm run watch               # o modo vigilancia
npm run validate            # valida trampas + aperturas
```

El CSS y los SVG no necesitan build.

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

## Notas de diseño y límites (v1)

- **No hay motor de ajedrez.** Las líneas son guiones verificados. En el modo Defenderte, cualquier jugada que no sea el anzuelo cuenta como «te salvaste»: es una lección de reconocimiento, no una partida completa.
- **La práctica de aperturas es reproducción de la línea**, no una partida libre: la app responde con el guion. Puedes elegir el bando.
- **El Reto usa una candidata generada automáticamente** (una jugada legal distinta de la de la teoría), no un error validado por un motor. La idea es entrenar la memoria de la línea y la atención; si quieres, se pueden sustituir por errores concretos por variante.
- **El progreso es local.** No hay cuentas ni servidor. Borrar los datos del navegador borra el progreso.
- **La subpromoción está soportada** (Trampa de Lasker) y el selector de promoción ofrece caballo.
- **Accesibilidad**: foco visible, `prefers-reduced-motion`, textos alternativos y atajos (`←`, `→`, `Espacio`, `F`).

### Próximos pasos sugeridos

- Integrar **Stockfish WASM** para un modo «juega libre» y evaluar desviaciones.
- Más aperturas: Holandesa, India de Dama, Ataque Indio de Rey, Escocesa, Vienesa.
- Errores curados por variante para el Reto, con explicación de por qué la candidata es mala.
- Repetición espaciada: proponer justo las variantes que estás a punto de olvidar.
- Exportar/importar progreso y PGN.

---

## Créditos

- Piezas: [cburnett](https://github.com/lichess-org/lila/tree/master/public/piece/cburnett), CC BY-SA 3.0, vía [lichess.org](https://lichess.org).
- Reglas y SAN: [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause).
- Tipografías: las del sistema. Sin peticiones externas.
- Textos, líneas y diseño: hechos para este proyecto.

Hecho para entrenar la memoria táctica, entender las aperturas clásicas y no volver a caer en el mate del pastor. ♟️
