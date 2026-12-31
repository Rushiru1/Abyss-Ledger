const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1000,height:600}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,400)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(3000);
 const res=await page.evaluate(()=>{
  const out={bad:[],info:[],fixt:[],walk:[]};
  V.lvl=10;P.gold=1e6;for(const k of VRORD)V.res[k]=5000;V.cap=1e9;for(const o of V.obst)V.cleared.push(o.y*CAMP_W+o.x);campMakeOcc(G.f);campRebuildG();campBuildScenery(G.f);
  {const list=['cottage','cottage','manor','barracks','woodcamp','quarry','mine','storehouse','farm','bakery','smithy','well','market','tavern','shrine','guardpost','fountain','guildhall','library','townhall','temple'];
   const cand=[];for(let y=20;y<CAMP_H-10;y+=2)for(let x=10;x<CAMP_W-10;x+=2)cand.push([x,y,Math.hypot(x-HUB.x,(y-HUB.y)*1.3)]);cand.sort((a,b)=>a[2]-b[2]);
   for(const t of list){for(const c of cand){if(campValid(t,c[0],c[1]).ok){const b=vAddBld(t,c[0],c[1]);campMakeOcc(G.f);campRebuildG();campMesh(b,true);break}}}
   campOverlay();vAssign()}
  const wbox=g=>{g.updateMatrixWorld(true);const b=new THREE.Box3(),t=new THREE.Box3();g.traverse(o=>{if(!o.isMesh||!o.geometry||(o.userData&&o.userData.shadow))return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);if(t.max.y-t.min.y<.25&&t.max.y<.45)return;b.union(t)});return b};
  // 1. every type, many turns and slides: the model's rectangle stays (almost) inside its plot
  const rectOver=(g,w,h)=>{const u=g.userData.fit,c=Math.cos(u.ry),sn=Math.sin(u.ry);let m=-9;
   for(const[sx,sz]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const lx=sx*u.mw/2,lz=sz*u.md/2;const x=lx*c+lz*sn+u.ox,z=-lx*sn+lz*c+u.oz;m=Math.max(m,Math.abs(x)-w/2,Math.abs(z)-h/2)}return m};
  for(const t of Object.keys(BDEF)){const d=BDEF[t];let worst=0,worst0=0,typ=null;
   for(const ry of[-.22,-.1,0,.1,.22])for(const jx of[-1,0,1])for(const jz of[-1,1]){
    const g=bldModel(t,1,d.w,d.h,1,{ry,jx,jz});const ro=rectOver(g,d.w,d.h);worst=Math.max(worst,ro);if(ry===0)worst0=Math.max(worst0,ro);
    if(ry===.1&&jx===0&&jz===1)typ=[g.userData.fit.sx,g.userData.fit.sz]}
   out.info.push(`${t} ${d.w}x${d.h} corner overhang ${worst.toFixed(2)} (unturned ${worst0.toFixed(2)}) at 6deg sx${typ[0].toFixed(2)} sz${typ[1].toFixed(2)}`);if(worst>.4||worst0>.01)out.bad.push(t+' overhang '+worst.toFixed(2)+'/'+worst0.toFixed(2))}
  // 2. fixtures
  const f=G.f,W=CAMP_W;
  for(const fx of FIXT){const g=fx.g;if(!g){out.bad.push('no fixture mesh '+fx.m);continue}
   g.position.set(fx.x+fx.w/2,0,fx.y+fx.h/2);const b=wbox(g);
   const over=rectOver(g,fx.w,fx.h);
   let nonFloor=0,water=0,path=0,plaza=0;for(let y=fx.y;y<fx.y+fx.h;y++)for(let x=fx.x;x<fx.x+fx.w;x++){const k=y*W+x;if(!f.g0[k])nonFloor++;if(CAMP.wocc&&CAMP.wocc[k]===1)water++;if(CAMP.pm&&CAMP.pm[k])path++;if(isPlaza(x,y))plaza++}
   const nk=Math.floor(fx.ny)*W+Math.floor(fx.nx),stand=f.g[nk]>0;
   const inside=fx.nx>b.min.x-.5&&fx.nx<b.max.x+.5&&fx.ny>b.min.z-.5&&fx.ny<b.max.z+.5;
   out.fixt.push(`${fx.npc}: plot ${fx.w}x${fx.h} overhang ${over.toFixed(2)} nonFloor ${nonFloor} water ${water} path ${path} plaza ${plaza} npcWalkable ${stand} npcClear ${!inside} gap ${(fx.ny-b.max.z).toFixed(2)}`);
   if(over>.4||nonFloor||water||path||!stand||inside)out.bad.push('fixture '+fx.npc)}
  // 3. walking at every fixture and building from all sides
  const blds=[...V.bld];
  const targets=[];for(const fx of FIXT)targets.push({n:fx.npc,x0:fx.x,y0:fx.y,x1:fx.x+fx.w,y1:fx.y+fx.h,g:fx.g});
  for(const b of blds){const d=BDEF[b.t];targets.push({n:b.t,x0:b.x,y0:b.y,x1:b.x+d.w,y1:b.y+d.h,g:b.g})}
  const pl=G.pl;let tr=0,inBox=0;
  for(const T of targets){const bb=wbox(T.g);const FU=T.g.userData.fit,gp=T.g.position;const cx=(T.x0+T.x1)/2,cy=(T.y0+T.y1)/2;
   for(let a=0;a<16;a++){const ang=a/16*6.283,rx=(T.x1-T.x0)/2+3,ry=(T.y1-T.y0)/2+3;pl.x=cx+Math.cos(ang)*rx;pl.y=cy+Math.sin(ang)*ry;
    if(blockedAt(pl.x,pl.y,pl.r))continue;tr++;
    for(let s=0;s<80;s++){const dx=cx-pl.x,dy=cy-pl.y,l=Math.hypot(dx,dy)||1;moveEnt(pl,dx/l*.15,dy/l*.15)}
    const px=pl.x-gp.x-FU.ox,pz=pl.y-gp.z-FU.oz,cr=Math.cos(FU.ry),sr=Math.sin(FU.ry),lx=px*cr-pz*sr,lz=px*sr+pz*cr;
    if(Math.abs(lx)<FU.mw/2-.05&&Math.abs(lz)<FU.md/2-.05){inBox++;out.walk.push(`${T.n} a${a} at ${pl.x.toFixed(1)},${pl.y.toFixed(1)} box ${bb.min.x.toFixed(1)}..${bb.max.x.toFixed(1)}`)}}}
  out.walkTrials=tr;out.walkInside=inBox;out.nBld=blds.length;
  return out});
 console.log(res.info.join('\n'));console.log(res.fixt.join('\n'));console.log('walk',res.walkTrials,'inside',res.walkInside,'blds',res.nBld,res.walk.slice(0,6).join(' | '));
 console.log('BAD:',res.bad.join('; ')||'none');
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
