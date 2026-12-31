'use strict';
/* ===== panels: inventory, shop, stash, guild, gem cutter, gate, skills, stats, passive tree, menu, help ===== */
const CELL=32;
const EQL={helm:[89,10,54,54],amulet:[160,24,36,36],mh:[12,84,64,112],chest:[84,76,64,92],oh:[156,84,64,112],belt:[84,174,64,30],ring1:[36,206,38,38],ring2:[158,206,38,38],boots:[84,210,64,64],flaskL:[58,296,50,66],flaskM:[124,296,50,66]};
const EQN={helm:'Helmet',amulet:'Amulet',mh:'Main Hand',oh:'Off Hand',chest:'Body',belt:'Belt',ring1:'Ring',ring2:'Ring',boots:'Boots',flaskL:'Life Flask',flaskM:'Mana Flask'};
function allItems(){const a=[];for(const c of[P.bag,P.safe,P.stash])for(const e of c.items)a.push(e.it);for(const k in P.eq)a.push(P.eq[k]);for(const it of P.shop.stock)a.push(it);for(const b of P.shop.bb||[])a.push(b.it);return a}
const byId=id=>allItems().find(i=>i.id==id);
const slotOk=(it,k)=>it.kind==='gear'&&((k==='ring1'||k==='ring2')?it.slot==='ring':it.slot===k);
function canEquipCombo(it,k){
 if(k==='mh'&&it.wd.hands===2&&P.eq.oh){const o=P.eq.oh;return((it.type==='bow'&&o.type==='quiver')||(it.type==='staff'&&o.type==='tome'))?true:'oh'}
 if(k==='oh'&&P.eq.mh&&P.eq.mh.wd.hands===2){const m=P.eq.mh;return((m.type==='bow'&&it.type==='quiver')||(m.type==='staff'&&it.type==='tome'))}
 return true;
}
function iconImg(it,w,h){return `<img class="pix" src="${iconURL(it)}" style="width:${w}px;height:${h}px" alt="">`}
function itemEl(it,ctx,left,top){
 const c=RAR[it.rar||0].c,bad=it.kind==='gear'&&it.req>P.lvl&&!P.noReq;
 return `<div class="it${it.rar===5?' myth':''}${bad?' bad':''}" data-c="${ctx}" data-id="${it.id}" style="left:${left}px;top:${top}px;width:${it.w*CELL}px;height:${it.h*CELL}px;border-color:${c};background:${c}1f">${iconImg(it,it.w*CELL-6,it.h*CELL-6)}${it.stack>1?`<span class="stk">${it.stack}</span>`:''}${it.up?`<span class="upb">+${it.up}</span>`:''}${it.dive&&ctx==='bag'?'<span class="unsec" title="Unsecured">◆</span>':''}</div>`;
}
function eqItemEl(it,w,h){
 const c=RAR[it.rar||0].c,sc=Math.min((w-6)/(it.w*16),(h-6)/(it.h*16)),bad=it.req>P.lvl&&!P.noReq;
 return `<div class="it${it.rar===5?' myth':''}${bad?' bad':''}" data-c="eq" data-id="${it.id}" style="inset:-1px;width:auto;height:auto;border-color:${c};background:${c}1f">${iconImg(it,Math.floor(it.w*16*sc),Math.floor(it.h*16*sc))}</div>`;
}
function gridHTML(name){
 const c=P[name];
 return `<div class="grid${name==='safe'?' safe':''}" data-grid="${name}" style="width:${c.cols*CELL+1}px;height:${c.rows*CELL+1}px">${c.items.map(e=>itemEl(e.it,name,e.x*CELL,e.y*CELL)).join('')}</div>`;
}
/* ---- item movement ---- */
function afterEquip(){recalc();refreshPlayerSprite();refreshHud();updateHeldEl();hideTip();rerender()}
function pickItem(it,name){contRemove(P[name],it);G.heldItem={it,from:name};hideTip();updateHeldEl();rerender()}
function pickEq(k){const it=P.eq[k];delete P.eq[k];G.heldItem={it,from:'eq'};afterEquip()}
function equipHeld(k){
 const it=G.heldItem.it;
 if(!slotOk(it,k)){toast('That does not fit there.','#ff9a9a');return}
 const cc=canEquipCombo(it,k);if(cc===false){toast('A two-handed weapon blocks the off-hand.','#ff9a9a');return}
 const old=P.eq[k];
 if(cc==='oh'){const disp=P.eq.oh;if(disp&&!giveItem(disp,{fromWorld:false})){toast('Backpack is full','#ff9a9a');return}delete P.eq.oh}
 P.eq[k]=it;G.heldItem=old?{it:old,from:'eq'}:null;afterEquip();
}
function placeHeld(name,cx,cy){
 const h=G.heldItem,it=h.it,c=P[name];
 const x=clamp(cx-Math.floor((it.w-1)/2),0,c.cols-it.w),y=clamp(cy-Math.floor((it.h-1)/2),0,c.rows-it.h);
 if(it.kind==='res'){const t=c.items.find(e=>e.it.kind==='res'&&e.it.res===it.res&&e.it.stack<e.it.max&&x<=e.x&&e.x<x+it.w&&y<=e.y&&e.y<y+it.h);if(t){const rest=stackInto(c,it);if(!rest){G.heldItem=null;updateHeldEl();rerender();return}}}
 const over=c.items.filter(e=>x<e.x+e.it.w&&x+it.w>e.x&&y<e.y+e.it.h&&y+it.h>e.y);
 if(over.length===0){contAdd(c,it,x,y);G.heldItem=null}
 else if(over.length===1){const o=over[0];contRemove(c,o.it);if(fits(c,it,x,y)){contAdd(c,it,x,y);G.heldItem={it:o.it,from:name}}else{contAdd(c,o.it,o.x,o.y);return}}
 else return;
 hideTip();updateHeldEl();rerender();
}
function quickMove(it,from){
 const to=from==='bag'?(G.panel==='stash'?'stash':'safe'):'bag',dc=P[to];
 if(it.kind==='res'){const rest=stackInto(dc,it);if(!rest){contRemove(P[from],it);hideTip();rerender();return}}
 const s=findSpot(dc,it);if(!s){toast('No room in '+(to==='bag'?'your backpack':to==='safe'?'your safe slots':'the stash')+'.','#ff9a9a');return}
 contRemove(P[from],it);contAdd(dc,it,s[0],s[1]);hideTip();rerender();
}
function swapEquip(it,from){
 const c=P[from],e=c.items.find(x=>x.it===it),k=eqKeyFor(it),old=P.eq[k],cc=canEquipCombo(it,k);
 if(cc===false){toast('A two-handed weapon blocks the off-hand.','#ff9a9a');return}
 contRemove(c,it);const disp=cc==='oh'?P.eq.oh:null,back=[];let ok=true;
 if(old)delete P.eq[k];if(disp)delete P.eq.oh;
 for(const o of[old,disp])if(o){if(giveItem(o,{fromWorld:false}))back.push(o);else ok=false}
 if(!ok){for(const o of back)contRemove(P.bag,o);if(old)P.eq[k]=old;if(disp)P.eq.oh=disp;contAdd(c,it,e.x,e.y);toast('Not enough room in your backpack.','#ff9a9a');return}
 P.eq[k]=it;if(it.req>P.lvl&&!P.noReq)toast(`${it.name} needs level ${it.req} — it grants nothing yet.`,'#ffb04a');
 afterEquip();
}
function usePack(it,from){
 if(P.bag.rows>=10){toast('Your backpack is already at its maximum size.','#ffb04a');return}
 contRemove(P[from],it);P.bag.rows++;toast('Backpack expanded! +1 row','#ffd24a');
 if(!fits(P.bag,{w:1,h:1},0,0)&&false){}hideTip();rerender();
}
/* ---- selling: every sale goes to the Buy Back tab, where each item keeps its own 15 minute timer ---- */
const BB_MS=15*60*1000,BB_MAX=80;
function addBuyback(it,g){const bb=P.shop.bb||(P.shop.bb=[]);it.dive=false;bb.push({it,price:g,exp:Date.now()+BB_MS});while(bb.length>BB_MAX)bb.shift()}
function pruneBuyback(){const bb=P.shop&&P.shop.bb;if(!bb)return false;const n=Date.now();let ch=false;for(let i=bb.length-1;i>=0;i--)if(bb[i].exp<=n){bb.splice(i,1);ch=true}return ch}
function sellItem(it,from){
 const g=sellPrice(it);contRemove(P[from],it);P.gold+=g;addBuyback(it,g);toast(`Sold ${it.name} for ${fmt(g)} gold`,'#ffd98a');hideTip();rerender();
}
function sellHeld(){const h=G.heldItem;if(!h)return;const g=sellPrice(h.it);P.gold+=g;addBuyback(h.it,g);G.heldItem=null;updateHeldEl();toast(`Sold ${h.it.name} for ${fmt(g)} gold`,'#ffd98a');hideTip();rerender()}
function buyBack(id){
 const bb=P.shop.bb||[],i=bb.findIndex(b=>b.it.id==id);if(i<0)return;const b=bb[i];
 if(b.exp<=Date.now()){pruneBuyback();renderShop();return}
 if(P.gold<b.price){toast('Not enough gold','#ff9a9a');return}
 if(!giveItem(b.it,{fromWorld:false})){toast('Your backpack is full','#ff9a9a');return}
 P.gold-=b.price;bb.splice(i,1);hideTip();toast('Bought back '+b.it.name,RAR[b.it.rar].c);rerender();
}
function tickBuyback(){
 const now=Date.now();if(now-(G.bbTick||0)<400)return;G.bbTick=now;
 if(pruneBuyback()){rerender();return}
 document.querySelectorAll('#p-shop .bbt').forEach(el=>{const s=Math.max(0,Math.ceil((+el.dataset.exp-now)/1000));el.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');el.classList.toggle('low',s<60)});
}
function rightAct(it,from){
 if(G.panel==='shop'){if(from==='bag'||from==='safe'){if(it.kind==='pack'||it.kind==='gear'||true)sellItem(it,from)}return}
 if(G.panel==='stash'&&(from==='bag'||from==='stash')){quickMove(it,from);return}
 if(it.kind==='gear')swapEquip(it,from);else if(it.kind==='pack')usePack(it,from);else quickMove(it,from);
}
/* ---- dropping items: onto the floor of the Abyss (in town, sell them to the merchant instead) ---- */
function dropToWorld(it){
 it.dive=true;const a=Math.random()*6.283;spawnLoot(G.pl.x+Math.cos(a)*.8,G.pl.y+Math.sin(a)*.8,{it,show:true});toast(`Dropped ${it.name} on the floor.`,'#cfd6e6');
}
function dropItem(it,from){
 if(G.mode!=='dive'||!G.pl||G.dead){toast('You can only drop items in the Abyss. Sell them to Fenn instead.','#cfd6e6');return false}
 if(from==='held'){G.heldItem=null;updateHeldEl()}
 else if(P[from]&&P[from].items)contRemove(P[from],it);
 else if(P.eq[from]===it){delete P.eq[from];dropToWorld(it);afterEquip();return true}
 else return false;
 hideTip();dropToWorld(it);rerender();return true;
}
function hoverOf(e){
 const t=e.target.closest('.it'),eq=e.target.closest('[data-eq]');
 if(eq&&P.eq[eq.dataset.eq])return{it:P.eq[eq.dataset.eq],from:eq.dataset.eq};
 if(t){const it=byId(t.dataset.id);return it?{it,from:t.dataset.c}:null}
 const g=e.target.closest('[data-grid]');if(g){const r=g.getBoundingClientRect(),ent=entryAt(P[g.dataset.grid],Math.floor((e.clientX-r.left)/CELL),Math.floor((e.clientY-r.top)/CELL));if(ent)return{it:ent.it,from:g.dataset.grid}}
 return null;
}
/* Ctrl + click: sell it while any merchant tab is open, drop it on the floor in the Abyss */
function ctrlAct(h){
 if(h.from!=='bag'&&h.from!=='safe'&&h.from!=='stash'){toast('Unequip it first.','#cfd6e6');return}
 if(G.panel==='shop'){if(h.from==='stash')return;sellItem(h.it,h.from)}
 else if(G.mode==='dive')dropItem(h.it,h.from);
 else toast('Ctrl + click sells items at the merchant, or drops them in the Abyss.','#cfd6e6');
}
function itemClick(e,btn){
 const itEl=e.target.closest('.it'),eqEl=e.target.closest('[data-eq]'),gEl=e.target.closest('[data-grid]'),held=G.heldItem;
 if((e.ctrlKey||e.metaKey)&&btn==='l'&&!held){const h=hoverOf(e);if(h){ctrlAct(h);return}}
 if(eqEl){const k=eqEl.dataset.eq;
  if(held){if(btn==='l')equipHeld(k)}
  else if(itEl&&btn==='l')pickEq(k);
  else if(itEl){const it=P.eq[k];if(giveItem(it,{fromWorld:false})){delete P.eq[k];afterEquip()}else toast('Your backpack is full.','#ff9a9a')}
  return}
 if(gEl){const name=gEl.dataset.grid,c=P[name],r=gEl.getBoundingClientRect(),cx=Math.floor((e.clientX-r.left)/CELL),cy=Math.floor((e.clientY-r.top)/CELL);
  if(held){if(btn==='l')placeHeld(name,cx,cy);return}
  const ent=entryAt(c,cx,cy);if(!ent)return;
  if(btn==='l'){if(e.shiftKey)quickMove(ent.it,name);else pickItem(ent.it,name)}else rightAct(ent.it,name)}
}
function bindItems(body){
 body.addEventListener('mousemove',e=>{
  G.invHover=hoverOf(e);
  if(G.heldItem){hideTip();return}
  const t=e.target.closest('.it');
  if(t){const it=byId(t.dataset.id);if(it)showItemTip(it,t.dataset.c,e)}
  else{const g=e.target.closest('[data-grid]');if(g){const r=g.getBoundingClientRect(),ent=entryAt(P[g.dataset.grid],Math.floor((e.clientX-r.left)/CELL),Math.floor((e.clientY-r.top)/CELL));if(ent)showItemTip(ent.it,g.dataset.grid,e);else hideTip()}else if(!e.target.closest('.srow'))hideTip()}
 });
 body.addEventListener('mouseleave',()=>{G.invHover=null;hideTip()});
 body.addEventListener('click',e=>{const so=e.target.closest('[data-sort]');if(so){autoSort(so.dataset.sort);return}itemClick(e,'l')});
 body.addEventListener('contextmenu',e=>{e.preventDefault();itemClick(e,e.ctrlKey&&e.button===0?'l':'r')});   // on a Mac, Ctrl + click arrives as a context-menu event
}

/* an item on the cursor + a click anywhere outside the windows: drop it on the floor (Abyss only) */
function clickOutsideHeld(){
 const h=G.heldItem;if(!h)return;
 if(G.mode==='dive'&&G.pl&&!G.dead)dropItem(h.it,'held');
 else toast('You can only drop items in the Abyss. Sell it to Fenn, or put it back.','#cfd6e6');
}
/* ---- auto sort: tidy one grid (backpack, safe slots or stash) without moving anything between grids ---- */
const SORT_SLOTS=['mh','oh','helm','chest','boots','belt','amulet','ring','flaskL','flaskM'];
function sortKeyOf(it){
 if(it.kind==='gear')return[0,SORT_SLOTS.indexOf(it.slot)<0?50:SORT_SLOTS.indexOf(it.slot),String(it.type||''),-(it.rar||0),-(it.ilvl||0),it.name||''];
 if(it.kind==='val')return[1,0,'',-(it.rar||0),-(it.ilvl||0),it.name||''];
 if(it.kind==='pack')return[2,0,'',0,0,it.name||''];
 return[3,0,String(it.res||it.name||''),0,-(it.stack||0),it.name||''];
}
function cmpKeys(a,b){for(let i=0;i<a.length;i++){if(a[i]<b[i])return -1;if(a[i]>b[i])return 1}return 0}
function autoSort(name){
 const c=P[name];if(!c)return false;
 if(G.heldItem){toast('Put down the item on your cursor first.','#cfd6e6');return false}
 if(!c.items.length){toast('Nothing to sort.','#cfd6e6');return false}
 // 1. fold partial stacks of the same resource together (loot from this dive stays apart from what you already owned)
 const groups={};for(const e of c.items){const it=e.it;if(it.kind!=='res')continue;const k=it.res+(it.dive?'!':'');(groups[k]=groups[k]||[]).push(it)}
 const oldStacks=[];
 for(const k in groups){const l=groups[k];if(l.length<2)continue;let pool=l.reduce((a,i)=>a+i.stack,0);for(const it of l){oldStacks.push([it,it.stack]);const t=Math.min(it.max,pool);it.stack=t;pool-=t}}
 const empties=c.items.filter(e=>e.it.kind==='res'&&e.it.stack<=0);
 const entries=c.items.filter(e=>!(e.it.kind==='res'&&e.it.stack<=0));
 // 2. try a few orderings; the first one that fits everything wins (category order first, then plain biggest-first)
 const area=e=>e.it.w*e.it.h;
 const orders=[
  entries.slice().sort((a,b)=>cmpKeys(sortKeyOf(a.it),sortKeyOf(b.it))||b.it.h-a.it.h),
  entries.slice().sort((a,b)=>sortKeyOf(a.it)[0]-sortKeyOf(b.it)[0]||b.it.h-a.it.h||b.it.w-a.it.w||cmpKeys(sortKeyOf(a.it),sortKeyOf(b.it))),
  entries.slice().sort((a,b)=>b.it.h-a.it.h||b.it.w-a.it.w||area(b)-area(a)||cmpKeys(sortKeyOf(a.it),sortKeyOf(b.it))),
  entries.slice().sort((a,b)=>b.it.w-a.it.w||b.it.h-a.it.h||cmpKeys(sortKeyOf(a.it),sortKeyOf(b.it)))
 ];
 let plan=null;
 for(const ord of orders){const sim={cols:c.cols,rows:c.rows,items:[]},pl=[];let ok=true;
  for(const e of ord){const sp=findSpot(sim,e.it);if(!sp){ok=false;break}sim.items.push({it:e.it,x:sp[0],y:sp[1]});pl.push([e,sp])}
  if(ok){plan=pl;break}}
 if(!plan){for(const[it,st]of oldStacks)it.stack=st;toast('Could not fit everything in a new order.','#ff9a9a');return false}
 for(const[e,sp]of plan){e.x=sp[0];e.y=sp[1]}
 if(empties.length)c.items=c.items.filter(e=>!empties.includes(e));
 hideTip();sfx('item_place');toast(({bag:'Backpack',safe:'Safe slots',stash:'Stash'}[name]||'Items')+' sorted.','#cfd6e6');rerender();return true;
}
/* ---- inventory ---- */
function renderInv(){
 const p=PANELS.inv,held=G.heldItem?G.heldItem.it:null;
 let h='<div class="row"><div><h4>Equipment</h4><div class="doll">';
 for(const k in EQL){const [x,y,w,hh]=EQL[k],it=P.eq[k];h+=`<div class="eqs${held&&slotOk(held,k)?' hl':''}" data-eq="${k}" style="left:${x}px;top:${y}px;width:${w}px;height:${hh}px">${it?eqItemEl(it,w,hh):EQN[k]}</div>`}
 h+=`</div><div style="margin-top:6px;display:flex;justify-content:space-between"><span class="gold"><i class="coin"></i>${fmt(P.gold)} gold</span><span class="dim">Lv ${P.lvl}</span></div></div>`;
 h+=`<div><h4 class="sh">Backpack <span style="text-transform:none;letter-spacing:0">(${P.bag.cols}×${P.bag.rows})</span><button class="btn sortbtn" data-sort="bag" title="Tidy this grid: gear by slot and rarity, then relics, packs and resources">Auto sort</button></h4>${gridHTML('bag')}
 <h4 class="sh" style="margin-top:10px;color:#6fe0a0">Safe slots — kept if you die<button class="btn sortbtn" data-sort="safe" title="Tidy this grid: gear by slot and rarity, then relics, packs and resources">Auto sort</button></h4>${gridHTML('safe')}
 <div class="dim" style="font-size:11px;margin-top:8px;max-width:330px;line-height:1.5">Click to pick up / place · Right-click to equip or use · Shift-click to move to safe slots<br>${G.mode==='dive'?'<b>Ctrl + click</b> an item to drop it, or pick it up and click outside this window.':'<b>Ctrl + click</b> an item to sell it while the merchant is open.'}<br><span style="color:#ffb04a">◆</span> marks loot from this dive that you lose on death unless equipped or in safe slots.</div></div></div>`;
 p.body.innerHTML=h;
}
/* ---- shop ---- */
const UPG={bag:{n:'Backpack',base:5,max:10,costs:[300,650,1200,2100,3400],d:'Adds one more row of backpack space.'},safe:{n:'Safe slots',base:2,max:4,costs:[600,1800],d:'Adds a row of protected slots. Items here survive death.'},stash:{n:'Stash',base:9,max:15,costs:[200,400,700,1000,1500,2200],d:'Adds one more row to your town stash.'}};
function restockCost(){return Math.round(60+P.maxDepth*25)}
function bulkList(kind){
 return P.bag.items.filter(e=>{const it=e.it;if(kind==='low')return it.kind==='gear'&&it.rar<=1;if(kind==='mid')return it.kind==='gear'&&it.rar<=2;return it.kind==='val'||it.kind==='res'}).map(e=>e.it);
}
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function renderShop(){
 pruneBuyback();
 const p=PANELS.shop,tab=['buy','bb','up'].includes(G.shopTab)?G.shopTab:'buy',nbb=(P.shop.bb||[]).length;
 let h=`<div class="tabs">${[['buy','Wares'],['bb','Buy back'+(nbb?' ('+nbb+')':'')],['up','Upgrades']].map(t=>`<button class="tab${tab===t[0]?' on':''}" data-tab="${t[0]}">${t[1]}</button>`).join('')}<span class="gold" style="margin-left:auto;align-self:center"><i class="coin"></i>${fmt(P.gold)}</span></div>`;
 h+=`<div class="sellhint${G.heldItem?' hot':''}">${G.heldItem?'Click anywhere on this window to sell the item you are holding.':'To sell: pick up an item and click this window, <b>Ctrl + click</b> it in your bag, or right-click it.'}</div>`;
 if(tab==='buy'){
  h+=`<div class="dim" style="font-size:11px;margin-bottom:6px">Fenn stocks gear around item level ${Math.max(1,Math.round(P.maxDepth*1.1))}. Stock refreshes after every dive.</div>`;
  for(const it of P.shop.stock){const pr=buyPrice(it),c=RAR[it.rar].c,bad=it.req>P.lvl;
   h+=`<div class="srow" data-sid="${it.id}" style="border-color:${c}66"><span class="sic" style="border-color:${c};background:${c}1f">${iconImg(it,Math.min(32,it.w*16*2),Math.min(40,it.h*16*2))}</span><span class="si"><b style="color:${c}">${esc(it.name)}</b><small>${it.slot==='mh'?it.type:SLOTNAME[it.slot]} · iLv ${it.ilvl} · <span style="color:${bad?'#ff6b6b':'inherit'}">Req ${it.req}</span></small></span><span class="pr${P.gold<pr?' poor':''}">${fmt(pr)}g</span></div>`}
  if(!P.shop.stock.length)h+='<div class="dim">Sold out. Try restocking.</div>';
  h+=`<button class="btn" data-act="restock" style="margin:8px 0"${P.gold<restockCost()?' disabled':''}>Restock wares — ${fmt(restockCost())}g</button>`;
  h+=`<h4>Quick sell (backpack only)</h4>`;
  for(const [k,n] of [['low','Normal and Uncommon gear'],['mid','All gear up to Rare'],['loot','Valuables and resources']]){const l=bulkList(k),g=l.reduce((a,i)=>a+sellPrice(i),0);h+=`<button class="btn" data-bulk="${k}" style="display:block;width:100%;margin-bottom:5px;text-align:left"${l.length?'':' disabled'}>${n} <span class="dim">(${l.length} items)</span> <span class="gold" style="float:right">+${fmt(g)}g</span></button>`}
  h+=`<button class="btn" data-act="vgoods" style="display:block;width:100%;margin-top:6px">Sell village goods (timber, wheat, iron…) →</button>`;
 }else if(tab==='bb'){
  const bb=(P.shop.bb||[]).slice().reverse(),now=Date.now();
  h+=`<div class="dim" style="font-size:11px;margin-bottom:6px">Everything you sell waits here. Each item can be bought back for the price you got, until its own 15 minute timer runs out.</div>`;
  for(const b of bb){const it=b.it,c=RAR[it.rar||0].c;
   h+=`<div class="srow bb" data-bbid="${it.id}" style="border-color:${c}66"><span class="sic" style="border-color:${c};background:${c}1f">${iconImg(it,Math.min(32,it.w*16*2),Math.min(40,it.h*16*2))}</span><span class="si"><b style="color:${c}">${esc(it.name)}${it.stack>1?' ×'+it.stack:''}</b><small>${it.kind==='gear'?(it.slot==='mh'?it.type:SLOTNAME[it.slot])+' · iLv '+it.ilvl:RAR[it.rar||0].n} · gone in <span class="bbt" data-exp="${b.exp}">${mmss(b.exp-now)}</span></small></span><span class="pr${P.gold<b.price?' poor':''}">${fmt(b.price)}g</span></div>`}
  if(!bb.length)h+='<div class="dim" style="padding:14px 4px">Nothing sold recently.</div>';
 }else{
  for(const k in UPG){const u=UPG[k],rows=P[k].rows,i=rows-u.base,max=rows>=u.max,cost=u.costs[i];
   h+=`<div class="mission"><h5>${u.n} <span class="dim" style="font-size:12px">${P[k].cols}×${rows}</span></h5><div class="dim">${u.d}</div><button class="btn gold" data-up="${k}" style="margin-top:5px"${max||P.gold<cost?' disabled':''}>${max?'Maximum size':`Upgrade — ${fmt(cost)}g`}</button></div>`}
  h+='<div class="dim" style="font-size:11px">You can also find Adventurer\'s Backpacks in the Abyss. Right-click one to add a row.</div>';
 }
 p.body.innerHTML=h;
}
function bindShop(p){
 p.body.addEventListener('click',e=>{
  if(G.heldItem){sellHeld();return}   // an item on the cursor is sold by clicking anywhere on the merchant window
  const t=e.target.closest('[data-tab]');if(t){G.shopTab=t.dataset.tab;renderShop();return}
  const bbr=e.target.closest('[data-bbid]');if(bbr){buyBack(bbr.dataset.bbid);return}
  const r=e.target.closest('.srow');if(r){buyItem(r.dataset.sid);return}
  const b=e.target.closest('[data-bulk]');if(b){let g=0,n=0;for(const it of bulkList(b.dataset.bulk)){const v=sellPrice(it);g+=v;n++;contRemove(P.bag,it);addBuyback(it,v)}P.gold+=g;toast(`Sold ${n} item${n===1?'':'s'} for ${fmt(g)} gold`,'#ffd98a');hideTip();rerender();return}
  const u=e.target.closest('[data-up]');if(u){const k=u.dataset.up,U=UPG[k],c=U.costs[P[k].rows-U.base];if(P.gold>=c&&P[k].rows<U.max){P.gold-=c;P[k].rows++;toast(U.n+' upgraded!','#ffd98a');rerender()}return}
  if(e.target.closest('[data-act="vgoods"]')){G.mkMode='fenn';openPanel('market');return}
  if(e.target.closest('[data-act="restock"]')){const c=restockCost();if(P.gold>=c){P.gold-=c;refreshShop();rerender()}}
 });
 p.body.addEventListener('mousemove',e=>{if(G.heldItem){hideTip();return}const r=e.target.closest('.srow');if(r){if(r.dataset.bbid){const b=(P.shop.bb||[]).find(x=>x.it.id==r.dataset.bbid);if(b)showItemTip(b.it,'shop',e,b.price)}else{const it=byId(r.dataset.sid);if(it)showItemTip(it,'shop',e,true)}}else hideTip()});
 p.body.addEventListener('mouseleave',hideTip);
 p.body.addEventListener('contextmenu',e=>e.preventDefault());
}
function buyItem(id){
 const it=P.shop.stock.find(i=>i.id==id);if(!it)return;const pr=buyPrice(it);
 if(P.gold<pr){toast('Not enough gold','#ff9a9a');return}
 if(!giveItem(it,{fromWorld:false})){toast('Your backpack is full','#ff9a9a');return}
 P.gold-=pr;P.shop.stock=P.shop.stock.filter(x=>x!==it);hideTip();toast('Purchased '+it.name,RAR[it.rar].c);rerender();
}
/* ---- stash ---- */
function renderStash(){PANELS.stash.body.innerHTML=`<h4 class="sh">Stash <span style="text-transform:none;letter-spacing:0">(${P.stash.cols}×${P.stash.rows})</span><button class="btn sortbtn" data-sort="stash" title="Tidy this grid: gear by slot and rarity, then relics, packs and resources">Auto sort</button></h4>${gridHTML('stash')}<div class="dim" style="font-size:11px;margin-top:6px">Items here are always safe. Right-click or Shift-click to move items between stash and backpack. Upgrade the stash at the Merchant.</div>`}
/* ---- guild ---- */
const maxContracts=()=>3+Math.max(0,...vBlds('guildhall').map(b=>b.lv));
const ghBonus=()=>1+.1*Math.max(0,...vBlds('guildhall').map(b=>b.lv));
function rresText(m){return m.rres?Object.keys(m.rres).map(k=>`${m.rres[k]} ${VR[k].n.toLowerCase()}`).join(', '):''}
function rewardText(m){return `${fmt(m.gold)}g · ${fmt(m.xp)} xp${m.renown?` · ${Math.round(m.renown*ghBonus())} renown`:''}${m.rres?` · ${rresText(m)}`:''}${m.item?` · <span style="color:${RAR[m.item.rar].c}">${RAR[m.item.rar].n} gear</span>`:''}`}
function renderGuild(){
 const M=P.missions;let h=`<h4>Active contracts (${M.active.length}/${maxContracts()})</h4>`;
 if(!M.active.length)h+='<div class="dim" style="margin-bottom:8px">No contracts accepted. Take one from the board below, then dive to the listed floors.</div>';
 for(const m of M.active)h+=`<div class="mission" style="border-color:${m.done?'#5be38a':'var(--line)'}"><h5>${esc(m.title)}</h5><div class="dim">${esc(m.desc)}</div><div class="pbar" style="margin:5px 0"><i style="width:${m.have/m.need*100}%;background:${m.done?'#5be38a':'var(--gold)'}"></i></div><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span>${m.have}/${m.need} · <span class="gold">${rewardText(m)}</span></span><span>${m.done?`<button class="btn gold" data-turn="${m.id}">Turn in</button>`:''} <button class="btn" data-drop="${m.id}">Abandon</button></span></div></div>`;
 h+=`<h4 style="margin-top:10px">Mission board</h4>`;
 for(const m of M.board)h+=`<div class="mission"><h5>${esc(m.title)}</h5><div class="dim">${esc(m.desc)}</div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px"><span class="gold">${rewardText(m)}</span><button class="btn" data-take="${m.id}"${M.active.length>=maxContracts()?' disabled':''}>Accept</button></div></div>`;
 PANELS.guild.body.innerHTML=h;
}
function bindGuild(p){
 p.body.addEventListener('click',e=>{
  const M=P.missions,t=e.target.closest('[data-take]'),d=e.target.closest('[data-drop]'),r=e.target.closest('[data-turn]');
  if(t){const m=M.board.find(x=>x.id==t.dataset.take);if(m&&M.active.length<maxContracts()){m.have=0;m.done=false;m.placed=false;M.active.push(m);M.board=M.board.filter(x=>x!==m);updateQuest();rerender()}}
  else if(d){M.active=M.active.filter(x=>x.id!=d.dataset.drop);updateQuest();rerender()}
  else if(r){const m=M.active.find(x=>x.id==r.dataset.turn);if(!m||!m.done)return;
   if(m.item){const it=makeItem(wpick(SLOTS,s=>SLOT_W[s]),m.item.ilvl,m.item.rar);if(!giveItem(it,{fromWorld:false})){toast('Make room in your backpack for the reward.','#ff9a9a');return}toast('Reward: '+it.name,RAR[it.rar].c)}
   P.gold+=m.gold;xpGain(m.xp);M.active=M.active.filter(x=>x!==m);
   if(m.renown)V.renown+=Math.round(m.renown*ghBonus());if(m.rres)for(const k in m.rres)vAdd(k,m.rres[k]);vGoalsCheck();
   const nb=genMissions(Math.min(BIOMES.length-1,biomeIdx(P.maxDepth))).find(x=>x.type===m.type);if(nb)M.board.push(nb);
   toast(`Contract complete! +${fmt(m.gold)} gold`,'#ffd98a');updateQuest();rerender()}
 });
}
/* ---- gem cutter ---- */
function gemMaxLevel(){return Math.min(20,1+Math.floor(P.lvl/3))}
function gemUpCost(id){return Math.round(100*Math.pow(P.gl[id]||1,1.7))}
function renderGems(){
 const tab=G.gemTab||'sk';
 let h=`<div class="tabs"><button class="tab${tab==='sk'?' on':''}" data-tab="sk">Skill gems</button><button class="tab${tab==='su'?' on':''}" data-tab="su">Support gems</button><span class="gold" style="margin-left:auto;align-self:center"><i class="coin"></i>${fmt(P.gold)}</span></div>`;
 h+=`<div class="dim" style="font-size:11px;margin-bottom:6px">Oro sells gems for characters of the right level. Skills are slotted in the Skills panel (K). Supports link into their sockets and change how a skill works.</div>`;
 if(tab==='sk'){
  for(const id of SKORDER){const s=SK[id],own=P.owned[id],L=P.gl[id]||1,locked=P.lvl<s.unlock;
   h+=`<div class="gem"><span class="gi" style="background:${s.col}"></span><span class="gt"><b style="color:${s.col}">${s.n}</b> ${own?`<span class="dim">· Lv ${L}</span>`:''}<div>${s.tags.join(' · ')}${s.needs?` · needs ${s.needs==='bow'?'a bow':'a melee weapon'}`:''}</div><div>${s.d}</div></span>
   ${own?(L>=gemMaxLevel()?`<span class="dim" style="font-size:11px">Max for Lv ${P.lvl}</span>`:`<button class="btn" data-lv="${id}"${P.gold<gemUpCost(id)?' disabled':''}>Level up ${fmt(gemUpCost(id))}g</button>`):`<button class="btn gold" data-buy="sk:${id}"${locked||P.gold<s.price?' disabled':''}>${locked?'Lv '+s.unlock:fmt(s.price)+'g'}</button>`}</div>`}
 }else{
  for(const id of SUPORDER){const s=SUP[id],own=P.sup[id],locked=P.lvl<s.unlock;
   h+=`<div class="gem"><span class="gi" style="background:linear-gradient(135deg,#9a8aff,#4a3a9a)"></span><span class="gt"><b>${s.n}</b><div>${s.tags.length?'Works with: '+s.tags.join(', '):'Works with any skill'}</div><div>${s.d}</div></span>
   ${own?'<span class="dim">Owned</span>':`<button class="btn gold" data-buy="su:${id}"${locked||P.gold<s.price?' disabled':''}>${locked?'Lv '+s.unlock:fmt(s.price)+'g'}</button>`}</div>`}
 }
 PANELS.gems.body.innerHTML=h;
}
function bindGems(p){
 p.body.addEventListener('click',e=>{
  const t=e.target.closest('[data-tab]');if(t){G.gemTab=t.dataset.tab;renderGems();return}
  const b=e.target.closest('[data-buy]');if(b){const [k,id]=b.dataset.buy.split(':'),it=k==='sk'?SK[id]:SUP[id];if(P.gold>=it.price&&P.lvl>=it.unlock){P.gold-=it.price;if(k==='sk')P.owned[id]=1;else P.sup[id]=1;toast(it.n+' acquired','#7affff');sfx('buy');rerender()}return}
  const l=e.target.closest('[data-lv]');if(l){const id=l.dataset.lv,c=gemUpCost(id);if(P.gold>=c&&(P.gl[id]||1)<gemMaxLevel()){P.gold-=c;P.gl[id]=(P.gl[id]||1)+1;recalc();toast(`${SK[id].n} is now level ${P.gl[id]}`,'#7affff');sfx('upgrade');rerender()}}
 });
}
/* ---- abyss gate ---- */
function renderGate(){
 const camps=[...new Set([1,...P.camps])].sort((a,b)=>a-b);
 let h=`<div class="dim" style="margin-bottom:8px">Choose where to begin. Lantern Camps (every 5th floor) and floors beyond cleared Guardians unlock as you reach them. Every 5 floors you may return home safely; every 10 floors a Guardian waits.</div>`;
 for(const c of camps){const start=c%10===0?c+1:c,B=biomeOf(start),rec=Math.round(start*1.25+1),warn=P.lvl<rec-4;
  h+=`<div class="mission" style="display:flex;align-items:center;gap:10px;justify-content:space-between"><div><h5>Floor ${start} — ${B.n}</h5><div class="dim">${B.sub}${c%10===0?' · past the Guardian of floor '+c:''}${c%5===0&&c%10?' · Lantern Camp':''}</div><div style="color:${warn?'#ff9a9a':'#8ad0a0'}">Recommended level ~${rec}${warn?' — dangerous!':''}</div></div><button class="btn gold" data-go="${start}">Descend</button></div>`}
 h+=`<div class="dim" style="margin-top:8px;font-size:12px">Deepest floor: <b class="gold">${P.stats.deepest}</b> · Delvers lost: ${P.stats.deaths} · Foes slain: ${fmt(P.stats.kills)}</div>`;
 const nb=P.bag.items.filter(e=>e.it.kind==='gear'&&e.it.rar>=3).length;
 h+=`<div class="dim" style="font-size:12px;margin-top:4px">Reminder: only equipped gear and safe slots survive death.</div>`;
 PANELS.gate.body.innerHTML=h;
}
function bindGate(p){p.body.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)startDive(+b.dataset.go)})}
/* ---- help / menu ---- */
function renderHelp(){
 PANELS.help.body.innerHTML=`<div style="max-width:520px;line-height:1.55">
 <h4>How a delve works</h4>
 <p style="margin:0 0 8px">Take a contract at the Guild, step through the Abyss Door, and fight your way down. Find the stairs on each floor. Every 5th floor is a Lantern Camp with a lift home; every 10th holds a Guardian.</p>
 <p style="margin:0 0 8px"><b class="gold">Loot is at risk.</b> Anything you pick up during a dive is lost if you die, except what you have equipped and what sits in your <span style="color:#6fe0a0">safe slots</span>. Press I and Shift-click valuable finds into the safe grid. Go home from a camp or Guardian floor to keep everything.</p>
 <p style="margin:0 0 8px">Sell loot to Fenn, buy gear, buy gems from Oro, and spend passive points (P) as you level. Rarity runs Normal, Uncommon, Rare, Epic, Legendary, Mythic. More substats each tier; Mythic adds a unique power.</p>
 <h4>Controls</h4>
 <div class="statgrid"><span>WASD</span><span>Move</span><span>Left click</span><span>Walk, or attack the enemy under the cursor (switch to WASD only in the Esc menu)</span><span>Shift + click</span><span>Attack in place</span><span>Ctrl + click</span><span>Sell an item while the merchant is open, or drop it in the Abyss</span><span>Right click, Q, E, R</span><span>Use skills 2 to 5</span><span>Space</span><span>Dash</span><span>1 / 2</span><span>Life / mana flask</span><span>F or click</span><span>Interact, pick up</span><span>Tab</span><span>Overlay map (you can keep moving)</span><span>Z</span><span>Hide or show item labels</span><span>I / P / K / C</span><span>Bag / Passives / Skills / Stats</span><span>Mouse wheel</span><span>Zoom</span><span>Esc</span><span>Close panels / menu</span></div></div>`;
}
function renderMenu(){
 const dive=G.mode==='dive';
 if(G.menuView==='home'&&dive){
  const nb=P.bag.items.length,ns=P.safe.items.length,gl=Math.floor(P.gold*GOLD_PENALTY);
  PANELS.menu.body.innerHTML=`<div style="display:flex;flex-direction:column;gap:10px;width:min(360px,80vw)"><h4 style="margin:0;color:#ff9a9a">Return to Home?</h4>
  <div class="warnbox"><b>Are you sure?</b> Leaving this way is not a safe extraction.<br>You will lose <b>everything in your backpack (${nb} item${nb===1?'':'s'})</b> and <b>your safe slots (${ns} item${ns===1?'':'s'})</b>, and <b>15% of your gold (${fmt(gl)}g)</b>. Only your equipped gear is kept.<div class="dim" style="margin-top:6px">Use a Lantern Camp (every 5th floor) or a Guardian's lift to go home without losing anything.</div></div>
  <div style="display:flex;gap:8px"><button class="btn danger" data-m="homeyes" style="flex:1">Yes, lose it all</button><button class="btn gold" data-m="homeno" style="flex:1">No, keep delving</button></div></div>`;
  return;
 }
 PANELS.menu.body.innerHTML=`<div style="display:flex;flex-direction:column;gap:8px;min-width:260px"><button class="btn" data-m="resume">Resume</button><button class="btn" data-m="help">How to play</button><button class="btn" data-m="save">Save game</button>
 <div class="mopt"><span class="dim">Movement</span><div class="seg"><button class="${OPT.click?'on':''}" data-mv="click">Click to move</button><button class="${OPT.click?'':'on'}" data-mv="wasd">WASD only</button></div>
 <small class="dim">${OPT.click?'Left click walks to the spot or attacks the enemy under the cursor. WASD works too.':'Move with WASD only. Left click just fires your main skill at the cursor.'}</small></div>
 <label class="dim" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="optShow"${G.showAll?' checked':''}> Always show every item label</label>
 ${audMenuHTML()}
 ${dive?'<button class="btn danger" data-m="home">Return to Home…</button><div class="dim" style="font-size:11px;max-width:290px">Leaves the Abyss at once, but costs your backpack, your safe slots and 15% of your gold. Camp and Guardian lifts are free.</div>':''}
 <button class="btn" data-m="title">Save and quit to title</button><div class="dim" style="font-size:11px;max-width:290px">Progress saves automatically in town and at each new floor. Quitting during a dive counts as fleeing: unsecured loot from that dive and 15% of your gold are lost when you return.</div></div>`;
}
function bindMenu(p){
 p.body.addEventListener('click',e=>{
  const mv=e.target.closest('[data-mv]');if(mv){OPT.click=mv.dataset.mv==='click';saveOpt();const pl=G.pl;if(pl){pl.path=null;pl.goal=null}renderMenu();return}
  const b=e.target.closest('[data-m]');if(!b)return;const m=b.dataset.m;
  if(m==='resume')closePanels();else if(m==='help')openPanel('help');else if(m==='save'){saveGame();toast('Game saved','#7affd0')}
  else if(m==='home'){G.menuView='home';renderMenu()}
  else if(m==='homeno'){G.menuView=null;renderMenu()}
  else if(m==='homeyes'){G.menuView=null;fleeHome()}
  else if(m==='title'){saveGame();location.reload()}});
 p.body.addEventListener('change',e=>{if(e.target.id==='optShow')G.showAll=e.target.checked});audMenuBind(p.body);
}
/* ---- skills ---- */
function skillSummary(i){
 const c=G.calc[i],s=P.slots[i];if(!c)return '<span class="dim">Empty slot</span>';
 const sk=c.sk,bits=[];
 if(c.dps>0)bits.push(`<b class="gold">${fmt(c.dps)}</b> DPS`);
 if(c.hit>0)bits.push(`${fmt(c.hitMin)}–${fmt(c.hitMax)} per hit`);
 bits.push(`${(c.rate).toFixed(2)}/s`);bits.push(`${c.cost} ${PS.f.blood?'life':'mana'}`);
 if(c.critCh>0&&c.hit>0)bits.push(`${(c.critCh*100).toFixed(0)}% crit`);
 if(c.proj>1&&sk.kind==='proj')bits.push(`${c.proj} projectiles`);
 if(c.chain>0)bits.push(`${c.chain} chains`);
 if(sk.kind==='summon')bits.push(`up to ${c.minionMax} minions`);
 {const ct=Object.keys(c.cot||{});if(ct.length)bits.push(`<span style="color:#9ae6ff">auto-casts on ${ct.join(', ')} for ${+(c.cost*COT_COST).toFixed(1)} ${PS.f.blood?'life':'mana'}</span>`)}
 let w='';if(!skillUsable(s.id))w=`<div style="color:#ff9a9a">Needs ${sk.needs==='bow'?'a bow':'a melee weapon'} equipped.</div>`;
 return `<div>${bits.join(' · ')}</div>${w}`;
}
function renderSkills(){
 const nS=socketCount();
 let h=`<div class="dim" style="font-size:12px;margin-bottom:8px">Assign skills to your five buttons. Each skill has ${nS} support sockets (more at higher levels). Supports must suit the skill's tags.</div>`;
 for(let i=0;i<5;i++){
  const s=P.slots[i];
  h+=`<div class="mission"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b style="font:600 14px var(--ui);color:var(--gold2);min-width:36px">${KEYN[i]}</b><select data-skill="${i}"><option value="">— empty —</option>${SKORDER.filter(k=>P.owned[k]).map(k=>`<option value="${k}"${s.id===k?' selected':''}>${SK[k].n} (Lv ${P.gl[k]||1})</option>`).join('')}</select>${s.id?`<span class="dim" style="font-size:11px">${SK[s.id].d}</span>`:''}</div>`;
  if(s.id){h+='<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0">';
   for(let j=0;j<nS;j++){const cur=s.sup[j]||'';
    h+=`<select data-sup="${i}:${j}"><option value="">(support socket ${j+1})</option>${SUPORDER.filter(k=>P.sup[k]&&supOK(k,s.id)&&(k===cur||!s.sup.includes(k))).map(k=>`<option value="${k}"${cur===k?' selected':''}>${SUP[k].n}</option>`).join('')}</select>`}
   h+='</div>';
   const sups=(s.sup||[]).filter(Boolean);if(sups.length)h+=`<div class="dim" style="font-size:11px;margin-bottom:4px">${sups.map(k=>`<b>${SUP[k].n}:</b> ${SUP[k].d}`).join('<br>')}</div>`;
  }
  h+=skillSummary(i)+'</div>';
 }
 PANELS.skills.body.innerHTML=h;
}
function bindSkills(p){
 p.body.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset.skill!=null){const i=+t.dataset.skill,v=t.value||null;
   if(v)for(let k=0;k<5;k++)if(k!==i&&P.slots[k].id===v)P.slots[k]={id:null,sup:[]};
   P.slots[i]={id:v,sup:v?P.slots[i].sup.filter(x=>x&&supOK(x,v)):[]}}
  else if(t.dataset.sup){const [i,j]=t.dataset.sup.split(':').map(Number);const a=P.slots[i].sup;a[j]=t.value||null}
  t.blur();recalc();refreshHud();renderSkills();sfx(t.value?'socket':'item_place');
 });
}
/* ---- character stats ---- */
function renderChar(){
 const S=PS,pl=G.pl,raw=20+P.lvl*4,red=Math.round(clamp(S.armorT/(S.armorT+12*raw+60),0,.85)*100);
 const rows=[['Level',`${P.lvl}${P.lvl<MAXLVL?` (${fmt(P.xp)} / ${fmt(xpNeed(P.lvl))} xp)`:''}`],['Maximum life',fmt(S.maxLife)],['Maximum mana',S.f.blood?'None (Blood Magic)':fmt(S.maxMana)],['Life regeneration',S.regenLife.toFixed(1)+'/s'],['Mana regeneration',S.manaRegen.toFixed(1)+'/s'],['Armour',`${fmt(S.armorT)} (${red}% vs a typical hit)`],['Dodge',S.dodgeT.toFixed(0)+'%'],['Block',S.blockT.toFixed(0)+'%'],
  ['Fire resistance',S.res.fire+'%'],['Cold resistance',S.res.cold+'%'],['Lightning resistance',S.res.light+'%'],['Poison resistance',S.res.pois+'%'],['Movement speed',Math.round(S.speed*100)+'%'],['Gold found',`+${S.goldFind||0}%`],['Item rarity',`+${S.itemRarity||0}%`],['Item quantity',`+${S.itemQty||0}%`]];
 let h=`<div class="row" style="flex-wrap:wrap"><div style="flex:1;min-width:280px"><h4>Defences and vitals</h4><div class="statgrid">${rows.map(r=>`<span>${r[0]}</span><span>${r[1]}</span>`).join('')}</div></div>`;
 const other=[];for(const k in S){if(!ST[k]||typeof S[k]!=='number'||!S[k])continue;if(['life','mana','armor','lifeRegen','manaRegen'].includes(k))continue;other.push(statText(k,S[k]))}
 for(const t of ['phys','fire','cold','light','pois']){const a=S.addR[t];if(a[1])other.push(`Adds ${a[0]}–${a[1]} ${({phys:'Physical',fire:'Fire',cold:'Cold',light:'Lightning',pois:'Poison'})[t]} Damage`)}
 h+=`<div style="flex:1;min-width:280px"><h4>Offence and utility</h4><div style="line-height:1.55">${other.join('<br>')||'<span class="dim">Nothing yet. Equip gear and spend passive points.</span>'}</div></div></div>`;
 const my=Object.keys(S.my).map(k=>MYTH[k]).filter(Boolean),ks=TREE.nodes.filter(n=>n.t==='k'&&P.tree.includes(n.id));
 if(my.length)h+=`<h4 style="margin-top:10px">Mythic powers</h4>`+my.map(m=>`<div class="tip-my"><b>✦ ${m.n}</b> — ${m.d}</div>`).join('');
 if(ks.length)h+=`<h4 style="margin-top:10px">Keystones</h4>`+ks.map(n=>`<div class="tip-my" style="border-color:#e8b85a;color:#ffe3a8;background:rgba(232,184,90,.1)"><b>${n.name}</b> — ${n.d}</div>`).join('');
 h+=`<div class="dim" style="margin-top:10px;font-size:12px">Foes slain ${fmt(P.stats.kills)} · Deaths ${P.stats.deaths} · Deepest floor ${P.stats.deepest} · Gold earned ${fmt(P.stats.gold)}</div>`;
 PANELS.char.body.innerHTML=h;
}
/* ---- passive tree ---- */
const TV={cx:0,cy:0,s:.7,w:0,h:0,drag:null,hover:null,q:'',dpr:1,moved:0};
const respecCost=()=>Math.round(10+P.lvl*8);
function treeHdr(){const a=$('tPts');if(a)a.textContent=P.points;const b=$('tInfo');if(b)b.textContent=`${P.tree.length} allocated · refund costs ${fmt(respecCost())}g (town only)`}
function renderTree(){
 const p=PANELS.tree;
 p.body.style.display='flex';p.body.style.flexDirection='column';
 p.body.innerHTML=`<div style="display:flex;gap:12px;align-items:center;margin-bottom:6px;flex-wrap:wrap"><span>Passive points: <b class="gold" id="tPts" style="font-size:18px"></b></span><span class="dim" id="tInfo"></span><input id="tSearch" placeholder="Search passives…" value="${esc(TV.q)}" style="background:#0a0d1e;color:var(--ink);border:1px solid var(--line2);padding:4px 8px;font:inherit;min-width:170px"><button class="btn" id="tCenter">Re-center</button></div><div id="treewrap"><canvas id="tree"></canvas></div><div class="dim" style="font-size:11px;margin-top:4px">Left-click a glowing passive to allocate · Right-click to refund · Drag to pan · Mouse wheel to zoom</div>`;
 treeHdr();
 const cv=$('tree'),wrap=$('treewrap');
 const fit=()=>{TV.dpr=Math.min(2,devicePixelRatio||1);TV.w=wrap.clientWidth;TV.h=wrap.clientHeight;cv.width=TV.w*TV.dpr;cv.height=TV.h*TV.dpr};
 fit();
 if(!TV.init||TV.reset){TV.init=1;TV.reset=0;TV.cx=0;TV.cy=0;TV.s=clamp(Math.min(TV.w,TV.h)/1180,.28,1.2)}
 $('tCenter').onclick=()=>{TV.reset=1;TV.cx=0;TV.cy=0;TV.s=clamp(Math.min(TV.w,TV.h)/1180,.28,1.2)};
 $('tSearch').oninput=e=>{TV.q=e.target.value.trim().toLowerCase()};
 $('tSearch').onkeydown=e=>e.stopPropagation();
 const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 const hit=(mx,my)=>{let best=null,bd=1e9;for(const n of TREE.nodes){const sx=(n.x-TV.cx)*TV.s+TV.w/2,sy=(n.y-TV.cy)*TV.s+TV.h/2,d=Math.hypot(sx-mx,sy-my),r=Math.max(8,n.r*TV.s+3);if(d<r&&d<bd){bd=d;best=n}}return best};
 cv.onmousedown=e=>{const [x,y]=pos(e);TV.drag={x,y,cx:TV.cx,cy:TV.cy,b:e.button};TV.moved=0;e.preventDefault()};
 cv.oncontextmenu=e=>e.preventDefault();
 cv.onmousemove=e=>{const [x,y]=pos(e);
  if(TV.drag){const dx=x-TV.drag.x,dy=y-TV.drag.y;TV.moved=Math.max(TV.moved,Math.hypot(dx,dy));if(TV.moved>6){TV.cx=TV.drag.cx-dx/TV.s;TV.cy=TV.drag.cy-dy/TV.s;hideTip();return}}
  const n=hit(x,y);TV.hover=n;cv.style.cursor=n?'pointer':'grab';
  if(n){const kind=n.t==='k'?'Keystone':n.t==='n'?'Notable passive':n.t==='start'?'Origin':'Passive',al=treeHas(n.id);
   showTip(`<div class="tip-h" style="color:${n.col};border-color:${n.col}"><b>${n.name||nodeLabel(n)||'Minor passive'}</b><span>${kind}${al?' · allocated':''}</span></div><div class="tip-s">${nodeText(n)}</div><div class="tip-g">${al?(n.t==='start'?'':'Right-click to refund'):canAlloc(n.id)?'<b>Click to allocate</b> (1 point)':P.points<=0?'No points left':'Not connected yet'}</div>`,e.clientX,e.clientY)}else hideTip()};
 cv.onmouseleave=()=>{TV.hover=null;hideTip()};
 if(TV.up)removeEventListener('mouseup',TV.up);TV.drag=null;
 addEventListener('mouseup',TV.up=e=>{
  if(!TV.drag)return;const d=TV.drag;TV.drag=null;
  if(TV.moved<=6&&e.target===cv){const [x,y]=pos(e),n=hit(x,y);if(n)treeClick(n,d.b===2)}});
 cv.onwheel=e=>{e.preventDefault();const [x,y]=pos(e),wx=(x-TV.w/2)/TV.s+TV.cx,wy=(y-TV.h/2)/TV.s+TV.cy;TV.s=clamp(TV.s*(e.deltaY<0?1.15:1/1.15),.22,2.6);TV.cx=wx-(x-TV.w/2)/TV.s;TV.cy=wy-(y-TV.h/2)/TV.s};
 if(!TV.loop){TV.loop=1;(function lp(){if(!PANELS.tree.open){TV.loop=0;return}drawTree();requestAnimationFrame(lp)})()}
}
function treeClick(n,right){
 if(!right){
  if(treeHas(n.id))return;
  if(P.points<=0){toast('No passive points left.','#ff9a9a');return}
  if(!canAlloc(n.id)){toast('Passives must connect to ones you already own.','#ff9a9a');return}
  P.tree.push(n.id);P.points--;recalc();treeHdr();
 }else{
  if(!P.tree.includes(n.id))return;
  if(G.mode!=='town'){toast('You can only refund passives in town.','#ffb04a');return}
  if(!canRefund(n.id)){toast('Refunding that would cut off other passives.','#ff9a9a');return}
  const c=respecCost();if(P.gold<c){toast(`Refunding costs ${c} gold.`,'#ff9a9a');return}
  P.gold-=c;P.tree=P.tree.filter(x=>x!==n.id);P.points++;recalc();treeHdr();
 }
 if(TV.hover)TV.hover=null;hideTip();
}
function nodeHay(n){if(!n._h)n._h=((n.name||'')+' '+nodeText(n).replace(/<[^>]+>/g,' ')+' '+(n.t==='k'?'keystone':n.t==='n'?'notable':'')).toLowerCase();return n._h}
function drawTree(){
 const cv=$('tree');if(!cv)return;const g=cv.getContext('2d'),dpr=TV.dpr,s=TV.s,w=TV.w,h=TV.h;
 g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#05060c';g.fillRect(0,0,w,h);
 const X=x=>(x-TV.cx)*s+w/2,Y=y=>(y-TV.cy)*s+h/2,t=performance.now()/1000;
 // regional glows
 THEMES.forEach((T,r)=>{const a=(r*30-90)*Math.PI/180,gx=X(Math.cos(a)*300),gy=Y(Math.sin(a)*300),rad=300*s;const gr=g.createRadialGradient(gx,gy,0,gx,gy,rad);gr.addColorStop(0,T.col+'26');gr.addColorStop(1,T.col+'00');g.fillStyle=gr;g.fillRect(gx-rad,gy-rad,rad*2,rad*2)});
 g.lineCap='round';
 for(const n of TREE.nodes)for(const m of n.adj){if(m<n.id)continue;const o=TREE.byId[m],a=treeHas(n.id),b=treeHas(o.id);
  g.beginPath();g.moveTo(X(n.x),Y(n.y));g.lineTo(X(o.x),Y(o.y));
  if(a&&b){g.strokeStyle='#ffd98a';g.lineWidth=Math.max(2,3.4*s)}else if(a||b){g.strokeStyle='#6a76b8';g.lineWidth=Math.max(1.5,2.4*s)}else{g.strokeStyle='#232a52';g.lineWidth=Math.max(1,2*s)}g.stroke()}
 const q=TV.q;
 for(const n of TREE.nodes){
  const x=X(n.x),y=Y(n.y);if(x<-30||y<-30||x>w+30||y>h+30)continue;
  const al=treeHas(n.id),av=!al&&canAlloc(n.id),r=Math.max(3.5,n.r*s),match=q&&nodeHay(n).includes(q);
  if(match){g.beginPath();g.arc(x,y,r+8+Math.sin(t*6)*2,0,6.283);g.fillStyle='rgba(255,255,255,.28)';g.fill()}
  g.beginPath();
  if(n.t==='k'){g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath()}else g.arc(x,y,r,0,6.283);
  if(al){g.shadowColor=n.col;g.shadowBlur=12*Math.min(1.5,s+.3);g.fillStyle=n.col;g.fill();g.shadowBlur=0;g.lineWidth=2;g.strokeStyle='#fff';g.stroke()}
  else{g.fillStyle=av?'#1b2250':'#0d1130';g.fill();g.lineWidth=n.t==='s'?1.5:2.5;g.strokeStyle=av?n.col:(n.t==='s'?'#2c3566':n.col+'66');g.globalAlpha=av?.6+.4*Math.sin(t*4+n.id):1;g.stroke();g.globalAlpha=1}
  if(n.t==='n'||n.t==='k'){g.beginPath();g.arc(x,y,r*.45,0,6.283);g.fillStyle=al?'#fff':n.col+'88';g.fill()}
  if(TV.hover===n){g.beginPath();g.arc(x,y,r+4,0,6.283);g.strokeStyle='#fff';g.lineWidth=1.5;g.stroke()}
  if(n.t==='k'&&s>.4||n.t==='n'&&s>(n.reg===-2?1.3:.85)||n.t==='s'&&s>1.7){const lb=nodeLabel(n);if(lb){g.font=`600 ${Math.round(Math.max(10,11*Math.min(1.5,s)))}px Rubik,sans-serif`;g.textAlign='center';g.lineWidth=3;g.strokeStyle='#000';g.strokeText(lb,x,y+r+12);g.fillStyle=al?'#fff':'#9aa4d8';g.fillText(lb,x,y+r+12)}}
 }
 g.font='600 15px "Pixelify Sans",sans-serif';g.textAlign='center';
 THEMES.forEach((T,r)=>{const a=(r*30-90)*Math.PI/180,x=X(Math.cos(a)*512),y=Y(Math.sin(a)*512);g.fillStyle=T.col;g.globalAlpha=.8;g.fillText(T.n.toUpperCase(),x,y);g.globalAlpha=1});
}
/* ---- create all panels ---- */
function initPanels(){
 const left={left:'10px',top:'10px'},right={right:'10px',top:'10px'};
 const mk=(n,t,css,r)=>mkPanel(n,t,css,r);
 const inv=mk('inv','Inventory',right,renderInv);bindItems(inv.body);
 const shop=mk('shop','Fenn\'s Wares',Object.assign({width:'420px'},left),renderShop);bindShop(shop);
 const st=mk('stash','Stash',Object.assign({},left),renderStash);bindItems(st.body);
 const gu=mk('guild','Adventurers\' Guild',Object.assign({width:'460px'},left),renderGuild);bindGuild(gu);
 const ge=mk('gems','Oro the Gem Cutter',Object.assign({width:'500px'},left),renderGems);bindGems(ge);
 const ga=mk('gate','The Abyss Door',{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'520px'},renderGate);bindGate(ga);
 const he=mk('help','How to play',{left:'50%',top:'50%',transform:'translate(-50%,-50%)'},renderHelp);
 const me=mk('menu','Menu',{left:'50%',top:'50%',transform:'translate(-50%,-50%)'},renderMenu);bindMenu(me);
 const sk=mk('skills','Skills and supports',{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(700px,96vw)'},renderSkills);bindSkills(sk);
 const ch=mk('char','Character',{left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(760px,96vw)'},renderChar);
 const tr=mk('tree','Passive tree',{left:'10px',right:'10px',top:'10px',bottom:'10px'},renderTree);
 tr.el.style.maxHeight='none';
 initVillagePanels();
 // HUD buttons
 document.querySelectorAll('#menubtns .mb').forEach(b=>b.onclick=()=>togglePanel(b.dataset.p));
 $('skills').addEventListener('click',e=>{const s=e.target.closest('[data-s]'),f=e.target.closest('[data-fl]'),d=e.target.closest('[data-dash]');
  if(f)useFlask(f.dataset.fl);else if(d)doDash();else if(s)togglePanel('skills')});
 document.addEventListener('mousedown',e=>{if(e.target.tagName==='SELECT'||e.target.tagName==='OPTION')return});
}

addEventListener('keydown',e=>{
 if(!G.panel||e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;
 if(e.code!=='Delete'&&e.code!=='Backspace')return;
 if(G.panel==='tree'||G.panel==='skills'||G.panel==='menu'||G.panel==='char'||G.panel==='shop'||G.mode!=='dive')return;
 e.preventDefault();
 if(G.heldItem)dropItem(G.heldItem.it,'held');else if(G.invHover&&G.invHover.it&&G.invHover.from!=='eq'&&P[G.invHover.from])dropItem(G.invHover.it,G.invHover.from);
});
