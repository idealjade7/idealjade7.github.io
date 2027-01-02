// ================= 2편 규칙 =================
// 1) 내성  2) 변이균  3) 장 이동(과학실 → 급식실 → 몸속)  4) 반 레이드
const STAGES = [
 {name:"1장 과학실", hp:.8, spd:1, mob:1, xp:1, theme:"lab"},
 {name:"2장 급식실", hp:.78, spd:1.04, mob:1, xp:1, theme:"cafe"},
 {name:"3장 몸속", hp:1.25, spd:1.08, mob:1, xp:1, theme:"body"},
];
const MAX_W = 5, MAX_P = 5;          // 한 판에 가질 수 있는 무기·보조 도구 수
const WEAPONS = {
 laser:  {name:"거울 레이저", ic:"🔦", desc:"빛이 적에서 적으로 반사되며 이어진다", pair:"prism", evo:"프리즘 분광", evoIc:"🌈", evoDesc:"다섯 빛깔로 갈라지고, 무지개 광선이 화면을 가른다"},
 beaker: {name:"드라이아이스", ic:"🧊", desc:"찬 안개를 퍼뜨려 적을 꽁꽁 얼린다", pair:"catalyst", evo:"액체 질소", evoIc:"❄️", evoDesc:"거대한 눈꽃이 퍼지며 주위를 한꺼번에 얼린다"},
 field:  {name:"원심분리기", ic:"🌀", desc:"소용돌이가 적을 한곳으로 끌어모은다", pair:"coil", evo:"초고속 원심분리", evoIc:"🌪️", evoDesc:"블랙홀처럼 빨아들였다가 한꺼번에 터뜨린다"},
 orbit:  {name:"전자 궤도", ic:"⚛️", desc:"전자가 내 주위를 돌며 부딪힌다", pair:"shoes", evo:"원자 모형", evoIc:"🪐", evoDesc:"세 겹 전자 껍질이 돌고, 전자가 안쪽으로 옮겨 갈 때 빛을 내뿜는다"},
 tesla:  {name:"테슬라 번개", ic:"⚡", desc:"화면 안의 적에게 번개를 떨어뜨린다", pair:"capacitor", evo:"테슬라 폭풍", evoIc:"🌩️", evoDesc:"번개가 옆 적에게 튀고, 거대한 낙뢰가 내리꽂힌다"},
 water:  {name:"물로켓", ic:"🚀", desc:"가까운 적 쪽으로 꿰뚫는 로켓을 쏜다", pair:"pump", evo:"다단 로켓", evoIc:"🎆", evoDesc:"여덟 방향으로 날아가 갈라지며 불꽃놀이처럼 터진다"},
 rocket: {name:"소다 화산", ic:"🌋", desc:"미니 화산을 세우면 알아서 거품 용암을 뿜는다", pair:"vitamin", evo:"대폭발 화산", evoIc:"☄️", evoDesc:"용암 기둥이 솟구치고 용암 폭탄이 비처럼 쏟아진다"},
 uv:     {name:"자외선 살균등", ic:"🔆", desc:"자외선 빛줄기가 내 주위를 돌며 쓸어 낸다", pair:"goggles", evo:"멸균 오로라", evoIc:"🌌", evoDesc:"오로라가 휘몰아치고, 멸균 섬광이 적과 탄을 함께 지운다"},
 phage:  {name:"파지 발사기", ic:"🧬", desc:"세균만 잡아먹는 바이러스(박테리오파지)가 적을 쫓는다 · 내성의 영향을 덜 받는다", pair:"culture", evo:"파지 대증식", evoIc:"👾", evoDesc:"형광 파지 떼가 쏟아지고, 쓰러진 세균이 터지며 새 파지가 나온다"},
};
const PASSIVES = {
 prism:    {name:"프리즘", ic:"🔺", desc:"공격력 +10%"},
 catalyst: {name:"온도계", ic:"🌡️", desc:"재사용 대기시간 −7%"},
 coil:     {name:"구리 코일", ic:"➰", desc:"공격 범위 +10%"},
 shoes:    {name:"관성 운동화", ic:"👟", desc:"이동 속도 +8%"},
 capacitor:{name:"축전기", ic:"🔋", desc:"지속 시간·연쇄 +12%"},
 vitamin:  {name:"비타민 C", ic:"🍋", desc:"최대 체력 +15, 초당 회복 +0.3"},
 goggles:  {name:"보안경", ic:"🥽", desc:"치명타 확률 +5%"},
 pump:     {name:"공기 펌프", ic:"💨", desc:"보스에게 주는 피해 +8%"},
 culture:  {name:"배양액", ic:"🧫", desc:"금화 경험치 +8%"},
 magnet:   {name:"네오디뮴 자석", ic:"🧲", desc:"금화 끌어당기는 범위 +30%"},
};
const BOSS_NAMES = ["배양접시 대왕","곰팡이 마법사","바이오필름 골렘","포도상구균 군단장","노로 바이러스 단장","살모넬라 대장","충치 기사","헬리코박터 드릴","슈퍼박테리아","내성왕 제로","제로 군체","공통 조상 루카"];
const BOSS_COLORS = ["#66dcb4","#93c2b0","#b2c868","#ffcf5a","#bfe2f7","#ff93a3","#f2ebcd","#a0dd58","#ff5a78","#7dff9a","#7dff9a","#ffb25a"];
const BOSS_LINES = [
 "1년 동안 배양기 속에서 이날만 기다렸다!",
 "나는 세균이 아니라 균류야. 그것도 구분 못 하겠지?",
 "뭉치면 강하다! 끈끈한 막으로 소독약도 막아 내지!",
 "손 안 씻고 만든 김밥, 거기가 내 집이다!",
 "추위쯤이야! 나는 겨울에 더 신나지!",
 "덜 익힌 달걀이 최고의 식탁이지!",
 "단것을 먹고 산을 만든다. 네 이를 녹여 주마!",
 "위산? 나는 그 속에서도 살아남는다!",
 "항생제를 함부로 썼지? 덕분에 강한 녀석만 남았다!",
 "1년 전 그날, 나만 살아남았다. 똑같은 방법은 이제 안 통해!",
 "우리는 하나가 아니다. 셀 수 없이 많다!",
 "지구의 모든 생물은 나에게서 갈라져 나왔다. 배운 것을 보여 다오."
];
const SHOT_W = {phage:"phage", rk:"water"};
// 기본 체력: 이속·체력·자석은 보조 도구 칸을 차지하지 않고, 보스를 BASIC_EVERY마리 잡을 때마다 하나를 골라 올려요.
const BASIC = ["shoes","vitamin","magnet"], BASIC_EVERY = 2;
const isBasic = k => BASIC.includes(k);
function pairOf(k){ return Object.keys(WEAPONS).find(w=>WEAPONS[w].pair===k); }
function toolCount(){ return Object.keys(G.passives).filter(k=>!isBasic(k)).length; }
// 보조 도구가 일반 카드에 나올 수 있는지: 이미 가진 것은 늘 올릴 수 있어요. 무기 칸이 다 차면, 갖고 있지 않은 무기의 짝은 새로 나오지 않아요.
// 내 무기의 짝은 진화에 꼭 필요하니 보조 도구 칸이 꽉 차도 나와요.
function passiveOk(k){ if(G.passives[k]) return true; const wk=pairOf(k), full=Object.keys(G.weapons).length>=MAX_W;
 if(full && wk && !G.weapons[wk]) return false; return toolCount()<MAX_P || (full && !!wk && !!G.weapons[wk]); }
