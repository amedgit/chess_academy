const { chromium } = require('playwright-core');

const clickSquare = async (page, sq) => { await page.click(`.sq[data-square="${sq}"]`); await page.waitForTimeout(70); };
const move = async (page, from, to) => { await clickSquare(page, from); await clickSquare(page, to); };

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  const errors = [];
  page.on('pageerror', (e) => { errors.push(e.message); console.log('PAGEERROR:', e.message); });
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE:', m.text().slice(0, 200)); });
  await page.goto('http://127.0.0.1:8899/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  if (await page.locator('#welcomeDialog[open]').count()) await page.click('#startBtn');
  await page.waitForTimeout(400);

  console.log('initial view tabs:', await page.locator('.view-btn').evaluateAll((els) => els.map((e) => e.textContent + (e.classList.contains('active') ? '*' : ''))));
  await page.click('.view-btn[data-view="openings"]');
  await page.waitForTimeout(500);
  console.log('stage title:', await page.textContent('#stageTitle'));
  console.log('stage badge:', await page.textContent('#stageResult'));
  console.log('mode tabs:', await page.locator('.mode-tab').evaluateAll((els) => els.map((e) => e.textContent.trim())));
  console.log('opening cards:', await page.locator('.trap-card').count());
  console.log('sidebar footer:', await page.textContent('#sideFootText'), await page.textContent('#sideDominated'));
  await page.screenshot({ path: '/tmp/opencode/openings-main.png' });

  // variation chip + lesson
  await page.click('.var-chip[data-var="gambito-evans"]');
  await page.waitForTimeout(350);
  console.log('after chip, variation badge:', await page.textContent('#stageResult'), '| status:', await page.textContent('#statusText'));
  for (let i = 0; i < 5; i++) { await page.click('[data-act="nextMove"]'); await page.waitForTimeout(100); }
  console.log('lesson annot:', (await page.textContent('.annotation')).replace(/\s+/g, ' ').trim().slice(0, 100));
  await page.screenshot({ path: '/tmp/opencode/openings-lesson.png' });
  // finish the lesson and mark it
  await page.click('[data-act="last"]');
  await page.waitForTimeout(250);
  console.log('at end status:', await page.textContent('#statusText'));
  await page.click('[data-act="markLearned"]');
  await page.waitForTimeout(400);
  console.log('after mark, badges:', await page.locator('.seal').evaluateAll((els) => els.map((e) => e.className + ':' + e.textContent)));
  console.log('toast:', await page.textContent('#toast'));

  // Practice Giuoco Piano (first variation, White)
  await page.click('.var-chip[data-var="giuoco-piano"]');
  await page.waitForTimeout(300);
  await page.click('.mode-tab[data-mode="execute"]');
  await page.waitForTimeout(400);
  console.log('practice status:', await page.textContent('#statusText'));
  await page.screenshot({ path: '/tmp/opencode/openings-practice.png' });

  const moves = [
    ['e2','e4'], ['g1','f3'], ['f1','c4'], ['c2','c3'], ['d2','d4'],
    ['c3','d4'], ['c1','d2'], ['b1','d2'], ['e4','d5'], ['e1','g1'],
  ];
  for (const [f, t] of moves) {
    await move(page, f, t);
    await page.waitForTimeout(850);
  }
  await page.waitForTimeout(900);
  console.log('practice result:', await page.textContent('.result-title').catch(() => 'NO RESULT'));
  console.log('practice text:', (await page.textContent('.result-text').catch(() => '')).slice(0, 130));
  console.log('practice xp chip:', await page.textContent('.result-xp').catch(() => 'none'));
  await page.screenshot({ path: '/tmp/opencode/openings-practice-result.png' });
  console.log('store:', await page.evaluate(() => localStorage.getItem('trampas-apertura-v1')));
  console.log('sidebar:', await page.textContent('#sideDominated'), '| xp:', await page.textContent('#xpText'));

  console.log('ERRORS:', errors.length);
  await browser.close();
})();
