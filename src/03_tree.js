'use strict';
/* ===== passive tree: 12 regions radiating from the Awakening, bridged by hybrid nodes ===== */
const THEMES=[
 {n:'Bladedancer',col:'#9fe0ff',small:[{incMelee:6},{atkSpeed:3},{incPhys:6}],
  nota:[['Razor Winds',{atkSpeed:8,incMelee:12}],['Whetted Edge',{incPhys:18,critInc:15}],['Dancing Steel',{atkSpeed:6,moveSpeed:6,incMelee:8}],['Blade Ward',{dodge:3,incMelee:10,life:20}],['Cyclone Mastery',{incArea:14,atkSpeed:6,incMelee:8}]],
  key:['Whirling Dervish','dervish','Spin skills deal 30% more damage and no longer slow you, but you cannot block.'],key2:['Glass Cannon','glass','40% more damage, but 50% less maximum life.']},
 {n:'Breaker',col:'#ffb86b',small:[{incArea:5},{incMelee:6},{life:14}],
  nota:[['Tectonic Fury',{incArea:16,incMelee:10}],['Earthshaker',{incPhys:20,life:30}],['Stonebreaker',{incMelee:14,critMulti:12}],["Titan's Grip",{atkSpeed:5,incMelee:12,lifePct:3}],['Aftershock',{incArea:12,cdr:10}]],
  key:['Seismic Fury','seismic','Slam and Seismic Wave skills trigger an aftershock repeating 60% of the damage, but are 15% slower.']},
 {n:'Marksman',col:'#d7f3a0',small:[{incProj:6},{atkSpeed:3},{critInc:8}],
  nota:[['Splitting Arrows',{projCount:1,incProj:6}],['Eagle Eye',{critInc:30,critMulti:15}],['Gale Quiver',{atkSpeed:8,incProj:14}],['Piercing Gaze',{pierce:1,incProj:12}],["Hunter's Focus",{incProj:18,moveSpeed:4}]],
  key:['Arrowstorm','arrow','Projectile attacks fire 2 additional projectiles, but deal 25% less damage.']},
 {n:'Pyromancer',col:'#ff8a3a',small:[{incFire:6},{igniteCh:5},{incDot:6}],
  nota:[['Kindled Soul',{incFire:20,igniteCh:10}],['Cinderstorm',{incSpell:12,incFire:12,castSpeed:4}],['Slow Burn',{incDot:25,pen:5}],['Flame Heart',{addFire:6,incFire:8}],['Molten Core',{incFire:15,lifeRegen:1.5,resF:15}]],
  key:['Wildfire','wildfire','Ignited enemies spread their fire to nearby enemies when they die.']},
 {n:'Frostweaver',col:'#9fe6ff',small:[{incCold:6},{chillCh:6},{mana:10}],
  nota:[['Rime Touch',{incCold:20,chillCh:12}],['Glacial Mind',{incSpell:12,mana:30,manaRegen:1}],['Permafrost',{incCold:15,critInc:20}],['Shatterpoint',{critMulti:20,incCold:10}],['Frozen Aura',{resC:20,incArea:8,incCold:8}]],
  key:['Absolute Zero','abszero','Chilled enemies take 25% more damage and may freeze when hit. +30% chance to chill.']},
 {n:'Stormcaller',col:'#ffe94a',small:[{incLight:6},{shockCh:6},{castSpeed:3}],
  nota:[['Static Charge',{incLight:20,shockCh:12}],['Thunderhead',{incSpell:14,castSpeed:6,incLight:8}],['Chain Reaction',{chain:1,incLight:10}],['Overcharge',{critInc:25,incLight:12}],['Conduit',{addLight:8,pen:6}]],
  key:['Storm Conduit','conduit','Chain skills gain 2 additional chains and shock is twice as effective, but you deal 15% less damage.']},
 {n:'Venomancer',col:'#9bff6a',small:[{incPois:6},{poisonCh:6},{incDot:6}],
  nota:[['Toxic Veins',{poisonCh:14,incPois:14}],['Creeping Rot',{incDot:28}],['Septic Touch',{addPois:5,poisonCh:8,incDot:10}],['Pestilence',{incPois:20,resP:20}],['Blight Mastery',{incDot:18,pen:4,castSpeed:4}]],
  key:['Septic Soul','septic','Damage over time deals 50% more, but hits deal 40% less damage.']},
 {n:'Bloodletter',col:'#ff5a6a',small:[{bleedCh:6},{lifeLeech:.2},{incPhys:6}],
  nota:[['Crimson Edge',{bleedCh:14,incPhys:14}],['Vampiric Touch',{lifeLeech:.6,life:25}],['Open Wounds',{incDot:22,incPhys:10}],['Bloodlust',{atkSpeed:6,lifeOnKill:6}],['Red Mist',{lifeRegen:2.5,lifePct:4}]],
  key:['Blood Magic','blood','Skills cost life instead of mana. You have no mana.']},
 {n:'Necromancer',col:'#e8e2c8',small:[{incMinion:6},{minionLife:8},{minionSpeed:4}],
  nota:[['Grave Calling',{minionCount:1,incMinion:12}],['Bone Armor',{minionLife:25,incMinion:8}],['Dread Command',{incMinion:22,minionSpeed:10}],['Soul Tether',{lifeLeech:.3,minionLife:15,incMinion:8}],['Army of Bones',{minionCount:1,minionLife:12}]],
  key:['Legion Commander','legion','+3 maximum minions, but minions have 25% less life.'],key2:['Bone Harvest','harvest','Minions explode on death for fire damage equal to 40% of their maximum life.']},
 {n:'Bulwark',col:'#c9b28a',small:[{life:16},{armorPct:8},{block:2}],
  nota:[['Iron Skin',{armorPct:30,life:30}],['Bastion',{block:6,armorPct:15,thorns:8}],['Unyielding',{lifePct:6,lifeRegen:2}],['Stonewall',{armor:60,resF:10,resC:10,resL:10}],['Retaliation',{thorns:20,incMelee:10,life:20}]],
  key:['Iron Bulwark','bulwark','Armour is doubled, but you cannot dodge.']},
 {n:'Phantom',col:'#c58bff',small:[{dodge:2},{moveSpeed:3},{critInc:8}],
  nota:[['Wind Walker',{moveSpeed:10,dodge:3}],['Shadow Step',{dodge:5,atkSpeed:4,critInc:12}],['Lethal Precision',{critInc:30,critMulti:20}],['Mirage',{dodge:6,castSpeed:5,mana:25}],['Fleet Footed',{moveSpeed:8,cdr:10}]],
  key:['Ghostwalk','ghost','+30% movement speed and +20% dodge, but 25% less maximum life.']},
 {n:'Fortune',col:'#ffd27a',small:[{goldFind:8},{itemRarity:6},{flaskEff:8}],
  nota:[['Treasure Sense',{goldFind:25,itemRarity:12}],["Alchemist's Gift",{flaskEff:25,flaskGain:.2}],["Delver's Luck",{itemQty:10,itemRarity:14,expPct:5}],['Lantern Bearer',{allRes:6,manaRegen:1.5,cdr:8}],['Scavenger',{lifeOnKill:5,manaOnKill:3,goldFind:12}]],
  key:["Gambler's Fate",'gambler','+60% item rarity and +30% item quantity, but you deal 20% less damage.']}
];
const KEYDESC={};