function basicCards(){ return BASIC.filter(k=>(G.passives[k]||0)<5).map(k=>{ const ps=PASSIVES[k], l=G.passives[k]||0, w=pairOf(k), mine=w&&G.weapons[w]&&!G.evolved[w]&&!l; return {type:"pas",basic:true,k,ic:ps.ic,nm:ps.name,lv:l?`Lv.${l} → ${l+1}`:"NEW",ds:ps.desc+(mine?`<br><span style="color:#ff9cf6">내 무기의 진화 짝: ${WEAPONS[w].ic} ${WEAPONS[w].name}</span>`:""),cls:l?"":"new"}; }); }
// 고를 것이 있으면 화면을 띄우고 true
function openBasic(){ const c=basicCards(); if(!c.length) return false; G.mode="cards"; drag.on=false; curCards=c; cardDone=null; drawCards("🎁 추가 보너스!"); SFX.lucky(); saveRun(); return true; }

// ---------- 내성: 자연선택 ----------
// 세균 무리에는 처음부터 무기마다 내성균이 조금씩(4%) 섞여 있어요. 어떤 무기를 많이 쓰면 그 무기에 약한 균이 죽고
// 내성균이 살아남아 비율이 늘어요. 그 무기를 덜 쓰면 내성을 유지하는 부담 때문에 비율이 다시 줄어요.
const RES = {gen:6, floor:.04, speed:.62, pivot:.34, mul:.15, phageMul:.4, boss:.3, weak:1.3, main:2.65, sub:.56};
function resCap(){ return G.nWeap<2?.2:Math.min(.7,.30+.045*G.bossSpawned); }
function weaponRule(e,dmg,wk){
 if(e.type==="boss"&&G.passives.pump) dmg*=1+.08*G.passives.pump;
 if(!wk) return dmg;
 if(G.nWeap>1) dmg*= wk===G.main ? RES.main*(G.ambush>0?(D("resist")?2:1.5):1) : RES.sub;
 if(!e.raid) G.use[wk]=(G.use[wk]||0)+Math.min(dmg, Math.max(1,e.hp)); else G.use[wk]=(G.use[wk]||0)+dmg;
 if(e.res===wk){ e.resHit=.15; return dmg*(wk==="phage"?RES.phageMul:e.type==="boss"?RES.boss:RES.mul); }
 return e.res && e.type!=="boss" ? dmg*RES.weak : dmg;   // 내성균은 다른 무기에는 조금 더 약해요
}
function generation(){   // 6초마다 한 세대
 const ks=Object.keys(G.weapons), tot=ks.reduce((a,k)=>a+(G.use[k]||0),0), cap=resCap();
 for(const k of ks){ let r=G.res[k]||RES.floor;
  if(tot>0){ const u=(G.use[k]||0)/tot, s=RES.speed*(D("resist")&&u>RES.pivot?1.9:1)*(u-RES.pivot); r = r*(1+s)/(1+r*s); }   // 비율이 늘고 주는 정도(적합도 차이)
  G.res[k]=clamp(r,RES.floor,cap); G.use[k]=(G.use[k]||0)*.25; }
 const sum=ks.reduce((a,k)=>a+G.res[k],0); if(sum>.85) for(const k of ks) G.res[k]*=.85/sum;
 G.resLog.push({t:Math.round(G.t),m:G.main,r:Object.fromEntries(ks.map(k=>[k,Math.round(G.res[k]*100)]))});
}
function pickRes(){ let r=Math.random(); for(const k in G.weapons){ r-=G.res[k]||0; if(r<0) return k; } return null; }
function strongest(){ let b=G.main,v=-1; for(const k in G.weapons){ const q=(G.use[k]||0)+(k===G.main?1:0); if(q>v){ v=q; b=k; } } return b; }
function wIcon(k){ return G.evolved[k]?WEAPONS[k].evoIc:WEAPONS[k].ic; }
function isTouch(){ try{ return matchMedia("(pointer:coarse)").matches; }catch(e){ return false; } }
function setMain(k){ if(!k||!G||!G.weapons[k]||G.main===k) return; const old=G.main, bs=G.enemies.find(e=>e.type==="boss"&&e.res===old); G.main=k; G.switches++; if(G.t-(G.swapAt??-99)>3){ G.weapons[k].cd=Math.min(0,G.weapons[k].cd); G.swapAt=G.t; } endCoach();   // 바꾸는 순간 새 주력이 바로 한 번 공격해요
 // 허 찌르기: 내성이 쌓인 무기(30% 이상)나 보스 껍질과 같은 무기에서 바꾸면 잠깐 강해져요(15초에 한 번)
 if(((G.res[old]||0)>=.3||bs) && !(bs&&bs.res===k) && G.t-(G.ambushAt??-99)>(D("resist")?8:15)){ G.ambushAt=G.t; G.ambush=7; STAT.add("ambush"); banner("⚔️ 허를 찔렀다!",`7초 동안 주력 공격력 ${D("resist")?2:1.5}배`,WCOL[k]); SFX.lucky(); G.fx.push({kind:"ring",x:G.p.x,y:G.p.y,r:10,R:240,life:.6,T:.6,col:WCOL[k]}); }
  G.fx.push({kind:"ring",x:G.p.x,y:G.p.y,r:8,R:90,life:.35,T:.35,col:WCOL[k]}); G.texts.push({x:G.p.x,y:G.p.y-44,txt:`주력: ${WEAPONS[k].name}`,life:1,col:WCOL[k]}); SFX.chest(); syncWbar(); }
