const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1100,height:680}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(3000);
 const ev=f=>page.evaluate(f);
 const r=await ev(()=>{V.lvl=10;P.gold=1e6;for(const k of VRORD)V.res[k]=5000;V.cap=1e9;for(const o of V.obst)V.cleared.push(o.y*CAMP_W+o.x);campMakeOcc(G.f);campRebuildG();campBuildScenery(G.f);
  let ok=0;for(let dx=0;dx<10&&!ok;dx+=2)for(let dy=0;dy<10&&!ok;dy+=2)if(campValid('woodcamp',40+dx,72+dy,null,0).ok)ok=campPlace('woodcamp',40+dx,72+dy,{rot:0});
  const b=V.bld.find(x=>x.t==='woodcamp'),d=bdef(b);const gy=b.ty;
  const boxes=[];b.g.updateMatrixWorld(true);const t=new THREE.Box3();b.g.traverse(o=>{if(!o.isMesh||!o.geometry||(o.userData&&o.userData.shadow))return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);boxes.push([+(t.min.x-b.x).toFixed(1),+(t.min.z-b.y).toFixed(1),+(t.max.x-b.x).toFixed(1),+(t.max.z-b.y).toFixed(1),+(t.min.y-gy).toFixed(2),+(t.max.y-gy).toFixed(2),o.visible])});
  const tree=[];b.g.traverse(o=>{tree.push((o.type||'?')+' '+(o.isMesh?'M':'')+' ch'+o.children.length+' vis'+o.visible+(o.geometry?' v'+(o.geometry.attributes.position?o.geometry.attributes.position.count:0):'')+(o.userData&&Object.keys(o.userData).length?' ud:'+Object.keys(o.userData).join(','):''))});window._tree=tree;const m=b.cm;const rows=[];for(let j=0;j<m.ch;j++){let s='';for(let i=0;i<m.cw;i++)s+=m.d[j*m.cw+i]?'#':'.';rows.push(s)}
  return{tree,w:d.w,h:d.h,gy,x:b.x,y:b.y,boxes,rows,m:[m.x0-b.x,m.z0-b.y,m.x1-b.x,m.z1-b.y]}});
 console.log(r.tree.join('\n'));console.log(r.w,r.h,r.m.map(v=>v.toFixed(1)).join(','));console.log(r.boxes.map(b=>b.join(' ')).join('\n'));console.log(r.rows.join('\n'));
 console.log(errs.join('\n'));await browser.close();
})();
