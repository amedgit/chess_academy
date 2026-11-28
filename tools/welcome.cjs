const { chromium } = require('playwright-core');
(async()=>{
  const b=await chromium.launch({executablePath:'/usr/local/bin/google-chrome',headless:true,args:['--no-sandbox']});
  const p=await b.newPage({viewport:{width:1440,height:950}});
  await p.goto('http://127.0.0.1:8899/',{waitUntil:'networkidle'});
  await p.waitForTimeout(1300);
  await p.screenshot({path:'/tmp/opencode/welcome2.png'});
  console.log('lead:', (await p.textContent('.welcome-lead')).trim());
  console.log('icons:', await p.locator('.mode-glyph-img').evaluateAll(els=>els.map(e=>e.getAttribute('src'))));
  await b.close();
})();
