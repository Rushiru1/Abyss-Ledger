'use strict';
/* ===== organic cave terrain: ground and rock are one continuous painted heightfield, splatted in a shader ===== */
function vnoise(seed){
 const P=new Float32Array(65536),r=mulberry(seed);for(let i=0;i<65536;i++)P[i]=r();
 const sm=t=>t*t*(3-2*t);
 const n=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),u=sm(x-xi),v=sm(y-yi),X=xi&255,Y=yi&255,X1=(xi+1)&255,Y1=(yi+1)&255,a=P[(Y<<8)|X],b=P[(Y<<8)|X1],c=P[(Y1<<8)|X],d=P[(Y1<<8)|X1];return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
 return(x,y,o)=>{let s=0,a=.5,f=1,t=0;for(let k=0;k<(o||3);k++){s+=n(x*f,y*f)*a;t+=a;a*=.5;f*=2.03}return s/t};
}
const sstep=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};

/* ---- seamless painted textures (every mark is drawn 9 times so the edges wrap) ---- */
function tileable(S,seed,base,elem){const cv=C2(S,S),g=cv.getContext('2d');base(g,S);for(const dy of[-S,0,S])for(const dx of[-S,0,S]){g.save();g.translate(dx,dy);elem(g,mulberry(seed),S);g.restore()}return cv}
const tb=(g,rn,S,n,cols,r0,r1,a)=>{for(let i=0;i<n;i++){const x=rn()*S,y=rn()*S,r=r0+rn()*(r1-r0),c=cols[(rn()*cols.length)|0],gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,rgba(c,a));gr.addColorStop(1,rgba(c,0));g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}};
const wob=(g,rn,S,n,col,w,len,steps)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';for(let i=0;i<n;i++){let x=rn()*S,y=rn()*S,a=rn()*6.28;g.beginPath();g.moveTo(x,y);for(let k=0;k<steps;k++){a+=(rn()-.5)*1.1;x+=Math.cos(a)*len;y+=Math.sin(a)*len;g.lineTo(x,y)}g.stroke()}};
const grassTufts=(g,rn,S,n,cols)=>{g.lineCap='round';g.lineWidth=1.5;for(let i=0;i<n;i++){const x=rn()*S,y=rn()*S,h=6+rn()*10,l=rn()<.5?-1:1;g.strokeStyle=cols[(rn()*cols.length)|0];for(let k=-1;k<=1;k++){g.beginPath();g.moveTo(x+k*2,y);g.quadraticCurveTo(x+k*3,y-h*.6,x+k*4+l*3,y-h);g.stroke()}}};
const flagstone=(g,x,y,w,h,rot,c1,c2)=>{g.save();g.translate(x,y);g.rotate(rot);
 g.fillStyle='rgba(12,8,14,.6)';rrect(g,-w/2-2.5,-h/2-2.5,w+5,h+5,11);g.fill();
 const gr=g.createLinearGradient(-w/2,-h/2,w/2,h/2);gr.addColorStop(0,shade2(c1,1.22));gr.addColorStop(1,shade2(c2,.82));g.fillStyle=gr;rrect(g,-w/2,-h/2,w,h,9);g.fill();
 g.strokeStyle='rgba(255,246,220,.22)';g.lineWidth=1.6;g.beginPath();g.moveTo(-w/2+6,h/2-6);g.lineTo(-w/2+6,-h/2+6);g.lineTo(w/2-6,-h/2+6);g.stroke();g.restore()};