function cycleMain(){ const ks=Object.keys(G.weapons); setMain(ks[(ks.indexOf(G.main)+1)%ks.length]); }
function banner(a,b,col){ const el=document.getElementById("buffBanner"); el.innerHTML=`${a}<small>${b}</small>`; el.style.color=col||"#ffd84a"; el.classList.remove("go"); void el.offsetWidth; el.classList.add("go"); }

// 무기가 지금 얼마나 잘 통하는지: 0 안 통함 · 1 보통 · 2 잘 통함
function wState(k){ const r=G.res[k]||0; if(G.enemies.some(e=>e.type==="boss"&&!e.dead&&e.res===k)||r>=.34) return 0; return r>=.18?1:2; }
const WTXT=["안 통함","보통","잘 통함"];
function bestW(){ let b=null,bs=-9; for(const k in G.weapons){ if(k===G.main) continue; const s=wState(k)*2-(G.res[k]||0)+(G.evolved[k]?1.2:0)+G.weapons[k].lv*.14; if(s>bs){ bs=s; b=k; } } return b; }
function needSwap(){ if(G.nWeap<2||wState(G.main)>0) return null; const b=bestW(); return b&&wState(b)>0?b:null; }   // 바꿔야 하면 추천 무기, 아니면 null
function hideWbar(){ for(const i of ["wbar","coach"]){ const b=document.getElementById(i); if(b) b.classList.add("hidden"); } }
function buildWbar(){ const b=document.getElementById("wbar"); if(!G) return; G.nWeap=Object.keys(G.weapons).length; for(const k in G.weapons) if(!G.res[k]) G.res[k]=RES.floor; b.innerHTML=""; b.classList.remove("hidden");
 Object.keys(G.weapons).forEach((k,i)=>{ const d=document.createElement("button"); d.className="wb"; d.dataset.k=k; d.style.setProperty("--c",WCOL[k]); d.innerHTML=`<span class="tag"></span><span class="ic">${wIcon(k)}</span><span class="lv"></span><span class="pc"></span><span class="key">${i+1}</span>`; d.title=WEAPONS[k].name; d.onclick=()=>{ setMain(k); d.blur(); }; d.onpointerdown=e=>{ e.preventDefault(); setMain(k); }; b.appendChild(d); });
 syncWbar(); }
function syncWbar(){ if(!G) return; const go=needSwap(); for(const d of document.querySelectorAll("#wbar .wb")){ const k=d.dataset.k, on=G.main===k, s=wState(k); d.classList.toggle("on",on); d.dataset.s=s; d.classList.toggle("go2",k===go); d.querySelector(".tag").textContent=on?"주력":k===go?"이걸로!":""; d.querySelector(".pc").textContent=WTXT[s]; d.querySelector(".lv").textContent=G.evolved[k]?"★":"Lv"+G.weapons[k].lv; }
 if(go&&!G.swapWas){ SFX.warn(); if(!coachSeen()&&G.mode==="play") startCoach(go); } G.swapWas=!!go; }
// 처음 한 번만: 게임을 멈추고 직접 눌러 보게 해요
function coachSeen(){ try{ return localStorage.getItem("germ2-coach")==="1"; }catch(e){ return true; } }
function startCoach(k){ G.mode="coach"; for(const i of ["buffBanner","bossBanner"]){ const b=document.getElementById(i); if(b) b.classList.remove("go"); } clearKeys(); drag.on=false; document.getElementById("coachTx").innerHTML=`<b>${wIcon(G.main)} ${WEAPONS[G.main].name}</b>${G.enemies.some(e=>e.type==="boss"&&!e.dead&&e.res===G.main)?" 공격을 보스가 막아 내요!":"에 안 죽는 세균이 늘었어요!"}<br>반짝이는 <b>${wIcon(k)} ${WEAPONS[k].name}</b> 단추를 눌러 주력 무기를 바꿔 보세요.`; document.getElementById("coach").classList.remove("hidden"); }
function endCoach(){ if(!G||G.mode!=="coach") return; try{ localStorage.setItem("germ2-coach","1"); }catch(e){} document.getElementById("coach").classList.add("hidden"); G.mode="play"; last=performance.now(); }

