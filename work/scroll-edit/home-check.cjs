const {chromium}=require('/Users/prajaktagaikwad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:'/Users/prajaktagaikwad/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell'});try{
const p=await b.newPage({viewport:{width:1440,height:900}});await p.goto('http://127.0.0.1:4173/');
for(const [row,fraction,val] of [[0,.3,'160'],[1,.4,'120'],[2,.2,'840'],[2,.65,'120'],[2,.18,'840'],[0,.25,'160']]){
 await p.locator('.record-row').nth(row).evaluate((el,f)=>scrollBy(0,el.getBoundingClientRect().top+el.clientHeight*f-innerHeight*.52),fraction);
 await p.waitForTimeout(130);assert.equal(await p.locator('[data-coordinate]').textContent(),val)
}
await p.locator('.custody-scroll').scrollIntoViewIfNeeded();await p.waitForTimeout(100);assert((await p.locator('.custody-scroll').evaluate(e=>Number(e.style.getPropertyValue('--travel'))))>0);
await p.setViewportSize({width:390,height:844});await p.goto('http://127.0.0.1:4173/#products');await p.waitForTimeout(120);const y=await p.locator('.offer').evaluateAll(items=>items.map(el=>el.getBoundingClientRect().top));assert(y.every((v,i)=>!i||v>y[i-1]));assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.locator('.offer').nth(3).click();assert(p.url().includes('customer-evidence'));
console.log('Source checkpoints 160 → 120 → 840 → 120, reverse scroll, custody progression, mobile gallery and product navigation passed.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
