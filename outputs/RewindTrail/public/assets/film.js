'use strict';
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const ramp=(x,a,b)=>ease((x-a)/(b-a));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let activeRecord=-1;
const svgMark='<span class="tick"></span>';
const data=[
 ['A','Restricted',150,'DA v1 · AL v4','120 m falls within the first 150 m.','The delivery tag confirms the reference end. Keep A held under this customer’s splice rule.'],
 ['B','Outside this rule',100,'DB v2 · BE v2','120 m falls beyond the first 100 m.','B passes this splice check. Shipment quality reviews any other requirements before release.'],
 ['C','Unresolved',150,'DC v1 · AL v4','120 m or 840 m?','The delivery-end mark is missing. One reading breaches the 150 m rule and the other clears it. Request the marked ticket and keep C open.']
];
function selectRoll(i){
 const r=data[i];$('#docref').textContent='Daughter '+r[0]+' / '+r[3];$('#finding').textContent=r[4];$('#reason').textContent=r[5];
 $$('.rbutton').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 if(!reduced.matches && $('.inspector').animate)$('.inspector').animate([{opacity:.66,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:245,easing:'ease-out'});
}
data.forEach((r,i)=>{const b=document.createElement('button');b.className='rbutton'+(i===2?' maybe':'');b.setAttribute('aria-label','Inspect roll '+r[0]+', '+r[1]);
 b.innerHTML='<span class="mono">Roll '+r[0]+'</span><span class="track" aria-hidden="true"><i class="zone" style="--rule:'+100*r[2]/960+'%"></i>'+svgMark+(i===2?'<i class="tick alt"></i>':'')+'</span><strong>'+r[1]+'</strong>'; b.onclick=()=>selectRoll(i);$('#queue').append(b)});
selectRoll(2);
$('[data-inspect]')?.addEventListener('click',()=>selectRoll(0));
const panels=$$('.exhibit .ex-panel'), rows=$$('.record-row');
rows.forEach((r,i)=>{const copy=panels[i].cloneNode(true);copy.removeAttribute('id');r.querySelector('.mobile-ex').append(copy);r.querySelector('.mobile-ex').setAttribute('aria-hidden','true')});
function updateRecords(){
 const target=innerHeight*.51;let best=0;
 rows.forEach((r,i)=>{const rect=r.getBoundingClientRect();if(rect.top+rect.height*.17<=target)best=i;
 const strength=ramp(target,rect.top-rect.height*.42,rect.top+rect.height*.46);r.style.setProperty('--inkAmount',strength*100+'%')});
 if(best===activeRecord)return;activeRecord=best;$('.exhibit').dataset.step=best;
 panels.forEach((p,i)=>p.classList.toggle('live',i===best));
}
const rail=$('.rail'),offers=$$('.offer');let offerIndex=0;
function refreshRail(){const start=rail.getBoundingClientRect().left+parseFloat(getComputedStyle(rail).paddingLeft);let d=Infinity;
 offers.forEach((o,i)=>{const distance=Math.abs(o.getBoundingClientRect().left-start);if(distance<d){d=distance;offerIndex=i}});
 $('#backOffer').disabled=rail.scrollLeft<3;$('#nextOffer').disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-3;
}
function moveRail(direction){
 const next=clamp(offerIndex+direction,0,offers.length-1);
 const dest=offers[next].getBoundingClientRect().left-offers[0].getBoundingClientRect().left;
 rail.scrollTo({left:dest,behavior:reduced.matches?'instant':'smooth'});
}
rail.addEventListener('scroll',refreshRail,{passive:true});$('#backOffer').onclick=()=>moveRail(-1);$('#nextOffer').onclick=()=>moveRail(1);
rail.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();moveRail(e.key==='ArrowRight'?1:-1)}});

