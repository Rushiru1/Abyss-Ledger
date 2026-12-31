'use strict';
/* ===== renderer: 3D dungeon + billboard pixel sprites + HD-2D style post-processing ===== */
const GL={ok:false,cam:null,scene:null,ren:null,shake:0,zoom:1.22,t:0,dither:.6,flash:0,dim:0,blur:1};
const tex=(cv,rep)=>{const t=new THREE.CanvasTexture(cv);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping}return t};
const TEXC={};
function fxTex(kind){
 if(TEXC[kind])return TEXC[kind];
 const s=128,cv=C2(s,s),g=cv.getContext('2d');
 if(kind==='glow'||kind==='disc'){const gr=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(kind==='disc'?.7:.35,'rgba(255,255,255,'+(kind==='disc'?.55:.5)+')');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,s,s)}
 else if(kind==='ring'){g.strokeStyle='#fff';g.lineWidth=6;g.beginPath();g.arc(s/2,s/2,s/2-8,0,TAU);g.stroke();g.lineWidth=2;g.strokeStyle='rgba(255,255,255,.5)';g.beginPath();g.arc(s/2,s/2,s/2-16,0,TAU);g.stroke()}
 else if(kind==='tele'){g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.arc(s/2,s/2,s/2-3,0,TAU);g.fill();g.strokeStyle='#fff';g.lineWidth=4;g.stroke()}
 else if(kind==='slash'){const gr=g.createRadialGradient(s/2,s/2,s*.2,s/2,s/2,s/2);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.55,'rgba(255,255,255,.1)');gr.addColorStop(.9,'rgba(255,255,255,.95)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.moveTo(s/2,s/2);g.arc(s/2,s/2,s/2,-.9,.9);g.closePath();g.fill()}
 else if(kind==='bar'){const gr=g.createLinearGradient(0,0,s,0);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,.2)');g.fillStyle=gr;g.fillRect(0,0,s,s);g.fillStyle='#fff';g.fillRect(0,0,s,5);g.fillRect(0,s-5,s,5)}
 else if(kind==='ray'){const h=g.createLinearGradient(0,0,s,0);h.addColorStop(0,'rgba(255,255,255,0)');h.addColorStop(.5,'rgba(255,255,255,1)');h.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=h;g.fillRect(0,0,s,s);g.globalCompositeOperation='destination-in';const v=g.createLinearGradient(0,0,0,s);v.addColorStop(0,'rgba(255,255,255,.15)');v.addColorStop(.35,'rgba(255,255,255,1)');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(0,0,s,s)}
 else if(kind==='beam'){const gr=g.createLinearGradient(0,0,0,s);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,s,s)}
 else if(kind==='cloud'){for(let i=0;i<40;i++){const x=Math.random()*s,y=Math.random()*s,r=14+Math.random()*22,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
  g.globalCompositeOperation='destination-in';const m=g.createRadialGradient(s/2,s/2,s*.2,s/2,s/2,s/2);m.addColorStop(0,'#fff');m.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=m;g.fillRect(0,0,s,s)}
 const t=new THREE.CanvasTexture(cv);return TEXC[kind]=t;
}
function tileTex(c1,c2,kind){
 const cv=C2(32,32),g=cv.getContext('2d');rect(g,0,0,32,32,c1);
 const rn=mulberry(hashStr(c1+c2+kind));
 for(let i=0;i<110;i++){g.fillStyle=rn()<.5?c2:shade(c1,.85+rn()*.3);g.fillRect((rn()*32)|0,(rn()*32)|0,1+((rn()*2)|0),1)}
 g.fillStyle=shade(c1,.62);
 if(kind==='floor'){g.fillRect(0,15,32,1);g.fillRect(15,0,1,16);g.fillRect(7,16,1,16);g.fillRect(23,16,1,16);g.fillStyle=shade(c1,1.18);g.fillRect(0,0,32,1);g.fillRect(0,16,32,1)}
 else{for(let r=0;r<4;r++){g.fillRect(0,r*8,32,1);const o=r%2?0:8;for(let x=o;x<32;x+=16)g.fillRect(x,r*8,1,8)}g.fillStyle=shade(c1,1.2);g.fillRect(0,1,32,1)}
 return tex(cv);
}
function projectToScreen(x,y,z){const v=new THREE.Vector3(x,y+gH(x,z),z).project(GL.cam);return{x:(v.x*.5+.5)*innerWidth,y:(-v.y*.5+.5)*innerHeight,vis:v.z<1}}
function groundPoint(sx,sy){ // screen -> the actual ground under the cursor (the terrain is hilly, so refine the y=0 guess a few times)
 const v=new THREE.Vector3((sx/innerWidth)*2-1,-(sy/innerHeight)*2+1,.5).unproject(GL.cam);
 const d=v.sub(GL.cam.position).normalize();let hy=0,x=0,z=0;
 for(let i=0;i<4;i++){const t=(hy-GL.cam.position.y)/d.y;x=GL.cam.position.x+d.x*t;z=GL.cam.position.z+d.z*t;hy=gH(x,z)}
 return{x,z};
}

