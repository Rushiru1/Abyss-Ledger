'use strict';
/* ===== painted camp art: buildings, trees, crops, props ===== */
const PPT=40,BPAD=10,BINK='#2a1a14';
const BLDC={};
const rr=(seed)=>mulberry(seed|0);
function lgrad(g,x0,y0,x1,y1,a,b,m){const q=g.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,a);if(m)q.addColorStop(.5,m);q.addColorStop(1,b);return q}
function inkLine(g,w){g.lineWidth=w||1.6;g.strokeStyle=BINK;g.lineJoin='round';g.lineCap='round'}
function polyFill(g,pts,fill,stroke){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=fill;g.fill();if(stroke!==false){inkLine(g,1.5);g.stroke()}}
function rectI(g,x,y,w,h,fill,stroke){g.fillStyle=fill;g.fillRect(x,y,w,h);if(stroke!==false){inkLine(g,1.3);g.strokeRect(x+.5,y+.5,w-1,h-1)}}
function groundShadow(g,cx,cy,rx,ry){const q=g.createRadialGradient(cx,cy,2,cx,cy,rx);q.addColorStop(0,'rgba(20,12,6,.55)');q.addColorStop(1,'rgba(20,12,6,0)');g.save();g.translate(cx,cy);g.scale(1,ry/rx);g.translate(-cx,-cy);g.fillStyle=q;g.beginPath();g.arc(cx,cy,rx,0,6.2832);g.fill();g.restore()}
/* wall surfaces */
function wallSurf(g,x,y,w,h,base,kind,rn){
 g.fillStyle=lgrad(g,x,y,x+w,y+h,shade(base,1.12),shade(base,.78));g.fillRect(x,y,w,h);
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
 if(kind==='plank'){g.strokeStyle='rgba(40,24,12,.45)';g.lineWidth=1;for(let i=6;i<w;i+=7+Math.floor(rn()*3)){g.beginPath();g.moveTo(x+i,y);g.lineTo(x+i,y+h);g.stroke()}
  g.strokeStyle='rgba(255,230,170,.18)';for(let i=7;i<w;i+=7+Math.floor(rn()*3)){g.beginPath();g.moveTo(x+i,y);g.lineTo(x+i,y+h);g.stroke()}}
 else if(kind==='stone'){g.strokeStyle='rgba(30,26,34,.5)';g.lineWidth=1;let row=0;for(let yy=y;yy<y+h;yy+=8,row++){g.beginPath();g.moveTo(x,yy);g.lineTo(x+w,yy);g.stroke();for(let xx=x+(row%2?6:0);xx<x+w;xx+=12+Math.floor(rn()*5)){g.beginPath();g.moveTo(xx,yy);g.lineTo(xx,yy+8);g.stroke()}}
  g.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<14;i++)g.fillRect(x+rn()*w,y+rn()*h,5+rn()*7,3)}
 else{g.fillStyle='rgba(80,50,20,.10)';for(let i=0;i<18;i++)g.fillRect(x+rn()*w,y+rn()*h,3+rn()*10,2)}
 g.fillStyle='rgba(20,10,4,.22)';g.fillRect(x,y+h-6,w,6);
 g.restore();inkLine(g,1.5);g.strokeRect(x+.5,y+.5,w-1,h-1);
}
function timberFrame(g,x,y,w,h,col){g.fillStyle=col;const t=3;g.fillRect(x,y,w,t);g.fillRect(x,y+h-t,w,t);g.fillRect(x,y,t,h);g.fillRect(x+w-t,y,t,h);g.fillRect(x+w/2-1.5,y,t,h);
 g.strokeStyle=col;g.lineWidth=2;g.beginPath();g.moveTo(x+t,y+h-t);g.lineTo(x+w/2-2,y+t);g.moveTo(x+w-t,y+h-t);g.lineTo(x+w/2+2,y+t);g.stroke()}
function roofGable(g,x,y,w,h,col,kind,rn){ // eave line runs from (x,y) to (x+w,y); apex above
 const ov=7,ap=[x+w/2,y-h],L=[x-ov,y+3],R=[x+w+ov,y+3];
 g.save();g.beginPath();g.moveTo(L[0],L[1]);g.lineTo(ap[0],ap[1]);g.lineTo(R[0],R[1]);g.closePath();g.fillStyle=lgrad(g,x,y-h,x+w,y,shade(col,1.2),shade(col,.72));g.fill();g.clip();
 if(kind==='thatch'){g.strokeStyle='rgba(60,40,10,.55)';g.lineWidth=1;for(let i=0;i<46;i++){const px=x-ov+rn()*(w+ov*2),py=y-h+rn()*(h+4);g.beginPath();g.moveTo(px,py);g.lineTo(px+(rn()-.5)*3,py+5+rn()*5);g.stroke()}
  g.strokeStyle='rgba(255,230,150,.35)';for(let i=0;i<24;i++){const px=x-ov+rn()*(w+ov*2),py=y-h+rn()*(h+4);g.beginPath();g.moveTo(px,py);g.lineTo(px+1,py+6);g.stroke()}}
 else{const rowH=kind==='slate'?5:6;g.strokeStyle='rgba(30,16,12,.5)';g.lineWidth=1;let row=0;for(let yy=y-h+rowH;yy<y+4;yy+=rowH,row++){g.beginPath();g.moveTo(x-ov,yy);g.lineTo(x+w+ov,yy);g.stroke();for(let xx=x-ov+(row%2?4:0);xx<x+w+ov;xx+=8){g.beginPath();g.moveTo(xx,yy-rowH);g.lineTo(xx,yy);g.stroke()}}
  g.fillStyle='rgba(255,255,255,.08)';for(let i=0;i<10;i++)g.fillRect(x+rn()*w,y-h+rn()*h,6,2)}
 g.restore();
 inkLine(g,1.7);g.beginPath();g.moveTo(L[0],L[1]);g.lineTo(ap[0],ap[1]);g.lineTo(R[0],R[1]);g.closePath();g.stroke();
 g.strokeStyle=shade(col,.55);g.lineWidth=2.4;g.beginPath();g.moveTo(L[0]+1,L[1]+1);g.lineTo(R[0]-1,R[1]+1);g.stroke();
}
function doorI(g,x,y,w,h,col,arch){g.fillStyle=shade(col,.55);g.fillRect(x-1.5,y-1.5,w+3,h+1.5);g.fillStyle=lgrad(g,x,y,x+w,y,shade(col,1.1),shade(col,.8));g.fillRect(x,y,w,h);if(arch){g.beginPath();g.arc(x+w/2,y,w/2,Math.PI,0);g.fill()}
 g.strokeStyle='rgba(30,16,8,.5)';g.lineWidth=1;g.beginPath();g.moveTo(x+w/2,y);g.lineTo(x+w/2,y+h);g.stroke();g.fillStyle='#e8c060';g.fillRect(x+w-4,y+h*.5,2,2);inkLine(g,1.2);g.strokeRect(x-.5,y-.5,w+1,h+1)}
function winI(g,x,y,w,h,lit,frame){g.fillStyle=frame||'#5a3a20';g.fillRect(x-2,y-2,w+4,h+4);g.fillStyle=lit?lgrad(g,x,y,x,y+h,'#ffe9a0','#ff9a3a'):lgrad(g,x,y,x,y+h,'#9ac0d8','#4a6a88');g.fillRect(x,y,w,h);
 g.strokeStyle=frame||'#5a3a20';g.lineWidth=1.4;g.beginPath();g.moveTo(x+w/2,y);g.lineTo(x+w/2,y+h);g.moveTo(x,y+h/2);g.lineTo(x+w,y+h/2);g.stroke();inkLine(g,1.1);g.strokeRect(x-2.5,y-2.5,w+5,h+5);
 if(lit){const q=g.createRadialGradient(x+w/2,y+h/2,1,x+w/2,y+h/2,w*1.6);q.addColorStop(0,'rgba(255,200,90,.35)');q.addColorStop(1,'rgba(255,200,90,0)');g.fillStyle=q;g.fillRect(x-w,y-h,w*3,h*3)}}
