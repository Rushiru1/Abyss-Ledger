const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1366,height:768}});
 const errs=[];page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,400))});page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));
 await page.goto('file://'+process.cwd()+'/test.html');
 await page.waitForTimeout(600);await page.click('#tNew');await page.waitForTimeout(500);
 const log=[];const L=(k,v)=>log.push(k+': '+JSON.stringify(v));
 // 1 give items
 await page.evaluate(()=>{P.gold=5000;P.lvl=12;P.points=6;recalc();
  const mk=(s,r,t)=>giveItem(makeItem(s,10,r,t),{fromWorld:false});
  mk('helm',3);mk('chest',4);mk('ring',2);mk('ring',5);mk('mh',4,'bow');mk('boots',2);mk('amulet',3);
  giveItem(makeValuable(5),{fromWorld:false});giveItem(makeResource('ore',7,5),{fromWorld:false});giveItem(makePack(),{fromWorld:false});openPanel('inv')});
 await page.waitForTimeout(300);
 await page.screenshot({path:'u_inv.png'});
 // 2 pick up first bag item & put in safe
 const pos=await page.evaluate(()=>{const g=document.querySelector('[data-grid=bag]').getBoundingClientRect(),s=document.querySelector('[data-grid=safe]').getBoundingClientRect(),e=P.bag.items[0];return{bx:g.left+e.x*32+10,by:g.top+e.y*32+10,sx:s.left+10,sy:s.top+10}});
 await page.mouse.move(pos.bx,pos.by);await page.mouse.click(pos.bx,pos.by);
 L('held',await page.evaluate(()=>!!G.heldItem&&G.heldItem.it.name));
 await page.mouse.move(pos.sx,pos.sy);await page.mouse.click(pos.sx,pos.sy);
 L('safe items',await page.evaluate(()=>P.safe.items.length));
 // 3 right-click helm equip
 const hp=await page.evaluate(()=>{const g=document.querySelector('[data-grid=bag]').getBoundingClientRect(),e=P.bag.items.find(e=>e.it.slot==='chest');return{x:g.left+e.x*32+10,y:g.top+e.y*32+10}});
 await page.mouse.move(hp.x,hp.y);await page.mouse.click(hp.x,hp.y,{button:'right'});
 L('chest eq',await page.evaluate(()=>P.eq.chest&&P.eq.chest.name));
 // right-click bow (two-handed; should displace shield)
 const bp=await page.evaluate(()=>{const g=document.querySelector('[data-grid=bag]').getBoundingClientRect(),e=P.bag.items.find(e=>e.it.type==='bow');return{x:g.left+e.x*32+10,y:g.top+e.y*32+10}});
 await page.mouse.move(bp.x,bp.y);await page.mouse.click(bp.x,bp.y,{button:'right'});
 L('bow eq/oh',await page.evaluate(()=>[P.eq.mh.type,P.eq.oh&&P.eq.oh.type,P.bag.items.length]));
 // pack use
 const pk=await page.evaluate(()=>{const g=document.querySelector('[data-grid=bag]').getBoundingClientRect(),e=P.bag.items.find(e=>e.it.kind==='pack');return{x:g.left+e.x*32+10,y:g.top+e.y*32+10}});
 await page.mouse.click(pk.x,pk.y,{button:'right'});L('bag rows',await page.evaluate(()=>P.bag.rows));
 await page.screenshot({path:'u_inv2.png'});
 // 4 shop buy
 await page.evaluate(()=>openPanel('shop'));await page.waitForTimeout(200);
 const g0=await page.evaluate(()=>[P.gold,P.bag.items.length]);
 const row=await page.evaluate(()=>{const r=document.querySelector('.srow').getBoundingClientRect();return{x:r.left+30,y:r.top+15}});
 await page.mouse.move(row.x,row.y);await page.waitForTimeout(100);await page.screenshot({path:'u_shop_tip.png'});await page.mouse.click(row.x,row.y);
 L('buy',[g0,await page.evaluate(()=>[P.gold,P.bag.items.length])]);
 // sell right click first valuable
 const sp=await page.evaluate(()=>{const g=document.querySelector('[data-grid=bag]').getBoundingClientRect(),e=P.bag.items.find(e=>e.it.kind==='val');return{x:g.left+e.x*32+10,y:g.top+e.y*32+10}});
 const g1=await page.evaluate(()=>P.gold);await page.mouse.click(sp.x,sp.y,{button:'right'});L('sell',[g1,await page.evaluate(()=>P.gold)]);
 // tabs
 await page.click('[data-tab=buy]');await page.click('[data-bulk=low]');L('bulk low gold',await page.evaluate(()=>P.gold));
 await page.click('[data-tab=up]');await page.screenshot({path:'u_shop_up.png'});await page.click('[data-up=bag]');L('bag rows after upg',await page.evaluate(()=>P.bag.rows));
 // 5 guild
 await page.evaluate(()=>openPanel('guild'));await page.waitForTimeout(200);
 await page.click('[data-take]');L('active',await page.evaluate(()=>P.missions.active.length));
 await page.evaluate(()=>{const m=P.missions.active[0];m.have=m.need;m.done=true;rerender()});
 await page.screenshot({path:'u_guild.png'});
 const gg=await page.evaluate(()=>P.gold);await page.click('[data-turn]');L('turnin gold',[gg,await page.evaluate(()=>[P.gold,P.missions.active.length,P.missions.board.length])]);
 // 6 gems
 await page.evaluate(()=>openPanel('gems'));await page.waitForTimeout(200);await page.screenshot({path:'u_gems.png'});
 await page.click('[data-buy="sk:slam"]');L('slam owned',await page.evaluate(()=>!!P.owned.slam));
 // 7 skills select
 await page.evaluate(()=>openPanel('skills'));await page.waitForTimeout(200);
 await page.selectOption('[data-skill="2"]','slam');
 await page.selectOption('[data-sup="2:0"]',{index:1});
 L('slot2',await page.evaluate(()=>JSON.stringify(P.slots[2])));await page.screenshot({path:'u_skills.png'});
 // 8 tree click
 await page.evaluate(()=>openPanel('tree'));await page.waitForTimeout(300);
 const np=await page.evaluate(()=>{const n=TREE.byId[TREE.start.adj[0]];const r=document.getElementById('tree').getBoundingClientRect();return{x:r.left+(n.x-TV.cx)*TV.s+TV.w/2,y:r.top+(n.y-TV.cy)*TV.s+TV.h/2}});
 await page.mouse.move(np.x,np.y);await page.waitForTimeout(100);await page.screenshot({path:'u_tree_hover.png'});
 await page.mouse.click(np.x,np.y);L('tree',await page.evaluate(()=>[P.tree.length,P.points]));
 await page.mouse.click(np.x,np.y,{button:'right'});L('tree refund',await page.evaluate(()=>[P.tree.length,P.points,P.gold]));
 await page.mouse.click(np.x,np.y);
 await page.evaluate(()=>closePanels());
 // 9 char panel
 await page.evaluate(()=>openPanel('char'));await page.waitForTimeout(200);await page.screenshot({path:'u_char.png'});await page.evaluate(()=>closePanels());
 // 10 dive + death
 await page.evaluate(()=>{giveItem(makeItem('helm',5,4),{fromWorld:false})});
 await page.evaluate(()=>startDive(1));await page.waitForTimeout(1600);
 await page.screenshot({path:'u_dive.png'});
 L('dive',await page.evaluate(()=>[G.mode,G.depth,G.enemies.length,G.objs.length]));
 await page.evaluate(()=>{const it=makeItem('chest',5,5);giveItem(it);const s=makeItem('helm',5,3);giveItem(s);const sp=findSpot(P.safe,s);contRemove(P.bag,s);contAdd(P.safe,s,sp[0],sp[1]);window._safe=s.name;window._lost=it.name;G.pl.inv=0;G.pl.phoenix=false;G.pl.hp=1;hurtPlayer(9999,'phys',null,{noBlock:1,noDodge:1})});
 await page.waitForTimeout(600);
 await page.screenshot({path:'u_death.png'});
 L('dead',await page.evaluate(()=>[G.dead,document.getElementById('death').style.display,P.bag.items.some(e=>e.it.name===window._lost),P.safe.items.some(e=>e.it.name===window._safe)]));
 await page.click('#dBtn');await page.waitForTimeout(1500);
 L('after',await page.evaluate(()=>[G.mode,G.dead,Math.round(G.pl.hp)]));
 // 11 save/load roundtrip
 const sv=await page.evaluate(()=>{saveGame();const a=JSON.stringify(P);loadGame();const b=JSON.stringify(P);return[a.length,a===b]});L('save/load',sv);
 console.log(log.join('\n'));console.log(errs.slice(0,10).join('\n')||'no console errors');
 await browser.close();
})();
