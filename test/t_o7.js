const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2000);
 const res=await page.evaluate(()=>{const out=[];for(let d=1;d<=60;d++){if(d%5===0)continue;enterFloor(d);const st=G.objs.find(o=>o.type==='stairs'),up=G.objs.find(o=>o.type==='stairsup');out.push([d,st&&st.gw.free?1:0,st&&st.gw.nc])}return out});
 console.log('free(fallback) count',res.filter(r=>r[1]).length,'of',res.length);console.log(JSON.stringify(res.filter(r=>r[1]||r[2]<3)));
 await browser.close();
})();
