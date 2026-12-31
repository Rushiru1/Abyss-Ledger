'use strict';
/* ===== 3D camp buildings =====
   A small kit of textured primitives (boxes, gable roofs, cones, cylinders) merged per material, with dark ink edge
   lines so they sit in the same painted, outlined look as the sprites. Origin = footprint centre on the ground, +z faces the camera. */
const SURFT={};
function surfTex(kind){
 if(SURFT[kind])return SURFT[kind];
 const S=64,cv=C2(S,S),g=cv.getContext('2d'),rn=rr(hashStr('s3'+kind));
 const fill=c=>{g.fillStyle=c;g.fillRect(0,0,S,S)};
 const grey=v=>`rgb(${v|0},${v|0},${v|0})`;
 if(kind==='plank'||kind==='beam'){fill('#d4d4d4');const bw=kind==='beam'?8:16;for(let x=0;x<S;x+=bw){g.fillStyle=grey(188+rn()*58);g.fillRect(x,0,bw,S);g.strokeStyle='rgba(24,24,24,.6)';g.lineWidth=1.6;g.beginPath();g.moveTo(x+.8,0);g.lineTo(x+.8,S);g.stroke();
   g.strokeStyle='rgba(70,70,70,.28)';g.lineWidth=1;for(let k=0;k<3;k++){const gx=x+2+rn()*(bw-4);g.beginPath();g.moveTo(gx,0);g.lineTo(gx+(rn()-.5)*2,S);g.stroke()}
   if(rn()<.5){g.fillStyle='rgba(30,30,30,.5)';g.beginPath();g.ellipse(x+bw/2,8+rn()*48,1.6,2.4,0,0,6.2832);g.fill()}}}
 else if(kind==='plaster'){fill('#ececec');for(let i=0;i<70;i++){g.fillStyle=`rgba(${rn()<.5?'120,110,90':'255,255,255'},${.05+rn()*.1})`;const w=4+rn()*14;g.beginPath();g.ellipse(rn()*S,rn()*S,w,w*.5,rn()*3,0,6.2832);g.fill()}
   g.strokeStyle='rgba(90,80,60,.25)';g.lineWidth=1;for(let i=0;i<5;i++){g.beginPath();g.moveTo(rn()*S,rn()*S);g.lineTo(rn()*S,rn()*S);g.stroke()}}
 else if(kind==='stone'){fill('#a8a8a8');let row=0;for(let y=0;y<S;y+=16,row++){for(let x=(row%2?-16:0);x<S;x+=32){g.fillStyle=grey(170+rn()*70);g.fillRect(x+1,y+1,30,14);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+1,y+1,30,3);g.fillStyle='rgba(0,0,0,.14)';g.fillRect(x+1,y+12,30,3)}}
   g.strokeStyle='rgba(20,20,26,.7)';g.lineWidth=1.8;row=0;for(let y=0;y<=S;y+=16,row++){g.beginPath();g.moveTo(0,y);g.lineTo(S,y);g.stroke();if(y<S)for(let x=(row%2?16:0);x<=S;x+=32){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+16);g.stroke()}}}
 else if(kind==='tile'){fill('#cfcfcf');let row=0;for(let y=0;y<S;y+=16,row++){for(let x=(row%2?-8:0);x<S;x+=16){g.fillStyle=grey(175+rn()*70);g.beginPath();g.moveTo(x,y);g.lineTo(x+16,y);g.lineTo(x+16,y+11);g.arc(x+8,y+11,8,0,Math.PI);g.lineTo(x,y);g.fill();g.strokeStyle='rgba(30,16,12,.6)';g.lineWidth=1.2;g.stroke()}}}
 else if(kind==='slate'){fill('#a0a0a0');let row=0;for(let y=0;y<S;y+=11,row++){for(let x=(row%2?-10:0);x<S;x+=20){g.fillStyle=grey(150+rn()*80);g.fillRect(x+1,y+1,18,9);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+1,y+1,18,2)}}
   g.strokeStyle='rgba(16,16,24,.6)';g.lineWidth=1.3;row=0;for(let y=0;y<=S;y+=11,row++){g.beginPath();g.moveTo(0,y);g.lineTo(S,y);g.stroke()}}
 else if(kind==='thatch'){fill('#c4c4c4');for(let i=0;i<340;i++){g.strokeStyle=`rgba(${rn()<.5?'40,30,10':'255,250,200'},${.22+rn()*.3})`;g.lineWidth=1;const x=rn()*S,y=rn()*S;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rn()-.5)*3,y+5+rn()*8);g.stroke()}
   g.strokeStyle='rgba(30,20,5,.45)';g.lineWidth=1.4;for(let y=10;y<S;y+=14){g.beginPath();g.moveTo(0,y);for(let x=0;x<=S;x+=8)g.lineTo(x,y+(x/8%2?2:0));g.stroke()}}
 else if(kind==='dirt'){fill('#bcbcbc');for(let i=0;i<90;i++){g.fillStyle=grey(140+rn()*110);const w=2+rn()*7;g.beginPath();g.ellipse(rn()*S,rn()*S,w,w*.7,rn()*3,0,6.2832);g.fill()}}
 else fill('#cccccc');
 g.save();g.globalAlpha=.1;g.fillStyle=brushPat(g);g.fillRect(0,0,S,S);g.restore();
 const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.shared=true;
 return SURFT[kind]=t;
}
const MAT3={};
function M3(kind,color,dbl){
 const key=kind+'|'+color+(dbl?'|d':'');if(MAT3[key])return MAT3[key];
 let m;
 if(kind==='glow')m=new THREE.MeshBasicMaterial({color});
 else if(kind==='water')m=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.88});
 else if(kind==='flat')m=new THREE.MeshLambertMaterial({color,side:dbl?THREE.DoubleSide:THREE.FrontSide});
 else if(kind.indexOf('stripe')===0){const [,a,b]=kind.split(':'),cv=C2(64,16),g=cv.getContext('2d');for(let i=0;i<8;i++){g.fillStyle=i%2?b:a;g.fillRect(i*8,0,8,16)}
  g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,12,64,4);g.save();g.globalAlpha=.1;g.fillStyle=brushPat(g);g.fillRect(0,0,64,16);g.restore();
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;t.shared=true;m=new THREE.MeshLambertMaterial({map:t,color:0xffffff,side:THREE.DoubleSide})}
 else m=new THREE.MeshLambertMaterial({map:surfTex(kind),color,side:dbl?THREE.DoubleSide:THREE.FrontSide});
 m.shared=true;m.userData.noEdge=(kind==='glow'||kind==='water');
 if(m.isMeshLambertMaterial){m.polygonOffset=true;m.polygonOffsetFactor=1;m.polygonOffsetUnits=1}
 return MAT3[key]=m;
}
/* ---- geometry (all sit on y=0) ---- */
function gBox(w,h,d,k){k=k||1.2;const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
 for(let f=0;f<6;f++)for(let i=0;i<4;i++){const j=f*4+i;uv.setXY(j,uv.getX(j)*dims[f][0]*k,uv.getY(j)*dims[f][1]*k)}g.translate(0,h/2,0);return g}
