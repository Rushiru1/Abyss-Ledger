'use strict';
/* ===== audio: every sound is synthesised on the fly with Web Audio, there are no sample files =====
   Signal flow:  voice -> distance filter -> panner -> sfx bus ─┐
                                    └──> reverb send ──────────┤
                 ambience loops ─────────────────────────────── ├─> cold/warm tint (shelves) -> muffle -> compressor -> master
                 UI sounds ───────────────────────────────────┘ (dry, centred, untinted)
   The reverb is two convolvers fed from one bus: a short room and a long dark cavern. The dungeon turns the cavern up and the
   tint colder (thin lows, glassy highs); the village turns the room up and the tint warmer. */
const AUKEY='lanternAbyss.audio';
const AUOPT={master:.8,sfx:1,amb:.8,mus:.5,hrtf:false};
function loadAud(){try{const o=JSON.parse(localStorage.getItem(AUKEY)||'{}');for(const k in AUOPT)if(k in o&&typeof o[k]===typeof AUOPT[k])AUOPT[k]=o[k]}catch(e){}}
function saveAud(){try{localStorage.setItem(AUKEY,JSON.stringify(AUOPT))}catch(e){}}
const aRnd=(a,b)=>a+Math.random()*(b-a),aClamp=(x,a,b)=>x<a?a:x>b?b:x;

/* ---------- buffers ---------- */
function aNoiseBuf(ctx,col){
 const sr=ctx.sampleRate,n=Math.floor(sr*3),b=ctx.createBuffer(1,n,sr),d=b.getChannelData(0);
 if(col==='pink'){let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926}}
 else if(col==='brown'){let l=0;for(let i=0;i<n;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}}
 else for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
 return b;
}
/* a looping bed of fire: a low roar with random pops */
function aFireBuf(ctx){
 const sr=ctx.sampleRate,n=Math.floor(sr*4),b=ctx.createBuffer(1,n,sr),d=b.getChannelData(0);let l=0,l2=0;
 for(let i=0;i<n;i++){const w=Math.random()*2-1;l+=.02*(w-l);l2+=.2*(w-l2);d[i]=l*.9+(l2-l)*.12}
 for(let k=0;k<150;k++){const s=Math.floor(Math.random()*(n-900)),len=Math.floor(sr*aRnd(.002,.012)),amp=Math.pow(Math.random(),2.2)*.9;let prev=0;
  for(let i=0;i<len;i++){const w=Math.random()*2-1;d[s+i]+=(w-prev)*amp*Math.exp(-i/(len*.3));prev=w}}
 const f=Math.floor(sr*.04);for(let i=0;i<f;i++){const k=i/f;d[i]*=k;d[n-1-i]*=k}
 return b;
}
/* reverb impulse response: sparse early reflections, then a tail built from three bands. The lows ring longest and the highs die
   fast, which is how stone and air really behave, so the cavern sounds deep and dark rather than shrill. */
function aIR(ctx,rt,o){
 o=o||{};const sr=ctx.sampleRate,n=Math.floor(sr*rt*1.1),b=ctx.createBuffer(2,n,sr);
 const sc=o.scale||[1,.6,.28],gn=o.gain||[1,.8,.45*(o.bright==null?.6:o.bright)/.6];
 for(let ch=0;ch<2;ch++){
  const B=[new Float32Array(n),new Float32Array(n),new Float32Array(n)];let a1=0,a2=0,b1=0,b2=0;
  for(let i=0;i<n;i++){const w=Math.random()*2-1;a1+=.05*(w-a1);a2+=.05*(a1-a2);b1+=.22*(w-b1);b2+=.22*(b1-b2);B[0][i]=a2;B[1][i]=b2-a2;B[2][i]=w-b2}
  const d=b.getChannelData(ch);
  for(let k=0;k<3;k++){let e=0;for(let i=0;i<n;i++)e+=B[k][i]*B[k][i];const nrm=gn[k]/Math.sqrt(e/n+1e-12),r=rt*sc[k];
   for(let i=0;i<n;i++){const t=i/sr;d[i]+=B[k][i]*nrm*Math.exp(-6.9*t/r)}}
  for(let i=0;i<n;i++){const t=i/sr;d[i]*=(1-Math.exp(-t*110))}
  for(let k=0;k<14;k++){const ti=.004+Math.random()*(o.early||.08),ix=Math.floor(ti*sr);d[ix]+=(Math.random()<.5?-1:1)*1.6*Math.exp(-ti*12)}
 }
 return b;
}
function aCurve(k){const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.tanh(x*k)/Math.tanh(k)}return c}

/* ---------- synthesis helpers (all times are seconds after the voice start) ---------- */
function aEnv(v,g,t,a,pk,d){const T=v.t+t;g.gain.setValueAtTime(.0001,T);g.gain.linearRampToValueAtTime(Math.max(.0002,pk),T+a);g.gain.exponentialRampToValueAtTime(.0001,T+a+d)}
function aOsc(v,ty,f0,f1,t,d,pk,o){
 o=o||{};const c=v.c,s=c.createOscillator(),g=c.createGain(),T=v.t+t,a=o.a==null?.002:o.a;
 s.type=ty;s.frequency.setValueAtTime(Math.max(18,f0*v.p),T);
 if(f1&&f1!==f0)s.frequency.exponentialRampToValueAtTime(Math.max(18,f1*v.p),T+(o.gl||d));
 if(o.det)s.detune.value=o.det;
 aEnv(v,g,t,a,pk,d);s.connect(g);g.connect(o.to||v.d);s.start(T);s.stop(T+a+d+.04);return g;
}
function aNz(v,col,t,d,pk,f,o){
 o=o||{};const c=v.c,s=c.createBufferSource(),g=c.createGain(),T=v.t+t,a=o.a==null?.002:o.a;
 s.buffer=v.e.nb[col||'white'];s.loop=true;let n=s;
 if(f){const b=c.createBiquadFilter();b.type=f.t||'bandpass';b.Q.value=f.q||1;b.frequency.setValueAtTime(Math.max(30,f.f0*v.p),T);
  if(f.f1)b.frequency.exponentialRampToValueAtTime(Math.max(30,f.f1*v.p),T+(f.gl||d+a));s.connect(b);n=b}
 aEnv(v,g,t,a,pk,d);n.connect(g);g.connect(o.to||v.d);s.start(T,Math.random()*2);s.stop(T+a+d+.04);return g;
}
function aSat(v,k,t,d){const w=v.c.createWaveShaper();w.curve=v.e.curve(k);w.connect(v.d);return w}
function aBell(v,f,t,d,pk,o){
 o=o||{};const R=o.r||[1,2.76,5.4,8.93],G=o.g||[1,.5,.28,.14];
 for(let i=0;i<R.length;i++){const fr=f*R[i]*v.p;if(fr>16000)break;aOsc(v,'sine',fr/v.p,0,t,d*(1-.17*i),pk*G[i],{a:o.a==null?.001:o.a,to:o.to})}
}
const A_CHIME={r:[1,2,3,4.2],g:[1,.38,.16,.08]},A_GLASS={r:[1,2.32,4.25,6.63],g:[1,.55,.32,.2]},A_METAL={r:[1,2.76,5.4,8.93],g:[1,.5,.28,.14]},A_COIN={r:[1,1.51,2.62,4.1],g:[1,.7,.4,.2]};
function aTick(v,t,pk,f){aNz(v,'white',t,.012,pk,{t:'highpass',f0:f||2500})}
function aWhoosh(v,t,d,f0,f1,pk,q,ty){aNz(v,'pink',t,d*.75,pk*3,{t:ty||'bandpass',f0,f1,q:q||1.2,gl:d},{a:d*.3})}
function aThump(v,t,f0,f1,d,pk,o){return aOsc(v,'sine',f0,f1,t,d,pk,o)}
function aCrackle(v,t,d,pk,rate){const n=Math.max(1,Math.floor(d*rate));for(let i=0;i<n;i++)aNz(v,'white',t+Math.random()*d,.006+Math.random()*.012,pk*(.25+Math.random()*.75),{t:'highpass',f0:2400+Math.random()*3200})}
function aCoin(v,t,pk,f){aBell(v,(f||3000)*aRnd(.92,1.1),t,.16,pk,A_COIN);aTick(v,t,pk*.3,5000)}
function aPad(v,notes,t,d,pk,lp,o){
 o=o||{};for(const f of notes)for(const dt of[-7,7]){const c=v.c,s=c.createOscillator(),g=c.createGain(),T=v.t+t;s.type=o.ty||'sawtooth';s.frequency.value=f*v.p;s.detune.value=dt;
  const b=c.createBiquadFilter();b.type='lowpass';b.frequency.setValueAtTime(lp*.4,T);b.frequency.linearRampToValueAtTime(lp,T+d*.5);b.Q.value=.6;
  aEnv(v,g,t,d*(o.a||.45),pk/notes.length/2,d*(1-(o.a||.45)));s.connect(b);b.connect(g);g.connect(v.d);s.start(T);s.stop(T+d+.05)}
}
/* a throaty voice: a saw wave pushed through parallel formant filters, with a little breath */
function aVoice(v,t,d,f0,f1,pk,F,o){
 o=o||{};const c=v.c,s=c.createOscillator(),g=c.createGain(),T=v.t+t;s.type=o.ty||'sawtooth';s.frequency.setValueAtTime(Math.max(20,f0*v.p),T);s.frequency.exponentialRampToValueAtTime(Math.max(20,f1*v.p),T+d);
 if(o.vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=o.vib;lg.gain.value=f0*.04;l.connect(lg);lg.connect(s.frequency);l.start(T);l.stop(T+d+.1)}
 for(const fr of F){const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=fr;b.Q.value=o.q||5;s.connect(b);b.connect(g)}
 aEnv(v,g,t,o.a||.02,pk*3,d);g.connect(v.d);s.start(T);s.stop(T+d+.1);
 if(o.breath)aNz(v,'white',t,d*.8,o.breath,{t:'bandpass',f0:F[0]*1.6,q:1.5},{a:.02});
}
const A_STEPS=[0,2,4,7,9,12,14,16];   // pentatonic-ish note offsets used for rising jingles
const aNote=(f,semi)=>f*Math.pow(2,semi/12);

