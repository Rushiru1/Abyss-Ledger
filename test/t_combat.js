const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1366,height:768}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,500)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(600);await page.click('#tNew');await page.waitForTimeout(500);
 // rarity distribution
 console.log(await page.evaluate(()=>{const n=200000,c=[0,0,0,0,0,0];PS.itemRarity=0;for(let i=0;i<n;i++)c[rollRarity(5,1,0)]++;return c.map(v=>(v/n*100).toFixed(2)+'%').join(' ')}));
 // xp: one kill at lvl1
 console.log(await page.evaluate(()=>{const x0=P.xp;xpGain(100);return 'xpGain(100) ->'+(P.xp-x0)}));
 await page.evaluate(()=>{startDive(16)});await page.waitForTimeout(1500);
 await page.evaluate(()=>{const pl=G.pl;PS.maxLife=1e9;pl.hp=1e9;pl.inv=1e9;
  const B=biomeOf(16);const mk=(k,dx,dy)=>spawnEnemy(B.en.find(e=>e.key===k),pl.x+dx,pl.y+dy,0,16,{});
  for(const [k,dx,dy] of [['skeleton',3,.5],['archer',-4,-1],['zombie',2.5,-2.5],['ghoul',-2.5,2.5],['wraith',5,2]]){try{mk(k,dx,dy)}catch(e){console.log(e.message)}}
  for(const e of G.enemies){e.aggro=true}
  P.eq.mh=makeItem('mh',10,4,'sword');recalc();refreshPlayerSprite();});
 await page.waitForTimeout(700);
 await page.screenshot({path:'c_1.png'});
 await page.mouse.move(900,330);await page.mouse.down();await page.waitForTimeout(250);await page.screenshot({path:'c_2.png'});await page.waitForTimeout(150);await page.screenshot({path:'c_3.png'});await page.mouse.up();
 await page.keyboard.down('KeyD');await page.waitForTimeout(500);await page.screenshot({path:'c_4.png'});await page.keyboard.up('KeyD');
 // enemy damage check
 console.log(await page.evaluate(()=>{const e=G.enemies[0];return 'enemy dmg d11: '+e.dmg.toFixed(1)}));
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
