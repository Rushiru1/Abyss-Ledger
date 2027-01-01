'use strict';
/* ===== painted characters (storybook / Vanillaware-inspired look) =====
   Humanoids are drawn as vector art on a posed rig (2-bone IK limbs), then inked with a dark outline
   and a brush texture. Everything else gets a painterly softening pass (paintify). */
const VW=64,VH=84,VK=2.5,VN=20,GY=77,INK='#2b1822';
const HANIM={idle:[0,1,2,3],walk:[4,5,6,7,8,9],atk:[10,11,12,13],cast:[14,15,16],hurt:[17],dash:[18],down:[19]};
const MANIM={idle:[0,1],walk:[2,3,4,5],atk:[6,7,8],hurt:[9],cast:[6,7,8],dash:[2],down:[9]};
/* ---------- vector primitives ---------- */
function shade2(hex,k){
 const n=parseInt(hex.slice(1),16);let r=(n>>16)&255,g=(n>>8)&255,b=n&255;
 if(k<1){const t=(1-k)*.5;r=r*k*(1-t)+60*t;g=g*k*(1-t)+34*t;b=b*k*(1-t)+104*t}
 else{const t=Math.min(.6,(k-1)*.55);r=Math.min(255,r*k)*(1-t)+255*t;g=Math.min(255,g*k)*(1-t)+238*t;b=Math.min(255,b*k)*(1-t)+196*t}
 return'#'+((1<<24)|(Math.round(r)<<16)|(Math.round(g)<<8)|Math.round(b)).toString(16).slice(1);
}
function bboxOf(p){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of p){if(q[0]<a)a=q[0];if(q[1]<b)b=q[1];if(q[0]>c)c=q[0];if(q[1]>d)d=q[1]}return[a,b,c,d]}
function gfill(g,col,bb,k1,k2){
 if(col.charAt(0)!=='#')return col;
 const gr=g.createLinearGradient(bb[0],bb[1],bb[2],bb[3]);
 gr.addColorStop(0,shade2(col,k1||1.2));gr.addColorStop(.5,col);gr.addColorStop(1,shade2(col,k2||.72));return gr;
}
function spath(g,pts,r){
 const n=pts.length;g.beginPath();
 for(let i=0;i<n;i++){
  const p0=pts[(i+n-1)%n],p1=pts[i],p2=pts[(i+1)%n];
  const ax=p1[0]+(p0[0]-p1[0])*r,ay=p1[1]+(p0[1]-p1[1])*r,bx=p1[0]+(p2[0]-p1[0])*r,by=p1[1]+(p2[1]-p1[1])*r;
  if(i===0)g.moveTo(ax,ay);else g.lineTo(ax,ay);
  g.quadraticCurveTo(p1[0],p1[1],bx,by);
 }
 g.closePath();
}
function fp(g,pts,col,r,k1,k2){spath(g,pts,r==null?.3:r);g.fillStyle=gfill(g,col,bboxOf(pts),k1,k2);g.fill()}
function fe(g,cx,cy,rx,ry,col,flat){
 g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,6.2832);
 if(flat||col.charAt(0)!=='#')g.fillStyle=col;
 else{const gr=g.createRadialGradient(cx-rx*.35,cy-ry*.4,0,cx,cy,Math.max(rx,ry)*1.15);gr.addColorStop(0,shade2(col,1.3));gr.addColorStop(.55,col);gr.addColorStop(1,shade2(col,.72));g.fillStyle=gr}
 g.fill();
}
function cap(g,x0,y0,x1,y1,r0,r1,col){
 const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,an=Math.atan2(dy,dx);
 g.beginPath();g.moveTo(x0+nx*r0,y0+ny*r0);g.lineTo(x1+nx*r1,y1+ny*r1);g.arc(x1,y1,r1,an+1.5708,an-1.5708,true);g.lineTo(x0-nx*r0,y0-ny*r0);g.arc(x0,y0,r0,an-1.5708,an+1.5708,true);g.closePath();
 const m=Math.max(r0,r1);g.fillStyle=gfill(g,col,[Math.min(x0,x1)-m,Math.min(y0,y1)-m,Math.max(x0,x1)+m,Math.max(y0,y1)+m]);g.fill();
}
function ln(g,pts,col,w){
 g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(pts[0][0],pts[0][1]);
 if(pts.length===2)g.lineTo(pts[1][0],pts[1][1]);
 else{for(let i=1;i<pts.length-1;i++){const m=[(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2];g.quadraticCurveTo(pts[i][0],pts[i][1],m[0],m[1])}const l=pts[pts.length-1];g.lineTo(l[0],l[1])}
 g.stroke();
}
/* tapered ribbon along a centre line (hair tails, scarves, capes) */
function ribbon(g,c,w0,w1,col,r,bulge){
 const L=[],R=[],n=c.length;
 for(let i=0;i<n;i++){
  const a=c[Math.max(0,i-1)],b=c[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
  const t=i/(n-1),w=(w0+(w1-w0)*t)*(1+(bulge||0)*Math.sin(Math.PI*t));
  L.push([c[i][0]-dy*w,c[i][1]+dx*w]);R.push([c[i][0]+dy*w,c[i][1]-dx*w]);
 }
 fp(g,L.concat(R.reverse()),col,r==null?.2:r);
}
function ik(hx,hy,fx,fy,L1,L2,dir){
 let dx=fx-hx,dy=fy-hy,d=Math.hypot(dx,dy);const m=L1+L2-.08;if(d>m){dx*=m/d;dy*=m/d;d=m;fx=hx+dx;fy=hy+dy}if(d<.8)d=.8;
 const a=(L1*L1-L2*L2+d*d)/(2*d),h=Math.sqrt(Math.max(0,L1*L1-a*a)),ux=dx/d,uy=dy/d;
 return{kx:hx+ux*a-uy*h*dir,ky:hy+uy*a+ux*h*dir,fx,fy};
}
/* ---------- looks per character ---------- */
const LOOK={
 player:{hair:'ponytail',hc:'#f0f4ff',eye:'#e03a48',scarf:'#e03a48'},
 merchant:{hair:'short',hc:'#6a4a30',eye:'#4a8a5a',pack:1,hat:'#b8883a'},
 guild:{hair:'bob',hc:'#2a3a6a',eye:'#5a9ae0',tome:1,build:'slim'},
 gem:{hair:'messy',hc:'#8a4a9a',eye:'#7affd0',goggles:1,build:'slim'},
 smith:{hair:'none',hc:'#4a3022',eye:'#d8a040',beard:1,build:'heavy',apron:'#6a4a32'},
 healer:{hair:'long',hc:'#f4e6b8',eye:'#7ac8ff',circlet:1,robe:1,build:'slim'},
 lost:{hair:'messy',hc:'#6a4a30',eye:'#9a8a5a',scarf:'#8a6a3a'},
 goblin:{hair:'none',ears:'long',eye:'#ffe04a',brow:'angry',bandana:'#b8402e',small:.86,build:'slim'},
 skeleton:{skull:1,build:'slim'},archer:{skull:1,build:'slim'},
 zombie:{hair:'messy',hc:'#3e3a30',eye:'#d8e060',brow:'sad'},
 ghoul:{hair:'wild',hc:'#2a1e32',eye:'#ff6a6a',brow:'angry',build:'heavy',claws:1},
 imp:{hair:'none',horns:1,ears:'long',tail:1,wings:1,eye:'#ffe94a',brow:'angry',small:.82,build:'slim'},
 timp:{hair:'none',horns:1,ears:'long',tail:1,wings:1,eye:'#ff4a4a',brow:'angry',small:.82,build:'slim'},
 farcher:{hood:1,hc:'#dfeeff',eye:'#7affff',brow:'angry',build:'slim'},
 knight:{helm:'full',eye:'#ffffff',build:'heavy'},
 hunter:{hood:1,hc:'#cfe8ff',eye:'#bfffff',brow:'angry',build:'slim',ghost:1}
};
/* ---------- pose rig (all hand offsets are relative to the shoulder) ---------- */
function humanPose(i,wp){
 const CX=25,bow=wp==='bow',two=wp==='greatsword'||wp==='warhammer'||wp==='staff';
 const o={dy:0,lean:0,fF:[CX+5,GY],fB:[CX-4,GY],hf:[7,17],hb:[-5,17],wa:wp==='staff'?-1.5:-1.05,hs:0,sc:0,eye:'open',mouth:'closed',fx:null,draw:0,sw:i,two,bow};
 if(bow){o.hf=[13,6];o.hb=[-5,17]}else if(two){o.hf=[8,12];o.hb=[3,18]}
 if(i<4){o.dy=[0,0,.8,.8][i];o.hs=[0,1,2,1][i];o.sc=[0,1,2,1][i];o.eye=i===3?'blink':'open';o.hf[1]+=o.dy*.4;o.hb[1]+=o.dy*.4}
 else if(i<10){
  const k=i-4,u=k/6,leg=v=>{v=((v%1)+1)%1;if(v<.5)return[CX+9-18*(v/.5),GY];const s=(v-.5)*2;return[CX-9+18*s,GY-6*Math.sin(Math.PI*s)]};
  o.fF=leg(u);o.fB=leg(u+.5);o.dy=[.4,1.3,-.4,.4,1.3,-.4][k];o.lean=1.6;o.hs=[1,2,1,0,-1,0][k];o.sc=3+[0,1,2,1,0,1][k];
  const s=(o.fF[0]-CX)/9;
  if(bow)o.hf=[13,6+o.dy*.3];else if(two){o.hf=[8,12-s*1.2];o.hb=[3,18+s]}else{o.hf=[6-s*4,16-Math.abs(s)*1.2];o.hb=[-4+s*5,16-Math.abs(s)]}
  if(wp==='staff')o.wa=-1.45;else if(!two&&!bow)o.wa=-1.05+s*.15;
 }else if(i<14){
  const k=i-10;o.eye='angry';
  if(bow){o.fF=[CX+8,GY];o.fB=[CX-8,GY];o.lean=[0,1,2,1][k];o.hf=[14,4];o.hb=[[8,4],[-2,4],[7,4],[5,6]][k];o.draw=[1,2,0,0][k];o.hs=[0,-1,2,1][k];o.sc=[1,0,3,1][k];o.mouth=k===2?'open':'closed';o.fx=k===2?'shot':null}
  else{
   o.lean=[-3,3,5,2][k];o.dy=[0,1,1.5,.5][k];
   o.fF=[[CX+7,GY],[CX+11,GY],[CX+13,GY],[CX+9,GY]][k];o.fB=[[CX-9,GY],[CX-7,GY],[CX-6,GY],[CX-8,GY]][k];
   o.hf=[[-6,-13],[13,-5],[15,10],[9,13]][k];o.wa=[-2.45,-.55,1.0,.2][k];
   o.hb=two?[o.hf[0]-Math.cos(o.wa)*6,o.hf[1]-Math.sin(o.wa)*6]:[[-7,8],[-9,9],[-8,10],[-6,10]][k];
   o.hs=[2,-2,-1,0][k];o.sc=[0,5,4,2][k];o.mouth=k===1?'open':'closed';o.fx=k===1?'slash1':k===2?'slash2':null;
  }
 }else if(i<17){
  const k=i-14;o.eye='cast';o.lean=[0,2,1][k];o.fF=[CX+6,GY];o.fB=[CX-6,GY];o.hs=[1,-1,0][k];o.sc=[1,3,2][k];o.mouth=k===1?'open':'closed';
  o.hf=[[9,4],[15,-6],[14,-3]][k];o.hb=[[5,6],[-6,-9],[-2,-3]][k];o.wa=wp==='staff'?[-1.3,-.6,-.85][k]:[-1,-.35,-.6][k];
  if(two&&!bow)o.hb=[o.hf[0]-Math.cos(o.wa)*5,o.hf[1]-Math.sin(o.wa)*5];
  o.fx=['orb0','orb1','orb2'][k];
 }else if(i===17){o.eye='hurt';o.mouth='open';o.lean=-5;o.dy=1;o.fF=[CX+2,GY];o.fB=[CX-9,GY-1];o.hf=[-2,14];o.hb=[-9,10];o.hs=3;o.sc=-2;o.wa=-.3}
 else if(i===18){o.lean=8;o.dy=4;o.eye='angry';o.fF=[CX+14,GY-1];o.fB=[CX-13,GY-8];o.hf=[-5,12];o.hb=[-7,9];o.wa=2.9;o.hs=-4;o.sc=8}
 else{o.lean=9;o.dy=14;o.eye='hurt';o.fF=[CX+12,GY];o.fB=[CX-9,GY-1];o.hf=[5,16];o.hb=[1,16];o.hs=3;o.sc=-3;o.wa=.4}
 return o;
}
/* ---------- weapons (drawn along +x in a rotated frame) ---------- */
function drawWeapon(g,wp,hx,hy,a,p,o){
 if(!wp||wp==='none')return;
 const W=p.w||'#d4dcec',hi=shade(W,1.35),gold='#e8c060',wood='#7a5230',glow=p.c||'#7affff';
 if(wp==='bow'){
  const bx=hx+1,pull=o.draw?(o.draw===2?8:4):0,top=[bx+1.5,hy-16],bot=[bx+1.5,hy+16],mid=[bx+9,hy];
  g.save();g.strokeStyle=INK;g.lineWidth=3.4;g.lineCap='round';g.beginPath();g.moveTo(top[0],top[1]);g.quadraticCurveTo(mid[0]+(o.draw?1.5:0),hy,bot[0],bot[1]);g.stroke();
  const gr=g.createLinearGradient(0,hy-16,0,hy+16);gr.addColorStop(0,'#c9945a');gr.addColorStop(.5,'#8a5a2a');gr.addColorStop(1,'#c9945a');g.strokeStyle=gr;g.lineWidth=2;g.beginPath();g.moveTo(top[0],top[1]);g.quadraticCurveTo(mid[0]+(o.draw?1.5:0),hy,bot[0],bot[1]);g.stroke();
  g.restore();
  const nx=bx+3-pull;ln(g,[top,[nx,hy],bot],'#f4f0d8',.5);
  cap(g,bx+4,hy-1.2,bx+4,hy+1.2,1.3,1.3,'#7a4a22');
  if(o.draw){cap(g,nx,hy,bx+17,hy,.55,.55,'#cdb48a');fp(g,[[bx+17,hy-1.9],[bx+22,hy],[bx+17,hy+1.9]],'#eef4ff',.05);fp(g,[[nx,hy],[nx-3,hy-2.4],[nx-1.5,hy],[nx-3,hy+2.4]],p.c||'#7affd0',.1)}
  return;
 }
 g.save();g.translate(hx,hy);g.rotate(a);
 const blade=(len,w0,w1)=>{
  g.fillStyle=INK;fp(g,[[2,-w0-.5],[len+1.5,-w1-.4],[len+3.6,0],[len+1.5,w1+.4],[2,w0+.5]],INK,.05);
  const gr=g.createLinearGradient(0,-w0,0,w0);gr.addColorStop(0,hi);gr.addColorStop(.45,W);gr.addColorStop(1,shade(W,.62));
  spath(g,[[2.4,-w0],[len,-w1],[len+2.8,0],[len,w1],[2.4,w0]],.06);g.fillStyle=gr;g.fill();
  ln(g,[[4,-.1],[len*.85,-.1]],'rgba(255,255,255,.85)',.5);
 };
 const guard=(w)=>{cap(g,1.6,-w,1.6,w,1.1,1.1,gold);fe(g,-.4,0,1.6,1.6,gold)};
 const grip=(l)=>{cap(g,-l,0,1.8,0,1.15,1.15,'#6a4026');for(let k=-l+1;k<1;k+=2.2)ln(g,[[k,-1],[k+1,1]],'#3a2012',.35)};
 if(wp==='sword'){grip(5);guard(3.8);blade(21,1.7,.9)}
 else if(wp==='dagger'){grip(3.5);guard(2.4);blade(10,1.5,.7)}
 else if(wp==='greatsword'){grip(8);guard(5);blade(29,2.6,1.2)}
 else if(wp==='axe'||wp==='mace'||wp==='warhammer'){
  const L=wp==='warhammer'?25:wp==='axe'?21:18;cap(g,-5,0,L,0,1.3,1.3,wood);ln(g,[[0,0],[L-2,0]],'rgba(255,230,170,.35)',.4);
  if(wp==='axe'){const pts=[[L-3,-1],[L-2,-9],[L+3,-10.5],[L+7,-6],[L+6,5],[L+2,9],[L-2,7],[L-3,1]];fp(g,pts,W,.3);ln(g,[[L+6.5,-5],[L+5.5,4]],'rgba(255,255,255,.7)',.6)}
  else if(wp==='mace'){fe(g,L+2.5,0,4.3,4.3,W);for(let k=0;k<6;k++){const aa=k*1.047;fp(g,[[L+2.5+Math.cos(aa-.3)*4,Math.sin(aa-.3)*4],[L+2.5+Math.cos(aa)*6.4,Math.sin(aa)*6.4],[L+2.5+Math.cos(aa+.3)*4,Math.sin(aa+.3)*4]],shade(W,.9),.05)}}
  else{fp(g,[[L-4,-5.2],[L+5,-5.2],[L+5,5.2],[L-4,5.2]],W,.18);fp(g,[[L-4,-5.2],[L+5,-5.2],[L+5,-3],[L-4,-3]],hi,.1);cap(g,L-4,0,L+5,0,.7,.7,gold)}
 }else if(wp==='staff'||wp==='wand'){
  const L=wp==='staff'?26:11,B=wp==='staff'?-10:-3,r=wp==='staff'?3.3:2;
  cap(g,B,0,L,0,wp==='staff'?1.25:.9,wp==='staff'?1.25:.9,wood);
  if(wp==='staff'){for(const k of[2,8])cap(g,k,0,k+1.2,0,1.5,1.5,gold);fp(g,[[L-1,-1],[L+2,-5.5],[L+5,-4.5],[L+4,0],[L+5,4.5],[L+2,5.5],[L-1,1]],gold,.2)}
  g.globalAlpha=.4;fe(g,L+(wp==='staff'?2:2.5),0,r+3,r+3,glow,true);g.globalAlpha=1;fe(g,L+(wp==='staff'?2:2.5),0,r,r,glow);fe(g,L+(wp==='staff'?1.4:2),-r*.3,r*.4,r*.4,'#ffffff',true);
 }
 g.restore();
}
/* ---------- hair ---------- */
function hairBack(g,st,hc,hx,hy,o){
 const hd=shade(hc,.66),sw=o.hs,drift=o.hs*.9+o.sc*.35;
 if(st==='none'||st==='short')return st==='short'?fp(g,[[hx-7.6,hy-6],[hx+6,hy-8],[hx+8,hy+2],[hx-7,hy+3]],hd,.3):0;
 if(st==='ponytail'||st==='long'){
  const root=[hx-6,hy-4],pts=[],len=st==='long'?30:27,wid=st==='long'?6.6:4.8;
  fp(g,[[hx-8,hy-7],[hx+5,hy-9],[hx+7.5,hy+1],[hx-8.5,hy+3]],hd,.3);
  for(let k=0;k<=9;k++){const t=k/9;pts.push([root[0]-2-t*len*.42-drift*t*t*1.4+Math.sin(t*3.2+o.sw*.8)*2.4*t,root[1]+3+t*len*.86+(st==='ponytail'?-Math.sin(t*3)*3.2*t:0)+t*t*2])}
  if(st==='long'){pts[0][0]+=3;ribbon(g,pts,wid,wid*.55,hd,.18,.15);ribbon(g,pts.map(q=>[q[0]+.8,q[1]-.4]),wid*.78,wid*.4,hc,.18,.15)}
  else{ribbon(g,pts,wid,1.4,hd,.18,.55);ribbon(g,pts.map(q=>[q[0]+.7,q[1]-.4]),wid*.75,1.0,hc,.18,.55);ln(g,pts.slice(1,8).map(q=>[q[0]+1,q[1]]),shade(hc,1.15),.55)}
  if(st==='ponytail'){fe(g,root[0]-1,root[1]+3,2.4,3.2,'#e03a48');ln(g,[[root[0]-2,root[1]+5],[root[0]-6.5-drift*.5,root[1]+9.5],[root[0]-9.5-drift*.6,root[1]+8.5]],'#e03a48',1.5)}
 }else if(st==='bob'){fp(g,[[hx-9,hy-6],[hx+6,hy-9],[hx+8,hy+5],[hx+5+sw*.3,hy+13],[hx-9+sw*.5,hy+13],[hx-11,hy+4]],hd,.25);fp(g,[[hx-8,hy-5],[hx+5,hy-8],[hx+6,hy+4],[hx-8+sw*.4,hy+11],[hx-10,hy+4]],hc,.25)}
 else if(st==='messy'||st==='wild'){const w=st==='wild';fp(g,[[hx-9,hy-7],[hx+7,hy-9],[hx+8,hy+2],[hx-10,hy+3]],hd,.3);fp(g,[[hx-9,hy-2],[hx-17+sw*.5,hy+(w?10:5)],[hx-6,hy+4]],hc,.1);if(w)fp(g,[[hx-8,hy+2],[hx-14+sw*.6,hy+16],[hx-4,hy+7]],hd,.1)}
 else if(st==='spiky'){fp(g,[[hx-8,hy-6],[hx+6,hy-8],[hx+8,hy+2],[hx-9,hy+4]],hd,.3);fp(g,[[hx-8,hy-1],[hx-15+sw*.6,hy+4],[hx-9,hy+5]],hc,.08)}
}
function hairFront(g,st,hc,hx,hy,o){
 const hd=shade(hc,.66),hl=shade(hc,1.25),sw=o.hs;
 if(st==='none')return;
 if(st==='messy'||st==='wild'){
  fp(g,[[hx-8,hy+1],[hx-8,hy-7],[hx-3,hy-11.5],[hx+4,hy-11.5],[hx+9,hy-6],[hx+9,hy-1],[hx+6.5,hy-4],[hx+4,hy+1],[hx+1.5,hy-4.5],[hx-1,hy+.5],[hx-3.5,hy-4],[hx-6,hy+2.5]],hc,.12);
  fp(g,[[hx-4,hy-11],[hx-7,hy-16.5+sw*.2],[hx,hy-12]],hd,.05);fp(g,[[hx+2,hy-12],[hx+5.5,hy-17.5-sw*.2],[hx+7,hy-10]],hc,.05);
  ln(g,[[hx-5,hy-9],[hx-1,hy-10],[hx+4,hy-9]],hl,.5);return}
 fp(g,[[hx-8.4,hy+2.5],[hx-8.6,hy-6.5],[hx-3.5,hy-11.4],[hx+3.5,hy-11.6],[hx+8.6,hy-8],[hx+9.2,hy-2],[hx+7.4,hy-4.2],[hx+5.6,hy-1.2],[hx+3.6,hy-5],[hx+1.5,hy+1],[hx-.4,hy-4.6],[hx-2.6,hy+1.8],[hx-4.4,hy-3.6],[hx-6.4,hy+.8]],hc,.14);
 fp(g,[[hx-5,hy-10],[hx+1,hy-11.4],[hx+7,hy-9],[hx+1,hy-7.6],[hx-4,hy-7]],hl,.3,1.1,1);
 ln(g,[[hx-6,hy-6],[hx-3,hy-3],[hx-2.5,hy+.5]],shade(hc,.8),.45);ln(g,[[hx+1,hy-8],[hx+2.5,hy-3],[hx+1.7,hy]],shade(hc,.8),.45);
 const ll=st==='long'?15:st==='bob'?9:6;
 fp(g,[[hx-8.8,hy-1],[hx-6.2,hy-4],[hx-5.2,hy+ll*.55],[hx-7+sw*.3,hy+ll],[hx-9.6,hy+ll*.45]],hc,.2);
 fp(g,[[hx+7.2,hy-4],[hx+9.4,hy-1],[hx+9.2,hy+ll*.4],[hx+7.6,hy+ll*.7],[hx+6.6,hy+2.5]],hd,.2);
 if(st==='ponytail'||st==='long'||st==='spiky')ln(g,[[hx-2.5,hy-10.5],[hx-4.4,hy-13.6-sw*.2],[hx-2,hy-15.5-sw*.3]],hc,1.5);
}
/* ---------- face ---------- */
function drawFace(g,L,p,hx,hy,o,skin){
 const ic=L.eye||p.e||'#b04050',hairC=shade(L.hc||p.d||'#3a2a30',.7);
 const eyes=[[hx-1.6,hy+1.7,2.55,3.05,-1],[hx+4.3,hy+1.65,2.05,2.8,1]];
 const ang=o.eye==='angry'||L.brow==='angry',sad=o.eye==='hurt'||L.brow==='sad';
 for(const [cx,cy,rx,ry,sd] of eyes){
  if(o.eye==='hurt'){ln(g,[[cx-rx,cy-1.8],[cx+rx*.6,cy+.1],[cx-rx,cy+2]],INK,1);continue}
  if(o.eye==='blink'){ln(g,[[cx-rx,cy+.6],[cx,cy+1.7],[cx+rx,cy+.5]],INK,1);continue}
  g.save();g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,6.2832);g.clip();
  g.fillStyle='#fdfdff';g.fillRect(cx-rx-1,cy-ry-1,rx*2+2,ry*2+2);
  const ir=rx*.84,gr=g.createLinearGradient(0,cy-ry,0,cy+ry);gr.addColorStop(0,shade(ic,.45));gr.addColorStop(.55,ic);gr.addColorStop(1,shade(ic,1.5));
  g.fillStyle=gr;g.beginPath();g.ellipse(cx+.15,cy+.35,ir,ry*.96,0,0,6.2832);g.fill();
  if(o.eye==='cast'){const rg=g.createRadialGradient(cx,cy+.3,0,cx,cy+.3,ry);rg.addColorStop(0,'#ffffff');rg.addColorStop(.6,'rgba(255,255,255,.9)');rg.addColorStop(1,shade(ic,1.2));g.fillStyle=rg;g.beginPath();g.ellipse(cx,cy+.3,rx,ry,0,0,6.2832);g.fill()}
  else{g.fillStyle='#1c1018';g.beginPath();g.ellipse(cx+.2,cy+.5,ir*.45,ry*.55,0,0,6.2832);g.fill();
   g.fillStyle='rgba(30,16,28,.4)';g.fillRect(cx-rx-1,cy-ry-1,rx*2+2,ry*.62)}
  g.fillStyle='#ffffff';g.beginPath();g.arc(cx-ir*.38,cy-ry*.3,.75,0,6.2832);g.fill();g.beginPath();g.arc(cx+ir*.42,cy+ry*.45,.38,0,6.2832);g.fill();
  g.restore();
  const tl=ang?(sd<0?-.35:.35)*0:0,inner=sd<0?1:-1; // lid
  ln(g,[[cx-rx-.5,cy-ry*.3+(ang&&inner<0?-.6:0)],[cx-rx*.3,cy-ry-.4],[cx+rx*.4,cy-ry-.4+(ang?.6:0)],[cx+rx+.3,cy-ry*.1+(ang?1:0)]],INK,1.15);
  ln(g,[[cx-rx*.8,cy+ry-.2],[cx+rx*.7,cy+ry-.1]],'rgba(60,30,40,.45)',.4);
  ln(g,[[cx+sd*(rx+.3),cy-ry*.35],[cx+sd*(rx+1.8),cy-ry-.8]],INK,.7);
  const by=cy-ry-2.1;
  if(sad)ln(g,[[cx-rx,by+.2],[cx+rx*.7,by-.9]],hairC,.8);else if(ang)ln(g,[[cx-rx*(inner<0?-.4:1),by+(inner<0?-.4:.1)],[cx+rx*(inner<0?1:-.2),by+(inner<0?.5:.3)]].map((q,k)=>k===0&&inner<0?[cx-rx,by-.8]:k===1&&inner>0?[cx+rx*.5,by+1]:q),hairC,.85);
  else ln(g,[[cx-rx,by+.3],[cx,by-.3],[cx+rx,by+.2]],hairC,.75);
 }
 g.fillStyle=shade(skin,.76);g.beginPath();g.moveTo(hx+6.3,hy+3.8);g.lineTo(hx+7.5,hy+5.3);g.lineTo(hx+5.7,hy+5.6);g.closePath();g.fill();
 if(o.mouth==='open'){fe(g,hx+3.4,hy+7.3,1.9,1.5,'#4a1824',true);fe(g,hx+3.4,hy+7.9,1.2,.6,'#e8606a',true)}
 else ln(g,[[hx+1.8,hy+7],[hx+3.4,hy+7.4],[hx+5,hy+6.8]],'#8a3a44',.7);
 const bl=g.createRadialGradient(hx-3,hy+5,0,hx-3,hy+5,2.6);bl.addColorStop(0,'rgba(255,110,130,.38)');bl.addColorStop(1,'rgba(255,110,130,0)');g.fillStyle=bl;g.fillRect(hx-6,hy+2,6,6);
 const br=g.createRadialGradient(hx+5,hy+5,0,hx+5,hy+5,2.2);br.addColorStop(0,'rgba(255,110,130,.3)');br.addColorStop(1,'rgba(255,110,130,0)');g.fillStyle=br;g.fillRect(hx+2.5,hy+2.5,5,5);
}
/* ---------- the figure ---------- */
function paintHuman(g,p,x,L,i){
 const wp=x.wp||'none',o=humanPose(i,wp);
 const skin=L.skull?'#e9e2c8':(p.s||'#f0cfa8'),skinS=shade(skin,.82);
 const bw=L.build==='heavy'?1.22:L.build==='slim'?.9:1,lw=L.build==='heavy'?1.18:L.build==='slim'?.92:1;
 const CX=25,dy=o.dy,lean=o.lean,S=[CX+lean*.7+1,31+dy],Hp=[CX+lean*.3,50+dy];
 const hx=S[0]+1.4+lean*.15,hy=S[1]-14.6,hc=L.hc||p.d||'#3a2a30',st=L.hair||(x.bald?'none':'short');
 const cloth=L.skull?'#d6cfb2':p.a,skirtC=L.skull?'#6a5440':p.a,cloth2=shade(cloth,.78),trim=p.c||'#e8c060',legc=x.legc||p.b||shade(p.a,.6),bootc=x.legc?shade(x.legc,.8):(p.boot||shade(p.d||'#3a2418',1.7));
 const scarf=L.scarf||x.scarf;
 // ---- back layers
 if(L.wings){const f=(i%4<2?-4:2)+((i>>1)%2)*1.5,bc=shade(p.a,.75);
  fp(g,[[S[0]-2,S[1]+2],[S[0]-9,S[1]-12+f],[S[0]-12,S[1]-7+f],[S[0]-17,S[1]-6+f],[S[0]-14,S[1]+1],[S[0]-19,S[1]+5+f],[S[0]-9,S[1]+8],[S[0]-2,S[1]+9]],bc,.12);
  ln(g,[[S[0]-3,S[1]+3],[S[0]-9,S[1]-10+f]],shade(bc,.6),.7);ln(g,[[S[0]-3,S[1]+4],[S[0]-16,S[1]-5+f]],shade(bc,.6),.6);ln(g,[[S[0]-3,S[1]+5],[S[0]-17,S[1]+5+f]],shade(bc,.6),.6)}
 if(x.cape||L.cape){const w=o.sc*.9,cc=p.c2||shade(p.c,.5);
  ribbon(g,[[S[0]-3,S[1]-1],[S[0]-6-w*.3,S[1]+9],[S[0]-9-w*.7,S[1]+19],[S[0]-11-w,S[1]+28],[S[0]-12-w*1.2,S[1]+34]],5,9,shade(cc,.7),.15,.1);
  ribbon(g,[[S[0]-3,S[1]],[S[0]-5.5-w*.3,S[1]+9],[S[0]-8-w*.7,S[1]+19],[S[0]-9.6-w,S[1]+27]],3.6,6.4,cc,.15,.1)}
 if(x.quiver){cap(g,S[0]-4,S[1]-4,S[0]-9,S[1]+13,2.4,2.1,'#6a4222');ln(g,[[S[0]-4.5,S[1]-3],[S[0]-8.6,S[1]+11]],'#a87442',.7);for(let k=0;k<3;k++){cap(g,S[0]-5-k*1.5,S[1]-4,S[0]-4-k*1.4,S[1]-10,.5,.5,'#cdb48a');fp(g,[[S[0]-6.2-k*1.5,S[1]-10],[S[0]-4.2-k*1.4,S[1]-12.4],[S[0]-3.6-k*1.4,S[1]-9.4]],'#e8f0ff',.05)}}
 if(L.pack){fp(g,[[S[0]-14,S[1]-2],[S[0]-5,S[1]-3],[S[0]-4,S[1]+17],[S[0]-14,S[1]+19]],'#8a5a32',.25);fp(g,[[S[0]-14,S[1]-2],[S[0]-5,S[1]-3],[S[0]-5,S[1]+3],[S[0]-14,S[1]+4]],'#a8723e',.2);ln(g,[[S[0]-14,S[1]+7],[S[0]-5,S[1]+6]],'#4a2c16',.8);fe(g,S[0]-9.5,S[1]+7,1.2,1.2,'#e8c060');fp(g,[[S[0]-12,S[1]-5],[S[0]-7,S[1]-6],[S[0]-7,S[1]-3],[S[0]-12,S[1]-2]],'#6a8a5a',.3)}
 if(L.tail){const sw=o.hs;ribbon(g,[[Hp[0]-3,Hp[1]-1],[Hp[0]-8-sw*.5,Hp[1]+3],[Hp[0]-13-sw,Hp[1]+2],[Hp[0]-17-sw*1.2,Hp[1]-3]],1.4,.5,p.a,.2);fp(g,[[Hp[0]-16-sw*1.2,Hp[1]-2],[Hp[0]-21-sw*1.2,Hp[1]-6],[Hp[0]-18-sw*1.2,Hp[1]-.5]],trim,.1)}
 const headT=()=>{g.translate(hx,hy+7);g.scale(1.06,1.06);g.translate(-hx,-(hy+7))};
 if(!L.skull&&!L.helm){g.save();headT();hairBack(g,st,hc,hx,hy,o);g.restore()}
 const sN=[S[0]+.5,S[1]-3];
 if(scarf){const dr=3+o.sc*1.2,pts=[];for(let k=0;k<=8;k++){const t=k/8;pts.push([sN[0]-3-t*(11+o.sc*1.5),sN[1]+2+t*(4.2+o.sc*.25)+Math.sin(t*5+o.sw*1.2)*2.0*t+t*t*3.2])}ribbon(g,pts,2.7,3.8,shade(scarf,.75),.2,.22);ribbon(g,pts.map(q=>[q[0],q[1]-.5]),1.9,2.8,scarf,.2,.22)}
 // ---- far leg
 const hipF=[Hp[0]+1.8,Hp[1]],hipB=[Hp[0]-1.8,Hp[1]];
 const leg=(h,f,front)=>{
  const k=ik(h[0],h[1],f[0],f[1]-2.4,13.4,13.4,-1),lc=front?legc:shade(legc,.72),bc=front?bootc:shade(bootc,.72);
  if(L.robe)return;
  cap(g,h[0],h[1],k.kx,k.ky,3.5*lw,2.7*lw,lc);
  cap(g,k.kx,k.ky,k.fx-.5,k.fy-1,2.7*lw,2.1*lw,bc);
  cap(g,k.kx,k.ky,k.fx-.5,k.fy-1,3.0*lw,2.4*lw,bc);
  fp(g,[[k.fx-3.5,k.fy-4.2],[k.fx+1,k.fy-4.4],[k.fx+6,k.fy-1.6],[k.fx+6.8,k.fy+.5],[k.fx-3.4,k.fy+.5]],bc,.22);
  fp(g,[[k.fx-3.5,k.fy-.2],[k.fx+6.8,k.fy-.2],[k.fx+6.8,k.fy+.8],[k.fx-3.5,k.fy+.8]],'#2a1a1e',.05);
  if(!L.skull&&!L.ghost)ln(g,[[k.kx-2.4*lw,k.ky+1.5],[k.kx+2.4*lw,k.ky+1.2]],trim,.7);
 };
 leg(hipB,o.fB,false);
 // ---- far arm
 const arm=(sh,h,front,dir)=>{
  const k=ik(sh[0],sh[1],h[0],h[1],9.6,9.2,dir),ac=front?cloth:cloth2,rr=2.5*lw;
  cap(g,sh[0],sh[1],k.kx,k.ky,rr+.2,rr,ac);
  cap(g,k.kx,k.ky,k.fx,k.fy,rr-.1,rr-.55,front?shade(trim,.9):shade(trim,.7));
  cap(g,k.kx,k.ky,k.fx,k.fy,rr-.7,rr-1.1,front?skin:skinS);
  if(L.claws){for(let c=0;c<3;c++)fp(g,[[k.fx+c-1,k.fy+1],[k.fx+c*1.5-.8,k.fy+5],[k.fx+c+.8,k.fy+1.4]],'#e8e0d0',.05)}
  fe(g,k.fx,k.fy,2.1,2.1,front?skin:skinS);return k};
 const shF=[S[0]+3.2*bw,S[1]+1.2],shB=[S[0]-4.2*bw,S[1]+1.2];
 const hB=[S[0]+o.hb[0],S[1]+o.hb[1]],hF=[S[0]+o.hf[0],S[1]+o.hf[1]];
 const sh=x.shield&&!(wp==='bow'||wp==='staff'||wp==='greatsword'||wp==='warhammer');
 const kb=arm(shB,hB,false,1);
 if(sh){const bx=kb.fx-3,by=kb.fy;fp(g,[[bx-7,by-8],[bx+6,by-8],[bx+6,by+3],[bx,by+11],[bx-7,by+3]],shade(x.shield,.7),.2);fp(g,[[bx-5.6,by-6.6],[bx+4.6,by-6.6],[bx+4.6,by+2.4],[bx,by+9],[bx-5.6,by+2.4]],x.shield,.2);fe(g,bx,by,2.2,2.2,trim);ln(g,[[bx-5.6,by-6.6],[bx+4.6,by-6.6],[bx+4.6,by+2.4],[bx,by+9],[bx-5.6,by+2.4],[bx-5.6,by-6.6]],shade(x.shield,1.5),.6)}
 if(x.tome&&!sh||L.tome&&!sh){fp(g,[[kb.fx-5,kb.fy-2],[kb.fx+3,kb.fy-4],[kb.fx+4,kb.fy+6],[kb.fx-4,kb.fy+8]],'#7a2a5a',.15);fp(g,[[kb.fx-4,kb.fy-1],[kb.fx+2,kb.fy-3],[kb.fx+3,kb.fy+5],[kb.fx-3,kb.fy+6.6]],'#efe4c8',.1);ln(g,[[kb.fx-2.5,kb.fy+1],[kb.fx+1.5,kb.fy]],'#7a5a4a',.4);ln(g,[[kb.fx-2.5,kb.fy+3],[kb.fx+1.8,kb.fy+2]],'#7a5a4a',.4)}
 // ---- torso
 const wob=Math.sin(o.sw*1.1)*.9,mid=[(S[0]+Hp[0])/2,(S[1]+Hp[1])/2];
 if(L.robe){
  fp(g,[[S[0]-7,S[1]-1],[S[0]+6.5,S[1]-1.5],[Hp[0]+7,Hp[1]],[Hp[0]+11+wob,GY-1],[Hp[0]-11-wob,GY-.5],[Hp[0]-6.5,Hp[1]]],cloth,.2);
  fp(g,[[Hp[0]+2,Hp[1]+3],[Hp[0]+8+wob,GY-1],[Hp[0]+11+wob,GY-1],[Hp[0]+5,Hp[1]]],shade(cloth,.78),.1);
  ln(g,[[Hp[0]-10-wob,GY-3],[Hp[0]+10+wob,GY-3.4]],trim,1.2);
  fe(g,o.fF[0]+1,GY-.8,3.2,1.6,bootc);fe(g,o.fB[0]+1,GY-.8,3.2,1.6,shade(bootc,.7));
 }
 fp(g,[[S[0]-7*bw,S[1]-1.4],[S[0]+.5,S[1]-2.8],[S[0]+7*bw,S[1]-1],[S[0]+6.4*bw,S[1]+6],[mid[0]+5*bw,mid[1]+7],[Hp[0]+6,Hp[1]-1],[Hp[0]-6,Hp[1]-1],[mid[0]-5.2*bw,mid[1]+7],[S[0]-6.6*bw,S[1]+6]],shade(cloth,.72),.22);
 fp(g,[[S[0]-6.6*bw,S[1]-1],[S[0]+.5,S[1]-2.4],[S[0]+3.6,S[1]-1],[S[0]+3.8,S[1]+6],[mid[0]+2.6,mid[1]+7],[Hp[0]+3,Hp[1]-1],[Hp[0]-5.6,Hp[1]-1],[mid[0]-4.6*bw,mid[1]+7],[S[0]-6.2*bw,S[1]+6]],cloth,.22);
 ln(g,[[S[0]-6*bw,S[1]+.5],[S[0]-5.4*bw,S[1]+7],[mid[0]-4*bw,mid[1]+6]],shade(cloth,1.4),.6);
 if(L.skull){for(let k=0;k<4;k++){const yy=S[1]+1.5+k*2.7;ln(g,[[S[0]-5*bw,yy],[S[0]-1,yy+1.6],[S[0]+4.4*bw,yy+.4]],'#5a5242',.8)}ln(g,[[S[0]-.5,S[1]-1.4],[S[0]-.5+lean*.1,S[1]+11]],'#5a5242',1.1)}
 // chest trim, harness, belt
 if(!L.skull)ln(g,[[S[0]-3,S[1]-1.6],[S[0]+1.6,S[1]+1.5],[S[0]+4.6,S[1]+8],[mid[0]+3,mid[1]+8]],trim,.9);
 if(L.apron||x.apron)fp(g,[[S[0]-4*bw,S[1]+3],[S[0]+4.4*bw,S[1]+3],[Hp[0]+5,Hp[1]+14],[Hp[0]-5,Hp[1]+14]],L.apron,.2);
 if(x.cuirass)fp(g,[[S[0]-5,S[1]],[S[0]+5,S[1]],[mid[0]+4,mid[1]+5],[mid[0]-4,mid[1]+5]],x.cuirass,.2);
 cap(g,Hp[0]-6.4,Hp[1]-1.6,Hp[0]+6.4,Hp[1]-1.8,1.5,1.5,'#4a2c1a');fp(g,[[Hp[0]+.6,Hp[1]-4],[Hp[0]+4.4,Hp[1]-4],[Hp[0]+4.4,Hp[1]+.8],[Hp[0]+.6,Hp[1]+.8]],'#e8c060',.22);fe(g,Hp[0]+2.6,Hp[1]-1.6,.9,.9,'#4a2c1a',true);
 // ---- near leg
 leg(hipF,o.fF,true);
 if(!L.robe){
  fp(g,[[Hp[0]-6.5,Hp[1]-3],[Hp[0]+7,Hp[1]-3],[Hp[0]+9.5+wob,Hp[1]+10.5],[Hp[0]+2.4,Hp[1]+7.4],[Hp[0]-.6,Hp[1]+11.6],[Hp[0]-9.4-wob*.6,Hp[1]+10]],shade(skirtC,.7),.2);
  fp(g,[[Hp[0]-5.6,Hp[1]-3],[Hp[0]+2.2,Hp[1]-3],[Hp[0]+3.2,Hp[1]+9],[Hp[0]-.6,Hp[1]+11.6],[Hp[0]-8.6-wob*.6,Hp[1]+10]],skirtC,.2);
  ln(g,[[Hp[0]-9-wob*.6,Hp[1]+9.8],[Hp[0]-.6,Hp[1]+11.4],[Hp[0]+3,Hp[1]+8.6]],trim,1.0);ln(g,[[Hp[0]+3,Hp[1]+8.6],[Hp[0]+9+wob,Hp[1]+10.2]],shade(trim,.8),.9);
  for(const q of[-6,-2.6])ln(g,[[Hp[0]+q,Hp[1]+7],[Hp[0]+q*.95,Hp[1]+9.4]],shade(trim,.8),.5);
 }
 // pauldrons / armor plates
 const psh=x.plate||x.helm||L.helm;
 if(psh){const pc=p.pauld||shade(p.a,1.45);fp(g,[[shF[0]-4,shF[1]-4],[shF[0]+3,shF[1]-4.4],[shF[0]+6.8,shF[1]],[shF[0]+6,shF[1]+4.6],[shF[0]-3.4,shF[1]+4]],pc,.35);ln(g,[[shF[0]-3.4,shF[1]-3.4],[shF[0]+2.6,shF[1]-3.9],[shF[0]+6,shF[1]-.4]],'rgba(255,255,255,.55)',.7);ln(g,[[shF[0]-3,shF[1]+4],[shF[0]+5.8,shF[1]+4.4]],trim,.8)}
 // ---- neck + head
 g.save();headT();
 cap(g,S[0]+.4,S[1]-4,hx-.8,hy+6,2.7,2.4,skinS);
 const hp=[];for(let k=0;k<24;k++){const a=k/24*6.2832,s=Math.sin(a),c=Math.cos(a);hp.push([hx+6.9*c*(s>0?1-.2*s*s:1),hy+7.2*s*(s>0?1.12:1)-(s>0?.2:0)])}
 if(L.wings&&false){}
 if(L.ears){const lg=L.ears==='long';fp(g,[[hx-6,hy-1.5],[hx-6-(lg?9:4),hy-4-(lg?3:0)],[hx-6.4,hy+3.4]],skin,.15);fp(g,[[hx-6,hy-.5],[hx-6-(lg?6:2.6),hy-3-(lg?2:0)],[hx-6.2,hy+2]],shade(skin,.9),.15)}
 if(L.horns){fp(g,[[hx-5,hy-6],[hx-9,hy-17],[hx-1.6,hy-8.6]],'#4a2a2a',.12);fp(g,[[hx+2.4,hy-8.6],[hx+9,hy-16.5],[hx+6.6,hy-5.6]],'#4a2a2a',.12);fp(g,[[hx-5,hy-6],[hx-8,hy-14],[hx-3.4,hy-8]],'#a8705a',.12)}
 if(L.skull){
  fp(g,hp,skin,.25);fp(g,[[hx-5,hy+5],[hx+5.4,hy+5],[hx+4,hy+9.4],[hx-3,hy+9.8]],shade(skin,.88),.25);
  fe(g,hx-2,hy+1.6,2.7,3.2,'#241a2a',true);fe(g,hx+4,hy+1.6,2.2,2.8,'#241a2a',true);fe(g,hx-2,hy+2.2,1,1.2,p.e||'#ff5a3a',true);fe(g,hx+4,hy+2.2,.9,1.1,p.e||'#ff5a3a',true);
  fp(g,[[hx+.6,hy+5],[hx+2.4,hy+5],[hx+1.5,hy+7]],'#241a2a',.05);for(let k=0;k<6;k++)ln(g,[[hx-3+k*1.6,hy+8.6],[hx-3+k*1.6,hy+10]],'#241a2a',.5);ln(g,[[hx-4.5,hy+8.7],[hx+6,hy+8.7]],'#241a2a',.5);
  ln(g,[[hx-1,hy-6],[hx+.4,hy-3.2]],shade(skin,.7),.5);
 }else{
  fp(g,hp,skin,.25);
  fp(g,[[hx-6.8,hy+1],[hx-5,hy+6],[hx-1.5,hy+9.4],[hx-5.4,hy+8.6],[hx-7.2,hy+4.4]],shade(skin,.88),.2);
  fp(g,[[hx-7,hy-3.5],[hx+7.4,hy-4.4],[hx+7.2,hy-1],[hx-7,hy-.6]],shade(skin,.84),.2);
 }
 if(!L.skull)drawFace(g,L,p,hx,hy,o,skin);
 else if(o.mouth==='open')fe(g,hx+2,hy+9.6,2.6,1.4,'#241a2a',true);
 if(!L.skull&&!L.helm&&!L.hood&&!x.helm)hairFront(g,st,hc,hx,hy,o);
 if(L.bandana){fp(g,[[hx-7.4,hy-6],[hx+7.4,hy-6.4],[hx+7.4,hy-2.4],[hx-7.4,hy-2]],L.bandana,.2);ribbon(g,[[hx-7,hy-4],[hx-11-o.hs*.4,hy-2],[hx-15-o.hs*.6,hy+1]],1.4,.6,L.bandana,.2)}
 if(L.hood){fp(g,[[hx-8.4,hy+7],[hx-8.6,hy-5],[hx-4,hy-11.4],[hx+3,hy-12.4],[hx+8,hy-7.6],[hx+8.6,hy+3.5],[hx+6,hy-3.4],[hx+3,hy-7.4],[hx-3,hy-7.6],[hx-6,hy-2.6]],p.a,.22);fp(g,[[hx-8.4,hy+7],[hx-8.6,hy-5],[hx-6,hy-8.6],[hx-5.6,hy+4]],shade(p.a,.7),.2);ln(g,[[hx-6,hy-7.6],[hx,hy-9.4],[hx+7,hy-5.6]],trim,.7);hairFront(g,L.hair==='none'?'short':(L.hair||'short'),hc,hx,hy+.6,Object.assign({},o,{hs:0}))}
 if(L.helm==='full'){
  fp(g,[[hx-8.2,hy+8],[hx-8.6,hy-5],[hx-4.4,hy-11.6],[hx+3.6,hy-12],[hx+8.4,hy-6],[hx+8.6,hy+8],[hx+5.4,hy+10.6],[hx-5.4,hy+10.6]],p.a,.2);
  fp(g,[[hx-8.4,hy+1],[hx-8.6,hy-5],[hx-4.4,hy-11.6],[hx-1.6,hy-11.2],[hx-5.6,hy-3.4],[hx-5.6,hy+2]],shade(p.a,1.45),.2);
  fp(g,[[hx-6.4,hy-.4],[hx+7,hy-.8],[hx+7,hy+2.8],[hx-6.4,hy+3.2]],'#1a1218',.12);fp(g,[[hx-2.4,hy-.4],[hx+.4,hy-.4],[hx+.4,hy+9],[hx-2.4,hy+9]],shade(p.a,.78),.1);
  ln(g,[[hx-5,hy+5],[hx-5,hy+9]],'#1a1218',.5);ln(g,[[hx+3,hy+4.6],[hx+3,hy+9]],'#1a1218',.5);
  ribbon(g,[[hx,hy-11],[hx-3-o.hs*.5,hy-16],[hx-8-o.hs,hy-15],[hx-12-o.hs*1.4,hy-10]],1.6,.5,p.c,.2,.3);
  fe(g,hx-3,hy+1.5,1.2,.7,p.e||'#fff',true);fe(g,hx+4,hy+1.5,1.2,.7,p.e||'#fff',true);
 }
 if(x.helm&&!L.helm){const hcl=x.helm;
  fp(g,[[hx-8,hy-1],[hx-8.4,hy-7],[hx-3.6,hy-11.6],[hx+3.6,hy-11.8],[hx+8.4,hy-7.6],[hx+8.4,hy-3.4],[hx+3,hy-5.2],[hx-3,hy-5.2]],hcl,.2);
  fp(g,[[hx-8.2,hy-3],[hx-8.4,hy-7],[hx-3.6,hy-11.6],[hx-1,hy-11.2],[hx-5,hy-6]],shade(hcl,1.5),.2);
  cap(g,hx-8,hy-4,hx+8.4,hy-4.6,.9,.9,shade(hcl,.6));
  fp(g,[[hx-7.6,hy-3],[hx-13,hy-8-Math.abs(o.hs)*.4],[hx-11.4,hy-3.4],[hx-14,hy+.4],[hx-8,hy+1]],'#f4f0e0',.1);fp(g,[[hx-7.6,hy-3],[hx-11,hy-6.4],[hx-9.8,hy-3.4],[hx-12,hy-.4],[hx-8,hy+.4]],'#ffffff',.1);
  fe(g,hx+1,hy-8,1.4,1.4,p.c,true)}
 if(L.hat){const hcol=L.hat;fe(g,hx,hy-6,13,3.6,shade(hcol,.7));fp(g,[[hx-7.4,hy-6.4],[hx+7,hy-6.6],[hx+5.4,hy-15],[hx-5,hy-15]],hcol,.3);fp(g,[[hx-7,hy-7],[hx-3.4,hy-7],[hx-3.4,hy-14.4],[hx-5,hy-14.4]],shade(hcol,1.35),.2);cap(g,hx-7.6,hy-7.4,hx+7.2,hy-7.6,1.3,1.3,'#7a3a2a');ribbon(g,[[hx+5,hy-9],[hx+9,hy-12],[hx+12,hy-9]],1.1,.3,'#e8c060',.2)}
 if(L.goggles){cap(g,hx-8,hy-6,hx+8,hy-6.4,.9,.9,'#3a3a44');fe(g,hx-1.6,hy-6.4,3.5,3.1,'#3a4a58');fe(g,hx-1.6,hy-6.4,2.7,2.4,'#2a8aaa');fe(g,hx-2.6,hy-7.2,1,.8,'#d8faff',true);fe(g,hx+4.6,hy-6.6,3,2.8,'#3a4a58');fe(g,hx+4.6,hy-6.6,2.2,2.1,'#2a8aaa')}
 if(L.circlet){cap(g,hx-7.6,hy-5.4,hx+7.8,hy-5.8,.7,.7,'#ffd24a');fe(g,hx+.6,hy-6.6,1.7,1.9,'#7affd0')}
 if(L.beard)fp(g,[[hx-6,hy+4.6],[hx+6,hy+4.6],[hx+5,hy+11.5],[hx,hy+13.6],[hx-5,hy+11]],shade(hc,1.1),.3);
 g.restore();
 // scarf wrap (front)
 if(scarf){fp(g,[[S[0]-6.2,S[1]-4.4],[S[0]+5.8,S[1]-4.6],[S[0]+6.6,S[1]-.2],[S[0]-6,S[1]+.2]],scarf,.3);ln(g,[[S[0]-6,S[1]-.2],[S[0]+6,S[1]-.8]],shade(scarf,.7),.6);
  ribbon(g,[[S[0]+2.4,S[1]-.4],[S[0]+3.4+Math.sin(o.sw)*.8,S[1]+5],[S[0]+3.6+Math.sin(o.sw)*1.2,S[1]+10]],1.9,2.1,scarf,.2)}
 // ---- near arm + weapon
 const dir=(hF[1]<S[1]-2||o.fx==='slash1')?-1:1;
 const kk=arm(shF,hF,true,dir>0?1:-1);
 if(o.two&&i>=10&&i<17){const k2=ik(shB[0],shB[1],hB[0],hB[1],9.4,9,1);fe(g,k2.fx,k2.fy,2.1,2.1,skinS)}
 drawWeapon(g,wp,hF[0],hF[1],o.wa,p,o);
 fe(g,hF[0],hF[1],2.15,2.15,skin);ln(g,[[hF[0]-1.4,hF[1]+.4],[hF[0]+1.4,hF[1]+.6]],shade(skin,.74),.45);
}
/* ---------- effects drawn on top of the inked frame ---------- */
function humanFx(g,p,x,i){
 const o=humanPose(i,x.wp||'none');if(!o.fx)return;
 const glow=p.c||'#ffe6a0',S=[26+o.lean*.7,31+o.dy];
 const arc=(R,t0,t1,a0,a1,cx,cy,col)=>{g.beginPath();g.arc(cx,cy,R,a0,a1);g.arc(cx+(a1>a0?-1:1)*.6,cy,R*t0,a1,a0,true);g.closePath();
  const gr=g.createRadialGradient(cx,cy,R*t0,cx,cy,R);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.7,col);gr.addColorStop(1,'rgba(255,255,255,.95)');g.fillStyle=gr;g.fill()};
 g.save();
 if(o.fx==='slash1'){arc(23,.55,0,-2.5,.75,S[0]+1,S[1]+6,glow);arc(19,.7,0,-2.1,.45,S[0]+1,S[1]+6,'rgba(255,255,255,.75)')}
 else if(o.fx==='slash2'){arc(22,.55,0,-.35,1.9,S[0]+3,S[1]+6,glow);arc(18,.7,0,-.1,1.6,S[0]+3,S[1]+6,'rgba(255,255,255,.6)')}
 else if(o.fx==='shot'){g.globalAlpha=.85;cap(g,S[0]+20,S[1]+4,S[0]+36,S[1]+4,.6,.2,'#ffffff');cap(g,S[0]+22,S[1]+6.5,S[0]+31,S[1]+6.5,.4,.1,glow);g.globalAlpha=1}
 else if(o.fx.startsWith('orb')){
  const k=+o.fx[3],wp=x.wp||'none',hf=[S[0]+o.hf[0],S[1]+o.hf[1]];
  const tx=wp==='staff'?hf[0]+Math.cos(o.wa)*30:wp==='wand'?hf[0]+Math.cos(o.wa)*14:hf[0]+4,ty=wp==='staff'?hf[1]+Math.sin(o.wa)*30:wp==='wand'?hf[1]+Math.sin(o.wa)*14:hf[1];
  const r=[3.4,7,4.6][k];g.globalAlpha=.3;fe(g,tx+1,ty,r+4,r+4,glow,true);g.globalAlpha=.75;fe(g,tx+1,ty,r+1,r+1,glow,true);g.globalAlpha=1;fe(g,tx+1,ty,r*.55,r*.55,'#ffffff',true);
  if(k===1){for(let s=0;s<8;s++){const a=s*.8+.3;g.fillStyle=s%2?'#ffffff':glow;g.beginPath();g.arc(tx+1+Math.cos(a)*(r+5),ty+Math.sin(a)*(r+5),.9,0,6.2832);g.fill()}}
 }
 g.restore();
}
/* ---------- brush texture + ink outline ---------- */
let BRUSHC=null;
function brushPat(g){
 if(!BRUSHC){const c=C2(96,96),b=c.getContext('2d'),r=mulberry(77);
  for(let n=0;n<300;n++){const x=r()*96,y=r()*96,l=4+r()*12,a=r()*6.28;b.strokeStyle=r()<.5?'rgba(0,0,0,.5)':'rgba(255,255,255,.5)';b.lineWidth=1+r()*2.4;b.beginPath();b.moveTo(x,y);b.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);b.stroke()}BRUSHC=c}
 return g.createPattern(BRUSHC,'repeat');
}
function inkOutline(fr,R,col){
 const W=fr.width,H=fr.height,ol=C2(W,H),og=ol.getContext('2d');
 for(let k=0;k<16;k++){const a=k/16*6.2832;og.drawImage(fr,Math.cos(a)*R,Math.sin(a)*R)}
 og.globalCompositeOperation='source-in';og.fillStyle=col;og.fillRect(0,0,W,H);return ol;
}
function makeHumanAtlas(p,x,key){
 if(key&&SPRCACHE[key])return SPRCACHE[key];
 const L=Object.assign({},LOOK[x.look||'player']||{},x.L||{}),FW=VW*VK,FH=VH*VK;
 const cv=C2(FW*VN,FH),og=cv.getContext('2d'),fr=C2(FW,FH),fg=fr.getContext('2d');
 const pat=brushPat(fg),ink=shade(p.d&&p.d.charAt(0)==='#'?p.d:'#2a1620',.45);
 for(let i=0;i<VN;i++){
  fg.clearRect(0,0,FW,FH);fg.save();fg.scale(VK,VK);fg.translate(4,4);paintHuman(fg,p,x,L,i);fg.restore();
  fg.save();fg.globalCompositeOperation='source-atop';fg.globalAlpha=.22;fg.fillStyle=pat;fg.fillRect(0,0,FW,FH);fg.restore();
  const ol=inkOutline(fr,2.45,L.ghost?'#2a4a68':INK);
  const fc=C2(FW,FH),cg=fc.getContext('2d');cg.drawImage(ol,0,0);cg.drawImage(fr,0,0);
  cg.save();cg.scale(VK,VK);cg.translate(4,4);humanFx(cg,p,x,i);cg.restore();
  og.drawImage(fc,i*FW,0);
 }
 const sp={cv,fw:FW,fh:FH,shape:'human',ppu:100,smooth:true,anim:HANIM,n:VN,human:true,k:L.small||1};
 if(key)SPRCACHE[key]=sp;return sp;
}
/* ---------- painterly softening for the non-humanoid pixel shapes and props ---------- */
function boxBlur(src,W,H,r){
 if(r<1)return src;const out=new Float32Array(W*H),tmp=new Float32Array(W*H),n=2*r+1;
 for(let y=0;y<H;y++){let s=0;const o=y*W;for(let x=-r;x<=r;x++)s+=src[o+Math.min(W-1,Math.max(0,x))];for(let x=0;x<W;x++){tmp[o+x]=s/n;s+=src[o+Math.min(W-1,x+r+1)]-src[o+Math.max(0,x-r)]}}
 for(let x=0;x<W;x++){let s=0;for(let y=-r;y<=r;y++)s+=tmp[Math.min(H-1,Math.max(0,y))*W+x];for(let y=0;y<H;y++){out[y*W+x]=s/n;s+=tmp[Math.min(H-1,y+r+1)*W+x]-tmp[Math.max(0,y-r)*W+x]}}
 return out;
}
function paintFrame(id,W,H,K,oc,opt){
 const d=id.data,n=W*H,rb=Math.max(1,Math.round(K*.5));
 const A=new Float32Array(n),R=new Float32Array(n),G=new Float32Array(n),B=new Float32Array(n);
 for(let i=0;i<n;i++){const a=d[i*4+3]/255;A[i]=a;R[i]=d[i*4]*a;G[i]=d[i*4+1]*a;B[i]=d[i*4+2]*a}
 const bA=boxBlur(boxBlur(A,W,H,rb),W,H,rb),bR=boxBlur(R,W,H,rb),bG=boxBlur(G,W,H,rb),bB=boxBlur(B,W,H,rb);
 const hf=boxBlur(boxBlur(A,W,H,Math.round(K*1.5)),W,H,Math.round(K*1.5)),ob=boxBlur(A,W,H,Math.max(2,Math.round(K*.62)));
 const out=[(parseInt(oc.slice(1),16)>>16)&255,(parseInt(oc.slice(1),16)>>8)&255,parseInt(oc.slice(1),16)&255],rr=Math.round(K*1.5),sh=opt.shade==null?1:opt.shade;
 let y0=H,y1=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(bA[y*W+x]>.5){if(y<y0)y0=y;if(y>y1)y1=y}
 const sp=Math.max(1,y1-y0);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x,o=i*4,ba=bA[i];
  const m=ba<.4?0:ba>.6?1:(ba-.4)/.2;
  if(m>0){
   const aa=bA[i]>.02?bA[i]:1;
   let r=bR[i]/aa,g=bG[i]/aa,b=bB[i]/aa;
   const a0=A[i];if(a0>.7){r=r*.55+d[o]*.45;g=g*.55+d[o+1]*.45;b=b*.55+d[o+2]*.45}
   const gx=hf[y*W+Math.min(W-1,x+1)]-hf[y*W+Math.max(0,x-1)],gy=hf[Math.min(H-1,y+1)*W+x]-hf[Math.max(0,y-1)*W+x];
   let k=1+sh*(gx*.55+gy*.83)*rr*1.05;k=k<.7?.7:k>1.3?1.3:k;
   k*=1.1-.3*((y-y0)/sp)*sh;
   const nz=1+(((x*374761393+y*668265263)>>>0)%1000/1000-.5)*.07+(Math.sin(x*.5+y*.31)*Math.sin(y*.43-x*.2))*.025;k*=nz;
   d[o]=Math.min(255,r*k);d[o+1]=Math.min(255,g*k);d[o+2]=Math.min(255,b*k);d[o+3]=Math.round(m*255);
  }else{
   const ol=ob[i];
   if(ol>.045){const t=ol>.2?1:(ol-.045)/.155;d[o]=out[0];d[o+1]=out[1];d[o+2]=out[2];d[o+3]=Math.round(t*255)}else d[o+3]=0;
  }
 }
}
function paintify(cv,fw,fh,n,K,oc,opt){
 opt=opt||{};const pad=Math.ceil(K*1.7),W=fw*K,H=fh*K,FW=W+pad*2,FH=H+pad*2;
 const out=C2(FW*n,FH),og=out.getContext('2d'),tmp=C2(FW,FH),tg=tmp.getContext('2d',{willReadFrequently:true});
 for(let i=0;i<n;i++){
  tg.clearRect(0,0,FW,FH);tg.imageSmoothingEnabled=true;tg.imageSmoothingQuality='high';
  tg.drawImage(cv,i*fw,0,fw,fh,pad,pad,W,H);
  const id=tg.getImageData(0,0,FW,FH);paintFrame(id,FW,FH,K,oc,opt);tg.putImageData(id,0,0);og.drawImage(tmp,i*FW,0);
 }
 return{cv:out,fw:FW,fh:FH,ppu:16*K,pad,smooth:true,n};
}
