const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,500)));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(4000);
 const ev=(f,a)=>page.evaluate(f,a);const log=(k,v)=>console.log(k.padEnd(16),JSON.stringify(v));
 await ev(()=>{document.getElementById('toast').style.display='none'});
 log('build ms',await ev(()=>{const t=performance.now();buildCamp();return Math.round(performance.now()-t)}));
 log('geo',await ev(()=>{let n=0,t=0;GL.scene.traverse(o=>{if(o.isMesh&&o.geometry){n++;const g=o.geometry;t+=(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)}});return{meshes:n,tris:Math.round(t)}}));
 // zoomed-out view and build mode screenshots
 await ev(()=>{GL.zoom=1.7});await page.waitForTimeout(1200);await page.screenshot({path:'c12_wide.png'});
 // build a bunch of buildings to see sizes
 await ev(()=>{V.lvl=10;P.gold=1e6;for(const k of VRORD)V.res[k]=5000;V.cap=1e9;});
 const placed=await ev(()=>{const out=[];for(const o of V.obst)V.cleared.push(o.y*CAMP_W+o.x);campMakeOcc(G.f);campRebuildG();campBuildScenery(G.f);
   const list=['cottage','cottage','manor','barracks','woodcamp','quarry','mine','storehouse','farm','bakery','smithy','well','market','tavern','shrine','guardpost','fountain','guildhall','library','townhall','temple'];
   const cand=[];for(let y=20;y<CAMP_H-10;y+=2)for(let x=10;x<CAMP_W-10;x+=2)cand.push([x,y,Math.hypot(x-HUB.x,(y-HUB.y)*1.3)]);cand.sort((a,b)=>a[2]-b[2]);
   for(const t of list){const d=BDEF[t];let ok=false;for(const c of cand){if(campValid(t,c[0],c[1]).ok){const b=vAddBld(t,c[0],c[1]);campMakeOcc(G.f);campRebuildG();campMesh(b,true);ok=true;out.push([t,c[0],c[1]]);break}}
     if(!ok)out.push([t,'NOFIT'])}
   campOverlay();vAssign();return out});
 log('placed',placed);
 await ev(()=>{G.pl.x=HUB.x+.5;G.pl.y=HUB.y+.5;GL.zoom=1.7;G.bm&&0});await page.waitForTimeout(1500);await page.screenshot({path:'c12_built.png'});
 await ev(()=>{bmOn(true)});await page.waitForTimeout(1500);await page.screenshot({path:'c12_build_mode.png'});
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
