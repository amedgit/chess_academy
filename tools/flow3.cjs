const { chromium } = require('playwright-core');

const clickSquare = async (page, sq) => { await page.click(`.sq[data-square="${sq}"]`); await page.waitForTimeout(70); };
const move = async (page, from, to) => { await clickSquare(page, from); await clickSquare(page, to); };

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1100, height: 800 } });
  page.on('pageerror', (e) => console.log('PAGEERROR:', e.message));
  await page.goto('http://127.0.0.1:8899/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  if (await page.locator('#welcomeDialog[open]').count()) await page.click('#startBtn');
  await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/opencode/tablet-main.png' });

  // filters
  await page.fill('#searchInput', 'caro');
  await page.waitForTimeout(200);
  console.log('search caro count:', await page.locator('.trap-card').count(), await page.textContent('#resultCount'));
  await page.fill('#searchInput', '');
  await page.click('.chip[data-family="cerradas"]');
  await page.waitForTimeout(200);
  console.log('cerradas:', await page.locator('.trap-card').count());
  await page.click('.chip[data-family="all"]');
  await page.click('#pendingBtn');
  await page.waitForTimeout(200);
  console.log('pendientes count (fresh):', await page.locator('.trap-card').count());
  await page.click('#pendingBtn');

  // help dialog
  await page.click('#helpBtn');
  await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/opencode/help.png' });
  await page.click('[data-close="helpDialog"]');

  // flip
  await page.click('#flipBtn');
  await page.waitForTimeout(250);
  console.log('flipped bottom-left coord:', await page.locator('.sq .coord-rank').last().textContent().catch(() => '?'));
  await page.click('#flipBtn');

  // mobile result
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  m.on('pageerror', (e) => console.log('MOBILE PAGEERROR:', e.message));
  await m.goto('http://127.0.0.1:8899/', { waitUntil: 'networkidle' });
  await m.waitForTimeout(1200);
  if (await m.locator('#welcomeDialog[open]').count()) await m.click('#startBtn');
  await m.click('.mode-tab[data-mode="execute"]');
  await m.waitForTimeout(300);
  await move(m, 'e2', 'e4');
  await m.waitForTimeout(1000);
  await move(m, 'f1', 'c4');
  await m.waitForTimeout(1000);
  await move(m, 'd1', 'h5');
  await m.waitForTimeout(1000);
  await move(m, 'h5', 'f7');
  await m.waitForTimeout(900);
  console.log('mobile result:', await m.textContent('.result-title').catch(() => 'NO RESULT'));
  await m.screenshot({ path: '/tmp/opencode/mobile-result.png' });
  await browser.close();
})();
