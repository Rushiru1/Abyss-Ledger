'use strict';
/* ===== world: biomes, enemies, modifiers, bosses, dungeon generation, missions ===== */
const pal=(a,b,c,d,e,s,w)=>({a,b,c,d,e:e||'#ff4a4a',s:s||a,w:w||'#cfd6e6'});
const PAL={
 moss:pal('#74d06c','#3f8f46','#f1ffe0','#1c3b22'),goblin:pal('#6a4a2e','#4a321e','#d9b25a','#2a1a10','#ff4040','#86b85c','#b9a58a'),
 bat:pal('#6a5a7a','#463a5a','#ff6a6a','#241a30','#ff6a6a'),vine:pal('#4d9a46','#2d6a34','#ff8ab8','#183a1c','#ffd24a'),
 beetle:pal('#7a8a70','#4e5c4a','#cfe0a0','#26301f','#ffee88'),
 spore:pal('#b58cff','#7d54c8','#f5e0ff','#35205e','#fff27a'),worm:pal('#5ad6c0','#2e9a8a','#d8fff4','#14463e','#fff27a'),spslime:pal('#c58bff','#8452d0','#f6e6ff','#3a2060'),
 fbrute:pal('#8a6aa8','#5a3e78','#79ffc8','#2a1840','#79ffc8'),moth:pal('#cfe8ff','#8ab4e8','#fff27a','#2a3a60','#fff27a'),
 crystal:pal('#7fc8ff','#4a86d8','#e8f6ff','#1a2c58','#ffffff'),prism:pal('#d6a8ff','#9a6ae0','#ffffff','#3a2268','#ffffff'),gem:pal('#6a8cc8','#41609c','#a8f0ff','#1a2850','#a8f0ff'),
 skel:pal('#e8e2c8','#b0a888','#ffffff','#38342a','#ff5a3a','#e8e2c8','#9aa4b0'),zombie:pal('#7a8e6a','#56684c','#c8d8a0','#24301e','#ffe04a','#8aa07a','#6a5a40'),
 wraith:pal('#9ab8e8','#5a7ab8','#ffffff','#1e2c58','#8affff'),ghoul:pal('#8a7a8a','#5e4e6a','#ff8a8a','#2a1e32','#ff6a6a','#9a8a9a','#4a3a4a'),
 magma:pal('#ff7a3a','#c8401c','#ffe08a','#4a140a','#ffffff'),imp:pal('#d8402e','#8e2218','#ffd24a','#34100c','#ffe94a','#e05a3a','#4a3a3a'),
 lava:pal('#6a4a3a','#3e2a22','#ff8a3a','#1a100c','#ff9a3a'),hound:pal('#7a3a2a','#4a2018','#ff9a3a','#220e0a','#ffcc44'),salam:pal('#ff9a3a','#c8601c','#ffe0a0','#4a2210','#ffffff'),
 wolf:pal('#c8d8e8','#8aa4c0','#ffffff','#2a3850','#7affff'),iwisp:pal('#9fe6ff','#5aa8d8','#ffffff','#1a3a58','#ffffff'),yeti:pal('#e8f0f8','#a8bcd0','#7ad8ff','#2a3a50','#7ad8ff'),farcher:pal('#4a6a98','#2e4a70','#cfeeff','#142238','#7affff','#e8c8a8','#d8c8a0'),owl:pal('#dce8f4','#9ab0c8','#ffd24a','#2a3a50','#ffd24a'),
 boar:pal('#7a5a3a','#503a24','#e8e0c0','#24180e','#ff6a3a'),vspider:pal('#5a8a3a','#385a24','#e8ff6a','#18260e','#e8ff6a'),bloom:pal('#ff6ab0','#c03a80','#fff27a','#4a1030','#fff27a'),rot:pal('#6a5a3a','#463a24','#9bff6a','#1e180e','#9bff6a'),nshade:pal('#9a5ad8','#6a34a8','#9bff6a','#2a1450','#9bff6a'),
 knight:pal('#d8b04a','#9a7a28','#fff0a8','#3a2a0e','#ffffff','#e8c8a8','#e8e0c0'),coin:pal('#e8c050','#a88428','#fff6c0','#3a2c0c','#ffffff'),timp:pal('#ffd24a','#c89a28','#ffffff','#4a360c','#ff4a4a','#ffd86a','#e8e0c0'),gwisp:pal('#ffe08a','#d8a838','#ffffff','#4a3810','#ffffff'),vcat:pal('#c8a050','#8a6a30','#ffffff','#2e200c','#6aff9a'),
 player:pal('#4a6ab8','#2e4688','#ffd27a','#2a1a40','#7affff','#f0cfa8','#d8e0f0')
};
// enemy rows: key,name,shape,pal,hp,dmg,speed,ai,radius,extra
const E=(key,n,shape,p,hp,dmg,spd,ai,r,x)=>({key,n,shape,pal:p,hp,dmg,spd,ai,r,x:x||{}});
const BIOMES=[
 {id:'ruins',n:'Verdant Ruins',sub:'Edge of the Abyss',fl:['#5c6b4c','#6a7a56'],wl:['#34412f','#455a40'],fog:'#0b1710',amb:'#9ccaa0',lamp:'#ffd9a0',part:['spore','#c8ffb0'],haz:null,shapes:[4,2,2,1],props:['pillar','rock','mush','torch'],
  en:[E('slime','Moss Slime','slime','moss',.8,.8,1.9,'melee',.42),E('goblin','Goblin Raider','humanoid','goblin',1,1,3.2,'melee',.38,{wp:'dagger'}),E('bat','Cave Bat','bat','bat',.5,.7,4.4,'swarm',.32,{fly:1}),E('creeper','Vine Creeper','plant','vine',1.1,1,0,'turret',.4,{el:'pois'}),E('beetle','Stone Beetle','beetle','beetle',1.5,1.1,2.3,'melee',.45,{arm:.3})],
  boss:['goblin','creeper','beetle'],res:['moss','herb']},
 {id:'hollow',n:'Glowcap Hollow',sub:'Forest of Temptation',fl:['#3c3a58','#4a4870'],wl:['#231f3a','#34305a'],fog:'#0c0a1e',amb:'#a98cff',lamp:'#8affd8',part:['spore','#9affe0'],haz:'acid',shapes:[1,2,5,1],props:['mush','mush','rock','crystal'],
  en:[E('shroom','Spore Shroom','plant','spore',1,1,1.2,'ranged',.4,{el:'pois'}),E('glowworm','Glow Worm','worm','worm',1.2,.9,2.3,'melee',.42),E('sporeling','Sporeling','slime','spslime',.6,.8,3.1,'swarm',.34),E('fbrute','Fungal Brute','golem','fbrute',2.8,1.5,1.8,'melee',.6),E('moth','Lantern Moth','bat','moth',.7,.9,3.4,'ranged',.34,{fly:1,el:'light'})],
  boss:['fbrute','shroom','glowworm'],res:['moss','herb']},
 {id:'crystal',n:'Crystal Galleries',sub:'Great Fault',fl:['#4a5a7a','#566a8c'],wl:['#24304e','#33456e'],fog:'#08101e',amb:'#9ac8ff',lamp:'#c8e8ff',part:['mote','#bfe4ff'],haz:null,shapes:[3,3,2,2],props:['crystal','crystal','pillar','rock'],
  en:[E('cspider','Crystal Spider','spider','crystal',1.1,1,3.6,'melee',.4),E('prism','Prism Wisp','ghost','prism',.9,1.1,2.2,'ranged',.38,{fly:1,el:'light'}),E('gemgolem','Gem Golem','golem','gem',3,1.5,1.9,'melee',.6,{arm:.35}),E('shardbat','Shard Bat','bat','crystal',.6,.8,4.6,'swarm',.32,{fly:1}),E('crawler','Geode Crawler','beetle','gem',1.3,1.2,2.6,'exploder',.42,{el:'phys'})],
  boss:['gemgolem','prism','cspider'],res:['crystal','ore']},
 {id:'catacomb',n:'Sunken Catacombs',sub:'Goblet of Giants',fl:['#566066','#626e76'],wl:['#2a3036','#3a444c'],fog:'#0a0e12',amb:'#a8bccc',lamp:'#9ac8ff',part:['mote','#8aa8c0'],haz:null,shapes:[5,1,1,3],props:['pillar','bones','torch','rock'],
  en:[E('skeleton','Skeleton Warrior','humanoid','skel',1,1.1,3,'melee',.38,{wp:'sword'}),E('archer','Bone Archer','humanoid','skel',.8,1,2.6,'ranged',.38,{wp:'bow',el:'phys'}),E('wraith','Wraith','ghost','wraith',1,1.2,3,'melee',.4,{fly:1,res:{phys:.5}}),E('zombie','Shambling Dead','humanoid','zombie',2.2,1.2,1.5,'melee',.42),E('ghoul','Ghoul','humanoid','ghoul',1.1,1.2,4,'charger',.38)],
  boss:['skeleton','wraith','zombie'],res:['bone','ore']},
 {id:'ember',n:'Ember Depths',sub:'Sea of Corpses',fl:['#5a3a32','#6a463a'],wl:['#2c1612','#46221a'],fog:'#1a0804',amb:'#ffa070',lamp:'#ff9a4a',part:['ember','#ff9a3a'],haz:'lava',shapes:[2,2,5,1],props:['rock','pillar','crystal','torch'],
  en:[E('magmaslime','Magma Slime','slime','magma',1.1,1,2,'melee',.45,{el:'fire',res:{fire:.75}}),E('imp','Fire Imp','humanoid','imp',.8,1.1,3.2,'ranged',.34,{wp:'none',wings:1,el:'fire',res:{fire:.5}}),E('lavagolem','Lava Golem','golem','lava',3.2,1.6,1.8,'melee',.62,{res:{fire:.6}}),E('hound','Cinder Hound','beast','hound',1,1.2,4.4,'charger',.4,{res:{fire:.4}}),E('salamander','Salamander','worm','salam',1.1,1,2.4,'ranged',.4,{el:'fire',res:{fire:.6}})],
  boss:['lavagolem','imp','hound'],res:['ore','crystal']},
 {id:'frozen',n:'Frozen Gulch',sub:'Capital of the Unreturned',fl:['#6a8296','#7a94aa'],wl:['#2e4258','#42607c'],fog:'#0a1622',amb:'#c4e4ff',lamp:'#d8f4ff',part:['snow','#ffffff'],haz:null,shapes:[2,3,3,2],props:['crystal','rock','pillar','crystal'],
  en:[E('wolf','Frost Wolf','beast','wolf',.9,1.1,4.6,'charger',.4,{res:{cold:.5}}),E('iwisp','Ice Wisp','ghost','iwisp',.8,1.1,2.4,'ranged',.36,{fly:1,el:'cold',res:{cold:.7}}),E('yeti','Yeti','golem','yeti',3,1.6,2,'melee',.62,{res:{cold:.6}}),E('farcher','Frost Archer','humanoid','farcher',.8,1,2.7,'ranged',.38,{wp:'bow',el:'cold'}),E('owl','Snow Owl','bat','owl',.6,.9,4,'swarm',.34,{fly:1})],
  boss:['yeti','wolf','iwisp'],res:['crystal','herb']},
 {id:'thorn',n:'Thornwood Garden',sub:'Whispering Grove',fl:['#47573a','#566a46'],wl:['#232e1f','#34452e'],fog:'#0a140a',amb:'#d8a0e8',lamp:'#ffb0e0',part:['spore','#ffb0e0'],haz:'acid',shapes:[2,2,4,1],props:['mush','rock','pillar','crystal'],
  en:[E('boar','Thorn Boar','beast','boar',1.5,1.2,3.6,'charger',.45),E('vspider','Venom Spider','spider','vspider',1,1,3.6,'ranged',.4,{el:'pois'}),E('bloom','Venom Bloom','plant','bloom',1.2,1,0,'turret',.4,{el:'pois'}),E('rotgolem','Rotwood Golem','golem','rot',3.2,1.5,1.9,'melee',.6,{}),E('nshade','Nightshade Wisp','ghost','nshade',.9,1.1,2.8,'ranged',.38,{fly:1,el:'pois'})],
  boss:['rotgolem','vspider','boar'],res:['herb','moss']},
 {id:'gilded',n:'Gilded Vault',sub:'The Final Maelstrom',fl:['#7a6a3a','#8a7844'],wl:['#3a3014','#54451c'],fog:'#140e04',amb:'#ffe0a0',lamp:'#ffd86a',part:['mote','#ffe08a'],haz:null,shapes:[5,1,1,2],props:['pillar','crystal','torch','rock'],
  en:[E('knight','Gilded Knight','humanoid','knight',2,1.3,2.6,'melee',.4,{wp:'sword',arm:.35}),E('coingolem','Coin Golem','golem','coin',3,1.5,1.9,'melee',.6,{gold:3}),E('timp','Treasure Imp','humanoid','timp',.9,.8,3.9,'ranged',.34,{wp:'none',wings:1,el:'phys',gold:5}),E('gwisp','Gilded Wisp','ghost','gwisp',.9,1.1,2.8,'ranged',.36,{fly:1,el:'light'}),E('vcat','Vault Cat','beast','vcat',1,1.2,4.6,'charger',.4)],
  boss:['knight','coingolem','vcat'],res:['ore','crystal']}
];
const biomeIdx=d=>Math.floor((d-1)/5)%BIOMES.length;
const biomeOf=d=>BIOMES[biomeIdx(d)];
const cycleOf=d=>Math.floor((d-1)/(5*BIOMES.length));
const hpScale=d=>1+.28*(d-1)+.006*(d-1)*(d-1);
const dmgScale=d=>1+.22*(d-1)+.0045*(d-1)*(d-1);

