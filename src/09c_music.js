'use strict';
/* ===== music: a generative score, composed bar by bar while you play and synthesised with Web Audio (no sample files) =====
   Every place has a recipe: a key and mode, a chord loop, a tempo and a mix of layers (pad, drone, harp arpeggio, flute, bells, a low
   motif, drums). The notes of each layer come from the chord that is sounding, so the layers always agree with each other.
   The town is warm and major; each dungeon biome has its own key, mode and motif and leans on slow pads, a deep drone and glassy
   bells in the long cavern reverb, so the dungeon feels cold and far from the sun. Boss floors switch to a driving drum and string
   ostinato. Moving between places crossfades. */
const MSC={major:[0,2,4,5,7,9,11],lydian:[0,2,4,6,7,9,11],dorian:[0,2,3,5,7,9,10],aeol:[0,2,3,5,7,8,10],phryg:[0,1,3,5,7,8,10],phrygd:[0,1,4,5,7,8,10]};
const MUSV=.55;   // music bus level before the player's slider
const mHz=m=>440*Math.pow(2,(m-69)/12);
function mHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function mRng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}

/* ---------- the recipes ----------
   root: midi note of the key's tonic · sc: mode · bpm · cb: bars per chord · prog: scale degrees of the chord loop
   padO/drO/baO/arpO/melO/bellO/motO: octaves (in scale lengths) above the root for each layer · br: pad brightness · wet: reverb send
   L: layer levels (0 turns a layer off), *P: how often a layer plays · vol: scene loudness */
const MREC={
 title:{root:45,sc:'aeol',bpm:58,cb:2,prog:[0,5,2,6],padO:0,drO:-1,br:.5,wet:.62,vol:.52,
  L:{pad:.059,drone:.018,arp:.145,arpP:.7,arpO:1,mel:.193,melP:.85,melO:2,melFlute:1,bell:.6,bellA:.266,bellO:3,echo:1}},
 town:{root:50,sc:'major',bpm:76,cb:2,prog:[0,4,5,3],padO:0,drO:-1,baO:-1,br:.8,wet:.34,vol:.63,
  L:{pad:.1,bass:.062,arp:.243,arpP:.85,arpO:1,mel:.17,melP:.8,melO:2,melFlute:1,bell:.5,bellA:.314,bellO:3}},
 camp:{root:48,sc:'lydian',bpm:64,cb:2,prog:[0,4,1,4],padO:0,drO:-1,baO:-1,br:.65,wet:.55,vol:.5,
  L:{pad:.077,bass:.064,arp:.23,arpP:.75,arpO:1,mel:.257,melP:.55,melO:2,melFlute:1,bell:.7,bellA:.195,bellO:3,echo:1}},
 'd:ruins':{root:50,sc:'dorian',bpm:54,cb:2,prog:[0,3,0,6],padO:0,drO:-1,br:.5,wet:.72,vol:.61,
  L:{pad:.065,drone:.016,bell:1.1,bellA:.219,bellO:3,echo:1,mot:.463,motP:.6,motO:1}},
 'd:hollow':{root:52,sc:'aeol',bpm:52,cb:2,prog:[0,5,2,6],padO:0,drO:-1,br:.55,wet:.74,vol:.59,
  L:{pad:.056,drone:.031,bell:1.3,bellA:.195,bellO:3,echo:1,mot:.347,motP:.5,motO:1,mel:.175,melP:.3,melO:1,melFlute:1}},
 'd:crystal':{root:54,sc:'lydian',bpm:56,cb:2,prog:[0,1,4,1],padO:0,drO:-1,br:.85,wet:.8,vol:.44,
  L:{pad:.084,drone:.032,bell:2.2,bellA:.127,bellO:3,echo:1,mot:.705,motP:.4,motO:2}},
 'd:catacomb':{root:48,sc:'phryg',bpm:48,cb:2,prog:[0,1,0,6],padO:0,drO:-1,br:.4,wet:.78,vol:.81,
  L:{pad:.053,drone:.017,bell:.7,bellA:.263,bellO:3,echo:1,mot:.352,motP:.5,motO:1}},
 'd:ember':{root:45,sc:'phrygd',bpm:52,cb:2,prog:[0,1,0,5],padO:0,drO:-1,br:.45,wet:.62,vol:.59,
  L:{pad:.049,drone:.021,bell:.7,bellA:.253,bellO:3,echo:1,mot:.399,motP:.5,motO:1,thump:.189}},
 'd:frozen':{root:47,sc:'aeol',bpm:46,cb:2,prog:[0,5,3,4],padO:0,drO:-1,br:.95,wet:.86,vol:.6,
  L:{pad:.051,drone:.021,bell:1.7,bellA:.166,bellO:4,echo:1}},
 'd:thorn':{root:55,sc:'dorian',bpm:56,cb:2,prog:[0,3,2,6],padO:0,drO:-1,br:.55,wet:.66,vol:.7,
  L:{pad:.06,drone:.034,bell:.7,bellA:.232,bellO:3,echo:1,mot:.513,motP:.5,motO:1,mel:.178,melP:.5,melO:1,melFlute:1}},
 'd:gilded':{root:51,sc:'lydian',bpm:58,cb:2,prog:[0,4,5,1],padO:0,drO:-1,br:.7,wet:.7,vol:.68,
  L:{pad:.061,drone:.018,arp:.176,arpP:.55,arpO:1,bell:1,bellA:.202,bellO:3,echo:1,mot:.547,motP:.4,motO:1}},
 boss:{root:38,sc:'phryg',bpm:92,cb:1,prog:[0,1,0,5,0,1,3,1],padO:1,drO:0,br:.5,wet:.42,vol:.62,
  L:{pad:.053,drone:.083,ost:.344,taiko:.342,stab:.328,bell:.5,bellA:.177,bellO:3}}
};

