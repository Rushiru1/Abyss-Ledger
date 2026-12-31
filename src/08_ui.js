'use strict';
/* ===== UI infrastructure: panels, tooltips, held item, HUD, boss bar, minimap, title, death ===== */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PANELS={};
const GROUPS={shop:['shop','inv'],stash:['stash','inv']};
function mkPanel(name,title,css,render){
 const el=document.createElement('div');el.className='panel';el.id='p-'+name;Object.assign(el.style,css||{});
 el.innerHTML=`<header><span class="ptitle">${title}</span><button aria-label="Close">✕</button></header><div class="pbody"></div>`;
 document.body.appendChild(el);
 const p={name,el,body:el.querySelector('.pbody'),title:el.querySelector('.ptitle'),render,open:false};
 el.querySelector('header button').onclick=()=>closePanels();
 PANELS[name]=p;return p;
}
function openPanel(name){
 if(G.mode==='title'||G.dead||!PANELS[name]&&!GROUPS[name])return;
 closePanels(true);
 for(const n of (GROUPS[name]||[name])){const p=PANELS[n];if(!p)continue;p.open=true;p.el.classList.add('open');p.render()}
 G.panel=name;hideTip();if(name!=='inv')G.keys={};
}
function closePanels(quiet){
 dropHeld();hideTip();G.menuView=null;let was=false;
 for(const n in PANELS){const p=PANELS[n];if(p.open){was=true;p.open=false;p.el.classList.remove('open')}}
 G.panel=null;if(was&&!quiet&&G.mode==='town')saveGame();
}
function togglePanel(name){if(G.panel===name)closePanels();else openPanel(name)}
function anyPanel(){return !!G.panel}
function rerender(){for(const n in PANELS){const p=PANELS[n];if(p.open){const st=p.body.scrollTop;p.render();p.body.scrollTop=st}}}
function refreshInvIfOpen(){if(G.panel)rerender()}

/* ---- tooltip ---- */
function showTip(html,x,y,html2,up){
 const t=$('tip');t.style.display='flex';t.style.gap='6px';t.style.alignItems='flex-start';t.style.maxWidth='640px';
 t.innerHTML=`<div class="tipbox">${html}</div>`+(html2?`<div class="tipbox">${html2}</div>`:'');
 const r=t.getBoundingClientRect();let left=x+16,top=y+16;
 if(up)top=y-r.height-4;
 if(left+r.width>innerWidth-6)left=Math.max(6,x-r.width-16);
 if(top+r.height>innerHeight-6)top=Math.max(6,innerHeight-r.height-6);if(top<6)top=6;
 t.style.left=left+'px';t.style.top=top+'px';
}
function hideTip(){const t=$('tip');if(t)t.style.display='none'}
function tipFor(it,ctx,buy){
 const d=it.dive;if(ctx!=='bag')it.dive=false;
 const h=itemTip(it,{lvl:P.lvl,buy});it.dive=d;return h;
}
function eqKeyFor(it){return it.slot==='ring'?'ring1':it.slot}
function showItemTip(it,ctx,e,buy){
 let h2=null;
 if(it.kind==='gear'&&ctx!=='eq'){const k=eqKeyFor(it),cur=P.eq[k];if(cur&&cur!==it)h2='<div class="tip-eq">CURRENTLY EQUIPPED</div>'+tipFor(cur,'eq')}
 showTip(tipFor(it,ctx,buy),e.clientX,e.clientY,h2);
}

/* ---- held item (cursor) ---- */
function updateHeldEl(){
 const el=$('held'),h=G.heldItem;
 if(!h){el.style.display='none';return}
 const it=h.it;el.style.display='block';
 el.innerHTML=`<img class="pix" src="${iconURL(it)}" style="width:${it.w*32}px;height:${it.h*32}px;border:1px solid ${RAR[it.rar||0].c};background:#101430">`;
 el.style.left=(G.mouse.x-it.w*16)+'px';el.style.top=(G.mouse.y-it.h*16)+'px';
}
addEventListener('mousemove',()=>{if(G.heldItem){const it=G.heldItem.it,el=$('held');el.style.left=(G.mouse.x-it.w*16)+'px';el.style.top=(G.mouse.y-it.h*16)+'px'}});
function dropHeld(){
 const h=G.heldItem;if(!h)return;const it=h.it;G.heldItem=null;updateHeldEl();
 if(giveItem(it,{fromWorld:false})||(findSpot(P.safe,it)&&(()=>{const s=findSpot(P.safe,it);contAdd(P.safe,it,s[0],s[1]);return true})())||(G.mode==='town'&&findSpot(P.stash,it)&&(()=>{const s=findSpot(P.stash,it);contAdd(P.stash,it,s[0],s[1]);return true})())){}
 else if(G.mode==='dive'){it.dive=true;spawnLoot(G.pl.x,G.pl.y,{it});toast('No room — item dropped on the floor.','#ff9a9a')}
 else{const g=sellPrice(it);P.gold+=g;toast(`No room — sold ${it.name} for ${g}g.`,'#ffd98a')}
 if(G.panel)rerender();
}