function rockBase(g,rn,S,c){
 tb(g,rn,S,13,[c[1],shade(c[0],.62),shade2(c[1],1.28),c[0]],36,96,.6);
 for(let i=0;i<11;i++){const y=i*S/11+rn()*14,ph=rn()*6.28,amp=2+rn()*5,lt=rn()<.5;g.strokeStyle=lt?'rgba(255,236,200,.13)':'rgba(10,6,16,.2)';g.lineWidth=1.5+rn()*2.5;g.beginPath();for(let x=-8;x<=S+8;x+=8){const yy=y+Math.sin(x/S*6.283*3+ph)*amp;x===-8?g.moveTo(x,yy):g.lineTo(x,yy)}g.stroke()}
 wob(g,rn,S,5,'rgba(8,4,12,.55)',1.6,16,5);
 for(let i=0;i<46;i++){const x=rn()*S,y=rn()*S,r=1.5+rn()*3.5;g.fillStyle=rn()<.5?'rgba(255,240,210,.22)':'rgba(8,4,14,.3)';g.beginPath();g.ellipse(x,y,r*1.3,r,rn()*3,0,6.28);g.fill()}
}
const ROCKX={
 ruins:(g,rn,S,c,st)=>{tb(g,rn,S,8+st*2,['#4f8f3f','#3f7a3a','#7ab85a'],22,58,.62);wob(g,rn,S,5,'#3a2616',2.4,14,6);wob(g,rn,S,4,'#4a8a40',1.8,12,6);for(let i=0;i<8;i++){g.fillStyle=rn()<.5?'#ffb0d0':'#fff2b0';g.beginPath();g.arc(rn()*S,rn()*S,2,0,6.28);g.fill()}},
 hollow:(g,rn,S)=>{g.shadowColor='#7affd8';g.shadowBlur=6;wob(g,rn,S,6,'rgba(122,255,216,.6)',1.6,15,6);g.shadowBlur=0;for(let i=0;i<10;i++){const x=rn()*S,y=rn()*S;g.fillStyle=rn()<.5?'#9a6aff':'#5affd0';g.beginPath();g.ellipse(x,y,5,3,0,Math.PI,0);g.fill();g.fillStyle='#e8e0f0';g.fillRect(x-1,y,2,4)}},
 crystal:(g,rn,S,c,st)=>{for(let i=0;i<10+st;i++){const x=rn()*S,y=rn()*S,h=16+rn()*30,w=4+rn()*5;g.fillStyle=shade2(rn()<.3?'#d8a8ff':'#8ad8ff',.75+rn()*.5);g.beginPath();g.moveTo(x,y+h);g.lineTo(x-w,y+h*.35);g.lineTo(x,y);g.lineTo(x+w,y+h*.35);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.moveTo(x-w*.4,y+h*.4);g.lineTo(x,y+2);g.lineTo(x+1,y+h*.5);g.closePath();g.fill()}},
 catacomb:(g,rn,S)=>{for(let i=0;i<9;i++){const x=rn()*S,y=rn()*S;if(rn()<.4){g.fillStyle=shade2('#e8e0c0',.7+rn()*.4);g.beginPath();g.ellipse(x,y,9,8,0,0,6.28);g.fill();g.fillStyle='#262c30';g.fillRect(x-5,y-2,4,4);g.fillRect(x+1,y-2,4,4);g.fillRect(x-1,y+3,2,4)}else{g.strokeStyle=shade2('#e8e0c0',.8);g.lineWidth=4;g.lineCap='round';const a=rn()*3,l=12+rn()*10;g.beginPath();g.moveTo(x-Math.cos(a)*l,y-Math.sin(a)*l);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}}},
 ember:(g,rn,S,c,st)=>{g.shadowColor='#ff9a3a';g.shadowBlur=8;wob(g,rn,S,5+st,'#ff6a1c',2.2,16,6);g.shadowBlur=0;wob(g,rn,S,5,'rgba(255,200,120,.7)',.8,16,6)},
 frozen:(g,rn,S)=>{tb(g,rn,S,10,['#ffffff','#bfe8ff'],20,60,.5);g.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<14;i++){const x=rn()*S,y=rn()*S,l=10+rn()*26;g.beginPath();g.moveTo(x,y);g.lineTo(x+4,y);g.lineTo(x+2,y+l);g.closePath();g.fill()}wob(g,rn,S,4,'rgba(40,100,170,.45)',1.4,14,6)},
 thorn:(g,rn,S)=>{wob(g,rn,S,8,'#1c2a16',2.4,14,7);wob(g,rn,S,6,'#3a4a28',1.8,14,7);for(let i=0;i<16;i++){g.fillStyle=rn()<.5?'#c84a6a':'#ffb0e0';g.beginPath();g.arc(rn()*S,rn()*S,2.4,0,6.28);g.fill()}},
 gilded:(g,rn,S)=>{g.shadowColor='#ffd86a';g.shadowBlur=7;wob(g,rn,S,5,'#e8c050',2,18,6);g.shadowBlur=0}
};
/* hue lifts: these layers' lights are tinted, which greyed their stone */
const TCOL={thorn:{ground:['#5f8a3c','#78a850'],rock:['#2e4a28','#4a6e3c']},ruins:{ground:['#5f7a46','#6f8c52']}};
const PAVE={ruins:1,catacomb:1,gilded:1,frozen:.6,crystal:.5};
const GRNDX={
 ruins:(g,rn,S,c,st)=>{tb(g,rn,S,10,['#4f8f3f','#3f7a3a'],24,60,.6);grassTufts(g,rn,S,90,['#4f8f3f','#6aa850','#35682f']);for(let i=0;i<8;i++){g.fillStyle=rn()<.5?'#ffb0d0':'#fff2b0';g.beginPath();g.arc(rn()*S,rn()*S,2,0,6.28);g.fill()}},
 hollow:(g,rn,S,c,st)=>{g.shadowColor='#7affd8';g.shadowBlur=7;wob(g,rn,S,6,'rgba(122,255,216,.5)',1.5,16,6);g.shadowBlur=0;for(let i=0;i<22+st*4;i++){g.fillStyle=rgba(rn()<.5?'#8affd8':'#c8a8ff',.8);g.beginPath();g.arc(rn()*S,rn()*S,1.6+rn()*1.6,0,6.28);g.fill()}},
 crystal:(g,rn,S,c,st)=>{for(let i=0;i<22;i++){const x=rn()*S,y=rn()*S,h=10+rn()*18,w=3+rn()*4;g.fillStyle=rgba(rn()<.3?'#d8a8ff':'#9ad8ff',.55);g.beginPath();g.moveTo(x,y+h);g.lineTo(x-w,y+h*.4);g.lineTo(x,y);g.lineTo(x+w,y+h*.4);g.closePath();g.fill()}tb(g,rn,S,10,['#d8f4ff'],8,20,.5)},
 catacomb:(g,rn,S)=>{wob(g,rn,S,6,'rgba(10,12,16,.6)',1.4,16,6);for(let i=0;i<6;i++){g.strokeStyle=rgba('#e8e0c0',.8);g.lineWidth=3;g.lineCap='round';const x=rn()*S,y=rn()*S,a=rn()*3,l=7+rn()*8;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}tb(g,rn,S,8,['#3a444c'],20,50,.35)},
 ember:(g,rn,S,c,st)=>{tb(g,rn,S,12,['#1a0c08','#3a2218'],24,60,.5);g.shadowColor='#ff9a3a';g.shadowBlur=8;wob(g,rn,S,4+st,'#ff6a1c',2,18,6);g.shadowBlur=0;for(let i=0;i<20;i++){g.fillStyle=rgba('#ffb060',.7);g.fillRect(rn()*S,rn()*S,2,2)}},
 frozen:(g,rn,S)=>{tb(g,rn,S,14,['#ffffff','#e8f6ff'],24,64,.55);wob(g,rn,S,4,'rgba(255,255,255,.7)',1.2,16,6);wob(g,rn,S,3,'rgba(40,100,170,.5)',1.4,16,6);for(let i=0;i<14;i++){g.fillStyle='rgba(255,255,255,.9)';g.fillRect(rn()*S,rn()*S,2,2)}},
 thorn:(g,rn,S,c,st)=>{grassTufts(g,rn,S,70,['#4a6a3a','#6a8a4a','#2a3a22']);wob(g,rn,S,5,'#243a1c',2,14,7);for(let i=0;i<14+st*3;i++){g.fillStyle=rn()<.5?'#ffb0e0':'#ffe0f4';g.beginPath();g.arc(rn()*S,rn()*S,2.2,0,6.28);g.fill()}},
 gilded:(g,rn,S)=>{g.shadowColor='#ffd86a';g.shadowBlur=6;wob(g,rn,S,4,'#e8c050',1.8,18,6);g.shadowBlur=0}
};
function terrTex(id,kind,st){
 const key='t|'+id+kind+st;if(TART[key])return TART[key];
 const B=BIOMES.find(b=>b.id===id)||TOWN_B,S=256,c=(TCOL[id]||{})[kind]||(kind==='rock'?B.wl:B.fl),seed=hashStr(key);
 const cv=tileable(S,seed,g=>{g.fillStyle=shade(c[0],kind==='rock'?.95:1);g.fillRect(0,0,S,S)},(g,rn,s)=>{
  if(kind==='rock'){rockBase(g,rn,s,c);(ROCKX[id]||ROCKX.ruins)(g,rn,s,c,st)}
  else{tb(g,rn,s,18,[c[1],shade(c[0],1.3),shade(c[0],.62),c[0]],28,80,.62);const pv=PAVE[id]||0;
   if(pv)for(let q=0;q<2;q++){const cx=rn()*s,cy=rn()*s;for(let i=0;i<Math.round(6*pv);i++)flagstone(g,cx+(rn()-.5)*120,cy+(rn()-.5)*120,34+rn()*30,28+rn()*24,(rn()-.5)*.6,c[0],c[1])}
   (GRNDX[id]||GRNDX.ruins)(g,rn,s,c,st)}});
 const g=cv.getContext('2d'),pat=brushPat(g);g.save();g.globalAlpha=.1;g.fillStyle=pat;g.fillRect(0,0,S,S);g.restore();
 const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.shared=true;
 return TART[key]=t;
}