/* ---------- voices: each takes the scene S (S.c = context, S.g = its output) and a start time ---------- */
const mGood=f=>f>16&&f<12000;
function mOut(S,node,pan){const c=S.c;if(pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;node.connect(p);p.connect(S.g)}else node.connect(S.g)}
function mOscs(S,t,t1,list){const c=S.c;return list.map(([type,f,gn,det])=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;if(det)o.detune.value=det;g.gain.value=gn;o.connect(g);o.start(t);o.stop(t1);return g})}
function mPad(S,t,f,dur,amp,br){
 if(!mGood(f))return;const c=S.c,rel=Math.min(2.6,dur*.7),atk=Math.min(2.2,dur*.42),t1=t+dur+rel+.1;
 const lp=c.createBiquadFilter(),g=c.createGain();lp.type='lowpass';lp.Q.value=.6;
 lp.frequency.setValueAtTime(f*1.4,t);lp.frequency.linearRampToValueAtTime(f*(2+br*5.5),t+atk+dur*.25);lp.frequency.linearRampToValueAtTime(f*1.5,t+dur+rel);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+atk);g.gain.setValueAtTime(amp,t+dur);g.gain.linearRampToValueAtTime(.0001,t+dur+rel);
 for(const o of mOscs(S,t,t1,[['sawtooth',f,.34,-7],['sawtooth',f,.34,6],['triangle',f,.5,0],['sine',f/2,.28,0]]))o.connect(lp);
 lp.connect(g);mOut(S,g,(S.r()-.5)*.9);
}
function mDrone(S,t,f,dur,amp){
 if(!mGood(f))return;const c=S.c,atk=Math.min(3,dur*.4),rel=Math.min(3.2,dur*.6),t1=t+dur+rel+.1,g=c.createGain();
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+atk);g.gain.setValueAtTime(amp,t+dur);g.gain.linearRampToValueAtTime(.0001,t+dur+rel);
 for(const o of mOscs(S,t,t1,[['sine',f,.55,0],['sine',f,.4,5],['sine',f*2,.22,-3],['triangle',f*3,.07,0]]))o.connect(g);
 g.connect(S.g);
}
function mBass(S,t,f,dur,amp){
 if(!mGood(f))return;const c=S.c,g=c.createGain(),t1=t+dur+.2;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.02);g.gain.exponentialRampToValueAtTime(amp*.55,t+.4);g.gain.setValueAtTime(amp*.55,t+dur);g.gain.linearRampToValueAtTime(.0001,t+dur+.15);
 for(const o of mOscs(S,t,t1,[['sine',f,.8,0],['triangle',f*2,.18,0]]))o.connect(g);
 g.connect(S.g);
}
/* a plucked string, harp-like: bright for an instant, then it rounds off as it fades */
function mPluck(S,t,f,amp,dec,br){
 if(!mGood(f))return;const c=S.c,g=c.createGain(),lp=c.createBiquadFilter(),t1=t+dec+.2;
 lp.type='lowpass';lp.Q.value=.4;lp.frequency.setValueAtTime(Math.min(9000,f*(3+br*7)),t);lp.frequency.exponentialRampToValueAtTime(Math.max(300,f*1.6),t+dec*.7);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+dec);
 for(const o of mOscs(S,t,t1,[['triangle',f,.7,0],['triangle',f,.4,4],['sine',f*2,.22,0],['sine',f*3,.07,0]]))o.connect(lp);
 lp.connect(g);mOut(S,g,(S.r()-.5)*.7);
}
/* a glassy bell: a few inharmonic partials, the high ones dying first */
function mBell(S,t,f,amp,dec){
 if(!mGood(f))return;const c=S.c,mix=c.createGain();let top=t;
 for(const[r,gn,dm]of[[1,1,1],[2.76,.34,.55],[5.4,.14,.3],[8.93,.06,.16]]){const pf=f*r;if(pf>11000)continue;
  const o=c.createOscillator(),g=c.createGain(),d=dec*dm;o.type='sine';o.frequency.value=pf;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp*gn,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(mix);o.start(t);o.stop(t+d+.1);top=Math.max(top,t+d)}
 mOut(S,mix,(S.r()-.5)*.9);
}
/* a breathy flute with a little vibrato that arrives after the note starts */
function mFlute(S,t,f,dur,amp){
 if(!mGood(f))return;const c=S.c,g=c.createGain(),lp=c.createBiquadFilter(),t1=t+dur+.4;
 lp.type='lowpass';lp.frequency.value=Math.min(4200,f*4.2);lp.Q.value=.5;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.1);g.gain.setValueAtTime(amp*.9,t+Math.max(.12,dur-.12));g.gain.linearRampToValueAtTime(.0001,t+dur+.25);
 const lf=c.createOscillator(),lg=c.createGain();lf.frequency.value=5.1;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(13,t+Math.min(dur,.7));lf.connect(lg);lf.start(t);lf.stop(t1);
 for(const[type,m,gn]of[['sine',1,.8],['triangle',1,.18],['sine',2,.06]]){
  const o=c.createOscillator(),og=c.createGain();o.type=type;o.frequency.setValueAtTime(f*m*.985,t);o.frequency.exponentialRampToValueAtTime(f*m,t+.07);og.gain.value=gn;
  lg.connect(o.detune);o.connect(og);og.connect(lp);o.start(t);o.stop(t1)}
 if(S.nb){const n=c.createBufferSource(),bp=c.createBiquadFilter(),ng=c.createGain();n.buffer=S.nb;n.loop=true;bp.type='bandpass';bp.frequency.value=Math.min(7000,f*2.6);bp.Q.value=1.1;
  ng.gain.setValueAtTime(.0001,t);ng.gain.linearRampToValueAtTime(amp*.17,t+.07);ng.gain.linearRampToValueAtTime(amp*.06,t+Math.max(.15,dur*.6));ng.gain.linearRampToValueAtTime(.0001,t+dur+.2);
  n.connect(bp);bp.connect(ng);ng.connect(lp);n.start(t,S.r()*2);n.stop(t1)}
 lp.connect(g);mOut(S,g,.15+(S.r()-.5)*.3);
}
function mThump(S,t,amp,f0,f1,dec){
 const c=S.c,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(f0||115,t);o.frequency.exponentialRampToValueAtTime(f1||44,t+.13);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+(dec||.45));o.connect(g);o.start(t);o.stop(t+(dec||.45)+.05);g.connect(S.g);
 if(S.nb){const n=c.createBufferSource(),bp=c.createBiquadFilter(),ng=c.createGain();n.buffer=S.nb;bp.type='bandpass';bp.frequency.value=230;bp.Q.value=.8;ng.gain.setValueAtTime(amp*.5,t);ng.gain.exponentialRampToValueAtTime(.0001,t+.09);n.connect(bp);bp.connect(ng);ng.connect(S.g);n.start(t,S.r()*2);n.stop(t+.12)}
}
/* a short bowed-string stab: a sawtooth through a quick opening filter */
function mOstNote(S,t,f,dur,amp){
 if(!mGood(f))return;const c=S.c,g=c.createGain(),lp=c.createBiquadFilter(),t1=t+dur+.1;lp.type='lowpass';lp.Q.value=1.2;
 lp.frequency.setValueAtTime(f*2.2,t);lp.frequency.linearRampToValueAtTime(f*6,t+dur*.35);lp.frequency.linearRampToValueAtTime(f*2.4,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.012);g.gain.setValueAtTime(amp*.8,t+dur*.6);g.gain.linearRampToValueAtTime(.0001,t+dur);
 for(const o of mOscs(S,t,t1,[['sawtooth',f,.5,-6],['sawtooth',f,.5,7]]))o.connect(lp);lp.connect(g);mOut(S,g,(S.r()-.5)*.5);
}
function mStab(S,t,f,dur,amp){
 if(!mGood(f))return;const c=S.c,g=c.createGain(),lp=c.createBiquadFilter(),t1=t+dur+.3;lp.type='lowpass';lp.Q.value=.9;
 lp.frequency.setValueAtTime(f*1.3,t);lp.frequency.linearRampToValueAtTime(f*5,t+dur*.45);lp.frequency.linearRampToValueAtTime(f*1.8,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.09);g.gain.setValueAtTime(amp,t+dur*.6);g.gain.linearRampToValueAtTime(.0001,t+dur+.25);
 for(const o of mOscs(S,t,t1,[['sawtooth',f,.45,-8],['sawtooth',f,.45,8],['square',f/2,.2,0]]))o.connect(lp);lp.connect(g);mOut(S,g,(S.r()-.5)*.4);
}

