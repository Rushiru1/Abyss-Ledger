'use strict';
/* ===== procedural pixel-art sprites (characters, enemies, props) ===== */
function C2(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function rect(g,x,y,w,h,col){g.fillStyle=col;g.fillRect(x|0,y|0,w|0,h|0)}
function line(g,x0,y0,x1,y1,col){x0|=0;y0|=0;x1|=0;y1|=0;const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;g.fillStyle=col;
 for(let n=0;n<200;n++){g.fillRect(x0,y0,1,1);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}}
function disc(g,cx,cy,r,col){g.fillStyle=col;for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(x*x+y*y<=r*r+r*.6)g.fillRect((cx+x)|0,(cy+y)|0,1,1)}
function ell(g,cx,cy,rx,ry,col){g.fillStyle=col;for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++)if((x*x)/(rx*rx+.3)+(y*y)/(ry*ry+.3)<=1)g.fillRect((cx+x)|0,(cy+y)|0,1,1)}
function shade(hex,k){const n=parseInt(hex.slice(1),16),r=clamp(((n>>16)&255)*k,0,255),g=clamp(((n>>8)&255)*k,0,255),b=clamp((n&255)*k,0,255);return'#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)}
function addOutline(g,x0,y0,w,h,col){
 const id=g.getImageData(x0,y0,w,h),d=id.data,out=g.createImageData(w,h),o=out.data;
 const rgb=parseInt(col.slice(1),16),R=(rgb>>16)&255,G=(rgb>>8)&255,B=rgb&255;
 const A=(x,y)=>x<0||y<0||x>=w||y>=h?0:d[(y*w+x)*4+3];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;
  if(d[i+3]>40){o[i]=d[i];o[i+1]=d[i+1];o[i+2]=d[i+2];o[i+3]=255}
  else if(A(x-1,y)>40||A(x+1,y)>40||A(x,y-1)>40||A(x,y+1)>40){o[i]=R;o[i+1]=G;o[i+2]=B;o[i+3]=255}}
 g.putImageData(out,x0,y0);
}
const NF=10,FIDX={idle:[0,1],walk:[2,3,4,5],atk:[6,7,8],hurt:[9]};
const WALK_A=[1,0,-1,0],WALK_B=[-1,0,1,0],LIFT_A=[0,1,0,0],LIFT_B=[0,0,0,1];
function frameState(i){
 if(i<2)return{bob:i,leg:-1,atk:-1,hurt:0};
 if(i<6)return{bob:i%2,leg:i-2,atk:-1,hurt:0};
 if(i<9)return{bob:0,leg:-1,atk:i-6,hurt:0};
 return{bob:0,leg:-1,atk:-1,hurt:1};
}
function P_slime(g,p,s){
 const sq=s.bob?1:0,w=s.leg>=0?[0,1,2,1][s.leg]:s.atk>=0?[0,3,-1][s.atk]:0,h=s.atk===1?-3:0;
 const ww=7+sq+w,hh=9-sq-w+(s.atk===0?2:0)+h,cy=15-hh;
 ell(g,10,15-(hh>>1),ww,hh>>1,p.a);rect(g,10-ww,13,ww*2+1,2,p.a);
 ell(g,10,15-(hh>>1),ww,hh>>1,p.a);
 rect(g,10-ww+1,15-(hh>>1),ww*2-1,(hh>>1),p.a);rect(g,10+2,12,ww-1,3,p.b);
 rect(g,7,cy+2,3,2,p.c);rect(g,6,13,1,1,p.c);
 rect(g,7,10,2,2,p.d);rect(g,12,10,2,2,p.d);rect(g,7,10,1,1,p.e);rect(g,12,10,1,1,p.e);
}
function P_bat(g,p,s){
 const up=s.bob||s.leg===1||s.leg===2||s.atk===1;
 const wy=up?3:11;
 ell(g,12,10,3,4,p.a);rect(g,10,6,1,2,p.b);rect(g,14,6,1,2,p.b);
 g.fillStyle=p.b;
 for(let i=0;i<8;i++){rect(g,12+3+i,wy+(up?i*.6:-i*.35)|0,1,5+((i/2)|0),p.b);rect(g,12-4-i,wy+(up?i*.6:-i*.35)|0,1,5+((i/2)|0),p.b)}
 rect(g,10,9,1,1,p.e);rect(g,14,9,1,1,p.e);rect(g,12,13,1,2,p.d);
 if(s.atk===1)rect(g,11,12,3,2,'#fff');
}
function P_beast(g,p,s,x){
 const hx=s.hurt?-1:0,leg=s.leg>=0?s.leg:-1,bob=s.bob?-1:0,lung=s.atk===1?3:s.atk===0?-2:0;
 g.save();g.translate(hx+lung,0);
 const lg=(px,ph)=>{const o=leg<0?0:[2,0,-2,0][(leg+ph)%4],l=leg<0?0:[0,1,0,0][(leg+ph)%4];rect(g,px+o,13,2,6-l,p.b);rect(g,px+o,18-l,2,1,p.d)};
 lg(7,0);lg(12,2);lg(19,1);lg(24,3);
 rect(g,5,6+bob,21,8,p.a);rect(g,5,11+bob,21,3,shade(p.a,.8));rect(g,8,6+bob,10,2,shade(p.a,1.2));
 rect(g,2,5+bob,4,2,p.b);rect(g,1,3+bob,2,3,p.b); // tail
 rect(g,24,3+bob,7,8,p.a);rect(g,29,6+bob,3,4,shade(p.a,.85));rect(g,29,9+bob,3,1,p.d);
 rect(g,25,1+bob,2,3,p.b);rect(g,28,1+bob,2,3,p.b);
 rect(g,28,5+bob,2,2,p.e);rect(g,30,8+bob,1,2,'#fff');if(s.atk===1)rect(g,28,10+bob,4,2,'#fff');
 if(x.horn)rect(g,29,0,2,3,p.c);
 g.restore();
}
function P_spider(g,p,s){
 const ph=s.leg>=0?s.leg:(s.bob?1:0),bob=s.bob?-1:0,lunge=s.atk===1?2:s.atk===0?-1:0;
 g.save();g.translate(lunge,0);
 for(let i=0;i<4;i++){const o=((i+ph)%2)?2:0,y0=8+i;
  line(g,14-3,y0,14-9-i,y0-3-o+ (i>1?4:0),p.b);line(g,14-9-i,y0-3-o+(i>1?4:0),14-11-i,15,p.d);
  line(g,14+3,y0,14+9+i,y0-3-o+(i>1?4:0),p.b);line(g,14+9+i,y0-3-o+(i>1?4:0),14+11+i,15,p.d)}
 ell(g,10,9+bob,5,4,p.a);ell(g,17,9+bob,4,3,p.b);rect(g,15,7+bob,1,2,p.c);
 rect(g,18,7+bob,1,1,p.e);rect(g,20,8+bob,1,1,p.e);rect(g,18,9+bob,1,1,p.e);
 g.restore();
}
function P_beetle(g,p,s){
 const ph=s.leg>=0?s.leg:0,bob=s.bob?-1:0,lunge=s.atk===1?2:0;
 g.save();g.translate(lunge,0);
 for(let i=0;i<3;i++){const o=((i+ph)%2)?1:0;rect(g,7+i*4,12+o,1,3-o,p.d);rect(g,8+i*4,13,1,2,p.d)}
 ell(g,11,9+bob,8,5,p.a);rect(g,3,10+bob,16,3,p.b);line(g,11,4+bob,11,13+bob,p.b);rect(g,7,5+bob,3,1,p.c);rect(g,13,5+bob,3,1,p.c);
 rect(g,18,7+bob,5,5,p.d);rect(g,21,6+bob,2,2,p.e);rect(g,22,10+bob,2,2,p.c);if(s.atk===1)rect(g,22,12+bob,2,2,'#fff');
 g.restore();
}
function P_ghost(g,p,s){
 const bob=s.bob?-1:0,w=s.leg>=0?s.leg%2:s.bob;
 ell(g,11,10+bob,6,7,p.a);rect(g,5,10+bob,12,9,p.a);
 for(let i=0;i<6;i++){const hh=(i+w)%2?4:2;rect(g,5+i*2,19+bob,2,hh+3,p.a);rect(g,5+i*2+1,19+bob,1,hh+3,p.b)}
 rect(g,9,6+bob,6,2,p.b);rect(g,7,9+bob,3,3,p.d);rect(g,13,9+bob,3,3,p.d);rect(g,8,10+bob,1,1,p.e);rect(g,14,10+bob,1,1,p.e);rect(g,10,15+bob,3,2,p.d);
 const ar=s.atk===1?3:s.atk===0?-2:0;rect(g,16+ar,13+bob,4,2,p.a);rect(g,2-ar,13+bob,3,2,p.b);
 if(s.atk===1)rect(g,20,13+bob,2,2,p.c);
}
function P_golem(g,p,s){
 const bob=s.bob?-1:0,A=s.leg>=0?WALK_A[s.leg]:0,B=s.leg>=0?WALK_B[s.leg]:0,hx=s.hurt?-1:0;
 g.save();g.translate(hx,0);
 rect(g,8+A,22,6,10,p.b);rect(g,18+B,22,6,10,p.b);rect(g,8+A,30,6,2,p.d);rect(g,18+B,30,6,2,p.d);
 rect(g,7,10+bob,18,14,p.a);rect(g,19,10+bob,6,14,shade(p.a,.8));rect(g,9,12+bob,5,3,shade(p.a,1.2));rect(g,10,18+bob,12,2,p.b);
 rect(g,11,3+bob,10,8,shade(p.a,1.05));rect(g,19,3+bob,2,8,shade(p.a,.8));rect(g,13,6+bob,2,2,p.e);rect(g,18,6+bob,2,2,p.e);rect(g,12,9+bob,8,1,p.d);
 rect(g,13,1+bob,2,3,p.c);rect(g,17,0+bob,2,4,p.c);rect(g,22,12+bob,2,3,p.c);
 const up=s.atk===0?-8:s.atk===1?5:s.atk===2?3:0;
 rect(g,3,12+bob+(s.atk===0?-6:0),5,10,p.b);rect(g,2,20+bob+(s.atk===0?-6:0),6,6,p.a);
 rect(g,24,12+bob+up,5,9,p.b);rect(g,24,19+bob+up,7,7,p.a);rect(g,26,20+bob+up,2,2,p.c);
 g.restore();
}
function P_plant(g,p,s){
 const sway=s.bob?1:0,open=s.atk===1?3:s.atk===0?-1:0,hx=s.hurt?-1:0;
 g.save();g.translate(hx,0);
 rect(g,9+sway,12,2,14,p.b);rect(g,4,19,5,2,p.b);rect(g,11,17,5,2,p.b);rect(g,3,18,2,2,p.a);rect(g,16,16,2,2,p.a);
 ell(g,10+sway,8,6,6,p.a);rect(g,5+sway,9,11,3,shade(p.a,.8));
 rect(g,7+sway,4,2,2,p.c);rect(g,12+sway,6,2,2,p.c);rect(g,9+sway,2,1,1,p.c);
 rect(g,7+sway,9,6,2+open,p.d);rect(g,8+sway,9,1,1,'#fff');rect(g,11+sway,9,1,1,'#fff');rect(g,8+sway,7,1,1,p.e);rect(g,12+sway,7,1,1,p.e);
 rect(g,6,25,9,1,p.d);
 g.restore();
}
function P_worm(g,p,s){
 const ph=s.leg>=0?s.leg:(s.bob?1:0),lunge=s.atk===1?3:0;
 for(let i=0;i<5;i++){const y=10+Math.round(Math.sin((i+ph)*1.2)*2);disc(g,4+i*4,y,3-(i>3?1:0),i%2?p.b:p.a)}
 g.save();g.translate(lunge,0);disc(g,23,10+Math.round(Math.sin(ph*1.2+5)*2),4,p.a);
 rect(g,23,8,2,2,p.e);rect(g,26,12,2,2,p.c);if(s.atk===1)rect(g,24,13,4,2,'#fff');g.restore();
}
const SHAPES={humanoid:[24,28,null],slime:[20,16,P_slime],bat:[24,18,P_bat],beast:[32,20,P_beast],spider:[28,18,P_spider],beetle:[24,16,P_beetle],ghost:[22,28,P_ghost],golem:[32,32,P_golem],plant:[20,26,P_plant],worm:[28,16,P_worm]};
const SPRCACHE={};
function makeSprite(shape,p,x,key){
 if(key&&SPRCACHE[key])return SPRCACHE[key];
 if(shape==='humanoid')return makeHumanAtlas(p,x||{},key);
 const [fw,fh,fn]=SHAPES[shape],cv=C2(fw*NF,fh),g=cv.getContext('2d');g.imageSmoothingEnabled=false;
 for(let i=0;i<NF;i++){g.save();g.translate(i*fw,0);g.beginPath();g.rect(0,0,fw,fh);g.clip();fn(g,p,frameState(i),x||{});g.restore()}
 const sp=Object.assign(paintify(cv,fw,fh,NF,4,shade(p.d,.5)),{shape,anim:MANIM});if(key)SPRCACHE[key]=sp;return sp;
}
function enemySprite(def){return makeSprite(def.shape,PAL[def.pal],Object.assign({look:def.key},def.x),'e:'+def.key)}
/* player sprite varies with gear so builds are visible */
function playerSprite(){
 const eq=P.eq,mh=eq.mh,oh=eq.oh;
 const wp=mh?({sword:'sword',axe:'axe',mace:'mace',dagger:'dagger',greatsword:'greatsword',warhammer:'warhammer',bow:'bow',staff:'staff',wand:'wand'})[mh.type]:'none';
 const p=Object.assign({},PAL.player);
 p.b='#7a6a5c';p.boot='#4a352c';p.c2='#c43a4a';
 if(eq.chest)p.a=shade(RAR[eq.chest.rar].c,.62);
 const x={look:'player',wp,cape:!!eq.amulet,plate:!!eq.chest&&eq.chest.rar>=2,quiver:wp==='bow',helm:eq.helm?shade(RAR[eq.helm.rar].c,.75):null,shield:oh&&oh.type==='shield'?shade(RAR[oh.rar].c,.8):null,legc:eq.boots?shade(RAR[eq.boots.rar].c,.55):null,tome:oh&&oh.type==='tome'};
 p.c=mh?RAR[mh.rar].c:'#ffd27a';p.w=mh?shade('#cfd6e6',1+(mh.rar)*.03):'#cfd6e6';
 const key='pl4:'+[wp,eq.chest&&eq.chest.rar,eq.helm&&eq.helm.rar,oh&&oh.type+oh.rar,eq.boots&&eq.boots.rar,eq.amulet?1:0,mh&&mh.rar].join(',');
 return makeSprite('humanoid',p,x,key);
}
function minionSprite(mk){const t=MIN[mk];
 const p=PAL[t.pal]||PAL.skel;
 return makeSprite(t.shape,p,t.shape==='humanoid'?{look:mk==='skel'?'skeleton':mk,wp:t.ranged?'bow':'sword'}:{},'m:'+mk)}
