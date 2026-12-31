// Reproduces "player keeps walking and ignores input": geometric stall + stuck mouse/keys state
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1000,height:600}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,400)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(600);
 // ---- A. geometric: click/hold toward arbitrary points incl. inside rock; player must never keep "walking" forever
 const A=await page.evaluate(()=>{
  const out={trials:0,pushing:[],holdTrials:0,holdPushing:[]};
  for(const d of [3,8,13,18,23,28,33,38]){
   G.mode='dive';G.dead=false;G.pl.dead=false;enterFloor(d);G.enemies.length=0;G.objs.length=0;
   const f=G.f,pl=G.pl,W=f.W,H=f.H;
   const floors=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(f.g[y*W+x]>0)floors.push([x+.5,y+.5]);
   const rnd=a=>a[Math.floor(Math.random()*a.length)];
   for(let i=0;i<40;i++){
    const a=rnd(floors);pl.x=a[0];pl.y=a[1];pl.path=null;pl.goal=null;pl.dash=null;pl.leap=null;computeFlow();
    const ang=Math.random()*6.283,len=1+Math.random()*7,tx=pl.x+Math.cos(ang)*len,ty=pl.y+Math.sin(ang)*len;
    G.mouse.l=false;setDest(tx,ty);out.trials++;
    let lx=pl.x,ly=pl.y,disp=0;
    for(let s=0;s<210;s++){pl.hp=PS.maxLife;update(1/30);if(s===150){lx=pl.x;ly=pl.y}}
    disp=dist(pl.x,pl.y,lx,ly);
    // after 7 s the walk must be finished: no path, not moving
    if((pl.path&&pl.path.length)||pl.moving)out.pushing.push(`d${d} (${a.map(v=>v.toFixed(1))})->(${tx.toFixed(1)},${ty.toFixed(1)}) disp2s=${disp.toFixed(2)} path=${JSON.stringify(pl.path)}`);
   }
   // hold-LMB toward fixed cursor point, then release: must stop within a second
   for(let i=0;i<30;i++){
    const a=rnd(floors);pl.x=a[0];pl.y=a[1];pl.path=null;pl.goal=null;pl.dash=null;pl.leap=null;computeFlow();
    const ang=Math.random()*6.283,len=1+Math.random()*7,tx=pl.x+Math.cos(ang)*len,ty=pl.y+Math.sin(ang)*len;
    window.groundPoint=()=>({x:tx,z:ty});G.mouse.l=true;out.holdTrials++;
    for(let s=0;s<120;s++){pl.hp=PS.maxLife;update(1/30)}
    G.mouse.l=false;
    for(let s=0;s<60;s++){pl.hp=PS.maxLife;update(1/30)}
    if((pl.path&&pl.path.length)||pl.moving)out.holdPushing.push(`d${d} (${a.map(v=>v.toFixed(1))})->(${tx.toFixed(1)},${ty.toFixed(1)}) path=${JSON.stringify(pl.path)}`);
   }
  }
  return out});
 console.log('A trials',A.trials,'still-walking after 7s:',A.pushing.length);A.pushing.slice(0,8).forEach(s=>console.log('  ',s));
 console.log('A hold trials',A.holdTrials,'still-walking 2s after release:',A.holdPushing.length);A.holdPushing.slice(0,5).forEach(s=>console.log('  ',s));
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
