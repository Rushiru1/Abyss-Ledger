const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:800,height:500}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await page.goto('file://'+process.cwd()+'/test.html');
 await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(500);
 const r=await page.evaluate(()=>{
  const o=window.spawnLoot;window.bad=[];
  window.spawnLoot=function(x,y,a){if(!a.gold&&!a.gem&&!a.it)window.bad.push(new Error('bad loot '+JSON.stringify(a)).stack.split('\n').slice(0,5).join('|'));return o(x,y,a)};
  window.__ret=null;
  return 'hooked';
 });
 console.log(r);
 await page.evaluate(()=>{window.setup=undefined});
 console.log(await page.evaluate(()=>{ // run sim at depth 7 quickly with openChests
  G.mode='dive';enterFloor(7);const res=[];
  for(let s=0;s<600;s++){const pl=G.pl;PS.maxLife;pl.hp=PS.maxLife;
   if(s%4===0){for(const ob of G.objs.slice())if(ob.act&&ob.type!=='portal'&&ob.type!=='stairs'){pl.x=ob.x+.6;pl.y=ob.y;interact(ob)}
    const tgt=nearestEnemy(pl.x,pl.y,40);if(tgt){pl.x=tgt.x+2;pl.y=tgt.y;if(!walkable(G.f,pl.x,pl.y)){pl.x=tgt.x;pl.y=tgt.y};tryUse(0,tgt.x,tgt.y);tryUse(1,tgt.x,tgt.y)}}
   try{update(1/30)}catch(e){res.push(e.message+' '+e.stack.split('\n')[1]);break}}
  return JSON.stringify({bad:window.bad,res});
 }));
 console.log(errs.join('\n'));
 await browser.close();
})();