// ---------- 적 ----------
const MOB_BASE={bact:{hp:14,spd:62,r:12,dmg:6,xp:1}, virus:{hp:11,spd:96,r:13,dmg:5,xp:1}, amoeba:{hp:55,spd:48,r:17,dmg:10,xp:5}, spore:{hp:24,spd:58,r:13,dmg:6,xp:3}, phage:{hp:36,spd:74,r:14,dmg:9,xp:4}, split:{hp:70,spd:44,r:17,dmg:10,xp:6}, egg:{hp:46,spd:0,r:15,dmg:4,xp:3}, mutant:{hp:120,spd:74,r:22,dmg:9,xp:0}};
function growth(t){ return 1+t/200+Math.pow(t/600,2); }
// 중후반 세균은 더 단단해져요: 2분 30초부터 조금씩 올라 8분에 LATE.add만큼(레이드는 제외)
const LATE={from:150,to:480,add:.5};
function lateHp(){ return G.raid?1:1+LATE.add*clamp((G.t-LATE.from)/(LATE.to-LATE.from),0,1.25); }
function edgePos(){ const p=G.p, a=Math.random()*6.2832, R=Math.hypot(VW,VH)/2+40; return [p.x+Math.cos(a)*R,p.y+Math.sin(a)*R]; }
function spawnEnemy(force){
 const t=(G.t+(G.raid?RAID.t0:0))*PACE, st=G.stage, [x,y]=edgePos(); const roll=Math.random(); let type="bact";
 if(t>45 && roll<.35) type="virus"; if(t>150 && roll>.82) type="amoeba";
 const r2=Math.random(), bk=G.raid?6:G.bossKilled;   // 보스를 2·4·6마리 잡은 뒤부터 새 몬스터가 섞여요
 if(bk>=6 && r2<.05) type="split"; else if(bk>=4 && r2<.12) type="phage"; else if(bk>=2 && r2<.21) type="spore";
 if(force) type=force; const b=MOB_BASE[type], hp=b.hp*growth(t)*lateHp()*st.hp*HP_TUNE*MOBHP*(D("swarm")?.72:D("giant")?1.8:D("react")?1.2:1);
 const e={x,y,type,seed:Math.random()*3,r:b.r,hp,maxhp:hp,spd:b.spd*st.spd*(1+Math.min(.35,t/1200)),dmg:b.dmg*(1+t/500)*mobDmg(),xp:(b.xp+(t>420&&type!=="amoeba"&&type!=="mutant"&&Math.random()<.25?4:0))*st.xp,hitT:0,slow:0,kb:{x:0,y:0},st:rnd(1.5,3),res:pickRes()};
 if(D("giant")&&type!=="egg"){ e.r=Math.round(e.r*1.4); e.big=1.4; e.spd*=.9; e.xp*=1.6; } G.enemies.push(e); return e;
}
function hatchEgg(e){ e.dead=true; for(let i=0;i<3;i++){ const m=spawnEnemy("bact"); m.x=e.x+rnd(-16,16); m.y=e.y+rnd(-16,16); } if(fxLite()) G.fx.push({kind:"ring",x:e.x,y:e.y,r:6,R:40,life:.3,T:.3,col:"#fff3d0"}); }
let MOBHP=1.02, BOSSHP=.87;            // 난이도 조절 손잡이(몹 체력·보스 체력)
// 보스 체력 배율: 정답률과 상관없이 같아요. 정답률이 높으면 공격력(accMul)이 세서 더 빨리 잡아요. 루카와 레이드는 따로 정해요.
const BOSSX={x:[9,3.4,3.1,3.1,3.6,4.2,3.4,3,4.6,4.6], minT:[5,7,8,9,10,11,12,13,14,26], mob:.5, rate:.3};
let MOBDMG=[.72,.46];                                   // 일반 세균이 주는 피해: 정답률 100%일 때, 60% 이하일 때 (수는 그대로 두고 피해만 조절)
function mobDmg(){ const f=G.quizTotal<3?1:clamp((accNow()-.6)/.4,0,1); return MOBDMG[1]+(MOBDMG[0]-MOBDMG[1])*f; }
// 최종 보스는 정답률 80% 아래면 보호막이 피해를 줄이므로, 그만큼 체력을 낮춰 전투 시간을 비슷하게 맞춰요
function bossX(k){ return k>BOSS_ROUNDS?1:BOSSX.x[k-1]*(k===BOSS_ROUNDS&&accNow()<CLEAR_ACC?shieldFactor():1); }
// 한꺼번에 몰아치는 피해는 일부만 들어가서, 아무리 강해도 기술을 보기 전에 끝나지 않아요
function bossGuard(e,d){ if(e.raid||e.k>BOSS_ROUNDS) return d; const r=e.maxhp/BOSSX.minT[e.k-1], cap=r*1.2; if(e.gt===undefined){ e.gt=G.t; e.gb=cap; } e.gb=Math.min(cap,e.gb+r*(G.t-e.gt)); e.gt=G.t; const full=Math.min(d,Math.max(0,e.gb)); e.gb-=full; return full+(d-full)*BOSSX.rate; }
function spawnBoss(k){
 emote("boss",1.8); const p=G.p, a=Math.random()*6.2832, x=p.x+Math.cos(a)*(VW/2), y=p.y+Math.sin(a)*(VH/2), raid=!!G.raid;
 const hp=raid?1e9:150*Math.pow(k,1.45)*(k===BOSS_ROUNDS?2.4:1.12)*HP_TUNE*BOSSHP*(k<=6?.82:1.22)*(k===HID.k?HID.hp:1)*(raid?1:bossX(k))*(D("rush")?.85:1); if(k===BOSS_ROUNDS) G.finalAt=G.t;
 const e={x,y,type:"boss",k,raid,r:raid?62:34+k*2,hp,maxhp:hp,spd:raid?44:64+k*3,dmg:raid?16:7+k*3.5,xp:0,hitT:0,slow:0,kb:{x:0,y:0},shootT:4,phase:0,name:BOSS_NAMES[k-1],col:BOSS_COLORS[k-1],born:G.t,res:G.nWeap>1&&(k>=2||raid)?strongest():null,sh:1};
 G.enemies.push(e); const bb=document.getElementById("bossBanner"); bb.innerHTML=raid?`제로 군체<small>${RAID.time}초 동안 피해를 최대한 많이!</small>`:k===HID.k?`숨은 보스<small>${BOSS_NAMES[k-1]} 등장! 지구 모든 생물이 여기서 갈라져 나왔다</small>`:`ROUND ${k} BOSS<small>${BOSS_NAMES[k-1]} 등장!</small>`; bb.classList.remove("go"); void bb.offsetWidth; bb.classList.add("go"); SFX.boss(); G.shake=.5;
}
// 보스도 세균 무리라서, 체력이 줄면 살아남은 내성균이 껍질을 다시 만들어요(보통 1번, 최종 보스 3번)
function shellCheck(e){ if(e.raid||G.nWeap<2||e.k<2) return; const cuts=e.k===HID.k?[.8,.6,.4,.2]:e.k===BOSS_ROUNDS?[.75,.5,.25]:[.5], i=e.sh-1; if(i<cuts.length && e.hp/e.maxhp<cuts[i]){ e.sh++; renewShell(e); } }
function renewShell(e){ const n=strongest(); if(n===e.res){ G.texts.push({x:e.x,y:e.y-e.r-30,txt:"내성 유지!",life:1.4,col:WCOL[n]}); return; } e.res=n; G.fx.push({kind:"ring",x:e.x,y:e.y,r:e.r,R:e.r*3,life:.5,T:.5,col:WCOL[n]}); banner(`${wIcon(n)} 내성 껍질로 교체!`,"다른 무기를 주력으로 바꿔요",WCOL[n]); BSFX.boom&&BSFX.boom(); }
function onKill(e,wk){ if(e.frz>0){ shatter(e); for(const o of G.enemies) if(o!==e&&!o.dead&&o.type!=="boss"&&dist2(o,e)<62*62){ o.cold=(o.cold||0)+.35; o.hp-=e.maxhp*.12; if(o.hp<=0) o.hp=1; } } if(wk==="phage" && e.type!=="boss"){ const evo=G.evolved.phage, L=W("phage")?W("phage").lv:1; if(evo) phagePop(e); if(Math.random()<(evo?.55:L>=5?.5:.3)) for(let i=0;i<(evo?3:1);i++) addPhage(e.x,e.y,Math.random()*6.28,1,evo); } }

