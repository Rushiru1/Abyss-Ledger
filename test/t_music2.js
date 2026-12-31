const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const page=await browser.newPage({viewport:{width:900,height:600}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(600);
 const scenes=(process.env.SC||'town,d:ruins,boss').split(',');
 for(const key of scenes){
  const r=await page.evaluate(async(key)=>{
   const AMP=['pad','drone','bass','arp','mel','bell','mot','thump','ost','taiko','stab'];const rec=MREC[key];const out={};const SECS=48,SR=22050;
   const render=async(keep)=>{const saved={};for(const k of AMP)if(k in rec.L){saved[k]=rec.L[k];if(keep&&k!==keep)rec.L[k]=0}
    const oc=new OfflineAudioContext(2,SR*SECS,SR),old=AUOPT.mus;AUOPT.mus=1;const E=new AudioEngine(oc,false,{music:true});E.mseed=777;E.setEnv({rvS:.1,rvL:1,cold:1,amb:{},events:{}},true);E.musScene(key,true);E.musFill(SECS-.5);
    const b=await oc.startRendering();AUOPT.mus=old;for(const k in saved)rec.L[k]=saved[k];
    const L=b.getChannelData(0);let sq=0,pk=0;for(let i=0;i<L.length;i++){sq+=L[i]*L[i];pk=Math.max(pk,Math.abs(L[i]))}return[+(10*Math.log10(sq/L.length+1e-12)).toFixed(1),+pk.toFixed(2)]};
   out.all=await render(null);for(const k of AMP)if(k in rec.L&&rec.L[k]>0)out[k]=await render(k);
   return out},key);
  console.log(key.padEnd(10),Object.entries(r).map(([k,v])=>k+' '+v[0]+'dB/pk'+v[1]).join(' | '));
 }
 console.log(errs.join('\n')||'no errors');await browser.close();
})();
