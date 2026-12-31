const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:900,height:600}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(1500);
 const res=await page.evaluate(()=>{
  let n=0,maxOver=0,puz=0,gold=0,cursed=0,minDist=999,tot=0,floors=0;const byCap={};
  for(let d=1;d<=79;d++){for(let rep=0;rep<3;rep++){
   enterFloor(d);const f=G.f;floors++;
   const ch=G.objs.filter(o=>o.type==='chest'&&o.tier!=='relic');
   const hasPuz=f.rooms.some(r=>r.type==='puzzle');
   const cap=2+Math.floor(d/10);
   const used=ch.length+(hasPuz?1:0);
   if(used>cap)maxOver++;
   if(hasPuz)puz++;if(ch.some(c=>c.tier==='gold'))gold++;if(ch.some(c=>c.tier==='cursed'))cursed++;
   tot+=ch.length;
   const pts=f.rooms.filter(r=>r.type==='puzzle'||r.chest||r.type==='vault');
   for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++)minDist=Math.min(minDist,Math.hypot(pts[i].cx-pts[j].cx,pts[i].cy-pts[j].cy));
   const k=cap;byCap[k]=byCap[k]||{n:0,chests:0,max:0};byCap[k].n++;byCap[k].chests+=ch.length;byCap[k].max=Math.max(byCap[k].max,used);
   if(f.rooms.filter(r=>r.type==='puzzle').length>1)maxOver+=100;
  }}
  return {floors,over:maxOver,puzFrac:+(puz/floors).toFixed(2),goldFrac:+(gold/floors).toFixed(2),cursedFrac:+(cursed/floors).toFixed(2),avgChests:+(tot/floors).toFixed(2),minDist:+minDist.toFixed(1),byCap};
 });
 console.log(JSON.stringify(res,null,1));console.log(errs.join('\n')||'no errors');await browser.close();
})();
