const {chromium}=require('playwright');
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(3500);
 const d=await page.evaluate(()=>{const S=16,c=document.createElement('canvas');c.width=900;c.height=700;const g=c.getContext('2d');g.fillStyle='#668';g.fillRect(0,0,900,700);g.drawImage(CAMP.gcv,36*S,22*S,900,700,0,0,900,700);return c.toDataURL()});
 fs.writeFileSync('gcv.png',Buffer.from(d.split(',')[1],'base64'));
 await browser.close();
})();
