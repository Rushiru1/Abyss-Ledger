const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,500)));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(3000);
 const ev=f=>page.evaluate(f);
 await ev(()=>{V.lvl=10;P.gold=1e6;for(const k of VRORD)V.res[k]=5000;V.cap=1e9;for(const o of V.obst)V.cleared.push(o.y*CAMP_W+o.x);campMakeOcc(G.f);campRebuildG();campBuildScenery(G.f);
  const put=(t,x,y,rot)=>{if(campValid(t,x,y,null,rot).ok)campPlace(t,x,y,{rot});};
  window.put=put;
  // place a set near the hub with different rots
  const L=[['cottage',40,60,0],['cottage',50,60,1],['cottage',60,60,2],['cottage',70,60,3],['woodcamp',40,72,0],['woodcamp',50,72,1],['smithy',60,72,2],['bakery',70,72,3],['manor',40,88,0],['manor',56,88,1],['barracks',72,88,2]];
  const placed=[];for(const [t,x,y,r] of L){if(!BDEF[t]){placed.push(t+':nodef');continue}let ok=0;for(let dx=0;dx<8&&!ok;dx+=2)for(let dy=0;dy<8&&!ok;dy+=2)if(campValid(t,x+dx,y+dy,null,r).ok){ok=campPlace(t,x+dx,y+dy,{rot:r});}placed.push(t+':'+(ok?1:0))}
  window.placed=placed;
  // overlay of masks
  window.ovl=()=>{const gh=new THREE.Group();for(const m of G.f.cm){const cv=document.createElement('canvas');cv.width=m.cw;cv.height=m.ch;const g=cv.getContext('2d');const im=g.createImageData(m.cw,m.ch);for(let i=0;i<m.cw*m.ch;i++){if(m.d[i]){im.data[i*4]=255;im.data[i*4+1]=40;im.data[i*4+2]=40;im.data[i*4+3]=150}}g.putImageData(im,0,0);
    const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;const pl=new THREE.Mesh(new THREE.PlaneGeometry(m.x1-m.x0,m.z1-m.z0),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,fog:false}));pl.rotation.x=-Math.PI/2;pl.position.set((m.x0+m.x1)/2,gH((m.x0+m.x1)/2,(m.z0+m.z1)/2)+.15,(m.z0+m.z1)/2);pl.renderOrder=99;gh.add(pl)}GL.scene.add(gh);window.ovlG=gh};
  });
 console.log(await ev(()=>placed.join(' ')));
 await ev(()=>{const bs=V.bld.filter(b=>b.t!=='farm');let cx=0,cy=0;for(const b of bs){cx+=b.x;cy+=b.y}cx/=bs.length;cy/=bs.length;G.pl.x=cx;G.pl.y=cy;GL.zoom=2.2;window.info=bs.map(b=>b.t+'@'+b.x+','+b.y+'r'+b.rot).join(' ')});
 await page.waitForTimeout(1500);
 console.log(await ev(()=>info));await page.screenshot({path:'b15_c.png'});
 await ev(()=>ovl());await page.waitForTimeout(500);await page.screenshot({path:'b15_d.png'});
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
