const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1400,height:900}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.type()+': '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);
 const res=await page.evaluate(()=>{
  document.body.innerHTML='';document.body.style.cssText='margin:0;background:#000';
  const cv=document.createElement('canvas');document.body.appendChild(cv);
  const W=innerWidth,H=innerHeight;
  const ren=new THREE.WebGLRenderer({canvas:cv,antialias:true});ren.setSize(W,H,false);cv.style.width=W+'px';cv.style.height=H+'px';ren.setClearColor(0x6a8a58,1);
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xfff0d8,0x405030,.95));const sun=new THREE.DirectionalLight(0xffffff,.55);sun.position.set(-8,16,6);sc.add(sun);
  sc.add(new THREE.Mesh(new THREE.PlaneGeometry(120,120).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:0x5f8a4a})));
  const door=doorModel();door.position.set(-9,0,-2);door.scale.setScalar(.82);sc.add(door);
  const sd=stairsModel(false);sd.position.set(1,0,0);sc.add(sd);
  const su=stairsModel(true);su.position.set(6,0,0);su.scale.setScalar(.7);sc.add(su);
  const items=[];let id=0;
  for(let i=0;i<8;i++)items.push({k:i%3===0?'pine':'tree',v:i,x:-6+i*2.6,y:7+(i%2)*1.5,s:.9+(i%3)*.2,h:0});
  items.push({k:'rock',v:0,x:1,y:5,s:1.2,h:0},{k:'rock',v:1,x:4,y:5.5,s:1,h:0},{k:'bush',v:0,x:7,y:5,s:1.2,h:0},{k:'bush',v:2,x:9,y:5.3,s:1,h:0},{k:'reed',x:11,y:5,s:1.3,h:0},{k:'stump',x:12.5,y:5,s:1.2,h:0});
  const nat=natBuild(items,()=>0);sc.add(nat);
  // a person-sized reference
  const ref=new THREE.Mesh(new THREE.BoxGeometry(.5,1.5,.3),new THREE.MeshBasicMaterial({color:0xffffff}));ref.position.set(3.5,.75,3.4);sc.add(ref);
  const cam=new THREE.PerspectiveCamera(27,W/H,.5,200);cam.position.set(1,21,24);cam.lookAt(1,.5,1.5);
  ren.render(sc,cam);
  return{tris:nat.userData.tris};
 });
 console.log(JSON.stringify(res));await page.waitForTimeout(300);await page.screenshot({path:'props3d.png'});
 console.log(errs.join('\n')||'no page errors');await browser.close();
})();
