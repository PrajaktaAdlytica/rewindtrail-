'use strict';
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const ramp=(x,a,b)=>ease((x-a)/(b-a));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const film=$('#film'), stage=$('.cinema'), canvas=$('.machine'), ctx=canvas.getContext('2d');
const camera=$('.camera'),dark=$('.cadbg'),chapters=$$('[data-shot]');
let progress=0,scene=0,raf=0,playing=false,playStart=0,lastDocY=0,activeRecord=-1,lastW=0,lastH=0,modelProgress=-1;
const filmStops=[0,.47,1];
let lastModelTime=-1;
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
$('[data-inspect]').addEventListener('click',()=>selectRoll(0));
const panels=$$('.exhibit .ex-panel'), rows=$$('.record-row');
rows.forEach((r,i)=>{const copy=panels[i].cloneNode(true);copy.removeAttribute('id');r.querySelector('.mobile-ex').append(copy);r.querySelector('.mobile-ex').setAttribute('aria-hidden','true')});
function updateRecords(){
 const target=innerHeight*.51;let best=0;
 rows.forEach((r,i)=>{const rect=r.getBoundingClientRect();if(rect.top+rect.height*.17<=target)best=i;
 const strength=ramp(target,rect.top-rect.height*.42,rect.top+rect.height*.46);r.style.setProperty('--inkAmount',strength*100+'%')});
 if(best===activeRecord)return;activeRecord=best;$('.exhibit').dataset.step=best;$('.ex-index').textContent='0'+(best+1)+' / 03';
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

function drawModel(p,seconds=0){
 const w=stage.clientWidth,h=stage.clientHeight;
 if(!ctx||!w||!h)return;
 const d=Math.min(devicePixelRatio||1,1.6);
 if(w===lastW && h===lastH && Math.abs(p-modelProgress)<.0007 && Math.abs(seconds-lastModelTime)<.025)return;
 if(w!==lastW||h!==lastH){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);lastW=w;lastH=h}
 lastModelTime=seconds;modelProgress=p;ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
 const mobile=w<761,turn=ramp(p,.56,1),spread=ramp(p,.63,.98);
 const yaw=mix(.84,.25,turn),pitch=mix(.30,.58,turn),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const size=mobile?Math.min(w*.158,h*.19):Math.min(w*.110,h*.27);
 const cx=mobile?w*.55:w*.703, originY=mobile?h*.25:h*.54;
 function project(v){
   const x=v[0],y=v[1],z=v[2],sx=cy*x-sy*z,cz=sy*x+cy*z,vy=cp*y-sp*cz,depth=sp*y+cp*cz,f=11.5/(11.5-depth);
   return [cx+sx*size*f,originY-vy*size*f,depth]
 }
 const planes=[],lines=[];
 function poly(points,fill){const pts=points.map(project);planes.push({pts,fill,z:pts.reduce((acc,q)=>acc+q[2],0)/pts.length})}
 function stroke(points,color,width=1){lines.push({pts:points.map(project),color,width})}
 function paint(points,closed=false){ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);if(closed)ctx.closePath()}
 function cylinder(x,y,z,r,length,isParent){
   const pt=(along,a,radius=r)=>[x+along,y+radius*Math.cos(a),z+radius*Math.sin(a)];
   const n=64,left=-length/2,right=length/2;const angle=seconds*(Math.PI*2/9)*(isParent?1:3);
   for(let i=0;i<n;i++){const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;const k=(.5+.5*Math.cos(a-1.0));
    const q=Math.round(k*(isParent?17:28));poly([pt(left,a),pt(right,a),pt(right,b),pt(left,b)],'rgb('+(21+q)+','+(38+q)+','+(30+q)+')')}
   for(const end of [left,right]){const ring=Array.from({length:65},(_,i)=>pt(end,i*2*Math.PI/64));poly(ring,'#263a2e');
    stroke(ring,'rgba(214,235,203,.78)',1.15);
    for(let j=1;j<=12;j++){let rad=r*(.21+.78*j/12);stroke(Array.from({length:55},(_,i)=>pt(end,i*2*Math.PI/54,rad)),'rgba(187,211,173,.31)',.66)}
    const ringCore=Array.from({length:49},(_,i)=>pt(end,i*2*Math.PI/48,r*.22));stroke(ringCore,'#d4d9ad',1.3);stroke([pt(end,angle,r*.33),pt(end,angle,r*.85)],'#cb9c78',1.6);
   }
   for(let j=1;j<13;j++)stroke(Array.from({length:39},(_,i)=>pt(left+length*j/13,-.32+i*2.45/38)),'rgba(174,203,169,.28)',.65);
   for(let i=0;i<20;i++){let a=-.4+i*.15+(angle%.15);stroke([pt(left,a),pt(right,a)],'rgba(174,203,169,.30)',.65)}
 }
 cylinder(0,1.02,-1.92,1,3.45,true);
 function sheet(lane,u,s){
   const flare=spread*s*s;const x=(lane-1)*1.15+(u-.5)*1.15+(lane-1)*.56*flare;
   const z=mix(-1.1,1.65,s)+.58*spread*s;
   const y=.98+.56*Math.exp(-5.2*s)-.82*Math.sin(s*Math.PI*.86)-.39*s;
   return [x,y,z];
 }
 for(let lane=0;lane<3;lane++){
   for(let j=0;j<20;j++){const a=j/20,b=(j+1)/20;poly([sheet(lane,0,a),sheet(lane,1,a),sheet(lane,1,b),sheet(lane,0,b)],j%2?'rgba(103,136,111,.64)':'rgba(112,143,117,.69)')}
   for(let j=0;j<=7;j++)stroke(Array.from({length:36},(_,i)=>sheet(lane,j/7,i/35)),'rgba(203,224,192,.47)',.63);
   for(let j=0;j<=19;j++)stroke([sheet(lane,0,j/19),sheet(lane,1,j/19)],'rgba(202,224,193,.39)',.69);
   const circumference=Math.PI*2*1.45,advance=seconds*circumference/9;
   const along=(advance+1.73)%circumference-2.27;
   if(along>=0 && along<=6.53){const at=along/6.53;stroke([sheet(lane,0,at),sheet(lane,1,at)],'#ff9269',mobile?2.5:4)}
   else if(along<0){const a=1.045+along/1.45;stroke([[(lane-1)*1.15-.575,1.02+Math.cos(a),-1.92+Math.sin(a)],[(lane-1)*1.15+.575,1.02+Math.cos(a),-1.92+Math.sin(a)]],'#ff9269',mobile?2.5:4)}
   const tip=sheet(lane,.5,1);cylinder(tip[0],tip[1]-.34,tip[2]+.09,.34,1.12,false);
 }
 planes.sort((a,b)=>a.z-b.z);
 for(const face of planes){paint(face.pts,true);ctx.fillStyle=face.fill;ctx.fill()}
 for(const l of lines){paint(l.pts);ctx.lineWidth=l.width;ctx.strokeStyle=l.color;ctx.stroke()}
 if(turn>.55){
   ctx.save();ctx.globalAlpha=ramp(turn,.55,.95);ctx.font=(mobile?10:12)+'px Plex, monospace';
   for(let i=0;i<3;i++){const tip=sheet(i,.5,1);const a=project([tip[0],tip[1]-.35,tip[2]+.52]);const yy=a[1]+(mobile?12:25);
     ctx.strokeStyle='#bec9a9';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(a[0],yy);ctx.stroke();ctx.fillStyle='#e9eedb';ctx.textAlign='center';ctx.fillText((mobile?'':'ROLL ')+String.fromCharCode(65+i),a[0],yy+13)}
   ctx.restore();
 }
}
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

