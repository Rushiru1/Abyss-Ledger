const {chromium}=require('playwright');
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const page=await browser.newPage({viewport:{width:900,height:600}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(600);
 // solo targets (dB RMS through the chain at music level 1)
 const TG={
  pad:-22,drone:-28,bass:-27,arp:-26,mel:-24,bell:-31,mot:-31,thump:-30,ost:-24,taiko:-22,stab:-27};
 const SPEC={boss:{pad:-26,drone:-26,bell:-34},title:{drone:-30,arp:-30,mel:-22,bell:-30},town:{},camp:{},'d:hollow':{mel:-27},'d:thorn':{mel:-26},'d:gilded':{arp:-30},'d:ember':{}};
 const keys=await page.evaluate(()=>Object.keys(MREC));const plan={};
 for(const key of keys){
  const r=await page.evaluate(async(key)=>{
   const AMP=['pad','drone','bass','arp','mel','bell','mot','thump','ost','taiko','stab'];const rec=MREC[key];const out={};const SECS=64,SR=22050;
   const render=async(keep)=>{const saved={};for(const k of AMP)if(k in rec.L){saved[k]=rec.L[k];if(keep&&k!==keep)rec.L[k]=0}
    const oc=new OfflineAudioContext(2,SR*SECS,SR),old=AUOPT.mus;AUOPT.mus=1;const E=new AudioEngine(oc,false,{music:true});E.mseed=777;E.setEnv({rvS:.1,rvL:1,cold:1,amb:{},events:{}},true);E.musScene(key,true);E.musFill(SECS-.5);
    const b=await oc.startRendering();AUOPT.mus=old;for(const k in saved)rec.L[k]=saved[k];
    const L=b.getChannelData(0);let sq=0;for(let i=0;i<L.length;i++)sq+=L[i]*L[i];return +(10*Math.log10(sq/L.length+1e-12)).toFixed(1)};
   for(const k of AMP)if(k in rec.L&&rec.L[k]>0)out[k]=await render(k);return out},key);
  const t=Object.assign({},TG,SPEC[key]||{});const p={};
  for(const k in r){const f=Math.pow(10,(t[k]-r[k])/20);p[k]={meas:r[k],tgt:t[k],f:+f.toFixed(3)}}
  plan[key]=p;console.log(key.padEnd(10),Object.entries(p).map(([k,v])=>k+' '+v.meas+'->'+v.tgt+' x'+v.f).join(' | '));
 }
 fs.writeFileSync('music_plan.json',JSON.stringify(plan));console.log(errs.join('\n')||'no errors');await browser.close();
})();
