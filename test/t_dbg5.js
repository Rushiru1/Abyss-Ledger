const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(3500);
 const ev=(f,a)=>page.evaluate(f,a);
 const hide=()=>ev(()=>{for(const e of document.querySelectorAll('#tips,.tip,.tipbar,.hint,.toast,#hud,#top'))e.style.display='none'});
 await ev(()=>{G.pl.x=47;G.pl.y=36;G.pl.path=null;GL.zoom=1.6});await page.waitForTimeout(1200);await hide();
 await page.screenshot({path:'dbg_0.png'});
 await ev(()=>{CAMP.gmesh.visible=false});await page.waitForTimeout(400);await page.screenshot({path:'dbg_1.png'});
 await ev(()=>{CAMP.gmesh.visible=true;GL.terr.mesh.visible=false});await page.waitForTimeout(400);await page.screenshot({path:'dbg_2.png'});
 console.log(errs.join('\n')||'ok');await browser.close();
})();
