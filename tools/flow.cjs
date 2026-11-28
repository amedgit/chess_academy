const { chromium } = require('playwright-core');

const clickSquare = async (page, sq) => {
  await page.click(`.sq[data-square="${sq}"]`);
  await page.waitForTimeout(90);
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
  const errors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') {
      const t = m.text();
      if (!t.includes('favicon')) console.log('CONSOLE ERROR:', t);
    }
  });
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.log('PAGEERROR:', e.message);
  });

  await page.goto('http://127.0.0.1:8899/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  if (await page.locator('#welcomeDialog[open]').count()) await page.click('#startBtn');
  await page.waitForTimeout(400);

  // ---------- Learn ----------
  for (let i = 0; i < 7; i++) {
    await page.click('[data-act="nextMove"]');
    await page.waitForTimeout(120);
  }
  console.log('learn end status:', await page.textContent('#statusText'));
  console.log('learn end annot:', (await page.textContent('.annotation')).replace(/\s+/g, ' ').trim().slice(0, 80));
  await page.screenshot({ path: '/tmp/opencode/shot-learn-end.png' });
  await page.click('[data-act="markLearned"]');
  await page.waitForTimeout(500);
  console.log('after mark learned, seals:', await page.locator('.seal').evaluateAll((els) => els.map((e) => e.className + ':' + e.textContent)));

  // ---------- Atacar (Mate del Pastor) ----------
  await page.click('.mode-tab[data-mode="execute"]');
  await page.waitForTimeout(400);
  console.log('execute status:', await page.textContent('#statusText'));
  await move(page, 'e2', 'e4');
  await page.waitForTimeout(1000);
  await move(page, 'f1', 'c4');
  await page.waitForTimeout(1000);
  await move(page, 'd1', 'h5');
  await page.waitForTimeout(1000);
  console.log('before mate, move log:', (await page.textContent('.log')).replace(/\s+/g, ' ').trim());
  await move(page, 'h5', 'f7');
  await page.waitForTimeout(800);
  console.log('execute result:', await page.textContent('.result-title').catch(() => 'NO RESULT'));
  console.log('execute result text:', (await page.textContent('.result-text').catch(() => '')).slice(0, 120));
  console.log('result layer visible:', await page.locator('#resultLayer').isVisible());
  await page.screenshot({ path: '/tmp/opencode/shot-execute-result.png' });

  // ---------- Defenderte: fallar ----------
  await page.click('.mode-tab[data-mode="survive"]');
  await page.waitForTimeout(3200);
  console.log('survive status:', await page.textContent('#statusText'));
  console.log('survive side to move (should be black):', await page.evaluate(() => 'n/a'));
  await page.screenshot({ path: '/tmp/opencode/shot-survive.png' });
  await move(page, 'g8', 'f6');
  await page.waitForTimeout(1400);
  console.log('survive result (fall):', await page.textContent('.result-title').catch(() => 'NO RESULT'));
  console.log('survive result text:', (await page.textContent('.result-text').catch(() => '')).slice(0, 140));
  await page.screenshot({ path: '/tmp/opencode/shot-survive-fall.png' });

  // ---------- Defenderte: salvarse ----------
  await page.click('[data-act="retry"]');
  await page.waitForTimeout(3300);
  console.log('survive retry status:', await page.textContent('#statusText'));
  await move(page, 'g7', 'g6');
  await page.waitForTimeout(600);
  console.log('survive result (avoid):', await page.textContent('.result-title').catch(() => 'NO RESULT'));
  console.log('survive result text:', (await page.textContent('.result-text').catch(() => '')).slice(0, 160));
  await page.screenshot({ path: '/tmp/opencode/shot-survive-avoid.png' });

  const progress = await page.evaluate(() => localStorage.getItem('trampas-apertura-v1'));
  console.log('PROGRESS:', progress);
  console.log('XP text:', await page.textContent('#xpText'));
  console.log('pips:', await page.locator('.trap-card.active .pip').evaluateAll((els) => els.map((e) => e.className)));
  console.log('ERRORS:', errors.length);
  await browser.close();
})();
