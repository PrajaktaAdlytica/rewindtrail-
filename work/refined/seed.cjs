const {chromium}=require('/Users/prajaktagaikwad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('fs'),{resolve}=require('path'),{pathToFileURL}=require('url'),{spawn}=require('child_process'),{once}=require('events');
(async()=>{
const browser=await chromium.launch({executablePath:'/Users/prajaktagaikwad/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell',args:['--enable-webgl','--use-angle=metal','--ignore-gpu-blocklist','--allow-file-access-from-files']});
try{
 const p=await browser.newPage({viewport:{width:1536,height:864}});p.on('pageerror',e=>console.error(e));p.on('console',m=>{if(m.type()==='error')console.error(m.text())});await p.goto(pathToFileURL(resolve('work/rewinder/model.html')).href);await p.waitForFunction(()=>window.sceneReady,{}, {timeout:20000});console.log(await p.evaluate(()=>window.metrics));
 await p.evaluate(()=>{drawAt(0,false);tapeObj.visible=false;renderer.render(scene,camera)});await p.screenshot({path:'work/refined/clean.png'});
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
