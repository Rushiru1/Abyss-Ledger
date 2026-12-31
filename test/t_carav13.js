const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1000,height:600}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,400)));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2500);
 const res=await page.evaluate(()=>{
  V.lvl=6;V.mk=V.mk||{};
  const cand=[];for(let y=30;y<100;y++)for(let x=20;x<130;x++)cand.push([x,y,Math.hypot(x-HUB.x,y-HUB.y)]);cand.sort((a,b)=>a[2]-b[2]);
  for(const c of cand)if(campValid('market',c[0],c[1]).ok){const b=vAddBld('market',c[0],c[1],true);campMakeOcc(G.f);campRebuildG();campMesh(b,true);break}
  V.mk.car=V.day+3;campCaravan();
  const F=CARAV_FP,W=CAMP_W,occ=G.f.occ,g=G.f.g;const out={};
  out.fix=occ[(F.y+2)*W+F.x+3]===OCC.FIX;out.blocked=g[(F.y+2)*W+F.x+3]===0;
  const npc=G.objs.find(o=>o.carv);out.npc=npc&&[npc.x,npc.y];out.npcWalk=npc&&g[Math.floor(npc.y)*W+Math.floor(npc.x)]>0;
  const cg=CAMP.caravanG;cg.updateMatrixWorld(true);const u=cg.userData.fit;out.fit={mw:+u.mw.toFixed(1),md:+u.md.toFixed(1),over:Math.max(u.mw/2-F.w/2,u.md/2-F.h/2)};
  // walk into it from the front
  const pl=G.pl;pl.x=F.x+F.w/2;pl.y=F.y+F.h+3;for(let s=0;s<120;s++)moveEnt(pl,0,-.15);out.stoppedAt=+pl.y.toFixed(2);out.edge=F.y+F.h;
  V.mk.car=0;campCaravan();out.freed=occ[(F.y+2)*W+F.x+3]!==OCC.FIX&&g[(F.y+2)*W+F.x+3]>0&&!CAMP.caravanG&&!G.objs.some(o=>o.carv);
  return out});
 console.log(JSON.stringify(res));console.log(errs.join('\n')||'no errors');await browser.close();
})();