/* ground height under any point (0 until a floor is built); sprites, props and decals all sit on it */
const gH=(x,z)=>{const h=GL.terr&&GL.terr.h2?GL.terr.h2(x,z):0,w=GL.wat;if(w){const i=(x*2)|0,j=(z*2)|0;if(i>=0&&j>=0&&i<w.w&&j<w.h){const l=w.a[j*w.w+i];if(l>h)return l}}return h};
const FLOORAMP={ruins:.95,hollow:1.15,crystal:1,catacomb:.5,ember:1.25,frozen:1.05,thorn:1.15,gilded:.45,camp:1};
/* ---- the heightfield mesh ---- */
function buildTerrain(f,B,M){
 const {W,H,g}=f,R=f.tR||4,CW=W*R,CH=H*R,VW=CW+1,VH=CH+1,id=B.id,st=M.st;
 const NZ=vnoise(hashStr('tr'+f.d)^0x9e37),NZ2=vnoise(hashStr('tq'+f.d)^0x51ed);
 /* distance (in tiles) from every tile to the nearest floor */
 const D=new Float32Array(W*H);for(let i=0;i<W*H;i++)D[i]=g[i]>0?0:99;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;let d=D[i];if(x>0)d=Math.min(d,D[i-1]+1);if(y>0){d=Math.min(d,D[i-W]+1);if(x>0)d=Math.min(d,D[i-W-1]+1.414);if(x<W-1)d=Math.min(d,D[i-W+1]+1.414)}D[i]=d}
 for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){const i=y*W+x;let d=D[i];if(x<W-1)d=Math.min(d,D[i+1]+1);if(y<H-1){d=Math.min(d,D[i+W]+1);if(x<W-1)d=Math.min(d,D[i+W+1]+1.414);if(x>0)d=Math.min(d,D[i+W-1]+1.414)}D[i]=d}
 const Dq=(i,j)=>D[Math.max(0,Math.min(H-1,j))*W+Math.max(0,Math.min(W-1,i))];
 const Ds=(x,z)=>{const u=x-.5,v=z-.5,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;return(Dq(i,j)*(1-a)+Dq(i+1,j)*a)*(1-b)+(Dq(i,j+1)*(1-a)+Dq(i+1,j+1)*a)*b};
 /* soft wall mask: the tile grid blurred into rounded, wobbling cave outlines */
 const C=new Float32Array(CW*CH);
 for(let cj=0;cj<CH;cj++)for(let ci=0;ci<CW;ci++)C[cj*CW+ci]=g[((cj/R)|0)*W+((ci/R)|0)]>0?0:1;
 const tmp=new Float32Array(CW*CH),blur=(A,rad)=>{const k=1/(2*rad+1);
  for(let j=0;j<CH;j++){const o=j*CW;let s=0;for(let i=-rad;i<=rad;i++)s+=A[o+Math.max(0,Math.min(CW-1,i))];for(let i=0;i<CW;i++){tmp[o+i]=s*k;s+=A[o+Math.min(CW-1,i+rad+1)]-A[o+Math.max(0,i-rad)]}}
  for(let i=0;i<CW;i++){let s=0;for(let j=-rad;j<=rad;j++)s+=tmp[Math.max(0,Math.min(CH-1,j))*CW+i];for(let j=0;j<CH;j++){A[j*CW+i]=s*k;s+=tmp[Math.min(CH-1,j+rad+1)*CW+i]-tmp[Math.max(0,j-rad)*CW+i]}}};
 blur(C,2);blur(C,2);blur(C,2);
 const cAt=(i,j)=>{const a=Math.max(0,i-1),b=Math.min(CW-1,i),c=Math.max(0,j-1),d=Math.min(CH-1,j);return(C[c*CW+a]+C[c*CW+b]+C[d*CW+a]+C[d*CW+b])*.25};
 const wb=WALLH[id]||[1.5,.6],base=wb[0]+st*.05+M.deep*.3,WK=(id==='camp'||id==='town')?1:1.4;   // dungeon walls stand 40% taller
 /* rolling ground: low swells plus smaller bumps; flattened next to hazard pools */
 const NZF=vnoise(hashStr('fh'+f.d)^0x2c1b),NZG=vnoise(hashStr('fg'+f.d)^0x77a1),fa=FLOORAMP[id]==null?.9:FLOORAMP[id];
 const DH=new Float32Array(W*H).fill(99);let anyH=false;for(let i=0;i<W*H;i++)if(g[i]===T_HAZ){DH[i]=0;anyH=true}
 if(anyH){const wid=(x,y)=>x>=0&&y>=0&&x<W&&y<H;for(let pass=0;pass<4;pass++)for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;let d=DH[i];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const nx=x+dx,ny=y+dy;if(wid(nx,ny))d=Math.min(d,DH[ny*W+nx]+(dx&&dy?1.414:1))}DH[i]=d}}
 const FH=f.floorH?f.floorH:(x,z)=>{const hx=Math.max(0,Math.min(W-1,Math.floor(x))),hz=Math.max(0,Math.min(H-1,Math.floor(z)));
  const hm=anyH?sstep(.6,3.2,DH[hz*W+hx]):1;
  return fa*((NZF(x*.085+7,z*.085+3,3)-.5)*1.15+(NZG(x*.27+1,z*.27+5,2)-.5)*.36)*hm};
 const N=VW*VH,Yv=new Float32Array(N),Rk=new Float32Array(N),Cc=new Float32Array(N),Dv=new Float32Array(N),Hp=new Float32Array(N);
 for(let j=0;j<VH;j++)for(let i=0;i<VW;i++){const x=i/R,z=j/R,k=j*VW+i,c=cAt(i,j),n1=NZ(x*1.15,z*1.15,3),n2=NZ2(x*.26,z*.26,2),n3=NZ(x*2.4+9,z*2.4+9,2);
  const e=(n1-.5)*.36,p=sstep(.5+e,.84+e,c),dv=Ds(x,z),env=1-sstep(2.5,4.7,dv),hp=(base+wb[1]*n2*1.3-.3)*WK;
  Cc[k]=c;Dv[k]=dv;Hp[k]=hp;Yv[k]=p*env*(hp+(n3-.5)*.55*WK)+(1-p)*FH(x,z);Rk[k]=sstep(.4,.58,c+(n1-.5)*.2)}
 const nrm=(i,j)=>{const il=Math.max(0,i-1),ir=Math.min(VW-1,i+1),jt=Math.max(0,j-1),jb=Math.min(VH-1,j+1),dx=(Yv[j*VW+ir]-Yv[j*VW+il])*R/(ir-il),dz=(Yv[jb*VW+i]-Yv[jt*VW+i])*R/(jb-jt),l=Math.hypot(dx,1,dz);return[-dx/l,1/l,-dz/l]};
 const shd=k=>{const x=(k%VW)/R,z=((k/VW)|0)/R,tv=.84+.3*NZ2(x*.5+3,z*.5+3,2),gAo=1-.4*sstep(.05,.5,Cc[k]),rAo=.6+.5*Math.min(1,Yv[k]/Math.max(.5,Hp[k])),fade=1-.5*sstep(2.4,5,Dv[k]);return(gAo*(1-Rk[k])+rAo*Rk[k])*tv*fade};
 /* count visible cells */
 const vis=[];
 for(let j=0;j<CH;j++)for(let i=0;i<CW;i++){const tx=(i/R)|0,tz=(j/R)|0;if(g[tz*W+tx]===T_HAZ)continue;const k=j*VW+i;if(Math.min(Dv[k],Dv[k+1],Dv[k+VW],Dv[k+VW+1])>5.2)continue;vis.push(k)}
 const nv=vis.length*6,pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3),uv=new Float32Array(nv*2),ug=new Float32Array(nv*2),rk=new Float32Array(nv),fd=new Float32Array(nv);
 const KR=1/2.4,KG=1/3;let o=0;const cellOff=new Int32Array(N).fill(-1);vis.forEach((k,n)=>{cellOff[k]=n*6});
 const tri=(ka,kb,kc)=>{
  const ks=[ka,kb,kc],P=[],Nn=[];
  for(const k of ks){const i=k%VW,j=(k/VW)|0;P.push([i/R,Yv[k],j/R]);Nn.push(nrm(i,j))}
  const ex=[P[1][0]-P[0][0],P[1][1]-P[0][1],P[1][2]-P[0][2]],ey=[P[2][0]-P[0][0],P[2][1]-P[0][1],P[2][2]-P[0][2]];
  let fx=ex[1]*ey[2]-ex[2]*ey[1],fy=ex[2]*ey[0]-ex[0]*ey[2],fz=ex[0]*ey[1]-ex[1]*ey[0];const fl=Math.hypot(fx,fy,fz)||1;fx/=fl;fy/=fl;fz/=fl;
  const top=Math.abs(fy)>=.62,sideX=Math.abs(fx)>Math.abs(fz);
  for(let q=0;q<3;q++){const p=P[q],n=Nn[q],s=shd(ks[q]);
   pos[o*3]=p[0];pos[o*3+1]=p[1];pos[o*3+2]=p[2];nor[o*3]=n[0];nor[o*3+1]=n[1];nor[o*3+2]=n[2];col[o*3]=col[o*3+1]=col[o*3+2]=s;
   uv[o*2]=(top?p[0]:sideX?p[2]:p[0])*KR;uv[o*2+1]=(top?p[2]:p[1])*KR;
   ug[o*2]=p[0]*KG;ug[o*2+1]=p[2]*KG;rk[o]=Rk[ks[q]];fd[o]=sstep(3.2,5,Dv[ks[q]]);o++}};
 for(const k of vis){tri(k,k+VW,k+1);tri(k+1,k+VW,k+VW+1)}
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));
 geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setAttribute('aG',new THREE.BufferAttribute(ug,2));geo.setAttribute('aRock',new THREE.BufferAttribute(rk,1));geo.setAttribute('aFade',new THREE.BufferAttribute(fd,1));
 const grd=terrTex(id,'ground',st),mat=new THREE.MeshLambertMaterial({map:terrTex(id,'rock',st),vertexColors:true});mat.shared=false;
 mat.color.set(M.tint||'#ffffff').multiplyScalar(1.24);
 mat.customProgramCacheKey=()=>'terrain2';
 mat.onBeforeCompile=sh=>{sh.uniforms.gmap={value:grd};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aG;attribute float aRock;attribute float aFade;varying vec2 vG;varying float vRk;varying float vFd;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=aG;vRk=aRock;vFd=aFade;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D gmap;varying vec2 vG;varying float vRk;varying float vFd;').replace('#include <map_fragment>','diffuseColor*=mix(texture2D(gmap,vG),texture2D(map,vUv),vRk);').replace('#include <fog_fragment>','#include <fog_fragment>\n#ifdef USE_FOG\ngl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,vFd);\n#endif')};
 const mesh=new THREE.Mesh(geo,mat);GL.world.add(mesh);
 const hAt=(x,z)=>Yv[Math.max(0,Math.min(VH-1,Math.round(z*R)))*VW+Math.max(0,Math.min(VW-1,Math.round(x*R)))];
 const h2=(x,z)=>{const u=Math.max(0,Math.min(VW-1.001,x*R)),v=Math.max(0,Math.min(VH-1.001,z*R)),i=u|0,j=v|0,a=u-i,b=v-j,k=j*VW+i;return(Yv[k]*(1-a)+Yv[k+1]*a)*(1-b)+(Yv[k+VW]*(1-a)+Yv[k+VW+1]*a)*b};
 const rewrite=k=>{const off=cellOff[k];if(off<0)return;const save=o;o=off;tri(k,k+VW,k+1);tri(k+1,k+VW,k+VW+1);o=save};
 /* pad the ground flat under a building, a gateway or a plaza: tiles [x0,x1)x[z0,z1), blending out over m tiles */
 const flatten=(x0,z0,x1,z1,m,T0)=>{
  const i0=Math.max(0,Math.floor((x0-m)*R)-1),i1=Math.min(VW-1,Math.ceil((x1+m)*R)+1),j0=Math.max(0,Math.floor((z0-m)*R)-1),j1=Math.min(VH-1,Math.ceil((z1+m)*R)+1);
  let s2=0,n2=0;for(let j=Math.ceil(z0*R);j<=Math.floor(z1*R);j++)for(let i=Math.ceil(x0*R);i<=Math.floor(x1*R);i++){if(i<0||j<0||i>=VW||j>=VH||Cc[j*VW+i]>.3)continue;s2+=Yv[j*VW+i];n2++}
  if(!n2&&T0==null)return;const T=T0==null?s2/n2:T0;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=i/R,z=j/R,dx=Math.max(x0-x,0,x-x1),dz=Math.max(z0-z,0,z-z1),d=Math.hypot(dx,dz),w=1-sstep(0,m,d);if(w<=0)continue;const k=j*VW+i;if(Cc[k]>.3)continue;Yv[k]+=(T-Yv[k])*w}
  for(let j=Math.max(0,j0-1);j<=Math.min(VH-2,j1);j++)for(let i=Math.max(0,i0-1);i<=Math.min(VW-2,i1);i++)rewrite(j*VW+i);
  for(const a of['position','normal','color','uv'])geo.attributes[a].needsUpdate=true;
  return T;
 };
 return{hAt,h2,flatten,mesh,R,Yv,VW,VH,FH};
}
