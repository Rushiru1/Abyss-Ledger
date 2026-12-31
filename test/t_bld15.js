const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1100,height:680}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,500)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(3000);
 const ev=f=>page.evaluate(f);
 const log=(...a)=>console.log(...a);
 const fails=[];const ok=(c,m)=>{if(!c){fails.push(m);log('FAIL',m)}else log('ok  ',m)};
 await ev(()=>{V.lvl=10;P.gold=1e6;for(const k of VRORD)V.res[k]=5000;V.cap=1e9;for(const o of V.obst)V.cleared.push(o.y*CAMP_W+o.x);campMakeOcc(G.f);campRebuildG();campBuildScenery(G.f);window.PL=(t,x0,y0)=>{const cand=[];for(let y=y0-8;y<y0+30;y+=1)for(let x=x0-8;x<x0+30;x+=1)cand.push([x,y,Math.hypot(x-x0,y-y0)]);cand.sort((a,b)=>a[2]-b[2]);for(const c of cand)if(campValid(t,c[0],c[1]).ok){return campPlace(t,c[0],c[1])?V.bld[V.bld.length-1]:null}return null}});
 // 1 straight
 const r1=await ev(()=>{const a=PL('cottage',64,70),b=PL('woodcamp',90,70),c=PL('manor',76,88);return[a,b,c].map(b=>b?{t:b.t,x:b.x,y:b.y,rot:b.rot,ry:b.ry,jx:b.jx,mesh:+b.g.children[0].rotation.y.toFixed(3),n:b.g.children.length}:null)});
 log(JSON.stringify(r1));
 ok(r1.every(b=>b&&b.rot===0&&b.ry===undefined&&b.jx===undefined&&b.mesh===0),'placed buildings are straight (rot 0, no ry/jx)');
 // 2 stalls and caravan straight
 const r2=await ev(()=>{const out=[];GL.scene.traverse(o=>{if(o.userData&&o.userData.fix)out.push(o.rotation.y)});return{fx:G.f.fix?G.f.fix.length:null,cm:G.f.cm&&G.f.cm.length,mk:!!G.f.mk,ry:CAMP.car?+CAMP.car.rotation.y.toFixed(3):null}});
 log(JSON.stringify(r2));
 ok(r2.mk&&r2.cm>=4,'collision masks exist for buildings/fixtures ('+r2.cm+')');
 // 3 rotate through 4 rots: footprint, door, valid
 const r3=await ev(()=>{const b=V.bld.find(x=>x.t==='manor');const d=BDEF.manor;const out=[];
  for(let rot=0;rot<4;rot++){const dd=bdefRot('manor',rot);const dt=bldDoorTiles(b.x,b.y,dd.w,dd.h,rot);out.push({rot,w:dd.w,h:dd.h,door:DOORWORD[rot],dt:dt&&JSON.stringify(dt).slice(0,60)})}
  return{d:[d.w,d.h],out}});
 log(JSON.stringify(r3));
 ok(r3.out[1].w===r3.d[1]&&r3.out[1].h===r3.d[0]&&r3.out[2].w===r3.d[0]&&r3.out[3].w===r3.d[1],'odd turns swap width and depth');
 // 4 place with rotation via build mode API
 const r4=await ev(()=>{bmOn(true);bmSelect('place','farm');const d0=BDEF.farm;const res=[];
  for(let rot=0;rot<4;rot++){
   G.bm.mrot=rot;const d=bdefRot('farm',rot);
   let spot=null;for(let y=30;y<110&&!spot;y+=2)for(let x=15;x<135&&!spot;x+=2)if(campValid('farm',x,y,null,rot).ok)spot=[x,y];
   if(!spot){res.push({rot,err:'nospot'});continue}
   G.mouse.wx=spot[0]+d.w/2;G.mouse.wy=spot[1]+d.h/2;bmUpdate(.016);
   const hint=$('bhint').textContent,turning=document.body.classList.contains('turning');
   const n0=V.bld.length;bmClick();const nb=V.bld[V.bld.length-1];
   res.push({rot,placed:V.bld.length===n0+1,brot:nb.rot,hint:hint.slice(0,70),turning,mesh:+nb.g.children[0].rotation.y.toFixed(3),want:+(rot*Math.PI/2).toFixed(3),occ:G.f.occ[(nb.y+1)*CAMP_W+nb.x+1]===OCC.BLD,fields:nb.fields?nb.fields.length:0})}
  return res});
 log(JSON.stringify(r4));
 ok(r4.every(r=>r.placed&&r.brot===r.rot&&r.occ),'farm placed at all four rotations with matching footprint');
 ok(r4.every(r=>Math.abs((r.mesh%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-r.want)<.01||Math.abs(r.mesh-r.want)<.01),'mesh turned by quarter turns');
 ok(r4.every(r=>r.turning),'turn buttons are shown while placing');
 // 5 Turn buttons
 await ev(()=>{bmSelect('place','cottage');G.bm.mrot=0;bmUpdate(.016)});
 const vis=await page.isVisible('#bturn');ok(vis,'#bturn visible');
 await page.click('#bturn [data-bturn="1"]');await page.click('#bturn [data-bturn="1"]');await page.click('#bturn [data-bturn="-1"]');
 const mr=await ev(()=>G.bm.mrot);ok(mr===1,'Turn buttons change rotation (got '+mr+')');
 const placedByBtn=await ev(()=>V.bld.length);
 await page.keyboard.press('KeyE');await page.keyboard.press('KeyQ');await page.keyboard.press('KeyQ');await page.keyboard.press('KeyQ');
 const mr2=await ev(()=>G.bm.mrot);ok(mr2===3,'Q/E keys rotate (got '+mr2+')');
 // 6 move tool: rotate while carrying
 const r6=await ev(()=>{bmSelect('move');const b=V.bld.find(x=>x.t==='woodcamp'),d=bdef(b),ox=b.x,oy=b.y;
  G.mouse.wx=b.x+d.w/2;G.mouse.wy=b.y+d.h/2;bmUpdate(.016);bmClick();const carried=G.bm.mv===b;
  bmRotate(1);const rr=G.bm.mrot;const nd=bdefRot(b.t,rr);
  let spot=null;for(let y=40;y<110&&!spot;y+=2)for(let x=20;x<130&&!spot;x+=2)if(campValid(b.t,x,y,b,rr).ok&&Math.hypot(x-ox,y-oy)>14)spot=[x,y];
  G.mouse.wx=spot[0]+nd.w/2;G.mouse.wy=spot[1]+nd.h/2;bmUpdate(.016);const okNow=G.bm.ok;bmClick();
  return{carried,rr,okNow,moved:b.x===spot[0]&&b.y===spot[1],brot:b.rot,visible:b.g.visible,mesh:+b.g.children[0].rotation.y.toFixed(3),occ:G.f.occ[(b.y+1)*CAMP_W+b.x+1]===OCC.BLD,cm:!!b.cm,mv:!!G.bm.mv}});
 log(JSON.stringify(r6));
 ok(r6.carried&&r6.okNow&&r6.moved&&r6.brot===1&&r6.visible&&r6.occ&&r6.cm&&!r6.mv,'move tool: pick up, turn, drop keeps new turn, tiles, mask');
 // 7 collision: model outline
 const r7=await ev(()=>{const out=[];for(const b of V.bld.slice(0,8)){const d=bdef(b);if(!b.cm)continue;
   const m=b.cm;let solid=0,tot=0,cx=0,cz=0;for(let j=0;j<m.ch;j++)for(let i=0;i<m.cw;i++){tot++;if(m.d[j*m.cw+i]){solid++}}
   // sample: building centre blocked, 0.9 tiles outside the footprint free (when not neighbour)
   const cxm=b.x+d.w/2,cym=b.y+d.h/2;
   out.push({t:b.t,rot:b.rot,fill:+(solid/tot).toFixed(2),centre:blockedAt(cxm,cym,.3),w:d.w,h:d.h,mw:+(m.x1-m.x0).toFixed(1),md:+(m.z1-m.z0).toFixed(1)})}return out});
 log(JSON.stringify(r7));
 ok(r7.every(b=>b.centre),'building centres block movement');
 ok(r7.every(b=>b.mw<=b.w+.6&&b.md<=b.h+.6),'model masks stay within the footprint (roughly)');
 // 8: edge test: walking right up to a wall, no teleport, can go round
 const r8=await ev(()=>{const b=V.bld.find(x=>x.t==='cottage'),d=bdef(b);const y=b.y+d.h/2;let xs=[];for(let x=b.x-3;x<b.x+d.w+3;x+=.1){xs.push(maskBlocked([b.cm],x,y,.3)?1:0)}
   const first=xs.indexOf(1),last=xs.lastIndexOf(1);return{b:[b.x,b.y,d.w,d.h],first:+(b.x-3+first*.1).toFixed(1),last:+(b.x-3+last*.1).toFixed(1),contig:xs.slice(first,last+1).every(v=>v)}});
 log(JSON.stringify(r8));
 ok(r8.first>=r8.b[0]-.7&&r8.last<=r8.b[0]+r8.b[2]+.7,'cottage wall collision hugs the model along a cut line');
 // 9 old save migrate
 const r9=await ev(()=>{const b=V.bld[0];b.ry=.2;b.jx=.3;b.jz=-.2;b.man=1;delete b.rot;bldEnsureOrg(b);return{rot:b.rot,ry:b.ry,jx:b.jx,jz:b.jz,man:b.man}});
 ok(r9.rot===0&&r9.ry===undefined&&r9.jx===undefined,'old saves lose ry/jx/jz and get rot 0');
 // 10 serialisation keeps rot
 const r10=await ev(()=>{const j=JSON.parse(JSON.stringify(V.bld));return j.filter(b=>b.rot>0).length});ok(r10>=2,'rot is saved ('+r10+' rotated)');
 // 11 screenshots
 await ev(()=>{bmOn(false);GL.zoom=1.3;G.pl.x=HUB.x+.5;G.pl.y=HUB.y+.5;G.cam&&0});
 await page.waitForTimeout(800);await page.screenshot({path:'b15_a.png'});
 await ev(()=>{bmOn(true);GL.zoom=2.2;const b=V.bld.find(x=>x.t==='woodcamp');G.bm.cx=b.x+3;G.bm.cz=b.y+3;});
 await page.waitForTimeout(900);await page.screenshot({path:'b15_b.png'});
 log(fails.length?'FAILS: '+fails.join('; '):'ALL OK');console.log(errs.join('\n')||'no errors');await browser.close();
})();
