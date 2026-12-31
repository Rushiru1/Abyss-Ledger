'use strict';
/* ===== game state, containers, save/load, input, main loop ===== */
let P=null;
const G={mode:'title',f:null,depth:0,pl:null,enemies:[],minions:[],projs:[],eprojs:[],loot:[],objs:[],corpses:[],floats:[],sched:[],zones:[],keys:{},mouse:{x:0,y:0,l:false,r:false,wx:0,wy:0},time:0,calc:[],paused:false,kills:0,flow:null,flowT:0,hover:null,last:0,hudT:0,boss:null,toastQ:[],diveStart:0,floorTime:0,gate:false,help:true,bm:{on:false}};
const SAVEKEY='lanternAbyss.v1';
const OPT={click:true},OPTKEY='lanternAbyss.opt';   // OPT.click: left click walks; false = WASD movement only
function loadOpt(){try{const o=JSON.parse(localStorage.getItem(OPTKEY)||'{}');if(o.click===false)OPT.click=false}catch(e){}}
function saveOpt(){try{localStorage.setItem(OPTKEY,JSON.stringify(OPT))}catch(e){}}
const SKEYS=['LMB','RMB','Q','E','R'];

/* ---- containers (PoE-style grids) ---- */
const mkCont=(c,r)=>({cols:c,rows:r,items:[]});
function fits(c,it,x,y,ign){
 if(x<0||y<0||x+it.w>c.cols||y+it.h>c.rows)return false;
 for(const e of c.items){if(e===ign||e.it===ign)continue;if(x<e.x+e.it.w&&x+it.w>e.x&&y<e.y+e.it.h&&y+it.h>e.y)return false}
 return true;
}
function findSpot(c,it){for(let y=0;y<=c.rows-it.h;y++)for(let x=0;x<=c.cols-it.w;x++)if(fits(c,it,x,y))return[x,y];return null}
function entryAt(c,x,y){return c.items.find(e=>x>=e.x&&x<e.x+e.it.w&&y>=e.y&&y<e.y+e.it.h)||null}
function contAdd(c,it,x,y){c.items.push({it,x,y})}
function contRemove(c,it){const i=c.items.findIndex(e=>e.it===it);if(i>=0)c.items.splice(i,1);return i>=0}
function contHas(c,it){return c.items.some(e=>e.it===it)}
function stackInto(c,it){
 if(it.kind!=='res')return it;
 for(const e of c.items){const o=e.it;if(o.kind==='res'&&o.res===it.res&&o.stack<o.max){const m=Math.min(o.max-o.stack,it.stack);o.stack+=m;it.stack-=m;if(it.stack<=0)return null}}
 return it;
}
// put an item into the backpack (or safe grid when preferSafe); returns true on success
function giveItem(it,opt){
 opt=opt||{};
 if(G.mode==='dive'&&opt.fromWorld!==false)it.dive=true;
 const rest=stackInto(P.bag,it);if(!rest)return true;
 const s=findSpot(P.bag,rest);if(s){contAdd(P.bag,rest,s[0],s[1]);return true}
 return false;
}
function bagFull(it){return !findSpot(P.bag,it)}
function reviveItem(it){
 if(!it)return it;
 if(it.kind==='gear'){const b=it.slot==='mh'?WB[it.type]:it.slot==='oh'?OB[it.type]:AB[it.slot];Object.defineProperty(it,'b',{value:b,enumerable:false,writable:true})}
 return it;
}
function newGame(){
 UID=1;
 P={ver:1,lvl:1,xp:0,points:0,tree:[],gold:250,eq:{},bag:mkCont(10,5),safe:mkCont(5,2),stash:mkCont(12,9),
  owned:{cleave:1,fireball:1},sup:{fastatk:1,fastcast:1,area:1,pierce:1},gl:{},slots:[{id:'cleave',sup:[]},{id:'fireball',sup:[]},{id:null,sup:[]},{id:null,sup:[]},{id:null,sup:[]}],
  buffs:{},souls:0,maxDepth:1,camps:[1],missions:{active:[],board:[]},shop:{stock:[],n:0,bb:[]},stats:{kills:0,deaths:0,deepest:1,gold:0},noReq:false,packs:0,tutorial:1};
 P.eq.mh=makeItem('mh',1,0,'sword');P.eq.oh=makeItem('oh',1,0,'shield');
 P.eq.flaskL=makeItem('flaskL',1,0);P.eq.flaskM=makeItem('flaskM',1,0);
 P.eq.flaskL.af=[];P.eq.flaskM.af=[];P.eq.mh.af=[];P.eq.oh.af=[];
 P.missions.board=genMissions(0);refreshShop();
}
function refreshShop(){
 const L=Math.max(1,Math.round(P.maxDepth*1.1)),st=[];
 for(let i=0;i<14;i++){const slot=wpick(SLOTS,s=>SLOT_W[s]),r=wpick([0,1,2,3,4],x=>[40,32,20,7,1.2][x]);st.push(makeItem(slot,L+ri(-1,2),r))}
 st.sort((a,b)=>a.slot.localeCompare(b.slot));P.shop.stock=st;P.shop.n++;
}
function saveGame(){P.inDive=G.mode==='dive';if(P.shop&&P.shop.bb)pruneBuyback();if(P.V)P.V.last=Date.now();try{localStorage.setItem(SAVEKEY,JSON.stringify(P,(k,v)=>v&&typeof v==='object'&&(v.isObject3D||v.isMaterial||v.isTexture)?undefined:v))}catch(e){console.warn('save failed',e)}}
function hasSave(){try{return !!localStorage.getItem(SAVEKEY)}catch(e){return false}}
function loadGame(){
 try{const s=localStorage.getItem(SAVEKEY);if(!s)return false;P=JSON.parse(s);
  let mx=1;const rv=it=>{if(it){reviveItem(it);mx=Math.max(mx,it.id||0)}};
  for(const k in P.eq)rv(P.eq[k]);for(const c of [P.bag,P.safe,P.stash])for(const e of c.items)rv(e.it);for(const it of P.shop.stock)rv(it);if(!P.shop.bb)P.shop.bb=[];for(const b of P.shop.bb)rv(b.it);pruneBuyback();
  UID=mx+1;P.buffs={};return true}catch(e){console.warn(e);return false}
}
function xpGain(n){
 n=Math.round(n*(1+(PS.expPct||0)/100)*.5);if(P.lvl>=MAXLVL)return;
 P.xp+=n;
 while(P.lvl<MAXLVL&&P.xp>=xpNeed(P.lvl)){P.xp-=xpNeed(P.lvl);P.lvl++;const pts=P.lvl%3===0?2:1;P.points+=pts;toast(`Level ${P.lvl}! +${pts} passive point${pts>1?'s':''}`,'#d8b8ff');
  if(G.pl){recalc();G.pl.hp=PS.maxLife;G.pl.mp=PS.maxMana;burst(G.pl.x,.6,G.pl.y,40,'#d8b8ff',5,1,.35)}}
}
function recalc(){
 computeStats();
 const pl=G.pl;if(pl){pl.hp=Math.min(pl.hp,PS.maxLife);pl.mp=Math.min(pl.mp,PS.maxMana)}
 G.calc=[0,1,2,3,4].map(i=>{try{return skillCalcSlot(i)}catch(e){console.warn(e);return null}});
 G.calcV=(G.calcV||0)+1;
}
function refreshPlayerSprite(){
 const pl=G.pl;if(!pl)return;
 if(pl.vis)freeSpr(pl.vis);
 pl.vis=SprObj(playerSprite(),1);
}