const TREE=(function(){
 const nodes=[],byId={};let id=0;
 const add=(x,y,t,name,s,f,reg,col)=>{const n={id:id++,x,y,t,name,s:s||{},f:f||null,adj:[],reg,col:col||'#cfd6e6'};nodes.push(n);byId[n.id]=n;return n};
 const link=(a,b)=>{if(a===b||a.adj.includes(b.id))return;a.adj.push(b.id);b.adj.push(a.id)};
 const deg=Math.PI/180,R=12;
 const P_=(r,a)=>[Math.cos(a)*r,Math.sin(a)*r];
 const mix=(a,b,m)=>{const o={};for(const k in a)o[k]=(o[k]||0)+a[k]*m;for(const k in b)o[k]=(o[k]||0)+b[k]*m;return o};
 const start=add(0,0,'start','Awakening',{},null,-1,'#ffd27a');
 const reg=[];
 THEMES.forEach((T,r)=>{
  const a0=(r*360/R-90)*deg,spine=[],col=T.col;
  const at=(rad,off)=>P_(rad,a0+off*deg);
  const sm=i=>T.small[i%3];
  // spine: s0 s1 small, s2 notable, s3 small, s4 notable, s5 keystone
  const SR=[95,160,230,300,370,445];
  SR.forEach((rad,i)=>{
   const [x,y]=at(rad,0);let n;
   if(i===5){n=add(x,y,'k',T.key[0],{},T.key[1],r,col);n.d=T.key[2]}
   else if(i===2)n=add(x,y,'n',T.nota[0][0],T.nota[0][1],null,r,col);
   else if(i===4)n=add(x,y,'n',T.nota[1][0],T.nota[1][1],null,r,col);
   else n=add(x,y,'s','',sm(i+r),null,r,col);
   spine.push(n);link(i?spine[i-1]:start,n);
  });
  // branches
  const branch=(from,rads,offs,side,notaIdx,keyDef)=>{
   let prev=from,last=null;
   rads.forEach((rad,i)=>{
    const [x,y]=at(rad,side*offs[i]);let n;
    if(i===rads.length-1){
     if(keyDef){n=add(x,y,'k',keyDef[0],{},keyDef[1],r,col);n.d=keyDef[2]}
     else if(notaIdx>=0)n=add(x,y,'n',T.nota[notaIdx][0],T.nota[notaIdx][1],null,r,col);
     else{const sA=sm(r),sB=sm(r+1);n=add(x,y,'n',T.n+' Mastery',mix(sA,sB,2),null,r,col)}
    }else n=add(x,y,'s','',sm(i+side+r+2),null,r,col);
    link(prev,n);prev=n;last=n;
   });
   return last;
  };
  const AR=[190,225,262,300],AO=[5,7,8,9],BR=[340,372,404,440],BO=[6,8,9,9];
  const aL=branch(spine[1],AR,AO,-1,2),aR=branch(spine[1],AR,AO,1,3);
  const bL=branch(spine[3],BR,BO,-1,4),bR=branch(spine[3],BR,BO,1,-1,T.key2);
  reg.push({aL,aR,bL,bR});
 });
 // bridges between neighbouring regions: hybrid nodes
 for(let r=0;r<R;r++){
  const nx=(r+1)%R,A=reg[r],B=reg[nx],Tn=THEMES[r],Tm=THEMES[nx];
  const mk=(p,q,rad)=>{
   const aa=Math.atan2(p.y,p.x),ab=Math.atan2(q.y,q.x);let d=ab-aa;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;
   const [x,y]=P_(rad,aa+d/2);
   const n=add(x,y,'n',Tn.n+'-'+Tm.n+' Pact',mix(Tn.small[0],Tm.small[1],1.6),null,-2,'#ffffff');
   n.col=Tn.col;n.col2=Tm.col;link(p,n);link(n,q);
  };
  mk(A.aR,B.aL,300);mk(A.bR,B.bL,440);
 }
 return {nodes,byId,start};
})();
(function(){for(const n of TREE.nodes){n.r=n.t==='k'?17:n.t==='n'?11:n.t==='start'?15:5.5}})();

