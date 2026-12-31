'use strict';
/* ===== 3D interactables: chests, shrines, springs, resource nodes, bonfires, lifts, braziers, plates, traps, gates, cages and loot =====
   Only characters stay as 2D sprites. Each model is a small kit of primitives merged per material (see 05f), with ink edges.
   userData: h = height (for labels), sf(i) = state change (0 idle, 1 used/lit), fx(dt,t,o) = per-frame life (flames, lids, sparks), own = materials to free. */
function MBpart(m){ // like MB.build but without the ground blob: for moving parts
 const grp=new THREE.Group();
 for(const P of m.p.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P.pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(P.uv,2));grp.add(new THREE.Mesh(g,P.mat))}
 if(m.e.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(m.e,3));const l=new THREE.LineSegments(g,EDGE_MAT);l.userData.edge=1;grp.add(l)}
 return grp;
}
function ownMat(g,mat){(g.userData.own=g.userData.own||[]).push(mat);return mat}
/* a stand-in for a sprite object so existing code (setFrame, holder, freeSpr, label height) works on a 3D model */
function vis3D(g){
 GL.ents.add(g);
 return{holder:g,model:g,is3d:true,h:(g.userData.h||1.2)*g.scale.y,w:1,n:2,frame:-1,flip:1,
  setFrame(i){if(i===this.frame)return;this.frame=i;if(g.userData.sf)g.userData.sf(i)},setFlip(){},
  geo:{dispose(){disposeBld(g);for(const mt of g.userData.own||[])mt.dispose()}},mat:{dispose(){}}};
}
const hexN=c=>new THREE.Color(c);
const OM={};
function objModel3D(key){const[k,v]=String(key).split(':');return(OM[k]||OM.def)(v)}
const flameSpr=(g,col,sc)=>{const s=new THREE.Sprite(ownMat(g,new THREE.SpriteMaterial({map:fxTex('glow'),color:col,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false})));s.scale.set(sc,sc,1);return s};
/* ---- chests ---- */
function mkChest(v,quiet){
 const C={wood:['#9a6a3a','#3e2814','#e8c060','plank'],iron:['#8a94a6','#2e3444','#cfe0f0','flat'],gold:['#f0c850','#8a6418','#fff6c0','flat'],cursed:['#7a3aa0','#1c0c2c','#ff6aff','flat'],relic:['#4a8ac8','#f0f4ff','#fff27a','flat']}[v||'wood'];
 const body=M3(C[3],C[0]),trim=M3('flat',C[1]),gold=M3('flat',C[2]);
 const m=new MB();
 m.add(gBox(.98,.5,.06),body,0,0,.28);m.add(gBox(.98,.5,.06),body,0,0,-.28);m.add(gBox(.06,.5,.5),body,.46,0,0);m.add(gBox(.06,.5,.5),body,-.46,0,0);m.add(gBox(.98,.05,.62),trim,0,0,0);
 m.add(gBox(.86,.2,.5),M3('flat',v==='relic'?'#fff6c0':v==='cursed'?'#b06aff':'#e8c050'),0,.06,0,{noEdge:1});
 for(const s of[-.32,.32])m.add(gBox(.09,.53,.66),trim,s,-.01,0);
 for(const sx of[-.49,.49])for(const sz of[-.31,.31])m.add(gBox(.09,.09,.09),gold,sx,.42,sz,{noEdge:1});
 const g=m.build(1.05,.75);
 const lm=new MB(),bodyD=M3(C[3],C[0],true),trimD=M3('flat',C[1],true);   // double-sided: the dome's inside shows when the lid is open
 lm.add(new THREE.CylinderGeometry(.33,.33,.98,12,1,false,0,Math.PI),bodyD,0,0,.31,{rz:Math.PI/2});
 for(const s of[-.32,.32])lm.add(new THREE.CylinderGeometry(.345,.345,.09,12,1,false,0,Math.PI),trimD,s,0,.31,{rz:Math.PI/2});
 lm.add(gBox(.94,.04,.62),M3('flat',v==='cursed'?'#2a0e3c':v==='gold'?'#7a3a14':'#5a1a24',true),0,.005,.31,{noEdge:1});   // lining on the lid's underside
 lm.add(gBox(.13,.17,.05),gold,0,-.07,.64);
 const lid=MBpart(lm);lid.position.set(0,.5,-.31);g.add(lid);
 const st={open:0,tgt:0,sp:0};
 g.userData={...g.userData,h:.95,lid,
  sf(i){st.tgt=i?1:0},
  fx(dt,t,o){const d=st.tgt-st.open;if(Math.abs(d)>.002){st.open+=Math.sign(d)*Math.min(Math.abs(d),dt*3.2);lid.rotation.x=-1.95*(1-Math.pow(1-st.open,2))}
   if(!quiet&&st.open>.9&&(st.sp-=dt)<=0){st.sp=.16;emit(g.position.x+(Math.random()-.5)*.6,g.position.y+.55,g.position.z+(Math.random()-.5)*.35,0,.5+Math.random()*.4,0,.9,.14,v==='cursed'?'#ff9aff':'#ffe27a',0,.9)}}};
 return g;
}
OM.chest=v=>mkChest(v,false);
OM.stash=()=>{
 const base=new MB();base.add(gBox(1.9,.14,1.3),M3('stone','#8a8ea0'),0,0,0);base.add(gBox(1.7,.07,1.1),M3('stone','#a6aabc'),0,.14,0);
 const g=base.build(2.1,1.5),c=mkChest('iron',true);c.scale.setScalar(1.3);c.position.y=.18;c.traverse(q=>{if(q.userData.shadow)q.visible=false});g.add(c);
 for(const s of[-1,1]){const t=new THREE.Mesh(new THREE.OctahedronGeometry(.1,0),M3('glow','#9fe6ff'));t.position.set(s*.8,.28,.5);g.add(t)}
 g.userData={...g.userData,h:1.5,sf(i){c.userData.sf(i)},fx(dt,t,o){c.userData.fx(dt,t,o)}};
 return g;
};
/* ---- shrine: a rune obelisk that dims once it has given its blessing ---- */
OM.shrine=()=>{
 const m=new MB(),S=M3('stone','#8a8ea0'),S2=M3('stone','#a6aabc'),D=M3('stone','#5a5e72');
 m.add(gCyl(1.05,1.2,.2,8),D,0,0,0);m.add(gCyl(.82,.92,.2,8),S,0,.2,0);
 m.add(gBox(.62,1.5,.62),S,0,.4,0,{ea:50});m.add(gPyr(.84,.84,.5),S2,0,1.9,0);m.add(gBox(.84,.12,.84),S2,0,1.85,0);
 for(const s of[-1,1]){m.add(gBox(.22,.6,.22),D,s*.8,.15,0);m.add(gBox(.3,.1,.3),S2,s*.8,.75,0)}
 const g=m.build(2.4,2.4),ON=M3('glow','#7affd0'),OFF=M3('glow','#5e6272'),glows=[];
 const gl=(w,h,d,x,y,z)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),ON);q.position.set(x,y,z);g.add(q);glows.push(q)};
 gl(.07,.7,.03,0,1.05,.32);gl(.4,.07,.03,0,1.25,.32);gl(.07,.16,.03,0,.62,.32);gl(.03,.7,.07,.32,1.05,0);gl(.03,.7,.07,-.32,1.05,0);
 const orb=new THREE.Mesh(new THREE.IcosahedronGeometry(.17,0),ON);orb.position.set(0,2.45,0);g.add(orb);glows.push(orb);
 const halo=flameSpr(g,'#7affd0',2.2);halo.position.set(0,2.2,0);g.add(halo);
 let used=0;
 g.userData={...g.userData,h:2.6,
  sf(i){used=i;for(const q of glows)q.material=i?OFF:ON;halo.visible=!i},
  fx(dt,t,o){orb.position.y=2.45+Math.sin(t*2)*.08;orb.rotation.y=t;if(!used){halo.material.opacity=.7+.3*Math.sin(t*3);if(Math.random()<dt*5)emit(g.position.x+(Math.random()-.5)*.8,g.position.y+.6,g.position.z+(Math.random()-.5)*.8,0,.7,0,1.2,.14,'#9fffe0',0,.7)}}};
 return g;
};
/* ---- healing spring: a stone basin and fountain ---- */
OM.spring=()=>{
 const m=new MB(),S=M3('stone','#8a8ea0'),S2=M3('stone','#a6aabc');
 for(let i=0;i<10;i++){const a=i/10*TAU;m.add(gBox(.55,.42,.3),i%2?S:S2,Math.cos(a)*1.05,0,Math.sin(a)*1.05,{ry:-a+Math.PI/2})}
 m.add(gCyl(.9,.9,.14,14),M3('stone','#4a4e5e'),0,0,0,{noEdge:1});
 m.add(gCyl(.13,.17,.75,8),S,0,.1,0);m.add(gCyl(.38,.2,.12,10),S2,0,.8,0);
 const g=m.build(2.6,2.6);
 const wm=ownMat(g,new THREE.MeshBasicMaterial({color:'#3a9aff',transparent:true,opacity:.86})),w1=new THREE.Mesh(new THREE.CylinderGeometry(.95,.95,.02,18),wm);w1.position.y=.3;g.add(w1);
 const wm2=ownMat(g,new THREE.MeshBasicMaterial({color:'#9ae6ff',transparent:true,opacity:.5})),w2=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,.02,16),wm2);w2.position.y=.315;g.add(w2);
 g.userData={...g.userData,h:1.3,
  fx(dt,t,o){wm.opacity=.82+.06*Math.sin(t*1.6);wm2.opacity=.4+.14*Math.sin(t*2.1+1);w2.scale.setScalar(1+.06*Math.sin(t*1.3));
   if(Math.random()<dt*16)emit(g.position.x+(Math.random()-.5)*.1,g.position.y+.95,g.position.z+(Math.random()-.5)*.1,(Math.random()-.5)*.7,1.6+Math.random()*.6,(Math.random()-.5)*.7,.9,.1,'#bfeaff',7,.85);
   if(Math.random()<dt*3)emit(g.position.x+(Math.random()-.5)*1.4,g.position.y+.35,g.position.z+(Math.random()-.5)*1.4,0,.4,0,1,.1,'#e8faff',0,.7)}};
 return g;
};
/* ---- resource nodes ---- */
OM.node=v=>{
 const m=new MB(),dirt=M3('dirt','#5a4a3a'),st=M3('stone','#9a9aa8'),dk=M3('stone','#5a5660'),rot=a=>a*2.399;
 m.add(gCyl(.6,.66,.07,9),dirt,0,0,0,{noEdge:1});
 let col='#fff',glowy=false;
 if(v==='wood'){
  addLog(m,-.1,.16,-.12,1.0,.17,'#a2703c',.25);addLog(m,.14,.16,.14,1.0,.17,'#8a5a2c',-.2);addLog(m,0,.44,0,1.0,.16,'#b88a4c',.05);
  m.add(gCyl(.24,.27,.34,8),M3('plank','#9a6a3a'),-.5,0,.4);m.add(gCyl(.2,.2,.02,8),M3('flat','#e8d0a0'),-.5,.34,.4,{noEdge:1});col='#ffe8a8';
 }else if(v==='ore'){
  m.add(GDOD,dk,0,.34,0,{sx:.55,sy:.42,sz:.5,ry:.4});m.add(GDOD,dk,.45,.2,.2,{sx:.3,sy:.22,sz:.28,ry:1});
  for(let i=0;i<6;i++)m.add(new THREE.OctahedronGeometry(.07,0),M3('glow','#dfeaff'),Math.cos(rot(i))*.4,.25+(i%3)*.14,Math.sin(rot(i))*.4,{noEdge:1});col='#e8f0ff';
 }else if(v==='crystal'){
  for(let i=0;i<5;i++){const s=.8+((i*7)%5)*.18;m.add(new THREE.OctahedronGeometry(.2,0),M3('glow',i%2?'#7fdcff':'#b8f0ff'),Math.cos(rot(i))*.28,.28*s+.1,Math.sin(rot(i))*.28,{sx:.7*s,sy:1.9*s,sz:.7*s,ry:i})}
  col='#aef0ff';glowy=true;
 }else if(v==='moss'){
  for(let i=0;i<6;i++){const s=.8+((i*5)%4)*.2,x=Math.cos(rot(i))*.34,z=Math.sin(rot(i))*.34;m.add(gCyl(.04,.05,.3*s,5),M3('flat','#d8ffe8'),x,0,z,{noEdge:1});m.add(GSPH,M3('glow','#6af0a0'),x,.3*s+.04,z,{sx:.16*s,sy:.1*s,sz:.16*s,noEdge:1})}
  col='#9fffc8';glowy=true;
 }else if(v==='herb'){
  for(let i=0;i<7;i++){const s=.8+((i*3)%4)*.25,x=Math.cos(rot(i))*.32,z=Math.sin(rot(i))*.32;m.add(gCone(.07,.5*s,5),M3('flat','#7a4aa8'),x,0,z,{rz:(i%3-1)*.2});m.add(GSPH,M3('glow','#c58bff'),x,.5*s,z,{sx:.07,sy:.1,sz:.07,noEdge:1})}
  col='#e4c8ff';
 }else if(v==='bone'){
  for(let i=0;i<6;i++)m.add(gCyl(.04,.04,.7,5),M3('flat','#e8dcc0'),Math.cos(rot(i))*.1,.1+i*.05,Math.sin(rot(i))*.1,{rz:Math.PI/2,ry:rot(i),noEdge:1});
  m.add(GSPH,M3('flat','#efe6cc'),.18,.3,.1,{sx:.2,sy:.17,sz:.2});m.add(new THREE.BoxGeometry(.1,.07,.04),M3('flat','#2a2420'),.12,.33,.28,{noEdge:1});col='#fff6d8';
 }else{ // stone (and anything unknown)
  m.add(GDOD,st,-.12,.3,0,{sx:.5,sy:.4,sz:.46,ry:.3});m.add(GDOD,M3('stone','#8a8a98'),.34,.22,.12,{sx:.34,sy:.28,sz:.3,ry:1.2});m.add(GDOD,M3('stone','#b0b0be'),.05,.14,.4,{sx:.22,sy:.16,sz:.2});col='#ffffff';
 }
 const g=m.build(1.5,1.5);
 let halo=null;if(glowy){halo=flameSpr(g,col,1.6);halo.position.set(0,.45,0);g.add(halo)}
 g.userData={...g.userData,h:v==='crystal'?1.3:.95,
  fx(dt,t,o){if(halo)halo.material.opacity=.55+.25*Math.sin(t*2.4+g.position.x);if(Math.random()<dt*2.2)emit(g.position.x+(Math.random()-.5)*.8,g.position.y+.3+Math.random()*.5,g.position.z+(Math.random()-.5)*.8,0,.45,0,1,.12,col,0,.9)}};
 return g;
};
/* ---- bonfire ---- */
OM.bonfire=()=>{
 const m=new MB(),st=M3('stone','#7a7a88');
 for(let i=0;i<9;i++){const a=i/9*TAU;m.add(GDOD,i%2?st:M3('stone','#8f8f9e'),Math.cos(a)*.62,.12,Math.sin(a)*.62,{sx:.2,sy:.14,sz:.18,ry:a})}
 m.add(gCyl(.5,.52,.05,10),M3('flat','#2a2420'),0,0,0,{noEdge:1});
 addLog(m,0,.15,0,1.0,.08,'#7a5a3a',.6);addLog(m,0,.15,0,1.0,.08,'#6a4a2a',-.6);addLog(m,0,.24,0,.9,.07,'#8a6a3a',1.5);
 m.add(gCyl(.36,.36,.03,10),M3('glow','#ff6a20'),0,.05,0,{noEdge:1});
 const g=m.build(1.7,1.7);
 const fl=[];for(const[r,h,c,x,z]of[[.26,.78,'#ff8a2a',0,0],[.18,.6,'#ff6a1c',.16,.08],[.17,.55,'#ffb04a',-.14,-.1],[.12,.5,'#fff2a0',0,0]]){const cn=new THREE.Mesh(new THREE.ConeGeometry(r,h,7),M3('glow',c));cn.position.set(x,.2+h/2,z);cn.userData.h0=h;g.add(cn);fl.push(cn)}
 const halo=flameSpr(g,'#ffb060',3.4);halo.position.y=.6;g.add(halo);
 g.userData={...g.userData,h:1.3,
  fx(dt,t,o){fl.forEach((c,i)=>{const k=1+.2*Math.sin(t*9+i*2.1)+.08*Math.sin(t*17+i);c.scale.set(1+.1*Math.sin(t*11+i),k,1+.1*Math.cos(t*13+i));c.rotation.y=t*2+i});halo.material.opacity=.55+.2*Math.sin(t*8);
   if(Math.random()<dt*14)emit(g.position.x+(Math.random()-.5)*.3,g.position.y+.5,g.position.z+(Math.random()-.5)*.3,(Math.random()-.5)*.3,1.2+Math.random()*.9,(Math.random()-.5)*.3,.8,.16,Math.random()<.5?'#ffb060':'#ff7a2a',0,.9);
   if(Math.random()<dt*3)emit(g.position.x+(Math.random()-.5)*.3,g.position.y+.8,g.position.z,0,1.4,0,1.4,.07,'#ffe08a',-.3,1)}};
 return g;
};
/* ---- lift / portal ---- */
OM.portal=v=>{
 const c=v==='down'?['#8a5aff','#d8c0ff']:['#7affd0','#e0fff4'],m=new MB(),S=M3('stone','#8a8ea0'),S2=M3('stone','#a6aabc');
 m.add(gCyl(1.22,1.32,.22,14),M3('stone','#5a5e72'),0,0,0);m.add(gCyl(1.0,1.1,.1,14),S,0,.22,0);
 for(let i=0;i<6;i++){const a=i/6*TAU;m.add(gBox(.2,1.1,.2),S,Math.cos(a)*1.12,.2,Math.sin(a)*1.12,{ry:-a});m.add(gBox(.28,.1,.28),S2,Math.cos(a)*1.12,1.3,Math.sin(a)*1.12,{ry:-a});m.add(new THREE.OctahedronGeometry(.1,0),M3('glow',c[1]),Math.cos(a)*1.12,1.5,Math.sin(a)*1.12,{noEdge:1})}
 const g=m.build(2.8,2.8);
 const dm=ownMat(g,new THREE.MeshBasicMaterial({color:c[0],transparent:true,opacity:.85})),disc=new THREE.Mesh(new THREE.CylinderGeometry(.92,.92,.03,20),dm);disc.position.y=.33;g.add(disc);
 const cm=ownMat(g,new THREE.MeshBasicMaterial({color:c[0],transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})),col=new THREE.Mesh(new THREE.CylinderGeometry(.95,.95,2.3,20,1,true),cm);col.position.y=1.45;g.add(col);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.7,.03,6,24),M3('glow',c[1]));ring.rotation.x=Math.PI/2;ring.position.y=.36;g.add(ring);
 g.userData={...g.userData,h:2.2,
  fx(dt,t,o){dm.opacity=.7+.2*Math.sin(t*3);cm.opacity=.16+.07*Math.sin(t*2.2);ring.rotation.z=t*1.5;ring.scale.setScalar(1+.12*Math.sin(t*2));
   if(Math.random()<dt*14){const a=Math.random()*TAU,r=Math.random()*.8;emit(g.position.x+Math.cos(a)*r,g.position.y+.4,g.position.z+Math.sin(a)*r,0,1.1+Math.random()*.8,0,1.3,.14,Math.random()<.5?c[0]:c[1],0,.8)}}};
 return g;
};
/* ---- notice board ---- */
OM.sign=()=>{
 const m=new MB();
 for(const s of[-.55,.55])m.add(gBox(.12,1.5,.12),M3('beam','#5a3a22'),s,0,0);
 m.add(gBox(1.3,.8,.1),M3('plank','#c89a5a'),0,.65,.04);m.add(gBox(1.5,.1,.3),M3('plank','#7a4a2a'),0,1.5,0);
 for(const[x,y,w,h,c]of[[-.35,.9,.34,.4,'#f4ecd0'],[.1,1.0,.3,.34,'#fff8e0'],[.42,.78,.3,.3,'#ecdcb0'],[-.1,.7,.36,.24,'#e8d8a8']])m.add(gBox(w,h,.02),M3('flat',c),x,y,.12,{noEdge:1});
 for(const[x,y]of[[-.35,.98],[.1,1.08],[.42,.86]])m.add(new THREE.BoxGeometry(.04,.04,.03),M3('glow','#e0504a'),x,y+.12,.14,{noEdge:1});
 const g=m.build(1.7,.8);g.userData={...g.userData,h:1.7};return g;
};
/* ---- brazier: lit by the puzzle ---- */
OM.brazier=v=>{
 const col=v&&v[0]==='#'?v:'#ff9a3a',m=new MB(),I=M3('flat','#3a3640'),I2=M3('flat','#5e5a68');
 for(let i=0;i<3;i++){const a=i/3*TAU+.5;m.add(gBox(.07,.95,.07),I,Math.cos(a)*.22,0,Math.sin(a)*.22,{rz:-Math.cos(a)*.22,rx:Math.sin(a)*.22})}
 m.add(gCyl(.38,.22,.2,9),I2,0,.9,0);m.add(gCyl(.4,.4,.05,9),I,0,1.08,0);m.add(gCyl(.3,.3,.03,9),M3('flat','#1c1a20'),0,1.06,0,{noEdge:1});
 const g=m.build(1.2,1.2),ci=new THREE.Mesh(new THREE.ConeGeometry(.2,.62,7),M3('glow',col));ci.position.y=1.38;g.add(ci);
 const c2=new THREE.Mesh(new THREE.ConeGeometry(.11,.4,6),M3('glow','#fff6c0'));c2.position.y=1.3;g.add(c2);
 const halo=flameSpr(g,col,2.6);halo.position.y=1.4;g.add(halo);
 let lit=0;
 g.userData={...g.userData,h:1.9,
  sf(i){lit=i;ci.visible=c2.visible=halo.visible=!!i},
  fx(dt,t,o){if(!lit)return;ci.scale.set(1,1+.2*Math.sin(t*10+g.position.x),1);c2.scale.set(1,1+.25*Math.sin(t*13),1);halo.material.opacity=.5+.2*Math.sin(t*9);
   if(Math.random()<dt*14)emit(g.position.x+(Math.random()-.5)*.25,g.position.y+1.3,g.position.z+(Math.random()-.5)*.25,0,1.2+Math.random(),0,.8,.15,col,0,.9)}};
 ci.visible=c2.visible=halo.visible=false;
 return g;
};
/* ---- floor rune plate for step puzzles ---- */
OM.plate=()=>{
 const m=new MB();m.add(gBox(1.15,.1,1.15),M3('stone','#8a8ea0'),0,0,0);m.add(gBox(.95,.04,.95),M3('stone','#6a6e80'),0,.1,0,{noEdge:1});
 const g=m.build(1.5,1.5),pm=ownMat(g,new THREE.MeshBasicMaterial({color:'#8a8aff'}));
 const a=new THREE.Mesh(new THREE.BoxGeometry(.12,.03,.62),pm),b=new THREE.Mesh(new THREE.BoxGeometry(.62,.03,.12),pm);a.position.y=b.position.y=.135;g.add(a,b);
 const gs=flameSpr(g,'#8a8aff',2);gs.position.y=.2;g.add(gs);
 g.userData={...g.userData,h:.4,fx(dt,t,o){const lit=o&&o.lit;pm.color.set(lit?'#5be38a':'#8a8aff').multiplyScalar(lit?1:.7+.3*Math.sin(t*3+(o?o.idx:0)));gs.material.color.set(lit?'#5be38a':'#8a8aff');gs.material.opacity=lit?.8:.25+.15*Math.sin(t*3)}};
 return g;
};
/* ---- floor spikes ---- */
OM.trap=()=>{
 const m=new MB();m.add(gBox(.92,.07,.92),M3('flat','#4a4650'),0,0,0);m.add(gBox(.78,.03,.78),M3('flat','#2a2630'),0,.07,0,{noEdge:1});
 const g=m.build(1.2,1.2),sp=new THREE.Group(),sm=new MB();
 for(const[x,z]of[[0,0],[.26,.26],[-.26,.26],[.26,-.26],[-.26,-.26]])sm.add(gCone(.075,.5,5),M3('flat','#c4cad6'),x,0,z);
 const spk=MBpart(sm);sp.add(spk);sp.position.y=-.5;g.add(sp);
 g.userData={...g.userData,h:.6,fx(dt,t,o){const c=o?(o.ph||0)%3:0,tgt=c>2.1?1:c>1.7?.22+.06*Math.sin(t*40):0;sp.position.y+=((-.5+tgt*.5)-sp.position.y)*Math.min(1,dt*18)}};
 return g;
};
/* ---- sealed boss gate: iron portcullis that lifts ---- */
OM.gate=()=>{
 const m=new MB(),S=M3('stone','#8a8898'),S2=M3('stone','#a2a0b2');
 for(const s of[-1,1]){m.add(gBox(.8,3.2,.9),S,s*1.9,0,0);m.add(gBox(1.0,.25,1.1),S2,s*1.9,3.2,0)}
 m.add(gBox(4.6,.7,.9),S,0,3.0,0);m.add(gBox(4.9,.16,1.1),S2,0,3.7,0);
 const g=m.build(4.6,1.6),bm=new MB(),I=M3('flat','#2a2a34');
 for(let i=0;i<7;i++){bm.add(gBox(.12,2.9,.12),I,-1.35+i*.45,0,0);bm.add(gCone(.09,.3,5),I,-1.35+i*.45,-.28,0,{rx:Math.PI})}
 bm.add(gBox(2.9,.12,.14),I,0,.8,0);bm.add(gBox(2.9,.12,.14),I,0,1.8,0);
 const bars=MBpart(bm);bars.position.y=0;g.add(bars);
 const vm=ownMat(g,new THREE.MeshBasicMaterial({color:'#05030a'})),veil=new THREE.Mesh(new THREE.PlaneGeometry(2.9,3),vm);veil.position.set(0,1.5,-.2);g.add(veil);
 const red=flameSpr(g,'#ff5a5a',3);red.position.set(0,2.4,.5);g.add(red);
 let open=0,pos=0;
 g.userData={...g.userData,h:3.9,sf(i){open=i;vm.color.set(i?'#6a4ab8':'#05030a')},fx(dt,t,o){const tg=open?2.9:0;pos+=(tg-pos)*Math.min(1,dt*2.2);bars.position.y=pos;red.visible=!open;if(!open)red.material.opacity=.3+.2*Math.sin(t*3);else vm.color.setHSL(.72,.5,.28+.08*Math.sin(t*2))}};
 return g;
};
/* ---- cage for stranded adventurers ---- */
OM.cage=()=>{
 const m=new MB(),I=M3('flat','#5a5e6c');
 m.add(gBox(1.3,.1,1.1),M3('stone','#4a4e5c'),0,0,0);
 for(const[x,z]of[[-.58,-.48],[.58,-.48],[-.58,.48],[.58,.48]])m.add(gBox(.09,1.7,.09),I,x,.1,z);
 m.add(gBox(1.34,.09,1.14),I,0,1.8,0);m.add(gBox(1.3,.07,.07),I,0,.9,.5);m.add(gBox(1.3,.07,.07),I,0,.9,-.5);m.add(gBox(.07,.07,1.1),I,.58,.9,0);m.add(gBox(.07,.07,1.1),I,-.58,.9,0);
 for(let i=0;i<5;i++){m.add(gBox(.05,1.6,.05),I,-.4+i*.2,.15,-.5);m.add(gBox(.05,1.6,.05),I,.58,.15,-.4+i*.2);m.add(gBox(.05,1.6,.05),I,-.58,.15,-.4+i*.2)}
 const g=m.build(1.6,1.4),dm=new MB();for(let i=0;i<5;i++)dm.add(gBox(.05,1.6,.05),I,-.4+i*.2,0,0);dm.add(gBox(1,.07,.07),I,0,.75,0);
 const door=MBpart(dm);door.position.set(-.5,.15,.5);g.add(door);
 let open=0;g.userData={...g.userData,h:2,sf(i){open=i},fx(dt,t,o){const tg=open?-1.9:0;door.rotation.y+=(tg-door.rotation.y)*Math.min(1,dt*4)}};
 return g;
};
/* ---- loot on the ground: a faceted gem in the rarity colour; gold is a heap of coins ---- */
OM.loot=v=>{
 const col=v&&v[0]==='#'?v:'#ffffff',m=new MB();
 m.add(new THREE.OctahedronGeometry(.2,0),M3('glow',col),0,.34,0,{sx:.8,sy:1.35,sz:.8,noEdge:1});
 m.add(new THREE.OctahedronGeometry(.1,0),M3('glow','#ffffff'),0,.34,0,{sx:.7,sy:1.2,sz:.7,noEdge:1});
 m.add(gCyl(.24,.26,.04,8),M3('flat','#3a3440'),0,0,0,{noEdge:1});
 const g=m.build(.6,.6);g.userData={...g.userData,h:.9,fx(dt,t,o){g.rotation.y=t*1.5+(o?o.id:0)}};return g;
};
OM.coin=v=>{
 const tier=+v||0,n=[4,9,16][tier]||4,m=new MB(),gm=M3('flat','#f2c63e'),gm2=M3('flat','#ffe27a');
 for(let i=0;i<n;i++){const a=i*2.399,r=Math.sqrt(i/n)*(.18+tier*.1),lay=Math.floor(i/(5+tier*2));m.add(gCyl(.13,.13,.04,9),i%3?gm:gm2,Math.cos(a)*r,lay*.045,Math.sin(a)*r,{rx:(i%4===0?.35:0),rz:(i%5===0?-.3:0),noEdge:true})}
 const g=m.build(.5+tier*.18,.5+tier*.18);g.rotation.y=Math.random()*TAU;g.userData={...g.userData,h:.5};return g;
};
OM.def=()=>{const m=new MB();m.add(gBox(.5,.5,.5),M3('flat','#aa44ff'),0,0,0);const g=m.build(.8,.8);g.userData.h=.6;return g};
