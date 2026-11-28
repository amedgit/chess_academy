const { chromium } = require('playwright-core');
const clickSquare = async (page, sq) => { await page.click(`.sq[data-square="${sq}"]`); await page.waitForTimeout(70); };
const move = async (page, from, to) => { await clickSquare(page, from); await clickSquare(page, to); };

(async () => {
  const { Chess } = await import('chess.js');
  const { getOpening } = await import('../js/openings.js');
  const browser = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  const errors = [];
  page.on('pageerror', (e) => { errors.push(e.message); console.log('PAGEERROR:', e.message); });
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE:', m.text().slice(0, 200)); });
  await page.goto('http://127.0.0.1:8899/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  if (await page.locator('#welcomeDialog[open]').count()) await page.click('#startBtn');
  await page.waitForTimeout(300);
  await page.click('.view-btn[data-view="openings"]');
  await page.waitForTimeout(300);

  console.log('openings cards:', await page.locator('.trap-card[data-id]').count());
  console.log('sidebar:', await page.textContent('#sideDominated'), '| footer:', await page.textContent('#sideFootText'));
  console.log('mode tabs:', await page.locator('.mode-tab').evaluateAll((els) => els.map((e) => e.textContent.trim())));

  // ---------- Flancos filter + Inglesa ----------
  await page.click('.chip[data-family="flancos"]');
  await page.waitForTimeout(250);
  console.log('flancos cards:', await page.locator('.trap-card').count(), '| chips:', await page.locator('.chip').evaluateAll((els) => els.map((e) => e.textContent)));
  await page.click('.trap-card[data-id="inglesa"]');
  await page.waitForTimeout(300);
  console.log('english variants:', await page.locator('.var-chip').count(), '| stage:', await page.textContent('#stageTitle'));
  await page.click('.chip[data-family="all"]');

  // ---------- Practice side toggle (Sicilian: default Black -> White) ----------
  await page.click('.trap-card[data-id="siciliana"]');
  await page.waitForTimeout(300);
  await page.click('.var-chip[data-var="najdorf"]');
  await page.waitForTimeout(250);
  await page.click('.mode-tab[data-mode="execute"]');
  await page.waitForTimeout(1200); // app plays e4
  console.log('sicilian default badge:', await page.textContent('#stageSideBadge'), '| status:', await page.textContent('#statusText'));
  await page.click('[data-practice-side="white"]');
  await page.waitForTimeout(500);
  console.log('after toggle badge:', await page.textContent('#stageSideBadge'), '| status:', await page.textContent('#statusText'));
  await page.screenshot({ path: '/tmp/opencode/practice-white.png' });
  await move(page, 'e2', 'e4');
  await page.waitForTimeout(900);
  console.log('after white e4, log:', (await page.textContent('.log')).replace(/\s+/g, ' ').trim());

  // ---------- Full domination: lesson + practice + quiz on Italiana/Giuoco ----------
  await page.click('.trap-card[data-id="italiana"]');
  await page.waitForTimeout(300);
  await page.click('[data-act="last"]');
  await page.waitForTimeout(200);
  await page.click('[data-act="markLearned"]');
  await page.waitForTimeout(300);
  console.log('lesson marked; badges:', await page.locator('.panel-content .seal').evaluateAll((els) => els.map((e) => e.className.replace('seal ', '') + ':' + e.textContent)));

  await page.click('.mode-tab[data-mode="execute"]');
  await page.waitForTimeout(300);
  const whiteMoves = [['e2','e4'],['g1','f3'],['f1','c4'],['c2','c3'],['d2','d4'],['c3','d4'],['c1','d2'],['b1','d2'],['e4','d5'],['e1','g1']];
  for (const [f, t] of whiteMoves) { await move(page, f, t); await page.waitForTimeout(820); }
  await page.waitForTimeout(900);
  console.log('practice result:', await page.textContent('.result-title').catch(() => 'NO RESULT'));

  // close result then quiz
  await page.locator('#resultLayer').click({ position: { x: 5, y: 5 } });
  await page.click('.mode-tab[data-mode="quiz"]');
  await page.waitForTimeout(7500);
  const prefix = await page.locator('.log .log-san').allTextContents();
  const badSan = await page.textContent('.quiz-san').catch(() => null);
  console.log('quiz prefix n=', prefix.length, 'bad=', badSan, 'status=', await page.textContent('#statusText'));
  await page.screenshot({ path: '/tmp/opencode/quiz.png' });

  const opening = getOpening('italiana');
  const variation = opening.variations.find((v) => v.id === 'giuoco-piano');
  const board = new Chess();
  for (let i = 0; i < prefix.length; i++) board.move(variation.line[i].san);
  const expectedSan = variation.line[prefix.length].san;
  const expected = board.moves({ verbose: true }).find((m) => m.san === expectedSan);
  const bad = badSan ? board.moves({ verbose: true }).find((m) => m.san === badSan.trim()) : null;
  console.log('expected from data:', expectedSan, expected && `${expected.from}-${expected.to}`, '| bad:', bad && `${bad.from}-${bad.to}`);
  if (bad) {
    await move(page, bad.from, bad.to);
    await page.waitForTimeout(300);
    console.log('bad click feedback:', await page.textContent('#statusText'));
  }
  await move(page, expected.from, expected.to);
  await page.waitForTimeout(800);
  console.log('quiz result:', await page.textContent('.result-title').catch(() => 'NO RESULT'));
  console.log('quiz text:', (await page.textContent('.result-text').catch(() => '')).slice(0, 140));
  console.log('after domination:', await page.textContent('#sideDominated'), '| ring:', await page.textContent('#ringLabel'), '| card:', await page.textContent('.trap-card.active .open-count'));
  console.log('store:', await page.evaluate(() => localStorage.getItem('trampas-apertura-v1')));
  await page.screenshot({ path: '/tmp/opencode/quiz-result.png' });

  console.log('ERRORS:', errors.length);
  await browser.close();
})();
