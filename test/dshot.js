const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,500)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(600);await page.click('#tNew');await page.waitForTimeout(800);
 await page.screenshot({path:'d_town.png'});
 const depths=(process.argv[2]||'1,6,11,16,21,26,31,36').split(',').map(Number);
 for(const d of depths){
  await page.evaluate((d)=>{G.mode==='dive'&&0;P.inDive=false;startDive(d)},d);await page.waitForTimeout(1800);
  await page.evaluate(()=>{G.pl.inv=99;G.pl.hp=1e9;PS.maxLife=1e9;});
  await page.screenshot({path:'d_'+d+'.png'});
 }
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
