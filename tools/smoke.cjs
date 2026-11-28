const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/local/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') console.log('CONSOLE', m.type(), m.text());
  });
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.log('PAGEERROR', e.message);
  });
  await page.goto('http://127.0.0.1:8899/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1400);
  await page.screenshot({ path: '/tmp/opencode/shot-welcome.png' });

  await page.click('#startBtn');
  await page.waitForTimeout(500);
  await page.screenshot({ path: '/tmp/opencode/shot-desktop.png' });

  // Learn: next a few times
  for (let i = 0; i < 3; i++) {
    await page.click('[data-act="nextMove"]');
    await page.waitForTimeout(150);
  }
  await page.screenshot({ path: '/tmp/opencode/shot-learn.png' });
  console.log('LEARN STATUS:', await page.textContent('#statusText'));
  console.log('LEARN ANNOT:', await page.textContent('.annotation .annot-move').catch(() => 'none'));
  console.log('PIECES:', await page.locator('.piece').count());
  console.log('ERRORS:', errors.length);
  await browser.close();
})();
