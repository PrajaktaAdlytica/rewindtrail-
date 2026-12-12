const {chromium}=require('/Users/prajaktagaikwad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:'/Users/prajaktagaikwad/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell'});
 for(const [width,height,motion] of [[1440,900,'no-preference'],[390,844,'no-preference'],[390,844,'reduce']]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:motion});
 page.on('pageerror',e=>console.error(e.message));
 await page.goto('http://127.0.0.1:4173/#handoff');await page.waitForTimeout(350);
 const info=()=>page.evaluate(()=>{const h=document.querySelector('.records-head'),c=document.querySelector('.cinema');return [scrollY,Math.round(h.getBoundingClientRect().top),getComputedStyle(h).opacity,getComputedStyle(document.querySelector('.narrative')).opacity,document.querySelector('[aria-current="step"]')?.innerText,document.elementFromPoint(90,innerHeight-40)?.tagName,document.documentElement.scrollWidth]});
 console.log(width,motion,'initial',await info());
 if(motion==='no-preference'){
 const [start,length]=await page.evaluate(()=>{const i=document.querySelector('.records-intro');return [i.getBoundingClientRect().top+scrollY,i.offsetHeight-document.querySelector('.cinema').offsetHeight]});
 for(const p of [0,.3,.55,.8,1,.55,0]){
 await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),Math.round(start+length*p));await page.waitForTimeout(95);console.log(p,await info());
 await page.screenshot({path:__dirname+'/'+width+'-'+p+'.jpg',type:'jpeg',quality:46});}
 await page.locator('.ticket').click({timeout:3000});
 await page.waitForTimeout(600);console.log('inspect link',await info());
 }else{await page.goto('http://127.0.0.1:4173/#records');console.log('reduced hash',await info())}
 await page.close();
 } await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