function gGable(w,d,h,ov,k){ // ridge along X, slopes face +z and -z
 k=k||1.4;ov=ov==null?.08:ov;const hx=w/2+ov*.6,zf=d/2+ov,sl=Math.hypot(zf,h),P=[],U=[];
 const tri=(a,b,c,ua,ub,uc)=>{P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);U.push(ua[0],ua[1],ub[0],ub[1],uc[0],uc[1])};
 const W2=2*hx*k,S2=sl*k;
 tri([-hx,0,zf],[hx,0,zf],[hx,h,0],[0,0],[W2,0],[W2,S2]);tri([-hx,0,zf],[hx,h,0],[-hx,h,0],[0,0],[W2,S2],[0,S2]);
 tri([hx,0,-zf],[-hx,0,-zf],[-hx,h,0],[0,0],[W2,0],[W2,S2]);tri([hx,0,-zf],[-hx,h,0],[hx,h,0],[0,0],[W2,S2],[0,S2]);
 tri([hx,0,zf],[hx,0,-zf],[hx,h,0],[0,0],[2*zf*k,0],[zf*k,h*k]);tri([-hx,0,-zf],[-hx,0,zf],[-hx,h,0],[0,0],[2*zf*k,0],[zf*k,h*k]);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();return g;
}
function gPyr(w,d,h,k){
 k=k||1.4;const a=[-w/2,0,d/2],b=[w/2,0,d/2],c=[w/2,0,-d/2],e=[-w/2,0,-d/2],t=[0,h,0],P=[],U=[];
 const tri=(p,q,r)=>{P.push(...p,...q,...r);U.push(0,0,w*k,0,w*k/2,h*k)};tri(a,b,t);tri(b,c,t);tri(c,e,t);tri(e,a,t);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();return g}
function gCyl(rt,rb,h,seg,open,t0,tl){const g=new THREE.CylinderGeometry(rt,rb,h,seg||10,1,!!open,t0||0,tl||Math.PI*2);g.translate(0,h/2,0);return g}
function gCone(r,h,seg){const g=new THREE.ConeGeometry(r,h,seg||8);g.translate(0,h/2,0);return g}
const GSPH=new THREE.SphereGeometry(1,8,6),GDOD=new THREE.DodecahedronGeometry(1,0);
/* ---- the merger ---- */
const EDGE_MAT=new THREE.LineBasicMaterial({color:0x2a1a14,transparent:true,opacity:.82});EDGE_MAT.shared=true;
function MB(){this.p=new Map();this.e=[];this.smoke=[];this.tick=null;this.glow=null}
MB.prototype.add=function(geo,mat,x,y,z,o){
 o=o||{};const g=(geo.index?geo.toNonIndexed():geo).clone();
 const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0,'YXZ'));
 g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x||0,y||0,z||0),q,new THREE.Vector3(o.sx||1,o.sy||1,o.sz||1)));
 let P=this.p.get(mat.uuid);if(!P){P={mat,pos:[],nor:[],uv:[]};this.p.set(mat.uuid,P)}
 const a=g.attributes;for(let i=0;i<a.position.array.length;i++)P.pos.push(a.position.array[i]);for(let i=0;i<a.normal.array.length;i++)P.nor.push(a.normal.array[i]);
 if(a.uv)for(let i=0;i<a.uv.array.length;i++)P.uv.push(a.uv.array[i]);else for(let i=0;i<a.position.count*2;i++)P.uv.push(0);
 if(!o.noEdge&&!mat.userData.noEdge){const eg=new THREE.EdgesGeometry(g,o.ea||38),ea=eg.attributes.position.array;for(let i=0;i<ea.length;i++)this.e.push(ea[i]);eg.dispose()}
 g.dispose();return this;
};
MB.prototype.build=function(w,h){
 const grp=new THREE.Group();
 for(const P of this.p.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P.pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(P.uv,2));grp.add(new THREE.Mesh(g,P.mat))}
 if(this.e.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.e,3));const l=new THREE.LineSegments(g,EDGE_MAT);l.userData.edge=1;grp.add(l)}
 const sh=new THREE.Mesh(GEO.plane,new THREE.MeshBasicMaterial({map:fxTex('glow'),color:0x000000,transparent:true,opacity:.5,depthWrite:false}));sh.scale.set(w+1.1,1,h+.9);sh.position.y=.025;sh.userData.shadow=1;sh.renderOrder=-1;grp.add(sh);
 grp.userData.mb=this;return grp;
};
/* ---- shared bits ---- */
const WOOD='#8a6a44',WOODD='#5a3a22',PLASTER='#e6d6b0',STONEC='#9a98a6',TILE='#b8503a',THATCH='#c8a850',SLATE='#4e5a70';
function addDoor(m,x,z,w,h,col){m.add(gBox(w+.12,h+.08,.05),M3('beam',WOODD),x,0,z+.02);m.add(gBox(w,h,.07),M3('plank',col||'#7a4a26'),x,0,z+.04);m.add(new THREE.BoxGeometry(.05,.05,.05),M3('glow','#e8c060'),x+w*.3,h*.5,z+.09)}
function addWin(m,x,y,z,w,h,lit,side){const gm=M3('glow',lit?'#ffcf70':'#7f9fbf');
 if(side){m.add(gBox(.04,h+.1,w+.1),M3('beam',WOODD),x,y-.05,z,{noEdge:1});m.add(gBox(.05,h,w),gm,x+(x>0?.01:-.01),y,z,{noEdge:1})}
 else{m.add(gBox(w+.1,h+.1,.04),M3('beam',WOODD),x,y-.05,z);m.add(gBox(w,h,.05),gm,x,y,z+.012,{noEdge:1})}}