function chimney(g,x,y,w,h,col){rectI(g,x,y,w,h,col||'#8a7a70');g.fillStyle=shade(col||'#8a7a70',.6);g.fillRect(x-2,y,w+4,4);inkLine(g,1.2);g.strokeRect(x-1.5,y+.5,w+3,3.5)}
function crateI(g,x,y,s,col){rectI(g,x,y-s,s,s,col||'#a07a44');g.strokeStyle='rgba(40,24,10,.6)';g.lineWidth=1;g.beginPath();g.moveTo(x+1,y-s+1);g.lineTo(x+s-1,y-1);g.moveTo(x+s-1,y-s+1);g.lineTo(x+1,y-1);g.stroke()}
function barrelI(g,x,y,w,h,col){g.fillStyle=lgrad(g,x,y,x+w,y,shade(col||'#8a5a30',1.2),shade(col||'#8a5a30',.7));g.beginPath();g.ellipse(x+w/2,y-h+3,w/2,3.5,0,0,6.2832);g.fill();g.fillRect(x,y-h+3,w,h-6);g.beginPath();g.ellipse(x+w/2,y-3,w/2,3.5,0,0,Math.PI);g.fill();
 g.strokeStyle='#3a2a20';g.lineWidth=1.6;for(const k of[.28,.72]){g.beginPath();g.ellipse(x+w/2,y-h*k,w/2,3,0,0,Math.PI);g.stroke()}inkLine(g,1.1);g.beginPath();g.ellipse(x+w/2,y-h+3,w/2,3.5,0,0,6.2832);g.stroke()}
function logI(g,x,y,len,r,col){g.fillStyle=lgrad(g,x,y-r,x,y+r,shade(col||'#a2703c',1.2),shade(col||'#a2703c',.72));g.fillRect(x,y-r,len,r*2);g.beginPath();g.ellipse(x,y,r*.55,r,0,0,6.2832);g.fillStyle=shade(col||'#a2703c',1.2);g.fill();g.fillStyle='#d8b27a';g.beginPath();g.ellipse(x+len,y,r*.55,r,0,0,6.2832);g.fill();g.strokeStyle='#8a5a30';g.lineWidth=.9;g.beginPath();g.ellipse(x+len,y,r*.28,r*.55,0,0,6.2832);g.stroke();inkLine(g,1.1);g.strokeRect(x,y-r,len,r*2)}
function sackI(g,x,y,s,col){g.fillStyle=lgrad(g,x,y-s,x+s,y,shade(col||'#d8c28a',1.15),shade(col||'#d8c28a',.75));g.beginPath();g.moveTo(x+s*.25,y-s);g.quadraticCurveTo(x-s*.2,y-s*.4,x+s*.1,y);g.lineTo(x+s*.9,y);g.quadraticCurveTo(x+s*1.2,y-s*.4,x+s*.75,y-s);g.closePath();g.fill();inkLine(g,1.2);g.stroke()}
function flagI(g,x,y,h,col){g.strokeStyle='#4a3020';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-h);g.stroke();polyFill(g,[[x,y-h],[x+16,y-h+4],[x+11,y-h+8],[x+16,y-h+12],[x,y-h+13]],col,true)}
function signI(g,x,y,w,h,col,glyph){rectI(g,x,y,w,h,col||'#c89a5a');g.strokeStyle='#5a3a1a';g.lineWidth=2;g.beginPath();g.moveTo(x+w/2,y);g.lineTo(x+w/2,y-5);g.stroke();
 g.fillStyle='#3a2410';if(glyph==='mug'){g.fillRect(x+w/2-5,y+h/2-4,8,9);g.strokeStyle='#3a2410';g.lineWidth=1.6;g.beginPath();g.arc(x+w/2+4,y+h/2,3,-1.2,1.2);g.stroke();g.fillStyle='#f4e6b0';g.fillRect(x+w/2-5,y+h/2-6,8,2)}
 else if(glyph==='swords'){g.strokeStyle='#3a2410';g.lineWidth=1.8;g.beginPath();g.moveTo(x+4,y+4);g.lineTo(x+w-4,y+h-4);g.moveTo(x+w-4,y+4);g.lineTo(x+4,y+h-4);g.stroke()}
 else if(glyph==='anvil'){g.fillRect(x+4,y+h/2-3,w-8,4);g.fillRect(x+w/2-3,y+h/2+1,6,5)}
 else if(glyph==='coin'){g.beginPath();g.arc(x+w/2,y+h/2,5,0,6.2832);g.fillStyle='#f2c24a';g.fill();inkLine(g,1);g.stroke()}
 else if(glyph==='wheat'){g.strokeStyle='#3a2410';g.lineWidth=1.4;g.beginPath();g.moveTo(x+w/2,y+h-3);g.lineTo(x+w/2,y+4);g.stroke();g.fillStyle='#8a6a20';for(let i=0;i<3;i++){g.fillRect(x+w/2-4,y+4+i*3,3,2);g.fillRect(x+w/2+1,y+5+i*3,3,2)}}}

