const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const page=await browser.newPage({viewport:{width:1100,height:700}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,500)));page.on('console',m=>{if(m.type()==='error'||(m.type()==='warning'&&/music|sound /.test(m.text())))errs.push(m.type()+': '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(600);
 const ev=(f,a)=>page.evaluate(f,a);const log=(...a)=>console.log(...a);
 const fails=[];const ok=(c,m)=>{if(!c){fails.push(m);log('FAIL',m)}else log('ok  ',m)};
 await page.click('#tNew');await page.waitForTimeout(3500);
 ok(await ev(()=>!!AU&&AU.ctx.state==='running'),'audio running after the first click');
 const s1=await ev(()=>({key:AU.mkey,bar:AU.mcur&&AU.mcur.bar,mode:G.mode}));log(JSON.stringify(s1));
 ok(s1.key==='town'&&s1.bar>0,'town theme plays in the village (bars composed: '+s1.bar+')');
 // dungeon
 await ev(()=>{enterFloor(3)});await page.waitForTimeout(1500);
 const d3=await ev(()=>({key:AU.mkey,biome:G.f.B.id,scenes:AU.mscenes.length}));log(JSON.stringify(d3));
 ok(d3.key==='d:'+d3.biome,'dungeon biome theme ('+d3.key+')');
 ok(d3.scenes>=2,'crossfade keeps the old scene while it fades');
 await ev(()=>{enterFloor(5)});await page.waitForTimeout(1200);
 const c5=await ev(()=>({key:AU.mkey,camp:!!G.f.camp}));ok(!c5.camp||c5.key==='camp','camp floor -> camp theme ('+c5.key+', camp '+c5.camp+')');
 await ev(()=>{enterFloor(10)});await page.waitForTimeout(1200);
 const b10=await ev(()=>({key:AU.mkey,boss:!!(G.f.bossE&&!G.f.bossE.dead),floorBoss:!!G.f.boss}));log(JSON.stringify(b10));
 ok(b10.key==='boss'&&b10.boss,'boss theme while the boss lives');
 await ev(()=>{const e=G.f.bossE;e.hp=0;e.dead=true});await page.waitForTimeout(800);
 ok(await ev(()=>AU.mkey!=='boss'),'boss theme ends when the boss is dead ('+await ev(()=>AU.mkey)+')');
 await ev(()=>{returnToTown&&0});
 // slider
 await ev(()=>{G.menuView=null;openPanel('menu');renderMenu()});await page.waitForTimeout(500);
 const sl=await ev(()=>[...document.querySelectorAll('input[data-vol]')].map(i=>i.dataset.vol+':'+i.value));log('sliders',sl.join(' '));
 ok(sl.length===4&&sl.some(s=>s.startsWith('mus:')),'pause menu has Master, Music, Effects, Ambience sliders');
 const labels=await ev(()=>[...document.querySelectorAll('label.vol span')].map(s=>s.textContent));ok(labels.includes('Music'),'slider is labelled Music');
 await page.screenshot({path:'mus_menu.png'});
 const setVol=v=>ev(v=>{const i=document.querySelector('input[data-vol=mus]');i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))},v);
 await setVol(0);await page.waitForTimeout(600);
 const z=await ev(()=>({opt:AUOPT.mus,gain:AU.mus.gain.value,bar:AU.mcur.bar}));
 await page.waitForTimeout(3500);
 const z2=await ev(()=>({bar:AU.mcur.bar,gain:AU.mus.gain.value}));log('slider 0',JSON.stringify(z),JSON.stringify(z2));
 ok(z.opt===0&&z2.gain<.01,'music slider at 0 silences the music bus');
 ok(z2.bar===z.bar,'and stops composing while it is off');
 await setVol(80);await page.waitForTimeout(4500);
 const w=await ev(()=>({opt:AUOPT.mus,gain:+AU.mus.gain.value.toFixed(3),bar:AU.mcur.bar}));log('slider 80',JSON.stringify(w));
 ok(Math.abs(w.opt-.8)<.001&&Math.abs(w.gain-.8*.55)<.02,'slider at 80 sets the bus to 0.8 x base level');
 ok(w.bar>z2.bar,'music picks up again');
 const saved=await ev(()=>JSON.parse(localStorage.getItem(AUKEY)||'{}'));ok(Math.abs(saved.mus-.8)<.001,'music volume is saved');
 // muffle while a panel is open (music stays audible)
 const mf=await ev(()=>new Promise(r=>setTimeout(()=>r(AU.mmuff.frequency.value),1200)));log('music lowpass with the menu open',Math.round(mf));
 ok(mf>3000&&mf<20000,'menu dulls the music a little but keeps it audible');
 // a fresh load picks up the saved volume and a missing key falls back to the default
 const def=await ev(()=>{const k=AUKEY,o=localStorage.getItem(k);localStorage.setItem(k,JSON.stringify({master:.7}));AUOPT.mus=.5;loadAud();const r=AUOPT.mus;localStorage.setItem(k,o);return r});
 ok(def===.5,'older saved settings without a music value keep the default');
 log(fails.length?'FAILS: '+fails.join('; '):'ALL OK');console.log(errs.join('\n')||'no errors');await browser.close();
})();
