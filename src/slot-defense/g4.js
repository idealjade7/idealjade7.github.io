// ================= 화면 갱신 =================
function ui(){
 if(!G) return;
 $("hBadge").textContent=`${G.mode==="endless"?"♾️ 무한 · ":""}${G.grade}학년 · ${G.allUnits?"전 범위":G.units.map(u=>QDATA[G.grade].units[u-1].split(" ")[0]).join("·")}`;
 $("hWaveN").textContent=Math.min(G.wave, G.mode==="clear"?CLEAR_WAVE:999); $("hWaveMax").textContent=G.mode==="endless"?"":`/${CLEAR_WAVE}`;
 $("hHp").textContent=`${G.baseHp}/${G.baseMax}`; $("hGold").textContent=G.gold; $("hUnits").textContent=`${G.allies.length}/${cap()}`;
 $("hCore").textContent=5-(G.spins%5);
 $("hBoss").className="hb boss"+(isBossWave(G.wave)?"":" hidden");
 const cost=spinCost();
 $("spinCost").textContent=G.feverT>0?`🔥 피버 ${Math.ceil(G.feverT)}초!`:cost===0?(G.freeSpins>0&&!G.freeSpin?`🎁 공짜! (${G.freeSpins})`:"공짜!"):`${cost}골드`;
 synUpdate(); drawSyn();
 $("spinBtn").disabled=!canSpin();
 { const idle = G.phase==="prep" && !G.over && spinCost()>0 && G.gold>=spinCost()*3 && (!fullUnits()||G.mergeMode);
   $("spinBtn").classList.toggle("nudgeMe", idle && (G.learn || G.wave<=3));
   if(idle && G.learn && G.prepOn && G.prepT<PREP_SEC-6 && G.goldHintW!==G.wave){ G.goldHintW=G.wave; toast("💰 골드가 남았어요! 스핀을 돌려 선생님을 더 모아요"); } }
 $("nudgeN").textContent=G.bonusDue>0?`${G.bonusDue}장 대기`:[G.scopeN>0?`🔭×${G.scopeN}`:"",G.chain?"⚛️":"",G.magnet?"🧲":""].filter(Boolean).join(" ")||"-";
 const prep=G.phase==="prep" && !G.over;
 $("battleBtn").disabled=!prep||spinning; $("mergeBtn").disabled=!prep;
 $("battleBtn").innerHTML=G.phase==="battle"?"⚔️ 전투 중…":G.prepOn?`✅ 준비 완료!<small>${Math.ceil(G.prepT)}초 뒤 자동 시작 · ${G.learn?"스핀으로 선생님을 충분히 모았나요?":`지금 누르면 +${Math.floor(G.prepT/5)}골드`}</small>`:`${isBossWave(G.wave)?"👑 보스전":"⚔️ 전투"} 시작<small>정산 퀴즈 뒤 시작</small>`;
 $("mergeBtn").style.display=feat("merge")?"":"none"; $("syn").style.display=feat("syn")?"":"none";
 $("mergeBtn").classList.toggle("on",G.mergeMode);
 $("labBtn").disabled=!prep||G.gold<labCost(); $("labBtn").innerHTML=`🔬 연구소 <b>${labCost()}골드</b>`; $("labBtn").style.display=feat("core")&&!isClearMode()?"":"none";   // 연구소는 무한 모드에서만
 $("mergeBtn").innerHTML=`🔁 자동 합체 <small>(시너지 ${synFull()}명까지 배치)</small> <b>${G.mergeMode?"ON":"OFF"}</b>`;
 $("speedBtn").textContent=G.speed===2?"▶▶ 2배속":"▶ 1배속";
 const LR=G.lastRound;
 $("roundInfo").innerHTML = LR ? `지난 정산 <span style="letter-spacing:1px">${LR.pips}</span> <b>${LR.right}/${ROUND_N}</b> · +${LR.gold}골드${LR.nudge?` · 🃏 보너스 카드 +${LR.nudge}`:""}` : `웨이브를 막을 때마다 ${ROUND_N}문제!`;
 $("accInfo").innerHTML = `정답률 <b>${G.quizTotal?accPct()+"%":"-"}</b> · 연속 정답 <b>${G.streak}</b>${G.quizTotal&&accTier(G.quizRight/G.quizTotal).mul>1?` · 보너스 ×${accTier(G.quizRight/G.quizTotal).mul}`:""}`;
 const need=ultNeed();
 $("ultPips").innerHTML=Array.from({length:need},(_,i)=>`<span class="pip u ${i<G.ult?"on":""}"></span>`).join("");
 $("ultBtn").disabled=!(G.phase==="battle" && G.ult>=need);
 $("cores").innerHTML=G.cores.map(id=>{ const c=CORES.find(x=>x.id===id); return `<div class="core" title="${esc(c.n)}: ${esc(c.d)}${id==="exclude"&&G.excluded?` (제외: ${CLS[G.excluded].name})`:""}">${c.ic}</div>`; }).join("") || `<span class="mini">💎 코어: 스핀 ${G.coreNext}번째에 1개</span>`;
 $("cores").innerHTML+=RESEARCH.filter(r=>G.res&&G.res[r.id]).map(r=>`<div class="core" title="${esc(r.n)} ${G.res[r.id]}단계: ${esc(r.d)}">${r.ic}<sub style="font-size:10px">${G.res[r.id]}</sub></div>`).join("");
 drawReels();
}
let toastT=0;
function toast(msg){ if(G&&G.sim) return; const t=$("toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove("show"),2600); }
let banT=0;
function banner(msg, red){ if(G&&G.sim) return; const b=$("banner"); b.textContent=msg; b.className="show"+(red?" red":""); clearTimeout(banT); banT=setTimeout(()=>b.className="",1800); }
function flash(){ const f=$("flash"); f.classList.remove("go"); void f.offsetWidth; f.classList.add("go"); }
function successFx(txt){ if(G&&G.sim) return; flash(); const s=$("stamp"); s.textContent=txt; s.classList.remove("go"); void s.offsetWidth; s.classList.add("go"); }
const anyOverlay = () => [...document.querySelectorAll(".overlay")].some(o=>!o.classList.contains("hidden"));
const pausingOverlay = () => ["lobby","guideOv","wrongOv","rankOv","resultOv","dexOv"].some(id=>!$(id).classList.contains("hidden"));
function show(id){ $(id).classList.remove("hidden"); closeTip(); }
function hide(id){ $(id).classList.add("hidden"); }
// 시너지 표시 (같은 직업 2명·4명)
function drawSyn(){
 const {L,c}=synLevels(); const el=$("syn"); if(!el) return;
 el.innerHTML=CLS_IDS.filter(k=>c[k]).map(k=>{ const lv=L[k], tip=isClearMode()?`${CLS[k].name} ${c[k]}명 · 2명: ${SYN[k][1]}`:`${CLS[k].name} ${c[k]}명 · 2명: ${SYN[k][1]} / 4명: ${SYN[k][2]}`, nx=c[k]<2?2:c[k]<synFull()?synFull():0; return `<span class="sy l${lv}${nx&&nx-c[k]===1?" near":""}" data-k="${k}">${CLS[k].ic}${c[k]}${nx?`<small>/${nx}</small>`:""}${lv?`<b>${"★".repeat(lv)}</b>`:""}</span>`; }).join("") || "";
}
// 시너지 칸에 마우스를 올리거나 누르면 자세한 정보가 떠요
function synTipHtml(k){
 const {L,c}=synLevels(), n=c[k]||0, lv=L[k]||0, full=synFull(), C=CLS[k];
 const rows=[[2,SYN[k][1],1]].concat(isClearMode()?[]:[[4,SYN[k][2],2]]).map(([need,txt,l])=>`<div class="st-row${lv>=l?" on":""}">${lv>=l?"✅":"⬜"} <b>${need}명 ${"★".repeat(l)}</b> ${esc(txt)}</div>`).join("");
 const mem=G.allies.filter(u=>u.cls===k).map(u=>`${esc(u.branch?u.br.name:C.t+"쌤")} Lv${u.lv}`).join(" · ");
 const nx=synNext(k);
 return `<div class="st-h">${C.ic} ${esc(C.name)} <span>${n}명${n<full?` / ${nx?nx+"명 더 모으면 "+(n<2?"★":"★★"):""}`:" · 최대 시너지"}</span></div>${rows}<div class="st-m">${mem||"아직 없어요"}</div><div class="st-f">${isClearMode()?"도전 모드는 2명(★)까지 · 무한 모드는 4명(★★)까지":"2명 ★ · 4명 ★★"}</div>`;
}
(function(){ const box=document.getElementById("syn"); if(!box) return; let tip=document.getElementById("synTip");
 if(!tip){ tip=document.createElement("div"); tip.id="synTip"; tip.className="hidden"; document.body.appendChild(tip); }
 let cur=null;
 const showTip=el=>{ const k=el.dataset.k; if(!k||!G) return; cur=el; tip.innerHTML=synTipHtml(k); tip.classList.remove("hidden"); const r=el.getBoundingClientRect(), tw=tip.offsetWidth, th=tip.offsetHeight;
  let x=Math.min(innerWidth-tw-6, Math.max(6, r.left+r.width/2-tw/2)), y=r.top-th-8; if(y<6) y=r.bottom+8; tip.style.left=x+"px"; tip.style.top=y+"px"; };
 const hideTip=()=>{ cur=null; tip.classList.add("hidden"); };
 box.addEventListener("mouseover",e=>{ const el=e.target.closest(".sy"); if(el) showTip(el); });
 box.addEventListener("mouseout",e=>{ const el=e.target.closest(".sy"); if(el && !el.contains(e.relatedTarget)) hideTip(); });
 box.addEventListener("click",e=>{ const el=e.target.closest(".sy"); if(!el) return; e.stopPropagation(); if(cur===el && !tip.classList.contains("hidden")) hideTip(); else showTip(el); });
 document.addEventListener("click",e=>{ if(!e.target.closest(".sy")) hideTip(); });
})();
// 컷인: MVP·전직·각성 때 선생님이 화면을 가로질러 들어와요
let cutT=0;
function cutin(u, title, sub){
 if(!G||G.sim) return; const el=$("cutin"); if(!el) return;
 el.innerHTML=""; const cv2=unitCard(u.cls,u.tier,u.branch); el.appendChild(cv2);
 el.insertAdjacentHTML("beforeend",`<div><b>${esc(title)}</b><span>${esc(CLS[u.cls].t)}쌤 · ${esc(sub)}</span></div>`);
 el.classList.remove("go"); void el.offsetWidth; el.classList.add("go");
}
function toggleMerge(v){ if(!G||G.phase!=="prep") return; G.mergeMode=v!=null?v:!G.mergeMode; toast(G.mergeMode?"🔁 자동 합체 ON: 슬롯에서 뽑은 유닛이 같은 직업 유닛에 바로 합쳐져요":"🔁 자동 합체 OFF: 뽑은 유닛이 새 칸에 따로 나와요"); ui(); }

// ================= 정산 퀴즈 (웨이브가 끝나면 3문제) =================
let QZ=null, ROUND=null;
function startRound(title){ if(!G) return; ROUND={res:[], title}; G.prepOn=false; openQuiz(); }
function roundPips(){ return ROUND.res.map(r=>r.ok?"✅":"❌").join("")+"⬜".repeat(ROUND_N-ROUND.res.length); }
let ACC_HI=1.15, ACC_MID=1.05, PERF=10;
function accTier(acc){ return acc>=.9?{mul:ACC_HI,n:"우등생 보너스 (정답률 90% 이상)"}:acc>=.75?{mul:ACC_MID,n:"성실 보너스 (정답률 75% 이상)"}:{mul:1,n:""}; }
// 보상: ① 정답 수 ② 연속 정답(판 전체로 이어져요) ③ 이번 판 누적 정답률
const MIN_ROUND_GOLD = 10;   // 3문제를 다 틀려도 기본 10골드는 받아요
function roundReward(res, streakBefore, accTotal, scholar){
 const right=res.filter(r=>r.ok).length;
 const base=res.reduce((s,r)=>s+(r.ok?GOLD_LV[r.lv]+(scholar?4:0):0),0);
 let st=streakBefore, hits=0; for(const r of res){ if(r.ok){ st++; if(st%5===0) hits++; } else st=0; }
 const perfect = right===res.length ? PERF : 0;
 const sGold=hits*10, nudge=hits;
 const at=accTier(accTotal), sub=base+sGold+perfect, gold=Math.max(MIN_ROUND_GOLD, Math.round(sub*at.mul));
 return {right, base, perfect, hits, sGold, nudge, mul:at.mul, mulName:at.n, mulGold:gold-sub, gold, ult:right, streak:st};
}
function openQuiz(mode, cb){
 if(!G) return;
 const P=pickQuestion();
 const q=P.q, order=shuffle([0,1,2,3]);
 QZ={q, order, ans:order.indexOf(q[4]), mode:mode||"round", review:P.review, done:false, cb};
 $("qTitle").innerHTML = `🎯 ${esc(ROUND.title)} ${ROUND.res.length+1}/${ROUND_N} <span style="font-size:15px;letter-spacing:1px">${roundPips()}</span>`;
 $("qUnit").textContent=shortUnit(G.grade,q[0]);
 $("qReview").classList.toggle("hidden",!P.review);
 const lv=$("qLv"); lv.textContent=`${LVN[q[1]]} · ${GOLD_LV[q[1]]}골드`; lv.className="tag lv"+q[1];
 $("qText").textContent=q[2];
 const box=$("qChoices"); box.innerHTML="";
 order.forEach((oi,i)=>{ const b=document.createElement("button"); b.className="choice"; b.innerHTML=`<span class="n">${i+1}</span><span>${esc(q[3][oi])}</span>`; b.onclick=()=>answer(i); box.appendChild(b); });
 $("qFeed").innerHTML=""; $("qBtns").classList.add("hidden");
 show("quizOv");
}
function answer(i){
 if(!QZ || QZ.done) return; QZ.done=true;
 const ok=i===QZ.ans, q=QZ.q;
 [...$("qChoices").children].forEach((b,j)=>{ b.disabled=true; if(j===QZ.ans) b.classList.add("right"); if(j===i&&!ok) b.classList.add("wrong"); });
 G.quizTotal++; G.qN++; recordQ(q,ok);
 if(ok){ G.quizRight++; G.ult=Math.min(ultNeed(),G.ult+1); SFX.ok(); }
 else { SFX.bad();
  G.wrongs.push({q:q[2], ans:q[3][q[4]], mine:q[3][QZ.order[i]], exp:q[5], unit:q[0]});
  G.wrongRun[q[0]]=(G.wrongRun[q[0]]||0)+1;
  if(!QZ.review) G.review.push({q, due:G.qN+3+((Math.random()*3)|0)}); }
 ROUND.res.push({ok, lv:q[1]});
 const st=G.streak+ROUND.res.reduce((s,r,k)=>s,0);
 let run=G.streak; for(const r of ROUND.res) run=r.ok?run+1:0;
 const head = ok?(run>=3?`정답! 🔥 ${run}연속!`:"정답!"):"아쉬워요!";
 $("qTitle").innerHTML=`🎯 ${esc(ROUND.title)} ${ROUND.res.length}/${ROUND_N} <span style="font-size:15px;letter-spacing:1px">${roundPips()}</span>`;
 $("qFeed").innerHTML=`<div class="feedback ${ok?"":"bad"}"><b>${head}</b> <span class="gain">${roundPips()}</span><br>${!ok?`정답: <b style="font-size:16px;color:var(--ok)">${esc(q[3][q[4]])}</b><br>`:""}💡 ${esc(q[5])}</div>`;
 const nb=$("qNext");
 $("qBtns").classList.remove("hidden");
 nb.textContent = ROUND.res.length>=ROUND_N ? "결과 보기 (Enter)" : `다음 문제 ${ROUND.res.length+1}/${ROUND_N} (Enter)`;
 nb.disabled=false;
 setTimeout(()=>nb.focus(),30);
 ui();
}
function quizNext(){
 if(!QZ||!QZ.done) return;
 if(ROUND.res.length<ROUND_N){ openQuiz(); return; }
 hide("quizOv"); QZ=null; finishRound();
}
function finishRound(){
 const R=roundReward(ROUND.res, G.streak, G.quizRight/Math.max(1,G.quizTotal), hasCore("scholar"));
 const wp=G.wavePay||0, wm=G.learn?1:WAVE_PAY_MUL[Math.min(R.right,3)], wGold=Math.round(wp*wm); G.wavePay=0;
 G.gold+=R.gold+wGold; G.bonusDue=(G.bonusDue||0)+R.nudge; G.streak=R.streak;
 if(hasCore("combo") && R.right===ROUND_N){ G.freeSpin=true; G.nextAtkBuff=true; }
 G.lastRound={pips:roundPips(), right:R.right, gold:R.gold+wGold, nudge:R.nudge};
 if(R.right===ROUND_N){ G.perfects++; if(G.perfects>=3) achGet("perfect3"); successFx("퍼펙트!"); SFX.jackpot(); } else SFX.coin();
 const row=(ic,name,val,on)=>`<tr style="opacity:${on?1:.4}"><td style="text-align:left">${ic} ${name}</td><td class="tm" style="text-align:right">${val}</td></tr>`;
 $("cardTitle").textContent=`🎯 ${ROUND.title} 결과`;
 $("cardSub").innerHTML=`<span style="font-size:26px;letter-spacing:2px">${roundPips()}</span><br><b style="font-size:20px;color:var(--gold)">${R.right} / ${ROUND_N} 정답</b> · 지금 ${G.streak}연속`;
 $("cardList").innerHTML=`<table class="ranks" style="max-width:500px;font-size:16px">
  ${wp?row("🛡️",`웨이브 방어 보상 (정답 0개 60% · 1개 80% · 2개↑ 100%${G.learn?" · 학습 모드는 항상 100%":""})`,`+${wGold}골드${wGold<wp?` <small style="color:#ff9a9a">(-${wp-wGold})</small>`:""}`,true):""}
  ${row("①","정답 수 (기초 12 · 보통 14 · 도전 16골드)",`+${R.base}골드`,R.base>0)}
  ${row("🎯","퍼펙트 (3문제 모두 정답)",R.perfect?"+10골드":"3/3이면 +10",R.perfect>0)}
  ${row("②","연속 정답 5개마다 (판 전체로 이어져요)",R.hits?`+${R.sGold}골드 · 🃏 보너스 카드 ${R.nudge}장`:`다음까지 ${5-(G.streak%5)}개`,R.hits>0)}
  ${row("③",R.mulName||"정답률 보너스 (75%↑ ×1.05, 90%↑ ×1.15)",R.mul>1?`×${R.mul} (+${R.mulGold}골드)`:`지금 ${accPct()}%`,R.mul>1)}
  ${row("📢","개념 폭격 게이지",`+${R.ult}칸`,R.ult>0)}
  ${hasCore("combo")&&R.right===ROUND_N?row("🔥","과학 콤보 코어","다음 스핀 공짜 · 공속 +25%",true):""}
  <tr><td style="text-align:left;font-family:'Do Hyeon';font-size:19px;color:var(--gold)">합계</td><td class="tm" style="text-align:right;font-size:20px;color:var(--gold)">+${R.gold+wGold}골드${R.nudge?` · 너지 +${R.nudge}`:""}</td></tr></table>`;
 $("cardExtra").innerHTML=`<button class="btn" id="roundGo">🎰 준비 시간 시작! (${PREP_SEC}초)</button>`;
 show("cardOv");
 $("roundGo").onclick=()=>{ hide("cardOv"); ROUND=null; beginPrep(); };
 setTimeout(()=>{ const b=$("roundGo"); if(b) b.focus(); },50);
 ui();
}
$("qNext").onclick=quizNext;

// 준비 시간 시작: 새 기능 안내 → 저장 → 타이머
function unlockCard(title, sub, extra, next){
 $("cardTitle").textContent=title; $("cardSub").innerHTML=sub; $("cardList").innerHTML=extra||"";
 $("cardExtra").innerHTML=`<button class="btn" id="unlockGo">좋아요!</button>`; show("cardOv"); $("unlockGo").onclick=()=>{ hide("cardOv"); next(); };
}
function beginPrep(skipTips){
 if(!G) return;
 const start=()=>{ G.prepT=PREP_SEC; G.prepOn=true; saveGame(); ui(); banner(G.starter>0?`🎰 시작 뽑기! 공짜 스핀 ${G.starter}번으로 선생님을 모아요`:`준비 시간 ${PREP_SEC}초! 다 되면 ✅ 준비 완료`); };
 if(!skipTips){
  if(G.learn){
   if(G.wave===2 && !G.tip2){ G.tip2=true; store.set("slot-tip-fuse",1); showFuseTip(); return; }
   if(G.wave===3 && !G.tip3){ G.tip3=true; return unlockCard("🔓 새 기능: 상성 · 다음 웨이브 예고","몬스터마다 성질이 있어요. <b style='color:var(--gold)'>약점 직업</b>으로 때리면 피해 1.6배 「효과 굉장!」<br>오른쪽 위 <b style='color:#ff9ad0'>🔮 다음 웨이브 예고</b>에서 몬스터와 약점 직업을 미리 볼 수 있어요.","",start); }
   if(G.wave===4 && !G.tip4){ G.tip4=true; return unlockCard("🔓 새 기능: 코어 · 시너지","<b style='color:var(--gold)'>💎 코어</b>: 스핀 5번마다 유물 3개 중 1개를 골라요.<br><b style='color:var(--gold)'>시너지</b>: 같은 직업이 2명이면 ★ 보너스!"+(isClearMode()?"":" 4명이면 ★★!")+" (오른쪽 아래 표시)","",start); }
  } else if(!store.get("slot-tip-fuse",0)){ store.set("slot-tip-fuse",1); showFuseTip(); return; }
 }
 start();
}

// ================= 이어하기 (같은 기기 · 오늘만) =================
function saveGame(){
 if(!G||G.sim||G.over) return;
 const d={v:1, day:todayStr(), grade:G.grade, mode:G.mode, units:G.units, wave:G.wave, gold:G.gold, baseHp:G.baseHp, baseMax:G.baseMax, capBase:G.capBase, wavePay:G.wavePay||0,
  cores:G.cores, excluded:G.excluded, labN:G.labN||0, nudges:0, bonusDue:G.bonusDue||0, scopeN:G.scopeN||0, chain:!!G.chain, magnet:!!G.magnet, streak:G.streak, ult:G.ult, quizTotal:G.quizTotal, quizRight:G.quizRight, qN:G.qN,
  review:G.review.map(r=>({id:r.q[6],due:r.due})), qUsed:[...G.qUsed].map(q=>q[6]), wrongRun:G.wrongRun, wrongs:G.wrongs.slice(-30), time:G.time, btime:G.btime||0, freeSpins:G.freeSpins, freeSpin:G.freeSpin, perfects:G.perfects,
  spins:G.spins, coreDue:G.coreDue, coreNext:G.coreNext, coreGot:G.coreGot, res:G.res, lastRound:G.lastRound, learn:G.learn, resumes:G.resumes, starter:G.starter||0, starterDone:!!G.starterDone, tips:[G.tip2,G.tip3,G.tip4], speed:G.speed, mergeMode:G.mergeMode,
  allies:G.allies.map(u=>({cls:u.cls,lv:u.lv,eng:u.eng,branch:u.branch,trait:u.trait,col:u.col,row:u.row,triAsked:!!u.triAsked}))};
 store.set("slot-save", d);
}
function loadSave(){ const d=store.get("slot-save",null); return d && d.v===1 && d.day===todayStr() ? d : null; }
function clearSave(){ try{ localStorage.removeItem("slot-save"); }catch(e){} }
function resumeGame(){
 const d=loadSave(); if(!d) return;
 sel.grade=d.grade; sel.mode=d.mode; sel.units[d.grade]=d.units.slice();
 newGame(); store.set("slot-plays", Math.max(0,store.get("slot-plays",1)-1));
 Object.assign(G,{wave:d.wave, gold:d.gold, baseHp:d.baseHp, baseMax:d.baseMax, capBase:d.capBase, wavePay:d.wavePay||0, cores:d.cores, excluded:d.excluded, labN:d.labN||0, nudges:0, bonusDue:d.bonusDue||0, scopeN:d.scopeN||0, chain:!!d.chain, magnet:!!d.magnet, streak:d.streak, ult:d.ult,
  quizTotal:d.quizTotal, quizRight:d.quizRight, qN:d.qN, wrongRun:d.wrongRun, wrongs:d.wrongs, time:d.time, btime:d.btime||0, freeSpins:d.freeSpins, freeSpin:d.freeSpin, perfects:d.perfects,
  spins:d.spins, coreDue:d.coreDue, coreNext:d.coreNext||G.coreNext, coreGot:d.coreGot||0, res:d.res||{}, lastRound:d.lastRound, learn:d.learn, resumes:(d.resumes||0)+1, starter:d.starter||0, starterDone:d.starterDone!==false, speed:d.speed||1, mergeMode:!!d.mergeMode});
 [G.tip2,G.tip3,G.tip4]=d.tips||[];
 const byId={}; for(const q of G.pool) byId[q[6]]=q;
 G.review=(d.review||[]).filter(r=>byId[r.id]).map(r=>({q:byId[r.id],due:r.due}));
 G.qUsed=new Set((d.qUsed||[]).map(id=>byId[id]).filter(Boolean));
 G.allies=[];
 for(const a of d.allies){ const u=addUnit(a.cls,{lv:a.lv}); u.eng=a.eng||[]; u.branch=a.branch; u.trait=a.trait; u.triAsked=a.triAsked; setCell(u,a.col,a.row,true); u.skN=SKILLS[a.cls].filter(s=>a.lv>=s.lv).length; u.aw=awakeOf(a.lv); u.maxed=a.lv>=MAX_LV; calcStats(u); u.hp=u.maxHp; }
 promoQueue=[]; fusionQueue=[];
 if(G.excluded) reelsInit();
 G.synSig=""; synUpdate(); G.nextSpec=buildWave(G.wave);
 hide("lobby"); ui(); Music.set("prep"); SFX.start();
 banner(`▶ 이어하기! 웨이브 ${G.wave}부터 (${G.resumes}번째 이어하기)`);
 beginPrep(true);
}
// ================= 플레이 기록 (익명) =================
function sendStats(result){
 if(!G||G.sim||G.statSent) return; G.statSent=true;
 const rec={result, mode:G.mode, grade:G.grade, all:G.allUnits?1:0, wave:G.wave, acc:accPct(), quiz:G.quizTotal, time:Math.round(G.time), btime:Math.round(G.btime||0), resumes:G.resumes||0,
  gold:G.gold, spins:G.spins, lab:G.labN||0, units:G.allies.length, maxLv:G.allies.reduce((m,u)=>Math.max(m,u.lv),0), dex:DEX.size, learn:G.learn?1:0, base:G.baseHp, at:new Date().toISOString(), ver:"7"};
 try{ fetch(`${RANK_DB_URL}/slot_stats.json`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(rec)}).catch(()=>{}); }catch(e){}
}

// D. 처음 한 번만: 다른 직업끼리도 합칠 수 있다는 안내
function showFuseTip(){
 $("cardTitle").textContent="🧬 융합의 비밀!";
 $("cardSub").innerHTML="유닛을 끌어서 <b>다른 유닛 위에 겹치면 합체</b>돼요.<br><b style='color:#7dffb0'>다른 직업끼리 합쳐서 Lv.10을 넘기면 새로운 융합 직업</b>이 돼요!";
 const list=$("cardList"); list.innerHTML="";
 const box=document.createElement("div"); box.className="absorbBox";
 box.appendChild(unitCard("warrior",0,null)); box.insertAdjacentHTML("beforeend",`<span class="ar">+</span>`); box.appendChild(unitCard("mage",0,null)); box.insertAdjacentHTML("beforeend",`<span class="ar">➜</span>`);
 const r=document.createElement("div"); r.style.textAlign="center"; r.appendChild(unitCard("warrior",2,"h_mage")); r.insertAdjacentHTML("beforeend",`<div style="font-family:'Do Hyeon';color:#7dffb0;font-size:18px">🧬 마검사</div>`); box.appendChild(r);
 list.appendChild(box);
 $("cardExtra").innerHTML=`<div class="cnt">끄는 동안 초록 🧬 동그라미가 보이는 유닛이 융합할 수 있는 상대예요. 결과는 말풍선으로 미리 보여 줘요.</div><button class="btn" id="tipGo">알겠어요! 준비 시간 시작</button>`;
 show("cardOv");
 $("tipGo").onclick=()=>{ hide("cardOv"); beginPrep(true); };
}

// ================= 코어 선택 =================
// 🃏 개념 보너스 카드: 연속 정답 5개마다 3장 중 1장
function openBonusPick(){
 if(!G||G.bonusDue<=0||anyOverlay()) return;
 const opts=shuffle(BONUS.slice()).slice(0,3);
 $("cardTitle").textContent="🃏 개념 보너스 카드"; $("cardSub").textContent="연속 정답 5개 달성! 카드 1장을 고르세요.";
 $("cardExtra").innerHTML=""; const list=$("cardList"); list.innerHTML="";
 for(const b of opts){ const c=document.createElement("div"); c.className="card bonus"; c.innerHTML=`<div class="ic">${b.ic}</div><div class="nm">${esc(b.n)}</div><div class="ds">${esc(b.d)}</div>`; c.onclick=()=>{ G.bonusDue--; hide("cardOv"); takeBonus(b); }; list.appendChild(c); }
 show("cardOv"); SFX.win();
}
function takeBonus(b){
 if(b.id==="cat"){ G.freeSpins+=2; toast("🧪 촉매! 공짜 스핀 2번"); SFX.coin(); }
 else if(b.id==="chain"){ G.chain=true; toast("⚛️ 연쇄 반응 준비! 다음 당첨은 2배"); SFX.win(); }
 else if(b.id==="scope"){ G.scopeN=(G.scopeN||0)+2; toast("🔭 망원경! 다음 스핀 2번은 별이 잘 나와요"); SFX.win(); }
 else if(b.id==="vaccine"){ G.baseMax+=2; G.baseHp=Math.min(G.baseMax,G.baseHp+6); toast("💉 백신! 기지 튼튼"); SFX.heal&&SFX.heal(); }
 else if(b.id==="magnet"){ G.magnet=true; toast("🧲 자석! 다음 전투는 처치하면 가끔 +1골드"); SFX.coin(); }
 else if(b.id==="ticket"){ return openTicketPick(); }
 ui();
}
function openLab(){
 if(!G||G.phase!=="prep"||anyOverlay()||isClearMode()) return;
 const cost=labCost(); if(G.gold<cost){ toast(`🔬 연구소는 ${cost}골드가 필요해요`); return; }
 $("cardTitle").textContent=`🔬 연구소 (${cost}골드)`; $("cardSub").textContent="남는 골드로 연구 코어를 사요. 살 때마다 25골드씩 비싸져요.";
 $("cardExtra").innerHTML=`<button class="btn sec2" id="labNo">그만두기</button>`; const list=$("cardList"); list.innerHTML="";
 for(const r of shuffle(RESEARCH.slice()).slice(0,3)){ const lv=G.res[r.id]||0, c=document.createElement("div"); c.className="card"; c.innerHTML=`<div class="ic">${r.ic}</div><div class="nm">${esc(r.n)}${lv?` ★${lv+1}`:""}</div><div class="ds">${esc(r.d)}</div>`;
  c.onclick=()=>{ if(G.gold<cost) return; G.gold-=cost; G.labN=(G.labN||0)+1; hide("cardOv"); takeResearch(r); SFX.win(); toast(`${r.ic} ${r.n} ${lv+1}단계!`); ui(); }; list.appendChild(c); }
 show("cardOv"); $("labNo").onclick=()=>hide("cardOv");
}
function openTicketPick(){
 $("cardTitle").textContent="🎫 지정 소환권"; $("cardSub").textContent="소환할 선생님을 고르세요. 융합 전직을 계획해 보세요!";
 $("cardExtra").innerHTML=""; const list=$("cardList"); list.innerHTML="";
 for(const k of CLS_IDS.filter(c=>c!==G.excluded)){ const C=CLS[k], d=document.createElement("div"); d.className="card"; d.appendChild(unitCard(k,1));
  const nx=synNext(k); d.insertAdjacentHTML("beforeend",`<div class="nm">${C.t}쌤</div><div class="ds">${esc(C.name)}${nx===1?`<br><b style="color:#ffcf3f">★ 시너지 완성!</b>`:""}</div>`);
  d.onclick=()=>{ hide("cardOv"); const before=G.allies.length; const u=summon(k); if(u){ banner(`🎫 ${C.t}쌤(${C.name}) 소환!`); SFX.win(); } ui(); }; list.appendChild(d); }
 show("cardOv");
}
function openCorePick(){
 if(!G||G.coreDue<=0||anyOverlay()) return;
 const left=CORES.filter(c=>!G.cores.includes(c.id));
 const opts=shuffle(left.slice()).slice(0,3);
 const resOpts=shuffle(RESEARCH.slice()).slice(0,3-opts.length);
 $("cardTitle").textContent=opts.length?"💎 코어 선택":"🔬 연구 코어 선택"; $("cardSub").textContent=(opts.length?"코어(유물) 1개를 고르세요. 판이 끝날 때까지 효과가 계속돼요.":"고유 코어를 모두 모았어요! 이제 연구 코어를 겹쳐 쌓아 더 강해져요.")+` (다음 코어: 스핀 ${G.coreNext}번째)`;
 $("cardExtra").innerHTML="";
 const list=$("cardList"); list.innerHTML="";
 const mk=(ic,n,d,fn)=>{ const c=document.createElement("div"); c.className="card"; c.innerHTML=`<div class="ic">${ic}</div><div class="nm">${esc(n)}</div><div class="ds">${esc(d)}</div>`; c.onclick=fn; list.appendChild(c); };
 for(const c of opts) mk(c.ic,c.n,c.d,()=>{ G.coreDue--; hide("cardOv"); takeCore(c); });
 for(const r of resOpts){ const lv=G.res[r.id]||0; mk(r.ic,`${r.n}${lv?` ★${lv+1}`:""}`,r.d,()=>{ G.coreDue--; hide("cardOv"); takeResearch(r); SFX.win(); toast(`${r.ic} ${r.n} ${lv+1}단계!`); ui(); }); }
 show("cardOv");
}
function takeCore(c){
 G.cores.push(c.id); SFX.win();
 if(c.id==="fortify"){ G.baseMax+=8; G.baseHp=Math.min(G.baseMax,G.baseHp+8); }
 if(c.id==="exclude"){
  $("cardTitle").textContent="🚫 슬롯에서 뺄 직업을 고르세요"; $("cardSub").textContent="고른 직업은 더 이상 슬롯에 나오지 않아요. 이미 있는 유닛은 그대로예요.";
  const list=$("cardList"); list.innerHTML="";
  for(const id of CLS_IDS){ const C=CLS[id]; const d=document.createElement("div"); d.className="card"; d.appendChild(symbolIcon(id).cloneNode? (()=>{ const cc=document.createElement("canvas"); cc.width=48; cc.height=48; cc.getContext("2d").drawImage(symbolIcon(id),0,0); return cc; })():symbolIcon(id)); d.insertAdjacentHTML("beforeend",`<div class="nm">${C.name}</div><div class="ds">${C.t}쌤 · 지금 ${G.allies.filter(u=>u.cls===id).length}명</div>`); d.onclick=()=>{ G.excluded=id; hide("cardOv"); reelsInit(); ui(); toast(`${C.name}가 슬롯에서 빠졌어요`); }; list.appendChild(d); }
  $("cardExtra").innerHTML="";
  show("cardOv"); return;
 }
 toast(`💎 ${c.n} 획득!`); ui();
}

// ================= 전직 =================
function nextPromo(){
 if(!promoQueue.length || anyOverlay()) return;
 const u=promoQueue.shift(); if(!G.allies.includes(u)||u.branch) return nextPromo();
 const C=CLS[u.cls], opts=promoOptions(u);
 $("cardTitle").textContent=`⭐ ${C.t}쌤 Lv.10 전직!`;
 $("cardSub").textContent=opts.length>2?`${C.name}의 다음 모습을 골라 주세요. 다른 직업을 합체해서 🧬 융합 직업도 고를 수 있어요!`:`${C.name}의 다음 모습을 골라 주세요. (다른 직업을 합체해 두면 🧬 융합 직업도 나와요)`;
 $("cardExtra").innerHTML="";
 const list=$("cardList"); list.innerHTML="";
 for(const b of opts){ const d=document.createElement("div"); d.className="card"+(b.hybrid?" hyb":""); d.appendChild(unitCard(u.cls,2,b.id)); d.insertAdjacentHTML("beforeend",`<div class="nm">${b.ic} ${esc(b.name)}</div><div class="ds">${esc(b.desc)}</div>${DEX.has(b.hybrid?"h:"+u.cls+":"+b.sub:"p:"+u.cls+":"+b.id)?"":`<div class="new">📖 도감 NEW</div>`}`);
  d.onclick=()=>{ applyPromo(u,b); hide("cardOv"); SFX.promo(); cutin(u,"⭐ 전직!",b.name); burst(u.x,u.y-40,b.col[0],50,300,4); fxAdd({kind:"blast",x:u.x,y:u.y-30,t:.8,r:90,col:b.col[0],w:6}); toast(`${C.t}쌤이 ${b.name}(으)로 전직했어요!`); ui(); };
  list.appendChild(d); }
 show("cardOv");
}

// ================= 융합 전직 (전직한 뒤에 다른 직업을 합체했을 때) =================
function nextFusion(){
 if(!fusionQueue.length || anyOverlay()) return;
 const f=fusionQueue.shift(), u=f.u; if(!G.allies.includes(u)||!u.branch) return nextFusion();
 const C=CLS[u.cls], cur=u.br;
 const nb = f.tri ? triBranch(u.cls,f.tri[0],f.tri[1]) : hybBranch(u.cls,f.sub);
 const isNew = f.tri ? !DEX.has("l:"+triKey([u.cls,...f.tri])) : !DEX.has("h:"+u.cls+":"+f.sub);
 $("cardTitle").textContent= f.tri ? "🌈 전설 융합 가능!" : "🧬 융합 전직 가능!";
 $("cardSub").innerHTML= f.tri ? `${esc(cur.name)}에 <b>${CLS[f.tri[1]].ic} ${CLS[f.tri[1]].name}</b>의 힘이 더해졌어요. 세 직업이 하나 된 <b style="color:#ffd84a">전설 직업</b>으로 바꿀까요?` : `${esc(cur.name)}에 <b>${CLS[f.sub].ic} ${CLS[f.sub].name}</b>를 합체했어요. 새로운 융합 직업으로 바꿀까요?`;
 $("cardExtra").innerHTML="";
 const list=$("cardList"); list.innerHTML="";
 const mk=(b,label,fn,hyb)=>{ const d=document.createElement("div"); d.className="card"+(hyb?" hyb":""); d.appendChild(unitCard(u.cls,Math.max(b.triple?3:2,u.tier),b.id)); d.insertAdjacentHTML("beforeend",`<div class="nm">${b.ic} ${esc(b.name)}</div><div class="ds">${esc(b.desc)}</div><div class="new" style="color:${hyb?"#5ee08a":"var(--dim)"}">${label}</div>`); d.onclick=fn; list.appendChild(d); };
 mk(nb, isNew?"📖 도감 NEW · 융합하기":"융합하기", ()=>{ applyPromo(u,nb); hide("cardOv"); SFX.promo(); successFx(f.tri?"전설!":"융합!"); cutin(u, f.tri?"🌈 전설 융합!":"🧬 융합 전직!", nb.name); burst(u.x,u.y-40,nb.col[0],60,320,4); fxAdd({kind:"blast",x:u.x,y:u.y-30,t:.8,r:100,col:nb.col[0],w:6}); toast(`🧬 ${C.t}쌤이 ${nb.name}(으)로 융합 전직했어요!`); ui(); }, true);
 mk(cur, "지금 직업 유지", ()=>{ hide("cardOv"); toast(`${cur.name} 그대로 유지해요`); });
 show("cardOv");
}

// ================= 도감 =================
function openDex(){
 const all=dexAll(), have=all.filter(e=>DEX.has(e.id)).length;
 let html=`<div class="ctitle">📖 선생님 직업 도감</div><div class="csub">발견 <b style="color:var(--gold)">${have}</b> / ${all.length} · 소환하거나 전직하면 등록돼요.<br>🧬 융합 직업 만드는 법: <b>다른 직업 유닛을 끌어서 겹치고</b> Lv.10을 넘기면 돼요. 이미 전직한 유닛도 OK!</div>`;
 for(const c of CLS_IDS){
  html+=`<div class="sec">${CLS[c].ic} ${CLS[c].name} (${CLS[c].t}쌤)</div><div class="dexrow" data-c="${c}"></div>`;
 }
 html+=`<div class="sec">🌈 3직업 전설 융합 · 융합 직업에 세 번째 직업을 합쳐 Lv.20을 넘기면 돼요</div><div class="dexrow" data-c="legend"></div>`;
 const ah=ACH.filter(a=>ACHS[a.id]).length;
 html+=`<div class="sec">🏅 업적 ${ah} / ${ACH.length}</div><div class="achrow">${ACH.map(a=>`<div class="ach ${ACHS[a.id]?"":"off"}" title="${esc(a.d)}"><i>${ACHS[a.id]?a.ic:"🔒"}</i><b>${esc(a.n)}</b><span>${esc(a.d)}</span></div>`).join("")}</div>`;
 html+=`<button class="btn sec2" id="dexClose">닫기</button>`;
 $("dexBody").innerHTML=html;
 for(const c of CLS_IDS){
  const row=$("dexBody").querySelector(`.dexrow[data-c="${c}"]`);
  for(const e of all.filter(x=>x.cls===c && !x.id.startsWith("l:"))){
   const on=DEX.has(e.id), d=document.createElement("div"); d.className="dex"+(on?"":" off")+(e.id.startsWith("h:")?" hyb":"");
   const br=e.id.startsWith("p:")?e.id.split(":")[2]:e.id.startsWith("h:")?"h_"+e.sub2:null;
   const cv2=unitCard(c, e.tier, br);
   if(!on){ const x=cv2.getContext("2d"); x.globalCompositeOperation="source-atop"; x.fillStyle="#1c1428"; x.fillRect(0,0,cv2.width,cv2.height); }
   d.appendChild(cv2);
   d.insertAdjacentHTML("beforeend",`<b>${on?esc(e.name):"???"}</b><span>${on?esc(e.sub):(e.id.startsWith("h:")?`${CLS[c].name} + ${CLS[e.sub2].name}`:e.id.startsWith("p:")?"Lv.10 전직":"기본 직업")}</span>`);
   if(on) d.title=e.desc;
   row.appendChild(d);
  }
 }
 const lr=$("dexBody").querySelector('.dexrow[data-c="legend"]');
 for(const e of all.filter(x=>x.id.startsWith("l:"))){ const on=DEX.has(e.id), d=document.createElement("div"); d.className="dex legend"+(on?"":" off");
  const cv2=unitCard(e.cls,3,"t_"+e.tri.slice().sort().join("_"));
  if(!on){ const x=cv2.getContext("2d"); x.globalCompositeOperation="source-atop"; x.fillStyle="#1c1428"; x.fillRect(0,0,cv2.width,cv2.height); }
  d.appendChild(cv2); d.insertAdjacentHTML("beforeend",`<b>${on?esc(e.name):"???"}</b><span>${e.id.slice(2).split(",").map(x=>CLS[x].ic).join(" + ")}</span>`); lr.appendChild(d); }
 show("dexOv"); $("dexClose").onclick=()=>hide("dexOv");
}

// ================= 결과·순위 =================
const accPct = () => G.quizTotal?Math.round(G.quizRight/G.quizTotal*100):0;
function statsHtml(extra){
 return `<div class="stats">${extra}<div class="stat"><b>${accPct()}%</b><span>정답률 (${G.quizRight}/${G.quizTotal})</span></div><div class="stat"><b>${G.allies.reduce((m,u)=>Math.max(m,u.lv),0)}</b><span>최고 유닛 레벨</span></div><div class="stat"><b>${DEX.size}</b><span>도감 발견</span></div></div>`;
}
function wrongHtml(){ if(!G.wrongs.length) return `<div class="cnt">이번 판에 틀린 문제가 없어요. 완벽해요! 🎉</div>`;
 return `<div class="sec">이번 판 오답 다시 보기</div>`+G.wrongs.slice(-12).map(w=>`<div class="wrong-item"><div class="u">${esc(shortUnit(G.grade,w.unit))}</div>${esc(w.q)}<br><span class="a">정답: ${esc(w.ans)}</span> · <span style="color:#ff9a9a">내 답: ${esc(w.mine)}</span><div class="e">💡 ${esc(w.exp)}</div></div>`).join(""); }
function rankForm(){ return `<div class="rankform"><select id="rkCls"><option value="0">반 선택</option>${Array.from({length:CLASS_COUNT},(_,i)=>`<option value="${i+1}">${i+1}반</option>`).join("")}<option value="${QA_CLS}">👩‍🏫 QA팀(선생님)</option></select><input id="rkName" maxlength="10" placeholder="번호와 이름 (예: 7 김과학)"><button class="btn" style="margin:0;font-size:18px;padding:6px 16px" id="rkSave">순위 등록</button></div><div class="cnt" id="rkMsg"></div>`; }
function bindRankForm(mode){
 const cls=store.get("slot-class",0), nm=store.get("slot-name","");
 if(cls) $("rkCls").value=cls; $("rkName").value=nm;
 $("rkSave").onclick=async()=>{
  const c=+$("rkCls").value, n=$("rkName").value.trim().replace(/\s+/g," ").slice(0,10), msg=$("rkMsg");
  if(!c){ msg.textContent="반을 골라 주세요."; return; } if(!n){ msg.textContent="번호와 이름을 적어 주세요."; return; }
  store.set("slot-class",c); store.set("slot-name",n);
  $("rkSave").disabled=true; msg.textContent="등록하는 중…";
  const rec={mode, grade:G.grade, all:G.allUnits?1:0, units:G.units.join(","), resumes:G.resumes||0, bt:1, v:7, cls:c, name:n, time:Math.round((mode==="clear"?G.clearTime:G.time)*10)/10, wave:mode==="clear"?CLEAR_WAVE:G.wave, acc:accPct(), quiz:G.quizTotal, at:new Date().toISOString()};
  const r=await RANK.add(rec);
  msg.textContent=r.where==="online"?"등록 완료! 🏆 순위표에서 확인해 보세요.":(location.hostname.endsWith("github.io")?"인터넷이 불안정해 이 기기에 먼저 저장했어요.":"미리보기 화면이라 이 기기에만 저장했어요. 홈페이지에서 하면 반 전체 순위표에 올라가요.");
 };
}
// 슬롯 수비대 티어 기준: 기록 점수 = 전투 시간 + 오답×8초. 학생 기록이 쌓이면 다시 맞춰요
// 전투 시간 기준(초): 보스 처치 = 클리어로 바뀐 뒤 QA팀 실제 기록(운 좋은 판 395초·정답률 97%)을 백금에 두도록 맞췄어요. 오답 1개 = 8초
const SLOT_CUT = [430, 455, 480, 510, 545, 585, 630, 690];   // 운 좋은 QA팀 판(점수 6분 51초)이 블랙홀에 들도록 후하게
TIER_WRONG_SEC = 8;
// 무한 모드는 도달 웨이브로: 블랙홀 70 · 초신성 60 · 중성자별 50 · 다이아 45 · 백금 40 · 금 35 · 은 30 · 구리 25 · 그 아래 철
const SLOT_WAVE_CUT = [70, 60, 50, 45, 40, 35, 30, 25];
TIER_CFG = {cut:SLOT_CUT, waveCut:SLOT_WAVE_CUT, timeLabel:"전투 시간(준비·퀴즈·조합 시간 제외)"};
function slotTier(mode, time, wave, acc, quiz){
 if(mode==="clear") return rankTier(SLOT_CUT, time, acc, quiz);
 for(let i=0;i<8;i++){ if(i<3 && acc<TIER_TOP_ACC) continue; if(wave>=SLOT_WAVE_CUT[i]) return Object.assign({idx:i},TIERS[i]); }
 return Object.assign({idx:8},TIERS[8]);
}
function slotTierHint(mode, time, wave, acc, quiz){
 if(mode==="clear") return tierNextHint(SLOT_CUT, time, acc, quiz);
 const t=slotTier(mode,time,wave,acc,quiz); if(t.idx===0) return "최고 티어 달성! 🕳️";
 const g=t.idx-1, parts=[]; if(wave<SLOT_WAVE_CUT[g]) parts.push(`${SLOT_WAVE_CUT[g]}웨이브 도달`); if(g<3 && acc<TIER_TOP_ACC) parts.push(`정답률 ${TIER_TOP_ACC}% 이상`);
 return `다음 티어 ${TIERS[g].n}: ${parts.join(" + ")}`;
}
function tierBlock(mode){
 const acc=accPct(), time=mode==="clear"?G.clearTime:G.time, t=slotTier(mode,time,G.wave,acc,G.quizTotal), sc=tierScore(time,acc,G.quizTotal);
 const sub = mode==="clear" ? `기록 점수 ${fmtT(sc.score)} = 전투 시간 ${fmtT(time)} + 오답 ${sc.wrong}개×${TIER_WRONG_SEC}초` : `도달 웨이브 ${G.wave} · 정답률 ${acc}%`;
 return tierCard(t, slotTierHint(mode,time,G.wave,acc,G.quizTotal), sub);
}
function showVictory(){
 sendStats("clear");
 const b=$("resultBody");
 b.innerHTML=`<div class="ctitle" style="font-size:40px">🎉 20웨이브 클리어! 성공!</div><div class="csub">${G.grade}학년 ${G.allUnits?"전 범위":"선택 단원"} · 오개념 대마왕을 물리치고 학생들을 끝까지 지켜냈어요!</div>
 ${statsHtml(`<div class="stat"><b>${fmtT(G.clearTime)}</b><span>전투 시간 기록</span></div>`)}
 ${tierBlock("clear")}
 ${rankForm()}
 <div class="btnrow"><button class="btn" id="goAgain">다시 하기</button><button class="btn sec2" id="goRank">🏆 순위표</button><button class="btn sec2" id="goDex">📖 도감</button><button class="btn sec2" id="goLobby">🏠 처음으로</button></div>
 <div class="cnt">더 오래 버텨 보고 싶다면 로비에서 ♾️ 무한 모드를 골라 보세요!</div>
 ${wrongHtml()}`;
 show("resultOv"); bindRankForm("clear"); bindResultBtns("clear");
}
function showResult(kind){
 const b=$("resultBody");
 if(kind==="endless"){
  b.innerHTML=`<div class="ctitle">♾️ 무한 모드 종료</div><div class="csub">웨이브 <b style="color:var(--gold)">${G.wave}</b>에서 기지가 무너졌어요.</div>
  ${statsHtml(`<div class="stat"><b>${G.wave}</b><span>도달 웨이브</span></div><div class="stat"><b>${fmtT(G.time)}</b><span>총 시간</span></div>`)}
  ${tierBlock("endless")}
  ${rankForm()}<div class="btnrow"><button class="btn" id="goAgain">다시 하기</button><button class="btn sec2" id="goRank">🏆 순위표</button><button class="btn sec2" id="goDex">📖 도감</button><button class="btn sec2" id="goLobby">🏠 처음으로</button></div>${wrongHtml()}`;
  show("resultOv"); bindRankForm("endless");
 } else {
  b.innerHTML=`<div class="ctitle" style="color:#ff8a8a">💥 과학실이 뚫렸어요</div><div class="csub">웨이브 ${G.wave}까지 학생들을 지켰어요. 정답을 더 맞혀 골드를 모으고, 약점 직업과 합체로 다시 지켜 주세요!</div>
  ${statsHtml(`<div class="stat"><b>${G.wave}</b><span>도달 웨이브</span></div><div class="stat"><b>${fmtT(G.time)}</b><span>플레이 시간</span></div>`)}
  <div class="btnrow"><button class="btn" id="goAgain">다시 도전</button><button class="btn sec2" id="goDex">📖 도감</button><button class="btn sec2" id="goLobby">🏠 단원 다시 고르기</button></div>${wrongHtml()}`;
  show("resultOv");
 }
 bindResultBtns(kind);
}
function bindResultBtns(kind){
 $("goAgain").onclick=()=>{ hide("resultOv"); newGame(); ui(); Music.set("prep"); startRound("출발 퀴즈"); };
 const gr=$("goRank"); if(gr) gr.onclick=()=>{ rankMode=kind==="endless"?"endless":"clear"; openRanks(); };
 const gd=$("goDex"); if(gd) gd.onclick=openDex;
 $("goLobby").onclick=toLobby;
}
const RANK = {
 url(q=""){ return `${RANK_DB_URL}/${RANK_PATH}.json${q}`; },
 async req(url,method="GET",body){ const ac=new AbortController(); const tm=setTimeout(()=>ac.abort(),10000); try{ const r=await fetch(url,{method,headers:body?{"Content-Type":"application/json"}:undefined,body:body?JSON.stringify(body):undefined,signal:ac.signal}); if(!r.ok) throw new Error("HTTP "+r.status); return await r.json(); } finally{ clearTimeout(tm); } },
 local(){ return store.get("slot-ranks",[]); },
 saveLocal(rec){ const a=this.local(); a.push(rec); store.set("slot-ranks",a.slice(-300)); },
 async add(rec){ this.saveLocal(rec); if(!RANK_DB_URL) return {where:"local"}; try{ await this.req(this.url(),"POST",rec); return {where:"online"}; }catch(e){ return {where:"local",err:true}; } },
 async list(){ if(RANK_DB_URL){ try{ const d=await this.req(this.url()); return {rows:Object.values(d||{}).filter(r=>r&&r.mode), where:"online"}; }catch(e){} } return {rows:this.local(), where:"local"}; },
};
let rankMode="clear", rankGrade=0, rankCls=0;
const QA_CLS=99;   // 선생님(QA팀) 기록 칸
const clsName = c => +c===QA_CLS ? "QA팀" : `${c}반`;
async function openRanks(){
 if(!rankGrade) rankGrade=sel.grade;
 show("rankOv");
 const tabs=$("rankTabs"); tabs.innerHTML="";
 [["clear","⚔️ 20웨이브 기록 점수"],["endless","♾️ 무한 모드 최고 웨이브"]].forEach(([m,n])=>{ const b=document.createElement("button"); b.className="chip"+(rankMode===m?" on":""); b.textContent=n; b.onclick=()=>{ rankMode=m; openRanks(); }; tabs.appendChild(b); });
 const gt=$("rankGrades"); gt.innerHTML=""; [1,2,3].forEach(g=>{ const b=document.createElement("button"); b.className="chip"+(rankGrade===g?" on":""); b.textContent=`${g}학년`; b.onclick=()=>{ rankGrade=g; openRanks(); }; gt.appendChild(b); });
 const ct=$("rankCls"); ct.innerHTML=""; [0,...Array.from({length:CLASS_COUNT},(_,i)=>i+1),QA_CLS].forEach(c=>{ const b=document.createElement("button"); b.className="chip"+(rankCls===c?" on":""); b.textContent=c?(c===QA_CLS?"👩‍🏫 QA팀":`${c}반`):"전체 반"; b.style.fontSize="14px"; b.style.padding="4px 8px"; b.onclick=()=>{ rankCls=c; openRanks(); }; ct.appendChild(b); });
 $("rankFull").innerHTML=`<div class="cnt" style="margin:14px 0">불러오는 중…</div>`;
 const L=await RANK.list();
 // 도전 모드 기록은 전투 시간 기준(bt)으로 바뀐 뒤의 기록만 보여요
 let rows=L.rows.filter(r=>r.mode===rankMode && +r.grade===rankGrade && (!rankCls||+r.cls===rankCls) && (rankMode!=="clear"||r.bt) && !(rankMode==="clear" && r.resumes>0 && !r.v));   // v 없는 이어하기 기록은 전투 시간이 0초부터 다시 재지던 옛 버전 기록이라 빼요
 const rsc=r=>tierScore(+r.time||0,+r.acc||0,+r.quiz||0).score;   // 기록 점수 = 전투 시간 + 오답 1개당 TIER_WRONG_SEC초
 rows.sort(rankMode==="clear"?(a,b)=>rsc(a)-rsc(b)||b.acc-a.acc:(a,b)=>b.wave-a.wave||a.time-b.time);
 rows=rows.slice(0,30);
 $("rankFull").innerHTML = rows.length ? `<table class="ranks"><tr><th>순위</th><th>반</th><th>이름</th><th>${rankMode==="clear"?"기록 점수":"최고 웨이브"}</th><th>정답률</th><th>문제 수</th><th>범위</th><th>날짜</th></tr>`+rows.map((r,i)=>{ const d=new Date(r.at); return `<tr><td class="no">${i+1}</td><td>${esc(clsName(r.cls))}</td><td>${esc(r.name)}${tierChip(slotTier(rankMode,+r.time||0,+r.wave||0,+r.acc||0,+r.quiz||0))}</td><td class="tm">${rankMode==="clear"?`${fmtT(rsc(r))}<br><small style="color:var(--dim)">전투 ${fmtT(+r.time||0)} + 오답 ${tierScore(+r.time||0,+r.acc||0,+r.quiz||0).wrong}개</small>`:esc(r.wave)+"웨이브"}${r.resumes?`<br><small style="color:var(--dim)">이어하기 ${esc(r.resumes)}회</small>`:""}</td><td>${esc(r.acc)}%</td><td>${esc(r.quiz)}</td><td>${r.all?"전 범위":"일부 단원"}</td><td>${isNaN(d)?"":`${d.getMonth()+1}/${d.getDate()}`}</td></tr>`; }).join("")+`</table>` : `<div class="cnt" style="margin:14px 0">아직 기록이 없어요. 첫 번째 주인공이 되어 보세요!</div>`;
 $("rankSrc").textContent = L.where==="online" ? "모든 기기에서 함께 보는 온라인 순위표" : "이 기기(브라우저)에 저장된 기록이에요 · 홈페이지(idealjade7.github.io)에서 하면 반 전체 순위표가 보여요";
}
$("rankClose").onclick=()=>hide("rankOv");

// ================= 오답 노트·안내 =================
function openWrong(){
 const g=G?G.grade:sel.grade;
 const items=QDATA[g].q.filter(q=>QSTAT[q[6]]&&QSTAT[q[6]][2]);
 $("wrongSub").textContent=`${g}학년 · 최근에 틀린 문제 ${items.length}개 (다시 맞히면 목록에서 빠져요)`;
 $("wrongList").innerHTML=items.length?items.slice(0,80).map(q=>`<div class="wrong-item"><div class="u">${esc(QDATA[g].units[q[0]-1])} · ${LVN[q[1]]}</div>${esc(q[2])}<br><span class="a">정답: ${esc(q[3][q[4]])}</span><div class="e">💡 ${esc(q[5])}</div></div>`).join(""):`<div class="cnt" style="margin:14px 0">아직 오답이 없어요!</div>`;
 show("wrongOv");
}
$("wrongClose").onclick=()=>hide("wrongOv");
function openGuide(){
 $("guideBody").innerHTML=`<div class="ctitle">❓ 게임 방법</div>
 <h3>1. 정산 퀴즈 (3문제)</h3><ul>
 <li>게임을 시작할 때와 <b>웨이브를 막을 때마다</b> 과학 문제 3개를 풀고 보상을 받아요.</li>
 <li><b>① 정답 수</b>: 맞힌 문제마다 기초 13 · 보통 15 · 도전 17골드 (3문제 모두 맞히면 퍼펙트 +10)</li>
 <li><b>② 연속 정답</b>: 판 전체로 이어져요. 연속 5개마다 골드 +10 · <b>🃏 개념 보너스 카드</b> 1장</li>
 <li><b>③ 정답률</b>(이번 판 전체): 75% 이상이면 골드 ×1.05, 90% 이상이면 ×1.15</li>
 <li><b>④ 웨이브 보상</b>: 웨이브를 막을 때마다 퀴즈와 상관없이 기본 골드(40골드부터 조금씩 늘어나요)를 받아요</li>
 <li>정답마다 📢 개념 폭격 게이지가 1칸씩 차요. 틀린 문제는 나중에 다시 나와요.</li></ul>
 <h3>2. 준비 시간 (${PREP_SEC}초) · 슬롯</h3><ul>
 <li>정산이 끝나면 <b>${PREP_SEC}초 뒤 전투가 자동으로 시작</b>돼요. 서두르세요!</li>
 <li><b>🎰 스핀</b>: 가로·세로·대각선 <b>8줄</b> 중 같은 그림 3개가 한 줄이면 소환!</li>
 <li>⚔️ 검 = 과학 전사(호선쌤) · 🛡️ 방패 = 과학 방패병(성근쌤) · 🏹 활 = 과학 궁수(여림쌤) · 🔮 마법봉 = 과학 마법사(재경쌤) · 🔱 창 = 과학 창병(상민쌤) · 📖 성서 = 과학 성직자(지연쌤)</li>
 <li><b>🌟 빛나는 별</b>: 어떤 그림이든 대신해요. 별 3개가 한 줄이면 Lv.4 잭팟 소환!</li>
 <li><b>🔬 연구소</b> (♾️ 무한 모드): 남는 골드로 연구 코어(공격·체력·속도·전술·기지)를 사요. 살수록 비싸져요.</li>
 <li><b>🃏 개념 보너스 카드</b>: 3장 중 1장! 🧪촉매(공짜 스핀 2번) · ⚛️연쇄 반응(당첨 2배) · 🎫지정 소환권 · 🔭망원경(별 3배) · 💉백신 · 🧲자석</li>
 <li><b>💎 코어</b>: 스핀 5번마다 유물 3개 중 1개를 골라요.</li></ul>
 <h3>3. 합체·전직·도감</h3><ul>
 <li>유닛을 끌어서 <b>빈칸에 놓으면 자리 이동</b>, <b>다른 유닛 위에 겹치면 합체</b>예요. 끄는 동안 합친 결과가 말풍선으로 보여요.</li>
 <li>집어 들면 <b>노란 동그라미</b>는 같은 직업, <b>초록 🧬 동그라미</b>는 융합할 수 있는 다른 직업이에요. 레벨이 더해지고, 높은 레벨 쪽의 직업이 남아요.</li>
 <li>합체하면 상대 직업의 <b>각인</b>을 물려받아요. 35% 확률로 ✨강화 각인(1.5배)!</li>
 <li><b>🔁 자동 합체</b>를 켜면 같은 직업이 시너지 인원(<b>도전 모드 2명 ★ · 무한 모드 4명 ★★</b>)이 될 때까지는 새 칸에 배치하고, 그 뒤부터 같은 직업에 바로 합쳐요. 칸이 꽉 차도 같은 직업이면 합쳐져요. 시너지 칸에 점선으로 깜빡이는 직업은 <b>1명만 더 모으면 시너지</b>!</li>
 <li>최고 레벨은 <b>Lv.70</b>(무한 모드는 <b>Lv.99</b>). 만렙이 되면 다른 유닛을 키워 남는 칸을 채워 보세요.</li>
 <li>🧬 <b>융합</b>은 섞은 직업의 특성이 더해지고 무기가 바뀌어요: 💪 전사=힘 · 🔨 방패병=무거운 무기(철퇴·석궁) · 🏃 궁수=민첩 · ✨ 마법사=마력 · 🔱 창병=관통 · 😇 성직자=신성(악령류·보스에 피해 +60%, 성기사·성궁수·성창병…)</li>
 <li>🌈 <b>전설 융합</b>: 융합 직업에 세 번째 직업을 합쳐 Lv.20을 넘기면 세 직업이 하나 된 전설 직업(20종)이 돼요!</li>
 <li><b>Lv.5</b> 장비 강화 → <b>Lv.10 전직</b> (다른 직업을 합체해 두면 <b>🧬 융합 직업</b>도 고를 수 있어요. 이미 전직한 유닛에 다른 직업을 합체해도 융합 직업으로 바꿀 수 있어요!) → <b>Lv.20 각성</b> → Lv.30 초월…</li>
 <li><b>Lv.15 · 30 · 50</b>에 새 스킬이 생겨요. 스킬은 전투 중 자동으로 써요.</li>
 <li>처음 만난 직업은 <b>📖 도감</b>에 등록돼요. 6직업 · 전직 12종 · 융합 30종 · 전설 20종, 모두 68종!</li></ul>
 <h3>4. 상성·시너지·예고</h3><ul>
 <li>몬스터마다 성질이 있어요. <b>약점 직업</b>으로 때리면 피해 1.6배 「효과 굉장!」</li>
 <li>💨 날쌘형(전자) → 🏹🔱 · 🔩 장갑형(운석·로봇) → 🔮🔱 · 🎯 원거리형(플라스크) → ⚔️🛡️ · 🧫 분열형(분자) → 🔮📖 · 👻 위상형(유령) → 📖🏹 · 💚 지원형(요정) → 🏹⚔️ · ⚡ 돌진형(수레) → 🛡️⚔️</li>
 <li>🧬 융합 직업은 합친 직업의 약점 공격도 함께 가져요.</li>
 <li><b>시너지</b>: 같은 직업이 2명이면 ★ 보너스! 무한 모드에서는 4명이면 ★★까지! (오른쪽 아래에 표시)</li>
 <li>준비 시간에 오른쪽 위 <b>🔮 다음 웨이브 예고</b>를 보고 약점 직업을 준비하세요.</li></ul>
 <h3>5. 전투</h3><ul>
 <li><b>★ 엘리트 몬스터</b>(보호막·가속 오라·분신)를 잡으면 🎁 보물상자(공짜 스핀 또는 골드)!</li>
 <li><b>역할</b>: 🛡 방패병은 주변 몬스터를 <b>도발</b>해 자기에게 끌어오고, 같은 줄로 날아오는 탄환을 대신 막아요. 👻 유령은 후열 딜러에게 순간이동하고, 🧪 플라스크는 가장 센 딜러를 저격하며 7웨이브부터 산성 웅덩이를 던져요 — ✚ 성직자의 치유가 필요해요! 보스는 가끔 딜러를 조준 사격하지만 방패병이 있으면 대신 맞아요.</li>
 <li><b>👑 보스전</b>: 보스를 쓰러뜨리면 남은 몬스터는 모두 도망가고 바로 클리어! 단, 체력이 절반 아래로 떨어진 보스는 <b>😡 분노</b>해 공격·소환·고유 패턴이 빨라져요.</li>
 <li><b>🛡 슈퍼아머</b>: 보스·중간 보스·엘리트·운석 골렘·녹슨 로봇은 밀치기와 끌어오기가 통하지 않아요. 몬스터는 포탈 뒤로 밀려나지 않아요.</li>
 <li><b>💰 황금 슬라임</b>은 도망가기 전에 잡으면 골드와 공짜 스핀을 줘요.</li>
 <li>3·8·13·18웨이브는 <b>중간 보스</b>, 15웨이브는 <b>쌍둥이 보스</b>, 20웨이브는 <b>오개념 대마왕 + 호위 보스</b>!</li>
 <li>보스마다 고유 패턴이 있어요: 🧪 플라스크 대왕(산성 웅덩이) · ⚡ 먹구름 대마왕(낙뢰) · 🧲 자석 골렘(끌어당기기) · 🌀 블랙홀 슬라임(중력장) · 😈 대마왕(체력이 줄면 단계가 바뀌며 결계). <b>빨간 ⚠ 원</b>이 보이면 곧 공격이 떨어져요!</li>
 <li>왼쪽 과학실 안에는 학생들이 있어요. 몬스터가 문에 닿으면 학생들이 위험해요!</li>
 <li>연속으로 처치하면 <b>🔥 콤보</b>가 쌓이고, 25콤보마다 골드 +3!</li>
 <li>선생님들이 <b>직접 앞으로 걸어 나가</b> 몬스터를 소탕해요. 근접 직업은 앞줄(오른쪽), 원거리·성직자는 뒷줄에 두면 좋아요.</li>
 <li>오른쪽 균열에서 오개념 몬스터가 몰려와요. 과학실 문(왼쪽)에 닿으면 기지 체력이 줄어요.</li>
 <li><b>📢 개념 폭격</b>: 게이지가 차면 전투 중에 모든 적에게 큰 피해 + 기절!</li>
 <li>5웨이브마다 가장 많이 틀린 단원 이름을 단 <b>보스</b>가 나와요. 보스를 잡으면 최대 유닛 수 +1.</li>
 <li><b>⚔️ 도전 모드</b>: 20웨이브 보스를 잡으면 클리어! · <b>♾️ 무한 모드</b>: 어디까지 버티는지 도전!</li></ul>
 <h3>단축키</h3><p>스페이스: 스핀 · B: 전투 시작 · A: 합체 모드 · U: 개념 폭격 · 1~4: 보기 고르기 · Enter: 다음</p>
 <button class="btn" id="guideClose">알겠어요!</button>`;
 show("guideOv"); $("guideClose").onclick=()=>{ hide("guideOv"); if(G && G.quizTotal===0 && !ROUND && G.phase==="prep" && !G.over) startRound("출발 퀴즈"); };
}

// ================= 로비 =================
function buildLobby(){
 const team=$("team"); team.innerHTML="";
 for(const c of CLS_IDS){ const C=CLS[c]; const m=document.createElement("div"); m.className="mate"; const row=document.createElement("div"); row.className="mrow";
  row.appendChild(unitCard(c,0,null)); const cc=document.createElement("canvas"); cc.width=48; cc.height=48; cc.className="sym"; cc.getContext("2d").drawImage(symbolIcon(c),0,0); row.appendChild(cc);
  m.appendChild(row); m.insertAdjacentHTML("beforeend",`<b>${C.t}쌤</b><span>${C.name}</span>`); team.appendChild(m); }
 const mr=$("modeRow"); mr.innerHTML="";
 [["clear","⚔️ 도전 모드","20웨이브 전투 시간 기록"],["endless","♾️ 무한 모드","최고 웨이브 기록"]].forEach(([m,n,d])=>{ const b=document.createElement("button"); b.className="chip mode"+(sel.mode===m?" on":""); b.innerHTML=`${n}<small>${d}</small>`; b.onclick=()=>{ sel.mode=m; buildLobby(); }; mr.appendChild(b); });
 const gr=$("gradeRow"); gr.innerHTML="";
 [1,2,3].forEach(g=>{ const b=document.createElement("button"); b.className="chip"+(sel.grade===g?" on":""); b.textContent=`중${g}`; b.style.minWidth="80px"; b.onclick=()=>{ sel.grade=g; buildLobby(); }; gr.appendChild(b); });
 const list=$("unitList"); list.innerHTML="";
 const g=sel.grade, chosen=sel.units[g];
 QDATA[g].units.forEach((name,i)=>{ const u=i+1, n=QDATA[g].q.filter(q=>q[0]===u).length, a=unitAcc(g,u);
  const weak=a.acc!=null&&a.n>=3&&a.acc<.7;
  const b=document.createElement("button"); b.className="unit"+(chosen.includes(u)?" on":"");
  b.innerHTML=`<span class="ck">${chosen.includes(u)?"✓":""}</span><span class="nm">${esc(name)}<small>${n}문제</small></span><span class="acc ${weak?"weak":""}">${a.acc==null?"기록 없음":`정답률 ${Math.round(a.acc*100)}%`}<i><s style="width:${a.acc==null?0:Math.round(a.acc*100)}%"></s></i></span>`;
  b.onclick=()=>{ const k=chosen.indexOf(u); if(k>=0) chosen.splice(k,1); else chosen.push(u); buildLobby(); };
  list.appendChild(b); });
 const total=QDATA[g].q.filter(q=>chosen.includes(q[0])).length;
 $("selCnt").textContent=chosen.length?`선택한 단원 ${chosen.length}개 · 문제 ${total}개${chosen.length===QDATA[g].units.length?" · 전 범위(순위표에 ‘전 범위’로 표시)":""}`:"단원을 하나 이상 골라 주세요";
 $("startBtn").disabled=!chosen.length;
 $("lDex").textContent=`📖 도감 ${DEX.size}/${dexAll().length}`;
 const sv=loadSave(), rb=$("resumeBtn");
 if(sv){ rb.classList.remove("hidden"); rb.innerHTML=`▶ 이어하기 <small>${sv.mode==="endless"?"♾️ 무한":"⚔️ 도전"} · 중${sv.grade} · 웨이브 ${sv.wave}부터 (오늘 저장)</small>`; } else rb.classList.add("hidden");
 store.set("slot-sel",sel);
}
$("selAll").onclick=()=>{ sel.units[sel.grade]=QDATA[sel.grade].units.map((_,i)=>i+1); buildLobby(); };
$("selNone").onclick=()=>{ sel.units[sel.grade]=[]; buildLobby(); };
$("selWeak").onclick=()=>{ const g=sel.grade; const weak=QDATA[g].units.map((_,i)=>i+1).filter(u=>{ const a=unitAcc(g,u); return a.acc!=null&&a.n>=3&&a.acc<.7; });
 if(!weak.length){ $("lobbyWarn").textContent="아직 취약 단원이 없어요. (문제를 3개 이상 푼 단원 중 정답률 70% 미만인 단원을 골라 줘요)"; setTimeout(()=>$("lobbyWarn").textContent="",3500); return; }
 sel.units[g]=weak; buildLobby(); };
function showStory(next){
 $("cardTitle").textContent="📜 과학실을 지켜라!";
 $("cardSub").innerHTML="어느 날 밤, 오른쪽 보라색 균열에서 <b style='color:#ff9ad0'>오개념 군단</b>이 쏟아져 나왔어요.<br>과학실에 남아 있던 학생들이 갇혀 버렸어요!<br><b style='color:var(--gold)'>과학 문제를 풀어 힘을 모으고, 선생님 기사단을 소환해 학생들을 지켜 주세요.</b>";
 const list=$("cardList"); list.innerHTML="";
 const box=document.createElement("div"); box.className="absorbBox";
 for(const c of ["warrior","shield","spear"]) box.appendChild(unitCard(c,0,null));
 box.insertAdjacentHTML("beforeend",`<span class="ar">🛡</span>`);
 for(const s of SPR.students.slice(0,3)){ const c=document.createElement("canvas"); c.width=48; c.height=62; c.getContext("2d").drawImage(s[0],0,0); c.style.width="48px"; c.style.height="62px"; box.appendChild(c); }
 list.appendChild(box);
 $("cardExtra").innerHTML=`<button class="btn" id="storyGo">학생들을 지키러 출동! ⚔️</button>`;
 show("cardOv"); $("storyGo").onclick=()=>{ hide("cardOv"); next(); };
}
$("startBtn").onclick=()=>{ audioInit(); if(!sel.units[sel.grade].length) return; clearSave(); hide("lobby"); newGame(); ui(); SFX.start(); Music.set("prep"); const go=()=>{ if(!store.get("slot-guided2",0)){ store.set("slot-guided2",1); openGuide(); } else startRound("출발 퀴즈"); }; if(!store.get("slot-story",0)){ store.set("slot-story",1); showStory(go); } else go(); };
$("labBtn").onclick=()=>{ audioInit(); openLab(); };
$("resumeBtn").onclick=()=>{ audioInit(); resumeGame(); };
$("lGuide").onclick=openGuide; $("lRank").onclick=()=>{ rankGrade=sel.grade; rankMode=sel.mode; openRanks(); }; $("lWrong").onclick=openWrong; $("lDex").onclick=openDex;
function toLobby(){ ["resultOv","quizOv","cardOv","rankOv","dexOv"].forEach(hide); QZ=null; ROUND=null; promoQueue=[]; fusionQueue=[]; G=null; buildLobby(); show("lobby"); Music.set("prep"); }

// ================= 버튼·키보드 =================
$("spinBtn").onclick=doSpin;
$("battleBtn").onclick=startBattle;
$("mergeBtn").onclick=()=>toggleMerge();
$("speedBtn").onclick=()=>{ if(!G) return; G.speed=G.speed===2?1:2; ui(); };
$("ultBtn").onclick=useUlt;
$("hWrong").onclick=openWrong; $("hHelp").onclick=openGuide; $("hDex").onclick=openDex;
$("hLobby").onclick=()=>{ if(!G||G.over){ toLobby(); return; } if(anyOverlay()) return;
 $("cardTitle").textContent="🏠 로비로 갈까요?"; $("cardSub").textContent="지금 판은 이번 웨이브 시작 지점까지 저장돼요. 로비의 ▶ 이어하기로 다시 할 수 있어요. (Esc: 계속하기)"; $("cardList").innerHTML="";
 $("cardExtra").innerHTML=`<div class="btnrow"><button class="btn" id="lbYes">로비로 가기</button><button class="btn sec2" id="lbNo">계속하기</button></div>`;
 show("cardOv"); $("lbYes").onclick=()=>{ hide("cardOv"); if(G && G.phase==="prep") saveGame(); toLobby(); }; $("lbNo").onclick=()=>hide("cardOv"); };
// Esc: 열린 창 닫기 → (게임 중이면) 로비로 갈지 묻기 → 한 번 더 누르면 계속하기
function escKey(){
 const tg=document.getElementById("tierGuideOv"); if(tg){ tg.remove(); return; }
 if(!$("quizOv").classList.contains("hidden")) return;              // 퀴즈는 건너뛸 수 없어요
 if(!$("cardOv").classList.contains("hidden")){ if($("lbNo")) $("lbNo").click(); else if($("labNo")) $("labNo").click(); return; }
 for(const id of ["dexOv","guideOv","rankOv","wrongOv"]) if(!$(id).classList.contains("hidden")){ hide(id); return; }
 if(!$("lobby").classList.contains("hidden")) return;
 if(G && !G.over){ $("hLobby").onclick(); return; }
 if(!$("resultOv").classList.contains("hidden")) toLobby();
}
function syncSound(){ $("hSound").textContent=muted?"🔇":"🔊"; $("hMusic").textContent=musicOn?"🎵":"🎵̸"; $("hMusic").style.opacity=musicOn?1:.45; }
$("hSound").onclick=()=>{ muted=!muted; try{ localStorage.setItem("slot-mute",muted?"1":"0"); }catch(e){} syncSound(); audioInit(); };
$("hMusic").onclick=()=>{ musicOn=!musicOn; try{ localStorage.setItem("slot-music",musicOn?"1":"0"); }catch(e){} syncSound(); audioInit(); };
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"){ escKey(); e.preventDefault(); return; }
 if(e.target.tagName==="INPUT"||e.target.tagName==="SELECT") return;
 if(!$("quizOv").classList.contains("hidden")){
  if(/^[1-4]$/.test(e.key)) answer(+e.key-1);
  else if(e.key==="Enter"){ e.preventDefault(); quizNext(); }
  return; }
 if(anyOverlay()||!G) return;
 if(e.code==="Space"){ e.preventDefault(); doSpin(); }
 else if(e.key==="b"||e.key==="B"||e.key==="ㅠ") startBattle();
 else if(e.key==="a"||e.key==="A"||e.key==="ㅁ") toggleMerge();
 else if(e.key==="u"||e.key==="U"||e.key==="ㅕ") useUlt();
});

