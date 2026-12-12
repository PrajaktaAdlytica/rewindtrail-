const fs = require('node:fs');
const {chromium} = require('/Users/prajaktagaikwad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async () => {
const browser = await chromium.launch({executablePath:'/Users/prajaktagaikwad/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell',headless:true});
const p=await browser.newPage();
await p.goto('https://chatgpt.com/s/cx_6b1a329c8d648191a3518011120e9c34',{waitUntil:'domcontentloaded',timeout:30000});
await p.waitForFunction(()=>document.body.innerText.trim().length>100,{},{timeout:20000}).catch(()=>{});
await p.waitForTimeout(1800);
const s=await p.locator('body').innerText();
fs.writeFileSync('work/shared.txt',s);
console.log(s.slice(0,4000));
console.log((await p.getByRole('link').allTextContents()).slice(0,25));
await browser.close();
})();
