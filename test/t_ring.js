// Find steady narrowband tones ("ringing") in the dungeon sound: ambience beds, reverb, cold shelf, music.
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const page=await browser.newPage({viewport:{width:1000,height:640}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(600);
 const cases=(process.env.CASES||'all,wind,drone,shimmer,rumble,music:d:ruins,music:d:crystal,music:d:frozen,music:boss').split(',');
 const SECS=+(process.env.SECS||24);
 for(const cs of cases){
  const r=await page.evaluate(async([cs,SECS])=>{
   const SR=44100,oc=new OfflineAudioContext(2,SR*SECS,SR);
   const mix=cs.startsWith('mix:'),isMus=cs.startsWith('music:')||mix,old=AUOPT.mus;AUOPT.mus=1;
   const E=new AudioEngine(oc,false,{music:isMus});E.mseed=777;
   const full={wind:.55,drone:.5,shimmer:.5};
   let amb={};
   if(mix)amb=full;else if(!isMus){if(cs==='all')amb=full;else amb={[cs]:full[cs]!=null?full[cs]:.5}}
   E.setEnv({rvS:.12,rvL:1.15,cold:1.3,amb,events:{}},true);
   if(isMus){E.musScene(cs.slice(cs.indexOf(':')+1),true);E.musFill(SECS-.5)}
   const b=await oc.startRendering();AUOPT.mus=old;
   // Welch-averaged power spectrum, 16384 pt, hann, over the last SECS-6 s
   const N=16384,L=b.getChannelData(0),R=b.getChannelData(1);
   const fft=(re,im)=>{const n=re.length;for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
    for(let len=2;len<=n;len<<=1){const ang=-2*Math.PI/len,wr=Math.cos(ang),wi=Math.sin(ang);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let k=0;k<len/2;k++){const a=i+k,c2=i+k+len/2,xr=re[c2]*cr-im[c2]*ci,xi=re[c2]*ci+im[c2]*cr;re[c2]=re[a]-xr;im[c2]=im[a]-xi;re[a]+=xr;im[a]+=xi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t}}}};
   const P=new Float64Array(N/2);let cnt=0,sq=0;
   const start=SR*6;for(let st=start;st+N<=L.length;st+=N/2){const re=new Float64Array(N),im=new Float64Array(N);for(let i=0;i<N;i++){const w=.5-.5*Math.cos(2*Math.PI*i/N);re[i]=(L[st+i]+R[st+i])*.5*w}fft(re,im);for(let k=0;k<N/2;k++)P[k]+=re[k]*re[k]+im[k]*im[k];cnt++}
   for(let i=start;i<L.length;i++)sq+=L[i]*L[i];
   for(let k=0;k<N/2;k++)P[k]=10*Math.log10(P[k]/cnt+1e-20);
   // tonal peaks: bin above the median of +-40 bins by >9 dB, local max, f>300
   const peaks=[];const hz=SR/N;
   for(let k=40;k<N/2-40;k++){if(P[k]<P[k-1]||P[k]<P[k+1])continue;const nb=[];for(let j=-40;j<=40;j++)if(Math.abs(j)>3)nb.push(P[k+j]);nb.sort((a,b)=>a-b);const med=nb[nb.length>>1],pr=P[k]-med;if(pr>9&&k*hz>150)peaks.push({f:Math.round(k*hz),prom:+pr.toFixed(1),db:+P[k].toFixed(1)})}
   peaks.sort((a,b)=>b.prom-a.prom);
   // band energy
   const band=(a,c)=>{let s=0;for(let k=Math.floor(a/hz);k<c/hz;k++)s+=Math.pow(10,P[k]/10);return +(10*Math.log10(s+1e-20)).toFixed(1)};
   // persistence: longest run (seconds) a bin in 1-6 kHz stays >14 dB above its local median (a held tone = ringing)
   const N2=8192,H=SR/4,hz2=SR/N2,runs=new Map(),best=new Map();let frames=0;
   for(let st=start;st+N2<=L.length;st+=H){const re=new Float64Array(N2),im=new Float64Array(N2);for(let i=0;i<N2;i++){const w=.5-.5*Math.cos(2*Math.PI*i/N2);re[i]=(L[st+i]+R[st+i])*.5*w}fft(re,im);
    const pw=new Float64Array(N2/2);for(let k=0;k<N2/2;k++)pw[k]=10*Math.log10(re[k]*re[k]+im[k]*im[k]+1e-20);
    const on=new Set();
    for(let k=Math.floor(1000/hz2);k<6000/hz2;k++){if(pw[k]<pw[k-1]||pw[k]<pw[k+1])continue;const nb=[];for(let j=-30;j<=30;j++)if(Math.abs(j)>3)nb.push(pw[k+j]);nb.sort((a,b)=>a-b);if(pw[k]-nb[nb.length>>1]>14)on.add(Math.round(k*hz2/20)*20)}
    for(const f of on){const key=f;// merge neighbours within 40 Hz
     let m=null;for(const kk of runs.keys())if(Math.abs(kk-f)<=40){m=kk;break}
     const kk=m==null?f:m;runs.set(kk,(runs.get(kk)||0)+1);best.set(kk,Math.max(best.get(kk)||0,runs.get(kk)))}
    for(const kk of [...runs.keys()]){let still=false;for(const f of on)if(Math.abs(kk-f)<=40){still=true;break}if(!still)runs.delete(kk)}
    frames++}
   const held=[...best.entries()].sort((a,b)=>b[1]-a[1]).slice(0,4).map(([f,n])=>f+'Hz:'+(n*.25).toFixed(1)+'s');
   return{held,rms:+(10*Math.log10(sq/(L.length-start)+1e-12)).toFixed(1),bands:{'<200':band(20,200),'200-1k':band(200,1000),'1-3k':band(1000,3000),'3-6k':band(3000,6000),'6k+':band(6000,16000)},peaks:peaks.slice(0,8)}
  },[cs,SECS]);
  console.log(cs.padEnd(14),'rms',r.rms,JSON.stringify(r.bands));
  console.log('   longest held tone 1-6k:',r.held.join(' ')||'none');console.log('   peaks',r.peaks.map(p=>p.f+'Hz(+'+p.prom+'dB @'+p.db+')').join('  ')||'none');
 }
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