/* ---------- sound recipes: (v) => length in seconds.  v.p pitch, v.cold -.3..1.2, v.o options ---------- */
const SND={};
const def=(n,o,fn)=>{SND[n]=Object.assign({vol:1,rand:.05,wet:.2,gap:0,pri:2,ref:7,max:55,bus:'sfx'},o,{fn})};
const UI={bus:'ui',wet:0,ref:1,max:1e9,pri:4};
/* -- interface -- */
def('ui_click',{...UI,vol:.5,gap:.02,rand:.04},v=>{aOsc(v,'sine',680,430,0,.07,.4);aOsc(v,'triangle',1360,860,0,.03,.12);aTick(v,0,.16,3200);return .12});
def('ui_hover',{...UI,vol:.22,gap:.045,rand:.1},v=>{aOsc(v,'sine',1650,1850,0,.03,.2);return .06});
def('ui_tab',{...UI,vol:.45,gap:.03},v=>{aOsc(v,'sine',920,700,0,.06,.35);aTick(v,0,.14,3600);return .1});
def('ui_open',{...UI,vol:.5,gap:.08},v=>{aWhoosh(v,0,.2,420,1500,.1,.8);aThump(v,0,150,72,.14,.32);aOsc(v,'sine',880,1180,.05,.12,.08);return .32});
def('ui_close',{...UI,vol:.42,gap:.08},v=>{aWhoosh(v,0,.16,1500,380,.09,.8);aThump(v,.02,120,64,.1,.26);return .26});
def('ui_err',{...UI,vol:.5,gap:.12,rand:.02},v=>{aOsc(v,'triangle',190,170,0,.11,.4);aOsc(v,'triangle',142,125,.1,.16,.4);aOsc(v,'square',95,85,0,.2,.06);return .32});
def('ui_ok',{...UI,vol:.5,gap:.1},v=>{aBell(v,880,0,.3,.32,A_CHIME);aBell(v,1318.5,.08,.45,.32,A_CHIME);return .55});
def('item_pick',{...UI,vol:.5,gap:.04},v=>{aNz(v,'pink',0,.06,.3,{t:'bandpass',f0:1900,f1:900,q:1});aTick(v,0,.22,2800);aOsc(v,'sine',760,980,0,.04,.1);return .1});
def('item_place',{...UI,vol:.55,gap:.04},v=>{aThump(v,0,210,105,.07,.5);aNz(v,'pink',0,.05,.28,{t:'lowpass',f0:1700,f1:600});aTick(v,0,.14,2200);return .14});
def('equip',{...UI,vol:.6,gap:.05},v=>{
 const k=v.o.k;
 if(k==='weapon'){aNz(v,'white',0,.24,.2,{t:'bandpass',f0:2400,f1:7200,q:3},{a:.04});aBell(v,2100,.06,.5,.18,A_METAL);aThump(v,.1,170,90,.08,.3)}
 else if(k==='armor'){aNz(v,'pink',0,.14,.38,{t:'bandpass',f0:800,f1:600,q:.9},{a:.03});aBell(v,460,.06,.22,.24,{r:[1,2.7,5.1],g:[1,.45,.2]});aThump(v,.07,150,80,.1,.34)}
 else if(k==='jewel'){aBell(v,3300,0,.5,.26,A_GLASS);aBell(v,4400,.06,.4,.16,A_GLASS)}
 else if(k==='flask'){aBell(v,2100,0,.3,.24,A_GLASS);aNz(v,'pink',.04,.16,.22,{t:'bandpass',f0:500,f1:1100,q:3})}
 else{aNz(v,'pink',0,.1,.3,{t:'bandpass',f0:1500,f1:800,q:1});aThump(v,.03,180,100,.08,.3)}
 return .7});
def('drop_item',{...UI,vol:.5,gap:.05},v=>{aWhoosh(v,0,.14,600,1800,.08,.9);aThump(v,.12,170,80,.08,.4);aNz(v,'pink',.12,.06,.2,{t:'lowpass',f0:1400});return .3});
def('sell',{...UI,vol:.55,gap:.05},v=>{const n=v.o.n||5;for(let i=0;i<n;i++)aCoin(v,i*.055+Math.random()*.02,.3,2600+i*140);aThump(v,0,160,100,.05,.2);return n*.06+.25});
def('buy',{...UI,vol:.6,gap:.06},v=>{aThump(v,0,140,80,.07,.32);aNz(v,'pink',.02,.05,.2,{t:'lowpass',f0:1200});aCoin(v,.07,.3,2900);aCoin(v,.13,.26,3500);aBell(v,1568,.2,.5,.2,A_CHIME);return .75});
def('socket',{...UI,vol:.6,gap:.05},v=>{aTick(v,0,.35,2400);aBell(v,2600,.01,.4,.28,A_GLASS);aBell(v,3900,.06,.5,.2,A_GLASS);aThump(v,0,260,150,.05,.25);return .65});
def('node_alloc',{...UI,vol:.7,gap:.05,wet:.1},v=>{aThump(v,0,110,52,.22,.6);aNz(v,'pink',0,.1,.28,{t:'lowpass',f0:900,f1:300});aBell(v,aNote(440,v.o.step||0),.04,.7,.26,A_CHIME);aBell(v,aNote(660,v.o.step||0),.1,.8,.22,A_CHIME);aWhoosh(v,.02,.35,900,4200,.03,1.5);return .95});
def('node_refund',{...UI,vol:.5,gap:.05},v=>{aBell(v,740,0,.3,.22,A_CHIME);aBell(v,494,.07,.4,.22,A_CHIME);aThump(v,.04,90,50,.12,.3);return .5});
def('levelup',{...UI,vol:.85,wet:.3},v=>{
 [0,4,7,12,16,19].forEach((s,i)=>{aBell(v,aNote(523.25,s),i*.075,.9,.3,A_CHIME);aBell(v,aNote(523.25,s)*2,i*.075+.03,.6,.12,A_GLASS)});
 aPad(v,[261.6,329.6,392,523.3],0,1.8,.5,2600,{ty:'triangle',a:.3});aThump(v,0,90,40,.7,.7);aWhoosh(v,0,.7,500,7000,.07,1.2);aCrackle(v,.3,.8,.12,26);return 2.2});
def('quest_done',{...UI,vol:.7,wet:.25},v=>{[0,7,12].forEach((s,i)=>aBell(v,aNote(392,s),i*.11,.8,.32,A_CHIME));aPad(v,[196,293.7,392],0,1.1,.3,2200,{ty:'triangle',a:.3});return 1.3});
def('potion',{...UI,vol:.6,gap:.1,wet:.1},v=>{for(let i=0;i<3;i++){aNz(v,'pink',i*.13,.09,.34,{t:'bandpass',f0:420+i*60,f1:900,q:5});aOsc(v,'sine',230+i*18,360,i*.13,.08,.16)}aNz(v,'pink',.42,.2,.12,{t:'lowpass',f0:900,f1:400});aBell(v,2400,.4,.3,.08,A_GLASS);return .7});
def('nomana',{...UI,vol:.55,gap:.5},v=>{aOsc(v,'triangle',210,120,0,.18,.32);aNz(v,'pink',0,.1,.2,{t:'lowpass',f0:600});return .26});
def('menu_start',{...UI,vol:.7,wet:.3},v=>{aThump(v,0,70,40,.8,.6);aPad(v,[110,164.8,220],0,1.5,.4,1500,{a:.5});aBell(v,880,.2,1.2,.2,A_GLASS);aBell(v,1320,.35,1.2,.14,A_GLASS);return 1.8});
/* -- melee and impacts -- */
def('swing',{vol:.55,gap:.06,wet:.15,pri:2,rand:.08,ref:5},v=>{
 const h=v.o.heavy,d=h?.28:.16;aWhoosh(v,0,d,h?240:520,h?1000:2800,.85,.9);aWhoosh(v,.01,d*.8,h?1100:2600,h?600:1500,.07,.8,'highpass');
 if(h)aThump(v,.08,110,60,.14,.28);return d+.1});
