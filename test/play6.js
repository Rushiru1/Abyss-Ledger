const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errs=[];page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,400))});page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));
 await page.goto('file://'+process.cwd()+'/test.html');
 await page.waitForTimeout(600);await page.click('#tNew');await page.waitForTimeout(1200);
 const log=[];const L=(k,v)=>log.push(k+': '+JSON.stringify(v));
 // real keyboard movement in town
 const p0=await page.evaluate(()=>[G.pl.x,G.pl.y]);
 await page.keyboard.down('KeyD');await page.waitForTimeout(800);await page.keyboard.up('KeyD');
 L('moved',[p0,await page.evaluate(()=>[G.pl.x,G.pl.y])]);
 // click-to-move
 await page.mouse.click(400,500);await page.waitForTimeout(1200);
 L('click move',await page.evaluate(()=>[G.pl.x,G.pl.y,!!G.pl.path]));
 // walk to Abyss gate & interact with F
 await page.evaluate(()=>{const g=G.objs.find(o=>o.type==='gate');G.pl.x=g.x;G.pl.y=g.y+1.5});
 await page.waitForTimeout(300);
 L('prompt',await page.evaluate(()=>document.getElementById('prompt').textContent));
 await page.keyboard.press('KeyF');await page.waitForTimeout(300);
 L('panel',await page.evaluate(()=>G.panel));
 await page.click('[data-go="1"]');await page.waitForTimeout(1500);
 L('dive',await page.evaluate(()=>[G.mode,G.depth]));
 // real combat: find nearest enemy, place player near it, click on it
 await page.evaluate(()=>{const e=nearestEnemy(G.pl.x,G.pl.y,80);window._e=e;const a=Math.random()*6;G.pl.x=e.x-2.2;G.pl.y=e.y;if(!walkable(G.f,G.pl.x,G.pl.y)){G.pl.x=e.x+2.2}G.pl.inv=0;e.aggro=true});
 for(let k=0;k<6;k++){
  const sp=await page.evaluate(()=>{const e=window._e;const p=projectToScreen(e.x,.6,e.y);return{x:p.x,y:p.y,hp:e.hp,dead:e.dead}});
  if(sp.dead)break;
  await page.mouse.move(sp.x,sp.y);await page.mouse.down();await page.waitForTimeout(500);await page.mouse.up();
 }
 L('enemy after LMB',await page.evaluate(()=>[window._e.dead,Math.round(window._e.hp),P.stats.kills,Math.round(G.pl.hp)]));
 await page.screenshot({path:'r_combat.png'});
 // RMB fireball + Q key
 await page.mouse.move(700,300);await page.mouse.down({button:'right'});await page.waitForTimeout(300);await page.mouse.up({button:'right'});
 await page.keyboard.press('Space');await page.waitForTimeout(300);
 L('mp after rmb',await page.evaluate(()=>Math.round(G.pl.mp)));
 // boss floor kill flow
 await page.evaluate(()=>{G.pl.hp=PS.maxLife;enterFloor(10)});
 await page.waitForTimeout(300);
 const bf=await page.evaluate(()=>{const e=G.f.bossE;G.pl.x=e.x-5;G.pl.y=e.y;e.aggro=true;e.hp=1;return[!!e,e.name,e.bs,e.bossMods]});L('boss',bf);
 await page.waitForTimeout(1500);
 await page.evaluate(()=>{const e=G.f.bossE;killEnemy(e,{})});
 await page.waitForTimeout(500);
 L('after boss',await page.evaluate(()=>[G.gate,G.objs.filter(o=>o.type==='stairs'||o.type==='portal').map(o=>o.type),P.camps]));
 await page.screenshot({path:'r_boss.png'});
 await page.evaluate(()=>{const o=G.objs.find(o=>o.type==='portal');interact(o)});await page.waitForTimeout(1500);
 L('home',await page.evaluate(()=>[G.mode,G.depth,P.camps]));
 await page.evaluate(()=>openPanel('gate'));await page.screenshot({path:'r_gate.png'});
 console.log(log.join('\n'));console.log(errs.slice(0,10).join('\n')||'no console errors');
 await browser.close();
})();
