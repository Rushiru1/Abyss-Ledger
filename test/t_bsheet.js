const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1500,height:900}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,500)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);
 await page.evaluate(()=>{
  document.body.innerHTML='';document.body.style.cssText='background:#3d5a3a;margin:0;overflow:auto';
  const ids=Object.keys(BSPR);const wrap=document.createElement('div');wrap.style.cssText='display:flex;flex-wrap:wrap;gap:6px;padding:8px;align-items:flex-end';document.body.appendChild(wrap);
  for(const id of ids){for(const lv of(['tent','cottage','storehouse','woodcamp','quarry','mine','smithy','market','tavern','well','shrine','guardpost','fountain'].includes(id)?[1,2,3]:[1])){
   const sp=bldSprite(id,lv);const c=document.createElement('canvas');c.width=sp.fw;c.height=sp.fh;c.getContext('2d').drawImage(sp.cv,0,0,sp.fw,sp.fh,0,0,sp.fw,sp.fh);c.title=id+lv;wrap.appendChild(c)}}
  for(const [k,n] of [['tree',4],['pine',3],['rock',3],['bush',4]])for(let v=0;v<n;v++){const sp=sceneSprite(k,v);const c=document.createElement('canvas');c.width=sp.fw;c.height=sp.fh;c.getContext('2d').drawImage(sp.cv,0,0);wrap.appendChild(c)}
 });
 await page.waitForTimeout(300);await page.screenshot({path:'bsheet.png',fullPage:true});
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
