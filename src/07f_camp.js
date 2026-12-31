'use strict';
const rtSet=(o,k,v)=>Object.defineProperty(o,k,{value:v,writable:true,enumerable:false,configurable:true});
/* ===== the camp scene: terrain, 3D buildings, roads, farm fields, scenery, build mode, walking villagers ===== */
const CAMP_B={id:'camp',n:'Camp',sub:'Home',fl:['#6f9248','#8aaa5c'],wl:['#3f5a34','#5f7c44'],fog:'#9cc2d6',amb:'#fff1d0',lamp:'#ffe0a0',part:['mote','#fff0b0'],haz:null,props:['rock','rock','mush','rock'],shapes:[1,0,0,0],en:[],boss:[],res:[]};
TCOL.camp={ground:['#587a42','#76975a'],rock:['#3a5232','#587040']};GRNDX.camp=(g,rn,S,c,st)=>{grassTufts(g,rn,S,130,['#5f9a46','#7db35a','#3f7a38','#8fc06a']);for(let i=0;i<10;i++){g.fillStyle=['#fff2b0','#ffd0e0','#ffffff'][i%3];g.beginPath();g.arc(rn()*S,rn()*S,1.8,0,6.28);g.fill()}for(let i=0;i<6;i++){g.fillStyle='rgba(110,110,100,.55)';g.beginPath();g.ellipse(rn()*S,rn()*S,2.4,1.6,rn()*3,0,6.28);g.fill()}};ROCKX.camp=ROCKX.ruins;WALLH.camp=[1.8,1.0];DECA.camp=['#6f9248','#e8f0c0','rune'];
const CAMP={grp:null,nat:null,door:null,pond:null,gmesh:null,gtex:null,gcv:null,gdirty:0,gT:0,scn:[],base:null,wk:[],vis:[],smokeT:0,ovl:null,fp:null,ghost:null,roadM:null,hov:null};
const OCC={FREE:0,BLD:1,ROAD:2,KEEP:3,CORR:4,OBST:5,FIX:6,WATER:7};
const blockedOcc=o=>o===1||o===5||o===6;
/* the four stalls around the plaza: each plot is a little bigger than the model standing on it (so nothing you can see is walkable), and each NPC waits just outside */
const FIXT=[
 {m:'caravan',lv:1,x:55,y:61,w:11,h:5,npc:'merchant',label:'Merchant Fenn',panel:'shop',prompt:'Trade with Fenn',nx:60.4,ny:67.3,ks:2.25},
 {m:'tent',lv:2,x:86,y:51,w:11,h:11,npc:'guild',label:'Guild Clerk Mira',panel:'guild',prompt:'Open the mission board',nx:91.5,ny:63.3,ks:1.69},
 {m:'tent',lv:3,x:55,y:78,w:13,h:12,npc:'gem',label:'Gem Cutter Oro',panel:'gems',prompt:'Visit the Gem Cutter',nx:61.5,ny:91.3,ks:1.69},
 {m:'shrine',lv:1,x:86,y:76,w:12,h:8,npc:'healer',label:'Priestess Lia',panel:'heal',prompt:'Receive a blessing',nx:92,ny:85.3,ks:1.69}
];
const GATE_P={x:77.6,y:32.2},DOOR_P={x:77.6,y:28.6},STASH_P={x:82.4,y:80.4},SIGN_P={x:71.1,y:80},CARAV_P={x:55.1,y:46.1};
const DOOR_S=1.35;
const CARAV_FP={x:49,y:43,w:12,h:6};
const caravanOn=()=>!!(V&&V.mk&&V.mk.car&&V.day<=V.mk.car&&vCount('market'));
const POND={x:111,y:92.7,rx:8.85,ry:5.85};
const pondR=a=>1+.12*Math.sin(3*a+.8)+.08*Math.sin(5*a+2.1);
const inPond=(x,y,k)=>{const dx=(x-POND.x)/POND.rx,dy=(y-POND.y)/POND.ry;return Math.hypot(dx,dy)<=k*pondR(Math.atan2(dy,dx))};
/* the winding track from the Abyss door down to the plaza */
const pathT=y=>Math.max(0,Math.min(1,(y-29.25)/31.5));
const pathX=(y,sg)=>HUB.x+.5+sg*7.65*Math.sin(pathT(y)*5.5)*(1-.45*pathT(y));
const pathW=y=>3.3+.68*Math.sin(y*.31);
function pathD(cx,cy,sg){let best=14;for(let y=Math.max(28.8,cy-7.8);y<=Math.min(64.2,cy+7.8);y+=.4){const d=Math.hypot(cx-pathX(y,sg),cy-y)-pathW(y);if(d<best)best=d}return best}
function campPathMask(sg){
 const W=CAMP_W,H=CAMP_H,pm=new Uint8Array(W*H),pc=new Uint8Array(W*H);
 for(let y=28;y<=HUB.y+1;y++)for(let x=Math.max(0,HUB.x-21);x<=Math.min(W-1,HUB.x+21);x++){const d=pathD(x+.5,y+.5,sg);if(d<=.75)pm[y*W+x]=2;else if(d<=3.15)pm[y*W+x]=1;if(d<=5)pc[y*W+x]=1}
 return{pm,pc};
}
function vTerr(l){l=l||V.lvl;const rx=20.25+6.75*(l-1),ry=16.2+5.2*(l-1),cx=HUB.x+.5,cy=HUB.y+1.5;return{cx,cy,rx,ry,x0:Math.max(0,Math.floor(cx-rx*1.1)),x1:Math.min(CAMP_W,Math.ceil(cx+rx*1.1)),y0:Math.max(0,Math.floor(cy-ry*1.1)),y1:Math.min(CAMP_H,Math.ceil(cy+ry*1.1))}}
const inTerr=(x,y,T)=>{const dx=(x+.5-T.cx)/T.rx,dy=(y+.5-T.cy)/T.ry;return dx*dx+dy*dy<=1+.08*Math.sin(x*.6+(V?V.seed%7:0))+.07*Math.sin(y*.73+x*.2)};
/* ---- terrain / occupancy ---- */
function campRebuildG(){
 const f=G.f,{g0,occ,g}=f;for(let i=0;i<g0.length;i++)g[i]=g0[i]&&!blockedOcc(occ[i])?T_FLOOR:T_WALL;
}
function campMakeOcc(f,ign){
 const W=CAMP_W,H=CAMP_H,occ=f.occ;occ.fill(0);
 for(const b of V.bld)bldEnsureOrg(b);
 const mk=f.mk||(f.mk=new Uint8Array(W*H));mk.fill(0);   // mk: tiles whose walls are the building model's own outline (see campMask), not the tile square
 const mark=(x0,y0,w,h,v,own)=>{for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)if(x>=0&&y>=0&&x<W&&y<H&&f.g0[y*W+x]){occ[y*W+x]=v;if(own)mk[y*W+x]=1}};
 const pm=CAMP.pm;if(pm)for(let i=0;i<W*H;i++)if(pm[i]&&f.g0[i])occ[i]=OCC.CORR;
 const wo=CAMP.wocc;if(wo)for(let i=0;i<W*H;i++)if(wo[i]&&f.g0[i])occ[i]=wo[i]===2?OCC.KEEP:OCC.WATER;
 mark(Math.floor(CARAV_P.x)-4,Math.floor(CARAV_P.y)-4,20,12,OCC.KEEP);mark(67,28,21,5,OCC.KEEP);
 if(caravanOn())mark(CARAV_FP.x,CARAV_FP.y,CARAV_FP.w,CARAV_FP.h,OCC.FIX,1);
 for(let y=HUB.y-14;y<=HUB.y+14;y++)for(let x=HUB.x-14;x<=HUB.x+14;x++)if(isPlaza(x,y)&&f.g0[y*W+x])occ[y*W+x]=OCC.KEEP;
 for(const fx of FIXT){mark(fx.x,fx.y,fx.w,fx.h,OCC.FIX,1);mark(Math.floor(fx.nx)-3,fx.y+fx.h,7,4,OCC.KEEP)}
 mark(Math.floor(STASH_P.x)-3,Math.floor(STASH_P.y)-2,6,4,OCC.KEEP);mark(Math.floor(SIGN_P.x)-3,Math.floor(SIGN_P.y)-2,6,4,OCC.KEEP);
 for(let y=Math.floor(POND.y-POND.ry*1.3);y<=Math.ceil(POND.y+POND.ry*1.3);y++)for(let x=Math.floor(POND.x-POND.rx*1.3);x<=Math.ceil(POND.x+POND.rx*1.3);x++)if(x>=0&&y>=0&&x<W&&y<H&&f.g0[y*W+x]&&inPond(x+.5,y+.5,1.05))occ[y*W+x]=OCC.FIX;
 for(const k of V.roads)if(occ[k]===0||occ[k]===OCC.CORR)occ[k]=OCC.ROAD;
 for(const b of V.bld){if(b===ign)continue;const d=bdef(b);mark(b.x,b.y,d.w,d.h,OCC.BLD,1)}
 for(const o of (V.obst||[])){const k=o.y*W+o.x;if(!V.cleared.includes(k)&&occ[k]===0&&f.g0[k])occ[k]=OCC.OBST}
}
const ri2=(rn,a,b)=>a+Math.floor(rn()*(b-a+1));
function campGenObst(f){
 if(V.obst)return;V.obst=[];V.cleared=V.cleared||[];
 const rn=mulberry(V.seed^0x77),T=vTerr(3),gn=vnoise((V.seed^0x3c3c)&0xffff),W=CAMP_W;
 for(let n=0,tries=0;n<280&&tries<26000;tries++){
  const x=ri2(rn,9,W-12),y=ri2(rn,29,CAMP_H-13),k=y*W+x;
  if(!f.g0[k]||f.occ[k]!==0||inTerr(x,y,T))continue;
  if(rn()>.08+.92*sstep(.34,.62,gn(x*.06,y*.06,2)))continue;
  let near=false;for(const o of V.obst){const dx=o.x-x,dy=o.y-y;if(dx*dx+dy*dy<5.2)near=true}if(near)continue;
  const r=rn();V.obst.push({k:r<.5?'tree':r<.68?'pine':r<.8?'rock':'bush',v:ri2(rn,0,4),x,y,s:+(.8+rn()*.4).toFixed(2),jx:+((rn()-.5)*.6).toFixed(2),jy:+((rn()-.5)*.6).toFixed(2)});n++}
}
/* ---- scenery: low-poly 3D trees on the forest rim, clearable trees and rocks in the meadow ---- */
function campScenery(f){
 const rn=mulberry(V.seed),W=CAMP_W,H=CAMP_H,list=[],gn=vnoise((V.seed^0x5a5a)&0xffff);
 const D=new Float32Array(W*H);for(let i=0;i<W*H;i++)D[i]=f.g0[i]?0:99;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;let d=D[i];if(x>0)d=Math.min(d,D[i-1]+1);if(y>0){d=Math.min(d,D[i-W]+1);if(x>0)d=Math.min(d,D[i-W-1]+1.4);if(x<W-1)d=Math.min(d,D[i-W+1]+1.4)}D[i]=d}
 for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){const i=y*W+x;let d=D[i];if(x<W-1)d=Math.min(d,D[i+1]+1);if(y<H-1){d=Math.min(d,D[i+W]+1);if(x<W-1)d=Math.min(d,D[i+W+1]+1.4);if(x>0)d=Math.min(d,D[i+W-1]+1.4)}D[i]=d}
 const CS=1.95;
 for(let y=0;y<H;y+=CS)for(let x=0;x<W;x+=CS){
  const px=x+rn()*CS,py=y+rn()*CS,tx=Math.floor(px),ty=Math.floor(py);if(tx>=W||ty>=H)continue;const d=D[ty*W+tx];
  if(d<1.15||d>7)continue;
  if(Math.abs(px-DOOR_P.x)<12.6&&py<38.7||pathD(px,py,CAMP.sg)<3.3)continue;
  if(CAMP.wocc&&CAMP.wocc[ty*W+tx]||inPond(px,py,1.4))continue;
  const dens=sstep(.28,.6,gn(px*.067,py*.067,2));if(rn()>(d<2.6?.62:.85)*(.14+.86*dens))continue;
  const r=rn(),k=d<4&&r<.13?'rock':d<2.6&&r<.3?'bush':rn()<(d<3.2?.6:.3)?'tree':'pine';
  list.push({k,v:Math.floor(rn()*5),x:px,y:py,s:((k==='rock'?.9:.82)+rn()*.5+(k==='pine'||k==='tree'?Math.min(.3,d*.04):0))*.95*1.3,h:1});
 }
 for(const o of V.obst||[]){const k=o.y*W+o.x;if(V.cleared.includes(k))continue;list.push({k:o.k,v:o.v,x:o.x+.5+(o.jx||0),y:o.y+.5+(o.jy||0),s:(o.s||1)*(o.k==='tree'||o.k==='pine'?.9:.97)*1.3,h:0})}
 // reeds and stones around the lake and along the river
 for(let i=0;i<30;i++){const a=i/30*TAU+rn()*.3;if(a>1.3&&a<2.3)continue;const r=pondR(a)*1.14;list.push({k:i%5===0?'rock':'reed',v:i,x:POND.x+Math.cos(a)*POND.rx*r,y:POND.y+Math.sin(a)*POND.ry*r,s:(i%5===0?.5:1.1+rn()*.4)*1.3,h:0})}
 for(const e of riverScenery(rn))if(!inPond(e.x,e.y,1.4))list.push(e);
 return list;
}
function campBuildScenery(f){
 if(CAMP.nat){GL.world.remove(CAMP.nat);natDispose(CAMP.nat);CAMP.nat=null}
 const grp=natBuild(campScenery(f),(x,z)=>GL.terr?GL.terr.hAt(x,z):0);GL.world.add(grp);CAMP.nat=grp;
}
/* ---- build the whole camp ---- */
function campClear(){
 if(CAMP.grp){for(const b of V?V.bld:[])campDropMesh(b);CAMP.grp.traverse(o=>{if(o.geometry&&!Object.values(GEO).includes(o.geometry))o.geometry.dispose();if(o.material&&!o.material.shared&&o.material.dispose){if(o.material.map&&!o.material.map.shared)o.material.map.dispose();o.material.dispose()}});GL.scene.remove(CAMP.grp);CAMP.grp=null}
 if(CAMP.nat){GL.world.remove(CAMP.nat);natDispose(CAMP.nat);CAMP.nat=null}
 CAMP.carOn=undefined;CAMP.door=null;CAMP.pond=null;CAMP.pond2=null;CAMP.river=null;CAMP.rtex=null;CAMP.gmesh=null;CAMP.gdirty=0;CAMP.gre=0;GL.wat=null;
 for(const w of CAMP.wk){if(w.o)removeObjSafe(w.o)}CAMP.wk.length=0;
 if(CAMP.fixG){GL.scene.remove(CAMP.fixG);CAMP.fixG=null}
 for(const k of['roadM','ovl','fp','ghost','caravanG']){if(CAMP[k]){GL.scene.remove(CAMP[k]);CAMP[k]=null}}
 CAMP.scn=[];CAMP.vis=[];if(G.bm)G.bm.on=false;
 document.body.classList.remove('building');
}
const removeObjSafe=o=>{const i=G.objs.indexOf(o);if(i>=0)removeObj(o)};
/* old saves: v1 = a 68x58 camp with the first building sizes, v2 = 68x58 with the second, v3 = 102x87 with the third; everything is carried over to today's land and sizes */
const BIGSZ_V2={tent:[3,3],cottage:[3,3],manor:[6,4],barracks:[6,3],woodcamp:[4,3],quarry:[4,4],mine:[4,3],storehouse:[4,3],farm:[5,5],bakery:[4,3],smithy:[4,3],well:[2,2],market:[5,3],tavern:[4,3],shrine:[3,3],guardpost:[3,3],fountain:[3,3],guildhall:[6,4],library:[4,3],townhall:[6,4],temple:[6,4]};
const BIGSZ_V3={tent:[4,4],cottage:[4,4],manor:[9,6],barracks:[9,5],woodcamp:[6,5],quarry:[6,6],mine:[6,5],storehouse:[6,5],farm:[8,8],bakery:[6,5],smithy:[6,5],well:[3,3],market:[8,5],tavern:[6,5],shrine:[4,4],guardpost:[4,4],fountain:[5,5],guildhall:[9,6],library:[6,5],townhall:[9,6],temple:[9,6]};
function campMigrate(f){
 const ver=V.ver||1,oldW=ver>=3?102:68,sc=CAMP_W/oldW;
 const old=V.bld;V.bld=[];V.obst=null;V.cleared=[];
 const oldRoads=V.roads.map(k=>[k%oldW,(k/oldW)|0]);V.roads=[];
 campMakeOcc(f);let lost=0,moved=0;
 const fits=(d,x,y)=>{
  for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++){const tx=x+i,ty=y+j,k=ty*CAMP_W+tx;if(tx<0||ty<0||tx>=CAMP_W||ty>=CAMP_H||!f.g0[k])return false;if(f.occ[k]!==0&&f.occ[k]!==OCC.CORR)return false}
  let door=0;for(let i=0;i<d.w;i++){const k=(y+d.h)*CAMP_W+x+i;if(f.g0[k]&&!blockedOcc(f.occ[k]))door++}return door>0};
 for(const b of old){const d=BDEF[b.t],os=ver>=3?(BIGSZ_V3[b.t]||[d.w,d.h]):ver>=2?(BIGSZ_V2[b.t]||[d.w,d.h]):[d.ow,d.oh];
  const cx=(b.x+os[0]/2)*sc,cy=(b.y+os[1]/2)*sc,ax=Math.round(cx-d.w/2),ay=Math.round(cy-d.h/2);
  let best=null;
  for(let r=0;r<=14&&!best;r++){let bd=1e9;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=ax+dx,y=ay+dy;if(fits(d,x,y)){const q=dx*dx+dy*dy;if(q<bd){bd=q;best=[x,y]}}}}
  if(best){b.x=best[0];b.y=best[1];V.bld.push(b);for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)f.occ[(b.y+j)*CAMP_W+b.x+i]=OCC.BLD;if(f.mk)for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)f.mk[(b.y+j)*CAMP_W+b.x+i]=1;if(best[0]!==ax||best[1]!==ay)moved++}
  else{vRefund(d.cost,1);lost++}}
 // roads keep their shape, drawn at the new scale
 const seen=new Set();for(const[x,y]of oldRoads){const x0=Math.floor(x*sc),x1=Math.ceil((x+1)*sc),y0=Math.floor(y*sc),y1=Math.ceil((y+1)*sc);
  for(let ty=y0;ty<y1;ty++)for(let tx=x0;tx<x1;tx++){const k=ty*CAMP_W+tx;if(tx<0||ty<0||tx>=CAMP_W||ty>=CAMP_H||seen.has(k)||!f.g0[k])continue;if(f.occ[k]===0||f.occ[k]===OCC.CORR){seen.add(k);V.roads.push(k);f.occ[k]=OCC.ROAD}}}
 V.ver=4;V.starter=0;
 const msg=`Your ${vName().toLowerCase()} has grown again: the land is half again as wide and every building is 50% bigger.`+(lost?` ${lost} building${lost>1?'s':''} no longer fit and ${lost>1?'were':'was'} refunded in full.`:moved?` ${moved} building${moved>1?'s were':' was'} nudged to fit the land.`:'');
 setTimeout(()=>toast(msg,'#ffd98a'),1800);
}
function buildCamp(){
 vEnsure();clearFloor();campClear();G.mode='town';G.depth=0;
 const W=CAMP_W,H=CAMP_H,g0=new Uint8Array(W*H),nz=vnoise(V.seed&0xffff);
 CAMP.sg=(V.seed&1)?1:-1;const pp=campPathMask(CAMP.sg);CAMP.pm=pp.pm;
 riverBuild();campHillsInit(V.seed);campWaterOcc();
 // an irregular, lobed clearing in the forest; the track from the door is cut through the hills
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const dx=(x+.5-77.6)/60.75,dy=(y+.5-74.25)/45,a=Math.atan2(dy,dx),e=dx*dx+dy*dy+(nz(x*.05,y*.05,3)-.5)*.5+.1*Math.sin(3*a+(V.seed%6.28));
  if(e<1&&y>=29&&y<=H-13&&x>=10&&x<=W-13)g0[y*W+x]=T_FLOOR;
  if(pp.pc[y*W+x])g0[y*W+x]=T_FLOOR}
 CAMP_B.n=vName();CAMP_B.sub=V.lvl>=5?'Home of your people':'Your camp at the Abyss';
 const f={W,H,g:g0,g0,occ:new Uint8Array(W*H),B:CAMP_B,rooms:[],start:{cx:HUB.x,cy:HUB.y+6},exit:null,d:1,boss:false,camp:false,home:true,floorH:campFloorH,tR:2};G.f=f;
 if((V.ver||1)<4)campMigrate(f);
 campMakeOcc(f);campGenObst(f);campMakeOcc(f);
 if(V.starter){V.starter=0;V.roads=[];if(!V.bld.length)vAddBld('tent',58,70,true);campMakeOcc(f)}
 buildFloorMesh(f);campWaterGrid();
 f.g=new Uint8Array(g0);campRebuildG();computeFlow();
 const sc=GL.scene.fog;sc.near=60;sc.far=230;GL.fogBase=[60,230];
 CAMP.grp=new THREE.Group();GL.scene.add(CAMP.grp);
 campFlatten();
 campBuildScenery(f);campPaintGround();campPond();CAMP.grp.add(campRiverMesh());campDoor();
 campFixtures();
 for(const b of V.bld){campMesh(b,true)}
 campOverlay();
 // objects
 const dr=DOOR_S/.82;
 mkObj('gate',GATE_P.x,GATE_P.y,{act:true,label:'The Abyss Door',lcol:'#d8c0ff',panel:'gate',prompt:'Descend into the Abyss',lh:4.6,hit:(wx,wy)=>wx>=DOOR_P.x-4.5*dr&&wx<=DOOR_P.x+4.5*dr&&wy>=DOOR_P.y-7.2*dr&&wy<=DOOR_P.y+2.7*dr});
 mkObj("bonfire",HUB.x+.5,HUB.y+.5,{p3:"bonfire",s3:1.55});
 mkObj('stash',STASH_P.x,STASH_P.y,{p3:'stash',s3:1.4,act:true,label:'Stash',lcol:'#9fe6ff',panel:'stash',prompt:'Open your stash'});
 mkObj('sign',SIGN_P.x,SIGN_P.y,{p3:'sign',s3:1.4,act:true,label:'Notice Board',lcol:'#e8c88a',panel:'help',prompt:'Read the guide'});
 for(const fx of FIXT)mkObj('npc',fx.nx,fx.ny,{spr:npcSprite(fx.npc),act:true,label:fx.label,lcol:'#ffd98a',panel:fx.panel,prompt:fx.prompt});
 vAssign();for(const v of V.pop)wkSpawn(v);
 campCaravan();
 placePlayer(HUB.x+.5,HUB.y+6.4);const pl=G.pl;pl.hp=PS.maxLife;pl.mp=PS.maxMana;
 for(const s of['flaskL','flaskM'])if(P.eq[s]&&P.eq[s].fl)P.eq[s].charges=flaskMax(P.eq[s]);
 for(const m of G.minions){freeSpr(m.vis)}G.minions.length=0;
 CAMP.base={hemi:GL.hemi.intensity,sun:GL.sun.intensity,lamp:GL.lamp.intensity,hc:GL.hemi.color.clone(),fog:new THREE.Color(CAMP_B.fog),amb:new THREE.Color(CAMP_B.amb)};
 G.bm={on:false,tool:null,t:null,cx:HUB.x+.5,cz:HUB.y+.5};GL.zoom=Math.min(GL.zoom,1.7);
 updateFloorInfo();updateQuest();campHud();
}
/* level the ground under the door, the stands and every building */
function campFlatten(){
 const T=GL.terr;if(!T)return;
 T.flatten(DOOR_P.x-8.25,DOOR_P.y-1.5,DOOR_P.x+8.25,DOOR_P.y+6.75,5);
 for(const fx of FIXT)rtSet(fx,'ty',T.flatten(fx.x-.3,fx.y-.3,fx.x+fx.w+.3,fx.y+fx.h+.3,3.4));
 T.flatten(STASH_P.x-2.7,STASH_P.y-1.8,STASH_P.x+2.7,STASH_P.y+1.8,3);T.flatten(SIGN_P.x-2.4,SIGN_P.y-1.8,SIGN_P.x+2.4,SIGN_P.y+1.8,3);
 T.flatten(HUB.x-2.2,HUB.y-1.8,HUB.x+3.7,HUB.y+3.3,4.5);
 for(const b of V.bld)campFlatB(b);
}
function campFlatB(b){const d=bdef(b),T=GL.terr;if(!T)return;const y=T.flatten(b.x-.25,b.y-.25,b.x+d.w+.25,b.y+d.h+.25,2.3);rtSet(b,'ty',y==null?gH(b.x+d.w/2,b.y+d.h/2):y);CAMP.gre=1}
/* the ground-paint mesh follows the terrain, which building pads reshape */
function campReconform(){
 const m=CAMP.gmesh;if(!m||!GL.terr)return;const p=m.geometry.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,GL.terr.h2(p.getX(i),p.getZ(i))+.045);p.needsUpdate=true;m.geometry.computeVertexNormals();
 if(CAMP.ovl){const q=CAMP.ovl.geometry.attributes.position;for(let i=0;i<q.count;i++)q.setY(i,GL.terr.h2(q.getX(i),q.getZ(i))+.11);q.needsUpdate=true}
 CAMP.gre=0;
}
/* ---- the Abyss door and the lake ---- */
function campDoor(){const g=doorModel();g.scale.setScalar(DOOR_S);g.position.set(DOOR_P.x,gH(DOOR_P.x,DOOR_P.y),DOOR_P.y);CAMP.grp.add(g);CAMP.door=g}
function campPond(){
 const mk=(k,col,op,y)=>{const pts=[];for(let i=0;i<44;i++){const a=i/44*TAU,r=pondR(a)*k;pts.push(new THREE.Vector2(POND.x+Math.cos(a)*POND.rx*r,-(POND.y+Math.sin(a)*POND.ry*r)))}
  const geo=new THREE.ShapeGeometry(new THREE.Shape(pts));geo.rotateX(-Math.PI/2);
  const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.position.y=y;CAMP.grp.add(m);return m};
 CAMP.pond=mk(1.0,0x4f93b0,.94,RV.PL+.0);CAMP.pond2=mk(.6,0x86cadb,.5,RV.PL+.005);CAMP.pondY=RV.PL;
}
/* ---- ground paint: meadow patches, flowers, the winding track, the plaza, yards and player roads on one soft texture ---- */
function campPaintGround(){
 const S=12,W=CAMP_W,H=CAMP_H,f=G.f;
 if(!CAMP.gcv){CAMP.gcv=C2(W*S,H*S);CAMP.gl=C2(W*S,H*S)}
 const cv=CAMP.gcv,g=cv.getContext('2d'),L=CAMP.gl,lg=L.getContext('2d');g.clearRect(0,0,cv.width,cv.height);lg.clearRect(0,0,L.width,L.height);
 const rn=mulberry(V.seed^0x9e37),pm=CAMP.pm;
 const blob=(c,x,y,r,rgb,a,hard)=>{const gr=c.createRadialGradient(x,y,r*(hard==null?.35:hard),x,y,r);gr.addColorStop(0,`rgba(${rgb},${a})`);gr.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=gr;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
 const floorPt=()=>{for(let i=0;i<12;i++){const x=rn()*W,y=rn()*H,k=(y|0)*W+(x|0);if(f.g0[k]&&!(pm&&pm[k])&&!isPlaza(x|0,y|0)&&!inPond(x,y,1.3)&&!(CAMP.wocc&&CAMP.wocc[k]))return[x,y]}return null};
 // soft colour drift across the meadow
 const pal=[['150,196,92',.2],['60,100,48',.22],['176,180,96',.17],['100,160,76',.17],['120,170,110',.12]];
 for(let i=0;i<900;i++){const p=floorPt();if(!p)continue;const c=pal[i%pal.length];blob(g,p[0]*S,p[1]*S,(3.3+rn()*8.4)*S,c[0],c[1]*(.7+rn()*.6),.2)}
 // clover, flowers and pebbles
 for(let i=0;i<1500;i++){const p=floorPt();if(!p)continue;const x=p[0]*S,y=p[1]*S,r=rn();
  if(r<.45){const n=4+(rn()*5|0),cols=['#fff6e0','#ffd84a','#ff9ac0','#a8c8ff','#ffb070'],col=cols[(rn()*cols.length)|0];for(let q=0;q<n;q++){const a=rn()*TAU,d=rn()*16;g.fillStyle=col;g.beginPath();g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d*.8,1.2+rn()*1.2,0,TAU);g.fill();g.fillStyle='rgba(60,100,40,.7)';g.fillRect(x+Math.cos(a)*d-.4,y+Math.sin(a)*d*.8+1.2,.8,2)}}
  else if(r<.8){g.fillStyle=`rgba(${rn()<.5?'196,226,120':'60,110,52'},.5)`;for(let q=0;q<5;q++){const a=rn()*TAU,d=rn()*9;g.beginPath();g.ellipse(x+Math.cos(a)*d,y+Math.sin(a)*d*.8,3.2,2.2,rn()*3,0,TAU);g.fill()}}
  else{g.fillStyle='rgba(120,120,116,.7)';for(let q=0;q<3;q++){g.beginPath();g.ellipse(x+rn()*14,y+rn()*10,2+rn()*2,1.4+rn(),rn()*3,0,TAU);g.fill()}}}
 // worn earth: pond mud, the track, the plaza, yards
 const dirt='138,122,92',dark='98,84,60';
 {const pts=[];lg.fillStyle=`rgb(${dark})`;lg.beginPath();for(let i=0;i<=44;i++){const a=i/44*TAU,r=pondR(a)*1.1,px=(POND.x+Math.cos(a)*POND.rx*r)*S,py=(POND.y+Math.sin(a)*POND.ry*r)*S;i?lg.lineTo(px,py):lg.moveTo(px,py)}lg.fill();
  for(let i=0;i<30;i++){const a=i/30*TAU,r=pondR(a)*1.12;blob(lg,(POND.x+Math.cos(a)*POND.rx*r)*S,(POND.y+Math.sin(a)*POND.ry*r)*S,1.9*S,dark,.9,.3)}}
 for(let y=28.8;y<=64.8;y+=.45){blob(lg,pathX(y,CAMP.sg)*S,y*S,(pathW(y)+1.8+.5*Math.sin(y*1.4))*S,dirt,1,.6)}
 // river mud along both banks
 for(let i=0;i<RV.n;i+=1){const q=RV.w[i]+2.5;blob(lg,RV.x[i]*S,RV.z[i]*S,q*S,dark,.8,.45)}
 lg.fillStyle=`rgb(${dirt})`;lg.beginPath();
 const pr=a=>PLAZA_R*(1+.11*Math.sin(3*a+1.3)+.07*Math.sin(5*a+.4));
 for(let i=0;i<=56;i++){const a=i/56*TAU,r=pr(a)*.97,px=(HUB.x+.5+Math.cos(a)*r)*S,py=(HUB.y+.5+Math.sin(a)*r)*S;i?lg.lineTo(px,py):lg.moveTo(px,py)}lg.fill();
 for(let i=0;i<60;i++){const a=i/60*TAU,r=pr(a)*.98;blob(lg,(HUB.x+.5+Math.cos(a)*r)*S,(HUB.y+.5+Math.sin(a)*r)*S,2.2*S,dirt,.95,.3)}
 blob(lg,(HUB.x+.5)*S,(HUB.y+.5)*S,2.9*S,'58,48,42',.85,.4);
 for(const fx of FIXT)blob(lg,(fx.x+fx.w/2)*S,(fx.y+fx.h/2+.3)*S,Math.max(fx.w,fx.h)*.8*S,dark,.7,.45);
 for(const p of[STASH_P,SIGN_P])blob(lg,p.x*S,p.y*S,3*S,dirt,.8,.4);
 blob(lg,DOOR_P.x*S,(DOOR_P.y+3.9)*S,9.6*S,dirt,1,.55);
 for(const b of V.bld){const d=bdef(b);blob(lg,(b.x+d.w/2)*S,(b.y+d.h/2+.2)*S,Math.max(d.w,d.h)*.8*S,dark,.75,.5)}
 // player roads: pale gravel that joins up smoothly
 if(V.roads.length){const rs=new Set(V.roads),near=(x,y)=>rs.has(y*W+x)||isPlaza(x,y);
  for(const pass of[0,1])for(const k of V.roads){const x=k%W,y=(k/W)|0,cx=(x+.5)*S,cy=(y+.5)*S;
   lg.strokeStyle=pass?'rgb(184,168,130)':'rgba(92,78,54,.6)';lg.fillStyle=lg.strokeStyle;lg.lineWidth=(pass?1.15:1.5)*S;lg.lineCap='round';
   lg.beginPath();lg.arc(cx,cy,(pass?.58:.78)*S,0,TAU);lg.fill();
   for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]])if(near(x+dx,y+dy)||near(x-dx,y-dy)){lg.beginPath();if(near(x+dx,y+dy)){lg.moveTo(cx,cy);lg.lineTo(cx+dx*S,cy+dy*S)}if(near(x-dx,y-dy)){lg.moveTo(cx,cy);lg.lineTo(cx-dx*S,cy-dy*S)}lg.stroke()}}}
 // pebbles and tufts that only show on the earth
 lg.globalCompositeOperation='source-atop';
 for(let i=0;i<14000;i++){const x=rn()*L.width,y=rn()*L.height,r=.6+rn()*1.5;lg.fillStyle=rn()<.5?'rgba(24,18,10,.2)':'rgba(255,244,214,.24)';lg.beginPath();lg.ellipse(x,y,r*1.3,r,rn()*3,0,TAU);lg.fill()}
 lg.globalCompositeOperation='source-over';
 g.drawImage(L,0,0);
 if(!CAMP.gtex){CAMP.gtex=new THREE.CanvasTexture(cv);CAMP.gtex.minFilter=THREE.LinearMipmapLinearFilter;CAMP.gtex.anisotropy=4;CAMP.gtex.shared=true}else CAMP.gtex.needsUpdate=true;
 if(!CAMP.gmesh&&CAMP.grp){
  const geo=new THREE.PlaneGeometry(W,H,Math.round(W*1.5),Math.round(H*1.5));geo.rotateX(-Math.PI/2);geo.translate(W/2,0,H/2);const p=geo.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,(GL.terr?GL.terr.h2(p.getX(i),p.getZ(i)):0)+.045);geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:CAMP.gtex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,color:new THREE.Color(1.12,1.12,1.12)}));
  m.renderOrder=-2;CAMP.grp.add(m);CAMP.gmesh=m}
}
/* buildings stand square to the grid. The player turns one in quarter turns (b.rot: 0 door south, 1 east, 2 north, 3 west) */
function bldOrgDefault(t,x,y,id){return{rot:0}}
function bldEnsureOrg(b){if(b.rot==null)b.rot=0;if('ry' in b){delete b.ry;delete b.jx;delete b.jz;delete b.man}}
function vAddBld(t,x,y,free,org){
 const d=BDEF[t],b={id:V.nb++,t,x,y,lv:1};if(org)Object.assign(b,org);bldEnsureOrg(b);if(d.plots){b.pl=[];for(let i=0;i<d.plots;i++)b.pl.push({c:null,d:0,auto:null})}
 V.bld.push(b);return b;
}
/* ---- roads are painted into the ground texture (see campPaintGround); repaints are batched ---- */
function campRoads(){CAMP.gdirty=1}
/* ---- fixtures: NPC stands and the caravan stop ---- */
function campFixtures(){
 const g=new THREE.Group();
 for(const fx of FIXT){const m=bldModel(fx.m,fx.lv,fx.w,fx.h,fx.ks,{});rtSet(fx,'g',m);m.position.set(fx.x+fx.w/2,fx.ty==null?gH(fx.x+fx.w/2,fx.y+fx.h/2):fx.ty,fx.y+fx.h/2);g.add(m)}
 GL.scene.add(g);CAMP.fixG=g;
 for(const fx of FIXT)rtSet(fx,'cm',campMask(fx.g,fx.g.position.y));campCollect();
}
function campCaravan(){
 if(CAMP.caravanG){GL.scene.remove(CAMP.caravanG);disposeBld(CAMP.caravanG);CAMP.caravanG=null;CAMP.carCm=null;campCollect()}
 for(const o of G.objs.filter(o=>o.carv))removeObj(o);
 const on=caravanOn();
 if(!!CAMP.carOn!==on){CAMP.carOn=on;if(G.f&&G.f.occ){campMakeOcc(G.f);campRebuildG()}}
 if(!on)return;
 const cx=CARAV_FP.x+CARAV_FP.w/2,cz=CARAV_FP.y+CARAV_FP.h/2;
 const m=bldModel('caravan',1,CARAV_FP.w,CARAV_FP.h,2.25,{});m.position.set(cx,gH(cx,cz),cz);GL.scene.add(m);CAMP.caravanG=m;CAMP.carCm=campMask(m,m.position.y);campCollect();
 mkObj('npc',cx+3.2,CARAV_FP.y+CARAV_FP.h+1.3,{spr:npcSprite('merchant'),act:true,label:'Traveling Merchant',lcol:'#ffd98a',panel:'market',prompt:'Browse the caravan (prices up!)',carv:1});
}
/* ---- one-to-one collision: the walls of a building are the model's own outline, rasterised on a fine grid ----
   Every solid mesh of the model (anything taller than a doorstep) is projected onto the ground; where any of them stands, you cannot.
   Tiles under a building are only reserved for placement and walking routes, they no longer block you by themselves. */