/* ---- boss bar ---- */
function showBoss(e){
 const b=$('boss');b.style.display='block';b.querySelector('.n').textContent=e.name;
 b.querySelector('.m').textContent=(e.bossMods||[]).map(k=>MODS[k]?MODS[k].n:k).join(' · ');
}
function hideBoss(){const b=$('boss');if(b)b.style.display='none'}
function updateBoss(){const e=G.boss;if(!e||e.dead){hideBoss();return}const b=$('boss');b.querySelector('.b i').style.width=clamp(e.hp/e.maxhp*100,0,100)+'%';const u=b.querySelector('.b u');if(u)u.style.width=clamp((e.shield||0)/e.maxhp*100,0,100)+'%'}

/* ---- HUD ---- */
const KEYN=['LMB','RMB','Q','E','R'];
function buildSkillBar(){
 const box=$('skills');let h='';
 const fl=(k,key)=>{const it=P.eq[k];return `<div class="slot fl" data-fl="${k}" title="${it?esc(it.name):'No flask'}"><span class="key">${key}</span>${it?`<img src="${iconURL(it)}" class="pix">`:''}<div class="ch" style="background:${k==='flaskL'?'#ff3a4a':'#3a78ff'}"></div></div>`};
 h+=fl('flaskL','1');
 for(let i=0;i<5;i++){const s=P.slots[i],sk=s&&s.id?SK[s.id]:null;h+=`<div class="slot${sk?'':' off'}" data-s="${i}" title="${sk?esc(sk.n):'Empty — press K'}" style="${sk?`border-color:${sk.col}88`:''}"><span class="key">${KEYN[i]}</span><span class="nm">${sk?sk.n:''}</span>${sk&&G.calc&&G.calc[i]&&G.calc[i].cot&&Object.keys(G.calc[i].cot).length?'<span class="cot" title="Casts itself on '+Object.keys(G.calc[i].cot).join(', ')+'">⚡</span>':''}<div class="cd"></div></div>`}
 h+=fl('flaskM','2');
 h+=`<div class="slot sm" data-dash="1" title="Dash"><span class="key">Spc</span><span class="nm">Dash</span><div class="cd"></div></div>`;
 box.innerHTML=h;
}
function refreshHud(){G._barV=-1}
function updateHud(){
 if(!G.pl)return;const pl=G.pl,S=PS;
 if(G._barV!==G.calcV){G._barV=G.calcV;buildSkillBar()}
 const lf=clamp(pl.hp/S.maxLife,0,1),mf=S.maxMana?clamp(pl.mp/S.maxMana,0,1):0;
 const lo=document.querySelector('.orb.life'),mo=document.querySelector('.orb.mana');
 lo.querySelector('i').style.height=lf*100+'%';lo.querySelector('b').textContent=Math.ceil(pl.hp)+' / '+S.maxLife;
 mo.querySelector('i').style.height=mf*100+'%';mo.querySelector('b').textContent=S.f.blood?'—':Math.floor(pl.mp)+' / '+S.maxMana;
 $('xp').firstElementChild.style.width=(P.lvl>=MAXLVL?100:clamp(P.xp/xpNeed(P.lvl)*100,0,100))+'%';
 const bar=$('skills');
 for(const el of bar.children){
  if(el.dataset.s!=null){const i=+el.dataset.s,c=G.calc[i],cd=el.querySelector('.cd');
   if(c&&c.cd>0)cd.style.height=clamp(G.cd[i]/c.cd*100,0,100)+'%';else cd.style.height='0';
   el.classList.toggle('nomana',!!(c&&!S.f.blood&&pl.mp<c.cost));el.classList.toggle('off',!c||!skillUsable(P.slots[i].id)&&!!c)}
  else if(el.dataset.fl){const it=P.eq[el.dataset.fl],ch=el.querySelector('.ch');if(it&&it.fl){const m=flaskMax(it),f=clamp(it.charges/m,0,1);ch.style.height=f*100+'%';el.classList.toggle('off',it.charges<Math.max(2,it.fl.use*(1-(S.flaskSave||0)/100)))}else{ch.style.height='0';el.classList.add('off')}}
  else if(el.dataset.dash){el.querySelector('.cd').style.height=clamp(pl.dashCd/1.7*100,0,100)+'%'}
 }
 updateBoss();drawMini();updateBuffs();if(G.mode==='town')campHudUpdate();
 const pr=$('prompt');
}
function updateBuffs(){
 let el=$('buffs');if(!el){el=document.createElement('div');el.id='buffs';$('hud').appendChild(el)}
 const N={hotL:['Life Flask','#ff7a84'],hotM:['Mana Flask','#7aa8ff'],flask:['Flask Bonus','#ffd98a'],cry:['Battle Cry','#ffcf5a'],slow:['Slowed','#9fe6ff'],curse:['Cursed','#c58bff'],poisoned:['Poisoned','#9bff6a']};
 let h='';for(const k in P.buffs){const b=P.buffs[k];let n=N[k];if(k==='shrine')n=['Shrine of '+b.n,'#7affd0'];if(!n)continue;h+=`<span style="color:${n[1]};border-color:${n[1]}88">${n[0]} ${Math.ceil(b.t)}s</span>`}
 if(el._h!==h){el._h=h;el.innerHTML=h}
}
function drawMini(){
 const f=G.f,cv=$('mm');if(!f||!cv)return;const g=cv.getContext('2d'),pl=G.pl,W=f.W,H=f.H;
 G.mmT=(G.mmT||0)-.05;if(G.mmT>0)return;G.mmT=.1;
 if(G.seenF!==f){G.seenF=f;G.seen=new Uint8Array(W*H);if(G.mode==='town')G.seen.fill(1)}
 const px=Math.floor(pl.x),py=Math.floor(pl.y);
 for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){if(x*x+y*y>81)continue;const tx=px+x,ty=py+y;if(tx>=0&&ty>=0&&tx<W&&ty<H)G.seen[ty*W+tx]=1}
 const S=cv.width,half=S/2,img=g.createImageData(S,S),d=img.data;
 const set=(x,y,r,gc,b,a)=>{if(x<0||y<0||x>=S||y>=S)return;const i=(y*S+x)*4;d[i]=r;d[i+1]=gc;d[i+2]=b;d[i+3]=a};
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const tx=px+x-half,ty=py+y-half;if(tx<0||ty<0||tx>=W||ty>=H)continue;const i=ty*W+tx;if(!G.seen[i])continue;const v=f.g[i];
  if(v===T_FLOOR)set(x,y,70,84,140,255);else if(v===T_HAZ)set(x,y,150,60,60,255);else{let edge=false;for(let k=0;k<4;k++){const nx=tx+[1,-1,0,0][k],ny=ty+[0,0,1,-1][k];if(nx>=0&&ny>=0&&nx<W&&ny<H&&f.g[ny*W+nx]&&f.g[ny*W+nx]!==0)edge=true}if(edge)set(x,y,24,28,56,255)}}
 const dot=(wx,wy,r,gc,b,s)=>{const x=Math.floor(wx)-px+half,y=Math.floor(wy)-py+half;for(let a=0;a<s;a++)for(let c=0;c<s;c++)set(x+a,y+c,r,gc,b,255)};
 for(const o of G.objs){if(!G.seen[Math.floor(o.y)*W+Math.floor(o.x)])continue;if(o.type==='stairs'||o.type==='portal')dot(o.x,o.y,90,255,230,3);else if(o.type==='chest')dot(o.x,o.y,255,210,80,2);else if(o.type==='npc'||o.type==='gate'&&G.mode==='town'||o.type==='stash')dot(o.x,o.y,255,230,140,3);else if(o.type==='node'||o.type==='captive'||o.type==='shrine'||o.type==='spring')dot(o.x,o.y,120,255,160,2);else if(o.type==='bonfire')dot(o.x,o.y,255,170,90,2);else if(o.type==='bldg')dot(o.x,o.y,205,175,115,2)}
 for(const e of G.enemies)if(!e.dead&&dist(e.x,e.y,pl.x,pl.y)<17)dot(e.x,e.y,255,70,70,e.isBoss?4:e.rar?3:2);
 dot(pl.x,pl.y,255,255,255,3);
 g.putImageData(img,0,0);
}

