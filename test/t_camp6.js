const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,800)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,400))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(3500);
 const ev=(f,a)=>page.evaluate(f,a);
 const hide=()=>ev(()=>{for(const e of document.querySelectorAll('#tips,.tip,.tipbar,.hint,.toast'))e.style.display='none'});
 const res=await ev(()=>{
  const fill=()=>{for(const k in VR)V.res[k]=Math.max(V.res[k]||0,500);P.gold=Math.max(P.gold,50000)};
  V.lvl=7;campOverlay();bmOn(true);
  const find=(t,near)=>{const d=BDEF[t],T=vTerr();let best=null,bd=1e9;for(let y=T.y0;y<T.y1;y++)for(let x=T.x0;x<T.x1;x++){const v=campValid(t,x,y);if(!v.ok)continue;const dd=Math.hypot(x+d.w/2-near[0],y+d.h/2-near[1]);if(dd<bd){bd=dd;best=[x,y]}}return best};
  const out=[];
  const plan=[['cottage',[44,40]],['cottage',[58,52]],['tent',[46,56]],['market',[51,36]],['smithy',[40,50]],['tavern',[62,46]],['farm',[30,50]],['bakery',[56,62]],['well',[52,56]],['townhall',[40,62]],['woodcamp',[28,40]],['guildhall',[66,60]]];
  for(const[t,n]of plan){fill();const p=find(t,n);out.push(t+':'+(p?campPlace(t,p[0],p[1])+'@'+p:'nospot'))}
  bmOn(false);fill();vAssign();
  return out.join(' | ')});
 console.log(res);
 await page.waitForTimeout(2500);
 await ev(()=>{G.pl.x=51;G.pl.y=47;G.pl.path=null;GL.zoom=2.5});await page.waitForTimeout(1800);await hide();await page.screenshot({path:'camp6_wide.png'});
 await ev(()=>{GL.zoom=1.5;G.pl.x=47;G.pl.y=44});await page.waitForTimeout(1500);await hide();await page.screenshot({path:'camp6_close.png'});
 // build mode with a ghost on the hills
 await ev(()=>{bmOn(true);bmSelect('place','cottage');G.bm.cx=58;G.bm.cz=36});await page.waitForTimeout(600);
 await page.mouse.move(650,380);await page.waitForTimeout(900);await hide();await page.screenshot({path:'camp6_build.png'});
 console.log(JSON.stringify(await ev(()=>({ty:V.bld.map(b=>[b.t,b.x,b.y,+(b.ty||0).toFixed(2)]),tris:G.f&&GL.terr?GL.terr.mesh.geometry.attributes.position.count/3|0:0,pop:V.pop.length,wk:CAMP.wk.length}))));
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
