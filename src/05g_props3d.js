'use strict';
/* ===== 3D props: the dungeon door, stairwells, trees, rocks and reeds =====
   Same approach as the buildings: primitives merged per material, with dark ink lines. Origin = centre on the ground, +z faces the camera. */
const cBox=(w,h,d)=>{const g=gBox(w,h,d);g.translate(0,-h/2,0);return g}; // centred box that keeps the stone UVs
function archRing(m,R,Hp,th,depth,n,z,mats,runes){
 const Rm=R+th/2;
 for(let i=0;i<n;i++){const a=Math.PI*(i+.5)/n,tw=2*Rm*Math.sin(Math.PI/(2*n))*1.03;
  m.add(cBox(tw,th,depth),mats[i%mats.length],Rm*Math.cos(a),Hp+Rm*Math.sin(a),z,{rz:a-Math.PI/2});
  if(runes&&i%2===0&&i!==(n-1)/2)m.add(new THREE.BoxGeometry(.07,.2,.02),runes,Rm*Math.cos(a),Hp+Rm*Math.sin(a),z+depth/2+.011,{rz:a-Math.PI/2,noEdge:1})}
}
function addTorch(m,x,y,z,col){ // wall torch: handle, iron cup, flame
 m.add(gBox(.07,.5,.07),M3('beam',WOODD),x,y,z);m.add(gCyl(.11,.07,.1,6),M3('flat','#2a2a34'),x,y+.5,z);
 m.add(GSPH,M3('glow',col||'#ffb050'),x,y+.68,z,{sx:.1,sy:.17,sz:.1,noEdge:1});m.torches.push([x,y+.72,z]);
}
/* ---- the dungeon door: a carved stone gate set into the hillside ---- */
function doorModel(){
 const m=new MB();m.torches=[];
 const R=1.15,Hp=1.85,TH=.62;
 const A=M3('stone','#8a8898'),B=M3('stone','#a2a0b2'),D=M3('stone','#6c6a7c'),DD=M3('stone','#52506a'),IR=M3('flat','#2a2a34'),VOID=M3('flat','#05030a'),
  PL=M3('plank','#6a4426'),GL1=M3('glow','#a87aff');
 // the hill the door is cut into
 m.add(gBox(10.8,5.0,1.5),DD,0,0,-.95,{ea:60});m.add(gBox(7.4,6.0,1.3),DD,0,0,-1.5,{ea:60});
 for(const s of[-1,1]){
  m.add(gBox(3.7,3.6,1.1),D,s*3.55,0,-.1);m.add(gBox(3.95,.24,1.3),B,s*3.55,3.6,-.1);
  for(let i=0;i<4;i++)m.add(gBox(.55,.4,.9),A,s*(2.15+i*.98),3.84,-.1);
  m.add(gBox(.55,3.9,1.3),B,s*5.3,0,-.1);
  // pillars with a plinth and capital
  m.add(gBox(.66,Hp,1.05),A,s*(R+.33),0,.05);m.add(gBox(.88,.3,1.22),B,s*(R+.33),0,.05);m.add(gBox(.88,.2,1.22),B,s*(R+.33),Hp-.2,.05);
 }
 archRing(m,R,Hp,TH,1.05,11,.05,[A,B],GL1);
 m.add(gBox(4.7,1.0,1.05),A,0,3.5,.05);m.add(gBox(5.0,.2,1.2),B,0,4.5,.05);
 for(let i=0;i<5;i++)m.add(gBox(.5,.34,.9),A,(i-2)*.92,4.7,.05);
 // skull keystone
 m.add(GSPH,M3('flat','#e8e0c8'),0,3.36,.66,{sx:.27,sy:.31,sz:.23,noEdge:1});m.add(gBox(.24,.13,.16),M3('flat','#d8d0b8'),0,2.97,.62,{noEdge:1});
 for(const s of[-1,1])m.add(GSPH,M3('flat','#0a0610'),s*.1,3.4,.86,{sx:.065,sy:.075,sz:.05,noEdge:1});
 m.add(gBox(.05,.1,.04),M3('flat','#1a1218'),0,3.28,.87,{noEdge:1});
 // dark doorway with a glowing arch behind the leaves
 m.add(gBox(2*R-.04,Hp+.02,.1),VOID,0,0,-.32,{noEdge:1});
 m.add(new THREE.CircleGeometry(R-.02,22,0,Math.PI),M3('glow','#2c1654'),0,Hp,-.3,{noEdge:1});
 m.add(new THREE.CircleGeometry(.78,18,0,Math.PI),M3('glow','#6a3ad0'),0,Hp,-.28,{noEdge:1});
 m.add(gBox(.34,Hp,.04),GL1,0,0,-.29,{noEdge:1});
 // two heavy iron-banded leaves, swung part-way open
 for(const s of[-1,1]){
  const ang=.78,L=R-.02,hx=s*R,z0=.02,ca=Math.cos(s*ang),sa=Math.sin(s*ang);
  const P=(lx,ly,lz)=>[hx+lx*ca+lz*sa,ly,z0-lx*sa+lz*ca];
  const part=(geo,mat,lx,ly,lz,o)=>{const p=P(lx,ly,lz);m.add(geo,mat,p[0],p[1],p[2],Object.assign({ry:s*ang},o||{}))};
  const cx=-s*L/2;
  part(gBox(L,Hp+.12,.16),PL,cx,0,0);
  for(const y of[.3,.9,1.5]){part(gBox(L-.04,.15,.05),IR,cx,y,.1,{noEdge:1});part(gBox(L-.04,.15,.05),IR,cx,y,-.1,{noEdge:1})}
  for(let i=0;i<5;i++)part(GSPH,M3('flat','#9a9aa8'),cx+(i-2)*.18,.9,.14,{sx:.032,sy:.032,sz:.032,noEdge:1});
  part(new THREE.TorusGeometry(.11,.026,6,12),IR,-s*L*.8,1.0,.13,{noEdge:1});
 }
 // torches, braziers, banners
 for(const s of[-1,1]){
  addTorch(m,s*(R+.33),1.85,.75);
  m.add(gCyl(.05,.09,.75,6),IR,s*2.9,0,1.5);m.add(gCyl(.34,.16,.22,9),IR,s*2.9,.75,1.5);
  m.add(GSPH,M3('glow','#ff7a30'),s*2.9,.99,1.5,{sx:.27,sy:.07,sz:.27,noEdge:1});m.add(GSPH,M3('glow','#ffc060'),s*2.9,1.16,1.5,{sx:.12,sy:.2,sz:.12,noEdge:1});m.torches.push([s*2.9,1.2,1.5]);
  m.add(gBox(.78,.05,.05),M3('beam',WOODD),s*2.75,3.05,.56,{noEdge:1});
  m.add(gBox(.6,1.35,.03),M3('flat','#5a2a7a',true),s*2.75,1.68,.55,{noEdge:1});m.add(gBox(.6,.07,.04),M3('flat','#e8c050'),s*2.75,1.68,.56,{noEdge:1});
  m.add(GSPH,M3('glow','#e8c050'),s*2.75,2.4,.58,{sx:.1,sy:.1,sz:.03,noEdge:1});
  m.add(GDOD,DD,s*4.7,.12,1.3,{sx:.36,sy:.22,sz:.3,ry:.5});m.add(GDOD,D,s*4.2,.1,1.75,{sx:.26,sy:.16,sz:.24,ry:1.2});
 }
 // stone apron in front
 m.add(gBox(5.8,.08,2.0),B,0,0,1.45);m.add(gBox(3.4,.08,.7),A,0,.08,.95);
 const g=m.build(10.8,2.6);g.userData.fx={torches:m.torches};g.userData.kind='door';return g;
}
/* ---- a stairwell: stone gateway with steps running into the dark ---- */
function stairsModel(up){
 const m=new MB();m.torches=[];
 const R=1.0,Hp=1.75,TH=.5;
 const A=M3('stone','#8a8898'),B=M3('stone','#a6a4b6'),D=M3('stone','#6c6a7c'),DD=M3('stone','#52506a'),IR=M3('flat','#2a2a34'),VOID=M3('flat','#05030a'),
  RN=M3('glow',up?'#7affd0':'#b080ff');
 m.add(gBox(4.0,3.5,.9),DD,0,0,-1.8,{ea:60});
 for(const s of[-1,1]){
  m.add(gBox(.62,.5,3.5),D,s*1.31,0,.0);m.add(gBox(.7,.1,3.6),B,s*1.31,.5,.0);
  m.add(gBox(.6,Hp,.9),A,s*(R+.3),0,-1.2);m.add(gBox(.8,.2,1.05),B,s*(R+.3),Hp-.2,-1.2);
 }
 archRing(m,R,Hp,TH,.9,9,-1.2,[A,B],RN);
 m.add(gBox(3.5,.7,1.0),A,0,Hp+R+TH-.1,-1.2);m.add(gBox(3.8,.14,1.1),B,0,Hp+R+TH+.6,-1.2);
 m.add(gBox(2*R,Hp+R,.1),VOID,0,0,-1.28,{noEdge:1});
 // the steps
 const n=6,dz=.42;
 for(let i=0;i<n;i++){const h=up?.1+.06*i:.4-.06*i;m.add(gBox(2*R,h,dz-.01),i%2?B:A,0,0,1.2-dz*i)}
 m.add(gBox(3.6,.06,1.2),B,0,0,2.0);
 for(const s of[-1,1])addTorch(m,s*(R+.3),1.05,-.66,up?'#7affd0':'#ffb050');
 const g=m.build(3.8,4.4);
 const veil=new THREE.Mesh(new THREE.PlaneGeometry(2*R-.1,Hp+R),new THREE.MeshBasicMaterial({color:up?0x7affd0:0xa070ff,transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
 veil.position.set(0,(Hp+R)/2,-1.05);g.add(veil);
 g.userData.fx={torches:m.torches,veil,up};g.userData.kind='stairs';return g;
}
function stairsFx(g,dt,t){
 const fx=g.userData.fx;if(!fx)return;
 const sc=g.scale.x,ry=g.rotation.y,co=Math.cos(ry),si=Math.sin(ry),W=(x,z)=>[g.position.x+(x*co+z*si)*sc,g.position.z+(-x*si+z*co)*sc];
 if(fx.veil)fx.veil.material.opacity=.34+.1*Math.sin(t*2.3)+.04*Math.sin(t*7.1);
 for(const p of fx.torches)if(Math.random()<dt*14){const w=W(p[0],p[2]);emit(w[0]+(Math.random()-.5)*.06,g.position.y+p[1]*sc,w[1],(Math.random()-.5)*.3,.8+Math.random()*.5,(Math.random()-.5)*.3,.5+Math.random()*.3,.2,fx.up?'#9fffe0':'#ffb050',0,.85)}
 if(fx.veil&&Math.random()<dt*7){const w=W((Math.random()-.5)*1.4,-.9);emit(w[0],g.position.y+.2*sc,w[1],0,.5+Math.random()*.4,.1,1.5,.4*sc,fx.up?'#9fffe0':'#b090ff',0,.35)}
}
function doorFx(g,dt,t){
 const fx=g.userData.fx;if(!fx)return;const sc=g.scale.x;
 for(const p of fx.torches)if(Math.random()<dt*14)emit(g.position.x+p[0]*sc+(Math.random()-.5)*.08,g.position.y+p[1]*sc,g.position.z+p[2]*sc,(Math.random()-.5)*.3,.8+Math.random()*.5,(Math.random()-.5)*.3,.5+Math.random()*.3,.22,'#ffb050',0,.85);
 if(Math.random()<dt*8)emit(g.position.x+(Math.random()-.5)*1.4*sc,g.position.y+.1,g.position.z+.5*sc,(Math.random()-.5)*.1,.45+Math.random()*.4,.35,1.8,.55*sc,'#a080ff',0,.32);
}
/* ---- trees, rocks, bushes and reeds: low-poly, merged into one painted mesh ---- */
const NU={uT:{value:0}};
const N_ICO1=new THREE.IcosahedronGeometry(1,1).toNonIndexed(),N_ICO0=new THREE.IcosahedronGeometry(1,0).toNonIndexed();
const N_CYL=new THREE.CylinderGeometry(.7,1,1,6,1).toNonIndexed(),N_CYLS=new THREE.CylinderGeometry(1,1,1,6,1).toNonIndexed(),N_CONE=new THREE.ConeGeometry(1,1,7).toNonIndexed();
const swayVS=sh=>{sh.uniforms.uT=NU.uT;
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aH;uniform float uT;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=sin(uT*1.3+position.x*.7+position.z*.5)*.024*aH;transformed.z+=cos(uT*1.1+position.z*.6+position.x*.4)*.017*aH;')};
let NMAT=null,NINK=null,NSHD=null;
function natMats(){
 if(NMAT)return;
 NMAT=new THREE.MeshLambertMaterial({vertexColors:true});NMAT.onBeforeCompile=swayVS;NMAT.customProgramCacheKey=()=>'natL';NMAT.shared=true;
 NINK=new THREE.MeshBasicMaterial({color:0x1c1410,side:THREE.BackSide});NINK.onBeforeCompile=swayVS;NINK.customProgramCacheKey=()=>'natI';NINK.shared=true;
 NSHD=new THREE.MeshBasicMaterial({map:fxTex('glow'),color:0x000000,transparent:true,opacity:.4,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});NSHD.shared=true;
}
const GREENS=[['#4c8a3c','#78b04c'],['#58963c','#86bc50'],['#3e7a3a','#64a048'],['#c27a2a','#e6aa44'],['#6a9a3a','#a6c050']];
const PINES=[['#2c6444','#4c8c58'],['#2a5a40','#46805a'],['#34703a','#5a9a50']];
function natBuild(items,hAt){
 natMats();
 const P=[],Nn=[],C=[],H=[],IP=[],SP=[],SU=[];
 const c0=new THREE.Color(),c1=new THREE.Color(),cc=new THREE.Color(),cm=new THREE.Color();
 const jit=(x,y,z)=>{const n=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-Math.floor(n)-.5};
 function put(geo,sx,sy,sz,ry,px,py,pz,hex1,hex2,o){
  o=o||{};const pos=geo.attributes.position.array,n=pos.length/3,co=Math.cos(ry),si=Math.sin(ry),j=o.j||0,ink=o.ink==null?.07:o.ink,
   rr=o.rr||Math.max(sx,sz),hh=o.hh||sy,by=o.by,top=o.top,sway=o.sway;
  const V=new Float32Array(n*3);
  for(let i=0;i<n;i++){let x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];if(j){const f=1+j*jit(x,y,z)*2;x*=f;y*=f;z*=f}
   const X=x*sx,Y=y*sy,Z=z*sz;V[i*3]=px+X*co+Z*si;V[i*3+1]=py+Y;V[i*3+2]=pz-X*si+Z*co}
  c0.set(hex1);c1.set(hex2||hex1);
  for(let t=0;t<n;t+=3){
   const a=t*3,b=a+3,c=a+6;
   const ux=V[b]-V[a],uy=V[b+1]-V[a+1],uz=V[b+2]-V[a+2],vx=V[c]-V[a],vy=V[c+1]-V[a+1],vz=V[c+2]-V[a+2];
   let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
   const cy=(V[a+1]+V[b+1]+V[c+1])/3,fr=top>by?Math.max(0,Math.min(1,(cy-by)/(top-by))):.5;
   cc.copy(c0).lerp(c1,Math.max(0,Math.min(1,fr*(o.grad==null?1:o.grad)+(jit(V[a],V[a+1],V[a+2]))*.5)));
   let sh=(o.flat?1:.74+.4*fr)*(.93+.14*(jit(V[a]*3.1,V[a+1]*2.7,V[a+2]*3.3)+.5));
   if(o.moss&&ny>.5)cc.lerp(cm.set(o.moss),Math.min(1,(ny-.5)*2.2));
   for(let q=0;q<3;q++){const k=a+q*3;P.push(V[k],V[k+1],V[k+2]);Nn.push(nx,ny,nz);C.push(cc.r*sh,cc.g*sh,cc.b*sh);H.push(sway?Math.max(0,V[k+1]-by):0);
    IP.push(px+(V[k]-px)*(1+ink/rr),py+(V[k+1]-py)*(1+ink/hh),pz+(V[k+2]-pz)*(1+ink/rr))}
  }
 }
 function shadow(x,y,z,r){SP.push(x-r,y+.03,z-r,x+r,y+.03,z-r,x+r,y+.03,z+r,x-r,y+.03,z-r,x+r,y+.03,z+r,x-r,y+.03,z+r);SU.push(0,0,1,0,1,1,0,0,1,1,0,1)}
 for(const it of items){
  const rn=mulberry(hashStr(Math.round(it.x*10)+','+Math.round(it.y*10)+it.k)),s=it.s||1,x=it.x,z=it.y,by=it.h?hAt(x,z):0,rot=rn()*6.283;
  const O={by,sway:1};
  if(it.k==='tree'){
   const pal=GREENS[(it.v|0)%GREENS.length],H1=4.1*s;O.top=by+H1;
   put(N_CYL,.17*s,1.8*s,.17*s,rot,x,by+.9*s,z,'#6a4a2e','#8a6a44',Object.assign({},O,{rr:.2*s,hh:.9*s,ink:.06}));
   const bl=(dx,dy,dz,r,sy2)=>{put(N_ICO1,r*s,r*s*sy2,r*s,rn()*6,x+dx*s,by+dy*s,z+dz*s,pal[0],pal[1],Object.assign({},O,{j:.17,rr:r*s,hh:r*s*sy2,ink:.08}))};
   bl(0,2.45,0,1.3,.95);
   for(let q=0;q<3;q++){const a=rot+q*2.1+rn()*.5;bl(Math.cos(a)*.82,2.0+rn()*.5,Math.sin(a)*.82,.88,.9)}
   bl(.1,3.25,-.05,.85,.9);
   shadow(x,by,z,1.7*s);
  }else if(it.k==='pine'){
   const pal=PINES[(it.v|0)%PINES.length],H1=4.5*s;O.top=by+H1;
   put(N_CYL,.16*s,1.3*s,.16*s,rot,x,by+.65*s,z,'#5a3e28','#7a5a3a',Object.assign({},O,{rr:.18*s,hh:.65*s,ink:.06}));
   [[1.3,1.45,.7],[1.05,1.35,1.5],[.82,1.22,2.3],[.56,1.1,3.15]].forEach(([r,h,yb])=>put(N_CONE,r*s,h*s,r*s,rn()*6,x,by+(yb+h/2)*s,z,pal[0],pal[1],Object.assign({},O,{rr:r*s,hh:h*s/2,ink:.07,j:.05,grad:.9})));
   shadow(x,by,z,1.55*s);
  }else if(it.k==='bush'){
   const pal=GREENS[(it.v|0)%GREENS.length];O.top=by+.9*s;
   for(let q=0;q<3;q++){const a=rot+q*2.2;put(N_ICO1,.55*s,.45*s,.55*s,rn()*6,x+Math.cos(a)*.38*s,by+.32*s,z+Math.sin(a)*.38*s,pal[0],pal[1],Object.assign({},O,{j:.15,rr:.55*s,hh:.45*s,ink:.05}))}
   if(it.v%3===0)for(let q=0;q<4;q++){const a=rn()*6.28;put(N_ICO0,.06*s,.06*s,.06*s,0,x+Math.cos(a)*.6*s,by+.35*s+rn()*.3*s,z+Math.sin(a)*.6*s,'#d84a5a','#e8707a',{by,top:by+1,ink:.02,flat:1})}
   shadow(x,by,z,.9*s);
  }else if(it.k==='rock'){
   O.top=by+1.1*s;O.sway=0;const g1=['#8a8d86','#9a9a96'],g2=['#7a7e80','#8c9096'];const pal=(it.v|0)%2?g1:g2;
   put(N_ICO1,1.05*s,.78*s,.9*s,rot,x,by+.32*s,z,pal[0],pal[1],Object.assign({},O,{j:.3,rr:1.0*s,hh:.78*s,ink:.06,moss:'#6f8f4a',grad:.8}));
   put(N_ICO1,.55*s,.42*s,.5*s,rot+1,x+.95*s,by+.16*s,z+.3*s,pal[0],pal[1],Object.assign({},O,{j:.3,rr:.5*s,hh:.42*s,ink:.05,moss:'#6f8f4a'}));
   if(it.v%3===1)put(N_ICO1,.4*s,.3*s,.38*s,rot+2,x-.85*s,by+.12*s,z+.5*s,pal[0],pal[1],Object.assign({},O,{j:.3,rr:.4*s,hh:.3*s,ink:.05,moss:'#6f8f4a'}));
   shadow(x,by,z,1.5*s);
  }else if(it.k==='reed'){
   O.top=by+1.4*s;
   for(let q=0;q<5;q++){const a=rn()*6.28,d=rn()*.35*s,hgt=(.9+rn()*.6)*s;put(N_CONE,.05*s,hgt,.05*s,0,x+Math.cos(a)*d,by+hgt/2,z+Math.sin(a)*d,'#5a7a30','#8aa850',Object.assign({},O,{rr:.06*s,hh:hgt/2,ink:.02,j:0}));
    if(q<2)put(N_CYLS,.045*s,.32*s,.045*s,0,x+Math.cos(a)*d,by+hgt*.78,z+Math.sin(a)*d,'#6a4426','#7a5430',Object.assign({},O,{rr:.05*s,hh:.16*s,ink:.015}))}
  }else if(it.k==='stump'){
   O.sway=0;O.top=by+.5*s;put(N_CYLS,.34*s,.45*s,.34*s,rot,x,by+.22*s,z,'#6a4a2e','#8a6a44',Object.assign({},O,{rr:.34*s,hh:.22*s,ink:.04}));
  }
 }
 const mk=(arr,ex)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));return g};
 const grp=new THREE.Group(),gm=mk(P);gm.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));gm.setAttribute('color',new THREE.Float32BufferAttribute(C,3));gm.setAttribute('aH',new THREE.Float32BufferAttribute(H,1));
 const main=new THREE.Mesh(gm,NMAT);main.frustumCulled=false;grp.add(main);
 const gi=mk(IP);gi.setAttribute('aH',new THREE.Float32BufferAttribute(H,1));const ink=new THREE.Mesh(gi,NINK);ink.frustumCulled=false;grp.add(ink);
 const gs=mk(SP);gs.setAttribute('uv',new THREE.Float32BufferAttribute(SU,2));const shd=new THREE.Mesh(gs,NSHD);shd.frustumCulled=false;shd.renderOrder=-1;grp.add(shd);
 grp.userData.tris=P.length/9;return grp;
}
function natDispose(grp){grp.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
