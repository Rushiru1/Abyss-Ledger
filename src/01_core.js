'use strict';
/* ===== Lantern Abyss — core data: utils, rarities, affixes, items ===== */
const TAU=Math.PI*2;
const rnd=(a,b)=>a+Math.random()*(b-a), ri=(a,b)=>Math.floor(a+Math.random()*(b-a+1)), pick=a=>a[Math.floor(Math.random()*a.length)], chance=p=>Math.random()<p;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, dist=(ax,ay,bx,by)=>Math.hypot(ax-bx,ay-by);
const fmt=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e4?(n/1e3).toFixed(1)+'k':Math.round(n).toLocaleString();
function wpick(arr,w){let t=0;for(const x of arr)t+=w(x);let r=Math.random()*t;for(const x of arr){r-=w(x);if(r<=0)return x}return arr[arr.length-1]}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let UID=1;const uid=()=>UID++;

/* ---- rarity tiers ---- */
const RAR=[
 {n:'Normal',   c:'#ecebf2',subs:[1,1],q:0,   val:1},
 {n:'Uncommon', c:'#4fe36a',subs:[2,2],q:.08, val:2.4},
 {n:'Rare',     c:'#4d94ff',subs:[3,4],q:.18, val:6},
 {n:'Epic',     c:'#b86bff',subs:[5,5],q:.32, val:15},
 {n:'Legendary',c:'#ff9626',subs:[6,7],q:.48, val:40},
 {n:'Mythic',   c:'#ff3b46',subs:[8,8],q:.62, val:120}];

/* ---- stat display ---- */
// kind: % percent, + flat int, d decimal flat, r damage range, p percent-decimal
const ST={
 life:['+','Maximum Life'],lifePct:['%','Maximum Life'],mana:['+','Maximum Mana'],manaPct:['%','Maximum Mana'],
 lifeRegen:['d','Life Regenerated per second'],manaRegen:['d','Mana Regenerated per second'],
 armor:['+','Armor'],armorPct:['%','Armor'],dodge:['%','Chance to Dodge'],block:['%','Chance to Block'],
 resF:['%','Fire Resistance'],resC:['%','Cold Resistance'],resL:['%','Lightning Resistance'],resP:['%','Poison Resistance'],allRes:['%','All Resistances'],
 moveSpeed:['%','Movement Speed'],thorns:['+','Thorns Damage'],
 addPhys:['r','Physical Damage'],addFire:['r','Fire Damage'],addCold:['r','Cold Damage'],addLight:['r','Lightning Damage'],addPois:['r','Poison Damage'],
 incDmg:['%','Increased Damage'],incPhys:['%','Increased Physical Damage'],incFire:['%','Increased Fire Damage'],incCold:['%','Increased Cold Damage'],incLight:['%','Increased Lightning Damage'],incPois:['%','Increased Poison Damage'],
 incMelee:['%','Increased Melee Damage'],incProj:['%','Increased Projectile Damage'],incSpell:['%','Increased Spell Damage'],incArea:['%','Increased Area of Effect'],incDot:['%','Increased Damage over Time'],incMinion:['%','Increased Minion Damage'],
 atkSpeed:['%','Increased Attack Speed'],castSpeed:['%','Increased Cast Speed'],critInc:['%','Increased Critical Strike Chance'],critMulti:['%','Critical Strike Multiplier'],
 lifeLeech:['p','of Damage Leeched as Life'],manaLeech:['p','of Damage Leeched as Mana'],lifeOnKill:['+','Life gained on Kill'],manaOnKill:['+','Mana gained on Kill'],
 projCount:['+','Additional Projectile'],pierce:['+','Projectile Pierce'],chain:['+','Additional Chain'],minionCount:['+','Maximum Minions'],minionLife:['%','Minion Life'],minionSpeed:['%','Minion Movement Speed'],
 igniteCh:['%','Chance to Ignite'],poisonCh:['%','Chance to Poison'],bleedCh:['%','Chance to Bleed'],chillCh:['%','Chance to Chill'],shockCh:['%','Chance to Shock'],
 pen:['%','Elemental Penetration'],goldFind:['%','Gold Found'],itemRarity:['%','Item Rarity'],itemQty:['%','Item Quantity'],expPct:['%','Experience Gained'],
 cdr:['%','Cooldown Recovery Speed'],costRed:['%','Reduced Skill Cost'],
 flaskEff:['%','Flask Effect'],flaskSave:['%','Reduced Flask Charges Used'],flaskMax:['%','Flask Maximum Charges'],flaskGain:['d','Flask Charges gained per Kill'],
 flaskMove:['%','Movement Speed during Flask'],flaskRes:['%','All Resistances during Flask'],flaskArmor:['%','Armor during Flask'],flaskDmg:['%','Damage during Flask'],flaskDur:['%','Flask Effect Duration']
};
function statText(k,v,lo,hi){
 const s=ST[k];if(!s)return k+' '+v;const t=s[0];
 if(t==='r')return `Adds ${lo}–${hi} ${s[1]} to Attacks and Spells`;
 if(t==='%')return `${v>=0?'+':''}${v}% ${s[1]}`;
 if(t==='+')return `${v>=0?'+':''}${v} ${s[1]}`;
 if(t==='d')return `${v>=0?'+':''}${(+v).toFixed(1)} ${s[1]}`;
 if(t==='p')return `${(+v).toFixed(1)}% ${s[1]}`;
 return k;
}

