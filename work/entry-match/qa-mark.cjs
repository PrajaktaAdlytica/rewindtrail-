const assert=require('node:assert/strict');
const {chromium}=require('/Users/prajaktagaikwad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:'/Users/prajaktagaikwad/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell'});
 for(const [w,h] of [[1440,900],[390,844],[663,805]]){
 const page=await browser.newPage({viewport:{width:w,height:h}});const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
 await page.addInitScript(()=>{const log=[];window.entryLog=log;function f(){const m=document.querySelector('#case-film'),d=document.querySelector('#entrance');if(m&&d&&document.querySelector('.narrative')){const b=m.getBoundingClientRect();log.push({t:m.currentTime,clock:performance.now(),open:d.open,x:b.x,y:b.y,w:b.width,h:b.height,mark:Number(getComputedStyle(document.querySelector('.mast svg')).opacity),word:Number(getComputedStyle(document.querySelector('.mast .brand-name')).opacity),nav:Number(getComputedStyle(document.querySelector('#sitenav')).opacity),controls:Number(getComputedStyle(document.querySelector('.transport')).opacity),ink:getComputedStyle(document.querySelector('.narrative')).opacity,src:m.currentSrc})}if(performance.now()<7500)requestAnimationFrame(f)}requestAnimationFrame(f)});
 await page.goto('http://127.0.0.1:4173/?entrance=preview&cut=mark');await page.waitForSelector('#entrance.showing');
 for(const t of [.70,1.39,2.39,2.66]){await page.waitForFunction(t=>document.querySelector('#case-film').currentTime>=t,t);await page.screenshot({path:__dirname+'/'+w+'-'+t+'.jpg',quality:70,type:'jpeg'})}
 await page.waitForFunction(()=>!document.querySelector('#entrance').open);
 await page.waitForTimeout(850);const data=await page.evaluate(()=>window.entryLog),idx=data.findIndex((v,i)=>i&&data[i-1].open&&!v.open),a=data[idx-1],b=data[idx];
 assert(idx>0);assert(b.clock-a.clock<120);assert(b.t>=a.t&&b.t-a.t<.12);assert.equal(a.src,b.src);
 const aspect=16/9;function physical(r){const width=Math.max(r.w,r.h*aspect);return [r.x+(r.w-width)*(w<=760?.88:.74),r.y+(r.h-width/aspect)*.5,width,width/aspect]}
 const delta=Math.max(...physical(a).map((v,i)=>Math.abs(v-physical(b)[i])));assert(delta<1);assert(data.filter(s=>s.open).every(s=>Number(s.ink)===0 && s.word===0 && s.nav===0 && s.controls===0));assert(data.some(s=>s.open&&s.mark>.05&&s.mark<.98));assert.equal(a.mark,1);assert.equal(+b.ink,0);assert(data.some(s=>!s.open && Number(s.ink)>.99 && s.word>.99));assert(!requests.some(x=>/entry-(wide|small)\.mp4/.test(x)));console.log(w,'release at',b.clock,'ms; frame geometry change',delta,'px; movie clock',a.t,b.t);
 for(const route of ['?entrance=preview&skip=yes','?entrance=preview#source-ticket']){
 await page.goto('http://127.0.0.1:4173/'+route);if(route.includes('skip=')){await page.keyboard.press('Escape')}assert(!await page.locator('#entrance').evaluate(d=>d.open));}
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('http://127.0.0.1:4173/?entrance=preview');assert(!await page.locator('#entrance').evaluate(d=>d.open));assert.deepEqual(errors,[]);await page.close();
 }await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
