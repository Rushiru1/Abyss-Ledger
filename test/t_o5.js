const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,600)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,400))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2000);
 const ev=(f,a)=>page.evaluate(f,a);
 // generate many floors and check the stairs are placed and reachable
 const res=await ev(()=>{const out=[];for(let d=1;d<=60;d+=1){enterFloor(d);const f=G.f;
   const st=G.objs.find(o=>o.type==='stairs'),up=G.objs.find(o=>o.type==='stairsup');
   const boss=f.boss;
   // reachability of the stairs front tile from start
   const W=f.W,H=f.H,seen=new Uint8Array(W*H),q=[f.start.cy*W+f.start.cx];seen[q[0]]=1;for(let h=0;h<q.length;h++){const c=q[h],x=c%W,y=(c/W)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(y+dy)*W+x+dx;if(f.g[k]&&!seen[k]){seen[k]=1;q.push(k)}}}
   const reach=st?!!seen[Math.floor(st.y)*W+Math.floor(st.x)]:null;
   out.push([d,boss?'B':'',!!st,!!up,reach,st?+st.x.toFixed(1):0, f.rooms.length]);}
  return out});
 const bad=res.filter(r=>(!r[1]&&(!r[2]||!r[3]||!r[4])));
 console.log('floors',res.length,'bad',JSON.stringify(bad));
 console.log('boss floors',JSON.stringify(res.filter(r=>r[1]).map(r=>r.slice(0,5))));
 // visual: floor 3
 await ev(()=>{enterFloor(3);GL.zoom=1.6});await page.waitForTimeout(1200);
 await ev(()=>{document.querySelectorAll('.tip,#tips').forEach(e=>e.style.display='none')});
 await page.screenshot({path:'o5_start.png'});
 const info=await ev(()=>{const st=G.objs.find(o=>o.type==='stairs');G.pl.x=st.x;G.pl.y=st.y+2.6;return [st.x,st.y]});console.log(JSON.stringify(info));
 await page.waitForTimeout(900);await page.screenshot({path:'o5_down.png'});
 await ev(()=>{const st=G.objs.find(o=>o.type==='stairs');G.pl.x=st.x;G.pl.y=st.y+.3});await page.waitForTimeout(500);
 console.log('prompt:',await ev(()=>document.getElementById('prompt').textContent));
 const d0=await ev(()=>G.depth);await page.keyboard.press('KeyF');await page.waitForTimeout(2500);
 console.log('depth',d0,'->',await ev(()=>G.depth));
 // click on the stairs
 await ev(()=>{const st=G.objs.find(o=>o.type==='stairs');G.pl.x=st.x+.3;G.pl.y=st.y+3.5;GL.zoom=1.5});await page.waitForTimeout(800);
 const sp=await ev(()=>{const st=G.objs.find(o=>o.type==='stairs');return projectToScreen(st.x,1.4,st.y-1.2)});
 await page.mouse.click(sp.x,sp.y);await page.waitForTimeout(4500);
 console.log('after click depth',await ev(()=>G.depth));
 console.log(errs.join('\n')||'no errors');
 await browser.close();
})();