def('spin_tick',{vol:.4,gap:.12,wet:.15,pri:1,ref:5},v=>{aWhoosh(v,0,.18,500,1800,.5,.9);return .26});
def('hit',{vol:.8,gap:.028,wet:.22,pri:3,rand:.1,ref:8},v=>{
 const o=v.o,el=o.el||'phys',cr=o.crit,big=o.big?1.3:1,lo=1-v.cold*.22;
 if(el==='fire'){aThump(v,0,125,44,.2,.75*big);aNz(v,'pink',0,.24,.42,{t:'lowpass',f0:2000,f1:300});aCrackle(v,.02,.22,.3,50);aNz(v,'white',0,.03,.3,{t:'bandpass',f0:2400,q:.8})}
 else if(el==='cold'){aNz(v,'white',0,.02,.6,{t:'highpass',f0:4600});aBell(v,2900,0,.3,.3,A_GLASS);aBell(v,4300,.01,.22,.14,A_GLASS);aThump(v,0,150,62,.11,.5*lo);aNz(v,'white',.02,.05,.2,{t:'bandpass',f0:6200,q:2})}
 else if(el==='light'){aOsc(v,'sawtooth',2000,110,0,.11,.3);aNz(v,'white',0,.08,.5,{t:'bandpass',f0:4800,f1:2200,q:1.4});aCrackle(v,0,.14,.4,70);aThump(v,0,210,72,.09,.4)}
 else if(el==='pois'){aNz(v,'pink',0,.11,.55,{t:'bandpass',f0:950,f1:240,q:3});aOsc(v,'sine',430,150,0,.1,.4);aOsc(v,'sine',640,310,.05,.06,.2)}
 else{aThump(v,0,180,52,.15,.85*lo*big);aOsc(v,'triangle',320,130,0,.07,.3);aNz(v,'white',0,.036,.55,{t:'bandpass',f0:1900+v.cold*1300,f1:1100,q:1.1});aTick(v,0,.32,3000);if(o.metal)aBell(v,1700,0,.2,.12,A_METAL)}
 if(cr){aBell(v,2500,0,.5,.3,A_METAL);aThump(v,0,100,32,.38,.55);aNz(v,'white',0,.05,.35,{t:'highpass',f0:5000})}
 if(o.kill)aThump(v,.02,85,30,.34,.55);
 if(v.cold>.5&&!cr)aBell(v,3900+Math.random()*1100,.005,.2,.05*v.cold,{r:[1,2.3],g:[1,.4]});
 return .55});
def('die_flesh',{vol:.85,wet:.28,pri:3,gap:.04,ref:9},v=>{aThump(v,0,150,32,.4,.7);aNz(v,'pink',0,.3,.45,{t:'lowpass',f0:900,f1:180});aThump(v,.17,78,38,.14,.5);aNz(v,'pink',.17,.1,.3,{t:'lowpass',f0:600});return .7});
def('die_bone',{vol:.8,wet:.32,pri:3,gap:.04,ref:9},v=>{for(let i=0;i<9;i++){const t=i*.035+Math.random()*.03;aNz(v,'white',t,.03,.4,{t:'bandpass',f0:1400+Math.random()*2800,q:6});aOsc(v,'sine',230+Math.random()*260,120,t,.05,.2)}aThump(v,0,130,50,.2,.45);return .5});
def('die_ghost',{vol:.7,wet:.7,pri:3,gap:.05,ref:10},v=>{aOsc(v,'sine',760,170,0,.8,.28,{a:.05});aOsc(v,'sine',770,175,0,.8,.2,{a:.05,det:15});aNz(v,'pink',0,.6,.2,{t:'bandpass',f0:2400,f1:500,q:2},{a:.1});aBell(v,1500,.1,.6,.07,A_GLASS);return 1.1});
def('die_slime',{vol:.8,wet:.25,pri:3,gap:.04,ref:9},v=>{aNz(v,'pink',0,.26,.55,{t:'bandpass',f0:1000,f1:170,q:4});for(let i=0;i<3;i++)aOsc(v,'sine',260+i*60,520+i*90,i*.07,.07,.25);aThump(v,.1,120,55,.12,.4);return .5});
def('die_bat',{vol:.75,wet:.3,pri:3,gap:.04,ref:9},v=>{aOsc(v,'sine',4800,1900,0,.16,.3);aOsc(v,'sine',3600,1500,.05,.14,.18);aThump(v,.1,200,70,.08,.3);aNz(v,'white',.08,.08,.2,{t:'highpass',f0:3000});return .35});
def('die_golem',{vol:.9,wet:.4,pri:3,gap:.05,ref:10},v=>{aThump(v,0,90,28,.7,.9);aNz(v,'brown',0,.6,.8,{t:'lowpass',f0:700,f1:120});for(let i=0;i<6;i++){aNz(v,'white',.05+i*.07+Math.random()*.05,.04,.35,{t:'bandpass',f0:600+Math.random()*1800,q:4});aThump(v,.1+i*.08,140+Math.random()*100,70,.05,.2)}return 1});
def('die_spider',{vol:.8,wet:.3,pri:3,gap:.04,ref:9},v=>{aNz(v,'white',0,.07,.5,{t:'bandpass',f0:3300,q:3});for(let i=0;i<5;i++)aTick(v,i*.04,.25,3600);aNz(v,'pink',.05,.3,.3,{t:'bandpass',f0:3500,f1:900,q:4});aThump(v,.08,120,45,.15,.45);return .5});
def('die_boss',{vol:1,wet:.6,pri:5,gap:.3,ref:30,max:90},v=>{aThump(v,0,70,24,1.8,1);aNz(v,'brown',0,1.6,.9,{t:'lowpass',f0:900,f1:90},{a:.05});aVoice(v,0,1.4,95,40,.8,[300,750],{q:3,breath:.1,vib:6});aBell(v,330,.05,1.4,.18,A_METAL);for(let i=0;i<10;i++)aNz(v,'white',.3+Math.random()*.9,.05,.3,{t:'bandpass',f0:500+Math.random()*3000,q:5});return 2.4});
/* -- player skills -- */
def('cast_fire',{vol:.7,gap:.05,wet:.3,pri:2,ref:6},v=>{aWhoosh(v,0,.34,260,1700,.45,.9);aNz(v,'pink',0,.3,.25,{t:'lowpass',f0:1200,f1:500},{a:.05});aCrackle(v,0,.3,.22,45);aOsc(v,'sawtooth',150,260,0,.3,.07,{a:.12});return .5});
def('ball_explode',{vol:.9,gap:.04,wet:.4,pri:3,ref:10},v=>{const el=v.o.el||'fire';
 if(el==='fire'){aThump(v,0,100,28,.55,.9);aNz(v,'pink',0,.5,.6,{t:'lowpass',f0:2400,f1:180});aCrackle(v,.03,.4,.35,60);aNz(v,'white',0,.04,.4,{t:'highpass',f0:2000})}
 else{aThump(v,0,120,40,.4,.7);aNz(v,'pink',0,.35,.5,{t:'bandpass',f0:1500,f1:300,q:1})}
 return .8});
def('cast_nova',{vol:.8,gap:.06,wet:.45,pri:3,ref:8},v=>{const el=v.o.el||'cold';
 if(el==='cold'){aThump(v,0,70,34,.5,.7);aNz(v,'white',0,.45,.38,{t:'highpass',f0:1500,f1:7500,gl:.4},{a:.1});[0,5,9,14,17].forEach((s,i)=>aBell(v,aNote(1568,s),.03+i*.045,.5,.18,A_GLASS));aOsc(v,'sine',500,2400,0,.35,.15,{a:.1});aCrackle(v,.1,.35,.15,30)}
 else{aThump(v,0,80,34,.5,.8);aNz(v,'pink',0,.45,.5,{t:'lowpass',f0:3000,f1:300})}
 return .85});