const POST_VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const BLUR_FS=`precision highp float;varying vec2 vUv;uniform sampler2D tex;uniform vec2 dir;uniform float thr;
void main(){vec3 c=vec3(0.);float w[5];w[0]=.227;w[1]=.194;w[2]=.121;w[3]=.054;w[4]=.016;
 for(int i=-4;i<=4;i++){int a=i<0?-i:i;vec3 s=texture2D(tex,vUv+dir*float(i)*1.6).rgb;if(thr>0.){float l=dot(s,vec3(.3,.59,.11));s*=smoothstep(thr,thr+.25,l);}c+=s*w[a];}
 gl_FragColor=vec4(c,1.);}`;
const FINAL_FS=`precision highp float;varying vec2 vUv;uniform sampler2D tScene,tBloom;uniform vec2 res;uniform float time,flash,dim,blur,dither;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
 vec2 uv=vUv;float fy=abs(uv.y-.46);
 float amt=smoothstep(.16,.62,fy)*blur;
 vec2 px=1./res;vec3 col=texture2D(tScene,uv).rgb;
 if(amt>.01){vec3 acc=col;float n=1.;
  for(int i=0;i<16;i++){float fi=float(i);float a=fi*2.39996;float r=sqrt((fi+.5)/16.)*amt*7.;vec2 o=vec2(cos(a),sin(a))*r*px*2.4;acc+=texture2D(tScene,uv+o).rgb;n+=1.;}
  col=acc/n;}
 vec3 bl=texture2D(tBloom,uv).rgb;col+=bl*.5;
 float lum=dot(col,vec3(.299,.587,.114));
 col=mix(vec3(lum),col,1.18-dim*.8);
 col*=mix(vec3(.93,.98,1.08),vec3(1.07,1.01,.92),smoothstep(.15,.75,lum));
 col=(col-.5)*1.06+.5;
 vec2 q=uv-.5;float vg=1.-dot(q,q)*1.35;col*=smoothstep(.0,.85,vg)*.5+.5;
 col+=vec3(.7,.05,.05)*flash;
 col*=1.-dim*.25;
 if(dither>0.){float g=hash(floor(gl_FragCoord.xy/2.)+floor(time*8.))*2.-1.;col+=g*.012*dither;}
 gl_FragColor=vec4(col,1.);}`;

