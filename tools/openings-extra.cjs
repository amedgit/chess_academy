const { chromium } = require('playwright-core');

const clickSquare = async (page, sq) => { await page.click(`.sq[data-square="${sq}"]`); await page.waitForTimeout(70); };
const move = async (page, from, to) => { await clickSquare(page, from); await clickSquare(page, to); };

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', headless: true, args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  const errors = [];
  page.on('pageerror', (e) => { errors.push(e.message); console.log('PAGEERROR:', e.message); });
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE:', m.text().slice(0, 200)); });
  await page.goto('http://127.0.0.1:8899/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  if (await page.locator('#welcomeDialog[open]').count()) await page.click('#startBtn');
  await page.waitForTimeout(300);

  // ---------- Sicilian: practice as Black ----------
  await page.click('.view-btn[data-view="openings"]');
  await page.waitForTimeout(300);
  await page.click('.trap-card[data-id="siciliana"]');
  await page.waitForTimeout(300);
  await page.click('.var-chip[data-var="najdorf"]');
  await page.waitForTimeout(300);
  await page.click('.mode-tab[data-mode="execute"]');
  await page.waitForTimeout(1200); // app plays 1.e4
  console.log('sicilian stage:', await page.textContent('#stageTitle'), '| badge:', await page.textContent('#stageSideBadge'), '| result:', await page.textContent('#stageResult'));
  console.log('sicilian practice status:', await page.textContent('#statusText'));
  const blackMoves = [
    ['c7','c5'], ['d7','d6'], ['c5','d4'], ['g8','f6'], ['a7','a6'],
    ['e7','e5'], ['c8','e6'], ['f8','e7'], ['e8','g8'], ['b8','d7'],
  ];
  for (const [f, t] of blackMoves) {
    await move(page, f, t);
    await page.waitForTimeout(900);
  }
  await page.waitForTimeout(900);
  console.log('sicilian practice result:', await page.textContent('.result-title').catch(() => 'NO RESULT'));
  console.log('sicilian result text:', (await page.textContent('.result-text').catch(() => '')).slice(0, 120));
  await page.screenshot({ path: '/tmp/opencode/sicilian-result.png' });

  // ---------- Next variation from the result ----------
  await page.click('.result-actions [data-act="next"]');
  await page.waitForTimeout(500);
  console.log('next variation:', await page.textContent('#stageResult'), '| mode:', await page.locator('.mode-tab.active').textContent());
  console.log('next title:', await page.textContent('#stageTitle'), '| status:', await page.textContent('#statusText'));

  // ---------- Back to traps ----------
  await page.click('.view-btn[data-view="traps"]');
  await page.waitForTimeout(400);
  console.log('back to traps:', await page.textContent('#stageTitle'), '| tabs:', await page.locator('.mode-tab').evaluateAll((els) => els.map((e) => e.textContent.trim())), '| cards:', await page.locator('.trap-card').count());

  // ---------- Mobile openings ----------
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const merr = [];
  m.on('pageerror', (e) => { merr.push(e.message); console.log('MOBILE ERROR:', e.message); });
  await m.goto('http://127.0.0.1:8899/', { waitUntil: 'networkidle' });
  await m.waitForTimeout(1200);
  if (await m.locator('#welcomeDialog[open]').count()) await m.click('#startBtn');
  await m.waitForTimeout(300);
  await m.click('#menuBtn');
  await m.waitForTimeout(300);
  await m.screenshot({ path: '/tmp/opencode/mobile-drawer-views.png' });
  await m.click('.view-btn[data-view="openings"]');
  await m.waitForTimeout(500);
  console.log('mobile stage:', await m.textContent('#stageTitle'), '| board:', await m.locator('#board').boundingBox());
  await m.screenshot({ path: '/tmp/opencode/mobile-openings.png', fullPage: false });
  await m.click('[data-act="nextMove"]');
  await m.waitForTimeout(300);
  await m.screenshot({ path: '/tmp/opencode/mobile-openings-2.png', fullPage: false });
  await m.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await m.waitForTimeout(300);
  await m.screenshot({ path: '/tmp/opencode/mobile-openings-panel.png', fullPage: false });
  console.log('mobile errors:', merr.length);

  // ---------- file:// ----------
  const f = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const ferr = [];
  f.on('pageerror', (e) => { ferr.push(e.message); console.log('FILE ERROR:', e.message); });
  await f.goto('file:///home/amed/ajedrez-trampas/index.html', { waitUntil: 'networkidle' });
  await f.waitForTimeout(1400);
  if (await f.locator('#welcomeDialog[open]').count()) await f.click('#startBtn');
  await f.waitForTimeout(300);
  await f.click('.view-btn[data-view="openings"]');
  await f.waitForTimeout(400);
  console.log('file openings:', await f.textContent('#stageTitle'), '| cards:', await f.locator('.trap-card').count(), '| errors:', ferr.length);
  console.log('ERRORS:', errors.length);
  await browser.close();
})();
