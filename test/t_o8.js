const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,400))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2000);
 const ev=(f,a)=>page.evaluate(f,a);
 const shot=async(name,d,off)=>{
  await ev((d)=>{enterFloor(d);GL.zoom=1.5;document.querySelectorAll('#toasts .toast,.toast').forEach(e=>e.remove())},d);await page.waitForTimeout(2500);
  await ev(([off])=>{const st=G.objs.find(o=>o.type==='stairs');G.pl.x=st.x+(off[0]||0);G.pl.y=st.y+off[1];G.pl.path=null},[off]);await page.waitForTimeout(1200);
  await ev(()=>{for(const e of document.querySelectorAll('#tips,.tip,.tipbar,.hint'))e.style.display='none'});
  await page.screenshot({path:name});};
 await shot('o8_f1.png',1,[0,3.8]);
 await shot('o8_f7.png',7,[0,5.2]);
 await shot('o8_f13.png',13,[0,4]);
 // start (stairs up) view
 await ev(()=>{enterFloor(2);GL.zoom=1.4});await page.waitForTimeout(2500);
 await ev(()=>{const up=G.objs.find(o=>o.type==='stairsup');G.pl.x=up.x;G.pl.y=up.y+3.5;G.pl.path=null});await page.waitForTimeout(1200);await page.screenshot({path:'o8_up.png'});
 console.log(errs.join('\n')||'no errors');
 await browser.close();
})();
