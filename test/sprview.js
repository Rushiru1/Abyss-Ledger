const {chromium}=require('playwright');
const which=process.argv[2]||'player',arg=process.argv[3]||'';
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1500,height:900}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,500)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);
 await page.evaluate(([which,arg])=>{
  const cv=document.createElement('canvas');cv.style.cssText='position:fixed;left:0;top:0;z-index:99999;background:#68786a';document.body.appendChild(cv);
  if(!P)newGame();
  let items=[],Z=1,per=10; // items: [sp,frame]
  const all=(sp,a,b)=>{for(let f=a;f<b;f++)items.push([sp,f])};
  const gear=w=>{P.eq.mh={type:w,rar:3,name:'x'};return playerSprite()};
  if(which==='player'){all(playerSprite(),0,20)}
  else if(which==='zoom'){const sp=gear(arg||'sword');for(const f of[0,5,10,11,12,14,15,17,19])items.push([sp,f]);Z=2;per=7}
  else if(which==='gear'){for(const w of['sword','greatsword','axe','bow','staff','mace','dagger','wand']){const sp=gear(w);for(const f of[0,6,10,11,12,14,15,18])items.push([sp,f])}per=8}
  else if(which==='npc'){for(const k of['merchant','guild','gem','smith','healer','lost']){const sp=npcSprite(k);for(const f of[0,1,6,10])items.push([sp,f])}per=8;Z=1}
  else if(which==='enemy'){for(const e of BIOMES.flatMap(b=>b.en).filter(e=>e.shape==='humanoid')){const sp=enemySprite(e);for(const f of[0,5,10,11,14,17])items.push([sp,f])}per=6}
  else if(which==='mon'){for(const e of BIOMES.flatMap(b=>b.en).filter(e=>e.shape!=='humanoid')){const sp=enemySprite(e);for(const f of[0,2,3,7,9])items.push([sp,f])}per=10}
  else if(which==='coin'){for(const t of[0,1,2]){const sp=coinSprite(t);for(let f=0;f<4;f++)items.push([sp,f])}per=4;Z=2}
  else if(which==='prop'){for(const k of['chest:wood','chest:gold','brazier','shrine','captive','node:ore','node:crystal','portal:up','portal:down','stairs','bonfire','spring','totem','loot:#ff9626','sign','gate']){const sp=propSprite(k);items.push([sp,0],[sp,1])}per=12}
  const cw=Math.max(...items.map(i=>i[0].fw))*Z,ch=Math.max(...items.map(i=>i[0].fh))*Z,rows=Math.ceil(items.length/per);
  cv.width=cw*per;cv.height=ch*rows;const g=cv.getContext('2d');g.imageSmoothingEnabled=true;
  items.forEach(([sp,f],i)=>{const x=(i%per)*cw,y=Math.floor(i/per)*ch;g.drawImage(sp.cv,f*sp.fw,0,sp.fw,sp.fh,x,y+ch-sp.fh*Z,sp.fw*Z,sp.fh*Z)});
 },[which,arg]);
 const dim=await page.evaluate(()=>{const c=document.querySelector('canvas');return[c.width,c.height]});
 await page.setViewportSize({width:Math.min(2600,dim[0]),height:Math.min(2600,dim[1])});await page.waitForTimeout(200);
 await page.screenshot({path:'sv_'+which+(arg?'_'+arg:'')+'.png',clip:{x:0,y:0,width:Math.min(2600,dim[0]),height:Math.min(2600,dim[1])}});
 console.log(dim,errs.join('\n')||'no errors');
 await browser.close();
})();
