const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1000,height:600}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(600);
 const res=await page.evaluate(()=>{
  const out=[];
  for(const d of [2,6,11,16,21,26,31,36,41,45]){for(let rep=0;rep<2;rep++){
   G.mode='dive';G.dead=false;G.pl.dead=false;enterFloor(d);G.enemies.length=0;
   const f=G.f,ex=f.exit.cx+.5,ey=f.exit.cy+.5;let steps=0,ok=false,start=dist(G.pl.x,G.pl.y,ex,ey);
   for(;steps<9000;steps++){G.pl.hp=PS.maxLife;if(steps%60===0)setDest(ex,ey);update(1/30);if(dist(G.pl.x,G.pl.y,ex,ey)<1.6){ok=true;break}}
   out.push(`d${d} ${ok?'reached':'STUCK'} in ${steps} steps (dist ${start.toFixed(0)})`)}}
  return out});
 console.log(res.join('\n'));console.log(errs.join('\n')||'no errors');await browser.close();
})();
