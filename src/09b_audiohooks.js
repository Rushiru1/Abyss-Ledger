'use strict';
/* ===== wires the sound engine into the game =====
   Most game functions are wrapped here, so the sound layer reads in one place; a few places call sfx() directly. */
const AUX={coinT:-9,combo:0,stepD:0,foot:0,px:null,py:null,hbT:0,envKey:'',eT:0,torchT:0,anvilT:2,muff:false,hov:null};

/* ---- what each place should sound like ---- */
function audEnvDef(){
 if(G.mode==='town')return{key:'town',e:{rvS:.55,rvL:.12,cold:-.25,amb:{breeze:.5,leaves:.35},events:{bird:[2.5,7]}}};
 if(G.mode==='dive'&&G.f){
  const f=G.f,id=(f.B||{}).id,dep=G.depth||1;
  const e={rvS:.12,rvL:1.15,cold:1,amb:{wind:.55,drone:.5,shimmer:.5},events:{drip:[1.6,5],chime:[24,50],creak:[20,42],clink:[16,34]}};
  if(id==='frozen'){e.cold=1.3;e.amb.wind=.95;e.amb.drone=.35;e.events.drip=[10,20]}
  else if(id==='ember'){e.cold=.5;e.amb.wind=.3;e.amb.rumble=.45;e.amb.shimmer=.2;e.events.drip=null}
  else if(id==='crystal'){e.cold=1.1;e.amb.shimmer=.95;e.events.chime=[9,20]}
  else if(id==='catacomb'){e.amb.wind=.45;e.events.drip=[1,3.2];e.events.creak=[10,24];e.events.clink=[8,18]}
  else if(id==='hollow'){e.cold=.9;e.amb.shimmer=.7;e.events.drip=[2,5]}
  else if(id==='thorn'){e.cold=.85;e.amb.wind=.4;e.amb.leaves=.15}
  else if(id==='gilded'){e.cold=.9;e.amb.shimmer=.7;e.events.clink=[6,14]}
  if(f.camp){e.rvL=.65;e.rvS=.3;e.cold=.5;e.amb.wind=.3;e.amb.drone=.25;e.events.drip=[4,9]}
  if(f.boss){e.amb.rumble=.3;e.amb.drone=.8;e.cold=Math.max(e.cold,1.1)}
  e.cold=Math.min(1.35,e.cold+Math.min(.12,dep*.004));
  return{key:'d:'+id+(f.camp?'c':'')+(f.boss?'b':'')+Math.floor(dep/8),e};
 }
 return{key:'title',e:{rvS:.2,rvL:.8,cold:.5,amb:{wind:.45,drone:.4,shimmer:.5},events:{drip:[4,9],chime:[24,45]}}};
}
function audSurface(){
 if(G.mode==='town')return 'grass';
 const id=G.f&&G.f.B&&G.f.B.id;return id==='frozen'?'snow':'stone';
}
/* called once per rendered frame */
function audFrame(dt){
 if(!AU||AU.ctx.state==='closed')return;
 const pl=G.pl,ing=pl&&(G.mode==='town'||G.mode==='dive');
 const ed=audEnvDef();if(ed.key!==AUX.envKey){AUX.envKey=ed.key;AU.setEnv(ed.e,AU.t<.05)}
 const lx=ing?(G.mode==='town'&&G.bm&&G.bm.on?G.bm.cx:pl.x):0,ly=ing?(G.mode==='town'&&G.bm&&G.bm.on?G.bm.cz:pl.y):0;
 AU.setListener(lx,ly);
 const mk=musKeyFor();if(mk!==AUX.musKey){AUX.musKey=mk;AU.musScene(mk,AU.t<.05)}
 const mf=!!(G.paused&&G.panel&&G.panel!=='inv');if(mf!==AUX.muff){AUX.muff=mf;AU.setMuffle(mf)}
 if(ing&&!G.paused){
  // footsteps
  const mv=AUX.px==null?0:Math.hypot(pl.x-AUX.px,pl.y-AUX.py);AUX.px=pl.x;AUX.py=pl.y;
  if(pl.moving&&!pl.dash&&!pl.leap&&!pl.dead&&mv<2){AUX.stepD+=mv;const stride=2.4;if(AUX.stepD>=stride){AUX.stepD-=stride;AUX.foot^=1;sfx('step',pl.x,pl.y,{s:audSurface(),pitch:AUX.foot?1.06:.94,vol:.9})}}
  else if(!pl.moving)AUX.stepD=Math.max(AUX.stepD,1.4);
  // heartbeat when nearly dead
  if(!pl.dead&&pl.hp<PS.maxLife*.3){AUX.hbT-=dt;if(AUX.hbT<=0){sfx('heart',null,null,{vol:aClamp(1.1-pl.hp/(PS.maxLife*.3),.3,1)});AUX.hbT=aClamp(.45+pl.hp/(PS.maxLife*.3)*.65,.45,1.1)}}
  audEmitters(dt);
 }
 AU.tick(dt);
}
/* positional loops: fire, water, torches, and the smith's anvil */
function audEmitters(dt){
 const pl=G.pl;let n=0;
 if(G.mode==='town'){
  for(const o of G.objs)if(o.type==='bonfire'&&dist(pl.x,pl.y,o.x,o.y)<36)AU.emitter('fire'+(n++),'fire',o.x,o.y,1.3);
  if(typeof RV!=='undefined'&&RV.ready){const q=riverQ(pl.x,pl.y),i=Math.min(RV.n-2,Math.max(0,Math.floor(q.i))),f=q.i-i;
   AU.emitter('river','water',RV.x[i]+(RV.x[i+1]-RV.x[i])*f,RV.z[i]+(RV.z[i+1]-RV.z[i])*f,aClamp(.55+q.hw*.2,.7,1.3))}
  AUX.anvilT-=dt;
  if(AUX.anvilT<=0){AUX.anvilT=aRnd(.9,1.7);let best=null,bd=40;
   for(const b of V.bld)if(b.t==='smithy'&&b.anim>=1&&vWorkers(b).length){const d=BDEF[b.t],cx=b.x+d.w/2,cy=b.y+d.h/2,dd=dist(pl.x,pl.y,cx,cy);if(dd<bd){bd=dd;best=[cx,cy]}}
   if(best)sfx('anvil',best[0],best[1])}
 }else if(G.mode==='dive'){
  for(const o of G.objs)if(o.type==='bonfire'&&dist(pl.x,pl.y,o.x,o.y)<36)AU.emitter('fire'+(n++),'fire',o.x,o.y,1.3);
  AUX.torchT-=dt;
  if(AUX.torchT<=0){AUX.torchT=.25;AUX.torchNear=[];
   if(GL.torches){const arr=[];for(const s of GL.torches){const p=s.position;if(!p)continue;const d=Math.hypot(p.x-pl.x,p.z-pl.y);if(d<30)arr.push([d,p.x,p.z])}
    arr.sort((a,b)=>a[0]-b[0]);AUX.torchNear=arr.slice(0,2)}}
  if(AUX.torchNear)AUX.torchNear.forEach((t,i)=>AU.emitter('torch'+i,'fire',t[1],t[2],.5));
 }
}