// ---------- 변이균: 틀린 문제가 돌아온다 ----------
function queueMutant(q,item){ const n=item.kind==="mutant"?item.n+1:1; if(n>2||G.raid&&G.raid.left<35) return; const qi=qIdx(q); if(G.mut.some(m=>m.qi===qi)) return; curQ.mutQueued=true; G.mut.push({qi,n,at:G.t+(G.raid?18:D("quiz")?15:rnd(40,60))}); }
function spawnMutant(m){ const e=spawnEnemy("mutant"); e.qi=m.qi; e.n=m.n; e.res=null; if(m.n>1){ e.hp*=1.3; e.maxhp=e.hp; } G.mutOn.push({qi:m.qi,n:m.n}); banner("🧬 변이균 출현!","아까 틀린 문제가 돌아왔어요 · 잡고 다시 풀기","#e39bff"); SFX.boss(); }
function onMutantKill(e){ G.mutOn=G.mutOn.filter(m=>m.qi!==e.qi); G.shake=.4; for(let i=0;i<8;i++) G.gems.push({x:e.x+rnd(-36,36),y:e.y+rnd(-36,36),v:5}); queueQuiz("mutant",0); Object.assign(quizQueue[quizQueue.length-1],{qi:e.qi,n:e.n}); }
const STREAK=5;                     // 연속 정답 보너스: 이만큼 이어서 맞힐 때마다 잠깐 공격력이 올라요
function onAnswer(ok,counted){ if(!counted) return; G.streak=ok?(G.streak||0)+1:0; G.bestStreak=Math.max(G.bestStreak||0,G.streak); curQ.bonus=ok&&G.streak%(D("quiz")?3:STREAK)===0; }
function mutantReward(){ const p=G.p; G.mutFixed++; STAT.add("mutant"); const id=Math.random()<.5?"half":"retry"; G.items[id]++; banner("🧬 오개념 격파!",`${QCARDS[id].name} 1장 + 금화 + 체력 회복`,"#e39bff"); for(let i=0;i<6;i++) G.gems.push({x:p.x+rnd(-60,60),y:p.y+rnd(-60,60),v:5,pull:true}); p.hp=Math.min(p.maxhp,p.hp+p.maxhp*.2); G.texts.push({x:p.x,y:p.y-40,txt:"오개념 격파! 체력 회복",life:1.6,col:"#e39bff"}); }

// ---------- 장 이동 ----------
function chapterHold(){ return !G.raid && G.stageIdx<2 && G.bossSpawned>=(G.stageIdx+1)*3; }
function checkChapter(){ if(G.raid||!chapterHold()||G.bossKilled<(G.stageIdx+1)*3||G.enemies.some(e=>e.type==="boss")||quizQueue.length||G.pendingLv>0) return;
 G.mode="cut"; clearKeys(); drag.on=false; const nx=G.stageIdx+1; playCine("chapter",chapterScenes(nx),()=>{ if(!G||G.mode!=="cut") return; enterChapter(nx); },{skipLabel:"건너뛰기 ▶▶"}); }
function enterChapter(i){ let v=0; for(const g of G.gems) if(!g.heal) v+=g.v; G.stageIdx=i; G.stage=STAGES[i]; for(const k of ["enemies","shots","pools","gems","chests","ebullets","hazards","bolts","fx","amb","wbc","sinks","gad"]) G[k]=[];
 for(const m of G.mutOn) G.mut.push({qi:m.qi,n:m.n,at:G.t+8}); G.mutOn=[]; const p=G.p; p.x=p.y=0; p.inv=2; p.hp=Math.min(p.maxhp,p.hp+p.maxhp*.3); G.nextBoss=G.t+50; G.chestTimer=18; G.sinkT=14; G.wbcT=6; if(v) gainXp(v);
 musicPlay(["lab2","cafe","body"][i]); G.mode="play"; last=performance.now(); banner(STAGES[i].name,i===1?"🧼 손 씻기를 하면 체력이 회복돼요":"⚪ 백혈구가 세균을 잡아먹으며 도와줘요","#ffd84a"); saveRun(); }

