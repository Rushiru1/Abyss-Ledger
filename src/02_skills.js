'use strict';
/* ===== skills, supports, stat engine ===== */
const EQ_SLOTS=['mh','oh','helm','chest','boots','belt','ring1','ring2','amulet','flaskL','flaskM'];
const xpNeed=L=>Math.round(40*Math.pow(L,1.45));
const MAXLVL=60;

// kind drives behaviour in the game loop. sb=[min,max] spell base at gem lvl 1; wm=weapon multiplier for attacks; eff=flat-add effectiveness
const SK={
 cleave:{n:'Cleave',tags:['attack','melee','aoe'],kind:'arc',wm:1.25,cost:4,range:2.5,arc:2.2,needs:'melee',unlock:1,price:0,col:'#ffd27a',d:'Swing your weapon in a wide arc, hitting every enemy in front of you.'},
 whirl:{n:'Whirling Blades',tags:['attack','melee','aoe','channel'],kind:'spin',wm:.62,cost:9,radius:2.4,tick:.28,needs:'melee',unlock:6,price:450,col:'#9fe0ff',d:'Hold to spin, striking everything around you. Cost is paid per second and movement slows. Pure spin-to-win.'},
 slam:{n:'Ground Slam',tags:['attack','melee','aoe'],kind:'slam',wm:2.0,cost:9,cd:.8,radius:2.7,stun:100,needs:'melee',unlock:3,price:220,col:'#ffb86b',d:'Smash the ground ahead of you, damaging and stunning enemies caught in the blast.'},
 quake:{n:'Seismic Wave',tags:['attack','melee','aoe','projectile'],kind:'wave',wm:1.6,cost:10,cd:1.1,radius:1.4,pierce:99,needs:'melee',unlock:9,price:700,col:'#d9a15a',d:'Send a shockwave racing along the ground that damages everything in its path.'},
 leap:{n:'Leap Strike',tags:['attack','melee','aoe','movement'],kind:'leap',wm:1.7,cost:10,cd:2.4,radius:2.3,range:7,needs:'melee',unlock:5,price:380,col:'#ffd27a',d:'Leap to a target location and crash down, hitting nearby enemies.'},
 volley:{n:'Multishot Volley',tags:['attack','projectile'],kind:'proj',wm:.8,count:3,spread:.22,cost:6,speed:16,needs:'bow',unlock:2,price:200,col:'#d7f3a0',d:'Loose a fan of arrows. Every extra projectile fires another arrow.'},
 pshot:{n:'Piercing Shot',tags:['attack','projectile'],kind:'proj',wm:1.8,count:1,pierce:3,spread:0,cost:7,speed:26,needs:'bow',unlock:4,price:320,col:'#c8ffe0',d:'A heavy arrow that punches through several enemies.'},
 rain:{n:'Rain of Arrows',tags:['attack','projectile','aoe'],kind:'rain',wm:.42,cost:12,cd:1.0,radius:3,range:11,waves:6,needs:'bow',unlock:8,price:650,col:'#b9e8a0',d:'Arrows fall on a target area over two seconds.'},
 toxic:{n:'Toxic Arrow',tags:['attack','projectile','dot'],kind:'proj',wm:1.0,count:1,pierce:0,spread:0,cost:7,speed:20,poison:100,needs:'bow',unlock:7,price:520,col:'#9bff6a',d:'An envenomed arrow that always poisons. Poison stacks and ticks until it wears off.'},
 fireball:{n:'Fireball',tags:['spell','projectile','aoe','fire'],kind:'ball',count:1,sb:[14,24],el:'fire',eff:.9,cost:8,radius:1.9,speed:14,ignite:25,unlock:1,price:120,col:'#ff8a3a',d:'Hurl a ball of flame that explodes on impact and may ignite.'},
 nova:{n:'Frost Nova',tags:['spell','aoe','cold'],kind:'nova',sb:[11,19],el:'cold',eff:.8,cost:10,cd:.8,radius:4.2,chill:100,unlock:3,price:200,col:'#9fe6ff',d:'A ring of frost bursts from you, chilling and damaging nearby enemies.'},
 arc:{n:'Arc',tags:['spell','lightning','chain'],kind:'chain',sb:[8,28],el:'light',eff:.7,cost:7,chains:3,range:9,shock:25,unlock:2,price:150,col:'#ffe94a',d:'Lightning leaps from enemy to enemy. Chains scale with your chain bonuses.'},
 meteor:{n:'Meteor Strike',tags:['spell','aoe','fire'],kind:'meteor',sb:[40,64],el:'fire',eff:1.8,cost:18,cd:2.6,radius:3.3,range:12,ignite:40,ct:.8,unlock:10,price:800,col:'#ff6a2a',d:'Call a meteor to crash onto the target area after a short delay.'},
 skel:{n:'Summon Skeletons',tags:['spell','minion'],kind:'summon',mk:'skel',n_:3,cost:12,cd:1.2,unlock:4,price:300,col:'#e8e2c8',d:'Raise skeleton warriors to fight for you. You can sustain a limited number.'},
 hunters:{n:'Spectral Hunters',tags:['spell','minion'],kind:'summon',mk:'hunter',n_:2,cost:14,cd:1.5,unlock:8,price:600,col:'#9fd6ff',d:'Summon ghostly archers that shoot enemies from range.'},
 golem:{n:'Raise Golem',tags:['spell','minion'],kind:'summon',mk:'golem',n_:1,cost:22,cd:3,unlock:12,price:900,col:'#c9b28a',d:'Raise a stone golem — slow, sturdy and heavy-hitting. Only a few can be kept.'},
 cloud:{n:'Venom Cloud',tags:['spell','aoe','dot','chaos'],kind:'cloud',sb:[5,9],el:'pois',eff:.4,cost:12,cd:1.2,radius:3.1,range:10,dur:5,poison:100,unlock:6,price:420,col:'#9bff6a',d:'Release a lingering cloud of toxin that poisons everything inside it.'},
 rend:{n:'Blood Rend',tags:['attack','melee','aoe','dot'],kind:'arc',wm:1.0,cost:6,range:2.3,arc:3.1,bleed:100,needs:'melee',unlock:7,price:460,col:'#ff5a6a',d:'A savage, wide slash that always causes bleeding.'},
 vortex:{n:'Blade Vortex',tags:['spell','aoe','orbit'],kind:'orbit',sb:[7,12],el:'phys',eff:.35,cost:14,cd:2,radius:2.3,blades:4,dur:6,unlock:11,price:850,col:'#c9d8ff',d:'Spectral blades orbit you, slicing anything that gets close. Great while moving.'},
 cry:{n:'Battle Cry',tags:['spell','buff'],kind:'cry',cost:10,cd:9,dur:7,unlock:14,price:700,col:'#ffcf5a',d:'A rallying roar: +25% more damage, +20% attack and cast speed for a time.'},
 totem:{n:'Searing Totem',tags:['spell','fire','totem'],kind:'totem',sb:[12,20],el:'fire',eff:.7,cost:15,cd:2,dur:9,rate:.9,radius:1.3,range:9,unlock:13,price:950,col:'#ff8a3a',d:'Plant a totem that hurls fireballs at nearby enemies.'},
 detonate:{n:'Detonate Dead',tags:['spell','aoe','fire'],kind:'detonate',sb:[0,0],el:'fire',eff:1,cost:12,cd:1.4,radius:3,range:10,unlock:15,price:1100,col:'#ff9a4a',d:'Detonate nearby corpses, damaging enemies for a share of the corpse\'s life.'}
};
const SKORDER=Object.keys(SK);

