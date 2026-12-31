const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2000);
 const ev=(f,a)=>page.evaluate(f,a);
 await ev(()=>{GL.zoom=1.5;G.pl.x=34.5;G.pl.y=19});await page.waitForTimeout(800);
 const info=await ev(()=>{const out=[];for(const h of [0,1,2.4,4]){const p=projectToScreen(34.5,h,12.7);const gp=groundPoint(p.x,p.y);const g=G.objs.find(o=>o.type==='gate');out.push({h,sx:Math.round(p.x),sy:Math.round(p.y),gx:+gp.x.toFixed(1),gz:+gp.z.toFixed(1),hit:g.hit(gp.x,gp.z),act:g.act})}return out});
 console.log(JSON.stringify(info));
 console.log('hover',await ev(()=>String(G.hover)));
 const p=info[1];await page.mouse.click(p.sx,p.sy);await page.waitForTimeout(100);
 console.log('goal',await ev(()=>G.pl.goal?G.pl.goal.type:null));
 await page.waitForTimeout(4000);
 console.log('panel',await ev(()=>anyPanel()),await ev(()=>[G.pl.x.toFixed(1),G.pl.y.toFixed(1)]));
 console.log(errs.join('\n')||'no errors');
 await browser.close();
})();
