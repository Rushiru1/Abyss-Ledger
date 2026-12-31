const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1000,height:600}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,400)));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2000);
 const res=await page.evaluate(async()=>{
  const out={};document.getElementById('toast').style.display='none';
  G.mode='dive';P.noReq=true;P.lvl=20;
  // hydra
  enterFloor(6);openPanel('menu');let pl=G.pl;G.enemies.length=0;
  for(const s of EQ_SLOTS)P.eq[s]=null;P.eq.mh=makeItem('mh',30,5,'bow',{my:'hydra'});P.owned.volley=1;P.slots[0]={id:'volley',sup:[]};recalc();
  const B=biomeOf(6);const def=B.en.find(e=>e.ai==='melee')||B.en[0];
  const e=spawnEnemy(def,pl.x+4,pl.y,0,6,{hpMul:500});e.stunT=999;
  let spawned=0;const sp=spawnProj;window.spawnProj=function(p){spawned++;return sp(p)};
  pl.mp=999;pl.act=0;G.cd[0]=0;tryUse(0,e.x,e.y);for(let i=0;i<40;i++)update(1/30);
  out.hydra={spawned,hurt:e.hp<e.maxhp};
  // bosses
  const bosses=[];
  const mods=MODKEYS.slice();out.mods=mods;
  const sums=[];
  for(const mod of ['none',...mods]){
   enterFloor(10);openPanel('menu');pl=G.pl;const keep=G.f.bossE;for(const x of G.enemies)if(x!==keep){x.dead=true};G.projs&&(G.projs.length=0);
   for(const s of EQ_SLOTS)P.eq[s]=null;P.eq.mh=makeItem('mh',30,3,'sword');recalc();P.owned.cleave=1;P.slots[0]={id:'cleave',sup:[]};recalc();
   const b=G.f.bossE;
   if(!b){sums.push([mod,'noboss']);continue}
   if(mod!=='none'){b.mods=[mod]}
   b.x=pl.x+1.2;b.y=pl.y;b.stunT=999;b.inv=0;
   const c=G.calc[0];const hp0=b.hp,sh0=b.shield;
   let dealt=[];for(let i=0;i<30;i++){const h=b.hp+(b.shield||0);hitEnemy(b,c,1);dealt.push(h-(b.hp+(b.shield||0)))}
   const zero=dealt.filter(x=>x<=0).length;
   sums.push([mod,{zeroHits:zero,hp:Math.round(hp0),shield:Math.round(sh0||0),total:Math.round(dealt.reduce((a,b)=>a+b,0)),inv:b.inv,untarget:b.untargetable||0,state:b.state}]);
  }
  out.bosses=sums;
  // DoT on boss
  enterFloor(10);openPanel('menu');pl=G.pl;for(const x of G.enemies)if(x!==G.f.bossE)x.dead=true;
  const b2=G.f.bossE;if(b2){b2.ail.ignite={t:4,dps:500};b2.shield=b2.shield||1000;const h0=b2.hp+b2.shield;for(let i=0;i<60;i++)update(1/30);out.dot={lost:Math.round(h0-(b2.hp+b2.shield))}}
  return out;
 });
 console.log('hydra',JSON.stringify(res.hydra));console.log('mods',res.mods.join(','));
 for(const r of res.bosses)console.log(JSON.stringify(r));
 console.log('dot',JSON.stringify(res.dot));
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
