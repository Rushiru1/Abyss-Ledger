const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,500)));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(4000);
 const ev=(f,a)=>page.evaluate(f,a);const log=(k,v)=>console.log(k.padEnd(16),JSON.stringify(v));
 log('big',await ev(()=>{const rows=[];GL.scene.traverse(o=>{if(o.isMesh&&o.geometry){const g=o.geometry,t=(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);if(t>5000)rows.push([o.material.type,!!o.material.map,o.parent&&o.parent.type,o.visible,Math.round(t),o.frustumCulled,o.layers.mask,o.isInstancedMesh?o.count:0,o.castShadow])}});return rows}));
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
