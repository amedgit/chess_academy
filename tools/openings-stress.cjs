const { chromium } = require('playwright-core');
const clickSquare = async (page, sq) => { await page.click(`.sq[data-square="${sq}"]`); await page.waitForTimeout(70); };
const move = async (page, from, to) => { await clickSquare(page, from); await clickSquare(page, to); };

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const errors = [];

  // ---------- Dominated variation ----------
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  page.on('pageerror', (e) => { errors.push(e.message); console.log('PAGEERROR:', e.message); });
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE:', m.text().slice(0, 160)); });
  await page.goto('http://127.0.0.1:8899/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  if (await page.locator('#welcomeDialog[open]').count()) await page.click('#startBtn');
  await page.waitForTimeout(300);
  await page.click('.view-btn[data-view="openings"]');
  await page.waitForTimeout(300);
  await page.click('[data-act="last"]');
  await page.waitForTimeout(200);
  await page.click('[data-act="markLearned"]');
  await page.waitForTimeout(300);
  await page.click('.mode-tab[data-mode="execute"]');
  await page.waitForTimeout(300);
  const moves = [['e2','e4'],['g1','f3'],['f1','c4'],['c2','c3'],['d2','d4'],['c3','d4'],['c1','d2'],['b1','d2'],['e4','d5'],['e1','g1']];
  for (const [f, t] of moves) { await move(page, f, t); await page.waitForTimeout(850); }
  await page.waitForTimeout(1000);
  console.log('dominated result:', await page.textContent('.result-title').catch(() => 'NO RESULT'));
  console.log('dominated text:', (await page.textContent('.result-text').catch(() => '')).slice(0, 90));
  console.log('sidebar after domination:', await page.textContent('#sideDominated'), '| ring:', await page.textContent('#ringLabel'));
  console.log('active card count:', await page.textContent('.trap-card.active .open-count'));
  console.log('store:', await page.evaluate(() => localStorage.getItem('trampas-apertura-v1')));
  await page.screenshot({ path: '/tmp/opencode/dominated.png' });

  // help dialog
  await page.locator('#resultLayer').click({ position: { x: 5, y: 5 } });
  await page.click('#helpBtn');
  await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/opencode/help-openings.png' });
  await page.click('[data-close="helpDialog"]');

  // ---------- Stress all lessons ----------
  await page.click('.view-btn[data-view="openings"]');
  await page.waitForTimeout(200);
  const openingIds = await page.locator('.trap-card[data-id]').evaluateAll((els) => els.map((e) => e.dataset.id));
  let lessons = 0;
  for (const oid of openingIds) {
    await page.click(`.trap-card[data-id="${oid}"]`);
    await page.waitForTimeout(200);
    const vars = await page.locator('.var-chip').evaluateAll((els) => els.map((e) => e.dataset.var));
    for (const vid of vars) {
      await page.click(`.var-chip[data-var="${vid}"]`);
      await page.waitForTimeout(160);
      await page.click('[data-act="last"]');
      await page.waitForTimeout(160);
      const finish = await page.locator('.panel-content .finish-card').count();
      const annot = await page.locator('.panel-content .annotation .annot-note').count();
      if (!finish) console.log(`⚠️  ${oid}/${vid} sin finish card`);
      if (!annot) console.log(`⚠️  ${oid}/${vid} sin anotación`);
      await page.click('.mode-tab[data-mode="execute"]');
      await page.waitForTimeout(180);
      const status = await page.textContent('#statusText');
      const activeMode = (await page.locator('.mode-tab.active').textContent()).trim();
      if (activeMode !== 'Practicar') console.log(`⚠️  ${oid}/${vid} modo ${activeMode}`);
      if (!/turno|rival|Variante/.test(status)) console.log(`⚠️  ${oid}/${vid} status ${status}`);
      await page.click('.mode-tab[data-mode="learn"]');
      await page.waitForTimeout(140);
      lessons++;
    }
  }
  console.log('lessons traversed:', lessons);
  console.log('ERRORS:', errors.length);
  await page.screenshot({ path: '/tmp/opencode/openings-stress.png' });
  await browser.close();
})();