/* ---- enemy modifiers ---- */
const MODS={
 hasted:{n:'Hasted',c:'#7affc8'},fortified:{n:'Fortified',c:'#c8c8d8'},frenzied:{n:'Frenzied',c:'#ff8a5a'},shielded:{n:'Shielded',c:'#7ab8ff'},regen:{n:'Regenerating',c:'#8aff7a'},
 explosive:{n:'Explosive',c:'#ff7a2a'},fireaura:{n:'Fire-Cloaked',c:'#ff5a2a'},frostbite:{n:'Frostbitten',c:'#9fe6ff'},vampiric:{n:'Vampiric',c:'#ff4a6a'},blinker:{n:'Blinker',c:'#d89aff'},
 summoner:{n:'Summoner',c:'#c8a8ff'},toxic:{n:'Toxic',c:'#9bff6a'},shocking:{n:'Shocking',c:'#ffe94a'},splitting:{n:'Splitting',c:'#e8d8a0'},berserk:{n:'Berserker',c:'#ff3a3a'},thorned:{n:'Thorned',c:'#d8b0ff'}
};
const MODKEYS=Object.keys(MODS);
/* ---- boss skills ---- */
const BSK={
 slam:{n:'Crushing Slam',d:'Telegraphed shockwaves around the boss.'},charge:{n:'Rampage Charge',d:'Dashes through you in a line.'},ring:{n:'Ring of Ruin',d:'Radial burst of projectiles.'},
 spiral:{n:'Spiral Barrage',d:'Sweeping spiral of bolts.'},summon:{n:'Call the Brood',d:'Summons minions.'},meteors:{n:'Falling Stars',d:'Marks the ground with meteors.'},
 beam:{n:'Sweeping Gaze',d:'A rotating beam sweeps the arena.'},pools:{n:'Blight Pools',d:'Spawns lingering hazard pools.'},blink:{n:'Phantom Strike',d:'Teleports onto you and strikes.'},nova:{n:'Cataclysm Nova',d:'Huge expanding ring — find the gap.'}
};
const BSKEYS=Object.keys(BSK);
const BFIRST=['Gorg','Vexa','Thrum','Isolde','Maw','Kragg','Nyxa','Orm','Sable','Brann','Ysolde','Haskel','Mordra','Tull','Zephyr','Grendal'];
const BTITLE=['the Hollow King','Devourer of Lanterns','the Pale Warden','Mother of Rot','the Gilded Tyrant','Abyssal Watcher','Warden of the Pit','the Unreturned','Breaker of Delvers','Queen of Embers','the Bottomless','Whisperer'];
function makeBoss(d){
 const B=biomeOf(d),bk=pick(B.boss),base=B.en.find(e=>e.key===bk);
 const nm=pick(BFIRST)+' '+pick(BTITLE);
 const mods=shuffle(MODKEYS.filter(m=>!['splitting','explosive','summoner'].includes(m))).slice(0,ri(2,3));
 const skills=shuffle(BSKEYS.slice()).slice(0,3);
 return{base,name:nm,mods,skills};
}

