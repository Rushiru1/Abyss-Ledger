'use strict';
/* ===== the camp's land: rolling hills, a winding river that feeds the lake, wooden bridges, and the wading grid ===== */
/* control points of the river, upstream to downstream: x, z, half-width in tiles */
const RIV_CTRL=[[105,25.5,2.25],[107.25,36,2.4],[109.5,46.5,2.7],[103.5,55.5,2.85],[103.5,66,3],[107.25,75,3.3],[109.5,84,3.9],[111,92.7,4.5],[102,103.5,3.9],[91.5,111,3.45],[82.5,119.25,3],[75,130.5,3]];
const BRIDGE_Z=[62.25,81.75];
const RV={x:[],z:[],w:[],l:[],s:[],n:0,len:0,lake:0,PL:0,br:[],ready:false};
const _rq={d:99,hw:0,L:0,i:0};
function riverBuild(){
 const P=RIV_CTRL,N=P.length,X=[],Z=[],Wd=[],ph=((V&&V.seed)||1)%97*.13;
 for(let i=0;i<N-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(N-1,i+2)];
  for(let k=0;k<12;k++){const t=k/12,t2=t*t,t3=t2*t,cr=(a,b,c,d)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);
   X.push(cr(p0[0],p1[0],p2[0],p3[0]));Z.push(cr(p0[1],p1[1],p2[1],p3[1]));Wd.push(cr(p0[2],p1[2],p2[2],p3[2]))}}
 X.push(P[N-1][0]);Z.push(P[N-1][1]);Wd.push(P[N-1][2]);
 const n=X.length;let lake=0,bd=1e9;
 for(let i=0;i<n;i++){const d=Math.hypot(X[i]-POND.x,Z[i]-POND.y);if(d<bd){bd=d;lake=i}}
 for(let i=0;i<n;i++){if(Math.abs(i-lake)>6)X[i]+=Math.sin(i*.52+ph)*.68}
 const S=[0];for(let i=1;i<n;i++)S.push(S[i-1]+Math.hypot(X[i]-X[i-1],Z[i]-Z[i-1]));
 const L0=.3,slope=.0065,Lv=S.map(s=>L0-slope*s);
 Object.assign(RV,{x:X,z:Z,w:Wd,l:Lv,s:S,n,len:S[n-1],lake,PL:Lv[lake],ready:true});
 // bridges: where the river runs closest to the chosen latitudes
 RV.br=[];for(const bz of BRIDGE_Z){let bi=1,bb=1e9;for(let i=2;i<n-2;i++){const d=Math.abs(Z[i]-bz);if(d<bb&&Math.abs(i-lake)>10){bb=d;bi=i}}
  const i0=bi-1,i1=bi+1,tx=X[i1]-X[i0],tz=Z[i1]-Z[i0],tl=Math.hypot(tx,tz),nx=-tz/tl,nz=tx/tl;
  RV.br.push({x:X[bi],z:Z[bi],nx,nz,len:2*(Wd[bi]+3.3)+1.2,hw:Wd[bi],L:Lv[bi],ry:Math.atan2(-nz,nx)})}
}
function riverQ(x,z){
 let best=1e9,bi=0,bt=0;const X=RV.x,Z=RV.z,n=RV.n-1;
 for(let i=0;i<n;i++){const ax=X[i],az=Z[i],bx=X[i+1]-ax,bz=Z[i+1]-az,l2=bx*bx+bz*bz;let t=l2?((x-ax)*bx+(z-az)*bz)/l2:0;t=t<0?0:t>1?1:t;const dx=x-ax-bx*t,dz=z-az-bz*t,d=dx*dx+dz*dz;if(d<best){best=d;bi=i;bt=t}}
 _rq.d=Math.sqrt(best);_rq.i=bi+bt;_rq.hw=RV.w[bi]+(RV.w[bi+1]-RV.w[bi])*bt;_rq.L=RV.l[bi]+(RV.l[bi+1]-RV.l[bi])*bt;return _rq;
}
const lakeQ=(x,z)=>{const dx=(x-POND.x)/POND.rx,dy=(z-POND.y)/POND.ry;return Math.hypot(dx,dy)/pondR(Math.atan2(dy,dx))};
/* ---- hills ---- */
let HN=null;
function campHillsInit(seed){const a=vnoise((seed^0x4b1d)&0xffff),b=vnoise((seed^0x9c37)&0xffff),c=vnoise((seed^0x2e51)&0xffff);
 HN=(x,z)=>(a(x*.024+4,z*.024+8,3)-.5)*3.3+(b(x*.063+1,z*.063+6,2)-.5)*1.2+(c(x*.21,z*.21+3,2)-.5)*.28}
