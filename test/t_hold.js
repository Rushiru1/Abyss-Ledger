const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1000,height:600}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(600);
 const R=await page.evaluate(()=>{
  const out=[];let n=0;
  for(const d of [3,8,13,18]){
   G.mode='dive';G.dead=false;enterFloor(d);G.enemies.length=0;
   const f=G.f,pl=G.pl,W=f.W,H=f.H;
   const floors=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(f.g[y*W+x]>0)floors.push([x+.5,y+.5]);
   const rnd=a=>a[Math.floor(Math.random()*a.length)];
   for(let i=0;i<150;i++){
    const a=rnd(floors);pl.x=a[0];pl.y=a[1];pl.path=null;pl.goal=null;pl.dash=null;pl.leap=null;computeFlow();
    const ang=Math.random()*6.283,len=1+Math.random()*7,tx=pl.x+Math.cos(ang)*len,ty=pl.y+Math.sin(ang)*len;
    window.groundPoint=()=>({x:tx,z:ty});G.mouse.l=true;n++;
    for(let s=0;s<120;s++){pl.hp=PS.maxLife;update(1/30)}
    G.mouse.l=false;
    const snap=[];
    for(let s=0;s<60;s++){pl.hp=PS.maxLife;update(1/30);if(s%10===0)snap.push([pl.x.toFixed(2),pl.y.toFixed(2),pl.moving,JSON.stringify(pl.path)].join('|'))}
    if((pl.path&&pl.path.length)||pl.moving)out.push({d,from:a,to:[tx,ty],snap,goal:pl.goal,vx:pl.vx,vy:pl.vy});
   }
  }
  return {n,out}});
 console.log('trials',R.n,'bad',R.out.length);R.out.slice(0,4).forEach(o=>console.log(JSON.stringify(o)));
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
