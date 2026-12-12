// Draw in the source photograph's coordinate system, then match its cover crop.
(() => {
 const base=new URL('.',document.currentScript.src),cache=new Map(),tau=2*Math.PI;
 const clamp=x=>Math.min(1,Math.max(0,x));
 function ease(a,b,x){const v=clamp((x-a)/(b-a));return v*v*(3-2*v)}
 function image(id){if(!cache.has(id)){const im=new Image();cache.set(id,im);im.onload=()=>schedule(true);im.src=new URL(id+'.webp',base)}return cache.get(id)}
 function path(c,pts,ink,fill=false,width=1){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(fill){c.closePath();c.fillStyle=ink;c.fill()}else{c.strokeStyle=ink;c.lineWidth=width;c.stroke()}}
 function brackets(c,x,y,w,h,color){for(const [i,j] of [[0,0],[0,1],[1,0],[1,1]]){const a=x+i*w,b=y+j*h;path(c,[[a+(i?-9:9),b],[a,b],[a,b+(j?-9:9)]],color,false,1.25)}}
 function wire(c,w,h,t){
  const mobile=w<760,k=Math.min(w*(mobile?.178:.105),h*(mobile?.16:.221)),yaw=.51+.085*Math.sin(t*.17),co=Math.cos(yaw),si=Math.sin(yaw);
  function project(x,y,z){const depth=x*si+z*co,f=12/(12-depth*.92-y*.38);return [w*(mobile?.56:.725)+(x*co-z*si)*k*f,h*(mobile?.34:.51)-(y*.92-depth*.38)*k*f]}
  function drum(y,z,r,span,rot){
   const pt=(x,a,radius=r)=>project(x,y+radius*Math.cos(a),z+radius*Math.sin(a));
   for(let i=0;i<35;i++){const a=-.48+i*Math.PI/35,b=a+Math.PI/35,L=Math.round(26+44*Math.max(0,Math.cos(a-.44))**2);path(c,[pt(-span/2,a),pt(span/2,a),pt(span/2,b),pt(-span/2,b)],'rgb('+L+','+(L+12)+','+(L+10)+')',true)}
   for(let j=0;j<19;j++)path(c,Array.from({length:38},(_,i)=>pt(span*(j/18-.5),-.48+Math.PI*i/37)),'#ccd7c65c',false,.7);
   for(let i=0;i<44;i++){const a=rot+i*tau/44;if(Math.sin(a)*.74+Math.cos(a)*.38>0)path(c,[pt(-span/2,a),pt(span/2,a)],'#bbd7ca88',false,.75)}
   const ring=rad=>Array.from({length:65},(_,i)=>pt(span/2,tau*i/64,rad));path(c,ring(r),'#1b2a2b',true);
   for(let n=1;n<=15;n++)path(c,ring(r*n/15),n%3?'#adbfaf65':'#c1d6c6a8',false,.8);
   path(c,[pt(span/2,rot,r*.28),pt(span/2,rot,r*.90)],'#d5a484',false,2)
  }
  const R=1.23,angle=.86,y=.74,z=-1.12,hy=y+R*Math.cos(angle),hz=z+R*Math.sin(angle),lead=1.08,g=.25,arc=g*angle,gy=hy-Math.sin(angle)*lead+g*Math.cos(angle),gz=hz+Math.cos(angle)*lead+g*Math.sin(angle),half=1.86,extent=4.20,dist=t*.63;
  function web(s,x){let py,pz;
   if(s<0){const a=angle+s/R;py=y+(R+.012)*Math.cos(a);pz=z+(R+.012)*Math.sin(a)}
   else if(s<lead){py=hy-Math.sin(angle)*s;pz=hz+Math.cos(angle)*s}
   else if(s<lead+arc){const a=angle-(s-lead)/g;py=gy-g*Math.cos(a);pz=gz-g*Math.sin(a)}
   else{const a=s-lead-arc;py=gy-g-.035*a*a;pz=gz+a}return project(x,py,pz)
  }
  drum(y,z,R,half*2,dist/R);drum(gy,gz,g,half*2+.32,-dist/g);
  const strip=(a,b)=>[web(a,-half),web(a,half),web(b,half),web(b,-half)];
  for(let i=0;i<40;i++)path(c,strip(i*extent/40,(i+1)*extent/40),'rgba(79,111,104,.72)',true);
  for(let j=0;j<=24;j++)path(c,Array.from({length:45},(_,i)=>web(extent*i/44,(j/12-1)*half)),j%24?'#cfddcd72':'#e1deca',false,.78);
  for(let s=dist%.17;s<extent;s+=.17)path(c,[web(s,-half),web(s,half)],'#d3d8bfa1',false,.76);
  const seam=(dist+1.5)%(extent+1.30)-1.24;path(c,strip(seam,seam+.065),'#f2a17a',true);
  const a=web(seam,half*.8);path(c,[a,[a[0]+k*.2,a[1]-k*.21],[a[0]+k*.42,a[1]-k*.21]],'#f2c6a8');c.font='10px Plex, monospace';c.fillStyle='#ffe6cc';c.fillText('S1',a[0]+k*.44,a[1]-k*.21+3)
 }
 function endgrain(c,w,h,t){
  const cx=w*.80,cy=h*.62,r=Math.max(h*.98,w*.22),a=t*.12;
  c.save();c.translate(cx,cy);c.rotate(-.52);c.scale(.57,1);
  for(let ring=6;ring<=85;ring++){
   const radius=r*ring/85,phase=a+ring*.009;
   c.beginPath();c.ellipse(.8*Math.sin(phase),1.4*Math.cos(phase),radius,radius*.995,phase,0,tau);
   c.strokeStyle=ring%7===0?'rgba(230,186,162,.37)':'rgba(210,174,163,.17)';c.lineWidth=ring%7===0?1.4:.8;c.stroke();
   c.beginPath();c.arc(0,0,radius,phase,phase+.35);c.strokeStyle='rgba(250,210,177,.43)';c.stroke()
  }
  c.rotate(a);path(c,[[r*.38,0],[r*.96,0]],'#c58f77',false,2);c.restore()
 }
 function map(c,t){
  const scan=44+316*ease(.04,.96,(1-Math.cos(t*tau/8))*.5);c.save();c.beginPath();c.rect(351,0,294,439);c.clip();
  const outline=image('outline-map');if(outline.naturalWidth){c.save();c.beginPath();c.rect(350,scan-64,300,64);c.clip();c.globalAlpha=.86;c.drawImage(outline,0,0,780,439);c.restore()}
  const g=c.createLinearGradient(0,scan,0,scan+30);g.addColorStop(0,'#ffe3b277');g.addColorStop(1,'#ffe3b200');c.fillStyle=g;c.fillRect(350,scan,300,30);path(c,[[350,scan],[648,scan]],'#faf2d2',false,1.5);c.restore();brackets(c,344,261,305,28,'rgba(112,57,33,'+(.33+.61*Math.exp(-((scan-274)**2)/2304))+')')
 }
 function disposition(c,t){
  const p=t%12/12,cut=835-981*ease(.05,.68,p),alpha=ease(0,.12,p)*(1-ease(.76,.98,p)),im=image('outline-disposition');
  if(im.naturalWidth&&alpha>0){c.save();c.beginPath();c.moveTo(cut+100,0);c.lineTo(780,0);c.lineTo(780,439);c.lineTo(cut-50,439);c.closePath();c.clip();c.globalAlpha=.96*alpha;c.drawImage(im,0,0,780,439);
   for(const [x,y,rx,ry] of [[212,229,40,79],[348,209,101,122],[652,205,213,251]])for(let n=1;n<=8;n++){c.beginPath();c.ellipse(x,y,rx*n/8,ry*n/8,-.10,0,tau);c.strokeStyle='#b3cbb78f';c.lineWidth=.7;c.stroke()}c.restore();path(c,[[cut+100,0],[cut-50,439]],'rgba(231,227,189,'+alpha*.7+')')}
  for(const [i,x,y,rx,ry] of [[0,209,225,24,33],[1,347,216,34,47],[2,651,204,62,86]])brackets(c,x-rx,y-ry,rx*2,ry*2,'rgba(246,211,171,'+(.29+.53*(.5+.5*Math.sin(t*1.05-i*1.4)))+')')
 }
 function reconcile(c,t){
  const im=image('scene-reconcile');if(!im.naturalWidth)return;const x=207.5,y=205,phase=t*.48;
  c.save();c.beginPath();c.ellipse(x,y,173,180,0,0,tau);c.clip();
  const pedestal=new Path2D();pedestal.rect(0,0,780,439);pedestal.moveTo(181,220);pedestal.lineTo(233,220);pedestal.lineTo(246,309);pedestal.lineTo(274,339);pedestal.lineTo(274,415);pedestal.lineTo(136,415);pedestal.lineTo(136,340);pedestal.lineTo(173,309);pedestal.closePath();c.clip(pedestal,'evenodd');
  const hub=new Path2D();hub.rect(0,0,780,439);hub.ellipse(x,y,65,65,0,0,tau);c.clip(hub,'evenodd');
  c.save();c.beginPath();c.moveTo(x,y);c.arc(x,y,189,-2.005,-1.895);c.closePath();c.clip();c.translate(x,y);c.rotate(.145);c.drawImage(im,-x,-y,780,439);c.restore();
  c.translate(x,y);c.rotate(phase-1.955);c.fillStyle='#ae7b43';c.fillRect(65,-2.1,119,4.2);
  for(let i=0;i<11;i++){c.beginPath();c.arc(0,0,74+9*i,.5+i*.22,.77+i*.22);c.strokeStyle='#eee5de42';c.lineWidth=1;c.stroke()}c.restore();
  c.save();c.beginPath();c.moveTo(325,74);c.lineTo(633,94);c.lineTo(628,100);c.lineTo(326,85);c.closePath();c.clip();const sx=250+t*48%498,g=c.createLinearGradient(sx-42,80,sx+42,80);g.addColorStop(0,'#ffeed900');g.addColorStop(.5,'#ffeed9ce');g.addColorStop(1,'#ffeed900');c.fillStyle=g;c.fillRect(320,70,320,34);c.restore()
 }
 function evidence(c,t){
  c.save();c.beginPath();c.moveTo(0,134);c.lineTo(780,128);c.lineTo(780,439);c.lineTo(0,439);c.closePath();c.clip();const s=75*Math.sin(t*.30),g=c.createLinearGradient(s-45,146,s+310,317);
  for(const [v,k] of [[0,'#1b0e1714'],[.21,'#f5c99045'],[.36,'#1c12296a'],[.46,'#301b2855'],[.60,'#ffe6b64d'],[.8,'#321d3042'],[1,'#ffe0b400']])g.addColorStop(v,k);
  c.fillStyle=g;c.fillRect(0,118,780,321);
  const p=t%12/12;c.globalAlpha=.18+.65*ease(0,.25,p)*(1-ease(.84,1,p));
  function trace(pts,f){let v=f*(pts.length-1);for(let i=0;i<pts.length-1&&v>0;i++,v--){const a=pts[i],b=pts[i+1],s=clamp(v);path(c,[a,[a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s]],'#f7dfbd',false,1.3)}}
  trace([[36,271],[290,194],[486,240],[203,349],[36,271]],ease(0,.53,p));
  for(let i=0;i<5;i++)trace([[94+i*12,259+i*10],[278+i*15,206+i*10]],ease(.22+i*.045,.51+i*.045,p));
  trace([[370,253],[416,270],[525,236]],ease(.59,.81,p));brackets(c,516,224,37,20,'#edbb98');c.restore()
 }
 const painters={map,disposition,reconcile,evidence},reduced=matchMedia('(prefers-reduced-motion: reduce)'),scenes=[],visible=new Set();
 let paused=false,raf=0,previous=0,force=false;try{paused=sessionStorage.getItem('rewind-ambient-paused')==='1'}catch{}
 function add(target,key,controls){
  if(!target)return;const canvas=document.createElement('canvas');canvas.className='ambient-layer';canvas.setAttribute('aria-hidden','true');const ctx=canvas.getContext('2d');if(!ctx)return;target.append(canvas);
  const scene={target,canvas,ctx,key,t:key==='wire'?1.6:key==='disposition'?1.5:0,w:0,h:0,pos:[.5,.5]};scenes.push(scene);
  if(controls){const b=document.createElement('button');b.type='button';b.className='background-toggle';b.onclick=()=>{paused=!paused;try{sessionStorage.setItem('rewind-ambient-paused',paused?'1':'0')}catch{}sync()};controls.append(b);scene.button=b}
 }
 add(document.querySelector('.records-head'),'wire',document.querySelector('.records-head'));
 const shot=document.querySelector('.sequence');if(shot)add(shot.querySelector('.shot-photo'),shot.dataset.sequence,shot.querySelector('.scene-pin'));
 document.querySelectorAll('.suite-stage .offer-media').forEach((el,i)=>add(el,['map','disposition','reconcile','evidence'][i],i===0?document.querySelector('.suite-stage .shead'):null));
 function resize(s){const w=s.target.clientWidth,h=s.target.clientHeight;if(!w||!h)return;const scale=Math.min(devicePixelRatio||1,1.35,1200/w,820/h);s.w=w;s.h=h;s.canvas.width=Math.round(w*scale);s.canvas.height=Math.round(h*scale);const css=getComputedStyle(s.target),portion=v=>v.endsWith('%')?parseFloat(v)/100:.5;s.pos=[portion(css.backgroundPositionX),portion(css.backgroundPositionY)]}
 function draw(s){if(!s.w||!s.h)return;const {ctx:c,w,h,t}=s;c.setTransform(s.canvas.width/w,0,0,s.canvas.height/h,0,0);c.clearRect(0,0,w,h);if(s.target===shot?.querySelector('.shot-photo')){
  if(s.key==='reconcile'){shot.style.setProperty('--spin',(t*27.5).toFixed(2)+'deg');shot.style.setProperty('--tape',String((t*8)%103))}
  if(s.key==='evidence')shot.style.setProperty('--lamp',(22+42*Math.sin(t*.30)).toFixed(2)+'%')
 }if(s.key==='wire'){wire(c,w,h,t);return}if(s.key==='endgrain'){endgrain(c,w,h,t);return}const z=Math.max(w/780,h/439);c.save();c.translate((w-780*z)*s.pos[0],(h-439*z)*s.pos[1]);c.scale(z,z);painters[s.key](c,t);c.restore()}
 function tick(now){raf=0;const run=!document.hidden&&!reduced.matches&&!paused;if(force||now-previous>=40){const dt=previous?Math.min((now-previous)/1000,.12):0;previous=now;for(const s of visible){if(run)s.t+=dt;draw(s)}force=false}if(run&&visible.size)raf=requestAnimationFrame(tick)}
 function schedule(redraw){force=force||redraw;if(!raf&&!document.hidden&&visible.size)raf=requestAnimationFrame(tick)}
 function sync(){previous=0;scenes.forEach(s=>{if(s.button){s.button.hidden=reduced.matches;s.button.textContent=paused?'Play background':'Pause background';s.button.setAttribute('aria-pressed',String(paused))}});schedule(true)}
 const lookup=new Map(scenes.map(s=>[s.target,s]));
 const obs=new IntersectionObserver(entries=>{for(const e of entries){const s=lookup.get(e.target);if(e.isIntersecting){visible.add(s);resize(s)}else visible.delete(s)}if(visible.size)schedule(true);else{cancelAnimationFrame(raf);raf=0;previous=0}});
 const ro=new ResizeObserver(entries=>{entries.forEach(e=>resize(lookup.get(e.target)));schedule(true)});
 scenes.forEach(s=>{obs.observe(s.target);ro.observe(s.target)});document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);sync()
})();
