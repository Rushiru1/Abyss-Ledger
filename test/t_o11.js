const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const ctx=await browser.newContext({viewport:{width:1300,height:760}});
 const page=await ctx.newPage();
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,400))});
 const OLDVER=+(process.argv[2]||2);const url='file://'+process.cwd()+'/test.html';
 await page.goto(url);await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2000);
 const ev=(f,a)=>page.evaluate(f,a);
 // fabricate an old-style save: small buildings near the old straight road, no ver
 const r=await ev((OV)=>{window.__OLDVER=OV;
  V.lvl=3;for(const k in VR)V.res[k]=500;
  // wipe starter tent, place buildings at positions legal in the OLD layout (old footprints are in BDEF.ow/oh)
  const spots=[['cottage',30,28],['cottage',34,30],['woodcamp',38,31],['farm',28,34],['storehouse',40,28],['well',34,26],['tent',24,31]];
  const out=[];for(const[t,x,y]of spots){const b=vAddBld(t,x,y,true);out.push(t+'@'+x+','+y)}
  V.roads=[];for(let y=14;y<29;y++)V.roads.push(y*68+34);for(let x=30;x<=38;x++)V.roads.push(30*68+x);
  V.ver=+(window.__OLDVER||2);V.starter=0;
  const before=V.bld.length,gold0=P.gold;
  saveGame();return {out,before,gold0,res:{...V.res}};
 },OLDVER);
 console.log('old save',JSON.stringify(r));
 await page.reload();await page.waitForTimeout(800);await page.click('#tCont');await page.waitForTimeout(3500);
 const after=await ev(()=>({mode:G.mode,ver:V.ver,bld:V.bld.map(b=>b.t+'@'+b.x+','+b.y),roads:V.roads.length,obst:V.obst&&V.obst.length,meshes:V.bld.filter(b=>b.g).length,res:{...V.res},gold:P.gold}));
 console.log('after load',JSON.stringify(after));
 await ev(()=>{GL.zoom=2.6;G.pl.x=51;G.pl.y=46});await page.waitForTimeout(800);await page.screenshot({path:'o11_mig'+OLDVER+'.png'});
 // check every building is on legal ground
 const bad=await ev(()=>{const f=G.f,bad=[];if(!G.f.home)return['nohome'];for(const b of V.bld){const d=BDEF[b.t];for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++){const k=(b.y+j)*CAMP_W+b.x+i;if(!f.g0[k]||f.occ[k]!==OCC.BLD)bad.push(b.t)}}return bad});
 console.log('bad tiles',JSON.stringify(bad));
 console.log(errs.join('\n')||'no errors');
 await browser.close();
})();