/* ---- helpers ---- */
function toast(t,c){const el=document.createElement('div');el.textContent=t;if(c)el.style.color=c;const box=document.getElementById('toast');box.appendChild(el);while(box.children.length>4)box.removeChild(box.firstChild);setTimeout(()=>el.remove(),3600)}
function ftext(x,y,text,color,size,vy){G.floats.push({x,y,z:.9,text,color:color||'#fff',size:size||15,t:0,vy:vy||1.3,dx:(Math.random()-.5)*.6})}
const solid=(x,y)=>!walkable(G.f,x,y);
/* collision: a circle against solid tiles, so entities slide round rounded cave corners instead of catching on square ones */
function blockedAt(x,y,r){
 const f=G.f,W=f.W,H=f.H,g=f.g,mk=f.mk,x0=Math.floor(x-r),x1=Math.floor(x+r),y0=Math.floor(y-r),y1=Math.floor(y+r),r2=r*r;
 for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){
  if(tx>=0&&ty>=0&&tx<W&&ty<H){const k=ty*W+tx;if(g[k]>0||(mk&&mk[k]))continue}   // building tiles are walled by the model's own outline instead (below)
  const dx=x<tx?tx-x:x>tx+1?x-tx-1:0,dy=y<ty?ty-y:y>ty+1?y-ty-1:0,d2=dx*dx+dy*dy;
  if(d2<r2||d2===0)return true}
 return f.cm?maskBlocked(f.cm,x,y,r):false;
}
/* push an entity that ended up inside (or too close to) a wall back onto open ground */
function unstick(e,r){
 r=r==null?e.r:r;
 if(!G.f||!blockedAt(e.x,e.y,r))return false;
 for(let ring=1;ring<=30;ring++){const d=ring*.1;for(let k=0;k<20;k++){const a=k/20*TAU,nx=e.x+Math.cos(a)*d,ny=e.y+Math.sin(a)*d;if(!blockedAt(nx,ny,r)){e.x=nx;e.y=ny;return true}}}
 const f=G.f;let best=null,bd=1e9;
 for(let y=0;y<f.H;y++)for(let x=0;x<f.W;x++)if(f.g[y*f.W+x]>0){const d=(x+.5-e.x)**2+(y+.5-e.y)**2;if(d<bd&&!blockedAt(x+.5,y+.5,r)){bd=d;best=[x+.5,y+.5]}}
 if(best){e.x=best[0];e.y=best[1]}
 return true;
}
function moveEnt(e,dx,dy,r){
 r=r==null?e.r:r;
 if(blockedAt(e.x,e.y,r))unstick(e,r);
 /* if a small ledge or corner blocks the way, slide sideways round it instead of stopping dead */
 const slip=(mx,my)=>{for(const k of[.08,.16,.26])for(const s of[1,-1]){
  const nx=mx?e.x+mx:e.x+s*k,ny=mx?e.y+s*k:e.y+my,sx=mx?e.x:e.x+s*k,sy=mx?e.y+s*k:e.y;
  if(!blockedAt(nx,ny,r)&&!blockedAt(sx,sy,r)){const m=Math.min(k,Math.hypot(mx,my)*1.1);if(mx)e.y+=s*m;else e.x+=s*m;return true}}return false};
 if(dx){if(!blockedAt(e.x+dx,e.y,r))e.x+=dx;else if(!slip(dx,0)&&Math.abs(dx)>.04){const h=dx*.5;if(!blockedAt(e.x+h,e.y,r))e.x+=h}}
 if(dy){if(!blockedAt(e.x,e.y+dy,r))e.y+=dy;else if(!slip(0,dy)&&Math.abs(dy)>.04){const h=dy*.5;if(!blockedAt(e.x,e.y+h,r))e.y+=h}}
}
function los(x0,y0,x1,y1){const d=dist(x0,y0,x1,y1),n=Math.ceil(d/.4);for(let i=1;i<n;i++){const t=i/n;if(solid(lerp(x0,x1,t),lerp(y0,y1,t)))return false}return true}
function computeFlow(){
 const f=G.f,pl=G.pl,W=f.W,H=f.H;if(!G.flow||G.flow.length!==W*H)G.flow=new Int16Array(W*H);
 const fl=G.flow;fl.fill(-1);const sx=Math.floor(pl.x),sy=Math.floor(pl.y),q=[sy*W+sx];fl[q[0]]=0;
 for(let h=0;h<q.length;h++){const c=q[h],cx=c%W,cy=(c/W)|0,dd=fl[c];if(dd>60)continue;
  for(let k=0;k<8;k++){const dx=[1,-1,0,0,1,1,-1,-1][k],dy=[0,0,1,-1,1,-1,1,-1][k],nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const ni=ny*W+nx;if(fl[ni]>=0||!f.g[ni])continue;
   if(k>3&&(!f.g[cy*W+nx]||!f.g[ny*W+cx]))continue;fl[ni]=dd+(k>3?1.4:1)|0;q.push(ni)}}
}
function flowDir(x,y){
 const f=G.f,W=f.W,H=f.H,fl=G.flow,cx=Math.floor(x),cy=Math.floor(y);let best=fl[cy*W+cx],bx=0,by=0;if(best<0)best=999;
 for(let k=0;k<8;k++){const dx=[1,-1,0,0,1,1,-1,-1][k],dy=[0,0,1,-1,1,-1,1,-1][k],nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const v=fl[ny*W+nx];if(v<0)continue;
  if(k>3&&(!f.g[cy*W+nx]||!f.g[ny*W+cx]))continue;if(v<best){best=v;bx=dx;by=dy}}
 if(!bx&&!by)return null;return[cx+.5+bx-x,cy+.5+by-y];
}
function bfsPath(sx,sy,tx,ty){
 const f=G.f,W=f.W,H=f.H,prev=new Int32Array(W*H).fill(-2),s=Math.floor(sy)*W+Math.floor(sx);let t=Math.floor(ty)*W+Math.floor(tx);
 if(!f.g[t])return null;prev[s]=-1;const q=[s];
 for(let h=0;h<q.length;h++){const c=q[h];if(c===t)break;const cx=c%W,cy=(c/W)|0;
  for(let k=0;k<8;k++){const dx=[1,-1,0,0,1,1,-1,-1][k],dy=[0,0,1,-1,1,-1,1,-1][k],nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const ni=ny*W+nx;if(prev[ni]!==-2||!f.g[ni])continue;
   if(k>3&&(!f.g[cy*W+nx]||!f.g[ny*W+cx]))continue;prev[ni]=c;q.push(ni)}}
 if(prev[t]===-2)return null;const out=[];while(t!==s&&t>=0){out.push([t%W+.5,((t/W)|0)+.5]);t=prev[t]}return out.reverse();
}
function nearestEnemy(x,y,range,filter){let b=null,bd=range;for(const e of G.enemies){if(e.dead||e.inv)continue;if(filter&&!filter(e))continue;const d=dist(x,y,e.x,e.y)-e.r;if(d<bd){bd=d;b=e}}return b}
function enemiesIn(x,y,r){const o=[];for(const e of G.enemies)if(!e.dead&&!e.inv&&dist(x,y,e.x,e.y)<=r+e.r)o.push(e);return o}
function later(t,fn){G.sched.push({t,fn})}

