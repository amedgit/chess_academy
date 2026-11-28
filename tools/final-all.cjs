const { chromium } = require('playwright-core');
const clickSquare = async (page, sq) => { await page.click(`.sq[data-square="${sq}"]`); await page.waitForTimeout(70); };
const move = async (page, from, to) => { await clickSquare(page, from); await clickSquare(page, to); };
(async () => {
  const { Chess } = await import('chess.js');
  const { getOpening } = await import('../js/openings.js');
  const browser = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome', headless: true, args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  const errs = []; page.on('pageerror', e => { errs.push(e.message); console.log('ERR', e.message); });
  await page.goto('http://127.0.0.1:8899/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  if (await page.locator('#welcomeDialog[open]').count()) await page.click('#startBtn');
  await page.waitForTimeout(300);
  await page.click('.view-btn[data-view="openings"]');
  await page.waitForTimeout(300);

  // Quiz: candidate -> feedback + hint, then correct -> hint hidden, result
  await page.click('.trap-card[data-id="italiana"]');
  await page.waitForTimeout(300);
  await page.click('.mode-tab[data-mode="quiz"]');
  await page.waitForTimeout(7500);
  const prefix = await page.locator('.log .log-san').allTextContents();
  const badSan = (await page.textContent('.quiz-san')).trim();
  const o = getOpening('italiana'); const v = o.variations.find(x => x.id === 'giuoco-piano');
  const b = new Chess(); for (let i = 0; i < prefix.length; i++) b.move(v.line[i].san);
  const expSan = v.line[prefix.length].san;
  const exp = b.moves({ verbose: true }).find(m => m.san === expSan);
  const bad = b.moves({ verbose: true }).find(m => m.san === badSan);
  await move(page, bad.from, bad.to);
  await page.waitForTimeout(350);
  console.log('bad feedback:', await page.textContent('#statusText'));
  console.log('hint visible after bad:', await page.locator('#hintLine').isVisible());
  await move(page, exp.from, exp.to);
  await page.waitForTimeout(700);
  console.log('quiz result:', await page.textContent('.result-title'));
  console.log('hint visible after correct:', await page.locator('#hintLine').isVisible());
  console.log('quiz store:', await page.evaluate(() => localStorage.getItem('trampas-apertura-v1')));

  // Quiz solution on another variation
  await page.locator('#resultLayer').click({ position: { x: 5, y: 5 } });
  await page.click('.var-chip[data-var="pianissimo"]');
  await page.waitForTimeout(250);
  await page.click('.mode-tab[data-mode="quiz"]');
  await page.waitForTimeout(7000);
  await page.click('[data-act="solution"]');
  await page.waitForTimeout(600);
  console.log('solution result:', await page.textContent('.result-title').catch(() => 'NO RESULT'));
  console.log('solution xp chip:', await page.locator('.result-xp').count());
  console.log('store after solution:', await page.evaluate(() => localStorage.getItem('trampas-apertura-v1')));

  // help screenshot
  await page.locator('#resultLayer').click({ position: { x: 5, y: 5 } });
  await page.click('#helpBtn'); await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/opencode/help-final.png' });
  await page.click('[data-close="helpDialog"]');

  // Trap regression
  await page.click('.view-btn[data-view="traps"]');
  await page.waitForTimeout(300);
  await page.click('.mode-tab[data-mode="execute"]');
  await page.waitForTimeout(300);
  await move(page, 'e2', 'e4');
  await page.waitForTimeout(900);
  console.log('trap execute after switch:', await page.textContent('#statusText'));

  // Mobile openings + quiz tab
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const me = []; m.on('pageerror', e => me.push(e.message));
  await m.goto('http://127.0.0.1:8899/', { waitUntil: 'networkidle' });
  await m.waitForTimeout(1200);
  if (await m.locator('#welcomeDialog[open]').count()) await m.click('#startBtn');
  await m.click('#menuBtn'); await m.waitForTimeout(250);
  await m.click('.view-btn[data-view="openings"]'); await m.waitForTimeout(400);
  await m.screenshot({ path: '/tmp/opencode/mobile-openings-3tabs.png' });
  await m.click('.mode-tab[data-mode="quiz"]');
  await m.waitForTimeout(6500);
  await m.screenshot({ path: '/tmp/opencode/mobile-quiz.png' });
  console.log('mobile errors:', me.length);

  // file
  const f = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const fe = []; f.on('pageerror', e => { fe.push(e.message); console.log('FILE ERR', e.message); });
  await f.goto('file:///home/amed/ajedrez-trampas/index.html', { waitUntil: 'networkidle' });
  await f.waitForTimeout(1300);
  if (await f.locator('#welcomeDialog[open]').count()) await f.click('#startBtn');
  await f.click('.view-btn[data-view="openings"]');
  await f.waitForTimeout(300);
  console.log('file openings:', await f.textContent('#stageTitle'), '| cards:', await f.locator('.trap-card').count(), '| modes:', await f.locator('.mode-tab').count(), '| errs:', fe.length);
  console.log('PAGE ERRORS:', errs.length);
  await browser.close();
})();
