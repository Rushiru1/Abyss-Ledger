const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1000,height:640}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(1500);
 const res=await page.evaluate(()=>{let found=null;
  for(let d=1;d<=60&&!found;d++){for(let rep=0;rep<3&&!found;rep++){enterFloor(d);
   for(const c of G.objs.filter(o=>o.type==='chest')){const hw=.62*1.15,hd=.45*1.15;const hs=[];for(const[a,b]of[[0,0],[-1,-1],[1,-1],[1,1],[-1,1]])hs.push(gH(c.x+a*hw,c.y+b*hd));
    if(Math.max(...hs)-Math.min(...hs)>.5){
     const rows=[];for(let dz=-1.5;dz<=1.5;dz+=.25){let s='';for(let dx=-1.5;dx<=1.5;dx+=.25)s+=gH(c.x+dx,c.y+dz).toFixed(1).padStart(5);rows.push(s)}
     const tiles=[];for(let dy=-3;dy<=3;dy++){let s='';for(let dx=-3;dx<=3;dx++)s+=G.f.g[(Math.floor(c.y)+dy)*G.f.W+Math.floor(c.x)+dx];tiles.push(s)}
     const near=G.objs.filter(o=>o!==c&&Math.hypot(o.x-c.x,o.y-c.y)<3).map(o=>o.type+'@'+o.x.toFixed(1)+','+o.y.toFixed(1));
     found={d,tier:c.tier,x:c.x,y:c.y,rows,tiles,near,room:G.f.rooms.map(r=>r.type+':'+(c.x>=r.x&&c.x<r.x+r.w&&c.y>=r.y&&c.y<r.y+r.h)).filter(s=>s.endsWith('true'))};break}}}}
  return found});
 console.log(JSON.stringify({...res,rows:undefined,tiles:undefined}));console.log(res.rows.join('\n'));console.log(res.tiles.join('\n'));console.log(errs.join('\n')||'no errors');await browser.close();
})();
