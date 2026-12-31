const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const ctx=await browser.newContext({viewport:{width:1280,height:720}});const page=await ctx.newPage();
 const errs=[];page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,400))});page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(600);await page.click('#tNew');await page.waitForTimeout(800);
 await page.evaluate(()=>{P.gold=777;P.lvl=9;giveItem(makeItem('chest',9,5),{fromWorld:false});saveGame()});
 // click to move test
 const p0=await page.evaluate(()=>[G.pl.x,G.pl.y]);await page.mouse.click(900,520);await page.waitForTimeout(1500);
 console.log('click move',p0,await page.evaluate(()=>[G.pl.x,G.pl.y]));
 // mid-dive reload => penalty
 await page.evaluate(()=>startDive(1));await page.waitForTimeout(1500);
 await page.evaluate(()=>{const it=makeItem('helm',3,3);giveItem(it);saveGame();window._n=P.bag.items.length});
 console.log('in dive saved flag',await page.evaluate(()=>[JSON.parse(localStorage.getItem(SAVEKEY)).inDive,window._n]));
 await page.reload();await page.waitForTimeout(800);
 console.log('continue enabled',await page.evaluate(()=>!document.getElementById('tCont').disabled));
 await page.click('#tCont');await page.waitForTimeout(1000);
 console.log('loaded',await page.evaluate(()=>[G.mode,P.gold,P.lvl,P.bag.items.length,P.eq.mh&&P.eq.mh.name]));
 await page.waitForTimeout(1500);await page.screenshot({path:'c_loaded.png'});
 console.log(errs.join('\n')||'no console errors');
 await browser.close();
})();