/* ---- input ---- */
function releaseInput(){G.keys={};G.mouse.l=G.mouse.r=false}
function setupInput(){
 const cv=document.getElementById('gl');
 const typing=e=>{const t=e.target;return!!t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable)};
 // a Shift that the page never saw being released must not stay latched
 const syncMods=e=>{if(e.shiftKey===false){G.keys.ShiftLeft=false;G.keys.ShiftRight=false}};
 addEventListener('keydown',e=>{
  if(typing(e))return;
  syncMods(e);
  if(e.metaKey&&!/^Meta/.test(e.code))return;   // Cmd+key swallows the matching key-up on macOS, so never latch it
  G.keys[e.code]=true;
  if(G.mode==='title')return;
  if(G.mode==='town'&&G.bm&&G.bm.on){
   if(e.code==='Escape'){bmCancel();e.preventDefault();return}
   if(e.code==='KeyB'){bmOn(false);return}
   if(e.code==='KeyQ'||e.code==='KeyE'||e.code==='KeyR'){bmRotate(e.code==='KeyQ'?-1:1);return}
   if(['KeyI','KeyP','KeyK','KeyC','KeyV'].includes(e.code)){bmOn(false)}else{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();return}
  }
  if(e.code==='KeyB'&&G.mode==='town'&&G.f&&G.f.home&&!anyPanel()){bmOn(true);return}
  if(e.code==='KeyV'&&G.mode==='town'){togglePanel('village');return}
  if(e.code==='KeyI')togglePanel('inv');else if(e.code==='KeyP')togglePanel('tree');else if(e.code==='KeyK')togglePanel('skills');else if(e.code==='KeyC')togglePanel('char');
  else if(e.code==='Escape'){if(anyPanel())closePanels();else togglePanel('menu')}
  else if(e.code==='Digit1')useFlask('flaskL');else if(e.code==='Digit2')useFlask('flaskM');
  else if(e.code==='KeyF')interactNearest();
  else if(e.code==='Space'){e.preventDefault();doDash()}
  else if(e.code==='Tab'){e.preventDefault();if(!e.repeat)toggleBigMap()}
  else if(e.code==='KeyZ'&&!e.repeat){G.hideLoot=!G.hideLoot;toast(G.hideLoot?'Item labels hidden (Z to show)':'Item labels shown (Z to hide)','#cfd6e6')}
  if(['ArrowUp','ArrowDown','Space'].includes(e.code))e.preventDefault();
 },true);
 addEventListener('keyup',e=>{
  syncMods(e);
  if(/^Meta/.test(e.code)){G.keys={};return}
  G.keys[e.code]=false;
 },true);
 // anything that can swallow a button-up or key-up releases every held input
 addEventListener('blur',releaseInput);
 addEventListener('pagehide',releaseInput);
 addEventListener('visibilitychange',()=>{if(document.hidden)releaseInput()});
 document.addEventListener('mouseout',e=>{if(!e.relatedTarget)G.mouse.l=G.mouse.r=false});   // pointer left the page
 addEventListener('dragstart',e=>{e.preventDefault();releaseInput()},true);
 addEventListener('dragend',releaseInput,true);
 addEventListener('drop',e=>{e.preventDefault();releaseInput()},true);
 addEventListener('selectstart',e=>{if(!typing(e))e.preventDefault()});
 addEventListener('contextmenu',e=>{if(!typing(e)){e.preventDefault();G.mouse.l=false}},true);
 // the canvas keeps the pointer until the button is released, even outside the window or frame
 cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}});
 cv.addEventListener('pointercancel',()=>{G.mouse.l=G.mouse.r=false});
 cv.addEventListener('lostpointercapture',()=>{G.mouse.l=G.mouse.r=false});
 // holding an item and clicking outside every window drops it (Abyss only), without also walking or attacking
 document.addEventListener('mousedown',e=>{
  if(!G.heldItem||e.button!==0||G.mode==='title')return;
  const t=e.target;if(t&&t.closest&&t.closest('.panel,#held,#menubtns,#skills'))return;
  e.preventDefault();e.stopPropagation();G.mouse.x=e.clientX;G.mouse.y=e.clientY;clickOutsideHeld();
 },true);
 cv.addEventListener('mousedown',e=>{
  G.mouse.x=e.clientX;G.mouse.y=e.clientY;syncMods(e);if(G.mode==='title')return;
  e.preventDefault();try{window.focus()}catch(_){}
  if(anyPanel()&&G.heldItem){clickOutsideHeld();return}
  if(G.mode==='town'&&G.bm&&G.bm.on&&!anyPanel()){if(e.button===0){G.mouse.l=true;bmClick()}else if(e.button===2){G.mouse.r=true;bmCancel()}return}
  if(e.button===0){G.mouse.l=true;clickWorld(e)}else if(e.button===2)G.mouse.r=true;
 });
 const upBtn=e=>{if(e.button===0)G.mouse.l=false;if(e.button===2)G.mouse.r=false;if(e.buttons!==undefined){if(!(e.buttons&1))G.mouse.l=false;if(!(e.buttons&2))G.mouse.r=false}
  const a=document.activeElement;if(a&&a.tagName==='BUTTON'&&a.blur)a.blur()};   // a focused HUD button must not eat Space / Enter later
 addEventListener('mouseup',upBtn,true);addEventListener('pointerup',upBtn,true);
 addEventListener('mousemove',e=>{G.mouse.x=e.clientX;G.mouse.y=e.clientY;syncMods(e);
  // a button-up we never heard about: the live button state on the next move tells the truth
  if(e.buttons!==undefined){if(!(e.buttons&1))G.mouse.l=false;if(!(e.buttons&2))G.mouse.r=false}},true);
 cv.addEventListener('wheel',e=>{e.preventDefault();GL.zoom=clamp(GL.zoom+Math.sign(e.deltaY)*.06,.8,G.bm&&G.bm.on?3:G.f&&G.f.home?2.1:1.7)},{passive:false});
 addEventListener('resize',()=>{if(GL.ok)resizeRender();fitFx()});
}
function fitFx(){const c=document.getElementById('fx');c.width=innerWidth;c.height=innerHeight}

