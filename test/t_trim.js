const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:800,height:500}});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2500);
 const res=await page.evaluate(()=>{const out=[];
  const meas=(g,q)=>{g.updateMatrixWorld(true);const X=[],Z=[];const v=new THREE.Vector3();
   g.traverse(o=>{if(!o.isMesh||!o.geometry||(o.userData&&o.userData.shadow))return;const p=o.geometry.attributes.position;if(!p)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const bb=o.geometry.boundingBox;
    const t=new THREE.Box3().copy(bb).applyMatrix4(o.matrixWorld);if(t.max.y-t.min.y<.25&&t.max.y<.45)return;
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);X.push(v.x);Z.push(v.z)}});
   X.sort((a,b)=>a-b);Z.sort((a,b)=>a-b);const n=X.length,i0=Math.floor(n*q),i1=Math.ceil(n*(1-q))-1;return[X[i0],X[i1],Z[i0],Z[i1],n]};
  const items=Object.keys(BDEF).map(t=>[t,BDEF[t].w,BDEF[t].h,1]);
  for(const [t,w,h] of items){const g=bldModel(t,1,w,h);const gg=new THREE.Group();const inn=g.userData.inner;inn.scale.setScalar(g.userData.k);inn.position.set(0,0,0);gg.add(inn);
   const f=meas(gg,0),a=meas(gg,.01),b=meas(gg,.03);
   out.push(`${t} ${w}x${h} full ${(f[1]-f[0]).toFixed(1)}x${(f[3]-f[2]).toFixed(1)} t1% ${(a[1]-a[0]).toFixed(1)}x${(a[3]-a[2]).toFixed(1)} t3% ${(b[1]-b[0]).toFixed(1)}x${(b[3]-b[2]).toFixed(1)} n${f[4]}`)}
  return out});
 console.log(res.join('\n'));await browser.close();
})();
