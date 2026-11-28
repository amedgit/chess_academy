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

  console.log('welcome count text:', (await page.textContent('#welcomeDialog')).match(/\d+ celadas clásicas, \d+ jugadas/)?.[0]);
  const ids = await page.locator('.trap-card[data-id]').evaluateAll((els) => els.map((e) => e.dataset.id));
  console.log('ids:', ids.length);

  for (const id of ids) {
    await page.click(`.trap-card[data-id="${id}"]`);
    await page.waitForTimeout(180);
    const title = await page.textContent('#stageTitle');
    await page.click('[data-act="last"]');
    await page.waitForTimeout(150);
    const finish = await page.locator('.finish-card').count();
    const learnStatus = await page.textContent('#statusText');
    const pieces = await page.locator('.piece').count();

    await page.click('.mode-tab[data-mode="execute"]');
    await page.waitForTimeout(160);
    const execStatus = await page.textContent('#statusText');
    const execSide = await page.textContent('#stageSideBadge');

    await page.click('.mode-tab[data-mode="survive"]');
    await page.waitForTimeout(180);
    const skip = page.locator('[data-act="skip"]');
    if (await skip.count()) await skip.click();
    await page.waitForTimeout(220);
    const survStatus = await page.textContent('#statusText');
    const survSide = await page.textContent('#stageSideBadge');

    await page.click('.mode-tab[data-mode="learn"]');
    await page.waitForTimeout(120);
    console.log(`${id.padEnd(28)} ${title.padEnd(28)} pieces=${String(pieces).padStart(2)} learnFinish=${finish} | ${execSide}/${survSide} | ${execStatus.slice(0, 18)}… | ${survStatus.slice(0, 24)}…`);
    if (!finish) console.log('  ⚠️  no finish card');
  }
  console.log('ERRORS:', errors.length);
  await page.screenshot({ path: '/tmp/opencode/final-desktop.png' });
  await browser.close();
})();