function initRender(canvas){
 try{
  const ren=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
  GL.ren=ren;ren.setClearColor(0x05060a,1);
  GL.scene=new THREE.Scene();
  GL.cam=new THREE.PerspectiveCamera(27,1,.5,140);
  GL.cam.position.set(0,17,13);GL.cam.lookAt(0,0,0);
  GL.hemi=new THREE.HemisphereLight(0xffffff,0x303040,1);GL.scene.add(GL.hemi);
  GL.sun=new THREE.DirectionalLight(0xffffff,.45);GL.sun.position.set(-8,16,6);GL.scene.add(GL.sun);
  GL.lamp=new THREE.PointLight(0xffd9a0,.8,17,1.7);GL.lamp.position.set(0,3,0);GL.scene.add(GL.lamp);GL.gwl=new THREE.PointLight(0xb890ff,0,16,1.5);GL.gwl.position.set(0,2.4,0);GL.scene.add(GL.gwl);
  GL.world=new THREE.Group();GL.scene.add(GL.world);
  GL.ents=new THREE.Group();GL.scene.add(GL.ents);
  GL.postScene=new THREE.Scene();GL.postCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial());GL.quad=quad;GL.postScene.add(quad);
  GL.blurMat=new THREE.ShaderMaterial({vertexShader:POST_VS,fragmentShader:BLUR_FS,uniforms:{tex:{value:null},dir:{value:new THREE.Vector2()},thr:{value:0}},depthTest:false,depthWrite:false});
  GL.finalMat=new THREE.ShaderMaterial({vertexShader:POST_VS,fragmentShader:FINAL_FS,uniforms:{tScene:{value:null},tBloom:{value:null},res:{value:new THREE.Vector2(1,1)},time:{value:0},flash:{value:0},dim:{value:0},blur:{value:1},dither:{value:.6}},depthTest:false,depthWrite:false});
  initParticles();initDecals();
  resizeRender();GL.ok=true;
 }catch(e){console.error(e);GL.ok=false}
 return GL.ok;
}
function resizeRender(){
 const dpr=Math.min(devicePixelRatio||1,1.5),w=Math.max(2,Math.floor(innerWidth*dpr)),h=Math.max(2,Math.floor(innerHeight*dpr));
 GL.ren.setPixelRatio(1);GL.ren.setSize(w,h,false);
 GL.ren.domElement.style.width=innerWidth+'px';GL.ren.domElement.style.height=innerHeight+'px';
 GL.cam.aspect=w/h;GL.cam.updateProjectionMatrix();
 const mk=(a,b)=>new THREE.WebGLRenderTarget(a,b,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:false});
 ['rtS','rtA','rtB'].forEach(k=>GL[k]&&GL[k].dispose());
 GL.rtS=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:true});
 GL.rtA=mk(w>>2,h>>2);GL.rtB=mk(w>>2,h>>2);
 GL.finalMat.uniforms.res.value.set(w,h);GL.w=w;GL.h=h;
}
function setBiomeLook(B,M){
 M=M||{fogN:20,fogF:52,hemi:.62,lamp:.8};
 GL.scene.fog=new THREE.Fog(new THREE.Color(B.fog),M.fogN,M.fogF);GL.fogBase=[M.fogN,M.fogF];GL.ren.setClearColor(new THREE.Color(B.fog),1);
 GL.hemi.color.set(B.amb);GL.hemi.groundColor.set(shade(B.fog,2.2));GL.hemi.intensity=M.hemi;GL.sun.intensity=.36;
 GL.sun.color.set(B.amb);GL.lamp.color.set(B.lamp);GL.lamp.intensity=M.lamp;
}
const GEO={box:new THREE.BoxGeometry(1,1,1),shadow:new THREE.CircleGeometry(.5,14),plane:new THREE.PlaneGeometry(1,1)};
GEO.plane.rotateX(-Math.PI/2);GEO.shadow.rotateX(-Math.PI/2);
const SHADOW_MAT=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.38,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
const TELE_MAT={};