/* ---- affix pool: [key, lo, hi, growth/ilvl, minIlvl, weight, slot letters] ---- */
// W weapon, O offhand, H helm, C chest, B boots, T belt, R ring, N amulet, F flask
const AFX=[
 ['addPhys',2,4,.14,1,10,'WRNTO'],['addFire',2,5,.14,1,8,'WRNO'],['addCold',2,5,.14,1,8,'WRNO'],['addLight',1,7,.14,1,8,'WRNO'],['addPois',2,4,.14,3,6,'WRNO'],
 ['incPhys',8,16,.04,1,9,'WOT'],['incFire',8,16,.04,1,7,'WONRO'],['incCold',8,16,.04,1,7,'WONRO'],['incLight',8,16,.04,1,7,'WONRO'],['incPois',8,16,.04,2,6,'WONR'],
 ['incDmg',5,10,.035,1,9,'WORNTH'],['incMelee',8,14,.04,1,8,'WORHCT'],['incProj',8,14,.04,1,8,'WORNH'],['incSpell',8,14,.04,1,8,'WONRHO'],
 ['incArea',6,12,.035,2,6,'WONHT'],['incDot',8,16,.04,2,7,'WNRO'],['incMinion',8,16,.04,2,7,'WNOHR'],
 ['atkSpeed',4,7,.02,2,8,'WRHBTO'],['castSpeed',4,7,.02,2,7,'WRNHO'],['critInc',12,24,.03,2,7,'WRNOH'],['critMulti',10,20,.03,3,6,'WRNO'],
 ['lifeLeech',.4,.8,.01,4,4,'WRNT'],['manaLeech',.3,.6,.01,4,3,'WRN'],['lifeOnKill',2,4,.12,1,5,'WRNTHCB'],['manaOnKill',1,3,.08,1,4,'WRNH'],
 ['projCount',1,1,0,12,1.2,'WO'],['pierce',1,1,0,8,2,'WO'],['chain',1,1,0,10,2,'WN'],['minionCount',1,1,0,14,1.1,'WNOR'],
 ['igniteCh',8,15,.02,2,5,'WRNO'],['poisonCh',8,15,.02,2,5,'WRNO'],['bleedCh',8,15,.02,2,5,'WRNO'],['chillCh',8,15,.02,2,4,'WRNO'],['shockCh',8,15,.02,2,4,'WRNO'],['pen',5,9,.02,6,4,'WRN'],
 ['life',8,16,.14,1,12,'HCBTRNO'],['lifePct',3,6,.02,3,6,'HCTRN'],['mana',6,12,.1,1,8,'HCBRNO'],['manaPct',4,8,.02,3,4,'HRN'],
 ['lifeRegen',.5,1.4,.1,1,7,'HCBTRN'],['manaRegen',.5,1.2,.08,1,6,'HBRNO'],
 ['armor',10,24,.16,1,10,'OHCBT'],['armorPct',8,16,.04,1,7,'OHCBT'],['dodge',2,4,.02,2,5,'BCHRN'],['block',3,6,.02,1,9,'O'],
 ['resF',6,12,.03,1,8,'HCBTRNO'],['resC',6,12,.03,1,8,'HCBTRNO'],['resL',6,12,.03,1,8,'HCBTRNO'],['resP',6,12,.03,1,5,'HCBTRNO'],['allRes',3,6,.02,5,3,'RNHCBT'],
 ['moveSpeed',4,8,.01,1,12,'B'],['moveSpeed',3,5,.01,6,2,'RNHT'],['thorns',3,6,.12,1,5,'OCHB'],
 ['goldFind',8,18,.03,1,6,'RNTB'],['itemRarity',6,14,.03,1,5,'RNHB'],['itemQty',4,9,.02,3,3,'RN'],['expPct',4,8,.02,1,4,'NRH'],
 ['cdr',5,9,.02,3,5,'NRTB'],['costRed',4,8,.02,3,5,'NHRT'],
 ['flaskEff',10,20,.03,1,10,'F'],['flaskSave',10,18,.02,1,10,'F'],['flaskMax',10,25,.03,1,9,'F'],['flaskGain',.1,.4,.01,1,8,'F'],
 ['flaskMove',8,14,.02,1,7,'F'],['flaskRes',8,16,.02,1,7,'F'],['flaskArmor',20,40,.05,1,6,'F'],['flaskDmg',10,20,.03,1,7,'F'],['flaskDur',10,20,.02,1,6,'F']
];

