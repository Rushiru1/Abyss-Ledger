const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1000,height:600}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,400)));page.on('console',m=>{if(m.type()==='warning'||m.type()==='error')errs.push(m.type()+': '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2000);
 const res=await page.evaluate(async()=>{
  const out={};document.getElementById('toast').style.display='none';
  G.mode='dive';P.noReq=true;P.lvl=40;
  enterFloor(10);openPanel('menu');const pl=G.pl;const b=G.f.bossE;for(const x of G.enemies)if(x!==b)x.dead=true;
  out.skills=b.bs;out.all=BSKEYS;
  PS.dmgTaken=0;
  for(const id of BSKEYS){b.dead=false;b.inv=false;b.busy=0;b.x=pl.x+3;b.y=pl.y;try{bossCast(b,id)}catch(e){out['cast_'+id]='THROW '+e.message;continue}
   for(let i=0;i<260;i++){pl.inv=5;update(1/30)}
   out['cast_'+id]={inv:b.inv,vis:b.vis.mesh.visible,hp:Math.round(b.hp),busy:+b.busy.toFixed(2),dead:b.dead}}
  // shielded states over time with no damage: does the boss get stuck?
  return out});
 for(const k in res)console.log(k.padEnd(14),JSON.stringify(res[k]).slice(0,200));
 console.log(errs.slice(0,12).join('\n')||'no errors');await browser.close();
})();
