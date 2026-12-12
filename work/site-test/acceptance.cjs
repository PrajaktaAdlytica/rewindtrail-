const {chromium}=require('/Users/prajaktagaikwad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),assert=require('node:assert/strict'),{resolve}=require('node:path');
const capture='outputs/RewindTrail/review-captures/';fs.mkdirSync(capture,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:'/Users/prajaktagaikwad/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell'});
try{
const base='http://127.0.0.1:4174',p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(String(e)));
for(const kind of ['pilot','contact','request-demo']){
 await p.goto(base+'/'+kind+'/');await p.locator('button[type=submit]').click();assert(await p.locator('input:invalid').count()>0);
 for(const [k,v] of Object.entries({name:'QA sample',email:'review@example.test',organization:'Simulated converter',role:'Quality director'}))await p.locator('[name="'+k+'"]').fill(v);
 if(kind==='pilot'){await p.locator('[name=records]').first().check();await p.locator('[name=baseline]').fill('Ticket and inspection-map comparison')}
 if(kind==='contact')await p.locator('[name=topic]').selectOption({label:'Demo feedback'});if(kind==='request-demo')await p.locator('[name=product]').selectOption('Splice Disposition');
 await p.locator('textarea').fill('Synthetic local QA');await p.locator('[name=consent]').check();await p.locator('button[type=submit]').click();await p.waitForFunction(()=>document.querySelector('.notice').textContent.includes('Received in the site intake database'));
}
await p.goto(base+'/');await p.waitForFunction(()=>movie.currentTime>.4&&!movie.paused);
await p.mouse.wheel(0,650);await p.waitForTimeout(300);const before=await p.evaluate(()=>time);await p.mouse.wheel(0,510);await p.waitForTimeout(280);assert((await p.evaluate(()=>time))>before);
await p.locator('[data-index="2"]').click();await p.waitForTimeout(200);assert(await p.evaluate(()=>chapter===2&&movie.currentTime>=10.3));
for(const [j,slug] of ['parent-roll-map','splice-disposition','rewind-reconciliation','customer-evidence'].entries()){await p.goto(base+'/products/'+slug+'/');await p.locator('[data-pos="1"]').click();assert(await p.locator('.productproof img').evaluate(im=>im.complete&&im.naturalWidth>0));assert.equal(await p.locator('[data-pos="1"]').getAttribute('aria-pressed'),'true')}
await p.goto(base+'/demo/?view=export');await p.getByRole('button',{name:'Load a reviewed example'}).click();assert(await p.locator('#download').isVisible());
for(const width of [1440,390]){await p.setViewportSize({width,height:width===390?844:900});await p.goto(base+'/demo/?roll=A');for(const view of ['source','rule']){await p.locator('[data-view="'+view+'"]').click();await p.screenshot({path:capture+width+'-'+view+'.jpg',quality:87,fullPage:width===390})}}
const urls=new Set(),site=fs.readdirSync('outputs/RewindTrail/_site',{recursive:true}).filter(n=>n.endsWith('.html'));for(const f of site){await p.goto(base+'/'+f);const hrefs=await p.locator('a[href],link[href],img[src],script[src]').evaluateAll(els=>els.map(el=>el.href||el.src));hrefs.filter(x=>x.startsWith(base)).forEach(x=>urls.add(x.split('#')[0]));assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),f)}
for(const url of urls){const res=await p.request.head(url);assert(res.ok(),url+' '+res.status())}
const miss=await p.goto(base+'/does/not/exist/');assert.equal(miss.status(),404);await p.locator('.wordmark').first().click();assert.equal(new URL(p.url()).pathname,'/index.html');
const reduced=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});const streams=[];reduced.on('request',r=>{if(r.url().includes('.mp4'))streams.push(r.url())});await reduced.goto(base+'/');await reduced.locator('#play').click();assert.deepEqual(streams,[]);console.log('Reduced-motion film has no video transfer.');
assert.deepEqual(errors,[]);console.log('PASS all three intake requests, validation, film playback and scroll, product controls, reviewed export, 404 recovery, '+urls.size+' internal destinations, '+site.length+' phone layouts.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
