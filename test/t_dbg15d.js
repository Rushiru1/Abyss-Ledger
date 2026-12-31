const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1000,height:640}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(1500);
 const res=await page.evaluate(()=>{const out=[];
  for(let d=1;d<=60;d++){for(let rep=0;rep<2;rep++){enterFloor(d);
   for(const c of G.objs.filter(o=>o.type==='chest')){const py=c.vis.holder.position.y;const hw=.62*1.15,hd=.45*1.15;const hs=[];for(const[a,b]of[[0,0],[-1,-1],[1,-1],[1,1],[-1,1]])hs.push(+gH(c.x+a*hw,c.y+b*hd).toFixed(2));
    const lo=Math.min(...hs),hi=Math.max(...hs);if(hi-lo>.1||py-hi>.1)out.push({d,tier:c.tier,py:+py.toFixed(2),hs,wat:!!GL.wat,tile:[Math.floor(c.x),Math.floor(c.y)],g:G.f.g[Math.floor(c.y)*G.f.W+Math.floor(c.x)],gy:c.gy&&+c.gy.toFixed(2)})}}}
  return out});
 console.log(JSON.stringify(res));console.log(errs.join('\n')||'no errors');await browser.close();
})();