/* ---- mythic unique skills ---- */
const MYTHICS=[
 {id:'stormcall',n:"Stormcaller's Verdict",cls:'W',d:'Every 6th hit you deal calls down lightning on nearby enemies for 250% of that hit.'},
 {id:'phoenix',n:'Phoenix Rebirth',cls:'A',d:'Once per floor, a killing blow instead revives you at 60% life and erupts in a fire nova.'},
 {id:'souls',n:'Soul Harvest',cls:'*',d:'Each kill grants a Soul (max 40): +1% more damage and +0.5% movement speed per Soul. Lose half your Souls when hit.'},
 {id:'gravity',n:'Gravity Well',cls:'W',d:'Enemies struck by your area skills are dragged toward the centre of the blast.'},
 {id:'plague',n:'Plague Bearer',cls:'*',d:'Poison and bleed on an enemy spread to others within 4 tiles when it dies.'},
 {id:'timewarp',n:'Time Fracture',cls:'A',d:'8% chance on hit to fracture time: enemies within 8 tiles are slowed 60% for 3 seconds.'},
 {id:'midas',n:'Midas Touch',cls:'J',d:'+100% gold found. Elite and champion monsters (and bosses) you slay burst into a shower of extra gold.'},
 {id:'bloodpact',n:'Blood Pact',cls:'A',d:'Gain 1% of damage dealt as life, and all life leech is tripled. You cannot regenerate life naturally.'},
 {id:'frostheart',n:'Frostbound Heart',cls:'*',d:'Chilled enemies shatter on death, dealing 20% of their max life as cold damage nearby.'},
 {id:'meteor',n:'Meteor Mantle',cls:'A',d:'Every 5 seconds a meteor crashes onto a nearby enemy for 300% weapon damage as fire.'},
 {id:'echo',n:'Echoing Strike',cls:'W',d:'Attack skills repeat once at 50% damage shortly after.'},
 {id:'legion',n:'Legion Lord',cls:'*',d:'+3 maximum minions. While you have 4 or more minions they take 50% less damage.'},
 {id:'hydra',n:'Hydra Quiver',cls:'W',d:'Projectiles split into two smaller projectiles on their first hit.'},
 {id:'bladestorm',n:'Bladestorm Aegis',cls:'W',d:'While channelling a spin skill, a ring of spectral blades erupts every 0.6 seconds.'},
 {id:'bounty',n:"Bounty Hunter's Mark",cls:'J',d:'+25% item rarity. Champion monsters and bosses drop an additional high-tier item; elites sometimes do.'},
 {id:'ironwill',n:'Immovable Will',cls:'A',d:'Take 15% less damage and reflect 30% of damage taken as fire to attackers.'}
];
const MYTH={};MYTHICS.forEach(m=>MYTH[m.id]=m);

