const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,400))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(1200);
 const ev=(f,a)=>page.evaluate(f,a);
 const log=(k,v)=>console.log(k.padEnd(14),JSON.stringify(v));
 log('init',await ev(()=>({lvl:V.lvl,res:V.res,gold:P.gold,pop:V.pop.length,cap:vCap()})));
 // build a settlement
 log('build',await ev(()=>{
  const fill=()=>{for(const k in VR)V.res[k]=Math.max(V.res[k]||0,150);P.gold=Math.max(P.gold,6000)};
  V.lvl=5;campOverlay();bmOn(true);
  const find=(t)=>{const d=BDEF[t],T=vTerr();let best=null,bd=1e9;for(let y=T.y0;y<T.y1;y++)for(let x=T.x0;x<T.x1;x++){const v=campValid(t,x,y);if(!v.ok)continue;const dd=Math.hypot(x+d.w/2-HUB.x,y+d.h/2-HUB.y);if(dd<bd&&dd>4){bd=dd;best=[x,y]}}return best};
  const out=[];for(const t of['cottage','cottage','cottage','tent','farm','farm','bakery','smithy','market','storehouse','woodcamp','mine','well','tavern']){fill();const p=find(t);out.push(p?campPlace(t,p[0],p[1]):'nospot:'+t)}
  bmOn(false);fill();return out.join(',')}));
 // farm cycle
 log('farm',await ev(()=>{
  const f=V.bld.find(b=>b.t==='farm');vAssign();
  vFarmPlant(f,0,'wheat');vFarmPlant(f,1,'veg');vFarmPlant(f,2,'berry');
  const before=V.res.wheat;let days=0;for(let i=0;i<7;i++){vAdvance(DAYLEN+1,true);days++}
  const h=[0,1,2].map(i=>vFarmHarvest(f,i));
  return{pl:f.pl.map(p=>p.c+':'+p.d),harvest:h,wheatDelta:V.res.wheat-before,bread:V.res.bread,workers:vWorkers(f).length}}));
 // market
 log('market',await ev(()=>{const g0=P.gold,w0=V.res.wheat;const g=vSell('wheat',20);const o=V.mk.ord||(V.mk.ord=vGenOrder());V.res[o.res]=o.n+5;const ok=vDeliver();return{sold:g,goldDelta:P.gold-g0,wheatDelta:V.res.wheat-w0,order:ok,price:vPriceOf('wheat')}}));
 // hiring
 log('hire',await ev(()=>{vGenCands();const c=V.cand[0];const n0=V.pop.length;const cap=vHousing();const ok=vHire(c.id);return{ok,n0,n1:V.pop.length,cap,cands:V.cand.length}}));
 // smith
 log('smith',await ev(()=>{
  P.lvl=30;P.eq.chest=makeItem('chest',12,4);P.eq.mh=P.eq.mh||makeItem('sword1',12,3);computeStats();const a=JSON.parse(JSON.stringify(PS));
  const it=P.eq.chest;const max=vSmithMax(),c=vEnhCost(it);V.res.iron=100;V.res.ore=100;V.res.crystal=20;const s=vSmelt(9);
  const ok1=vEnhance(it),ok2=vEnhance(it);computeStats();const b=PS;const diff={};for(const k in b)if(typeof b[k]==='number'&&Math.abs(b[k]-a[k])>1e-6)diff[k]=[+a[k].toFixed(1),+b[k].toFixed(1)];
  return{max,cost:c,smelt:s,ok1,ok2,up:it.up,diff:Object.keys(diff).slice(0,5).reduce((o,k)=>(o[k]=diff[k],o),{}),name:it.name}}));
 // level ups
 log('levelup',await ev(()=>{const out=[];for(let i=0;i<4;i++){const T=vTerr();for(let y=T.y0;y<T.y1;y++){let d=0;for(let x=T.x0;x<T.x1;x++)if(campValid('storehouse',x,y).ok){V.res.wood=999;P.gold+=9999;V.res.stone=999;campPlace('storehouse',x,y);d=1;break}if(d)break}}V.bld.forEach(b=>{if(b.t==='storehouse')b.lv=3});for(let i=0;i<8;i++){const u=VUP[V.lvl+1];if(!u)break;for(const k in u.res)V.res[k]=Math.max(V.res[k],u.res[k]+5);P.gold=Math.max(P.gold,u.gold+100);V.renown=Math.max(V.renown,u.rn||0);while(V.pop.length<(u.need.pop||0)){const v=vNewVillager('laborer',0);V.pop.push(v)}
   if(u.need.bld)for(const k in u.need.bld)while(vCount(k)<u.need.bld[k]){const d=BDEF[k],T=vTerr();let done=0;for(let y=T.y0;y<T.y1&&!done;y++)for(let x=T.x0;x<T.x1&&!done;x++)if(campValid(k,x,y).ok){V.res.wood=999;P.gold+=9999;V.res.stone=999;V.res.iron=999;V.res.ore=999;campPlace(k,x,y);done=1}if(!done)break}
   for(const k in u.res)V.res[k]=Math.max(V.res[k],u.res[k]+5);P.gold=Math.max(P.gold,u.gold+100);const before=V.lvl;const ok=vLevelUp();out.push([before,ok,V.lvl,vName(),ok?'':vReqs(V.lvl+1).filter(x=>!x.ok).map(x=>x.t).join('|')]);if(!ok)break}
  return out}));
 // dive -> return
 log('dive',await ev(()=>{V.res.wood=10;V.res.stone=5;V.res.ore=0;const w0=V.res.wood,s0=V.res.stone;startDive(1);return{w0,s0,cap:vCap()}}));await page.waitForTimeout(1800);
 log('dive-in',await ev(()=>{giveItem(makeResource('wood',17,1));giveItem(makeResource('stone',9,1));giveItem(makeResource('ore',4,1));return{mode:G.mode,bag:P.bag.items.length,res:G.f.home}}));
 await ev(()=>returnToTown());await page.waitForTimeout(2200);
 log('returned',await ev(()=>({mode:G.mode,home:G.f.home,bagRes:P.bag.items.filter(e=>e.it.kind==='res').length,wood:V.res.wood,stone:V.res.stone,ore:V.res.ore,bld:V.bld.length,wk:CAMP.wk.length})));
 // death path
 await ev(()=>startDive(2));await page.waitForTimeout(1500);
 await ev(()=>{G.pl.hp=0;});await page.waitForTimeout(300);
 await ev(()=>{try{onDeath&&0;confirmDeath()}catch(e){console.error(e)}});await page.waitForTimeout(2200);
 log('after-death',await ev(()=>({mode:G.mode,home:G.f.home,bld:V.bld.length,pl:[G.pl.x|0,G.pl.y|0]})));
 // missions
 log('missions',await ev(()=>{const m=genMissions(2);return m.slice(0,3).map(x=>({t:x.title,renown:x.renown,rres:x.rres,gold:x.gold}))}));
 // save/load
 const snap=await ev(()=>{saveGame();return{bld:V.bld.length,pop:V.pop.length,lvl:V.lvl,day:V.day,gold:P.gold,up:P.eq.chest&&P.eq.chest.up}});log('saved',snap);
 await page.reload();await page.waitForTimeout(800);await page.click('#tCont');await page.waitForTimeout(1500);
 log('loaded',await ev(()=>({mode:G.mode,bld:V.bld.length,pop:V.pop.length,lvl:V.lvl,day:V.day,gold:P.gold,up:P.eq.chest&&P.eq.chest.up,wk:CAMP.wk.length,mesh:Object.keys(CAMP.meshes||{}).length})));
 // offline catch-up
 log('offline',await ev(()=>{saveGame();const d0=V.day,g0=P.gold,p0=V.pop.length;V.last=Date.now()-DAYLEN*1000*6;const r=vSim();return{days:V.day-d0,gold:P.gold-g0,pop:V.pop.length-p0,away:V.away&&V.away.days}}));
 // old save migration
 await ev(()=>{const s=JSON.parse(localStorage.getItem(SAVEKEY));delete s.V;localStorage.setItem(SAVEKEY,JSON.stringify(s))});
 await page.reload();await page.waitForTimeout(800);await page.click('#tCont');await page.waitForTimeout(1500);
 log('migrated',await ev(()=>({mode:G.mode,lvl:V.lvl,bld:V.bld.length,res:V.res,home:G.f.home})));
 await page.screenshot({path:'camp_mig.png'});
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
