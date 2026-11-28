const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  const errors = [];
  page.on('pageerror', (e) => { errors.push(e.message); console.log('PAGEERROR:', e.message); });
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE:', m.text().slice(0, 200)); });
  await page.goto('http://127.0.0.1:8899/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  if (await page.locator('#welcomeDialog[open]').count()) await page.click('#startBtn');
  await page.waitForTimeout(300);

  // traps chips should not include Flancos
  console.log('trap chips:', await page.locator('.chip').evaluateAll((els) => els.map((e) => e.textContent)));
  await page.click('.view-btn[data-view="openings"]');
  await page.waitForTimeout(300);
  console.log('opening chips:', await page.locator('.chip').evaluateAll((els) => els.map((e) => e.textContent)));
  console.log('welcome counts:', await page.evaluate(() => ({ title: document.title, wv: document.querySelector('#welcomeVariationCount')?.textContent, wp: document.querySelector('#welcomePlies')?.textContent, ho: document.querySelector('#helpOpeningCount')?.textContent, hv: document.querySelector('#helpVariationCount')?.textContent })));

  const ids = await page.locator('.trap-card[data-id]').evaluateAll((els) => els.map((e) => e.dataset.id));
  let lessons = 0;
  for (const oid of ids) {
    await page.click(`.trap-card[data-id="${oid}"]`);
    await page.waitForTimeout(140);
    const vars = await page.locator('.var-chip').evaluateAll((els) => els.map((e) => e.dataset.var));
    for (const vid of vars) {
      await page.click(`.var-chip[data-var="${vid}"]`);
      await page.waitForTimeout(120);
      await page.click('[data-act="last"]');
      await page.waitForTimeout(120);
      if (!(await page.locator('.panel-content .finish-card').count())) console.log(`⚠️ ${oid}/${vid} sin finish`);
      await page.click('.mode-tab[data-mode="execute"]');
      await page.waitForTimeout(180);
      if (!(await page.locator('.practice-side').count())) console.log(`⚠️ ${oid}/${vid} sin selector de bando`);
      const active = (await page.locator('.mode-tab.active').textContent()).trim();
      if (active !== 'Practicar') console.log(`⚠️ ${oid}/${vid} modo ${active}`);
      await page.click('.mode-tab[data-mode="quiz"]');
      await page.waitForTimeout(220);
      const qActive = (await page.locator('.mode-tab.active').textContent()).trim();
      if (qActive !== 'Reto') console.log(`⚠️ ${oid}/${vid} reto ${qActive}`);
      await page.click('.mode-tab[data-mode="learn"]');
      await page.waitForTimeout(100);
      lessons++;
    }
  }
  console.log('variations traversed:', lessons);
  console.log('ERRORS:', errors.length);
  await page.screenshot({ path: '/tmp/opencode/stress48.png' });
  await browser.close();
})();