/* ---- wrappers ---- */
{const o=hitEnemyDmg;hitEnemyDmg=function(e,d,c,crit,opts){
 if(!AU||e.dead||e.inv)return o.apply(this,arguments);
 const a=e.ail,ig=!!a.ignite,ch=a.chill>0,sh=a.shock>0,pn=a.poison.length,bl=!!a.bleed;
 const r=o.apply(this,arguments);
 if(r>0){opts=opts||{};
  if(!opts.dot&&!opts.cloud){
   let el='phys',mx=0;for(const t of ELS)if((d[t]||0)>mx){mx=d[t];el=t}
   const weak=c&&(c.isMinion||c.id==='syn');
   sfx('hit',e.x,e.y,{el,crit,kill:e.hp<=0,big:r>e.maxhp*.06,metal:c&&c.tags&&c.tags.has&&c.tags.has('attack')&&!weaponOf().fist,vol:weak?.5:1});
  }
  if(!ig&&a.ignite)sfx('ail',e.x,e.y,{k:'ignite'});else if(!ch&&a.chill>0)sfx('ail',e.x,e.y,{k:'chill'});else if(!sh&&a.shock>0)sfx('ail',e.x,e.y,{k:'shock'});
  else if(a.poison.length>pn)sfx('ail',e.x,e.y,{k:'poison'});else if(!bl&&a.bleed)sfx('ail',e.x,e.y,{k:'bleed'});
 }
 return r}}
{const o=killEnemy;killEnemy=function(e,c,silent){const was=e.dead;const r=o.apply(this,arguments);
 if(AU&&!was&&e.dead){const s=e.def.shape,k=e.def.key||'',pal=e.def.pal||'';
  const n=e.isBoss?'die_boss':s==='slime'||s==='worm'||s==='plant'?'die_slime':s==='ghost'?'die_ghost':s==='bat'?'die_bat':s==='golem'?'die_golem':s==='spider'||s==='beetle'?'die_spider':(s==='humanoid'&&(pal==='skel'||/skel|archer|bone/.test(k)))?'die_bone':'die_flesh';
  sfx(n,e.x,e.y,{})}
 return r}}
{const o=bossDefeated;bossDefeated=function(e){if(AU){later(.9,()=>sfx('quest_done'))}return o.apply(this,arguments)}}
{const o=hurtPlayer;hurtPlayer=function(raw,el,src,opts){const pl=G.pl,h0=pl.hp,r=o.apply(this,arguments);
 if(AU&&pl.hp<h0)sfx('hurt',null,null,{k:aClamp((h0-pl.hp)/PS.maxLife*7,.5,1.35)});return r}}
{const o=playerDie;playerDie=function(){const was=G.pl.dead;const r=o.apply(this,arguments);if(AU&&!was&&G.pl.dead)sfx('player_die');return r}}
{const o=execSkill;execSkill=function(c,ax,ay,mult,echo){
 if(AU){const sk=c.sk,k=sk.kind,pl=G.pl,q=c.trig?.65:echo?.7:1,x=c.trig?ax:pl.x,y=c.trig?ay:pl.y;
  if(k==='arc')sfx('swing',x,y,{heavy:weaponOf().aps<1.15,vol:q});
  else if(k==='wave')sfx('cast_wave',x,y,{vol:q});
  else if(k==='leap')sfx('cast_leap',x,y,{vol:q});
  else if(k==='proj'||k==='rain')sfx('cast_bow',x,y,{vol:q});
  else if(k==='ball')sfx('cast_fire',x,y,{vol:q});
  else if(k==='chain')sfx('cast_chain',x,y,{vol:q});
  else if(k==='summon')sfx('cast_summon',x,y,{dark:sk.mk==='skel'||sk.mk==='golem',vol:q});
  else if(k==='cloud')sfx('cast_cloud',x,y,{vol:q});
  else if(k==='orbit')sfx('cast_orbit',x,y,{vol:q});
  else if(k==='cry')sfx('cast_cry',x,y,{vol:q});
  else if(k==='totem')sfx('cast_totem',x,y,{vol:q});
  else if(k==='detonate')sfx('cast_detonate',x,y,{vol:q});
 }
 return o.apply(this,arguments)}}
{const o=novaAt;novaAt=function(x,y,c,mult){if(AU)sfx('cast_nova',x,y,{el:c.sk.el,vol:c.trig?.7:1});return o.apply(this,arguments)}}
{const o=slamAt;slamAt=function(x,y,c,mult,after,rscale){if(AU){if(c.sk.kind==='leap')sfx('land',x,y,{});else sfx('cast_slam',x,y,{vol:after?.6:1})}return o.apply(this,arguments)}}
{const o=meteorAt;meteorAt=function(x,y,c,mult,delay){if(AU){sfx('meteor_fall',x,y,{d:delay});later(delay,()=>sfx('meteor_hit',x,y))}return o.apply(this,arguments)}}
{const o=explode;explode=function(p){if(AU)sfx('ball_explode',p.x,p.y,{el:p.c&&p.c.sk&&p.c.sk.el});return o.apply(this,arguments)}}
{const o=zap;zap=function(x0,y0,x1,y1,col){if(AU)sfx('zap',x1,y1);return o.apply(this,arguments)}}
{const o=tryUse;tryUse=function(i,ax,ay){const r=o.apply(this,arguments);if(AU&&!r&&G.manaWarn===G.time)sfx('nomana');return r}}
/* enemies */
{const o=enemyShot;enemyShot=function(e,ang,dmg,el){if(AU)sfx('eshot',e.x,e.y,{el});return o.apply(this,arguments)}}
{const o=tele;tele=function(x,y,r,t,mul,el,src){if(AU){sfx('tele_warn',x,y);later(t,()=>sfx('tele_hit',x,y))}return o.apply(this,arguments)}}
{const o=hitPlayerMelee;hitPlayerMelee=function(e,mul){if(AU)sfx('enemy_swing',e.x,e.y);return o.apply(this,arguments)}}
{const o=bossCast;bossCast=function(e,id){if(AU)sfx('boss_cast',e.x,e.y,{id});return o.apply(this,arguments)}}
{const o=wake;wake=function(e){const was=e.aggro,intro=e.intro;const r=o.apply(this,arguments);
 if(AU&&!was&&e.aggro){if(e.isBoss&&!intro)sfx('boss_roar',e.x,e.y,{});else if(e.rar||Math.random()<.5)sfx('alert',e.x,e.y,{shape:e.def.shape})}
 return r}}