/* ---- overlay map (Tab): a big translucent map over the world; the game keeps running ---- */
const BMAP={img:null,f:null,T:0,S:9};
function toggleBigMap(){
 G.bigMap=!G.bigMap;const cv=$('bmap'),mm=$('mm');if(cv)cv.style.display=G.bigMap?'block':'none';if(mm)mm.style.visibility=G.bigMap?'hidden':'visible';
 BMAP.T=0;if(G.bigMap)drawBigMap(0);
}
function bigMapImage(f){
 const S=BMAP.S=f.home?5:G.mode==='town'?6:9,W=f.W,H=f.H,cv=BMAP.img&&BMAP.f===f?BMAP.img:document.createElement('canvas');
 cv.width=W*S;cv.height=H*S;const g=cv.getContext('2d'),sn=G.seen,gv=(x,y)=>x<0||y<0||x>=W||y>=H?0:f.g[y*W+x];
 if(f.home&&f.g0&&f.occ){ // your camp: a clean land map (grass, water, roads and buildings), no clutter
  const g0=(x,y)=>x<0||y<0||x>=W||y>=H?0:f.g0[y*W+x];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!f.g0[i])continue;const o=f.occ[i];
   g.fillStyle=o===7?'rgba(50,130,255,.95)':o===1||o===6?'rgba(238,176,92,.9)':o===2||o===3||o===4?'rgba(224,204,160,.6)':'rgba(110,176,112,.5)';g.fillRect(x*S,y*S,S,S);
   if(o===5){g.fillStyle='rgba(40,110,60,.55)';g.fillRect(x*S+1,y*S+1,S-2,S-2)}
   else if(CAMP.wocc&&CAMP.wocc[i]===2){g.fillStyle='rgba(180,130,70,.95)';g.fillRect(x*S,y*S,S,S)}}
  g.fillStyle='rgba(235,245,255,.9)';
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!g0(x,y))continue;
   if(!g0(x,y-1))g.fillRect(x*S,y*S-1,S,2);if(!g0(x,y+1))g.fillRect(x*S,y*S+S-1,S,2);if(!g0(x-1,y))g.fillRect(x*S-1,y*S,2,S);if(!g0(x+1,y))g.fillRect(x*S+S-1,y*S,2,S)}
  BMAP.img=cv;BMAP.f=f;return}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!sn[i])continue;const v=f.g[i];
  if(v===T_FLOOR||v===T_HAZ||v>0){g.fillStyle=v===T_HAZ?'rgba(220,80,70,.55)':'rgba(120,140,225,.42)';g.fillRect(x*S,y*S,S,S)}}
 g.fillStyle='rgba(225,236,255,.95)';
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!sn[i]||!f.g[i])continue;
  if(!gv(x,y-1))g.fillRect(x*S,y*S-1,S,2);if(!gv(x,y+1))g.fillRect(x*S,y*S+S-1,S,2);if(!gv(x-1,y))g.fillRect(x*S-1,y*S,2,S);if(!gv(x+1,y))g.fillRect(x*S+S-1,y*S,2,S)}
 BMAP.img=cv;BMAP.f=f;
}
function drawBigMap(dt){
 if(!G.bigMap||!G.f||!G.pl||!G.seen)return;
 const cv=$('bmap');if(!cv)return;if(cv.width!==innerWidth||cv.height!==innerHeight){cv.width=innerWidth;cv.height=innerHeight}
 const f=G.f,pl=G.pl,g=cv.getContext('2d');
 BMAP.T-=dt;if(!BMAP.img||BMAP.f!==f||BMAP.T<=0){bigMapImage(f);BMAP.T=.35}
 const S=BMAP.S,ox=cv.width/2-pl.x*S,oy=cv.height/2-pl.y*S;
 g.clearRect(0,0,cv.width,cv.height);g.imageSmoothingEnabled=false;g.drawImage(BMAP.img,ox,oy);
 const W=f.W,seen=(x,y)=>x>=0&&y>=0&&x<W&&y<f.H&&G.seen[Math.floor(y)*W+Math.floor(x)];
 const dot=(x,y,r,col,sq)=>{g.fillStyle=col;g.beginPath();if(sq)g.rect(ox+x*S-r,oy+y*S-r,r*2,r*2);else g.arc(ox+x*S,oy+y*S,r,0,6.2832);g.fill()};
 for(const o of G.objs){if(!seen(o.x,o.y))continue;const t=o.type;
  if(t==='stairs'||t==='portal')dot(o.x,o.y,5,'#5affe6',true);else if(t==='chest')dot(o.x,o.y,3.5,'#ffd250',true);else if(t==='npc'||t==='gate'&&G.mode==='town'||t==='stash')dot(o.x,o.y,4,'#ffe48c');
  else if(t==='node'||t==='captive'||t==='shrine'||t==='spring')dot(o.x,o.y,3,'#78ffa0');else if(t==='bonfire')dot(o.x,o.y,3.5,'#ffaa5a');else if(t==='bldg')dot(o.x,o.y,3,'#cdaf73',true)}
 for(const e of G.enemies)if(!e.dead&&dist(e.x,e.y,pl.x,pl.y)<30&&seen(e.x,e.y))dot(e.x,e.y,e.isBoss?6:e.rar?4:3,'#ff4646');
 g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(ox+pl.x*S,oy+pl.y*S,7,0,6.2832);g.stroke();dot(pl.x,pl.y,3.5,'#fff');
}

