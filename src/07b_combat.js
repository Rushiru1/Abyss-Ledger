'use strict';
/* ===== player control, skills, damage, projectiles, minions ===== */
const ECOL={phys:'#ffffff',fire:'#ff9a4a',cold:'#9fe6ff',light:'#ffe94a',pois:'#9bff6a'};
const ELS=['phys','fire','cold','light','pois'];
function mkPlayer(x,y){
 return{id:0,x,y,r:.3,hp:PS.maxLife,mp:PS.maxMana,face:1,faceT:0,at:0,atd:.3,act:0,hurtT:0,inv:0,dash:null,dashCd:0,moving:false,spd:5.2,path:null,goal:null,spin:null,orbit:null,leap:null,vis:null,lastHit:0,echoQ:0,hitN:0,metT:5,phoenix:true,dead:false};
}
// nearest spot to (wx,wy) the player's body can really stand on (the click may be inside rock or hugging a wall)
function standPoint(wx,wy,r){
 const pl=G.pl;if(!blockedAt(wx,wy,r)&&walkable(G.f,wx,wy))return[wx,wy];
 for(let ring=1;ring<=16;ring++){const rad=ring*.1;let best=null,bd=1e9;
  for(let k=0;k<20;k++){const a=k/20*TAU,x=wx+Math.cos(a)*rad,y=wy+Math.sin(a)*rad;
   if(!blockedAt(x,y,r)&&walkable(G.f,x,y)){const d=dist(x,y,pl.x,pl.y);if(d<bd){bd=d;best=[x,y]}}}
  if(best)return best}
 return null;
}
// line of sight for the whole body, not just the centre point
function losFat(x0,y0,x1,y1,r){const d=dist(x0,y0,x1,y1),n=Math.max(1,Math.ceil(d/.22));for(let i=1;i<=n;i++){const t=i/n;if(blockedAt(lerp(x0,x1,t),lerp(y0,y1,t),r))return false}return true}
function setDest(wx,wy){
 const pl=G.pl;if(!walkable(G.f,wx,wy)){const a=Math.atan2(wy-pl.y,wx-pl.x);for(let d=0;d<8;d+=.5){const tx=wx-Math.cos(a)*d*.5,ty=wy-Math.sin(a)*d*.5;if(walkable(G.f,tx,ty)){wx=tx;wy=ty;break}}}
 const sp=standPoint(wx,wy,pl.r);pl.stallT=0;
 if(!sp){pl.path=null;return}
 wx=sp[0];wy=sp[1];
 if(losFat(pl.x,pl.y,wx,wy,pl.r)){pl.path=[[wx,wy]]}else{pl.path=bfsPath(pl.x,pl.y,wx,wy)}
}
// walk to something and use it; gives up by itself if it can't be reached
function setGoal(o){
 if(!OPT.click){const pl=G.pl;if(dist(pl.x,pl.y,o.x,o.y)<2.6){if(o.loot)pickupLoot(o.loot);else interact(o)}else toast('Too far away. Walk closer with WASD.','#cfd6e6');return}
 G.pl.goal={obj:o,t0:G.time};setDest(o.x,o.y)}