/* ---------- composing one bar ---------- */
const mArpPat=[[0,2,1,2,3,2,1,2],[0,1,2,1,3,2,1,0],[0,2,3,2,1,2,0,1],[0,1,2,3,4,3,2,1]];
const mPhraseRh=[[1,1,2,2],[1.5,.5,1,1,2],[2,1,1,2,1],[.5,.5,1,.5,.5,1,2],[1,.5,.5,1,1,2],[1,1,1,1,2]];
function mScaleOf(rec){return MSC[rec.sc]}
function mIdx(rec,i){const s=MSC[rec.sc],n=s.length;return rec.root+12*Math.floor(i/n)+s[((i%n)+n)%n]}
function mBar(S,t0){
 const rec=S.rec,L=rec.L,sc=MSC[rec.sc],n=sc.length,beat=60/rec.bpm,bl=beat*4,cb=rec.cb||2,bar=S.bar;
 const d=rec.prog[Math.floor(bar/cb)%rec.prog.length],first=bar%cb===0,hz=i=>mHz(mIdx(rec,i)),r=S.r;
 const tone=i=>{const k=(((i-d)%n)+n)%n;return k===0||k===2||k===4};
 const log=(kind,i)=>{if(S.log)S.log.push({kind,i,m:mIdx(rec,i),t:t0})};
 // pad and drone breathe once per chord
 if(first){
  if(L.pad){for(const i of[d,d+4,d+2+n,d+4+n]){mPad(S,t0,hz(i+rec.padO*n),bl*cb,L.pad,rec.br);log('pad',i+rec.padO*n)}}
  if(L.drone){mDrone(S,t0,hz(d+rec.drO*n),bl*cb,L.drone);log('drone',d+rec.drO*n)}
 }
 // bass walks root, root/fifth
 if(L.bass){mBass(S,t0,hz(d+rec.baO*n),beat*1.7,L.bass);log('bass',d+rec.baO*n);const j=r()<.5?d:d+4;mBass(S,t0+beat*2,hz(j+rec.baO*n),beat*1.5,L.bass*.85);log('bass',j+rec.baO*n);
  if(r()<.3){mBass(S,t0+beat*3.5,hz(d+2+rec.baO*n),beat*.5,L.bass*.6);log('bass',d+2+rec.baO*n)}}
 // harp arpeggio over the chord's tones
 if(L.arp){const T=[d,d+2,d+4,d+7,d+9],pat=S.pat;
  for(let k=0;k<8;k++){if(r()>L.arpP)continue;const i=T[pat[k]]+n*L.arpO;mPluck(S,t0+k*beat/2,hz(i),L.arp*(k%4===0?1.15:.82)*(.85+.3*r()),1.5,rec.br);log('arp',i)}
  if(bar%4===3)S.pat=mArpPat[Math.floor(r()*mArpPat.length)]}
 // a melody phrase: stepwise, landing on chord tones
 if(L.mel&&first&&r()<L.melP){
  const rh=mPhraseRh[Math.floor(r()*mPhraseRh.length)],lo=L.melO*n-1,hi=L.melO*n+n+2;let cur=S.mel,t=r()<.35?beat*.5:0;
  if(cur==null||cur<lo||cur>hi)cur=L.melO*n+d;
  for(let k=0;k<rh.length;k++){
   const last=k===rh.length-1,strong=Math.abs((t/beat)%2)<.01;
   if(k>0){const st=[-2,-1,-1,1,1,2,last?0:-3,last?0:3][Math.floor(r()*8)];cur=aClamp(cur+st,lo,hi)}
   if(last||(strong&&r()<.7)){let best=cur,bd=9;for(let q=-3;q<=3;q++){const i=cur+q;if(i>=lo&&i<=hi&&tone(i)&&Math.abs(q)<bd){bd=Math.abs(q);best=i}}cur=best}
   const dur=rh[k]*beat*(last?.97:.92);if(t+dur<=bl*cb-beat*.5){mFlute(S,t0+t,hz(cur),dur,L.mel);log('mel',cur)}
   t+=rh[k]*beat}
  S.mel=cur}
 // glassy bells, often with a quiet echo
 if(L.bell){let cnt=Math.floor(L.bell)+(r()<L.bell%1?1:0);
  for(let k=0;k<cnt;k++){const cand=[];for(let i=L.bellO*n;i<=L.bellO*n+n+2;i++)if(tone(i)&&i!==S.lastBell)cand.push(i);const i=cand[Math.floor(r()*cand.length)];if(i==null)continue;S.lastBell=i;
   const tt=t0+(Math.floor(r()*8)/2+r()*.12)*beat,a=L.bellA*(.7+.5*r());mBell(S,tt,hz(i),a,2.7);log('bell',i);
   if(L.echo){mBell(S,tt+beat*.75,hz(i),a*.33,2.3);mBell(S,tt+beat*1.5,hz(i),a*.12,2)}}}
 // a low motif that returns every few bars: the same few notes in each biome, shifted to the chord
 if(L.mot&&bar%4===1&&r()<L.motP){
  let t=beat*.5;for(let k=0;k<S.motif.length;k++){const i=d+S.motif[k]+n*L.motO,dur=S.motDur[k];mPluck(S,t0+t,hz(i),L.mot*(k===0?1.1:.9),2.1,.25);log('mot',i);t+=dur*beat}}
 // distant drum
 if(L.thump&&bar%2===0){mThump(S,t0,L.thump,70,34,.9);if(r()<.4)mThump(S,t0+beat*2.5,L.thump*.5,70,34,.8)}
 // boss: strings, drums, brass
 if(L.ost){const root=d,fifth=d+4;const acc=[1,0,.55,0,.85,0,.55,.5];
  for(let k=0;k<8;k++){if(!acc[k])continue;const i=(k===4?fifth:root)+rec.padO*n;mOstNote(S,t0+k*beat/2,hz(i),beat*.4,L.ost*acc[k]);log('ost',i)}}
 if(L.taiko){mThump(S,t0,L.taiko,120,40,.55);mThump(S,t0+beat*2,L.taiko*.8,110,40,.5);mThump(S,t0+beat*2.5,L.taiko*.4,130,48,.3);
  if(bar%4===3)for(let k=0;k<4;k++)mThump(S,t0+beat*(3+k*.25),L.taiko*(.35+k*.12),150,60,.2)}
 if(L.stab&&bar%4===0){for(const i of[d+rec.padO*n,d+4+rec.padO*n,d+n+rec.padO*n]){mStab(S,t0,hz(i),beat*1.6,L.stab);log('stab',i)}}
}

