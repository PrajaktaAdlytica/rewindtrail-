'use strict';
// Production scene for the two phase-locked motion plates. Distances are world units.
const W=1536,H=864,TAU=2*Math.PI,R=1.45,C=TAU*R,webWidth=4.32,duration=9;
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
renderer.setSize(W,H,false);document.body.append(renderer.domElement);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.97;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(31.8,W/H,.05,100);
camera.position.set(6.85,4.85,7.88);camera.lookAt(0,2.10,.72);camera.setViewOffset(W,H,-W*.115,0,W,H);
const loader=new THREE.TextureLoader(), renderParts=[], shafts=[];
const root=new THREE.Group();scene.add(root);
const mtl=(color,metalness=.45,roughness=.31,opts={})=>new THREE.MeshStandardMaterial({color,metalness,roughness,...opts});
const charcoal=mtl(0x343d39,.76,.30),iron=mtl(0x72796b,.68,.36),black=mtl(0x252927,.48,.36),steel=mtl(0xbfc5bb,.94,.18),brass=mtl(0xbc9157,.78,.27),ivory=mtl(0xf4e6c7,.65,.24);
const darkBody=new THREE.MeshBasicMaterial({color:0x11221b,side:THREE.DoubleSide});
function canvasTex(w,h,paint,linear=false){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(!linear)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
let random=7;function noise(){random=(random*1664525+1013904223)>>>0;return random/4294967296}
function part(geo,mat,parent=root,wireMat=darkBody){const m=new THREE.Mesh(geo,mat);parent.add(m);renderParts.push({m,mat,wireMat});return m}
const cad=new THREE.Group();root.add(cad);const cadObjects=[];
function lines(points,parent=cad,color=0x99b7a4,opacity=.7){const geo=new THREE.BufferGeometry().setFromPoints(points.map(v=>new THREE.Vector3(...v)));const ob=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false}));parent.add(ob);cadObjects.push(ob);return ob}
function ringPts(x,r,steps=96){let pts=[];for(let j=0;j<steps;j++){const a=j*TAU/steps,b=(j+1)*TAU/steps;pts.push([x,r*Math.cos(a),r*Math.sin(a)],[x,r*Math.cos(b),r*Math.sin(b)])}return pts}
function cadCylinder(group,r,w,large=false){let pts=[];const count=large?28:12;for(let i=0;i<=count;i++)pts.push(...ringPts((i/count-.5)*w,r*1.002,84));for(let i=0;i<(large?72:24);i++){let a=TAU*i/(large?72:24);pts.push([-w/2,r*1.002*Math.cos(a),r*1.002*Math.sin(a)],[w/2,r*1.002*Math.cos(a),r*1.002*Math.sin(a)])}for(const sign of [-1,1])for(let j=1;j<=12;j++)pts.push(...ringPts(sign*(w/2+.014),r*j/13));lines(pts,group,large?0xc6d4bb:0x95af98,large?.64:.64)}
function cyl(parent,x,y,z,r,w,mat,grid=false){const g=new THREE.CylinderGeometry(r,r,w,r>.6?160:64,1);g.rotateZ(-Math.PI/2);const ob=part(g,mat,parent);ob.position.set(x,y,z);if(grid)cadCylinder(ob,r,w,r>1);return ob}
function block(x,y,z,sx,sy,sz,mat,parent=root){const g=new THREE.BoxGeometry(sx,sy,sz);const m=part(g,mat,parent);m.position.set(x,y,z);const e=new THREE.LineSegments(new THREE.EdgesGeometry(g),new THREE.LineBasicMaterial({color:0x6e8b77,transparent:true,opacity:.43}));m.add(e);cadObjects.push(e);return m}
function face(x,r,texture,parent,wireMat=darkBody){
 const geo=new THREE.CircleGeometry(r,160);geo.rotateY(Math.PI/2);
 const mat=mtl(0xffffff,.52,.32,{map:texture,side:THREE.DoubleSide,bumpMap:texture,bumpScale:.007});
 const obj=part(geo,mat,parent,wireMat);obj.position.x=x;return obj;
}
const wound=canvasTex(1024,1024,(c,w,h)=>{
 const cx=w/2,cy=h/2;c.fillStyle='#c0bbae';c.fillRect(0,0,w,h);
 for(let r=1;r<w*.72;r+=.6){const v=Math.floor(145+noise()*72),a=.35+noise()*.54;c.strokeStyle='rgba('+v+','+(v-3)+','+(v-8)+','+a+')';c.lineWidth=.45+noise()*.8;c.beginPath();c.ellipse(cx+.3*Math.sin(r*.025),cy,r,r*.9998,0,0,TAU);c.stroke()}
 // Real ink witness line near the rim makes the wound face's rotation legible.
 c.save();c.translate(cx,cy);c.rotate(-.78);c.fillStyle='#524c41';c.fillRect(w*.225,-3.6,w*.238,7.2);c.fillStyle='#9f4e2a';c.fillRect(w*.400,-8,w*.064,16);c.fillStyle='#453c30';c.font='600 24px monospace';c.fillText('P17',w*.30,-11);c.restore()
});
const foil=canvasTex(1024,768,(c,w,h)=>{
 c.fillStyle='#dad9cf';c.fillRect(0,0,w,h);
 for(let i=0;i<4200;i++){const y=noise()*h;c.strokeStyle='rgba(77,82,71,'+(noise()*.07)+')';c.lineWidth=noise()*.7+.2;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.3,y+noise(),w*.7,y-noise(),w,y);c.stroke()}
 for(let i=0;i<11;i++){const x=i*w/11;const g=c.createLinearGradient(x,0,x+w/11,0);g.addColorStop(0,'#ffffff00');g.addColorStop(.48,'#ffffff13');g.addColorStop(.68,'#575c5815');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(x,0,w/11,h)}
});
const foilBump=canvasTex(512,512,(c,w,h)=>{const im=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,v=125+20*Math.sin(x/w*TAU*6+.45*Math.sin(y/h*TAU*2))+9*Math.sin(y/h*TAU*107+x/w*TAU);im.data.set([v,v,v,255],i)}c.putImageData(im,0,0)},true);
const parentSkin=new THREE.MeshPhysicalMaterial({color:0xb8b8ad,map:foil,metalness:.82,roughness:.16,clearcoat:1,clearcoatRoughness:.105,bumpMap:foilBump,bumpScale:.047,envMapIntensity:1.16});
const shellY=2.68,shellZ=-1.15,angle=1.045;
const parent=new THREE.Group();parent.position.set(0,shellY,shellZ);root.add(parent);
cyl(parent,0,0,0,R,webWidth,parentSkin,true);face(webWidth/2+.006,R,wound,parent);face(-webWidth/2-.007,R,wound,parent);
function hub(group,r,width){
 for(const sign of [-1,1]){
 const edge=sign*width/2;cyl(group,edge+sign*.025,0,0,r*.37,.11,black,true);cyl(group,edge+sign*.105,0,0,r*.306,.13,steel,true);cyl(group,edge+sign*.20,0,0,r*.195,.22,charcoal,true);
 for(let k=0;k<6;k++){const a=TAU*k/6,yy=r*.253*Math.cos(a),zz=r*.253*Math.sin(a);cyl(group,edge+sign*.177,yy,zz,r*.041,.04,k===0?brass:black,false)}
 const witness=block(edge+sign*.18,r*.175,0,.023,r*.15,r*.054,ivory,group);
 }
}
hub(parent,R,webWidth);shafts.push({pivot:parent,sign:1,r:R});
function point(y,z){return {y,z}}
function vec(o,dy,dz){return point(o.y+dy,o.z+dz)}
function tangent(a){return point(-Math.sin(a),Math.cos(a))}
const segments=[];let length=0,theta=angle,pos=point(shellY+R*Math.cos(angle),shellZ+R*Math.sin(angle));
function span(n){const s0=length,from=pos,dir=tangent(theta);segments.push({span:true,s0,n,get:u=>vec(from,dir.y*u,dir.z*u)});pos=vec(pos,dir.y*n,dir.z*n);length+=n}
function guide(radius,endTheta,sign){
 const first=theta,start=length,center=vec(pos,-sign*radius*Math.cos(first),-sign*radius*Math.sin(first));
 const arcLength=Math.abs(endTheta-first)*radius;
 const arc=u=>{const a=first+sign*u/radius;return vec(center,sign*radius*Math.cos(a),sign*radius*Math.sin(a))};
 segments.push({s0:start,n:arcLength,get:arc});length+=arcLength;theta=endTheta;pos=arc(arcLength);
 const pivot=new THREE.Group();root.add(pivot);pivot.position.set(0,center.y,center.z);const width=webWidth+.4;
 cyl(pivot,0,0,0,radius,width,steel,true);hub(pivot,radius,width);
 for(const side of [-1,1]){cyl(pivot,side*(webWidth/2+.06),0,0,radius*1.011,.07,brass,false);
  block(side*(width/2+.24),center.y*.5,center.z,.20,center.y,.23,charcoal);
  cyl(root,side*(width/2+.24),center.y,center.z,radius*.59,.26,iron,true)}
 for(const side of [-1,1]) {
   for(const rot of [.18,3.48]) {
     const geo=new THREE.CylinderGeometry(radius*1.025,radius*1.025,.10,14,1,true,rot,.48);geo.rotateZ(-Math.PI/2);
     const marker=part(geo,black,pivot,new THREE.MeshBasicMaterial({color:0xc3dabc}));marker.position.x=side*(webWidth/2+.074);
   }
 }
 shafts.push({pivot,r:radius,sign})
}
span(1.00);guide(R/5,-.035,-1);span(1.60);guide(R/6,.87,1);span(2.0);
const receiveRadius=R/3,receiveAngle=theta,receiveCenter=vec(pos,-receiveRadius*Math.cos(theta),-receiveRadius*Math.sin(theta));
const receive=new THREE.Group();receive.position.set(0,receiveCenter.y,receiveCenter.z);root.add(receive);
cyl(receive,0,0,0,receiveRadius,webWidth,parentSkin,true);face(webWidth/2+.006,receiveRadius,wound,receive);hub(receive,receiveRadius,webWidth);
shafts.push({pivot:receive,r:receiveRadius,sign:1});
const winding=2.9*receiveRadius;
segments.push({s0:length,n:winding,get:u=>vec(receiveCenter,receiveRadius*Math.cos(receiveAngle+u/receiveRadius),receiveRadius*Math.sin(receiveAngle+u/receiveRadius))});
length+=winding;
function route(s){if(s<0){const a=angle+s/R;return point(shellY+(R+.009)*Math.cos(a),shellZ+(R+.009)*Math.sin(a))}
 const seg=segments.find(q=>s<=q.s0+q.n+.0000001)||segments[segments.length-1];return seg.get(s-seg.s0)}
