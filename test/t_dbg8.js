const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(3500);
 const r=await page.evaluate(()=>{
  V.lvl=5;const T=vTerr();const out={T:[T.x0,T.x1,T.y0,T.y1]};
  for(const t of['tent','woodcamp','market','farm','storehouse','tavern','manor']){const hist={};let ok=0;for(let y=T.y0;y<T.y1;y++)for(let x=T.x0;x<T.x1;x++){const v=campValid(t,x,y);if(v.ok)ok++;else hist[v.why]=(hist[v.why]||0)+1}out[t]={ok,hist}}
  // free tile count
  const f=G.f;let free=0,tot=0;for(let y=T.y0;y<T.y1;y++)for(let x=T.x0;x<T.x1;x++)if(inTerr(x,y,T)){tot++;if(f.g0[y*CAMP_W+x]&&f.occ[y*CAMP_W+x]===0)free++}
  out.free=[free,tot];
  const cnt={};for(let i=0;i<f.occ.length;i++)cnt[f.occ[i]]=(cnt[f.occ[i]]||0)+1;out.occ=cnt;
  return out});
 console.log(JSON.stringify(r,null,1));console.log(errs.join('\n')||'ok');await browser.close();
})();