/* a generic front elevation of a house */
function drawHouse(g,c,o){
 const rn=rr(o.seed||5),pw=o.w*PPT,x0=c.gx+(c.wT*PPT-pw)/2,by=c.by,fl=o.floors||1,wh=fl*30+10;
 groundShadow(g,x0+pw/2,by,pw*.62,pw*.16);
 // lower storey
 if(o.stoneBase){wallSurf(g,x0,by-16,pw,16,'#8c8a96','stone',rn)}
 const top=o.stoneBase?by-16:by;
 wallSurf(g,x0+2,top-wh,pw-4,wh,o.wall,o.wk||'plaster',rn);
 if(o.beams)timberFrame(g,x0+2,top-wh,pw-4,wh,o.beams);
 if(fl>1){g.fillStyle=shade(o.beams||'#5a3a20',1);g.fillRect(x0,top-wh+(wh/fl)*(fl-1)-2,pw,4);inkLine(g,1);g.strokeRect(x0+.5,top-wh+(wh/fl)*(fl-1)-1.5,pw-1,3)}
 const dw=Math.min(15,pw*.2),dx=x0+pw*(o.doorAt==null?.5:o.doorAt)-dw/2;
 doorI(g,dx,top-26,dw,26,o.door||'#7a4a26',1);
 const nw=Math.max(1,Math.floor((pw-dw-14)/26));
 for(let f=0;f<fl;f++){const wy=top-wh+(wh/fl)*f+8;for(let k=0;k<nw;k++){const wx=x0+8+k*((pw-16)/nw)+((pw-16)/nw)/2-6;if(f===fl-1&&Math.abs(wx+6-dx-dw/2)<dw)continue;winI(g,wx,wy,10,11,o.lit!==false&&((k+f)%2===0||o.alwaysLit),o.beams||'#5a3a20')}}
 if(fl>1&&o.balcony){rectI(g,dx-8,top-30,dw+16,3,'#6a4426');for(let i=0;i<5;i++)g.fillRect(dx-6+i*5,top-30,1.4,-7)}
 if(o.porch){rectI(g,dx-9,top-30,dw+18,3,shade(o.roof,.8));g.fillStyle='#5a3a20';g.fillRect(dx-8,top-28,3,28);g.fillRect(dx+dw+5,top-28,3,28)}
 roofGable(g,x0,top-wh,pw,o.roofH||pw*.34,o.roof,o.roofK||'tile',rn);
 if(o.chim)chimney(g,x0+pw*.74,top-wh-(o.roofH||pw*.34)*.7-8,9,16+((o.roofH||pw*.34)*.3),'#8a7a70');
 if(o.tower){const tw=pw*.3,tx=x0+pw-tw-2;wallSurf(g,tx,top-wh-30,tw,30+wh*.2,'#9a9aa8','stone',rn);roofGable(g,tx,top-wh-30,tw,tw*.9,o.tower,'slate',rn)}
 if(o.sign){const sx=x0-4,sy=top-wh*.55;g.strokeStyle='#4a3020';g.lineWidth=2;g.beginPath();g.moveTo(sx+4,sy-6);g.lineTo(sx-10,sy-6);g.stroke();signI(g,sx-22,sy-4,18,15,'#c89a5a',o.sign)}
 if(o.flag)flagI(g,x0+pw*.2,top-wh-(o.roofH||pw*.34)*.5,20,o.flag);
 if(o.barrels){barrelI(g,x0+pw+1,by,9,12);crateI(g,x0-9,by,9)}
}
function drawTent(g,c,lv){
 const rn=rr(11+lv),pw=2*PPT,x0=c.gx+(c.wT*PPT-pw)/2,by=c.by,cx=x0+pw/2,hh=lv===1?44:lv===2?54:62,ww=pw*(lv===3?1.02:.94);
 groundShadow(g,cx,by,pw*.62,pw*.15);
 const cols=lv===1?['#d8c7a0','#a8946a']:lv===2?['#c4553a','#e6d2a4']:['#3a5f9a','#e8d49a'];
 const L=cx-ww/2,R=cx+ww/2;
 g.beginPath();g.moveTo(L,by);g.lineTo(cx,by-hh);g.lineTo(R,by);g.closePath();g.fillStyle=lgrad(g,L,by-hh,R,by,shade(cols[0],1.15),shade(cols[0],.7));g.fill();
 g.save();g.clip();g.fillStyle=cols[1];for(let i=-4;i<=4;i++){g.beginPath();g.moveTo(cx+i*(ww/9)-ww*.045,by);g.lineTo(cx,by-hh);g.lineTo(cx+i*(ww/9)+ww*.045,by);g.closePath();if(Math.abs(i)%2===0&&lv>1)g.fill()}
 g.fillStyle='rgba(20,10,4,.18)';g.fillRect(L,by-8,ww,8);
 g.fillStyle='rgba(60,36,12,.35)';for(let i=0;i<10;i++)g.fillRect(L+rn()*ww,by-hh+rn()*hh,4,3);g.restore();
 inkLine(g,1.7);g.beginPath();g.moveTo(L,by);g.lineTo(cx,by-hh);g.lineTo(R,by);g.closePath();g.stroke();
 // dark doorway with flaps
 const dw=ww*.26,dh=hh*.56;polyFill(g,[[cx-dw/2,by],[cx,by-dh],[cx+dw/2,by]],'#2a1a12');
 polyFill(g,[[cx-dw/2,by],[cx,by-dh],[cx-1,by-dh*.35],[cx-dw*.2,by]],shade(cols[0],.9));polyFill(g,[[cx+dw/2,by],[cx,by-dh],[cx+1,by-dh*.35],[cx+dw*.2,by]],shade(cols[0],.82));
 g.strokeStyle='#4a3020';g.lineWidth=2;g.beginPath();g.moveTo(cx,by-hh);g.lineTo(cx,by-hh-9);g.stroke();
 flagI(g,cx,by-hh-9,12,lv===1?'#c4553a':lv===2?'#f2c24a':'#e8e8f2');
 g.strokeStyle='rgba(40,24,10,.7)';g.lineWidth=1;g.beginPath();g.moveTo(L-2,by);g.lineTo(L-8,by+3);g.moveTo(R+2,by);g.lineTo(R+8,by+3);g.stroke();
 if(lv>=2)crateI(g,R-4,by,9);
 if(lv>=3){g.fillStyle='#ffd24a';g.beginPath();g.arc(L+9,by-14,3,0,6.2832);g.fill();const q=g.createRadialGradient(L+9,by-14,1,L+9,by-14,12);q.addColorStop(0,'rgba(255,210,90,.55)');q.addColorStop(1,'rgba(255,210,90,0)');g.fillStyle=q;g.fillRect(L-4,by-28,26,28)}
}
function drawWoodcamp(g,c,lv){
 const rn=rr(31),pw=3*PPT,x0=c.gx,by=c.by;groundShadow(g,x0+pw/2,by,pw*.6,pw*.13);
 // open shed
 const sx=x0+pw*.34,sw=pw*.62,sh=44;
 g.fillStyle='#4a3020';g.fillRect(sx+2,by-sh,4,sh);g.fillRect(sx+sw-6,by-sh,4,sh);rectI(g,sx+4,by-sh+6,sw-8,sh-6,'#6a4a30',false);
 g.fillStyle='rgba(0,0,0,.3)';g.fillRect(sx+6,by-sh+8,sw-12,sh-8);
 polyFill(g,[[sx-6,by-sh+2],[sx+sw+6,by-sh+2],[sx+sw+2,by-sh-14],[sx+2,by-sh-14]],lgrad(g,sx,by-sh-14,sx+sw,by-sh,'#b58a4c','#7a5428'));
 for(let i=0;i<5;i++){g.strokeStyle='rgba(50,30,10,.5)';g.lineWidth=1;g.beginPath();g.moveTo(sx+4+i*(sw/5),by-sh-13);g.lineTo(sx+i*(sw/5)-1,by-sh+2);g.stroke()}
 // planks stacked inside
 for(let i=0;i<4;i++)rectI(g,sx+10,by-8-i*5,sw-22,4,i%2?'#d8b27a':'#c49a60',false);
 // log pile left
 for(let r=0;r<3;r++)logI(g,x0+4+r*5,by-5-r*9,pw*.3-r*6,5,r%2?'#a2703c':'#8a5a2c');
 // chopping block + axe
 g.fillStyle='#8a5a30';g.fillRect(x0+pw*.28,by-14,16,14);g.beginPath();g.ellipse(x0+pw*.28+8,by-14,8,3.4,0,0,6.2832);g.fillStyle='#d8b27a';g.fill();inkLine(g,1.2);g.strokeRect(x0+pw*.28+.5,by-13.5,15,13);
 g.strokeStyle='#5a3a1a';g.lineWidth=2.2;g.beginPath();g.moveTo(x0+pw*.28+8,by-15);g.lineTo(x0+pw*.28+20,by-34);g.stroke();polyFill(g,[[x0+pw*.28+17,by-35],[x0+pw*.28+26,by-31],[x0+pw*.28+21,by-26]],'#b8c0cc');
 if(lv>=2){sackI(g,x0+pw-16,by,12);barrelI(g,x0+pw-4,by,9,12)}
 if(lv>=3)flagI(g,sx+sw*.5,by-sh-14,14,'#4a7a4a');
}
function drawQuarry(g,c,lv){
 const rn=rr(41),pw=3*PPT,x0=c.gx,by=c.by;groundShadow(g,x0+pw/2,by,pw*.62,pw*.14);
 // rock face
 g.beginPath();g.moveTo(x0,by);g.lineTo(x0+4,by-26);g.lineTo(x0+26,by-44);g.lineTo(x0+58,by-52);g.lineTo(x0+88,by-40);g.lineTo(x0+pw,by-22);g.lineTo(x0+pw,by);g.closePath();g.fillStyle=lgrad(g,x0,by-52,x0+pw,by,'#b4b4c0','#6a6a78');g.fill();
 g.save();g.clip();g.strokeStyle='rgba(30,28,40,.5)';g.lineWidth=1.3;for(let i=0;i<7;i++){g.beginPath();g.moveTo(x0+rn()*pw,by-rn()*50);g.lineTo(x0+rn()*pw,by-rn()*50);g.stroke()}
 g.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<16;i++)g.fillRect(x0+rn()*pw,by-rn()*50,8,3);g.fillStyle='rgba(30,26,40,.28)';g.fillRect(x0,by-10,pw,10);g.restore();
 inkLine(g,1.7);g.beginPath();g.moveTo(x0,by);g.lineTo(x0+4,by-26);g.lineTo(x0+26,by-44);g.lineTo(x0+58,by-52);g.lineTo(x0+88,by-40);g.lineTo(x0+pw,by-22);g.lineTo(x0+pw,by);g.stroke();
 // stacked blocks
 for(let r=0;r<2;r++)for(let k=0;k<3-r;k++)rectI(g,x0+8+k*17+r*8,by-12-r*11,16,11,r?'#d0d0dc':'#c0c0cc');
 // hoist crane
 g.strokeStyle='#5a3a1a';g.lineWidth=3;g.beginPath();g.moveTo(x0+pw-22,by);g.lineTo(x0+pw-22,by-58);g.lineTo(x0+pw-52,by-52);g.stroke();g.lineWidth=1.4;g.beginPath();g.moveTo(x0+pw-52,by-52);g.lineTo(x0+pw-52,by-30);g.stroke();rectI(g,x0+pw-60,by-30,16,10,'#c8c8d4');
 g.strokeStyle='#5a3a1a';g.lineWidth=2;g.beginPath();g.moveTo(x0+pw-22,by-30);g.lineTo(x0+pw-36,by-50);g.stroke();
 if(lv>=2){rectI(g,x0+pw*.5,by-14,26,10,'#7a5a3a');g.fillStyle='#2a2018';for(const k of[4,18]){g.beginPath();g.arc(x0+pw*.5+k,by-3,4,0,6.2832);g.fill()}}
 if(lv>=3)flagI(g,x0+58,by-52,14,'#9a9aaa');
}
function drawMine(g,c,lv){
 const rn=rr(51),pw=3*PPT,x0=c.gx,by=c.by;groundShadow(g,x0+pw/2,by,pw*.62,pw*.14);
 g.beginPath();g.moveTo(x0-2,by);g.lineTo(x0+2,by-34);g.lineTo(x0+30,by-62);g.lineTo(x0+60,by-70);g.lineTo(x0+92,by-58);g.lineTo(x0+pw+2,by-30);g.lineTo(x0+pw+2,by);g.closePath();g.fillStyle=lgrad(g,x0,by-70,x0+pw,by,'#8a7a6a','#4a4048');g.fill();
 g.save();g.clip();g.strokeStyle='rgba(20,16,24,.55)';g.lineWidth=1.3;for(let i=0;i<8;i++){g.beginPath();g.moveTo(x0+rn()*pw,by-rn()*70);g.lineTo(x0+rn()*pw,by-rn()*70);g.stroke()}
 g.fillStyle='rgba(120,200,255,.5)';for(let i=0;i<5;i++){const px=x0+10+rn()*(pw-20),py=by-20-rn()*40;g.beginPath();g.moveTo(px,py);g.lineTo(px+3,py-6);g.lineTo(px+6,py);g.closePath();g.fill()}g.restore();
 inkLine(g,1.7);g.beginPath();g.moveTo(x0-2,by);g.lineTo(x0+2,by-34);g.lineTo(x0+30,by-62);g.lineTo(x0+60,by-70);g.lineTo(x0+92,by-58);g.lineTo(x0+pw+2,by-30);g.lineTo(x0+pw+2,by);g.stroke();
 const mx=x0+pw/2-20,mw=40,mh=40;rectI(g,mx,by-mh,mw,mh,'#0e0a10',false);const q=g.createRadialGradient(mx+mw/2,by-6,2,mx+mw/2,by-6,26);q.addColorStop(0,'rgba(255,170,60,.45)');q.addColorStop(1,'rgba(255,170,60,0)');g.fillStyle=q;g.fillRect(mx,by-mh,mw,mh);
 g.fillStyle='#6a4426';g.fillRect(mx-5,by-mh-4,5,mh+4);g.fillRect(mx+mw,by-mh-4,5,mh+4);g.fillRect(mx-7,by-mh-8,mw+14,6);inkLine(g,1.3);g.strokeRect(mx-7,by-mh-8,mw+14,6);
 g.strokeStyle='#4a3a30';g.lineWidth=2;g.beginPath();g.moveTo(mx+4,by);g.lineTo(mx+4,by+0);g.moveTo(mx+8,by-1);g.lineTo(mx+mw-8,by-1);g.stroke();
 rectI(g,mx+mw+8,by-14,22,10,'#6a5a4a');g.fillStyle='#e8a840';for(let i=0;i<4;i++)g.fillRect(mx+mw+10+i*5,by-17-(i%2),4,4);g.fillStyle='#2a2018';for(const k of[6,16]){g.beginPath();g.arc(mx+mw+8+k,by-3,3.5,0,6.2832);g.fill()}
 g.strokeStyle='#5a3a20';g.lineWidth=1.6;g.beginPath();g.moveTo(mx-6,by-mh-2);g.lineTo(mx-6,by-mh+8);g.stroke();g.fillStyle='#ffd24a';g.beginPath();g.arc(mx-6,by-mh+11,3.2,0,6.2832);g.fill();
 if(lv>=2)flagI(g,x0+pw-20,by-32,16,'#4a6a9a');if(lv>=3){rectI(g,x0+10,by-12,18,10,'#c8c8d4');}
}
function drawSmithy(g,c,lv,fr){
 drawHouse(g,c,{w:2.9,floors:1,wall:'#8a8478',wk:'stone',roof:'#4a4a58',roofK:'slate',chim:true,seed:61+lv,door:'#4a3a2a',doorAt:.3,lit:false,roofH:34,beams:'#4a3a2a'});
 const x0=c.gx,by=c.by,pw=3*PPT,fx=x0+pw*.64;
 // forge window glow
 const gl=.7+.3*(fr%2);
 g.fillStyle='#1a0e08';g.fillRect(fx-6,by-30,26,20);const q=g.createRadialGradient(fx+7,by-18,1,fx+7,by-18,24);q.addColorStop(0,`rgba(255,${150+60*gl|0},50,${.95*gl})`);q.addColorStop(1,'rgba(255,100,30,0)');g.fillStyle=q;g.fillRect(fx-20,by-44,54,50);inkLine(g,1.3);g.strokeRect(fx-6.5,by-30.5,27,21);
 // anvil + sparks
 g.fillStyle='#3a3a44';g.fillRect(x0+pw-12,by-10,14,4);g.fillRect(x0+pw-8,by-6,6,6);g.beginPath();g.moveTo(x0+pw-14,by-10);g.lineTo(x0+pw+4,by-10);g.lineTo(x0+pw+7,by-13);g.lineTo(x0+pw-12,by-13);g.closePath();g.fill();inkLine(g,1);g.stroke();
 if(fr%2){g.fillStyle='#ffd070';for(let i=0;i<4;i++)g.fillRect(x0+pw-4+i*4-6,by-18-(i*5)%9,2,2)}
 signI(g,x0+pw*.1,by-52,18,14,'#c89a5a','anvil');
 if(lv>=2)barrelI(g,x0+pw*.04,by,9,12,'#5a4a3a');
}
function drawFarmBarn(g,c,lv){drawHouse(g,c,{w:2.6,floors:1,wall:'#b04a3a',wk:'plank',roof:'#6a4a38',roofK:'tile',seed:71+lv,door:'#e8d8b0',lit:false,roofH:36,barrels:true});
 const x0=c.gx,by=c.by,pw=2.6*PPT+ (c.wT*PPT-2.6*PPT)/2;g.fillStyle='#e8d8b0';g.fillRect(x0+(c.wT*PPT)/2-9,by-40,18,3);}