// supports: tags = needs any of (empty = universal); cm = cost multiplier
const SUP={
 multi:{n:'Multiple Projectiles',tags:['projectile'],cm:1.3,unlock:6,price:300,d:'+2 projectiles. 25% less damage.',mod:c=>{c.proj+=2;c.more*=.75}},
 pierce:{n:'Pierce',tags:['projectile'],cm:1.1,unlock:3,price:180,d:'Projectiles pierce 2 additional enemies. 10% more damage.',mod:c=>{c.pierce+=2;c.more*=1.1}},
 chain:{n:'Chain',tags:['projectile','chain'],cm:1.2,unlock:8,price:400,d:'+2 chains. 15% less damage.',mod:c=>{c.chain+=2;c.more*=.85}},
 area:{n:'Increased Area',tags:['aoe'],cm:1.2,unlock:2,price:160,d:'+40% area of effect.',mod:c=>{c.area*=1.4}},
 conc:{n:'Concentrated Effect',tags:['aoe'],cm:1.2,unlock:5,price:260,d:'30% smaller area. 35% more damage.',mod:c=>{c.area*=.7;c.more*=1.35}},
 fastatk:{n:'Faster Attacks',tags:['attack'],cm:1.15,unlock:2,price:170,d:'+30% attack speed.',mod:c=>{c.speed*=1.3}},
 fastcast:{n:'Faster Casting',tags:['spell'],cm:1.15,unlock:2,price:170,d:'+30% cast speed.',mod:c=>{c.speed*=1.3}},
 fire:{n:'Added Fire',tags:[],cm:1.2,unlock:4,price:280,d:'Gain 25% of damage as extra Fire.',mod:c=>{c.gain.fire=(c.gain.fire||0)+.25}},
 cold:{n:'Added Cold',tags:[],cm:1.2,unlock:4,price:280,d:'Gain 25% of damage as extra Cold. +20% chill chance.',mod:c=>{c.gain.cold=(c.gain.cold||0)+.25;c.ail.chill+=20}},
 light:{n:'Added Lightning',tags:[],cm:1.2,unlock:4,price:280,d:'Gain 25% of damage as extra Lightning. +20% shock chance.',mod:c=>{c.gain.light=(c.gain.light||0)+.25;c.ail.shock+=20}},
 venom:{n:'Venom',tags:[],cm:1.2,unlock:6,price:420,d:'+50% poison chance. 15% more poison damage.',mod:c=>{c.ail.poison+=50;c.dotMore*=1.15}},
 sear:{n:'Searing Touch',tags:[],cm:1.2,unlock:6,price:420,d:'+40% ignite chance. 15% more ignite damage.',mod:c=>{c.ail.ignite+=40;c.dotMore*=1.15}},
 lacerate:{n:'Lacerate',tags:['attack'],cm:1.2,unlock:6,price:420,d:'+50% bleed chance. 15% more bleed damage.',mod:c=>{c.ail.bleed+=50;c.dotMore*=1.15}},
 brutal:{n:'Brutality',tags:[],cm:1.25,unlock:7,price:500,d:'40% more physical damage. Cannot deal elemental damage.',mod:c=>{c.physMore*=1.4;c.noElem=true}},
 splash:{n:'Melee Splash',tags:['melee'],cm:1.15,unlock:4,price:260,d:'+25% area. 10% less damage.',mod:c=>{c.area*=1.25;c.more*=.9}},
 deadly:{n:'Deadly Ailments',tags:[],cm:1.25,unlock:9,price:650,d:'45% more damage over time. 25% less hit damage.',mod:c=>{c.dotMore*=1.45;c.hitMore*=.75}},
 focus:{n:'Elemental Focus',tags:[],cm:1.25,unlock:9,price:650,d:'35% more elemental damage. Cannot cause ailments.',mod:c=>{c.eleMore*=1.35;c.noAil=true}},
 mdmg:{n:'Minion Damage',tags:['minion'],cm:1.2,unlock:5,price:300,d:'Minions deal 40% more damage.',mod:c=>{c.minionMore*=1.4}},
 mspd:{n:'Minion Speed',tags:['minion'],cm:1.1,unlock:5,price:260,d:'Minions move and attack 25% faster.',mod:c=>{c.minionSpd*=1.25}},
 mlife:{n:'Minion Resilience',tags:['minion'],cm:1.1,unlock:5,price:260,d:'Minions have 45% more life.',mod:c=>{c.minionLife*=1.45}},
 mmulti:{n:'Added Minions',tags:['minion'],cm:1.4,unlock:10,price:550,d:'+2 minions per cast, and +2 maximum. Minions have 15% less life.',mod:c=>{c.minionN+=2;c.minionMax+=2;c.minionLife*=.85}},
 leech:{n:'Life Leech',tags:['attack','spell'],cm:1.15,unlock:6,price:380,d:'Leech 2% of damage dealt as life.',mod:c=>{c.leech+=2}},
 cull:{n:'Culling Strike',tags:[],cm:1.1,unlock:8,price:500,d:'Enemies below 15% life are slain outright.',mod:c=>{c.cull=.15}},
 echo:{n:'Echo',tags:[],cm:1.4,unlock:10,price:700,d:'Repeats the skill once. 20% less damage and 10% slower.',mod:c=>{c.echo=true;c.more*=.8;c.speed*=.9}},
 crit:{n:'Increased Criticals',tags:['attack','spell'],cm:1.2,unlock:7,price:450,d:'+90% critical chance, +25% critical multiplier.',mod:c=>{c.critAdd+=90;c.critMultiAdd+=25}},
 stun:{n:'Heavy Impact',tags:['melee'],cm:1.1,unlock:5,price:300,d:'Stuns on hit for longer. 15% more damage.',mod:c=>{c.ail.stun+=100;c.more*=1.15}}
};
/* Cast on Chill / Ignite / Shock / Poison / Bleed: when you inflict the ailment with any of your skills, the supported skill is cast at that enemy for a quarter of its mana cost */
const COT_COST=.25,COT_ICD=.45;
const COT_KINDS=['arc','slam','wave','proj','rain','ball','nova','chain','meteor','cloud'];   // skills that make sense to fire on their own at a target
const COT={chill:{n:'Chill',col:'#9fe6ff',unlock:8,price:700},ignite:{n:'Ignite',col:'#ff9a4a',unlock:8,price:700},shock:{n:'Shock',col:'#ffe94a',unlock:8,price:700},poison:{n:'Poison',col:'#9bff6a',unlock:9,price:750},bleed:{n:'Bleed',col:'#ff5a6a',unlock:9,price:750}};
for(const k in COT){const a=COT[k];SUP['cot'+k]={n:'Cast on '+a.n,tags:[],kinds:COT_KINDS,cm:1,unlock:a.unlock,price:a.price,cot:k,
 d:`Whenever you ${k} an enemy, this skill is also cast at it for ${COT_COST*100}% of its mana cost. It triggers from any of your skills, totems or minions, not just this one. Triggered casts can set off your other Cast on gems but never the skill that triggered them, and happen at most once every ${COT_ICD}s per skill. You can still use the skill yourself at full cost. Not for channelled, movement, minion, buff, orbit or totem skills.`,
 mod:c=>{c.cot[k]=1}}}
