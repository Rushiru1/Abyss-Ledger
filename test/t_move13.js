const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1100,height:680}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,400)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2500);
 const ev=f=>page.evaluate(f);
 const log=(...a)=>console.log(...a);
 const fails=[];const ok=(c,m)=>{if(!c){fails.push(m);log('FAIL',m)}else log('ok  ',m)};
 await ev(()=>{V.lvl=10;P.gold=1e6;for(const k of VRORD)V.res[k]=5000;V.cap=1e9;for(const o of V.obst)V.cleared.push(o.y*CAMP_W+o.x);campMakeOcc(G.f);campRebuildG();campBuildScenery(G.f);window.PL=(t,x0,y0)=>{const cand=[];for(let y=y0-8;y<y0+30;y+=1)for(let x=x0-8;x<x0+30;x+=1)cand.push([x,y,Math.hypot(x-x0,y-y0)]);cand.sort((a,b)=>a[2]-b[2]);for(const c of cand)if(campValid(t,c[0],c[1]).ok){return campPlace(t,c[0],c[1])?V.bld[V.bld.length-1]:null}return null}});
 // 1. organic placement
 const r1=await ev(()=>{const a=PL('cottage',64,70),b=PL('woodcamp',90,70),c=PL('manor',76,88);return[a,b,c].map(b=>b?{id:b.id,t:b.t,x:b.x,y:b.y,ry:b.ry,jx:b.jx,jz:b.jz,fit:b.g.userData.fit&&+b.g.userData.fit.ry.toFixed(3),rot:+b.g.children[0].rotation.y.toFixed(3)}:null)});
 log(JSON.stringify(r1));
 ok(r1.every(b=>b&&b.ry!=null&&Math.abs(b.ry)<=.22&&b.fit===b.ry&&b.rot===b.ry),'placed buildings carry a seeded turn and slide, and the mesh uses it');
 ok(new Set(r1.map(b=>b.ry)).size===3,'different buildings turn differently');
 // 2. move tool, programmatic
 await ev(()=>{bmOn(true);G.bcat='Move';bmSelect('move');bbarRender()});
 const hasTab=await ev(()=>!!document.querySelector('#bbar [data-cat=Move]'));ok(hasTab,'Move tab shows in the build bar');
 const r2=await ev(()=>{const b=V.bld.find(x=>x.t==='woodcamp'),d=BDEF[b.t],ox=b.x,oy=b.y;
  G.mouse.wx=b.x+d.w/2;G.mouse.wy=b.y+d.h/2;bmUpdate(.016);const hint1=$('bhint').textContent;bmClick();
  const carried=G.bm.mv===b,hidden=b.g.visible===false,freed=G.f.occ[(oy+2)*CAMP_W+ox+2]===0;
  // find a free spot to drop it
  let spot=null;for(let y=40;y<110&&!spot;y+=2)for(let x=20;x<130&&!spot;x+=2)if(campValid(b.t,x,y,b).ok&&Math.hypot(x-ox,y-oy)>14)spot=[x,y];
  G.mouse.wx=spot[0]+d.w/2;G.mouse.wy=spot[1]+d.h/2;bmUpdate(.016);const okNow=G.bm.ok;bmClick();
  const moved=b.x===spot[0]&&b.y===spot[1],visible=b.g.visible,gpos=[+b.g.position.x.toFixed(1),+b.g.position.z.toFixed(1)],occNew=G.f.occ[(spot[1]+2)*CAMP_W+spot[0]+2]===OCC.BLD,occOld=G.f.occ[(oy+2)*CAMP_W+ox+2]===0,blk=G.f.g[(spot[1]+2)*CAMP_W+spot[0]+2]===0,doorNear=Math.abs(b.o.x-(b.x+d.w/2))<d.w/2+1;
  return{hint1,carried,hidden,freed,spot,okNow,moved,visible,gpos,occNew,occOld,blk,doorNear,mv:G.bm.mv,ry:b.ry}});
 log(JSON.stringify(r2));
 ok(r2.carried&&r2.hidden&&r2.freed,'picking up hides the mesh and frees its tiles');
 ok(r2.okNow&&r2.moved&&r2.visible&&r2.occNew&&r2.occOld&&r2.blk&&r2.doorNear&&!r2.mv,'dropping moves the building, its tiles, wall and door');
 // 3. invalid drop and cancel
 const r3=await ev(()=>{const b=V.bld.find(x=>x.t==='cottage'),d=BDEF[b.t],ox=b.x,oy=b.y;
  G.mouse.wx=b.x+d.w/2;G.mouse.wy=b.y+d.h/2;bmUpdate(.016);bmClick();const m1=G.bm.mv===b;
  const o2=V.bld.find(x=>x.t==='manor');G.mouse.wx=o2.x+3;G.mouse.wy=o2.y+3;bmUpdate(.016);const bad=!G.bm.ok,why=G.bm.why,h=$('bhint').className;bmClick();const still=G.bm.mv===b&&b.x===ox;
  bmCancel();const back=!G.bm.mv&&b.g.visible&&G.f.occ[(oy+1)*CAMP_W+ox+1]===OCC.BLD&&b.x===ox&&b.y===oy;
  // pick up again, leave build mode while carrying
  G.mouse.wx=b.x+d.w/2;G.mouse.wy=b.y+d.h/2;bmUpdate(.016);bmClick();const m2=G.bm.mv===b;bmOn(false);const back2=!G.bm.mv&&b.g.visible&&G.f.occ[(oy+1)*CAMP_W+ox+1]===OCC.BLD&&!CAMP.ghost;
  return{m1,bad,why,h,still,back,m2,back2}});
 log(JSON.stringify(r3));
 ok(r3.m1&&r3.bad&&r3.still&&r3.h==='bad','invalid spots are refused with a reason ('+r3.why+')');
 ok(r3.back,'Esc / right-click puts the building back');ok(r3.m2&&r3.back2,'leaving build mode while carrying puts it back');
 // 4. manual turn, then place and move
 const r4=await ev(()=>{bmOn(true);bmSelect('place','cottage');const d=BDEF.cottage;
  let spot=null;for(let y=40;y<110&&!spot;y+=2)for(let x=20;x<130&&!spot;x+=2)if(campValid('cottage',x,y).ok)spot=[x,y];
  G.mouse.wx=spot[0]+d.w/2;G.mouse.wy=spot[1]+d.h/2;bmUpdate(.016);const auto=G.bm.curRy;
  bmRotate(1);bmRotate(1);bmRotate(1);bmUpdate(.016);const man=G.bm.curRy,gh=+CAMP.ghost.children[0].rotation.y.toFixed(3);
  const n0=V.bld.length;bmClick();const nb=V.bld[V.bld.length-1];
  const r={auto,man,gh,placed:V.bld.length===n0+1,nry:nb.ry,nman:nb.man,mesh:+nb.g.children[0].rotation.y.toFixed(3)};
  // move it: manual turn is kept
  bmSelect('move');G.mouse.wx=nb.x+d.w/2;G.mouse.wy=nb.y+d.h/2;bmUpdate(.016);bmClick();r.carryKeeps=Math.abs(G.bm.curRy-nb.ry)<1e-6||G.bm.mry===nb.ry;
  bmCancel();
  // R resets to automatic while placing
  bmSelect('place','cottage');bmRotate(1);const set=G.bm.mry!=null;bmRotate(0);r.reset=set&&G.bm.mry==null;bmCancel();
  return r});
 log(JSON.stringify(r4));
 ok(r4.man>r4.auto+.2&&Math.abs(r4.gh-r4.man)<.01,'Q/E turn the ghost');ok(r4.placed&&r4.nman===1&&Math.abs(r4.nry-r4.man)<.01&&Math.abs(r4.mesh-r4.nry)<.002,'a hand-turned building keeps its turn');
 ok(r4.carryKeeps,'moving a hand-turned building keeps its turn');ok(r4.reset,'R goes back to automatic');
 // 5. saves
 const r5=await ev(()=>{const j=JSON.parse(JSON.stringify(V.bld));const b=V.bld[0];const old=b.ry;delete b.ry;delete b.jx;delete b.jz;campMesh(b,true);return{saved:j.every(b=>b.ry!=null&&b.jx!=null),restored:b.ry!=null&&b.g.userData.fit&&Math.abs(b.g.userData.fit.ry-b.ry)<1e-9}});
 ok(r5.saved,'turn and slide are saved');ok(r5.restored,'old saves get a seeded turn on load');
 // 6. real mouse flow
 await ev(()=>{bmOn(false);GL.zoom=1.7;G.pl.x=HUB.x+.5;G.pl.y=HUB.y+.5;bmOn(true)});
 await page.waitForTimeout(600);
 await page.click('#bbar [data-cat=Move]');await page.waitForTimeout(200);
 const pts=await ev(()=>{const b=V.bld.find(x=>x.t==='manor'),d=BDEF.manor;G.bm.cx=b.x+d.w/2;G.bm.cz=b.y+d.h/2;return{b:[b.x,b.y]}});
 await page.waitForTimeout(900);
 const scr=await ev(()=>{const b=V.bld.find(x=>x.t==='manor'),d=BDEF.manor;return projectToScreen(b.x+d.w/2,0.5,b.y+d.h/2)});
 await page.mouse.move(scr.x,scr.y);await page.waitForTimeout(300);await page.mouse.down();await page.mouse.up();await page.waitForTimeout(300);
 const picked=await ev(()=>!!G.bm.mv&&G.bm.mv.t==='manor');ok(picked,'real click picks up the building');
 await page.mouse.move(scr.x+170,scr.y+60);await page.waitForTimeout(500);await page.screenshot({path:'m13_carry.png'});
 await page.keyboard.press('KeyE');await page.keyboard.press('KeyE');await page.waitForTimeout(300);
 const hint=await ev(()=>$('bhint').textContent);log('hint:',hint);
 await page.mouse.click(scr.x+170,scr.y+60);await page.waitForTimeout(500);
 const dropped=await ev(()=>({mv:G.bm.mv&&G.bm.mv.t,b:V.bld.find(x=>x.t==='manor').x+','+V.bld.find(x=>x.t==='manor').y,why:G.bm.why}));log(JSON.stringify(dropped));
 await page.screenshot({path:'m13_dropped.png'});
 await page.keyboard.press('Escape');await page.keyboard.press('Escape');await page.waitForTimeout(300);
 log(fails.length?'FAILS: '+fails.join('; '):'ALL OK');console.log(errs.join('\n')||'no errors');await browser.close();
})();
