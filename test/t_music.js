const {chromium}=require('playwright');
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const page=await browser.newPage({viewport:{width:1000,height:640}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,400)));page.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&/music/.test(m.text()))errs.push(m.type()+': '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(600);
 const keys=await page.evaluate(()=>Object.keys(MREC));
 console.log('scenes',keys.join(' '));
 const SECS=+(process.env.SECS||64);const rep={};
 for(const key of keys){
  const r=await page.evaluate(async([key,SECS])=>{
   const SR=22050,oc=new OfflineAudioContext(2,SR*SECS,SR),old=AUOPT.mus;AUOPT.mus=1;
   const E=new AudioEngine(oc,false,{music:true});E.mseed=777;E.mlog=true;E.setEnv({rvS:.1,rvL:1,cold:1,amb:{},events:{}},true);
   E.musScene(key,true);E.musFill(SECS-.5);const S=E.mcur;
   const b=await oc.startRendering();AUOPT.mus=old;
   const L=b.getChannelData(0),R=b.getChannelData(1),n=L.length;let pk=0,nan=0,sq=0;
   const win=SR*2,rms=[];let ws=0;
   for(let i=0;i<n;i++){const a=L[i],c=R[i];if(a!==a||c!==c){nan++;continue}pk=Math.max(pk,Math.abs(a),Math.abs(c));sq+=a*a;ws+=a*a;if((i+1)%win===0){rms.push(10*Math.log10(ws/win+1e-12));ws=0}}
   // spectral centroid over 6 windows (coarse DFT)
   let num=0,den=0;const N=2048;for(let w=0;w<6;w++){const st=Math.floor(SR*(8+w*9));for(let f=1;f<N/2;f+=2){let re=0,im=0;for(let i=0;i<N;i++){const ww=.5-.5*Math.cos(2*Math.PI*i/N),x=(L[st+i]||0)*ww;re+=x*Math.cos(2*Math.PI*f*i/N);im-=x*Math.sin(2*Math.PI*f*i/N)}const m=Math.hypot(re,im);num+=m*f*SR/N;den+=m}}
   // note checks
   const sc=MSC[S.rec.sc],rt=S.rec.root,bad=[],kinds={};
   for(const e of S.log){const pc=(((e.m-rt)%12)+12)%12;if(!sc.includes(pc))bad.push(e.kind+':'+e.m);const k=kinds[e.kind]=kinds[e.kind]||{n:0,lo:999,hi:0};k.n++;k.lo=Math.min(k.lo,e.m);k.hi=Math.max(k.hi,e.m)}
   const active=rms.filter(v=>v>-60).length/rms.length;
   return{pk:+pk.toFixed(3),nan,rmsDb:+(10*Math.log10(sq/n+1e-12)).toFixed(1),rmsMin:+Math.min(...rms).toFixed(1),rmsMax:+Math.max(...rms).toFixed(1),cen:Math.round(num/den),active:+active.toFixed(2),bars:S.bar,notes:S.log.length,bad:bad.slice(0,5),nbad:bad.length,kinds}
  },[key,SECS]);
  rep[key]=r;
  console.log(key.padEnd(11),'pk',String(r.pk).padEnd(6),'rms',String(r.rmsDb).padStart(6),'win',r.rmsMin+'..'+r.rmsMax,'cen',String(r.cen).padStart(5),'active',r.active,'bars',r.bars,'notes',r.notes,'outOfKey',r.nbad,'nan',r.nan);
 }
 fs.writeFileSync('music_report.json',JSON.stringify(rep));
 const flags=[];for(const k in rep){const r=rep[k];if(r.nan)flags.push(k+':NaN');if(r.pk>.95)flags.push(k+':hot');if(r.rmsDb<-48)flags.push(k+':quiet');if(r.nbad)flags.push(k+':outOfKey');if(r.active<.9)flags.push(k+':gaps')}
 console.log('flagged:',flags.join(' | ')||'none');
 console.log(JSON.stringify(rep['d:ruins'].kinds));console.log(JSON.stringify(rep['town'].kinds));console.log(JSON.stringify(rep['boss'].kinds));
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
