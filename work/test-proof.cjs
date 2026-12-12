const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {pathToFileURL}=require('url');
const {chromium}=require('/Users/prajaktagaikwad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
const browser=await chromium.launch({executablePath:'/Users/prajaktagaikwad/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell',headless:true});
const url=pathToFileURL(path.resolve('outputs/04-RewindTrail-offline-motion-study.html')).href;
for(const [width,height,rm] of [[1440,900,false],[390,844,false],[390,844,true],[360,640,true]]){
 const ctx=await browser.newContext({viewport:{width,height},offline:true,reducedMotion:rm?'reduce':'no-preference'}), page=await ctx.newPage(),err=[],external=[];
 page.on('pageerror',e=>err.push(e.message));page.on('request',q=>{if(/^https?:/.test(q.url()))external.push(q.url())});
 await page.goto(url);await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:'work/proof-'+width+'-'+rm+'-first.jpg'});
 assert.equal(await page.locator('h1').innerText(),'Follow the splice.');
 for(let i=0;i<4;i++){
  await page.locator('.chapter').nth(i).click();
  assert.equal(await page.locator('.chapter[aria-current=step]').getAttribute('data-chapter'),String(i));
  assert.equal(await page.locator('.layer:not([inert])').count(),1);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const clip=await page.evaluate(()=>{const el=document.querySelector('.layer.active');return [el.scrollHeight,el.clientHeight]});assert(clip[0]<=clip[1]+2,JSON.stringify({width,i,clip}));
 }
 for(let i=0;i<3;i++){await page.locator('.roll').nth(i).click();assert.equal(await page.locator('.roll').nth(i).getAttribute('aria-pressed'),'true');}
 assert((await page.locator('#sourceDetail').innerText()).includes('missing'));
 await page.screenshot({path:'work/proof-'+width+'-'+rm+'-last.jpg'});
 await page.locator('.chapter').nth(2).click();for(let i=0;i<3;i++){await page.locator('[data-pass]').nth(i).click();assert.equal(await page.locator('[data-pass]').nth(i).getAttribute('aria-pressed'),'true');}
 await page.locator('#scrub').focus();await page.keyboard.press('Home');assert.equal(await page.locator('#scrub').inputValue(),'0');
 const scrollOK=await page.locator('#scroll').isVisible();
 if(scrollOK){await page.locator('#scroll').click();await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(100);assert.equal(await page.locator('h1').innerText(),'Which roll is held?');await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(100);assert.equal(await page.locator('h1').innerText(),'Follow the splice.');await page.keyboard.press('Escape');assert.equal(await page.locator('#scroll').getAttribute('aria-pressed'),'false')}
 await page.locator('#play').click();await page.waitForTimeout(300);await page.locator('#play').click();let paused=+(await page.locator('#scrub').inputValue());await page.waitForTimeout(100);assert(paused>0);assert.equal(+(await page.locator('#scrub').inputValue()),paused);
 if(width===1440){await page.locator('#play').click();await page.waitForFunction(()=>document.querySelector('#play span').textContent==='Replay',{},{timeout:17000});assert.equal(await page.locator('#scrub').inputValue(),'12');await page.locator('#play').click();await page.waitForTimeout(100);assert(+(await page.locator('#scrub').inputValue())<1);await page.locator('#play').click();}
 await page.locator('summary').click();assert((await page.locator('details').getAttribute('open'))!==null);
 assert.deepEqual(err,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({width,height,reducedMotion:rm,scrollAvailable:scrollOK,networkRequests:external.length,errors:err.length}));await ctx.close();
}
await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
