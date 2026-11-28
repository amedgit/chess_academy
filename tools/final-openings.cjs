const { chromium } = require('playwright-core');
(async()=>{
  const b=await chromium.launch({executablePath:'/usr/local/bin/google-chrome',headless:true,args:['--no-sandbox','--allow-file-access-from-files']});
  const p=await b.newPage({viewport:{width:1440,height:950}});
  const errs=[]; p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message)});
  await p.goto('http://127.0.0.1:8899/',{waitUntil:'networkidle'});
  await p.waitForTimeout(1300);
  console.log('welcome lead:', (await p.textContent('.welcome-lead')).trim());
  console.log('welcome title:', (await p.textContent('.welcome h2')).replace(/\s+/g,' ').trim());
  await p.screenshot({path:'/tmp/opencode/welcome-final.png'});
  await p.click('#openingsBtn');
  await p.waitForTimeout(400);
  console.log('after openings button:', await p.textContent('#stageTitle'), '| view active:', await p.textContent('.view-btn.active'));
  await p.click('#helpBtn'); await p.waitForTimeout(250);
  console.log('help counts:', (await p.textContent('#helpDialog')).match(/\d+ aperturas y \d+ variantes/)?.[0]);
  await p.click('[data-close="helpDialog"]');
  await p.click('.view-btn[data-view="traps"]'); await p.waitForTimeout(300);
  console.log('traps again:', await p.textContent('#stageTitle'), '| footer:', await p.textContent('#sideFootText'));
  console.log('errors:', errs.length);

  const m=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const me=[]; m.on('pageerror',e=>me.push(e.message));
  await m.goto('http://127.0.0.1:8899/',{waitUntil:'networkidle'});
  await m.waitForTimeout(1300);
  await m.screenshot({path:'/tmp/opencode/mobile-welcome-final.png'});
  await b.close();
})();
