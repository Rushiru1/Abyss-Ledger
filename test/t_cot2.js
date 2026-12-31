const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1100,height:680}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,400)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2500);
 const R=await page.evaluate(async()=>{
  const out={};
  P.lvl=30;P.noReq=true;for(const k of Object.keys(SUP))P.sup[k]=1;for(const k of SKORDER)P.owned[k]=1;
  G.mode='dive';enterFloor(5);G.enemies.length=0;G.pl.dead=false;const pl=G.pl;
  window.TR=[];const orig=execTrig;execTrig=function(c,e){window.TR.push([c.sk.n,e.id]);return orig(c,e)};
  const step=n=>{for(let i=0;i<n;i++)update(1/30)};
  const mk=(dx,dy)=>{const e=spawnEnemy(G.f.B.en[0],pl.x+dx,pl.y+dy,0,5,{hpMul:300});e.aggro=false;e.spd=0;return e};
  // fireball in slot0, meteor with cast on ignite in slot1
  P.slots=[{id:'fireball',sup:[]},{id:'meteor',sup:['cotignite']},{id:null,sup:[]},{id:null,sup:[]},{id:null,sup:[]}];recalc();
  out.calc=G.calc.map(c=>c&&{id:c.sk&&c.sk.n,cot:c.cot,cost:c.cost,cd:c.cd,ign:c.ail&&c.ail.ignite});
  const e=mk(6,0);
  // force ignite on the fireball
  G.calc[0].ail.ignite=100;
  pl.mp=PS.maxMana;G.cd=[0,0,0,0,0];
  let fired=0,tr=0;
  for(let n=0;n<10;n++){
    pl.mp=PS.maxMana;G.cd=[0,0,0,0,0];pl.act=0;e.hp=e.maxhp=1e9;e.x=pl.x+6;e.y=pl.y;e.ail={poison:[]};window.TR.length=0;
    const ok=tryUse(0,e.x,e.y);step(60);
    out['try'+n]={ok,tr:window.TR.length,ign:!!e.ail.ignite,mp:Math.round(pl.mp)};
    G.time+=3;
  }
  return out});
 console.log(JSON.stringify(R,null,1).slice(0,2500));
 console.log(errs.length?errs.join('\n'):'no errors');await browser.close();
})();
