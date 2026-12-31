const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1100,height:680}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2500);
 const ev=f=>page.evaluate(f);
 await ev(()=>{V.lvl=6;P.gold=1e6;for(const k of VRORD)V.res[k]=5000;V.cap=1e9;for(const o of V.obst)V.cleared.push(o.y*CAMP_W+o.x);campMakeOcc(G.f);campRebuildG();campBuildScenery(G.f);
  const list=['cottage','cottage','cottage','woodcamp','storehouse','bakery','tavern','barracks','smithy','market','mine'];
  const cand=[];for(let y=30;y<CAMP_H-20;y+=1)for(let x=20;x<CAMP_W-30;x+=1)cand.push([x,y,Math.hypot(x-HUB.x,(y-HUB.y)*1.3)]);cand.sort((a,b)=>a[2]-b[2]);
  for(const t of list){for(const c of cand){if(campValid(t,c[0],c[1]).ok){const b=vAddBld(t,c[0],c[1]);campMakeOcc(G.f);campRebuildG();campMesh(b,true);break}}}
  campOverlay();vAssign();G.pl.x=HUB.x+.5;G.pl.y=HUB.y-4;GL.zoom=1.3});
 await ev(()=>{bmOn(true);bmSelect('move');CAMP.ovl.visible=false;GL.zoom=3;G.bm.cx=HUB.x+.5;G.bm.cz=HUB.y-2});
 await page.waitForTimeout(3500);await page.screenshot({path:'s13_a.png'});
 await ev(()=>{G.bm.cx=HUB.x+.5;G.bm.cz=HUB.y+14});await page.waitForTimeout(2500);await page.screenshot({path:'s13_b.png'});
 await ev(()=>{G.bm.cx=HUB.x-14;G.bm.cz=HUB.y-6});await page.waitForTimeout(2500);await page.screenshot({path:'s13_c.png'});
 await ev(()=>{G.bm.cx=HUB.x+16;G.bm.cz=HUB.y-6});await page.waitForTimeout(2500);await page.screenshot({path:'s13_d.png'});
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
