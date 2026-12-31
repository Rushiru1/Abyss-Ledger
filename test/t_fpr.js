const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:900,height:600}});
 const errs=[];page.on('pageerror',e=>errs.push(e.message));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(600);await page.click('#tNew');await page.waitForTimeout(2500);
 const R=await page.evaluate(()=>{
  const out=[];for(const t in BDEF){const d=BDEF[t];for(const lv of [1,2,3]){try{const g=bldModel(t,lv,d.w,d.h,1,{ry:0});const f=g.userData.fit;out.push([t,lv,d.w,d.h,+f.mw.toFixed(2),+f.md.toFixed(2),+(f.mw/d.w).toFixed(2),+(f.md/d.h).toFixed(2)])}catch(e){out.push([t,lv,'ERR',e.message])}}}
  return out});
 for(const r of R)console.log(r.join('\t'));console.log(errs.join('\n')||'no errors');await browser.close();
})();