function drawStorehouse(g,c,lv){drawHouse(g,c,{w:2.9,floors:1,wall:'#a8814a',wk:'plank',roof:lv>1?'#7a4a38':'#8a6a3a',roofK:lv>1?'tile':'thatch',seed:81+lv,door:'#5a3a20',lit:false,roofH:36,barrels:true,beams:'#5a3a20'});
 const x0=c.gx,by=c.by,cx=x0+c.wT*PPT/2;g.fillStyle='#4a2f18';g.fillRect(cx-16,by-30,32,30);g.strokeStyle='#e8c88a';g.lineWidth=1.6;g.strokeRect(cx-15,by-29,30,28);g.beginPath();g.moveTo(cx,by-30);g.lineTo(cx,by);g.moveTo(cx-15,by-29);g.lineTo(cx,by-1);g.moveTo(cx+15,by-29);g.lineTo(cx,by-1);g.stroke();
 if(lv>=2){for(let i=0;i<2;i++)sackI(g,x0+10+i*11,by,11)}if(lv>=3){crateI(g,x0+c.wT*PPT-14,by,12);crateI(g,x0+c.wT*PPT-14,by-12,10)}}
function drawWell(g,c,lv){
 const pw=2*PPT,x0=c.gx+(c.wT*PPT-pw)/2,by=c.by,cx=x0+pw/2;groundShadow(g,cx,by,pw*.5,pw*.12);
 const rn=rr(91);g.fillStyle=lgrad(g,cx-18,by-22,cx+18,by,'#b0b0bc','#6a6a78');g.beginPath();g.ellipse(cx,by-10,20,8,0,0,6.2832);g.fill();g.fillRect(cx-20,by-10,40,10);g.beginPath();g.ellipse(cx,by,20,8,0,0,Math.PI);g.fill();
 g.strokeStyle='rgba(30,26,40,.5)';g.lineWidth=1;for(let i=-16;i<=16;i+=8){g.beginPath();g.moveTo(cx+i,by-8);g.lineTo(cx+i,by+6);g.stroke()}
 g.fillStyle='#1a3a5a';g.beginPath();g.ellipse(cx,by-12,14,5,0,0,6.2832);g.fill();g.fillStyle='rgba(140,210,255,.55)';g.beginPath();g.ellipse(cx-3,by-13,6,2,0,0,6.2832);g.fill();inkLine(g,1.5);g.beginPath();g.ellipse(cx,by-10,20,8,0,0,6.2832);g.stroke();g.strokeRect(cx-20,by-10,40,10);
 g.fillStyle='#6a4426';g.fillRect(cx-19,by-44,4,36);g.fillRect(cx+15,by-44,4,36);g.fillRect(cx-22,by-48,44,5);inkLine(g,1.1);g.strokeRect(cx-22,by-48,44,5);
 polyFill(g,[[cx-26,by-47],[cx+26,by-47],[cx+16,by-62],[cx-16,by-62]],lv>1?'#b8442c':'#c8a850');
 g.strokeStyle='#e8d8b0';g.lineWidth=1.2;g.beginPath();g.moveTo(cx,by-44);g.lineTo(cx,by-24);g.stroke();rectI(g,cx-4,by-26,8,7,'#8a5a30');
}
function drawMarket(g,c,lv){
 const rn=rr(101),pw=3*PPT,x0=c.gx,by=c.by;groundShadow(g,x0+pw/2,by,pw*.6,pw*.13);
 g.fillStyle='#5a3a20';g.fillRect(x0+6,by-52,4,52);g.fillRect(x0+pw-10,by-52,4,52);
 rectI(g,x0+8,by-22,pw-16,22,'#9a7040',false);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x0+8,by-8,pw-16,8);inkLine(g,1.3);g.strokeRect(x0+8.5,by-21.5,pw-17,21);
 const n=7,sw=(pw+10)/n;for(let i=0;i<n;i++){polyFill(g,[[x0-5+i*sw,by-52],[x0-5+(i+1)*sw,by-52],[x0-5+(i+1)*sw+1,by-40],[x0-5+i*sw-1,by-40]],i%2?'#f0e6cc':(lv>1?'#3a7ac8':'#c8402c'))}
 for(let i=0;i<n;i++){g.fillStyle=i%2?'#f0e6cc':(lv>1?'#3a7ac8':'#c8402c');g.beginPath();g.arc(x0-5+i*sw+sw/2,by-40,sw/2,0,Math.PI);g.fill();inkLine(g,1.1);g.stroke()}
 // goods on table
 const cols=['#d8a040','#c8403a','#6aa84a','#d8c8a0','#e07a3a'];for(let i=0;i<10;i++){g.fillStyle=cols[i%5];g.beginPath();g.arc(x0+14+i*9.5,by-25+(i%2)*1.5,4.2,0,6.2832);g.fill();inkLine(g,.9);g.stroke()}
 crateI(g,x0+2,by,10,'#b08a50');barrelI(g,x0+pw-6,by,9,13,'#8a5a30');sackI(g,x0+pw-20,by,10);
 signI(g,x0+pw*.42,by-66,16,13,'#e8c88a','coin');
 if(lv>=3)flagI(g,x0+pw/2,by-52,14,'#e8c040');
}
function drawTavern(g,c,lv){drawHouse(g,c,{w:2.9,floors:2,wall:'#d4b88a',wk:'plaster',beams:'#4a2f1a',roof:'#8a3a2a',roofK:'tile',chim:true,seed:111+lv,door:'#5a3a20',sign:'mug',alwaysLit:true,barrels:true,balcony:true,roofH:40,doorAt:.46})}
function drawShrine(g,c,lv,fr){
 const pw=2*PPT,x0=c.gx+(c.wT*PPT-pw)/2,by=c.by,cx=x0+pw/2,rn=rr(121);groundShadow(g,cx,by,pw*.55,pw*.13);
 const bw=lv>=3?64:52;rectI(g,cx-bw/2-3,by-8,bw+6,8,'#9a9aa8');wallSurf(g,cx-bw/2,by-48,bw,40,'#c4c4d0','stone',rn);
 const q=g.createRadialGradient(cx,by-28,2,cx,by-28,24);q.addColorStop(0,`rgba(140,255,220,${.85+.1*(fr%2)})`);q.addColorStop(1,'rgba(120,255,210,0)');g.fillStyle=q;g.fillRect(cx-30,by-56,60,60);
 g.fillStyle='#1a2a2a';g.beginPath();g.arc(cx,by-20,10,Math.PI,0);g.lineTo(cx+10,by-8);g.lineTo(cx-10,by-8);g.closePath();g.fill();g.fillStyle='#8affd8';g.fillRect(cx-1.5,by-34,3,14);g.fillRect(cx-6,by-28,12,3);
 polyFill(g,[[cx-bw/2-6,by-47],[cx+bw/2+6,by-47],[cx,by-70]],lv>=2?'#4a6a8a':'#6a6a7a');
 if(lv>=3){g.fillStyle='#ffd24a';g.beginPath();g.arc(cx,by-76,4,0,6.2832);g.fill();inkLine(g,1);g.stroke()}
 g.fillStyle='#ff9a3a';g.beginPath();g.arc(cx-bw/2-8,by-9,2.6,0,6.2832);g.arc(cx+bw/2+8,by-9,2.6,0,6.2832);g.fill();
}
function drawGuardpost(g,c,lv,fr){
 const pw=2*PPT,x0=c.gx+(c.wT*PPT-pw)/2,by=c.by,cx=x0+pw/2,rn=rr(131);groundShadow(g,cx,by,pw*.5,pw*.12);
 g.fillStyle='#5a3a20';for(const dx of[-20,16]){g.fillRect(cx+dx,by-66,5,66)}g.strokeStyle='#4a3020';g.lineWidth=2;g.beginPath();g.moveTo(cx-18,by);g.lineTo(cx+16,by-40);g.moveTo(cx+16,by);g.lineTo(cx-18,by-40);g.stroke();
 rectI(g,cx-26,by-56,52,18,'#a8814a');g.fillStyle='rgba(0,0,0,.3)';g.fillRect(cx-24,by-52,48,12);for(let i=0;i<6;i++){g.fillStyle='#8a6a3a';g.fillRect(cx-26+i*9,by-62,6,8);inkLine(g,1);g.strokeRect(cx-26+i*9+.5,by-61.5,5,7)}
 polyFill(g,[[cx-30,by-66],[cx+30,by-66],[cx,by-90]],lv>1?'#3a5f8a':'#7a5a3a');flagI(g,cx,by-90,14,'#b8402c');
 rectI(g,cx-6,by-18,12,18,'#6a4a2a');g.fillStyle='#d8d8e4';g.fillRect(cx+24,by-30,2,30);polyFill(g,[[cx+22,by-30],[cx+28,by-30],[cx+25,by-38]],'#d8d8e4');
}
function drawFountain(g,c,lv,fr){
 const pw=2*PPT,x0=c.gx+(c.wT*PPT-pw)/2,by=c.by,cx=x0+pw/2;groundShadow(g,cx,by,pw*.55,pw*.13);
 g.fillStyle=lgrad(g,cx-30,by-20,cx+30,by,'#c4c4d0','#7a7a88');g.beginPath();g.ellipse(cx,by-10,30,12,0,0,6.2832);g.fill();g.fillRect(cx-30,by-10,60,10);g.beginPath();g.ellipse(cx,by,30,12,0,0,Math.PI);g.fill();inkLine(g,1.5);g.beginPath();g.ellipse(cx,by-10,30,12,0,0,6.2832);g.stroke();g.strokeRect(cx-30,by-10,60,10);
 g.fillStyle='#4a9ae0';g.beginPath();g.ellipse(cx,by-11,25,9,0,0,6.2832);g.fill();g.fillStyle='rgba(200,240,255,.5)';g.beginPath();g.ellipse(cx-6,by-13,10,3,0,0,6.2832);g.fill();
 g.fillStyle='#b4b4c2';g.fillRect(cx-4,by-38,8,28);g.beginPath();g.ellipse(cx,by-38,12,4,0,0,6.2832);g.fill();inkLine(g,1.2);g.strokeRect(cx-4,by-38,8,28);
 g.strokeStyle='rgba(190,235,255,.9)';g.lineWidth=2;const k=fr%2;g.beginPath();g.moveTo(cx,by-40);g.quadraticCurveTo(cx-10,by-50-k*3,cx-16,by-18);g.moveTo(cx,by-40);g.quadraticCurveTo(cx+10,by-50-k*3,cx+16,by-18);g.moveTo(cx,by-40);g.lineTo(cx,by-52-k*3);g.stroke();
}
function drawTownhall(g,c,lv){
 const rn=rr(141),pw=4*PPT,x0=c.gx,by=c.by;groundShadow(g,x0+pw/2,by,pw*.58,pw*.12);
 wallSurf(g,x0+4,by-70,pw-8,70,'#d8cfb8','stone',rn);rectI(g,x0,by-10,pw,10,'#8a8a98');
 for(const k of[.18,.34,.66,.82]){winI(g,x0+pw*k-6,by-52,12,18,true,'#4a3a2a');winI(g,x0+pw*k-6,by-26,12,12,k<.5?false:true,'#4a3a2a')}
 doorI(g,x0+pw/2-12,by-34,24,34,'#5a3a20',1);for(const k of[-20,20]){g.fillStyle='#e8e0cc';g.fillRect(x0+pw/2+k-3,by-62,6,52);inkLine(g,1);g.strokeRect(x0+pw/2+k-2.5,by-61.5,5,51)}
 polyFill(g,[[x0-6,by-68],[x0+pw+6,by-68],[x0+pw-12,by-90],[x0+12,by-90]],'#4a6a8a');
 // clock tower
 const tx=x0+pw/2-16;wallSurf(g,tx,by-130,32,44,'#cfc6ae','stone',rn);polyFill(g,[[tx-4,by-130],[tx+36,by-130],[tx+16,by-160]],'#8a3a2a');
 g.fillStyle='#f4ecd4';g.beginPath();g.arc(tx+16,by-112,9,0,6.2832);g.fill();inkLine(g,1.3);g.stroke();g.strokeStyle='#2a1a14';g.lineWidth=1.4;g.beginPath();g.moveTo(tx+16,by-112);g.lineTo(tx+16,by-118);g.moveTo(tx+16,by-112);g.lineTo(tx+21,by-110);g.stroke();
 flagI(g,tx+16,by-160,18,'#e8c040');flagI(g,x0+14,by-90,16,'#3a5f9a');flagI(g,x0+pw-14,by-90,16,'#3a5f9a');
}
function drawGuildhall(g,c,lv){
 drawHouse(g,c,{w:3.8,floors:2,wall:'#cdbb96',wk:'plaster',beams:'#3a2a20',roof:'#2e5a7e',roofK:'slate',chim:true,seed:151,door:'#4a2f1a',alwaysLit:true,tower:'#2e5a7e',roofH:44,stoneBase:true,doorAt:.4,flag:'#2e5a7e'});
 const x0=c.gx,by=c.by,pw=4*PPT;signI(g,x0+pw*.08,by-64,20,16,'#c89a5a','swords');
}
function drawBakery(g,c,lv){drawHouse(g,c,{w:2.8,floors:1,wall:'#e4d2a4',wk:'plaster',beams:'#6a4426',roof:'#b0542c',roofK:'tile',chim:true,seed:161+lv,door:'#7a4a26',sign:'wheat',lit:true,roofH:34,barrels:true});
 const x0=c.gx,by=c.by,pw=2.8*PPT+(c.wT*PPT-2.8*PPT)/2;g.fillStyle='rgba(235,235,240,.5)';for(let i=0;i<3;i++){g.beginPath();g.arc(x0+(c.wT*PPT)*.7+(c.wT*PPT-2.8*PPT)/2*0+ i*4,by-76-i*10,5+i*2,0,6.2832);g.fill()}}