// ================= 메인 루프 =================
let lastT=performance.now(), uiT=0;
function loop(now){
 // 프레임이 떨어져도 게임 속도는 일정하게: 실제 지난 시간(최대 0.25초)을 잘게 나눠 여러 번 계산해요
 const dt=Math.min(.25,Math.max(0,(now-lastT)/1000)); lastT=now;
 const sub=Math.max(1,Math.ceil(dt/.034)), sdt=dt/sub;
 if(G && !G.over){
  // 조합을 고민하는 시간(전직·융합·코어·보너스·연구소 카드, 유닛을 끌어 합체 미리보기)은 기록 시간에서 빠져요
  const thinking = !$("cardOv").classList.contains("hidden") || (typeof drag!=="undefined" && drag.on && drag.moved);
  if(!pausingOverlay() && !thinking) G.time+=dt;
  const blocked=anyOverlay();
  if(!pausingOverlay() && !(G.phase==="battle"&&blocked)){ const n=(G.speed||1)*sub; for(let i=0;i<n && G && !G.over;i++) update(sdt); }
  if(G) updateDmgView(dt);
  if(G && G.phase==="prep"){
   if(G.dmgShow>0) G.dmgShow-=dt;
   if(G.feverT>0 && !blocked){ G.feverT-=dt; if(G.feverT<=0){ G.feverT=0; document.body.classList.remove("fever"); toast("🔥 피버 타임 끝!"); } }
   if(!spinning && !blocked){ if(G.coreDue>0 && feat("core")) openCorePick(); else if(G.bonusDue>0) openBonusPick(); else if(promoQueue.length) nextPromo(); else if(fusionQueue.length) nextFusion(); }
   if(G.prepOn && !blocked && !spinning){ G.prepT-=dt; if(G.prepT<=0){ G.prepT=0; startBattle(); } }
  }
  uiT+=dt; if(uiT>.25 && G){ uiT=0; $("hTime").textContent=fmtT(G.btime||0); ui(); }
 } else if(G){ updateFx(dt); }
 render(now/1000);
 requestAnimationFrame(loop);
}
// 휴대폰을 세로로 들고 있으면 가로로 돌리도록 안내해요
function isPhonePortrait(){ const coarse=(window.matchMedia&&matchMedia("(pointer:coarse)").matches)||navigator.maxTouchPoints>0||("ontouchstart" in window); return coarse && innerHeight>innerWidth && innerWidth<760; }
function checkRotate(){ let skip=false; try{ skip=sessionStorage.getItem("slot-rot-skip")==="1"; }catch(e){}
 if(isPhonePortrait() && !skip) show("rotateOv"); else hide("rotateOv"); }
