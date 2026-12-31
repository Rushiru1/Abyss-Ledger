const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1100,height:680}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,400)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2500);
 const fails=[];const ok=(c,m)=>{if(!c){fails.push(m);console.log('FAIL',m)}else console.log('ok  ',m)};
 const R=await page.evaluate(async()=>{
  const out={};
  P.lvl=30;P.noReq=true;for(const k of Object.keys(SUP))P.sup[k]=1;for(const k of SKORDER)P.owned[k]=1;
  G.mode='dive';enterFloor(5);G.enemies.length=0;G.pl.dead=false;const pl=G.pl;
  window.TR=[];const orig=execTrig;execTrig=function(c,e){window.TR.push([c.sk.n,e.id]);return orig(c,e)};
  const step=n=>{for(let i=0;i<n;i++)update(1/30)};
  const mk=(dx,dy,hp)=>{const e=spawnEnemy(G.f.B.en[0],pl.x+dx,pl.y+dy,0,5,{hpMul:hp||300});e.aggro=false;e.spd=0;return e};
  const setup=(sl)=>{P.slots=sl.concat([{id:null,sup:[]},{id:null,sup:[]},{id:null,sup:[]},{id:null,sup:[]},{id:null,sup:[]}]).slice(0,5);recalc();G.trigT=[0,0,0,0,0];G.trigMsgT=[0,0,0,0,0];window.TR.length=0;pl.mp=PS.maxMana;G.cd=[0,0,0,0,0];pl.act=0;G.time+=5};
  // A. fireball ignites -> meteor (cast on ignite) fires, even when the fireball kills the target
  setup([{id:'fireball',sup:[]},{id:'meteor',sup:['cotignite']}]);G.calc[0].ail.ignite=100;
  let e=mk(6,0,1);e.hp=e.maxhp=1;const ok1=tryUse(0,e.x,e.y);step(40);
  out.lethal={ok:ok1,tr:window.TR.map(t=>t[0]),dead:e.dead||e.hp<=0};
  // B. cd of the carrying skill no longer limits it: two ignites 0.6s apart -> two casts
  setup([{id:'fireball',sup:[]},{id:'meteor',sup:['cotignite']}]);G.calc[0].ail.ignite=100;
  e=mk(6,0,1e5);e.hp=e.maxhp=1e12;hitEnemyDmg(e,{phys:0,fire:5,cold:0,light:0,pois:0},G.calc[0],false);step(20);hitEnemyDmg(e,{phys:0,fire:5,cold:0,light:0,pois:0},G.calc[0],false);step(10);
  out.twice=window.TR.length;
  // C. one gem on three different skills, all fire from one ailment
  setup([{id:'cleave',sup:['cotshock']},{id:'nova',sup:['cotshock']},{id:'arc',sup:['cotshock']},{id:'fireball',sup:[]}]);
  e=mk(6,0,1e5);e.hp=e.maxhp=1e12;G.calc[3].ail.shock=100;hitEnemyDmg(e,{phys:0,fire:5,cold:0,light:0,pois:0},G.calc[3],false);step(10);
  out.three=window.TR.map(t=>t[0]).sort();
  // D. different gems on different skills: ailment from one skill triggers a skill with another gem, whose ailment can trigger a third, none repeats
  setup([{id:'fireball',sup:[]},{id:'nova',sup:['cotignite']},{id:'arc',sup:['cotchill']},{id:'meteor',sup:['cotshock']}]);
  G.calc[0].ail.ignite=100;G.calc[1].ail.chill=100;G.calc[2].ail.shock=100;G.calc[3].ail.ignite=100;
  e=mk(6,0,1e5);e.hp=e.maxhp=1e12;hitEnemyDmg(e,{phys:0,fire:5,cold:0,light:0,pois:0},G.calc[0],false);step(30);
  out.chain=window.TR.map(t=>t[0]);
  // E. ailment spreading from a dying enemy triggers it (wildfire)
  setup([{id:'meteor',sup:['cotignite']}]);PS.f.wildfire=true;
  const a=mk(6,0,1),b=mk(7,0,1e5);b.hp=b.maxhp=1e12;a.hp=a.maxhp=1;a.ail.ignite={t:4,dps:5};killEnemy(a,null);step(10);PS.f.wildfire=false;
  out.spread=window.TR.length;
  return out});
 console.log(JSON.stringify(R));
 ok(R.lethal.ok&&R.lethal.tr.length===1&&R.lethal.tr[0]==='Meteor Strike','fireball ignite triggers Meteor (carrying the gem) even on a killing blow: '+JSON.stringify(R.lethal));
 ok(R.twice===2,'carrying skill cooldown no longer limits it, two ignites 0.6s apart give two casts ('+R.twice+')');
 ok(R.three.length===3,'one ailment triggers every skill that carries the gem: '+R.three.join(','));
 ok(R.chain.length>=2&&R.chain.length<=4&&new Set(R.chain).size===R.chain.length,'chains reach other Cast-on skills but never repeat a skill: '+R.chain.join(' > '));
 ok(R.spread>=1,'spread ailments trigger ('+R.spread+')');
 console.log(errs.length?errs.join('\n'):'no errors');await browser.close();process.exit(fails.length?1:0);
})();
