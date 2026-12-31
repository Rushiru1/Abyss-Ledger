const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1000,height:640}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(1500);
 const res=await page.evaluate(()=>{
  const rows=[];let worst=0,tilted=0,sunk=0,n=0,maxYaw=0;
  const range=(c)=>{const s=c.s3||1.15,ry=c.ry||0,co=Math.cos(ry),si=Math.sin(ry);let lo=1e9,hi=-1e9;
   for(const[sx,sz]of[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]]){const lx=sx*.5*s,lz=sz*.34*s,x=c.x+lx*co+lz*si,z=c.y-lx*si+lz*co,h=gH(x,z);lo=Math.min(lo,h);hi=Math.max(hi,h)}
   return{lo,hi}};
  for(let d=1;d<=40;d+=1){enterFloor(d);
   for(const c of G.objs.filter(o=>o.type==='chest')){n++;const r=range(c),py=c.vis.holder.position.y;const rg=r.hi-r.lo;worst=Math.max(worst,rg);if(rg>.12)tilted++;if(r.hi-py>.06)sunk++;maxYaw=Math.max(maxYaw,Math.abs(c.vis.holder.rotation.y));
    if(rg>.12)rows.push({d,rg:+rg.toFixed(2),buried:+(r.hi-py).toFixed(2)})}}
  return{n,worst:+worst.toFixed(3),slopedUnder:tilted,sunkCorner:sunk,maxYaw:+maxYaw.toFixed(2),rows:rows.slice(0,6)}});
 console.log(JSON.stringify(res));console.log(errs.join('\n')||'no errors');await browser.close();
})();
