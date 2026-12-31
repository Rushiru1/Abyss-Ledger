/* ---- painted gold coins: ground drops in three sizes, with a twinkle animation ---- */
const COINC={};
const COIN_FW=104,COIN_FH=80,COIN_N=4;
function coinDraw(g,x,y,r,rot,kind,shine){
 g.save();g.translate(x,y);g.rotate(rot);g.lineJoin='round';
 let rx=r,ry=r*.62;
 if(kind==='lean'){rx=r*.84;ry=r*.9}
 if(kind==='edge'){rx=r*.3;ry=r*.98}
 const th=kind==='edge'?0:Math.max(2.2,r*.26),INK='#2b1808';
 if(kind==='edge'){
  g.fillStyle=INK;g.strokeStyle=INK;g.lineWidth=3.2;g.beginPath();g.ellipse(0,0,rx,ry,0,0,6.2832);g.fill();g.stroke();
  const e=g.createLinearGradient(-rx,0,rx,0);e.addColorStop(0,'#7a4c10');e.addColorStop(.45,'#f6cc52');e.addColorStop(1,'#9a6516');
  g.fillStyle=e;g.beginPath();g.ellipse(0,0,rx*.86,ry*.94,0,0,6.2832);g.fill();
  g.strokeStyle='rgba(90,54,10,.7)';g.lineWidth=.9;for(let k=-3;k<=3;k++){g.beginPath();g.moveTo(-rx*.5,k*ry*.27);g.lineTo(rx*.5,k*ry*.27);g.stroke()}
  g.restore();return;
 }
 /* dark silhouette (ink) */
 g.fillStyle=INK;g.strokeStyle=INK;g.lineWidth=3.4;
 g.beginPath();g.ellipse(0,th,rx,ry,0,0,6.2832);g.fill();g.stroke();
 g.fillRect(-rx,0,rx*2,th);
 g.beginPath();g.moveTo(-rx,0);g.lineTo(-rx,th);g.moveTo(rx,0);g.lineTo(rx,th);g.stroke();
 g.beginPath();g.ellipse(0,0,rx,ry,0,0,6.2832);g.fill();g.stroke();
 /* milled side */
 const sd=g.createLinearGradient(0,0,0,th+ry);sd.addColorStop(0,'#d09a30');sd.addColorStop(1,'#6a410e');
 g.fillStyle=sd;g.beginPath();g.ellipse(0,th,rx,ry,0,0,6.2832);g.fill();g.fillRect(-rx,0,rx*2,th);
 g.strokeStyle='rgba(60,34,6,.55)';g.lineWidth=.8;
 for(let k=-4;k<=4;k++){const px=k*rx/4.4,py=Math.sqrt(Math.max(0,1-(px/rx)*(px/rx)))*ry;g.beginPath();g.moveTo(px,py);g.lineTo(px,py+th);g.stroke()}
 /* face */
 const f=g.createRadialGradient(-rx*.32,-ry*.4,1,0,0,rx*1.08);
 f.addColorStop(0,'#fff8c8');f.addColorStop(.3,'#ffdc5e');f.addColorStop(.72,'#eaa92a');f.addColorStop(1,'#b87a1a');
 g.fillStyle=f;g.beginPath();g.ellipse(0,0,rx,ry,0,0,6.2832);g.fill();
 /* bevel: lit upper-left, shaded lower-right */
 g.lineWidth=1.5;g.strokeStyle='#fff2a8';g.beginPath();g.ellipse(0,0,rx*.95,ry*.95,0,3.0,4.9);g.stroke();
 g.strokeStyle='#9a6414';g.beginPath();g.ellipse(0,0,rx*.95,ry*.95,0,-.15,1.85);g.stroke();
 /* inner ring + emblem */
 g.lineWidth=1.2;g.strokeStyle='#b97a1c';g.beginPath();g.ellipse(0,0,rx*.68,ry*.68,0,0,6.2832);g.stroke();
 g.strokeStyle='rgba(255,240,150,.8)';g.beginPath();g.ellipse(.5,.7,rx*.68,ry*.68,0,.2,2.2);g.stroke();
 const sx=rx*.34,sy=ry*.34,star=(ox,oy,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(ox,oy-sy);g.lineTo(ox+sx*.34,oy-sy*.3);g.lineTo(ox+sx,oy);g.lineTo(ox+sx*.34,oy+sy*.3);g.lineTo(ox,oy+sy);g.lineTo(ox-sx*.34,oy+sy*.3);g.lineTo(ox-sx,oy);g.lineTo(ox-sx*.34,oy-sy*.3);g.closePath();g.fill()};
 star(.5,.7,'#9a6414');star(0,0,'#d9962a');star(-.4,-.5,'#ffe68a');
 if(shine>0){g.globalCompositeOperation='lighter';const s=g.createRadialGradient(-rx*.2,-ry*.2,0,0,0,rx);s.addColorStop(0,`rgba(255,250,200,${.75*shine})`);s.addColorStop(1,'rgba(255,220,100,0)');g.fillStyle=s;g.beginPath();g.ellipse(0,0,rx,ry,0,0,6.2832);g.fill();g.globalCompositeOperation='source-over'}
 g.restore();
}
function coinSparkle(g,x,y,s){
 if(s<=0)return;
 g.save();g.globalCompositeOperation='lighter';
 const gl=g.createRadialGradient(x,y,0,x,y,7*s);gl.addColorStop(0,'rgba(255,248,190,.9)');gl.addColorStop(1,'rgba(255,210,90,0)');g.fillStyle=gl;g.beginPath();g.arc(x,y,7*s,0,6.2832);g.fill();
 g.globalCompositeOperation='source-over';g.fillStyle='#fffdf0';g.strokeStyle='#ffd24a';g.lineWidth=.7;
 const L=7.5*s,w=1.5*s;g.beginPath();g.moveTo(x,y-L);g.lineTo(x+w,y-w);g.lineTo(x+L,y);g.lineTo(x+w,y+w);g.lineTo(x,y+L);g.lineTo(x-w,y+w);g.lineTo(x-L,y);g.lineTo(x-w,y-w);g.closePath();g.fill();g.stroke();
 g.restore();
}
function coinGem(g,x,y,s,col){
 g.save();g.translate(x,y);g.lineJoin='round';g.lineWidth=2.6;g.strokeStyle='#2b1808';
 g.beginPath();g.moveTo(0,-5*s);g.lineTo(4.5*s,-1*s);g.lineTo(0,5*s);g.lineTo(-4.5*s,-1*s);g.closePath();g.fillStyle=col;g.fill();g.stroke();
 g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.moveTo(0,-4*s);g.lineTo(2*s,-1*s);g.lineTo(-.4*s,-.6*s);g.closePath();g.fill();
 g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.moveTo(0,5*s);g.lineTo(4.5*s,-1*s);g.lineTo(0,-.5*s);g.closePath();g.fill();
 g.restore();
}
/* tier 0 = a few coins, 1 = a pile, 2 = a hoard */
function coinSprite(tier){
 if(COINC[tier])return COINC[tier];
 const FW=COIN_FW,FH=COIN_FH,N=COIN_N,cv=document.createElement('canvas');cv.width=FW*N;cv.height=FH;
 const g=cv.getContext('2d');
 let sd=11+tier*97;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 const cx=FW/2,cy=FH-22,coins=[];
 const layers=[
  [{n:3,sp:13,y:2,r:11}],
  [{n:5,sp:21,y:3,r:11},{n:3,sp:12,y:-5,r:11},{n:1,sp:0,y:-12,r:11}],
  [{n:8,sp:32,y:4,r:11},{n:6,sp:24,y:-3,r:11},{n:4,sp:15,y:-10,r:11},{n:2,sp:7,y:-17,r:11},{n:1,sp:0,y:-23,r:11}]
 ][tier];
 layers.forEach((L,li)=>{for(let i=0;i<L.n;i++){
  const t=L.n===1?0:(i/(L.n-1)-.5)*2,kind=rn()<.14&&li>0?'lean':'flat';
  coins.push({x:cx+t*L.sp+(rn()-.5)*4,y:cy+L.y+(rn()-.5)*3+Math.abs(t)*3,r:L.r*(.92+rn()*.16),rot:(rn()-.5)*.5,kind,li})
 }});
 if(tier>=1)coins.splice(1,0,{x:cx-(tier===2?36:25),y:cy+3,r:11,rot:-.3,kind:'edge',li:0});
 if(tier>=1)coins.splice(2,0,{x:cx+(tier===2?37:26),y:cy+2,r:11,rot:.35,kind:'edge',li:0});
 coins.sort((a,b)=>a.li-b.li||a.y-b.y);
 for(let f=0;f<N;f++){
  g.save();g.translate(f*FW,0);g.beginPath();g.rect(0,0,FW,FH);g.clip();
  const sh=g.createRadialGradient(cx,cy+8,2,cx,cy+8,16+tier*14);sh.addColorStop(0,'rgba(24,10,2,.5)');sh.addColorStop(1,'rgba(24,10,2,0)');
  g.fillStyle=sh;g.save();g.translate(cx,cy+8);g.scale(1,.42);g.translate(-cx,-(cy+8));g.beginPath();g.arc(cx,cy+8,16+tier*14,0,6.2832);g.fill();g.restore();
  coins.forEach((c,i)=>coinDraw(g,c.x,c.y,c.r,c.rot,c.kind,((f*3+i)%coins.length)===1||((f+i*2)%7)===0?(f%2?.6:.9):0));
  if(tier===2){coinGem(g,cx-9,cy-7,1,'#e0405a');coinGem(g,cx+14,cy-3,.9,'#4aa8ff')}
  coins.forEach((c,i)=>{if(i%3===1){const ph=(f+i)%N,s=ph===0?1:ph===1?.55:0;if(s>0)coinSparkle(g,c.x+(i%2?3:-3),c.y-3,s*(.85+tier*.15))}});
  g.restore();
 }
 return COINC[tier]={cv,fw:FW,fh:FH,ppu:100,pad:6,smooth:true,n:N,shape:'coin'};
}
function coinTier(a){const r=a/(4+2.6*(G.depth||1));return r<1.8?0:r<6?1:2}
