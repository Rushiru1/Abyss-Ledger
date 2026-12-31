const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,700)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,400))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2500);
 const ev=(f,a)=>page.evaluate(f,a);
 const log=(k,v)=>console.log(k.padEnd(12),JSON.stringify(v));
 // F-key chest
 await ev(()=>{enterFloor(3);G.enemies.length=0;G.pl.inv=999;GL.zoom=1.4;const f=G.f,r=f.start;G.pl.x=r.cx+.5;G.pl.y=r.cy+.5;G.pl.path=null;
  window.T1=mkObj('chest',G.pl.x+1.6,G.pl.y,{tier:'iron',p3:'chest:iron',s3:1.15,act:true,prompt:'Open chest'});
  window.T2=mkObj('shrine',G.pl.x-2.5,G.pl.y+1,{p3:'shrine',act:true,prompt:'Touch the shrine'});
  window.T3=mkObj('node',G.pl.x,G.pl.y+2.6,{res:'ore',p3:'node:ore',act:true,prompt:'Harvest',label:'Ore'});
  window.T4=mkObj('spring',G.pl.x+3.4,G.pl.y+2.6,{p3:'spring',act:true,prompt:'Drink'});
  window.T5=mkObj('trap',G.pl.x-1.2,G.pl.y-2.2,{ph:2.3,p3:'trap'});
 });
 await page.waitForTimeout(500);
 await page.keyboard.press('KeyF');await page.waitForTimeout(1200);
 log('chest F',await ev(()=>({act:T1.act,frame:T1.vis.frame,loot:G.loot.length,lid:+T1.vis.model.userData.lid.rotation.x.toFixed(2)})));
 // click chest model via its projected screen point
 await ev(()=>{const o=T2;const p=projectToScreen(o.x,1.2,o.y);window.CP=p});
 const cp=await ev(()=>CP);await page.mouse.click(cp.x,cp.y);await page.waitForTimeout(2500);
 log('shrine click',await ev(()=>({act:T2.act,buff:P.buffs.shrine&&P.buffs.shrine.n,pl:[+G.pl.x.toFixed(1),+G.pl.y.toFixed(1)]})));
 // node by F
 await ev(()=>{G.pl.x=T3.x;G.pl.y=T3.y-1});await page.waitForTimeout(300);await page.keyboard.press('KeyF');await page.waitForTimeout(600);
 log('node F',await ev(()=>({removed:!G.objs.includes(T3),ore:P.bag.items.filter(e=>e.it.res==='ore').length})));
 // spring click on the lower part of the model
 await ev(()=>{G.pl.hp=10;const p=projectToScreen(T4.x,.4,T4.y);window.CP=p});
 const cp2=await ev(()=>CP);await page.mouse.click(cp2.x,cp2.y);await page.waitForTimeout(3500);
 log('spring click',await ev(()=>({act:T4.act,hp:Math.round(G.pl.hp),max:PS.maxLife})));
 // trap damage
 await ev(()=>{G.pl.inv=0;G.pl.hp=PS.maxLife;G.pl.x=T5.x;G.pl.y=T5.y;G.pl.path=null;T5.ph=2.2;T5.hit=false});await page.waitForTimeout(900);
 log('trap',await ev(()=>({hp:Math.round(G.pl.hp),max:PS.maxLife,y:+T5.vis.model.children.find(c=>c.children&&c.children.length===0&&0)||0})));
 // gold & item pickup
 await ev(()=>{G.pl.inv=999;G.pl.x=T1.x;G.pl.y=T1.y+2;spawnGold(G.pl.x,G.pl.y,500);spawnLoot(G.pl.x+.5,G.pl.y,{it:makeItem('helm',3,3)})});
 const g0=await ev(()=>P.gold);await page.waitForTimeout(2200);
 log('gold',await ev((g0)=>({gained:P.gold-g0,loot:G.loot.length,labels:G.loot.map(l=>l.vis.is3d)}),g0));
 // puzzle floors
 const pz=await ev(()=>{for(let d=1;d<=60;d++){enterFloor(d);if(G.puzzles.length&&G.f.rooms.some(r=>r.type==='puzzle'&&(r.ptype==='plates'||r.ptype==='braziers'))){const r=G.f.rooms.find(r=>r.type==='puzzle');G.enemies.length=0;G.pl.inv=999;return{d,pt:r.ptype}}}return null});
 log('puzzle floor',pz);
 if(pz){
  if(pz.pt==='plates'){
   await ev(()=>{const ps=G.objs.filter(o=>o.type==='plate').sort((a,b)=>a.idx-b.idx);window.PS_=ps;G.pl.x=ps[0].x;G.pl.y=ps[0].y});
   for(let i=0;i<4;i++){await ev((i)=>{const o=PS_[i];G.pl.x=o.x;G.pl.y=o.y;G.pl.path=null},i);await page.waitForTimeout(500)}
  }else{
   await ev(()=>{window.BR=G.objs.filter(o=>o.type==='brazier');window.SG=G.objs.find(o=>o.type==='sign')});
   const order=await ev(()=>SG.label.replace('Light in order: ','').split(' → '));
   for(const nm of order){await ev((nm)=>{const o=BR.find(b=>b.label.startsWith(nm));G.pl.x=o.x;G.pl.y=o.y+1;G.pl.path=null;interactNearest()},nm);await page.waitForTimeout(400)}
  }
  await page.waitForTimeout(1500);
  log('puzzle done',await ev(()=>({chests:G.objs.filter(o=>o.type==='chest').map(c=>[c.tier,+c.vis.holder.position.y.toFixed(2)]),lit:G.objs.filter(o=>o.type==='brazier'&&o.lit).length})));
 }
 // boss gate + cage
 const bs=await ev(()=>{for(let d=10;d<=10;d++){enterFloor(d);G.enemies.length=0;const g=G.objs.find(o=>o.type==='gate');if(g){G.pl.inv=999;openBossExits();return{gate:g.label,open:g.vis.frame,lift:G.objs.some(o=>o.type==='portal'),stairs:G.objs.some(o=>o.type==='stairs')}}}return null});
 log('boss exits',bs);
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