const MASK_C=.2;
function campMask(g,gy){
 g.updateMatrixWorld(true);const bx=[],t=new THREE.Box3();let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
 g.traverse(o=>{if(!o.isMesh||!o.geometry||(o.userData&&o.userData.shadow)||o.visible===false)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
  t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);if(t.max.y-gy<.34||t.max.y-t.min.y<.12&&t.max.y-gy<.5)return;
  bx.push([t.min.x,t.min.z,t.max.x,t.max.z]);x0=Math.min(x0,t.min.x);x1=Math.max(x1,t.max.x);z0=Math.min(z0,t.min.z);z1=Math.max(z1,t.max.z)});
 if(!bx.length)return null;
 const cw=Math.ceil((x1-x0)/MASK_C)+1,ch=Math.ceil((z1-z0)/MASK_C)+1,d=new Uint8Array(cw*ch);
 for(const[ax,az,bx2,bz]of bx){const i0=Math.floor((ax-x0)/MASK_C+.15),i1=Math.ceil((bx2-x0)/MASK_C-.15),j0=Math.floor((az-z0)/MASK_C+.15),j1=Math.ceil((bz-z0)/MASK_C-.15);
  for(let j=Math.max(0,j0);j<j1&&j<ch;j++)for(let i=Math.max(0,i0);i<i1&&i<cw;i++)d[j*cw+i]=1}
 return{x0,z0,x1:x0+cw*MASK_C,z1:z0+ch*MASK_C,cw,ch,d};
}
function campCollect(){
 const f=G.f;if(!f)return;const a=[];for(const b of V.bld)if(b.cm&&!(G.bm&&G.bm.mv===b))a.push(b.cm);for(const fx of FIXT)if(fx.cm)a.push(fx.cm);if(CAMP.carCm)a.push(CAMP.carCm);
 f.cm=a;
}
/* is a circle at (x,y) touching any building outline? (called from blockedAt) */
function maskBlocked(list,x,y,r){
 for(const m of list){
  if(x+r<m.x0||x-r>m.x1||y+r<m.z0||y-r>m.z1)continue;
  const i0=Math.max(0,Math.floor((x-r-m.x0)/MASK_C)),i1=Math.min(m.cw-1,Math.floor((x+r-m.x0)/MASK_C)),j0=Math.max(0,Math.floor((y-r-m.z0)/MASK_C)),j1=Math.min(m.ch-1,Math.floor((y+r-m.z0)/MASK_C)),r2=r*r;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(!m.d[j*m.cw+i])continue;
   const cx0=m.x0+i*MASK_C,cz0=m.z0+j*MASK_C,dx=x<cx0?cx0-x:x>cx0+MASK_C?x-cx0-MASK_C:0,dz=y<cz0?cz0-y:y>cz0+MASK_C?y-cz0-MASK_C:0;
   if(dx*dx+dz*dz<r2||(dx===0&&dz===0))return true}}
 return false;
}
/* ---- building meshes ---- */
function campMesh(b,instant){
 bldEnsureOrg(b);const d=bdef(b);campDropMesh(b);
 if(b.ty==null)campFlatB(b);
 bldEnsureOrg(b);const d0=BDEF[b.t];const g=bldModel(b.t,b.lv,d0.w,d0.h,1,{rot:b.rot});g.position.set(b.x+d.w/2,b.ty,b.y+d.h/2);g.userData.b=b;CAMP.grp.add(g);rtSet(b,'g',g);
 const bb=new THREE.Box3().setFromObject(g);b.ht=Math.max(.8,bb.max.y-b.ty);rtSet(b,'cm',campMask(g,b.ty));campCollect();
 b.anim=instant?1:0;if(!instant)g.scale.y=.02;
 if(b.t==='farm')campFields(b);
 const door=bldDoor(b);
 b.o=mkObj('bldg',door[0],door[1],{act:true,prompt:'Open '+d.n,bid:b.id,hit:(wx,wy)=>wx>=b.x-.2&&wx<=b.x+d.w+.2&&wy>=b.y-.78*b.ht-.2&&wy<=b.y+d.h+.5});
 if(!instant){burst(b.x+d.w/2,.4,b.y+d.h/2,36,'#e8d8b0',3.5,.8,.4,2);decal('ring',b.x+d.w/2,b.y+d.h/2,Math.max(d.w,d.h),'#ffe8a8',.6,{grow:1.4})}
}
const _wv=new THREE.Vector3();
function bldWorld(g,x,y,z){_wv.set(x,y,z);g.userData.inner.localToWorld(_wv);return _wv}
function campDropMesh(b){
 if(b.g){CAMP.grp&&CAMP.grp.remove(b.g);disposeBld(b.g);b.g=null}
 if(b.fields){for(const m of b.fields){CAMP.grp&&CAMP.grp.remove(m);m.material.dispose()}b.fields=null}
 if(b.o){removeObjSafe(b.o);b.o=null}
}
/* the tiles just outside a building's door, the middle ones first (door side by quarter turn: south, east, north, west) */
function bldDoorTiles(x,y,w,h,rot){
 const a=[];rot=rot||0;
 if(rot===0||rot===2){const ty=rot===0?y+h:y-1,c=x+(w-1)/2;for(let i=0;i<w;i++)a.push([x+i,ty]);a.sort((p,q)=>Math.abs(p[0]-c)-Math.abs(q[0]-c))}
 else{const tx=rot===1?x+w:x-1,c=y+(h-1)/2;for(let j=0;j<h;j++)a.push([tx,y+j]);a.sort((p,q)=>Math.abs(p[1]-c)-Math.abs(q[1]-c))}
 return a;
}
const DOORWORD=['south','east','north','west'];
function bldDoor(b){
 const d=bdef(b),f=G.f,ts=bldDoorTiles(b.x,b.y,d.w,d.h,b.rot);
 for(const[tx,ty]of ts)if(f&&tx>=0&&ty>=0&&tx<CAMP_W&&ty<CAMP_H&&f.g[ty*CAMP_W+tx]>0)return[tx+.5,ty+.5];
 return[ts[0][0]+.5,ts[0][1]+.5];
}
const FPLOT=[[-1.3,-.1],[1.3,-.1],[-1.3,1.65],[1.3,1.65]];
function campFields(b){
 const d=BDEF.farm;rtSet(b,'fields',[]);
 b.pl.forEach((p,i)=>{const m=new THREE.Mesh(GEO.plane,new THREE.MeshLambertMaterial({map:fieldTex(p.c,0),polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
  const fk=d.ms/1.25,ry=(b.rot||0)*Math.PI/2,fx=FPLOT[i][0]*fk,fz=FPLOT[i][1]*fk;m.scale.set(2.3*fk,1,1.7*fk);m.rotation.y=ry;m.position.set(b.x+d.w/2+fx*Math.cos(ry)+fz*Math.sin(ry),b.ty+.06,b.y+d.h/2-fx*Math.sin(ry)+fz*Math.cos(ry));CAMP.grp.add(m);b.fields.push(m)});
 campFieldSync(b);
}
function campFieldSync(b){
 if(!b.fields)return;
 b.pl.forEach((p,i)=>{const m=b.fields[i],st=p.c?Math.min(3,1+Math.floor(p.d/CROPS[p.c].d*3)):0,t=fieldTex(p.c,p.c&&p.d>=CROPS[p.c].d?3:st);if(m.material.map!==t){m.material.map=t;m.material.needsUpdate=true}});
}
/* ---- placement rules ---- */
function campValid(t,x,y,ign,rot){
 const d=bdefRot(t,rot),f=G.f,W=CAMP_W,T=vTerr();
 for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++){const tx=x+i,ty=y+j;
  if(!inTerr(tx,ty,T))return{ok:false,why:'Outside your territory. Upgrade the camp to expand.'};
  const k=ty*W+tx;if(!f.g0[k])return{ok:false,why:'Needs open ground'};
  const o=f.occ[k];if(o!==0)return{ok:false,why:o===OCC.OBST?'Clear the obstacle first (Erase tool)':o===OCC.ROAD?'A road is in the way':o===OCC.WATER?'Too close to the water':o===OCC.BLD?'Another building is there':'This spot is kept clear'}}
 const pl=G.pl;if(pl.x>x-.45&&pl.x<x+d.w+.45&&pl.y>y-.45&&pl.y<y+d.h+.45)return{ok:false,why:'You are standing there'};
 const inF=(tx,ty)=>tx>=x&&tx<x+d.w&&ty>=y&&ty<y+d.h,free=(tx,ty)=>tx>=0&&ty>=0&&tx<W&&ty<CAMP_H&&f.g0[ty*W+tx]&&!blockedOcc(f.occ[ty*W+tx])&&!inF(tx,ty);
 if(!bldDoorTiles(x,y,d.w,d.h,rot).some(([tx,ty])=>free(tx,ty)))return{ok:false,why:'The door would be blocked (it faces '+DOORWORD[rot||0]+')'};
 for(const b of V.bld){if(b===ign)continue;const bd=bdef(b);if(!bldDoorTiles(b.x,b.y,bd.w,bd.h,b.rot).some(([tx,ty])=>free(tx,ty)))return{ok:false,why:'That would block a neighbour\'s door'}}
 return{ok:true};
}
function campCanBuild(t){const d=BDEF[t];return V.lvl>=d.un}
function campPlace(t,x,y,org){
 org=org||{rot:0};const d=BDEF[t],r=campValid(t,x,y,null,org.rot);if(!r.ok){toast(r.why,'#ff9a9a');return false}
 if(!campCanBuild(t)){toast('Unlocks at camp level '+d.un,'#ff9a9a');return false}
 if(!vCanPay(d.cost)){toast('Not enough materials','#ff9a9a');return false}
 vPay(d.cost);const b=vAddBld(t,x,y,false,org);campMakeOcc(G.f);campRebuildG();campRoads();campMesh(b);vAssign();vGoalsCheck();campOverlay();campRefreshWalkers();
 return true;
}
function campDemolish(b){
 const d=bdef(b);vRefund(d.cost,.5);campDropMesh(b);V.bld.splice(V.bld.indexOf(b),1);
 burst(b.x+d.w/2,.5,b.y+d.h/2,30,'#cdbfa0',3,.8,.4,3);campMakeOcc(G.f);campRebuildG();campRoads();vAssign();campOverlay();campRefreshWalkers();
 toast(d.n+' demolished (half the materials returned)','#cfd6ff');
}
function campUpgrade(b){
 const d=BDEF[b.t];if(b.lv>=Math.min(d.ml,vMaxBLv())){toast(b.lv>=d.ml?'Already at maximum level':'Raise your settlement level first','#ff9a9a');return false}
 const c=vUpCost(b);if(!vCanPay(c)){toast('Not enough materials','#ff9a9a');return false}
 vPay(c);b.lv++;campMesh(b);vAssign();campRefreshWalkers();toast(`${d.n} upgraded to level ${b.lv}`,'#ffd98a');return true;
}
function campRoad(x,y){
 if(V.lvl<5){toast('Roads unlock at level 5 (Hamlet)','#ff9a9a');return false}
 const f=G.f,k=y*CAMP_W+x,T=vTerr();
 if(!inTerr(x,y,T)||!f.g0[k])return false;const o=f.occ[k];if(o!==0&&o!==OCC.CORR)return false;
 if(P.gold<2||vHave('stone')<1){if(!CAMP.noRoadMsg){toast('A road tile costs 1 stone and 2 gold','#ff9a9a');CAMP.noRoadMsg=1;setTimeout(()=>CAMP.noRoadMsg=0,1500)}return false}
 P.gold-=2;V.res.stone--;V.roads.push(k);f.occ[k]=OCC.ROAD;campRoads();return true;
}
function campErase(x,y){
 const f=G.f,k=y*CAMP_W+x,o=f.occ[k];
 if(o===OCC.BLD){const b=V.bld.find(b=>{const d=bdef(b);return x>=b.x&&x<b.x+d.w&&y>=b.y&&y<b.y+d.h});if(b){campDemolish(b);return true}}
 else if(o===OCC.ROAD){const i=V.roads.indexOf(k);if(i>=0){V.roads.splice(i,1);f.occ[k]=isPlaza(x,y)?OCC.KEEP:(CAMP.pm&&CAMP.pm[k])?OCC.CORR:0;campRoads();return true}}
 else if(o===OCC.OBST){const ob=V.obst.find(q=>q.x===x&&q.y===y);if(ob){V.cleared.push(k);f.occ[k]=0;campRebuildG();campBuildScenery(f);const rock=ob.k==='rock',n=rock?5:ob.k==='bush'?2:4;vAdd(rock?'stone':'wood',n);burst(x+.5,.5,y+.5,18,rock?'#b8bcc8':'#c89a5a',3,.6,.35,4);toast(`Cleared: +${n} ${rock?'stone':'timber'}`,'#ffd98a');return true}}
 return false;
}
/* ---- territory overlay for build mode ---- */
function campOverlay(){
 if(CAMP.ovl){GL.scene.remove(CAMP.ovl);CAMP.ovl.material.map.dispose();CAMP.ovl.material.dispose();CAMP.ovl.geometry.dispose()}
 const S=12,W=CAMP_W,H=CAMP_H,cv=C2(W*S,H*S),g=cv.getContext('2d'),f=G.f,T=vTerr();
 g.fillStyle='rgba(8,16,40,.34)';g.fillRect(0,0,W*S,H*S);
 const inn=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&inTerr(x,y,T);
 for(let y=T.y0;y<T.y1;y++)for(let x=T.x0;x<T.x1;x++){if(!inn(x,y))continue;g.clearRect(x*S,y*S,S,S);const k=y*W+x;
  if(!f.g0[k]){g.fillStyle='rgba(20,30,60,.45)';g.fillRect(x*S,y*S,S,S);continue}
  const o=f.occ[k];if(o===OCC.BLD||o===OCC.FIX||o===OCC.OBST){g.fillStyle='rgba(255,90,70,.22)';g.fillRect(x*S,y*S,S,S)}else if(o===OCC.WATER){g.fillStyle='rgba(70,150,255,.3)';g.fillRect(x*S,y*S,S,S)}else if(o===OCC.KEEP||o===OCC.CORR){g.fillStyle='rgba(255,220,120,.12)';g.fillRect(x*S,y*S,S,S)}}
 g.strokeStyle='rgba(255,255,255,.17)';g.lineWidth=1;g.beginPath();
 for(let y=T.y0;y<T.y1;y++)for(let x=T.x0;x<T.x1;x++)if(inn(x,y)){g.moveTo(x*S+.5,y*S);g.lineTo(x*S+.5,(y+1)*S);g.moveTo(x*S,y*S+.5);g.lineTo((x+1)*S,y*S+.5)}g.stroke();
 g.strokeStyle='#ffd98a';g.lineWidth=3;g.setLineDash([12,7]);g.beginPath();
 for(let y=T.y0;y<T.y1;y++)for(let x=T.x0;x<T.x1;x++)if(inn(x,y)){
  if(!inn(x-1,y)){g.moveTo(x*S,y*S);g.lineTo(x*S,(y+1)*S)}if(!inn(x+1,y)){g.moveTo((x+1)*S,y*S);g.lineTo((x+1)*S,(y+1)*S)}
  if(!inn(x,y-1)){g.moveTo(x*S,y*S);g.lineTo((x+1)*S,y*S)}if(!inn(x,y+1)){g.moveTo(x*S,(y+1)*S);g.lineTo((x+1)*S,(y+1)*S)}}g.stroke();
 const t=new THREE.CanvasTexture(cv);t.minFilter=THREE.LinearFilter;
 const og=new THREE.PlaneGeometry(W,H,W,H);og.rotateX(-Math.PI/2);og.translate(W/2,0,H/2);{const p=og.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,(GL.terr?GL.terr.h2(p.getX(i),p.getZ(i)):0)+.11)}
 const m=new THREE.Mesh(og,new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6,fog:false}));
 m.visible=!!(G.bm&&G.bm.on);m.renderOrder=5;GL.scene.add(m);CAMP.ovl=m;
}
/* ---- build mode ---- */
function bmOn(on){
 const b=G.bm;if(G.mode!=='town'||!G.f||!G.f.home)return;if(on===b.on)return;
 if(!on&&b.mv)bmMoveEnd();
 closePanels();releaseInput();b.on=on;b.tool=null;b.t=null;b.mrot=0;b.cx=G.pl.x;b.cz=G.pl.y;
 if(on){b.zoom0=GL.zoom;GL.zoom=2.4;dropOrders()}else{GL.zoom=b.zoom0||1.22;bmClearGhost();document.body.classList.remove('turning')}
 if(CAMP.ovl)CAMP.ovl.visible=on;document.body.classList.toggle('building',on);campHud();
}
function bmClearGhost(){for(const k of['ghost','fp']){if(CAMP[k]){GL.scene.remove(CAMP[k]);if(k==='ghost')disposeBld(CAMP[k]);else{CAMP[k].geometry.dispose();CAMP[k].material.dispose()}CAMP[k]=null}}}
function fpFit(fp,cx,cz,w,h,col){const g=fp.geometry,p=g.attributes.position,b=g.userData.base;for(let i=0;i<p.count;i++){const x=cx+b[i*3]*w,z=cz+b[i*3+2]*h;p.setXYZ(i,x,gH(x,z)+.12,z)}p.needsUpdate=true;fp.visible=true;fp.material.color.set(col)}
function bmSelect(tool,t){
 const b=G.bm;if(b.mv)bmMoveEnd();b.tool=tool;b.t=t||null;b.mrot=0;bmClearGhost();CAMP.ghostK='';
 if(tool==='place'&&t){const d=BDEF[t],g=bldModel(t,1,d.w,d.h,1,{rot:0});ghostify(g,true);g.userData.gh=1;GL.scene.add(g);CAMP.ghost=g}
 const fpg=new THREE.PlaneGeometry(1,1,10,10);fpg.rotateX(-Math.PI/2);fpg.userData.base=fpg.attributes.position.array.slice();
 const fp=new THREE.Mesh(fpg,new THREE.MeshBasicMaterial({color:0x62ff8a,transparent:true,opacity:.38,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8,fog:false}));fp.renderOrder=6;fp.visible=false;GL.scene.add(fp);CAMP.fp=fp;
 campHud();
}
function bmCancel(){const b=G.bm;if(b.mv){bmMoveEnd();return}if(b.tool){b.tool=null;b.t=null;bmClearGhost();document.body.classList.remove('turning');campHud()}else bmOn(false)}
/* the turn a new or carried building will get: quarter turns, set with Q / E or the Turn buttons */
function bmOrg(t,x,y,id){return{rot:G.bm.mrot||0}}
function bmRotate(dir){
 const b=G.bm;if(!(b.tool==='place'&&b.t||b.mv))return;
 b.mrot=(((b.mrot||0)+(dir||1))%4+4)%4;sfx('build_tick');
}
/* which of your buildings is under the cursor (its footprint first, then the part of the model that rises above it) */
function bmBldAt(wx,wy){
 const tx=Math.floor(wx),ty=Math.floor(wy);
 for(const b of V.bld){const d=bdef(b);if(tx>=b.x&&tx<b.x+d.w&&ty>=b.y&&ty<b.y+d.h)return b}
 let hit=null,bd=1e9;
 for(const b of V.bld){const d=bdef(b);if(wx>=b.x-.1&&wx<=b.x+d.w+.1&&wy>=b.y-.78*(b.ht||2)-.1&&wy<=b.y+d.h+.3){const q=Math.abs(wy-(b.y+d.h));if(q<bd){bd=q;hit=b}}}
 return hit;
}
function bmPick(bl){
 const m=G.bm,d=BDEF[bl.t];if(!bl.g)return;
 m.mv=bl;m.mrot=bl.rot||0;bl.g.visible=false;if(bl.fields)for(const q of bl.fields)q.visible=false;
 campMakeOcc(G.f,bl);campRebuildG();bl.cm=null;campCollect();
 const g=bldModel(bl.t,bl.lv,d.w,d.h,1,{rot:bl.rot||0});ghostify(g,true);g.userData.gh=1;GL.scene.add(g);CAMP.ghost=g;CAMP.ghostK='';
 {const dr=bdef(bl);burst(bl.x+dr.w/2,.5,bl.y+dr.h/2,16,'#e8d8b0',2.5,.6,.35,2)}sfx('build_tick');
}
function bmDropGhost(){if(CAMP.ghost){GL.scene.remove(CAMP.ghost);disposeBld(CAMP.ghost);CAMP.ghost=null}}
/* put a carried building back where it stood */
function bmMoveEnd(){
 const m=G.bm,bl=m.mv;if(!bl)return;m.mv=null;bmDropGhost();
 if(bl.g)bl.g.visible=true;if(bl.fields)for(const q of bl.fields)q.visible=true;
 if(G.f&&G.f.occ){campMakeOcc(G.f);campRebuildG()}
 if(bl.g)rtSet(bl,'cm',campMask(bl.g,bl.ty));campCollect();
 if(CAMP.fp)CAMP.fp.visible=false;
}
function bmDrop(){
 const m=G.bm,bl=m.mv;if(!bl)return;const d=BDEF[bl.t],rot=m.mrot||0,r=campValid(bl.t,m.gx,m.gy,bl,rot);
 if(!r.ok){toast(r.why,'#ff9a9a');return}
 m.mv=null;bmDropGhost();
 bl.x=m.gx;bl.y=m.gy;bl.rot=rot;
 rtSet(bl,'ty',null);
 campMakeOcc(G.f);campRebuildG();campRoads();campMesh(bl);vAssign();campOverlay();campRefreshWalkers();
 if(CAMP.fp)CAMP.fp.visible=false;
 toast(d.n+' moved','#cfd6ff');sfx('build_move');
}
function bmClick(){
 const b=G.bm;if(b.tool==='place'&&b.t){if(campPlace(b.t,b.gx,b.gy,{rot:b.mrot||0})){campHud()}}
 else if(b.tool==='move'){if(b.mv)bmDrop();else{const t=bmBldAt(G.mouse.wx,G.mouse.wy);if(t)bmPick(t)}}
 else if(b.tool==='road'){b.paint=1;b.last=-1;bmPaint()}
 else if(b.tool==='erase'){b.paint=1;b.last=-1;bmPaint()}
 else{const o=G.objs.find(o=>o.type==='bldg'&&o.hit&&o.hit(G.mouse.wx,G.mouse.wy));if(o){bmOn(false);openBld(o.bid)}}
}
function bmPaint(){
 const b=G.bm,x=b.hx,y=b.hy,k=y*CAMP_W+x;if(k===b.last||x<0||y<0||x>=CAMP_W||y>=CAMP_H)return;b.last=k;
 if(b.tool==='road')campRoad(x,y);else if(b.tool==='erase')campErase(x,y);
}
function bmUpdate(dt){
 const b=G.bm;let ix=0,iy=0;if(G.keys.KeyA||G.keys.ArrowLeft)ix--;if(G.keys.KeyD||G.keys.ArrowRight)ix++;if(G.keys.KeyW||G.keys.ArrowUp)iy--;if(G.keys.KeyS||G.keys.ArrowDown)iy++;
 const sp=30*GL.zoom;b.cx=clamp(b.cx+ix*sp*dt,12,CAMP_W-12);b.cz=clamp(b.cz+iy*sp*dt,23,CAMP_H-18);
 const wx=G.mouse.wx,wy=G.mouse.wy;b.hx=Math.floor(wx);b.hy=Math.floor(wy);
 const fp=CAMP.fp;let hov=null;
 const carry=b.tool==='place'&&b.t?b.t:b.mv?b.mv.t:null;
 if(carry&&CAMP.ghost){
  const rot=b.mrot||0,d=bdefRot(carry,rot),d0=BDEF[carry];b.gx=Math.round(wx-d.w/2);b.gy=Math.round(wy-d.h/2);
  const r=b.mv?campValid(carry,b.gx,b.gy,b.mv,rot):campCanBuild(carry)?campValid(carry,b.gx,b.gy,null,rot):{ok:false,why:'Unlocks at camp level '+d0.un};
  b.ok=r.ok&&(!!b.mv||vCanPay(d0.cost));b.why=r.ok?(b.ok?'':'Not enough materials'):r.why;
  {const gx=b.gx+d.w/2,gz=b.gy+d.h/2,gy=(gH(gx,gz)+gH(b.gx,b.gy)+gH(b.gx+d.w,b.gy)+gH(b.gx,b.gy+d.h)+gH(b.gx+d.w,b.gy+d.h))/5;CAMP.ghost.position.set(gx,gy,gz);ghostify(CAMP.ghost,b.ok);
  if(CAMP.ghostK!==rot){CAMP.ghostK=rot;bldPose(CAMP.ghost,{rot})}
  fpFit(fp,gx,gz,d.w,d.h,b.ok?0x62ff8a:0xff5a5a)}
 }else if(b.tool==='move'){
  hov=bmBldAt(wx,wy);if(hov){const d=bdef(hov);fpFit(fp,hov.x+d.w/2,hov.y+d.h/2,d.w,d.h,0xffd98a)}else if(fp)fp.visible=false;
 }else if(fp&&(b.tool==='road'||b.tool==='erase')){fpFit(fp,b.hx+.5,b.hy+.5,1,1,b.tool==='road'?0xe8c070:0xff5a5a);if(G.mouse.l&&b.paint)bmPaint()}
 if(!G.mouse.l)b.paint=0;
 document.body.classList.toggle('turning',!!carry);
 const h=$('bhint');if(h){let t='';const turn=carry?'door faces '+DOORWORD[b.mrot||0]:'';
  if(b.tool==='place')t=b.ok?`Click to build · Q / E to turn (${turn}) · right-click or Esc to stop`:b.why;
  else if(b.tool==='move')t=b.mv?(b.ok?`Click to set it down · Q / E to turn (${turn}) · right-click or Esc to put it back`:b.why):hov?'Click to pick up the '+BDEF[hov.t].n:'Click one of your buildings to pick it up';
  else if(b.tool==='road')t='Click or drag to lay road (1 stone, 2 gold per tile)';else if(b.tool==='erase')t='Click a building, road or tree/rock to remove it';else t='Pick something to build · WASD to move the camera · Esc to leave';
  if(h.textContent!==t)h.textContent=t;h.className=(b.tool==='place'&&!b.ok)||(b.mv&&!b.ok)?'bad':''}
}
/* ---- walkers ---- */
const VLOOK={
 laborer:{look:'lost',L:{hair:'short'},pc:[['#8a7a5a','#5e5238','#d8b060'],['#6a7a8a','#46525e','#c0c8d0'],['#8a6a52','#5e4636','#e0b070']],wp:'none'},
 woodcutter:{look:'lost',L:{hair:'messy',bandana:'#5a7a3a',scarf:null},pc:[['#5a7a3a','#3e5a28','#d8b060'],['#7a5a32','#523a20','#e0c070'],['#4a6a5a','#34503e','#c8d8a8']],wp:'none'},
 miner:{look:'lost',L:{goggles:1,scarf:null},pc:[['#6a6a78','#484856','#ffd24a'],['#7a6050','#503e32','#e8b050'],['#5a6a7a','#3e4a58','#ffd24a']],wp:'mace'},
 farmer:{look:'merchant',L:{hat:'#d8b860',pack:0},pc:[['#7a9a4a','#587436','#f0e0a0'],['#a07a4a','#725630','#f0d8a0'],['#8a8a6a','#626248','#e8e0b0']],wp:'none'},
 cook:{look:'guild',L:{hair:'bob',hat:'#f4f0e8',apron:'#f4f0e8',tome:0,hc:'#5a3a22'},pc:[['#c8a070','#8a6a46','#f4f0e8'],['#a0785a','#6e503a','#f4f0e8'],['#b8887a','#80605a','#fff']],wp:'none'},
 smith:{look:'smith',L:{},pc:[['#8a5a3a','#5e3a24','#ff9a3a'],['#6a5a4a','#463a30','#ff9a3a'],['#7a4a3a','#52322a','#ffb050']],wp:'mace'},
 merchant:{look:'merchant',L:{},pc:[['#7a3a8a','#52266a','#ffd24a'],['#3a6a8a','#264a66','#ffd24a'],['#8a3a4a','#662634','#f0c060']],wp:'none'},
 guard:{look:'lost',L:{helm:'full',scarf:'#b8402c'},pc:[['#6a7a9a','#46526e','#e8e8f4'],['#8a8a98','#5a5a68','#e8d070'],['#6a8a7a','#465e52','#e8e8f4']],wp:'sword'},
 priest:{look:'healer',L:{hair:'bob',hc:'#d8c8a0'},pc:[['#e8e8f0','#b8b8d0','#7affc8'],['#e8e0c8','#b8b098','#ffd870'],['#d8e8f0','#a8b8c8','#7ac8ff']],wp:'staff'},
 scholar:{look:'guild',L:{hair:'short',hc:'#4a3022'},pc:[['#4a5a9a','#323e70','#ffd24a'],['#5a8a7a','#3e6054','#f0e0a0'],['#7a5a9a','#563e70','#ffd24a']],wp:'none'},
 visitor:{look:'lost',L:{hair:'messy'},pc:[['#8a6a52','#5e4636','#e0b070'],['#5a7a8a','#3e5460','#c0d8e0'],['#8a5a6a','#603e4a','#f0c0c0'],['#7a8a5a','#566038','#e0e0a0']],wp:'none'}
};
const SKINS=['#f0d0b0','#e8c8a8','#d8b090','#c89a74','#a87a56'];
function villSprite(prof,vr,sk){
 const d=VLOOK[prof]||VLOOK.laborer,pc=d.pc[vr%d.pc.length],key=`v:${prof}:${vr}:${sk}`;
 const L=Object.assign({},d.L);for(const k in L)if(L[k]==null||L[k]===0)delete L[k];
 if(sk%2)L.hc=['#2a1c14','#6a3a1c','#c8a060','#8a8a92','#d8d0c0'][(vr+sk)%5];
 return makeSprite('humanoid',pal(pc[0],pc[1],pc[2],shade(pc[1],.4),'#ffffff',SKINS[sk%5]),{look:d.look,L,wp:d.wp},key);
}
/* A* on the tile grid; roads are cheaper so people follow them */
function wkPath(sx,sy,tx,ty){
 const f=G.f,W=CAMP_W,H=CAMP_H,g=f.g,occ=f.occ;
 const fix=(x,y)=>{x=clamp(Math.floor(x),0,W-1);y=clamp(Math.floor(y),0,H-1);if(g[y*W+x])return[x,y];for(let r=1;r<8;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<W&&ny<H&&g[ny*W+nx])return[nx,ny]}return null};
 const s=fix(sx,sy),t=fix(tx,ty);if(!s||!t)return null;
 const sk=s[1]*W+s[0],tk=t[1]*W+t[0];if(sk===tk)return[[tx,ty]];
 const gs=CAMP.gs||(CAMP.gs=new Float32Array(W*H)),from=CAMP.from||(CAMP.from=new Int32Array(W*H)),stamp=CAMP.stamp||(CAMP.stamp=new Uint32Array(W*H));CAMP.st=(CAMP.st||0)+1;const ST=CAMP.st;
 const heap=[],push=(k,f2)=>{heap.push([f2,k]);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){let l=i*2+1,r=l+1,m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return top};
 stamp[sk]=ST;gs[sk]=0;from[sk]=-1;push(sk,0);let found=false,n=0;
 while(heap.length&&n++<60000){const[,k]=pop();if(k===tk){found=true;break}const cx=k%W,cy=(k/W)|0;
  for(let q=0;q<8;q++){const dx=[1,-1,0,0,1,1,-1,-1][q],dy=[0,0,1,-1,1,-1,1,-1][q],nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const nk=ny*W+nx;if(!g[nk])continue;
   if(q>3&&(!g[cy*W+nx]||!g[ny*W+cx]))continue;
   const o=occ[nk],cost=(q>3?1.41:1)*(o===OCC.ROAD||o===OCC.KEEP||o===OCC.CORR?.55:o===OCC.WATER?2.6:1),ng=gs[k]+cost;
   if(stamp[nk]!==ST||ng<gs[nk]){stamp[nk]=ST;gs[nk]=ng;from[nk]=k;push(nk,ng+Math.hypot(nx-t[0],ny-t[1])*.6)}}}
 if(!found)return null;
 const out=[];let k=tk;while(k!==sk&&k>=0){out.push([k%W+.5,((k/W)|0)+.5]);k=from[k]}out.reverse();
 if(out.length)out[out.length-1]=[tx,ty];return out;
}
function randNear(x,y,r){for(let i=0;i<12;i++){const a=Math.random()*TAU,d=Math.random()*r,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;if(walkable(G.f,px,py)&&!blockedAt(px,py,.25))return[px,py]}return[x,y]}
function wkSpawn(v,mode){
 const f=G.f,home=V.bld.find(b=>b.id===v.home);
 const o=mkObj('vill',0,0,{spr:villSprite(v.prof,v.vr,v.sk),scale:.85,act:false,low:1,prompt:'Talk to '+v.name});
 const w={v,o,x:0,y:0,path:null,st:'idle',t:0,plan:-1,inside:false,spd:(1.5+Math.random()*.7)*1.8,tgt:null};
 o.wk=w;
 if(mode==='gate'){w.x=GATE_P.x+rnd(-1.8,1.8);w.y=GATE_P.y+3.3;w.plan=-1}
 else{const t=vTimeOfDay(),ph=wkPhase(t);if(ph===0&&home){const d=bldDoor(home);w.x=d[0];w.y=d[1];wkHide(w,true)}else{const p=ph===1&&V.bld.find(b=>b.id===v.job);const base=p?bldDoor(p):[HUB.x+.5,HUB.y+.5];const q=randNear(base[0],base[1],6.75);w.x=q[0];w.y=q[1]}}
 o.x=w.x;o.y=w.y;CAMP.wk.push(w);return w;
}
function wkPhase(t){return t<.07||t>=.82?0:t<.58?1:2}
function wkHide(w,h){w.inside=h;w.o.vis.holder.visible=!h;w.o.act=false}
const INDOOR={bakery:1,smithy:1,tavern:1,library:1,temple:1,townhall:1,guildhall:1,barracks:1,storehouse:1};
function wkGo(w,x,y,then){const p=wkPath(w.x,w.y,x,y);w.path=p;w.then=then||null;w.t=0;if(!p||!p.length){w.path=null;w.x=x;w.y=y;w.st='idle';wkArrive(w);return}w.st='walk'}
function wkPlanFor(w){
 const t=vTimeOfDay(),ph=wkPhase(t),v=w.v;w.plan=ph;
 const home=V.bld.find(b=>b.id===v.home),job=V.bld.find(b=>b.id===v.job);
 if(w.inside){wkHide(w,false)}
 if(ph===0){
  if(home){const d=bldDoor(home);wkGo(w,d[0],d[1],'sleep')}else{const q=randNear(HUB.x+.5,HUB.y+.5,6.75);wkGo(w,q[0],q[1],null)}
 }else if(ph===1){
  if(job){const d=bldDoor(job);if(INDOOR[job.t])wkGo(w,d[0],d[1],'work');else{const q=randNear(d[0],d[1]-(job.t==='farm'?4.5:0),job.t==='farm'?5:5.4);wkGo(w,q[0],q[1],'dawdle')}}
  else{const q=randNear(HUB.x+.5+rnd(-18,18),HUB.y+.5+rnd(-12,12),7.5);wkGo(w,q[0],q[1],'dawdle')}
 }else wkLeisure(w);
}
function wkLeisure(w){
 const opts=[];for(const b of V.bld)if(['tavern','market','well','fountain','shrine','temple'].includes(b.t)){const d=bldDoor(b);opts.push({d,b,in:b.t==='tavern'})}
 opts.push({d:[HUB.x+.5,HUB.y+.5]},{d:[HUB.x+.5,HUB.y+.5]});
 const c=pick(opts),q=c.in?c.d:randNear(c.d[0],c.d[1],3.9);
 wkGo(w,q[0],q[1],c.in?'tavern':'dawdle');
}
function wkArrive(w){
 const then=w.then;w.then=null;w.st='idle';w.t=rnd(2,6);
 if(then==='sleep'||then==='work'||then==='tavern'){wkHide(w,true);w.hid=then;w.t=then==='tavern'?rnd(8,20):then==='work'?rnd(12,28):999}
 else if(then==='exit'){wkRemove(w)}
 else if(then==='visit'){w.t=rnd(6,14);w.then2='exit'}
}
function wkRemove(w){const i=CAMP.wk.indexOf(w);if(i>=0)CAMP.wk.splice(i,1);removeObjSafe(w.o)}
function wkWander(w){
 const v=w.v;if(!v)return;
 if(w.plan===2){if(Math.random()<.6)wkLeisure(w);else{const q=randNear(w.x,w.y,4.5);wkGo(w,q[0],q[1],'dawdle')}}
 else if(w.plan===1){const job=V.bld.find(b=>b.id===v.job);if(job&&!INDOOR[job.t]){const d=bldDoor(job),q=randNear(d[0],d[1]-(job.t==='farm'?4.5:0),job.t==='farm'?5:5.4);wkGo(w,q[0],q[1],'dawdle')}else if(job&&Math.random()<.55){const d=bldDoor(job);wkGo(w,d[0],d[1],'work')}else{const q=randNear(w.x,w.y,7.5);wkGo(w,q[0],q[1],'dawdle')}}
 else{const q=randNear(w.x,w.y,3);wkGo(w,q[0],q[1],'dawdle')}
}
function campRefreshWalkers(){for(const w of CAMP.wk)if(w.v&&w.plan>=0)w.plan=-1}
function vOnArrive(v,hired){
 if(!G.f||!G.f.home)return;if(!CAMP.wk.some(w=>w.v===v)){const w=wkSpawn(v,'gate');wkPlanFor(w);burst(GATE_P.x,.5,GATE_P.y+3.3,12,'#ffe8a8',2,.6,.3,2)}
}
function vOnLeave(v){const w=CAMP.wk.find(w=>w.v===v);if(!w)return;if(w.inside)wkHide(w,false);w.v=null;w.o.prompt='';wkGo(w,GATE_P.x,GATE_P.y+2.4,'exit')}
function vOnCaravan(){campCaravan()}
function vOnLevel(){
 CAMP_B.n=vName();updateFloorInfo();campOverlay();const T=vTerr();burst(HUB.x+.5,.5,HUB.y+.5,60,'#ffd98a',6,1,.5,2);decal('ring',HUB.x+.5,HUB.y+.5,Math.max(T.x1-T.x0,T.y1-T.y0)/2,'#ffe8a8',1.2,{grow:1.2});
 campHud();
}
function wkVisitor(){
 const w=wkSpawn({prof:'visitor',vr:Math.floor(Math.random()*4),sk:Math.floor(Math.random()*5),name:pick(FIRST)+' the traveller',id:-1},'gate');w.v=null;w.vis2=1;w.plan=9;
 w.o.act=true;w.o.prompt='Greet the traveller';w.o.vname='Traveller';
 const d=[];for(const b of V.bld)if(['market','tavern','well','fountain'].includes(b.t))d.push(bldDoor(b));d.push([HUB.x+.5,HUB.y+.5]);
 const c=pick(d),q=randNear(c[0],c[1],2.4);wkGo(w,q[0],q[1],'visit');w.stay=1;
}
/* ---- per frame ---- */
function updateCamp(dt){
 const f=G.f;if(!f||!f.home)return;
 const t=vTimeOfDay(),ph=wkPhase(t);
 // light
 const B=CAMP.base;if(B){
  const lum=t<.08?lerp(.6,1,t/.08):t<.7?1:t<.85?lerp(1,.5,(t-.7)/.15):lerp(.5,.6,(t-.85)/.15);
  const dusk=t>=.68&&t<.9?Math.sin((t-.68)/.22*Math.PI):0;CAMP.lum=lum;
  GL.hemi.intensity=B.hemi*lum;GL.sun.intensity=B.sun*lum;GL.lamp.intensity=B.lamp*(1+(1-lum)*2.2);
  const night=new THREE.Color('#2a3a78'),sunset=new THREE.Color('#ff9a64');
  GL.hemi.color.copy(B.hc).lerp(night,(1-lum)*.7).lerp(sunset,dusk*.45);
  const fc=B.fog.clone().lerp(new THREE.Color('#141a3a'),(1-lum)*1.4).lerp(sunset,dusk*.3);GL.scene.fog.color.copy(fc);GL.ren.setClearColor(fc,1);
 }
 NU.uT.value=G.time;if(CAMP.door)doorFx(CAMP.door,dt,G.time);
 if(CAMP.pond){const w=Math.sin(G.time*1.3),L=CAMP.lum==null?1:CAMP.lum,wc=.42+.58*L;CAMP.pond.material.opacity=.9+.04*w;CAMP.pond.material.color.setRGB(.31*wc,.58*wc,.69*wc);CAMP.pond2.material.color.setRGB(.53*wc,.79*wc,.86*wc);CAMP.pond2.material.opacity=.42+.12*Math.sin(G.time*.9+1);CAMP.pond2.position.y=CAMP.pondY+.005+.004*w;
  if(CAMP.river){CAMP.rtex.offset.y-=dt*.11;CAMP.river.material.color.setRGB(wc,wc,wc*1.02)}
  if(Math.random()<.05){const a=Math.random()*TAU,r=pondR(a)*.8;emit(POND.x+Math.cos(a)*POND.rx*r,CAMP.pondY+.1,POND.y+Math.sin(a)*POND.ry*r,0,.05,0,.9,.1,'#e8faff',0,.6)}
  if(Math.random()<.12){const i=1+((Math.random()*(RV.n-2))|0);if(Math.abs(RV.z[i]-G.pl.y)<22&&Math.abs(RV.x[i]-G.pl.x)<30)emit(RV.x[i]+(Math.random()-.5)*RV.w[i],RV.l[i]+.08,RV.z[i]+(Math.random()-.5)*RV.w[i],.2,.12,.8,.9,.1,'#f4fdff',0,.7)}}
 if(CAMP.gre&&(CAMP.greT=(CAMP.greT||0)-dt)<=0){CAMP.greT=.1;campReconform()}
 {const pl2=G.pl;if(pl2&&pl2.moving&&inWater(pl2.x,pl2.y)&&Math.random()<.5)emit(pl2.x+(Math.random()-.5)*.5,gH(pl2.x,pl2.y)+.05,pl2.y+(Math.random()-.5)*.3,(Math.random()-.5)*1.2,1.4,(Math.random()-.5)*1.2,.5,.12,'#dff6ff',8,.8)}
 CAMP.gT-=dt;if(CAMP.gdirty&&CAMP.gT<=0){CAMP.gdirty=0;CAMP.gT=.08;campPaintGround()}
 // buildings: pop-in, smoke, forge, jets
 CAMP.smokeT-=dt;const emitNow=CAMP.smokeT<=0;if(emitNow)CAMP.smokeT=.4;
 for(const b of V.bld){const g=b.g;if(!g)continue;
  if(b.anim<1){b.anim=Math.min(1,b.anim+dt*2.2);const e=1-Math.pow(1-b.anim,3);g.scale.y=Math.max(.02,e*(1+.08*Math.sin(b.anim*Math.PI)))}
  const mb=g.userData.mb,k=g.userData.k||1;if(!mb)continue;if(mb.tick)mb.tick(G.time);
  if(emitNow&&b.anim>=1){const active=b.t==='fountain'||vWorkers(b).length||vResidents(b).length||b.t==='smithy'&&vWorkers(b).length;
   if(active)for(const s of mb.smoke){if(Math.random()<.55||b.t==='smithy'){const q=bldWorld(g,s[0],s[1],s[2]);emit(q.x,q.y,q.z,(Math.random()-.5)*.15,.55,(Math.random()-.5)*.1,2.2,.34,'#e4e2ea',0,.45)}}}
  if(mb.fountain&&b.anim>=1){for(let i=0;i<2;i++){const q=bldWorld(g,mb.fountain[0],mb.fountain[1],mb.fountain[2]);emit(q.x,q.y,q.z,(Math.random()-.5)*.5,2.2+Math.random()*.6,(Math.random()-.5)*.5,.9,.1,'#b8e0ff',7,.8)}}}
 // farm fields follow the crops
 CAMP.fieldT=(CAMP.fieldT||0)-dt;if(CAMP.fieldT<=0){CAMP.fieldT=2;for(const b of V.bld)if(b.t==='farm')campFieldSync(b)}
 // walkers
 const pl=G.pl;
 for(let i=CAMP.wk.length-1;i>=0;i--){const w=CAMP.wk[i],o=w.o;
  if(w.v&&w.plan!==ph&&!w.vis2&&w.st!=='gone'&&!(w.plan===-1&&w.then==='exit')){wkPlanFor(w)}
  if(w.st==='walk'&&w.path&&w.path.length){
   if(w.inside)wkHide(w,false);
   const p=w.path[0],dx=p[0]-w.x,dy=p[1]-w.y,d=Math.hypot(dx,dy),step=w.spd*dt;
   if(d<=step+.02){w.x=p[0];w.y=p[1];w.path.shift();if(!w.path.length){w.path=null;wkArrive(w)}}
   else{w.x+=dx/d*step;w.y+=dy/d*step;o.flip=dx>=0?1:-1}
   o.vis.setFlip(dx>=0?1:-1);o.vis.setFrame(HANIM.walk[Math.floor(G.time*9+o.id)%6]);
  }else{
   if(!w.inside)o.vis.setFrame(HANIM.idle[Math.floor(G.time*3+o.id)%4]);
   w.t-=dt;if(w.t<=0&&!w.inside){if(w.then2==='exit'){w.then2=null;wkGo(w,GATE_P.x,GATE_P.y+2.4,'exit')}else if(w.v)wkWander(w);else w.t=rnd(3,8)}
   else if(w.t<=0&&w.inside&&w.hid!=='sleep'){const job=w.hid==='work'&&w.v&&V.bld.find(b=>b.id===w.v.job);if(job){wkHide(w,false);const d=bldDoor(job),q=randNear(d[0],d[1]+.4,3.9);wkGo(w,q[0],q[1],'dawdle')}else wkPlanFor(w)}
  }
  if(!CAMP.wk.includes(w))continue;
  o.x=w.x;o.y=w.y;
  if(!w.inside&&w.v){o.act=dist(pl.x,pl.y,w.x,w.y)<1.6;o.prompt='Talk to '+w.v.name+' ('+PROFS[w.v.prof].n+')'}
  else if(!w.inside&&w.vis2){o.act=dist(pl.x,pl.y,w.x,w.y)<1.6}
 }
 // travellers
 CAMP.visT=(CAMP.visT||rnd(12,30))-dt;
 if(CAMP.visT<=0){CAMP.visT=rnd(24,55)/(1+V.lvl*.12);if(ph===1&&!G.bm.on&&CAMP.wk.filter(w=>w.vis2).length<2+Math.floor(V.lvl/3))wkVisitor()}
 // hover label
 campHover();
}
function campHover(){
 const tip=$('vtip');if(!tip)return;const b=G.bm;let html='',hb=null;
 if(!anyPanel()){
  const wx=G.mouse.wx,wy=G.mouse.wy;
  for(const w of CAMP.wk)if(!w.inside&&dist(wx,wy-.5,w.x,w.y)<.7){html=w.v?`<b>${esc(w.v.name)}</b><small>${PROFS[w.v.prof].n}${w.v.job?'':' · looking for work'}</small>`:`<b>Traveller</b><small>Passing through</small>`;break}
  if(!html&&!(b.on&&b.tool)){for(const bb of V.bld){const d=bdef(bb);if(wx>=bb.x-.1&&wx<=bb.x+d.w+.1&&wy>=bb.y-.78*bb.ht-.1&&wy<=bb.y+d.h+.3){hb=bb;break}}
   if(hb){const d=bdef(hb),sl=bslots(hb),res=bcap(hb);html=`<b>${d.n}</b> <span class="dim">Lv ${hb.lv}</span><small>${sl?`Workers ${vWorkers(hb).length}/${sl}`:''}${sl&&res?' · ':''}${res?`Residents ${vResidents(hb).length}/${res}`:''}${!sl&&!res?d.d:''}</small>`}}
 }
 CAMP.hov=hb;
 if(html&&!G.dead){tip.style.display='block';if(tip._h!==html){tip.innerHTML=html;tip._h=html}tip.style.left=Math.min(innerWidth-200,G.mouse.x+16)+'px';tip.style.top=(G.mouse.y+18)+'px'}else tip.style.display='none';
 const gl=$('gl');gl.style.cursor=b.on?(b.tool?'cell':'default'):(hb?'pointer':'crosshair');
}
/* ---- interaction ---- */
const VLINES={laborer:['Plenty of work here, if you don\'t mind blisters.','The camp feels safer every day.'],woodcutter:['The forest edge is thick with good timber.','Mind the stumps.'],miner:['Ore\'s running thick today.','Something rumbles below the Abyss.'],farmer:['Rain would do the crops good.','A farm needs patience, and a scarecrow.'],cook:['Fresh bread, if the wheat holds out.','Everything tastes better when you come back alive.'],smith:['Bring me iron and I\'ll sharpen your edge.','A good blade is worth the wait.'],merchant:['Fair prices, fair coin.','Goods move quickest on a good road.'],guard:['All quiet. Keep it that way.','Nothing gets past this post.'],priest:['May the lantern light your way.','Peace to you, delver.'],scholar:['I\'m cataloguing the creatures you bring up.','Knowledge is the best loot.']};
function villTalk(o){
 const w=o.wk;if(!w)return;
 if(w.v){const v=w.v,l=pick(VLINES[v.prof]||VLINES.laborer);toast(`${v.name}: "${V.happy<30?'We could use better conditions here.':l}"`,'#9fe6ff')}
 else toast('Traveller: "I heard there\'s a camp by the Abyss. Looks lovely."','#9fe6ff');
}
function openBld(id){
 const b=V.bld.find(x=>x.id===id);if(!b)return;G.selBld=id;
 const t=b.t;openPanel(t==='farm'?'farm':t==='market'?'market':t==='smithy'?'smith':t==='guildhall'?'guild':'bldg');
}

function campAway(){
 if(!V||!V.awayShow)return;V.awayShow=0;const a=V.away;if(!a)return;
 setTimeout(()=>toast(`While you were away (${a.days} day${a.days>1?'s':''}): ${a.gold>=0?'+':''}${fmt(a.gold)} gold${a.pop?`, ${a.pop>0?'+':''}${a.pop} villagers`:''}${a.parts.length?', '+a.parts.join(', '):''}.`,'#9fe6ff'),900);
}
