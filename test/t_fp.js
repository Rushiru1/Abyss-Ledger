const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:800,height:500}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(3000);
 const res=await page.evaluate(()=>{const out=[];
  const meas=(m)=>{m.updateMatrixWorld(true);const b=new THREE.Box3();m.traverse(o=>{if(o.isMesh&&o.visible&&!(o.userData&&o.userData.shadow)){b.expandByObject(o)}});return b};
  for(const t of Object.keys(BDEF)){const d=BDEF[t];const g=bldModel(t,1,d.w,d.h);const b=meas(g);out.push([t,d.w,d.h,+(b.max.x-b.min.x).toFixed(1),+(b.max.z-b.min.z).toFixed(1),+b.min.x.toFixed(1),+b.max.x.toFixed(1),+b.min.z.toFixed(1),+b.max.z.toFixed(1),+(b.max.y).toFixed(1)])}
  for(const fx of FIXT){const g=bldModel(fx.m,fx.lv,fx.w,fx.h,fx.ks);const b=meas(g);out.push(['FIX '+fx.m,fx.w,fx.h,+(b.max.x-b.min.x).toFixed(1),+(b.max.z-b.min.z).toFixed(1),+b.min.x.toFixed(1),+b.max.x.toFixed(1),+b.min.z.toFixed(1),+b.max.z.toFixed(1),+b.max.y.toFixed(1)])}
  return out});
 console.log('type w h | modelW modelD | minx maxx minz maxz | height');
 for(const r of res)console.log(r.join('\t'));
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