function dropOrders(){const pl=G.pl;pl.path=null;pl.goal=null;pl.stallT=0}
function clickWorld(e){
 if(anyPanel()&&G.panel!=='inv')return;
 if(e.target&&e.target.closest&&e.target.closest('.panel'))return;
 const gp=groundPoint(e.clientX,e.clientY);G.mouse.wx=gp.x;G.mouse.wy=gp.z;
 const wx=G.mouse.wx,wy=G.mouse.wy,pl=G.pl;
 // loot lying on the ground (works with the labels hidden too)
 {let bl=null,bld=.95;for(const l of G.loot){if(l.gold)continue;const d=dist(wx,wy,l.x,l.y);if(d<bld){bld=d;bl=l}}
  if(bl&&!G.hover){setGoal({x:bl.x,y:bl.y,loot:bl});return}}
 // interactables
 let best=null,bd=1.3;
 for(const o of G.objs){if(!o.act)continue;const d=o.hit?(o.hit(wx,wy)?0:99):dist(wx,wy,o.x,o.y)+(o.low?.6:0);if(d<bd){bd=d;best=o}}
 if(best&&!G.hover){setGoal(best);return}
 if(OPT.click&&!pickEnemyAt(wx,wy)&&!(G.keys.ShiftLeft||G.keys.ShiftRight)){pl.goal=null;setDest(wx,wy);pl.destT=.12}
}
function interactNearest(){
 const pl=G.pl;let best=null,bd=2.6;
 for(const o of G.objs){if(!o.act)continue;const d=dist(pl.x,pl.y,o.x,o.y)+(o.low?1.4:0);if(d<bd){bd=d;best=o}}
 let bl=null,bld=2.8;for(const l of G.loot){const d=dist(pl.x,pl.y,l.x,l.y);if(d<bld){bld=d;bl=l}}
 if(bl&&(!best||bld<bd))pickupLoot(bl);else if(best)interact(best);
}
function doDash(){
 const pl=G.pl;if(pl.dashCd>0||pl.dead)return;
 let dx=0,dy=0;if(G.keys.KeyA)dx--;if(G.keys.KeyD)dx++;if(G.keys.KeyW)dy--;if(G.keys.KeyS)dy++;
 if(!dx&&!dy){dx=G.mouse.wx-pl.x;dy=G.mouse.wy-pl.y}
 const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
 pl.face=dx>=0?1:-1;pl.faceT=0;pl.dash={vx:dx*26,vy:dy*26,t:.17};sfx('dash');pl.inv=Math.max(pl.inv,.24);pl.dashCd=1.7/(1+(PS.cdr||0)/100);pl.spin=null;pl.path=null;
 burst(pl.x,.4,pl.y,14,'#9fe6ff',2.5,.5,.25,0);
}
function useFlask(slot){
 const it=P.eq[slot],pl=G.pl;if(!it||!it.fl||!pl||pl.dead)return;
 const S=PS,fl=it.fl,use=Math.max(2,fl.use*(1-(S.flaskSave||0)/100));
 if(it.charges<use){ftext(pl.x,pl.y,'No charges','#ff9a9a',13);return}
 it.charges-=use;const eff=1+(S.flaskEff||0)/100,dur=fl.dur*(1+(S.flaskDur||0)/100*-.5);
 const key=slot==='flaskL'?'hotL':'hotM';P.buffs[key]={t:dur,hps:fl.heal*eff/dur};
 const fs={};for(const a of it.af){if(a.k==='flaskMove')fs.moveSpeed=a.v;else if(a.k==='flaskRes')fs.allRes=a.v;else if(a.k==='flaskArmor')fs.armorPct=a.v;else if(a.k==='flaskDmg')fs.incDmg=a.v}
 if(Object.keys(fs).length){P.buffs.flask={t:dur+3,s:fs};recalc()}
 burst(pl.x,.6,pl.y,16,slot==='flaskL'?'#ff6a6a':'#6a9aff',2.5,.8,.3,-1);
 if(typeof refreshHud==='function')refreshHud();
}
function flaskMax(it){return Math.round(it.fl.max*(1+(PS.flaskMax||0)/100))}
function gainFlasks(n){for(const s of['flaskL','flaskM']){const it=P.eq[s];if(it&&it.fl)it.charges=Math.min(flaskMax(it),it.charges+n+(PS.flaskGain||0)*(n>1?2:1))}}
function updatePlayer(dt){
 const pl=G.pl,S=PS,B=P.buffs;
 pl.hurtT-=dt;pl.at-=dt;pl.inv-=dt;pl.dashCd-=dt;pl.act-=dt;pl.lastHit+=dt;pl.faceT-=dt;
 for(let i=0;i<5;i++)G.cd[i]=Math.max(0,G.cd[i]-dt);
 // regeneration
 let hp=S.regenLife,mp=S.manaRegen;if(B.hotL)hp+=B.hotL.hps;if(B.hotM)mp+=B.hotM.hps;
 if(!S.f.blood)pl.mp=Math.min(S.maxMana,pl.mp+mp*dt);pl.hp=Math.min(S.maxLife,pl.hp+hp*dt);
 for(const s of['flaskL','flaskM']){const it=P.eq[s];if(it&&it.fl)it.charges=Math.min(flaskMax(it),it.charges+.18*dt)}
 if(S.my.meteor){pl.metT-=dt;if(pl.metT<=0){pl.metT=5;const e=nearestEnemy(pl.x,pl.y,12);if(e){const c=calcSkill('meteor',[]);const mult=3/Math.max(1,c.sk.wm||1);meteorAt(e.x,e.y,{...c,radius:3,dmg:scaleDmg(c.dmg,3*weaponAvg()/Math.max(1,c.hit)),ail:{ignite:30,poison:0,bleed:0,chill:0,shock:0,stun:0}},1,.5)}}}
 // dash / leap
 if(pl.dash){const d=pl.dash;moveEnt(pl,d.vx*dt,d.vy*dt);d.t-=dt;pl.moving=true;if(Math.random()<.7)emit(pl.x,.4,pl.y,0,0,0,.35,.35,'#9fe6ff',0,.5);if(d.t<=0)pl.dash=null;return}
 if(pl.leap){const L=pl.leap;L.t-=dt;const k=1-L.t/L.d;pl.x=lerp(L.sx,L.tx,k);pl.y=lerp(L.sy,L.ty,k);pl.inv=.1;if(L.t<=0){pl.leap=null;slamAt(pl.x,pl.y,L.c,1.0,true)}return}
 // input
 const hover=G.hover=pickEnemyAt(G.mouse.wx,G.mouse.wy);
 let ix=0,iy=0;if(G.keys.KeyA)ix--;if(G.keys.KeyD)ix++;if(G.keys.KeyW)iy--;if(G.keys.KeyS)iy++;
 const wasd=ix||iy;if(wasd)dropOrders();pl.chaseOff=(pl.chaseOff||0)-dt;
 const aimX=G.mouse.wx,aimY=G.mouse.wy;
 const shift=G.keys.ShiftLeft||G.keys.ShiftRight;
 let wantMove=null,moveScale=1;
 const sk0=P.slots[0]&&P.slots[0].id?SK[P.slots[0].id]:null;
 // skill triggers
 const held=[G.mouse.l&&(hover||shift||!OPT.click),G.mouse.r,G.keys.KeyQ,G.keys.KeyE,G.keys.KeyR];
 // LMB over empty ground => walk toward the cursor
 if(OPT.click&&G.mouse.l&&!hover&&!shift&&!wasd&&!pl.goal){if(!pl.destT||pl.destT<=0){setDest(aimX,aimY);pl.destT=.12}}
 pl.destT=(pl.destT||0)-dt;
 let channel=false;
 for(let i=0;i<5;i++){if(!held[i])continue;const c=G.calc[i],s=P.slots[i];if(!c||!s.id)continue;
  if(c.sk.kind==='spin'){channel=true;if(!pl.spin||pl.spin.slot!==i){if(canPay(c,true)){pl.spin={slot:i,c,acc:0,ang:0}}}}
  else if(i===0&&hover&&OPT.click&&c.tags.has('melee')){const d=dist(pl.x,pl.y,hover.x,hover.y)-hover.r;if(d>c.range-.15){if(!(pl.chaseOff>0))wantMove=[hover.x-pl.x,hover.y-pl.y];continue}tryUse(i,hover.x,hover.y)}
  else tryUse(i,aimX,aimY)}
 if(pl.spin&&!channel){pl.spin=null}
 if(pl.spin)runSpin(dt);
 // movement
 let mvx=0,mvy=0,steer=false;
 if(wasd){const l=Math.hypot(ix,iy);mvx=ix/l;mvy=iy/l}
 else if(wantMove){const l=Math.hypot(wantMove[0],wantMove[1])||1;mvx=wantMove[0]/l;mvy=wantMove[1]/l;steer=true}
 else if(pl.path&&pl.path.length&&!(pl.at>0&&!pl.spin&&G.mouse.l)){
  const w=pl.path[0],dx=w[0]-pl.x,dy=w[1]-pl.y,d=Math.hypot(dx,dy);
  if(d<.2){pl.path.shift();if(!pl.path.length)pl.path=null}else{mvx=dx/d;mvy=dy/d;steer=true}
 }
 if(pl.goal){const o=pl.goal.obj;if(o&&G.time-pl.goal.t0<14){if(dist(pl.x,pl.y,o.x,o.y)<1.7&&!o.dead){pl.goal=null;pl.path=null;interact(o)}else if(!pl.path)setDest(o.x,o.y)}else dropOrders()}
 let sp=pl.spd*S.speed;
 if(pl.spin)sp*=S.f.dervish?1:.55;else if(pl.at>0)sp*=.7;
 if(P.buffs.slow)sp*=.6;
 if(mvx||mvy){
  const want=sp*dt,bx=pl.x,by=pl.y;moveEnt(pl,mvx*want,mvy*want);
  const got=dist(bx,by,pl.x,pl.y);pl.moving=got>want*.2;
  if(pl.faceT<=0&&Math.abs(mvx)>.12)pl.face=mvx>=0?1:-1;
  // progress watchdog: pushing into rock for a moment means the order can't be carried out, so drop it
  if(steer&&got<want*.3)pl.stallT=(pl.stallT||0)+dt;else pl.stallT=Math.max(0,(pl.stallT||0)-dt*2);
  if(pl.stallT>.4){pl.stallT=0;
   if(wantMove)pl.chaseOff=1.5;
   else if(pl.path&&pl.path.length>1)pl.path.shift();
   else dropOrders()}
 }else{pl.moving=false;pl.stallT=0}
 // hazards
 const tv=G.f.g[Math.floor(pl.y)*G.f.W+Math.floor(pl.x)];
 if(tv===T_HAZ){pl.hazT=(pl.hazT||0)-dt;if(pl.hazT<=0){pl.hazT=.5;hurtPlayer(PS.maxLife*.04+3*dmgScale(G.depth),G.f.B.haz==='lava'?'fire':'pois',null,{noBlock:1})}}
 // orbit
 if(pl.orbit)runOrbit(dt);
 // visuals
 if(pl.vis){pl.vis.setFlip(pl.face);pl.vis.setFrame(animFrame(pl));pl.vis.mat.color.setRGB(1,pl.hurtT>0?.5:1,pl.hurtT>0?.5:1);pl.vis.mesh.visible=!(pl.inv>0&&Math.floor(G.time*20)%2&&pl.dash)}
 if(pl.hp<=0&&!pl.dead)playerDie();
}
function canPay(c,test){
 if(PS.f.blood){return G.pl.hp>c.cost+1}return G.pl.mp>=c.cost||false;
}
function pay(c){if(PS.f.blood)G.pl.hp-=c;else G.pl.mp-=c}
function weaponAvg(){const w=weaponOf();return(w.min+w.max)/2}
function scaleDmg(d,k){const o={};for(const t of ELS)o[t]=[d[t][0]*k,d[t][1]*k];return o}
function tryUse(i,ax,ay){
 const pl=G.pl,c=G.calc[i],s=P.slots[i];
 if(!c||!s.id||pl.act>0||G.cd[i]>0||pl.dead)return false;
 if(!skillUsable(s.id)){if(!pl.warnT||G.time-pl.warnT>1.5){pl.warnT=G.time;ftext(pl.x,pl.y,SK[s.id].needs==='bow'?'Needs a bow':'Needs a melee weapon','#ff9a9a',13)}return false}
 const cost=c.cost;
 if(PS.f.blood){if(pl.hp<=cost+1)return false;pl.hp-=cost}else{if(pl.mp<cost){G.manaWarn=G.time;return false}pl.mp-=cost}
 const t=1/c.rate;pl.act=t;pl.at=Math.min(.4,t);pl.atd=pl.at;pl.cast=!c.tags.has('attack');
 if(c.cd>0)G.cd[i]=c.cd;
 pl.face=ax>=pl.x?1:-1;pl.faceT=.4;   // look at the target only for the swing, then turn back to where you are walking
 execSkill(c,ax,ay,1);
 if(c.echo||(PS.my.echo&&c.tags.has('attack')))later(.35,()=>{if(!pl.dead)execSkill(c,ax,ay,c.echo&&PS.my.echo?.5:(PS.my.echo&&!c.echo?.5:.8),true)});
 return true;
}
function runSpin(dt){
 const pl=G.pl,sp=pl.spin,c=sp.c,tick=c.sk.tick/Math.max(.6,c.rate/Math.max(.5,weaponOf().aps));
 sp.acc+=dt;sp.ang+=dt*14;pl.at=.12;pl.atd=.12;pl.face=Math.sin(sp.ang)>0?1:-1;pl.faceT=.12;pl.act=.05;
 if(Math.random()<.9){const a=sp.ang+Math.random()*2;emit(pl.x+Math.cos(a)*c.radius*.9,.5,pl.y+Math.sin(a)*c.radius*.9,Math.cos(a+1.6)*4,0,Math.sin(a+1.6)*4,.25,.3,c.sk.col,0,.8)}
 if(sp.acc>=tick){sp.acc-=tick;const cost=c.cost*c.sk.tick;
  if(PS.f.blood){if(pl.hp<=cost+1){pl.spin=null;return}pl.hp-=cost}else{if(pl.mp<cost){pl.spin=null;return}pl.mp-=cost}
  decal('ring',pl.x,pl.y,c.radius,c.sk.col,.22,{grow:1.05});sfx('spin_tick',pl.x,pl.y);
  for(const e of enemiesIn(pl.x,pl.y,c.radius)){hitEnemy(e,c,1);if(PS.my.gravity)pull(e,pl.x,pl.y,.5)}
  if(PS.my.bladestorm){sp.bs=(sp.bs||0)+tick;if(sp.bs>.6){sp.bs=0;ringBlades(pl.x,pl.y,c)}}
  GL.shake=Math.max(GL.shake,.06);}
}
function ringBlades(x,y,c){const n=12;for(let k=0;k<n;k++){const a=k/n*TAU;spawnProj({x,y,vx:Math.cos(a)*11,vy:Math.sin(a)*11,c,mult:.6,pierce:2,chain:0,life:.7,kind:'blade',col:'#c9d8ff',r:.35})}}
function pull(e,x,y,d){const a=Math.atan2(y-e.y,x-e.x);if(!e.isBoss)moveEnt(e,Math.cos(a)*d,Math.sin(a)*d)}
function runOrbit(dt){
 const pl=G.pl,o=pl.orbit,c=o.c;o.t-=dt;o.ang+=dt*5;if(o.t<=0){pl.orbit=null;return}
 const R=c.radius*.8+.5;
 for(let k=0;k<o.n;k++){const a=o.ang+k/o.n*TAU,bx=pl.x+Math.cos(a)*R,by=pl.y+Math.sin(a)*R;emit(bx,.5,by,0,0,0,.18,.5,'#dfe8ff',0,.9);if(Math.random()<.3)emit(bx,.5,by,0,0,0,.4,.25,'#8aa8ff',0,.5)}
 o.cool=o.cool||{};
 for(const e of G.enemies){if(e.dead||e.inv)continue;const d=dist(pl.x,pl.y,e.x,e.y);if(Math.abs(d-R)<.9+e.r&&(o.cool[e.id]||0)<G.time){o.cool[e.id]=G.time+.35;hitEnemy(e,c,1)}}
}
/* ---- skill execution ---- */
function aimDir(ax,ay){return Math.atan2(ay-G.pl.y,ax-G.pl.x)}
function execSkill(c,ax,ay,mult,echo){
 const pl=G.pl,sk=c.sk,dir=aimDir(ax,ay),k=sk.kind;
 const tgt=()=>{const d=Math.min(dist(pl.x,pl.y,ax,ay),c.range||sk.range||12);return[pl.x+Math.cos(dir)*d,pl.y+Math.sin(dir)*d]};
 if(k==='arc'){
  const rng=c.range+.15;decal('slash',pl.x,pl.y,rng+.2,sk.col,.22,{rot:-dir,grow:1.08});
  for(const e of G.enemies){if(e.dead||e.inv)continue;const d=dist(pl.x,pl.y,e.x,e.y);if(d>rng+e.r)continue;let da=Math.abs(Math.atan2(e.y-pl.y,e.x-pl.x)-dir);da=Math.min(da,TAU-da);if(da<=c.sk.arc/2||d<.9)hitEnemy(e,c,mult)}
  if(PS.my.gravity)for(const e of enemiesIn(pl.x+Math.cos(dir)*c.range*.6,pl.y+Math.sin(dir)*c.range*.6,c.range*.9))pull(e,pl.x,pl.y,.3);
 }else if(k==='slam'){const[tx,ty]=[pl.x+Math.cos(dir)*Math.min(2.0,dist(pl.x,pl.y,ax,ay)),pl.y+Math.sin(dir)*Math.min(2.0,dist(pl.x,pl.y,ax,ay))];slamAt(tx,ty,c,mult);
  if(PS.f.seismic)later(.5,()=>slamAt(tx+Math.cos(dir)*1.8,ty+Math.sin(dir)*1.8,c,.6,true,1.3))}
 else if(k==='wave'){spawnProj({x:pl.x,y:pl.y,vx:Math.cos(dir)*11,vy:Math.sin(dir)*11,c,mult,pierce:99,chain:0,life:.85,kind:'wave',col:sk.col,r:c.radius});
  if(PS.f.seismic)later(.45,()=>spawnProj({x:pl.x,y:pl.y,vx:Math.cos(dir)*11,vy:Math.sin(dir)*11,c,mult:mult*.6,pierce:99,chain:0,life:.85,kind:'wave',col:sk.col,r:c.radius}))}
 else if(k==='leap'){const[tx,ty]=tgt(),d=dist(pl.x,pl.y,tx,ty);let fx=tx,fy=ty;for(let it=0;it<45&&(blockedAt(fx,fy,pl.r)||!los(pl.x,pl.y,fx,fy))&&dist(pl.x,pl.y,fx,fy)>.4;it++){fx-=Math.cos(dir)*.3;fy-=Math.sin(dir)*.3}if(blockedAt(fx,fy,pl.r)){fx=pl.x;fy=pl.y}pl.leap={sx:pl.x,sy:pl.y,tx:fx,ty:fy,t:.28,d:.28,c}}
 else if(k==='proj'){const n=Math.max(1,c.proj),sp=sk.spread||.2;
  for(let j=0;j<n;j++){const a=dir+(j-(n-1)/2)*sp*(n>1?Math.min(1.6,2.4/Math.sqrt(n)):0);spawnProj({x:pl.x,y:pl.y,vx:Math.cos(a)*sk.speed,vy:Math.sin(a)*sk.speed,c,mult,pierce:c.pierce,chain:c.chain,life:1.3,kind:'arrow',col:sk.col,r:.2,hydra:!!PS.my.hydra})}}
 else if(k==='rain'){const[tx,ty]=tgt();decal('ring',tx,ty,c.radius,sk.col,1.9,{a0:.6,fade:'pulse'});
  for(let w=0;w<sk.waves;w++)later(.25+w*.3,()=>{for(let a=0;a<4;a++){const ang=Math.random()*TAU,rr=Math.random()*c.radius,px=tx+Math.cos(ang)*rr,py=ty+Math.sin(ang)*rr;emit(px,5,py,0,-14,0,.35,.3,'#e8ffc0',0,.9);later(.3,()=>{burst(px,.2,py,5,'#c8ffa0',2,.3,.25);sfx('arrow_land',px,py);for(const e of enemiesIn(px,py,1.05))hitEnemy(e,c,mult)})}})}
 else if(k==='ball'){const n=Math.max(1,c.proj),sp=.28;for(let j=0;j<n;j++){const a=dir+(j-(n-1)/2)*sp;spawnProj({x:pl.x,y:pl.y,vx:Math.cos(a)*sk.speed,vy:Math.sin(a)*sk.speed,c,mult,pierce:0,chain:0,life:1.4,kind:'ball',col:sk.col,r:.3})}}
 else if(k==='nova')novaAt(pl.x,pl.y,c,mult);
 else if(k==='chain'){const first=nearestEnemy(ax,ay,5)||nearestEnemy(pl.x,pl.y,c.range);if(!first){decal('glow',pl.x+Math.cos(dir)*1.5,pl.y+Math.sin(dir)*1.5,.6,sk.col,.15);return}
  const seen=new Set();let cur=first,px=pl.x,py=pl.y;
  for(let j=0;j<=c.chain&&cur;j++){seen.add(cur);zap(px,py,cur.x,cur.y,sk.col);hitEnemy(cur,c,mult*(j?.9:1));px=cur.x;py=cur.y;cur=nearestEnemy(px,py,6.5,e=>!seen.has(e))}}
 else if(k==='meteor'){const[tx,ty]=tgt();meteorAt(tx,ty,c,mult,sk.ct||.7)}
 else if(k==='summon')summon(c);
 else if(k==='cloud'){const[tx,ty]=tgt();G.zones.push({type:'cloud',x:tx,y:ty,r:c.radius,t:c.dur,acc:0,c,mult,dec:decal('cloud',tx,ty,c.radius,sk.col,c.dur,{a0:.7,spin:.5,fade:'pulse',normal:0})})}
 else if(k==='orbit'){G.pl.orbit={c,t:c.dur,n:sk.blades+Math.max(0,c.proj),ang:0}}
 else if(k==='cry'){P.buffs.cry={t:c.dur};recalc();decal('ring',pl.x,pl.y,5,sk.col,.7,{grow:2});burst(pl.x,.6,pl.y,30,sk.col,4,.7,.3,0)}
 else if(k==='totem'){const[tx,ty]=tgt();const sp=propSprite('totem'),vis=SprObj(sp,1.2);vis.holder.position.set(tx,gH(tx,ty),ty);
  G.zones.push({type:'totem',x:tx,y:ty,t:c.dur,acc:0,c,mult,vis,r:9})}
 else if(k==='detonate'){const[tx,ty]=tgt();let n=0;for(const cp of G.corpses){if(cp.used||dist(cp.x,cp.y,tx,ty)>c.radius+1)continue;cp.used=true;cp.t=0;n++;
   const val=cp.maxhp*.3*(1+((PS.incDmg||0)+(PS.incFire||0)+(PS.incSpell||0))/100)*c.more*(1+.05*(c.L-1));
   decal('glow',cp.x,cp.y,2,'#ff8a3a',.35);burst(cp.x,.4,cp.y,18,'#ff8a3a',4,.5,.35);
   for(const e of enemiesIn(cp.x,cp.y,2.1))hitEnemyDmg(e,{phys:0,fire:val,cold:0,light:0,pois:0},c,false)}
  if(!n)ftext(pl.x,pl.y,'No corpses','#ff9a9a',13)}
}
function novaAt(x,y,c,mult){
 const sk=c.sk;decal('ring',x,y,c.radius*.4,sk.col,.5,{grow:2.5});decal('glow',x,y,c.radius,sk.col,.35,{a0:.5});burst(x,.5,y,40,sk.col,c.radius*1.6,.5,.3,0);
 for(const e of enemiesIn(x,y,c.radius))hitEnemy(e,c,mult);GL.shake=Math.max(GL.shake,.12);
}
/* ---- Cast on Chill / Ignite / Shock / Poison / Bleed ---- */
/* Called whenever an enemy is chilled, ignited, shocked, poisoned or made to bleed, by anything: any of your skills, totems,
   minions, ground effects, or ailments spreading from a dying enemy.  Every skill that carries the matching gem is cast at that enemy,
   whichever skill caused the ailment.  A triggered cast may set off the *other* Cast-on skills, but never the skill that triggered it
   (nor the same skill twice in a chain), so nothing can loop. */