// ---------- 매 순간 ----------
function initRules(opt){ Object.assign(G,{res:{},use:{},resT:RES.gen,resLog:[],main:sel.weapon,nWeap:1,switches:0,mut:[],mutOn:[],mutFixed:0,gad:[],sinkT:14,wbcT:6,warnAt:-99}); if(opt.raid) G.raid={left:RAID.time,dmg:0,hits:0,cls:opt.cls,shellT:25}; }
function rulesUpdate(dt){ const p=G.p; if(!G.weapons[G.main]) G.main=Object.keys(G.weapons)[0];
 if(G.ambush>0) G.ambush-=dt; G.resT-=dt; if(G.resT<=0){ G.resT=RES.gen; generation(); } G.wbT=(G.wbT||0)-dt; if(G.wbT<=0){ G.wbT=.25; syncWbar(); }
 for(const e of G.enemies) if(e.resHit>0) e.resHit-=dt;
 const mi=G.mut.findIndex(m=>m.at<=G.t); if(mi>=0 && G.mutOn.length<2) spawnMutant(G.mut.splice(mi,1)[0]);
 if(G.stage.theme==="cafe"){ G.sinkT-=dt; if(G.sinkT<=0){ G.sinkT=rnd(32,40); if(!G.sinks.length){ const a=Math.random()*6.28, R=rnd(230,360); G.sinks.push({x:p.x+Math.cos(a)*R,y:p.y+Math.sin(a)*R}); } }
  for(const s of G.sinks) if(Math.hypot(s.x-p.x,s.y-p.y)<p.r+24){ s.dead=true; p.hp=Math.min(p.maxhp,p.hp+p.maxhp*.2); G.buffs.inv=Math.max(G.buffs.inv,2.5); emote("yum"); SFX.lucky(); G.texts.push({x:p.x,y:p.y-40,txt:"깨끗! 체력 회복 + 잠깐 무적",life:1.5,col:"#9fe6ff"}); for(let i=0;i<22;i++) G.fx.push({kind:"spark",x:p.x,y:p.y,vx:rnd(-200,200),vy:rnd(-200,200),life:.6,T:.6,col:i%2?"#ffffff":"#9fe6ff"}); }
  G.sinks=G.sinks.filter(s=>!s.dead); }
 if(G.stage.theme==="body"){ G.wbcT-=dt; if(G.wbcT<=0){ G.wbcT=rnd(10,13); if(G.wbc.length<2){ const a=Math.random()*6.28; G.wbc.push({x:p.x+Math.cos(a)*150,y:p.y+Math.sin(a)*150,t:0,life:16,eat:0,seed:Math.random()*4}); } }
  for(const w of G.wbc){ w.t+=dt; w.life-=dt; if(w.eat>0){ w.eat-=dt; continue; } let bt=null,bd=380*380; for(const e of G.enemies){ if(e.dead||e.type==="boss"||e.type==="mutant") continue; const d=(e.x-w.x)**2+(e.y-w.y)**2; if(d<bd){ bd=d; bt=e; } } const tx=bt?bt.x:p.x, ty=bt?bt.y:p.y, d=Math.hypot(tx-w.x,ty-w.y)||1; if(d>20){ w.x+=(tx-w.x)/d*135*dt; w.y+=(ty-w.y)/d*135*dt; } if(bt && d<30){ killEnemy(bt); w.eat=.75; } }
  G.wbc=G.wbc.filter(w=>w.life>0); G.enemies=G.enemies.filter(e=>!e.dead); }
 if(G.raid) raidUpdate(dt);
}

// ---------- 반 레이드 ----------
// 한 주 동안 같은 반 학생들이 준 피해를 모두 더해 거대 보스 하나를 잡아요. 점수는 반 합계만 보여 줘요.
const RAID = {time:150, t0:110, prep:5, xp:1.6, hp:3400000, path:"germ2_raid", strike:900};
function weekKey(d=new Date()){ const k=new Date(d.getTime()+9*3600e3); const day=(k.getUTCDay()+6)%7; k.setUTCDate(k.getUTCDate()-day+3); const y=k.getUTCFullYear(), w=1+Math.floor((k-Date.UTC(y,0,1))/864e5/7); return `${y}-W${String(w).padStart(2,"0")}`; }
function weekEnds(){ const n=new Date(Date.now()+9*3600e3), d=(7-((n.getUTCDay()+6)%7)); return d===1?"오늘까지":`${d}일 남음`; }
function startRaid(cls){ sel.raidCls=cls; try{ localStorage.setItem("germ2-class",cls); }catch(e){} if(!pool().length) return; document.getElementById("raidOv").classList.add("hidden"); startGame(false,{raid:true,cls}); if(!G) return; spawnBoss(11); for(let i=1;i<=RAID.prep;i++) queueQuiz("prep",i); MUSIC.want="final"; }
function raidStrike(){ G.raid.hits++; const d=Math.round(RAID.strike*(1+.06*G.raid.hits)); G.raid.dmg+=d; const b=G.enemies.find(e=>e.raid); if(b){ G.fx.push({kind:"boom",x:b.x,y:b.y,R:130,life:.5,T:.5,hue:50}); G.texts.push({x:b.x,y:b.y-70,txt:`지식 타격 +${d.toLocaleString()}`,life:2,col:"#ffd84a"}); b.hitT=.3; } G.shake=.4; }
function raidUpdate(dt){ const R=G.raid; R.left-=dt; R.shellT-=dt; const b=G.enemies.find(e=>e.raid); if(b && R.shellT<=0){ R.shellT=22; if(G.nWeap>1) renewShell(b); } if(R.left<=0) endRaid(false); }
function raidHUD(W2){ const R=G.raid; ctx.textAlign="center"; ctx.font="26px DotGothic16, monospace"; ctx.fillStyle="#000"; ctx.fillText(fmt(R.left),W2/2+2,52); ctx.fillStyle=R.left<20?"#ff6b6b":"#fff"; ctx.fillText(fmt(R.left),W2/2,50); ctx.font="20px 'Do Hyeon', sans-serif"; ctx.fillStyle="#000"; ctx.fillText(`누적 피해 ${Math.round(R.dmg).toLocaleString()}`,W2/2+1,77); ctx.fillStyle="#ffd84a"; ctx.fillText(`누적 피해 ${Math.round(R.dmg).toLocaleString()}`,W2/2,76);
 const p=G.p, hw=Math.min(220,W2*.3); ctx.textAlign="left"; ctx.fillStyle="#120c1d"; ctx.fillRect(10,34,hw,16); ctx.fillStyle=p.hp/p.maxhp<.3?"#ff4b5c":"#5ee08a"; ctx.fillRect(12,36,(hw-4)*Math.max(0,p.hp/p.maxhp),12); ctx.font="12px DotGothic16, monospace"; ctx.fillStyle="#fff"; ctx.fillText(`${Math.ceil(p.hp)} / ${p.maxhp}`,16,46);
 ctx.textAlign="right"; ctx.font="15px 'Do Hyeon', sans-serif"; ctx.fillStyle="#efe9ff"; ctx.fillText(`${clsName(R.cls)} 대표로 출격 중`,W2-12,82); ctx.fillText(`지식 타격 ${R.hits}회`,W2-12,102); }
