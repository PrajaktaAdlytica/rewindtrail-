const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('/Users/prajaktagaikwad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:'/Users/prajaktagaikwad/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell',headless:true});
 for(const [width,height,still] of [[1440,900,false],[390,844,false],[360,640,true],[768,600,false]]){
 const ctx=await browser.newContext({viewport:{width,height},offline:true,reducedMotion:still?'reduce':'no-preference'}),p=await ctx.newPage();
 const errors=[],external=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url())});
 await p.goto(pathToFileURL(path.resolve('outputs/04-RewindTrail-offline-motion-study.html')).href);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);
 const img=async(shot)=>p.screenshot({path:'work/cine-'+width+'-'+shot+'.jpg',quality:80,animations:'allow'});
 await img('intro');assert(await p.locator('#prev').isDisabled());await p.locator('#next').click();await p.waitForTimeout(60);assert.equal(await p.locator('.position').innerText(),'02 / 03');await img('wire');
 await p.locator('#next').click();await p.waitForTimeout(60);assert.equal(await p.locator('.position').innerText(),'03 / 03');await img('mesh');
 await p.locator('#prev').click();assert.equal(await p.locator('.position').innerText(),'02 / 03');
 await p.locator('.dock a[href="#records"]').click();await p.waitForTimeout(120);await p.locator('#head-trim').evaluate(el=>window.scrollTo(0,scrollY+el.getBoundingClientRect().top-innerHeight*.24));await p.waitForTimeout(650);assert.equal(await p.locator('.exhibit').getAttribute('data-step'),'1');await img('record');
 await p.locator('.dock a[href="#products"]').click();await p.waitForTimeout(80);await img('rail');await p.locator('#nextOffer').click();await p.waitForTimeout(850);
 assert(await p.locator('.rail').evaluate(el=>el.scrollLeft>0));await p.locator('.dock a[href="#review"]').click();
 for(let i=0;i<3;i++){await p.locator('.rbutton').nth(i).click();assert.equal(await p.locator('.rbutton').nth(i).getAttribute('aria-pressed'),'true')}
 assert((await p.locator('#reason').innerText()).includes('missing'));await img('review');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const dock=await p.locator('.dock').boundingBox();assert(dock.x>=0 && dock.x+dock.width<=width+1);
 assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
 if(width===1440){await p.locator('.brand').click();await p.locator('#play').click();await p.waitForTimeout(450);await p.locator('#play').click();const y=await p.evaluate(()=>scrollY);await p.waitForTimeout(220);assert(Math.abs(y-await p.evaluate(()=>scrollY))<=1);await p.locator('#play').click();await p.waitForFunction(()=>document.querySelector('#playtext').textContent==='Replay film',null,{timeout:16000});assert(await p.locator('#next').isDisabled());}
 console.log(JSON.stringify({width,height,still,errors:errors.length,external:external.length}));await ctx.close();
 }
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