function npcSprite(kind){
 const d={merchant:[pal('#7a3a8a','#52266a','#ffd24a','#2a1030','#ffffff','#e8c8a8'),{wp:'none'}],
  guild:[pal('#2e6a8a','#1e4a66','#ffd24a','#10202e','#ffffff','#f0d0b0'),{wp:'none',cape:1}],
  gem:[pal('#3a8a6a','#26664c','#9fe6ff','#10281e','#ffffff','#d8b898'),{wp:'wand'}],
  smith:[pal('#8a5a3a','#5e3a24','#ff9a3a','#2a1a10','#ffffff','#d8b090'),{wp:'mace'}],
  healer:[pal('#e8e8f0','#b8b8d0','#7affc8','#2a2a40','#ffffff','#f0d8c0'),{wp:'staff',robe:'#e8e8f2'}],
  lost:[pal('#8a7a5a','#5e5238','#ffd24a','#2a2418','#ffffff','#e0c0a0'),{wp:'sword'}]}[kind]||[PAL.player,{}];
 return makeSprite('humanoid',d[0],Object.assign({look:kind},d[1]),'n:'+kind);
}

/* ---- single-image props / effects (frames laid out horizontally) ---- */
const PROPC={};
function propSprite(key){
 if(PROPC[key])return PROPC[key];
 const mk=(fw,fh,n,fn)=>{const cv=C2(fw*n,fh),g=cv.getContext('2d');for(let i=0;i<n;i++){g.save();g.translate(i*fw,0);g.beginPath();g.rect(0,0,fw,fh);g.clip();fn(g,i);g.restore()}return PROPC[key]=paintify(cv,fw,fh,n,3,'#2a1a14',{shade:.75})};
 const [k,v]=key.split(':');
 if(k==='chest'){const cols={wood:['#9a6a3a','#6a4424','#e8c060'],iron:['#7a8494','#4e5666','#cfe0f0'],gold:['#e8c050','#a88428','#fff6c0'],cursed:['#7a3a9a','#4a2268','#ff6aff'],relic:['#4a8ac8','#2a5a98','#fff27a']}[v||'wood'];
  return mk(18,16,2,(g,i)=>{rect(g,1,6,16,9,cols[0]);rect(g,1,11,16,4,cols[1]);rect(g,1,9,16,1,cols[2]);rect(g,8,8,3,4,cols[2]);
   if(!i){rect(g,1,2,16,5,cols[0]);rect(g,2,1,14,2,shade(cols[0],1.15));rect(g,1,6,16,1,cols[2])}else{rect(g,1,0,16,3,cols[0]);rect(g,3,5,12,2,'#fff6a0');rect(g,5,4,2,2,'#fff');rect(g,11,3,2,2,cols[2])}})}
 if(k==='brazier'){const c=v||'#ff9a3a';return mk(14,22,3,(g,i)=>{rect(g,5,12,4,8,'#4a4650');rect(g,2,10,10,3,'#5e5a68');rect(g,3,19,8,2,'#3a3640');
   if(i>0){const h=i===1?7:9;ell(g,7,8,3,h>>1,c);ell(g,7,8,2,h>>1,'#fff6c0');rect(g,6,2+(i===2?0:1),2,2,c)}})}
 if(k==='shrine'){return mk(18,28,2,(g,i)=>{rect(g,5,4,8,22,'#5e6272');rect(g,3,22,12,4,'#4a4e5c');rect(g,6,2,6,3,'#7a7e90');const c=i?'#6a6e80':'#7affd0';rect(g,8,8,2,6,c);rect(g,6,10,6,2,c);rect(g,8,16,2,2,c)})}
 if(k==='captive'){return mk(22,26,2,(g,i)=>{rect(g,3,22,16,3,'#3a3a44');if(!i){rect(g,6,8,10,13,'#c89a6a');rect(g,6,4,10,7,'#f0d0b0');rect(g,6,3,10,3,'#8a4a2a');rect(g,9,7,1,2,'#222');rect(g,13,7,1,2,'#222')}
   if(!i)for(let x=3;x<=19;x+=4)rect(g,x,2,1,22,'#8a8e9c');rect(g,3,1,17,2,'#6a6e7c')})}
 if(k==='node'&&v==='wood'){return mk(16,16,2,(g,i)=>{rect(g,2,12,12,3,'#3a2a1c');rect(g,3,9,10,3,'#8a5a2c');rect(g,3,9,10,1,'#b88a4c');rect(g,4,6,9,3,'#a2703c');rect(g,4,6,9,1,'#d0a468');rect(g,5,3,7,3,'#8a5a2c');rect(g,5,3,7,1,'#c89a58');rect(g,12,6,1,3,'#e8d0a0');rect(g,11,9,1,3,'#e8d0a0');if(i){rect(g,1,1,1,1,'#ffe8a8');rect(g,14,5,1,1,'#ffe8a8')}})}
 if(k==='node'&&v==='stone'){return mk(16,16,2,(g,i)=>{rect(g,2,12,12,3,'#3a3a44');rect(g,3,6,6,6,'#9a9aa8');rect(g,3,6,6,1,'#cfcfdc');rect(g,8,4,5,8,'#8a8a98');rect(g,8,4,5,1,'#c0c0cc');rect(g,10,8,1,4,'#5a5a68');rect(g,5,8,1,3,'#6a6a78');if(i){rect(g,0,2,1,1,'#fff');rect(g,15,6,1,1,'#fff');rect(g,7,2,1,1,'#fff')}})}
 if(k==='node'){const c={ore:['#9aa6b8','#e8f0ff'],moss:['#6af0a0','#d8ffe8'],crystal:['#7fdcff','#ffffff'],herb:['#c58bff','#f4e0ff'],bone:['#e8dcc0','#ffffff']}[v];
  return mk(16,16,2,(g,i)=>{rect(g,2,11,12,4,'#4a4440');if(v==='moss'||v==='herb'){for(let x=3;x<14;x+=3){rect(g,x,6-((x*7)%4),2,6,c[0]);rect(g,x,5-((x*7)%4),2,2,c[1])}}
   else{rect(g,4,5,4,8,c[0]);rect(g,8,3,4,10,c[0]);rect(g,5,5,1,6,c[1]);rect(g,9,3,1,8,c[1])}
   if(i){rect(g,0,0,1,1,c[1]);rect(g,15,4,1,1,c[1]);rect(g,7,1,1,1,c[1])}})}
 if(k==='portal'){const c=v==='down'?['#8a5aff','#d8c0ff']:['#7affd0','#e0fff4'];return mk(26,34,4,(g,i)=>{for(let r=15;r>1;r-=3){const a=(r+i*3)%6;ell(g,13,18,r*.8,r,a<3?c[0]:shade(c[0],.6))}ell(g,13,18,5,7,c[1]);rect(g,3,30,20,3,'#3a3a48');for(let j=0;j<5;j++)rect(g,(j*5+i*3)%22+2,6+(j*7+i*5)%20,1,2,'#fff')})}
 if(k==='stairs'){return mk(24,22,2,(g,i)=>{for(let j=0;j<5;j++)rect(g,2+j*2,4+j*3,20-j*4,3,shade('#6a6a78',1-j*.12));rect(g,2,3,20,2,'#8a8a98');if(i)rect(g,9,2,6,2,'#d8c0ff')})}
 if(k==='bonfire'){return mk(18,22,3,(g,i)=>{line(g,2,19,15,15,'#7a5a3a');line(g,15,19,2,15,'#6a4a2a');rect(g,3,19,12,2,'#3a3640');const h=[8,10,9][i];ell(g,9,14-h/2,4,h/2+1,'#ff9a3a');ell(g,9,14-h/2+1,2,h/2-1,'#fff2a0')})}
 if(k==='spring'){return mk(26,20,2,(g,i)=>{ell(g,13,14,11,5,'#5e6272');ell(g,13,13,9,4,'#3a9aff');ell(g,13,13,6,2,'#8ae0ff');rect(g,11,2,4,9,'#7a7e90');rect(g,9,5+i,8,1,'#8ae0ff');rect(g,12,0,2,2+i,'#8ae0ff')})}
 if(k==='totem'){return mk(16,24,2,(g,i)=>{rect(g,5,6,6,16,'#6a4a3a');rect(g,3,4,10,5,'#8a5a3a');rect(g,6,8,1,2,'#ffcf5a');rect(g,9,8,1,2,'#ffcf5a');rect(g,6,13,4,2,'#2a1a10');ell(g,8,2,3,2+i,'#ff9a3a');rect(g,7,1,2,2,'#fff2a0')})}
 if(k==='loot'){const c=v;return mk(12,12,2,(g,i)=>{rect(g,3,5,6,6,c);rect(g,4,3,4,3,c);rect(g,4,5,1,5,'#fff');rect(g,5,9,4,2,shade(c,.6));if(i)rect(g,0,1,1,1,'#fff'),rect(g,10,2,1,1,'#fff')})}
 if(k==='sign'){return mk(16,22,1,(g)=>{rect(g,7,8,2,13,'#6a4a2a');rect(g,1,2,14,8,'#c89a5a');rect(g,2,3,12,6,'#e8c88a')})}
 if(k==='gate'){return mk(32,34,2,(g,i)=>{rect(g,0,8,5,26,'#4a4e5c');rect(g,27,8,5,26,'#4a4e5c');rect(g,0,4,32,6,'#5e6272');if(!i)for(let x=6;x<27;x+=4)rect(g,x,10,2,24,'#8a8e9c');else{rect(g,6,10,20,24,'#2a1a3a')}})}
 return mk(8,8,1,g=>disc(g,4,4,3,'#f0f'));
}
