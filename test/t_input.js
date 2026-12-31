// Input-state robustness: missed button-ups / key-ups must never leave the hero walking
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1000,height:600}});
 const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').slice(0,400)));page.on('console',m=>{if(m.type()==='error')errs.push('E: '+m.text().slice(0,300))});
 await page.goto('file://'+process.cwd()+'/test.html');await page.waitForTimeout(500);await page.click('#tNew');await page.waitForTimeout(700);
 await page.evaluate(()=>{G.mode='dive';G.dead=false;G.pl.dead=false;enterFloor(4);G.enemies.length=0;G.objs.length=0});
 await page.waitForTimeout(900);
 const res={};const st=()=>page.evaluate(()=>({l:G.mouse.l,r:G.mouse.r,keys:Object.keys(G.keys).filter(k=>G.keys[k]),path:!!(G.pl.path&&G.pl.path.length),goal:!!G.pl.goal,moving:G.pl.moving,x:+G.pl.x.toFixed(2),y:+G.pl.y.toFixed(2),focus:document.hasFocus()}));
 const ev=(js)=>page.evaluate(js);
 res.focus=(await st()).focus;
 // 1. button-up lost entirely (synthetic down, no up) -> next real mouse move reports buttons=0
 await ev(`document.getElementById('gl').dispatchEvent(new MouseEvent('mousedown',{bubbles:true,clientX:600,clientY:200,button:0,buttons:1}))`);
 res.afterDown=(await st()).l;
 await page.mouse.move(610,210);res.afterMove=(await st()).l;
 // 2. real press, drag outside the window, release outside
 await page.mouse.move(500,300);await page.mouse.down();res.pressed=(await st()).l;
 await page.mouse.move(-40,300,{steps:4});await page.mouse.up();await page.waitForTimeout(100);res.releasedOutside=(await st()).l;
 // 3. lost key-up recovered by blur / hidden / Meta / contextmenu / modifiers
 await ev(`window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW',bubbles:true}))`);res.wDown=(await st()).keys.join();
 await ev(`window.dispatchEvent(new Event('blur'))`);res.wAfterBlur=(await st()).keys.join();
 await ev(`window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyD',bubbles:true}));window.dispatchEvent(new KeyboardEvent('keydown',{code:'MetaLeft',metaKey:true,bubbles:true}))`);
 await ev(`window.dispatchEvent(new KeyboardEvent('keyup',{code:'MetaLeft',bubbles:true}))`);res.dAfterMetaUp=(await st()).keys.join();
 await ev(`window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyA',metaKey:true,bubbles:true}))`);res.cmdCombo=(await st()).keys.join();
 await ev(`window.dispatchEvent(new KeyboardEvent('keydown',{code:'ShiftLeft',shiftKey:true,bubbles:true}))`);res.shiftDown=(await st()).keys.join();
 await page.mouse.move(520,310);res.shiftAfterMove=(await st()).keys.join();
 await ev(`document.getElementById('gl').dispatchEvent(new MouseEvent('mousedown',{bubbles:true,clientX:600,clientY:200,button:0,buttons:1}))`);
 await ev(`document.getElementById('gl').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:600,clientY:200,button:0}))`);res.ctxL=(await st()).l;
 await ev(`document.getElementById('gl').dispatchEvent(new MouseEvent('mousedown',{bubbles:true,clientX:600,clientY:200,button:0,buttons:1}));document.dispatchEvent(new MouseEvent('mouseout',{bubbles:true,relatedTarget:null}))`);res.leaveL=(await st()).l;
 // 4. native drag swallowing the up event
 await ev(`document.getElementById('gl').dispatchEvent(new MouseEvent('mousedown',{bubbles:true,clientX:600,clientY:200,button:0,buttons:1}));window.dispatchEvent(new Event('dragstart',{cancelable:true}))`);res.dragL=(await st()).l;
 // 5. opening a panel (pause) used to be the only cure; make sure a panel still resets keys
 // 6. real gameplay still works: hold W moves the hero, release stops; hold LMB walks, release finishes
 await page.mouse.move(500,300);
 let a=await st();await page.keyboard.down('KeyD');await page.waitForTimeout(500);let b=await st();await page.keyboard.up('KeyD');await page.waitForTimeout(250);let c=await st();
 res.keyMove=Math.hypot(b.x-a.x,b.y-a.y).toFixed(2);res.keyStops=(await st()).keys.length===0&&Math.hypot((await st()).x-c.x,(await st()).y-c.y)<.01;
 await page.mouse.move(560,300);a=await st();await page.mouse.down();await page.waitForTimeout(600);b=await st();await page.mouse.up();
 await page.waitForTimeout(3500);c=await st();
 res.holdMove=Math.hypot(b.x-a.x,b.y-a.y).toFixed(2);res.afterHold={path:c.path,moving:c.moving,l:c.l};
 // 7. clicking on solid rock far from the hero never leaves it walking in place
 const rock=await ev(`(()=>{const f=G.f,pl=G.pl;for(let r=3;r<10;r++)for(let k=0;k<48;k++){const a=k/48*6.283,x=pl.x+Math.cos(a)*r,y=pl.y+Math.sin(a)*r;if(!walkable(f,x,y)&&los(pl.x,pl.y,x-Math.cos(a)*.5,y-Math.sin(a)*.5))return[x,y]}return null})()`);
 res.rock=rock;
 if(rock){await ev(`window.groundPoint=()=>({x:${rock[0]},z:${rock[1]}})`);await page.mouse.move(700,100);await page.mouse.down();await page.waitForTimeout(1500);await page.mouse.up();await page.waitForTimeout(1500);const d=await st();res.afterRock={path:d.path,moving:d.moving,l:d.l}}
 // 8. object in plain sight further than 1.7 tiles is walked to and used
 const obj=await ev(`(()=>{const pl=G.pl;let x=null;for(let a=0;a<6.28&&!x;a+=.2)for(let r=5;r>=3&&!x;r-=.5){const tx=pl.x+Math.cos(a)*r,ty=pl.y+Math.sin(a)*r;if(walkable(G.f,tx,ty)&&los(pl.x,pl.y,tx,ty)&&!blockedAt(tx,ty,.3))x=[tx,ty]}
   if(!x)return null;window.__used=0;const o={x:x[0],y:x[1],act:true,dead:false,kind:'test'};window.interact=function(oo){if(oo===o)window.__used++};G.objs.push(o);return x})()`);
 if(obj){await ev(`window.groundPoint=()=>({x:${obj[0]},z:${obj[1]}})`);await page.mouse.move(640,260);await page.mouse.down();await page.mouse.up();await page.waitForTimeout(3000);res.objUsed=await ev(`window.__used`)}
 console.log(JSON.stringify(res,null,1));console.log(errs.join('\n')||'no errors');await browser.close();
})();
