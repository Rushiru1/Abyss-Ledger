const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1366,height:768}});
 await page.goto('file://'+process.cwd()+'/test.html');
 await page.waitForTimeout(600);await page.click('#tNew');await page.waitForTimeout(500);
 await page.evaluate(()=>{startDive(1)});await page.waitForTimeout(1500);
 await page.evaluate(()=>{P.points=5});await page.keyboard.press('KeyP');await page.waitForTimeout(400);
 const r=await page.evaluate(()=>{const cv=document.getElementById('tree');const rc=cv.getBoundingClientRect();
  const n=TREE.nodes.filter(n=>!treeHas(n.id)&&canAlloc(n.id))[0];
  const x=rc.left+(n.x-TV.cx)*TV.s+TV.w/2,y=rc.top+(n.y-TV.cy)*TV.s+TV.h/2;
  const el=document.elementFromPoint(x,y);
  return{x,y,el:el&&(el.tagName+'#'+el.id+'.'+el.className),rc:[rc.left,rc.top,rc.width,rc.height],tv:[TV.cx,TV.cy,TV.s,TV.w,TV.h],nid:n.id,pts:P.points,canA:canAlloc(n.id),has:treeHas(n.id)}});
 console.log(JSON.stringify(r));
 // direct call
 console.log(await page.evaluate(()=>{const n=TREE.nodes.filter(n=>!treeHas(n.id)&&canAlloc(n.id))[0];treeClick(n,false);return [P.tree.length,P.points]}));
 await browser.close();
})();
