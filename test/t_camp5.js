const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,800)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,400))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(3500);
 const ev=(f,a)=>page.evaluate(f,a);
 const hide=()=>ev(()=>{for(const e of document.querySelectorAll('#tips,.tip,.tipbar,.hint,.toast'))e.style.display='none'});
 console.log(JSON.stringify(await ev(()=>({mode:G.mode,W:G.f.W,H:G.f.H,bld:V.bld.length,pl:[+G.pl.x.toFixed(1),+G.pl.y.toFixed(1)],relief:(()=>{let mn=9,mx=-9;for(let x=0;x<G.f.W;x++)for(let z=0;z<G.f.H;z++)if(G.f.g[z*G.f.W+x]>0){const h=gH(x+.5,z+.5);mn=Math.min(mn,h);mx=Math.max(mx,h)}return[+mn.toFixed(2),+mx.toFixed(2)]})(),tris:GL.terr.mesh.geometry.attributes.position.count/3|0}))));
 await ev(()=>{G.mouse&&0;GL.zoom=2.6});await page.waitForTimeout(1500);await hide();await page.screenshot({path:'camp5_a.png'});
 await ev(()=>{G.pl.x=64;G.pl.y=41;G.pl.path=null;GL.zoom=1.6});await page.waitForTimeout(1500);await hide();await page.screenshot({path:'camp5_b.png'});
 await ev(()=>{G.pl.x=G.pl.x;G.pl.y=G.pl.y;});
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