/* ---- floor mesh ---- */
function disposeGroup(gr){gr.traverse(o=>{if(o.geometry&&!Object.values(GEO).includes(o.geometry))o.geometry.dispose();if(o.material&&!o.material.shared){const m=o.material;(m.map&&!m.map.shared)&&m.map.dispose();m.dispose()}});while(gr.children.length)gr.remove(gr.children[0])}
function buildFloorMesh(f){
 GL.wat=null;disposeGroup(GL.world);const B=f.B,M=layerMood(B,f.d);setBiomeLook(B,M);
 const {W,H,g}=f,floors=[],haz=[],walls=[];
 const isF=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&g[y*W+x]>0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=g[y*W+x];if(v===T_FLOOR)floors.push([x,y]);else if(v===T_HAZ)haz.push([x,y]);else{let adj=false;for(let dy=-1;dy<=1&&!adj;dy++)for(let dx=-1;dx<=1;dx++)if(isF(x+dx,y+dy)){adj=true;break}if(adj)walls.push([x,y])}}
 const dm=new THREE.Object3D(),col=new THREE.Color();
 const inst=(geo,mat,list,fn)=>{if(!list.length)return null;const m=new THREE.InstancedMesh(geo,mat,Math.max(1,list.length));list.forEach((p,i)=>{fn(dm,p,i,col);dm.updateMatrix();m.setMatrixAt(i,dm.matrix);m.setColorAt(i,col)});m.count=list.length;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;GL.world.add(m);return m};
 const rn=mulberry((f.d*7919)^0x5bd1);
 const st=M.st,tint=M.tint;
 const terr=B.id==='town'?null:buildTerrain(f,B,M);GL.terr=terr;const hz=(x,z)=>terr?terr.h2(x,z):0;
 if(terr){for(const w of walls)w.h=terr.hAt(w[0]+.5,w[1]+.5)+.3}
 else{
 const fl=[[],[],[]];for(const p of floors)fl[Math.floor(rn()*3)].push(p);
 fl.forEach((lst,v)=>{if(!lst.length)return;const fm=new THREE.MeshLambertMaterial({map:paintedTex(B.id,'floor',v,st,tint)});fm.shared=false;
  inst(GEO.box,fm,lst,(o,p,i,c)=>{o.position.set(p[0]+.5,-.15,p[1]+.5);o.scale.set(1,.3,1);o.rotation.set(0,0,0);c.setScalar(.86+rn()*.24)})});
 const wh=WALLH[B.id]||[1.5,.6];for(const w of walls)w.h=wh[0]+rn()*wh[1]+st*.05+M.deep*.3;
 const wl=[[],[]];for(const w of walls)wl[rn()<.5?0:1].push(w);
 wl.forEach((lst,v)=>{if(!lst.length)return;const wm=new THREE.MeshLambertMaterial({map:paintedTex(B.id,'wall',v,st,tint)});
  inst(GEO.box,wm,lst,(o,p,i,c)=>{const h=p.h;o.position.set(p[0]+.5,h/2-.3,p[1]+.5);o.scale.set(1,h,1);o.rotation.set(0,0,0);c.setScalar(.84+rn()*.24)})});
 }
 for(const [k,basic,ch,fn] of (CAPS[B.id]||[])){if(terr&&(k==='snow'||k==='trim'))continue;const sub=walls.filter(()=>rn()<ch);if(!sub.length)continue;
  const mt=basic?new THREE.MeshBasicMaterial({color:0xffffff}):new THREE.MeshLambertMaterial({color:0xffffff});
  inst(capGeo(k),mt,sub,(o,p,i,c)=>{o.scale.set(1,1,1);o.rotation.set(0,0,0);fn(o,p,rn,c)})}
 for(const [kind,pr,sc0,op,lam] of [['patch',.07,2.3,.6,1],['motif',.035,1.5,.85,0]]){
  if(B.id==='camp')continue;
  const lst=floors.filter(()=>rn()<pr);if(!lst.length)continue;
  const o2={map:decalTex(B.id,kind),transparent:true,depthWrite:false,opacity:op,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2};
  const dmt=lam?new THREE.MeshLambertMaterial(o2):new THREE.MeshBasicMaterial(o2);if(!lam&&(B.id==='ember'||B.id==='hollow'||B.id==='gilded'||B.id==='crystal'))dmt.blending=THREE.AdditiveBlending;
  { // each patch is a small grid draped over the hills, so it never cuts through the ground
   const N=5,pos=[],uv=[],idx=[];let base=0;
   for(const p of lst){const cx=p[0]+.5,cz=p[1]+.5,sz=sc0*(.7+rn()*.7),rot=rn()*6.28,co=Math.cos(rot),si=Math.sin(rot);
    for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const u=i/N,v=j/N,lx=(u-.5)*sz,lz=(v-.5)*sz,wx=cx+lx*co+lz*si,wz=cz-lx*si+lz*co;pos.push(wx,.035+hz(wx,wz),wz);uv.push(u,1-v)}
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=base+j*(N+1)+i;idx.push(q,q+N+1,q+1,q+1,q+N+1,q+N+2)}
    base+=(N+1)*(N+1)}
   const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));gg.setIndex(idx);gg.computeVertexNormals();
   const mm=new THREE.Mesh(gg,dmt);mm.renderOrder=-1;GL.world.add(mm)}}
 buildRays(B,floors,rn,M);
 if(haz.length){const hc=B.haz==='lava'?'#ff6a1c':'#7aff4a';const hm=new THREE.MeshBasicMaterial({map:tileTex(shade(hc,.8),hc,'floor')});GL.hazMat=hm;GL.hazCol=hc;
  inst(GEO.box,hm,haz,(o,p,i,c)=>{o.position.set(p[0]+.5,terr?-.18:-.28,p[1]+.5);o.scale.set(1,.3,1);c.setScalar(.8+rn()*.35)})}
 // props along walls
 const cand=[];for(const [x,y] of floors){if(isF(x+1,y)&&isF(x-1,y)&&isF(x,y+1)&&isF(x,y-1)&&isF(x+1,y+1)&&isF(x-1,y-1))continue;cand.push([x,y])}
 shuffle(cand);const mix=B.props;
 const lists={};for(const k of ['pillar','rock','mush','crystal','bones','torch'])lists[k]=[];
 const nProps=Math.min(cand.length,Math.floor(floors.length*.11));
 for(let i=0;i<nProps;i++){const p=cand[i];const near=(f.start&&dist(p[0],p[1],f.start.cx,f.start.cy)<4);if(near)continue;lists[mix[Math.floor(rn()*mix.length)]].push(p)}
 const em=new THREE.Color(B.lamp);
 const pm=new THREE.MeshLambertMaterial({color:0xffffff});
 inst(GEO.box,pm,lists.pillar,(o,p,i,c)=>{const h=1.3+rn()*.8;o.position.set(p[0]+.5,h/2-.3+hz(p[0]+.5,p[1]+.5),p[1]+.5);o.scale.set(.5,h,.5);o.rotation.set(0,rn(),0);c.set(B.wl[1]).multiplyScalar(1.3)});
 inst(new THREE.DodecahedronGeometry(.32,0),pm,lists.rock,(o,p,i,c)=>{o.position.set(p[0]+.5,.05+hz(p[0]+.5,p[1]+.5),p[1]+.5);o.scale.set(.8+rn()*.8,.6+rn()*.6,.8+rn()*.8);o.rotation.set(rn()*3,rn()*3,0);c.set(B.wl[1]).multiplyScalar(1.1)});
 inst(new THREE.OctahedronGeometry(.3,0),new THREE.MeshBasicMaterial({color:0xffffff}),lists.crystal,(o,p,i,c)=>{const s=.7+rn()*1.1;o.position.set(p[0]+.5,.35*s+hz(p[0]+.5,p[1]+.5),p[1]+.5);o.scale.set(.6*s,1.7*s,.6*s);o.rotation.set(0,rn()*3,0);c.set(B.part[1]).lerp(new THREE.Color('#ffffff'),.25)});
 inst(new THREE.CylinderGeometry(.06,.09,.4,5),pm,lists.mush,(o,p,i,c)=>{o.position.set(p[0]+.5,.2+hz(p[0]+.5,p[1]+.5),p[1]+.5);o.scale.setScalar(.8+rn()*1.1);o.rotation.set(0,0,0);c.set('#e8e0d0')});
 if(lists.mush.length){const caps=new THREE.InstancedMesh(new THREE.SphereGeometry(.2,6,4),new THREE.MeshBasicMaterial({color:0xffffff}),lists.mush.length);
 lists.mush.forEach((p,i)=>{dm.position.set(p[0]+.5,.42+hz(p[0]+.5,p[1]+.5),p[1]+.5);dm.scale.set(1,.55,1);dm.rotation.set(0,0,0);dm.updateMatrix();caps.setMatrixAt(i,dm.matrix);caps.setColorAt(i,new THREE.Color(B.part[1]).multiplyScalar(.9))});caps.count=lists.mush.length;GL.world.add(caps)}
 inst(GEO.box,pm,lists.bones,(o,p,i,c)=>{o.position.set(p[0]+.5,.03+hz(p[0]+.5,p[1]+.5),p[1]+.5);o.scale.set(.35,.06,.08);o.rotation.set(0,rn()*3,0);c.set('#e8e2c8')});
 GL.torches=[];
 for(const p of lists.torch){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:fxTex('glow'),color:B.lamp,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));s.position.set(p[0]+.5,.9+hz(p[0]+.5,p[1]+.5),p[1]+.5);s.scale.set(2.2,2.2,1);s.userData.ph=rn()*6;GL.world.add(s);GL.torches.push(s);
  const post=new THREE.Mesh(GEO.box,pm.clone());post.material.color.set('#4a3a2a');post.position.set(p[0]+.5,.35+hz(p[0]+.5,p[1]+.5),p[1]+.5);post.scale.set(.1,.7,.1);GL.world.add(post)}
 GL.floorB=B;
}

