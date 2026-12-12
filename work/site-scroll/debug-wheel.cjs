const {chromium}=require('/Users/prajaktagaikwad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const origin='http://127.0.0.1:4173',dir=path.resolve('outputs/RewindTrail/_site');
(async()=>{
 const b=await chromium.launch({executablePath:'/Users/prajaktagaikwad/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell'});
 const p=await b.newPage({viewport:{width:1440,height:900}});const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 await p.addInitScript(()=>sessionStorage.setItem('rewindtrail-entry-seen','1'));
 await p.goto(origin+'/');await p.mouse.move(700,600);await p.mouse.wheel(0,500);await p.waitForTimeout(940);
 const at=async(id,percent)=>{await p.evaluate(([id,pct])=>{let t=ScrollTrigger.getById(id);scrollTo({top:t.start+(t.end-t.start)*pct,behavior:'instant'})},[id,percent]);await p.waitForTimeout(150)};
 await at('horizontal-products',.6);console.log(await p.evaluate(()=>{const t=ScrollTrigger.getById('horizontal-products'),q=document.querySelector('.rail'),c=document.querySelector('#products');return {p:t.progress,a:t.start,b:t.end,y:scrollY,w:q.scrollWidth,cw:q.clientWidth,left:q.scrollLeft,top:c.getBoundingClientRect().top,root:document.documentElement.className,win:innerWidth,suite:q.parentElement.style.cssText}}));await b.close();})()