const {chromium}=require('/Users/prajaktagaikwad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({executablePath:'/Users/prajaktagaikwad/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell'});
const base='http://127.0.0.1:4173/';
for(const w of [1440,390]){
 const ctx=await browser.newContext({viewport:{width:w,height:w===390?844:900}});const page=await ctx.newPage();let errors=[];page.on('pageerror',e=>errors.push(e.message));let req=[];page.on('request',r=>req.push(r.url()));
 await page.goto(base);await page.waitForFunction(()=>document.querySelector('#entrance video').currentTime>.8);
 assert(await page.locator('#entrance').evaluate(d=>d.open));assert(req.some(url=>url.endsWith(w===390?'entry-small.mp4':'entry-wide.mp4')));
 await page.waitForFunction(()=>document.querySelector('#entrance video').currentTime>2);
 await page.screenshot({path:__dirname+'/live-'+w+'.jpg',quality:55,type:'jpeg'});
 await page.waitForFunction(()=>!document.querySelector('#entrance').open);const state=await page.evaluate(()=>[document.querySelector('#entrance').dataset.join,document.querySelector('#case-film').currentTime,scrollY]);
 assert(Number(state[0])>.5);assert(state[1]>.5);assert.equal(state[2],0);console.log(w,'natural join',state);
 req=[];await page.reload();assert(!await page.locator('#entrance').evaluate(d=>d.open));assert(!req.some(url=>/entry-(wide|small)/.test(url)));
 await page.goto(base+'?entrance=preview');await page.waitForSelector('#entrance[open]');await page.keyboard.press('Tab');assert(!await page.locator('#entrance').evaluate(d=>d.open));console.log('Tab lands on',await page.evaluate(()=>document.activeElement.outerHTML.slice(0,100)));
 await page.goto(base+'?entrance=preview&skip=wheel');await page.waitForSelector('#entrance[open]');await page.mouse.wheel(0,215);await page.waitForFunction(()=>!document.querySelector('#entrance').open);
 await page.goto(base+'?entrance=preview#source-ticket');await page.waitForSelector('#source-ticket');assert(!await page.locator('#entrance').evaluate(d=>d.open));assert((await page.evaluate(()=>scrollY))>0);
 await page.emulateMedia({reducedMotion:'reduce'});req=[];await page.goto(base+'?entrance=preview');assert(!await page.locator('#entrance').evaluate(d=>d.open));assert(!req.some(url=>/entry-(wide|small)/.test(url)));
 await page.emulateMedia({reducedMotion:'no-preference'});await page.route('**/entry-*.mp4',r=>r.abort());await page.goto(base+'?entrance=preview&failure=1');await page.waitForFunction(()=>!document.querySelector('#entrance').open);
 assert.deepEqual(errors,[]);await ctx.close();
}await browser.close()})().catch(e=>{console.error(e);process.exit(1)});
