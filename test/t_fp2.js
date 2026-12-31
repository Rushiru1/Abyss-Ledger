const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:800,height:500}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(3000);
 const res=await page.evaluate((types)=>{const out=[];
  for(const t of types){const d=BDEF[t];const g=bldModel(t,1,d.w,d.h);g.updateMatrixWorld(true);
   const list=[];g.traverse(o=>{if(o.isMesh&&!(o.userData&&o.userData.shadow)){const b=new THREE.Box3().expandByObject(o);list.push([+b.min.x.toFixed(1),+b.max.x.toFixed(1),+b.min.z.toFixed(1),+b.max.z.toFixed(1),+b.min.y.toFixed(2),+b.max.y.toFixed(2),o.geometry.type+(o.geometry.parameters?JSON.stringify(Object.values(o.geometry.parameters).slice(0,3)):'')])}});
   const hw=d.w/2,hh=d.h/2;const over=list.filter(r=>r[0]<-hw-.2||r[1]>hw+.2||r[2]<-hh-.2||r[3]>hh+.2);
   out.push([t,d.w,d.h,list.length,over.slice(0,8)])}
  return out},process.argv.slice(2));
 for(const r of res){console.log(r[0],r[1],r[2],'meshes',r[3]);for(const o of r[4])console.log('   ',o.join(' '))}
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
