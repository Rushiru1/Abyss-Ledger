const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:800,height:500}});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(2500);
 const res=await page.evaluate(()=>{const f=G.f,W=CAMP_W,out=[];
  const pms=[campPathMask(1),campPathMask(-1)];
  // water for several seeds: rebuild the river with different seeds
  const wsets=[];
  const saveSeed=V.seed;
  for(const sd of[1,2,3,5,8,13,21,34,55,89]){V.seed=sd;riverBuild();campWaterOcc();wsets.push(CAMP.wocc.slice())}
  V.seed=saveSeed;riverBuild();campWaterOcc();
  const cnt=(x0,y0,w,h,m)=>{let wa=0,pa=0;for(let y=y0-1;y<y0+h+1;y++)for(let x=x0-1;x<x0+w+1;x++){const k=y*W+x;for(const ws of wsets)if(ws[k]===1)wa++;if(x>=x0-1&&x<=x0+w&&y>=y0-1&&y<=y0+h)for(const p of pms)if(p.pm[k])pa++}return[wa,pa]};
  const T=[['merchant',11,5,[50,57,58,63]],['guild',12,11,[83,92,50,60]],['guild11',11,10,[83,92,50,60]],['gem',13,12,[52,60,76,82]],['shrine',12,8,[84,92,74,80]]];
  for(const [n,w,h,[x0,x1,y0,y1]] of T){const good=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const[wa,pa]=cnt(x,y,w,h);let nf=0;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!f.g0[(y+j)*W+x+i])nf++;if(!wa&&!pa&&!nf)good.push(x+','+y);else if(n==='guild'&&(x%2===1)&&(y%2===0))good.push('['+x+','+y+' w'+wa+' p'+pa+' n'+nf+']')}out.push(n+' '+w+'x'+h+' ok: '+good.join(' '))}
  return out});
 console.log(res.join('\n'));await browser.close();
})();
