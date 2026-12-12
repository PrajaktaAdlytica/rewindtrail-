const {chromium}=require('/Users/prajaktagaikwad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('assert/strict'),{resolve}=require('path'),{pathToFileURL}=require('url');
(async()=>{const br=await chromium.launch({executablePath:'/Users/prajaktagaikwad/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell'});
try{
for(const [width,height,still] of [[1440,900,false],[390,844,false],[360,640,true]]){
const c=await br.newContext({viewport:{width,height},offline:true,reducedMotion:still?'reduce':'no-preference'});
const p=await c.newPage(),errors=[],requests=[];
p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
await p.goto(pathToFileURL(resolve('outputs/04-RewindTrail-offline-motion-study.html')).href);await p.evaluate(()=>document.fonts.ready);
console.log('media',width,await p.locator('#feed-data').evaluate(v=>[v.canPlayType('video/mp4'),v.readyState,v.currentTime,v.paused,v.error?.message,v.duration]));
await p.waitForFunction(()=>document.querySelector('#feed-data').readyState>=2,null,{timeout:10000});
const read=()=>p.evaluate(()=>{const m=document.querySelector('#feed-data');return {t:m.currentTime,paused:m.paused,label:document.querySelector('#feed-toggle').textContent,scrollY,clip:feedMask,display:feedClock}});
const signature=()=>p.locator('#feed-surface').evaluate(canvas=>{
 const a=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height),p=a.data;let n=0;for(let i=0;i<p.length;i+=4*499){n=(n*31+p[i]*7+p[i+1])>>>0}return n
});
if(still){assert((await read()).paused);await p.locator('#feed-toggle').click()}
await p.waitForFunction(()=>document.querySelector('#feed-data').currentTime>.09);
const a=await read(),s0=await signature();await p.waitForTimeout(720);const b=await read(),s1=await signature();assert(b.t>a.t+.35);assert.notEqual(s0,s1);assert.equal(b.scrollY,0);
await p.screenshot({path:'work/rewinder/final-'+width+'-running.jpg',quality:83});
await p.locator('#feed-toggle').click();await p.waitForTimeout(120);const z=await read(),pauseSig=await signature();await p.waitForTimeout(360);assert((await read()).paused);assert.equal((await read()).t,z.t);assert.equal(await signature(),pauseSig);
// Hold the same mechanical phase and change only the representation by scrolling.
await p.evaluate(()=>scrollTo(0,(document.querySelector('#film').offsetHeight-document.querySelector('.cinema').offsetHeight)*.56));await p.waitForTimeout(100);
const frozen=await read();assert(Math.abs(frozen.t-z.t)<.03);assert(frozen.clip>.5);assert.notEqual(await signature(),pauseSig);
await p.screenshot({path:'work/rewinder/final-'+width+'-wire.jpg',quality:83});
await p.locator('#feed-toggle').click();await p.waitForTimeout(500);assert((await read()).t>frozen.t+.22);
await p.locator('.dock a[href="#review"]').click();await p.waitForTimeout(300);assert((await read()).paused);
await p.locator('.brand').click();await p.waitForTimeout(450);assert.equal((await read()).paused,false);
assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
console.log('verified',width,'fixed-scroll motion, registered wipe, pause/resume, offscreen, offline');await c.close()
}
}finally{await br.close()}
})().catch(e=>{console.error(e);process.exit(1)})
