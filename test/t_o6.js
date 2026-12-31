const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2000);
 const ev=(f,a)=>page.evaluate(f,a);
 await ev(()=>{enterFloor(4);GL.zoom=1.5});await page.waitForTimeout(800);
 const info=await ev(()=>{const st=G.objs.find(o=>o.type==='stairs');G.pl.x=st.x+.3;G.pl.y=st.y+3.5;return {st:[st.x,st.y]}});console.log(JSON.stringify(info));
 await page.waitForTimeout(800);
 const sp=await ev(()=>{const st=G.objs.find(o=>o.type==='stairs');const p=projectToScreen(st.x,1.4,st.y-1.2);const gp=groundPoint(p.x,p.y);return {p,gp:[gp.x,gp.z],hit:st.hit(gp.x,gp.z),act:st.act,hover:String(G.hover),over:(()=>{const e=document.elementFromPoint(p.x,p.y);return e?e.id+'|'+e.className:null})()}});
 console.log(JSON.stringify(sp));
 await page.mouse.click(sp.p.x,sp.p.y);await page.waitForTimeout(150);
 console.log('goal',await ev(()=>G.pl.goal&&G.pl.goal.type),'dest',await ev(()=>JSON.stringify(G.pl.dest||G.pl.path&&G.pl.path.slice(-1))));
 await page.waitForTimeout(3000);
 console.log('depth',await ev(()=>G.depth),'pl',await ev(()=>[G.pl.x.toFixed(1),G.pl.y.toFixed(1)]));
 console.log(errs.join('\n')||'no errors');
 await browser.close();
})();
