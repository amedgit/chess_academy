# Avisos de terceros

Este proyecto incluye el siguiente software y recursos de terceros.

## chess.js

Se incluye una copia del motor de reglas `chess.js` en `js/vendor/chess.js` y dentro del bundle `js/app.bundle.js`.

- Proyecto: https://github.com/jhlywa/chess.js
- Licencia: BSD 2-Clause

```
Copyright (c) 2025, Jeff Hlywa (jhlywa@gmail.com)
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice,
   this list of conditions and the following disclaimer.
2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
POSSIBILITY OF SUCH DAMAGE.
```

## Piezas de ajedrez (cburnett)

Los archivos SVG de `js/pieces/` son las piezas de ajedrez de Colin M. L. Burnett (Cburnett), obtenidas del repositorio público de Lichess.

- Autor: Colin M. L. Burnett (Cburnett)
- Origen: https://github.com/lichess-org/lila/tree/master/public/piece/cburnett
- Licencia: Creative Commons Attribution-ShareAlike 3.0 Unported (CC BY-SA 3.0)
- Texto de la licencia: https://creativecommons.org/licenses/by-sa/3.0/

Los SVG de las piezas se distribuyen bajo CC BY-SA 3.0. El código de la aplicación y los textos de las lecciones no forman parte de esos archivos y no se ven afectados por esa licencia concreta.

## Stockfish.js 10 (motor de ajedrez)

Se incluye una copia de Stockfish.js 10 (compilación WebAssembly + JavaScript) en `js/engine/stockfish.js`, `js/engine/stockfish.wasm` y `js/engine/stockfish.asm.js`, junto con su licencia en `js/engine/LICENSE-stockfish.txt`. Se usa para el modo «Jugar la posición».

- Proyecto: https://github.com/nmrugg/stockfish.js
- Motor original: https://github.com/official-stockfish/Stockfish
- Versión incluida: 10.0.2 (paquete npm `stockfish`)
- Licencia: GNU General Public License v3.0 (GPLv3)
- Texto de la licencia: `js/engine/LICENSE-stockfish.txt` (copia incluida en el repositorio)

Stockfish es software libre bajo GPLv3. El código fuente de esta versión se puede obtener en el proyecto enlazado arriba.

## Datos y servicios de Lichess

La aplicación consulta servicios públicos de Lichess y muestra datos derivados de ellos. No está afiliada a Lichess ni patrocinada por Lichess.

- Explorador de aperturas (maestros y partidas): https://explorer.lichess.ovh · documentación: https://lichess.org/api#tag/opening-explorer
- Evaluación en la nube: https://lichess.org/api/cloud-eval
- Partidas públicas de usuario: https://lichess.org/api/games/user/{username}
- Puzzle del día: https://lichess.org/api/puzzle/daily
- TV y retransmisiones: https://lichess.org/tv · https://lichess.org/api/tv/channels · https://lichess.org/api/broadcast/top
- Estado del explorador (autenticación obligatoria para partidas desde marzo de 2026; maestros abierto de nuevo desde noviembre de 2026): https://lichess.org/@/thibault/blog/the-opening-explorer-now-requires-authentication/FSWh9Zg3

Los datos precalculados de `js/lichess-data.js` (explorador de maestros y evaluación en la nube) se obtuvieron con `tools/fetch-lichess.mjs` en la fecha indicada en el propio archivo. Las marcas «Lichess» y sus logotipos pertenecen a sus titulares; aquí solo se usan para atribuir el origen de los datos y enlazar al servicio.

## Iconos PWA

Los iconos de `icons/` son obra derivada de la pieza de caballo cburnett incluida en `js/pieces/` (CC BY-SA 3.0, ver arriba).
