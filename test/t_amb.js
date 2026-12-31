const {chromium}=require('playwright');
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:900,height:600}});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(800);
 const res={};
 for(const key of ['town','ruins','frozen','ember','crystal']){
  const r=await page.evaluate(async(key)=>{
   const SR=44100,oc=new OfflineAudioContext(2,SR*10,SR),E=new AudioEngine(oc,false);
   G.mode=key==='town'?'town':'dive';if(key!=='town')G.f={B:{id:key},camp:false,boss:false};G.depth=6;
   const ed=audEnvDef();E.setEnv(ed.e,true);
   const b=await oc.startRendering();const a=b.getChannelData(0).slice(SR*2);
   let s=0,pk=0;for(const x of a){s+=x*x;pk=Math.max(pk,Math.abs(x))}
   // crude spectrum centroid via 4096 fft-less band energy: use zero crossings as brightness proxy
   let zc=0;for(let i=1;i<a.length;i++)if((a[i]>=0)!==(a[i-1]>=0))zc++;
   return {rmsdB:20*Math.log10(Math.sqrt(s/a.length)+1e-9),peak:pk,zcHz:zc/ (a.length/SR)/2,key:ed.key}},key);
  res[key]=r;console.log(key,JSON.stringify(r));
 }
 await browser.close();
})();
