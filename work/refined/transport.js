const film=$('#film'),stage=$('.cinema'),movie=$('#case-film'),screen=$('.screen');
const beats=$$('[data-beat]'),controls=$$('.chapters button'),toggle=$('#play'),still=$('.still-frame');
const moments=[0,4.30,10.40],boundaries=[0,2.72,7.93,12];
const frames=__STILLS__,anchors=__ANCHORS__;
let time=0,chapter=-1,mode='manual',wanted=0,seekPending=false,failed=false;
let lastNative=0,originScroll=0,originTime=0,direction=0,paintFrame=0,scrollFrame=0;
let observedWidth=0,observedHeight=0,align=.74,autoAttempted=false;
const end=()=>Number.isFinite(movie.duration)?Math.min(11.965,movie.duration-.034):11.965;
function pinRange(){return Math.max(1,film.offsetHeight-stage.offsetHeight)}
function nativePosition(){return clamp(-film.getBoundingClientRect().top/pinRange())}
function stepped(){return reduced.matches||failed}
function activeChapter(t){return t<boundaries[1]?0:t<boundaries[2]?1:2}
function geometry(){
 observedWidth=screen.clientWidth;observedHeight=screen.clientHeight;
 align=parseFloat(getComputedStyle(screen).getPropertyValue('--align'))/100||.74;
}
function show(t){
 time=clamp(t,0,end());
 const discrete=stepped(),index=activeChapter(time);
 if(chapter!==index){
  chapter=index;
  beats.forEach((b,i)=>{b.inert=i!==index;b.setAttribute('aria-hidden',String(i!==index))});
  controls.forEach((b,i)=>i===index?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
  if(discrete)still.src=frames[index];
 }
 const clock=discrete?moments[index]:time;
 beats.forEach((b,i)=>{
  const visibility=discrete?Number(i===index):(i===0?1-ramp(clock,2.24,2.67):i===1?ramp(clock,2.65,3.13)*(1-ramp(clock,7.47,7.88)):ramp(clock,7.87,8.48));
  b.style.opacity=visibility.toFixed(3);b.style.transform='translateY('+((1-visibility)*(i===0?-7:7)).toFixed(2)+'px)';
  controls[i].style.setProperty('--portion',String(clamp((time-boundaries[i])/(boundaries[i+1]-boundaries[i]))))
 });
 const opacity=discrete?Number(index===2):ramp(clock,9.59,10.32);
 const leader=$('.witness');leader.style.opacity=opacity;
 if(opacity>0 && observedWidth){
  const loc=anchors[Math.min(anchors.length-1,Math.round(clock*30))];
  const scale=Math.max(observedWidth/1536,observedHeight/864),w=1536*scale,h=864*scale;
  leader.style.left=(loc[0]*w+(observedWidth-w)*align)+'px';leader.style.top=(loc[1]*h+(observedHeight-h)*.5)+'px';
 }
}
function syncControls(){
 const running=mode==='intro'||mode==='play';
 const label=stepped()?(chapter===2?'Back to unwind':'Next chapter'):running?'Pause film':time>=end()-.12?'Replay film':time>.04?'Continue film':'Play film';
 toggle.title=label;toggle.setAttribute('aria-label',label);
 toggle.firstElementChild.textContent=stepped()?'→':running?'Ⅱ':time>=end()-.12?'↺':'▶';
 $('.scrollcue').firstChild.nodeValue=time>=end()-.12?'Scroll for records ':'Scroll to trace ';
}
function stop(){
 mode='manual';movie.pause();cancelAnimationFrame(paintFrame);paintFrame=0;
 originScroll=lastNative=nativePosition();originTime=time;direction=0;syncControls();
}
function queueSeek(){
 if(stepped()||mode!=='manual'||movie.readyState<1||movie.seeking||seekPending)return;
 if(Math.abs(movie.currentTime-wanted)<.016)return;
 seekPending=true;
 try{movie.currentTime=wanted}catch(e){seekPending=false}
}
movie.addEventListener('seeked',()=>{seekPending=false;if(mode==='manual')queueSeek()});
function scrub(t){
 wanted=clamp(t,0,end());
 show(wanted);queueSeek();syncControls();
}
function setNative(p){
 const absolute=scrollY+film.getBoundingClientRect().top;
 scrollTo({top:absolute+clamp(p)*pinRange(),behavior:'instant'});
 lastNative=originScroll=nativePosition();originTime=time;direction=0;
}
function goChapter(i){
 autoAttempted=true;stop();scrub(moments[i]);setNative(i===2?1:moments[i]/end());
}
function followPlayback(){
 if(mode==='manual')return;
 const t=movie.currentTime;
 if(mode==='intro'&&t>=4.92){show(4.92);stop();scrub(4.92);return}
 if(t>=end()-.028||movie.ended){show(end());stop();scrub(end());setNative(1);return}
 show(t);paintFrame=requestAnimationFrame(followPlayback);
}
async function play(intro=false){
 if(stepped()||document.hidden)return;
 if(time>=end()-.12){stop();scrub(0);setNative(0)}
 mode=intro?'intro':'play';wanted=time;seekPending=false;
 if(Math.abs(movie.currentTime-time)>.02)movie.currentTime=time;
 syncControls();
 try{await movie.play();if(mode!=='manual'&&!paintFrame)paintFrame=requestAnimationFrame(followPlayback)}
 catch(e){if(e.name!=='AbortError')stop()}
}
toggle.addEventListener('click',()=>{autoAttempted=true;if(stepped()){goChapter((chapter+1)%3);return}if(mode==='manual')play();else stop()});
controls.forEach((c,i)=>c.addEventListener('click',()=>goChapter(i)));
function syncScroll(){
 scrollFrame=0;const pos=nativePosition(),delta=pos-lastNative;
 document.body.classList.toggle('in-film',film.getBoundingClientRect().bottom>stage.offsetHeight*.5);
 if(Math.abs(delta)>.00012){
  const previous=lastNative;
  if(mode!=='manual'){stop();lastNative=previous}
  const sign=Math.sign(delta);
  if(sign!==direction){originScroll=previous;originTime=time;direction=sign}
  const p=sign>0?lerpTime(originTime,end(),(pos-originScroll)/Math.max(.00001,1-originScroll)):
                   lerpTime(originTime,0,(originScroll-pos)/Math.max(.00001,originScroll));
  scrub(p);lastNative=pos;
 }
 updateRecords();
}
function lerpTime(a,b,u){return a+(b-a)*clamp(u)}
function requestScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(syncScroll)}
window.addEventListener('scroll',requestScroll,{passive:true});
window.addEventListener('resize',()=>{geometry();show(time);requestScroll();refreshRail()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&mode!=='manual')stop()}).observe(stage);
function userTakesControl(){if(mode!=='manual')stop();autoAttempted=true}
window.addEventListener('wheel',userTakesControl,{passive:true});
window.addEventListener('touchmove',userTakesControl,{passive:true});
window.addEventListener('keydown',event=>{
 if(['PageDown','PageUp','ArrowDown','ArrowUp','Home','End','Escape'].includes(event.key))userTakesControl();
});
document.querySelectorAll('a[href="#film"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();goChapter(0);if(!stepped())play(true)}));
function motionPreference(){
 stop();stage.classList.toggle('stepping',stepped());chapter=-1;scrub(time);
}
reduced.addEventListener('change',motionPreference);
movie.addEventListener('error',()=>{failed=true;motionPreference()});
movie.querySelector('source').addEventListener('error',()=>{failed=true;motionPreference()});
function startup(){
 queueSeek();
 if(autoAttempted||document.hidden||stepped()||location.hash&&location.hash!=='#film'||scrollY>2)return;
 autoAttempted=true;play(true);
}
geometry();lastNative=originScroll=nativePosition();time=lastNative*end();
motionPreference();syncScroll();refreshRail();
movie.addEventListener('loadeddata',startup,{once:true});
if(movie.readyState>=2)startup();
document.fonts.ready.then(()=>{geometry();show(time);refreshRail()});
