const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1100,height:680}});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2500);
 const R=await page.evaluate(async()=>{
  P.lvl=30;P.noReq=true;for(const k of Object.keys(SUP))P.sup[k]=1;for(const k of SKORDER)P.owned[k]=1;
  G.mode='dive';enterFloor(5);G.enemies.length=0;G.pl.dead=false;const pl=G.pl;
  const log=[];const oh=hitEnemyDmg;hitEnemyDmg=function(e,d,c,crit,o){const r=oh(e,d,c,crit,o);log.push(['hit',c.sk.n,!!c.trig,(c.trigChain||[]).join(),Math.round(r),JSON.stringify(c.ail)]);return r};
  const ot=trigAil;trigAil=function(k,e,s){log.push(['trig',k,s&&s.sk&&s.sk.n,((s&&s.trigChain)||[]).join()]);return ot(k,e,s)};
  const step=n=>{for(let i=0;i<n;i++)update(1/30)};
  P.slots=[{id:'fireball',sup:[]},{id:'nova',sup:['cotignite']},{id:'arc',sup:['cotchill']},{id:'meteor',sup:['cotshock']},{id:null,sup:[]}];recalc();
  G.trigT=[0,0,0,0,0];pl.mp=PS.maxMana;G.time+=5;
  G.calc[0].ail.ignite=100;G.calc[1].ail.chill=100;G.calc[2].ail.shock=100;G.calc[3].ail.ignite=100;
  const e=spawnEnemy(G.f.B.en[0],pl.x+6,pl.y,0,5,{hpMul:1e5});e.aggro=false;e.spd=0;e.hp=e.maxhp=1e12;
  const oe=execTrig;execTrig=function(c,e){log.push(['execTrig',c.sk.n,c.sk.kind,'enemy',e.x.toFixed(1),e.y.toFixed(1),e.dead,e.inv,e.hp>0,'pl',pl.x.toFixed(1),pl.y.toFixed(1),'near',!!nearestEnemy(e.x,e.y,5),"chain",c.trigChain]);try{return oe(c,e)}catch(x){log.push(['ERR',x.message,x.stack.slice(0,200)])}};
  hitEnemyDmg(e,{phys:0,fire:5,cold:0,light:0,pois:0},G.calc[0],false);step(30);
  return log});
 console.log(R.map(r=>r.join(' | ')).join('\n'));await browser.close();
})();
