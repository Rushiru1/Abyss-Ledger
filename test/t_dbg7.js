const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(3500);
 const r=await page.evaluate(()=>{
  const out={};const g=CAMP.gmesh.geometry,p=g.attributes.position,n=g.attributes.normal;
  out.count=p.count;out.idx=!!g.index;out.mat=CAMP.gmesh.material.type;out.flat=CAMP.gmesh.material.flatShading;
  const row=[];for(let x=40;x<52;x+=.5)row.push(+gH(x,36).toFixed(2));out.h=row;
  // find vertex near (45,36)
  let best=0,bd=1e9;for(let i=0;i<p.count;i++){const d=Math.hypot(p.getX(i)-45,p.getZ(i)-36);if(d<bd){bd=d;best=i}}
  out.v=[p.getX(best),p.getY(best),p.getZ(best)];out.n=[n.getX(best),n.getY(best),n.getZ(best)];
  const ns=[];for(let i=0;i<40;i++)ns.push(+n.getY(best+i*3-60).toFixed(3));out.ny=ns;
  return out});
 console.log(JSON.stringify(r));await browser.close();
})();
