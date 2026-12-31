const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,400))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2000);
 const ev=(f,a)=>page.evaluate(f,a);
 const hide=()=>ev(()=>{for(const e of document.querySelectorAll('#tips,.tip,.tipbar,.hint'))e.style.display='none'});
 await ev(()=>{enterFloor(10);GL.zoom=1.45;G.enemies.length=0;G.pl.inv=99});await page.waitForTimeout(1500);
 await ev(()=>{openBossExits();G.enemies.length=0;const s=G.objs.find(o=>o.type==='stairs');G.pl.x=s.x;G.pl.y=s.y+4.8;G.pl.path=null});
 await page.waitForTimeout(450);await hide();await page.screenshot({path:'o10_rise.png'});
 await page.waitForTimeout(2200);await ev(()=>{G.enemies.length=0});await hide();await page.screenshot({path:'o10_boss.png'});
 await ev(()=>{enterFloor(7);GL.zoom=1.5;const st=G.objs.find(o=>o.type==='stairs');G.pl.x=st.x;G.pl.y=st.y+4.2;G.pl.path=null;G.enemies.length=0});await page.waitForTimeout(1500);await hide();await page.screenshot({path:'o10_f7.png'});
 console.log(errs.join('\n')||'no errors');
 await browser.close();
})();
