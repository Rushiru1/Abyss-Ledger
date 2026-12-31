const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));page.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&/save failed/.test(m.text()))errs.push(m.type()+': '+m.text().slice(0,200))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(1200);
 const ev=(f,a)=>page.evaluate(f,a);
 const info=await ev(()=>{for(const k in VR)V.res[k]=200;P.gold=5000;V.lvl=5;campOverlay();const T=vTerr();for(const t of['tent','tent','cottage','farm','smithy','market','woodcamp']){let done=0;for(let y=T.y0;y<T.y1&&!done;y++)for(let x=T.x0;x<T.x1&&!done;x++)if(campValid(t,x,y).ok){campPlace(t,x,y);done=1}}vAdvance(DAYLEN*3,true);saveGame();return{bld:V.bld.length,pop:V.pop.length,saved:JSON.parse(localStorage.getItem(SAVEKEY)).V.bld.length}});
 console.log('before',JSON.stringify(info));
 await page.reload();await page.waitForTimeout(800);await page.click('#tCont');await page.waitForTimeout(2500);
 console.log('after',JSON.stringify(await ev(()=>({bld:V.bld.length,pop:V.pop.length,lvl:V.lvl,meshes:V.bld.filter(b=>b.g).length,wk:CAMP.wk.length}))));
 await ev(()=>{GL.zoom=1.8});await page.waitForTimeout(700);await page.screenshot({path:'camp_reload.png'});
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
