const {chromium}=require('/Users/prajaktagaikwad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('fs'),{resolve}=require('path'),{pathToFileURL}=require('url'),{spawn}=require('child_process'),{once}=require('events');
(async()=>{
const browser=await chromium.launch({executablePath:'/Users/prajaktagaikwad/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell',args:['--enable-webgl','--use-angle=metal','--ignore-gpu-blocklist','--allow-file-access-from-files']});
try{
 const p=await browser.newPage({viewport:{width:1536,height:864}});p.on('pageerror',e=>console.error(e));p.on('console',m=>{if(m.type()==='error')console.error(m.text())});await p.goto(pathToFileURL(resolve('work/rewinder/model.html')).href);await p.waitForFunction(()=>window.sceneReady,{}, {timeout:20000});console.log(await p.evaluate(()=>window.metrics));
 if(process.argv.includes('--test')){for(const w of [false,true])for(const t of [0,1.8,4.4]){await p.evaluate(([t,w])=>drawAt(t,w),[t,w]);await p.screenshot({path:'work/rewinder/test-'+w+'-'+t+'.jpg',quality:87})}return}
 const ff=spawn('work/media-tools/imageio_ffmpeg/binaries/ffmpeg-macos-aarch64-v9.0',['-y','-hide_banner','-loglevel','error','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-','-c:v','libx264','-crf','18','-preset','fast','-pix_fmt','yuv420p','-g','30','-movflags','+faststart','work/rewinder/motion-atlas.mp4'],{stdio:['pipe','ignore','inherit']});const exited=once(ff,'exit');
 for(let i=0;i<270;i++){const result=await p.evaluate(t=>{const canvas=document.querySelector('canvas');if(!window.atlas){window.atlas=document.createElement('canvas');atlas.width=canvas.width;atlas.height=canvas.height*2}const ctx=atlas.getContext('2d');drawAt(t,false);ctx.drawImage(canvas,0,0);drawAt(t,true);ctx.drawImage(canvas,0,canvas.height);return atlas.toDataURL('image/jpeg',.94).split(',')[1]},i/30);
 if(!ff.stdin.write(Buffer.from(result,'base64')))await once(ff.stdin,'drain');if(i%60===0)console.log('Frame',i)}
 ff.stdin.end();const [code]=await exited;if(code!==0)throw Error('Encoder failed '+code);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
