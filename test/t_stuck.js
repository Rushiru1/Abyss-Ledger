const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1000,height:600}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,400)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(600);
 if(process.env.BASE)await page.evaluate(()=>{window.blockedAt=(x,y,r)=>solid(x-r,y-r)||solid(x+r,y-r)||solid(x-r,y+r)||solid(x+r,y+r);window.moveEnt=function(e,dx,dy,r){r=r==null?e.r:r;if(dx&&!blockedAt(e.x+dx,e.y,r))e.x+=dx;else if(dx&&Math.abs(dx)>.04){const h=dx*.5;if(!blockedAt(e.x+h,e.y,r))e.x+=h}if(dy&&!blockedAt(e.x,e.y+dy,r))e.y+=dy;else if(dy&&Math.abs(dy)>.04){const h=dy*.5;if(!blockedAt(e.x,e.y+h,r))e.y+=h}}});
 const res=await page.evaluate(()=>{
  const out={embedFixed:0,embedFail:0,walkTrials:0,walkStuck:[],leapTrials:0,leapBad:0,dashTrials:0,dashBad:0,randEmbed:0};
  P.owned.leap=1;
  for(const d of [3,8,13,18,23,28,33,38,43]){
   G.mode='dive';G.dead=false;G.pl.dead=false;enterFloor(d);G.enemies.length=0;G.objs.length=0;
   const f=G.f,pl=G.pl,W=f.W,H=f.H;
   const floors=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(f.g[y*W+x]>0)floors.push([x+.5,y+.5]);
   const rnd=a=>a[Math.floor(Math.random()*a.length)];
   // 1. embedded recovery: drop the player inside walls near floor, then try to move
   for(let i=0;i<40;i++){const p=rnd(floors);pl.x=p[0]+(Math.random()-.5)*3;pl.y=p[1]+(Math.random()-.5)*3;if(!blockedAt(pl.x,pl.y,pl.r))continue;
    moveEnt(pl,.05,0);if(blockedAt(pl.x,pl.y,pl.r))out.embedFail++;else out.embedFixed++}
   // 2. random click-to-move trials
   for(let i=0;i<14;i++){const a=rnd(floors),b=rnd(floors);pl.x=a[0];pl.y=a[1];pl.dash=null;pl.leap=null;computeFlow();out.walkTrials++;
    let lx=pl.x,ly=pl.y,still=0,ok=false;
    for(let s=0;s<3600;s++){pl.hp=PS.maxLife;if(s%45===0){setDest(b[0],b[1])}update(1/30);const dd=dist(pl.x,pl.y,b[0],b[1]);if(dd<1.2){ok=true;break}
     if(s%30===0){if(dist(pl.x,pl.y,lx,ly)<.5)still++;else still=0;lx=pl.x;ly=pl.y;if(still>=5)break}}
    if(!ok)out.walkStuck.push(`d${d} (${a.map(v=>v|0)})->(${b.map(v=>v|0)}) at (${pl.x.toFixed(1)},${pl.y.toFixed(1)}) rem ${dist(pl.x,pl.y,b[0],b[1]).toFixed(1)}`)}
   // 3. leap trials toward random points incl. through walls
   for(let i=0;i<14;i++){const a=rnd(floors);pl.x=a[0];pl.y=a[1];pl.leap=null;pl.dash=null;G.cd[0]=0;P.slots[0]={id:'leap',sup:[]};PS.maxMana=999;pl.mp=999;
    const ang=Math.random()*6.283,len=3+Math.random()*7,tx=pl.x+Math.cos(ang)*len,ty=pl.y+Math.sin(ang)*len;
    G.mouse.wx=tx;G.mouse.wy=ty;try{tryUse(0,tx,ty)}catch(e){out.leapErr=e.message}
    for(let s=0;s<20;s++)update(1/30);out.leapTrials++;
    moveEnt(pl,.01,0);if(blockedAt(pl.x,pl.y,pl.r)||!walkable(f,pl.x,pl.y))out.leapBad++}
   // 4. dash trials into walls
   for(let i=0;i<14;i++){const a=rnd(floors);pl.x=a[0];pl.y=a[1];pl.leap=null;const ang=Math.random()*6.283;pl.dash={vx:Math.cos(ang)*26,vy:Math.sin(ang)*26,t:.17};
    for(let s=0;s<12;s++)update(1/30);out.dashTrials++;moveEnt(pl,.01,0);if(blockedAt(pl.x,pl.y,pl.r))out.dashBad++}
   // 5. random wandering must never end embedded
   for(let i=0;i<10;i++){const a=rnd(floors);pl.x=a[0];pl.y=a[1];let ang=Math.random()*6.283;for(let s=0;s<200;s++){if(s%20===0)ang=Math.random()*6.283;moveEnt(pl,Math.cos(ang)*.17,Math.sin(ang)*.17);if(blockedAt(pl.x,pl.y,pl.r)){out.randEmbed++;break}}}
  }
  return out});
 console.log(JSON.stringify(res,null,1));console.log(errs.join('\n')||'no errors');await browser.close();
})();
