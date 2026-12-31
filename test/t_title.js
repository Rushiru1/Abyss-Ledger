const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(1500);await page.screenshot({path:'t_title.png'});
 await page.click('#tNew');await page.waitForTimeout(600);
 // walk in town: move right and capture 3 frames
 await page.keyboard.down('KeyD');for(let i=0;i<3;i++){await page.waitForTimeout(170);await page.screenshot({path:'t_walk'+i+'.png',clip:{x:480,y:200,width:320,height:260}})}await page.keyboard.up('KeyD');
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