/* ---- main update ---- */
function update(dt){
 G.time+=dt;G.floorTime+=dt;
 const gp=groundPoint(G.mouse.x,G.mouse.y);G.mouse.wx=gp.x;G.mouse.wy=gp.z;
 G.flowT-=dt;if(G.flowT<=0){G.flowT=.25;computeFlow()}
 if(G.mode==='town'&&G.bm.on)bmUpdate(dt);else updatePlayer(dt);
 updateEnemies(dt);updateMinions(dt);updateProjs(dt);updateZones(dt);updateObjs(dt);updateLoot(dt);if(G.mode==='town')updateCamp(dt);
 for(let i=G.sched.length-1;i>=0;i--){const s=G.sched[i];s.t-=dt;if(s.t<=0){G.sched.splice(i,1);try{s.fn()}catch(e){console.warn(e)}}}
 // buffs
 const B=P.buffs;let dirty=false;for(const k in B){B[k].t-=dt;if(B[k].t<=0){delete B[k];dirty=true}}if(dirty)recalc();
 if(B.poisoned&&!G.pl.dead){G.pl.hp-=B.poisoned.dps*dt;if(G.pl.hp<=0){G.pl.hp=0;playerDie()}}
 for(let i=G.corpses.length-1;i>=0;i--){G.corpses[i].t-=dt;if(G.corpses[i].t<=0)G.corpses.splice(i,1)}
 updateParticles(dt);updateDecals(dt);ambientFx(dt);
 const pl=G.pl;
 GL.dim=lerp(GL.dim,pl.hp<PS.maxLife*.3?1:0,Math.min(1,dt*3));
 if(G.mode==='town'&&G.bm.on)updateCamera(G.bm.cx,G.bm.cz,dt);else updateCamera(pl.x,pl.y,dt);
}
function ambientFx(dt){
 const B=G.f&&G.f.B;if(!B||!G.pl)return;G.ambT=(G.ambT||0)-dt;if(G.ambT>0)return;G.ambT=.07;
 const pl=G.pl,k=B.part[0],x=pl.x+(Math.random()-.5)*26,z=pl.y+(Math.random()-.5)*20;
 if(k==='snow')emit(x,7,z,(Math.random()-.5)*.6,-1.6,0,5,.16,B.part[1],0,.7);
 else if(k==='ember')emit(x,.2,z,(Math.random()-.5)*.6,1+Math.random(),(Math.random()-.5)*.5,3.5,.14,B.part[1],-.1,.8);
 else emit(x,.3+Math.random()*2,z,(Math.random()-.5)*.3,.2+Math.random()*.3,(Math.random()-.5)*.3,4,.12,B.part[1],0,.55);
}
function frame(ts){
 requestAnimationFrame(frame);
 const dt=Math.min(.05,(ts-G.last)/1000||.016);G.last=ts;
 try{
  if(GL.ok&&(G.mode==='town'||G.mode==='dive')){
   G.paused=anyPanel()&&G.panel!=='inv';vSim();
   if((G.mouse.l||G.mouse.r||G.keys.KeyW||G.keys.KeyA||G.keys.KeyS||G.keys.KeyD)&&!document.hasFocus())releaseInput();
   if(!G.paused&&!G.dead)update(dt);else{if(G.mode==='town'&&G.bm.on)updateCamera(G.bm.cx,G.bm.cz,dt);else updateCamera(G.pl.x,G.pl.y,dt);updateParticles(dt*.2)}
   syncVis();drawFx(dt);G.hudT-=dt;if(G.hudT<=0){G.hudT=.05;updateHud()}
   if(G.bigMap)drawBigMap(dt);if(G.panel==='shop'&&G.shopTab==='bb')tickBuyback();
  }
  if(G.mode==='title'&&G.titleCam)G.titleCam(dt);
  audFrame(dt);
  if(GL.ok)renderFrame(G.mode==='title'?dt*.3:dt);
 }catch(e){if(!G.errShown){G.errShown=1;console.error(e)}}
}
/* positions of sprites */
function syncVis(){
 const pl=G.pl;
 const place=(e,yoff)=>{if(e.vis)e.vis.holder.position.set(e.x,gH(e.x,e.y)+(e.fly?.45:0)+(yoff||0),e.y)};
 place(pl);for(const e of G.enemies)place(e);for(const m of G.minions)place(m);
 for(const o of G.objs)if(o.vis)o.vis.holder.position.set(o.x,o.gy!=null?o.gy:gH(o.x,o.y),o.y);
 for(const l of G.loot)if(l.vis){const b=l.gold?Math.max(0,.65-l.t):0;l.vis.holder.position.set(l.x,gH(l.x,l.y)+.04+(b>0?Math.abs(Math.sin(l.t*8))*b*1.5:0)+Math.sin(G.time*3+l.id)*(l.gold?.012:.05),l.y)}
}
function animFrame(e){
 const sp=e.vis&&e.vis.sp,A=(sp&&sp.anim)||MANIM,t=G.time,hum=sp&&sp.human,pick=(a,k)=>a[((Math.floor(k)%a.length)+a.length)%a.length];
 if(e.dead&&e===G.pl)return A.down[0];
 if(e.dash&&e===G.pl)return A.dash[0];
 if(e.hurtT>0)return A.hurt[0];
 if(e.at>0){const pr=clamp(1-e.at/(e.atd||.3),0,.999),a=e.cast?A.cast:A.atk;return a[Math.floor(pr*a.length)]}
 if(e.moving)return pick(A.walk,t*(hum?11:5+(e.spd||4)*.9)+(e.id||0));
 return pick(A.idle,t*(hum?3.2:2)+(e.id||0));
}
/* ---- fx overlay: damage numbers, hp bars ---- */
function drawFx(dt){
 const cv=document.getElementById('fx'),g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);
 g.textAlign='center';g.lineJoin='round';
 const hov=G.hover;
 const bar=(e,w,h,col,name,nc)=>{const p=projectToScreen(e.x,(e.fly?.45:0)+(e.vis?e.vis.h*.98:1.6),e.y);if(!p.vis)return;
  const x=p.x-w/2,y=p.y-h-2;g.fillStyle='#000c';g.fillRect(x-1,y-1,w+2,h+2);g.fillStyle='#3a0c14';g.fillRect(x,y,w,h);g.fillStyle=col;g.fillRect(x,y,w*clamp(e.hp/e.maxhp,0,1),h);
  if(e.shield>0){g.fillStyle='#7ab8ff';g.fillRect(x,y-2,w*clamp(e.shield/e.maxhp,0,1),2)}
  if(name){g.font='600 12px Rubik,sans-serif';g.fillStyle=nc||'#fff';g.strokeStyle='#000';g.lineWidth=3;g.strokeText(name,p.x,y-4);g.fillText(name,p.x,y-4)}};
 for(const e of G.enemies){if(e.dead||e.isBoss)continue;const show=e.rar>0||e.hpShow>0||e===hov||G.showAll;if(!show)continue;
  e.hpShow-=dt;bar(e,e.rar?54:38,e.rar?6:4,e.rar===2?'#e8b030':e.rar===1?'#5a9aff':'#d83a3a',e.rar||e===hov?e.name:null,e.rar===2?'#ffd24a':e.rar===1?'#9ac8ff':'#fff')}
 for(const m of G.minions)if(m.hp<m.maxhp)bar(m,30,3,'#4ac8ff');
 for(let i=G.floats.length-1;i>=0;i--){const f=G.floats[i];f.t+=dt;if(f.t>1.1){G.floats.splice(i,1);continue}
  const p=projectToScreen(f.x+f.dx*f.t,f.z+f.t*f.vy,f.y);if(!p.vis)continue;const a=1-Math.max(0,(f.t-.7)/.4),sc=f.t<.12?1+(.12-f.t)*5:1;
  g.globalAlpha=a;g.font=`600 ${Math.round(f.size*sc)}px 'Pixelify Sans',Rubik,sans-serif`;g.strokeStyle='#000';g.lineWidth=4;g.strokeText(f.text,p.x,p.y);g.fillStyle=f.color;g.fillText(f.text,p.x,p.y);g.globalAlpha=1}
}
