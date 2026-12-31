const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const page=await browser.newPage({viewport:{width:1100,height:680}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,400)));page.on('console',m=>{if(m.type()==='error'||/sound /.test(m.text()))errs.push(m.type()+': '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(600);
 await page.click('#tNew');await page.waitForTimeout(2500);
 const fails=[];const ok=(c,m)=>{if(!c){fails.push(m);console.log('FAIL',m)}else console.log('ok  ',m)};
 // log plays
 await page.evaluate(()=>{window.PL=[];const o=AU.play.bind(AU);AU.play=function(n,op){const r=o(n,op);PL.push([n,!!r,op&&op.x!=null]);return r}});
 const T=await page.evaluate(async()=>{
  const out={};const step=n=>{for(let i=0;i<n;i++)update(1/30)};
  // town
  await new Promise(r=>setTimeout(r,1200));
  out.townEnv=AUX.envKey;out.townEmit=Object.keys(AU.emit);out.cold_town=AU.cold;
  // dive
  P.lvl=30;P.noReq=true;for(const k of Object.keys(SUP))P.sup[k]=1;for(const k of SKORDER)P.owned[k]=1;
  G.mode='dive';enterFloor(6);G.enemies.length=0;G.pl.dead=false;const pl=G.pl;
  P.slots=[{id:'cleave',sup:[]},{id:'fireball',sup:['cotchill']},{id:'nova',sup:[]},{id:'arc',sup:[]},{id:'meteor',sup:[]}];recalc();
  await new Promise(r=>setTimeout(r,1600));
  out.dEnv=AUX.envKey;out.cold_dungeon=AU.cold;out.rvL=AU.env.rvL;
  pl.mp=PS.maxMana=500;recalc();pl.mp=500;
  const mk=(dx,dy)=>{const e=spawnEnemy(G.f.B.en[0],pl.x+dx,pl.y+dy,0,6,{hpMul:2});e.aggro=true;e.spd=0;return e};
  for(let i=0;i<6;i++)mk(3+i*.8,i%3-1);
  window.PL.length=0;
  for(let n=0;n<14;n++){pl.mp=500;G.cd=[0,0,0,0,0];pl.act=0;tryUse([0,1,2,3,4][n%5],pl.x+4,pl.y);step(20)}
  step(60);
  out.counts={};for(const [n] of PL)out.counts[n]=(out.counts[n]||0)+1;
  out.voices=AU.voices.length;
  // walking
  G.dead=false;pl.dead=false;pl.hp=PS.maxLife;for(const e of G.enemies)e.hp=0;G.enemies.length=0;pl.moving=true;const x0=pl.x;window.PL.length=0;for(let i=0;i<120;i++){pl.x+=.07;pl.moving=true;audFrame(1/60)}
  out.steps=PL.filter(p=>p[0]==='step').length;
  // spatial: a far sound should be culled, a near one played
  AU.last={};out.far=!!AU.play('hit',{x:pl.x+200,y:pl.y,el:'phys'});AU.last={};out.near=!!AU.play('hit',{x:pl.x+4,y:pl.y,el:'phys'});
  // panning follows x
  const pn=(dx)=>{const v=AU.play('swing',{x:pl.x+dx,y:pl.y});return v};
  // menu
  G.menuView=null;openPanel('menu');renderMenu();await new Promise(r=>setTimeout(r,200));
  out.menuHas={sliders:document.querySelectorAll('input[data-vol]').length,hrtf:!!document.getElementById('optHrtf')};
  const sl=document.querySelector('input[data-vol="master"]');sl.value=35;sl.dispatchEvent(new Event('input',{bubbles:true}));
  out.master=AUOPT.master;
  const hr=document.getElementById('optHrtf');hr.checked=true;hr.dispatchEvent(new Event('change',{bubbles:true}));out.hrtf=AUOPT.hrtf;
  closePanels();
  return out});
 console.log(JSON.stringify(T,null,1));
 ok(T.townEnv==='town','town env active');ok(T.townEmit.some(k=>/fire|river/.test(k)),'town has positional emitters: '+T.townEmit.join(','));
 ok(T.cold_dungeon>T.cold_town+.9,'dungeon colder than village ('+T.cold_dungeon+' vs '+T.cold_town+')');ok(T.rvL>=1,'dungeon has the long reverb up ('+T.rvL+')');
 for(const n of ['swing','cast_fire','cast_nova','cast_chain','cast_fire','hit','cot'])ok(T.counts[n]>0,'played '+n+' ('+T.counts[n]+')');
 ok(T.voices<=34,'voice cap holds ('+T.voices+')');ok(T.steps>=3,'footsteps while walking ('+T.steps+')');
 ok(!T.far&&T.near,'sounds too far away are culled, near ones play');
 ok(T.menuHas.sliders===4&&T.menuHas.hrtf,'pause menu has volume sliders and HRTF switch');ok(Math.abs(T.master-.35)<.01&&T.hrtf===true,'sliders/switch update settings');
 console.log(errs.length?errs.join('\n'):'no errors');await browser.close();process.exit(fails.length||errs.length?1:0);
})();
