const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errs=[];page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,500))});page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,900)));
 await page.goto('file://'+process.cwd()+'/test.html');
 await page.waitForTimeout(800);
 await page.click('#tNew');
 await page.waitForTimeout(600);
 await page.evaluate(()=>{
  window.setup=function(lvl){
   P.lvl=lvl;P.points=lvl-1;
   for(const k of SKORDER)P.owned[k]=1;for(const k of SUPORDER)P.sup[k]=1;
   let guard=0;while(P.points>0&&guard++<2000){const c=TREE.nodes.filter(n=>canAlloc(n.id));if(!c.length)break;const n=c[Math.floor(Math.random()*c.length)];P.tree.push(n.id);P.points--}
   const ks=[['mh','sword'],['oh','shield'],['helm'],['chest'],['boots'],['belt'],['ring'],['ring'],['amulet'],['flaskL'],['flaskM']];
   const keys=['mh','oh','helm','chest','boots','belt','ring1','ring2','amulet','flaskL','flaskM'];
   ks.forEach((k,i)=>{const it=makeItem(k[0],Math.max(1,lvl),[2,3,4,5][i%4],k[1]);P.eq[keys[i]]=it});
   recalc();refreshPlayerSprite();G.pl.hp=PS.maxLife;G.pl.mp=PS.maxMana;
  };
  window.runBot=function(depth,steps,god,slots){
   G.mode='dive';G.dead=false;G.pl.dead=false;enterFloor(depth);
   if(slots){for(let i=0;i<5;i++)P.slots[i]={id:slots[i]||null,sup:[]};recalc()}
   const st={kills0:P.stats.kills,loot:0,interacts:0,minHp:1e9};
   for(let s=0;s<steps;s++){
    if(god){G.pl.hp=PS.maxLife;G.pl.mp=PS.maxMana}
    update(1/30);syncVis();
    if(G.dead){st.dead=true;break}
    if(s%4===0){
     const pl=G.pl;let tgt=nearestEnemy(pl.x,pl.y,40);
     // interact with objects
     for(const o of G.objs.slice()){if(o.act&&dist(pl.x,pl.y,o.x,o.y)<18&&o.type!=='portal'&&!(o.type==='stairs')){pl.x=o.x+.6;pl.y=o.y;if(!walkable(G.f,pl.x,pl.y)){pl.x=o.x;pl.y=o.y}interact(o);st.interacts++}}
     for(const l of G.loot.slice()){if(dist(pl.x,pl.y,l.x,l.y)<30){pickupLoot(l);st.loot++}}
     if(tgt){const a=Math.atan2(pl.y-tgt.y,pl.x-tgt.x);const tx=tgt.x+Math.cos(a)*3,ty=tgt.y+Math.sin(a)*3;if(walkable(G.f,tx,ty)){pl.x=tx;pl.y=ty}
      for(let i=0;i<5;i++)tryUse(i,tgt.x,tgt.y)}
    }
    if(s%30===0)useFlask('flaskL');
   }
   return Object.assign(st,{kills:P.stats.kills-st.kills0,enemies:G.enemies.filter(e=>!e.dead).length,bag:P.bag.items.length,gold:P.gold,deadFlag:G.dead,boss:!!G.f.bossE,bossHp:G.f.bossE?Math.round(G.f.bossE.hp/G.f.bossE.maxhp*100):null,lvl:P.lvl,floor:G.depth});
  };
  window.__ok=1;
 });
 const out=[];
 await page.evaluate(()=>setup(30));
 const ids=await page.evaluate(()=>SKORDER);
 for(let k=0;k<ids.length;k+=4){
  const sl=ids.slice(k,k+4).concat(['cleave']);
  for(const wp of ['sword','bow']){
   try{const r=await page.evaluate(([sl,wp])=>{
     const it=makeItem('mh',28,4,wp);P.eq.mh=it;if(wp==='bow'){P.eq.oh=makeItem('oh',28,3,'quiver')}else{P.eq.oh=makeItem('oh',28,3,'shield')}
     recalc();
     for(let i=0;i<5;i++){}
     G.mode='dive';
     const res=runBot(8,500,true,sl);
     // supports: random
     for(let i=0;i<5;i++){const id=P.slots[i].id;if(id)P.slots[i].sup=SUPORDER.filter(s=>supOK(s,id)).sort(()=>Math.random()-.5).slice(0,4)}
     recalc();
     const dps=G.calc.map(c=>c?Math.round(c.dps):null);
     let n=0;for(let s=0;s<400;s++){G.pl.hp=PS.maxLife;G.pl.mp=PS.maxMana;update(1/30);if(s%4===0){const t=nearestEnemy(G.pl.x,G.pl.y,40);if(t){const a=Math.atan2(G.pl.y-t.y,G.pl.x-t.x);const tx=t.x+Math.cos(a)*3,ty=t.y+Math.sin(a)*3;if(walkable(G.f,tx,ty)){G.pl.x=tx;G.pl.y=ty}for(let i=0;i<5;i++)tryUse(i,t.x,t.y)}}}
     return JSON.stringify({sl,wp,dps,kills:res.kills,minions:G.minions.length});
    },[sl,wp]);out.push(r)}catch(e){out.push('ERR '+sl.join(',')+' '+wp+': '+e.message.slice(0,200)+' | '+(e.stack||'').split('\n').slice(1,4).join(' ; ').slice(0,300))}
  }
 }
 console.log(out.join('\n'));
 console.log(errs.slice(0,10).join('\n')||'no console errors');
 await page.screenshot({path:'p_dive.png'});
 await browser.close();
})();
