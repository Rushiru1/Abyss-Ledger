const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:800,height:500}});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(600);
 const r=await page.evaluate(()=>{
  const sqB=(x,y,r)=>solid(x-r,y-r)||solid(x+r,y-r)||solid(x-r,y+r)||solid(x+r,y+r);
  const oldMove=(e,dx,dy,r)=>{if(dx&&!sqB(e.x+dx,e.y,r))e.x+=dx;else if(dx&&Math.abs(dx)>.04){const h=dx*.5;if(!sqB(e.x+h,e.y,r))e.x+=h}if(dy&&!sqB(e.x,e.y+dy,r))e.y+=dy;else if(dy&&Math.abs(dy)>.04){const h=dy*.5;if(!sqB(e.x,e.y+h,r))e.y+=h}};
  let dashEmb=0,dashN=0,leapEmb=0,leapN=0,dashEmbNew=0;
  for(const d of [4,9,14,19,24,29]){G.mode='dive';enterFloor(d);G.enemies.length=0;const f=G.f,pl=G.pl;const fl=[];for(let y=0;y<f.H;y++)for(let x=0;x<f.W;x++)if(f.g[y*f.W+x]>0)fl.push([x+.5,y+.5]);
   for(let i=0;i<60;i++){const a=fl[Math.floor(Math.random()*fl.length)],ang=Math.random()*6.283;
    // old dash: radius .2, then judged at the player's real radius .3 with the old square test
    pl.x=a[0];pl.y=a[1];for(let s=0;s<5;s++)oldMove(pl,Math.cos(ang)*26/30,Math.sin(ang)*26/30,.2);dashN++;
    let emb=sqB(pl.x,pl.y,.3);if(emb){dashEmb++;const px=pl.x,py=pl.y;for(let s=0;s<30;s++)oldMove(pl,.05,0,.3),oldMove(pl,0,.05,.3),oldMove(pl,-.05,0,.3),oldMove(pl,0,-.05,.3);if(sqB(pl.x,pl.y,.3)&&Math.hypot(pl.x-px,pl.y-py)<.2)dashEmbNew++}
    // old leap: back off until the CENTRE is walkable
    pl.x=a[0];pl.y=a[1];const L=3+Math.random()*5,tx=pl.x+Math.cos(ang)*L,ty=pl.y+Math.sin(ang)*L;let fx=tx,fy=ty;for(let it=0;it<45&&!walkable(f,fx,fy)&&dist(pl.x,pl.y,fx,fy)>.5;it++){fx-=Math.cos(ang)*.3;fy-=Math.sin(ang)*.3}leapN++;if(sqB(fx,fy,.3))leapEmb++}}
  return{dashN,dashEmb,dashStuckForGood:dashEmbNew,leapN,leapEmb}});
 console.log(JSON.stringify(r));await browser.close();
})();
