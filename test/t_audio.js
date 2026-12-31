const {chromium}=require('playwright');
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const page=await browser.newPage({viewport:{width:1100,height:680}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,400)));page.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&/sound /.test(m.text()))errs.push(m.type()+': '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(600);
 await page.click('#tNew');await page.waitForTimeout(2500);
 const live=await page.evaluate(()=>({au:!!AU,state:AU&&AU.ctx.state,n:Object.keys(SND).length}));
 console.log('live',JSON.stringify(live));
 // render every recipe offline in dungeon and village settings
 const names=await page.evaluate(()=>Object.keys(SND));
 const out={};
 for(const env of ['dungeon','town']){
  for(const nm of names){
   const r=await page.evaluate(async([nm,env])=>{
    const SR=22050,oc=new OfflineAudioContext(2,SR*5,SR),E=new AudioEngine(oc,false);
    E.setEnv(env==='dungeon'?{rvS:.12,rvL:1.15,cold:1,amb:{},events:{}}:{rvS:.55,rvL:.12,cold:-.25,amb:{},events:{}},true);
    const opt={at:.05};if(/^(meteor_fall)$/.test(nm))opt.d=.8;
    if(!(SND[nm].bus==='ui'))Object.assign(opt,{x:6,y:2});
    E.play(nm,opt);
    const b=await oc.startRendering(),L=b.getChannelData(0),R=b.getChannelData(1);
    let pk=0,nan=0;const n=L.length;for(let i=0;i<n;i++){const a=Math.abs(L[i]),c=Math.abs(R[i]);if(a!==a||c!==c)nan++;pk=Math.max(pk,a,c)}
    // active length: last sample above -50 dB
    let last=0;for(let i=0;i<n;i++)if(Math.abs(L[i])>.003||Math.abs(R[i])>.003)last=i;
    // rms over first 0.5s after onset
    let s=0,k=0;for(let i=Math.floor(SR*.05);i<Math.floor(SR*.55)&&i<n;i++){s+=L[i]*L[i];k++}
    // spectral centroid with a coarse DFT on the first 0.3s (every 8th bin)
    const N=2048,st=Math.floor(SR*.06);let num=0,den=0;for(let f=0;f<N/2;f+=2){let re=0,im=0;for(let i=0;i<N;i++){const w=.5-.5*Math.cos(2*Math.PI*i/N),x=(L[st+i]||0)*w;re+=x*Math.cos(2*Math.PI*f*i/N);im-=x*Math.sin(2*Math.PI*f*i/N)}const m=Math.hypot(re,im);num+=m*f*SR/N;den+=m}
    return{pk,nan,len:last/SR-.05,rms:20*Math.log10(Math.sqrt(s/k)+1e-9),cen:den?num/den:0}},[nm,env]);
   (out[env]=out[env]||{})[nm]=r;
  }
 }
 fs.writeFileSync('audio_report.json',JSON.stringify(out));
 const bad=[];
 for(const nm of names){const d=out.dungeon[nm],t=out.town[nm];
  const flag=[];if(d.nan||t.nan)flag.push('NaN');if(d.pk>1.01||t.pk>1.01)flag.push('clip');if(d.pk<.02)flag.push('silent');if(d.len>4.6)flag.push('long');if(d.pk>.95)flag.push('hot');
  console.log(nm.padEnd(14),'pk',d.pk.toFixed(2),'rms',d.rms.toFixed(0).padStart(4),'len',d.len.toFixed(2),'cenD',String(Math.round(d.cen)).padStart(5),'cenT',String(Math.round(t.cen)).padStart(5),flag.join(','));
  if(flag.length)bad.push(nm+':'+flag.join(','))}
 console.log('flagged:',bad.join(' | ')||'none');
 console.log(errs.length?errs.join('\n'):'no errors');await browser.close();
})();
