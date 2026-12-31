const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,400))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2000);
 const ev=(f,a)=>page.evaluate(f,a);
 await ev(()=>{document.querySelectorAll('.tip,#tips,.tutorial').forEach(e=>e.style.display='none');GL.zoom=1.05;G.pl.x=DOOR_P.x;G.pl.y=DOOR_P.y+5.6});await page.waitForTimeout(900);
 await page.screenshot({path:'o3_door.png'});
 // interaction: click on the door
 await ev(()=>{G.pl.x=DOOR_P.x;G.pl.y=GATE_P.y+1.5});await page.waitForTimeout(400);
 const o=await ev(()=>{const g=G.objs.find(o=>o.type==='gate');return {act:g.act,prompt:g.prompt,x:g.x,y:g.y}});console.log(JSON.stringify(o));
 await page.keyboard.press('KeyF');await page.waitForTimeout(500);
 console.log('panel open after F:',await ev(()=>anyPanel()));
 await page.screenshot({path:'o3_panel.png'});
 await page.keyboard.press('Escape');await page.waitForTimeout(300);
 // click on door in world
 const sc=await ev(()=>{const p=projectToScreen(DOOR_P.x,0.2,DOOR_P.y+1.5);return p});console.log(JSON.stringify(sc));
 await page.mouse.click(sc.x,sc.y);await page.waitForTimeout(1500);
 console.log('after click panel:',await ev(()=>anyPanel()),'pl',await ev(()=>[G.pl.x.toFixed(1),G.pl.y.toFixed(1)]));
 console.log(errs.join('\n')||'no errors');
 await browser.close();
})();
