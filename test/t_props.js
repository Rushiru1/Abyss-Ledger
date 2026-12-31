const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,400))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2000);
 const ev=(f,a)=>page.evaluate(f,a);
 const hide=()=>ev(()=>{for(const e of document.querySelectorAll('#tips,.tip,.tipbar,.hint,.toast'))e.style.display='none'});
 await ev(()=>{enterFloor(4);G.enemies.length=0;G.pl.inv=999;GL.zoom=1.0;
  const f=G.f,r=f.start,cx=r.cx+.5,cy=r.cy+.5;
  // find open ground near start: line them up
  const row=(items,y0)=>items.forEach((p,i)=>{const x=cx-6+i*1.9;mkObj(p[0],x,y0,Object.assign({p3:p[1],act:true,prompt:'x',label:p[2]||null},p[3]||{}))});
  const ys=cy+3;
  row([['chest','chest:wood','wood'],['chest','chest:iron','iron'],['chest','chest:gold','gold'],['chest','chest:cursed','cursed'],['chest','chest:relic','relic'],['shrine','shrine','shrine'],['spring','spring']],ys);
  row([['node','node:wood'],['node','node:stone'],['node','node:ore'],['node','node:crystal'],['node','node:moss'],['node','node:herb'],['node','node:bone']],ys+2.4);
  row([['stash','stash'],['sign','sign'],['portal','portal:down'],['brazier','brazier:#ff5a5a'],['trap','trap'],['plate','plate'],['gate','gate']],ys+4.8);
  const lit=G.objs.filter(o=>o.type==='brazier')[0];lit.lit=true;lit.vis.setFrame(1);
  G.objs.filter(o=>o.type==='plate')[0].lit=true;
  const c2=G.objs.filter(o=>o.type==='chest')[1];c2.vis.setFrame(1);
  for(let i=0;i<8;i++)spawnLoot(cx-4+i*1,cy+1,{it:makeItem(SLOTS[i%SLOTS.length],5,i%6)});
  spawnGold(cx,cy+1.5,30);spawnGold(cx+1,cy+1.5,300);spawnGold(cx+2,cy+1.5,3000);
  G.pl.x=cx;G.pl.y=cy+.2;G.pl.path=null;
 });
 await page.waitForTimeout(2500);await hide();await page.screenshot({path:'props1.png'});
 for(const [k,dy] of [[2,5.6],[3,8]]){
  await ev((dy)=>{G.pl.x=G.objs.find(o=>o.type==='stash').x+6;G.pl.y=G.objs.find(o=>o.type==='stash').y-1.5+(dy>7?2.4:-2.4)*0;GL.zoom=1.25;G.pl.path=null;const base=G.objs.find(o=>o.type==='stash');G.pl.x=base.x+5.5;G.pl.y=base.y-(dy>7?0:2.4)+.5;},dy);
  await page.waitForTimeout(1800);await hide();await page.screenshot({path:'props'+k+'.png'});
 }
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
