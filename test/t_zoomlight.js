const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,500)));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2500);
 const ev=(f,a)=>page.evaluate(f,a);
 const floors=(process.argv[2]||'3,12').split(',').map(Number);
 for(const d of floors){
  await ev(d=>{document.getElementById('toast').style.display='none';G.mode='dive';enterFloor(d);G.enemies.length=0;G.pl.inv=999},d);await page.waitForTimeout(700);
  for(const z of [1.22,1.7]){await ev(z=>{GL.zoom=z},z);await page.waitForTimeout(1200);
   console.log('floor',d,'zoom',z,JSON.stringify(await ev(()=>({fog:[GL.scene.fog.near,GL.scene.fog.far],hemi:GL.hemi.intensity,lamp:GL.lamp.intensity,sun:GL.sun.intensity}))));
   await page.screenshot({path:`zl_${d}_${z}.png`})}
 }
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