// Bearings, stationary frame and chuck supports give the moving parts fixed references.
for(const side of [-1,1]){
 const x=side*(webWidth/2+.39);
 block(x,.16,1.12,.36,.31,5.90,charcoal);block(x,1.23,shellZ,.22,2.44,.35,iron);
 block(x,shellY-.18,shellZ,.36,.50,.64,charcoal);cyl(root,x,shellY,shellZ,R*.162,.36,black,true);
 for(let k=0;k<3;k++)block(x+.09*side,k*.54+.24,shellZ+.20,.065,.25,.08,steel);
 for(const z of [-1.45,1.1,3.63]){block(x,.06,z,.62,.13,.54,iron)}
}
block(0,.33,-1.19,webWidth+.80,.19,.22,charcoal);block(0,.27,3.3,webWidth+.80,.18,.17,iron);
const printedFilm=canvasTex(1024,512,(c,w,h)=>{
 c.fillStyle='#d5d8ca';c.fillRect(0,0,w,h);
 for(let j=0;j<430;j++){const x=noise()*w;c.strokeStyle='rgba(255,255,246,'+(.025+noise()*.11)+')';c.lineWidth=.5+noise()*1.5;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+2,h*.3,x-1,h*.8,x,h);c.stroke()}
 for(let j=0;j<8;j++){const y=j*h/8;for(const side of [0,1]){const x=side?w-39:17;c.fillStyle='#4d534b';c.fillRect(x,y,15,3);c.fillRect(x,y+7,6,2);c.fillStyle='#edece0';c.fillRect(x+15,y,5,3)}}
 c.font='9px monospace';c.fillStyle='#3f463d';for(const y of [25,280])c.fillText('P17   S1',17,y)
});
const sheetMat=new THREE.MeshPhysicalMaterial({color:0x9b9a8f,map:printedFilm,roughness:.13,metalness:.70,clearcoat:1,clearcoatRoughness:.105,transparent:true,opacity:.53,side:THREE.DoubleSide,depthWrite:false,envMapIntensity:1.1,bumpMap:foilBump,bumpScale:.004});
const gridMat=new THREE.MeshBasicMaterial({color:0x243d30,side:THREE.DoubleSide,transparent:true,opacity:.76,depthWrite:false});
function webGeom(s0,s1,along,cross,lift=0){const verts=[],uv=[],indices=[];for(let k=0;k<=along;k++){const s=s0+(s1-s0)*k/along,b=route(s);
 for(let j=0;j<=cross;j++){const u=j/cross;verts.push((u-.5)*webWidth,b.y+lift,b.z+lift*.35);uv.push(u,s/(C/3));if(j<cross&&k<along){const a=k*(cross+1)+j;indices.push(a,a+cross+1,a+1,a+1,a+cross+1,a+cross+2)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g}
const sheet=part(webGeom(0,length,175,12,.009),sheetMat,root,gridMat);sheet.renderOrder=2;
const webLines=[];for(let i=0;i<=24;i++){const x=(i/24-.5)*webWidth;for(let j=0;j<100;j++){const a=route(j*length/100),b=route((j+1)*length/100);webLines.push([x,a.y+.02,a.z+.008],[x,b.y+.02,b.z+.008])}}lines(webLines,cad,0xa1c2ac,.57).renderOrder=3;
const drift=new THREE.BufferGeometry(),nGrid=52;drift.setAttribute('position',new THREE.BufferAttribute(new Float32Array(nGrid*6),3));const driftLines=new THREE.LineSegments(drift,new THREE.LineBasicMaterial({color:0x9ab09a,transparent:true,opacity:.56}));driftLines.frustumCulled=false;root.add(driftLines);cadObjects.push(driftLines);driftLines.renderOrder=3;
// The splice is an actual strip in material coordinates. It bends as it crosses each contact arc.
const tape=new THREE.MeshPhysicalMaterial({color:0xc83619,roughness:.42,metalness:.18,clearcoat:.65,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3});
const tapeWire=new THREE.MeshBasicMaterial({color:0xff7950,side:THREE.DoubleSide});
const tapeObj=part(webGeom(-.6,-.49,8,1,.025),tape,root,tapeWire);tapeObj.renderOrder=5;tapeObj.frustumCulled=false;
function positionTape(s){const attr=tapeObj.geometry.attributes.position;for(let i=0;i<=8;i++){
 const ss=s+i*.106/8,pt=route(ss),a=route(ss-.001),b=route(ss+.001);
 const dy=b.y-a.y,dz=b.z-a.z,n=Math.hypot(dy,dz)||1;
 const oy=dz/n*.030,oz=-dy/n*.030;for(let j=0;j<2;j++)attr.setXYZ(i*2+j,(j-.5)*webWidth,pt.y+oy,pt.z+oz)
 }attr.needsUpdate=true;tapeObj.geometry.computeVertexNormals();tapeObj.visible=s<length-.12}
// A shallow travelling corrugation is confined to unsupported spans and vanishes at guide contact.
function ripple(s,u,travel) {
 const seg=segments.find(q=>s>=q.s0 && s<=q.s0+q.n);
 if(!seg || !seg.span)return 0;
 const a=Math.sin(Math.PI*(s-seg.s0)/seg.n),q=(s-travel)*TAU/C;
 return a*a*(.025*Math.sin(u*TAU*2.5+.85*Math.sin(q*5))+.014*Math.cos(u*TAU*4.4+q*4)+.009*Math.sin(q*13+u*3.0));
}
function relaxWeb(travel){
 const geom=sheet.geometry,attr=geom.attributes.position;
 for(let j=0;j<=175;j++){let s=length*j/175,pt=route(s);
 for(let k=0;k<=12;k++)attr.setY(j*13+k,pt.y+.009+ripple(s,k/12,travel))}
 attr.needsUpdate=true;geom.computeVertexNormals();
}
const ambient=new THREE.HemisphereLight(0xffdda4,0x484337,.53);scene.add(ambient);
const key=new THREE.DirectionalLight(0xffd39c,1.16);key.position.set(-3,7,2);scene.add(key);
const fill=new THREE.DirectionalLight(0xd5e3dd,.49);fill.position.set(5.5,4,4);scene.add(fill);
const rim=new THREE.DirectionalLight(0xffb873,1.45);rim.position.set(4,6,-5);scene.add(rim);
function makeStudioEnvironment(photo){
 const w=768,h=384,d=new Float32Array(w*h*4),sat=(v,a,b)=>Math.min(b,Math.max(a,v));
 const sample=document.createElement('canvas');sample.width=w;sample.height=h;const cr=sample.getContext('2d');cr.drawImage(photo,0,0,w,h);const pixels=cr.getImageData(0,0,w,h).data;
 function rect(u,v,a,b,x,y){return Math.exp(-Math.pow(Math.abs((u-a)/x),8)-Math.pow(Math.abs((v-b)/y),8))}
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=i/w,y=j/h;let base=.078+.11*Math.sin(y*Math.PI);
 const panels=rect(x,y,.26,.66,.175,.074)*(1-.8*Math.pow(Math.max(0,Math.cos((x-.085)/.04*TAU)),20))*(1-.91*Math.pow(Math.max(0,Math.cos((y-.586)/.04*TAU)),20));
 const warm=panels*3.3+rect(x,y,.68,.68,.10,.075)*3.2;
 const cool=rect(x,y,.86,.57,.092,.027)*3.2+rect(x,y,.47,.72,.042,.16)*2.8;
 const n=(j*w+i)*4;const photoIndex=((h-1-j)*w+i)*4;const refl=(j)=>.025+4.4*Math.pow(pixels[photoIndex+j]/255,3.7);d[n]=refl(0)+warm*1.7+cool*1.25;d[n+1]=refl(1)+warm*.99+cool*1.3;d[n+2]=refl(2)+warm*.49+cool*1.37;d[n+3]=1}
 const tex=new THREE.DataTexture(d,w,h,THREE.RGBAFormat,THREE.FloatType);tex.mapping=THREE.EquirectangularReflectionMapping;tex.needsUpdate=true;
 const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(tex).texture;pm.dispose();tex.dispose()
}
const still=loader.load('hall.jpg',()=>{makeStudioEnvironment(still.image);window.sceneReady=true;drawAt(0,false)});still.colorSpace=THREE.SRGBColorSpace;
const field=new THREE.Color(0x101e18);let currentWire;
function drawAt(seconds,wireMode){
 const travel=seconds*C/duration;
 for(const r of shafts)r.pivot.rotation.x=travel/r.r*r.sign;
 printedFilm.offset.y=-travel/(C/3);relaxWeb(travel);
 const seam=((travel+1.73)%C+C)%C-2.27;positionTape(seam);
 const pos=drift.attributes.position;const spacing=C/72;for(let i=0;i<nGrid;i++){const s=i*spacing+(travel%spacing);const b=route(Math.min(s,length));
 const x=s>length?0:webWidth*.5;pos.setXYZ(2*i,-x,b.y+.021,b.z+.009);pos.setXYZ(2*i+1,x,b.y+.021,b.z+.009)}
 pos.needsUpdate=true;
 if(currentWire!==wireMode){for(const q of renderParts)q.m.material=wireMode?q.wireMat:q.mat;for(const q of cadObjects)q.visible=wireMode;currentWire=wireMode}
 scene.background=wireMode?field:still;renderer.render(scene,camera);
}
window.drawAt=drawAt;window.metrics={duration,circumference:C,webLength:length,rollerRadii:shafts.map(s=>s.r)};
