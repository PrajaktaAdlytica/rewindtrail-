const {chromium}=require('/Users/prajaktagaikwad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'/Users/prajaktagaikwad/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell'});
 for(const [w,h,reduced] of [[663,805,false],[390,844,false],[1440,900,false],[390,844,true]]){
  const page=await browser.newPage({viewport:{width:w,height:h},reducedMotion:reduced?'reduce':'no-preference'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:4173/?revision=review#source-ticket');await page.evaluate(()=>document.fonts.ready);
  const capture=async(name)=>{if(w===663||w===1440)await page.screenshot({path:__dirname+'/'+w+'-'+name+'.jpg',type:'jpeg',quality:58})};
  const see=async(selector)=>{await page.locator(selector).first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await page.waitForTimeout(250)};
  assert.equal(await page.locator('.record-layout').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(255, 255, 255)');
  await see(w<=760?'#source-ticket .mobile-ex':'.exhibit');await capture('source');
  if(w<=760){await page.locator('.menub').click();await page.locator('#sitenav details summary').first().click();assert(await page.locator('#sitenav .navitem').first().isVisible());await capture('menu');await page.keyboard.press('Escape');assert.equal(await page.locator('.menub').getAttribute('aria-expanded'),'false');}
  else{await page.locator('#sitenav summary').first().focus();await page.keyboard.press('Enter');assert(await page.locator('#sitenav .navitem').first().isVisible());await page.keyboard.press('Escape');}
  if(w<=760){for(const [id,el,key] of [['head-trim','.discard','cut-away'],['reversal','.pass-axis i','wind-forward']]){
    await see('#'+id+' .mobile-ex');const anim=await page.locator('#'+id+' .mobile-ex '+el).first().evaluate(el=>getComputedStyle(el).animationName);assert.equal(anim,reduced?'none':key);await capture(id);}}
  await see('#review');await page.locator('#queue .rbutton').first().click();assert.match(await page.locator('#reason').textContent(),/Keep A held/);
  await page.locator('#queue .rbutton').last().click();assert.match(await page.locator('#finding').textContent(),/840/);
  for(const sel of ['#reviewer-note','#subscription','#review-questions','#evaluation-invite','#site-footer']){await see(sel);await capture(sel.slice(1))}
  const faq=page.locator('.faq-desk details').nth(1);await faq.locator('summary').focus();await page.keyboard.press('Enter');await page.waitForTimeout(320);assert(await faq.getAttribute('open')!==null);assert(await faq.locator('p').isVisible());
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await page.locator('.pilot-actions .btn').click();assert.match(page.url(),/pilot\/index/);assert(await page.locator('form[data-kind="pilot"]').isVisible());
  await page.locator('.to-top').click();await page.waitForTimeout(200);assert((await page.evaluate(()=>scrollY))<2);
  assert.deepEqual(errors,[]);console.log(w,h,reduced?'reduced':'motion','passed');await page.close();
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
