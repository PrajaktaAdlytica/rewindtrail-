const {chromium}=require('/Users/prajaktagaikwad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url'),{spawn}=require('node:child_process'),{once}=require('node:events');
const fs=require('node:fs');
(async()=>{const browser=await chromium.launch({executablePath:'/Users/prajaktagaikwad/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell'});
try{
 const p=await browser.newPage({viewport:{width:1440,height:900},offline:true});await p.goto(pathToFileURL(resolve('outputs/04-RewindTrail-offline-motion-study.html')).href);
 await p.waitForFunction(()=>movie.readyState>=2);await p.evaluate(()=>{stop();autoAttempted=true;return document.fonts.ready});
 const ff=spawn('work/media-tools/imageio_ffmpeg/binaries/ffmpeg-macos-aarch64-v9.0',['-y','-hide_banner','-loglevel','error','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-','-c:v','libx264','-crf','21','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart','work/refined/browser-preview.mp4'],{stdio:['pipe','ignore','inherit']});const exit=once(ff,'exit');
 for(let i=0;i<360;i++){
  await p.evaluate(async t=>{
   wanted=t;
   if(Math.abs(movie.currentTime-t)>.009 || movie.seeking){
    await new Promise(resolve=>{movie.addEventListener('seeked',resolve,{once:true});movie.currentTime=t})
   }
   show(t);syncControls();
   toggle.firstElementChild.textContent=t>=11.93?'↺':'Ⅱ';
   await new Promise(requestAnimationFrame);
  },Math.min(i/30,11.965));
  const frame=await p.screenshot({type:'jpeg',quality:89});
  if(!ff.stdin.write(frame))await once(ff.stdin,'drain');
 }ff.stdin.end();if((await exit)[0]!==0)throw Error('encode failed');
 fs.renameSync('work/refined/browser-preview.mp4','outputs/06-RewindTrail-hero-preview.mp4');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
