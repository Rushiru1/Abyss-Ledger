const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1366,height:768}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,500)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(600);await page.click('#tNew');await page.waitForTimeout(500);
 const L=(k,v)=>console.log(k+': '+JSON.stringify(v));
 // town: items can't be dropped (only in the Abyss); Delete does nothing
 await page.evaluate(()=>{giveItem(makeItem('helm',5,1),{fromWorld:false});giveItem(makeItem('chest',5,3),{fromWorld:false});openPanel('inv')});await page.waitForTimeout(200);
 const pos=(sel)=>page.evaluate((i)=>{const g=document.querySelector('[data-grid=bag]').getBoundingClientRect(),e=P.bag.items[i];return{x:g.left+e.x*32+10,y:g.top+e.y*32+10}},sel);
 let p0=await pos(0);await page.mouse.move(p0.x,p0.y);await page.waitForTimeout(100);
 await page.keyboard.press('Delete');await page.waitForTimeout(100);
 L('town delete keeps items (expect 2)',await page.evaluate(()=>P.bag.items.length));
 await page.keyboard.down('Control');await page.mouse.click(p0.x,p0.y);await page.keyboard.up('Control');await page.waitForTimeout(100);
 L('town ctrl-click keeps items (expect 2)',await page.evaluate(()=>P.bag.items.length));
 // dive: ctrl+click and drop zone
 await page.keyboard.press('Escape');
 await page.evaluate(()=>{startDive(1)});await page.waitForTimeout(1500);
 await page.evaluate(()=>{giveItem(makeItem('boots',5,2),{fromWorld:false});giveItem(makeItem('ring',5,2),{fromWorld:false});openPanel('inv')});await page.waitForTimeout(200);
 await page.screenshot({path:'drop_inv.png'});
 p0=await pos(0);
 await page.keyboard.down('Control');await page.mouse.click(p0.x,p0.y);await page.keyboard.up('Control');await page.waitForTimeout(150);
 L('dive ctrl-click: bag, loot',await page.evaluate(()=>[P.bag.items.length,G.loot.length,G.loot.map(l=>l.it&&l.it.name)]));
 // pick up and click anywhere outside the inventory: the item is dropped
 L('no discard zone',await page.evaluate(()=>!document.querySelector('[data-drop],.dropzone')));
 p0=await pos(0);await page.mouse.click(p0.x,p0.y);
 L('held',await page.evaluate(()=>!!G.heldItem));
 await page.mouse.move(150,400);await page.mouse.click(150,400);await page.waitForTimeout(200);
 L('click outside: bag, loot, held',await page.evaluate(()=>[P.bag.items.length,G.loot.length,!!G.heldItem,G.paused]));
 // equipped item drop via ctrl click
 await page.evaluate(()=>{refreshInvIfOpen()});
 const eq=await page.evaluate(()=>{const e=document.querySelector('[data-eq=mh]').getBoundingClientRect();return{x:e.left+10,y:e.top+10}});
 await page.keyboard.down('Control');await page.mouse.click(eq.x,eq.y);await page.keyboard.up('Control');await page.waitForTimeout(150);
 L('equipped mh after ctrl-click',await page.evaluate(()=>[P.eq.mh&&P.eq.mh.name,G.loot.length]));
 await page.keyboard.press('Escape');await page.waitForTimeout(300);
 // pick the dropped loot back up
 await page.evaluate(()=>{const l=G.loot.find(l=>l.it);if(l){pickupLoot(l)}});
 L('after pickup: bag',await page.evaluate(()=>P.bag.items.length));
 await page.screenshot({path:'drop_world.png'});
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