$("rotSkip").onclick=()=>{ try{ sessionStorage.setItem("slot-rot-skip","1"); }catch(e){} hide("rotateOv"); };
$("rotFull").onclick=async()=>{ try{ const el=document.documentElement; if(el.requestFullscreen) await el.requestFullscreen(); else if(el.webkitRequestFullscreen) el.webkitRequestFullscreen(); }catch(e){}
 try{ if(screen.orientation&&screen.orientation.lock) await screen.orientation.lock("landscape"); }catch(e){}
 setTimeout(()=>{ if(isPhonePortrait()) $("rotateOv").querySelector(".csub").innerHTML="이 기기에서는 자동으로 돌릴 수 없어요.<br><b>휴대폰을 직접 가로로 눕혀 주세요</b> (화면 자동 회전 켜기)."; else hide("rotateOv"); resize(); },500); };
addEventListener("orientationchange",()=>setTimeout(()=>{ checkRotate(); resize(); },300));
function boot(){
 buildSprites(); buildReelsDom(); resize(); syncSound();
 try{ document.fonts.ready.then(()=>{ for(const k in BGS) delete BGS[k]; }); }catch(e){}
 addEventListener("resize",()=>{ resize(); checkRotate(); });
 checkRotate();
 if(window.ResizeObserver) new ResizeObserver(resize).observe($("fieldWrap"));
 buildLobby();
 G={excluded:null,cores:[]}; reelsInit(); for(let i=0;i<9;i++) drawReelsCell($("cell"+i), gridOf()[i]); G=null;
 requestAnimationFrame(loop);
}
boot();
