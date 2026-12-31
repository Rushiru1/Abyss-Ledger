'use strict';
/* ===== painted dungeon art: tile paintings, wall crowns, decals and atmosphere per layer & depth ===== */
const TART={};
function rrect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath()}
function rgba(hex,a){const n=parseInt(hex.slice(1),16);return`rgba(${(n>>16)&255},${(n>>8)&255},${n&255},${a})`}
function blotch(g,rn,n,cols,rmin,rmax,a){for(let i=0;i<n;i++){const x=rn()*128,y=rn()*128,r=rmin+rn()*(rmax-rmin),c=cols[(rn()*cols.length)|0],gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,rgba(c,a));gr.addColorStop(1,rgba(c,0));g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}}
function slabs(g,rn,c1,c2,rows,cols,gap,stagger,rad){
 const gw=128/cols,gh=128/rows;g.fillStyle=shade(c1,.38);g.fillRect(0,0,128,128);
 for(let r=0;r<rows;r++){const off=stagger&&r%2?gw/2:0;
  for(let c=-1;c<cols;c++){const x=c*gw+off+gap/2,y=r*gh+gap/2,w=gw-gap,h=gh-gap,k=.86+rn()*.28,base=rn()<.5?c1:c2,gr=g.createLinearGradient(x,y,x+w*.6,y+h);
   gr.addColorStop(0,shade2(base,k*1.22));gr.addColorStop(1,shade2(base,k*.8));g.fillStyle=gr;rrect(g,x,y,w,h,rad==null?4:rad);g.fill();
   g.strokeStyle='rgba(255,246,220,.16)';g.lineWidth=1.2;g.beginPath();g.moveTo(x+3,y+h-3);g.lineTo(x+3,y+3);g.lineTo(x+w-3,y+3);g.stroke()}}
}
function cracks(g,rn,n,col,w){g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';for(let i=0;i<n;i++){let x=rn()*128,y=rn()*128;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=(rn()-.5)*34;y+=(rn()-.3)*22;g.lineTo(x,y)}g.stroke()}}
function vines(g,rn,n,col,flower){for(let i=0;i<n;i++){let x=rn()*128,y=-4;g.strokeStyle=col;g.lineWidth=1.6+rn()*1.2;g.lineCap='round';g.beginPath();g.moveTo(x,y);const L=30+rn()*60;for(let k=0;k<6;k++){x+=(rn()-.5)*12;y+=L/6;g.lineTo(x,y)}g.stroke();
  for(let k=0;k<4;k++){const lx=x+(rn()-.5)*14,ly=y-rn()*L*.8;g.fillStyle=k===0&&flower?flower:shade(col,1.2+rn()*.4);g.beginPath();g.ellipse(lx,ly,3,1.6,rn()*3,0,6.28);g.fill()}}}
function glints(g,rn,n,col,r){for(let i=0;i<n;i++){const x=rn()*128,y=rn()*128,rr=r*(.5+rn()),gr=g.createRadialGradient(x,y,0,x,y,rr*3);gr.addColorStop(0,rgba(col,.95));gr.addColorStop(.3,rgba(col,.45));gr.addColorStop(1,rgba(col,0));g.fillStyle=gr;g.fillRect(x-rr*3,y-rr*3,rr*6,rr*6)}}
function facets(g,rn,c1,c2,n){g.fillStyle=shade(c1,.5);g.fillRect(0,0,128,128);const pts=[];for(let i=0;i<n;i++)pts.push([rn()*128,rn()*128]);
 for(let y=0;y<128;y+=2)for(let x=0;x<128;x+=2){let b=1e9,bi=0;for(let i=0;i<pts.length;i++){const d=(pts[i][0]-x)**2+(pts[i][1]-y)**2;if(d<b){b=d;bi=i}}const k=.7+((bi*37)%11)/11*.6;g.fillStyle=shade2(bi%2?c1:c2,k);g.fillRect(x,y,2,2)}
 g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=1;for(const p of pts){g.beginPath();g.arc(p[0],p[1],2+rn()*3,0,6.28);g.stroke()}}
const TPAINT={
 ruins:{floor(g,rn,c,st,v){slabs(g,rn,c[0],c[1],2+(v%2),2,3.5,v===1);blotch(g,rn,5+st*2,['#5aa84a','#3f7a3a'],8,24,.6);cracks(g,rn,2+st,'rgba(18,26,14,.75)',1.3)},
  wall(g,rn,c,st,v){slabs(g,rn,c[0],c[1],6,3,2.6,true);blotch(g,rn,4+st,['#4a8a40'],12,26,.5);vines(g,rn,2+st,'#2f6a34',v?'#ffb0d0':null);cracks(g,rn,2,'rgba(10,16,8,.75)',1)}},
 hollow:{floor(g,rn,c,st,v){g.fillStyle=shade(c[0],.7);g.fillRect(0,0,128,128);blotch(g,rn,16,[c[1],shade(c[0],1.3),shade(c[0],.5)],10,30,.7);cracks(g,rn,3,rgba('#7affd8',.5),1.6);glints(g,rn,4+st*2,'#8affd8',1.6+st*.3)},
  wall(g,rn,c,st,v){g.fillStyle=c[0];g.fillRect(0,0,128,128);blotch(g,rn,18,[c[1],shade(c[0],.6)],10,30,.8);for(let i=0;i<5;i++){const y=14+i*24+rn()*8;g.fillStyle='rgba(120,255,216,.5)';rrect(g,rn()*40+10,y,50+rn()*40,6,3);g.fill();g.fillStyle='rgba(60,40,100,.9)';rrect(g,rn()*40+12,y+3,50+rn()*40,8,3);g.fill()}cracks(g,rn,3,'rgba(120,255,216,.5)',1.4);glints(g,rn,6,'#9affe0',1.6)}},
 crystal:{floor(g,rn,c,st,v){facets(g,rn,c[0],c[1],9+v*3);glints(g,rn,3+st,'#d8f4ff',1.4)},
  wall(g,rn,c,st,v){g.fillStyle=c[0];g.fillRect(0,0,128,128);for(let x=0;x<128;x+=11+((rn()*9)|0)){const gr=g.createLinearGradient(x,0,x+8,0);gr.addColorStop(0,shade2(c[1],1.25));gr.addColorStop(1,shade2(c[0],.7));g.fillStyle=gr;g.fillRect(x,0,8+rn()*4,128)}
   for(let i=0;i<4+st;i++){const x=rn()*110+8,y=rn()*100+14,h=18+rn()*22;g.fillStyle=shade2('#8ad8ff',.8+rn()*.5);g.beginPath();g.moveTo(x,y+h);g.lineTo(x-5,y+h*.35);g.lineTo(x,y);g.lineTo(x+5,y+h*.35);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.moveTo(x,y);g.lineTo(x-5,y+h*.35);g.lineTo(x-1,y+h*.5);g.closePath();g.fill()}glints(g,rn,5,'#c8f0ff',1.4)}},
 catacomb:{floor(g,rn,c,st,v){slabs(g,rn,c[0],c[1],2,2,4,v===1,2);g.strokeStyle='rgba(20,24,28,.55)';g.lineWidth=2;for(let i=0;i<3;i++){g.beginPath();g.arc(rn()*128,rn()*128,10+rn()*10,0,6.28);g.stroke()}blotch(g,rn,4+st,['#6a7a80','#2a3a40'],10,26,.5);cracks(g,rn,3,'rgba(10,12,14,.8)',1.3)},
  wall(g,rn,c,st,v){g.fillStyle=shade(c[1],1.1);g.fillRect(0,0,128,128);for(let r=0;r<4;r++)for(let k=0;k<3;k++){const x=6+k*40,y=6+r*31;g.fillStyle='#3a444c';rrect(g,x,y,32,26,12);g.fill();
    if(rn()<.8){g.fillStyle=shade2('#e8e0c0',.7+rn()*.5);g.beginPath();g.ellipse(x+16,y+13,8,7,0,0,6.28);g.fill();g.fillStyle='#2a3036';g.fillRect(x+10,y+11,4,4);g.fillRect(x+18,y+11,4,4);g.fillRect(x+14,y+18,4,5)}}
   blotch(g,rn,6,[c[1]],10,24,.4);cracks(g,rn,2,'rgba(8,10,12,.8)',1)}},
 ember:{floor(g,rn,c,st,v){g.fillStyle=shade(c[0],.55);g.fillRect(0,0,128,128);slabs(g,rn,shade(c[0],.75),shade(c[1],.7),2,2,5,true,5);
   for(let i=0;i<3+st;i++){let x=rn()*128,y=rn()*128;g.strokeStyle='#ff6a1c';g.shadowColor='#ff9a3a';g.shadowBlur=6;g.lineWidth=1.8+rn()*1.4;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=(rn()-.5)*32;y+=(rn()-.5)*32;g.lineTo(x,y)}g.stroke();g.shadowBlur=0}glints(g,rn,3,'#ffc060',1.2)},
  wall(g,rn,c,st,v){g.fillStyle=shade(c[0],.7);g.fillRect(0,0,128,128);for(let x=0;x<128;x+=16+((rn()*10)|0)){const gr=g.createLinearGradient(x,0,x+12,0);gr.addColorStop(0,shade2(c[1],1.2));gr.addColorStop(1,shade2(c[0],.6));g.fillStyle=gr;g.fillRect(x,0,12,128)}
   const lg=g.createLinearGradient(0,128,0,60);lg.addColorStop(0,'rgba(255,110,30,.85)');lg.addColorStop(1,'rgba(255,110,30,0)');g.fillStyle=lg;g.fillRect(0,60,128,68);cracks(g,rn,4+st,'rgba(255,140,50,.8)',1.4)}},
 frozen:{floor(g,rn,c,st,v){slabs(g,rn,c[0],c[1],2,2,3,v===1,6);blotch(g,rn,10,['#ffffff','#bfe8ff'],8,24,.45);cracks(g,rn,3+st,'rgba(255,255,255,.7)',1);cracks(g,rn,2,'rgba(20,50,90,.55)',1.2);glints(g,rn,4,'#ffffff',1.2)},
  wall(g,rn,c,st,v){const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,shade2(c[1],1.4));gr.addColorStop(1,shade2(c[0],.7));g.fillStyle=gr;g.fillRect(0,0,128,128);for(let i=0;i<7;i++){const y=rn()*128;g.fillStyle=rgba(rn()<.5?'#ffffff':'#2a5a90',.25);g.fillRect(0,y,128,3+rn()*7)}
   g.fillStyle='rgba(255,255,255,.75)';for(let x=0;x<128;x+=9+((rn()*8)|0)){g.beginPath();g.moveTo(x,0);g.lineTo(x+5,0);g.lineTo(x+2.5,10+rn()*22);g.closePath();g.fill()}cracks(g,rn,2,'rgba(255,255,255,.6)',1)}},
 thorn:{floor(g,rn,c,st,v){g.fillStyle=shade(c[0],1.05);g.fillRect(0,0,128,128);blotch(g,rn,16,[c[1],shade(c[0],1.3),'#2a3a22'],8,26,.7);
   for(let i=0;i<4;i++){let x=rn()*128,y=rn()*128;g.strokeStyle='#243a1c';g.lineWidth=2;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=(rn()-.5)*30;y+=(rn()-.5)*30;g.lineTo(x,y);g.fillStyle='#8a2a3a';g.fillRect(x-1,y-1,2,2)}g.stroke()}
   for(let i=0;i<4+st;i++){g.fillStyle=rn()<.5?'#ffb0e0':'#ffe0f4';g.beginPath();g.arc(rn()*128,rn()*128,2,0,6.28);g.fill()}},
  wall(g,rn,c,st,v){g.fillStyle=c[0];g.fillRect(0,0,128,128);blotch(g,rn,14,[c[1],shade(c[0],.6)],10,26,.8);
   for(let i=0;i<7;i++){let x=rn()*128,y=128;g.strokeStyle=i%2?'#1c2a16':'#3a4a28';g.lineWidth=2.2;g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++){x+=(rn()-.5)*24;y-=18;g.lineTo(x,y);g.fillStyle='#c84a6a';g.fillRect(x+1,y,2,3)}g.stroke()}
   glints(g,rn,4,'#ffb0e0',1.4)}},
 gilded:{floor(g,rn,c,st,v){g.fillStyle=shade(c[0],.8);g.fillRect(0,0,128,128);slabs(g,rn,shade(c[0],1.05),shade(c[1],1.1),2,2,5,false,3);g.strokeStyle='#e8c050';g.lineWidth=2;g.strokeRect(14,14,100,100);g.lineWidth=1;g.beginPath();g.arc(64,64,24,0,6.28);g.moveTo(64,40);g.lineTo(88,64);g.lineTo(64,88);g.lineTo(40,64);g.closePath();g.stroke();glints(g,rn,3,'#fff0a0',1.2)},
  wall(g,rn,c,st,v){g.fillStyle=shade(c[0],.7);g.fillRect(0,0,128,128);for(let r=0;r<2;r++){const y=6+r*62;const gr=g.createLinearGradient(0,y,0,y+56);gr.addColorStop(0,shade2(c[1],1.3));gr.addColorStop(1,shade2(c[0],.8));g.fillStyle=gr;rrect(g,8,y,112,56,4);g.fill();g.strokeStyle='#e8c050';g.lineWidth=2;g.stroke();g.beginPath();g.arc(64,y+28,12,0,6.28);g.stroke();for(let k=0;k<8;k++){const a=k*.785;g.beginPath();g.moveTo(64+Math.cos(a)*12,y+28+Math.sin(a)*12);g.lineTo(64+Math.cos(a)*19,y+28+Math.sin(a)*19);g.stroke()}}glints(g,rn,3,'#fff0a0',1.2)}},
 town:{floor(g,rn,c,st,v){g.fillStyle=shade(c[0],.5);g.fillRect(0,0,128,128);for(let r=0;r<5;r++)for(let k=0;k<5;k++){const x=k*26+(r%2?13:0)-6+rn()*3,y=r*26+rn()*3,gr=g.createLinearGradient(x,y,x+22,y+22);const b=rn()<.5?c[0]:c[1];gr.addColorStop(0,shade2(b,1.2*(.9+rn()*.2)));gr.addColorStop(1,shade2(b,.78));g.fillStyle=gr;rrect(g,x,y,23,23,8);g.fill()}blotch(g,rn,4,['#5a8a4a'],8,16,.35)},
  wall(g,rn,c,st,v){slabs(g,rn,c[0],c[1],6,3,2.4,true,2);g.fillStyle='rgba(255,210,120,.9)';for(let i=0;i<2;i++){const x=22+i*58;if(rn()<.6){g.fillRect(x,40,18,26);g.fillStyle='rgba(60,40,20,.9)';g.fillRect(x+8,40,2,26);g.fillRect(x,52,18,2);g.fillStyle='rgba(255,210,120,.9)'}}}}
};
function paintedTex(id,kind,v,st,tint){
 const key=[id,kind,v,st,tint].join('|');if(TART[key])return TART[key];
 const cv=C2(128,128),g=cv.getContext('2d'),B=BIOMES.find(b=>b.id===id)||TOWN_B,c=kind==='floor'?B.fl:B.wl,rn=mulberry(hashStr(key));
 const P=TPAINT[id]||TPAINT.ruins;P[kind](g,rn,c,st,v);
 if(kind==='wall'){const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'rgba(255,240,210,.16)');gr.addColorStop(.6,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(10,0,30,.32)');g.fillStyle=gr;g.fillRect(0,0,128,128)}
 const pat=brushPat(g);g.save();g.globalAlpha=.1;g.fillStyle=pat;g.fillRect(0,0,128,128);g.restore();
 if(tint){g.globalCompositeOperation='multiply';g.fillStyle=tint;g.fillRect(0,0,128,128);g.globalCompositeOperation='source-over'}
 const t=new THREE.CanvasTexture(cv);t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.shared=true;
 return TART[key]=t;
}
/* floor decals (soft patch + motif) */
const DECA={ruins:['#4f8f3f','#e8d8a0','rune'],hollow:['#3a2a66','#7affd8','web'],crystal:['#6a9ae0','#d8f4ff','shard'],catacomb:['#2a3238','#c8c0a0','rune'],ember:['#2a1410','#ff8a3a','crack'],frozen:['#e8f6ff','#ffffff','flake'],thorn:['#2a3a1c','#ff8ac8','web'],gilded:['#5a4418','#ffd86a','rune'],town:['#4a3a2a','#ffe0a0','rune']};
function decalTex(id,kind){
 const key='d|'+id+kind;if(TART[key])return TART[key];
 const cv=C2(128,128),g=cv.getContext('2d'),d=DECA[id]||DECA.ruins,rn=mulberry(hashStr(key));
 if(kind==='patch'){blotch(g,rn,9,[d[0],shade(d[0],.7)],18,44,.55);if(id==='frozen'||id==='hollow'){g.strokeStyle=rgba(d[1],.5);g.lineWidth=1.5;g.beginPath();g.ellipse(64,64,34,26,.4,0,6.28);g.stroke()}}
 else{g.translate(64,64);g.strokeStyle=rgba(d[1],.7);g.fillStyle=rgba(d[1],.8);g.lineWidth=2.2;g.lineCap='round';
  if(d[2]==='rune'){g.beginPath();g.arc(0,0,40,0,6.28);g.stroke();g.lineWidth=1.2;g.beginPath();g.arc(0,0,30,0,6.28);g.stroke();for(let k=0;k<8;k++){const a=k*.785;g.beginPath();g.moveTo(Math.cos(a)*30,Math.sin(a)*30);g.lineTo(Math.cos(a)*40,Math.sin(a)*40);g.stroke()}g.beginPath();for(let k=0;k<3;k++){const a=k*2.094-1.57;g.lineTo(Math.cos(a)*22,Math.sin(a)*22)}g.closePath();g.stroke()}
  else if(d[2]==='crack'){g.shadowColor=d[1];g.shadowBlur=8;for(let k=0;k<6;k++){let x=0,y=0;const a=k*1.05+rn();g.beginPath();g.moveTo(0,0);for(let s=0;s<4;s++){x+=Math.cos(a+(rn()-.5)*.8)*14;y+=Math.sin(a+(rn()-.5)*.8)*14;g.lineTo(x,y)}g.stroke()}}
  else if(d[2]==='flake'){for(let k=0;k<6;k++){g.save();g.rotate(k*1.047);g.beginPath();g.moveTo(0,0);g.lineTo(0,-40);g.moveTo(0,-26);g.lineTo(8,-34);g.moveTo(0,-26);g.lineTo(-8,-34);g.moveTo(0,-14);g.lineTo(6,-20);g.moveTo(0,-14);g.lineTo(-6,-20);g.stroke();g.restore()}}
  else if(d[2]==='shard'){for(let k=0;k<7;k++){g.save();g.rotate(k*.9+rn());g.beginPath();g.moveTo(0,0);g.lineTo(-4,-14-rn()*20);g.lineTo(0,-30-rn()*14);g.lineTo(4,-14-rn()*20);g.closePath();g.fill();g.restore()}}
  else{g.lineWidth=1.3;for(let k=0;k<8;k++){g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(k*.785)*42,Math.sin(k*.785)*42);g.stroke()}for(let r=10;r<=40;r+=10){g.beginPath();for(let k=0;k<=8;k++){const a=k*.785,rr=r*(k%2?.85:1);g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.stroke()}}}
 const t=new THREE.CanvasTexture(cv);t.shared=true;return TART[key]=t;
}
/* wall crown geometry per layer: [geometry, basic?, chance, placement] */
const CAPGEO={};
function capGeo(k){
 if(CAPGEO[k])return CAPGEO[k];
 const T=THREE;return CAPGEO[k]=({block:()=>new T.IcosahedronGeometry(.3,1),cone5:()=>new T.ConeGeometry(.13,.75,5),cap:()=>new T.SphereGeometry(.42,14,8,0,6.2832,0,1.5),oct:()=>new T.OctahedronGeometry(.3,0),
  spike:()=>new T.ConeGeometry(.2,1.0,4),snow:()=>new T.BoxGeometry(1.02,.14,1.02),trim:()=>new T.BoxGeometry(1.06,.12,1.06),fin:()=>new T.ConeGeometry(.1,.5,4),berry:()=>new T.SphereGeometry(.11,9,7),stem:()=>new T.CylinderGeometry(.07,.12,.5,5)})[k]();
}
const CAPS={
 ruins:[['block',0,.38,(o,w,r,c)=>{o.position.set(w[0]+.25+r()*.5,w.h-.3+.1,w[1]+.25+r()*.5);o.scale.setScalar(.5+r()*.7);o.rotation.set(r()*.5,r()*3,r()*.5);c.set('#7a8a68').multiplyScalar(.7+r()*.4)}],['cone5',0,.3,(o,w,r,c)=>{o.position.set(w[0]+.2+r()*.6,w.h-.3+.25,w[1]+.2+r()*.6);o.scale.set(1.4,.9+r()*.8,1.4);o.rotation.set((r()-.5)*.6,0,(r()-.5)*.6);c.set('#4f9a44').multiplyScalar(.8+r()*.5)}]],
 hollow:[['cap',0,.3,(o,w,r,c)=>{const s=.7+r()*.9;o.position.set(w[0]+.5,w.h-.3,w[1]+.5);o.scale.set(s,s*.8,s);o.rotation.set(0,r()*3,0);c.set(r()<.5?'#9a6aff':'#5affd0')}],['stem',0,.3,(o,w,r,c)=>{o.position.set(w[0]+.5,w.h-.3+.2,w[1]+.5);o.scale.set(1,.8+r(),1);c.set('#e8e0f0')}]],
 crystal:[['oct',1,.5,(o,w,r,c)=>{const s=.8+r()*1.5;o.position.set(w[0]+.2+r()*.6,w.h-.3+.3*s,w[1]+.2+r()*.6);o.scale.set(.55*s,1.9*s,.55*s);o.rotation.set((r()-.5)*.3,r()*3,(r()-.5)*.3);c.set(r()<.3?'#d8a8ff':'#8ad8ff').lerp(new THREE.Color('#ffffff'),r()*.3)}]],
 catacomb:[['cone5',0,.34,(o,w,r,c)=>{o.position.set(w[0]+.2+r()*.6,w.h-.3+.35,w[1]+.2+r()*.6);o.scale.set(1.2,.8+r()*1.1,1.2);c.set('#d8d0b4').multiplyScalar(.8+r()*.3)}],['berry',0,.12,(o,w,r,c)=>{o.position.set(w[0]+.5,w.h-.3+.1,w[1]+.5);o.scale.setScalar(2.6);c.set('#e8e0c8')}]],
 ember:[['spike',0,.5,(o,w,r,c)=>{const s=.7+r()*1.2;o.position.set(w[0]+.2+r()*.6,w.h-.3+.4*s,w[1]+.2+r()*.6);o.scale.set(s,s*(.8+r()*.8),s);o.rotation.set((r()-.5)*.4,r()*3,(r()-.5)*.4);c.set('#2a1a16').multiplyScalar(.8+r()*.8)}],['fin',1,.3,(o,w,r,c)=>{o.position.set(w[0]+.2+r()*.6,w.h-.3+.1,w[1]+.2+r()*.6);o.scale.set(1.3,1.3,1.3);c.set('#ff7a2a')}]],
 frozen:[['snow',0,.55,(o,w,r,c)=>{o.position.set(w[0]+.5,w.h-.3+.05,w[1]+.5);o.scale.set(.86+r()*.14,1,.86+r()*.14);c.set('#cfe4f4')}],['spike',1,.32,(o,w,r,c)=>{const s=.5+r()*.9;o.position.set(w[0]+.2+r()*.6,w.h-.3+.4*s,w[1]+.2+r()*.6);o.scale.set(s*.8,s*1.3,s*.8);c.set('#bfe8ff')}]],
 thorn:[['cone5',0,.5,(o,w,r,c)=>{o.position.set(w[0]+.2+r()*.6,w.h-.3+.3,w[1]+.2+r()*.6);o.scale.set(1.2,.8+r()*1.2,1.2);o.rotation.set((r()-.5)*.9,0,(r()-.5)*.9);c.set('#2a3a1c').multiplyScalar(.8+r()*.6)}],['berry',0,.3,(o,w,r,c)=>{o.position.set(w[0]+.2+r()*.6,w.h-.3+.25,w[1]+.2+r()*.6);o.scale.setScalar(1.2+r());c.set(r()<.5?'#ff8ac8':'#ffd0e8')}]],
 gilded:[['trim',0,1,(o,w,r,c)=>{o.position.set(w[0]+.5,w.h-.3+.03,w[1]+.5);o.scale.set(.9,.8,.9);c.set('#9a7a30')}],['fin',0,.25,(o,w,r,c)=>{o.position.set(w[0]+.2+r()*.6,w.h-.3+.3,w[1]+.2+r()*.6);o.scale.set(1.2,1.4,1.2);c.set('#ffd86a')}],['block',0,.3,(o,w,r,c)=>{o.position.set(w[0]+(r()<.5?.12:.88),w.h-.3+.1,w[1]+(r()<.5?.12:.88));o.scale.set(.4,.6,.4);c.set('#c8a040')}]],
 town:[]
};
/* mood per layer: how fog, light and volumetric shafts change with the floor reached */
function layerMood(B,d){
 const st=(d-1)%5,deep=Math.min(1,(d-1)/45);
 return{st,deep,fogN:19-st*1.4-deep*4,fogF:50-st*3.2-deep*10,hemi:.64-st*.035-deep*.12,lamp:.8+st*.05,rays:({ruins:1,hollow:1,crystal:1,frozen:1,thorn:1,gilded:1,town:1})[B.id]?Math.max(0,12-st*2):0,
  tint:['#ffffff','#f4ecff','#ffe8e8','#e8f0ff','#fff0d8','#e0ffe8','#ffe0f0'][Math.min(6,Math.floor((d-1)/40))]};
}
function buildRays(B,floors,rn,M){
 GL.rays=[];
 if(!M.rays||!floors.length)return;
 for(let i=0;i<M.rays;i++){const p=floors[Math.floor(rn()*floors.length)];
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1.3+rn()*1.4,11),new THREE.MeshBasicMaterial({map:fxTex('ray'),color:B.lamp,transparent:true,opacity:.05+rn()*.05,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));
  m.position.set(p[0]+.5,4.6,p[1]+.5);m.rotation.set(0,rn()*3.14,.32);m.userData.ph=rn()*6;m.userData.base=m.material.opacity;m.material.shared=false;GL.world.add(m);GL.rays.push(m)}
}

const WALLH={ruins:[1.0,.9],hollow:[1.5,.8],crystal:[1.7,1.2],catacomb:[1.8,.4],ember:[1.3,1.1],frozen:[1.5,.9],thorn:[1.3,.8],gilded:[2.0,.4],town:[1.6,.5]};
