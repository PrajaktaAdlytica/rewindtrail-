const {chromium}=require('/Users/prajaktagaikwad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const origin='http://127.0.0.1:4173',dir=path.resolve('outputs/RewindTrail/_site');
(async()=>{
 const b=await chromium.launch({executablePath:'/Users/prajaktagaikwad/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell'});
 const p=await b.newPage({viewport:{width:1440,height:900}});const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 await p.addInitScript(()=>sessionStorage.setItem('rewindtrail-entry-seen','1'));
 const routes=fs.readdirSync(dir,{recursive:true}).filter(x=>x.endsWith('.html'));
 for(const f of routes){
  await p.goto(origin+'/'+f);await p.evaluate(()=>document.fonts.ready);
  const result=await p.evaluate(()=>({lenis:document.documentElement.classList.contains('lenis'),count:ScrollTrigger.getAll().length,wide:document.documentElement.scrollWidth===innerWidth}));
  assert(result.lenis&&result.count>=3&&result.wide,f+JSON.stringify(result));
 }
 console.log('Routes:',routes.length);
 await p.goto(origin+'/');await p.mouse.move(700,600);await p.mouse.wheel(0,500);await p.waitForTimeout(40);const y=await p.evaluate(()=>scrollY);await p.waitForTimeout(900);const end=await p.evaluate(()=>scrollY);assert(y>0&&end>y);console.log('Wheel scroll',y,end);
 const at=async(id,percent)=>{await p.evaluate(([id,pct])=>{let t=ScrollTrigger.getById(id);scrollTo({top:t.start+(t.end-t.start)*pct,behavior:'instant'})},[id,percent]);await p.waitForTimeout(150)};
 await at('horizontal-products',.6);assert(await p.locator('.rail').evaluate(el=>el.scrollLeft>0));
 await p.locator('.rail').focus();await p.keyboard.press('ArrowRight');await p.waitForTimeout(150);assert(await p.locator('#products').isVisible());
 for(const [slug,id] of [['parent-roll-map','map'],['splice-disposition','disposition'],['rewind-reconciliation','reconcile'],['customer-evidence','evidence']]){
  await p.goto(origin+'/products/'+slug+'/');await at('product-'+id,.73);
  const val=await p.locator('.sequence').evaluate(e=>Number(e.style.getPropertyValue('--p')));assert(Math.abs(val-.73)<.05,id+': '+val);
 }
 await p.goto(origin+'/pilot/');await p.locator('a[href="#intake"]').first().click();await p.waitForTimeout(220);assert.equal(new URL(p.url()).hash,'#intake');assert(await p.locator('#intake').evaluate(el=>Math.abs(el.getBoundingClientRect().top)<150));
 await p.locator('input[name="organization"]').fill('Example converter');assert.equal(await p.locator('input[name="organization"]').inputValue(),'Example converter');
 await p.goto(origin+'/demo/');await p.locator('#casepick').selectOption('18');await p.locator('[data-view="rule"]').click();assert.match(await p.locator('.desk').innerText(),/RT-018/);
 await p.setViewportSize({width:390,height:844});await p.goto(origin+'/#source-ticket');await p.waitForTimeout(250);assert(await p.locator('#source-ticket').evaluate(e=>Math.abs(e.getBoundingClientRect().top)<180));await p.locator('.menub').click();await p.keyboard.press('Escape');assert.equal(await p.locator('.menub').getAttribute('aria-expanded'),'false');
 await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(200);assert(await p.evaluate(()=>!document.documentElement.classList.contains('lenis')&&ScrollTrigger.getAll().length===0));await p.keyboard.press('PageDown');await p.waitForTimeout(450);
 await p.emulateMedia({reducedMotion:'no-preference'});await p.waitForTimeout(200);assert(await p.evaluate(()=>document.documentElement.classList.contains('lenis')));
 assert.deepEqual(errors,[]);console.log('Product camera scrubs, anchor, inputs, demo, desktop/mobile and reduced motion passed.');await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