function drawBarracks(g,c,lv){drawHouse(g,c,{w:3.8,floors:1,wall:'#9a8a78',wk:'stone',roof:'#7a3a32',roofK:'slate',chim:false,seed:171,door:'#3a2a1a',lit:false,roofH:34,doorAt:.5,flag:'#b8402c',barrels:true});
 const x0=c.gx,by=c.by;signI(g,x0+10,by-44,18,14,'#c89a5a','swords')}
function drawLibrary(g,c,lv){drawHouse(g,c,{w:2.9,floors:2,wall:'#cfc6b0',wk:'stone',roof:'#3a6a5a',roofK:'slate',chim:false,seed:181,door:'#4a3a2a',alwaysLit:true,roofH:42,tower:'#3a6a5a'})}
function drawManor(g,c,lv){drawHouse(g,c,{w:3.8,floors:2,wall:'#e2d4b0',wk:'plaster',beams:'#4a3220',roof:'#4a5a78',roofK:'slate',chim:true,seed:191,door:'#5a3a20',alwaysLit:true,tower:'#4a5a78',balcony:true,roofH:46,stoneBase:true,flag:'#c4a040'})}
function drawTemple(g,c,lv){drawShrine(g,c,3,0)}
function drawCaravan(g,c){
 const pw=3*PPT,x0=c.gx,by=c.by;groundShadow(g,x0+pw/2,by,pw*.55,pw*.12);
 g.fillStyle='#4a2f18';g.beginPath();g.arc(x0+24,by-8,10,0,6.2832);g.fill();g.beginPath();g.arc(x0+pw-24,by-8,10,0,6.2832);g.fill();g.strokeStyle='#c8a060';g.lineWidth=1.4;for(const cx of[x0+24,x0+pw-24]){for(let k=0;k<4;k++){g.beginPath();g.moveTo(cx,by-8);g.lineTo(cx+Math.cos(k*.785)*9,by-8+Math.sin(k*.785)*9);g.moveTo(cx,by-8);g.lineTo(cx-Math.cos(k*.785)*9,by-8-Math.sin(k*.785)*9);g.stroke()}}
 rectI(g,x0+10,by-30,pw-20,18,'#8a5a30');g.save();g.beginPath();g.moveTo(x0+14,by-30);g.quadraticCurveTo(x0+pw/2,by-74,x0+pw-14,by-30);g.closePath();g.fillStyle=lgrad(g,x0,by-60,x0+pw,by-30,'#f0e6cc','#c4b890');g.fill();inkLine(g,1.6);g.stroke();g.clip();g.fillStyle='rgba(200,70,50,.55)';for(let i=0;i<5;i++)g.fillRect(x0+18+i*20,by-70,8,40);g.restore();
 for(let i=0;i<3;i++)sackI(g,x0+pw-14+i*2,by-10-i*7,10);
}
/* sprite assembler */
function bldSprite(id,lv,fr){
 lv=lv||1;fr=fr||0;const key=id+':'+lv;if(BLDC[key])return BLDC[key];
 const D=BSPR[id];if(!D)return BLDC[key]=bldSprite('tent',1);
 const wT=D.wT,hT=D.hT,FW=Math.round((wT+.8)*PPT),FH=Math.round(hT*PPT)+BPAD,N=D.n||1;
 const cv=C2(FW*N,FH),og=cv.getContext('2d'),fc=C2(FW,FH),fg=fc.getContext('2d');
 for(let i=0;i<N;i++){
  fg.clearRect(0,0,FW,FH);fg.save();D.fn(fg,{W:FW,H:FH,wT,gx:Math.round(.4*PPT),by:FH-BPAD},lv,i);fg.restore();
  fg.save();fg.globalCompositeOperation='source-atop';fg.globalAlpha=.11;fg.fillStyle=brushPat(fg);fg.fillRect(0,0,FW,FH);fg.restore();
  const ol=inkOutline(fc,1.7,BINK);og.drawImage(ol,i*FW,0);og.drawImage(fc,i*FW,0);
 }
 return BLDC[key]={cv,fw:FW,fh:FH,ppu:PPT,pad:BPAD,smooth:true,n:N,shape:'bld',wT,hT};
}
/* footprint (tiles), sprite height (tiles), frames, painter */
const BSPR={
 tent:{wT:2,hT:1.75,fn:drawTent},woodcamp:{wT:3,hT:1.6,fn:drawWoodcamp},quarry:{wT:3,hT:1.55,fn:drawQuarry},mine:{wT:3,hT:2,fn:drawMine},
 farm:{wT:2.6,hT:1.7,fn:drawFarmBarn},storehouse:{wT:3,hT:1.7,fn:drawStorehouse},well:{wT:2,hT:1.6,fn:drawWell},market:{wT:3,hT:1.9,fn:drawMarket},
 tavern:{wT:3,hT:2.35,fn:drawTavern},shrine:{wT:2,hT:2.1,fn:drawShrine,n:2},guardpost:{wT:2,hT:2.4,fn:drawGuardpost},fountain:{wT:2,hT:1.5,fn:drawFountain,n:2},
 smithy:{wT:3,hT:1.9,fn:drawSmithy,n:2},bakery:{wT:3,hT:2.3,fn:drawBakery},townhall:{wT:4,hT:4.3,fn:drawTownhall},guildhall:{wT:4,hT:4.1,fn:drawGuildhall},
 barracks:{wT:4,hT:2,fn:drawBarracks},library:{wT:3,hT:3.5,fn:drawLibrary},manor:{wT:4,hT:4.1,fn:drawManor},temple:{wT:2,hT:2.2,fn:drawTemple},
 cottage:{wT:2,hT:1.8,fn:(g,c,lv)=>drawHouse(g,c,{w:1.8,floors:lv>=2?2:1,wall:lv>=2?'#e6d6b0':'#c9a468',wk:lv>=2?'plaster':'plank',beams:lv>=2?'#5a3a20':null,roof:lv>=2?'#b8442c':'#c8a850',roofK:lv>=2?'tile':'thatch',chim:lv>=2,seed:201+lv,door:'#6a3e1e',roofH:30,porch:lv>=3,alwaysLit:lv>=3})},
 caravan:{wT:3,hT:1.7,fn:drawCaravan}
};
BSPR.cottage.fn=(g,c,lv)=>drawHouse(g,c,{w:1.8,floors:lv>=2?2:1,wall:lv>=2?'#e6d6b0':'#c9a468',wk:lv>=2?'plaster':'plank',beams:lv>=2?'#5a3a20':null,roof:lv>=2?'#b8442c':'#c8a850',roofK:lv>=2?'tile':'thatch',chim:lv>=2,seed:201+lv,door:'#6a3e1e',roofH:30,porch:lv>=3,alwaysLit:lv>=3});
BSPR.cottage.hT=2.3;

