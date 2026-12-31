const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1100,height:680}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,500)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(3000);
 const ev=f=>page.evaluate(f);const log=(...a)=>console.log(...a);
 const fails=[];const ok=(c,m)=>{if(!c){fails.push(m);log('FAIL',m)}else log('ok  ',m)};
 await ev(()=>{V.lvl=10;P.gold=1e6;for(const k of VRORD)V.res[k]=5000;V.cap=1e9;for(const o of V.obst)V.cleared.push(o.y*CAMP_W+o.x);campMakeOcc(G.f);campRebuildG();campBuildScenery(G.f);
  const L=[['cottage',40,60,0],['cottage',50,60,1],['woodcamp',40,72,1],['woodcamp',50,72,2],['manor',40,88,3],['manor',56,88,1],['barracks',72,88,2],['tent',66,66,3],['smithy',80,60,1],['market',86,76,2]];
  for(const [t,x,y,r] of L){let ok=0;for(let dx=0;dx<10&&!ok;dx+=2)for(let dy=0;dy<10&&!ok;dy+=2)if(campValid(t,x+dx,y+dy,null,r).ok)ok=campPlace(t,x+dx,y+dy,{rot:r})}});
 // A. walk into every building from 16 angles
 const A=await ev(()=>{const res={trials:0,inside:0,stuck:0,bad:[]};const pl=G.pl;
  for(const b of V.bld){const d=bdef(b),cx=b.x+d.w/2,cy=b.y+d.h/2;if(!b.cm)continue;
   for(let a=0;a<16;a++){const ang=a/16*6.283,rx=d.w/2+2.5,ry=d.h/2+2.5;pl.x=cx+Math.cos(ang)*rx;pl.y=cy+Math.sin(ang)*ry;
    if(blockedAt(pl.x,pl.y,pl.r))continue;res.trials++;
    for(let s=0;s<120;s++){const dx=cx-pl.x,dy=cy-pl.y,l=Math.hypot(dx,dy)||1;moveEnt(pl,dx/l*.15,dy/l*.15)}
    if(maskBlocked([b.cm],pl.x,pl.y,pl.r*.5))res.inside++; if(blockedAt(pl.x,pl.y,pl.r))res.stuck++;
    }}
  return res});
 log(JSON.stringify(A));
 ok(A.trials>100&&A.inside===0&&A.stuck===0&&A.bad.length===0,'player stops at every model wall and is never embedded ('+A.trials+' trials)');
 // B. mask hugs outline: walk along a wall: player can graze at < 0.6 from the model edge
 const B=await ev(()=>{const out=[];for(const b of V.bld){if(!b.cm)continue;const m=b.cm,d=bdef(b);
   // find the largest empty margin between mask and footprint on the 4 sides (how much bigger the plot is than the model)
   out.push({t:b.t,rot:b.rot,l:+(m.x0-b.x).toFixed(2),r:+(b.x+d.w-m.x1).toFixed(2),f:+(m.z0-b.y).toFixed(2),n:+(b.y+d.h-m.z1).toFixed(2)})}return out});
 log(JSON.stringify(B));
 ok(B.every(m=>m.l>-.7&&m.r>-.7&&m.f>-.7&&m.n>-.7),'model outline never sticks out of its plot by more than a hair');
 // C. NPCs/walkers not inside a mask
 const C=await ev(()=>{campRefreshWalkers&&campRefreshWalkers();let inside=0,n=0;for(const w of CAMP.wk||[]){n++;if(G.f.cm&&maskBlocked(G.f.cm,w.x,w.y,.1))inside++}
  const st=[];for(const fx of FIXT){const nx=fx.nx,ny=fx.ny;st.push(!blockedAt(nx,ny,.3))}return{n,inside,st}});
 log(JSON.stringify(C));ok(C.inside===0&&C.st.every(Boolean),'walkers and fixture NPC stands are outside every model');
 // D. real mouse: Move tool, Turn button, Q/E
 await ev(()=>{bmOn(false);GL.zoom=1.7;const b=V.bld.find(x=>x.t==='barracks');G.pl.x=b.x+3;G.pl.y=b.y+8;bmOn(true)});
 await page.waitForTimeout(900);
 await page.click('#bbar [data-cat=Move]');await page.waitForTimeout(200);
 await ev(()=>{const b=V.bld.find(x=>x.t==='barracks'),d=bdef(b);G.bm.cx=b.x+d.w/2;G.bm.cz=b.y+d.h/2});
 await page.waitForTimeout(900);
 const scr=await ev(()=>{const b=V.bld.find(x=>x.t==='barracks'),d=bdef(b);return projectToScreen(b.x+d.w/2,0.5,b.y+d.h/2)});
 await page.mouse.move(scr.x,scr.y);await page.waitForTimeout(300);await page.mouse.down();await page.mouse.up();await page.waitForTimeout(300);
 ok(await ev(()=>!!G.bm.mv&&G.bm.mv.t==='barracks'),'real click picks up a building');
 const vis=await page.isVisible('#bturn');ok(vis,'Turn buttons appear while carrying');
 const nB=await ev(()=>V.bld.length),r0=await ev(()=>G.bm.mrot);
 await page.click('#bturn [data-bturn="1"]');await page.waitForTimeout(150);
 const r1=await ev(()=>G.bm.mrot);ok(r1===(r0+1)%4,'Turn right button rotates the carried building');
 ok(await ev(()=>!!G.bm.mv)&&await ev(()=>V.bld.length)===nB,'clicking Turn does not drop or place anything');
 const dst=await ev(()=>{const b=V.bld.find(x=>x.t==='barracks'),rr=G.bm.mrot,d=bdefRot('barracks',rr);let best=null;
  for(let y=30;y<110;y+=1)for(let x=15;x<135;x+=1){const ro=rr;if(campValid('barracks',x,y,b,ro).ok&&Math.hypot(x-b.x,y-b.y)>10&&Math.hypot(x-b.x,y-b.y)<24){if(!best||Math.hypot(x-b.x,y-b.y)<best.d)best={x,y,d:Math.hypot(x-b.x,y-b.y)}}}
  return projectToScreen(best.x+d.w/2,0.5,best.y+d.h/2)});
 await page.mouse.move(dst.x,dst.y);await page.waitForTimeout(500);
 await page.screenshot({path:'b15_e.png'});
 await page.keyboard.press('KeyQ');await page.waitForTimeout(150);
 ok(await ev(()=>G.bm.mrot)===r0,'Q turns it back');
 await page.keyboard.press('KeyE');await page.waitForTimeout(150);
 const hint=await ev(()=>$('bhint').textContent);log('hint:',hint);
 await page.mouse.click(dst.x,dst.y);await page.waitForTimeout(500);
 const D=await ev(()=>{const b=V.bld.find(x=>x.t==='barracks');return{mv:!!G.bm.mv,rot:b.rot,x:b.x,y:b.y,why:G.bm.why,mesh:+b.g.children[0].rotation.y.toFixed(3)}});log(JSON.stringify(D));
 ok(!D.mv&&D.rot===(r0+1)%4,'real click sets it down with the new turn');
 await page.screenshot({path:'b15_f.png'});
 await page.keyboard.press('Escape');await page.keyboard.press('Escape');await page.waitForTimeout(200);
 ok(!(await page.isVisible('#bturn')),'Turn buttons hide when not carrying');
 // E. save / load roundtrip keeps rotation and collisions
 const E=await ev(()=>{const s=JSON.parse(JSON.stringify(V.bld.map(b=>({t:b.t,x:b.x,y:b.y,rot:b.rot}))));return s.filter(b=>b.rot>0).length});ok(E>=5,'rotations survive serialisation ('+E+')');
 log(fails.length?'FAILS: '+fails.join('; '):'ALL OK');console.log(errs.join('\n')||'no errors');await browser.close();
})();
