const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1300,height:760}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(1200);
 const ev=(f,a)=>page.evaluate(f,a);
 const probe=()=>ev(()=>{const bad=[];const seen=new Set();const walk=(o,p,d)=>{if(!o||typeof o!=='object'||seen.has(o)||d>8)return;seen.add(o);if(o.isObject3D||o.isMaterial||o.isBufferGeometry||o.isTexture||o instanceof HTMLElement){bad.push(p);return}for(const k in o)walk(o[k],p+'.'+k,d+1)};walk(P,'P',0);let ok=true;try{JSON.stringify(P)}catch(e){ok=e.message.slice(0,40)}return{bad:bad.slice(0,8),ok}});
 console.log('start',JSON.stringify(await probe()));
 await ev(()=>{for(const k in VR)V.res[k]=200;P.gold=5000;V.lvl=5;campOverlay();const T=vTerr();let n=0;for(const t of['tent','cottage','farm','smithy','market']){const d=BDEF[t];let done=0;for(let y=T.y0;y<T.y1&&!done;y++)for(let x=T.x0;x<T.x1&&!done;x++)if(campValid(t,x,y).ok){campPlace(t,x,y);done=1}}});
 console.log('built',JSON.stringify(await probe()));
 await ev(()=>startDive(1));await page.waitForTimeout(1500);console.log('dive',JSON.stringify(await probe()));
 await ev(()=>{G.pl.hp=0});await page.waitForTimeout(600);console.log('dead',JSON.stringify(await probe()));
 await page.click('#dBtn').catch(()=>{});await page.waitForTimeout(1800);console.log('after',JSON.stringify(await probe()));
 console.log(errs.join('\n'));await browser.close();
})();
