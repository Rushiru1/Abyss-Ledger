const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,400))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(1500);
 const ev=(f,a)=>page.evaluate(f,a);
 // wide view of the camp
 await ev(()=>{GL.zoom=2.3;G.pl.x=34;G.pl.y=30});await page.waitForTimeout(500);await page.screenshot({path:'camp_wide.png'});
 // give resources, set level, build mode
 const r=await ev(()=>{
  for(const k in VR)V.res[k]=200;P.gold=5000;V.lvl=6;campOverlay();
  bmOn(true);bmSelect('place','cottage');
  const out=[];
  const spots=[[28,28],[31,34],[37,34],[40,28],[26,34]];
  for(const[x,y]of spots){const v=campValid('cottage',x,y);out.push([x,y,v.ok,v.why||''])}
  return out;
 });
 console.log('valid cottage spots',JSON.stringify(r));
 await page.waitForTimeout(300);
 await page.mouse.move(650,380);await page.waitForTimeout(400);await page.screenshot({path:'camp_build.png'});
 const placed=await ev(()=>{
  const res=[];
  const find=(t)=>{const d=BDEF[t],T=vTerr();let best=null,bd=1e9;for(let y=T.y0;y<T.y1;y++)for(let x=T.x0;x<T.x1;x++){const v=campValid(t,x,y);if(!v.ok)continue;const dd=Math.hypot(x+d.w/2-HUB.x,y+d.h/2-HUB.y);if(dd<bd&&dd>4){bd=dd;best=[x,y]}}return best};
  const tryPlace=(t)=>{for(const k in VR)V.res[k]=200;P.gold=5000;const p=find(t);if(!p){res.push([t,'nospot']);return}const ok=campPlace(t,p[0],p[1]);res.push([t,p[0],p[1],ok])};
  ['cottage','cottage','tent','farm','market','well','woodcamp','smithy','storehouse','tavern','bakery','quarry','guardpost','shrine'].forEach(tryPlace);
  return res;
 });
 console.log('placed',JSON.stringify(placed));
 console.log(JSON.stringify(await ev(()=>({bld:V.bld.map(b=>b.t+'@'+b.x+','+b.y),obst:V.obst&&V.obst.length}))));
 // roads
 const rd=await ev(()=>{let n=0;for(let x=26;x<=44;x++){if(campRoad(x,32))n++}return n});console.log('roads',rd);
 await ev(()=>{bmOn(false);GL.zoom=1.9});
 await page.waitForTimeout(400);await page.screenshot({path:'camp_built.png'});
 // sim days
 const sim=await ev(()=>{const out=[];for(let i=0;i<8;i++){const r=vAdvance(DAYLEN+1);out.push([V.day,V.pop.length,Math.round(V.happy),V.res.wheat,V.res.bread])}return out});
 console.log('sim',JSON.stringify(sim));
 await ev(()=>{G.pl.x=34;G.pl.y=31;GL.zoom=1.7});await page.waitForTimeout(16000);await page.screenshot({path:'camp_walkers.png'});await ev(()=>{GL.zoom=2.3});await page.waitForTimeout(600);await page.screenshot({path:'camp_walkers_wide.png'});await ev(()=>{GL.zoom=1.7});
 console.log('walkers',JSON.stringify(await ev(()=>({wk:CAMP.wk.length,vis:CAMP.wk.filter(w=>!w.inside).length}))));
 // panels
 for(const p of['village','bldg','farm','market','smith']){
  const ok=await ev((p)=>{try{
   if(p==='village')openPanel('village');
   else if(p==='bldg'){openBld(V.bld[0].id)}
   else if(p==='farm'){const b=V.bld.find(b=>b.t==='farm');openBld(b.id)}
   else if(p==='market'){const b=V.bld.find(b=>b.t==='market');openBld(b.id)}
   else if(p==='smith'){const b=V.bld.find(b=>b.t==='smithy');openBld(b.id)}
   return 'ok'}catch(e){return 'ERR '+e.message}},p);
  await page.waitForTimeout(300);await page.screenshot({path:'camp_p_'+p+'.png'});console.log(p,ok);
  await ev(()=>closePanels());
 }
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