/* loot */
{const o=spawnLoot;spawnLoot=function(x,y,opt){const r=o.apply(this,arguments);
 if(AU&&opt&&!opt.show){if(opt.gold)sfx('gold_drop',x,y,{big:opt.gold>150});else if(opt.gem)sfx('loot_drop',x,y,{r:2});else if(opt.it){const rr=opt.it.rar||0;sfx('loot_drop',x,y,{r:rr,vol:rr<2?.7:1})}}
 return r}}
{const o=pickupLoot;pickupLoot=function(l){const was=l.taken;const r=o.apply(this,arguments);
 if(AU&&!was){
  if(l.taken){
   if(l.gold){AUX.combo=G.time-AUX.coinT<.7?AUX.combo+1:0;AUX.coinT=G.time;sfx('gold_pickup',null,null,{combo:AUX.combo})}
   else if(l.gem)sfx('pickup_gem');else if(l.it&&l.it.kind==='pack')sfx('pickup_pack');else sfx('pickup_item',null,null,{r:l.it?l.it.rar||0:0});
  }
 }
 return r}}
{const o=xpGain;xpGain=function(n){const l=P.lvl;const r=o.apply(this,arguments);if(AU&&P.lvl>l)sfx('levelup');return r}}
{const o=useFlask;useFlask=function(slot){const it=P.eq[slot],c0=it?it.charges:0;const r=o.apply(this,arguments);if(AU&&it&&it.charges<c0-.01)sfx('potion');return r}}
/* the world */
{const o=interact;interact=function(ob){
 if(AU&&!ob.loot){switch(ob.type){
  case'node':sfx('gather',ob.x,ob.y,{res:ob.res});break;
  case'captive':sfx('rescue',ob.x,ob.y);break;
  case'shrine':sfx('shrine',ob.x,ob.y);break;
  case'spring':sfx('spring',ob.x,ob.y);break;
  case'bonfire':if(ob.kind==='rest')sfx('bonfire_rest',ob.x,ob.y);break;
  case'portal':sfx('portal',ob.x,ob.y);break;
  case'brazier':if(!ob.lit)sfx('ignite_obj',ob.x,ob.y);break;
  case'npc':if(ob.panel==='heal')sfx('shrine');break}}
 return o.apply(this,arguments)}}
{const o=openChest;openChest=function(ob){if(AU)sfx('chest_open',ob.x,ob.y,{gold:ob.tier==='gold'||ob.tier==='cursed'||ob.tier==='relic'});return o.apply(this,arguments)}}
{const o=nextFloor;nextFloor=function(){if(AU)sfx('stairs');return o.apply(this,arguments)}}
{const o=startDive;startDive=function(){if(AU)sfx('door_open',null,null,{vol:.9});return o.apply(this,arguments)}}
{const o=returnToTown;returnToTown=function(){if(AU)sfx('portal');return o.apply(this,arguments)}}
{const o=fleeHome;fleeHome=function(){if(AU)sfx('portal');return o.apply(this,arguments)}}
{const o=openBossExits;openBossExits=function(){if(AU)later(.6,()=>sfx('door_open',null,null,{vol:.8}));return o.apply(this,arguments)}}
{const o=puzzleReward;puzzleReward=function(){if(AU)sfx('puzzle_done');return o.apply(this,arguments)}}
{const o=toast;toast=function(t,c){if(AU){if(c==='#ff9a9a')sfx('ui_err');else if(/objective complete/i.test(t))sfx('quest_done')}return o.apply(this,arguments)}}
/* panels and the inventory */
{const o=openPanel;openPanel=function(name){const was=G.panel;const r=o.apply(this,arguments);if(AU&&G.panel&&G.panel!==was)sfx('ui_open');return r}}
{const o=closePanels;closePanels=function(quiet){const was=G.panel;const r=o.apply(this,arguments);if(AU&&was&&!quiet)sfx('ui_close');return r}}
{const o=pickItem;pickItem=function(){const r=o.apply(this,arguments);if(AU)sfx('item_pick');return r}}
{const o=pickEq;pickEq=function(){const r=o.apply(this,arguments);if(AU)sfx('item_pick');return r}}
const AUEQK={mh:'weapon',oh:'weapon',helm:'armor',chest:'armor',boots:'armor',belt:'armor',ring1:'jewel',ring2:'jewel',amulet:'jewel',flaskL:'flask',flaskM:'flask'};
{const o=equipHeld;equipHeld=function(k){const it=G.heldItem&&G.heldItem.it;const r=o.apply(this,arguments);if(AU&&it&&P.eq[k]===it)sfx('equip',null,null,{k:AUEQK[k]});return r}}
{const o=swapEquip;swapEquip=function(it,from){const r=o.apply(this,arguments);const k=eqKeyFor(it);if(AU&&P.eq[k]===it)sfx('equip',null,null,{k:AUEQK[k]});return r}}
{const o=placeHeld;placeHeld=function(){const h=G.heldItem;const r=o.apply(this,arguments);if(AU&&h&&G.heldItem!==h)sfx('item_place');return r}}
{const o=quickMove;quickMove=function(it,from){const n0=P.bag.items.length+P.safe.items.length+P.stash.items.length;const r=o.apply(this,arguments);if(AU&&P.bag.items.length+P.safe.items.length+P.stash.items.length!==n0||AU&&it.kind==='res')sfx('item_place');return r}}
{const o=usePack;usePack=function(){const r0=P.bag.rows;const r=o.apply(this,arguments);if(AU&&P.bag.rows>r0)sfx('pickup_pack');return r}}
const audSell=(o)=>function(){const g0=P.gold;const r=o.apply(this,arguments);if(AU&&P.gold>g0)sfx('sell',null,null,{n:aClamp(Math.round(2+Math.log10(P.gold-g0+1)*1.4),2,7)});return r};
sellItem=audSell(sellItem);sellHeld=audSell(sellHeld);
const audBuy=(o)=>function(){const g0=P.gold;const r=o.apply(this,arguments);if(AU&&P.gold<g0)sfx('buy');return r};
buyItem=audBuy(buyItem);buyBack=audBuy(buyBack);
{const o=dropToWorld;dropToWorld=function(){if(AU)sfx('drop_item');return o.apply(this,arguments)}}
{const o=treeClick;treeClick=function(n,right){const n0=P.tree.length;const r=o.apply(this,arguments);
 if(AU){if(P.tree.length>n0)sfx('node_alloc',null,null,{step:A_STEPS[P.tree.length%A_STEPS.length]});else if(P.tree.length<n0)sfx('node_refund')}
 return r}}