function trigAil(kind,e,src){
 if(!G.calc||!e)return;
 const pl=G.pl;if(!pl||pl.dead||G.dead)return;
 const chain=(src&&src.trigChain)||[];if(chain.length>=3)return;
 const tt=G.trigT||(G.trigT=[0,0,0,0,0]),tm=G.trigMsgT||(G.trigMsgT=[0,0,0,0,0]);
 for(let i=0;i<5;i++){
  const c=G.calc[i],s=P.slots[i];if(!c||!s||!s.id||!c.cot||!c.cot[kind]||chain.includes(i)||tt[i]>G.time||!skillUsable(s.id))continue;
  const cost=c.cost*COT_COST;
  if(PS.f.blood?pl.hp<=cost+1:pl.mp<cost)continue;
  tt[i]=G.time+COT_ICD;
  if(PS.f.blood)pl.hp-=cost;else pl.mp-=cost;
  const tc=Object.create(c);tc.trig=true;tc.trigChain=chain.concat(i);   // everything this cast spawns carries these, so it can never trigger itself
  const a=COT[kind];
  decal('ring',pl.x,pl.y,1.1,a.col,.3,{grow:1.8});sfx('cot',pl.x,pl.y,{k:kind});
  if(G.time-tm[i]>.8){tm[i]=G.time;ftext(pl.x,pl.y-.3*i,'Cast on '+a.n+': '+c.sk.n,a.col,12)}
  later(.06,()=>{if(!G.pl.dead&&!G.dead)execTrig(tc,e)});
 }
}
/* area skills that normally burst around you are centred on the afflicted enemy instead */
function execTrig(c,e){
 const sk=c.sk,k=sk.kind;
 if(k==='nova')novaAt(e.x,e.y,c,1);
 else if(k==='slam')slamAt(e.x,e.y,c,1);
 else if(k==='arc'){const R=c.range+.15;decal('slash',e.x,e.y,R+.2,sk.col,.22,{rot:-Math.random()*TAU,grow:1.08});decal('ring',e.x,e.y,R,sk.col,.2,{grow:1.1});for(const t of enemiesIn(e.x,e.y,R))hitEnemy(t,c,1)}
 else execSkill(c,e.x,e.y,1);
}
function zap(x0,y0,x1,y1,col){
 const n=Math.max(3,Math.floor(dist(x0,y0,x1,y1)*3));let px=x0,py=y0;
 for(let i=1;i<=n;i++){const t=i/n,x=lerp(x0,x1,t)+(Math.random()-.5)*.35*(i<n?1:0),y=lerp(y0,y1,t)+(Math.random()-.5)*.35*(i<n?1:0);
  for(let s=0;s<3;s++)emit(lerp(px,x,s/3),.7,lerp(py,y,s/3),0,0,0,.2,.28,col,0,1);px=x;py=y}
 decal('glow',x1,y1,.9,col,.2);
}
function slamAt(x,y,c,mult,after,rscale){
 const R=c.radius*(rscale||1);decal('ring',x,y,R*.5,c.sk.col,.35,{grow:2});decal('glow',x,y,R,c.sk.col,.3,{a0:.7});burst(x,.2,y,26,'#d9b27a',R*1.4,.55,.3,8);
 GL.shake=Math.max(GL.shake,after?.12:.22);
 for(const e of enemiesIn(x,y,R)){hitEnemy(e,c,mult);if(PS.my.gravity)pull(e,x,y,.6)}
}
function meteorAt(x,y,c,mult,delay){
 decal('tele',x,y,c.radius,'#ff7a2a',delay,{normal:1,a0:.45,fade:'in'});
 later(delay*.75,()=>emit(x,10,y,0,-30,0,.2,1.6,'#ff7a2a',0,1));
 later(delay,()=>{decal('ring',x,y,c.radius*.5,'#ff9a4a',.4,{grow:2.2});decal('glow',x,y,c.radius*1.1,'#ff7a2a',.4);burst(x,.3,y,50,'#ff8a3a',c.radius*2,.8,.45,5);GL.shake=Math.max(GL.shake,.3);
  for(const e of enemiesIn(x,y,c.radius))hitEnemy(e,c,mult)});
}
/* ---- projectiles ---- */
function spawnProj(p){
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:fxTex('glow'),color:p.col,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));
 const sz=p.kind==='wave'?0:p.kind==='ball'?1.1:p.kind==='blade'?.7:.7;s.scale.set(sz,sz,1);s.position.set(p.x,.7+gH(p.x,p.y),p.y);GL.ents.add(s);
 p.spr=s;p.hit=new Set();p.t=0;G.projs.push(p);return p;
}
function updateProjs(dt){
 for(let i=G.projs.length-1;i>=0;i--){const p=G.projs[i];p.t+=dt;p.life-=dt;
  const sx=p.x,sy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;p.spr.position.set(p.x,.7+gH(p.x,p.y),p.y);
  if(p.kind!=='wave'&&Math.random()<.8)emit(p.x,.7,p.y,0,0,0,.28,p.kind==='ball'?.5:.3,p.col,0,.8);
  if(p.kind==='wave'){if(Math.random()<.7)emit(p.x+(Math.random()-.5)*p.r,.2,p.y+(Math.random()-.5)*p.r,0,1.5,0,.5,.4,'#c8a070',3,.8);if(Math.random()<.3)decal('disc',p.x,p.y,p.r*.7,'#d9a15a',.3,{a0:.4})}
  let dead=p.life<=0||solid(p.x,p.y);
  if(!dead){for(const e of G.enemies){if(e.dead||e.inv||p.hit.has(e))continue;if(dist(p.x,p.y,e.x,e.y)<e.r+p.r+.2){
    p.hit.add(e);
    if(p.kind==='ball'){explode(p);dead=true;break}
    hitEnemy(e,p.c,p.mult);
    if(p.hydra&&!p.split){p.split=1;for(const s of[-1,1]){const a=Math.atan2(p.vy,p.vx)+s*.5;spawnProj({x:p.x,y:p.y,vx:Math.cos(a)*14,vy:Math.sin(a)*14,c:p.c,mult:p.mult*.5,pierce:0,chain:0,life:.7,kind:'arrow',col:p.col,r:.2})}}
    if(p.chain>0){const n=nearestEnemy(p.x,p.y,7,x=>!p.hit.has(x));if(n){p.chain--;const a=Math.atan2(n.y-p.y,n.x-p.x),sp=Math.hypot(p.vx,p.vy);p.vx=Math.cos(a)*sp;p.vy=Math.sin(a)*sp;continue}}
    if(p.pierce>0)p.pierce--;else{dead=true;break}}}}
  if(dead){if(p.kind==='ball'&&!p.exploded)explode(p);else if(p.kind!=='wave')burst(p.x,.5,p.y,6,p.col,2,.3,.25,0);G.projs.splice(i,1);GL.ents.remove(p.spr);p.spr.material.dispose()}
 }
 for(let i=G.eprojs.length-1;i>=0;i--){const p=G.eprojs[i];p.t+=dt;p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.spr.position.set(p.x,.7+gH(p.x,p.y),p.y);
  if(Math.random()<.6)emit(p.x,.7,p.y,0,0,0,.25,.3,p.col,0,.8);
  let dead=p.life<=0||solid(p.x,p.y);
  const pl=G.pl;if(!dead&&!pl.dead&&dist(p.x,p.y,pl.x,pl.y)<pl.r+p.r){hurtPlayer(p.dmg,p.el,p.src,{ail:p.ail});dead=true}
  if(dead){burst(p.x,.5,p.y,5,p.col,2,.3,.25,0);G.eprojs.splice(i,1);GL.ents.remove(p.spr);p.spr.material.dispose()}}
}
function explode(p){
 p.exploded=true;const c=p.c;decal('ring',p.x,p.y,c.radius*.5,p.col,.3,{grow:2});decal('glow',p.x,p.y,c.radius,p.col,.3,{a0:.8});burst(p.x,.5,p.y,24,p.col,c.radius*1.6,.5,.35,3);GL.shake=Math.max(GL.shake,.1);
 for(const e of enemiesIn(p.x,p.y,c.radius))hitEnemy(e,c,p.mult);
}
function updateZones(dt){
 for(let i=G.zones.length-1;i>=0;i--){const z=G.zones[i];z.t-=dt;z.acc+=dt;
  if(z.type==='cloud'){if(z.acc>=.5){z.acc=0;const _in=enemiesIn(z.x,z.y,z.r);for(const e of _in){hitEnemy(e,z.c,z.mult,{cloud:1})}if(_in.length)sfx('cloud_tick',z.x,z.y);if(Math.random()<.8)emit(z.x+(Math.random()-.5)*z.r,.2,z.y+(Math.random()-.5)*z.r,0,.8,0,1,.5,z.c.sk.col,0,.5)}}
  else if(z.type==='totem'){if(z.acc>=z.c.sk.rate/(1+(PS.castSpeed||0)/200)){const e=nearestEnemy(z.x,z.y,z.r);if(e){z.acc=0;const a=Math.atan2(e.y-z.y,e.x-z.x);spawnProj({x:z.x,y:z.y,vx:Math.cos(a)*13,vy:Math.sin(a)*13,c:z.c,mult:z.mult,pierce:0,chain:0,life:1.2,kind:'ball',col:'#ff8a3a',r:.3})}else z.acc=z.c.sk.rate}}
  else if(z.type==='pool'){if(z.acc>=.4){z.acc=0;const pl=G.pl;if(dist(pl.x,pl.y,z.x,z.y)<z.r)hurtPlayer(z.dmg,'pois',null,{noBlock:1})}}
  if(z.t<=0){if(z.vis)freeSpr(z.vis);if(z.dec)z.dec.dead=true;G.zones.splice(i,1)}}
}
/* ---- minions ---- */
function summon(c){
 const t=MIN[c.sk.mk],pl=G.pl;let have=G.minions.filter(m=>m.mk===c.sk.mk&&!m.dead);
 const max=c.minionMax;let n=c.minionN;
 while(have.length+n>max&&have.length>0&&n>0){if(have.length<max){n=max-have.length;break}have.shift().hp=0;have=have.filter(m=>m.hp>0)}
 n=Math.min(n,Math.max(1,max));
 const L=P.lvl,gm=1+.09*(c.L-1);
 for(let i=0;i<n;i++){
  const a=Math.random()*TAU,x=pl.x+Math.cos(a)*1.4,y=pl.y+Math.sin(a)*1.4;
  const hp=t.hp*(1+.2*(L-1))*gm*(1+(PS.minionLife||0)/100)*c.minionLife*(PS.minionLifeMul||1);
  const dmg=t.dmg*(1+.14*(L-1))*gm*(1+((PS.incMinion||0)+(PS.incDmg||0)*.5)/100)*c.minionMore*PS.soulMore;
  const m={id:uid(),mk:c.sk.mk,x:walkable(G.f,x,y)?x:pl.x,y:walkable(G.f,x,y)?y:pl.y,r:t.mk==='golem'?.5:.32,hp,maxhp:hp,dmg,spd:t.spd*(1+(PS.minionSpeed||0)/100)*c.minionSpd,rng:t.rng,rate:t.rate*c.minionSpd,atkT:0,t:0,at:0,atd:.3,face:1,ranged:t.ranged,moving:false,hurtT:0,fly:0,leech:c.leech};
  m.vis=SprObj(minionSprite(c.sk.mk),c.sk.mk==='golem'?1.35:1);if(c.sk.mk==='hunter')m.vis.mat.opacity=.8;
  G.minions.push(m);burst(m.x,.5,m.y,12,t.col,2,.5,.3,0);decal('ring',m.x,m.y,.8,t.col,.4,{grow:1.6});
 }
}
function updateMinions(dt){
 const pl=G.pl;
 for(let i=G.minions.length-1;i>=0;i--){const m=G.minions[i];
  if(m.hp<=0){if(PS.f.harvest){const v=m.maxhp*.4;decal('glow',m.x,m.y,2.2,'#ff8a3a',.3);burst(m.x,.4,m.y,16,'#ff8a3a',4,.5,.3);for(const e of enemiesIn(m.x,m.y,2.2))hitEnemyDmg(e,{phys:0,fire:v,cold:0,light:0,pois:0},{ail:{},sk:{},cull:0,pen:0,tags:new Set(),leech:0},false)}
   burst(m.x,.4,m.y,10,'#cfc8b0',2.5,.5,.3);freeSpr(m.vis);G.minions.splice(i,1);continue}
  m.t+=dt;m.atkT-=dt;m.at-=dt;m.hurtT-=dt;
  const tgt=nearestEnemy(m.x,m.y,9,e=>dist(e.x,e.y,pl.x,pl.y)<14);
  let mx=0,my=0;const dp=dist(m.x,m.y,pl.x,pl.y);
  if(dp>26){m.x=pl.x;m.y=pl.y}
  if(tgt){const d=dist(m.x,m.y,tgt.x,tgt.y)-tgt.r,want=m.ranged?7:m.rng;
   m.face=tgt.x>=m.x?1:-1;
   if(d>want){const a=Math.atan2(tgt.y-m.y,tgt.x-m.x);mx=Math.cos(a);my=Math.sin(a)}
   else if(m.ranged&&d<3){const a=Math.atan2(tgt.y-m.y,tgt.x-m.x);mx=-Math.cos(a);my=-Math.sin(a)}
   if(d<=want+.2&&m.atkT<=0){m.atkT=1/m.rate;m.at=.28;m.atd=.28;
    if(m.ranged){const a=Math.atan2(tgt.y-m.y,tgt.x-m.x),s=new THREE.Sprite(new THREE.SpriteMaterial({map:fxTex('glow'),color:'#9fd6ff',blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));s.scale.set(.5,.5,1);GL.ents.add(s);
     G.projs.push({x:m.x,y:m.y,vx:Math.cos(a)*15,vy:Math.sin(a)*15,spr:s,life:1,hit:new Set(),t:0,pierce:0,chain:0,mult:1,kind:'arrow',col:'#9fd6ff',r:.2,c:minionC(m)})}
    else later(.12,()=>{if(!tgt.dead&&dist(m.x,m.y,tgt.x,tgt.y)<m.rng+tgt.r+.8)hitEnemy(tgt,minionC(m),1)})}}
  else if(dp>3.2){const a=Math.atan2(pl.y-m.y,pl.x-m.x);mx=Math.cos(a);my=Math.sin(a);m.face=mx>=0?1:-1}
  m.moving=!!(mx||my);const sp=m.spd*(dp>8?1.5:1);
  // push apart
  for(const o of G.minions){if(o===m)continue;const d=dist(m.x,m.y,o.x,o.y);if(d<.5&&d>.001){mx+=(m.x-o.x)/d*.5;my+=(m.y-o.y)/d*.5}}
  moveEnt(m,mx*sp*dt,my*sp*dt);
  m.vis.setFlip(m.face);m.vis.setFrame(animFrame(m));
 }
}
function minionC(m){
 const d=m.dmg;return{id:'minion',sk:{kind:'minion',name:'Minion'},tags:new Set(['minion','attack']),dmg:{phys:[d*.85,d*1.15],fire:[0,0],cold:[0,0],light:[0,0],pois:[0,0]},critCh:.05,critMul:1.5,ail:{ignite:0,poison:0,bleed:(PS.bleedCh||0)*.5,chill:0,shock:0,stun:0},pen:0,leech:m.leech||0,cull:0,dotInc:1,isMinion:true,more:1,noAil:false};
}
function damageMinion(m,d){
 if(PS.my.legion&&G.minions.length>=4)d*=.5;m.hp-=d;m.hurtT=.12;
}
