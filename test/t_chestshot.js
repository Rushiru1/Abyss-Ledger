const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1000,height:640}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(1500);
 let i=0;
 for(const d of [9,10,21]){
  const ok=await page.evaluate((d)=>{enterFloor(d);const c=G.objs.find(o=>o.type==='chest');if(!c)return false;G.pl.x=c.x;G.pl.y=c.y+.05;G.pl.x=c.x+3.2;G.enemies.length=0;GL.zoom=.62;return true},d);
  await page.waitForTimeout(1200);await page.screenshot({path:`chest15_${i++}.png`});
 }
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