/* ---- sprite objects ---- */
function spriteTex(sp){if(!sp.tex){sp.tex=tex(sp.cv);if(sp.smooth)sp.tex.magFilter=sp.tex.minFilter=THREE.LinearFilter}return sp.tex}
function SprObj(sp,scale,n){
 const ppu=sp.ppu||16,w=sp.fw/ppu*scale,h=sp.fh/ppu*scale,gp=(sp.human?3*VK:(sp.pad||0))/ppu*scale,geo=new THREE.PlaneGeometry(w,h);geo.translate(0,h/2-gp,0);
 const mat=new THREE.MeshBasicMaterial({map:spriteTex(sp),transparent:true,alphaTest:.3,side:THREE.DoubleSide});mat.map.shared=true;
 const mesh=new THREE.Mesh(geo,mat);mesh.rotation.x=-.34;
 const holder=new THREE.Group();holder.add(mesh);
 const sh=new THREE.Mesh(GEO.shadow,SHADOW_MAT);sh.position.y=.02;sh.scale.set(w*.7,1,w*.45);holder.add(sh);
 const o={holder,mesh,geo,mat,n:n||sp.cv.width/sp.fw,frame:-1,w,h,sp,flip:1,
  setFrame(i){if(i===this.frame)return;this.frame=i;const a=geo.attributes.uv,u0=i/this.n,u1=(i+1)/this.n;a.setXY(0,u0,1);a.setXY(1,u1,1);a.setXY(2,u0,0);a.setXY(3,u1,0);a.needsUpdate=true},
  setFlip(f){if(f!==this.flip){this.flip=f;mesh.scale.x=f}}};
 o.setFrame(0);GL.ents.add(holder);return o;
}
function freeSpr(o){GL.ents.remove(o.holder);o.geo.dispose();o.mat.dispose()}

