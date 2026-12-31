const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,400)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2500);
 const ev=(f,a)=>page.evaluate(f,a);
 const log=(k,v)=>console.log(k.padEnd(18),JSON.stringify(v));
 await ev(()=>{document.getElementById('toast').style.display='none'});
 // ---- 1. movement mode in the pause menu
 await page.keyboard.press('Escape');await page.waitForTimeout(300);
 log('menu buttons',await ev(()=>[...document.querySelectorAll('#p-menu button')].map(b=>b.textContent)));
 await page.click('#p-menu [data-mv="wasd"]');await page.waitForTimeout(100);
 log('wasd mode',await ev(()=>({click:OPT.click,saved:localStorage.getItem(OPTKEY)})));
 await page.screenshot({path:'ui12_menu.png'});
 await page.click('#p-menu [data-mv="click"]');log('click mode',await ev(()=>OPT.click));
 await page.keyboard.press('Escape');await page.waitForTimeout(200);
 // ---- 2. Tab map
 await page.keyboard.press('Tab');await page.waitForTimeout(500);
 const x0=await ev(()=>[G.pl.x,G.pl.y]);
 await page.keyboard.down('KeyD');await page.waitForTimeout(900);await page.keyboard.up('KeyD');
 const x1=await ev(()=>[G.pl.x,G.pl.y]);
 log('tab map',await ev(()=>({on:G.bigMap,disp:getComputedStyle($('bmap')).display,op:getComputedStyle($('bmap')).opacity,paused:G.paused})));
 log('moved while map',[x0,x1]);
 await page.screenshot({path:'ui12_map_town.png'});
 await page.keyboard.press('Tab');await page.waitForTimeout(200);
 log('map off',await ev(()=>G.bigMap));
 // ---- 3. merchant
 await ev(()=>{P.gold=5000;
  const mk=(sl,r)=>{const it=makeItem(sl,10,r);giveItem(it,{fromWorld:false});return it};
  window.tA=mk('helm',1);window.tB=mk('chest',2);window.tC=mk('boots',3);window.tD=mk('ring',0);
  openPanel('shop')});
 await page.waitForTimeout(300);
 log('shop tabs',await ev(()=>[...document.querySelectorAll('#p-shop .tab')].map(b=>b.textContent)));
 // ctrl+click on item in bag
 const sel=id=>`#p-inv .it[data-id="${id}"]`;
 const gold0=await ev(()=>P.gold);
 const idA=await ev(()=>tA.id);
 await page.click(sel(idA),{modifiers:['Control']});await page.waitForTimeout(150);
 log('ctrl sell',await ev(()=>({gold:P.gold-5000,bb:P.shop.bb.length,inBag:contHas(P.bag,tA)})));
 // pick up + click panel
 const idB=await ev(()=>tB.id);
 await page.click(sel(idB));await page.waitForTimeout(100);
 log('held',await ev(()=>!!G.heldItem));
 await page.click('#p-shop .pbody',{position:{x:100,y:200}});await page.waitForTimeout(150);
 log('drag sell',await ev(()=>({held:!!G.heldItem,bb:P.shop.bb.length,gold:P.gold-5000})));
 // right click sell on any tab (upgrades tab)
 await page.click('#p-shop [data-tab="up"]');
 const idC=await ev(()=>tC.id);
 await page.click(sel(idC),{modifiers:['Control']});await page.waitForTimeout(150);
 log('sell on upgrades',await ev(()=>({bb:P.shop.bb.length,tab:G.shopTab})));
 await page.click('#p-shop [data-tab="bb"]');await page.waitForTimeout(200);
 log('bb rows',await ev(()=>[...document.querySelectorAll('#p-shop .srow.bb')].map(r=>r.innerText.replace(/\n/g,' | '))));
 await page.screenshot({path:'ui12_shop_bb.png'});
 // per-item timers: age one item to 5s left, another stays
 await ev(()=>{P.shop.bb[0].exp=Date.now()+4000;});
 await page.waitForTimeout(5200);
 log('after 5s expiry',await ev(()=>({bb:P.shop.bb.length,left:P.shop.bb.map(b=>Math.round((b.exp-Date.now())/1000))})));
 // buy back
 const idRow=await ev(()=>P.shop.bb[0].it.id);
 await page.click(`#p-shop [data-bbid="${idRow}"]`);await page.waitForTimeout(150);
 log('buy back',await ev(()=>({bb:P.shop.bb.length,bag:P.bag.items.length,gold:P.gold})));
 await ev(()=>closePanels());
 // ---- 4. dive: ctrl-click drop and drag-out drop
 await ev(()=>{G.mode='dive';enterFloor(3);G.enemies.length=0;G.pl.inv=999;
  const mk=(sl,r)=>{const it=makeItem(sl,10,r);giveItem(it,{fromWorld:false});return it};
  window.tE=mk('helm',1);window.tF=mk('boots',2);window.tG=mk('belt',0);document.getElementById('toast').style.display='none'});
 await page.keyboard.press('KeyI');await page.waitForTimeout(400);
 log('inv zones',await ev(()=>({dropzone:!!document.querySelector('#p-inv .dropzone'),panel:G.panel,paused:G.paused})));
 const n0=await ev(()=>G.loot.length);
 await page.click(sel(await ev(()=>tE.id)),{modifiers:['Control']});await page.waitForTimeout(150);
 log('ctrl drop',await ev(n=>({loot:G.loot.length-n,inBag:contHas(P.bag,tE),name:G.loot.slice(-1)[0].it.name}),n0));
 // pick up tF then click the world far from the panel
 await page.click(sel(await ev(()=>tF.id)));await page.waitForTimeout(100);
 await page.mouse.click(300,400);await page.waitForTimeout(150);
 log('drag-out drop',await ev(n=>({loot:G.loot.length-n,held:!!G.heldItem,inBag:contHas(P.bag,tF)}),n0));
 // game does not pause with inventory open
 const t0=await ev(()=>G.time);await page.waitForTimeout(1800);
 log('time runs',await ev(t=>G.time-t,t0)>.1);
 await page.keyboard.press('KeyI');
 // ---- 5. return home
 await ev(()=>{P.gold=1000});
 const before=await ev(()=>({bag:P.bag.items.length,safe:P.safe.items.length,gold:P.gold}));
 await page.keyboard.press('Escape');await page.waitForTimeout(200);
 await page.click('#p-menu [data-m="home"]');await page.waitForTimeout(150);
 log('confirm text',await ev(()=>document.querySelector('#p-menu .warnbox').innerText.replace(/\n/g,' ')));
 await page.screenshot({path:'ui12_home.png'});
 await page.click('#p-menu [data-m="homeno"]');await page.waitForTimeout(100);
 log('after No',await ev(()=>({mode:G.mode,bag:P.bag.items.length})));
 await page.click('#p-menu [data-m="home"]');await page.click('#p-menu [data-m="homeyes"]');await page.waitForTimeout(2500);
 log('after Yes',await ev(()=>({mode:G.mode,bag:P.bag.items.length,safe:P.safe.items.length,gold:P.gold,eq:Object.keys(P.eq).length,before:null})));
 console.log('before',JSON.stringify(before));
 // ---- 6. death penalty / camp lift free
 await ev(()=>{P.gold=2000;G.mode='dive';enterFloor(3);G.enemies.length=0;G.pl.inv=0;G.pl.hp=0;playerDie()});await page.waitForTimeout(300);
 log('death',await ev(()=>({gold:P.gold,txt:document.getElementById('death').innerText.replace(/\n/g,' | ').slice(0,300)})));
 await ev(()=>{confirmDeath()});await page.waitForTimeout(1500);
 await ev(()=>{P.gold=2000;G.mode='dive';enterFloor(5);const o=G.objs.find(o=>o.type==='portal');window._gold=P.gold;interact(o)});await page.waitForTimeout(1800);
 log('camp lift',await ev(()=>({mode:G.mode,gold:P.gold})));
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
