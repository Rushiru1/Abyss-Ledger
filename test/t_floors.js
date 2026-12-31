// validates generated floors: connectivity, placement on walkable tiles, build time
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1000,height:600}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,400)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(600);
 const res=await page.evaluate(()=>{
  const out={bad:[],n:0,minFloor:1e9,maxMs:0,sumMs:0,disc:0};
  for(const d of [1,2,3,5,6,8,10,11,13,15,16,18,20,21,25,26,30,31,35,36,40,41,45,50]){
   for(let rep=0;rep<3;rep++){
    const f=genFloor(d);out.n++;
    const W=f.W,H=f.H,g=f.g;let fl=0;for(let i=0;i<g.length;i++)if(g[i])fl++;out.minFloor=Math.min(out.minFloor,fl);
    // connectivity from start to exit and every room centre
    const dm=f.bfs(f.start.cx,f.start.cy);
    const reach=(x,y)=>dm[y*W+x]>=0;
    if(!reach(f.exit.cx,f.exit.cy))out.bad.push(`d${d}: exit unreachable`);
    for(const r of f.rooms)if(!g[r.cy*W+r.cx])out.bad.push(`d${d}: room ${r.type} centre is wall`);else if(!reach(r.cx,r.cy))out.bad.push(`d${d}: room ${r.type} cut off`);
    // any floor tile unreachable? (should have been pruned)
    for(let i=0;i<g.length;i++)if(g[i]&&dm[i]<0){out.disc++;break}
    const t0=performance.now();G.f=f;buildFloorMesh(f);const ms=performance.now()-t0;out.maxMs=Math.max(out.maxMs,ms);out.sumMs+=ms;
   }}
  out.avgMs=out.sumMs/out.n;return out});
 console.log(JSON.stringify(res));console.log(errs.join('\n')||'no errors');
 await browser.close();
})();