def('cast_chain',{vol:.65,gap:.06,wet:.3,pri:2,ref:6},v=>{aOsc(v,'sawtooth',1500,200,0,.12,.4);aNz(v,'white',0,.1,.45,{t:'bandpass',f0:4500,f1:2000,q:1.5});aCrackle(v,0,.16,.35,60);return .3});
def('zap',{vol:.5,gap:.04,wet:.3,pri:1,ref:6},v=>{aOsc(v,'sawtooth',2600,180,0,.07,.45);aNz(v,'white',0,.06,.4,{t:'bandpass',f0:5200,f1:2200,q:1.5});aCrackle(v,0,.08,.3,70);return .2});
def('cast_slam',{vol:.9,gap:.06,wet:.4,pri:3,ref:8},v=>{aWhoosh(v,0,.2,200,800,.14,.8);aThump(v,.1,95,28,.5,1);aNz(v,'brown',.1,.45,.8,{t:'lowpass',f0:600,f1:120});for(let i=0;i<5;i++){aNz(v,'white',.12+Math.random()*.2,.04,.3,{t:'bandpass',f0:500+Math.random()*2200,q:5});aThump(v,.14+i*.05,130+Math.random()*70,60,.05,.16)}return .8});
def('cast_wave',{vol:.8,gap:.08,wet:.35,pri:3,ref:8},v=>{aNz(v,'brown',0,.8,.9,{t:'lowpass',f0:300,f1:800},{a:.12});aOsc(v,'sawtooth',48,70,0,.7,.2,{a:.1});aThump(v,0,90,36,.4,.6);aCrackle(v,.1,.5,.2,24);return 1});
def('cast_leap',{vol:.7,gap:.1,wet:.25,pri:2,ref:6},v=>{aWhoosh(v,0,.3,300,2200,.3,1);aThump(v,0,200,120,.1,.3);return .45});
def('land',{vol:.9,gap:.1,wet:.4,pri:3,ref:8},v=>{aThump(v,0,100,30,.4,.95);aNz(v,'brown',0,.3,.7,{t:'lowpass',f0:500,f1:140});aNz(v,'white',0,.05,.3,{t:'bandpass',f0:1200,q:3});return .6});
def('cast_bow',{vol:.65,gap:.04,wet:.18,pri:2,ref:6},v=>{aNz(v,'white',0,.015,.4,{t:'bandpass',f0:2200,q:1.5});aOsc(v,'triangle',260,150,0,.13,.35);aOsc(v,'sine',520,300,0,.07,.18);aWhoosh(v,.02,.2,2300,900,.18,1.4);return .3});
def('arrow_land',{vol:.35,gap:.04,wet:.2,pri:1,ref:5},v=>{aThump(v,0,260,150,.05,.7);aNz(v,'white',0,.02,.5,{t:'bandpass',f0:2000,q:2});return .1});
def('cast_summon',{vol:.75,gap:.1,wet:.5,pri:3,ref:8},v=>{aPad(v,[aNote(110,v.o.dark?0:3),aNote(110,7),aNote(110,12)],0,1.1,.7,1800,{a:.5});aNz(v,'pink',0,.7,.25,{t:'bandpass',f0:300,f1:2200,q:1.5},{a:.3});aBell(v,aNote(440,v.o.dark?0:3),.5,.8,.2,A_GLASS);aThump(v,.5,70,40,.4,.5);return 1.3});
def('cast_cry',{vol:.85,gap:.2,wet:.5,pri:4,ref:12},v=>{aVoice(v,0,.8,116,98,.8,[500,1100],{q:4,vib:5.5,breath:.12,a:.08});aVoice(v,0,.8,174,147,.4,[700,1500],{q:4,vib:5.5,a:.08});aThump(v,0,80,50,.4,.45);aNz(v,'pink',.05,.5,.2,{t:'bandpass',f0:900,q:1});return 1});
def('cast_totem',{vol:.8,gap:.1,wet:.35,pri:3,ref:8},v=>{aThump(v,0,220,90,.1,.8);aOsc(v,'triangle',420,260,0,.12,.4);aNz(v,'pink',0,.08,.3,{t:'bandpass',f0:900,q:2});aBell(v,880,.1,.6,.25,A_CHIME);aBell(v,1320,.16,.6,.18,A_CHIME);return .9});
def('meteor_fall',{vol:.8,gap:.2,wet:.5,pri:3,ref:14,max:70},v=>{const d=v.o.d||.8;aOsc(v,'sine',2400,200,0,d,.22,{a:d*.5,gl:d});aNz(v,'pink',0,d,.5,{t:'bandpass',f0:3000,f1:250,q:1.4,gl:d},{a:d*.6});aNz(v,'brown',0,d,.3,{t:'lowpass',f0:200,f1:500},{a:d*.8});return d+.1});
def('meteor_hit',{vol:1,gap:.08,wet:.6,pri:4,ref:16,max:80},v=>{aThump(v,0,85,22,.9,1);aNz(v,'brown',0,.8,.9,{t:'lowpass',f0:1500,f1:90});aNz(v,'pink',0,.45,.5,{t:'lowpass',f0:3500,f1:300});aCrackle(v,.05,.7,.3,50);for(let i=0;i<6;i++)aNz(v,'white',.15+Math.random()*.4,.05,.25,{t:'bandpass',f0:400+Math.random()*2500,q:5});return 1.2});
def('cast_cloud',{vol:.6,gap:.1,wet:.35,pri:2,ref:6},v=>{aNz(v,'white',0,.5,.36,{t:'highpass',f0:2200,f1:900},{a:.1});for(let i=0;i<4;i++)aOsc(v,'sine',280+Math.random()*200,560+Math.random()*300,.05+i*.08,.07,.2);aThump(v,0,130,70,.12,.25);return .7});
def('cloud_tick',{vol:.2,gap:.35,wet:.2,pri:1,ref:5},v=>{aOsc(v,'sine',300+Math.random()*200,640,0,.06,.5);aNz(v,'pink',0,.1,.6,{t:'bandpass',f0:1500,q:3});return .2});
def('cast_orbit',{vol:.7,gap:.15,wet:.4,pri:2,ref:6},v=>{for(let i=0;i<4;i++)aBell(v,aNote(1760,[0,5,9,14][i]),i*.03,.5,.12,A_METAL);aWhoosh(v,0,.5,800,2800,.1,2);aOsc(v,'sine',220,330,0,.5,.12,{a:.2});return .8});
def('cast_detonate',{vol:.9,gap:.08,wet:.45,pri:3,ref:10},v=>{aThump(v,0,100,30,.55,.9);aNz(v,'pink',0,.4,.55,{t:'lowpass',f0:2500,f1:200});aCrackle(v,0,.4,.3,60);aVoice(v,0,.5,150,70,.25,[400,800],{q:3,breath:.08});return .8});
/* "Cast on ..." gems firing: an ethereal two-note blip tinted by the ailment that set it off */
def('cot',{vol:.55,gap:.08,wet:.45,pri:2,ref:6},v=>{
 const k=v.o.k,f={chill:1760,ignite:1318.5,shock:1975.5,poison:1174.7,bleed:987.8}[k]||1500;
 aBell(v,f,0,.4,.22,A_GLASS);aBell(v,f*1.5,.055,.5,.2,A_GLASS);aWhoosh(v,0,.22,600,3800,.06,1.6);
 if(k==='ignite')aCrackle(v,0,.2,.2,40);else if(k==='shock')aOsc(v,'sawtooth',2400,300,0,.07,.16);else if(k==='poison')aOsc(v,'sine',500,1000,0,.07,.18);else if(k==='bleed')aNz(v,'pink',0,.1,.22,{t:'bandpass',f0:800,f1:300,q:3});else aNz(v,'white',0,.08,.2,{t:'highpass',f0:6000});
 return .7});
def('ail',{vol:.4,gap:.18,wet:.3,pri:1,ref:6,rand:.08},v=>{const k=v.o.k;
 if(k==='ignite'){aWhoosh(v,0,.22,400,1800,.2,.9);aCrackle(v,0,.25,.3,45)}
 else if(k==='chill'){for(let i=0;i<4;i++)aBell(v,aNote(2400,[0,3,7,10][i]),i*.035,.18,.12,A_GLASS);aNz(v,'white',0,.1,.15,{t:'highpass',f0:6500})}
 else if(k==='shock'){aOsc(v,'sawtooth',1800,200,0,.07,.2);aCrackle(v,0,.12,.3,60)}
 else if(k==='poison'){aNz(v,'pink',0,.12,.4,{t:'bandpass',f0:800,f1:300,q:4});aOsc(v,'sine',400,800,.02,.06,.2)}
 else{aNz(v,'pink',0,.1,.4,{t:'bandpass',f0:900,f1:350,q:2.5});aNz(v,'white',0,.015,.3,{t:'highpass',f0:3500})}
 return .35});
/* -- being hit, enemies -- */
def('hurt',{...UI,wet:.2,vol:.85,gap:.08},v=>{const k=v.o.k||1;aThump(v,0,130,46,.18,.8*k);aNz(v,'pink',0,.12,.5*k,{t:'lowpass',f0:900,f1:300});aVoice(v,.01,.16,170,115,.22*k,[650,1150],{q:4,breath:.05});return .3});
def('block',{...UI,wet:.25,vol:.8,gap:.08},v=>{aBell(v,880,0,.45,.3,A_METAL);aNz(v,'white',0,.025,.4,{t:'highpass',f0:3000});aThump(v,0,200,100,.07,.4);return .55});
def('dodge',{...UI,wet:.15,vol:.5,gap:.1},v=>{aWhoosh(v,0,.2,1800,5200,.35,1);return .3});
def('dash',{...UI,wet:.2,vol:.65,gap:.1},v=>{aWhoosh(v,0,.26,500,3600,.3,.9);aThump(v,0,160,80,.08,.2);return .36});
def('player_die',{...UI,wet:.7,vol:.95,gap:.5},v=>{aOsc(v,'sawtooth',230,48,0,1.8,.35,{a:.05});aNz(v,'pink',0,1.4,.3,{t:'lowpass',f0:2200,f1:140},{a:.05});aThump(v,0,90,28,.9,.9);aBell(v,2800,0,.7,.2,A_GLASS);aThump(v,.5,60,38,.3,.5);aThump(v,.82,55,36,.3,.4);return 2.2});
def('heart',{...UI,wet:.1,vol:.55,gap:.2},v=>{aThump(v,0,66,40,.16,.8);aThump(v,.17,58,36,.2,.6);return .45});
def('enemy_swing',{vol:.45,gap:.08,wet:.2,pri:1,ref:6},v=>{aWhoosh(v,0,.2,320,1500,.6,.9);return .3});
def('eshot',{vol:.45,gap:.07,wet:.25,pri:1,ref:6},v=>{const el=v.o.el||'phys';aNz(v,'pink',0,.18,1.3,{t:'bandpass',f0:1400,f1:500,q:2});aOsc(v,'triangle',560,300,0,.14,.3);
 if(el==='fire')aCrackle(v,0,.2,.25,40);else if(el==='cold')aBell(v,3200,0,.2,.1,A_GLASS);else if(el==='light')aOsc(v,'sawtooth',1800,300,0,.08,.14);else if(el==='pois')aOsc(v,'sine',400,800,0,.07,.2);return .3});
