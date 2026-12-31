const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,400)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(600);
 await page.evaluate(()=>{P.inDive=false;startDive(6)});await page.waitForFunction(()=>G.mode==='dive'&&G.objs.length>0,null,{timeout:8000});await page.waitForTimeout(1800);
 await page.evaluate(()=>{G.pl.hp=1e9;PS.maxLife=1e9;const pl=G.pl;const spots=[[3,0,12],[3.4,1.8,60],[2.4,-2.2,400],[4.6,.2,20]];for(const s of spots)for(let a=0;a<12;a++){const x=pl.x+s[0],y=pl.y+s[1];if(walkable(G.f,x,y)){spawnLoot(x,y,{gold:s[2]});break}}
  window.__g0=P.gold});
 await page.waitForTimeout(250);await page.screenshot({path:'coin_a.png'});
 await page.waitForTimeout(500);await page.screenshot({path:'coin_b.png'});
 const r=await page.evaluate(()=>({loot:G.loot.length,tiers:G.loot.map(l=>l.vis&&l.vis.sp&&l.vis.sp.shape)}));console.log(JSON.stringify(r));
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
