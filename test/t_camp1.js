const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,400))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(1500);
 console.log(JSON.stringify(await page.evaluate(()=>({mode:G.mode,home:G.f.home,bld:V.bld.length,pop:V.pop.length,objs:G.objs.length,res:V.res}))));
 await page.screenshot({path:'camp_1.png'});
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
