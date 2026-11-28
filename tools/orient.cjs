const { chromium } = require('playwright-core');
(async()=>{
  const b=await chromium.launch({executablePath:'/usr/local/bin/google-chrome',headless:true,args:['--no-sandbox']});
  const p=await b.newPage({viewport:{width:1440,height:950}});
  await p.goto('http://127.0.0.1:8899/',{waitUntil:'networkidle'});
  await p.waitForTimeout(1200);
  if(await p.locator('#welcomeDialog[open]').count()) await p.click('#startBtn');
  const info=async(label)=>{
    console.log(label, 'TL:', await p.locator('.sq').first().getAttribute('data-square'), 'BL:', await p.locator('.sq').last().getAttribute('data-square'), 'badge:', await p.textContent('#stageSideBadge'), 'firstRankLabel:', await p.locator('.coord-rank').first().textContent(), 'lastRankLabel:', await p.locator('.coord-rank').last().textContent());
  };
  await info('pastor learn');
  await p.click('[data-id="trampa-de-lasker"]');
  await p.waitForTimeout(300);
  await info('lasker learn');
  await p.click('.mode-tab[data-mode="execute"]'); await p.waitForTimeout(300);
  await info('lasker execute');
  await p.click('.mode-tab[data-mode="survive"]'); await p.waitForTimeout(300);
  await info('lasker survive');
  await p.click('.mode-tab[data-mode="learn"]'); await p.waitForTimeout(300);
  await info('lasker learn again');
  await p.screenshot({path:'/tmp/opencode/orient.png'});
  await b.close();
})();
