const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,400))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2500);
 const ev=(f,a)=>page.evaluate(f,a);
 console.log(JSON.stringify(await ev(()=>({items:campScenery(G.f).length,tris:CAMP.nat.userData.tris}))));
 await ev(()=>{GL.zoom=1.3;G.pl.x=34.5;G.pl.y=17.5});await page.waitForTimeout(700);await page.screenshot({path:'o2_door.png'});
 await ev(()=>{GL.zoom=3.2;G.pl.x=34;G.pl.y=28});await page.waitForTimeout(700);await page.screenshot({path:'o2_wide.png'});
 console.log(errs.join('\n')||'no errors');
 await browser.close();
})();
