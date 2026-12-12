// A photographic plate and its CAD view share the same lens, shafts and web path.
const grade = document.createElement('canvas');
grade.width=W; grade.height=H;
const compositor = grade.getContext('2d');
const shopPlate = new Image();
shopPlate.src='../refined/plate.png';
const full = Math.PI*2;
const saturate=v=>Math.min(1,Math.max(0,v));
const smooth=(t,a,b)=>{const u=saturate((t-a)/(b-a));return u*u*(3-2*u)};
const lerp=(a,b,t)=>a+(b-a)*t;
const photographicMats=new Map();
const hiddenMat=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:true,side:THREE.DoubleSide});
const tapePaint=new THREE.ShaderMaterial({
 side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,
 vertexShader:`varying vec3 pt;varying vec3 faced;void main(){pt=position;faced=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 pt;varying vec3 faced;void main(){float side=smoothstep(-.8,1.,faced.y);float speck=fract(sin(dot(floor(pt.xy*190.),vec2(71.2,16.3)))*437.13);float sheen=.07*sin(pt.x*5.+pt.z*2.)+.055*sin(pt.x*12.-pt.z);vec3 red=mix(vec3(.53,.13,.07),vec3(.82,.31,.16),side);gl_FragColor=vec4(red+sheen+speck*.023,1.);}`
});
const mounted = new THREE.Vector2(W,H);
let plateTexture, backdrop;
function makePhotoSurface(kind,shaft,shape){
 const uniforms={plate:{value:plateTexture},size:{value:mounted},distanceRun:{value:0},radius:{value:shaft?.r||1},center:{value:shaft?.pivot.position.clone()||new THREE.Vector3()},sign:{value:shaft?.sign||1},kind:{value:kind},widthFilm:{value:webWidth}};
 const m=new THREE.ShaderMaterial({uniforms,side:THREE.DoubleSide,depthWrite:true,
 vertexShader:`varying vec3 pointW;varying vec2 tex;void main(){pointW=(modelMatrix*vec4(position,1.)).xyz;tex=uv;gl_Position=projectionMatrix*viewMatrix*vec4(pointW,1.);}`,
 fragmentShader:`uniform sampler2D plate;uniform vec2 size;uniform float distanceRun,radius,sign,widthFilm;uniform int kind;uniform vec3 center;varying vec3 pointW;varying vec2 tex;
 float stripe(float x,float w){return 1.-smoothstep(w,w+fwidth(x)*1.15,abs(x));}
 float angDist(float t){return atan(sin(t),cos(t));}
 void main(){
 vec2 s=gl_FragCoord.xy/size;
 vec2 v=pointW.yz-center.yz;float a=atan(v.y,v.x);
 float theta=a-distanceRun*sign/radius;
 float axial=pointW.x/widthFilm+.5;float rr=length(v)/radius;
 vec2 delta=vec2(0.);float light=0.;float ink=0.;
 if(kind==1){
  // Layers on the parent face rotate about the chuck. Light direction stays in the room.
  float edge=smoothstep(.36,.42,rr)*(1.-smoothstep(.96,.99,rr));
  float angular=.8*sin(theta*3.0)+.25*sin(theta*8.+rr*9.);
  delta=.0019*vec2(angular,.55*sin(theta*2.+rr*20.))*edge;
  light=(.025*sin(rr*145.+theta*2.)+.012*sin(theta*21.+rr*37.))*edge;
  ink=.64*stripe(angDist(theta+.22),.012)*smoothstep(.52,.56,rr)*(1.-smoothstep(.90,.91,rr));
  ink=max(ink,.55*stripe(angDist(theta+.275),.009)*smoothstep(.81,.82,rr)*(1.-smoothstep(.90,.91,rr)));
 }else if(kind==2){
  // Micro-striations pass continuously through stationary window reflections.
  float flow=sin(theta*4.+pointW.x*1.4)+.42*sin(theta*11.-pointW.x*2.3);
  float blend=smoothstep(.0,.045,axial)*smoothstep(.0,.045,1.-axial);
  delta=vec2(.0008,.0025)*flow*blend;
  light=blend*(.012*sin(theta*18.+pointW.x*2.)+.012*sin(theta*72.-pointW.x*.65));
  float reg=abs(fract(theta*5./6.28318)-.5);
  ink=.66*stripe(reg,.018)*max(stripe(axial-.023,.009),stripe(axial-.978,.008));
 }else if(kind==3){
  float along=tex.y*3.036873-distanceRun;float across=tex.x;
  float inside=smoothstep(0.,.033,across)*smoothstep(0.,.033,1.-across);
  float ripple=sin(along*4.7+across*5.8)+.5*sin(along*8.5-across*13.)+.23*sin(along*15.+across*5.);
  delta=vec2(.0014,.0035)*ripple*inside;
  light=inside*(.025*sin(along*4.7+across*5.8)+.014*sin(along*19.+across*5.)+.009*sin(across*63.+2.*sin(along*3.)));
  float reg=abs(fract(along/.46)-.5);
  ink=.76*stripe(reg,.022)*max(stripe(across-.024,.009),stripe(across-.978,.008));
  ink=max(ink,.47*stripe(abs(fract(along/.46)-.60),.015)*stripe(across-.024,.004));
 }else{
  // An engraved index travels around the guide collars with the same linear web speed.
  float band=abs(axial-.5);
  light=.018*sin(theta*6.+pointW.x*.7);delta=vec2(.0004,.0016)*sin(theta*4.+axial);
  ink=.62*stripe(angDist(theta+.8),.15)*smoothstep(.47,.495,band);
 }
 vec3 source=texture2D(plate,s+delta).rgb;
 vec3 col=source+light*(.28+source*.65);
 gl_FragColor=vec4(mix(col,vec3(.155,.121,.089),ink),1.);
 }`});
 photographicMats.set(shape,m);return m;
}
const holdStart=10.3,filmDuration=12;
function travelAt(t){
 // Quintic acceleration, a constant-speed transfer, and a braking ramp with smooth joins.
 const smoothIntegral=u=>u*u*u-.5*u*u*u*u;
 const begin=.24,rise=1.30,cruise=4.05,brake=2.70;
 const u=Math.max(0,t-begin),speed=.76;
 if(u<rise)return speed*rise*smoothIntegral(u/rise);
 if(u<rise+cruise)return speed*(rise/2+u-rise);
 const v=saturate((u-rise-cruise)/brake);
 return speed*(rise/2+cruise+brake*(v-smoothIntegral(v)));
}
const originalLens=camera.clone();
function setLens(orbit){
 camera.copy(originalLens);
 if(orbit){
   camera.position.lerp(new THREE.Vector3(5.57,6.6,8.8),orbit);
   camera.lookAt(0,lerp(2.10,1.91,orbit),lerp(.72,.92,orbit));
 }
 camera.updateMatrixWorld();
}
function pixel(point){
 const v=point.clone().project(camera);return {x:(v.x*.5+.5)*W,y:(.5-.5*v.y)*H};
}
function markAt(dist,x){const b=route(dist);return pixel(new THREE.Vector3(x,b.y+.036,b.z+.01))}
function configurePlate(){
 plateTexture=new THREE.Texture(shopPlate);plateTexture.needsUpdate=true;plateTexture.minFilter=THREE.LinearFilter;plateTexture.magFilter=THREE.LinearFilter;plateTexture.generateMipmaps=false;
 const backMat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{photo:{value:plateTexture}},
 vertexShader:'varying vec2 coords;void main(){coords=uv;gl_Position=vec4(position.xy,0.99,1.);}',
 fragmentShader:'varying vec2 coords;uniform sampler2D photo;void main(){gl_FragColor=vec4(texture2D(photo,coords).rgb,1.);}'});
 backdrop=new THREE.Mesh(new THREE.PlaneGeometry(2,2),backMat);backdrop.frustumCulled=false;backdrop.renderOrder=-100;scene.add(backdrop);
 for(const record of renderParts){
  const ob=record.m,shaft=shafts.find(k=>k.pivot===ob.parent);
  if(ob===sheet)makePhotoSurface(3,null,ob);
  else if(shaft && ob.geometry.type==='CircleGeometry')makePhotoSurface(1,shaft,ob);
  else if(shaft && ob.geometry.type==='CylinderGeometry' && Math.abs(ob.position.x)<.001)makePhotoSurface(shaft===shafts[0]?2:4,shaft,ob);
 }
 for(const ob of cadObjects){
  if(ob.material.color)ob.material.color.setHex(ob===driftLines?0x9cb5ba:0xbacccb);
  if(ob.material.opacity)ob.material.opacity*=.80;
 }
 darkBody.color.setHex(0x132126);gridMat.color.setHex(0x284048);gridMat.opacity=.79;field.setHex(0x0d171a);
 tapeWire.color.setHex(0xf38a5d);
 for(const r of shafts)r.pivot.traverse(ob=>{if(ob.isLineSegments && ob.material.opacity)ob.material.opacity*=.93});
}
const physicalFrame=document.createElement('canvas'),wireFrame=document.createElement('canvas');
physicalFrame.width=wireFrame.width=W;physicalFrame.height=wireFrame.height=H;
const physicalCtx=physicalFrame.getContext('2d'),wireCtx=wireFrame.getContext('2d');
const maskSurface=document.createElement('canvas');maskSurface.width=W;maskSurface.height=H;const maskCtx=maskSurface.getContext('2d');
function paintPhysical(run){
 setLens(0); drawAt(run*duration/C,false);
 for(const r of renderParts){r.m.material=r.m===tapeObj?tapePaint:photographicMats.get(r.m)||hiddenMat}
 for(const m of photographicMats.values())m.uniforms.distanceRun.value=run;
 backdrop.visible=true;scene.background=null;renderer.render(scene,camera);physicalCtx.drawImage(renderer.domElement,0,0);
 // Force drawAt to rebind all materials on the next pass.
 currentWire=undefined;
}
function paintWire(run,orbit){
 backdrop.visible=false;setLens(orbit);drawAt(run*duration/C,true);wireCtx.drawImage(renderer.domElement,0,0);
}
function drawFilm(t){
 const run=travelAt(t),dist=run-.54;const scan=smooth(t,6.05,8.85),orbit=smooth(t,8.85,10.3);
 if(scan<1)paintPhysical(run);
 if(scan>0)paintWire(run,orbit);
 const c=compositor;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);
 if(scan<1)c.drawImage(physicalFrame,0,0);
 if(scan>=1)c.drawImage(wireFrame,0,0);
 else if(scan>0){
  // Conversion starts at the splice and spreads across the scene along the web normal.
  const left=markAt(dist,-webWidth/2),right=markAt(dist,webWidth/2);
  const dx=right.x-left.x,dy=right.y-left.y,len=Math.hypot(dx,dy);
  const nx=-dy/len,ny=dx/len,reach=scan*1800,soft=46;
  const lo=Math.max(0,(reach-soft)/(reach+soft));
  const g=maskCtx.createLinearGradient(left.x-nx*(reach+soft),left.y-ny*(reach+soft),left.x+nx*(reach+soft),left.y+ny*(reach+soft));
  g.addColorStop(0,'transparent');g.addColorStop(.5-lo*.5,'white');g.addColorStop(.5+lo*.5,'white');g.addColorStop(1,'transparent');
  maskCtx.globalCompositeOperation='copy';maskCtx.drawImage(wireFrame,0,0);maskCtx.globalCompositeOperation='destination-in';maskCtx.fillStyle=g;maskCtx.fillRect(0,0,W,H);maskCtx.globalCompositeOperation='source-over';
  c.globalAlpha=smooth(t,6.05,6.48);c.drawImage(maskSurface,0,0);c.globalAlpha=1;
 }
 // One camera move. Open tight on the reel, track down the moving material, then widen to survey.
 const track=smooth(t,1.55,6.40),release=smooth(t,6.9,10.3);
 const zoom=lerp(lerp(1.24,1.29,track),1.01,release);
 const sx=(W-W/zoom)*lerp(.88,.70,track),sy=(H-H/zoom)*lerp(.08,.76,track);
 presentationCtx.clearRect(0,0,W,H);presentationCtx.drawImage(grade,sx,sy,W/zoom,H/zoom,0,0,W,H);
 const p=markAt(dist,webWidth*.38);
 window.spliceAnchor={x:(p.x-sx)*zoom/W,y:(p.y-sy)*zoom/H};
}
const presentation=document.createElement('canvas');presentation.width=W;presentation.height=H;
const presentationCtx=presentation.getContext('2d');
async function boot(){await shopPlate.decode();while(!window.sceneReady)await new Promise(r=>setTimeout(r,30));configurePlate();drawFilm(0);window.filmBuilt=true}
boot().catch(e=>console.error(e));