/* keep the ground gentle where people stand: the plaza, the door, the NPC stands */
function campCalm(x,z){
 let m=1;const a=(cx,cz,r0,r1,fl)=>{const d=Math.hypot(x-cx,z-cz);if(d<r1)m=Math.min(m,fl+(1-fl)*sstep(r0,r1,d))};
 a(HUB.x+.5,HUB.y+.5,12,28.5,.12);a(DOOR_P.x,DOOR_P.y+7.5,9,21,.1);
 for(const f of FIXT)a(f.x+f.w/2,f.y+f.h/2+1.5,6,13.5,.08);
 a(STASH_P.x,STASH_P.y,4.5,10.5,.1);a(SIGN_P.x,SIGN_P.y,4.5,10.5,.1);a(CARAV_P.x,CARAV_P.y,9,18,.2);
 const pd=pathD(x,z,CAMP.sg);if(pd<7.5)m=Math.min(m,.35+.65*sstep(0,7.5,pd));
 return m;
}
/* a basin: e is the distance from the water's edge (negative = inside), hw the half-width, L the water level */
function waterShape(y,e,hw,L,depth){
 if(e>=16)return y;
 const yb=L+.2+(y-(L+.2))*sstep(1.5,16,e);
 if(e>=2.4)return yb;
 const tt=Math.max(0,Math.min(1,1+e/hw)),yc=L-depth*(1-tt*tt),u=sstep(-1.2,2.4,e);
 return yc+(yb-yc)*u;
}
function campFloorH(x,z){
 let y=HN(x,z)*campCalm(x,z);
 const q=riverQ(x,z);if(q.d<q.hw+18)y=waterShape(y,q.d-q.hw,q.hw,q.L,.65);
 const lq=lakeQ(x,z);if(lq<3.4){const Rm=(POND.rx+POND.ry)/2;y=waterShape(y,(lq-1)*Rm,Rm,RV.PL,.85)}
 return y;
}
/* ---- tile flags: 1 water or bank, 2 bridge deck ---- */
function campWaterOcc(){
 const W=CAMP_W,H=CAMP_H,o=new Uint8Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const cx=x+.5,cz=y+.5;if(cx<54||cx>138||cz<21)continue;const q=riverQ(cx,cz);if(q.d<q.hw+2||lakeQ(cx,cz)<1.28)o[y*W+x]=1}
 for(const b of RV.br){const hl=b.len/2+.9;for(let y=Math.floor(b.z-hl-4.5);y<=Math.ceil(b.z+hl+4.5);y++)for(let x=Math.floor(b.x-hl-4.5);x<=Math.ceil(b.x+hl+4.5);x++){
  if(x<0||y<0||x>=W||y>=H)continue;const dx=x+.5-b.x,dz=y+.5-b.z,u=dx*b.nx+dz*b.nz,v=-dx*b.nz+dz*b.nx;if(Math.abs(u)<=hl&&Math.abs(v)<=2.85)o[y*W+x]=2}}
 CAMP.wocc=o;
}
/* the standing height of water and bridge decks, on a half-tile grid, read by gH so people wade and cross at the right level */
const bridgeY=(b,u)=>b.L+.48+.5*(1-Math.pow(2*u/b.len,2));
function campWaterGrid(){
 const W=CAMP_W,H=CAMP_H,w=W*2,h=H*2,a=new Float32Array(w*h).fill(-9);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=(i+.5)/2,z=(j+.5)/2;if(x<54||x>138||z<21)continue;const q=riverQ(x,z);
  if(q.d<q.hw*.9)a[j*w+i]=q.L;else if(lakeQ(x,z)<.93)a[j*w+i]=RV.PL}
 for(const b of RV.br){const hl=b.len/2;for(let j=Math.floor((b.z-hl-3)*2);j<=Math.ceil((b.z+hl+3)*2);j++)for(let i=Math.floor((b.x-hl-3)*2);i<=Math.ceil((b.x+hl+3)*2);i++){
  if(i<0||j<0||i>=w||j>=h)continue;const dx=(i+.5)/2-b.x,dz=(j+.5)/2-b.z,u=dx*b.nx+dz*b.nz,v=-dx*b.nz+dz*b.nx;if(Math.abs(u)<=hl&&Math.abs(v)<=2.25)a[j*w+i]=bridgeY(b,u)}}
 GL.wat={a,w,h};
}
function inWater(x,z){const t=GL.wat;if(!t)return false;const i=Math.max(0,Math.min(t.w-1,(x*2)|0)),j=Math.max(0,Math.min(t.h-1,(z*2)|0)),l=t.a[j*t.w+i];return l>-8&&l>=(GL.terr?GL.terr.h2(x,z):0)-.02}
/* ---- reeds and stones on the banks ---- */
function riverScenery(rn){
 const L=[];
 for(let i=3;i<RV.n-3;i+=2){const i0=i-1,i1=i+1,tx=RV.x[i1]-RV.x[i0],tz=RV.z[i1]-RV.z[i0],tl=Math.hypot(tx,tz)||1,nx=-tz/tl,nz=tx/tl;
  for(const sd of[-1,1]){if(rn()<.4)continue;const off=RV.w[i]+1.4+rn()*1.6,x=RV.x[i]+nx*off*sd,z=RV.z[i]+nz*off*sd;if(x<9||z<30||z>H_LIM())continue;
   const r=rn();L.push({k:r<.16?'rock':'reed',v:i,x,y:z,s:(r<.16?.45+rn()*.4:1.05+rn()*.45)*1.4,h:0})}}
 return L;
}
const H_LIM=()=>CAMP_H-13;
/* ---- water surface: a soft-edged ribbon of flowing ripples ---- */
function riverTex(){
 const cv=C2(128,256),g=cv.getContext('2d'),rn=mulberry(77);
 const gr=g.createLinearGradient(0,0,128,0);gr.addColorStop(0,'rgba(230,250,255,0)');gr.addColorStop(.07,'rgba(214,244,250,.75)');gr.addColorStop(.17,'rgba(112,196,214,.92)');gr.addColorStop(.5,'rgba(52,142,178,.94)');gr.addColorStop(.83,'rgba(112,196,214,.92)');gr.addColorStop(.93,'rgba(214,244,250,.75)');gr.addColorStop(1,'rgba(230,250,255,0)');
 g.fillStyle=gr;g.fillRect(0,0,128,256);
 for(let i=0;i<46;i++){const x=14+rn()*100,y=rn()*256,l=10+rn()*26,a=.16+rn()*.28;g.strokeStyle=`rgba(255,255,255,${a})`;g.lineWidth=1+rn()*1.4;
  for(const oy of[-256,0,256]){g.beginPath();g.moveTo(x,y+oy);g.quadraticCurveTo(x+(rn()-.5)*7,y+oy+l*.5,x+(rn()-.5)*4,y+oy+l);g.stroke()}}
 for(let i=0;i<30;i++){const x=20+rn()*88,y=rn()*256;g.fillStyle='rgba(20,70,110,.18)';for(const oy of[-256,0,256]){g.beginPath();g.ellipse(x,y+oy,2+rn()*4,6+rn()*12,0,0,TAU);g.fill()}}
 const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
function campRiverMesh(){
 const n=RV.n,pos=[],uv=[],idx=[],grp=new THREE.Group();
 for(let i=0;i<n;i++){const i0=Math.max(0,i-1),i1=Math.min(n-1,i+1),tx=RV.x[i1]-RV.x[i0],tz=RV.z[i1]-RV.z[i0],tl=Math.hypot(tx,tz)||1,nx=-tz/tl,nz=tx/tl,w=RV.w[i]+1.7,y=RV.l[i]-.02;
  pos.push(RV.x[i]+nx*w,y,RV.z[i]+nz*w,RV.x[i]-nx*w,y,RV.z[i]-nz*w);uv.push(0,RV.s[i]/10,1,RV.s[i]/10)}
 for(let i=0;i<n-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);
 const tex=riverTex(),mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:.92,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
 const m=new THREE.Mesh(geo,mat);m.renderOrder=-1;grp.add(m);CAMP.river=m;CAMP.rtex=tex;
 for(const b of RV.br){const g=bridgeModel(b.len/1.5);g.scale.setScalar(1.5);g.position.set(b.x,b.L+.45,b.z);g.rotation.y=b.ry;grp.add(g)}
 return grp;
}
/* ---- a little arched plank bridge ---- */
function bridgeModel(len){
 const m=new MB(),PL=M3('plank','#a87a48'),PD=M3('plank','#7a5230'),BM=M3('beam','#5a3a22'),ST=M3('stone','#8a8ea0'),GL2=M3('glow','#ffd070');
 const seg=9,wd=2.5,arch=.34;
 for(let k=0;k<seg;k++){const u0=-len/2+len*k/seg,u1=-len/2+len*(k+1)/seg,um=(u0+u1)/2,y0=arch*(1-Math.pow(2*u0/len,2)),y1=arch*(1-Math.pow(2*u1/len,2)),sl=Math.atan2(y1-y0,u1-u0);
  m.add(gBox(len/seg+.06,.16,wd),k%2?PL:PD,um,(y0+y1)/2-.08,0,{rz:sl});
  for(const sz of[-1,1]){m.add(gBox(len/seg+.04,.1,.12),BM,um,(y0+y1)/2+.78,sz*(wd/2-.04),{rz:sl,noEdge:1});m.add(gBox(len/seg+.04,.09,.11),BM,um,(y0+y1)/2+.4,sz*(wd/2-.04),{rz:sl,noEdge:1})}}
 for(let k=0;k<=3;k++){const u=-len/2+len*k/3,y=arch*(1-Math.pow(2*u/len,2));for(const sz of[-1,1]){m.add(gBox(.18,.98,.18),BM,u,y-.1,sz*(wd/2-.04));if(k===0||k===3)m.add(new THREE.BoxGeometry(.16,.16,.16),GL2,u,y+.98,sz*(wd/2-.04),{noEdge:1})}}
 for(const e of[-1,1]){m.add(gBox(1.5,.8,wd+.7),ST,e*(len/2+.35),-.6,0);m.add(gBox(1.1,.12,wd+.9),M3('stone','#a6aabc'),e*(len/2+.4),.2,0,{noEdge:1})}
 const g=m.build(len,wd+.5);g.traverse(o=>{if(o.userData.shadow)o.visible=false});return g;
}
