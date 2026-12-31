'use strict';
/* ===== camp / village UI: HUD resource strip, build bar, and the village, building, farm, market and smith panels ===== */
const selB=()=>V&&V.bld.find(b=>b.id===G.selBld)||null;
const pill=(c,txt,tip)=>`<span class="vp" title="${esc(tip)}"><i style="background:${c}"></i>${txt}</span>`;
const todName=t=>t<.07?'Dawn':t<.4?'Morning':t<.58?'Afternoon':t<.7?'Evening':t<.82?'Dusk':'Night';
let _hudKey='';
function campHud(){
 const home=G.mode==='town'&&G.f&&G.f.home;
 document.body.classList.toggle('home',!!home);document.body.classList.toggle('building',!!(home&&G.bm&&G.bm.on));
 if(home)bbarRender();_hudKey='';campHudUpdate();
}
function campHudUpdate(){
 if(!V||!G.f||!G.f.home)return;
 const pop=V.pop.length,hou=vHousing(),food=Math.floor(V.food||0),cap=vCap();
 const can=vCanUp()&&V.lvl<10;
 const key=[V.lvl,pop,hou,food,V.happy,V.renown|0,V.day,Math.floor(vTimeOfDay()*20),cap,P.gold,can,...['wood','stone','ore','iron'].map(vHave)].join('|');
 if(key!==_hudKey){_hudKey=key;
  const hf=V.happy>=70?'#7affc8':V.happy>=45?'#ffd98a':'#ff7a7a';
  $('vres').innerHTML=`<span class="vday" title="Each day lasts ${DAYLEN} seconds, even while you dive">Day ${V.day} · ${todName(vTimeOfDay())}</span>`+
   pill(VR.wood.c,fmt(vHave('wood')),`Timber (${fmt(vHave('wood'))} / ${fmt(cap)})`)+pill(VR.stone.c,fmt(vHave('stone')),'Stone')+pill(VR.ore.c,fmt(vHave('ore')),'Iron ore')+pill(VR.iron.c,fmt(vHave('iron')),'Iron bars')+
   pill('#e0507a',fmt(food),`Food (${pop?(food/pop).toFixed(1):'-'} days of meals)`)+pill('#9fe6ff',`${pop}/${hou}`,'Villagers / beds')+pill(hf,V.happy+'%','Happiness')+pill('#d8b8ff',fmt(Math.floor(V.renown)),'Renown')+
   `<button class="vup${can?' go':''}" data-p="village">${can?'▲ Upgrade ready':vName()}</button>`;
  const v=PANELS.village;if(v&&(v.open||PANELS.bldg.open||PANELS.farm.open||PANELS.market.open||PANELS.smith.open)&&V._pd!==V.day){V._pd=V.day;rerender()}
 }
}
/* ---- build bar ---- */
function bbarRender(){
 const bb=$('bbar'),b=G.bm;if(!b||!b.on){bb.innerHTML='';return}
 const cat=G.bcat||'Housing',cats=BCATS.concat(['Move','Roads','Erase']);
 let h=`<div class="bt">${cats.map(c=>`<button class="tab${(c==='Roads'&&b.tool==='road')||(c==='Move'&&b.tool==='move')||(c==='Erase'&&b.tool==='erase')||(c===cat&&!b.tool)||(c===cat&&b.tool==='place')?' on':''}" data-cat="${c}">${c}</button>`).join('')}<span class="bsp"></span><span class="gold"><i class="coin"></i>${fmt(P.gold)}</span><button class="btn" data-done="1">Done</button></div>`;
 if(cat==='Roads'||cat==='Erase'||cat==='Move'){
  h+=`<div class="bl"><div class="bnote">${cat==='Move'?'Pick up any of your buildings and set it down somewhere else. Moving is free. Press Q or E, or use the Turn buttons, to turn it a quarter. Right-click or Esc puts it back.':cat==='Roads'?(V.lvl>=5?'Roads join your buildings to the plaza. Unconnected buildings work at half speed and homes are unhappy. Click, or hold and drag. Each tile costs 1 stone and 2 gold.':'Roads unlock at camp level 5 (Hamlet). Raise your camp to found a village.'):'Remove a building (half the materials back), a road tile, or a tree or rock in your way (gives timber or stone).'}</div></div>`;
 }else{
  h+=`<div class="bl">`;
  for(const id in BDEF){const d=BDEF[id];if(d.cat!==cat)continue;const lock=V.lvl<d.un,ok=!lock&&vCanPay(d.cost),sel=b.tool==='place'&&b.t===id;
   h+=`<button class="bcard${sel?' sel':''}${lock?' lock':''}${!lock&&!ok?' poor':''}" data-b="${id}" title="${esc(d.d)}"><img class="pix" src="${bldIcon(id,1)}" alt=""><b>${d.n}</b><small>${lock?`Unlocks at level ${d.un}`:costText(d.cost)}</small></button>`}
  h+='</div>';
 }
 bb.innerHTML=h;
}
function initVillageUI(){
 const bb=$('bbar');
 bb.addEventListener('click',e=>{
  const c=e.target.closest('[data-cat]'),b=e.target.closest('[data-b]'),d=e.target.closest('[data-done]');
  if(d){bmOn(false);return}
  if(c){G.bcat=c.dataset.cat;if(G.bcat==='Roads')bmSelect('road');else if(G.bcat==='Move')bmSelect('move');else if(G.bcat==='Erase')bmSelect('erase');else{G.bm.tool=null;G.bm.t=null;bmClearGhost()}bbarRender();return}
  if(b){const id=b.dataset.b;if(V.lvl<BDEF[id].un){toast('Unlocks at camp level '+BDEF[id].un,'#ff9a9a');return}bmSelect('place',id);bbarRender()}
 });
 $('vres').addEventListener('click',e=>{if(e.target.closest('.vup'))togglePanel('village')});
 $('bturn').addEventListener('click',e=>{const t=e.target.closest('[data-bturn]');if(t){e.stopPropagation();bmRotate(+t.dataset.bturn)}});
 $('bBtn').onclick=()=>{if(G.mode==='town')bmOn(!G.bm.on)};
}
/* ---- shared bits ---- */
const bar=(f,col)=>`<div class="pbar"><i style="width:${clamp(f,0,1)*100}%;background:${col||'var(--gold)'}"></i></div>`;
const bName=b=>b?BDEF[b.t].n:'—';
const reqLi=r=>`<li class="${r.ok?'ok':'no'}">${r.ok?'✓':'✗'} ${r.t}</li>`;
function outText(b){
 const d=BDEF[b.t],ws=vWorkers(b),lm=[1,1.4,1.8][b.lv-1];let eff=0;for(const v of ws)eff+=vEff(v,b);const o=[];
 if(d.out)for(const r in d.out)o.push(`+${Math.round(d.out[r]*eff*lm)} ${VR[r].n.toLowerCase()}/day`);
 if(b.t==='mine'&&b.lv>=2)o.push('crystal now and then');
 if(b.t==='bakery')o.push(`bakes up to ${Math.round(3*eff*lm)*3} bread/day from wheat`);
 if(b.t==='smithy')o.push(`smelts up to ${Math.round(1.5*eff*lm)} iron/day from ore`);
 if(b.t==='farm')o.push('grows what you plant');
 if(b.t==='storehouse')o.push(`stores +${d.store[b.lv-1]}`);
 if(b.t==='market')o.push('auto-sells surplus when staffed');
 if(b.t==='guildhall')o.push(`+${b.lv} contract slot${b.lv>1?'s':''}, +${b.lv*10}% renown`);
 if(b.t==='tavern')o.push(`+${2*b.lv*ws.length} gold/day`);
 if(d.svc)o.push(`${d.svc} service, radius ${Math.round(d.r*(1+.12*(b.lv-1)))}`);
 if(d.tax)o.push('rich residents pay more tax');
 return o.join(' · ')||d.d;
}
function bldFooter(b){
 const d=BDEF[b.t],max=Math.min(d.ml,vMaxBLv()),c=vUpCost(b);
 let up;if(b.lv>=d.ml)up=`<button class="btn" disabled>Maximum level</button>`;
 else if(b.lv>=max)up=`<button class="btn" disabled>Raise your settlement level to upgrade further</button>`;
 else up=`<button class="btn gold" data-upb="1"${vCanPay(c)?'':' disabled'}>Upgrade to level ${b.lv+1}</button> <span class="dim">${costText(c)}</span>`;
 const dm=G.confirmDem===b.id;
 return `<div class="vfoot">${up}<span class="bsp"></span><button class="btn${dm?' gold':''}" data-dem="1">${dm?'Click again to demolish':'Demolish'}</button></div>`;
}
function bindBldActions(p){
 p.body.addEventListener('click',e=>{
  const b=selB();if(!b)return;
  if(e.target.closest('[data-upb]')){if(campUpgrade(b))rerender();return}
  if(e.target.closest('[data-dem]')){if(G.confirmDem===b.id){G.confirmDem=null;closePanels();campDemolish(b)}else{G.confirmDem=b.id;rerender()}}
 });
}
/* ---- village panel ---- */
function renderVillage(){
 const tab=G.vTab||'ov',p=PANELS.village;p.title.textContent=`${vName()} · Level ${V.lvl}`;
 const tabs=[['ov','Overview'],['pp','People'],['st','Stores'],['ch','Charter']];
 let h=`<div class="tabs">${tabs.map(t=>`<button class="tab${tab===t[0]?' on':''}" data-vt="${t[0]}">${t[1]}${t[0]==='ch'&&Object.values(V.goals).includes(1)?' ●':''}</button>`).join('')}<span class="bsp"></span><span class="gold" style="align-self:center"><i class="coin"></i>${fmt(P.gold)}</span></div>`;
 if(tab==='ov'){
  const nx=VUP[V.lvl+1],tier=vTier();
  h+=`<div class="lvbar">${Array.from({length:10},(_,i)=>`<i class="${i<V.lvl?'on':''}${i===4||i===7?' tier':''}"></i>`).join('')}</div><div class="dim" style="margin:3px 0 8px">${tier==='camp'?'Camp · build homes and work camps, then found a village at level 5':tier==='village'?'Village · lay roads, add services, grow toward a town at level 8':'Town · the largest buildings and the biggest rewards'}</div>`;
  if(nx){const rq=vReqs(V.lvl+1),un=Object.keys(BDEF).filter(k=>BDEF[k].un===V.lvl+1).map(k=>BDEF[k].n);
   h+=`<div class="mission"><h5>Next: ${LVN[V.lvl+1]}</h5><ul class="reqs">${rq.map(reqLi).join('')}</ul><div class="dim" style="margin:4px 0">Wider territory${V.lvl+1===5?', roads, and village buildings':''}${un.length?` · unlocks ${un.join(', ')}`:''}${[3,7].includes(V.lvl+1)?' · buildings can be upgraded further':''}</div><button class="btn gold" data-lvup="1"${vCanUp()?'':' disabled'}>Upgrade to ${LVN[V.lvl+1]}</button></div>`}
  else h+=`<div class="mission"><h5>${LVN[10]}</h5><div class="dim">Your settlement has reached its greatest size. Keep growing its trade and its people.</div></div>`;
  const hou=vHousing(),pop=V.pop.length,days=pop?V.food/pop:0;
  h+=`<div class="stat3"><div><small>Villagers</small><b>${pop} / ${hou}</b></div><div><small>Happiness</small><b style="color:${V.happy>=70?'#7affc8':V.happy>=45?'#ffd98a':'#ff7a7a'}">${V.happy}%</b></div><div><small>Daily income</small><b class="${V.inc>=0?'gold':'no'}">${V.inc>=0?'+':''}${fmt(V.inc)}g</b></div><div><small>Food</small><b class="${V.fed?'':'no'}">${days.toFixed(1)} days</b></div><div><small>Renown</small><b>${fmt(Math.floor(V.renown))}</b></div><div><small>Day</small><b>${V.day}</b></div></div>`;
  h+=`<h4 style="margin-top:10px">Tax rate</h4><div class="tabs">${['Low','Normal','High'].map((n,i)=>`<button class="tab${V.tax===i?' on':''}" data-tax="${i}">${n}</button>`).join('')}</div><div class="dim" style="font-size:11px">${['Less gold, happier people.','Balanced.','More gold, but people grumble.'][V.tax]}</div>`;
  h+=`<h4 style="margin-top:10px">Recent news</h4>${V.log.length?V.log.slice(0,7).map(l=>`<div class="lg"><span class="dim">Day ${l.d}</span> <span style="color:${l.c}">${esc(l.t)}</span></div>`).join(''):'<div class="dim">Nothing yet.</div>'}`;
 }else if(tab==='pp'){
  const pop=V.pop.length,hou=vHousing();
  h+=`<h4>Residents (${pop}/${hou} beds)</h4>`;
  if(!pop)h+='<div class="dim" style="margin-bottom:8px">Nobody lives here yet. Build a tent or cottage and settlers will arrive over the coming days.</div>';
  for(const v of V.pop){const j=V.bld.find(b=>b.id===v.job),hm=V.bld.find(b=>b.id===v.home);
   h+=`<div class="vrow"><span class="vav" style="background:${PROFC[v.prof]}"></span><span class="si"><b>${esc(v.name)}${v.hired?' ★':''}</b><small>${PROFS[v.prof].n} · ${j?`works at ${BDEF[j.t].n}`:'<span class="no">no job</span>'} · ${hm?`lives in ${BDEF[hm.t].n}`:'<span class="no">homeless</span>'}</small></span><span class="mood" title="Mood ${v.mood}%">${v.mood>=70?'☺':v.mood>=40?'😐':'☹'}</span><button class="btn sm" data-dis="${v.id}" title="Send away">✕</button></div>`}
  h+=`<h4 style="margin-top:12px">Hire (new faces every few days)</h4>`;
  if(pop>=hou)h+='<div class="dim no" style="margin-bottom:6px">No free beds. Build more homes before hiring.</div>';
  for(const c of V.cand)h+=`<div class="vrow"><span class="vav" style="background:${PROFC[c.prof]}"></span><span class="si"><b>${esc(c.name)}</b><small>${PROFS[c.prof].n} · works 30% better in a matching building · wage 1.5g/day</small></span><button class="btn gold sm" data-hire="${c.id}"${P.gold<c.cost||pop>=hou?' disabled':''}>${fmt(c.cost)}g</button></div>`;
 }else if(tab==='st'){
  const cap=vCap();
  h+=`<h4>Stores (limit ${fmt(cap)} each)</h4>`;
  for(const r of VRORD){const n=vHave(r);h+=`<div class="vrow"><span class="vdot" style="background:${VR[r].c}"></span><span class="si"><b>${VR[r].n}</b>${bar(n/cap,n>=cap?'#ff7a7a':VR[r].c)}</span><span class="pr">${fmt(n)}</span></div>`}
  const inbag=[P.bag,P.safe].reduce((a,c)=>a+c.items.filter(e=>e.it.kind==='res').length,0);
  h+=`<div style="margin-top:8px"><button class="btn" data-dep="1"${inbag?'':' disabled'}>Store materials from your backpack (${inbag})</button></div><div class="dim" style="font-size:11px;margin-top:6px">Materials you gather in the Abyss are stored automatically when you come home. Build Storehouses to raise the limit. Sell surplus at the Market.</div>`;
 }else{
  h+=`<h4>Camp charter</h4><div class="dim" style="font-size:11px;margin-bottom:6px">Milestones for your growing settlement. Guild contracts also pay renown and building materials.</div>`;
  for(const g of GOALS){const s=V.goals[g.id]||0,r=g.rw;
   const rw=[r.gold?`${fmt(r.gold)}g`:'',r.renown?`${r.renown} renown`:'',...Object.keys(r.res||{}).map(k=>`${r.res[k]} ${VR[k].n.toLowerCase()}`)].filter(Boolean).join(' · ');
   h+=`<div class="vrow${s===2?' done':''}"><span class="vchk">${s?'✓':''}</span><span class="si"><b>${g.t}</b><small>${rw}</small></span>${s===1?`<button class="btn gold sm" data-claim="${g.id}">Claim</button>`:s===2?'<span class="dim">Claimed</span>':''}</div>`}
  V.newGoal=0;
 }
 p.body.innerHTML=h;
}
const PROFC={laborer:'#9a8a6a',woodcutter:'#5a9a3a',miner:'#8a8a98',farmer:'#c8b050',cook:'#e8e0d0',smith:'#d87a3a',merchant:'#a05ac0',guard:'#5a7ac0',priest:'#7affc8',scholar:'#5a9ac0'};
function bindVillage(p){
 p.body.addEventListener('click',e=>{
  const t=e.target.closest('[data-vt]');if(t){G.vTab=t.dataset.vt;rerender();return}
  if(e.target.closest('[data-lvup]')){vLevelUp();rerender();return}
  const tx=e.target.closest('[data-tax]');if(tx){V.tax=+tx.dataset.tax;V.happy=vHappy();rerender();return}
  const h=e.target.closest('[data-hire]');if(h){vHire(+h.dataset.hire);rerender();return}
  const d=e.target.closest('[data-dis]');if(d){vDismiss(+d.dataset.dis);rerender();return}
  if(e.target.closest('[data-dep]')){const r=vDeposit();toast(r.n?`Stored ${r.n} materials`:'Nothing to store','#c8e8a0');rerender();return}
  const c=e.target.closest('[data-claim]');if(c){vClaim(c.dataset.claim);rerender()}
 });
}
/* ---- generic building panel ---- */
function renderBldg(){
 const b=selB(),p=PANELS.bldg;if(!b){p.body.innerHTML='<div class="dim">This building is gone.</div>';return}
 const d=BDEF[b.t],ws=vWorkers(b),rs=vResidents(b),sl=bslots(b),cap=bcap(b);p.title.textContent=`${d.n} · Level ${b.lv}`;
 let h=`<div class="bhead"><img class="pix" src="${bldIcon(b.t,b.lv)}" alt=""><div><b>${d.n}</b><div class="dim">${d.d}</div></div></div><div class="mission">${outText(b)}</div>`;
 if(V.lvl>=5&&!vConnected(b,vReach()))h+=`<div class="mission warn">Not connected to the plaza by road. It works at half speed${cap?' and its residents are unhappy':''}. Lay road tiles to link it.</div>`;
 if(sl){h+=`<h4>Workers (${ws.length}/${sl})</h4>`;for(const v of ws)h+=`<div class="lg">${esc(v.name)} <span class="dim">${PROFS[v.prof].n}${v.prof===d.prof?' · skilled':' · 70% speed'}</span></div>`;if(ws.length<sl)h+=`<div class="dim">${sl-ws.length} open ${sl-ws.length>1?'jobs':'job'}. ${d.prof?`A ${PROFS[d.prof].n.toLowerCase()} works best here.`:''} Idle villagers fill jobs on their own.</div>`}
 if(cap){h+=`<h4 style="margin-top:8px">Residents (${rs.length}/${cap})</h4>`;for(const v of rs)h+=`<div class="lg">${esc(v.name)} <span class="dim">${PROFS[v.prof].n}</span></div>`;if(!rs.length)h+='<div class="dim">Empty. New settlers will move in.</div>'}
 h+=bldFooter(b);p.body.innerHTML=h;
}
/* ---- farm ---- */
function renderFarm(){
 const b=selB(),p=PANELS.farm;if(!b||b.t!=='farm'){p.body.innerHTML='<div class="dim">This farm is gone.</div>';return}
 p.title.textContent=`Farm · Level ${b.lv}`;const ws=vWorkers(b),sl=bslots(b);
 let h=`<div class="dim" style="margin-bottom:6px">${ws.length?`${ws.length} farmhand${ws.length>1?'s':''} will harvest and replant plots set to <b>Auto</b>.`:'No farmhands. Plant and harvest by hand, or let a villager take the job.'} Wheat feeds the Bakery. Berries and vegetables feed people directly.</div>`;
 b.pl.forEach((pl,i)=>{
  const c=pl.c?CROPS[pl.c]:null,ripe=c&&pl.d>=c.d;
  h+=`<div class="plot"><div class="ph"><b>Plot ${i+1}</b> ${c?`<span>${c.n} · ${ripe?'<span class="gold">ready</span>':`day ${pl.d}/${c.d}`}</span>`:'<span class="dim">fallow</span>'}</div>${c?bar(pl.d/c.d,ripe?'#ffd98a':'#7ac860'):''}
  <div class="pa">${c?(ripe?`<button class="btn gold sm" data-harv="${i}">Harvest +${Math.round(c.y*(1+.25*(b.lv-1)))}</button>`:'<span class="dim">growing…</span>'):Object.keys(CROPS).map(k=>`<button class="btn sm" data-plant="${i}:${k}">${CROPS[k].n} <small class="dim">${CROPS[k].d}d · ${CROPS[k].y}</small></button>`).join(' ')}
  ${pl.auto?`<button class="btn sm on" data-auto="${i}" title="Replant ${CROPS[pl.auto].n} automatically">Auto: ${CROPS[pl.auto].n} ✓</button>`:`<button class="btn sm" data-auto="${i}" ${pl.c?'':'disabled'}>Auto</button>`}</div></div>`});
 h+=`<div style="margin:8px 0"><button class="btn" data-allh="1">Harvest all ripe</button></div>`+bldFooter(b);p.body.innerHTML=h;
}
function bindFarm(p){
 p.body.addEventListener('click',e=>{
  const b=selB();if(!b||b.t!=='farm')return;
  const pl=e.target.closest('[data-plant]');if(pl){const[i,k]=pl.dataset.plant.split(':');if(vFarmPlant(b,+i,k)){campFieldSync(b);rerender()}return}
  const hv=e.target.closest('[data-harv]');if(hv){const n=vFarmHarvest(b,+hv.dataset.harv);if(n)toast(`Harvested ${n}`,'#c8e8a0');campFieldSync(b);vGoalsCheck();rerender();return}
  if(e.target.closest('[data-allh]')){let t=0;b.pl.forEach((q,i)=>{t+=vFarmHarvest(b,i)});if(t)toast(`Harvested ${t}`,'#c8e8a0');campFieldSync(b);vGoalsCheck();rerender();return}
  const au=e.target.closest('[data-auto]');if(au){const q=b.pl[+au.dataset.auto];q.auto=q.auto?null:q.c;rerender()}
 });
 bindBldActions(p);
}
/* ---- market ---- */
function renderMarket(){
 const p=PANELS.market,fenn=G.mkMode==='fenn',mkl=vMarketLv();p.title.textContent=fenn?'Fenn buys village goods':'Market';
 const car=V.mk.car&&V.day<=V.mk.car;
 let h=`<div class="dim" style="margin-bottom:6px">${fenn?'Fenn pays 70% of the going rate. Build a Market for full prices, a trade order board, and automatic sales.':`Prices drift every day.${car?' <b class="gold">A caravan is in town: +25%.</b>':''} ${vBlds('market').some(b=>vWorkers(b).length)?'Your merchant sells anything above the reserve you set.':'Staff the Market with a villager to sell surplus automatically.'}`}</div>`;
 const o=V.mk.ord;
 if(!fenn&&o){const ok=vHave(o.res)>=o.n;h+=`<div class="mission"><h5>Trade order</h5><div>Deliver <b>${o.n} ${VR[o.res].n.toLowerCase()}</b> for <span class="gold">${fmt(o.gold)}g</span> and ${o.renown} renown <span class="dim">(by day ${o.due})</span></div><div style="margin-top:5px"><button class="btn gold" data-deliver="1"${ok?'':' disabled'}>Deliver (${fmt(vHave(o.res))}/${o.n})</button></div></div>`}
 h+=`<table class="tbl"><tr><th>Goods</th><th>Stock</th><th>Price</th><th></th>${fenn?'':'<th>Keep</th>'}</tr>`;
 for(const r of VRORD){const n=vHave(r),m=V.mk.m[r]||1,pr=vPriceOf(r)*(fenn?.7:1);
  h+=`<tr><td><span class="vdot" style="background:${VR[r].c}"></span> ${VR[r].n}</td><td>${fmt(n)}</td><td class="gold">${pr.toFixed(1)}g <small style="color:${m>1.05?'#7affc8':m<.95?'#ff9a9a':'var(--dim)'}">${m>1.05?'▲':m<.95?'▼':''}</small></td>
   <td><button class="btn sm" data-sell="${r}:10"${n<1?' disabled':''}>10</button> <button class="btn sm" data-sell="${r}:all"${n<1?' disabled':''}>All</button></td>
   ${fenn?'':`<td class="keep"><button class="btn sm" data-keep="${r}:-10">−</button><span>${V.auto[r]==null?'off':V.auto[r]}</span><button class="btn sm" data-keep="${r}:10">+</button></td>`}</tr>`}
 h+='</table>';if(!fenn)h+=`<div class="dim" style="font-size:11px;margin-top:4px">"Keep" is how much to hold back. Auto-sell turns on when you set a number.</div>`;
 if(!fenn&&mkl)h+=bldFooter(selB()||vBlds('market')[0]);
 p.body.innerHTML=h;
}
function bindMarket(p){
 p.body.addEventListener('click',e=>{
  const s=e.target.closest('[data-sell]');if(s){const[r,n]=s.dataset.sell.split(':');vSell(r,n==='all'?vHave(r):+n,{fenn:G.mkMode==='fenn'});vGoalsCheck();rerender();return}
  const k=e.target.closest('[data-keep]');if(k){const[r,d]=k.dataset.keep.split(':'),c=V.auto[r];let n=(c==null?(+d>0?0:null):c+ +d);if(n!=null&&n<0)n=null;V.auto[r]=n;if(n==null)delete V.auto[r];rerender();return}
  if(e.target.closest('[data-deliver]')){vDeliver();vGoalsCheck();rerender();return}
  const b=selB();if(b){if(e.target.closest('[data-upb]')){if(campUpgrade(b))rerender()}else if(e.target.closest('[data-dem]')){if(G.confirmDem===b.id){G.confirmDem=null;closePanels();campDemolish(b)}else{G.confirmDem=b.id;rerender()}}}
 });
}
/* ---- smithy ---- */
function gearList(){
 const out=[];for(const k in P.eq){const it=P.eq[k];if(it&&it.kind==='gear')out.push({it,w:'Equipped'})}
 for(const c of[P.bag,P.safe])for(const e of c.items)if(e.it.kind==='gear')out.push({it:e.it,w:c===P.bag?'Backpack':'Safe slots'});
 for(const e of P.stash.items)if(e.it.kind==='gear')out.push({it:e.it,w:'Stash'});
 return out;
}
function renderSmith(){
 const p=PANELS.smith,b=selB(),mx=vSmithMax();p.title.textContent='Smithy'+(b?` · Level ${b.lv}`:'');
 let h=`<div class="dim" style="margin-bottom:6px">Each enhancement adds <b>+4%</b> to every stat and damage roll on a piece of gear. This smithy can reach <b class="gold">+${mx}</b>${b&&b.lv<3?'. Upgrade it to go further':''}. Iron bars come from smelting ore, with a staffed smithy or by hand below.</div>`;
 h+=`<div class="mission"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span>Ore <b>${fmt(vHave('ore'))}</b> → Iron bars <b>${fmt(vHave('iron'))}</b> <span class="dim">(3 ore each)</span></span><span><button class="btn sm" data-smelt="1"${vHave('ore')>=3?'':' disabled'}>Smelt 1</button> <button class="btn sm" data-smelt="all"${vHave('ore')>=3?'':' disabled'}>All</button></span></div></div>`;
 h+=`<h4>Your gear</h4>`;
 const L=gearList().sort((a,b2)=>(a.w==='Equipped'?0:1)-(b2.w==='Equipped'?0:1)||b2.it.rar-a.it.rar);
 for(const {it,w} of L){const n=it.up||0,c=vEnhCost(it),cost={gold:c.gold,iron:c.iron};if(c.crystal)cost.crystal=c.crystal;const col=RAR[it.rar||0].c,full=n>=mx;
  h+=`<div class="srow" style="cursor:default;border-color:${col}66"><span class="sic" style="border-color:${col};background:${col}1f">${iconImg(it,Math.min(32,it.w*16*2),Math.min(40,it.h*16*2))}</span><span class="si"><b style="color:${col}">${esc(it.name)}${n?` <span class="gold">+${n}</span>`:''}</b><small>${w} · iLv ${it.ilvl} · ${full?(n>=10?'Fully enhanced':'Needs a better smithy'):costText(cost)}</small></span><button class="btn gold sm" data-enh="${it.id}"${full||!vCanPay(cost)?' disabled':''}>+${n+1}</button></div>`}
 if(!L.length)h+='<div class="dim">You carry no gear to enhance.</div>';
 if(b)h+=bldFooter(b);p.body.innerHTML=h;
}
function bindSmith(p){
 p.body.addEventListener('click',e=>{
  if(e.target.closest('[data-smelt]')){const a=e.target.closest('[data-smelt]').dataset.smelt;const n=vSmelt(a==='all'?999:1);if(n)toast(`Smelted ${n} iron bar${n>1?'s':''}`,'#dfe4f0');rerender();return}
  const en=e.target.closest('[data-enh]');if(en){const it=gearList().map(x=>x.it).find(i=>i.id==en.dataset.enh);if(it&&vEnhance(it)){toast(`${it.name} is now +${it.up}`,'#ffd98a');const c=G.pl;burst(c.x,.6,c.y,24,'#ffd98a',4,.7,.35,2);rerender();refreshHud&&refreshHud()}return}
  const b=selB();if(b){if(e.target.closest('[data-upb]')){if(campUpgrade(b))rerender()}else if(e.target.closest('[data-dem]')){if(G.confirmDem===b.id){G.confirmDem=null;closePanels();campDemolish(b)}else{G.confirmDem=b.id;rerender()}}}
 });
}
/* ---- create ---- */
function initVillagePanels(){
 const L={left:'10px',top:'10px'};
 const v=mkPanel('village','Camp',Object.assign({width:'min(480px,96vw)'},L),renderVillage);bindVillage(v);
 const b=mkPanel('bldg','Building',Object.assign({width:'min(420px,96vw)'},L),renderBldg);bindBldActions(b);
 const f=mkPanel('farm','Farm',Object.assign({width:'min(460px,96vw)'},L),renderFarm);bindFarm(f);
 const m=mkPanel('market','Market',Object.assign({width:'min(520px,96vw)'},L),renderMarket);bindMarket(m);
 const s=mkPanel('smith','Smithy',Object.assign({width:'min(480px,96vw)'},L),renderSmith);bindSmith(s);
 initVillageUI();
}