def('tele_warn',{vol:.4,gap:.14,wet:.4,pri:1,ref:9},v=>{aOsc(v,'sine',230,480,0,.6,.2,{a:.25,gl:.6});aOsc(v,'sine',236,492,0,.6,.16,{a:.25,gl:.6});aOsc(v,'triangle',115,240,0,.6,.1,{a:.3,gl:.6});return .75});
def('tele_hit',{vol:.7,gap:.07,wet:.4,pri:2,ref:9},v=>{aThump(v,0,105,36,.28,.7);aNz(v,'brown',0,.28,.5,{t:'lowpass',f0:700,f1:150});aNz(v,'white',0,.03,.25,{t:'highpass',f0:2000});return .45});
def('alert',{vol:.7,gap:.35,wet:.4,pri:2,ref:10,max:50},v=>{const s=v.o.shape;
 if(s==='bat'){aOsc(v,'sine',3200,5200,0,.07,.2);aOsc(v,'sine',3500,5600,.1,.07,.2);aOsc(v,'sine',3100,5000,.2,.08,.2)}
 else if(s==='slime'||s==='worm'||s==='plant'){for(let i=0;i<3;i++)aOsc(v,'sine',230+i*50,520+i*80,i*.07,.08,.32);aNz(v,'pink',0,.22,.3,{t:'bandpass',f0:700,f1:300,q:4})}
 else if(s==='ghost'){aOsc(v,'sine',420,760,0,.6,.22,{a:.15,gl:.4});aOsc(v,'sine',430,780,0,.6,.16,{a:.15,gl:.4,det:12});aNz(v,'pink',0,.5,.12,{t:'bandpass',f0:1500,f1:900,q:3},{a:.15})}
 else if(s==='golem'){aVoice(v,0,.4,70,48,.8,[180,420],{q:3,breath:.06});aThump(v,.05,70,40,.3,.6)}
 else if(s==='spider'||s==='beetle'){aNz(v,'white',0,.35,.4,{t:'highpass',f0:3500},{a:.05});for(let i=0;i<5;i++)aTick(v,i*.045,.3,3000)}
 else if(s==='beast'){aVoice(v,0,.4,130,70,.8,[450,1000],{q:3,breath:.1,vib:12})}
 else{aVoice(v,0,.24,200,120,.7,[620,1350],{q:4,breath:.08});aVoice(v,.1,.2,170,110,.5,[600,1250],{q:4})}
 return .7});
def('boss_roar',{vol:1,gap:.5,wet:.65,pri:5,ref:40,max:120},v=>{aVoice(v,0,1.8,92,44,.95,[260,620,1100],{q:3,breath:.14,vib:7,a:.15});aVoice(v,0,1.8,138,66,.4,[480,1000],{q:3,vib:7,a:.15});aThump(v,.1,60,26,1.4,.95);aNz(v,'brown',0,1.7,.6,{t:'lowpass',f0:500,f1:120},{a:.2});aBell(v,110,.1,2.2,.14,A_METAL);return 2.6});
def('boss_cast',{vol:.9,gap:.2,wet:.55,pri:4,ref:20,max:90},v=>{const id=v.o.id;
 if(id==='charge'||id==='slam'){aVoice(v,0,.6,100,60,.7,[300,700],{q:3,breath:.1});aThump(v,0,70,30,.5,.7)}
 else if(id==='ring'||id==='spiral'||id==='nova'){aPad(v,[aNote(110,0),aNote(110,6),aNote(110,12)],0,1,.7,2500,{a:.5});aBell(v,880,.4,.8,.2,A_GLASS);aWhoosh(v,0,.8,400,3500,.1,1)}
 else if(id==='summon'){aPad(v,[aNote(82.4,0),aNote(82.4,3),aNote(82.4,7)],0,1.2,.8,1600,{a:.5});aThump(v,.6,60,34,.5,.6);aNz(v,'pink',0,.9,.3,{t:'bandpass',f0:250,f1:1800,q:2},{a:.4})}
 else if(id==='meteors'){aNz(v,'brown',0,1.6,.7,{t:'lowpass',f0:250,f1:600},{a:.4});aOsc(v,'sawtooth',55,80,0,1.4,.2,{a:.4})}
 else if(id==='beam'){aOsc(v,'sawtooth',110,330,0,1.2,.2,{a:.8,gl:1.2});aOsc(v,'sine',880,1760,0,1.2,.2,{a:.8,gl:1.2});aNz(v,'white',0,1.2,.2,{t:'highpass',f0:1500,f1:6000},{a:.8})}
 else if(id==='blink'){aWhoosh(v,0,.4,3000,500,.2,1);aBell(v,1760,.05,.5,.15,A_GLASS)}
 else{aVoice(v,0,.6,100,60,.6,[300,800],{q:3,breath:.08});aThump(v,0,70,32,.4,.5)}
 return 1.8});
/* -- loot -- */
def('gold_drop',{vol:.6,gap:.05,wet:.3,pri:1,ref:7,rand:.1},v=>{aCoin(v,0,.34,3000+(v.o.big?-500:0));aThump(v,0,300,200,.03,.12);return .25});
def('gold_pickup',{...UI,vol:.6,gap:.035,wet:.15},v=>{const c=Math.min(v.o.combo||0,9);v.p*=Math.pow(2,c*.9/12);aCoin(v,0,.32,3400);aCoin(v,.05,.28,4300);aNz(v,'white',.02,.1,.07,{t:'highpass',f0:7000});return .35});
def('loot_drop',{vol:.8,gap:.05,wet:.4,pri:3,ref:12,max:70,rand:.03},v=>{const r=v.o.r||0;
 aThump(v,0,190,80,.07,.35);aNz(v,'pink',0,.05,.22,{t:'lowpass',f0:1500});aBell(v,2400+r*220,.005,.14+r*.03,.18,A_METAL);
 if(r>=2){aBell(v,880,.1,.7,.22,A_CHIME);aBell(v,1318.5,.2,.8,.2,A_CHIME)}
 if(r>=3){aBell(v,1760,.3,.9,.18,A_CHIME);aWhoosh(v,.1,.5,2000,8000,.04,1.5);aPad(v,[220,329.6],0,.9,.3,2500,{ty:'triangle',a:.3})}
 if(r>=4){[0,4,7,12,16].forEach((s,i)=>aBell(v,aNote(523.25,s),.1+i*.09,1.1,.24,A_CHIME));aThump(v,0,70,40,.7,.6);aCrackle(v,.3,1,.14,40);aPad(v,[196,293.7,392],0,1.4,.5,3000,{a:.4})}
 if(r>=5){aBell(v,98,0,3.4,.55,{r:[1,1.5,2,2.76,4.1],g:[1,.6,.5,.4,.25]});aPad(v,[aNote(98,0),aNote(98,3),aNote(98,7),aNote(98,10)],0,2.4,.9,1800,{a:.5});aThump(v,0,60,24,1.2,.9);aWhoosh(v,0,1.4,300,9000,.07,1.2);aCrackle(v,.6,1.6,.16,60);[0,7,12,19,24].forEach((s,i)=>aBell(v,aNote(784,s),.5+i*.13,1.4,.16,A_GLASS))}
 return r>=5?3.6:r>=4?2:r>=3?1.2:r>=2?1:.5});
def('pickup_item',{...UI,vol:.55,gap:.04,wet:.15},v=>{aNz(v,'pink',0,.07,.3,{t:'bandpass',f0:1700,f1:800,q:1});aTick(v,0,.2,2600);aBell(v,2100+(v.o.r||0)*260,.02,.3,.14,A_GLASS);return .4});
def('pickup_gem',{...UI,vol:.6,gap:.05,wet:.3},v=>{[0,4,9].forEach((s,i)=>aBell(v,aNote(1318.5,s),i*.06,.5,.22,A_GLASS));return .8});
def('pickup_pack',{...UI,vol:.6,gap:.1,wet:.2},v=>{aNz(v,'pink',0,.15,.4,{t:'bandpass',f0:900,f1:500,q:1});aThump(v,.05,150,90,.1,.4);aBell(v,1568,.1,.4,.2,A_CHIME);aBell(v,2093,.18,.5,.2,A_CHIME);return .7});
/* -- the world -- */
def('chest_open',{vol:.85,gap:.1,wet:.4,pri:3,ref:9},v=>{
 aVoice(v,0,.5,66,118,.55,[320,780],{q:6,vib:11,a:.08,ty:'sawtooth'});aNz(v,'pink',0,.5,.15,{t:'bandpass',f0:600,f1:1300,q:5},{a:.1});
 aTick(v,.48,.4,1800);aThump(v,.5,115,58,.12,.6);aNz(v,'pink',.5,.1,.35,{t:'lowpass',f0:1200});
 if(v.o.gold){for(let i=0;i<7;i++)aCoin(v,.6+i*.045+Math.random()*.03,.28,2800+i*180)}
 aBell(v,2637,.62,1,.2,A_CHIME);aBell(v,3951,.7,1.1,.14,A_GLASS);aBell(v,3136,.8,1,.12,A_GLASS);aCrackle(v,.62,.8,.1,30);return 1.9});