/* ---- dungeon generation ---- */
const T_WALL=0,T_FLOOR=1,T_HAZ=2;
function genFloor(d){
 const B=biomeOf(d),size=Math.min(46+Math.floor(d/2)*2,70),W=size,H=size;
 const g=new Uint8Array(W*H),boss=d%10===0,camp=d%5===0&&!boss;
 const rooms=[];
 const idx=(x,y)=>y*W+x;
 const mkRoom=(w,h,type)=>{
  for(let t=0;t<200;t++){
   const x=ri(2,W-w-3),y=ri(2,H-h-3);
   if(rooms.some(r=>x<r.x+r.w+3&&x+w+3>r.x&&y<r.y+r.h+3&&y+h+3>r.y))continue;
   const sh=type==='arena'?1:wpick([0,1,2,3],s=>B.shapes[s]);
   const r={x,y,w,h,cx:x+(w>>1),cy:y+(h>>1),type:type||'room',shape:sh,id:rooms.length};rooms.push(r);return r;
  }return null;
 };
 if(boss)mkRoom(17,15,'arena');
 const target=boss?ri(9,11):ri(10,14)+Math.min(4,Math.floor(d/10));
 for(let t=0;t<400&&rooms.length<target;t++)mkRoom(ri(6,13),ri(6,11));
 // carve
 const set=(x,y,v)=>{if(x>0&&y>0&&x<W-1&&y<H-1)g[idx(x,y)]=v};
 for(const r of rooms){
  for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++){
   const nx=(x-r.cx)/(r.w/2),ny=(y-r.cy)/(r.h/2);let ok=true;
   if(r.shape===1)ok=nx*nx+ny*ny<=1.08;
   else if(r.shape===2)ok=nx*nx+ny*ny<=1.1+Math.sin(x*1.7+y*2.3)*.35+Math.cos(x*.9-y*1.4)*.25;
   else if(r.shape===3)ok=Math.abs(nx)<.45||Math.abs(ny)<.45;
   if(ok)set(x,y,T_FLOOR);
  }
  set(r.cx,r.cy,T_FLOOR);
 }
 // organic outlines: rough up each room's edge, then smooth it into a cave-like blob (the inner core is protected)
 {const core=new Uint8Array(W*H);
  for(const r of rooms)for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++){const nx=(x-r.cx)/(r.w/2),ny=(y-r.cy)/(r.h/2);if(nx*nx+ny*ny<=.5&&g[idx(x,y)])core[idx(x,y)]=1}
  const n4=(x,y,v)=>(!!g[idx(x+1,y)]===v)||(!!g[idx(x-1,y)]===v)||(!!g[idx(x,y+1)]===v)||(!!g[idx(x,y-1)]===v);
  for(let pass=0;pass<3;pass++){const ng=g.slice();
   for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const i=idx(x,y);
    if(g[i]){if(!core[i]&&n4(x,y,false)&&Math.random()<.34)ng[i]=0}
    else if(pass===0&&n4(x,y,true)&&Math.random()<.2)ng[i]=T_FLOOR}
   g.set(ng)}
  for(let pass=0;pass<2;pass++){const ng=g.slice();
   for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const i=idx(x,y);let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(g[idx(x+dx,y+dy)])n++;
    ng[i]=core[i]||n>=5?T_FLOOR:0}
   g.set(ng)}}
 // winding cave passages instead of straight corridors
 const carve=(x0,y0,x1,y1)=>{
  let x=x0,y=y0,w=1.35+Math.random()*.5,ph=Math.random()*6.3,n=0;
  const disc=(a,b,r)=>{const R=Math.ceil(r);for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++)if(dx*dx+dy*dy<=r*r+.3)set(Math.round(a)+dx,Math.round(b)+dy,T_FLOOR)};
  while(dist(x,y,x1,y1)>1.1&&n++<900){
   const a=Math.atan2(y1-y,x1-x)+Math.sin(n*.3+ph)*.85+(Math.random()-.5)*.5;
   x+=Math.cos(a)*.7;y+=Math.sin(a)*.7;w=Math.max(1.15,Math.min(2.2,w+(Math.random()-.5)*.32));disc(x,y,w)}
  disc(x1,y1,1.6);disc(x0,y0,1.6);
 };
 // MST connect + loops
 const conn=[rooms[0]],left=rooms.slice(1),edges=[];
 while(left.length){let best=null,bd=1e9;for(const a of conn)for(const b of left){const dd=dist(a.cx,a.cy,b.cx,b.cy);if(dd<bd){bd=dd;best=[a,b]}}
  edges.push(best);conn.push(best[1]);left.splice(left.indexOf(best[1]),1)}
 for(let i=0;i<3;i++){const a=pick(rooms),b=pick(rooms);if(a!==b)edges.push([a,b])}
 for(const [a,b] of edges){carve(a.cx,a.cy,b.cx,b.cy);(a.links=a.links||[]).push(b);(b.links=b.links||[]).push(a)}
 // BFS distances from room 0 on rooms graph (by tile BFS for precision)
 const bfs=(sx,sy)=>{const dm=new Int16Array(W*H).fill(-1),q=[idx(sx,sy)];dm[q[0]]=0;
  for(let h=0;h<q.length;h++){const c=q[h],cx=c%W,cy=(c/W)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const ni=idx(nx,ny);if(g[ni]&&dm[ni]<0){dm[ni]=dm[c]+1;q.push(ni)}}}return dm};
 let startR,exitR;
 if(boss){const arena=rooms[0];const dm=bfs(arena.cx,arena.cy);startR=rooms.slice(1).sort((a,b)=>dm[idx(b.cx,b.cy)]-dm[idx(a.cx,a.cy)])[0];exitR=arena;arena.type='arena'}
 else{startR=pick(rooms);const dm=bfs(startR.cx,startR.cy);exitR=rooms.filter(r=>r!==startR).sort((a,b)=>dm[idx(b.cx,b.cy)]-dm[idx(a.cx,a.cy)])[0]}
 startR.type=camp?'camp':'start';if(exitR.type!=='arena')exitR.type='exit';
 // remove unreachable floor
 const dm0=bfs(startR.cx,startR.cy);for(let i=0;i<g.length;i++)if(g[i]&&dm0[i]<0)g[i]=0;
 // hazards
 if(B.haz){for(const r of rooms){if(r===startR||r.type==='arena'||r.w<7||!chance(.55))continue;
  const hx=r.x+ri(2,r.w-3),hy=r.y+ri(2,r.h-3),hr=ri(1,2);
  for(let y=-hr;y<=hr;y++)for(let x=-hr;x<=hr;x++)if(x*x+y*y<=hr*hr+1&&g[idx(hx+x,hy+y)]===T_FLOOR&&dist(hx+x,hy+y,r.cx,r.cy)>1.5&&dist(hx+x,hy+y,startR.cx,startR.cy)>5)g[idx(hx+x,hy+y)]=T_HAZ}}
 // role assignment
 const free=rooms.filter(r=>r.type==='room');shuffle(free);
 const ptypes=['plates','braziers','arena','memory'];
 if(free.length&&chance(.5))free.pop().type='shrine';
 if(free.length&&chance(.45))free.pop().type='spring';
 // chests and puzzles share one budget per floor (2, plus 1 more every 10 floors) and sit far apart
 const cap=2+Math.floor(d/10),pts=[];let used=0;
 const take=()=>{if(!free.length)return null;
  const md=r=>pts.length?Math.min(...pts.map(p=>Math.hypot(p.cx-r.cx,p.cy-r.cy))):99;
  const okc=free.filter(r=>md(r)>=22);let r;if(okc.length)r=pick(okc);else r=free.reduce((a,b)=>md(b)>md(a)?b:a);
  free.splice(free.indexOf(r),1);pts.push(r);return r};
 if(used<cap&&chance(.3)){const r=take();if(r){r.type='puzzle';r.ptype=pick(ptypes);used++}}
 if(used<cap&&chance(.3)){const r=take();if(r){r.type='vault';r.vtier='gold';used++}}
 for(let k=used;k<cap;k++){if(!free.length)break;if(!chance(.85))continue;const r=take();r.chest=d>=4&&chance(.08)?'cursed':chance(.25+d*.012)?'iron':'wood'}
 return{cpts:pts,W,H,g,rooms,start:startR,exit:exitR,B,d,boss,camp,idx,bfs:bfs,dmStart:dm0};
}
const walkable=(f,x,y)=>{const tx=Math.floor(x),ty=Math.floor(y);return tx>=0&&ty>=0&&tx<f.W&&ty<f.H&&f.g[ty*f.W+tx]>0};
function randTileIn(f,r,margin){
 for(let t=0;t<40;t++){const x=ri(r.x+margin,r.x+r.w-1-margin),y=ri(r.y+margin,r.y+r.h-1-margin);if(f.g[y*f.W+x]===T_FLOOR)return[x+.5,y+.5]}
 return[r.cx+.5,r.cy+.5];
}

