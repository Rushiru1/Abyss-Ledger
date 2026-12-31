const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,400))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2000);
 const ev=(f,a)=>page.evaluate(f,a);
 const hide=()=>ev(()=>{for(const e of document.querySelectorAll('#tips,.tip,.tipbar,.hint'))e.style.display='none';document.querySelectorAll('.toast').forEach(e=>e.remove())});
 await ev(()=>{enterFloor(7);GL.zoom=1.5});await page.waitForTimeout(2500);
 await ev(()=>{const st=G.objs.find(o=>o.type==='stairs');G.pl.x=st.x;G.pl.y=st.y+5;G.pl.path=null});await page.waitForTimeout(1200);await hide();await page.screenshot({path:'o9_f7.png'});
 // boss floor
 await ev(()=>{enterFloor(10);GL.zoom=1.4});await page.waitForTimeout(2500);
 console.log('boss stairs before:',await ev(()=>G.objs.filter(o=>o.type==='stairs').length));
 await ev(()=>{G.pl.x=G.f.exit.cx+.5;G.pl.y=G.f.exit.cy+4;G.pl.path=null;openBossExits()});
 await page.waitForTimeout(500);await hide();await page.screenshot({path:'o9_boss_rise.png'});
 await page.waitForTimeout(1500);await hide();await page.screenshot({path:'o9_boss.png'});
 console.log('boss stairs after:',await ev(()=>{const s=G.objs.find(o=>o.type==='stairs');return s&&[s.x,s.y,s.m3.scale.y,s.gw.free]}));
 console.log('light',await ev(()=>GL.gwl.intensity.toFixed(2)));
 console.log(errs.join('\n')||'no errors');
 await browser.close();
})();
