window.SIM=function(acc,runs,opt={}){
 const out=[];
 for(let run=0;run<runs;run++){
  sel.mode=opt.mode||"clear"; newGame(true); let bt=[], minHp=99;
  const round=()=>{ const res=[]; for(let i=0;i<3;i++){ const ok=Math.random()<acc; res.push({ok,lv:1+((Math.random()*3)|0)}); G.quizTotal++; if(ok){G.quizRight++; G.ult=Math.min(ultNeed(),G.ult+1);} }
   const R=roundReward(res,G.streak,G.quizRight/G.quizTotal,hasCore("scholar")); G.gold+=R.gold+Math.round((G.wavePay||0)*WAVE_PAY_MUL[Math.min(R.right,3)]); G.wavePay=0; G.bonusDue=(G.bonusDue||0)+R.nudge; while(G.bonusDue>0){ G.bonusDue--; const b=pick(BONUS.filter(x=>x.id!=='ticket')); if(b.id==='cat') G.freeSpins+=2; else if(b.id==='chain') G.chain=true; else if(b.id==='scope') G.scopeN+=2; else if(b.id==='vaccine'){G.baseMax+=2;G.baseHp=Math.min(G.baseMax,G.baseHp+6);} else if(b.id==='magnet') G.magnet=true; } G.streak=R.streak; };
  round();
  for(let w=0; w<(opt.maxW||25) && !G.over; w++){
   let guard=0;
   while(G.gold>=spinCost() && guard++<40){
    if(fullUnits()){ G.mergeMode=true; const L=G.allies.filter(u=>u.lv<MAX_LV).sort((a,b)=>a.lv-b.lv); if(L.length>=2) mergeUnits(L[1],L[0]); fusionQueue.length=0; }
    const cost=spinCost(); if(G.freeSpin) G.freeSpin=false; else if(G.freeSpins>0) G.freeSpins--; G.gold-=cost; G.firstSpin=true; G.spins++; G.wSpin=(G.wSpin||0)+1; reels=[0,1,2].map(()=>[randSym(),randSym(),randSym()]);
    let wins=evaluate(gridOf());
    if(!wins.length && G.nudges>0){ G.nudges--; const c=(Math.random()*3)|0; reels[c].shift(); reels[c].push(randSym()); wins=evaluate(gridOf()); }
    for(const x of wins){ const cls=x.allWild?pick(CLS_IDS):x.cls; let n=1; if(hasCore("double")&&!G.doubleUsed){n=2;G.doubleUsed=true;} for(let k=0;k<n;k++) summon(cls,{bonus:x.allWild?3:0, wild:x.allWild}); }
    if(G.spins>=G.coreNext){ G.coreGot++; G.coreNext+=coreGap(G.coreGot); const left=CORES.filter(c=>!G.cores.includes(c.id)&&c.id!=="exclude"); if(left.length){ const c=pick(left); G.cores.push(c.id); if(c.id==="fortify"){G.baseMax+=8;G.baseHp+=8;} } else takeResearch(pick(RESEARCH)); }
    while(promoQueue.length){ const u=promoQueue.shift(); if(!u.branch){ const o=promoOptions(u); applyPromo(u,pick(o)); } }
   }
   startBattle(); let t=0;
   while(G.phase==="battle" && t<300){ update(1/30); t+=1/30; if(G.ult>=ultNeed()) useUlt(); }
   bt.push(Math.round(t)); minHp=Math.min(minHp,G.baseHp);
   if(!G.over) round();
  }
  out.push({w:G.cleared?"CLEAR":G.wave, hp:G.baseHp, btime:Math.round(G.btime||0), acc:accPct(), quiz:G.quizTotal, bt:bt.join(","), top:G.allies.map(u=>u.lv).sort((a,b)=>b-a).slice(0,4).join("/")});
 }
 return out;
};
