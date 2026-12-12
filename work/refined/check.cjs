const {chromium}=require('/Users/prajaktagaikwad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),{resolve}=require('node:path'),{pathToFileURL}=require('node:url');
const url=pathToFileURL(resolve('outputs/04-RewindTrail-offline-motion-study.html')).href;
(async()=>{const browser=await chromium.launch({executablePath:'/Users/prajaktagaikwad/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell'});
try{
await Promise.all([[1440,900,false],[390,844,false],[360,640,true],[768,1024,true]].map(async ([width,height,reduce])=>{
 const context=await browser.newContext({viewport:{width,height},offline:true,reducedMotion:reduce?'reduce':'no-preference'});
 const page=await context.newPage(),errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url())});
 await page.goto(url);await page.evaluate(()=>document.fonts.ready);
 const read=()=>page.evaluate(()=>({t:time,v:movie.currentTime,mode,step:stepped(),chapter,scrollY,y:nativePosition(),seeking:movie.seeking,hidden:beats.map(b=>b.inert),ready:movie.readyState}));
 const snap=n=>page.screenshot({path:'work/refined/qa-'+width+'-'+n+'.jpg',quality:84});
 const loaded=await read();assert.equal(loaded.step,reduce);console.log('loaded',width,loaded);
 if(!reduce){await page.waitForFunction(()=>mode==='intro'&&time>.38);await snap('open');await page.waitForFunction(()=>mode==='manual'&&time>4.7,null,{timeout:12000});assert.equal((await read()).scrollY,0);await snap('feed');
 const held=await read();await page.waitForTimeout(220);assert(Math.abs((await read()).v-held.v)<.05);
 await page.mouse.wheel(0,90);await page.waitForTimeout(360);const mid=await read();assert(mid.t>4.9 && mid.t<6.4);
 await page.evaluate(()=>scrollTo(0,pinRange()*.25));await page.waitForTimeout(380);await snap('transition');
 await page.evaluate(()=>scrollTo(0,pinRange()*.94));await page.waitForTimeout(280);assert.equal((await read()).chapter,2);assert(Math.abs((await read()).t-(await read()).v)<.12);await snap('registered');
 await page.mouse.wheel(0,-200);await page.waitForTimeout(280);assert((await read()).t<11.47);
 await page.locator('[data-index="1"]').click();await page.waitForTimeout(150);assert(Math.abs((await read()).v-4.3)<.08);
 await page.locator('#play').click();await page.waitForFunction(()=>mode==='play'&&time>4.6);await page.locator('#play').click();const t=(await read()).t;await page.waitForTimeout(200);assert(Math.abs((await read()).t-t)<.05);
 await page.locator('[data-index="2"]').click();await page.locator('#play').click();await page.waitForFunction(()=>mode==='manual'&&time>11.9,null,{timeout:6000});
 assert.equal(await page.locator('#play').getAttribute('aria-label'),'Replay film');const finalTime=(await read()).v;await page.waitForTimeout(350);assert(Math.abs((await read()).v-finalTime)<.04);
 }else{
 assert((await read()).mode==='manual');await snap('open');const initial=(await read()).v;await page.waitForTimeout(450);assert.equal((await read()).v,initial);
 await page.locator('#play').focus();await page.keyboard.press('Enter');assert.equal((await read()).chapter,1);await page.keyboard.press('Enter');assert.equal((await read()).chapter,2);await snap('registered');
 }
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const ticket=page.locator('.ticket');await ticket.click();await page.waitForTimeout(100);assert(await page.locator('#records').evaluate(el=>el.getBoundingClientRect().top<innerHeight*.35));
 await page.locator('.dock .review-link').click();await page.getByRole('button',{name:'Inspect roll A, Restricted'}).click();assert((await page.locator('#finding').textContent()).includes('120 m'));
 assert.deepEqual(external,[]);assert.deepEqual(errors,[]);console.log('PASS',width,height,reduce);await context.close()
}));
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
