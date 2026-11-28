const { chromium } = require('playwright-core');

const clickSquare = async (page, sq) => {
  await page.click(`.sq[data-square="${sq}"]`);
  await page.waitForTimeout(80);
};
const move = async (page, from, to) => {
  await clickSquare(page, from);
  await clickSquare(page, to);
};

(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/local/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  page.on('pageerror', (e) => console.log('PAGEERROR:', e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') console.log('CONSOLE ERROR:', m.text().slice(0, 200));
  });
  await page.goto('http://127.0.0.1:8899/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  if (await page.locator('#welcomeDialog[open]').count()) await page.click('#startBtn');
  await page.evaluate(() => localStorage.clear());

  // ---------- wrong move in execute ----------
  await page.click('.mode-tab[data-mode="execute"]');
  await page.waitForTimeout(300);
  await move(page, 'g1', 'f3');
  await page.waitForTimeout(300);
  console.log('wrong feedback:', await page.textContent('#statusText'));
  console.log('attempts label:', await page.textContent('.ctrl-label').catch(() => 'none'));
  console.log('hint:', (await page.textContent('#hintLine').catch(() => '')).trim());
  console.log('board still at start:', await page.locator('.piece[data-square="g1"]').count(), await page.locator('.piece[data-square="f3"]').count());
  await page.screenshot({ path: '/tmp/opencode/shot-wrong.png' });

  // ---------- solution ----------
  await page.click('[data-act="solution"]');
  await page.waitForTimeout(6000);
  console.log('solution result:', await page.textContent('.result-title').catch(() => 'NO RESULT'));
  console.log('solution status:', await page.textContent('#statusText'));

  // ---------- Lasker promotion ----------
  await page.click('[data-id="trampa-de-lasker"]');
  await page.waitForTimeout(400);
  console.log('trap title:', await page.textContent('#stageTitle'));
  await page.click('.mode-tab[data-mode="execute"]');
  await page.waitForTimeout(1400); // White d4
  console.log('lasker start status:', await page.textContent('#statusText'));
  await move(page, 'd7', 'd5');
  await page.waitForTimeout(900);
  await move(page, 'e7', 'e5');
  await page.waitForTimeout(900);
  await move(page, 'd5', 'd4');
  await page.waitForTimeout(900);
  await move(page, 'f8', 'b4');
  await page.waitForTimeout(900);
  await move(page, 'd4', 'e3');
  await page.waitForTimeout(900);
  await move(page, 'e3', 'f2');
  await page.waitForTimeout(900);
  console.log('before promo status:', await page.textContent('#statusText'));
  await clickSquare(page, 'f2');
  await clickSquare(page, 'g1');
  await page.waitForTimeout(250);
  console.log('promo visible:', await page.locator('.promo').isVisible());
  console.log('promo buttons:', await page.locator('.promo button').evaluateAll((els) => els.map((e) => e.title)));
  await page.screenshot({ path: '/tmp/opencode/shot-promo.png' });
  await page.click('.promo button[title="Caballo"]');
  await page.waitForTimeout(1100);
  console.log('after underpromotion status:', await page.textContent('#statusText'));
  console.log('log tail:', (await page.textContent('.log')).replace(/\s+/g, ' ').trim().slice(-220));
  await move(page, 'c8', 'g4');
  await page.waitForTimeout(900);
  console.log('lasker result:', await page.textContent('.result-title').catch(() => 'NO RESULT'));
  console.log('lasker text:', (await page.textContent('.result-text').catch(() => '')).slice(0, 200));
  await page.screenshot({ path: '/tmp/opencode/shot-lasker.png' });

  // ---------- survive demo ----------
  await page.click('[data-id="gambito-englund"]');
  await page.waitForTimeout(300);
  await page.click('.mode-tab[data-mode="survive"]');
  await page.waitForTimeout(3000);
  console.log('englund survive status:', await page.textContent('#statusText'));
  await page.click('[data-act="demo"]');
  await page.waitForTimeout(5000);
  console.log('demo result:', await page.textContent('.result-title').catch(() => 'NO RESULT'));
  await page.screenshot({ path: '/tmp/opencode/shot-demo.png' });

  // ---------- toast label ----------
  const toast = await page.textContent('#toast').catch(() => '');
  console.log('toast:', toast);
  await browser.close();
})();
