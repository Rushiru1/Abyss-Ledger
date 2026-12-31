const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1100,height:660}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(1500);
 const ev=(f,a)=>page.evaluate(f,a);
 for(const d of [6,17,31]){
  await ev((d)=>{document.getElementById('toast').style.display='none';
   G.mode='dive';enterFloor(d);G.enemies.length=0;G.pl.inv=999;
   const o=G.objs.find(o=>o.type==='stairs');
   let best=null;for(let r=3.5;r<7&&!best;r+=.5)for(let a=0;a<16;a++){const x=o.x+Math.cos(a/16*6.283)*r,y=o.y+Math.sin(a/16*6.283)*r;if(walkable(G.f,x,y)){best=[x,y];break}}
   if(best){G.pl.x=best[0];G.pl.y=best[1]}GL.zoom=1.35;window._o=[o.x,o.y]},d);
  await page.waitForTimeout(1800);
  await page.screenshot({path:`dshot2_${d}.png`});
  console.log(d,await ev(()=>window._o));
 }
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
