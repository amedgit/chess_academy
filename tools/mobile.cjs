const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/local/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--allow-file-access-from-files'],
  });

  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  page.on('pageerror', (e) => console.log('MOBILE PAGEERROR:', e.message));
  await page.goto('http://127.0.0.1:8899/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  if (await page.locator('#welcomeDialog[open]').count()) await page.click('#startBtn');
  await page.waitForTimeout(400);
  await page.screenshot({ path: '/tmp/opencode/mobile-main.png', fullPage: false });
  console.log('mobile board box:', await page.locator('#board').boundingBox());
  await page.click('#menuBtn');
  await page.waitForTimeout(400);
  await page.screenshot({ path: '/tmp/opencode/mobile-drawer.png' });
  await page.click('#closeSidebar');
  await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/opencode/mobile-panel.png', fullPage: true });

  // scroll to the panel & execute a move on mobile
  await page.click('.mode-tab[data-mode="execute"]');
  await page.waitForTimeout(300);
  await page.click('.sq[data-square="e2"]');
  await page.click('.sq[data-square="e4"]');
  await page.waitForTimeout(1100);
  await page.screenshot({ path: '/tmp/opencode/mobile-execute.png', fullPage: true });
  console.log('mobile execute status:', await page.textContent('#statusText'));

  // file:// test
  const page2 = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errs = [];
  page2.on('pageerror', (e) => { errs.push(e.message); console.log('FILE PAGEERROR:', e.message); });
  page2.on('console', (m) => { if (m.type() === 'error') console.log('FILE CONSOLE:', m.text().slice(0, 160)); });
  await page2.goto('file:///home/amed/ajedrez-trampas/index.html', { waitUntil: 'networkidle' });
  await page2.waitForTimeout(1500);
  console.log('file title:', await page2.title());
  console.log('file pieces:', await page2.locator('.piece').count());
  console.log('file welcome open:', await page2.locator('#welcomeDialog[open]').count());
  await page2.screenshot({ path: '/tmp/opencode/file-main.png' });
  console.log('FILE ERRORS:', errs.length);
  await browser.close();
})();