def('door_open',{vol:1,gap:.3,wet:.6,pri:4,ref:16,max:80},v=>{aNz(v,'brown',0,1.5,.9,{t:'lowpass',f0:180,f1:520},{a:.2});aOsc(v,'sawtooth',40,58,0,1.4,.22,{a:.3});for(let i=0;i<14;i++)aNz(v,'white',Math.random()*1.3,.04,.2,{t:'bandpass',f0:300+Math.random()*1200,q:6});aThump(v,1.3,70,30,.5,.9);aNz(v,'brown',1.3,.5,.6,{t:'lowpass',f0:400,f1:120});return 2.2});
def('stairs',{...UI,wet:.6,vol:.8,gap:.4},v=>{for(let i=0;i<5;i++){aThump(v,i*.12,150-i*8,80,.05,.4-i*.04);aNz(v,'pink',i*.12,.05,.25-i*.03,{t:'lowpass',f0:1300})}aWhoosh(v,.1,.8,900,200,.12,.7,'lowpass');aThump(v,.7,70,30,.5,.6);aOsc(v,'sine',110,80,.3,.8,.15,{a:.3});return 1.5});
def('bonfire_rest',{vol:.8,gap:.4,wet:.4,pri:3,ref:12},v=>{aWhoosh(v,0,.5,300,1800,.18,.8);aCrackle(v,0,1,.3,50);aPad(v,[220,277.2,329.6],0,1.6,.7,2400,{ty:'triangle',a:.4});aBell(v,1760,.4,1,.14,A_GLASS);aBell(v,2217,.55,1,.1,A_GLASS);return 2});
def('shrine',{vol:.8,gap:.3,wet:.6,pri:3,ref:12},v=>{aPad(v,[aNote(146.8,0),aNote(146.8,7),aNote(146.8,12)],0,1.5,.8,2600,{ty:'triangle',a:.35});aBell(v,880,.2,1.4,.25,A_GLASS);aBell(v,1320,.35,1.4,.2,A_GLASS);aWhoosh(v,0,.9,500,5000,.06,1.5);aThump(v,0,80,50,.5,.4);return 1.9});
def('spring',{vol:.7,gap:.3,wet:.5,pri:3,ref:10},v=>{aNz(v,'pink',0,.5,.45,{t:'bandpass',f0:900,f1:1500,q:.7},{a:.08});for(let i=0;i<6;i++)aOsc(v,'sine',500+Math.random()*700,1200+Math.random()*900,i*.07,.06,.2);aBell(v,1760,.3,.9,.16,A_GLASS);aBell(v,2349,.4,.9,.12,A_GLASS);return 1.3});
def('rescue',{vol:.8,gap:.3,wet:.45,pri:3,ref:10},v=>{aVoice(v,0,.4,90,140,.4,[350,800],{q:6,vib:9});aTick(v,.4,.4,1800);aThump(v,.42,200,110,.1,.5);[0,4,7,12].forEach((s,i)=>aBell(v,aNote(523.25,s),.55+i*.1,.8,.22,A_CHIME));return 1.6});
def('gather',{vol:.8,gap:.1,wet:.3,pri:2,ref:8},v=>{const r=v.o.res;
 if(r==='wood'){for(let i=0;i<2;i++){aThump(v,i*.14,300,150,.06,.6);aOsc(v,'triangle',560,280,i*.14,.08,.3);aNz(v,'white',i*.14,.03,.35,{t:'bandpass',f0:1300,q:2})}aNz(v,'pink',.3,.16,.15,{t:'highpass',f0:2500},{a:.05})}
 else if(r==='stone'||r==='bone'){for(let i=0;i<3;i++){aBell(v,r==='bone'?900:1500+i*120,i*.12,.18,.25,A_METAL);aNz(v,'white',i*.12,.03,.4,{t:'bandpass',f0:2000,q:3});aThump(v,i*.12,180,100,.05,.3)}}
 else if(r==='ore'){for(let i=0;i<2;i++){aBell(v,1300,i*.14,.5,.3,A_METAL);aTick(v,i*.14,.4,3500)}aCrackle(v,.2,.2,.2,30)}
 else if(r==='crystal'){[0,3,7,10].forEach((s,i)=>aBell(v,aNote(2000,s),i*.06,.5,.22,A_GLASS));aTick(v,0,.35,4000)}
 else{aNz(v,'pink',0,.3,.45,{t:'bandpass',f0:2600,f1:1400,q:1.2},{a:.08});aOsc(v,'sine',500,900,.22,.06,.2)}
 return .8});
def('portal',{vol:.85,gap:.5,wet:.6,pri:4,ref:14},v=>{aOsc(v,'sawtooth',70,420,0,1.3,.3,{a:.6,gl:1.3});aNz(v,'pink',0,1.3,.4,{t:'bandpass',f0:200,f1:5000,q:2,gl:1.3},{a:.7});aBell(v,1320,.6,.9,.2,A_GLASS);aBell(v,1760,.8,1,.18,A_GLASS);aThump(v,1,90,40,.4,.5);return 2});
def('ignite_obj',{vol:.7,gap:.1,wet:.4,pri:2,ref:8},v=>{aWhoosh(v,0,.4,300,2200,.25,.9);aCrackle(v,0,.5,.25,50);aBell(v,1568,.1,.7,.18,A_CHIME);return .9});
def('puzzle_done',{vol:.9,gap:.3,wet:.5,pri:4,ref:14},v=>{[0,4,7,12].forEach((s,i)=>aBell(v,aNote(392,s),i*.11,1,.3,A_CHIME));aNz(v,'brown',.2,1,.5,{t:'lowpass',f0:200,f1:420},{a:.2});aThump(v,.7,70,30,.5,.6);return 1.7});
def('trap',{vol:.8,gap:.15,wet:.3,pri:2,ref:8},v=>{aNz(v,'white',0,.05,.5,{t:'highpass',f0:2200});aBell(v,900,0,.2,.3,A_METAL);aThump(v,0,150,70,.1,.5);return .3});
/* -- village -- */
def('build_place',{...UI,wet:.2,vol:.85,gap:.2},v=>{for(let i=0;i<3;i++){const t=i*.17;aThump(v,t,210,100,.07,.7);aNz(v,'white',t,.03,.4,{t:'bandpass',f0:1500,q:2});aOsc(v,'triangle',470,300,t,.06,.2)}aNz(v,'brown',.5,.5,.35,{t:'lowpass',f0:500},{a:.1});aBell(v,1318.5,.55,.7,.2,A_CHIME);aBell(v,1760,.62,.7,.16,A_CHIME);return 1.4});
def('build_move',{...UI,wet:.1,vol:.55,gap:.05},v=>{aThump(v,0,190,110,.06,.45);aNz(v,'pink',0,.07,.25,{t:'lowpass',f0:1400});return .15});
def('build_tick',{...UI,wet:0,vol:.35,gap:.04},v=>{aOsc(v,'triangle',1100,900,0,.04,.3);return .08});
def('upgrade',{...UI,wet:.3,vol:.85,gap:.2},v=>{aBell(v,420,0,.6,.5,A_METAL);aTick(v,0,.4,2500);aThump(v,0,140,70,.12,.5);[0,7,12].forEach((s,i)=>aBell(v,aNote(659,s),.2+i*.09,.8,.24,A_CHIME));return 1.3});
def('hire',{...UI,wet:.2,vol:.7,gap:.2},v=>{aCoin(v,0,.3,2800);aCoin(v,.06,.26,3300);[0,5,9].forEach((s,i)=>aBell(v,aNote(587,s),.15+i*.08,.6,.22,A_CHIME));return .9});
def('harvest',{vol:.6,gap:.1,wet:.2,pri:1,ref:6},v=>{aNz(v,'pink',0,.2,.4,{t:'bandpass',f0:2400,f1:1200,q:1.2},{a:.04});aOsc(v,'sine',500,900,.12,.05,.2);return .3});
def('anvil',{vol:.8,gap:.3,wet:.4,pri:1,ref:10,max:50},v=>{aBell(v,1250,0,.6,.35,A_METAL);aTick(v,0,.45,3500);aThump(v,0,170,90,.07,.4);aBell(v,1900,.01,.3,.15,A_METAL);return .7});
/* -- steps -- */
def('step',{vol:.5,gap:.18,wet:.35,pri:1,ref:5,rand:.18},v=>{const s=v.o.s||'stone',c=v.cold;
 if(s==='snow'){aNz(v,'white',0,.11,.5,{t:'bandpass',f0:3200,f1:2000,q:1.1},{a:.015});aNz(v,'pink',0,.07,.3,{t:'lowpass',f0:800});aTick(v,.03,.14,5000)}
 else if(s==='grass'){aNz(v,'pink',0,.1,.4,{t:'bandpass',f0:1700,f1:900,q:.9},{a:.02});aThump(v,0,130,80,.05,.22)}
 else if(s==='wood'){aThump(v,0,190,110,.06,.5);aOsc(v,'triangle',420,260,0,.05,.18);aNz(v,'pink',0,.05,.3,{t:'bandpass',f0:1200,q:1})}
 else{aThump(v,0,125-c*10,70,.06,.5);aNz(v,'pink',0,.05,.4,{t:'bandpass',f0:900+c*500,f1:500,q:1.2});aNz(v,'white',0,.025,.18+c*.12,{t:'highpass',f0:3200});}
 return .3});
