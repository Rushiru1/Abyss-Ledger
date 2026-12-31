const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(1200);
 const ev=(f,a)=>page.evaluate(f,a);
 console.log(JSON.stringify(await ev(()=>{
  P.eq.chest=makeItem('chest',12,4);computeStats();const a=[PS.maxLife,PS.armor,PS.evasion,PS.dmgPct,Object.keys(PS).length];const it=P.eq.chest;
  const stats=JSON.stringify(it.stats||it.affix||Object.keys(it));
  it.up=3;computeStats();const b=[PS.maxLife,PS.armor,PS.evasion,PS.dmgPct];
  return{a,b,stats:stats.slice(0,400),keys:Object.keys(it)}})));
 console.log(JSON.stringify(await ev(()=>{const out={};for(let l=2;l<=10;l++){const u=VUP[l];out[l]={res:u.res,gold:u.gold,rn:u.rn,need:u.need}}return out})));
 console.log(errs.join('\n'));await browser.close();
})();