function readProgress(){
 const max=film.offsetHeight-stage.offsetHeight;return max>0?clamp(-film.getBoundingClientRect().top/max):0;
}
function render(){
 raf=0;const p=readProgress(),rm=reduced.matches;progress=p;
 scene=p<.30?0:p<.69?1:2;
 const t=rm?[0,.46,1][scene]:p;
 feedMask=ramp(t,.12,.50);
 const blueprint=ramp(t,.65,.88);
 camera.style.transform=rm?'none':'scale('+(1+.032*ramp(t,.1,.63))+')';
 repaintFeed();
 dark.style.opacity=ctx?blueprint:0;canvas.style.opacity=blueprint;if(blueprint>0&&film.getBoundingClientRect().bottom>0)drawModel(t,feedClock);
 const factors=rm?[0,1,2].map(i=>+(i===scene)):[1-ramp(p,.16,.30),ramp(p,.29,.38)*(1-ramp(p,.57,.70)),ramp(p,.69,.83)];
 chapters.forEach((el,i)=>{el.style.opacity=factors[i];el.setAttribute('aria-hidden',String(i!==scene));el.style.transform=rm?'none':'translateY('+(-14*(1-factors[i]))+'px)'});
 $('.filmprogress i').style.width=(100*p)+'%';$('.position').textContent='0'+(scene+1)+' / 03';
 $('#prev').disabled=p<.015;$('#next').disabled=p>.985;document.body.classList.toggle('offscreen',film.getBoundingClientRect().bottom<=0);
 updateRecords();
}
function requestRender(){if(!raf)raf=requestAnimationFrame(render)}
function seek(p){const max=film.offsetHeight-stage.offsetHeight;window.scrollTo(0,film.offsetTop+clamp(p)*max);render()}
function stop(){playing=false;$('#playglyph').textContent='▶';$('#playtext').textContent=reduced.matches?'Step through film':progress>=.985?'Replay film':'Play 12-second film';if(reduced.matches)$('#playglyph').textContent='→';$('#play').setAttribute('aria-pressed','false')}
function tour(now){
 if(!playing)return;const p=clamp((now-playStart)/12000);seek(p);if(p>=1){stop();return}requestAnimationFrame(tour);
}
$('#play').onclick=()=>{
 if(playing){stop();feedRequested=false;syncFeed();return}
 if(reduced.matches){seek(filmStops[(scene+1)%3]);return}
 feedRequested=true;feedBlocked=false;syncFeed();const begin=progress>.985?0:progress;seek(begin);playing=true;playStart=performance.now()-begin*12000;
 $('#playtext').textContent='Pause film';$('#playglyph').textContent='Ⅱ';$('#play').setAttribute('aria-pressed','true');requestAnimationFrame(tour)
};
function gotoScene(index){stop();seek(filmStops[clamp(index,0,2)])}
$('#prev').onclick=()=>gotoScene(scene-1);$('#next').onclick=()=>gotoScene(scene+1);
for(const evt of ['wheel','touchstart','pointerdown'])window.addEventListener(evt,e=>{if(playing && !$('#play').contains(e.target))stop()},{passive:true});
window.addEventListener('keydown',e=>{if(playing && ['Escape','PageDown','PageUp','Home','End','ArrowDown','ArrowUp',' '].includes(e.key) && e.target!== $('#play'))stop()});
$('.dock').addEventListener('click',()=>{if(playing)stop()});document.addEventListener('visibilitychange',()=>{if(document.hidden && playing)stop()});
function motionSetting(){feedRequested=!reduced.matches;feedBlocked=false;syncFeed();stop();document.body.classList.toggle('is-still',reduced.matches);if(reduced.matches){$('#playtext').textContent='Step through film';$('#playglyph').textContent='→'}requestRender()}
window.addEventListener('scroll',requestRender,{passive:true});window.addEventListener('resize',()=>{requestRender();refreshRail()});reduced.addEventListener('change',motionSetting);
motionSetting();render();refreshRail();document.fonts.ready.then(()=>{lastW=0;render();refreshRail()});
