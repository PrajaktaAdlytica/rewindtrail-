const {chromium}=require('/Users/prajaktagaikwad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const base='http://127.0.0.1:4173',out='work/site-test/';
(async()=>{const b=await chromium.launch({executablePath:'/Users/prajaktagaikwad/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell'});try{
 const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(base+'/');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:out+'home.jpg',quality:85});assert.equal(await p.locator('.offer').count(),4);await p.locator('.hero-actions .btn').click();
 async function shot(i){await p.locator('.workgrid').screenshot({path:out+'workbench-'+i+'.png'})}
 await shot(0);await p.locator('#verify').click();await p.locator('#confirm').click();await shot(1);await p.locator('[data-roll="B"]').click();await p.locator('#confirm').click();await p.locator('[data-roll="C"]').click();assert.equal(await p.locator('#confirm').count(),0);await p.locator('#hold').click();await shot(2);
 await p.locator('[data-view="export"]').click();await shot(3);
 const downloaded=p.waitForEvent('download');await p.locator('#download').click();const down=await downloaded;const rec=JSON.parse(fs.readFileSync(await down.path(),'utf8'));assert.equal(rec.findings.length,2);assert.equal(rec.openItems[0].roll,'C');
 await p.locator('#casepick').selectOption('18');await p.locator('[data-view="rule"]').click();assert.equal(await p.locator('#confirm').count(),0);await p.locator('#hold').click();await p.locator('[data-view="export"]').click();assert.equal(await p.locator('#download').count(),0);
 await p.locator('#casepick').selectOption('17');await p.locator('#revise').click();await p.locator('[data-view="export"]').click();assert.equal(await p.locator('#download').count(),0);
 await p.setViewportSize({width:390,height:844});await p.goto(base+'/demo/?roll=C');await p.locator('[data-view="source"]').click();await p.screenshot({path:out+'mobile-source.jpg',quality:85});await p.locator('[data-view="rule"]').click();await p.screenshot({path:out+'mobile-decision.jpg',quality:85});
 await p.goto(base+'/');await p.screenshot({path:out+'mobile-home.jpg',quality:85});await p.locator('.menub').click();await p.getByText('Products',{exact:true}).first().click();await p.locator('#sitenav .navitem').filter({hasText:'Rewind Reconciliation'}).click();await p.screenshot({path:out+'mobile-product.jpg',quality:85});
 let sizes=[];for(const f of fs.readdirSync('outputs/RewindTrail/_site',{recursive:true}).filter(n=>n.endsWith('.html'))){await p.goto(base+'/'+f,{waitUntil:'domcontentloaded'});let bad=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);if(bad)sizes.push(f)}console.log({overflow:sizes,errors});assert.deepEqual(sizes,[]);assert.deepEqual(errors,[]);console.log('Browser review passed');
 } finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