/* -- ambience one-shots -- */
def('drip',{bus:'amb',vol:.5,wet:1.2,gap:.2,pri:1,ref:6,max:60,rand:.2},v=>{const f=1500+Math.random()*1800;aOsc(v,'sine',f*1.3,f*.8,0,.05,.4);aBell(v,f,.004,.35,.1,A_GLASS);return .5});
def('chime_far',{bus:'amb',vol:.25,wet:1.4,gap:2,pri:1,ref:10,max:80,rand:0},v=>{const n=[0,3,7,10,12,15][v.o.n|0];aBell(v,aNote(880,n),0,2.4,.2,A_GLASS);aBell(v,aNote(880,n)*1.5,.05,2,.06,A_GLASS);return 2.7});
def('creak_far',{bus:'amb',vol:.4,wet:1.1,gap:3,pri:1,ref:10,max:80},v=>{aVoice(v,0,1.4,52,80,.4,[220,560],{q:7,vib:7,a:.4});aNz(v,'brown',0,1.2,.2,{t:'bandpass',f0:300,f1:700,q:3},{a:.4});return 1.8});
def('clink_far',{bus:'amb',vol:.45,wet:1.2,gap:2,pri:1,ref:10,max:80},v=>{aBell(v,aRnd(900,1500),0,.7,.2,A_METAL);aTick(v,0,.15,3500);return 1});
def('bird',{bus:'amb',vol:.4,wet:.35,gap:.3,pri:1,ref:10,max:60,rand:.12},v=>{const f=aRnd(2400,3800),n=2+(Math.random()*3|0);for(let i=0;i<n;i++)aOsc(v,'sine',f*aRnd(.9,1.1),f*aRnd(1.1,1.45),i*.09,.07,.25,{a:.008});return n*.1+.1});

