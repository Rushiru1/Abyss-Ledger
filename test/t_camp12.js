const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,500)));
 const t0=Date.now();
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(5000);
 const ev=(f,a)=>page.evaluate(f,a);const log=(k,v)=>console.log(k.padEnd(16),JSON.stringify(v));
 log('load ms',Date.now()-t0);
 log('mode',await ev(()=>({mode:G.mode,W:G.f.W,H:G.f.H,pl:[+G.pl.x.toFixed(1),+G.pl.y.toFixed(1)],tris:GL.ren.info.render.triangles,ver:V.ver,bld:V.bld.map(b=>[b.t,b.x,b.y]),obst:V.obst&&V.obst.length,roads:V.roads.length,wk:CAMP.wk.length})));
 await ev(()=>{document.getElementById('toast').style.display='none'});
 await page.waitForTimeout(800);await page.screenshot({path:'c12_start.png'});
 // the door
 await ev(()=>{G.pl.x=DOOR_P.x;G.pl.y=DOOR_P.y+8});await page.waitForTimeout(1500);await page.screenshot({path:'c12_door.png'});
 // tour of fixtures: positions walkable?
 log('fixtures',await ev(()=>FIXT.map(fx=>[fx.npc,walkable(G.f,fx.nx,fx.ny),!blockedAt(fx.nx,fx.ny,.3)])));
 log('props',await ev(()=>({stash:walkable(G.f,STASH_P.x,STASH_P.y),sign:walkable(G.f,SIGN_P.x,SIGN_P.y),gate:walkable(G.f,GATE_P.x,GATE_P.y),door:walkable(G.f,DOOR_P.x,DOOR_P.y+4),hub:walkable(G.f,HUB.x+.5,HUB.y+6.4)})));
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