/* ---- scenery ---- */
const SCENC={};
function sceneSprite(kind,v){
 const key=kind+v;if(SCENC[key])return SCENC[key];
 const rn=rr(hashStr(key)),W=kind==='tree'?150:kind==='pine'?110:kind==='rock'?72:60,H=kind==='tree'?190:kind==='pine'?200:kind==='rock'?44:40;
 const cv=C2(W,H),g=cv.getContext('2d'),cx=W/2,by=H-8;
 groundShadow(g,cx,by,W*.34,W*.07);
 if(kind==='tree'){
  const lc=[['#4f9a45','#2f6a35'],['#6aa84a','#3a7a36'],['#8a9a3a','#52702a'],['#d0883a','#8a4a22']][v%4];
  g.fillStyle=lgrad(g,cx-8,0,cx+8,0,'#8a5a30','#4a2f18');g.beginPath();g.moveTo(cx-9,by);g.quadraticCurveTo(cx-5,by-50,cx-5,by-80);g.lineTo(cx+5,by-80);g.quadraticCurveTo(cx+5,by-50,cx+11,by);g.closePath();g.fill();inkLine(g,1.5);g.stroke();
  const blobs=[[0,-120,46],[-30,-98,34],[30,-100,36],[-14,-142,30],[18,-136,32],[0,-92,34]];
  for(const b of blobs){g.fillStyle=lgrad(g,cx+b[0]-b[2],by+b[1]-b[2],cx+b[0]+b[2],by+b[1]+b[2],lc[0],lc[1]);g.beginPath();g.arc(cx+b[0],by+b[1],b[2],0,6.2832);g.fill();inkLine(g,1.6);g.stroke()}
  g.save();g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,255,200,.16)';for(let i=0;i<22;i++){g.beginPath();g.arc(cx+(rn()-.55)*80,by-90-rn()*60,3+rn()*5,0,6.2832);g.fill()}g.restore();
 }else if(kind==='pine'){
  const lc=[['#3f7a4a','#1f4a32'],['#4a8a52','#285a3a'],['#35704a','#1a4030']][v%3];
  g.fillStyle='#5a3a20';g.fillRect(cx-4,by-26,8,26);inkLine(g,1.2);g.strokeRect(cx-3.5,by-25.5,7,25);
  for(let i=0;i<5;i++){const y=by-24-i*30,w=46-i*7.5;polyFill(g,[[cx-w,y],[cx+w,y],[cx+w*.5,y-18],[cx+w*.2,y-34],[cx,y-46],[cx-w*.2,y-34],[cx-w*.5,y-18]].map((p,k)=>p),lgrad(g,cx-w,y-46,cx+w,y,lc[0],lc[1]))}
  g.save();g.globalCompositeOperation='source-atop';g.fillStyle='rgba(220,255,220,.12)';for(let i=0;i<18;i++)g.fillRect(cx-30+rn()*60,by-170*rn()-10,6,2);g.restore();
 }else if(kind==='rock'){
  const cs=[['#9a9aa8','#5a5a68'],['#8a8478','#4a4640'],['#a09a8c','#605a50']][v%3];
  g.beginPath();g.moveTo(8,by);g.lineTo(12,by-18);g.lineTo(26,by-30);g.lineTo(44,by-26);g.lineTo(62,by-12);g.lineTo(64,by);g.closePath();g.fillStyle=lgrad(g,8,by-30,64,by,cs[0],cs[1]);g.fill();inkLine(g,1.6);g.stroke();
  g.strokeStyle='rgba(30,26,34,.5)';g.lineWidth=1;g.beginPath();g.moveTo(26,by-30);g.lineTo(30,by-8);g.moveTo(44,by-26);g.lineTo(40,by-4);g.stroke();g.fillStyle='rgba(255,255,255,.14)';g.fillRect(16,by-20,12,3);
  g.fillStyle='#5a8a3a';g.beginPath();g.ellipse(30,by-29,10,3,0,0,6.2832);g.fill();
 }else{ // bush / flowers
  const lc=v%2?['#5a9a4a','#2f6a35']:['#6aa84a','#3a7a36'];for(const b of[[-12,-10,12],[8,-12,13],[-2,-20,12]]){g.fillStyle=lgrad(g,cx+b[0]-b[2],by+b[1]-b[2],cx+b[0]+b[2],by+b[1]+b[2],lc[0],lc[1]);g.beginPath();g.arc(cx+b[0],by+b[1],b[2],0,6.2832);g.fill();inkLine(g,1.4);g.stroke()}
  const fc=['#ffb0d0','#fff2b0','#ffffff','#c8a8ff'][v%4];g.fillStyle=fc;for(let i=0;i<7;i++){g.beginPath();g.arc(cx-16+rn()*32,by-8-rn()*20,1.8,0,6.2832);g.fill()}
 }
 g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=.1;g.fillStyle=brushPat(g);g.fillRect(0,0,W,H);g.restore();
 const fc=C2(W,H),fg=fc.getContext('2d'),ol=inkOutline(cv,1.6,BINK);fg.drawImage(ol,0,0);fg.drawImage(cv,0,0);
 const ppu=kind==='tree'?48:kind==='pine'?44:34;
 return SCENC[key]={cv:fc,fw:W,fh:H,ppu,pad:8,smooth:true,n:1,shape:'scene'};
}
/* ---- farm plots: flat painted soil that fills with crops ---- */
const FIELDC={};
const CROPCOL={wheat:['#e8c860','#b8903a'],veg:['#7ac060','#d8a0c8'],berry:['#3a8a4a','#ff6aa0'],herb:['#7a5ac8','#c8a8ff']};
function fieldTex(crop,stage){
 const key=(crop||'-')+stage;if(FIELDC[key])return FIELDC[key];
 const S=128,cv=C2(S,S),g=cv.getContext('2d'),rn=rr(hashStr(key)+3);
 g.fillStyle=lgrad(g,0,0,S,S,'#6a4a2e','#4a3220');g.beginPath();g.roundRect?g.roundRect(2,2,S-4,S-4,10):g.rect(2,2,S-4,S-4);g.fill();
 g.save();g.clip();g.strokeStyle='rgba(30,16,8,.5)';g.lineWidth=3;for(let y=14;y<S;y+=18){g.beginPath();g.moveTo(0,y);g.lineTo(S,y);g.stroke()}g.strokeStyle='rgba(150,110,70,.35)';g.lineWidth=1.5;for(let y=11;y<S;y+=18){g.beginPath();g.moveTo(0,y);g.lineTo(S,y);g.stroke()}
 if(crop&&stage>0){const cc=CROPCOL[crop];for(let y=14;y<S;y+=18)for(let x=8;x<S;x+=14+((y*7)%3)){const s=[0,.45,.8,1][stage];const h=(5+9*s);g.fillStyle=cc[0];g.fillRect(x-1.5,y-h,3,h);g.beginPath();g.ellipse(x,y-h,2+3.4*s,2+2.4*s,0,0,6.2832);g.fill();inkLine(g,.8);g.stroke();if(stage>=3&&crop!=='wheat'){g.fillStyle=cc[1];g.beginPath();g.arc(x+3,y-h*.5,2.4,0,6.2832);g.fill()}if(stage>=3&&crop==='wheat'){g.fillStyle=cc[1];g.fillRect(x-1,y-h-5,2,5)}}}
 g.restore();inkLine(g,3);g.strokeStyle='#5a3a1a';g.strokeRect(2,2,S-4,S-4);g.strokeStyle='rgba(200,160,100,.5)';g.lineWidth=1.2;g.strokeRect(5,5,S-10,S-10);
 const t=new THREE.CanvasTexture(cv);t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.shared=true;return FIELDC[key]=t;
}
function roadTex(){
 if(roadTex.t)return roadTex.t;
 const S=64,cv=C2(S,S),g=cv.getContext('2d'),rn=rr(777);g.fillStyle='#8a6e4a';g.fillRect(0,0,S,S);
 for(let i=0;i<60;i++){g.fillStyle=['#a88a60','#6e5638','#9a7e56','#c0a478'][i%4];const w=4+rn()*9,h=3+rn()*6;g.beginPath();g.ellipse(rn()*S,rn()*S,w,h,rn()*3,0,6.2832);g.fill()}
 g.strokeStyle='rgba(40,26,12,.35)';g.lineWidth=1;for(let i=0;i<14;i++){g.beginPath();g.arc(rn()*S,rn()*S,2+rn()*4,0,6.2832);g.stroke()}
 const t=new THREE.CanvasTexture(cv);t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.shared=true;return roadTex.t=t;
}
