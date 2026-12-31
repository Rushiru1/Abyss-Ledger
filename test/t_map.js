const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:800,height:500}});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2500);
 const res=await page.evaluate(()=>{const f=G.f,W=CAMP_W,rows=[];const pm1=campPathMask(1).pm,pm2=campPathMask(-1).pm;
  for(let y=26;y<=100;y+=1){let r=String(y).padStart(3)+' ';for(let x=44;x<=118;x++){const k=y*W+x;let c='.';
   if(!f.g0[k])c=' ';else{const o=f.occ[k];c=o===7?'~':o===6?'F':o===3?'k':o===1?'B':o===5?'t':'.';if(pm1[k]&&o!==6)c='1';if(pm2[k]&&o!==6)c=pm1[k]?'x':'2'}
   r+=c}rows.push(r)}
  return{rows,sg:CAMP.sg,seed:V.seed}});
 console.log('x from 44; sg',res.sg,'seed',res.seed);console.log(res.rows.join('\n'));await browser.close();
})();
