'use strict';
/* ===== boot ===== */
function startGame(cont){
 let ok=false;
 if(cont)ok=loadGame();
 if(!ok)newGame();
 G.titleCam=null;
 computeStats();
 G.pl=mkPlayer(0,0);G.cd=[0,0,0,0,0];G.heldItem=null;G.dead=false;G.panel=null;G.showAll=false;G.paused=false;
 G.enemies.length=0;G.objs.length=0;G.loot.length=0;G.minions.length=0;G.projs.length=0;G.eprojs.length=0;G.zones.length=0;G.sched.length=0;
 recalc();G.pl.hp=PS.maxLife;G.pl.mp=PS.maxMana;
 refreshPlayerSprite();
 let lost=[];
 let goldLost=0;
 if(P.inDive){for(const e of P.bag.items.slice())if(e.it.dive){lost.push(e.it);contRemove(P.bag,e.it)}P.inDive=false;goldLost=takeGoldPenalty()}
 for(const c of[P.bag,P.safe,P.stash])for(const e of c.items)e.it.dive=false;
 vEnsure();vSim();buildCamp();campAway();
 $('title').style.display='none';$('hud').hidden=false;refreshHud();
 if(goldLost||lost.length)setTimeout(()=>toast(`You fled the Abyss and lost ${lost.length} unsecured item${lost.length===1?'':'s'}${goldLost?' and '+fmt(goldLost)+' gold':''}.`,'#ff9a9a'),600);
 else if(!cont||P.tutorial){
  P.tutorial=0;
  const tips=['Welcome to your camp. Walk with WASD or the mouse.','Press B to build. Raise a Woodcutters\' Camp and more tents, and settlers will move in.','Take a contract from Guild Clerk Mira, then dive through the Abyss Door. Timber, stone and ore come home with you.','Press I for your bag, K for skills, P for the passive tree, V for your camp.'];
  tips.forEach((t,i)=>setTimeout(()=>toast(t,'#ffd98a'),700+i*1800));
 }
 saveGame();
}
function bootTitle(){
 const f=genFloor(7);G.f=f;buildFloorMesh(f);G.titleT=0;G.mode='title';
 G.titleCam=dt=>{G.titleT+=dt;const a=G.titleT*.12,cx=f.start.cx+Math.cos(a)*5,cy=f.start.cy+Math.sin(a)*3.5;updateCamera(cx,cy,dt);updateParticles(dt)};
}
function boot(){
 loadOpt();audSetup();
 const ok=initRender($('gl'));
 initPanels();setupInput();fitFx();buildTitle();
 if(!ok){$('tMsg').textContent='WebGL is required to run this game and could not start in this browser.';$('tNew').disabled=true;$('tCont').disabled=true}
 else bootTitle();
 requestAnimationFrame(frame);
 setInterval(()=>{if(G.mode==='town'&&P&&!G.dead&&!G.panel)saveGame()},30000);
}
boot();