/* ---- missions ---- */
const RELICS=['Sunken Crown','Moonlit Chalice','Heart of the Pit','Lantern of Orlin','Wyrmglass Idol','Oath-Sword Hilt','Starfall Locket','Pilgrim\'s Grail'];
function genMissions(maxBiome){
 const out=[];
 for(let i=0;i<5;i++){
  const bi=ri(0,Math.min(maxBiome,BIOMES.length-1)),B=BIOMES[bi],minD=bi*5+1,maxD=bi*5+5;
  const type=['hunt','hunt','treasure','rescue','resource'][i];
  const m={id:uid(),type,bi,minD,maxD,have:0,done:false};
  const mid=(minD+maxD)/2;
  if(type==='hunt'){const e=pick(B.en);m.kind=e.key;m.need=ri(8,16);m.title=`Hunt: ${m.need} ${e.n}s`;m.desc=`Slay ${m.need} ${e.n}s in the ${B.n} (floors ${minD}–${maxD}).`}
  else if(type==='treasure'){m.relic=pick(RELICS);m.need=1;m.title=`Treasure: ${m.relic}`;m.desc=`A relic lies hidden in a sealed chest somewhere in the ${B.n} (floors ${minD}–${maxD}).`}
  else if(type==='rescue'){m.need=ri(1,3);m.title=`Rescue ${m.need} stranded adventurer${m.need>1?'s':''}`;m.desc=`Find and free caged delvers in the ${B.n} (floors ${minD}–${maxD}).`}
  else{const rk=pick(B.res);m.res=rk;m.need=ri(6,12);m.title=`Gather ${m.need} ${RES[rk].n}`;m.desc=`Harvest ${RES[rk].n} from glowing nodes in the ${B.n} (floors ${minD}–${maxD}).`}
  const k=type==='hunt'?m.need/12:type==='resource'?m.need/9:type==='rescue'?m.need*.7:1.2;
  m.gold=Math.round((80+mid*38)*Math.max(.7,k));m.xp=Math.round(m.gold*.55);
  {const kk=Math.max(.8,k);m.renown=Math.max(1,Math.round((2+mid*.45)*kk));m.rres={wood:Math.round((12+mid*5)*kk),stone:Math.round((8+mid*4)*kk)};if(bi>=1&&Math.random()<.55)m.rres.ore=Math.round((5+mid*2)*kk);if(bi>=3&&Math.random()<.35)m.rres.crystal=Math.round(2+mid*.3)}
  m.item=chance(.35+bi*.05)?{ilvl:Math.round(mid+2),rar:wpick([2,3,4],r=>[6,3,1][r-2])}:null;
  out.push(m);
 }
 return out;
}
