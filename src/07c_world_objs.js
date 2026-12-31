'use strict';
/* ===== floors, objects, puzzles, bosses, town, dive flow ===== */
const TOWN_B={id:'town',n:"Orlin, the City Above the Pit",sub:'Safe haven',fl:['#6a5a48','#7a6a54'],wl:['#2c2a3a','#44405a'],fog:'#14102a',amb:'#ffd9b0',lamp:'#ffcf8a',part:['mote','#ffe0a0'],haz:null,props:['torch','pillar','rock','torch'],shapes:[1,0,0,0],en:[],boss:[],res:[]};
function mkObj(type,x,y,o){
 const ob=Object.assign({id:uid(),type,x,y,act:false,prompt:'',vis:null,el:null},o||{});
 if(ob.spr){ob.vis=SprObj(ob.spr,ob.scale||1);ob.vis.holder.position.set(x,gH(x,y),y)}
 else if(ob.p3){const g=objModel3D(ob.p3);if(ob.s3)g.scale.setScalar(ob.s3);g.rotation.y=ob.ry||0;g.position.set(x,gH(x,y),y);ob.vis=vis3D(g);
  if(ob.act&&type!=='trap'&&!ob.hit){ // clicks land on the ground behind a tall model, so the pick rect reaches back toward the camera's far side
   const h=Math.min(g.userData.h*(ob.s3||1)*.85,6),r=Math.max(.7,ob.hr||0),back=13*h/(17-h)+.2;ob.hit=(wx,wy)=>wx>=ob.x-r&&wx<=ob.x+r&&wy>=ob.y-back&&wy<=ob.y+r*.8}
  if(type==='chest')padObj(ob,.62*(ob.s3||1),.45*(ob.s3||1))}
 if(ob.label){const el=document.createElement('div');el.className='lbl npc';el.textContent=ob.label;if(ob.lcol)el.style.color=ob.lcol;document.getElementById('labels').appendChild(el);ob.el=el}
 G.objs.push(ob);return ob;
}
/* level the ground under a prop with a flat base (chests), and sit it on that level, so it never tilts or sinks on a hillside */
function padObj(ob,hw,hd){
 const T=GL.terr,x=ob.x,z=ob.y;let y=gH(x,z);
 if(T&&T.flatten)y=T.flatten(x-hw-.15,z-hd-.15,x+hw+.15,z+hd+.15,1.1,y);
 // wall-side vertices cannot be levelled: never let a corner of the base sink below the ground
 for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])y=Math.max(y,gH(x+a*hw,z+b*hd));
 ob.gy=y;if(ob.vis&&ob.vis.holder)ob.vis.holder.position.set(x,y,z);return y;
}
function removeObj(o){const i=G.objs.indexOf(o);if(i>=0)G.objs.splice(i,1);if(o.m3){o.m3.parent&&o.m3.parent.remove(o.m3);disposeBld(o.m3);o.m3=null}if(o.vis)freeSpr(o.vis);if(o.el)o.el.remove();if(o.dec)o.dec.dead=true}
function clearFloor(){
 for(const e of G.enemies){freeSpr(e.vis);if(e.aura)e.aura.dead=true}G.enemies.length=0;
 for(const o of G.objs.slice())removeObj(o);G.objs.length=0;clearLoot();
 for(const p of G.projs){GL.ents.remove(p.spr)}for(const p of G.eprojs){GL.ents.remove(p.spr)}G.projs.length=0;G.eprojs.length=0;
 for(const z of G.zones){if(z.vis)freeSpr(z.vis)}G.zones.length=0;G.sched.length=0;G.corpses.length=0;G.puzzles=[];G.boss=null;hideBoss();clearDecals();
 if(G.pl){G.pl.spin=null;G.pl.orbit=null;G.pl.path=null;G.pl.goal=null;G.pl.leap=null;G.pl.dash=null}
 if(typeof campClear==='function')campClear();
}
function placePlayer(x,y){
 const pl=G.pl;pl.x=x;pl.y=y;GL.cx=x;GL.cz=y;
 for(const m of G.minions){m.x=x+(Math.random()-.5)*2;m.y=y+(Math.random()-.5)*2}
}
function fade(fn){const el=document.getElementById('fade');el.style.opacity=1;G.trans=true;setTimeout(()=>{try{fn()}catch(e){console.error(e)}setTimeout(()=>{el.style.opacity=0;G.trans=false},120)},470)}
/* ---- town ---- */
function buildTown(){
 clearFloor();G.mode='town';G.depth=0;
 const W=42,H=30,g=new Uint8Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const nx=(x-21)/17,ny=(y-15)/10.5;if(nx*nx+ny*ny<1)g[y*W+x]=T_FLOOR}
 const f={W,H,g,B:TOWN_B,rooms:[],start:{cx:21,cy:17},exit:null,d:3,boss:false,camp:false};G.f=f;
 buildFloorMesh(f);computeFlow();
 const N=(k,x,y,label,panel,prompt,extra)=>mkObj('npc',x,y,Object.assign({spr:npcSprite(k),act:true,label,lcol:'#ffd98a',panel,prompt},extra||{}));
 N('merchant',15,12,'Merchant Fenn','shop','Trade with Fenn');
 N('guild',27,12,'Guild Clerk Mira','guild','Open the mission board');
 N('gem',12,17,'Gem Cutter Oro','gems','Visit the Gem Cutter');
 N('healer',21,20,'Priestess Lia','heal','Receive a blessing');
 mkObj('stash',30,17,{p3:'stash',act:true,label:'Stash',lcol:'#9fe6ff',panel:'stash',prompt:'Open your stash'});
 mkObj('gate',21,8.4,{p3:'gate',s3:1.3,act:true,label:'The Abyss Gate',lcol:'#d8c0ff',panel:'gate',prompt:'Descend into the Abyss'});
 mkObj('bonfire',21,14,{p3:'bonfire'});
 mkObj('sign',17,18,{p3:'sign',act:true,label:'Notice Board',lcol:'#e8c88a',panel:'help',prompt:'Read the guide'});
 placePlayer(21,17);const pl=G.pl;pl.hp=PS.maxLife;pl.mp=PS.maxMana;
 for(const s of['flaskL','flaskM'])if(P.eq[s]&&P.eq[s].fl)P.eq[s].charges=flaskMax(P.eq[s]);
 for(const m of G.minions){freeSpr(m.vis)}G.minions.length=0;
 updateFloorInfo();updateQuest();
}
/* ---- dive ---- */
function startDive(d){
 closePanels();
 fade(()=>{
  for(const c of[P.bag,P.safe])for(const e of c.items)e.it.dive=false;
  G.mode='dive';G.diveGold=0;G.kills=0;G.diveStart=d;enterFloor(d,true);
 });
}
function nextFloor(){fade(()=>enterFloor(G.depth+1))}
function enterFloor(d){
 clearFloor();G.mode='dive';G.depth=d;G.gate=false;
 G.f=genFloor(d);const f=G.f;buildFloorMesh(f);
 P.maxDepth=Math.max(P.maxDepth,d);P.stats.deepest=Math.max(P.stats.deepest,d);
 placePlayer(f.start.cx+.5,f.start.cy+.5);G.pl.phoenix=true;G.pl.inv=1.2;
 populateFloor(f);computeFlow();updateFloorInfo();updateQuest();
 if(f.camp&&!P.camps.includes(d)){P.camps.push(d);toast(`Camp discovered! You may start future dives from floor ${d}.`,'#7affd0')}
 toast(`${f.B.n} — Floor ${d}`,'#ffd98a');
 GL.dim=0;campHud();saveGame();
}
function updateFloorInfo(){
 const el=document.getElementById('floorInfo'),f=G.f;if(!f)return;
 if(G.mode==='town'){el.innerHTML=`<h2>${CAMP_B.n}</h2><small>${CAMP_B.sub} · sell loot, take contracts, grow your settlement</small>`;return}
 const tag=f.boss?'Boss floor':f.camp?'Lantern Camp — safe return available':(G.depth%5===4?'Next floor: camp':'');
 el.innerHTML=`<h2>Floor ${G.depth} — ${f.B.n}</h2><small>${f.B.sub}${tag?' · '+tag:''}</small>`;
}
function updateQuest(){
 const el=document.getElementById('quest'),a=P.missions.active;
 if(!a.length){el.style.display='none';return}el.style.display='block';
 el.innerHTML='<h3>Missions</h3>'+a.map(m=>`<div class="q ${m.done?'done':''}"><span>${m.title}</span><span>${m.have}/${m.need}</span></div>`).join('');
}
/* dying or fleeing home through the pause menu costs 15% of your gold; a camp or Guardian lift costs nothing */
const GOLD_PENALTY=.15;
function takeGoldPenalty(){const n=Math.floor(P.gold*GOLD_PENALTY);P.gold-=n;return n}
function onDeath(){
 G.dead=true;P.stats.deaths++;
 const lost=[];
 for(const e of P.bag.items.slice())if(e.it.dive){lost.push(e.it);contRemove(P.bag,e.it)}
 const gl=takeGoldPenalty();
 showDeath(lost,gl);
}
/* pause menu > Return to Home: everything in the backpack and the safe slots is lost, plus 15% of your gold. Equipped gear stays. */
function fleeHome(){
 if(G.mode!=='dive'||G.dead||G.trans)return;
 closePanels(true);
 let n=0;for(const c of[P.bag,P.safe]){n+=c.items.length;c.items.length=0}
 const gl=takeGoldPenalty();G.fled={n,gold:gl};
 returnToTown();
}
function confirmDeath(){
 document.getElementById('death').style.display='none';
 fade(()=>{G.dead=false;G.pl.dead=false;G.pl.hp=PS.maxLife;G.pl.mp=PS.maxMana;P.buffs={};P.souls=0;recalc();clearFloor();G.diveGold=0;vSim();buildCamp();campAway();saveGame()})
}
function returnToTown(){
 fade(()=>{for(const c of[P.bag,P.safe,P.stash])for(const e of c.items)e.it.dive=false;
  P.buffs={};recalc();
  P.missions.board=genMissions(Math.min(BIOMES.length-1,biomeIdx(P.maxDepth)));refreshShop();
  const g=G.diveGold||0,dep=vDeposit();vSim();buildCamp();
  if(G.fled){const f=G.fled;G.fled=null;toast(`You fled the Abyss and lost ${f.n} item${f.n===1?'':'s'} and ${fmt(f.gold)} gold.`,'#ff9a9a')}
  else toast(`Back in ${homeName()}. Collected ${fmt(g)} gold this dive.`,'#ffd98a');
  if(dep.n){const parts=Object.keys(dep.names).map(k=>`${dep.names[k]} ${VR[k].n.toLowerCase()}`).join(', ');setTimeout(()=>toast(`Stored in camp: ${parts}`,'#c8e8a0'),500)}
  if(dep.over)setTimeout(()=>toast(`Stores are full. ${dep.over} items stay in your pack. Build a Storehouse.`,'#ff9a9a'),1000);
  campAway();saveGame()});
}
/* ---- populate ---- */
function spawnPack(f,room,n,d,champ){
 const B=f.B,kinds=shuffle(B.en.slice()).slice(0,ri(1,2));
 const eliteCh=Math.min(.35,.07+d*.005);
 for(let i=0;i<n;i++){
  const def=pick(kinds),[x,y]=randTileIn(f,room,1);if(dist(x,y,f.start.cx,f.start.cy)<8)continue;
  let rar=Math.random()<eliteCh?1:0;if(champ&&i===0)rar=2;
  spawnEnemy(def,x,y,rar,d);
 }
}
/* a spot where the chest rests on level ground: it samples the floor in the room and keeps the flattest place that has open floor all round (never against a rising cave wall) */
function chestSpot(f,room){
 const hasT=!!(GL.terr&&GL.terr.h2);let best=null,bs=1e9;
 for(let t=0;t<110;t++){
  const x=ri(room.x+1,room.x+room.w-2),y=ri(room.y+1,room.y+room.h-2);if(f.g[y*f.W+x]!==T_FLOOR)continue;
  let sc=0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const tx=x+dx,ty=y+dy;if(tx<0||ty<0||tx>=f.W||ty>=f.H||f.g[ty*f.W+tx]!==T_FLOOR)sc+=.3}
  if(hasT){const cx=x+.5,cy=y+.5;let lo=1e9,hi=-1e9;for(const dx of[-1.1,-.55,0,.55,1.1])for(const dz of[-1,-.5,0,.5,1]){const h=gH(cx+dx,cy+dz);if(h<lo)lo=h;if(h>hi)hi=h}sc+=(hi-lo)*10}
  if(sc<bs){bs=sc;best=[x+.5,y+.5];if(sc<.6)break}}
 return best||randTileIn(f,room,2);
}
function chestAt(f,room,tier){const[x,y]=chestSpot(f,room);return mkObj('chest',x,y,{tier,p3:'chest:'+tier,s3:1.15,ry:0,act:true,prompt:'Open chest',label:tier==='relic'?'Sealed Relic Chest':null,lcol:'#7fb8ff'})}
/* ---- 3D stairwell gateways: the way down at the exit room, a ruined way up at the start ---- */
function gwReach(f){const W=f.W,H=f.H,g=f.g,seen=new Uint8Array(W*H),q=[f.start.cy*W+f.start.cx];seen[q[0]]=1;let n=0;
 for(let h=0;h<q.length;h++){const c=q[h],x=c%W,y=(c/W)|0;n++;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const k=ny*W+nx;if(g[k]&&!seen[k]){seen[k]=1;q.push(k)}}}return n}