function clsName(c){ return c===QA_CLS?"QA팀":`${c}반`; }
async function endRaid(dead){ if(!G||G.over) return; statEnd(false); G.over=true; G.mode="end"; musicVictory(); hideWbar(); document.getElementById("topbtns").classList.add("hidden");
 const R=G.raid, rec={grade:G.grade,cls:R.cls,name:G.pname||"이름 없음",dmg:Math.round(R.dmg),at:new Date().toISOString()};
 const f=document.getElementById("flash"); f.classList.remove("go"); void f.offsetWidth; f.classList.add("go");
 await new Promise(r=>setTimeout(r,900)); openRaid({rec,dead,busy:true}); const r=await RAIDDB.add(rec); openRaid({rec,dead,err:r.err,wrongs:G?G.wrongs:[]}); }
const RAIDDB={
 url(){ return `${RANK_DB_URL}/${RAID.path}/${weekKey()}.json`; }, key(){ return "germ2-raid-"+weekKey(); },
 local(){ try{ return JSON.parse(localStorage.getItem(this.key())||"[]"); }catch(e){ return []; } }, save(a){ try{ localStorage.setItem(this.key(),JSON.stringify(a.slice(-300))); }catch(e){} },
 async add(rec){ try{ await RANK.req(this.url(),"POST",rec,9000); return {}; }catch(e){ const a=this.local(); a.push(Object.assign({wait:1},rec)); this.save(a); return {err:true}; } },
 async list(){ const mine=this.local(); try{ for(const r of mine.slice()){ const q=Object.assign({},r); delete q.wait; await RANK.req(this.url(),"POST",q,9000); mine.splice(mine.indexOf(r),1); this.save(mine); } }catch(e){}
  try{ const d=await RANK.req(this.url()); return {rows:Object.values(d||{}).filter(r=>r&&r.dmg>0).concat(mine),online:true}; }catch(e){ return {rows:mine,online:false}; } }
};
let raidReq=0, raidGrade=0;
async function openRaid(res){ const my=++raidReq, ov=document.getElementById("raidOv"), $=id=>document.getElementById(id); ov.classList.remove("hidden"); if(!raidGrade||res) raidGrade=res?res.rec.grade:sel.grade;
 $("raidWeek").textContent=`${weekKey().replace("-W","년 ")}주차 · ${weekEnds()}`; { const c=$("raidCv"), x=c.getContext("2d"); x.imageSmoothingEnabled=false; x.clearRect(0,0,168,168); x.drawImage(bossFrames(11).n[0],0,0); }
 $("raidRes").innerHTML=res?`<div class="raidHit"><b>${res.rec.dmg.toLocaleString()}</b> 피해를 ${clsName(res.rec.cls)}에 보탰어요!<small>${res.dead?"쓰러졌지만 지금까지 준 피해는 모두 인정돼요. ":""}${res.busy?"기록을 올리는 중…":res.err?"지금은 공동 기록에 연결되지 않아 이 기기에 먼저 저장했어요.":"반 기록에 더했어요."}</small></div>`:"";
 const gr=$("raidGrades"); gr.innerHTML=""; [1,2,3].forEach(g=>gr.appendChild(chip(`${g}학년`,raidGrade===g,()=>{ raidGrade=g; openRaid(); },"chip grade")));
 const cs=$("raidClass"); if(!cs.options.length) cs.innerHTML=`<option value="">내 반 고르기</option>`+Array.from({length:CLASS_COUNT},(_,i)=>`<option value="${i+1}">${i+1===QA_CLS?"QA팀(선생님)":(i+1)+"반"}</option>`).join(""); try{ if(!cs.value) cs.value=localStorage.getItem("germ2-class")||""; }catch(e){}
 $("raidList").innerHTML=`<div class="cnt">불러오는 중…</div>`; if(res&&res.busy) return; const L=await RAIDDB.list(); if(my!==raidReq) return;
 const by={}; for(const r of L.rows){ if(+r.grade!==raidGrade) continue; const c=by[r.cls]||(by[r.cls]={cls:+r.cls,d:0,n:new Set(),k:0}); c.d+=+r.dmg||0; c.n.add(r.name); c.k++; }
 const a=Object.values(by).sort((p,q)=>q.d-p.d);
 $("raidList").innerHTML=a.length?a.map(c=>{ const left=Math.max(0,1-c.d/RAID.hp); return `<div class="rb ${res&&c.cls===res.rec.cls?"me":""}"><span class="c">${clsName(c.cls)}</span><span class="bar"><i style="width:${left*100}%"></i><em>${left<=0?"🎉 토벌 성공!":`보스 체력 ${(left*100).toFixed(1)}%`}</em></span><span class="n">${c.n.size}명 · ${c.k}회</span></div>`; }).join(""):`<div class="cnt" style="margin:14px 0">이번 주에 출격한 반이 아직 없어요. 첫 공격을 날려 보세요!</div>`;
 $("raidSrc").textContent=L.online?"모든 기기에서 함께 쌓이는 기록 · 매주 월요일에 새 보스가 나와요":(/github\.io$/.test(location.hostname)?"공동 기록에 연결하지 못해 이 기기의 기록만 보여 줘요":"미리보기 화면이라 이 기기의 기록만 보여 줘요 · 홈페이지에 올리면 반 전체 기록이 모여요");
 if(res&&res.wrongs&&res.wrongs.length) $("raidRes").innerHTML+=`<details><summary>오답 노트 (${res.wrongs.length}문제)</summary>${res.wrongs.map(w=>`<div class="wrong-item"><div>${esc(w.q)}</div><div class="a">정답: ${esc(w.ans)}</div><div class="e">${esc(w.exp)}</div></div>`).join("")}</details>`;
}