/* ---- bases ---- */
const TIERN=[1,10,19,28,37];
const tierOf=il=>{let t=0;for(let i=0;i<TIERN.length;i++)if(il>=TIERN[i])t=i;return t};
// weapon: dmg=[min,max] at ilvl1, aps, crit, range, hands, melee, w,h
const WB={
 sword:{n:['Rusty Sword','Iron Sword','Steel Falchion','Runed Longsword','Dragonbone Blade'],dmg:[8,14],aps:1.4,crit:5,range:2.3,hands:1,melee:1,w:1,h:3,slot:'mh',nouns:['Fang','Edge','Bane','Whisper','Cry']},
 axe:{n:['Hatchet','Battle Axe','Bearded Axe','Rune Cleaver','Titan Edge'],dmg:[10,18],aps:1.25,crit:5.5,range:2.2,hands:1,melee:1,w:2,h:3,slot:'mh',nouns:['Reaver','Hew','Bite','Splitter','Gnash']},
 mace:{n:['Wooden Club','Flanged Mace','Morning Star','Runed Maul','Sunforged Mace'],dmg:[12,20],aps:1.15,crit:5,range:2.1,hands:1,melee:1,w:2,h:3,slot:'mh',nouns:['Crusher','Hammerfall','Doom','Toll','Thump']},
 dagger:{n:['Stiletto','Poniard','Kris','Assassin Dirk','Voidfang'],dmg:[5,10],aps:1.75,crit:7.5,range:1.8,hands:1,melee:1,w:1,h:2,slot:'mh',nouns:['Sting','Kiss','Thorn','Sliver','Shiv']},
 greatsword:{n:['Bastard Sword','Zweihander','Claymore','Dragon Greatsword','Worldsplitter'],dmg:[20,34],aps:1.1,crit:5.5,range:2.8,hands:2,melee:1,w:2,h:4,slot:'mh',nouns:['Sunder','Oath','Calamity','Edge','Verdict']},
 warhammer:{n:['Sledge','Great Maul','Siege Hammer','Rune Warhammer','Cataclysm Hammer'],dmg:[26,44],aps:.95,crit:5,range:2.6,hands:2,melee:1,w:2,h:4,slot:'mh',nouns:['Quake','Ruin','Titan','Breaker','Gavel']},
 bow:{n:['Short Bow','Hunter Bow','Recurve Bow','Elven Longbow','Starshot Bow'],dmg:[9,17],aps:1.35,crit:5.5,range:11,hands:2,melee:0,w:2,h:4,slot:'mh',nouns:['Gale','Thorn','Sting','Whisper','Rain']},
 staff:{n:['Quarterstaff','Oak Staff','Crystal Staff','Rune Staff','Archmage Staff'],dmg:[6,12],aps:1.2,crit:6,range:2.4,hands:2,melee:1,w:1,h:4,slot:'mh',spell:1,nouns:['Spire','Focus','Conduit','Beacon','Cradle']},
 wand:{n:['Twig Wand','Bone Wand','Crystal Wand','Rune Wand','Void Wand'],dmg:[4,8],aps:1.5,crit:6.5,range:2,hands:1,melee:0,w:1,h:3,slot:'mh',spell:1,nouns:['Spark','Wisp','Hex','Glimmer','Siphon']}
};
const OB={ // off-hands
 shield:{n:['Wooden Buckler','Iron Kite Shield','Steel Tower Shield','Runed Aegis','Mythril Bulwark'],w:2,h:3,slot:'oh',nouns:['Bastion','Ward','Rampart','Wall','Aegis']},
 quiver:{n:['Leather Quiver','Hunter Quiver','Falcon Quiver','Windrunner Quiver','Starfall Quiver'],w:1,h:3,slot:'oh',nouns:['Reserve','Cache','Flight','Hail','Spate']},
 tome:{n:['Worn Tome','Apprentice Tome','Arcane Grimoire','Runic Codex','Eldritch Folio'],w:2,h:2,slot:'oh',nouns:['Lore','Index','Psalm','Grimoire','Verse']}
};
const AB={ // armour & jewelry & flasks
 helm:{n:['Leather Cap','Iron Helm','Steel Sallet','Runed Greathelm','Dragonscale Crown'],w:2,h:2,slot:'helm',arm:[6,0],nouns:['Visage','Crown','Guard','Hood','Gaze']},
 chest:{n:['Tattered Tunic','Leather Jerkin','Chainmail','Runed Plate','Dragon Plate'],w:2,h:3,slot:'chest',arm:[14,0],nouns:['Bulwark','Hide','Coat','Carapace','Mantle']},
 boots:{n:['Worn Sandals','Leather Boots','Steel Greaves','Runed Sabatons','Windstrider Boots'],w:2,h:2,slot:'boots',arm:[5,0],nouns:['Stride','Tread','Step','Dash','Tracks']},
 belt:{n:['Rope Belt','Leather Belt','Studded Belt','Heavy Belt','Dragonhide Sash'],w:2,h:1,slot:'belt',arm:[4,0],nouns:['Cinch','Girdle','Sash','Clasp','Band']},
 ring:{n:['Copper Ring','Silver Ring','Gold Ring','Jade Ring','Ruby Ring'],w:1,h:1,slot:'ring',nouns:['Loop','Band','Signet','Coil','Seal']},
 amulet:{n:['Bone Charm','Jade Pendant','Silver Amulet','Sapphire Talisman','Heartstone Amulet'],w:1,h:1,slot:'amulet',nouns:['Heart','Eye','Locket','Token','Star']},
 flaskL:{n:['Small Life Flask','Medium Life Flask','Large Life Flask','Greater Life Flask','Grand Life Flask'],w:1,h:2,slot:'flaskL',nouns:['Vial','Draught','Elixir','Tonic','Font']},
 flaskM:{n:['Small Mana Flask','Medium Mana Flask','Large Mana Flask','Greater Mana Flask','Grand Mana Flask'],w:1,h:2,slot:'flaskM',nouns:['Vial','Draught','Elixir','Tonic','Font']}
};
const SLOTCLS={mh:'W',oh:'O',helm:'H',chest:'C',boots:'B',belt:'T',ring:'R',amulet:'N',flaskL:'F',flaskM:'F'};
const SLOTNAME={mh:'Main Hand',oh:'Off Hand',helm:'Helmet',chest:'Body',boots:'Boots',belt:'Belt',ring:'Ring',amulet:'Amulet',flaskL:'Life Flask',flaskM:'Mana Flask'};
const PRE=['Gloom','Dawn','Ash','Void','Storm','Grim','Ember','Frost','Rune','Bone','Dread','Star','Sunken','Gilded','Wyrm','Lantern','Abyssal','Hollow','Thorn','Moon','Cinder','Wraith','Tide','Aether'];
const SUF=['of the Abyss','of Embers','of the Deep','of Ruin','of the Lantern','of Whispers','of the Pit','of Dawn','of Storms','of Echoes','of the Wyrm','of Fortune'];
const MYPRE=['Eternal','Ancient','Forsaken','Celestial','Primordial','Worldbreaker','Final'];