function addChimney(m,x,y,z,h,sm){m.add(gBox(.2,h,.2),M3('stone','#8a7a70'),x,y,z);m.add(gBox(.28,.07,.28),M3('stone','#6a5a52'),x,y+h,z);if(sm!==false)m.smoke.push([x,y+h+.1,z])}
function addCrate(m,x,z,s,y){m.add(gBox(s,s,s),M3('plank','#b08a50'),x,y||0,z)}
function addBarrel(m,x,z,r,h){m.add(gCyl(r,r*.9,h,9),M3('plank','#9a6a3a'),x,0,z);m.add(gCyl(r*1.03,r*1.03,.03,9),M3('flat','#3a2a20'),x,h*.28,z,{noEdge:1});m.add(gCyl(r*1.03,r*1.03,.03,9),M3('flat','#3a2a20'),x,h*.7,z,{noEdge:1})}
function addSack(m,x,z,r){m.add(GSPH,M3('flat','#d8c28a'),x,r*.8,z,{sx:r,sy:r*.9,sz:r,noEdge:1})}
function addFlag(m,x,y,z,h,col){m.add(gCyl(.02,.025,h,5),M3('flat','#4a3020'),x,y,z,{noEdge:1});m.add(gBox(.34,.2,.03),M3('flat',col,true),x+.19,y+h-.24,z,{noEdge:1})}
function addPost(m,x,z,h,r){m.add(gBox(r||.1,h,r||.1),M3('beam',WOODD),x,0,z)}
function addLog(m,x,y,z,len,r,col,ry){m.add(gCyl(r,r,len,7),M3('plank',col||'#a2703c'),x,y,z,{rz:Math.PI/2,ry:ry||0,noEdge:1});}
/* a house front: body box, gable roof, door, windows, optional beams / chimney / porch */
function houseModel(m,o){
 const w=o.w,d=o.d,wh=(o.wh||.62)*1.4,fl=o.floors||1,sb=o.base||0,H=wh*fl;
 if(sb)m.add(gBox(w+.06,sb,d+.06),M3('stone',STONEC),0,0,0);
 m.add(gBox(w,H,d),M3(o.wk||'plaster',o.wall||PLASTER),0,sb,0);
 if(o.beams){const bc=M3('beam',o.beams),t=.07;for(const sx of[-1,1])for(const sz of[-1,1])m.add(gBox(t,H,t),bc,sx*(w/2),sb,sz*(d/2),{noEdge:1});
  for(let f=0;f<=fl;f++)m.add(gBox(w+.04,t,d+.04),bc,0,sb+f*wh-t/2+(f===fl?0:0),0,{noEdge:1});
  m.add(gBox(t*.8,H,.03),bc,w*.22,sb,d/2+.012,{noEdge:1});m.add(gBox(t*.8,H,.03),bc,-w*.22,sb,d/2+.012,{noEdge:1})}
 const top=sb+H,rh=o.rh||w*.3;
 m.add(gGable(w,d,rh,o.ov==null?.12:o.ov),M3(o.rk||'tile',o.roof||TILE),0,top,0);
 const dx=w*(o.doorAt==null?0:o.doorAt),dw=o.dw||.3,dh=o.dh||.6;
 addDoor(m,dx,d/2,dw,dh,o.door);
 const nw=Math.max(1,Math.floor((w-dw-.2)/.5));
 for(let f=0;f<fl;f++)for(let k=0;k<nw;k++){const wx=-w/2+.2+(k+.5)*((w-.4)/nw);if(f===0&&Math.abs(wx-dx)<dw*.9)continue;addWin(m,wx,sb+f*wh+wh*.45,d/2,.2,.22,o.alwaysLit||((k+f)%2===0),false)}
 for(const sx of[-1,1])for(let f=0;f<fl;f++)addWin(m,sx*(w/2),sb+f*wh+wh*.45,0,.2,.22,(f%2===0),true);
 if(o.chim)addChimney(m,w*.28,top+rh*.2,-d*.18,rh*.8+.1);
 if(o.porch){m.add(gGable(dw+.5,.45,.18,.04),M3('tile',o.roof||TILE),dx,.6,d/2+.28);addPost(m,dx-dw/2-.15,d/2+.45,.6,.07);addPost(m,dx+dw/2+.15,d/2+.45,.6,.07)}
 if(o.balcony){m.add(gBox(dw+.7,.05,.4),M3('plank','#8a6a44'),dx,sb+wh,d/2+.2);for(let i=0;i<7;i++)m.add(gBox(.025,.16,.025),M3('beam',WOODD),dx-(dw+.6)/2+i*(dw+.6)/6,sb+wh+.05,d/2+.38,{noEdge:1})}
 if(o.sign){m.add(gBox(.36,.025,.025),M3('beam',WOODD),-w/2-.18,sb+wh*.85,d/2);m.add(gBox(.22,.2,.04),M3('plank','#c89a5a'),-w/2-.3,sb+wh*.85-.2,d/2);m.add(new THREE.BoxGeometry(.1,.1,.05),M3('glow',o.sign==='mug'?'#f2c24a':o.sign==='anvil'?'#aab':'#e8c070'),-w/2-.3,sb+wh*.85-.05,d/2+.03,{noEdge:1})}
 if(o.tower){const tw=.62,th=o.towerH||(H+rh+.7),tx=w/2-tw*.25;m.add(gBox(tw,th,tw),M3('stone','#9a9aa8'),tx,0,-d/2+tw*.3);m.add(gPyr(tw+.14,tw+.14,tw*1.1),M3('slate',o.tower),tx,th,-d/2+tw*.3);addWin(m,tx,th*.7,-d/2+tw*.3+tw/2,.14,.2,true,false)}
 if(o.flag)addFlag(m,-w*.3,top+rh*.55,0,.6,o.flag);
 return top+rh;
}
/* ---- per building ---- */
const BM={
 tent(m,lv){
  if(lv===1){m.add(gGable(1.55,1.2,.95,.04,2),M3('flat','#d8c7a0',true),0,0,0,{ry:Math.PI/2,noEdge:1});m.add(gGable(1.55,1.2,.95,.04,2),M3('flat','#d8c7a0',true),0,0,0,{ry:Math.PI/2,sy:.001,noEdge:1});
   m.add(gPyr(.5,.1,.62),M3('flat','#241810'),0,0,.78);addFlag(m,0,.95,-.2,.5,'#c4553a');addPost(m,-.62,.55,.04,.02);
   for(const sx of[-1,1])m.add(gCyl(.015,.015,.5,4),M3('flat','#4a3020'),sx*.78,0,.7,{rz:sx*.5,noEdge:1})}
  else if(lv===2){m.add(gCyl(.92,.92,.36,10),M3('stripe:#c4553a:#e6d2a4','#fff'),0,0,0);m.add(gCone(1.02,1.1,10),M3('stripe:#c4553a:#e6d2a4','#fff'),0,.34,0);m.add(gBox(.42,.5,.05),M3('flat','#241810'),0,0,.92);addFlag(m,0,1.4,0,.5,'#f2c24a');addCrate(m,.95,.35,.28);addBarrel(m,-.95,.4,.15,.3)}
  else{m.add(gCyl(.98,.98,.5,12),M3('stripe:#3a5f9a:#e8d49a','#fff'),0,0,0);m.add(gCone(1.12,1.0,12),M3('stripe:#3a5f9a:#e8d49a','#fff'),0,.48,0);m.add(gCone(.34,.4,10),M3('stripe:#e8d49a:#3a5f9a','#fff'),0,1.3,0);m.add(gBox(.46,.6,.05),M3('flat','#241810'),0,0,.98);addFlag(m,0,1.62,0,.5,'#e8e8f2');
   m.add(GSPH,M3('glow','#ffd24a'),-.8,.7,.8,{sx:.07,sy:.07,sz:.07});addCrate(m,.95,.45,.3);addBarrel(m,-.95,.5,.15,.3);m.smoke.push([0,1.7,0])}
 },
 woodcamp(m,lv){
  for(const [x,z] of[[.1,-.35],[1.2,-.35],[.1,.45],[1.2,.45]])addPost(m,x,z,.9,.1);
  m.add(gGable(1.35,1.1,.32,.1),M3('plank','#8a6a3c'),.65,.9,.05);
  for(let i=0;i<4;i++)m.add(gBox(.9,.06,.35),M3('plank',i%2?'#d8b27a':'#c49a60'),.65,.05+i*.07,-.1);
  for(let r=0;r<3;r++)for(let k=0;k<3-r;k++)addLog(m,-.95+r*.0,.12+r*.2,.2-.0+k*0+(-.55+k*.3+r*.15),1.0,.1,k%2?'#a2703c':'#8a5a2c');
  m.add(gCyl(.2,.22,.3,8),M3('plank','#8a5a30'),-.1,0,.75);m.add(gBox(.04,.5,.04),M3('beam',WOODD),-.1,.3,.75,{rz:.4,noEdge:1});m.add(gBox(.2,.12,.03),M3('flat','#b8c0cc'),-.2,.72,.75,{noEdge:1});
  if(lv>=2){addBarrel(m,1.35,.7,.14,.3);addSack(m,1.1,.75,.14)}if(lv>=3)addFlag(m,.65,1.2,.05,.45,'#4a7a4a');
 },
 quarry(m,lv){
  for(const [x,z,s,sy] of[[-.5,-.6,.7,.8],[.4,-.7,.8,.9],[1.0,-.2,.5,.6],[-1.0,-.1,.5,.6],[.0,-.2,.55,.55]])m.add(GDOD,M3('stone','#b4b4c0'),x,s*.5,z,{sx:s,sy:s*sy,sz:s,ry:x*3,ea:55});
  for(let r=0;r<2;r++)for(let k=0;k<3-r;k++)m.add(gBox(.46,.26,.34),M3('stone','#d0d0dc'),-.7+k*.5+r*.25,r*.26,.8);
  addPost(m,1.1,.6,1.5,.08);m.add(gBox(.06,.06,1.0),M3('beam',WOODD),1.1,1.45,.1);m.add(gBox(.025,.7,.025),M3('flat','#7a6a50'),1.1,.78,-.35,{noEdge:1});m.add(gBox(.26,.2,.2),M3('stone','#c8c8d4'),1.1,.58,-.35);
  m.add(gBox(.05,.6,.05),M3('beam',WOODD),1.1,.8,.6,{rz:.85,sx:1,noEdge:1});
  if(lv>=2){m.add(gBox(.5,.2,.3),M3('plank','#7a5a3a'),.3,.14,1.0);for(const x of[-.15,.15])m.add(gCyl(.12,.12,.05,8),M3('flat','#2a2018'),.3+x,.12,1.16,{rx:Math.PI/2,noEdge:1})}
  if(lv>=3)addFlag(m,-1.1,0,.9,1.0,'#9a9aaa');
 },
 mine(m,lv){
  m.add(GDOD,M3('stone','#8a7a6a'),0,.7,-.35,{sx:1.3,sy:.9,sz:.95,ea:55});m.add(GDOD,M3('stone','#7a6a5c'),-.95,.4,-.2,{sx:.6,sy:.5,sz:.6,ea:55});m.add(GDOD,M3('stone','#7a6a5c'),.95,.4,-.15,{sx:.6,sy:.55,sz:.6,ea:55});
  m.add(gBox(.8,.75,.3),M3('flat','#0e0a10'),0,0,.35);m.add(new THREE.PlaneGeometry(.6,.6),M3('glow','#3a2410'),0,.4,.51,{noEdge:1});
  addPost(m,-.48,.5,.9,.1);addPost(m,.48,.5,.9,.1);m.add(gBox(1.2,.12,.14),M3('beam',WOODD),0,.88,.5);
  for(const x of[-.15,.15])m.add(gBox(.04,.03,1.0),M3('flat','#4a4a52'),x,.01,1.0,{noEdge:1});
  m.add(gBox(.4,.22,.3),M3('plank','#6a5a4a'),.15,.1,1.15);for(let i=0;i<4;i++)m.add(GSPH,M3('flat',i%2?'#e8a840':'#8ab0c0'),.03+i*.09,.34,1.15,{sx:.07,sy:.06,sz:.07,noEdge:1});
  m.add(GSPH,M3('glow','#ffd24a'),-.52,.85,.62,{sx:.06,sy:.06,sz:.06});if(lv>=2)addFlag(m,1.0,.65,.4,.7,'#4a6a9a');if(lv>=3)addCrate(m,-1.2,.9,.34);
 },
 farm(m,lv){
  const bx=-.35,bz=-1.4;m.add(gBox(1.7,1.2,1.0),M3('plank','#b04a3a'),bx,0,bz);m.add(gGable(1.7,1.0,.7,.1),M3('tile','#6a4a38'),bx,1.2,bz);addDoor(m,bx,bz+.5,.6,.85,'#e8d8b0');m.add(gBox(.6,.06,.06),M3('flat','#e8d8b0'),bx,.85,bz+.55,{noEdge:1});addWin(m,bx,1.45,bz+.45,.2,.2,true,false);
  addBarrel(m,bx+1.0,bz+.3,.15,.34);addSack(m,bx-.95,bz+.35,.16);
  const fx=2.05,fz0=-.95,fz1=1.95;for(let i=0;i<=8;i++){addPost(m,-fx+i*(2*fx/8),fz1,.34,.06)}m.add(gBox(2*fx,.04,.04),M3('beam',WOODD),0,.22,fz1,{noEdge:1});for(let i=0;i<=5;i++){addPost(m,-fx,fz0+i*((fz1-fz0)/5),.34,.06);addPost(m,fx,fz0+i*((fz1-fz0)/5),.34,.06)}
  m.add(gBox(.04,.04,fz1-fz0),M3('beam',WOODD),-fx,.22,(fz0+fz1)/2,{noEdge:1});m.add(gBox(.04,.04,fz1-fz0),M3('beam',WOODD),fx,.22,(fz0+fz1)/2,{noEdge:1});
  m.add(gCyl(.03,.03,.7,5),M3('beam',WOODD),1.6,0,1.55,{noEdge:1});m.add(gBox(.5,.04,.04),M3('beam',WOODD),1.6,.52,1.55,{noEdge:1});m.add(GSPH,M3('flat','#e8d8a0'),1.6,.78,1.55,{sx:.1,sy:.1,sz:.1,noEdge:1});m.add(gCone(.16,.14,7),M3('flat','#7a5a30'),1.6,.84,1.55,{noEdge:1});
  if(lv>=2){m.add(gBox(.7,.5,.4),M3('plank','#a07040'),bx+1.55,0,bz+.1);m.add(gGable(.7,.4,.22,.06),M3('thatch','#c8a850'),bx+1.55,.5,bz+.1)}
 },
 storehouse(m,lv){
  houseModel(m,{w:2.5,d:1.4,wh:.9,wall:'#a8814a',wk:'plank',beams:'#5a3a20',roof:lv>1?'#7a4a38':'#a08040',rk:lv>1?'tile':'thatch',rh:.78,ov:.14,door:'#5a3a20',dw:.7,dh:.7,lit:false,alwaysLit:false});
  m.add(gBox(.78,.04,.04),M3('beam',WOODD),0,.35,.72,{noEdge:1});m.add(gBox(.04,.7,.04),M3('beam',WOODD),0,0,.72,{noEdge:1});addCrate(m,-1.45,.4,.34);addBarrel(m,1.42,.4,.17,.36);
  if(lv>=2)for(let i=0;i<2;i++)addSack(m,-1.2+i*.28,.62,.16);if(lv>=3){addCrate(m,1.4,-.1,.4);addCrate(m,1.4,-.1,.32,.4)}
 },
 well(m,lv){
  m.add(gCyl(.5,.54,.46,12),M3('stone','#b0b0bc'),0,0,0);m.add(gCyl(.4,.4,.02,12),M3('water','#2a6aa8'),0,.38,0,{noEdge:1});addPost(m,-.45,0,1.05,.09);addPost(m,.45,0,1.05,.09);m.add(gBox(1.0,.07,.08),M3('beam',WOODD),0,.92,0);
  m.add(gGable(1.05,.95,.34,.1),M3('tile',lv>1?TILE:THATCH),0,1.04,0);m.add(gBox(.02,.4,.02),M3('flat','#e8d8b0'),0,.55,0,{noEdge:1});m.add(gCyl(.06,.05,.1,7),M3('plank','#8a5a30'),0,.45,0,{noEdge:1});
 },
 market(m,lv){
  const sc=lv>1?'stripe:#3a7ac8:#f0e6cc':'stripe:#c8402c:#f0e6cc';
  m.add(gBox(2.3,.45,.6),M3('plank','#9a7040'),0,0,-.1);m.add(gBox(2.36,.05,.66),M3('plank','#b58a52'),0,.45,-.1);
  for(const [x,z] of[[-1.2,-.55],[1.2,-.55],[-1.2,.45],[1.2,.45]])addPost(m,x,z,1.25,.09);
  m.add(gGable(2.7,1.5,.42,.06,1),M3(sc,'#fff'),0,1.22,-.05);
  const cols=['#d8a040','#c8403a','#6aa84a','#d8c8a0','#e07a3a'];for(let i=0;i<9;i++)m.add(GSPH,M3('flat',cols[i%5]),-.95+i*.24,.55,-.1+(i%2)*.14,{sx:.09,sy:.09,sz:.09,noEdge:1});
  addCrate(m,-1.3,.6,.3);addCrate(m,1.35,.75,.32);addBarrel(m,1.3,.4,.15,.34);addSack(m,-1.05,.75,.15);
  m.add(gBox(.3,.22,.04),M3('plank','#e8c88a'),0,1.5,.72);m.add(new THREE.BoxGeometry(.1,.1,.05),M3('glow','#f2c24a'),0,1.56,.75,{noEdge:1});if(lv>=3)addFlag(m,0,1.62,-.1,.5,'#e8c040');
 },
 tavern(m,lv){houseModel(m,{w:2.4,d:1.5,wh:.72,floors:2,wall:'#d4b88a',beams:'#4a2f1a',roof:'#8a3a2a',rh:.74,chim:true,door:'#5a3a20',sign:'mug',alwaysLit:true,balcony:true,dw:.36,dh:.54,doorAt:-.04});addBarrel(m,1.3,.95,.15,.34);addBarrel(m,1.0,.98,.13,.3);addCrate(m,-1.35,.9,.3)},
 cottage(m,lv){
  houseModel(m,{w:lv>=3?1.7:1.5,d:1.3,wh:.62,floors:lv>=3?2:1,wall:lv>=2?PLASTER:'#c9a468',wk:lv>=2?'plaster':'plank',beams:lv>=2?'#5a3a20':null,roof:lv>=2?TILE:THATCH,rk:lv>=2?'tile':'thatch',rh:lv>=2?.55:.62,chim:lv>=2,porch:lv>=3,alwaysLit:lv>=3,door:'#6a3e1e',dw:.28,dh:.46,ov:.13});
  if(lv===1)addBarrel(m,.9,.65,.1,.24)},
 manor(m,lv){houseModel(m,{w:3.2,d:1.8,wh:.84,floors:2,base:.18,wall:'#e2d4b0',beams:'#4a3220',roof:'#4a5a78',rk:'slate',rh:.95,chim:true,door:'#5a3a20',alwaysLit:true,tower:'#4a5a78',balcony:true,flag:'#c4a040',dw:.46,dh:.7,doorAt:-.14,ov:.14});addBarrel(m,1.7,1.1,.14,.3)},
 smithy(m,lv){
  houseModel(m,{w:1.6,d:1.3,wh:.8,wall:'#8a8478',wk:'stone',roof:'#4a4a58',rk:'slate',rh:.55,chim:true,door:'#4a3a2a',lit:false,dw:.3,dh:.5,doorAt:-.2,ov:.1,sign:'anvil'});
  const fx=1.12;m.add(gBox(.9,.7,.8),M3('stone','#6a6670'),fx,0,.05);m.add(gBox(.5,.34,.05),M3('flat','#1a0e08'),fx,.14,.46);
  const glowMat=M3('glow','#ff9a3a');m.add(gBox(.4,.26,.04),glowMat,fx,.18,.47,{noEdge:1});addChimney(m,fx+.05,.7,-.1,1.15);
  m.add(gBox(.5,.5,.46),M3('stone','#6a6670'),fx,0,-.3,{noEdge:1});
  m.add(gBox(.34,.12,.2),M3('flat','#3a3a44'),-.5,.34,.95);m.add(gBox(.16,.34,.14),M3('flat','#3a3a44'),-.5,0,.95);addBarrel(m,.7,.9,.14,.3);if(lv>=2)addBarrel(m,-1.0,.9,.12,.26);
  m.glow=glowMat;m.tick=(t)=>{glowMat.color.setRGB(1,.5+.22*Math.sin(t*9)+.1*Math.sin(t*23),.15+.08*Math.sin(t*7))}
 },
 bakery(m,lv){houseModel(m,{w:2.1,d:1.4,wh:.72,wall:'#e4d2a4',beams:'#6a4426',roof:'#b0542c',rh:.62,chim:true,door:'#7a4a26',sign:'wheat',alwaysLit:true,dw:.3,dh:.5,doorAt:-.15});
  m.add(gBox(.46,.46,.46),M3('stone','#8a5a42'),1.25,0,.15);addChimney(m,1.25,.46,.15,.8);addBarrel(m,1.0,.85,.14,.3);addSack(m,-1.0,.8,.15)},
 shrine(m,lv){
  const rw=lv>=2?1.5:1.2;m.add(gBox(rw+.3,.14,1.1),M3('stone','#9a9aa8'),0,0,0);m.add(gBox(rw,.8,.8),M3('stone','#c4c4d0'),0,.14,0);
  m.add(gBox(.34,.5,.05),M3('flat','#0e1a1a'),0,.2,.42,{noEdge:1});m.add(gBox(.24,.4,.04),M3('glow','#7affd8'),0,.24,.44,{noEdge:1});
  m.add(gPyr(rw+.3,1.0,.55),M3('slate',lv>=2?'#4a6a8a':'#6a6a7a'),0,.94,0);m.add(GSPH,M3('glow','#8affd8'),0,1.62,0,{sx:.09,sy:.09,sz:.09});
  for(const sx of[-1,1]){addPost(m,sx*(rw/2+.25),.5,.5,.06);m.add(GSPH,M3('glow','#ff9a3a'),sx*(rw/2+.25),.55,.5,{sx:.06,sy:.06,sz:.06})}
  if(lv>=3){for(const sx of[-1,1])m.add(gCyl(.08,.08,.8,8),M3('stone','#d8d8e4'),sx*.55,.14,.5)}
 },
 temple(m,lv){
  m.add(gBox(3.0,.1,1.8),M3('stone','#9a9aa8'),0,0,.1);m.add(gBox(2.6,.18,1.6),M3('stone','#b0b0be'),0,.1,.1);m.add(gBox(2.2,1.1,1.1),M3('stone','#cfcfda'),0,.28,-.2);
  m.add(gGable(2.5,1.4,.5,.1),M3('slate','#4a6a8a'),0,1.38,-.1);for(let i=0;i<4;i++)m.add(gCyl(.09,.09,1.1,9),M3('stone','#e2e2ea'),-.9+i*.6,.28,.6);
  m.add(gGable(2.4,.5,.34,.04),M3('stone','#c4c4d0'),0,1.38,.62);addDoor(m,0,.36,.4,.7,'#5a3a20');m.add(GSPH,M3('glow','#8affd8'),0,1.1,.9,{sx:.08,sy:.08,sz:.08});m.add(gBox(.3,.06,.06),M3('flat','#ffd24a'),0,2.0,-.1);m.add(gBox(.06,.3,.06),M3('flat','#ffd24a'),0,1.96,-.1);
 },
 guardpost(m,lv){
  for(const sx of[-1,1])for(const sz of[-1,1])addPost(m,sx*.42,sz*.42,2.0,.1);
  m.add(gBox(1.2,.1,1.2),M3('plank','#a8814a'),0,1.2,0);for(const sx of[-1,1]){m.add(gBox(.04,.3,1.15),M3('beam',WOODD),sx*.56,1.3,0);m.add(gBox(1.15,.3,.04),M3('beam',WOODD),0,1.3,sx*.56)}
  m.add(gBox(.9,.5,.9),M3('plank','#8a6a3c'),0,1.3,0);addWin(m,0,1.5,.45,.2,.16,true,false);m.add(gPyr(1.3,1.3,.62),M3('tile',lv>1?'#3a5f8a':'#7a5a3a'),0,1.82,0);addFlag(m,0,2.4,0,.5,'#b8402c');
  m.add(gBox(.08,1.3,.04),M3('beam',WOODD),.6,0,.6,{rz:.2,noEdge:1});m.add(gBox(.04,.9,.04),M3('flat','#d8d8e4'),-.8,0,.85,{noEdge:1});
 },
 fountain(m,lv){
  m.add(gCyl(.86,.92,.34,10),M3('stone','#c0c0cc'),0,0,0);m.add(gCyl(.74,.74,.02,10),M3('water','#4a9ae0'),0,.33,0,{noEdge:1});m.add(gCyl(.13,.17,.7,8),M3('stone','#b4b4c2'),0,.3,0);m.add(gCyl(.32,.2,.12,10),M3('stone','#c0c0cc'),0,.9,0);m.add(gCyl(.24,.24,.02,10),M3('water','#6ab4f0'),0,1.0,0,{noEdge:1});
  m.fountain=[0,1.05,0];
 },
 guildhall(m,lv){houseModel(m,{w:3.2,d:1.7,wh:.82,floors:2,base:.16,wall:'#cdbb96',beams:'#3a2a20',roof:'#2e5a7e',rk:'slate',rh:.9,chim:true,door:'#4a2f1a',alwaysLit:true,tower:'#2e5a7e',flag:'#2e5a7e',dw:.5,dh:.72,doorAt:-.2,sign:'swords',ov:.14});m.add(gBox(.7,.05,.5),M3('stone','#9a9aa8'),-.64,0,1.0)},
 barracks(m,lv){houseModel(m,{w:3.3,d:1.3,wh:.9,wall:'#9a8a78',wk:'stone',roof:'#7a3a32',rk:'slate',rh:.55,door:'#3a2a1a',lit:false,dw:.5,dh:.65,flag:'#b8402c',sign:'swords',ov:.12});
  for(let i=0;i<3;i++)m.add(gBox(.04,.7,.04),M3('flat','#d8d8e4'),-1.1+i*.12,0,.95,{rz:.1,noEdge:1});m.add(gBox(.5,.05,.12),M3('beam',WOODD),-1.0,.55,.95);m.add(gCyl(.12,.12,.6,7),M3('plank','#a07040'),1.2,0,.95);m.add(GSPH,M3('flat','#c8a870'),1.2,.7,.95,{sx:.1,sy:.1,sz:.1,noEdge:1})},
 library(m,lv){houseModel(m,{w:2.2,d:1.4,wh:.78,floors:2,wall:'#cfc6b0',wk:'stone',roof:'#3a6a5a',rk:'slate',rh:.7,door:'#4a3a2a',alwaysLit:true,tower:'#3a6a5a',dw:.34,dh:.55,doorAt:-.15})},
 townhall(m,lv){
  m.add(gBox(3.3,1.0,1.7),M3('stone','#d8cfb8'),0,0,-.1);m.add(gBox(3.4,.08,1.8),M3('beam',WOODD),0,1.0,-.1,{noEdge:1});m.add(gBox(3.3,1.0,1.7),M3('plaster','#e2d8c0'),0,1.04,-.1);
  m.add(gGable(3.5,1.9,.85,.14),M3('slate','#4a6a8a'),0,2.04,-.1);
  for(let f=0;f<2;f++)for(const x of[-1.2,-.8,.8,1.2])addWin(m,x,.35+f*1.05,.76,.2,.28,true,false);
  for(let i=0;i<4;i++)m.add(gCyl(.08,.08,.9,9),M3('stone','#e8e0cc'),-.54+i*.36,0,1.0);m.add(gGable(1.4,.5,.3,.04),M3('stone','#c4c4d0'),0,.92,.95);addDoor(m,0,.75,.42,.62,'#5a3a20');
  m.add(gBox(.8,1.2,.8),M3('stone','#cfc6ae'),0,2.0,-.3);m.add(gPyr(1.0,1.0,.8),M3('tile','#8a3a2a'),0,3.2,-.3);m.add(new THREE.CircleGeometry(.2,14),M3('glow','#f4ecd4'),0,2.7,.11,{noEdge:1});addFlag(m,0,4.0,-.3,.6,'#e8c040');addFlag(m,-1.55,2.6,-.1,.5,'#3a5f9a');addFlag(m,1.55,2.6,-.1,.5,'#3a5f9a');
 },
 caravan(m,lv){
  m.add(gBox(1.9,.3,.8),M3('plank','#8a5a30'),0,.28,0);for(const sx of[-.7,.7])for(const sz of[-1,1])m.add(gCyl(.28,.28,.07,12),M3('plank','#4a2f18'),sx,.1,sz*.44,{rx:Math.PI/2,noEdge:1});
  m.add(gGable(1.75,.95,.5,.05,1),M3('stripe:#c8402c:#f0e6cc','#fff'),-.05,.44,0);for(const sx of[-.8,.8])for(const sz of[-.42,.42])addPost(m,sx,sz,.5,.05);
  for(let i=0;i<3;i++)addSack(m,1.12,.1*i-.1,.14);m.add(gBox(.5,.04,.04),M3('beam',WOODD),-1.2,.35,0);
 }
};
const BM_LV={tent:3,cottage:3,woodcamp:3,quarry:3,mine:3,storehouse:3,well:2,market:3,shrine:3,guardpost:2,smithy:3,farm:2};
const BM_SC={tent:1,farm:1,well:1.05,fountain:1.05,market:1.1,smithy:1.1,mine:1.1,quarry:1.1,caravan:1.7};
/* a model is measured once, then squeezed (never stretched) so everything you can see stays inside its tiles: that is what the walls and the NPC stands are built on */
const BLDBOX={};
function bldBox(grp,key){
 let bx=BLDBOX[key];if(bx)return bx;
 grp.updateMatrixWorld(true);const b=new THREE.Box3(),t=new THREE.Box3();
 grp.traverse(o=>{if(!o.isMesh||!o.geometry||(o.userData&&o.userData.shadow))return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
  t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);if(t.max.y-t.min.y<.25&&t.max.y<.45)return;b.union(t)});
 if(b.isEmpty())b.set(new THREE.Vector3(-1,0,-1),new THREE.Vector3(1,1,1));
 return BLDBOX[key]={x0:b.min.x,x1:b.max.x,z0:b.min.z,z1:b.max.z};
}
/* pose = squeeze to fit the plot (never stretch) and turn in quarter turns (o.rot); buildings stand square to the grid */
function bldPose(grp,o){
 const u=grp.userData,dm=u.dm;if(!dm)return;o=o||{};
 const bx=BLDBOX[dm.key],w=dm.w,h=dm.h,k=u.k,mw=bx.x1-bx.x0,md=bx.z1-bx.z0,cx=(bx.x0+bx.x1)/2,cz=(bx.z0+bx.z1)/2;
 const tw=w-.06,td=h-.06;let sx=Math.min(1,tw/mw),sz=Math.min(1,td/md);
 const lo=Math.min(sx,sz);sx=Math.min(sx,lo/.76);sz=Math.min(sz,lo/.76);
 u.inner.scale.set(k*sx,k,k*sz);u.inner.position.set(-cx*sx,0,-cz*sz);
 const rot=((o.rot||0)%4+4)%4;u.piv.rotation.y=rot*Math.PI/2;u.piv.position.set(0,0,0);
 u.fit={sx,sz,rot,mw:mw*sx,md:md*sz};
}
function bldModel(id,lv,w,h,ks,o){
 const m=new MB();(BM[id]||BM.tent)(m,lv||1);const k=(BM_SC[id]||1.2)*((BDEF[id]&&BDEF[id].ms)||1)*(ks||1);
 const inner=m.build((w||2)/k,(h||2)/k);inner.scale.setScalar(k);
 const grp=new THREE.Group();grp.add(inner);grp.userData.mb=m;grp.userData.bt=id;grp.userData.k=k;grp.userData.inner=inner;
 if(w&&h){
  const key=id+'|'+(lv||1)+'|'+w+'|'+h+'|'+(ks||1);bldBox(grp,key);
  const piv=new THREE.Group();grp.remove(inner);piv.add(inner);grp.add(piv);
  grp.userData.piv=piv;grp.userData.dm={key,w,h};bldPose(grp,o);
 }
 return grp;
}
/* ghost for placement: tinted, translucent, no ink lines */
const GHOSTM={};
function ghostify(grp,ok){
 const k=ok?'g':'r';if(!GHOSTM[k]){GHOSTM[k]=new THREE.MeshLambertMaterial({color:ok?0x62ff8a:0xff5a5a,transparent:true,opacity:.6,depthWrite:false});GHOSTM[k].shared=true}
 grp.traverse(o=>{if(o.isMesh){if(o.userData.shadow)o.visible=false;else o.material=GHOSTM[k]}else if(o.isLineSegments)o.visible=false});
}
function disposeBld(grp){grp.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.userData.shadow&&o.material&&o.material.dispose)o.material.dispose()});}
/* painted 2D icon for menus */
const BICON={};
function bldIcon(id,lv){
 const k=id+':'+(lv||1);if(BICON[k])return BICON[k];
 try{const sp=bldSprite(id,lv||1);const c=C2(sp.fw,sp.fh);c.getContext('2d').drawImage(sp.cv,0,0,sp.fw,sp.fh,0,0,sp.fw,sp.fh);return BICON[k]=c.toDataURL()}catch(e){return BICON[k]=''}
}
