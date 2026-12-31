const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1100,height:680}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(3000);
 const ev=f=>page.evaluate(f);
 await ev(()=>{V.lvl=10;P.gold=1e6;for(const k of VRORD)V.res[k]=5000;V.cap=1e9;campMakeOcc(G.f);campRebuildG();window.PL=(t,x0,y0)=>{const cand=[];for(let y=y0-8;y<y0+30;y+=1)for(let x=x0-8;x<x0+30;x+=1)cand.push([x,y,Math.hypot(x-x0,y-y0)]);cand.sort((a,b)=>a[2]-b[2]);for(const c of cand)if(campValid(t,c[0],c[1]).ok){return campPlace(t,c[0],c[1])?V.bld[V.bld.length-1]:null}return null}});
 const r=await ev(()=>{PL('cottage',64,70);const out={};for(const b of V.bld){const d=bdef(b);const row=[];const y=b.y+d.h/2;
   for(let x=b.x-3;x<b.x+d.w+3;x+=.25)row.push(blockedAt(x,y,.3)?'#':'.');out[b.t+'@'+b.x+','+b.y+' '+d.w+'x'+d.h+' rot'+b.rot]=row.join('')+' from x='+(b.x-3)}
   // mask rows of cottage
   const b=V.bld.find(x=>x.t==='cottage');const m=b.cm;const rows=[];for(let j=0;j<m.ch;j+=2){let s='';for(let i=0;i<m.cw;i++)s+=m.d[j*m.cw+i]?'#':'.';rows.push(s)}
   return{out,mask:{x0:m.x0,z0:m.z0,x1:m.x1,z1:m.z1,cw:m.cw,ch:m.ch},rows}});
 console.log(JSON.stringify(r.out,null,1));console.log(JSON.stringify(r.mask));console.log(r.rows.join('\n'));
 console.log(errs.join('\n'));await browser.close();
})();
