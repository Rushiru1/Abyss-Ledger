const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,400))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2000);
 const ev=(f,a)=>page.evaluate(f,a);
 const hide=()=>ev(()=>{for(const e of document.querySelectorAll('#tips,.tip,.tipbar,.hint,.toast'))e.style.display='none'});
 for(const [d,name] of [[1,'p1_f1'],[3,'p1_f3'],[7,'p1_f7']]){
  await ev((d)=>{enterFloor(d);GL.zoom=1.5;G.enemies.length=0;const st=G.objs.find(o=>o.type==='stairs');const F=st.gw.F;G.pl.x=st.x+F.fx*4.2;G.pl.y=st.y+F.fz*4.2;G.pl.path=null},d);await page.waitForTimeout(1800);await hide();await page.screenshot({path:name+'.png'});
  console.log(d,JSON.stringify(await ev(()=>{const st=G.objs.find(o=>o.type==='stairs');return {face:st.gw.F.o,free:st.gw.free,nc:st.gw.nc,h:+gH(st.x,st.y).toFixed(2),relief:(()=>{let mn=9,mx=-9;for(let x=0;x<G.f.W;x++)for(let z=0;z<G.f.H;z++)if(G.f.g[z*G.f.W+x]>0){const h=gH(x+.5,z+.5);mn=Math.min(mn,h);mx=Math.max(mx,h)}return [+mn.toFixed(2),+mx.toFixed(2)]})()}})));
 }
 // facing stats
 const stats=await ev(()=>{const c={n:0,w:0,e:0,free:0};for(let d=1;d<=40;d++){if(d%5===0||d%10===0)continue;enterFloor(d);const st=G.objs.find(o=>o.type==='stairs');if(st){c[st.gw.F.o]++;if(st.gw.free)c.free++}}return c});
 console.log('facing',JSON.stringify(stats));
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