/* ---------- the engine ---------- */
class AudioEngine{
 constructor(ctx,live,opts){
  this.ctx=ctx;this.live=live;const c=ctx;this.voices=[];this.last={};this.lx=0;this.ly=0;this.cold=0;this.emit={};this.t=0;
  this.nb={white:aNoiseBuf(c,'white'),pink:aNoiseBuf(c,'pink'),brown:aNoiseBuf(c,'brown')};this.fireBuf=aFireBuf(c);this._cv={};
  const g=()=>c.createGain();
  // buses
  this.sfx=g();this.amb=g();this.ui=g();this.tint=g();this.pre=g();
  this.low=c.createBiquadFilter();this.low.type='lowshelf';this.low.frequency.value=190;
  this.high=c.createBiquadFilter();this.high.type='highshelf';this.high.frequency.value=4300;
  this.muff=c.createBiquadFilter();this.muff.type='lowpass';this.muff.frequency.value=20000;this.muff.Q.value=.4;
  this.comp=c.createDynamicsCompressor();const k=this.comp;k.threshold.value=-15;k.knee.value=14;k.ratio.value=4.5;k.attack.value=.003;k.release.value=.2;
  this.clip=c.createWaveShaper();this.clip.curve=this.curve(1.15);
  this.master=g();this.master.gain.value=AUOPT.master*1.12;
  this.sfx.connect(this.tint);this.amb.connect(this.tint);this.tint.connect(this.low);this.low.connect(this.high);this.high.connect(this.pre);
  this.ui.connect(this.pre);this.pre.connect(this.muff);this.muff.connect(this.comp);this.comp.connect(this.clip);this.clip.connect(this.master);this.master.connect(c.destination);
  // reverb: one bus, a short room and a long dark cavern
  this.rvIn=g();this.rvS=g();this.rvL=g();this.rvS.gain.value=.3;this.rvL.gain.value=.3;
  const cs=c.createConvolver(),cl=c.createConvolver();cs.buffer=aIR(c,.85,{bright:.9,early:.05,scale:[1,.75,.5]});cl.buffer=aIR(c,3.6,{bright:.55,early:.09});
  const pd=c.createDelay(.2);pd.delayTime.value=.026;
  this.rvIn.connect(cs);cs.connect(this.rvS);this.rvS.connect(this.tint);this.rvIn.connect(pd);pd.connect(cl);cl.connect(this.rvL);this.rvL.connect(this.tint);
  this.setBusVolumes();
  this.buildAmbience();
  if(live||(opts&&opts.music))this.musInit();   // offline sound tests leave the music out
 }
 curve(k){return this._cv[k]||(this._cv[k]=aCurve(k))}
 setBusVolumes(){const T=this.ctx.currentTime;this.sfx.gain.setTargetAtTime(AUOPT.sfx,T,.05);this.amb.gain.setTargetAtTime(AUOPT.amb,T,.05);this.ui.gain.setTargetAtTime(AUOPT.sfx,T,.05);this.master.gain.setTargetAtTime(AUOPT.master*1.12,T,.05);if(this.mus)this.musVol()}
 setListener(x,y){this.lx=x;this.ly=y}
 /* environment: how wet, how cold, how loud the ambience beds are */
 setEnv(e,now){
  const T=this.ctx.currentTime,tc=now?.001:.9,cold=e.cold;this.cold=cold;this.env=e;
  this.rvS.gain.setTargetAtTime(e.rvS,T,tc);this.rvL.gain.setTargetAtTime(e.rvL,T,tc);
  this.high.gain.setTargetAtTime(cold<0?cold*5:cold*5.5,T,tc);this.low.gain.setTargetAtTime(cold<0?-cold*7:-cold*3.6,T,tc);
  const a=this.A;if(a)for(const k in a.g)a.g[k].gain.setTargetAtTime((e.amb[k]||0),T,now?.001:1.4);
 }
 setMuffle(on){const T=this.ctx.currentTime;this.muff.frequency.setTargetAtTime(on?2400:20000,T,.12);if(this.mmuff)this.mmuff.frequency.setTargetAtTime(on?5200:20000,T,.2)}
 /* play a one-shot. o: {x,y} world position (omit for a centred sound), vol, pitch, wet, at (seconds), ...recipe options */
 play(name,o){
  const S=SND[name];if(!S)return null;o=o||{};const c=this.ctx,T0=o.at!=null?o.at:c.currentTime,t=T0+.004;
  const lg=this.last[name];if(lg!=null&&Math.abs(t-lg)<S.gap)return null;
  let d=0,dx=0,dz=0;const pos=o.x!=null&&S.bus!=='ui';
  if(pos){dx=o.x-this.lx;dz=o.y-this.ly;d=Math.hypot(dx,dz);if(d>S.max)return null}
  const vs=this.voices;for(let i=vs.length-1;i>=0;i--)if(vs[i].end<t)vs.splice(i,1);
  if(vs.length>=34){let lo=9,li=-1;for(let i=0;i<vs.length;i++)if(vs[i].pri<lo){lo=vs[i].pri;li=i}if(S.pri<=lo)return null;if(li>=0){try{vs[li].g.gain.setTargetAtTime(0,c.currentTime,.02)}catch(e){}vs.splice(li,1)}}
  this.last[name]=t;
  const ref=o.ref||S.ref,att=pos?ref/(ref+.8*Math.max(0,d-ref)):1,vol=(o.vol==null?1:o.vol)*S.vol*(S.bus==='amb'?1:1);
  const g=c.createGain();g.gain.value=vol*att;let node=g,lp=null,pn=null,sd=null;
  const bus=this[S.bus]||this.sfx;
  if(pos){
   lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=aClamp(19000/(1+d/9),1100,19000);lp.Q.value=.3;g.connect(lp);node=lp;
   pn=c.createPanner();pn.panningModel=AUOPT.hrtf?'HRTF':'equalpower';pn.distanceModel='linear';pn.refDistance=1;pn.maxDistance=1e5;pn.rolloffFactor=0;
   const px=dx,pz=dz*.5;if(pn.positionX){pn.positionX.value=px;pn.positionY.value=0;pn.positionZ.value=pz}else pn.setPosition(px,0,pz);
   node.connect(pn);pn.connect(bus);node=pn;
  }else g.connect(bus);
  const wet=(o.wet!=null?o.wet:S.wet)*(1+d/16);
  if(wet>0){sd=c.createGain();sd.gain.value=wet*.5;node.connect(sd);sd.connect(this.rvIn)}
  const p=(o.pitch||1)*(1+(Math.random()*2-1)*S.rand);
  const v={c,e:this,d:g,t,p,o,cold:this.cold,vol};
  let len=.5;try{len=S.fn(v)||.5}catch(e){console.warn('sound '+name,e);return null}
  const end=t+len+.15;vs.push({end,pri:S.pri,g});
  if(this.live){setTimeout(()=>{try{g.disconnect();if(lp)lp.disconnect();if(pn)pn.disconnect();if(sd)sd.disconnect()}catch(e){}},(len+1.2+(S.wet>.5?2.5:.8))*1000)}
  return v;
 }
 /* ---- ambience beds and random events ---- */
 buildAmbience(){
  const c=this.ctx,g=()=>c.createGain(),A={g:{},n:[]};this.A=A;
  const lfo=(f,depth,target)=>{const o=c.createOscillator(),d=g();o.frequency.value=f;d.gain.value=depth;o.connect(d);d.connect(target);o.start();A.n.push(o);return o};
  const bed=(key,vol)=>{const o=g();o.gain.value=0;o.connect(this.amb);A.g[key]=o;return o};
  const noise=(col)=>{const s=c.createBufferSource();s.buffer=this.nb[col];s.loop=true;s.start(0,Math.random()*2);A.n.push(s);return s};
  // wind: two bands panned apart, each slowly breathing
  const wind=bed('wind');
  for(const [pan,f,rate] of [[-.6,330,.057],[.6,520,.083]]){
   const s=noise('pink'),b=c.createBiquadFilter(),pp=c.createStereoPanner(),amp=g();b.type='bandpass';b.frequency.value=f;b.Q.value=.9;pp.pan.value=pan;amp.gain.value=.5;
   lfo(rate,f*.55,b.frequency);lfo(rate*1.7,.28,amp.gain);s.connect(b);b.connect(amp);amp.connect(pp);pp.connect(wind)}
  // a low cold drone with a slow beat, and a faint glassy shimmer that sits in the reverb
  const drone=bed('drone');
  for(const [f,gn] of [[55,.09],[55.4,.09],[82.6,.03],[110.9,.018]]){const o=c.createOscillator(),q=g();o.type='sine';o.frequency.value=f;q.gain.value=gn;o.connect(q);q.connect(drone);o.start();A.n.push(o)}
  // cold air: a faint airy hiss that slowly breathes and drifts in the reverb. It is noise only, never a held tone,
  // so it cannot sound like ringing (the old version was four steady sine tones).
  const shim=bed('shimmer'),shs=g();shs.gain.value=.5;shim.connect(shs);shs.connect(this.rvIn);
  for(const [f,q,rate,pan,lev] of [[3900,.7,.043,-.5,.026],[6200,.6,.061,.5,.018],[2500,.6,.029,0,.015]]){
   const s=noise('white'),b=c.createBiquadFilter(),pp=c.createStereoPanner(),amp=g();b.type='bandpass';b.frequency.value=f;b.Q.value=q;pp.pan.value=pan;amp.gain.value=lev;
   lfo(rate,f*.25,b.frequency);lfo(rate*1.3,lev*.6,amp.gain);s.connect(b);b.connect(amp);amp.connect(pp);pp.connect(shim)}
  // deep rumble (lava, boss floors)
  const rum=bed('rumble');{const s=noise('brown'),b=c.createBiquadFilter(),rg=g();b.type='lowpass';b.frequency.value=110;rg.gain.value=.6;lfo(.09,.4,rg.gain);s.connect(b);b.connect(rg);rg.connect(rum)}
  // village: soft breeze, leaves
  const breeze=bed('breeze');{const s=noise('pink'),b=c.createBiquadFilter(),amp=g();b.type='bandpass';b.frequency.value=900;b.Q.value=.5;amp.gain.value=.5;lfo(.11,500,b.frequency);lfo(.16,.3,amp.gain);s.connect(b);b.connect(amp);amp.connect(breeze)}
  const leaf=bed('leaves');{const s=noise('white'),b=c.createBiquadFilter(),amp=g();b.type='highpass';b.frequency.value=4200;amp.gain.value=.25;lfo(.23,.2,amp.gain);s.connect(b);b.connect(amp);amp.connect(leaf)}
  this.nextEv={drip:2,chime:6,creak:12,clink:9,bird:3};
 }
 /* a looping emitter at a world position (fire, water ...). Call every frame while it should sound */
 emitter(key,kind,x,y,vol){
  const c=this.ctx;let e=this.emit[key];
  if(!e){
   const g=c.createGain(),lp=c.createBiquadFilter(),pn=c.createPanner(),s=c.createBufferSource(),snd=c.createGain();g.gain.value=0;lp.type='lowpass';lp.frequency.value=9000;
   pn.panningModel='equalpower';pn.distanceModel='linear';pn.rolloffFactor=0;
   if(kind==='water'){s.buffer=this.nb.pink;const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=1100;b.Q.value=.5;const m=c.createOscillator(),md=c.createGain();m.frequency.value=.37;md.gain.value=450;m.connect(md);md.connect(b.frequency);m.start();s.connect(b);b.connect(snd);e={m}}
   else{s.buffer=this.fireBuf;s.connect(snd);e={}}
   s.loop=true;s.start(0,Math.random());snd.gain.value=kind==='water'?.9:1.4;snd.connect(g);g.connect(lp);lp.connect(pn);pn.connect(this.amb);
   const sd=c.createGain();sd.gain.value=.3;pn.connect(sd);sd.connect(this.rvIn);
   Object.assign(e,{g,lp,pn,s,kind,sd});this.emit[key]=e;
  }
  e.x=x;e.y=y;e.vol=vol==null?1:vol;e.seen=this.t;
 }
 tick(dt){
  if(this.ctx.state!=='running'&&this.live)return;
  this.t+=dt;const T=this.ctx.currentTime,en=this.env;
  for(const k in this.emit){const e=this.emit[k];
   if(this.t-e.seen>.3){e.g.gain.setTargetAtTime(0,T,.2);if(this.t-e.seen>3){try{e.s.stop();e.g.disconnect();if(e.m)e.m.stop()}catch(x){}delete this.emit[k]}continue}
   const dx=e.x-this.lx,dz=e.y-this.ly,d=Math.hypot(dx,dz),ref=e.kind==='water'?8:5,att=d>34?0:ref/(ref+.9*Math.max(0,d-ref))*(1-d/34);
   e.g.gain.setTargetAtTime(att*e.vol*(e.kind==='water'?.55:.5),T,.08);e.lp.frequency.setTargetAtTime(aClamp(15000/(1+d/7),800,15000),T,.1);
   const pn=e.pn,px=dx,pz=dz*.5;if(pn.positionX){pn.positionX.setTargetAtTime(px,T,.05);pn.positionZ.setTargetAtTime(pz,T,.05)}else pn.setPosition(px,0,pz)}
  if(!en||!en.events)return;
  const ev=this.nextEv,rate=en.events;
  for(const k in ev){ev[k]-=dt;if(ev[k]>0)continue;
   const r=rate[k];if(!r){ev[k]=5;continue}
   const a=Math.random()*6.283,rr=aRnd(6,22),px=this.lx+Math.cos(a)*rr,py=this.ly+Math.sin(a)*rr;
   if(k==='drip')this.play('drip',{x:px,y:py,vol:aRnd(.6,1.1)});
   else if(k==='chime')this.play('chime_far',{x:this.lx+Math.cos(a)*aRnd(14,30),y:this.ly+Math.sin(a)*aRnd(14,30),n:Math.floor(Math.random()*6)});
   else if(k==='creak')this.play('creak_far',{x:this.lx+Math.cos(a)*aRnd(16,32),y:this.ly+Math.sin(a)*aRnd(16,32)});
   else if(k==='clink')this.play('clink_far',{x:this.lx+Math.cos(a)*aRnd(14,30),y:this.ly+Math.sin(a)*aRnd(14,30)});
   else if(k==='bird')this.play('bird',{x:px,y:py});
   ev[k]=r[0]+Math.random()*(r[1]-r[0]);
  }
 }
}
/* ---------- the live instance, created on the first click or key press (browsers insist on a gesture) ---------- */
let AU=null;
function audInit(){
 if(AU){if(AU.ctx.state==='suspended')AU.ctx.resume().catch(()=>{});return AU}
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
 try{const ctx=new C({latencyHint:'interactive'});AU=new AudioEngine(ctx,true);AU.born=performance.now();if(ctx.state==='suspended')ctx.resume().catch(()=>{});AU.curEnv=null}catch(e){console.warn('audio unavailable',e);AU=null}
 return AU;
}
/* sfx('hit',x,y,{...}): the one call the game uses. Does nothing until audio is switched on. */
function sfx(name,x,y,o){
 if(!AU||AU.ctx.state==='closed')return null;
 if(AU.ctx.state!=='running'&&performance.now()-AU.born>1500)return null;
 o=o||{};if(x!=null){o.x=x;o.y=y}return AU.play(name,o);
}
