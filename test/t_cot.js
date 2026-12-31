const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1100,height:680}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,400)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2500);
 const log=(...a)=>console.log(...a);const fails=[];const ok=(c,m)=>{if(!c){fails.push(m);log('FAIL',m)}else log('ok  ',m)};
 const R=await page.evaluate(()=>{
  const out={};
  P.lvl=30;P.noReq=true;for(const k of Object.keys(SUP))P.sup[k]=1;for(const k of SKORDER)P.owned[k]=1;
  G.mode='dive';enterFloor(5);G.enemies.length=0;G.pl.dead=false;
  const pl=G.pl;
  // 1. which skills may take it
  out.allowed={};for(const k of SKORDER)out.allowed[k]=supOK('cotchill',k);
  out.names=SUPORDER.filter(k=>k.startsWith('cot')).map(k=>SUP[k].n);
  // 2. a dummy enemy and a source of every ailment
  const mk=(dx,dy)=>{const def=ENEMY_DEFS?ENEMY_DEFS[0]:null;return null};
  const spawn=()=>{const d=Object.values(window.EDEF||{})[0];return null};
  return out});
 log(JSON.stringify(R.allowed));log(R.names.join(', '));
 const allowedYes=Object.keys(R.allowed).filter(k=>R.allowed[k]),allowedNo=Object.keys(R.allowed).filter(k=>!R.allowed[k]);
 ok(['whirl','leap','skel','hunters','golem','cry','vortex','totem','detonate'].every(k=>!R.allowed[k]),'not offered for channel/movement/minion/buff/orbit/totem/detonate skills ('+allowedNo.join(',')+')');
 ok(['cleave','slam','quake','volley','pshot','rain','toxic','fireball','nova','arc','meteor','cloud','rend'].every(k=>R.allowed[k]),'offered for the others ('+allowedYes.join(',')+')');
 ok(R.names.length===5,'five Cast on supports exist');
 const T=await page.evaluate(async()=>{
  const out={};const pl=G.pl;
  const mkE=(dx,dy,hpMul)=>{const e=spawnEnemy(G.f.B.en[0],pl.x+dx,pl.y+dy,0,5,{hpMul:hpMul||200});e.aggro=false;e.spd=0;return e};
  const clear=()=>{for(const e of G.enemies.slice())e.hp=1e9;};
  // count triggered casts
  window.TR=[];const orig=execTrig;execTrig=function(c,e){window.TR.push([c.id,e.id]);return orig(c,e)};
  const setup=(sid,sups)=>{P.slots=[{id:sid,sup:sups},{id:null,sup:[]},{id:null,sup:[]},{id:null,sup:[]},{id:null,sup:[]}];recalc();G.trigT=[0,0,0,0,0];window.TR.length=0;pl.mp=PS.maxMana;G.time+=1};
  const src=(ails)=>({id:'test',sk:{kind:'ball',name:'src'},tags:new Set(['spell']),ail:Object.assign({ignite:0,poison:0,bleed:0,chill:0,shock:0,stun:0},ails),pen:0,leech:0,cull:0,dotInc:1,noAil:false,critCh:0,critMul:1.5,dmg:{}});
  const dmgAll={phys:10,fire:10,cold:10,light:10,pois:10};
  const step=(n)=>{for(let i=0;i<n;i++)update(1/30)};
  G.enemies.length=0;
  const e=mkE(5,0);
  // 1. each ailment triggers only its own gem
  out.perKind={};
  for(const k of ['chill','ignite','shock','poison','bleed']){
   const res={};
   for(const g of ['chill','ignite','shock','poison','bleed']){
    setup('nova',['cot'+g]);e.hp=e.maxhp=1e9;e.ail={poison:[]};
    hitEnemyDmg(e,Object.assign({},dmgAll),src({[k]:100}),false);step(8);
    res[g]=window.TR.length}
   out.perKind[k]=res}
  // 2. mana cost = 25%
  setup('nova',['cotchill']);const cost=G.calc[0].cost;pl.mp=PS.maxMana=500;recalc();pl.mp=500;e.ail={poison:[]};
  const m0=pl.mp;hitEnemyDmg(e,Object.assign({},dmgAll),src({chill:100}),false);const m1=pl.mp;
  out.cost={full:G.calc[0].cost,paid:+(m0-m1).toFixed(3),quarter:+(G.calc[0].cost*.25).toFixed(3)};
  step(8);out.casts1=window.TR.length;
  // 3. internal cooldown: five rapid applications make one cast; after the cooldown another
  setup('nova',['cotchill']);for(let i=0;i<5;i++)hitEnemyDmg(e,Object.assign({},dmgAll),src({chill:100}),false);step(5);out.icd1=window.TR.length;
  step(20);hitEnemyDmg(e,Object.assign({},dmgAll),src({chill:100}),false);step(5);out.icd2=window.TR.length;
  // 4. no mana -> no cast
  setup('nova',['cotchill']);pl.mp=0;hitEnemyDmg(e,Object.assign({},dmgAll),src({chill:100}),false);step(5);out.nomana=window.TR.length;
  // 5. triggered casts do not trigger (nova chills 100%, self-linked)
  setup('nova',['cotchill']);e.ail={poison:[]};e.hp=e.maxhp=1e9;const hp0=e.hp;
  hitEnemyDmg(e,Object.assign({},dmgAll),src({chill:100}),false);step(30);out.selfloop=window.TR.length;out.novaDamage=hp0-e.hp>0;
  // 6. minion / syn sources never trigger
  setup('nova',['cotchill']);hitEnemyDmg(e,Object.assign({},dmgAll),Object.assign(src({chill:100}),{id:'minion',sk:{kind:'minion'}}),false);step(5);out.minion=window.TR.length;
  // 7. real cast: nova with cast on chill, manual use
  setup('nova',['cotchill']);G.enemies.length=0;const e1=mkE(3,0,200),e2=mkE(-3,1,200),e3=mkE(0,-3,200);
  pl.mp=PS.maxMana;const mp0=pl.mp;G.cd[0]=0;pl.act=0;tryUse(0,pl.x+3,pl.y);const mpAfterCast=pl.mp;step(12);
  out.real={manual:+(mp0-mpAfterCast).toFixed(2),cost:G.calc[0].cost,triggers:window.TR.length,hits:[e1,e2,e3].map(x=>x.maxhp-x.hp>0)};
  // 8. support with a skill that cannot use it is dropped on respec, supports kept otherwise
  P.slots[0]={id:'whirl',sup:['cotchill','area']};recalc();out.whirlSups=G.calc[0].sups.slice();
  // 9. skill summary text
  setup('fireball',['cotignite']);out.summary=skillSummary(0).replace(/<[^>]+>/g,'').slice(0,200);
  // 10. blood magic pays life
  setup('nova',['cotchill']);PS.f.blood=1;pl.hp=300;e.ail={poison:[]};const h0=pl.hp;hitEnemyDmg(e,Object.assign({},dmgAll),src({chill:100}),false);out.blood=+(h0-pl.hp).toFixed(2);out.bloodQ=+(G.calc[0].cost*.25).toFixed(2);PS.f.blood=0;
  return out});
 log(JSON.stringify(T.perKind));
 for(const k of Object.keys(T.perKind)){const r=T.perKind[k];ok(Object.keys(r).every(g=>r[g]===(g===k?1:0)),'only Cast on '+k+' fires when you '+k+' ('+JSON.stringify(r)+')')}
 log(JSON.stringify(T.cost));ok(Math.abs(T.cost.paid-T.cost.quarter)<.02&&T.casts1===1,'a triggered cast costs 25% of the skill\'s mana ('+T.cost.paid+' of '+T.cost.full+')');
 ok(T.icd1===1&&T.icd2===2,'internal cooldown: 5 rapid inflictions -> 1 cast, then another after the cooldown ('+T.icd1+','+T.icd2+')');
 ok(T.nomana===0,'no mana, no cast');
 ok(T.selfloop===1&&T.novaDamage,'a triggered cast never triggers another (even from its own chill) ('+T.selfloop+')');
 ok(T.minion===1,'ailments from minions trigger too ('+T.minion+')');
 log(JSON.stringify(T.real));ok(Math.abs(T.real.manual-T.real.cost*1.25)<.02&&T.real.triggers===1&&T.real.hits.every(x=>x),'manual Frost Nova costs full mana, chills, and fires one extra cast for 25%');
 log(JSON.stringify(T.whirlSups));ok(!T.whirlSups.includes('cotchill')&&T.whirlSups.includes('area'),'unsupported skills ignore the gem');
 log(T.summary);ok(/auto-casts on ignite/.test(T.summary),'skills panel shows the auto-cast line');
 ok(Math.abs(T.blood-T.bloodQ)<.02,'blood magic pays 25% in life');
 // 11. UI: gem shop lists them, hotbar badge, skills panel sockets
 const ui=await page.evaluate(()=>{P.gold=1e6;P.lvl=30;for(const k of Object.keys(SUP))delete P.sup[k];openPanel('gems');G.gemTab='su';renderGems();const shop=[...PANELS.gems.body.querySelectorAll('.gem b')].map(b=>b.textContent).filter(t=>/^Cast on/.test(t));
  const btn=PANELS.gems.body.querySelector('[data-buy="su:cotbleed"]');btn&&btn.click();const owned=!!P.sup.cotbleed;closePanels&&closePanels();
  P.sup.cotchill=1;P.slots[0]={id:'nova',sup:['cotchill']};recalc();buildSkillBar();const badge=!!document.querySelector('#skills .slot[data-s="0"] .cot');
  openPanel('skills');renderSkills();const opts=[...PANELS.skills.body.querySelectorAll('select[data-sup] option')].map(o=>o.textContent).filter(t=>/Cast on/.test(t));
  return{shop,owned,badge,opts:[...new Set(opts)]}});
 log(JSON.stringify(ui));ok(ui.shop.length===5&&ui.owned,'Gem Cutter sells all five and buying works');ok(ui.badge,'hotbar slot shows the auto-cast badge');ok(ui.opts.includes('Cast on Chill'),'skill sockets list the gem');
 await page.screenshot({path:'cot_skills.png'});
 log(fails.length?'FAILS: '+fails.join('; '):'ALL OK');
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
