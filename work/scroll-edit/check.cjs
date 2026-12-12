const {chromium}=require('/Users/prajaktagaikwad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:'/Users/prajaktagaikwad/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell',args:['--disk-cache-size=1048576']});try{
const slugs=['parent-roll-map','splice-disposition','rewind-reconciliation','customer-evidence'];
for(const [w,h,rm] of [[1440,900,false],[390,844,false],[360,640,true]]){
 let p=await b.newPage({viewport:{width:w,height:h},reducedMotion:rm?'reduce':'no-preference'});const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 for(const [i,slug] of slugs.entries()){
  await p.goto('http://127.0.0.1:4173/products/'+slug+'/');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(100);
  const photo=()=>p.locator('.shot-photo').evaluate(el=>getComputedStyle(el).transform);
  const start=await photo();
  await p.screenshot({path:'work/scroll-edit/'+w+'-'+i+'.jpg',quality:74});
  if(!rm){await p.evaluate(()=>{const s=document.querySelector('.sequence'),pin=s.firstElementChild;scrollTo(0,(s.clientHeight-pin.clientHeight)*.91)});await p.waitForTimeout(120);assert.notEqual(await photo(),start);await p.screenshot({path:'work/scroll-edit/'+w+'-'+i+'-end.jpg',quality:73})}
  await p.locator('[data-pos="1"]').click();assert.equal(await p.locator('[data-pos="1"]').getAttribute('aria-pressed'),'true');
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const overlap=await p.evaluate(()=>{const a=document.querySelector('.shot-intro').getBoundingClientRect(),c=document.querySelector('.shot-console').getBoundingClientRect();return Math.min(a.bottom,c.bottom)>Math.max(a.top,c.top)&&Math.min(a.right,c.right)>Math.max(a.left,c.left)});console.log(w,slug,'overlap',overlap);assert(!overlap);
 }
 await p.goto('http://127.0.0.1:4173/');await p.evaluate(()=>document.querySelector('#products').scrollIntoView());await p.waitForTimeout(150);
 if(w===1440){await p.evaluate(()=>window.scrollBy(0,640));await p.waitForTimeout(100);const read=()=>p.locator('.rail').evaluate(el=>el.scrollLeft);const a=await read();assert(a>300);await p.locator('#nextOffer').click();await p.waitForTimeout(180);assert((await read())>a+30);await p.locator('#backOffer').click();await p.waitForTimeout(100);await p.screenshot({path:'work/scroll-edit/home-rail.jpg',quality:76});await p.evaluate(()=>scrollBy(0,-330));await p.waitForTimeout(100);assert((await read())<a+250)}
 assert.equal(await p.locator('.offer').count(),4);assert.deepEqual(errors,[]);await p.close()
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
