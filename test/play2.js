const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1366,height:768}});
 const errs=[];page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,500))});page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,700)));
 await page.goto('file://'+process.cwd()+'/test.html');
 await page.waitForTimeout(800);
 await page.click('#tNew');
 await page.waitForTimeout(800);
 const panels=['inv','skills','char','tree','guild','gems','gate','shop','stash','help','menu'];
 for(const p of panels){
  await page.evaluate(n=>{if(n==='shop'||n==='guild'||n==='gems'||n==='gate'||n==='stash')openPanel(n);else openPanel(n)},p);
  await page.waitForTimeout(500);
  await page.screenshot({path:'pn_'+p+'.png'});
  await page.evaluate(()=>closePanels());
 }
 console.log(errs.slice(0,15).join('\n')||'no errors in panels');
 await browser.close();
})();
