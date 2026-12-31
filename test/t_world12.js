const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,400)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2000);
 const ev=(f,a)=>page.evaluate(f,a);
 const log=(k,v)=>console.log(k.padEnd(18),JSON.stringify(v));
 await ev(()=>{document.getElementById('toast').style.display='none';G.mode='dive';enterFloor(6);G.enemies.length=0;G.pl.inv=999;GL.zoom=1.2});
 await page.waitForTimeout(800);
 // ---- loot labels
 await ev(()=>{const pl=G.pl;for(let i=0;i<14;i++){const it=makeItem(SLOTS[i%SLOTS.length],8,[0,1,2,3,4,1,2,0,3,1,2,4,1,2][i]);spawnLoot(pl.x+1.5,pl.y+1,{it,show:true})}});
 await page.waitForTimeout(1200);
 const rects=await ev(()=>[...document.querySelectorAll('#labels .lbl')].filter(e=>e.style.display==='block').map(e=>{const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]}));
 let ov=0;for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){const a=rects[i],b=rects[j];if(a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3])ov++}
 log('labels',{shown:rects.length,overlaps:ov});
 const spread=await ev(()=>{let md=9;for(let i=0;i<G.loot.length;i++)for(let j=i+1;j<G.loot.length;j++){md=Math.min(md,Math.hypot(G.loot[i].x-G.loot[j].x,G.loot[i].y-G.loot[j].y))}return md});
 log('min loot dist',spread);
 await page.screenshot({path:'w12_labels.png'});
 await page.keyboard.press('KeyZ');await page.waitForTimeout(400);
 log('after Z',await ev(()=>({hide:G.hideLoot,shown:[...document.querySelectorAll('#labels .lbl')].filter(e=>e.style.display==='block').length})));
 await page.screenshot({path:'w12_labels_off.png'});
 await page.keyboard.press('KeyZ');await page.waitForTimeout(300);
 // ---- big map in the dungeon
 await ev(()=>{clearLoot()});
 await ev(()=>{const f=G.f;if(!G.seen)return;G.seen.fill(1)});
 await page.keyboard.press('Tab');await page.waitForTimeout(700);
 await page.screenshot({path:'w12_map.png'});
 await page.keyboard.press('Tab');await page.waitForTimeout(200);
 // ---- chest lid
 await ev(()=>{const f=G.f,pl=G.pl;const o=mkObj('chest',pl.x+2.2,pl.y+.8,{tier:'wood',p3:'chest:wood',s3:1.15,ry:0,act:true,prompt:'Open chest'});const o2=mkObj('chest',pl.x+4.2,pl.y+.8,{tier:'gold',p3:'chest:gold',s3:1.15,ry:0,act:true,prompt:'Open chest'});window.tO=o;window.tO2=o2;
   GL.zoom=1.7});
 await page.waitForTimeout(600);
 await ev(()=>{openChest(tO);openChest(tO2)});await page.waitForTimeout(1400);
 await ev(()=>{G.loot.length&&clearLoot()});
 await page.screenshot({path:'w12_chest.png'});
 // ---- facing
 await ev(()=>{GL.zoom=1.1;const pl=G.pl;pl.face=1;pl.faceT=0;window.tF=[]});
 // walk left while the last attack went right
 const face=await ev(async()=>{const pl=G.pl,out=[];
   G.keys.KeyA=true;for(let i=0;i<10;i++){update(1/30)}out.push(['walk left',pl.face]);
   G.keys.KeyA=false;G.keys.KeyD=true;for(let i=0;i<10;i++){update(1/30)}out.push(['walk right',pl.face]);
   // attack to the left while walking right
   const e0=pl.x;G.mouse.wx=pl.x-5;G.mouse.wy=pl.y;G.mouse.l=true;PS.maxMana=999;pl.mp=999;
   // simulate tryUse directly
   G.cd[0]=0;pl.act=0;tryUse(0,pl.x-5,pl.y);out.push(['attack left',pl.face]);
   for(let i=0;i<6;i++)update(1/30);out.push(['0.2s later still walking right',pl.face,pl.faceT.toFixed(2)]);
   for(let i=0;i<20;i++)update(1/30);out.push(['0.9s later',pl.face]);
   G.keys.KeyD=false;G.mouse.l=false;return out});
 log('facing',face);
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
