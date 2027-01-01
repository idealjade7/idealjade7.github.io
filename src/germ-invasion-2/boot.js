// ================= 시작 =================
buildSprites(); buildMenu();
function menuStart(){ const b=document.getElementById("startBtn");
 if(loadSave() && !b.dataset.sure){ b.dataset.sure=1; b.innerHTML='새로 시작할까요? <small>저장된 판이 지워져요 · 한 번 더 누르기</small>'; setTimeout(()=>{ b.dataset.sure=""; b.innerHTML='게임 시작 <small>(Enter)</small>'; },4000); return; }
 b.dataset.sure=""; b.innerHTML='게임 시작 <small>(Enter)</small>'; startGame(); }
document.getElementById("startBtn").onclick=menuStart;
document.getElementById("raidBtn").onclick=()=>{ audioInit(); openRaid(); };
document.getElementById("raidClose").onclick=()=>{ document.getElementById("raidOv").classList.add("hidden"); if(G&&G.over) toMenu(); };
document.getElementById("raidGo").onclick=()=>{ const c=+document.getElementById("raidClass").value; if(!c){ document.getElementById("raidSrc").textContent="먼저 내 반을 골라 주세요."; document.getElementById("raidClass").focus(); return; } audioInit(); menuName(); if(raidGrade!==sel.grade){ setGrade(raidGrade); buildMenu(); } startRaid(c); };
document.getElementById("dailyBtn").onclick=()=>{ audioInit(); openDaily(); };
document.getElementById("dailyClose").onclick=()=>document.getElementById("dailyOv").classList.add("hidden");
document.getElementById("dailyGo").onclick=()=>{ const c=+document.getElementById("dailyClass").value; if(!c){ document.getElementById("dailySrc").textContent="먼저 내 반을 골라 주세요."; document.getElementById("dailyClass").focus(); return; } menuName(); startDaily(c); };
document.getElementById("colBtn").onclick=()=>{ audioInit(); openCol(); };
document.getElementById("colClose").onclick=()=>document.getElementById("colOv").classList.add("hidden");
requestAnimationFrame(loop);
// 시험용 훅
window.__LAB = {get G(){return G}, set G(v){G=v}, keys, get curCards(){return curCards}, get curQ(){return curQ}, get quizQueue(){return quizQueue}, afterQuiz, sel, startGame, startRaid, openQuiz, answer, pickCard, update, spawnBoss, gainXp, winGame, setMain, enterChapter, endCine, CINE, closeSlot, RES, RAID, VIEW(w,h){ VW=w; VH=h; }, weekKey, resumeRun, saveRun, HEROES, WEAPONS};