/* ---- allocation helpers (P.tree is an array of ids) ---- */
function treeHas(id){return id===0||P.tree.includes(id)}
function canAlloc(id){
 if(treeHas(id)||P.points<=0)return false;
 return TREE.byId[id].adj.some(a=>treeHas(a));
}
function canRefund(id){
 if(id===0||!P.tree.includes(id))return false;
 const keep=new Set(P.tree.filter(x=>x!==id));
 const seen=new Set([0]),q=[0];
 while(q.length){const c=q.pop();for(const a of TREE.byId[c].adj)if(keep.has(a)&&!seen.has(a)){seen.add(a);q.push(a)}}
 return seen.size===keep.size+1;
}
function nodeText(n){
 if(n.t==='start')return'The origin of every delver. All paths begin here.';
 const l=[];for(const k in n.s){const v=n.s[k],t=ST[k][0];l.push(statText(k,t==='d'||t==='p'?+(+v).toFixed(1):Math.round(v*10)/10,Math.round(v*.7),Math.round(v*1.3)))}
 return l.join('<br>')+(n.d?`<div class="tip-my" style="margin-top:6px"><b>${n.name}</b><br>${n.d}</div>`:'');
}
function nodeLabel(n){
 if(n.t==='s'){const k=Object.keys(n.s)[0];const v=n.s[k];return ST[k]?statText(k,v,Math.round(v*.7),Math.round(v*1.3)).replace(/ to Attacks and Spells/,''):''}
 return n.name;
}
