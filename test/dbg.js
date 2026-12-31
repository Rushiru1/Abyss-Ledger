const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:800,height:500}});
 await page.goto('file://'+process.argv[2]);await page.waitForTimeout(300);
 const r=await page.evaluate(()=>{
  const out=[];
  try{
   initRender(document.getElementById('gl'));
   const f=genFloor(12);buildFloorMesh(f);
   const objs=[];GL.scene.traverse(o=>{if(o.isMesh||o.isPoints||o.isSprite||o.isInstancedMesh)objs.push(o)});
   const vis=objs.map(o=>o.visible);
   objs.forEach((o,i)=>{objs.forEach(p=>p.visible=false);o.visible=true;try{GL.ren.setRenderTarget(GL.rtS);GL.ren.render(GL.scene,GL.cam)}catch(e){out.push(i+' '+o.type+' '+(o.geometry&&o.geometry.type)+' inst='+!!o.isInstancedMesh+' ic='+(o.instanceColor===null?'null':typeof o.instanceColor)+' '+e.message.slice(0,60))}});
  }catch(e){out.push('outer '+e.message)}
  return out;
 });
 console.log(r.slice(0,10).join('\n'));await browser.close();
})();