const GWF=[{o:'w',fx:1,fz:0,ry:Math.PI/2},{o:'e',fx:-1,fz:0,ry:-Math.PI/2},{o:'n',fx:0,fz:1,ry:0}];
const gwAt=(tx,ty,F,a,b)=>[tx+a*F.fz+b*F.fx,ty-a*F.fx+b*F.fz];
function gwTiles(tx,ty,F){const l=[];for(let a=-2;a<=2;a++)l.push(gwAt(tx,ty,F,a,-3));for(let a=-1;a<=1;a++)l.push(gwAt(tx,ty,F,a,-2));return l}
/* the gateway is set into a cave wall and faces into the room, side-on to the camera where it can (north walls only as a fallback) */
function mkGateway(f,room,up){
 const W=f.W,H=f.H,g=f.g,fl=(x,y)=>x>0&&y>0&&x<W-1&&y<H-1&&g[y*W+x]>0,sx=f.start.cx+.5,sy=f.start.cy+.5;
 const all=[];
 for(const F of GWF)for(let ty=room.y-1;ty<room.y+room.h+3;ty++)for(let tx=room.x-2;tx<room.x+room.w+3;tx++){
  if(!fl(tx,ty))continue;
  const at=(a,b)=>{const t=gwAt(tx,ty,F,a,b);return fl(t[0],t[1])};
  if(!at(0,1))continue;let front=0,back=0,core=0;
  for(let b=-1;b<=2;b++)for(let a=-2;a<=2;a++)if(at(a,b))front++;
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(at(a,b))core++;
  if(core<9)continue;
  for(let b=-5;b<=-3;b++)for(let a=-2;a<=2;a++)if(!at(a,b))back++;
  const ox=tx+.5-F.fx*.9,oz=ty+.5-F.fz*.9;
  if(up&&Math.hypot(ox-sx,oz-sy)<4.6)continue;
  if(Math.hypot(tx+.5-room.cx,ty+.5-room.cy)>Math.max(room.w,room.h)*.85)continue;
  all.push({tx,ty,F,front,back,near:G.objs.some(o=>o.type!=='trap'&&Math.hypot(o.x-ox,o.y-oz)<3.6),d:Math.hypot(tx-room.cx,ty-room.cy)});
 }
 const base=gwReach(f);let pick=null;
 const tryC=c=>{const lst=gwTiles(c.tx,c.ty,c.F).filter(t=>fl(t[0],t[1]));for(const t of lst)g[t[1]*W+t[0]]=T_WALL;
  if(gwReach(f)===base-lst.length)return true;for(const t of lst)g[t[1]*W+t[0]]=T_FLOOR;return false};
 const score=c=>c.back*3-c.d*.45+(c.F.o==='n'?-6:3)+Math.random()*.4;
 outer:for(const[fr,bk]of[[19,6],[17,4],[15,2],[13,0],[11,0]]){
  for(const sideOnly of[true,false]){
   const cs=all.filter(c=>c.front>=fr&&c.back>=bk&&!c.near&&(!sideOnly||c.F.o!=='n')).map(c=>({...c,sc:score(c)})).sort((a,b)=>b.sc-a.sc);
   for(const c of cs.slice(0,18))if(tryC(c)){pick=c;break outer}}}
 if(!pick){
  const cs=all.filter(c=>c.front>=11).map(c=>({...c,sc:score(c)})).sort((a,b)=>b.sc-a.sc);
  for(const c of cs.slice(0,18))if(tryC(c)){pick=c;break}}
 if(!pick){
  // last resort: a free-standing gateway just below the room centre; nothing is walled off
  let ty=room.cy+1;if(!fl(room.cx,ty)||!fl(room.cx,ty+1))ty=room.cy;pick={tx:room.cx,ty,F:GWF[2],free:1}}
 const F=pick.F,sc=up?.9:1,ox=pick.tx+.5-F.fx*.9,oz=pick.ty+.5-F.fz*.9;
 let gy=gH(pick.tx+.5,pick.ty+.5);if(GL.terr&&!pick.free){gy=GL.terr.flatten(Math.min(ox,pick.tx+.5)-2.4,Math.min(oz,pick.ty+.5)-2.4,Math.max(ox,pick.tx+.5)+2.4,Math.max(oz,pick.ty+.5)+2.4,1.3,gy)}
 const m=stairsModel(up);m.scale.setScalar(sc);m.rotation.y=F.ry;m.position.set(ox,gy,oz);m.userData.face=[F.fx,F.fz];GL.world.add(m);
 return{m,ox,oz,tx:pick.tx,ty:pick.ty,F,sc,free:!!pick.free,nc:all.length};
}
function mkStairsDown(f,room,rise){
 const gw=mkGateway(f,room,false),{m,ox,oz,F}=gw;
 const o=mkObj('stairs',gw.tx+.5,gw.ty+.5,{m3:m,gw:gw,act:true,prompt:'Descend the stairs',label:'Stairs Down',lcol:'#d8c0ff',kind:'down',lh:3.8,
  hit:(wx,wy)=>wx>=ox-3.1&&wx<=ox+3.1&&wy>=oz-5.4&&wy<=oz+3.1});
 if(rise){o.rise=0;m.scale.y=.02;burst(ox,.4,oz,40,'#cdbfa0',3.5,.8,.4,2);decal('ring',gw.tx+.5,gw.ty+.5,3.4,'#d8c0ff',.8,{grow:1.6});toast('A stairwell grinds open.','#d8c0ff')}
 return o;
}
function mkStairsUp(f){const gw=mkGateway(f,f.start,true);mkObj('stairsup',gw.tx+.5,gw.ty+.5,{m3:gw.m,low:0});}
/* the room farthest from the chests and puzzles already placed (relic chests keep their distance too) */
function farRoom(f,cands){
 const pts=f.cpts||[],md=r=>pts.length?Math.min(...pts.map(p=>Math.hypot(p.cx-r.cx,p.cy-r.cy))):99;
 const ok=cands.filter(r=>md(r)>=18);const r=ok.length?pick(ok):cands.reduce((a,b)=>md(b)>md(a)?b:a);
 pts.push(r);f.cpts=pts;return r;
}
function populateFloor(f){
 const d=G.depth,B=f.B;G.puzzles=[];
 const rooms=f.rooms;
 const act=P.missions.active.filter(m=>!m.done&&d>=m.minD&&d<=m.maxD);
 const midRooms=rooms.filter(r=>r.type==='room'||r.type==='vault');
 // camp
 if(f.camp){const r=f.start;mkObj('bonfire',r.cx+.5,r.cy+.5,{p3:'bonfire',s3:1.1,act:true,prompt:'Rest at the bonfire',label:'Lantern Camp',lcol:'#7affd0',kind:'rest'});
  mkObj('portal',...([[3.5,.5],[2.5,.5],[-2.5,.5],[.5,2.5],[.5,-2.5],[1.5,1.5]].map(o=>[r.cx+o[0],r.cy+o[1]]).find(p=>walkable(f,p[0],p[1]))||[r.cx+1.5,r.cy+1.5]),{p3:'portal:up',act:true,prompt:'Return to '+homeName()+' (safe)',label:'Ascent Lift',lcol:'#7affd0',kind:'up'})}
 else mkStairsUp(f);
 for(const r of rooms){
  const cnt=clamp(3+Math.floor(d*.14)+ri(0,2),3,9);
  if(r.type==='room'){
   const champ=Math.random()<Math.min(.45,.14+d*.01);
   spawnPack(f,r,cnt+(champ?2:0),d,champ);
   if(r.chest){const c=chestAt(f,r,r.chest);if(c.tier==='cursed'){c.label='Cursed Hoard';c.lcol='#c58bff'}}
   if(Math.random()<.2)nodeAt(f,r,pick(B.res));
   if(Math.random()<.34)nodeAt(f,r,Math.random()<.55?'wood':'stone');
  }else if(r.type==='exit'){
   mkStairsDown(f,r,false);
   spawnPack(f,r,cnt+1,d,Math.random()<.5);
  }else if(r.type==='vault'){
   {const c=chestAt(f,r,r.vtier||'gold');if(c.tier==='cursed'){c.label='Cursed Hoard';c.lcol='#c58bff'}}
  }else if(r.type==='shrine'){const[x,y]=[r.cx+.5,r.cy+.5];mkObj('shrine',x,y,{p3:'shrine',act:true,prompt:'Touch the shrine',label:'Ancient Shrine',lcol:'#7affd0'});spawnPack(f,r,2,d,false)}
  else if(r.type==='spring'){mkObj('spring',r.cx+.5,r.cy+.5,{p3:'spring',act:true,prompt:'Drink from the spring',label:'Healing Spring',lcol:'#8ae0ff'})}
  else if(r.type==='puzzle')setupPuzzle(f,r);
  else if(r.type==='arena'){
   const b=makeBoss(d);const e=spawnEnemy(b.base,r.cx+.5,r.cy+.5,2,d,{boss:true,name:b.name,mods:b.mods,hpMul:14,dmgMul:1.5,scale:2.3,xpMul:6});
   e.bs=b.skills;e.bcd=3;e.busy=0;e.bossDef=b;e.bossMods=b.mods;f.bossE=e;
   const gt=mkObj('gate',r.cx+.5,r.cy-r.h*.3+.6,{p3:'gate',s3:1.1,label:'Sealed',lcol:'#ff9a9a'});
  }
 }
 // roaming singles
 const free=[];for(let y=1;y<f.H-1;y++)for(let x=1;x<f.W-1;x++)if(f.g[y*f.W+x]===T_FLOOR&&!rooms.some(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h))free.push([x+.5,y+.5]);
 shuffle(free);for(let i=0;i<Math.min(free.length,4+Math.floor(d/6));i++){const p=free[i];if(dist(p[0],p[1],f.start.cx,f.start.cy)>10)spawnEnemy(pick(B.en),p[0],p[1],Math.random()<.1?1:0,d)}
 // traps
 for(let i=0;i<Math.min(free.length-10,2+Math.floor(d/4));i++){const p=free[10+i];if(dist(p[0],p[1],f.start.cx,f.start.cy)>8)mkObj('trap',p[0],p[1],{ph:Math.random()*3,p3:'trap'})}
 // missions
 for(const m of act){
  const rr=midRooms.length?midRooms:rooms.filter(r=>r!==f.start);
  if(m.type==='treasure'&&!m.placed&&(Math.random()<.45||d===m.maxD)){m.placed=true;const c=chestAt(f,farRoom(f,rr.filter(r=>!(f.cpts||[]).includes(r)).length?rr.filter(r=>!(f.cpts||[]).includes(r)):rr),'relic');c.relic=m.relic;c.mid=m.id}
  else if(m.type==='rescue'&&Math.random()<.65){const[x,y]=randTileIn(f,pick(rr),2);{const cp=mkObj('captive',x,y,{spr:propSprite('captive:x'),scale:1.1,act:true,prompt:'Free the adventurer',label:'Stranded Adventurer',lcol:'#ffd98a'});cp.cage=mkObj('cage',x,y,{p3:'cage'})}}
  else if(m.type==='resource'){for(let k=0;k<ri(2,4);k++)nodeAt(f,pick(rr),m.res)}
 }
 if(!act.some(m=>m.type==='treasure'))for(const m of P.missions.active)if(m.type==='treasure'&&d>m.maxD)m.placed=false;
 if(f.boss){/* exits appear after boss */}
}
function nodeAt(f,room,key){const[x,y]=randTileIn(f,room,1);return mkObj('node',x,y,{res:key,p3:'node:'+key,ry:Math.random()*TAU,act:true,prompt:'Harvest '+RES[key].n,label:RES[key].n,lcol:RES[key].c})}
function openBossExits(){
 const f=G.f,r=f.exit;
 for(const o of G.objs)if(o.type==='gate'&&o.label==='Sealed'){o.label='Open';o.el.textContent='The way opens';o.vis.setFrame(1)}
 mkObj('portal',r.cx+.5-2,r.cy+.5,{p3:'portal:up',act:true,prompt:'Return to '+homeName()+' (safe)',label:'Ascent Lift',lcol:'#7affd0',kind:'up'});
 mkStairsDown(f,r,true);
 if(!P.camps.includes(G.depth)){P.camps.push(G.depth);toast(`Boss floor cleared! You may start future dives from floor ${G.depth}.`,'#7affd0')}
 const bs=G.f.bossE;bs&&spawnGold(r.cx+.5,r.cy+.5,200*G.depth);
}
/* ---- interaction ---- */
function openChest(o){
 const f=G.f,d=G.depth,t=o.tier;o.act=false;o.vis.setFrame(1);o.el&&o.el.remove();o.el=null;
 burst(o.x,.5,o.y,26,'#ffe08a',4,.6,.35,4);decal('glow',o.x,o.y,2,'#ffe08a',.4);GL.shake=Math.max(GL.shake,.1);
 const n={wood:ri(1,2),iron:ri(2,3),gold:ri(3,4),cursed:ri(3,4),relic:1}[t],minR={wood:0,iron:1,gold:2,cursed:3,relic:2}[t],bonus={wood:1,iron:1.6,gold:2.6,cursed:3,relic:2}[t];
 for(let k=0;k<n+1;k++)spawnGold(o.x,o.y,(14+5.5*d)*{wood:1,iron:1.6,gold:2.8,cursed:3.2,relic:3}[t]*rnd(.7,1.3)/ (n+1)*2);
 if(t==='relic'){const it={id:uid(),kind:'val',name:o.relic,rar:4,w:2,h:2,type:'relic',ilvl:d,val:Math.round(140+60*d)};spawnLoot(o.x,o.y,{it});missionEvent('treasure',null,1);toast('You found the '+o.relic+'!','#ffd98a')}
 else for(let k=0;k<n;k++){const it=genDrop(d,minR,bonus);if(it)spawnLoot(o.x,o.y,{it})}
 if(t!=='relic'){if(Math.random()<(t==='gold'?.3:t==='iron'?.12:.05))spawnLoot(o.x,o.y,{gem:randomGem()});if(Math.random()<(t==='gold'?.07:.015))spawnLoot(o.x,o.y,{it:makePack()});
  if(Math.random()<.2)spawnLoot(o.x,o.y,{it:makeValuable(d)});
  if(Math.random()<(t==='wood'?.4:.7))spawnLoot(o.x,o.y,{it:makeResource(vDiveRes(d,f.B),ri(3,8)*(t==='gold'||t==='cursed'?2:1),d)})}
 if(t==='cursed'&&!o.ambush){o.ambush=true;toast('The hoard was cursed! Enemies burst from the dark…','#c58bff');const r=f.rooms.find(r=>o.x>=r.x&&o.x<r.x+r.w&&o.y>=r.y&&o.y<r.y+r.h);if(r)for(let k=0;k<5;k++){const[x,y]=randTileIn(f,r,1);const e=spawnEnemy(pick(f.B.en),x,y,k<2?1:0,d);e.aggro=true}}
}
function interact(o){
 if(o.loot){pickupLoot(o.loot);return}
 const pl=G.pl;
 switch(o.type){
  case'npc':case'gate':case'stash':
   if(o.panel==='heal'){pl.hp=PS.maxLife;pl.mp=PS.maxMana;burst(pl.x,.6,pl.y,30,'#7affc8',3,.9,.3,-1);toast('Priestess Lia mends your wounds.','#7affc8');for(const s of['flaskL','flaskM'])if(P.eq[s]&&P.eq[s].fl)P.eq[s].charges=flaskMax(P.eq[s])}
   else openPanel(o.panel);break;
  case'bldg':openBld(o.bid);break;
  case'vill':villTalk(o);break;
  case'chest':openChest(o);break;
  case'node':{o.act=false;const n=(o.res==='wood'||o.res==='stone')?ri(3,7):ri(1,3);const it=makeResource(o.res,n,G.depth);burst(o.x,.4,o.y,14,RES[o.res].c,3,.6,.3);
   if(giveItem(it))missionEvent('resource',o.res,n);else spawnLoot(o.x,o.y,{it});toast(`+${n} ${RES[o.res].n}`,RES[o.res].c);removeObj(o);break}
  case'captive':{o.act=false;o.vis.setFrame(1);if(o.cage)o.cage.vis.setFrame(1);o.el&&(o.el.textContent='Freed!');missionEvent('rescue',null,1);toast('"Thank you, delver! Take this!"','#ffd98a');
   spawnGold(o.x,o.y,(30+10*G.depth));spawnLoot(o.x,o.y,{it:genDrop(G.depth,1,1.8)||makeValuable(G.depth)});burst(o.x,.5,o.y,20,'#ffd98a',3,.7,.3);
   later(1.2,()=>{if(o.el)o.el.remove();o.el=null});break}
  case'shrine':{o.act=false;o.vis.setFrame(1);const b=pick([['Fury','+40% damage for 90s, +25% damage taken','fury',90],['Swiftness','+35% movement speed for 90s','spd',90],['Vigor','Regenerate 3% life per second for 60s','reg',60],['Fortune','+80% gold and item rarity for 120s','luck',120]]);
   P.buffs.shrine={t:b[3],k:b[2],n:b[0]};toast(`Shrine of ${b[0]}: ${b[1]}`,'#7affd0');burst(o.x,.8,o.y,30,'#7affd0',3,1,.3,-1);recalc();break}
  case'spring':{o.act=false;pl.hp=PS.maxLife;pl.mp=PS.maxMana;toast('The spring restores you.','#8ae0ff');burst(o.x,.5,o.y,30,'#8ae0ff',3,1,.3,-1);if(o.el)o.el.remove();o.el=null;break}
  case'bonfire':if(o.kind==='rest'){pl.hp=PS.maxLife;pl.mp=PS.maxMana;for(const s of['flaskL','flaskM'])if(P.eq[s]&&P.eq[s].fl)P.eq[s].charges=flaskMax(P.eq[s]);toast('You rest at the lantern. Flasks refilled.','#7affd0')}break;
  case'portal':returnToTown();break;
  case'stairs':if(o.kind==='down')nextFloor();break;
  case'brazier':if(o.puz)o.puz.light(o);break;
 }
}
/* ---- per-frame objects ---- */
function updateObjs(dt){
 const pl=G.pl;let near=null,nd=2.4;
 let gwo=null,gwd=1e9;
 for(const o of G.objs){
  if(o.vis&&o.vis.is3d){const m=o.vis.model;if(m.userData.fx&&Math.abs(o.x-pl.x)<30&&Math.abs(o.y-pl.y)<24){m.userData.fx(dt,G.time,o)}}
  else if(o.vis){const t=G.time;
   if(o.type==='brazier'&&o.lit)o.vis.setFrame(1+(Math.floor(t*6)%2));
   else if(o.type==='portal')o.vis.setFrame(Math.floor(t*6)%4);
   else if(o.type==='bonfire')o.vis.setFrame(Math.floor(t*7)%3);
   else if(o.type==='spring'||o.type==='shrine'&&o.act||o.type==='node')o.vis.setFrame(Math.floor(t*2)%2);
   else if(o.type==='totem')o.vis.setFrame(Math.floor(t*4)%2);
   if(o.type==='portal'||o.type==='bonfire'){if(Math.random()<.2)emit(o.x+(Math.random()-.5)*.6,.3,o.y,0,1.4,0,.8,.25,o.type==='portal'?'#9fffe0':'#ffb060',0,.8)}}
  if(o.m3){const m=o.m3;if(o.rise!=null&&o.rise<1){o.rise=Math.min(1,o.rise+dt*1.1);const e=1-Math.pow(1-o.rise,3);m.scale.y=Math.max(.02,e*m.scale.x)}const gd=Math.hypot(m.position.x-pl.x,m.position.z-pl.y);if(gd<gwd&&(o.rise==null||o.rise>.3)){gwd=gd;gwo=o}if(Math.abs(m.position.x-pl.x)<26&&Math.abs(m.position.z-pl.y)<20)stairsFx(m,dt,G.time)}
  if(o.el){const p=projectToScreen(o.x,(o.vis?o.vis.h:(o.lh||1))+.2,o.y);if(p.vis){o.el.style.display='block';o.el.style.left=p.x+'px';o.el.style.top=p.y+'px'}else o.el.style.display='none'}
  if(o.act){const d=dist(pl.x,pl.y,o.x,o.y)+(o.low?1.4:0);if(d<nd){nd=d;near=o}}
  if(o.type==='trap'){o.ph+=dt;const c=o.ph%3,up=c>2.1;if(o.dec)o.dec.m.material.color.set(up?'#ff4a4a':'#9a6a6a');
   if(up&&!o.hit&&dist(pl.x,pl.y,o.x,o.y)<.7&&pl.inv<=0){o.hit=true;hurtPlayer(7*dmgScale(G.depth),'phys',null,{noBlock:1});burst(o.x,.3,o.y,10,'#ff6a6a',2,.3,.25)}if(!up)o.hit=false}
 }
 {const L=GL.gwl;if(L){if(gwo&&gwd<34){const m=gwo.m3,up=m.userData.fx&&m.userData.fx.up;const fc=m.userData.face||[0,1];L.position.set(m.position.x+fc[0]*1.3*m.scale.x,2.3+m.position.y,m.position.z+fc[1]*1.3*m.scale.x);L.color.set(up?'#7affd0':'#b890ff');L.intensity=lerp(L.intensity,(up?.9:1.75)*(.92+.08*Math.sin(G.time*3.1)),Math.min(1,dt*4))}else L.intensity=lerp(L.intensity,0,Math.min(1,dt*4))}}
 const pr=document.getElementById('prompt');
 if(near){pr.style.display='block';pr.textContent='F — '+near.prompt}else{
  let bl=null,bd=2.4;for(const l of G.loot){if(l.gold)continue;const d=dist(pl.x,pl.y,l.x,l.y);if(d<bd){bd=d;bl=l}}
  if(bl){pr.style.display='block';pr.textContent='F — Pick up '+(bl.it?bl.it.name:bl.gem.name)}else pr.style.display='none'}
 for(const p of G.puzzles)p.update(dt);
}
/* ---- puzzles ---- */
const PCOL=[['Red','#ff5a5a'],['Blue','#5a9aff'],['Gold','#ffd24a'],['Green','#5aff9a']];
function puzzleReward(f,r,msg){
 toast(msg||'The mechanism unlocks a hidden chest!','#ffd98a');const c=chestAt(f,r,G.depth>12?'gold':'iron');c.x=r.cx+.5;c.y=r.cy+.5;padObj(c,.62*(c.s3||1),.45*(c.s3||1));
 decal('ring',c.x,c.y,2,'#ffd98a',.8,{grow:2});burst(c.x,.5,c.y,40,'#ffd98a',5,.9,.35,3);
}
function snapWalk(f,x,y,cx,cy){for(let k=0;k<14&&!walkable(f,x,y);k++){x+=(cx-x)*.25;y+=(cy-y)*.25}return[x,y]}
function setupPuzzle(f,r){
 const t=r.ptype,d=G.depth;
 if(t==='plates'||t==='memory'){
  const n=t==='plates'?4:(d>12?5:4),rad=Math.max(1.6,Math.min(Math.min(r.w,r.h)/2-1.7,Math.min(r.w,r.h)*.33-.1)),ps=[];
  for(let i=0;i<n;i++){const a=i/n*TAU+.4,[x,y]=snapWalk(f,r.cx+.5+Math.cos(a)*rad,r.cy+.5+Math.sin(a)*rad,r.cx+.5,r.cy+.5);
   const ob=mkObj('plate',x,y,{idx:i,p3:'plate',label:t==='plates'?String(i+1):null,lcol:'#ffe08a'});ps.push(ob)}
  const order=t==='plates'?ps.map((_,i)=>i):shuffle(ps.map((_,i)=>i));
  const pz={next:0,done:false,show:0,started:false,
   flash(i,col){const o=ps[i];decal('glow',o.x,o.y,1.1,col||'#ffe08a',.55,{a0:1});burst(o.x,.3,o.y,8,col||'#ffe08a',2,.4,.3,0)},
   showSeq(){pz.show=1;order.forEach((idx,k)=>later(.4+k*.7,()=>pz.flash(idx,'#7affd0')));later(.4+order.length*.7,()=>{pz.show=0})},
   fail(){pz.next=0;toast('Wrong rune! The floor lashes out.','#ff9a9a');const pl=G.pl;tele(pl.x,pl.y,2.4,.7,1.4,'phys',{dmg:6.5*dmgScale(d)});if(t==='memory')later(1.5,()=>pz.showSeq())},
   update(dt){if(pz.done)return;const pl=G.pl;
    if(t==='memory'&&!pz.started&&dist(pl.x,pl.y,r.cx,r.cy)<7){pz.started=true;toast('Watch the runes light up, then repeat the pattern.','#7affd0');pz.showSeq()}
    if(t==='plates'&&!pz.started&&dist(pl.x,pl.y,r.cx,r.cy)<7){pz.started=true;toast('Step on the runes in numbered order.','#7affd0')}
    if(pz.show||(t==='memory'&&!pz.started))return;
    for(const o of ps){if(o.lit||dist(pl.x,pl.y,o.x,o.y)>.75)continue;if(o.idx===order[pz.next]){o.lit=true;pz.flash(o.idx,'#5be38a');pz.next++;if(pz.next>=order.length){pz.done=true;puzzleReward(f,r)}}else if(!o.cool||o.cool<G.time){o.cool=G.time+1.2;pz.fail();for(const q of ps)q.lit=false;}}
    if(pz.next===0)for(const q of ps)q.lit=false}};
  G.puzzles.push(pz);
 }else if(t==='braziers'){
  const n=3,cols=shuffle(PCOL.slice()).slice(0,n),order=shuffle([0,1,2]),bs=[];
  for(let i=0;i<n;i++){const a=i/n*TAU+.6,rb=Math.min(2.4,Math.min(r.w,r.h)*.33-.1),[x,y]=snapWalk(f,r.cx+.5+Math.cos(a)*rb,r.cy+.5+Math.sin(a)*rb,r.cx+.5,r.cy+.5);
   bs.push(mkObj('brazier',x,y,{p3:'brazier:'+cols[i][1],act:true,prompt:`Light the ${cols[i][0]} brazier`,label:cols[i][0]+' Brazier',lcol:cols[i][1],ci:i,lit:false}))}
  mkObj('sign',r.cx+.5,r.cy-1.6,{p3:'sign',label:'Light in order: '+order.map(i=>cols[i][0]).join(' → '),lcol:'#ffe08a'});
  const pz={next:0,done:false,light(o){if(pz.done||o.lit)return;if(o.ci===order[pz.next]){o.lit=true;o.act=false;o.vis.setFrame(1);burst(o.x,.8,o.y,16,cols[o.ci][1],3,.7,.3,-1);pz.next++;if(pz.next>=n){pz.done=true;puzzleReward(f,r)}}
    else{pz.next=0;toast('The flames gutter and burst!','#ff9a9a');for(const b of bs){b.lit=false;b.act=true;b.vis.setFrame(0)}const pl=G.pl;tele(pl.x,pl.y,2.6,.6,1.4,'fire',{dmg:6.5*dmgScale(d)})}},update(){}};
  bs.forEach(b=>b.puz=pz);G.puzzles.push(pz);
 }else{ // ambush arena
  const pz={state:0,wave:0,done:false,update(dt){const pl=G.pl;if(pz.done)return;
   if(pz.state===0&&dist(pl.x,pl.y,r.cx,r.cy)<3.5){pz.state=1;pz.wave=0;toast('An ambush! Survive the waves.','#ff9a9a');pz.spawn()}
   else if(pz.state===1&&pz.alive.every(e=>e.dead)){if(pz.wave<3)later(.8,()=>pz.spawn());else{pz.done=true;puzzleReward(f,r,'The ambush is broken. A reward appears!')}pz.state=2;later(1.2,()=>{if(!pz.done)pz.state=1})}},
   alive:[],spawn(){pz.wave++;pz.alive=[];const n=3+pz.wave+Math.floor(d/8);for(let i=0;i<n;i++){const[x,y]=randTileIn(f,r,1);const e=spawnEnemy(pick(f.B.en),x,y,i===0&&pz.wave===3?1:0,d);e.aggro=true;pz.alive.push(e)}if(pz.state===2)pz.state=1}};
  G.puzzles.push(pz);
 }
}
/* ---- boss ai ---- */
function bossCast(e,id){
 const pl=G.pl,d=e.d,dm=e.dmg;
 const D=(n)=>e.busy=n;
 if(id==='slam'){D(1.7);tele(pl.x,pl.y,3,.9,1.5,'phys',e);tele(e.x,e.y,4.4,1.1,1.4,'phys',e);for(let k=0;k<2;k++){const a=Math.random()*TAU;tele(pl.x+Math.cos(a)*3,pl.y+Math.sin(a)*3,2.4,1.3+k*.2,1.3,'phys',e)}}
 else if(id==='charge'){D(1.5);const a=Math.atan2(pl.y-e.y,pl.x-e.x);decal('bar',e.x+Math.cos(a)*6,e.y+Math.sin(a)*6,7,'#ff3a3a',.8,{normal:1,a0:.5,rz:.7,rot:-a,fade:'in'});e.at=.8;e.atd=.8;e.face=Math.cos(a)>=0?1:-1;later(.8,()=>{if(e.dead)return;e.dash={vx:Math.cos(a)*17,vy:Math.sin(a)*17,t:.55,hit:false}})}
 else if(id==='ring'){D(1.4);const ring=off=>{for(let k=0;k<22;k++){const a=k/22*TAU+off;enemyShot(e,a,dm*.7,e.el==='phys'?'fire':e.el,7,'#ff7a5a',3)}};ring(0);later(.6,()=>ring(.14));later(1.2,()=>ring(.07))}
 else if(id==='spiral'){D(2.6);for(let k=0;k<30;k++)later(k*.08,()=>{if(!e.dead)enemyShot(e,k*.5,dm*.6,e.el==='phys'?'cold':e.el,7.5,'#9fb8ff',3.4)})}
 else if(id==='summon'){D(1.2);e.at=.5;e.atd=.5;if(G.enemies.length<90)for(let k=0;k<3;k++){const a=k/3*TAU,x=e.x+Math.cos(a)*2.5,y=e.y+Math.sin(a)*2.5;if(walkable(G.f,x,y)){const a2=spawnEnemy(pick(G.f.B.en),x,y,0,d,{hpMul:.5,xpMul:.3});a2.aggro=true}}toast(e.name+' calls its brood!','#c8a8ff')}
 else if(id==='meteors'){D(2.6);for(let k=0;k<7;k++)later(k*.33,()=>{if(e.dead)return;const a=Math.random()*TAU,r=k%2?0:Math.random()*3.5;tele(pl.x+Math.cos(a)*r,pl.y+Math.sin(a)*r,2.3,.95,1.4,'fire',e)})}
 else if(id==='beam'){D(4.2);let ang=Math.atan2(pl.y-e.y,pl.x-e.x);const sp=(Math.random()<.5?1:-1)*.85,t0=G.time;toast('Beware the sweeping gaze!','#ff9a9a');
  for(let k=0;k<50;k++)later(.6+k*.07,()=>{if(e.dead)return;ang+=sp*.07;const L=16;decal('bar',e.x+Math.cos(ang)*L/2,e.y+Math.sin(ang)*L/2,L/2,'#ff4a4a',.1,{normal:1,a0:.7,rz:.5,rot:-ang,fade:'none'});
   if(k>3){const dx=pl.x-e.x,dy=pl.y-e.y,fw=dx*Math.cos(ang)+dy*Math.sin(ang),pp=Math.abs(-dx*Math.sin(ang)+dy*Math.cos(ang));if(fw>0&&fw<L&&pp<.8)hurtPlayer(dm*.35,'light',e,{noBlock:1})}})}
 else if(id==='pools'){D(1.4);for(let k=0;k<4;k++){const a=Math.random()*TAU,r=1.5+Math.random()*3.5,x=pl.x+Math.cos(a)*r,y=pl.y+Math.sin(a)*r;if(!walkable(G.f,x,y))continue;
   later(.3+k*.2,()=>{G.zones.push({type:'pool',x,y,r:1.7,t:9,acc:0,dmg:dm*.3,dec:decal('cloud',x,y,1.7,e.el==='fire'?'#ff6a2a':'#9bff6a',9,{a0:.9,spin:.4,fade:'pulse'})})})}}
 else if(id==='blink'){D(1.9);e.vis.mesh.visible=false;e.inv=true;burst(e.x,.6,e.y,20,'#d89aff',3,.5,.3);
  later(.6,()=>{if(e.dead)return;const a=Math.random()*TAU,nx=pl.x+Math.cos(a)*2,ny=pl.y+Math.sin(a)*2;if(walkable(G.f,nx,ny)){e.x=nx;e.y=ny}e.inv=false;e.vis.mesh.visible=true;tele(e.x,e.y,3.4,.7,1.7,'phys',e);burst(e.x,.6,e.y,20,'#d89aff',3,.5,.3)})}
 else if(id==='nova'){D(3.4);const R=15,T=3;toast('A huge ring approaches — dash through it!','#ff9a9a');decal('ring',e.x,e.y,1,'#ff5a4a',T,{grow:R,fade:'none',a0:.9});let hit=false;
  for(let k=0;k<62;k++)later(.5+k*.05,()=>{if(e.dead)return;const r=R*(k*.05)/T;if(!hit&&Math.abs(dist(pl.x,pl.y,e.x,e.y)-r)<.8&&pl.inv<=0){hit=true;hurtPlayer(dm*1.8,'phys',e,{noBlock:1})}})}
 GL.shake=Math.max(GL.shake,.15);
}
function bossAI(e,dt,dp,speed){
 const pl=G.pl;e.bcd-=dt;
 if(e.dash){moveEnt(e,e.dash.vx*dt,e.dash.vy*dt);e.dash.t-=dt;e.moving=true;if(!e.dash.hit&&dist(e.x,e.y,pl.x,pl.y)<e.r+pl.r+.4){e.dash.hit=true;hurtPlayer(e.dmg*1.7,'phys',e)}if(Math.random()<.5)emit(e.x,.3,e.y,0,1,0,.5,.5,'#c8a070',2,.7);if(e.dash.t<=0)e.dash=null;return}
 if(e.busy>0){e.busy-=dt;return}
 const reach=e.r+pl.r+.9;
 if(e.state==='wind'){e.stateT-=dt;if(e.stateT<=0){e.state='idle';if(dist(e.x,e.y,pl.x,pl.y)<reach+.5)hurtPlayer(e.dmg,'phys',e,{ail:e.mods});e.atkT=1.4}}
 else if(dp>reach)aiMove(e,dt,pl.x,pl.y,speed*.75);
 else if(e.atkT<=0){e.state='wind';e.stateT=.5;e.at=.5;e.atd=.5;e.face=pl.x>=e.x?1:-1}
 if(e.bcd<=0&&e.state!=='wind'){bossCast(e,pick(e.bs));e.bcd=rnd(2.4,3.4)*(e.hp<e.maxhp*.5?.62:1)}
}