/* ---- item generation ---- */
function baseFor(slot,type){
 if(slot==='mh')return WB[type||pick(Object.keys(WB))];
 if(slot==='oh')return OB[type||pick(Object.keys(OB))];
 return AB[slot];
}
const SLOTS=['mh','oh','helm','chest','boots','belt','ring','amulet','flaskL','flaskM'];
const SLOT_W={mh:16,oh:9,helm:9,chest:9,boots:9,belt:7,ring:11,amulet:6,flaskL:3,flaskM:2};
function rollAffixes(slot,ilvl,n,rarIdx,exclude){
 const cls=SLOTCLS[slot],used=new Set(exclude||[]),out=[];
 const pool=AFX.filter(a=>a[6].includes(cls)&&ilvl>=a[4]);
 const qf=RAR[rarIdx].q;
 for(let i=0;i<n;i++){
  const avail=pool.filter(a=>!used.has(a[0]));if(!avail.length)break;
  const a=wpick(avail,x=>x[5]);used.add(a[0]);
  const q=qf+(1-qf)*Math.random();
  const sc=1+(ilvl-1)*a[3];
  let lo=a[1]*sc,hi=a[2]*sc,v=lerp(lo,hi,q);
  const dec=a[2]<=1.5&&a[2]!==1||ST[a[0]][0]==='d'||ST[a[0]][0]==='p';
  v=dec?Math.round(v*10)/10:Math.round(v);
  if(a[2]===1&&a[1]===1)v=1;
  const o={k:a[0],v,q:Math.round(q*100)/100};
  if(ST[a[0]][0]==='r'){o.lo=Math.max(1,Math.round(v*.7));o.hi=Math.max(o.lo+1,Math.round(v*1.35))}
  out.push(o);
 }
 return out;
}
function genName(it){
 const b=it.b;
 if(it.rar<=1)return (it.rar===1?pick(['Sturdy','Fine','Keen','Sound','Hardy','Polished']):'')+(it.rar===1?' ':'')+b.n[it.tier];
 const noun=pick(b.nouns);
 if(it.rar===5)return pick(MYPRE)+' '+pick(PRE)+' '+noun;
 if(it.rar===4)return (pick(PRE)+' '+noun+' '+(chance(.6)?pick(SUF):'')).trim();
 return pick(PRE)+' '+noun+(chance(.35)?' '+pick(SUF):'');
}
function makeItem(slot,ilvl,rarIdx,type,opt){
 opt=opt||{};
 ilvl=Math.max(1,Math.round(ilvl));
 if(rarIdx==null)rarIdx=0;
 const b=baseFor(slot,type);
 const it={id:uid(),kind:'gear',slot,ilvl,rar:rarIdx,tier:tierOf(ilvl),w:b.w,h:b.h,type:type||null,af:[],imp:[]};
 Object.defineProperty(it,'b',{value:b,enumerable:false,writable:true});
 if(slot==='mh'){
  const sc=1+(ilvl-1)*.11,v=rnd(.9,1.1),k=b.dmg;
  it.wt=Object.keys(WB).find(k2=>WB[k2]===b);it.type=it.wt;
  it.wd={min:Math.max(1,Math.round(k[0]*sc*v)),max:Math.max(2,Math.round(k[1]*sc*v)),aps:+(b.aps*rnd(.95,1.05)).toFixed(2),crit:+(b.crit*rnd(.95,1.1)).toFixed(1),range:b.range,hands:b.hands,melee:b.melee,spell:b.spell||0};
 }else if(slot==='oh'){
  it.type=Object.keys(OB).find(k2=>OB[k2]===b);
  const sc=1+(ilvl-1)*.1;
  if(it.type==='shield'){it.imp.push({k:'armor',v:Math.round(14*sc)},{k:'block',v:Math.round(12+Math.min(10,ilvl*.25)+rnd(0,5))})}
  else if(it.type==='quiver'){it.imp.push({k:'incProj',v:Math.round(12+ilvl*.5+rnd(0,6))},{k:'atkSpeed',v:Math.round(4+ilvl*.1)})}
  else{it.imp.push({k:'incSpell',v:Math.round(14+ilvl*.5+rnd(0,6))},{k:'mana',v:Math.round(10*sc)})}
 }else if(slot==='flaskL'||slot==='flaskM'){
  const sc=1+(ilvl-1)*.16;
  it.fl={heal:Math.round((slot==='flaskL'?95:55)*sc),max:Math.round(40+tierOf(ilvl)*6),use:12,dur:4};
  it.charges=it.fl.max;
 }else if(AB[slot]&&AB[slot].arm){
  const sc=1+(ilvl-1)*.16;it.imp.push({k:'armor',v:Math.round(AB[slot].arm[0]*sc*rnd(.9,1.15))});
  if(slot==='boots')it.imp.push({k:'moveSpeed',v:Math.min(20,5+tierOf(ilvl)*2)});
  if(slot==='belt')it.imp.push({k:'life',v:Math.round(10*sc)});
  if(slot==='helm')it.imp.push({k:'life',v:Math.round(6*sc)});
  if(slot==='chest')it.imp.push({k:'lifePct',v:Math.min(14,4+tierOf(ilvl)*2)});
 }else if(slot==='ring'){it.imp.push(pick([{k:'allRes',v:2+Math.floor(ilvl/8)},{k:'life',v:Math.round(6+ilvl*1.2)},{k:'mana',v:Math.round(6+ilvl)}]))}
 else if(slot==='amulet'){it.imp.push(pick([{k:'lifePct',v:3+Math.floor(ilvl/10)},{k:'incDmg',v:5+Math.floor(ilvl/3)},{k:'critMulti',v:8+Math.floor(ilvl/2)}]))}
 const [lo,hi]=RAR[rarIdx].subs;
 const n=lo+(hi>lo&&chance(.5)?1:0);
 it.af=rollAffixes(slot,ilvl,n,rarIdx);
 if(rarIdx===5){
  const cls=SLOTCLS[slot];
  const pool=MYTHICS.filter(m=>m.cls==='*'||m.cls===cls||(m.cls==='A'&&'OHCBT'.includes(cls))||(m.cls==='J'&&'RN'.includes(cls)));
  it.my=(opt.my?MYTH[opt.my]:pick(pool.length?pool:MYTHICS)).id;
 }
 it.req=Math.max(1,Math.round(ilvl*.8)-2);
 it.name=genName(it);
 it.val=itemValue(it);
 return it;
}
function itemValue(it){
 if(it.kind!=='gear')return it.val||1;
 return Math.max(2,Math.round(7*Math.pow(it.ilvl,1.3)*RAR[it.rar].val*(1+.05*it.af.length)*(1+.18*(it.up||0))));
}
const sellPrice=it=>Math.max(1,Math.floor((it.kind==='gear'?itemValue(it)*.34:(it.val||1))*(it.stack||1)));
const buyPrice=it=>Math.round(itemValue(it)*1.25*(it.kind==='gear'?1:2.2));