/* ---- decals / effects on the ground ---- */
const DEC=[];
function initDecals(){GL.decals=new THREE.Group();GL.scene.add(GL.decals)}
const DGEO=new THREE.PlaneGeometry(1,1,6,6);DGEO.rotateX(-Math.PI/2);
/* ground decals are small meshes whose vertices ride the terrain */
function conformDecal(m){
 const p=m.geometry.attributes.position,a=p.array,sx=m.scale.x,sz=m.scale.z,co=Math.cos(m.rotation.y),si=Math.sin(m.rotation.y),px=m.position.x,pz=m.position.z;
 for(let i=0;i<a.length;i+=3){const lx=a[i]*sx,lz=a[i+2]*sz;a[i+1]=gH(px+(lx*co+lz*si)/sx*sx,pz+(-lx*si+lz*co))/(1)}
 p.needsUpdate=true;
}
function decal(kind,x,z,r,color,life,o){
 o=o||{};
 const m=new THREE.Mesh(DGEO.clone(),new THREE.MeshBasicMaterial({map:fxTex(kind),color,transparent:true,depthWrite:false,blending:o.normal?THREE.NormalBlending:THREE.AdditiveBlending,opacity:o.a0==null?1:o.a0,fog:false}));
 m.position.set(x,o.y||.05+(DEC.length%7)*.002,z);m.scale.set(r*2,1,(o.rz||r)*2);m.rotation.y=o.rot||0;m.frustumCulled=false;conformDecal(m);GL.decals.add(m);
 const d={m,life,max:life,r,r1:o.grow==null?r:r*o.grow,rz:o.rz||r,a0:o.a0==null?1:o.a0,fade:o.fade||'out',spin:o.spin||0,follow:o.follow,ph:Math.random()*6};DEC.push(d);return d;
}
function updateDecals(dt){
 for(let i=DEC.length-1;i>=0;i--){const d=DEC[i];d.life-=dt;
  if(d.follow){d.m.position.x=d.follow.x;d.m.position.z=d.follow.y}
  if(d.life<=0||d.dead){GL.decals.remove(d.m);d.m.material.dispose();d.m.geometry.dispose();DEC.splice(i,1);continue}
  const t=1-d.life/d.max,s=lerp(d.r,d.r1,t);d.m.scale.set(s*2,1,(d.rz/d.r)*s*2);d.m.rotation.y+=d.spin*dt;
  if(GL.terr&&(d.follow||d.r1!==d.r||d.spin||!d.cf)){conformDecal(d.m);d.cf=1}
  d.m.material.opacity=d.a0*(d.fade==='out'?(1-t*t):d.fade==='in'?Math.min(1,t*3):d.fade==='pulse'?(.6+.4*Math.sin(GL.t*8+d.ph)):1);}
}
function clearDecals(){for(const d of DEC){GL.decals.remove(d.m);d.m.material.dispose();d.m.geometry.dispose()}DEC.length=0}

