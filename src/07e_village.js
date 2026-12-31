'use strict';
/* ===== camp -> village -> town: data and daily simulation =====
   Everything here is plain data in P.V (saved with the game). The camp scene (07f) only draws it. */
const CAMP_W=153,CAMP_H=130,HUB={x:76,y:69},DAYLEN=75,MAXAWAY=96;
const VR={wood:{n:'Timber',c:'#c89a5a'},stone:{n:'Stone',c:'#b8bcc8'},ore:{n:'Iron ore',c:'#9aa6b8'},iron:{n:'Iron bars',c:'#dfe4f0'},crystal:{n:'Lumen crystal',c:'#7fdcff'},moss:{n:'Glowmoss',c:'#6af0a0'},herb:{n:'Whisper herb',c:'#c58bff'},bone:{n:'Wyrm bone',c:'#e8dcc0'},wheat:{n:'Wheat',c:'#e8c860'},veg:{n:'Vegetables',c:'#7ac860'},berry:{n:'Berries',c:'#e0507a'},bread:{n:'Bread',c:'#d89a50'}};
const VRORD=Object.keys(VR),VFOOD={berry:.8,veg:1,wheat:.6,bread:1.5},VFOODORD=['berry','veg','wheat','bread'];
const VPRICE={wood:3,stone:3,ore:6,iron:20,crystal:16,moss:6,herb:8,bone:9,wheat:3,veg:4,berry:5,bread:10};
const CROPS={wheat:{n:'Wheat',d:4,y:12,res:'wheat'},veg:{n:'Vegetables',d:5,y:9,res:'veg'},berry:{n:'Berries',d:3,y:7,res:'berry'},herb:{n:'Herbs',d:6,y:5,res:'herb'}};
const LVN=['','Tent Camp','Camp','Fortified Camp','Trading Camp','Hamlet','Village','Large Village','Market Town','Town','Walled Town'];
const PROFS={laborer:{n:'Laborer',c:70,k:40},woodcutter:{n:'Woodcutter',c:70,k:70},miner:{n:'Miner',c:80,k:80},farmer:{n:'Farmer',c:70,k:70},cook:{n:'Cook',c:90,k:90},smith:{n:'Smith',c:160,k:160},merchant:{n:'Merchant',c:140,k:140},guard:{n:'Guard',c:110,k:110},priest:{n:'Priest',c:150,k:150},scholar:{n:'Scholar',c:170,k:170}};
const VUP={
 2:{res:{wood:30,stone:15},gold:100,rn:0,need:{}},
 3:{res:{wood:80,stone:50},gold:350,rn:8,need:{bld:{storehouse:1}}},
 4:{res:{wood:150,stone:110,ore:20},gold:800,rn:25,need:{pop:4}},
 5:{res:{wood:260,stone:220,ore:60},gold:1600,rn:60,need:{pop:7,bld:{market:1}}},
 6:{res:{wood:420,stone:380,ore:110,iron:20},gold:3200,rn:110,need:{pop:12}},
 7:{res:{wood:650,stone:560,ore:180,iron:50},gold:6000,rn:190,need:{pop:20,bld:{tavern:1}}},
 8:{res:{wood:950,stone:850,iron:110,crystal:25},gold:11000,rn:300,need:{pop:30,bld:{townhall:1}}},
 9:{res:{wood:1300,stone:1250,iron:200,crystal:50},gold:19000,rn:450,need:{pop:42,bld:{temple:1}}},
 10:{res:{wood:1800,stone:1800,iron:320,crystal:90},gold:32000,rn:650,need:{pop:56,bld:{manor:1}}}
};
const BDEF={
 tent:{n:'Tent',cat:'Housing',w:2,h:2,un:1,cost:{wood:8,gold:10},ml:3,cap:[2,3,4],up:0,d:'Canvas shelter. Settlers need a bed before they will stay.'},
 cottage:{n:'Cottage',cat:'Housing',w:2,h:2,un:3,cost:{wood:30,stone:12,gold:60},ml:3,cap:[3,4,6],up:.5,d:'A proper home for a family.'},
 manor:{n:'Manor',cat:'Housing',w:4,h:3,un:8,cost:{wood:160,stone:140,iron:10,gold:1200},ml:3,cap:[8,10,12],up:4,tax:1.6,d:'Wealthy residents pay far more tax.'},
 barracks:{n:'Barracks',cat:'Housing',w:4,h:2,un:6,cost:{wood:90,stone:110,iron:10,gold:600},ml:2,cap:[4,6],jobs:[3,4],prof:'guard',svc:'safety',r:14,up:3,d:'Houses and trains guards.'},
 woodcamp:{n:"Woodcutters' Camp",cat:'Work',w:3,h:2,un:1,cost:{wood:18,stone:4,gold:40},ml:3,jobs:[2,3,4],prof:'woodcutter',out:{wood:8},up:1,d:'Cuts timber from the forest edge every day.'},
 quarry:{n:'Quarry',cat:'Work',w:3,h:3,un:2,cost:{wood:30,stone:10,gold:80},ml:3,jobs:[2,3,4],prof:'miner',out:{stone:6},up:1.5,d:'Hews building stone from the hillside.'},
 mine:{n:'Mine',cat:'Work',w:3,h:2,un:3,cost:{wood:60,stone:40,gold:200},ml:3,jobs:[2,3,4],prof:'miner',out:{ore:4},up:2,d:'Digs ore. Upgraded mines also bring up crystal.'},
 storehouse:{n:'Storehouse',cat:'Work',w:3,h:2,un:2,cost:{wood:40,stone:15,gold:60},ml:3,jobs:[1,1,2],prof:'laborer',store:[100,220,400],up:.5,d:'Raises the limit on everything in your stores.'},
 farm:{n:'Farm',cat:'Food',w:4,h:4,un:3,cost:{wood:45,stone:12,gold:120},ml:2,jobs:[2,3],prof:'farmer',plots:4,up:1.5,d:'Four plots. Plant by hand, or let farmhands do it for you.'},
 bakery:{n:'Bakery',cat:'Food',w:3,h:2,un:5,cost:{wood:50,stone:40,gold:240},ml:3,jobs:[2,2,3],prof:'cook',up:2,d:'Bakes wheat into bread, which feeds more and sells for more.'},
 smithy:{n:'Smithy',cat:'Craft',w:3,h:2,un:4,cost:{wood:50,stone:60,ore:20,gold:300},ml:3,jobs:[1,2,2],prof:'smith',up:2,d:'Smelts ore into iron bars and upgrades your gear.'},
 well:{n:'Well',cat:'Service',w:1,h:1,un:2,cost:{wood:10,stone:12,gold:30},ml:2,svc:'water',r:9,up:0,d:'Clean water keeps people happy.'},
 market:{n:'Market',cat:'Service',w:3,h:2,un:4,cost:{wood:50,stone:20,gold:150},ml:3,jobs:[1,1,2],prof:'merchant',svc:'trade',r:11,up:1,d:'Sell your goods at fair prices, automatically if you staff it.'},
 tavern:{n:'Tavern',cat:'Service',w:3,h:2,un:5,cost:{wood:70,stone:30,gold:280},ml:2,jobs:[1,2],prof:'cook',svc:'cheer',r:12,up:2,d:'Cheers the village and draws in newcomers.'},
 shrine:{n:'Shrine',cat:'Service',w:2,h:2,un:3,cost:{stone:30,gold:100},ml:3,svc:'faith',r:10,up:.5,d:'A quiet place that lifts spirits.'},
 guardpost:{n:'Guard Post',cat:'Service',w:2,h:2,un:3,cost:{wood:30,stone:20,gold:90},ml:2,jobs:[1,2],prof:'guard',svc:'safety',r:12,up:1,d:'Keeps the peace.'},
 fountain:{n:'Fountain',cat:'Service',w:2,h:2,un:5,cost:{stone:80,gold:260},ml:1,svc:'beauty',r:10,up:.5,d:'Makes the plaza lovely.'},
 guildhall:{n:'Guild Hall',cat:'Civic',w:4,h:3,un:5,cost:{wood:120,stone:100,gold:700},ml:3,jobs:[1,1,2],prof:'merchant',up:3,d:'+1 contract slot per level and better contract rewards.'},
 library:{n:'Library',cat:'Civic',w:3,h:2,un:6,cost:{wood:80,stone:60,gold:500},ml:2,jobs:[1,2],prof:'scholar',svc:'learning',r:13,up:2,d:'Scholars bring renown.'},
 townhall:{n:'Town Hall',cat:'Civic',w:4,h:3,un:6,cost:{wood:200,stone:220,iron:20,gold:1500},ml:1,jobs:[1],prof:'merchant',svc:'order',r:20,up:5,d:'Required to become a town. Raises tax income.'},
 temple:{n:'Temple',cat:'Civic',w:4,h:3,un:8,cost:{stone:300,crystal:10,gold:2200},ml:2,jobs:[1,2],prof:'priest',svc:'faith',r:16,up:4,d:'A grand house of worship.'}
};
/* v4 footprints: every building is another 50% bigger than in v3; ms is the model scale that goes with it, and service radii grow with the land */
const BIGSZ={tent:[6,6],cottage:[6,6],manor:[13,9],barracks:[13,8],woodcamp:[9,7],quarry:[9,9],mine:[9,7],storehouse:[9,7],farm:[12,12],bakery:[9,7],smithy:[9,7],well:[4,4],market:[12,8],tavern:[9,7],shrine:[6,6],guardpost:[6,6],fountain:[7,7],guildhall:[13,9],library:[9,7],townhall:[13,9],temple:[13,9]};
for(const k in BDEF){const d=BDEF[k],s=BIGSZ[k];d.ow=d.w;d.oh=d.h;if(s){d.w=s[0];d.h=s[1]}d.ms=(d.w/d.ow+d.h/d.oh)/2;if(d.r)d.r=Math.round(d.r*2.25)}
const BCATS=['Housing','Work','Food','Craft','Service','Civic'];
const JOBORD=['farm','woodcamp','quarry','bakery','mine','smithy','market','guardpost','tavern','library','temple','townhall','guildhall','barracks','storehouse'];
const SVCW={water:8,trade:6,cheer:8,faith:6,safety:7,beauty:5,learning:4,order:6};
const FIRST=['Aldo','Bera','Corin','Dessa','Edda','Falk','Gwen','Hobb','Isla','Jory','Kira','Lars','Mina','Nils','Orla','Pell','Quin','Rhea','Sten','Tove','Ulf','Vera','Wick','Yara','Zeke','Brynn','Cael','Doran','Elin','Finn','Greta','Hale','Ivo','Juna','Kellan','Lysa','Marek','Nessa','Oren','Petra'];
const LAST=['Ashby','Brook','Cole','Dunn','Fenwick','Gray','Hale','Marsh','Pike','Reed','Stone','Thorne','Vale','Wick','Ward','Wren'];
const GOALS=[
 {id:'wood',t:'Build a Woodcutters\' Camp',ck:()=>vCount('woodcamp')>0,rw:{gold:60,renown:2}},
 {id:'pop3',t:'Reach 3 villagers',ck:()=>V.pop.length>=3,rw:{gold:100,renown:3}},
 {id:'lv2',t:'Raise your camp to level 2',ck:()=>V.lvl>=2,rw:{res:{wood:40},renown:3}},
 {id:'store',t:'Build a Storehouse',ck:()=>vCount('storehouse')>0,rw:{gold:120,renown:3}},
 {id:'farm',t:'Build a Farm',ck:()=>vCount('farm')>0,rw:{gold:150,renown:4}},
 {id:'harv',t:'Harvest 60 crops',ck:()=>V.st.harv>=60,rw:{gold:150,renown:4}},
 {id:'pop8',t:'Reach 8 villagers',ck:()=>V.pop.length>=8,rw:{gold:300,renown:8}},
 {id:'mkt',t:'Build a Market',ck:()=>vCount('market')>0,rw:{gold:200,renown:5}},
 {id:'sold',t:'Earn 500 gold selling village goods',ck:()=>V.st.sold>=500,rw:{gold:300,renown:6}},
 {id:'enh',t:'Smith a +3 piece of gear',ck:()=>V.st.maxUp>=3,rw:{res:{iron:10},renown:6}},
 {id:'lv5',t:'Found a village (level 5)',ck:()=>V.lvl>=5,rw:{gold:600,renown:15}},
 {id:'pop20',t:'Reach 20 villagers',ck:()=>V.pop.length>=20,rw:{gold:900,renown:20}},
 {id:'tav',t:'Build a Tavern',ck:()=>vCount('tavern')>0,rw:{gold:300,renown:6}},
 {id:'lv8',t:'Become a town (level 8)',ck:()=>V.lvl>=8,rw:{gold:3000,renown:50}},
 {id:'pop40',t:'Reach 40 villagers',ck:()=>V.pop.length>=40,rw:{gold:4000,renown:60}}
];
let V=null;
function vNew(){
 return{lvl:1,renown:0,day:1,clk:DAYLEN*.2,last:Date.now(),nb:1,nv:1,
  res:{wood:45,stone:15,berry:12},bld:[],roads:[],pop:[],tax:1,happy:50,food:0,
  mk:{m:{},ord:null,car:0},auto:{wheat:30,veg:30,berry:40},cand:[],candDay:0,
  goals:{},st:{harv:0,sold:0,maxUp:0,earned:0},log:[],inc:0,fed:true,newb:0,tut:1,starter:1};
}
function vEnsure(){
 const fresh=!P.V;if(fresh)P.V=vNew();V=P.V;
 const d=vNew();for(const k in d)if(V[k]==null)V[k]=d[k];
 for(const k in d.st)if(V.st[k]==null)V.st[k]=d.st[k];
 if(!V.seed)V.seed=ri(1,2e9);if(!V.cleared)V.cleared=[];
 if(fresh){V.last=Date.now();V.ver=4}
}
const vName=()=>LVN[V?V.lvl:1]||'Camp';
const homeName=()=>!V||V.lvl<5?'camp':V.lvl>=8?'town':'the village';
const vTier=()=>V.lvl>=8?'town':V.lvl>=5?'village':'camp';
const vMaxBLv=()=>V.lvl<=2?1:V.lvl<=6?2:3;
const vTimeOfDay=()=>V.clk/DAYLEN;
function vLog(msg,col,silent){V.log.unshift({d:V.day,t:msg,c:col||'#cfd6ff'});if(V.log.length>14)V.log.pop();if(!silent&&G.mode==='town'&&G.f&&G.f.home)toast(msg,col||'#ffd98a')}
/* ---- stores ---- */
function vCount(t){let n=0;for(const b of V.bld)if(b.t===t)n++;return n}
const vBlds=t=>V.bld.filter(b=>b.t===t);
function vCap(){let c=60+50*V.lvl;for(const b of V.bld){const d=BDEF[b.t];if(d.store)c+=d.store[b.lv-1]}return c}
const vHave=r=>V.res[r]||0;
function vAdd(r,n){if(!n)return 0;const cap=vCap(),cur=V.res[r]||0;const a=Math.max(0,Math.min(n,cap-cur));V.res[r]=cur+a;return a}
function vCanPay(c,mul){mul=mul||1;for(const k in c){const n=Math.ceil(c[k]*mul);if(k==='gold'){if(P.gold<n)return false}else if(vHave(k)<n)return false}return true}
function vPay(c,mul){mul=mul||1;for(const k in c){const n=Math.ceil(c[k]*mul);if(k==='gold')P.gold-=n;else V.res[k]-=n}}
function vRefund(c,f){for(const k in c){const n=Math.floor(c[k]*f);if(k==='gold')P.gold+=n;else vAdd(k,n)}}
function costText(c,mul){mul=mul||1;return Object.keys(c).map(k=>{const n=Math.ceil(c[k]*mul),ok=k==='gold'?P.gold>=n:vHave(k)>=n,nm=k==='gold'?'gold':VR[k].n.toLowerCase();return `<span class="${ok?'ok':'no'}">${fmt(n)} ${nm}</span>`}).join(' · ')}
const vUpMul=lv=>[0,1.5,2.4][lv]||3;
const vUpCost=b=>{const c=BDEF[b.t].cost,o={};for(const k in c)o[k]=Math.ceil(c[k]*vUpMul(b.lv));return o};
/* ---- villagers ---- */
function vNameNew(){return pick(FIRST)+' '+pick(LAST)}
function vNewVillager(prof,hired){return{id:V.nv++,name:vNameNew(),prof:prof||'laborer',hired:hired?1:0,home:null,job:null,vr:ri(0,2),sk:ri(0,4),mood:60,day:V.day}}
/* a building turned by quarter turns swaps its width and depth; everything about its footprint goes through bdef(b) */
const _bdr={};
function bdefRot(t,rot){const d=BDEF[t];if(!((rot||0)&1))return d;return _bdr[t]||(_bdr[t]=Object.create(d,{w:{value:d.h},h:{value:d.w}}))}
const bdef=b=>bdefRot(b.t,b.rot);
const bcap=b=>{const d=bdef(b);return d.cap?d.cap[Math.min(b.lv,d.cap.length)-1]:0};
const bslots=b=>{const d=bdef(b);return d.jobs?d.jobs[Math.min(b.lv,d.jobs.length)-1]:0};
const vHousing=()=>V.bld.reduce((a,b)=>a+bcap(b),0);
function vAssign(){
 const bm=new Map(V.bld.map(b=>[b.id,b]));
 for(const v of V.pop){if(v.home&&!bm.has(v.home))v.home=null;if(v.job&&!bm.has(v.job))v.job=null}
 const hc=new Map(),jc=new Map();
 for(const v of V.pop){
  if(v.home){const b=bm.get(v.home),n=hc.get(v.home)||0;if(n>=bcap(b))v.home=null;else hc.set(v.home,n+1)}
  if(v.job){const b=bm.get(v.job),n=jc.get(v.job)||0;if(n>=bslots(b))v.job=null;else jc.set(v.job,n+1)}}
 const homes=V.bld.filter(b=>bcap(b)>0);
 for(const v of V.pop)if(!v.home){const h=homes.find(b=>(hc.get(b.id)||0)<bcap(b));if(h){v.home=h.id;hc.set(h.id,(hc.get(h.id)||0)+1)}}
 const works=V.bld.filter(b=>bslots(b)>0).sort((a,b)=>JOBORD.indexOf(a.t)-JOBORD.indexOf(b.t));
 for(const pass of[0,1])for(const b of works){
  const d=bdef(b);
  while((jc.get(b.id)||0)<bslots(b)){
   const un=V.pop.filter(v=>!v.job);
   const v=pass===0?un.find(v=>v.prof===d.prof):(un.find(v=>v.prof==='laborer')||un[0]);
   if(!v)break;v.job=b.id;jc.set(b.id,(jc.get(b.id)||0)+1)}}
}
const vWorkers=b=>V.pop.filter(v=>v.job===b.id);
const vResidents=b=>V.pop.filter(v=>v.home===b.id);
const vEff=(v,b)=>v.prof===bdef(b).prof?1:.7;
/* ---- roads and connectivity ---- */
const rk=(x,y)=>y*CAMP_W+x;
function vRoadSet(){const s=new Set(V.roads);return s}
const PLAZA_R=9.75;
const isPlaza=(x,y)=>{const dx=x+.5-(HUB.x+.5),dy=y+.5-(HUB.y+.5),r=Math.hypot(dx,dy),a=Math.atan2(dy,dx);return r<=PLAZA_R*(1+.11*Math.sin(3*a+1.3)+.07*Math.sin(5*a+.4))};
function vReach(){
 const rs=vRoadSet(),seen=new Set(),q=[];
 for(let y=HUB.y-14;y<=HUB.y+14;y++)for(let x=HUB.x-14;x<=HUB.x+14;x++)if(isPlaza(x,y)){seen.add(rk(x,y));q.push([x,y])}
 for(let h=0;h<q.length;h++){const[x,y]=q[h];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy,k=rk(nx,ny);if(!seen.has(k)&&rs.has(k)){seen.add(k);q.push([nx,ny])}}}
 return seen;
}
function vConnected(b,reach){
 const d=bdef(b);for(let y=b.y-1;y<=b.y+d.h;y++)for(let x=b.x-1;x<=b.x+d.w;x++){if(x>=b.x&&x<b.x+d.w&&y>=b.y&&y<b.y+d.h)continue;if(reach.has(rk(x,y)))return true}return false;
}
/* ---- happiness ---- */
function vHappy(){
 const homes=V.bld.filter(b=>bcap(b)>0&&vResidents(b).length),pop=V.pop.length;let h=40;
 h+=V.fed?8:-30;if(V.food>=pop*4&&pop)h+=4;
 const svcs=V.bld.filter(b=>bdef(b).svc);
 if(homes.length)for(const t in SVCW){let cov=0;for(const hm of homes){const hd=bdef(hm);if(svcs.some(s=>bdef(s).svc===t&&dist(hm.x+hd.w/2,hm.y+hd.h/2,s.x+bdef(s).w/2,s.y+bdef(s).h/2)<=bdef(s).r*(1+.12*(s.lv-1))))cov++}h+=SVCW[t]*cov/homes.length}
 h+=[10,0,-12][V.tax];
 if(V.lvl>=5&&homes.length){const rc=vReach();let un=0;for(const b of homes)if(!vConnected(b,rc))un++;h-=20*un/homes.length}
 if(pop>vHousing())h-=10;
 return clamp(Math.round(h),0,100);
}
/* ---- one day ---- */
function vDay(silent){
 V.day++;vAssign();
 const rc=V.lvl>=5?vReach():null,pre=P.gold,gain={};
 const addR=(r,n)=>{const a=vAdd(r,n);if(a)gain[r]=(gain[r]||0)+a;return a};
 let wage=0,upk=0,forage=0;
 // production
 for(const b of V.bld){const d=bdef(b);upk+=d.up||0;const ws=vWorkers(b);if(!ws.length)continue;
  const conn=rc&&!vConnected(b,rc)?.5:1,lm=[1,1.4,1.8][b.lv-1];let eff=0;for(const v of ws)eff+=vEff(v,b);
  if(d.out)for(const r in d.out)addR(r,Math.round(d.out[r]*eff*lm*conn*(.9+Math.random()*.2)));
  if(b.t==='mine'&&b.lv>=2&&Math.random()<.35*eff)addR('crystal',1);
  if(b.t==='bakery'){let n=Math.min(Math.round(3*eff*lm*conn),Math.floor(vHave('wheat')/2));if(n>0){V.res.wheat-=n*2;addR('bread',n*3)}}
  if(b.t==='smithy'){let n=Math.min(Math.round(1.5*eff*lm*conn),Math.floor(vHave('ore')/2));if(n>0){V.res.ore-=n*2;addR('iron',n)}}
  if(b.t==='library')V.renown+=.3*b.lv;if(b.t==='shrine')V.renown+=.15*b.lv;if(b.t==='townhall')V.renown+=.5;
  if(b.t==='tavern')P.gold+=Math.round(2*b.lv*ws.length);
  if(b.t==='farm')vFarmDay(b,ws,eff,conn,addR)}
 for(const b of V.bld)if(b.t==='farm'&&!vWorkers(b).length)vFarmGrow(b);
 for(const v of V.pop)if(!v.job&&v.prof!=='guard'){forage+=.8}
 if(forage)addR('berry',Math.round(forage));
 // food
 const pop=V.pop.length;let need=pop;V.fed=true;
 for(const f of VFOODORD){if(need<=0)break;const have=vHave(f),u=VFOOD[f],use=Math.min(have,Math.ceil(need/u));if(use>0){V.res[f]-=use;need-=use*u}}
 if(need>.01)V.fed=false;
 V.food=VFOODORD.reduce((a,f)=>a+vHave(f)*VFOOD[f],0);
 // money
 let tax=0;for(const v of V.pop){const b=V.bld.find(x=>x.id===v.home);tax+=2.5*(b&&bdef(b).tax||1)*[.6,1,1.6][V.tax]*(.6+V.happy/160);if(v.hired)wage+=1.5}
 if(vCount('townhall'))tax*=1.2;tax=Math.round(tax);wage=Math.round(wage);upk=Math.round(upk);
 P.gold+=tax-wage-upk;if(P.gold<0){P.gold=0;V.happy=Math.max(0,V.happy-5)}
 V.inc=tax-wage-upk;
 // mood and people
 V.happy=vHappy();for(const v of V.pop)v.mood=clamp(V.happy+ri(-8,8),0,100);
 const free=vHousing()-pop;
 if(free>0&&V.happy>=35&&V.fed){
  const ch=V.pop.length<2?1:.55+(V.happy-50)/200+(vCount('tavern')?.12:0)+(V.lvl>=5?.1:0);
  let n=Math.random()<ch?1:0;if(V.lvl>=5&&Math.random()<ch*.5)n++;if(V.lvl>=8&&Math.random()<ch*.4)n++;
  n=Math.min(n,free);
  for(let i=0;i<n;i++){const v=vNewVillager(Math.random()<.3?pick(['woodcutter','miner','farmer','cook']):'laborer');V.pop.push(v);V.newb=(V.newb||0)+1;vLog(`${v.name} has moved in.`,'#9fe6ff',silent);if(G.mode==='town'&&!silent)vOnArrive(v)}
 }else if(V.happy<25&&pop>0&&Math.random()<.35){
  const v=pick(V.pop);V.pop.splice(V.pop.indexOf(v),1);vLog(`${v.name} left the ${vTier()}, unhappy.`,'#ff9a9a',silent);if(G.mode==='town'&&!silent)vOnLeave(v)}
 if(!V.fed&&pop)vLog('Your people are going hungry!','#ff9a9a',silent);
 vAssign();
 // market
 const mk=V.mk;for(const r of VRORD){const m=mk.m[r]||1;mk.m[r]=clamp(m+(1-m)*.2+rnd(-.12,.12),.6,1.5)}
 if(vCount('market')){
  if(!mk.car&&V.day%11===0&&Math.random()<.8){mk.car=V.day+3;vLog('A merchant caravan has arrived. Prices are up!','#ffd98a',silent);if(G.mode==='town'&&!silent)vOnCaravan(true)}
  else if(mk.car&&V.day>mk.car){mk.car=0;if(G.mode==='town'&&!silent)vOnCaravan(false)}
  if(!mk.ord||V.day>mk.ord.due){mk.ord=vGenOrder()}
  const mkb=vBlds('market').find(b=>vWorkers(b).length);
  if(mkb)for(const r in V.auto){const keep=V.auto[r];if(keep==null)continue;const n=vHave(r)-keep;if(n>0)vSell(r,n,{auto:1})}
 }
 // hire candidates
 if(!V.cand.length||V.day-V.candDay>=5)vGenCands();
 vGoalsCheck(silent);
 return gain;
}
function vFarmGrow(b){for(const p of b.pl){if(p.c){p.d=Math.min(CROPS[p.c].d,p.d+1)}}}
function vFarmDay(b,ws,eff,conn,addR){
 vFarmGrow(b);const lm=1+.25*(b.lv-1);
 for(const p of b.pl){
  if(p.c&&p.d>=CROPS[p.c].d){addR(CROPS[p.c].res,Math.round(CROPS[p.c].y*lm*conn*Math.min(1.2,eff/1.5+.4)));V.st.harv+=CROPS[p.c].y;p.c=null;p.d=0}
  if(!p.c&&p.auto){p.c=p.auto;p.d=0}}
}
function vFarmPlant(b,i,crop){const p=b.pl[i];if(!p||p.c)return false;p.c=crop;p.d=0;p.auto=p.auto||crop;return true}
function vFarmHarvest(b,i){const p=b.pl[i];if(!p||!p.c||p.d<CROPS[p.c].d)return 0;const lm=1+.25*(b.lv-1),n=Math.round(CROPS[p.c].y*lm),a=vAdd(CROPS[p.c].res,n);V.st.harv+=n;p.c=null;p.d=0;return a}
/* ---- trade ---- */
const vMarketLv=()=>Math.max(0,...vBlds('market').map(b=>b.lv));
function vPriceOf(r){return VPRICE[r]*(V.mk.m[r]||1)*(V.mk.car&&V.day<=V.mk.car?1.25:1)*(1+.08*Math.max(0,vMarketLv()-1))}
function vSell(r,n,o){
 o=o||{};n=Math.min(n,vHave(r));if(n<=0)return 0;
 const g=Math.round(n*vPriceOf(r)*(o.fenn?.7:1));V.res[r]-=n;P.gold+=g;V.st.sold+=g;V.st.earned+=g;
 if(!o.auto&&!o.silent)toast(`Sold ${n} ${VR[r].n.toLowerCase()} for ${fmt(g)} gold`,'#ffd98a');return g;
}
function vGenOrder(){
 const pool=['wheat','veg','berry','wood','stone'];if(vCount('bakery'))pool.push('bread','bread');if(vCount('smithy'))pool.push('iron');if(vCount('farm'))pool.push('herb');
 const r=pick(pool),n=Math.round((r==='iron'||r==='bread'?15:30)*(1+V.lvl*.25)*rnd(.8,1.2));
 return{res:r,n,gold:Math.round(n*VPRICE[r]*1.7),renown:Math.round(2+V.lvl*.8),due:V.day+9};
}
function vDeliver(){const o=V.mk.ord;if(!o||vHave(o.res)<o.n)return false;V.res[o.res]-=o.n;P.gold+=o.gold;V.renown+=o.renown;V.st.sold+=o.gold;V.st.earned+=o.gold;toast(`Trade order filled: +${fmt(o.gold)} gold, +${o.renown} renown`,'#ffd98a');V.mk.ord=vGenOrder();V.mk.ord.due=V.day+9;return true}
/* ---- hiring ---- */
function vHireCost(p){return Math.round(PROFS[p].c*(1+V.lvl*.06))}
function vGenCands(){
 V.candDay=V.day;V.cand=[];const pool=['laborer','woodcutter','miner','farmer','cook','merchant','guard','priest','scholar','smith'].filter(p=>p!=='smith'||vCount('smithy')).filter(p=>p!=='scholar'||vCount('library')).filter(p=>p!=='priest'||vCount('shrine')||vCount('temple')).filter(p=>p!=='merchant'||vCount('market')||vCount('townhall')||vCount('guildhall'));
 for(let i=0;i<4;i++){const p=pick(pool);V.cand.push({id:V.nv+100+i+V.day*10,name:vNameNew(),prof:p,cost:vHireCost(p),vr:ri(0,2),sk:ri(0,4)})}
}
function vHire(id){
 const c=V.cand.find(x=>x.id===id);if(!c)return false;
 if(V.pop.length>=vHousing()){toast('No free beds. Build more homes first.','#ff9a9a');return false}
 if(P.gold<c.cost){toast('Not enough gold','#ff9a9a');return false}
 P.gold-=c.cost;const v=vNewVillager(c.prof,true);v.name=c.name;v.vr=c.vr;v.sk=c.sk;V.pop.push(v);V.cand=V.cand.filter(x=>x!==c);vAssign();
 vLog(`${v.name} joined as a ${PROFS[v.prof].n.toLowerCase()}.`,'#9fe6ff');if(G.mode==='town')vOnArrive(v,true);return true;
}
function vDismiss(id){const i=V.pop.findIndex(v=>v.id===id);if(i<0)return;const v=V.pop[i];V.pop.splice(i,1);vAssign();vLog(`${v.name} was sent away.`,'#cfd6ff');if(G.mode==='town')vOnLeave(v)}
/* ---- settlement level ---- */
function vReqs(l){
 const u=VUP[l];if(!u)return null;const out=[];
 out.push({t:`Costs ${costText(Object.assign({},u.res,{gold:u.gold}))}`,ok:vCanPay(Object.assign({},u.res,{gold:u.gold}))});
 const mx=Math.max(0,...Object.keys(u.res).map(k=>u.res[k]));if(mx>vCap())out.push({t:`Stores hold ${vCap()}: build or upgrade a Storehouse`,ok:false});
 if(u.rn)out.push({t:`${u.rn} renown`,ok:V.renown>=u.rn});
 if(u.need.pop)out.push({t:`${u.need.pop} villagers`,ok:V.pop.length>=u.need.pop});
 if(u.need.bld)for(const k in u.need.bld)out.push({t:`Build a ${BDEF[k].n}`,ok:vCount(k)>=u.need.bld[k]});
 return out;
}
function vCanUp(){const r=vReqs(V.lvl+1);return !!r&&r.every(x=>x.ok)}
function vLevelUp(){
 if(!vCanUp())return false;const u=VUP[V.lvl+1];vPay(Object.assign({},u.res,{gold:u.gold}));V.lvl++;
 vLog(`Your settlement is now a ${vName()}!`,'#ffd98a');if(V.lvl===5)vLog('You can now lay roads and found a proper village.','#7affd0');if(V.lvl===8)vLog('Your village has grown into a town.','#7affd0');
 vGoalsCheck();if(G.mode==='town')vOnLevel();return true;
}
/* ---- goals ---- */
function vGoalsCheck(silent){for(const g of GOALS)if(!V.goals[g.id]&&g.ck()){V.goals[g.id]=1;if(!silent&&G.mode==='town')toast('Charter goal complete: '+g.t,'#7affd0');V.newGoal=1}}
function vClaim(id){const g=GOALS.find(x=>x.id===id);if(!g||V.goals[id]!==1)return;V.goals[id]=2;const r=g.rw;if(r.gold)P.gold+=r.gold;if(r.renown)V.renown+=r.renown;if(r.res)for(const k in r.res)vAdd(k,r.res[k]);toast('Reward claimed!','#ffd98a')}
/* ---- smith ---- */
const vSmithMax=()=>{const l=Math.max(0,...vBlds('smithy').map(b=>b.lv));return l?[0,4,7,10][l]:0};
function vEnhCost(it){const n=it.up||0;return{gold:Math.round(70*Math.pow(1.85,n)*(1+(it.ilvl||1)*.05)),iron:2+2*n,crystal:n>=4?n-3:0}}
function vEnhance(it){
 const n=it.up||0;if(n>=vSmithMax()){toast('The smith cannot take it further. Upgrade the Smithy.','#ff9a9a');return false}
 const c=vEnhCost(it),cost={gold:c.gold,iron:c.iron};if(c.crystal)cost.crystal=c.crystal;
 if(!vCanPay(cost)){toast('You lack the materials','#ff9a9a');return false}
 vPay(cost);it.up=n+1;V.st.maxUp=Math.max(V.st.maxUp,it.up);recalc();vGoalsCheck();return true;
}
function vSmelt(n){n=Math.min(n,Math.floor(vHave('ore')/3));if(n<=0)return 0;V.res.ore-=n*3;vAdd('iron',n);return n}
/* ---- time ---- */
function vAdvance(sec,silent){
 let days=0,gain={};V.clk+=sec;
 while(V.clk>=DAYLEN&&days<MAXAWAY){V.clk-=DAYLEN;days++;const g=vDay(silent);for(const k in g)gain[k]=(gain[k]||0)+g[k]}
 if(V.clk>=DAYLEN)V.clk=V.clk%DAYLEN;
 return{days,gain};
}
function vSim(){
 if(!V)return;const now=Date.now();let el=(now-V.last)/1000;V.last=now;if(el<=0)return;
 if(el>MAXAWAY*DAYLEN)el=MAXAWAY*DAYLEN;
 const g0=P.gold,p0=V.pop.length,big=el>DAYLEN*1.2;
 const r=vAdvance(el,big);
 if(big&&r.days>0){const parts=Object.keys(r.gain).filter(k=>r.gain[k]>0).sort((a,b)=>r.gain[b]-r.gain[a]).slice(0,4).map(k=>`+${fmt(r.gain[k])} ${VR[k].n.toLowerCase()}`);
  V.away={days:r.days,gold:P.gold-g0,pop:V.pop.length-p0,parts};V.awayShow=1}
}
/* ---- bag -> stores ---- */
function vDeposit(){
 let n=0,over=0;const names={};
 for(const c of[P.bag,P.safe])for(const e of c.items.slice()){const it=e.it;if(it.kind!=='res')continue;
  const a=vAdd(it.res,it.stack);if(a>0){names[it.res]=(names[it.res]||0)+a;n+=a}
  if(a>=it.stack)contRemove(c,it);else{it.stack-=a;over+=it.stack}}
 return{n,over,names};
}
/* ---- dive drops ---- */
function vDiveRes(d,B){const r=Math.random();return r<.45?'wood':r<.8?'stone':pick(B.res||['ore'])}
