// Both halves of one decoded frame show the identical machine phase.
// The top half is shaded, the bottom half is its registered wireframe pass.
const media=$('#feed-data'), surface=$('#feed-surface'), paint=surface.getContext('2d');
let feedMask=0, feedRequested=!reduced.matches, feedOnScreen=true, feedFrame=null, feedClock=0;
let lastMediaTime=-1, drawnMask=-1, observedW=0,observedH=0,feedBlocked=false;
const poster=new Image();poster.src=surface.dataset.poster;
function repaintFeed(force=false){
 const geometry=surface.getBoundingClientRect(),rawW=surface.clientWidth,rawH=surface.clientHeight;
 if(!paint || !rawW || !rawH || !geometry.width || !feedOnScreen)return;
 const scale=Math.min(1.45,devicePixelRatio||1,1700/rawW);
 if(observedW!==rawW || observedH!==rawH){
   observedW=rawW;observedH=rawH;surface.width=Math.round(rawW*scale);surface.height=Math.round(rawH*scale);force=true;
 }
 const ready=media.readyState>=2&&media.videoHeight>0;
 if(!ready && (!poster.complete||!poster.naturalWidth))return;
 if(!force && lastMediaTime===feedClock && drawnMask===feedMask)return;
 const src=ready?media:poster, sw=ready?media.videoWidth:poster.naturalWidth,sh=(ready?media.videoHeight:poster.naturalHeight)/2;
 const w=surface.width,h=surface.height,zoom=Math.max(w/sw,h/sh);
 const viewW=w/zoom, viewH=h/zoom;
 const sx=(sw-viewW)*(rawW<760?.89:.81),sy=(sh-viewH)*.47;
 paint.drawImage(src,sx,sy,viewW,viewH,0,0,w,h);
 if(feedMask>0){
  paint.save();paint.beginPath();paint.rect(0,0,w*feedMask,h);paint.clip();paint.drawImage(src,sx,sh+sy,viewW,viewH,0,0,w,h);paint.restore();
  if(feedMask<.999){paint.fillStyle='rgba(255,222,172,.76)';paint.fillRect(w*feedMask,0,1.4,h)}
 }
 lastMediaTime=feedClock;drawnMask=feedMask;
}
function cancelFeedFrame(){if(feedFrame!==null){if(media.cancelVideoFrameCallback)media.cancelVideoFrameCallback(feedFrame);else cancelAnimationFrame(feedFrame);feedFrame=null}}
function queueFeedFrame(){
 if(feedFrame!==null || media.paused || !feedOnScreen || document.hidden)return;
 const callback=(now,metadata)=>{feedFrame=null;feedClock=metadata?metadata.mediaTime:media.currentTime;repaintFeed();if(progress>.56)drawModel(reduced.matches?[0,.46,1][scene]:progress,feedClock);queueFeedFrame()};
 feedFrame=media.requestVideoFrameCallback?media.requestVideoFrameCallback(callback):requestAnimationFrame(callback);
}
function showFeedState(){
 const active=feedRequested&&!feedBlocked;$('#feed-toggle').setAttribute('aria-pressed',String(active));$('#feed-toggle').textContent=active?'Pause feed':'Run feed';
}
function syncFeed(){
 if(feedRequested && feedOnScreen && !document.hidden){
  const attempt=media.play();if(attempt)attempt.then(()=>{feedBlocked=false;showFeedState();queueFeedFrame()}).catch(e=>{
   if(e.name==='AbortError')return;feedBlocked=true;showFeedState();
  });
 }else{media.pause();cancelFeedFrame()}
 showFeedState();
}
$('#feed-toggle').addEventListener('click',()=>{
 feedRequested=!(feedRequested&&!feedBlocked);feedBlocked=false;if(!feedRequested&&playing)stop();syncFeed();
});
new IntersectionObserver(entries=>{feedOnScreen=entries[0].isIntersecting;syncFeed();if(feedOnScreen)repaintFeed(true)},{threshold:0}).observe(stage);
document.addEventListener('visibilitychange',syncFeed);
media.addEventListener('loadeddata',()=>{feedClock=media.currentTime;repaintFeed(true);syncFeed()});
media.addEventListener('play',queueFeedFrame);
poster.addEventListener('load',()=>repaintFeed(true));
window.addEventListener('resize',()=>repaintFeed(true));