const SUPORDER=Object.keys(SUP);
const supOK=(sid,skid)=>{const s=SUP[sid],k=SK[skid];if(!s||!k)return false;if(s.kinds&&!s.kinds.includes(k.kind))return false;if(!s.tags.length)return true;return s.tags.some(t=>k.tags.includes(t))};

const MIN={ // minion templates: hp,dmg,spd,range,rate
 skel:{n:'Skeleton',hp:70,dmg:9,spd:3.7,rng:1.5,rate:1.1,max:4,col:'#e8e2c8',shape:'humanoid',pal:'skel'},
 hunter:{n:'Spectral Hunter',hp:42,dmg:10,spd:3.2,rng:9,rate:1.0,max:3,col:'#9fd6ff',shape:'humanoid',pal:'ghostarcher',ranged:1},
 golem:{n:'Stone Golem',hp:300,dmg:24,spd:2.6,rng:1.9,rate:.75,max:1,col:'#c9b28a',shape:'golem',pal:'stone'}
};

/* ---- player stat engine ---- */
let PS=null; // computed stats
const ADD_T={addPhys:'phys',addFire:'fire',addCold:'cold',addLight:'light',addPois:'pois'};
function computeStats(){
 const S={f:{},my:{},addR:{phys:[0,0],fire:[0,0],cold:[0,0],light:[0,0],pois:[0,0]}};
 const A=(k,v)=>{S[k]=(S[k]||0)+v};
 const lv=P.lvl;
 A('life',80+lv*16);A('mana',40+lv*5);A('lifeRegen',1.2);A('manaRegen',2.5+lv*.05);A('lifeRegen',lv*.08);
 const addStat=(k,v,lo,hi)=>{if(ADD_T[k]){const a=S.addR[ADD_T[k]];a[0]+=lo!=null?lo:Math.round(v*.7);a[1]+=hi!=null?hi:Math.round(v*1.3)}else A(k,v)};
 for(const sl of EQ_SLOTS){
  const it=P.eq[sl];if(!it)continue;
  if(it.req>lv&&!P.noReq)continue; // cannot use under-levelled gear
  const um=1+.04*(it.up||0);
  for(const a of it.imp)addStat(a.k,a.v*um);
  for(const a of it.af)addStat(a.k,a.v*um,a.lo!=null?a.lo*um:a.lo,a.hi!=null?a.hi*um:a.hi);
  if(it.my)S.my[it.my]=1;
  if(it.wd&&it.wd.spell){A('incSpell',(it.type==='staff'?30:20)+it.ilvl*.5);if(it.type==='wand')A('castSpeed',8)}
 }
 for(const id of P.tree){const n=TREE.byId[id];if(!n)continue;for(const k in n.s)addStat(k,n.s[k]);if(n.f)S.f[n.f]=1}
 // timed buffs
 const B=P.buffs;
 if(B.flask&&B.flask.t>0)for(const k in B.flask.s)A(k,B.flask.s[k]);
 if(B.cry&&B.cry.t>0){A('atkSpeed',20);A('castSpeed',20)}
 if(B.shrine&&B.shrine.t>0){const k=B.shrine.k;if(k==='fury')A('incDmg',40);else if(k==='spd')A('moveSpeed',35);else if(k==='reg')A('lifeRegen',(S.life||0)*(1+(S.lifePct||0)/100)*.03);else if(k==='luck'){A('goldFind',80);A('itemRarity',80)}}
 // mythic flat effects
 if(S.my.legion)A('minionCount',3);
 if(S.my.midas)A('goldFind',100);
 if(S.my.bounty)A('itemRarity',25);
 if(S.f.legion)A('minionCount',3);
 if(S.f.gambler){A('itemRarity',60);A('itemQty',30)}
 const souls=S.my.souls?Math.min(40,P.souls||0):0;
 S.soulMore=1+souls*.01;if(souls)A('moveSpeed',souls*.5);
 // derived
 let ml=S.life*(1+(S.lifePct||0)/100),mm=S.mana*(1+(S.manaPct||0)/100);
 if(S.f.glass)ml*=.5;if(S.f.ghost)ml*=.75;if(S.f.blood)mm=0;if(S.f.legion)S.minionLifeMul=.75;
 S.maxLife=Math.max(20,Math.round(ml));S.maxMana=Math.round(mm);
 S.armorT=(S.armor||0)*(1+(S.armorPct||0)/100)*(S.f.bulwark?2:1);
 S.dodgeT=S.f.bulwark?0:clamp((S.dodge||0)+(S.f.ghost?20:0),0,55);
 S.blockT=S.f.dervish?0:clamp(S.block||0,0,60);
 const ar=S.allRes||0;
 S.res={fire:clamp((S.resF||0)+ar,-100,75),cold:clamp((S.resC||0)+ar,-100,75),light:clamp((S.resL||0)+ar,-100,75),pois:clamp((S.resP||0)+ar,-100,75),phys:0};
 S.speed=clamp(1+(S.moveSpeed||0)/100+(S.f.ghost?.3:0),.6,2.2);
 S.regenLife=S.my.bloodpact?0:(S.lifeRegen||0);
 S.leechLife=S.my.bloodpact?((S.lifeLeech||0)+1)*3:(S.lifeLeech||0);
 S.maxMinions=0;
 S.dmgTaken=(S.my.ironwill?.85:1);
 PS=S;return S;
}
const FIST={min:2,max:4,aps:1.3,crit:5,range:1.7,hands:1,melee:1,spell:0,fist:1};
const weaponOf=()=>{const w=P.eq.mh;if(!w)return FIST;if(!w.up)return w.wd;if(!w._wu||w._wu.u!==w.up){const m=1+.04*w.up;Object.defineProperty(w,'_wu',{value:Object.assign({},w.wd,{min:w.wd.min*m,max:w.wd.max*m,u:w.up}),enumerable:false,writable:true,configurable:true})}return w._wu};
const weaponType=()=>P.eq.mh?P.eq.mh.type:'fist';
function skillUsable(id){const k=SK[id];if(!k.needs)return true;if(k.needs==='melee')return !!weaponOf().melee;if(k.needs==='bow')return weaponType()==='bow';return true}