/* the village */
{const o=campPlace;campPlace=function(){const r=o.apply(this,arguments);if(AU&&r)sfx('build_place');return r}}
{const o=vLevelUp;vLevelUp=function(){const r=o.apply(this,arguments);if(AU&&r)sfx('upgrade');return r}}
{const o=vHire;vHire=function(){const r=o.apply(this,arguments);if(AU&&r)sfx('hire');return r}}
{const o=vFarmHarvest;vFarmHarvest=function(){const r=o.apply(this,arguments);if(AU&&r>0)sfx('harvest');return r}}
{const o=vClaim;vClaim=function(){const r=o.apply(this,arguments);if(AU)sfx('ui_ok');return r}}

/* ---- browser side: wake the audio on the first gesture, click and hover feedback, volume sliders ---- */
function audSetup(){
 loadAud();
 const wake=()=>{audInit()};
 for(const ev of['pointerdown','keydown','touchstart'])document.addEventListener(ev,wake,{capture:true,passive:true});
 const UIQ='button,.btn,.tab,[data-m],[data-tab],[data-mv]';
 document.addEventListener('pointerdown',e=>{
  if(!AU||!e.target.closest)return;const t=e.target.closest(UIQ);if(!t||t.disabled)return;
  if(t.id==='tNew'||t.id==='tCont'){sfx('menu_start');return}
  sfx(t.matches('.tab,[data-tab],[data-mv]')?'ui_tab':'ui_click');
 },true);
 document.addEventListener('pointerover',e=>{
  if(!AU||!e.target.closest)return;const t=e.target.closest(UIQ);if(!t||t===AUX.hov||t.disabled){if(!t)AUX.hov=null;return}
  AUX.hov=t;sfx('ui_hover');
 },true);
}
function audMenuHTML(){
 const s=(k,l)=>`<label class="vol"><span>${l}</span><input type="range" min="0" max="100" step="1" value="${Math.round(AUOPT[k]*100)}" data-vol="${k}"></label>`;
 return `<div class="mopt"><span class="dim">Sound</span>${s('master','Master')}${s('mus','Music')}${s('sfx','Effects')}${s('amb','Ambience')}
 <label class="dim" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="optHrtf"${AUOPT.hrtf?' checked':''}> 3D headphone mode (HRTF)</label></div>`;
}
function audMenuBind(body){
 body.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.vol;if(!k)return;AUOPT[k]=+e.target.value/100;saveAud();if(AU)AU.setBusVolumes()});
 body.addEventListener('change',e=>{
  if(e.target.dataset&&e.target.dataset.vol)sfx('item_place');
  if(e.target.id==='optHrtf'){AUOPT.hrtf=e.target.checked;saveAud();sfx('ui_ok')}
 });
}
