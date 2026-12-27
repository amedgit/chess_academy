/* Pruebas de humo de las funciones Lichess (Plan A):
   datos de maestros, filtro de populares, radar PGN, explorador por nivel
   (mock), compartir, Stockfish local y vista de aperturas.
   Uso: npm run serve (en otra terminal) y node tools/lichess-flow.cjs */
const { chromium } = require('playwright-core');

const UA =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const clickSq = async (page, root, sq) => {
  await page.click(`${root} .sq[data-square="${sq}"]`);
  await page.waitForTimeout(70);
};
let failures = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? '✅' : '❌'} ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures++;
};

(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/local/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox'],
  });
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 950 },
    userAgent: UA,
    serviceWorkers: 'block',
    acceptDownloads: true,
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  const xRequests = [];
  await page.route('https://explorer.lichess.ovh/lichess**', async (route) => {
    const url = new URL(route.request().url());
    const fen = url.searchParams.get('fen') || '';
    xRequests.push({
      ratings: url.searchParams.get('ratings'),
      auth: route.request().headers()['authorization'],
    });
    const body = fen.startsWith('r1bqkbnr/pppp1ppp/2n5/4p2Q')
      ? {
          white: 600,
          draws: 200,
          black: 200,
          moves: [
            { san: 'Nf6', uci: 'g8f6', white: 370, draws: 0, black: 0 },
            { san: 'g6', uci: 'g7g6', white: 100, draws: 120, black: 150 },
            { san: 'Qe7', uci: 'd8e7', white: 80, draws: 70, black: 50 },
          ],
          topGames: [],
        }
      : {
          white: 300,
          draws: 200,
          black: 500,
          moves: [
            { san: 'e4', uci: 'e2e4', white: 200, draws: 100, black: 200 },
            { san: 'd4', uci: 'd2d4', white: 100, draws: 100, black: 300 },
          ],
          topGames: [],
        };
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify(body),
    });
  });

  await page.goto('http://127.0.0.1:8899/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  if (await page.locator('#welcomeDialog[open]').count()) await page.click('#startBtn');
  await page.waitForTimeout(400);

  // 1. Panel de datos de Lichess (maestros + cloud eval)
  const card = (await page.locator('#lsCard').innerText()).replace(/\s+/g, ' ');
  check('Panel Datos de Lichess visible', (await page.locator('#lsCard').count()) === 1);
  check('Explorador de maestros con partidas', /3\.0M partidas/.test(card), card.slice(0, 70));
  check('Evaluación en la nube de Stockfish', /STOCKFISH · NUBE/i.test(card) && /\+0\.19/.test(card));
  check('Enlace Analizar en Lichess', /lichess\.org\/analysis\//.test(await page.getAttribute('#analyzeLink', 'href')));

  // 2. Termómetro en la posición crítica
  for (let i = 0; i < 5; i++) {
    await page.click('[data-act="nextMove"]');
    await page.waitForTimeout(120);
  }
  const thermo = (await page.locator('.ls-thermo').innerText().catch(() => '')).replace(/\s+/g, ' ');
  check('Termómetro de la trampa en el ply crítico', /Nf6/.test(thermo) && /g6/.test(thermo), thermo.slice(0, 80));

  // 3. Filtro de populares
  await page.click('#popularBtn');
  await page.waitForTimeout(250);
  const popCount = await page.locator('.trap-card').count();
  check('Filtro Populares reduce la biblioteca', popCount > 0 && popCount < 11, `${popCount} trampas`);
  await page.click('#popularBtn');
  await page.waitForTimeout(200);

  // 4. Radar PGN
  await page.click('#radarBtn');
  await page.waitForTimeout(250);
  await page.click('[data-radar-tab="pgn"]');
  const pgn = `[Event "Mate del Pastor"]
[White "Alice"]
[Black "Bob"]
[Result "1-0"]

1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0

[Event "Defensa"]
[White "Carlos"]
[Black "Dani"]
[Result "1/2-1/2"]

1. e4 e5 2. Bc4 Nc6 3. Qh5 g6 4. Qf3 Nf6 1/2-1/2

[Event "Italiana"]
[White "Eva"]
[Black "Fran"]
[Result "1/2-1/2"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Bd2 Bxd2+ 8. Nbxd2 d5 9. exd5 Nxd5 10. O-O O-O 1/2-1/2`;
  await page.fill('#pgnText', pgn);
  await page.click('#pgnRun');
  await page.waitForTimeout(500);
  const trapCards = await page.locator('.radar-card[data-trap]').evaluateAll((els) =>
    els.map((e) => e.dataset.trap + '|' + e.querySelector('.radar-pills').innerText.replace(/\s+/g, ' ')),
  );
  check(
    'Radar PGN detecta Mate del Pastor (cae y esquiva)',
    trapCards.length === 1 && /mate-del-pastor/.test(trapCards[0]) && /Cayeron 1/.test(trapCards[0]) && /Se salvaron 1/.test(trapCards[0]),
    trapCards.join(' ; '),
  );
  check(
    'Radar PGN reconoce la Apertura Italiana',
    (await page.locator('.radar-card:not([data-trap]) h4').allInnerTexts()).includes('Apertura Italiana'),
  );
  await page.click('.radar-card[data-trap] [data-radar-practice]');
  await page.waitForTimeout(700);
  check(
    'Radar lanza la práctica de defensa',
    (await page.locator('#radarDialog[open]').count()) === 0 && (await page.locator('.mode-tab.active').innerText()).trim() === 'Defenderte',
  );
  await page.click('.mode-tab[data-mode="learn"]');
  await page.waitForTimeout(300);

  // 5. Explorador Lichess por nivel con token (mock)
  await page.selectOption('#lsSource', 'low');
  await page.waitForTimeout(250);
  check('Pide token para el explorador Lichess', (await page.locator('.ls-token-box').count()) === 1);
  await page.fill('#lsTokenInput', 'test-token-abc');
  await page.click('[data-ls="saveToken"]');
  await page.waitForFunction(() => /partidas/.test(document.querySelector('#lsLiveBody')?.innerText || ''), null, { timeout: 8000 });
  check(
    'Consulta /lichess con ratings y Authorization',
    xRequests.length >= 1 && xRequests[0].ratings === '1000,1200,1400' && xRequests[0].auth === 'Bearer test-token-abc',
    JSON.stringify(xRequests[0] || {}),
  );
  for (let i = 0; i < 5; i++) {
    await page.click('[data-act="nextMove"]');
    await page.waitForTimeout(150);
  }
  await page.waitForFunction(() => /Nf6/.test(document.querySelector('.ls-thermo')?.innerText || ''), null, { timeout: 12000 });
  const liveThermo = (await page.locator('.ls-thermo').innerText()).replace(/\s+/g, ' ');
  check('Termómetro por nivel (37 %)', /37%/.test(liveThermo) && (await page.locator('.ls-thermo').getAttribute('class')).includes('hot'), liveThermo.slice(0, 70));
  await page.selectOption('#lsSource', 'masters');
  await page.waitForTimeout(250);
  await page.click('[data-ls="forgetToken"]');
  await page.waitForTimeout(200);
  check('Olvidar token guardado', !(await page.evaluate(() => JSON.parse(localStorage.getItem('trampas-lichess-v1') || '{}').token)));

  // 6. Compartir
  await page.click('#helpBtn');
  await page.waitForTimeout(250);
  await page.click('#shareBtn');
  await page.waitForTimeout(350);
  const dataLen = await page.evaluate(() => document.querySelector('#shareCanvas').toDataURL('image/png').length);
  check('Tarjeta para compartir generada', dataLen > 20000, `${dataLen} bytes (dataURL)`);
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 5000 }).catch(() => null),
    page.click('#shareDownload'),
  ]);
  check('Descarga PNG', download && download.suggestedFilename() === 'trampas-de-apertura.png');
  await page.click('#shareDialog [data-close="shareDialog"]');
  await page.waitForTimeout(200);

  // 7. Stockfish local (desde la posición inicial, blancas juegan)
  await page.click('[data-act="first"]');
  await page.waitForTimeout(250);
  await page.click('#engineBtn');
  await page.waitForTimeout(1200);
  check('Diálogo Jugar la posición abierto', (await page.locator('#engineDialog[open]').count()) === 1);
  await page.selectOption('#engineLevel', 'easy');
  await clickSq(page, '#engineBoard', 'e2');
  await clickSq(page, '#engineBoard', 'e4');
  await page
    .waitForFunction(
      () =>
        document.querySelectorAll('#engineMoves .em-pair').length >= 1 &&
        document.querySelector('#engineStatusText').textContent === 'Tu turno',
      null,
      { timeout: 20000 },
    )
    .catch(() => {});
  const movesTxt = (await page.locator('#engineMoves').innerText()).replace(/\s+/g, ' ');
  check('Stockfish responde a e4', /1\. e4 \S+/.test(movesTxt), movesTxt);
  await page.click('#engineUndo');
  await page.waitForTimeout(300);
  check('Deshacer vuelve a la posición inicial', /Sin jugadas/.test(await page.locator('#engineMoves').innerText()));
  await page.click('#engineDialog [data-close="engineDialog"]');
  await page.waitForTimeout(250);

  // 8. Vista de aperturas
  await page.click('.view-btn[data-view="openings"]');
  await page.waitForTimeout(350);
  check('Datos de Lichess en lecciones de apertura', (await page.locator('#lsCard').count()) === 1 && /Explorador de maestros/.test(await page.locator('#lsCard').innerText()));
  check('Sin errores de JavaScript', errors.length === 0, errors.slice(0, 2).join(' | '));

  await ctx.close();
  await browser.close();
  console.log(failures ? `\n${failures} comprobación(es) fallaron` : '\nTodo OK');
  process.exit(failures ? 1 : 0);
})();
