const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1100,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,500)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2500);
 const ev=(f,a)=>page.evaluate(f,a);const log=(...a)=>console.log(...a);
 const fails=[];const ok=(c,m)=>{if(!c){fails.push(m);log('FAIL',m)}else log('ok  ',m)};
 const mkMix=(name,n)=>ev(([name,n])=>{const c=P[name];c.items.length=0;
  const slots=['helm','chest','boots','belt','amulet','ring','flaskL','mh','oh'];let added=0;
  const wt=Object.keys(WB),ot=Object.keys(OB);
  const gen=()=>{const r=Math.random();
   if(r<.55){const s=slots[Math.floor(Math.random()*slots.length)];const t=s==='mh'?wt[Math.floor(Math.random()*wt.length)]:s==='oh'?ot[Math.floor(Math.random()*ot.length)]:null;return makeItem(s,5+Math.floor(Math.random()*40),Math.floor(Math.random()*6),t)}
   if(r<.7)return makeValuable(10+Math.floor(Math.random()*20));
   if(r<.75)return makePack();
   const k=['wood','stone','ore','moss','crystal'][Math.floor(Math.random()*5)];const it=makeResource(k,1+Math.floor(Math.random()*12),5);if(Math.random()<.3)it.dive=true;return it};
  // scatter: random free spot (not first-fit) so the layout starts messy
  for(let i=0;i<n*3&&added<n;i++){const it=gen();const cand=[];for(let y=0;y<=c.rows-it.h;y++)for(let x=0;x<=c.cols-it.w;x++)if(fits(c,it,x,y))cand.push([x,y]);if(!cand.length)continue;const p=cand[Math.floor(Math.random()*cand.length)];contAdd(c,it,p[0],p[1]);added++}
  return added},[name,n]);
 const snap=name=>ev(name=>{const c=P[name];const res={};let gear=0,val=0,pack=0,ov=0,oob=0,ids=[];
  for(const e of c.items){const it=e.it;ids.push(it.id);if(it.kind==='res'){const k=it.res+(it.dive?'!':'');res[k]=(res[k]||0)+it.stack}else if(it.kind==='gear')gear++;else if(it.kind==='val')val++;else pack++;
   if(e.x<0||e.y<0||e.x+it.w>c.cols||e.y+it.h>c.rows)oob++;
   for(const o of c.items)if(o!==e&&e.x<o.x+o.it.w&&e.x+it.w>o.x&&e.y<o.y+o.it.h&&e.y+it.h>o.y)ov++}
  return{n:c.items.length,res,gear,val,pack,ov,oob,ids:ids.sort(),order:c.items.map(e=>e.it.kind==='gear'?0:e.it.kind==='val'?1:e.it.kind==='pack'?2:3)}},name);
 // 1. bag
 for(let round=0;round<5;round++){
  await ev(()=>{P.bag.rows=[5,6,7,8,10][Math.floor(Math.random()*5)]});
  const added=await mkMix('bag',round<3?28:40);
  const a=await snap('bag');
  const r=await ev(()=>autoSort('bag'));
  const b=await snap('bag');
  const nonStackIds=x=>x.ids;
  const resSame=JSON.stringify(a.res)===JSON.stringify(b.res);
  ok(r&&b.ov===0&&b.oob===0&&b.gear===a.gear&&b.val===a.val&&b.pack===a.pack&&resSame,`bag sort round ${round}: ${a.n} items -> ${b.n}, no overlap, same gear/relics/packs/resource totals`);
  // order: category non-decreasing in row-major reading order (by placement)
  const cats=await ev(()=>{const c=P.bag;return c.items.slice().sort((p,q)=>p.y-q.y||p.x-q.x).map(e=>e.it.kind==='gear'?0:e.it.kind==='val'?1:e.it.kind==='pack'?2:3)});
  // gear should all sit before resources in *first-fit order* (positions wise gear top-left first)
  const firstRes=await ev(()=>{const c=P.bag;const key=e=>e.y*100+e.x;const r=c.items.filter(e=>e.it.kind==='res').map(key);const g=c.items.filter(e=>e.it.kind==='gear').map(key);return{rMin:r.length?Math.min(...r):null,gMin:g.length?Math.min(...g):null}});
  ok(firstRes.gMin===null||firstRes.rMin===null||firstRes.gMin<firstRes.rMin,'gear starts before resources (top-left first)');
  const before=JSON.stringify(await ev(()=>P.bag.items.map(e=>[e.it.id,e.x,e.y])));
  await ev(()=>autoSort('bag'));
  const after=JSON.stringify(await ev(()=>P.bag.items.map(e=>[e.it.id,e.x,e.y])));
  ok(before===after,'sorting twice changes nothing (stable)');
 }
 // 2. stacks fold
 const f1=await ev(()=>{P.bag.items.length=0;for(const n of [5,7,3]){const it=makeResource('wood',n,5);contAdd(P.bag,it,P.bag.items.length%P.bag.cols,Math.floor(P.bag.items.length/P.bag.cols)+3)}
  const dv=makeResource('wood',9,5);dv.dive=true;contAdd(P.bag,dv,0,0);
  autoSort('bag');return P.bag.items.map(e=>[e.it.stack,!!e.it.dive])});
 log(JSON.stringify(f1));ok(f1.length===2&&f1.some(s=>s[0]===15&&!s[1])&&f1.some(s=>s[0]===9&&s[1]),'partial stacks merge (15) and dive loot stays separate (9)');
 // 3. stash and safe
 await mkMix('stash',30);const sa=await snap('stash');const sr=await ev(()=>autoSort('stash'));const sb=await snap('stash');
 ok(sr&&sb.ov===0&&sb.oob===0&&sb.gear===sa.gear&&JSON.stringify(sa.res)===JSON.stringify(sb.res),'stash sorts too');
 await mkMix('safe',6);const ya=await snap('safe');const yr=await ev(()=>autoSort('safe'));const yb=await snap('safe');
 ok(yb.ov===0&&yb.oob===0&&yb.n<=ya.n,'safe slots sort too ('+ya.n+' items)');
 // 4. held item: refused; empty: message
 const h=await ev(()=>{G.heldItem={it:P.bag.items[0]&&P.bag.items[0].it||makeResource('wood',1,1),from:'bag'};const r=autoSort('bag');G.heldItem=null;return r});ok(h===false,'refuses while an item is on the cursor');
 const em=await ev(()=>{P.safe.items.length=0;return autoSort('safe')});ok(em===false,'empty grid: nothing to sort');
 // 5. real button in the panel
 await mkMix('bag',26);
 await ev(()=>{G.mode==='town'||0;openPanel('inv')});await page.waitForTimeout(500);
 const vis=await page.isVisible('.sortbtn[data-sort=bag]');ok(vis,'Auto sort button is visible in the inventory');
 const before2=JSON.stringify(await ev(()=>P.bag.items.map(e=>[e.it.id,e.x,e.y])));
 await page.screenshot({path:'sort15_before.png'});
 await page.click('.sortbtn[data-sort=bag]');await page.waitForTimeout(400);
 const after2=JSON.stringify(await ev(()=>P.bag.items.map(e=>[e.it.id,e.x,e.y])));
 ok(before2!==after2,'clicking the button rearranges the backpack');
 await page.screenshot({path:'sort15_after.png'});
 const dom=await ev(()=>document.querySelectorAll('#inv .it, .panel .it').length);log('item elements in DOM',dom);
 // 6. stash panel button
 await ev(()=>{closePanels();openPanel('stash')});await page.waitForTimeout(300);
 ok(await page.isVisible('.sortbtn[data-sort=stash]'),'stash panel has the button too');
 log(fails.length?'FAILS: '+fails.join('; '):'ALL OK');console.log(errs.join('\n')||'no errors');await browser.close();
})();
