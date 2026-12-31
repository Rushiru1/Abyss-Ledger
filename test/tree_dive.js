const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1366,height:768}});
 const errs=[];page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});page.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await page.goto('file://'+process.cwd()+'/test.html');
 await page.waitForTimeout(600);await page.click('#tNew');await page.waitForTimeout(500);
 const run=async(label)=>{
  await page.evaluate(()=>{P.points=5});
  await page.keyboard.press('KeyP');await page.waitForTimeout(400);
  const info=await page.evaluate(()=>{const cv=document.getElementById('tree');const r=cv.getBoundingClientRect();
   const cand=TREE.nodes.filter(n=>!treeHas(n.id)&&canAlloc(n.id));const n=cand[0];
   return{open:G.panel,mode:G.mode,w:r.width,h:r.height,cand:cand.length,n:n&&{id:n.id,sx:r.left+(n.x-TV.cx)*TV.s+TV.w/2,sy:r.top+(n.y-TV.cy)*TV.s+TV.h/2},tree:P.tree.length}});
  console.log(label,JSON.stringify(info));
  if(info.n){await page.mouse.move(info.n.sx,info.n.sy);await page.waitForTimeout(80);await page.mouse.down();await page.mouse.up();await page.waitForTimeout(150);
   console.log(label,'after click tree len',await page.evaluate(()=>[P.tree.length,P.points]))}
  await page.keyboard.press('Escape');await page.waitForTimeout(200);
 };
 await run('town');
 await page.evaluate(()=>{startDive(1)});await page.waitForTimeout(1500);
 await run('dive');
 // with enemies near / game running a few seconds
 await page.waitForTimeout(2500);
 await run('dive2');
 console.log(errs.join('\n')||'no errors');
 await browser.close();
})();
