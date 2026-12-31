const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:800,height:500}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(500);
 const res=await page.evaluate(()=>{
  const out=[];
  function run(depth,secs){
   G.mode='dive';G.dead=false;G.pl.dead=false;enterFloor(depth);G.pl.hp=PS.maxLife;G.pl.mp=PS.maxMana;G.pl.inv=0;
   const k0=P.stats.kills,l0=P.lvl;let t=0,flasks=0;
   while(t<secs&&!G.dead){
    const pl=G.pl,dt=1/30;t+=dt;
    // wake: move toward nearest enemy (melee when weapon melee), use skills
    const e=nearestEnemy(pl.x,pl.y,60);
    if(e){const d=dist(pl.x,pl.y,e.x,e.y);
     if(d>1.6){let fd=null;if(los(pl.x,pl.y,e.x,e.y))fd=[e.x-pl.x,e.y-pl.y];else{const pth=bfsPath(pl.x,pl.y,e.x,e.y);if(pth&&pth.length)fd=[pth[Math.min(1,pth.length-1)][0]-pl.x,pth[Math.min(1,pth.length-1)][1]-pl.y]}if(fd){const l=Math.hypot(fd[0],fd[1])||1;moveEnt(pl,fd[0]/l*pl.spd*PS.speed*dt,fd[1]/l*pl.spd*PS.speed*dt)}}
     if(d<2.3){tryUse(0,e.x,e.y)}
     else if(d<9)tryUse(1,e.x,e.y);
     if(d<12&&P.slots[2].id)tryUse(2,e.x,e.y);
    }
    // pickup & interact
    for(const l of G.loot.slice())if(dist(pl.x,pl.y,l.x,l.y)<1.5)pickupLoot(l);
    if(pl.hp<PS.maxLife*.45&&P.eq.flaskL.charges>=12&&!P.buffs.hotL){useFlask('flaskL');flasks++}
    if(P.points>0){const c=TREE.nodes.filter(n=>canAlloc(n.id));if(c.length){const n=c[Math.floor(Math.random()*c.length)];P.tree.push(n.id);P.points--;recalc()}}
    update(dt);
    if(G.dead)break;
   }
   return {depth,dead:!!G.dead,secs:Math.round(t),kills:P.stats.kills-k0,lvlUp:P.lvl-l0,hp:Math.round(G.pl.hp),maxhp:PS.maxLife,flasks};
  }
  for(let rep=0;rep<3;rep++){for(const d of [1,2,3]){out.push(run(d,150))}}
  return out;
 });
 console.log(res.map(r=>JSON.stringify(r)).join('\n'));console.log(errs.join('\n')||'ok');
 await browser.close();
})();