/* ---- valuables, resources, packs ---- */
const VALS=[['Cracked Relic',1,1],['Silver Idol',1,2],['Abyss Pearl',1,1],['Gilded Chalice',2,2],['Ancient Coin Set',1,1],['Starlight Shard',1,1],['Dragon Tooth',1,2],['Jeweled Crown',2,2],['Lantern Glass',1,1],['Whale Bone Totem',1,2]];
function makeValuable(ilvl,rar){
 const v=pick(VALS);rar=rar==null?wpick([0,1,2,3,4],r=>[50,30,14,5,1][r]):rar;
 const it={id:uid(),kind:'val',name:v[0],rar,ilvl,w:v[1],h:v[2],type:'relic'};
 it.val=Math.round(12*Math.pow(ilvl,1.2)*RAR[rar].val*rnd(.8,1.3));return it;
}
const RES={wood:{n:'Timber',c:'#c89a5a'},stone:{n:'Quarry Stone',c:'#b8bcc8'},ore:{n:'Ironvein Ore',c:'#9aa6b8'},moss:{n:'Glowmoss',c:'#6af0a0'},crystal:{n:'Lumen Crystal',c:'#7fdcff'},herb:{n:'Whisper Herb',c:'#c58bff'},bone:{n:'Wyrm Bone',c:'#e8dcc0'}};
function makeResource(key,n,ilvl){return{id:uid(),kind:'res',res:key,name:RES[key].n,rar:0,w:1,h:1,stack:n||1,max:key==='wood'||key==='stone'?40:20,ilvl:ilvl||1,val:Math.round(3+(ilvl||1)*1.6),type:'res'}}
function makePack(){return{id:uid(),kind:'pack',name:"Adventurer's Backpack",rar:3,w:2,h:2,val:300,ilvl:1,type:'pack'}}

