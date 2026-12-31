'use strict';
/* ===== item icons (16px per inventory cell, drawn at pixel scale) ===== */
const MATS=[{m:'#8a8478',l:'#bdb5a2',d:'#58534a'},{m:'#9aa4b4',l:'#d0d8e4',d:'#646e7e'},{m:'#b8c6dc',l:'#eef4fc',d:'#7486a2'},{m:'#7ec8e8',l:'#d8f6ff',d:'#3a7a9c'},{m:'#e8c860',l:'#fff4b8',d:'#a07c24'}];
const ICONC={};
function hashStr(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h)}
function iconURL(it){
 const key=[it.kind,it.slot||'',it.type||'',it.tier||0,it.rar,it.kind==='val'?it.name:'',it.res||''].join('|');
 if(ICONC[key])return ICONC[key];
 const w=it.w*16,h=it.h*16,cv=C2(w,h),g=cv.getContext('2d'),cx=w>>1;
 const M=MATS[it.tier||0],rc=RAR[it.rar].c,gold='#d9b25a',leather='#7a5a3a',wood='#7a5a3a';
 const T=it.kind==='gear'?(it.slot==='mh'||it.slot==='oh'?it.type:it.slot):it.kind==='val'?'val':it.kind==='res'?'res':it.kind;
 const metal=(x,y,ww,hh)=>{rect(g,x,y,ww,hh,M.m);rect(g,x,y,1,hh,M.l);rect(g,x+ww-1,y,1,hh,M.d)};
 switch(T){
  case'sword':metal(cx-1,2,3,h-18);rect(g,cx,1,1,1,M.l);rect(g,cx-4,h-16,9,2,gold);rect(g,cx-1,h-14,3,9,leather);rect(g,cx-2,h-5,5,3,gold);break;
  case'dagger':metal(cx-1,3,3,h-18);rect(g,cx-4,h-14,9,2,gold);rect(g,cx-1,h-12,3,6,leather);rect(g,cx-2,h-6,5,2,gold);break;
  case'greatsword':metal(cx-4,2,8,h-26);rect(g,cx-3,1,6,2,M.l);rect(g,cx-10,h-24,20,3,gold);rect(g,cx-1,h-21,3,14,leather);rect(g,cx-3,h-7,7,4,gold);rect(g,cx,4,1,h-30,M.l);break;
  case'axe':rect(g,cx-1,6,3,h-8,wood);rect(g,cx+1,7,11,14,M.m);rect(g,cx+11,9,3,10,M.m);rect(g,cx+1,7,11,2,M.l);rect(g,cx+1,19,11,2,M.d);rect(g,cx-4,10,5,8,M.d);break;
  case'mace':rect(g,cx-1,16,3,h-18,wood);disc(g,cx,10,8,M.m);disc(g,cx-2,8,3,M.l);for(let a=0;a<8;a++){const x=Math.round(cx+Math.cos(a*.785)*9),y=Math.round(10+Math.sin(a*.785)*9);rect(g,x-1,y-1,2,2,M.d)}break;
  case'warhammer':rect(g,cx-1,12,3,h-14,wood);rect(g,cx-11,4,22,13,M.m);rect(g,cx-11,4,22,2,M.l);rect(g,cx-11,15,22,2,M.d);rect(g,cx-2,2,5,17,M.d);break;
  case'bow':for(let y=4;y<h-4;y++){const t=(y-4)/(h-8),x=Math.round(cx-6+Math.sin(t*Math.PI)*12);rect(g,x,y,2,1,wood)}line(g,cx+4,5,cx+4,h-5,'#e8e0c0');rect(g,cx+2,h/2-3,5,6,leather);break;
  case'staff':rect(g,cx-1,10,3,h-12,wood);disc(g,cx,7,4,rc);disc(g,cx-1,5,1,'#fff');rect(g,cx-4,10,9,2,gold);break;
  case'wand':rect(g,cx-1,12,3,h-14,wood);disc(g,cx,9,3,rc);rect(g,cx-1,7,1,1,'#fff');rect(g,cx-3,13,7,1,gold);break;
  case'shield':for(let y=4;y<h-4;y++){const t=y<h*.55?1:Math.max(0,1-(y-h*.55)/(h*.45-4));const ww=Math.round(cx*1.5*t)+1;rect(g,cx-ww,y,ww*2,1,y<8?M.l:M.m)}rect(g,cx-1,6,3,h-14,M.d);disc(g,cx,h*.4,5,gold);disc(g,cx,h*.4,2,rc);break;
  case'quiver':rect(g,cx-4,10,9,h-14,leather);rect(g,cx-4,10,9,2,gold);for(let i=0;i<3;i++){rect(g,cx-3+i*3,2+i,1,10,'#e8e0c0');rect(g,cx-4+i*3,2+i,3,3,rc)}rect(g,cx-4,h-10,9,2,M.d);break;
  case'tome':rect(g,4,4,w-8,h-8,rc);rect(g,4,4,5,h-8,shade(rc,.55));rect(g,w-9,6,3,h-12,'#f0e8d0');rect(g,10,10,w-22,h-20,shade(rc,.8));disc(g,cx+1,h/2,4,gold);rect(g,cx,h/2-1,2,2,rc);break;
  case'helm':ell(g,cx,14,10,10,M.m);rect(g,cx-10,14,20,13,M.m);rect(g,cx-8,16,16,3,'#16161e');rect(g,cx-1,18,2,9,'#16161e');rect(g,cx-1,1,3,8,rc);rect(g,cx-9,8,4,3,M.l);rect(g,cx-10,24,20,3,M.d);break;
  case'chest':rect(g,6,10,w-12,h-18,M.m);rect(g,2,6,10,11,M.l);rect(g,w-12,6,10,11,M.l);g.clearRect(cx-5,5,10,6);rect(g,6,h-18,w-12,3,leather);disc(g,cx,24,4,rc);rect(g,6,10,3,h-18,M.l);rect(g,w-9,10,3,h-18,M.d);break;
  case'boots':for(let i=0;i<2;i++){const x=3+i*14;rect(g,x,4,9,18,leather);rect(g,x,3,9,3,M.m);rect(g,x-2,19,13,7,M.d);rect(g,x-2,25,13,2,'#2a1a10');rect(g,x+1,6,2,12,shade(leather,1.3))}break;
  case'belt':rect(g,0,5,w,6,leather);rect(g,0,5,w,1,shade(leather,1.3));rect(g,cx-5,3,10,10,gold);rect(g,cx-3,5,6,6,M.d);disc(g,cx,8,1,rc);break;
  case'ring':disc(g,8,9,6,gold);g.globalCompositeOperation='destination-out';disc(g,8,9,3,'#000');g.globalCompositeOperation='source-over';disc(g,8,3,3,rc);rect(g,7,2,1,1,'#fff');break;
  case'amulet':line(g,3,1,8,9,'#c8b060');line(g,13,1,8,9,'#c8b060');rect(g,6,9,5,5,gold);rect(g,7,10,3,3,rc);rect(g,7,10,1,1,'#fff');break;
  case'flaskL':case'flaskM':{const c=T==='flaskL'?'#e8343a':'#3a7aff';rect(g,6,1,4,3,'#7a5a3a');rect(g,6,4,4,6,'#c8e0f0');ell(g,8,21,7,9,'#c8e0f0');ell(g,8,22,5,7,c);rect(g,5,18,2,4,shade(c,1.5));rect(g,5,12,6,1,'#fff');break}
  case'val':{const nm=it.name,hsh=hashStr(nm),hue=hsh%360,col=`hsl(${hue} 60% 55%)`,dk=`hsl(${hue} 60% 32%)`;
   if(/Crown/.test(nm)){rect(g,4,14,24,12,gold);for(let i=0;i<4;i++){rect(g,4+i*7,6+(i%2)*2,4,9,gold)}disc(g,16,20,3,rc);rect(g,4,24,24,2,'#a07c24')}
   else if(/Chalice/.test(nm)){ell(g,16,10,9,7,gold);rect(g,7,6,18,6,gold);rect(g,14,15,4,10,gold);rect(g,8,25,16,3,'#a07c24');disc(g,16,9,2,rc)}
   else if(/Idol|Totem/.test(nm)){rect(g,5,3,6,26,'#c8d0dc');rect(g,3,10,10,4,'#a8b0bc');rect(g,6,6,1,2,'#222');rect(g,9,6,1,2,'#222');rect(g,5,28,6,2,'#7a8290');rect(g,6,18,4,6,shade('#c8d0dc',.8))}
   else if(/Tooth/.test(nm)){for(let y=2;y<28;y++){const ww=Math.max(1,Math.round(7*(1-y/30)));rect(g,8-ww,y,ww*2,1,y<6?'#fff':'#e8e0c8')}}
   else if(/Coin/.test(nm)){disc(g,8,10,6,gold);disc(g,8,9,4,'#fff0a0');rect(g,7,6,2,6,gold)}
   else{disc(g,8,8,6,col);disc(g,8,8,3,shade('#ffffff',1));rect(g,5,5,2,2,'#fff');g.globalAlpha=.4;disc(g,9,10,4,dk);g.globalAlpha=1}break}
  case'res':{const c=RES[it.res].c;
   if(it.res==='moss'||it.res==='herb'){for(let x=3;x<14;x+=3){rect(g,x,5-((x*7)%4),2,9,c);rect(g,x,4-((x*7)%4),2,2,'#fff')}}
   else if(it.res==='bone'){line(g,3,12,12,3,c);disc(g,3,12,2,c);disc(g,12,3,2,c)}
   else{rect(g,3,5,4,9,c);rect(g,7,2,4,12,c);rect(g,4,5,1,7,'#fff');rect(g,8,2,1,9,'#fff');rect(g,10,10,3,4,shade(c,.7))}
   break}
  case'pack':rect(g,6,8,20,20,'#8a5a2a');rect(g,8,4,16,6,'#6a4220');rect(g,10,16,12,8,'#a8703a');rect(g,6,13,20,2,'#4a2c14');rect(g,14,18,4,3,gold);break;
  default:disc(g,w/2,h/2,5,rc)
 }
 return ICONC[key]=cv.toDataURL();
}