// ---------- 결과 화면: 내성 그래프 ----------
function drawResGraph(){ const box=document.getElementById("resGraph"); const L=G.resLog; if(!L||L.length<4||G.raid){ box.innerHTML=""; return; }
 const ks=Object.keys(G.weapons), W=640,H=210,l=40,r=12,t=14,b=26, T=L[L.length-1].t, X=v=>l+(W-l-r)*v/T, Y=v=>t+(H-t-b)*(1-v/70);
 const line=k=>{ const s=L.filter(q=>q.r[k]!==undefined); return `<polyline fill="none" stroke="${WCOL[k]}" stroke-width="3" stroke-linejoin="round" points="${s.map(q=>X(q.t).toFixed(1)+","+Y(q.r[k]).toFixed(1)).join(" ")}"/>`; };
 let bands="",s0=L[0]; for(let i=1;i<=L.length;i++){ const q=L[i]; if(!q||q.m!==s0.m){ const e=q||L[L.length-1]; bands+=`<rect x="${X(s0.t)}" y="${H-b-5}" width="${Math.max(1,X(e.t)-X(s0.t))}" height="5" fill="${WCOL[s0.m]}"/>`; if(q) bands+=`<line x1="${X(q.t)}" x2="${X(q.t)}" y1="${t}" y2="${H-b}" stroke="#fff" stroke-opacity=".28" stroke-dasharray="4 4"/>`; s0=q; } }
 const top=ks.map(k=>[k,Math.max(...L.map(q=>q.r[k]||0))]).sort((p,q)=>q[1]-p[1])[0];
 box.innerHTML=`<div class="sec">🧫 내 판의 내성균 비율 그래프</div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="시간에 따른 무기별 내성균 비율">${[0,20,40,60].map(v=>`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#4b3a66"/><text x="${l-6}" y="${Y(v)+4}" text-anchor="end" fill="#a99cc4" font-size="12">${v}%</text>`).join("")}${bands}${ks.map(line).join("")}<text x="${l}" y="${H-8}" fill="#a99cc4" font-size="12">0분</text><text x="${W-r}" y="${H-8}" text-anchor="end" fill="#a99cc4" font-size="12">${fmt(T)}</text></svg>
 <div class="row lg">${ks.map(k=>`<span><i style="background:${WCOL[k]}"></i>${WEAPONS[k].ic} ${WEAPONS[k].name}</span>`).join("")}</div>
 <div class="hint" style="text-align:left">맨 아래 색띠는 그때 쓴 주력 무기, 세로 점선은 주력을 바꾼 순간이에요. 가장 높았던 내성은 <b>${WEAPONS[top[0]].name} ${top[1]}%</b>. 주력을 바꾼 뒤 그 무기의 내성균 비율이 어떻게 달라졌는지 살펴보세요.<br>🔬 무기가 내성을 만들어 낸 게 아니에요. 처음부터 조금 섞여 있던 내성균이 살아남아 자손을 남겼기 때문에 비율이 늘어난 거예요.</div>`;
}
function guideRules(sec,item){
 sec("🧫 내성: 이 게임의 핵심"); item("🛡️","내성균","색깔 껍질을 두른 세균이에요. 껍질과 같은 색 무기에는 피해를 15%만 받지만, 다른 무기에는 조금 더 약해요."); item("🎯","주력 무기","단추에 빨간색으로 '안 통함'이 뜨면 '이걸로!' 단추를 눌러요(또는 1~5, 스페이스). 주력은 더 세게, 나머지는 조금 약하게 공격해요. 한 무기를 오래 쓰면 그 무기의 내성균이 늘어요. 내성이 30% 넘게 쌓였을 때 바꾸면 허를 찔러 7초 동안 공격력 1.5배!"); item("👑","보스의 껍질","보스는 내가 가장 많이 쓴 무기에 내성 껍질을 둘러요. 체력이 줄면 껍질이 바뀌기도 해요.");
 sec("⚗️ 무기 조합"); item("⚗️","두 무기의 효과 겹치기","효과가 겹치면 특별한 반응이 일어나요. 조합 반응에는 내성이 통하지 않아요. 첫 화면의 칭호·조합 도감에서 12가지를 모아 보세요."); sec("🗓️ 오늘의 변이"); item("🗓️","날마다 바뀌는 규칙","하루에 하나씩 규칙이 바뀌는 연습 모드예요. 순위도 날마다 새로 시작해요."); sec("👹 보스의 고유 기술"); item("☣️","바닥 표시를 보세요","빨간 표시는 곧 위험해지는 곳, 하늘색 표시는 안전한 길이나 구역이에요. 보스마다 쓰는 기술이 달라요."); sec("🧬 변이균과 무대"); item(guideIcon(x=>x.drawImage(SPR.sets[0].mutant.n[0],0,0,80,72,0,2,44,40)),"변이균","틀린 문제가 잠시 뒤 변이균이 되어 돌아와요. 잡고 다시 맞히면 퀴즈 카드와 체력을 얻어요."); item(guideIcon(x=>x.drawImage(SPR.sink[0],0,0,64,60,0,2,44,41)),"손 씻기 (급식실)","닿으면 체력이 회복되고 잠깐 무적이 돼요."); item(guideIcon(x=>x.drawImage(SPR.wbc[0],0,0,68,64,0,2,44,41)),"백혈구 (몸속)","세균을 쫓아가 잡아먹는 아군이에요.");
 sec("💪 기본 체력"); item("👟","이속·체력·자석","보스를 2마리 잡을 때마다 보스 보상과 별도로 보너스 카드를 한 장 더 골라요. 보조 도구 칸을 차지하지 않아요.");
 sec("⚔️ 무기와 짝 (무기 5개, 보조 도구 5개까지)"); for(const w of Object.values(WEAPONS)) item(w.ic,w.name,w.desc,`+ ${PASSIVES[w.pair].ic} ${PASSIVES[w.pair].name} → ${w.evoIc} ${w.evo}`);
}