/* ---- title / death ---- */
function buildTitle(){
 const t=$('title');
 t.innerHTML=`<h1>Lantern Abyss</h1><p>Descend into the Abyss, loot gear with randomly rolled stats, grow a build from a vast passive tree, and carry your treasure home before the dark takes it.</p>
 <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="btn gold" id="tNew" style="font-size:18px;padding:8px 22px">New Delve</button><button class="btn" id="tCont" style="font-size:18px;padding:8px 22px">Continue</button></div>
 <div class="keys"><b>WASD</b><span>Move</span><b>Left click</b><span>Walk · attack the enemy under the cursor</span><b>Shift + click</b><span>Attack in place</span><b>Right click / Q E R</b><span>Skills (assign in K)</span><b>Space</b><span>Dash</span><b>1 / 2</b><span>Life and mana flasks</span><b>F</b><span>Interact · pick up</span><b>I P K C</b><span>Bag · Passive tree · Skills · Stats</span><b>Tab</b><span>Overlay map (you can keep moving)</span><b>Z</b><span>Hide or show item labels</span><b>Ctrl + click</b><span>Sell to the merchant, or drop an item in the Abyss</span></div>
 <p style="font-size:12px" id="tMsg"></p>`;
 $('tNew').onclick=()=>{if(hasSave()&&!confirm_('A saved delve exists. Start over and erase it?','tNew'))return;startGame(false)};
 $('tCont').onclick=()=>startGame(true);$('tCont').disabled=!hasSave();
}
function confirm_(msg,id){ // in-page two-click confirm (confirm() is blocked in the viewer)
 const b=$(id);if(b.dataset.armed){delete b.dataset.armed;return true}
 b.dataset.armed=1;b.textContent='Click again to erase';setTimeout(()=>{if(b.dataset.armed){delete b.dataset.armed;b.textContent='New Delve'}},3000);return false;
}
function showDeath(lost,goldLost){
 const d=$('death');
 const kept=Object.keys(P.eq).length+P.safe.items.length;
 d.innerHTML=`<h1>YOU DIED</h1><div style="color:var(--dim)">The Abyss keeps what you did not secure.</div>
 <div style="max-width:520px;max-height:34vh;overflow:auto">${lost.length?`<h4 style="margin-top:10px">Lost (${lost.length})</h4>`+lost.map(i=>`<div style="color:${RAR[i.rar||0].c}">${esc(i.name)}${i.stack>1?' ×'+i.stack:''}</div>`).join(''):'<div class="gold">Nothing was lost.</div>'}</div>
 <div style="color:var(--dim);font-size:12px">Equipped gear and your safe slots were kept.</div><div style="color:#ffb04a;font-size:13px">The Abyss took 15% of your gold${goldLost?` (${fmt(goldLost)}g)`:''}.</div>
 <button class="btn gold" id="dBtn" style="font-size:17px;padding:8px 24px;margin-top:8px">Wake up in ${homeName()}</button>`;
 d.style.display='flex';$('dBtn').onclick=confirmDeath;
}