/* ---- skill calculation ---- */
function calcSkill(id,sups){
 const sk=SK[id],S=PS,w=weaponOf(),L=P.gl[id]||1;
 const c={id,sk,L,tags:new Set(sk.tags),more:1,hitMore:1,dotMore:1,physMore:1,eleMore:1,speed:1,area:1,proj:sk.count||0,pierce:sk.pierce||0,chain:sk.chains||0,
  ail:{ignite:sk.ignite||0,poison:sk.poison||0,bleed:sk.bleed||0,chill:sk.chill||0,shock:sk.shock||0,stun:sk.stun||0},
  leech:0,cull:0,echo:false,cot:{},critAdd:0,critMultiAdd:0,gain:{},noElem:false,noAil:false,costMul:1,
  minionMore:1,minionSpd:1,minionLife:1,minionN:sk.n_||0,minionMax:0,dur:sk.dur||0,sups:[]};
 for(const sid of (sups||[])){if(!sid||!supOK(sid,id))continue;c.sups.push(sid);SUP[sid].mod(c);c.costMul*=SUP[sid].cm||1}
 if(S.f.arrow&&c.tags.has('projectile')&&c.tags.has('attack')&&sk.kind==='proj'){c.proj+=2;c.hitMore*=.75}
 if(S.f.dervish&&sk.kind==='spin')c.more*=1.3;
 if(S.f.conduit){if(sk.kind==='chain')c.chain+=2;c.hitMore*=.85}
 if(S.f.seismic&&(sk.kind==='slam'||sk.kind==='wave'))c.speed*=.85;
 if(S.f.abszero)c.ail.chill+=30;
 if(S.f.septic){c.dotMore*=1.5;c.hitMore*=.6}
 if(S.f.glass)c.more*=1.4;
 if(S.f.gambler)c.more*=.8;
 const isAtk=c.tags.has('attack'),isSp=c.tags.has('spell');
 const lm=isAtk?1+.06*(L-1):1+.09*(L-1);
 const T=['phys','fire','cold','light','pois'];
 const base={phys:[0,0],fire:[0,0],cold:[0,0],light:[0,0],pois:[0,0]};
 let eff;
 if(isAtk){const m=sk.wm*lm;base.phys=[w.min*m,w.max*m];eff=sk.wm}
 else if(sk.sb){base[sk.el||'fire']=[sk.sb[0]*lm,sk.sb[1]*lm];eff=sk.eff||1}else eff=0;
 if(sk.kind==='detonate')eff=1;
 for(const t of T){base[t][0]+=S.addR[t][0]*eff;base[t][1]+=S.addR[t][1]*eff}
 const tot=T.reduce((a,t)=>a+(base[t][0]+base[t][1])/2,0);
 for(const t in c.gain){base[t][0]+=tot*c.gain[t]*.85;base[t][1]+=tot*c.gain[t]*1.15}
 if(c.noElem){for(const t of ['fire','cold','light','pois']){base.phys[0]+=base[t][0];base.phys[1]+=base[t][1];base[t]=[0,0]}}
 const tagInc=(c.tags.has('melee')?S.incMelee||0:0)+(c.tags.has('projectile')?S.incProj||0:0)+(isSp?S.incSpell||0:0)+(c.tags.has('minion')?S.incMinion||0:0);
 const inc=(S.incDmg||0)+tagInc;
 const dmg={};let hasEle=false;
 const IK={phys:'incPhys',fire:'incFire',cold:'incCold',light:'incLight',pois:'incPois'};
 for(const t of T){
  const m=(1+(inc+(S[IK[t]]||0))/100)*c.more*c.hitMore*S.soulMore*(t==='phys'?c.physMore:(t==='pois'?1:c.eleMore));
  dmg[t]=[base[t][0]*m,base[t][1]*m];
 }
 c.dmg=dmg;
 c.dotInc=(1+((S.incDot||0)+inc*.5)/100)*c.dotMore*(S.soulMore);
 c.pen=S.pen||0;
 // ailment chances
 c.ail.ignite+=S.igniteCh||0;c.ail.poison+=S.poisonCh||0;c.ail.bleed+=S.bleedCh||0;c.ail.chill+=S.chillCh||0;c.ail.shock+=S.shockCh||0;
 if(c.noAil)for(const k in c.ail)c.ail[k]=0;
 // speed
 if(isAtk){c.rate=w.aps*(1+(S.atkSpeed||0)/100)*c.speed*(sk.kind==='spin'?1:1)}
 else c.rate=(1/(sk.ct||.6))*(1+(S.castSpeed||0)/100)*c.speed;
 c.rate=Math.min(c.rate,9);
 c.cd=(sk.cd||0)/(1+(S.cdr||0)/100);
 // crit
 const bc=isAtk?w.crit:6;
 c.critCh=clamp(bc*(1+((S.critInc||0)+c.critAdd)/100),0,95)/100;
 c.critMul=(150+(S.critMulti||0)+c.critMultiAdd)/100;
 // geometry
 const ar=1+(S.incArea||0)/100;
 c.radius=(sk.radius||0)*c.area*ar;
 c.range=(sk.range||0)*(c.tags.has('melee')?Math.sqrt(c.area*ar):1);
 if(c.tags.has('projectile'))c.proj+=sk.kind==='proj'||sk.kind==='ball'?(S.projCount||0):0;
 if(c.tags.has('projectile'))c.pierce+=S.pierce||0;
 c.chain+=(c.tags.has('chain')||c.tags.has('projectile'))?(S.chain||0):0;
 c.dur=c.dur*(1+((S.incArea||0)*.3)/100);
 c.cost=Math.max(1,Math.round(sk.cost*c.costMul*(1-(S.costRed||0)/100)*10)/10);
 c.leech+=S.leechLife||0;
 c.minionMax+=MIN[sk.mk]?MIN[sk.mk].max+(S.minionCount||0):0;
 // dps estimate
 const avg=T.reduce((a,t)=>a+(dmg[t][0]+dmg[t][1])/2,0);
 c.hit=avg*(1+c.critCh*(c.critMul-1));
 c.hitMin=T.reduce((a,t)=>a+dmg[t][0],0);c.hitMax=T.reduce((a,t)=>a+dmg[t][1],0);
 let n=1;if(sk.kind==='proj')n=Math.max(1,c.proj);if(sk.kind==='rain')n=sk.waves;if(sk.kind==='chain')n=1;if(sk.kind==='spin')n=1/(sk.tick/ (1) )/c.rate*1;
 const uses=sk.kind==='spin'?1/(sk.tick/Math.max(.5,c.rate/ (w.aps||1))):Math.min(c.rate,c.cd>0?1/c.cd:99);
 c.dps=c.hit*n*(sk.kind==='spin'?uses:uses)*(c.echo?1.7:1);
 if(sk.kind==='summon'||sk.kind==='cry')c.dps=0;
 if(sk.kind==='orbit')c.dps=c.hit*(sk.blades+c.proj)*2.2;
 if(sk.kind==='totem')c.dps=c.hit/ (sk.rate)*1;
 if(sk.kind==='detonate')c.dps=0;
 return c;
}
function skillCalcSlot(i){const s=P.slots[i];if(!s||!s.id)return null;return calcSkill(s.id,s.sup)}
function socketCount(){return clamp(2+Math.floor(P.lvl/10),2,6)}