/* ---------- the engine side: buses, scenes, the scheduler ---------- */
Object.assign(AudioEngine.prototype,{
 musInit(){
  const c=this.ctx,g=()=>c.createGain();
  this.mus=g();this.mmuff=c.createBiquadFilter();this.mmuff.type='lowpass';this.mmuff.frequency.value=20000;this.mmuff.Q.value=.4;
  this.mus.connect(this.mmuff);this.mmuff.connect(this.comp);
  this.mrvIn=g();const cv=c.createConvolver();cv.buffer=aIR(c,3.4,{bright:.5,early:.07});const mo=g();mo.gain.value=1;this.mrvIn.connect(cv);cv.connect(mo);mo.connect(this.mus);
  this.mus.gain.value=AUOPT.mus*MUSV;this.mscenes=[];this.mkey=null;this.mseed=null;this.mlog=false;this.mnb=this.nb.pink;
  if(this.live)this.mTimer=setInterval(()=>{try{this.musPump()}catch(e){console.warn('music',e);clearInterval(this.mTimer)}},230);
 },
 musVol(){this.mus.gain.setTargetAtTime(AUOPT.mus*MUSV,this.ctx.currentTime,.05)},
 /* switch to another place's score (crossfades) */
 musScene(key,now){
  if(this.mkey===key)return;const rec=MREC[key]||MREC['d:ruins'];if(!rec)return;
  const c=this.ctx,T=c.currentTime;this.mkey=key;
  for(const o of this.mscenes){if(o.dying)continue;o.dying=T;o.g.gain.cancelScheduledValues(T);o.g.gain.setTargetAtTime(0,T,now?.01:.9);o.snd.gain.setTargetAtTime(0,T,now?.01:.9)}
  const seed=this.mseed!=null?this.mseed:(Math.random()*4294967296)>>>0,g=c.createGain(),snd=c.createGain();
  g.gain.value=now?rec.vol:0;if(!now)g.gain.setTargetAtTime(rec.vol,T+.2,1.2);
  snd.gain.value=rec.wet;g.connect(this.mus);g.connect(snd);snd.connect(this.mrvIn);
  const mr=mRng(mHash(key)),n=MSC[rec.sc].length;
  // the motif: five notes near the chord, starting and ending on chord tones, same every time in this place
  const motif=[[0,2,4][Math.floor(mr()*3)]],mo=[0,1,2,3,4,5];for(let k=1;k<4;k++){const prev=motif[k-1];let nx;do{nx=mo[Math.floor(mr()*mo.length)]}while(Math.abs(nx-prev)>3||nx===prev);motif.push(nx)}motif.push([0,2,4][Math.floor(mr()*3)]);
  const motDur=[1,1.5,1,1,2.5].sort(()=>mr()-.5);
  const S={key,rec,c,g,snd,bar:0,next:T+(now?.05:.6),r:mRng(seed),pat:mArpPat[0],mel:null,lastBell:null,motif,motDur,nb:this.mnb,log:this.mlog?[]:null};
  this.mscenes.push(S);this.mcur=S;
  if(this.live){setTimeout(()=>{this.mscenes=this.mscenes.filter(o=>{if(o.dying&&c.currentTime-o.dying>7){try{o.g.disconnect();o.snd.disconnect()}catch(e){}return false}return true})},9000)}
 },
 /* compose ahead of the clock, a little at a time */
 musPump(){
  const S=this.mcur;if(!S||this.ctx.state!=='running')return;const T=this.ctx.currentTime;
  if(AUOPT.mus<=.001){S.next=Math.max(S.next,T+.3);return}   // music off: write nothing, keep time
  if(S.next<T-.3)S.next=T+.1;                                 // the tab was asleep: carry on from now
  const bl=240/S.rec.bpm;while(S.next<T+3.2){mBar(S,S.next);S.next+=bl;S.bar++}
 },
 /* offline use (tests): compose until a time */
 musFill(until){const S=this.mcur;if(!S)return;const bl=240/S.rec.bpm;while(S.next<until){mBar(S,S.next);S.next+=bl;S.bar++}}
});
function musKeyFor(){
 if(G.mode==='town')return'town';
 if(G.mode==='dive'&&G.f){const f=G.f,id=(f.B||{}).id;
  if(f.camp)return'camp';
  if(f.boss&&f.bossE&&!f.bossE.dead&&f.bossE.hp>0)return'boss';
  return MREC['d:'+id]?'d:'+id:'d:ruins'}
 return'title';
}