/* ---- particles ---- */
const PT={n:4500,i:0};
function initParticles(){
 const n=PT.n;PT.pos=new Float32Array(n*3);PT.col=new Float32Array(n*4);PT.size=new Float32Array(n);PT.vel=new Float32Array(n*3);PT.life=new Float32Array(n);PT.max=new Float32Array(n);PT.sz0=new Float32Array(n);PT.grav=new Float32Array(n);
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(PT.pos,3));geo.setAttribute('color',new THREE.BufferAttribute(PT.col,4));geo.setAttribute('size',new THREE.BufferAttribute(PT.size,1));
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{sc:{value:600}},
  vertexShader:'attribute float size;attribute vec4 color;varying vec4 vC;uniform float sc;void main(){vC=color;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*sc/-mv.z;gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying vec4 vC;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.08,d)*vC.a;if(a<.01)discard;gl_FragColor=vec4(vC.rgb,a);}'});
 PT.mesh=new THREE.Points(geo,mat);PT.mesh.frustumCulled=false;GL.scene.add(PT.mesh);PT.geo=geo;PT.mat=mat;
 for(let i=0;i<n;i++)PT.life[i]=0;
}
const _c=new THREE.Color();
function emit(x,y,z,vx,vy,vz,life,size,color,grav,a){
 const i=PT.i=(PT.i+1)%PT.n;_c.set(color);
 PT.pos[i*3]=x;PT.pos[i*3+1]=y;PT.pos[i*3+2]=z;PT.vel[i*3]=vx;PT.vel[i*3+1]=vy;PT.vel[i*3+2]=vz;PT.life[i]=life;PT.max[i]=life;PT.sz0[i]=size;PT.grav[i]=grav||0;
 PT.col[i*4]=_c.r;PT.col[i*4+1]=_c.g;PT.col[i*4+2]=_c.b;PT.col[i*4+3]=a==null?1:a;
}
function burst(x,y,z,n,color,spd,life,size,grav){for(let k=0;k<n;k++){const a=Math.random()*TAU,s=Math.random()*spd,u=Math.random()*spd*.8;emit(x,y,z,Math.cos(a)*s,u,Math.sin(a)*s,life*(.5+Math.random()*.7),size*(.6+Math.random()*.8),color,grav==null?6:grav)}}
function updateParticles(dt){
 for(let i=0;i<PT.n;i++){const l=PT.life[i];if(l<=0){PT.size[i]=0;continue}
  PT.life[i]=l-dt;const t=1-PT.life[i]/PT.max[i];
  PT.vel[i*3+1]-=PT.grav[i]*dt;PT.pos[i*3]+=PT.vel[i*3]*dt;PT.pos[i*3+1]=Math.max(0,PT.pos[i*3+1]+PT.vel[i*3+1]*dt);PT.pos[i*3+2]+=PT.vel[i*3+2]*dt;
  PT.size[i]=PT.sz0[i]*(1-t*.6);PT.col[i*4+3]=Math.min(1,(1-t)*1.6)}
 PT.geo.attributes.position.needsUpdate=true;PT.geo.attributes.color.needsUpdate=true;PT.geo.attributes.size.needsUpdate=true;
 PT.mat.uniforms.sc.value=GL.h*.95;
}

