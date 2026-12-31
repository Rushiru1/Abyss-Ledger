const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const page=await browser.newPage({viewport:{width:1100,height:680}});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2500);
 const R=await page.evaluate(async()=>{
  window.PL={};const op=AU.play.bind(AU);AU.play=function(n,o){const v=op(n,o);if(v)PL[n]=(PL[n]||0)+1;return v};
  const pl=G.pl;const x0=pl.x,y0=pl.y;G.keys.KeyD=true;
  for(let i=0;i<60;i++){update(1/30);audFrame(1/30);await new Promise(r=>setTimeout(r,33))}
  G.keys.KeyD=false;return {dist:Math.hypot(pl.x-x0,pl.y-y0),steps:PL.step||0,moving:pl.moving}});
 console.log(JSON.stringify(R));await browser.close();
})();