/* ---- tooltip html ---- */
function qcolor(q){const l=Math.round(60+q*30);return `hsl(210 ${Math.round(20+q*50)}% ${l}%)`}
function itemTip(it,opts){
 opts=opts||{};const r=RAR[it.rar||0];
 let h=`<div class="tip-h" style="color:${r.c};border-color:${r.c}"><b>${it.name}${it.up?` <span style="color:#ffd98a">+${it.up}</span>`:''}</b><span>${r.n} ${it.kind==='gear'?(it.slot==='mh'?(it.type||'').replace(/^./,c=>c.toUpperCase()):SLOTNAME[it.slot]):it.kind==='val'?'Valuable':it.kind==='res'?'Resource':'Consumable'}</span></div>`;
 if(it.kind==='gear'){
  if(it.wd){const w=it.wd,a=(w.min+w.max)/2;h+=`<div class="tip-s"><b>${w.min}–${w.max}</b> Physical Damage · ${w.aps.toFixed(2)} attacks/s · ${w.crit}% crit<br><span class="dim">${w.hands===2?'Two-Handed':'One-Handed'} ${w.melee?'Melee':(w.spell?'Caster':'Ranged')} · DPS ${(a*w.aps).toFixed(1)}</span></div>`}
  if(it.fl)h+=`<div class="tip-s">Restores <b>${it.fl.heal}</b> ${it.slot==='flaskL'?'Life':'Mana'} over ${it.fl.dur}s<br><span class="dim">Charges ${Math.round(it.charges)}/${it.fl.max} · uses ${it.fl.use} per drink</span></div>`;
  if(it.imp.length)h+=`<div class="tip-s imp">${it.imp.map(a=>statText(a.k,a.v)).join('<br>')}</div>`;
  if(it.af.length)h+=`<div class="tip-s">${it.af.map(a=>`<div style="color:${qcolor(a.q)}">${statText(a.k,a.v,a.lo,a.hi)}</div>`).join('')}</div>`;
  if(it.up)h+=`<div class="tip-s" style="color:#ffd98a">Smith-enhanced +${it.up}: all stats +${it.up*4}%</div>`;
  if(it.my){const m=MYTH[it.my];h+=`<div class="tip-my"><b>✦ ${m.n}</b><br>${m.d}</div>`}
  const ok=!opts.lvl||opts.lvl>=it.req;
  h+=`<div class="tip-f"><span>Item Level ${it.ilvl}</span><span style="color:${ok?'#9aa':'#ff6b6b'}">Requires Lv ${it.req}</span></div>`;
 }else if(it.kind==='res'){h+=`<div class="tip-s">Stack ${it.stack}/${it.max}<br><span class="dim">Used for Guild contracts and building your camp. Resources are stored in the camp's stores when you return.</span></div>`}
 else if(it.kind==='pack'){h+=`<div class="tip-s">Right-click to use: permanently adds <b>+1 row</b> to your backpack.</div>`}
 else h+=`<div class="tip-s"><span class="dim">A curiosity from the deep. Sell it to a merchant.</span></div>`;
 if(it.dive)h+=`<div class="tip-warn">◆ Unsecured — lost if you die. Move it to a safe slot or return to town.</div>`;
 const sp=sellPrice(it);
 h+=`<div class="tip-g">${typeof opts.buy==='number'?`Buy back for <b>${opts.buy}</b>`:opts.buy?`Price <b>${buyPrice(it)}</b>`:`Sells for <b>${sp}</b>`} gold</div>`;
 return h;
}