/* ---- camera + frame ---- */
function updateCamera(px,pz,dt){
 const z=GL.zoom,tx=px,tz=pz;
 GL.cx=GL.cx==null?tx:GL.cx+(tx-GL.cx)*Math.min(1,dt*7);GL.cz=GL.cz==null?tz:GL.cz+(tz-GL.cz)*Math.min(1,dt*7);
 const sh=GL.shake;GL.shake=Math.max(0,GL.shake-dt*2.2);const ox=(Math.random()-.5)*sh*.5,oz=(Math.random()-.5)*sh*.5;
 const gy=gH(px,pz);GL.cy=GL.cy==null?gy:GL.cy+(gy-GL.cy)*Math.min(1,dt*3);
 GL.cam.position.set(GL.cx+ox,17*z+GL.cy,GL.cz+13*z+oz);GL.cam.lookAt(GL.cx+ox,GL.cy,GL.cz+oz);
 GL.lamp.position.set(px,3.2,pz);
 // fog is measured from the camera, so it must retreat as the camera pulls back or a zoomed-out view drowns in murk
 const zk=Math.max(.9,z/1.22),fg=GL.scene.fog;if(fg&&GL.fogBase){fg.near=GL.fogBase[0]*zk;fg.far=GL.fogBase[1]*zk}
 GL.lamp.distance=17*(1+.6*(zk-1));
}
function renderFrame(dt){
 GL.t+=dt;const R=GL.ren,u=GL.finalMat.uniforms;
 if(GL.torches)for(const s of GL.torches){const k=1+.12*Math.sin(GL.t*9+s.userData.ph);s.scale.set(2.2*k,2.2*k,1)}
 if(GL.hazMat){const k=.85+.15*Math.sin(GL.t*3);GL.hazMat.color.setScalar(k)}
 if(GL.rays)for(const r of GL.rays)r.material.opacity=r.userData.base*(.65+.35*Math.sin(GL.t*.55+r.userData.ph));
 R.setRenderTarget(GL.rtS);R.render(GL.scene,GL.cam);
 GL.quad.material=GL.blurMat;const bu=GL.blurMat.uniforms,px=1/(GL.w>>2),py=1/(GL.h>>2);
 bu.tex.value=GL.rtS.texture;bu.dir.value.set(px,0);bu.thr.value=.72;R.setRenderTarget(GL.rtA);R.render(GL.postScene,GL.postCam);
 bu.tex.value=GL.rtA.texture;bu.dir.value.set(0,py);bu.thr.value=0;R.setRenderTarget(GL.rtB);R.render(GL.postScene,GL.postCam);
 bu.tex.value=GL.rtB.texture;bu.dir.value.set(px*1.5,0);R.setRenderTarget(GL.rtA);R.render(GL.postScene,GL.postCam);
 bu.tex.value=GL.rtA.texture;bu.dir.value.set(0,py*1.5);R.setRenderTarget(GL.rtB);R.render(GL.postScene,GL.postCam);
 GL.quad.material=GL.finalMat;u.tScene.value=GL.rtS.texture;u.tBloom.value=GL.rtB.texture;u.time.value=GL.t;u.flash.value=GL.flash;u.dim.value=GL.dim;u.blur.value=GL.blur;u.dither.value=GL.dither;
 GL.flash=Math.max(0,GL.flash-dt*2.5);
 R.setRenderTarget(null);R.render(GL.postScene,GL.postCam);
}
