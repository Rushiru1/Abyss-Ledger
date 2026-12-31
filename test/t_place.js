const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1000,height:600}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,400)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(600);
 const bad=[];let n=0,objs=0,ens=0;
 for(const d of [1,3,5,6,9,10,12,15,16,20,25,30,35,40]){
  for(let rep=0;rep<3;rep++){
   await page.evaluate((d)=>{P.inDive=false;startDive(d)},d);await page.waitForFunction(d=>G.mode==='dive'&&G.depth===d&&G.objs.length>0,d,{timeout:8000});await page.waitForTimeout(300);
   const r=await page.evaluate((d)=>{const out=[];const f=G.f;
    const wk=(x,y)=>walkable(f,x,y);
    let no=0,ne=0;
    for(const o of G.objs){no++;if(!wk(o.x,o.y))out.push(`d${d} obj ${o.kind||o.type||o.t||'?'} at ${o.x.toFixed(1)},${o.y.toFixed(1)} not walkable`)}
    for(const e of G.enemies){ne++;if(!wk(e.x,e.y))out.push(`d${d} enemy ${e.name} not walkable`)}
    if(!wk(G.pl.x,G.pl.y))out.push(`d${d} player not walkable`);
    return{out,no,ne}},d);
   n++;objs+=r.no;ens+=r.ne;bad.push(...r.out);
  }}
 console.log('floors',n,'objs',objs,'enemies',ens);console.log(bad.length?bad.slice(0,25).join('\n'):'all placements on walkable tiles');
 console.log(errs.join('\n')||'no errors');
 await browser.close();
})();
