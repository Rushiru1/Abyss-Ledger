const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1100,height:660}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(1500);
 const ev=(f,a)=>page.evaluate(f,a);
 for(const [d,what] of [[6,'stairs'],[12,'chest'],[22,'chest']]){
  await ev(([d,what])=>{document.querySelectorAll('#tips,.tip,.tipbar,.hint,.toast').forEach(e=>e.style.display='none');
   G.mode='dive';enterFloor(d);G.enemies.length=0;G.pl.inv=999;
   const o=what==='stairs'?G.objs.find(o=>o.type==='stairs'):(G.objs.find(o=>o.type==='chest'&&!o.open)||G.objs.find(o=>o.type==='chest')||G.objs.find(o=>o.type==='stairs'));
   const tx=o.x,ty=o.y;
   // stand next to it on a walkable tile
   let best=null;for(let r=2;r<5&&!best;r+=.5)for(let a=0;a<12;a++){const x=tx+Math.cos(a/12*6.283)*r,y=ty+Math.sin(a/12*6.283)*r;if(walkable(G.f,x,y)){best=[x,y];break}}
   if(best){G.pl.x=best[0];G.pl.y=best[1]}GL.zoom=1.2;window._o=[o.type,o.x,o.y]},[d,what]);
  await page.waitForTimeout(1600);
  await page.screenshot({path:`dshot_${d}.png`});
  console.log(d,await ev(()=>window._o));
 }
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
