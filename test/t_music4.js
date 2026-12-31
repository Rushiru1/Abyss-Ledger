const {chromium}=require('playwright');
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const page=await browser.newPage({viewport:{width:900,height:600}});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(600);
 for(const key of (process.env.SC||'town,d:ruins,boss,d:frozen').split(',')){
  const arr=await page.evaluate(async(key)=>{
   const SR=22050,SECS=48,oc=new OfflineAudioContext(1,SR*SECS,SR),old=AUOPT.mus;AUOPT.mus=1;const E=new AudioEngine(oc,false,{music:true});E.mseed=777;E.setEnv({rvS:.1,rvL:1,cold:1,amb:{},events:{}},true);E.musScene(key,true);E.musFill(SECS-.5);
   const b=await oc.startRendering();AUOPT.mus=old;return Array.from(b.getChannelData(0),v=>Math.round(v*32767))},key);
  const buf=Buffer.alloc(arr.length*2);arr.forEach((v,i)=>buf.writeInt16LE(Math.max(-32768,Math.min(32767,v)),i*2));
  fs.writeFileSync('mus_'+key.replace(':','_')+'.raw',buf);console.log(key,arr.length);
 }
 await browser.close();
})();
