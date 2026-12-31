const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1100,height:680}});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(3000);
 const ev=f=>page.evaluate(f);
 await ev(()=>{V.lvl=10;P.gold=1e6;for(const k of VRORD)V.res[k]=5000;V.cap=1e9;campMakeOcc(G.f);campRebuildG();window.PL=(t,x0,y0)=>{const cand=[];for(let y=y0-8;y<y0+30;y+=1)for(let x=x0-8;x<x0+30;x+=1)cand.push([x,y,Math.hypot(x-x0,y-y0)]);cand.sort((a,b)=>a[2]-b[2]);for(const c of cand)if(campValid(t,c[0],c[1]).ok){return campPlace(t,c[0],c[1])?V.bld[V.bld.length-1]:null}return null}});
 const r=await ev(()=>{PL('cottage',64,70);const f=G.f;const rows=[];for(let y=80;y<92;y++){let s=y+' occ:';for(let x=62;x<78;x++)s+=f.occ[y*CAMP_W+x];s+='  g:';for(let x=62;x<78;x++)s+=f.g[y*CAMP_W+x]?1:0;s+='  mk:';for(let x=62;x<78;x++)s+=f.mk[y*CAMP_W+x];rows.push(s)}return rows});
 console.log(r.join('\n'));
 await browser.close();
})();
