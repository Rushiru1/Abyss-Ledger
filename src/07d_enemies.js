'use strict';
/* ===== damage resolution, enemies, bosses, loot ===== */
function pickEnemyAt(x,y){let b=null,bd=1e9;for(const e of G.enemies){if(e.dead||e.inv)continue;const d=dist(x,y,e.x,e.y);if(d<e.r+.75&&d<bd){bd=d;b=e}}return b}
const SYN=()=>({id:'syn',sk:{kind:'syn'},tags:new Set(),ail:{ignite:0,poison:0,bleed:0,chill:0,shock:0,stun:0},pen:0,leech:0,cull:0,dotInc:1,noAil:true,critCh:0,critMul:1.5});
function hitEnemy(e,c,mult,opts){
 const crit=Math.random()<c.critCh,d={};
 for(const t of ELS){const r=c.dmg[t];d[t]=(!r||(r[0]===0&&r[1]===0))?0:lerp(r[0],r[1],Math.random())*mult*(crit?c.critMul:1)}
 return hitEnemyDmg(e,d,c,crit,opts);
}
function hitEnemyDmg(e,d,c,crit,opts){
 opts=opts||{};if(e.dead||e.inv)return 0;
 const S=PS,pl=G.pl;let total=0,dom='phys',dv=0,post={};
 for(const t of ELS){let v=d[t]||0;if(!v)continue;
  let res=(e.res[t]||0);if(t==='phys')res+=e.arm;else res-=(c.pen||0)/100;res=clamp(res,-1,e.isBoss?.4:.9);v*=1-res;
  if(e.ail.shock>0)v*=S.f.conduit?1.3:1.15;if(e.ail.chill>0&&S.f.abszero)v*=1.25;if(e.vuln>0)v*=1.2;
  post[t]=v;total+=v;if(v>dv){dv=v;dom=t}}
 if(total<=0)return 0;
 if(e.shield>0){const a=Math.min(e.shield,total);e.shield-=a;total-=a}
 e.hp-=total;e.hpShow=3.5;if(!opts.dot){e.hurtT=.09;e.aggro=true;e.flash=.08}
 if(!opts.cloud&&!opts.dot){const big=total>e.maxhp*.06||crit;ftext(e.x,e.y,(crit?'✦':'')+fmt(total),crit?'#ffe066':ECOL[dom],crit?21:big?17:14)}
 if(c.leech>0&&pl.hp>0&&!opts.dot)pl.hp=Math.min(PS.maxLife,pl.hp+Math.min(total*c.leech/100,PS.maxLife*.04));
 if(!opts.dot&&S.manaLeech)pl.mp=Math.min(PS.maxMana,pl.mp+total*S.manaLeech/100);
 // ailments
 const a=c.ail;
 if(a&&!c.noAil&&!opts.dot){
  const roll=k=>a[k]>0&&Math.random()*100<a[k];
  const got=[];
  if(post.fire&&roll('ignite')){const dps=post.fire*.45*c.dotInc;if(!e.ail.ignite||e.ail.ignite.dps<dps)e.ail.ignite={t:S.f.wildfire?6:4,dps};got.push('ignite')}
  const pp=(post.phys||0)+(post.pois||0);
  if(pp>0&&roll('poison')){const st=e.ail.poison;st.push({t:3,dps:pp*.33*c.dotInc});if(st.length>14)st.shift();got.push('poison')}
  if(post.phys&&roll('bleed')){const dps=post.phys*.42*c.dotInc;if(!e.ail.bleed||e.ail.bleed.dps<dps)e.ail.bleed={t:5,dps};got.push('bleed')}
  if(roll('chill')||(post.cold&&roll('chill'))){e.ail.chill=Math.max(e.ail.chill||0,2.2);got.push('chill')}
  if(roll('shock')){e.ail.shock=Math.max(e.ail.shock||0,4);got.push('shock')}
  if(a.stun>0&&Math.random()*100<a.stun)e.stunT=Math.max(e.stunT||0,e.isBoss?.1:e.rar?.35:.6);
  if(S.f.abszero&&e.ail.chill>0&&Math.random()<.12&&!e.isBoss){e.stunT=1.2;e.frozen=1.2;burst(e.x,.6,e.y,10,'#bfeaff',2,.5,.3,0)}
  if(got.length)for(const k of got)trigAil(k,e,c);
 }
 if(!opts.dot&&!c.isMinion&&c.sk&&c.sk.kind!=='syn'){
  if(S.my.stormcall){pl.hitN++;if(pl.hitN>=6){pl.hitN=0;const v=total*2.5;for(const t of enemiesIn(e.x,e.y,6).slice(0,4)){zap(t.x,t.y-5,t.x,t.y,'#ffe94a');hitEnemyDmg(t,{light:v,phys:0,fire:0,cold:0,pois:0},SYN(),false,{noText:1})}}}
  if(S.my.timewarp&&Math.random()<.08){for(const t of enemiesIn(pl.x,pl.y,8))t.slowT=3;decal('ring',pl.x,pl.y,8,'#c8a8ff',.6,{grow:1.2});toast('Time fractures…','#c8a8ff')}
 }
 if(e.mods.includes('thorned')&&!opts.dot&&!c.isMinion&&dist(pl.x,pl.y,e.x,e.y)<4)hurtPlayer(e.dmg*.18,'phys',null,{noBlock:1,noDodge:1});
 if(e.hp<=0||(c.cull&&e.hp<e.maxhp*c.cull&&!e.isBoss)){e.hp=0;killEnemy(e,c)}
 return total;
}
function dotTick(e,dt){
 const A=e.ail;let dps=0,col='#ff9a4a';
 if(A.ignite){dps+=A.ignite.dps;A.ignite.t-=dt;if(A.ignite.t<=0)A.ignite=null;if(Math.random()<.5)emit(e.x+(Math.random()-.5)*.4,.5+Math.random()*.6,e.y,0,1.2,0,.5,.3,'#ff7a2a',-1,.9)}
 if(A.bleed){dps+=A.bleed.dps;A.bleed.t-=dt;if(A.bleed.t<=0)A.bleed=null;if(Math.random()<.3)emit(e.x,.5,e.y,(Math.random()-.5),1,(Math.random()-.5),.5,.25,'#d82a3a',8,.9)}
 if(A.poison.length){for(let i=A.poison.length-1;i>=0;i--){const s=A.poison[i];dps+=s.dps;s.t-=dt;if(s.t<=0)A.poison.splice(i,1)}if(Math.random()<.4)emit(e.x+(Math.random()-.5)*.4,.4+Math.random()*.5,e.y,0,.8,0,.6,.28,'#8aff4a',0,.8)}
 if(A.chill>0){A.chill-=dt;if(Math.random()<.2)emit(e.x,.5,e.y,0,.5,0,.5,.25,'#bfeaff',0,.8)}
 if(A.shock>0)A.shock-=dt;
 if(dps>0){e.dotAcc=(e.dotAcc||0)+dps*dt;let hd=dps*dt;if(e.shield>0){const a=Math.min(e.shield,hd);e.shield-=a;hd-=a}e.hp-=hd;e.hpShow=3;e.dotT=(e.dotT||0)+dt;
  if(e.dotT>.6){e.dotT=0;ftext(e.x,e.y,fmt(e.dotAcc),A.poison.length?'#9bff6a':A.ignite?'#ff9a4a':'#ff6a7a',13);e.dotAcc=0}
  if(e.hp<=0){e.hp=0;killEnemy(e,null)}}
}
/* ---- enemies ---- */
function spawnEnemy(def,x,y,rar,d,opt){
 opt=opt||{};const sc=[1,1.15,1.35][rar]*(opt.scale||1);
 const hp=34*def.hp*hpScale(d)*[1,2.4,5.5][rar]*(opt.hpMul||1);
 const e={id:uid(),def,name:opt.name||def.n,x,y,r:def.r*sc,hp,maxhp:hp,dmg:8.4*def.dmg*dmgScale(d)*[1,1.2,1.45][rar]*(opt.dmgMul||1),spd:def.spd*(1+rar*.04),ai:def.ai,rar,mods:[],state:'idle',t:Math.random()*3,atkT:1+Math.random(),at:0,atd:.4,face:1,hurtT:0,cast:def.ai==='ranged'&&def.x.wp!=='bow',ail:{poison:[]},res:{...(def.x.res||{})},arm:def.x.arm||0,fly:def.x.fly||0,shield:0,moving:false,aggro:false,el:def.x.el||'phys',hpShow:0,d,xp:10*def.hp*(1+.15*(d-1))*[1,3.2,9][rar]*(opt.xpMul||1),stunT:0,slowT:0,isBoss:!!opt.boss,cd2:2+Math.random()*3};
 let nm=opt.mods;if(!nm){const n=rar===1?ri(1,2):rar===2?ri(3,4):0;nm=shuffle(MODKEYS.slice()).slice(0,n)}
 e.mods=nm;
 if(nm.includes('hasted'))e.spd*=1.35;if(nm.includes('fortified')){e.hp*=1.8;e.maxhp*=1.8}if(nm.includes('frenzied')){e.dmg*=1.3}if(nm.includes('shielded'))e.shield=e.maxhp*(opt.boss?.16:.5);
 e.vis=SprObj(enemySprite(def),sc*(opt.big||1));
 if(def.shape==='ghost')e.vis.mat.opacity=.82;
 if(rar||opt.boss){const col=opt.boss?'#ff3a3a':rar===2?'#ffd24a':'#5a9aff';e.aura=decal('ring',x,y,e.r*2.2+.4,col,9999,{a0:.8,fade:'pulse',follow:e,normal:0})}
 G.enemies.push(e);return e;
}
function enemyShot(e,ang,dmg,el,sp,col,life){
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:fxTex('glow'),color:col||ECOL[el]||'#fff',blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));s.scale.set(.75,.75,1);GL.ents.add(s);
 G.eprojs.push({x:e.x,y:e.y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,spr:s,life:life||2.4,t:0,dmg,el,r:.22,col:col||ECOL[el]||'#fff',src:e,ail:null});
}
function tele(x,y,r,t,dmgMul,el,src){
 decal('tele',x,y,r,'#ff3a3a',t,{normal:1,a0:.5,fade:'in'});
 later(t,()=>{decal('ring',x,y,r*.6,'#ff6a4a',.3,{grow:1.6});burst(x,.3,y,14,'#ff8a5a',r*1.2,.4,.3);GL.shake=Math.max(GL.shake,.08);const pl=G.pl;if(!pl.dead&&dist(pl.x,pl.y,x,y)<r+pl.r)hurtPlayer(src.dmg*dmgMul,el||'phys',src,{noBlock:0})});
}
function aiMove(e,dt,tx,ty,sp,away){
 const pl=G.pl;let dx=tx-e.x,dy=ty-e.y;
 if(!away&&!los(e.x,e.y,tx,ty)){const fd=flowDir(e.x,e.y);if(fd){dx=fd[0];dy=fd[1]}}
 let l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;if(away){dx=-dx;dy=-dy}
 for(const o of G.enemies){if(o===e||o.dead)continue;const ox=e.x-o.x,oy=e.y-o.y;if(Math.abs(ox)>.8||Math.abs(oy)>.8)continue;const d=Math.hypot(ox,oy);if(d<(e.r+o.r)*.9&&d>.001){dx+=ox/d*.6;dy+=oy/d*.6}}
 l=Math.hypot(dx,dy)||1;moveEnt(e,dx/l*sp*dt,dy/l*sp*dt);e.moving=true;if(Math.abs(dx)>.1)e.face=dx>=0?1:-1;
}
function hitPlayerMelee(e,mul){const pl=G.pl;if(dist(e.x,e.y,pl.x,pl.y)<e.r+pl.r+.9)hurtPlayer(e.dmg*(mul||1),e.def.x.el&&e.ai==='melee'?e.def.x.el:'phys',e,{ail:e.mods})}
function updateEnemies(dt){
 const pl=G.pl;
 for(let i=G.enemies.length-1;i>=0;i--){const e=G.enemies[i];
  if(e.dead){e.deathT-=dt;e.vis.mat.opacity=Math.max(0,e.deathT*2);e.vis.mesh.rotation.z+=dt*2*e.face;e.vis.mesh.position.y-=dt*.4;if(e.deathT<=0){if(e.aura)e.aura.dead=true;freeSpr(e.vis);G.enemies.splice(i,1)}continue}
  e.t+=dt;e.atkT-=dt;e.at-=dt;e.hurtT-=dt;e.flash-=dt;e.moving=false;
  dotTick(e,dt);if(e.dead||e.hp<=0&&!e.dead){if(e.hp<=0&&!e.dead){e.hp=0;killEnemy(e,null)}continue}
  if(e.mods.includes('regen'))e.hp=Math.min(e.maxhp,e.hp+e.maxhp*(e.isBoss?.003:.02)*dt);   // a Guardian regenerates slowly: it must never out-heal a build
  if(e.mods.includes('shielded')&&e.shield<=0&&e.shieldT===undefined)e.shieldT=e.isBoss?14:8;
  if(e.shieldT!==undefined){e.shieldT-=dt;if(e.shieldT<=0){e.shield=e.maxhp*(e.isBoss?.1:.4);e.shieldT=undefined}}
  const tint=e.hurtT>0||e.flash>0?[1,.45,.45]:e.frozen>0?[.6,.8,1.2]:e.ail.chill>0?[.7,.85,1.1]:e.ail.poison.length?[.75,1.1,.7]:e.ail.ignite?[1.15,.8,.6]:[1,1,1];
  e.vis.mat.color.setRGB(tint[0],tint[1],tint[2]);
  if(e.frozen>0)e.frozen-=dt;
  if(e.stunT>0){e.stunT-=dt;e.vis.setFrame((e.vis.sp.anim||MANIM).hurt[0]);e.vis.setFlip(e.face);continue}
  const dp=dist(e.x,e.y,pl.x,pl.y);
  if(!e.aggro&&!pl.dead&&dp<(e.isBoss?12:10)&&(dp<5||los(e.x,e.y,pl.x,pl.y))){wake(e)}
  let speed=e.spd*(e.slowT>0?.4:1)*(e.ail.chill>0?.65:1);e.slowT-=dt;
  if(e.mods.includes('berserk')&&e.hp<e.maxhp*.4)speed*=1.5;
  if(e.aggro&&!pl.dead){
   // mod behaviours
   if(e.mods.includes('fireaura')&&dp<2.6&&(e.auraT=(e.auraT||0)-dt)<=0){e.auraT=.5;hurtPlayer(e.dmg*.22,'fire',e,{noBlock:1})}
   if(e.mods.includes('blinker')&&(e.blinkT=(e.blinkT||4+Math.random()*3)-dt)<=0&&dp>3){e.blinkT=5;const a=Math.random()*TAU,nx=pl.x+Math.cos(a)*2.5,ny=pl.y+Math.sin(a)*2.5;if(!blockedAt(nx,ny,e.r)){burst(e.x,.5,e.y,12,'#d89aff',2,.4,.3);e.x=nx;e.y=ny;burst(e.x,.5,e.y,12,'#d89aff',2,.4,.3)}}
   if(e.mods.includes('summoner')&&(e.sumT=(e.sumT===undefined?3:e.sumT)-dt)<=0){e.sumT=9;if(G.enemies.length<110)for(let k=0;k<2;k++)spawnEnemy(e.def,e.x+(Math.random()-.5)*2,e.y+(Math.random()-.5)*2,0,e.d,{hpMul:.35,scale:.8,xpMul:.2});toast(e.name+' summons help!','#c8a8ff')}
   if(e.isBoss){bossAI(e,dt,dp,speed);syncEnemyVis(e);continue}
   const ai=e.ai;
   if(ai==='melee'||ai==='swarm'){
    if(e.state==='wind'){e.stateT-=dt;if(e.stateT<=0){hitPlayerMelee(e,1);e.state='idle';e.atkT=(ai==='swarm'?.85:1.25)/(e.mods.includes('frenzied')?1.4:1)}}
    else{const reach=e.r+pl.r+.55;
     if(dp>reach){aiMove(e,dt,pl.x,pl.y,speed*(ai==='swarm'?1:1));if(ai==='swarm'&&Math.random()<.02)e.jit=(Math.random()-.5)}
     else if(e.atkT<=0){e.state='wind';e.stateT=.32;e.at=.32;e.atd=.32;e.face=pl.x>=e.x?1:-1}}}
   else if(ai==='ranged'){
    if(dp<3.8)aiMove(e,dt,pl.x,pl.y,speed,true);else if(dp>7.5||!los(e.x,e.y,pl.x,pl.y))aiMove(e,dt,pl.x,pl.y,speed);
    if(e.atkT<=0&&dp<10&&los(e.x,e.y,pl.x,pl.y)){e.atkT=1.9;e.at=.3;e.atd=.3;e.face=pl.x>=e.x?1:-1;const a=Math.atan2(pl.y-e.y,pl.x-e.x);later(.2,()=>{if(!e.dead)enemyShot(e,a,e.dmg*1.05,e.el,9.5)})}}
   else if(ai==='turret'){
    e.face=pl.x>=e.x?1:-1;if(e.atkT<=0&&dp<11&&los(e.x,e.y,pl.x,pl.y)){e.atkT=2.1;e.at=.4;e.atd=.4;const a=Math.atan2(pl.y-e.y,pl.x-e.x);later(.25,()=>{if(!e.dead)for(const s of[-.22,0,.22])enemyShot(e,a+s,e.dmg*.8,e.el,8)})}}
   else if(ai==='charger'){
    if(e.state==='dash'){e.stateT-=dt;moveEnt(e,e.dvx*dt,e.dvy*dt);e.moving=true;if(dist(e.x,e.y,pl.x,pl.y)<e.r+pl.r+.5&&!e.hitDash){e.hitDash=true;hurtPlayer(e.dmg*1.3,'phys',e)}if(e.stateT<=0){e.state='idle';e.atkT=2.4}}
    else if(e.state==='wind'){e.stateT-=dt;if(e.stateT<=0){e.state='dash';e.stateT=.45;e.hitDash=false;e.dvx=Math.cos(e.ang)*13;e.dvy=Math.sin(e.ang)*13}}
    else{const reach=e.r+pl.r+.55;
     if(dp>reach){aiMove(e,dt,pl.x,pl.y,speed)}
     else if(e.atkT<=0){e.state='melee';e.stateT=.3;e.at=.3;e.atd=.3;e.atkT=1.2;later(.3,()=>{if(!e.dead)hitPlayerMelee(e,1);e.state='idle'})}
     if(dp>3.5&&dp<9&&e.atkT<=0&&los(e.x,e.y,pl.x,pl.y)&&e.state==='idle'){e.state='wind';e.stateT=.55;e.ang=Math.atan2(pl.y-e.y,pl.x-e.x);e.at=.55;e.atd=.55;decal('bar',e.x+Math.cos(e.ang)*3.2,e.y+Math.sin(e.ang)*3.2,3.4,'#ff3a3a',.55,{normal:1,a0:.45,rz:.55,rot:-e.ang,fade:'in'})}}}
   else if(ai==='exploder'){
    if(e.state==='wind'){e.stateT-=dt;if(e.stateT<=0){e.state='idle';const x=e.x,y=e.y;decal('ring',x,y,1.4,'#ff8a3a',.3,{grow:2});burst(x,.4,y,24,'#ff8a3a',4,.5,.35);if(dist(x,y,pl.x,pl.y)<2.6)hurtPlayer(e.dmg*1.8,'fire',e);e.hp=0;killEnemy(e,null,true)}}
    else{if(dp>1.8)aiMove(e,dt,pl.x,pl.y,speed);else{e.state='wind';e.stateT=.8;decal('tele',e.x,e.y,2.6,'#ff6a2a',.8,{normal:1,a0:.5,fade:'in'})}}}
   if(e.mods.includes('vampiric')&&e.state==='idle'&&e.hp<e.maxhp&&dp<2)e.hp=Math.min(e.maxhp,e.hp+e.maxhp*.01*dt*10);
  }else if(!pl.dead&&e.ai!=='turret'&&!e.aggro){e.moving=false}
  syncEnemyVis(e);
 }
}
function syncEnemyVis(e){e.vis.setFlip(e.face);e.vis.setFrame(animFrame(e))}
function wake(e){
 e.aggro=true;
 for(const o of G.enemies)if(!o.aggro&&!o.dead&&dist(o.x,o.y,e.x,e.y)<7)o.aggro=true;
 if(e.isBoss&&!e.intro){e.intro=true;G.boss=e;showBoss(e)}
}
function hurtPlayer(raw,el,src,opts){
 opts=opts||{};const pl=G.pl,S=PS;if(pl.dead||pl.inv>0||raw<=0)return;
 if(!opts.noDodge&&Math.random()*100<S.dodgeT){ftext(pl.x,pl.y,'Dodge','#9fe6ff',13);sfx('dodge');return}
 if(!opts.noBlock&&Math.random()*100<S.blockT){ftext(pl.x,pl.y,'Block','#c8d0ff',13);sfx('block');pl.inv=.12;return}
 let d=raw;
 if(el==='phys'){const a=S.armorT;d*=1-clamp(a/(a+12*raw+60),0,.85)}else d*=1-clamp(S.res[el]||0,-100,75)/100;
 d*=S.dmgTaken*(P.buffs.curse?1.25:1)*(P.buffs.shrine&&P.buffs.shrine.k==='fury'?1.25:1);
 pl.hp-=d;pl.hurtT=.2;pl.lastHit=0;GL.flash=Math.min(.45,GL.flash+.15);GL.shake=Math.max(GL.shake,.12);
 ftext(pl.x,pl.y,'-'+fmt(d),'#ff6a6a',17);
 if(S.my.souls&&P.souls>0){P.souls=Math.floor(P.souls/2);recalc()}
 if(src&&!src.dead&&src.hp!==undefined&&(S.thorns||S.my.ironwill)){const t=(S.thorns||0)*(1+.1*P.lvl)+(S.my.ironwill?d*.3:0);if(t>0)hitEnemyDmg(src,{phys:S.my.ironwill?0:t,fire:S.my.ironwill?t:0,cold:0,light:0,pois:0},SYN(),false,{dot:1})}
 if(opts.ail&&Array.isArray(opts.ail)){for(const m of opts.ail){if(m==='frostbite'){P.buffs.slow={t:1.5}}else if(m==='toxic'&&Math.random()<.5){P.buffs.poisoned={t:3,dps:d*.2}}else if(m==='shocking'&&Math.random()<.3){P.buffs.curse={t:4}}}}
 if(P.buffs.poisoned&&!pl._pt){pl._pt=true}
}
function playerDie(){
 const pl=G.pl;
 if(PS.my.phoenix&&pl.phoenix){pl.phoenix=false;pl.hp=PS.maxLife*.6;pl.inv=2;decal('ring',pl.x,pl.y,3,'#ff8a3a',.6,{grow:3});burst(pl.x,.5,pl.y,60,'#ff8a3a',8,.9,.45,3);toast('Phoenix Rebirth!','#ff9a4a');
  const v=weaponAvg()*6*(1+P.lvl*.15);for(const e of enemiesIn(pl.x,pl.y,7))hitEnemyDmg(e,{fire:v,phys:0,cold:0,light:0,pois:0},SYN(),false);return}
 pl.dead=true;G.dead=true;pl.hp=0;onDeath();
}
/* ---- death of enemies ---- */
function missionEvent(type,key,n){
 let changed=false;
 for(const m of P.missions.active){if(m.done||m.type!==type||G.depth<m.minD||G.depth>m.maxD)continue;
  if(type==='hunt'&&m.kind!==key)continue;if(type==='resource'&&m.res!==key)continue;
  m.have=Math.min(m.need,m.have+n);changed=true;if(m.have>=m.need){m.done=true;toast('Mission objective complete — return to the Guild!','#5be38a')}}
 if(changed)updateQuest();
}
function killEnemy(e,c,silent){
 if(e.dead&&!silent)return;if(e.dead)return;
 e.dead=true;e.deathT=.5;e.hp=0;G.kills++;P.stats.kills++;const pl=G.pl,S=PS;
 xpGain(e.xp);
 gainFlasks(e.isBoss?25:e.rar===2?6:e.rar===1?3:1.3);
 if(S.lifeOnKill)pl.hp=Math.min(S.maxLife,pl.hp+S.lifeOnKill);if(S.manaOnKill)pl.mp=Math.min(S.maxMana,pl.mp+S.manaOnKill);
 if(S.my.souls){P.souls=Math.min(40,(P.souls||0)+1);recalc()}
 burst(e.x,.5,e.y,e.rar?30:14,e.def.x.el?ECOL[e.def.x.el]:'#ffe0c0',3,.6,.3,6);
 G.corpses.push({x:e.x,y:e.y,maxhp:e.maxhp,t:8});if(G.corpses.length>30)G.corpses.shift();
 dropLoot(e);missionEvent('hunt',e.def.key,1);
 if(e.mods.includes('explosive')){const x=e.x,y=e.y,s=e;tele(x,y,2.6,.7,1.6,'fire',s)}
 if(e.mods.includes('splitting')&&!e.isBoss){for(let k=0;k<2;k++)spawnEnemy(e.def,e.x+(Math.random()-.5)*1.2,e.y+(Math.random()-.5)*1.2,0,e.d,{hpMul:.3,scale:.7,xpMul:.15,mods:[]}).aggro=true}
 if(S.f.wildfire&&e.ail.ignite)for(const o of enemiesIn(e.x,e.y,4))if(o!==e){o.ail.ignite={t:5,dps:e.ail.ignite.dps*.9};trigAil('ignite',o,c)}
 if(S.my.plague&&(e.ail.poison.length||e.ail.bleed))for(const o of enemiesIn(e.x,e.y,4)){if(o===e)continue;if(e.ail.poison.length){o.ail.poison.push({t:3,dps:e.ail.poison[0].dps});trigAil('poison',o,c)}if(e.ail.bleed){o.ail.bleed={t:4,dps:e.ail.bleed.dps};trigAil('bleed',o,c)}}
 if(S.my.frostheart&&e.ail.chill>0){const v=e.maxhp*.2;decal('ring',e.x,e.y,3,'#9fe6ff',.4,{grow:1.5});burst(e.x,.5,e.y,20,'#bfeaff',4,.5,.3);for(const o of enemiesIn(e.x,e.y,3))if(o!==e)hitEnemyDmg(o,{cold:v,phys:0,fire:0,light:0,pois:0},SYN(),false)}
 if(e.aura)e.aura.dead=true;
 if(e.isBoss)bossDefeated(e);
 if(S.my.midas&&(e.rar>=1||e.isBoss))for(let k=0;k<(e.isBoss?14:e.rar===2?6:3);k++)spawnGold(e.x,e.y,Math.round((5+3*e.d)*2*(e.isBoss?3:1)));
}
function bossDefeated(e){
 G.boss=null;hideBoss();toast(`${e.name} is slain!`,'#ffd98a');GL.shake=.6;decal('ring',e.x,e.y,4,'#ffd98a',1,{grow:4});burst(e.x,.6,e.y,100,'#ffd98a',9,1.2,.5,3);
 for(let k=0;k<4;k++)later(.2*k,()=>dropLoot(e,{boss:true}));
 G.gate=true;openBossExits();missionEvent('hunt','boss',1);
 for(const o of G.enemies)if(!o.dead&&o!==e&&o.d===e.d&&o.def===e.def&&o.xpMul)o.hp=0;
}
/* ---- loot ---- */
/* base drop chances (%): normal 37.7, uncommon 33.9, rare 26.1, epic 1, legendary 0.9, mythic 0.4 */
const DROP_BASE=[37.7,33.9,26.1,1,.9,.4];
function rollRarity(d,bonus,minR){
 const f=(1+(PS.itemRarity||0)/100)*bonus,base=DROP_BASE;
 const w=base.map((b,i)=>b*Math.pow(f,i*.62));
 let r=wpick([0,1,2,3,4,5],i=>w[i]);return Math.max(r,minR||0);
}
/* drops fan out so no two lie on top of each other (coins may sit closer than items) */
function lootSpot(x,y,gold){
 const gap=gold?.55:.95;let best=null,bd=-1;
 for(let k=0;k<26;k++){
  const a=Math.random()*6.2832,r=k<2?Math.random()*.4:.5+Math.sqrt(k)*.32*Math.random()+k*.045,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;
  if(!walkable(G.f,px,py)||blockedAt(px,py,.2))continue;
  let md=9;for(const o of G.loot){const d=Math.hypot(o.x-px,o.y-py);if(d<md)md=d}
  if(md>=gap)return[px,py];
  if(md>bd){bd=md;best=[px,py]}}
 return best||[x,y];
}
function spawnLoot(x,y,o){
 const l=Object.assign({id:uid(),x,y,t:0},o);
 {const s=lootSpot(x,y,!!l.gold);l.x=s[0];l.y=s[1]}
 const col=l.gold?'#ffd24a':l.gem?'#7affff':RAR[l.it.rar].c;
 {const g=l.gold?OM.coin(coinTier(l.gold)):OM.loot(col);l.vis=vis3D(g)}l.col=col;
 l.el=document.createElement('div');l.el.className='lbl';l.el.style.color=col;l.el.style.display='none';
 l.el.textContent=l.gold?l.gold+' Gold':l.gem?l.gem.name:l.it.name;
 l.el.addEventListener('click',ev=>{ev.stopPropagation();const pl=G.pl;if(dist(pl.x,pl.y,l.x,l.y)<3.2)pickupLoot(l);else setGoal({x:l.x,y:l.y,loot:l})});
 l.el.addEventListener('mouseenter',()=>{if(l.it){const r=l.el.getBoundingClientRect(),k=eqKeyFor(l.it),cur=l.it.kind==='gear'?P.eq[k]:null;showTip(tipFor(l.it,'world'),r.left,r.top-6,cur?'<div class="tip-eq">CURRENTLY EQUIPPED</div>'+tipFor(cur,'eq'):null,true)}});
 l.el.addEventListener('mouseleave',hideTip);
 document.getElementById('labels').appendChild(l.el);
 if(!l.gold&&!l.gem&&l.it.rar>=3){l.beam=decal('glow',l.x,l.y,.9,col,9999,{fade:'pulse',a0:.8})}
 G.loot.push(l);
 if(!l.gold&&l.it)burst(l.x,.4,l.y,10+l.it.rar*6,col,2,.5,.3,0);
 if(l.gold)burst(l.x,.35,l.y,5,'#ffe27a',1.8,.45,.16,5);
 return l;
}
function spawnGold(x,y,n){spawnLoot(x,y,{gold:Math.max(1,Math.round(n*(1+(PS.goldFind||0)/100)))})}
function genDrop(d,rarMin,bonus){
 const roll=Math.random();
 if(roll<.11)return makeValuable(d);
 if(roll<.135&&P.lvl>=3)return null; // gem handled elsewhere
 const slot=wpick(SLOTS,s=>SLOT_W[s]);
 return makeItem(slot,d+ri(0,2),rollRarity(d,bonus||1,rarMin||0));
}
function dropLoot(e,opt){
 opt=opt||{};const d=e.d||G.depth,rar=e.rar||0,S=PS,qty=1+(S.itemQty||0)/100;
 const gm=(e.def&&e.def.x.gold)||1;
 const gold=(4+2.6*d)*[1,2.6,6][rar]*(opt.boss?14:1)*gm*rnd(.6,1.4);
 if(Math.random()<(opt.boss?1:.6+rar*.2)){const n=opt.boss?5:rar?2:1;for(let k=0;k<n;k++)spawnGold(e.x,e.y,gold/n)}
 let ch=[.075,.38,1][rar]*qty;if(opt.boss)ch=1;let n=0;while(ch>0){if(Math.random()<Math.min(1,ch))n++;ch-=1}
 if(opt.boss)n=2;
 for(let k=0;k<n;k++){const it=genDrop(d,opt.boss?3:rar===2?1:0,opt.boss?4.5:[1,1.6,3][rar]);if(it)spawnLoot(e.x,e.y,{it})}
 if(Math.random()<.09*qty*(1+rar*.8))spawnLoot(e.x,e.y,{it:makeResource(vDiveRes(d,G.f.B),ri(1,3)+rar,d)});
 if(PS.my.bounty&&(rar>=1||opt.boss)&&(rar===2||opt.boss||Math.random()<.5)){const it=makeItem(wpick(SLOTS,s=>SLOT_W[s]),d+2,rollRarity(d,3,3));spawnLoot(e.x,e.y,{it})}
 if(rar>=1&&Math.random()<.04*(rar+1)*qty||opt.boss&&Math.random()<.5)spawnLoot(e.x,e.y,{gem:randomGem()});
 if(rar===2&&Math.random()<.06*qty||opt.boss&&Math.random()<.2)spawnLoot(e.x,e.y,{it:makePack()});
 if(e.def&&e.def.key==='timp')for(let k=0;k<5;k++)spawnGold(e.x,e.y,gold);
}
function randomGem(){
 const un=[];for(const k of SKORDER)if(!P.owned[k])un.push({t:'skill',id:k,name:SK[k].n+' (Skill Gem)'});for(const k of SUPORDER)if(!P.sup[k])un.push({t:'sup',id:k,name:SUP[k].n+' (Support Gem)'});
 if(!un.length)return{t:'gold',name:'Gem Dust'};return pick(un);
}
function pickupLoot(l){
 if(l.taken)return;
 if(l.gold){P.gold+=l.gold;P.stats.gold+=l.gold;G.diveGold=(G.diveGold||0)+l.gold;ftext(G.pl.x,G.pl.y,'+'+l.gold+'g','#ffd24a',14)}
 else if(l.gem){const g=l.gem;if(g.t==='skill')P.owned[g.id]=1;else if(g.t==='sup')P.sup[g.id]=1;toast('Gem found: '+g.name,'#7affff')}
 else{const it=l.it;
  if(it.kind==='pack'){if(P.bag.rows<10){P.bag.rows++;toast('Backpack expanded! +1 row','#ffd24a')}else{P.gold+=300;toast('Pack sold for 300g','#ffd24a')}}
  else if(!giveItem(it)){toast('Backpack is full','#ff9a9a');return}
  else{if(it.kind==='res')missionEvent('resource',it.res,it.stack);refreshInvIfOpen()}}
 l.taken=true;removeLoot(l);
}
function removeLoot(l){const i=G.loot.indexOf(l);if(i>=0)G.loot.splice(i,1);freeSpr(l.vis);l.el.remove();if(l.beam)l.beam.dead=true;hideTip()}
function updateLoot(dt){
 const pl=G.pl,labs=[];
 for(let i=G.loot.length-1;i>=0;i--){const l=G.loot[i];l.t+=dt;
  if(l.gold&&l.t>.5&&dist(pl.x,pl.y,l.x,l.y)<2.4){const a=Math.atan2(pl.y-l.y,pl.x-l.x);l.x+=Math.cos(a)*9*dt;l.y+=Math.sin(a)*9*dt;if(dist(pl.x,pl.y,l.x,l.y)<.7){pickupLoot(l);continue}}
  if(!l.gold)l.vis.model.userData.fx(dt,G.time,l);
  if(!l.gold&&!l.gem&&l.it.rar>=2&&Math.random()<.08*l.it.rar)emit(l.x,.2,l.y,0,2.5,0,1,.22,l.col,0,.8);
  const p=projectToScreen(l.x,.9,l.y);
  if(p.vis&&p.x>-60&&p.x<innerWidth+60&&p.y>-30&&p.y<innerHeight+60){
   const hov=l.el.matches(':hover'),show=l.gold?false:hov||(!G.hideLoot&&(l.gem?true:(l.show||l.it.rar>=1||G.showAll)));
   if(show){if(l.el.style.display!=='block')l.el.style.display='block';if(!l.lw){l.lw=l.el.offsetWidth;l.lh=l.el.offsetHeight||20}labs.push({l,x:p.x,y:p.y})}else if(l.el.style.display!=='none')l.el.style.display='none'}
  else if(l.el.style.display!=='none')l.el.style.display='none'}
 layoutLabels(labs);
}
/* labels stack like Path of Exile's: the lowest one on the screen keeps its spot and the rest are pushed up so none overlap */
function layoutLabels(labs){
 labs.sort((a,b)=>b.y-a.y||a.l.id-b.l.id);
 const placed=[];
 for(const e of labs){
  const w=e.l.lw+4,h=e.l.lh+1;let y=e.y;
  for(let it=0;it<40;it++){let hit=null;
   for(const q of placed){if(Math.abs(q.x-e.x)<(q.w+w)/2&&y>q.top&&y-h<q.y){hit=q;break}}
   if(!hit)break;y=hit.top-.5}
  placed.push({x:e.x,w,y,top:y-h});
  e.l.el.style.left=e.x+'px';e.l.el.style.top=y+'px'}
}
function clearLoot(){for(const l of G.loot){freeSpr(l.vis);l.el.remove();if(l.beam)l.beam.dead=true}G.loot.length=0;hideTip()}
