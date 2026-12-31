const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1500,height:1000}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);
 const which=process.argv[2]||'all';
 const res=await page.evaluate((which)=>{
  document.body.innerHTML='';document.body.style.cssText='margin:0;background:#000';
  const cv=document.createElement('canvas');document.body.appendChild(cv);
  const W=innerWidth,H=innerHeight;
  const ren=new THREE.WebGLRenderer({canvas:cv,antialias:true});ren.setSize(W,H,false);cv.style.width=W+'px';cv.style.height=H+'px';ren.setClearColor(0x4a6a40,1);
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xfff0d8,0x405030,.95));const sun=new THREE.DirectionalLight(0xffffff,.5);sun.position.set(-8,16,6);sc.add(sun);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(80,80).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:0x5a7a48}));sc.add(ground);
  const ids=Object.keys(BM);const items=[];
  const sizes={tent:[2,2],cottage:[2,2],manor:[4,3],storehouse:[3,2],woodcamp:[3,2],quarry:[3,3],mine:[3,2],farm:[4,4],bakery:[3,2],smithy:[3,2],well:[1,1],market:[3,2],tavern:[3,2],shrine:[2,2],guardpost:[2,2],fountain:[2,2],guildhall:[4,3],barracks:[4,2],library:[3,2],townhall:[4,3],temple:[4,3],caravan:[3,2]};
  const lvs={tent:[1,2,3],cottage:[1,2,3],storehouse:[1,2,3],woodcamp:[1,2,3],quarry:[1,2,3],mine:[1,2,3],smithy:[1,2],market:[1,2,3],well:[1,2],guardpost:[1,2],shrine:[1,2,3],farm:[1,2]};
  for(const id of ids){ if(which!=='all'&&!which.split(',').includes(id))continue; for(const lv of (lvs[id]||[1]))items.push([id,lv])}
  const cols=Math.ceil(Math.sqrt(items.length*1.6));let n=0;const errs=[];
  const sp=5.2;items.forEach(([id,lv],i)=>{
   try{const s=sizes[id]||[2,2];const g=bldModel(id,lv,s[0],s[1]);const cx=i%cols,cz=Math.floor(i/cols);g.position.set((cx-(cols-1)/2)*sp,0,(cz-(Math.ceil(items.length/cols)-1)/2)*sp*.85);sc.add(g);n++}catch(e){errs.push(id+lv+': '+e.message+' '+(e.stack||'').split('\n')[1])}});
  const cam=new THREE.PerspectiveCamera(27,W/H,.5,200);const rows=Math.ceil(items.length/cols);
  const z=Math.max(cols*sp*1.0,rows*sp*1.6)*(which==='all'?1.3:1.05);cam.position.set(0,z*.78,z*.62);cam.lookAt(0,0,0);
  ren.render(sc,cam);window._render=()=>ren.render(sc,cam);
  return {n,items:items.length,errs,cols,rows};
 },which);
 console.log(JSON.stringify(res));
 await page.waitForTimeout(300);await page.screenshot({path:'models3d.png'});
 console.log(errs.join('\n')||'no page errors');await browser.close();
})();
