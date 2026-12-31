const {chromium}=require('playwright');
const fs=require('fs');
(async()=>{
 const envName=process.argv[2]||'dungeon';
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:900,height:600}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,500)));
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(800);
 const names=await page.evaluate(()=>Object.keys(SND));
 const variants=await page.evaluate(()=>{
  // name + options per rendered clip
  const L=[];for(const n of Object.keys(SND)){
   if(n==='hit'){for(const el of['phys','fire','cold','light','pois'])L.push([n,{el}]);L.push([n,{el:'phys',crit:1,kill:1}])}
   else if(n==='loot_drop'){for(let r=0;r<6;r++)L.push([n,{r}])}
   else if(n==='ail'){for(const k of['ignite','chill','shock','poison','bleed'])L.push([n,{k}])}
   else if(n==='cot'){for(const k of['ignite','chill'])L.push([n,{k}])}
   else if(n==='step'){for(const s of['stone','snow','grass'])L.push([n,{s}])}
   else if(n==='alert'){for(const s of['humanoid','bat','slime','ghost','golem','spider','beast'])L.push([n,{shape:s}])}
   else if(n==='boss_cast'){for(const id of['slam','ring','summon','meteors','beam'])L.push([n,{id}])}
   else if(n==='gather'){for(const res of['wood','stone','ore','crystal','herb'])L.push([n,{res}])}
   else if(n==='equip'){for(const k of['weapon','armor','jewel','flask'])L.push([n,{k}])}
   else if(n==='swing'){L.push([n,{}]);L.push([n,{heavy:1}])}
   else L.push([n,{}]);
  }return L});
 console.log(names.length+' sounds, '+variants.length+' clips');
 const SR=44100,GAP=4.2,N=variants.length;
 const chunk=22;const all=[];const meta=[];
 for(let s=0;s<N;s+=chunk){
  const part=variants.slice(s,s+chunk);
  const b64=await page.evaluate(async({part,GAP,SR,envName})=>{
   const oc=new OfflineAudioContext(2,Math.ceil(SR*GAP*part.length),SR);
   const E=new AudioEngine(oc,false);
   const envs={dungeon:{rvS:.12,rvL:1.15,cold:1,amb:{},events:null},town:{rvS:.55,rvL:.12,cold:-.25,amb:{},events:null}};
   E.setEnv(envs[envName],true);
   part.forEach(([n,o],i)=>{o=Object.assign({},o,{at:i*GAP+.2});const v=E.play(n,o);if(!v)console.warn('skipped '+n)});
   const buf=await oc.startRendering();
   const a=buf.getChannelData(0),b=buf.getChannelData(1),out=new Int16Array(a.length*2);
   for(let i=0;i<a.length;i++){out[2*i]=Math.max(-32768,Math.min(32767,a[i]*32767));out[2*i+1]=Math.max(-32768,Math.min(32767,b[i]*32767))}
   let s='';const u=new Uint8Array(out.buffer);const CH=0x8000;for(let i=0;i<u.length;i+=CH)s+=String.fromCharCode.apply(null,u.subarray(i,i+CH));return btoa(s)},{part,GAP,SR,envName});
  all.push(Buffer.from(b64,'base64'));part.forEach(p=>meta.push(p));
  process.stdout.write('.');
 }
 fs.writeFileSync('render_'+envName+'.pcm',Buffer.concat(all));fs.writeFileSync('render_'+envName+'.json',JSON.stringify({meta,GAP,SR,chunk}));
 console.log('\ndone',errs.join('\n'));await browser.close();
})();
