const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errs=[];page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.type()+': '+m.text().slice(0,500))});page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,700)));
 await page.goto('file://'+process.cwd()+'/test.html');
 await page.waitForTimeout(1500);
 await page.screenshot({path:'p_title.png'});
 await page.click('#tNew');
 await page.waitForTimeout(2500);
 await page.screenshot({path:'p_town.png'});
 console.log('mode',await page.evaluate(()=>G.mode));
 console.log(errs.slice(0,15).join('\n'));
 await browser.close();
})();