const film=$('#film'),stage=$('.cinema'),movie=$('#case-film'),screen=$('.screen');
const beats=$$('[data-beat]'),controls=$$('.chapters button'),toggle=$('#play'),still=$('.still-frame');
const moments=[0,4.30,10.40],boundaries=[0,2.72,7.93,12];
const frames=["assets/roll.webp", "assets/transfer.webp", "assets/register.webp"],anchors=[[0.792,0.2358],[0.792,0.2358],[0.792,0.2358],[0.792,0.2358],[0.792,0.2358],[0.792,0.2358],[0.792,0.2358],[0.792,0.2358],[0.792,0.2358],[0.792,0.2358],[0.792,0.2358],[0.7919,0.2359],[0.7919,0.236],[0.7918,0.2362],[0.7917,0.2365],[0.7915,0.2369],[0.7914,0.2374],[0.7911,0.238],[0.7909,0.2387],[0.7906,0.2395],[0.7902,0.2405],[0.7898,0.2416],[0.7893,0.2429],[0.7888,0.2444],[0.7882,0.246],[0.7876,0.2478],[0.7869,0.2497],[0.7862,0.2519],[0.7854,0.2542],[0.7845,0.2567],[0.7837,0.2595],[0.7827,0.2624],[0.7817,0.2655],[0.7807,0.2688],[0.7796,0.2724],[0.7786,0.2761],[0.7774,0.28],[0.7763,0.2841],[0.7751,0.2884],[0.7739,0.2929],[0.7727,0.2975],[0.7715,0.3023],[0.7703,0.3073],[0.769,0.3124],[0.7678,0.3176],[0.7667,0.3228],[0.7655,0.3282],[0.7643,0.3336],[0.7632,0.3391],[0.7627,0.3453],[0.7617,0.3506],[0.7606,0.3559],[0.7596,0.3612],[0.7585,0.3664],[0.7575,0.3716],[0.7565,0.3768],[0.7555,0.3819],[0.7545,0.387],[0.7535,0.3921],[0.7525,0.3971],[0.7515,0.4021],[0.7506,0.4071],[0.7496,0.412],[0.7487,0.4169],[0.7477,0.4218],[0.7468,0.4266],[0.7459,0.4315],[0.7449,0.4362],[0.744,0.441],[0.7431,0.4458],[0.7422,0.4505],[0.7413,0.4552],[0.7404,0.4598],[0.7395,0.4645],[0.7387,0.4691],[0.7378,0.4737],[0.7369,0.4782],[0.7361,0.4828],[0.7352,0.4873],[0.7344,0.4918],[0.7336,0.4963],[0.7327,0.5008],[0.7319,0.5052],[0.7311,0.5096],[0.7303,0.5141],[0.7295,0.5184],[0.7287,0.5228],[0.7279,0.5272],[0.727,0.5315],[0.7261,0.5356],[0.725,0.5395],[0.7238,0.543],[0.7225,0.5463],[0.7211,0.5492],[0.7197,0.5517],[0.7181,0.5538],[0.7165,0.5554],[0.7148,0.5566],[0.7131,0.5572],[0.7114,0.5574],[0.7097,0.557],[0.7079,0.5565],[0.7062,0.5559],[0.7045,0.5553],[0.7027,0.5547],[0.701,0.554],[0.6992,0.5534],[0.6975,0.5528],[0.6957,0.5521],[0.6939,0.5514],[0.6921,0.5508],[0.6903,0.5501],[0.6885,0.5494],[0.6867,0.5487],[0.6849,0.548],[0.6831,0.5473],[0.6813,0.5466],[0.6794,0.5459],[0.6776,0.5452],[0.6757,0.5444],[0.6739,0.5437],[0.672,0.543],[0.6701,0.5423],[0.6682,0.5415],[0.6663,0.5408],[0.6644,0.5401],[0.6625,0.5394],[0.6605,0.5387],[0.6586,0.5379],[0.6566,0.5372],[0.6546,0.5365],[0.6527,0.5358],[0.6507,0.5352],[0.6486,0.5345],[0.6466,0.5338],[0.6446,0.5331],[0.6425,0.5325],[0.6405,0.5319],[0.6384,0.5312],[0.6363,0.5306],[0.6342,0.53],[0.6321,0.5294],[0.6299,0.5289],[0.6278,0.5283],[0.6256,0.5278],[0.6234,0.5273],[0.6212,0.5268],[0.619,0.5263],[0.6168,0.5258],[0.6145,0.5254],[0.6123,0.525],[0.61,0.5246],[0.6077,0.5243],[0.6053,0.524],[0.603,0.5237],[0.6006,0.5234],[0.5983,0.5231],[0.5959,0.5229],[0.5934,0.5228],[0.591,0.5226],[0.5885,0.5225],[0.5861,0.5224],[0.5836,0.5224],[0.581,0.5224],[0.5785,0.5228],[0.576,0.5239],[0.5734,0.5258],[0.571,0.5284],[0.5687,0.5316],[0.5664,0.5355],[0.5644,0.5399],[0.5625,0.5449],[0.5608,0.5502],[0.5592,0.5556],[0.5575,0.5611],[0.5559,0.5665],[0.5542,0.572],[0.5526,0.5775],[0.551,0.583],[0.5493,0.5885],[0.5477,0.594],[0.546,0.5995],[0.5444,0.605],[0.5428,0.6105],[0.5412,0.616],[0.5396,0.6214],[0.538,0.6268],[0.5364,0.6322],[0.5348,0.6376],[0.5332,0.643],[0.5317,0.6483],[0.5301,0.6536],[0.5286,0.6588],[0.5271,0.664],[0.5256,0.669],[0.5242,0.674],[0.5228,0.6789],[0.5214,0.6836],[0.5201,0.6883],[0.5187,0.6928],[0.5174,0.6972],[0.5162,0.7015],[0.515,0.7057],[0.5138,0.7098],[0.5126,0.7138],[0.5115,0.7176],[0.5105,0.7213],[0.5094,0.7249],[0.5084,0.7284],[0.5075,0.7317],[0.5066,0.735],[0.5058,0.7381],[0.505,0.7411],[0.5043,0.7439],[0.5037,0.7467],[0.5031,0.7493],[0.5026,0.7518],[0.5021,0.7542],[0.5017,0.7564],[0.5013,0.7585],[0.501,0.7605],[0.5008,0.7624],[0.5006,0.7642],[0.5004,0.7658],[0.5003,0.7674],[0.5003,0.7688],[0.5003,0.7701],[0.5003,0.7713],[0.5004,0.7724],[0.5005,0.7734],[0.5007,0.7744],[0.5009,0.7752],[0.5012,0.7759],[0.5015,0.7766],[0.5018,0.7771],[0.5022,0.7776],[0.5025,0.778],[0.503,0.7784],[0.5034,0.7787],[0.5039,0.7789],[0.5044,0.7791],[0.5049,0.7792],[0.5055,0.7793],[0.5061,0.7794],[0.5066,0.7794],[0.5072,0.7794],[0.5079,0.7793],[0.5085,0.7793],[0.5091,0.7792],[0.5097,0.7792],[0.5104,0.7791],[0.511,0.779],[0.5117,0.779],[0.5123,0.7789],[0.513,0.7788],[0.5136,0.7788],[0.5143,0.7787],[0.515,0.7786],[0.5156,0.7786],[0.5163,0.7785],[0.5169,0.7784],[0.5176,0.7784],[0.5183,0.7783],[0.5189,0.7782],[0.5196,0.7782],[0.5202,0.7781],[0.5209,0.7781],[0.5218,0.7782],[0.523,0.7786],[0.5244,0.7791],[0.526,0.7798],[0.5278,0.7806],[0.5298,0.7816],[0.532,0.7827],[0.5343,0.7839],[0.5368,0.7852],[0.5394,0.7865],[0.5421,0.7879],[0.5449,0.7893],[0.5478,0.7907],[0.5507,0.7921],[0.5537,0.7936],[0.5568,0.7949],[0.5598,0.7963],[0.5629,0.7975],[0.566,0.7988],[0.5691,0.7999],[0.5721,0.801],[0.5751,0.802],[0.5781,0.8029],[0.581,0.8037],[0.5838,0.8044],[0.5865,0.8051],[0.5892,0.8056],[0.5917,0.8061],[0.5942,0.8065],[0.5965,0.8069],[0.5987,0.8071],[0.6007,0.8073],[0.6026,0.8075],[0.6044,0.8076],[0.606,0.8077],[0.6075,0.8077],[0.6087,0.8077],[0.6099,0.8077],[0.6108,0.8077],[0.6115,0.8077],[0.612,0.8077],[0.6124,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077],[0.6125,0.8077]];
let time=0,chapter=-1,mode='manual',wanted=0,seekPending=false,failed=false;
let lastNative=0,originScroll=0,originTime=0,direction=0,paintFrame=0,scrollFrame=0;
let observedWidth=0,observedHeight=0,align=.74,autoAttempted=false;
const end=()=>Number.isFinite(movie.duration)?Math.min(11.965,movie.duration-.034):11.965;
const recordsIntro=$('.records-intro');
const recordsHead=$('.records-head');
const narrative=$('.narrative');
const transport=$('.transport');
let previousBlend=-1;
function bridgeLength(){
 return reduced.matches ? 0 : recordsIntro.offsetHeight-stage.offsetHeight;
}
function pinRange(){return Math.max(1,film.offsetHeight-stage.offsetHeight-bridgeLength())}
function blendRecords(){
 const length=bridgeLength();
 const progress=length > 0 ? clamp(-recordsIntro.getBoundingClientRect().top/length) : 0;
 if(progress===previousBlend)return;
 previousBlend=progress;
 stage.style.setProperty('--film-copy',1-ramp(progress,.02,.43));
 recordsHead.style.setProperty('--record-image',ramp(progress,0,.47));
 recordsHead.style.setProperty('--reveal-edge',(148*ramp(progress,0,.93)-24)+'%');
 recordsHead.style.setProperty('--record-copy',ramp(progress,.29,.78));
 const reading=length > 0 && progress>=.47;
 if(reading && stage.contains(document.activeElement))$('#origin-question').focus({preventScroll:true});
 narrative.inert=transport.inert=reading;
 recordsHead.classList.toggle('can-interact',reading);
}
function nativePosition(){return clamp(-film.getBoundingClientRect().top/pinRange())}
function stepped(){return reduced.matches||failed}
function activeChapter(t){return t<boundaries[1]?0:t<boundaries[2]?1:2}
function geometry(){
 observedWidth=screen.clientWidth;observedHeight=screen.clientHeight;
 align=parseFloat(getComputedStyle(screen).getPropertyValue('--align'))/100||.74;
}
function show(t){
 time=clamp(t,0,end());
 const discrete=stepped();
 // Keep the first headline legible as the camera comes out from behind the post.
 const arriving=!discrete && mode==='intro' && entrance.classList.contains('joining') && time<4.92;
 const chapterTime=arriving ? Math.min(time,2.24)+2.68*clamp((time-4.10)/.82) : time;
 const index=activeChapter(chapterTime);
 if(chapter!==index){
  chapter=index;
  beats.forEach((b,i)=>{b.inert=i!==index;b.setAttribute('aria-hidden',String(i!==index))});
  controls.forEach((b,i)=>i===index?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
  if(discrete)still.src=frames[index];
 }
 const clock=discrete?moments[index]:chapterTime;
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
 blendRecords();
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
 document.documentElement.classList.toggle('handoff-ready',!reduced.matches);
 previousBlend=-1;
 blendRecords();
 if(!reduced.matches && !movie.querySelector('source').hasAttribute('src')){
   const source=movie.querySelector('source');source.src=innerWidth<761?'assets/phone.mp4':source.dataset.src;movie.preload='auto';movie.load();
 }
 stop();stage.classList.toggle('stepping',stepped());chapter=-1;scrub(time);
}
reduced.addEventListener('change',motionPreference);
movie.addEventListener('error',()=>{failed=true;motionPreference()});
movie.querySelector('source').addEventListener('error',()=>{failed=true;motionPreference()});
const entrance=$('#entrance');
function startup(){
 if(entrance.open && !entrance.classList.contains('joining'))return;
 queueSeek();
 if(autoAttempted||document.hidden||stepped()||location.hash&&location.hash!=='#film'||scrollY>2)return;
 autoAttempted=true;play(true);
}
document.documentElement.classList.toggle('handoff-ready',!reduced.matches);
geometry();lastNative=originScroll=nativePosition();time=lastNative*end();
motionPreference();syncScroll();refreshRail();
entrance.addEventListener('heroentry',()=>{if(movie.readyState>=2)startup()});
movie.addEventListener('loadeddata',startup,{once:true});
if(movie.readyState>=2)startup();
document.fonts.ready.then(()=>{geometry();show(time);refreshRail()});
