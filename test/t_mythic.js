const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1000,height:600}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,400)));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2000);
 const res=await page.evaluate(async()=>{
  const out={};
  document.getElementById('toast').style.display='none';
  G.mode='dive';enterFloor(6);P.noReq=true;P.lvl=20;
  openPanel('menu'); // pause the real loop; we tick by hand
  const pl=G.pl;
  const step=(n,dt)=>{for(let i=0;i<n;i++)update(dt||1/30)};
  const B=biomeOf(6);const def=B.en.find(e=>e.ai==='melee')||B.en[0];
  const reset=()=>{G.enemies.forEach(e=>{if(e.vis)freeSpr&&0});G.enemies.length=0;clearLoot();pl.dead=false;G.dead=false;pl.hp=PS.maxLife;pl.inv=0;pl.x=G.f.start.cx+.5;pl.y=G.f.start.cy+.5;G.minions.length=0;G.zones.length=0;G.projs&&(G.projs.length=0)};
  const mk=(dx,dy,rar,hpMul)=>{const e=spawnEnemy(def,pl.x+dx,pl.y+dy,rar||0,6,{hpMul:hpMul||200});e.aggro=false;e.stunT=999;return e};
  const equip=(id,slot,type)=>{for(const s of EQ_SLOTS)P.eq[s]=null;
   const sl=slot==='ring1'?'ring':(slot||'helm');const it=makeItem(sl,30,5,type,{my:id});P.eq[slot||'helm']=it;
   P.owned.cleave=P.owned.whirl=P.owned.slam=P.owned.volley=P.owned.fireball=P.owned.skel=P.owned.nova=1;
   recalc();return it};
  const slotSkill=(id)=>{P.slots[0]={id,sup:[]};recalc()};
  const T=(k,f)=>{try{out[k]=f()}catch(e){out[k]='THROW '+e.message}};
  // free walkable spot: just use player's start; enemies placed relative may be inside walls, so use moveEnt-free direct x,y
  // ---- stormcall
  T('stormcall',()=>{reset();equip('stormcall','mh','sword');slotSkill('cleave');const a=mk(1,0),b=mk(2.5,.5),c=mk(-2,1),d=mk(0,-2.5);
   const h0=[b,c,d].map(e=>e.hp);const cs=G.calc[0];pl.hitN=0;for(let i=0;i<6;i++)hitEnemy(a,cs,1);
   // first 5 hits only hit a; the 6th should zap others
   return{lost:[b,c,d].map((e,i)=>Math.round(h0[i]-e.hp)),sm:PS.my.stormcall}});
  // ---- phoenix
  T('phoenix',()=>{reset();equip('phoenix','chest','robe');pl.phoenix=true;const e=mk(2,0);const h0=e.hp;hurtPlayer(1e9,'phys',null,{noBlock:1,noDodge:1});if(pl.hp<=0)playerDie();
   const r1={dead:pl.dead,hp:Math.round(pl.hp/PS.maxLife*100),foeHurt:e.hp<h0};pl.inv=0;hurtPlayer(1e9,'phys',null,{noBlock:1,noDodge:1});if(pl.hp<=0)playerDie();r1.deadSecond=pl.dead;pl.dead=false;G.dead=false;return r1});
  // ---- souls
  T('souls',()=>{reset();equip('souls','ring1','ring');P.souls=0;recalc();const m0=PS.soulMore;const es=[1,2,3].map(i=>mk(i,0,0,.01));for(const e of es)killEnemy(e,null);const m1=PS.soulMore;
   pl.inv=0;hurtPlayer(10,'phys',null,{noBlock:1,noDodge:1});return{souls:P.souls,m0,m1,afterHit:P.souls,dmgUp:G.calc[0]?1:0,ms:PS.speed}});
  // ---- gravity
  T('gravity',()=>{reset();equip('gravity','mh','sword');slotSkill('slam');const e=mk(2.2,0);const x0=e.x;slamAt(pl.x+2.2+1.2,pl.y,G.calc[0],1);return{moved:+(x0-e.x).toFixed(2),x0:+x0.toFixed(2),x1:+e.x.toFixed(2)}});
  // ---- plague
  T('plague',()=>{reset();equip('plague','ring1','ring');const a=mk(1.2,0,0,.01),b=mk(2.5,.4);a.ail.poison.push({t:3,dps:50});a.ail.bleed={t:4,dps:30};killEnemy(a,null);return{poison:b.ail.poison.length,bleed:!!b.ail.bleed}});
  // ---- timewarp
  T('timewarp',()=>{reset();equip('timewarp','chest','robe');slotSkill('cleave');const a=mk(1,0),b=mk(3,1);const r=Math.random;Math.random=()=>0.001;hitEnemy(a,G.calc[0],1);Math.random=r;return{slowB:b.slowT}});
  // ---- midas
  T('midas',()=>{reset();equip('midas','ring1','ring');const gf=PS.goldFind;const e=mk(1,0,2,.01);const n0=G.loot.length;killEnemy(e,null);return{goldFind:gf,gold:G.loot.filter(l=>l.gold!==undefined||l.g!==undefined||l.kind==='gold').length,lootAdded:G.loot.length-n0}});
  // ---- bloodpact
  T('bloodpact',()=>{reset();equip('bloodpact','chest','robe');slotSkill('cleave');const e=mk(1,0);pl.hp=PS.maxLife*.4;const h0=pl.hp;hitEnemy(e,G.calc[0],1);return{regen:PS.regenLife,leech:PS.leechLife,gain:+(pl.hp-h0).toFixed(2),cLeech:G.calc[0].leech}});
  // ---- frostheart
  T('frostheart',()=>{reset();equip('frostheart','helm');const a=mk(1.2,0,0,200),b=mk(2.2,.3);a.ail.chill=2;a.hp=1;const h0=b.hp;killEnemy(a,null);return{dmg:Math.round(h0-b.hp)}});
  // ---- meteor
  T('meteor',()=>{reset();equip('meteor','chest','robe');const e=mk(4,0);const h0=e.hp;pl.metT=.01;step(3);step(40);return{dmg:Math.round(h0-e.hp),metT:+pl.metT.toFixed(2)}});
  // ---- echo
  T('echo',()=>{reset();equip('echo','mh','sword');slotSkill('cleave');const e=mk(1.2,0);pl.act=0;G.cd[0]=0;pl.mp=999;const h0=e.hp;tryUse(0,e.x,e.y);const h1=e.hp;step(20);const h2=e.hp;return{first:Math.round(h0-h1),echo:Math.round(h1-h2)}});
  // ---- legion
  T('legion',()=>{reset();equip('legion','helm');slotSkill('skel');return{minionCount:PS.minionCount,calcN:G.calc[0].proj}});
  T('legion2',()=>{reset();equip('legion','helm');slotSkill('skel');pl.mp=999;G.cd[0]=0;pl.act=0;for(let k=0;k<6;k++){G.cd[0]=0;pl.act=0;tryUse(0,pl.x+3,pl.y)}step(5);return{minions:G.minions.length}});
  // ---- hydra
  T('hydra',()=>{reset();equip('hydra','mh','bow');slotSkill('volley');P.eq.mh=makeItem('mh',30,5,'bow',{my:'hydra'});recalc();const e=mk(4,0);pl.mp=999;pl.act=0;G.cd[0]=0;tryUse(0,e.x,e.y);const n0=G.projs.length;step(40);return{projsAfter:G.projs.length,n0,hurt:e.hp<e.maxhp}});
  // ---- bladestorm
  T('bladestorm',()=>{reset();equip('bladestorm','mh','sword');slotSkill('whirl');OPT.click=false;G.mouse.l=true;const e=mk(1.5,0);pl.mp=999;pl.act=0;G.cd[0]=0;let np=0;for(let i=0;i<60;i++){update(1/30);if(pl.spin&&G.projs.some(p=>p.kind==='blade'))np++}
   G.mouse.l=false;OPT.click=true;return{spin:!!pl.spin,bladeFrames:np,dmg:Math.round(e.maxhp-e.hp)}});
  // ---- bounty
  T('bounty',()=>{reset();equip('bounty','ring1','ring');const rr=PS.itemRarity;const e=mk(1,0,2,.01);const n0=G.loot.length;let extra=0;const sp=spawnLoot;killEnemy(e,null);return{itemRarity:rr,loot:G.loot.length-n0}});
  // ---- ironwill
  T('ironwill',()=>{reset();equip('ironwill','chest','robe');const e=mk(1,0);const h0=e.hp;hurtPlayer(100,'phys',e,{noBlock:1,noDodge:1});return{dmgTaken:PS.dmgTaken,reflect:Math.round(h0-e.hp)}});
  return out;
 });
 for(const k in res)console.log(k.padEnd(12),JSON.stringify(res[k]));
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
