const { chromium } = require('playwright-core');
(async()=>{
  const b=await chromium.launch({executablePath:'/usr/local/bin/google-chrome',headless:true,args:['--no-sandbox','--allow-file-access-from-files']});
  const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errs=[]; p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message)});
  await p.goto('file:///home/amed/ajedrez-trampas/index.html',{waitUntil:'networkidle'});
  await p.waitForTimeout(1400);
  await p.screenshot({path:'/tmp/opencode/mobile-welcome.png'});
  console.log('welcome lead:', (await p.textContent('.welcome-lead')).trim());
  await p.click('#startBtn'); await p.waitForTimeout(400);
  await p.click('#menuBtn'); await p.waitForTimeout(350);
  await p.click('[data-id="gambito-stafford"]'); await p.waitForTimeout(700);
  console.log('title:', await p.textContent('#stageTitle'), 'badge:', await p.textContent('#stageSideBadge'));
  console.log('scrollY:', await p.evaluate(()=>Math.round(scrollY)));
  await p.screenshot({path:'/tmp/opencode/mobile-stafford.png'});
  console.log('errors:', errs.length);
  await b.close();
})();
