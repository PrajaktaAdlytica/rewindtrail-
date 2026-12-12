const {chromium}=require('/Users/prajaktagaikwad/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('fs'),{resolve}=require('path'),{pathToFileURL}=require('url'),{spawn}=require('child_process'),{once}=require('events');
(async()=>{
const browser=await chromium.launch({executablePath:'/Users/prajaktagaikwad/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell',args:['--enable-webgl','--use-angle=metal','--ignore-gpu-blocklist','--allow-file-access-from-files']});
try{
 const p=await browser.newPage({viewport:{width:1536,height:864}});p.on('pageerror',e=>console.error(e));p.on('console',m=>{if(m.type()==='error')console.error(m.text())});await p.goto(pathToFileURL(resolve('work/refined/film.html')).href);await p.waitForFunction(()=>window.filmBuilt,{}, {timeout:20000});console.log(await p.evaluate(()=>window.metrics));
 const moments=[0,2.4,4.3,6.6,7.3,8.5,10.4];
 if(process.argv.includes('--test')){
 for(const t of moments){const [b,a]=await p.evaluate(t=>{drawFilm(t);return [presentation.toDataURL('image/jpeg',.89).split(',')[1],window.spliceAnchor]},t);fs.writeFileSync('work/refined/frame-'+t+'.jpg',Buffer.from(b,'base64'));console.log(t,a)}
 return}
 const fps=30,total=12*fps;
 const ff=spawn('work/media-tools/imageio_ffmpeg/binaries/ffmpeg-macos-aarch64-v9.0',['-y','-hide_banner','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','-','-c:v','libx264','-crf','19','-preset','fast','-pix_fmt','yuv420p','-profile:v','main','-g','8','-movflags','+faststart','work/refined/sequence.mp4'],{stdio:['pipe','ignore','inherit']});
 const exit=once(ff,'exit'),coordinates=[];
 for(let i=0;i<total;i++){const [b,xy]=await p.evaluate(t=>{drawFilm(t);return [presentation.toDataURL('image/jpeg',.95).split(',')[1],window.spliceAnchor]},i/fps);
 coordinates.push([Math.round(xy.x*10000)/10000,Math.round(xy.y*10000)/10000]);if(!ff.stdin.write(Buffer.from(b,'base64')))await once(ff.stdin,'drain');if(i%90===0)console.log(i)}
 ff.stdin.end();if((await exit)[0]!==0)throw Error('encode failed');fs.writeFileSync('work/refined/anchor.json',JSON.stringify(coordinates));
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
