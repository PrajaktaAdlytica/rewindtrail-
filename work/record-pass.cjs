const {chromium}=require('/Users/prajaktagaikwad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {spawn}=require('node:child_process'),{once}=require('node:events'),{pathToFileURL}=require('node:url'),{resolve}=require('node:path');
(async()=>{
const br=await chromium.launch({executablePath:'/Users/prajaktagaikwad/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell'});
const p=await br.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});await p.goto(pathToFileURL(resolve('outputs/04-RewindTrail-offline-motion-study.html')).href);await p.evaluate(()=>document.fonts.ready);
const ff=spawn('work/media-tools/imageio_ffmpeg/binaries/ffmpeg-macos-aarch64-v9.0',['-y','-hide_banner','-loglevel','error','-framerate','24','-f','image2pipe','-vcodec','mjpeg','-i','-','-vf','scale=800:450','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','work/revised-cut.mp4'],{stdio:['pipe','ignore','inherit']});const end=once(ff,'exit');
for(let i=0;i<504;i++){
 await p.evaluate(async t=>{
  const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
  if(t<8){const h=document.querySelector('#film').offsetHeight-innerHeight;const x=t<3?.04*smooth(t/3):.04+.92*smooth((t-3)/5);window.scrollTo(0,h*x)}
  else if(t<15){const first=document.querySelector('#source-ticket'),last=document.querySelector('#reversal');const get=e=>scrollY+e.getBoundingClientRect().top;const a=get(first)-innerHeight*.23,b=get(last)-innerHeight*.23;window.scrollTo(0,a+(b-a)*smooth((t-8)/7))}
  else{const rail=document.querySelector('.rail'), first=rail.children[0],second=rail.children[1];if(t<15.06){document.querySelector('#products').scrollIntoView()}rail.scrollLeft=(second.offsetLeft-first.offsetLeft)*smooth((t-16)/3.2)}
  await new Promise(requestAnimationFrame);
 },i/24);
 const bytes=await p.screenshot({type:'jpeg',quality:88});if(!ff.stdin.write(bytes))await once(ff.stdin,'drain');
}ff.stdin.end();const [code]=await end;await br.close();if(code!==0)process.exit(code);console.log('Rendered 504 frames (21 seconds).');
})().catch(e=>{console.error(e);process.exit(1)})
