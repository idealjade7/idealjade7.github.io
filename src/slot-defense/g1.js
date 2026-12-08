// =====================================================================
//  과학실 슬롯 수비대 — 슬롯머신 오토배틀러 디펜스 (중1~3 과학 개념 학습)
// =====================================================================
"use strict";
const $ = id => document.getElementById(id);
const rnd = (a,b) => a + Math.random()*(b-a);
const pick = a => a[(Math.random()*a.length)|0];
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=(Math.random()*(i+1))|0; [a[i],a[j]]=[a[j],a[i]]; } return a; }
function esc(s){ return String(s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function fmtT(s){ s=Math.max(0,s|0); return `${(s/60)|0}:${String(s%60).padStart(2,"0")}`; }
const LVN = {1:"기초",2:"보통",3:"도전"};

// ================= 설정 =================
const CLEAR_WAVE = 20;          // 도전 모드: 20웨이브 보스까지 잡으면 클리어
const BOSS_EVERY = 5;
const BASE_HP = 20;
const START_GOLD = 20;
const STARTER_SPINS = 3, STARTER_MIN = 2;   // 시작 뽑기 공짜 스핀 수 · 최소 보장 인원
let MAX_LV = 70;                // 유닛 최고 레벨 (무한 모드는 새 게임 때 99로)
const MAX_LV_CLEAR = 70, MAX_LV_ENDLESS = 99;
const PREP_SEC = 35;            // 준비 시간이 끝나면 전투가 자동으로 시작돼요 (준비 완료를 누르면 바로 시작 + 남은 시간 보너스)
const ROUND_N = 3;              // 정산 퀴즈 문제 수
const GOLD_LV = {1:7, 2:9, 3:11};   // 정답 1개당 골드 (기본 보상을 올린 대신 조금 낮췄어요)
const RANK_DB_URL = "https://hkgms-820ff-default-rtdb.asia-southeast1.firebasedatabase.app";
const RANK_PATH = "slot_ranks";
const CLASS_COUNT = 11;
const W = 1000, H = 480, TOP = 58;
const GX0 = 64, CW = 88, GY0 = 66, RH = 102;
const colX = c => GX0 + c*CW + CW/2;
const rowY = r => GY0 + r*RH + RH - 12;
const BASE_X = 40;
let HPG=1.31, HPG2=1.2, LVK=0.2;   // HPG2: 20웨이브 이후(무한 모드) 웨이브당 체력 성장

// ================= 직업 (6직업) =================
const CLS = {
 warrior:{name:"과학 전사",   t:"호선", ic:"⚔️", col:"#ff8a3c", hp:160, atk:15, as:1.0,  rng:46,  spd:74, melee:true, role:"근접 딜러 · 앞장서서 베어요", eng:"체력 +15%, 받는 피해 -8%"},
 shield:{name:"과학 방패병",  t:"성근", ic:"🛡️", col:"#4a86e0", hp:330, atk:7,  as:.8,   rng:46,  spd:60, melee:true, role:"탱커 · 적을 막아서요", eng:"6초마다 보호막(최대 체력 15%), 15% 확률 기절"},
 archer:{name:"과학 궁수",    t:"여림", ic:"🏹", col:"#ff6b8a", hp:85,  atk:11, as:1.25, rng:400, spd:64, role:"원거리 딜러 · 화살을 쏴요", eng:"공격 속도 +12%, 추가 화살 +1"},
 mage:{name:"과학 마법사",    t:"재경", ic:"🔮", col:"#9b7bff", hp:80,  atk:13, as:.62,  rng:330, spd:58, aoe:70, role:"광역·둔화 · 터지는 구슬", eng:"둔화 20%, 폭발 범위 +20"},
 spear:{name:"과학 창병",     t:"상민", ic:"🔱", col:"#e0463a", hp:145, atk:13, as:.9,   rng:112, spd:68, pierce:1, role:"중거리 · 적을 꿰뚫어요", eng:"관통 +1, 공격력 +8%"},
 cleric:{name:"과학 성직자",  t:"지연", ic:"📖", col:"#ffd84a", hp:105, atk:7,  as:.8,   rng:280, spd:62, heal:true, role:"회복 · 다친 아군을 치료해요", eng:"흡혈 8%, 4초마다 주변 아군 회복"},
};
const CLS_IDS = ["warrior","shield","archer","mage","spear","cleric"];
const ENG_SHORT = {warrior:"전", shield:"방", archer:"궁", mage:"마", spear:"창", cleric:"성"};
const BRANCH = {
 warrior:[{id:"plasma", name:"플라즈마 검사", ic:"⚡", desc:"공격력 1.3배 · 맞힌 곳 둘레의 적까지 함께 베어요.", atk:1.3, splash:80, splashFull:true, col:["#7ff3ff","#3ab0ff"]},
          {id:"inertia",name:"관성 돌격대",   ic:"💥", desc:"체력 1.35배 · 때릴 때마다 적을 밀어내고 잠깐 멈추게 해요.", hp:1.35, push:true, col:["#ffb347","#e06a1a"]}],
 shield:[{id:"magnet", name:"자기장 수호자", ic:"🧲", desc:"5초마다 주변 아군 모두에게 보호막(최대 체력 20%).", hp:1.15, magnet:true, col:["#ff6bd5","#a83ae0"]},
         {id:"gravity",name:"중력 방벽",     ic:"🌀", desc:"4초마다 앞쪽 적을 끌어당겨 1.2초 동안 묶어요.", hp:1.25, gravity:true, col:["#4a4f75","#9b7bff"]}],
 archer:[{id:"laser",  name:"레이저 저격수", ic:"🔦", desc:"사거리 +120 · 레이저가 일직선의 적을 모두 꿰뚫어요.", rng:120, laser:true, col:["#ff3b3b","#ffd0d0"]},
         {id:"refract",name:"굴절 사수",     ic:"🌈", desc:"화살이 맞은 뒤 꺾여서 적 3마리를 더 맞혀요.", bounce:3, col:["#7ff3ff","#ffd84a"]}],
 mage:[{id:"alchem",  name:"화학 연금술사", ic:"🧪", desc:"터진 자리에 독 구름이 남아 3초 동안 계속 피해를 줘요.", poison:true, col:["#7dff6a","#2fbf74"]},
       {id:"electric",name:"전기 술사",     ic:"⚡", desc:"번개가 적 5마리를 차례로 튀며 맞혀요.", chain:5, col:["#fff36b","#7ff3ff"]}],
 spear:[{id:"pierceM", name:"관통 창술사",  ic:"➶", desc:"사거리 +50 · 찌르기가 일직선의 적을 모두 꿰뚫어요.", rng:50, lineAll:true, col:["#ffd84a","#e0a400"]},
        {id:"whirlS",  name:"회오리 창병",  ic:"🌪️", desc:"창을 휘둘러 내 둘레의 적을 한꺼번에 공격해요.", whirl:85, hp:1.2, col:["#7ff3ff","#2f9fd0"]}],
 cleric:[{id:"angel",  name:"대천사",       ic:"👼", desc:"회복량 1.6배 · 웨이브마다 쓰러진 아군 1명을 되살려요.", healM:1.6, revive:true, col:["#ffffff","#ffd84a"]},
         {id:"judge",  name:"빛의 심판관",  ic:"🌟", desc:"빛의 화살이 적 3마리를 튀며 맞히고, 근처 아군을 치료해요.", holyChain:3, atk:1.4, col:["#fff36b","#ff9a3c"]}],
};
// 융합 직업: 주 직업에 다른 직업을 섞으면 그 직업의 특성이 더해지고 무기·모습이 바뀌어요
const HYB = {
 warrior:{shield:"철퇴병", archer:"쌍검 사냥꾼", mage:"마검사", spear:"장창 기사", cleric:"성기사"},
 shield:{warrior:"중장갑 투사", archer:"요새 저격수", mage:"결계 수호자", spear:"팔랑크스", cleric:"성방패병"},
 archer:{warrior:"검무 궁수", shield:"석궁병", mage:"마탄의 사수", spear:"작살 사수", cleric:"성궁수"},
 mage:{warrior:"전투 마법사", shield:"방벽 마법사", archer:"별빛 마도사", spear:"번개 창술사", cleric:"현자"},
 spear:{warrior:"창기병", shield:"근위 창병", archer:"투창병", mage:"마창 기사", cleric:"성창병"},
 cleric:{warrior:"전투 사제", shield:"수호 사제", archer:"천사 궁수", mage:"대현자", spear:"성전 기사"},
};
// 섞은 직업이 주는 특성
const HYB_FX = {
 warrior:"💪 힘: 공격력 +25%, 근접 공격이 둘레까지 퍼져요",
 shield:"🔨 무거운 무기: 공격력·체력 +20%, 때릴 때 20% 기절",
 archer:"🏃 민첩: 공격·이동 속도 +25%, 추가 공격 +1",
 mage:"✨ 마력: 폭발 범위 +60, 둔화 +25%",
 spear:"🔱 관통: 관통 +2, 사거리 +30",
 cleric:"😇 신성: 악령류(유령·보스) 피해 +60%, 흡혈 10%",
};
// 3직업 전설 융합 (융합 직업에 세 번째 직업을 합쳐 Lv.20 이상이 되면)
const TRIPLE = {
 "archer,shield,warrior":"만능 용병", "mage,shield,warrior":"룬 기사", "shield,spear,warrior":"철벽 기사단장", "cleric,shield,warrior":"성전 수호기사",
 "archer,mage,warrior":"마법 레인저", "archer,spear,warrior":"사냥 기병", "archer,cleric,warrior":"빛의 검사", "mage,spear,warrior":"용기사",
 "cleric,mage,warrior":"성검 마도사", "cleric,spear,warrior":"성창 기사단장", "archer,mage,shield":"요새 마도사", "archer,shield,spear":"성벽 수비대장",
 "archer,cleric,shield":"수호 천사", "mage,shield,spear":"마법 요새", "cleric,mage,shield":"결계 대주교", "cleric,shield,spear":"신성 팔랑크스",
 "archer,mage,spear":"폭풍 사수", "archer,cleric,mage":"별의 현자", "archer,cleric,spear":"천공 기병", "cleric,mage,spear":"번개 대사제",
};
const triKey = arr => arr.slice().sort().join(",");
function hybBranch(cls, sub){ return {id:"h_"+sub, hybrid:true, subs:[sub], sub, name:HYB[cls][sub], ic:"🧬", desc:`${CLS[cls].name} + ${CLS[sub].name} · ${HYB_FX[sub]}`, atk:1.1, hp:1.1, col:[CLS[sub].col,"#ffffff"]}; }
function triBranch(cls, a, b){ const subs=[a,b].sort(); return {id:"t_"+subs.join("_"), triple:true, subs, sub:subs[0], name:TRIPLE[triKey([cls,a,b])], ic:"🌈", desc:`${CLS[cls].name} + ${CLS[a].name} + ${CLS[b].name} 전설 융합 · 공격력·체력 1.3배 + ${HYB_FX[a].split(":")[0]} + ${HYB_FX[b].split(":")[0]}`, atk:1.3, hp:1.3, col:["#ffd84a","#ff6ad8"]}; }
function getBranch(cls, id){ if(!id) return null; if(id.startsWith("h_")) return hybBranch(cls, id.slice(2)); if(id.startsWith("t_")){ const [a,b]=id.slice(2).split("_"); return triBranch(cls,a,b); } return BRANCH[cls].find(b=>b.id===id); }
const subsOf = id => !id?null : id.startsWith("h_")?[id.slice(2)] : id.startsWith("t_")?id.slice(2).split("_") : null;
// 레벨이 오르면 새로 생기는 스킬 (자동 사용)
const SKILLS = {
 warrior:[{lv:15,n:"회전 베기",cd:6,k:"nova",r:105,m:2.4},{lv:30,n:"질풍 돌진",cd:8,k:"dash",r:95,m:3},{lv:50,n:"천둥 일격",cd:12,k:"nova",r:200,m:5,stun:1,bolt:true}],
 shield:[{lv:15,n:"도발의 외침",cd:8,k:"taunt",r:220},{lv:30,n:"방패 강타",cd:7,k:"nova",r:105,m:2,stun:1.5},{lv:50,n:"철벽 결계",cd:14,k:"guard",v:.45}],
 archer:[{lv:15,n:"연속 사격",cd:6,k:"volley",c:6,m:1},{lv:30,n:"화살비",cd:9,k:"rain",c:16,r:130,m:1.4},{lv:50,n:"유성 화살",cd:12,k:"lance",len:1000,m:8,col:"#ffd84a"}],
 mage:[{lv:15,n:"화염구",cd:7,k:"fireball",r:115,m:3},{lv:30,n:"얼음 폭풍",cd:10,k:"frost",r:240,m:1.5},{lv:50,n:"메테오",cd:14,k:"meteor",r:210,m:8,stun:1}],
 spear:[{lv:15,n:"꿰뚫기",cd:6,k:"lance",len:320,m:3,col:"#ffffff"},{lv:30,n:"창 회오리",cd:9,k:"whirl",r:135,m:2.5},{lv:50,n:"용창 일섬",cd:13,k:"lance",len:1000,m:7,col:"#ff6b4a"}],
 cleric:[{lv:15,n:"치유의 빛",cd:8,k:"healAll",v:.25},{lv:30,n:"부활 기도",cd:15,k:"revive",v:.5},{lv:50,n:"성스러운 심판",cd:15,k:"judge",m:3,v:.2}],
};
const TRAITS = [
 {id:"tough", n:"튼튼함", d:"체력 +10%"}, {id:"quick", n:"날렵함", d:"공격 속도 +10%"},
 {id:"focus", n:"집중력", d:"공격력 +10%"}, {id:"calm", n:"침착함", d:"받는 피해 -6%"}, {id:"eye", n:"매의 눈", d:"사거리 +30"},
];
const AWAKE = ["", "각성", "초월", "전설", "신화", "우주급", "만렙"];
const awakeOf = lv => lv>=20 ? Math.min(AWAKE.length-1, Math.floor((lv-10)/10)) : 0;

// ================= 코어(유물) =================
const CORES = [
 {id:"respin",   ic:"🔒", n:"고정 리스핀",   d:"꽝이 나면 두 칸이 같은 줄을 고정하고 한 번 더 공짜로 돌려요. (웨이브당 1번)"},
 {id:"exclude",  ic:"🚫", n:"심볼 제외",     d:"직업 1개를 슬롯에서 빼요. 남은 직업이 훨씬 잘 맞아요."},
 {id:"double",   ic:"✌️", n:"2배 소환",      d:"웨이브마다 처음 맞은 줄은 유닛이 2명 나와요."},
 {id:"discount", ic:"🏷️", n:"첫 스핀 할인",  d:"웨이브마다 첫 스핀이 반값이에요."},
 {id:"combo",    ic:"🔥", n:"과학 콤보",     d:"정산 퀴즈를 3문제 모두 맞히면 다음 스핀 공짜 + 다음 전투 공격 속도 +25%."},
 {id:"golden",   ic:"🌟", n:"황금 별",       d:"빛나는 별(와일드)이 더 자주 나와요."},
 {id:"interest", ic:"🏦", n:"보급 이자",     d:"웨이브가 끝날 때 가진 골드의 15%(최대 20)를 더 받아요."},
 {id:"elite",    ic:"🎖️", n:"정예 소환",     d:"새로 소환되는 유닛이 Lv.2부터 시작해요."},
 {id:"barracks", ic:"🏕️", n:"확장 막사",     d:"최대 유닛 수 +2."},
 {id:"megaphone",ic:"📣", n:"확성기",        d:"개념 폭격이 정답 3개면 충전되고, 피해가 30% 세져요."},
 {id:"scholar",  ic:"🎓", n:"학구열",        d:"정산 퀴즈에서 맞힌 문제마다 골드 +4 더."},
 {id:"fortify",  ic:"🧱", n:"기지 보강",     d:"기지 체력 최대치 +8, 바로 8 회복."},
 {id:"lucky",    ic:"🍀", n:"행운의 합체",   d:"합체할 때 강화 각인(1.5배)이 나올 확률 35% → 70%."},
];
// 고유 코어를 다 모으면 계속 겹쳐 쌓을 수 있는 '연구 코어'가 나와요
const RESEARCH = [
 {id:"atk",  ic:"🔬", n:"공격 연구", d:"모든 유닛 공격력 +7% (겹쳐 쌓여요)"},
 {id:"hp",   ic:"🧪", n:"체력 연구", d:"모든 유닛 체력 +10% (겹쳐 쌓여요)"},
 {id:"as",   ic:"⚙️", n:"속도 연구", d:"모든 유닛 공격 속도 +5% (겹쳐 쌓여요)"},
 {id:"base", ic:"🏰", n:"기지 수리", d:"기지 최대 체력 +4, 체력 10 회복"},
 {id:"skill",ic:"📜", n:"전술 연구", d:"모든 유닛 스킬·필살 피해 +10% (겹쳐 쌓여요)"},
];
// ================= 개념 보너스 카드 (연속 정답 5개마다 1장 고르기) =================
const BONUS = [
 {id:"cat",    ic:"🧪", n:"촉매",        d:"다음 스핀 2번이 공짜"},
 {id:"chain",  ic:"⚛️", n:"연쇄 반응",   d:"다음 당첨 때 선생님이 2명씩 나와요"},
 {id:"ticket", ic:"🎫", n:"지정 소환권", d:"원하는 직업의 선생님을 바로 1명 소환"},
 {id:"scope",  ic:"🔭", n:"망원경",      d:"다음 스핀 2번은 별(와일드)이 3배 잘 나와요"},
 {id:"vaccine",ic:"💉", n:"백신",        d:"기지 최대 체력 +2, 체력 6 회복"},
 {id:"magnet", ic:"🧲", n:"자석",        d:"다음 전투에서 몬스터를 잡으면 30% 확률로 +1골드"},
];
// 🔬 연구소: 남는 골드로 연구 코어를 사요 (살수록 비싸져요) — 유닛이 꽉 차고 만렙이 되어도 골드를 쓸 곳
const labCost = () => 40 + 25*(G.labN||0);
function coreGap(n){ return 5+Math.floor(n/2); }   // 코어를 받을수록 다음 코어까지 스핀이 조금씩 더 필요해요
function takeResearch(r){
 G.res[r.id]=(G.res[r.id]||0)+1;
 if(r.id==="base"){ G.baseMax+=4; G.baseHp=Math.min(G.baseMax,G.baseHp+10); }
 for(const u of G.allies) calcStats(u);
}
let G = null;
const hasCore = id => G && G.cores.includes(id);
const ultNeed = () => hasCore("megaphone")?3:5;

// ================= 오개념 몬스터 =================
const ETYPES = {
 slime:   {n:"물음표 슬라임", hp:1,   spd:44, dmg:1,   w:[1,99],  trait:null,     mk:"makeSlime"},
 atom:    {n:"폭주 전자",     hp:.6,  spd:76, dmg:.8,  w:[3,99],  trait:"swift",  mk:"makeAtom"},
 rock:    {n:"운석 골렘",     hp:2.5, spd:28, dmg:1.6, w:[4,99],  trait:"armor", armor:.2, sa:true, mk:"makeRock"},
 flask:   {n:"산성 플라스크", hp:.8,  spd:38, dmg:.7,  w:[6,99],  trait:"ranged", ranged:230, mk:"makeFlask"},
 robot:   {n:"녹슨 로봇",     hp:1.4, spd:46, dmg:1.1, w:[8,99],  trait:"armor", armor:.3, sa:true, mk:"makeRobot"},
 ghost:   {n:"양자 유령",     hp:.9,  spd:42, dmg:.9,  w:[9,99],  trait:"phase",  mk:"makeGhost"},
 molecule:{n:"분자 쌍둥이",   hp:1.3, spd:38, dmg:1,   w:[11,99], trait:"split", split:true, mk:"makeMolecule"},
 fairy:   {n:"촉매 요정",     hp:.7,  spd:34, dmg:.5,  w:[12,99], trait:"support", mk:"makeFairy"},
 cart:    {n:"자석 수레",     hp:1.6, spd:88, dmg:1.3, w:[14,99], trait:"charge", mk:"makeCart"},
 kid:     {n:"떨어진 원자",   hp:1,   spd:52, dmg:.6,  w:[999,0], trait:"swift",  mk:"makeAtomKid"},
 gold:    {n:"황금 슬라임",   hp:3,   spd:70, dmg:0,   w:[999,0], trait:null,     mk:"makeGoldSlime"},
};
// 상성: 몬스터 성질마다 약점 직업이 있어요 (약점이면 피해 ×1.6 「효과 굉장!」)
const ETRAIT = {
 swift:  {n:"날쌘형",   ic:"💨", weak:["archer","spear"]},
 armor:  {n:"장갑형",   ic:"🔩", weak:["mage","spear"]},
 ranged: {n:"원거리형", ic:"🎯", weak:["warrior","shield"]},
 split:  {n:"분열형",   ic:"🧫", weak:["mage","cleric"]},
 phase:  {n:"위상형",   ic:"👻", weak:["cleric","archer"]},
 support:{n:"지원형",   ic:"💚", weak:["archer","warrior"]},
 charge: {n:"돌진형",   ic:"⚡", weak:["shield","warrior"]},
};
const WEAK_MUL = 1.6;
function isWeak(u,e){ const t=e.trait&&ETRAIT[e.trait]; if(!t||!u) return false; return t.weak.includes(u.cls) || (u.br&&u.br.hybrid&&t.weak.includes(u.br.sub)); }
// 시너지: 같은 직업이 2명·4명 모이면 그 직업이 강해져요
const SYN = {
 warrior:["", "공격력 +15%", "공격력 +35%"],
 shield: ["", "체력 +20%", "체력 +45% · 아군 모두 받는 피해 -10%"],
 archer: ["", "공격 속도 +15%", "공격 속도 +35%"],
 mage:   ["", "폭발 범위 +25", "폭발 범위 +55 · 둔화 +15%"],
 spear:  ["", "관통 +1", "관통 +2 · 공격력 +15%"],
 cleric: ["", "회복량 +25%", "회복량 +60% · 아군 모두 천천히 회복"],
};
let SYNLV = {};
// 처음 1~2판은 웨이브마다 기능이 하나씩 열려요: 2웨이브 합체 → 3웨이브 상성·예고 → 4웨이브 코어·시너지
const FEAT_WAVE = {merge:2, scout:3, core:4, syn:4};
function feat(k){ return !G || !G.learn || G.wave>=FEAT_WAVE[k]; }
function synLevels(){ const c={}; for(const u of (G?G.allies:[])) c[u.cls]=(c[u.cls]||0)+1; const L={}; for(const k of CLS_IDS) L[k]=!feat("syn")?0:((c[k]||0)>=4 && !isClearMode())?2:(c[k]||0)>=2?1:0; return {L,c}; }
function synUpdate(){ if(!G) return; const {L}=synLevels(); const sig=JSON.stringify(L); if(sig!==G.synSig){
  const prev=SYNLV||{}; G.synSig=sig; SYNLV=L; for(const u of G.allies) calcStats(u);
  if(!G.sim && G.synInit){ for(const k of CLS_IDS) if((L[k]||0)>(prev[k]||0)){ banner(`${CLS[k].ic} ${CLS[k].name} 시너지 ${"★".repeat(L[k])} 발동! ${SYN[k][L[k]]}`); SFX.win&&SFX.win(); break; } }
  G.synInit=true; } }
// 시너지까지 몇 명 남았는지: 1명 → 2명(★), 3명 → 4명(★★)
// 20웨이브 도전 모드는 2명(★)까지만, 무한 모드는 4명(★★)까지 시너지가 있어요
const synFull = () => isClearMode()?2:4;
function synNext(k){ const n=G?G.allies.filter(u=>u.cls===k).length:0; return n<2?2-n:n<synFull()?synFull()-n:0; }
// 업적
const ACH = [
 {id:"fusion",  ic:"🧬", n:"첫 융합",       d:"융합 직업으로 전직하기"},
 {id:"jackpot", ic:"🌟", n:"잭팟!",         d:"별 3개 한 줄 맞히기"},
 {id:"combo50", ic:"🔥", n:"50 콤보",       d:"한 웨이브에 50마리 연속 처치"},
 {id:"combo150",ic:"☄️", n:"150 콤보",      d:"한 웨이브에 150마리 연속 처치"},
 {id:"golden",  ic:"💰", n:"황금 사냥꾼",   d:"황금 슬라임 잡기"},
 {id:"elite10", ic:"⚔️", n:"엘리트 사냥꾼", d:"엘리트 몬스터 누적 10마리 처치"},
 {id:"nodmg",   ic:"🛡️", n:"철벽 수비",     d:"기지 피해 없이 보스 웨이브 막기"},
 {id:"perfect3",ic:"🎯", n:"만점왕",        d:"한 판에 퍼펙트 정산 3번"},
 {id:"lv70",    ic:"👑", n:"만렙",          d:"유닛 하나를 Lv.70까지 키우기"},
 {id:"dex10",   ic:"📖", n:"수집가",        d:"도감 10종 모으기"},
 {id:"dex30",   ic:"📚", n:"박물관장",      d:"도감 30종 모으기"},
 {id:"legend",  ic:"🌈", n:"전설의 탄생",   d:"3직업 전설 융합 만들기"},
 {id:"dex68",   ic:"🏛️", n:"도감 완성",     d:"도감 68종 모두 모으기"},
 {id:"clear",   ic:"🏆", n:"과학실 수호자", d:"도전 모드 20웨이브 클리어"},
 {id:"endless30",ic:"♾️",n:"끝없는 수비",   d:"무한 모드 30웨이브 도달"},
];
let ACHS = {}, ACHC = {elite:0};
function achGet(id){ if(ACHS[id]) return; ACHS[id]=1; store.set("slot-ach",ACHS); if(G&&G.sim) return; const a=ACH.find(x=>x.id===id); if(a){ toast(`🏅 업적 달성! ${a.ic} ${a.n}`); SFX.dex(); } }
function dexAch(){ if(DEX.size>=10) achGet("dex10"); if(DEX.size>=30) achGet("dex30"); if(DEX.size>=68) achGet("dex68"); }

let WAVE_BASE=40, WAVE_GROW=1.2;
const WAVE_PAY_MUL=[.6,.8,1,1];   // 정산 퀴즈 정답 0·1·2·3개일 때 웨이브 방어 보상 비율   // 웨이브를 막으면 받는 기본 골드(퀴즈와 별개)
let LATE=1.04, LATE_W=10, SPIN_RAMP=1, FIRST_BOSS=0.75;   // 5웨이브 첫 보스는 입문 보스(체력 75%, 분노 없음)   // 후반(11웨이브~) 추가 체력 성장
const waveHp = w => chm(CH_HP,w) * (w<=CLEAR_WAVE ? HP0*Math.pow(HPG,w-1) : HP0*Math.pow(HPG,CLEAR_WAVE-1)*Math.pow(HPG2,w-CLEAR_WAVE)) * Math.pow(LATE, Math.max(0,Math.min(w,CLEAR_WAVE)-LATE_W));
let DMGG=1.19, HP0=34, BOSSM=4, BOSSI=2.5;
// 20웨이브 도전 모드는 무한 모드보다 몬스터가 많고 세요 (무한 모드는 오래 버티는 맛이 있도록 그대로)
let CH_N=1.35, CH_DMG=1.4, CH_HP=1.25;
const isClearMode = () => !!(G && G.mode==="clear");
// 1웨이브는 그대로, 10웨이브부터 최대로: 초반은 배우기 쉽고 후반은 긴장감 있게
const chm = (base,w) => isClearMode() ? 1+(base-1)*Math.min(1,Math.max(0,(w-5)/5)) : 1;   // 1~5웨이브는 그대로, 6웨이브부터 올라가 10웨이브에 최대
const waveDmg = w => 9*Math.pow(DMGG,w-1)*chm(CH_DMG,w);
const isBossWave = w => w%BOSS_EVERY===0;

// ================= 효과음 =================
let AC=null, muted=false, musicOn=true;
try{ muted=localStorage.getItem("slot-mute")==="1"; musicOn=localStorage.getItem("slot-music")!=="0"; }catch(e){}
let MASTER=null;
function audioInit(){ if(!AC){ try{ AC=new (window.AudioContext||window.webkitAudioContext)(); MASTER=AC.createGain(); MASTER.gain.value=1; MASTER.connect(AC.destination); }catch(e){} } if(AC&&AC.state==="suspended") AC.resume(); Music.kick(); }
function tone(f,d=.1,type="square",v=.06,slide=0,delay=0,dest){ if(muted||!AC) return; const t=AC.currentTime+delay; const o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(g).connect(dest||MASTER); o.start(t); o.stop(t+d+.02); }
function noise(d=.1,v=.05,delay=0,hp=800,dest){ if(muted||!AC) return; const t=AC.currentTime+delay; const b=AC.createBuffer(1,Math.max(1,AC.sampleRate*d|0),AC.sampleRate), a=b.getChannelData(0); for(let i=0;i<a.length;i++) a[i]=(Math.random()*2-1)*(1-i/a.length); const s=AC.createBufferSource(); s.buffer=b; const f=AC.createBiquadFilter(); f.type="highpass"; f.frequency.value=hp; const g=AC.createGain(); g.gain.value=v; s.connect(f).connect(g).connect(dest||MASTER); s.start(t); }
let lastHit=0;
const SFX = {
 tick(){ tone(900,.03,"square",.025); },
 stop(i){ tone(320+i*60,.07,"square",.06); noise(.04,.03); },
 win(){ [523,659,784,1047].forEach((f,i)=>tone(f,.14,"square",.06,0,i*.07)); },
 jackpot(){ [523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,.16,"square",.06,0,i*.06)); tone(2093,.4,"triangle",.05,0,.4); },
 lose(){ tone(220,.15,"triangle",.05,-80); },
 ok(){ tone(784,.08,"square",.06); tone(1175,.14,"square",.06,0,.08); },
 bad(){ tone(200,.22,"sawtooth",.05,-90); },
 coin(){ tone(1319,.05,"square",.04); tone(1760,.09,"square",.04,0,.05); },
 hit(){ const n=performance.now(); if(n-lastHit<45) return; lastHit=n; noise(.05,.03,0,1500); },
 big(){ noise(.18,.07,0,300); tone(160,.2,"sawtooth",.05,-80); },
 boom(){ noise(.35,.09,0,150); tone(110,.3,"sawtooth",.06,-60); },
 leak(){ tone(160,.3,"sawtooth",.07,-80); },
 summon(){ tone(392,.08,"triangle",.07); tone(784,.16,"triangle",.07,0,.07); },
 merge(){ [330,440,554,660,880].forEach((f,i)=>tone(f,.1,"triangle",.06,0,i*.045)); },
 promo(){ [392,523,659,784,1047,1319].forEach((f,i)=>tone(f,.18,"square",.05,0,i*.08)); },
 skill(){ tone(660,.12,"square",.05,600); noise(.12,.04,0,2000); },
 heal(){ [880,1175,1568].forEach((f,i)=>tone(f,.12,"sine",.05,0,i*.05)); },
 boss(){ tone(90,.6,"sawtooth",.08,-30); tone(60,.8,"square",.05,0,.2); },
 ult(){ noise(.5,.1,0,100); tone(200,.5,"sawtooth",.07,400); tone(80,.6,"square",.06,-30,.1); },
 start(){ [262,330,392,523].forEach((f,i)=>tone(f,.1,"square",.05,0,i*.06)); },
 clear(){ [523,659,784,659,784,1047].forEach((f,i)=>tone(f,.15,"square",.06,0,i*.09)); },
 victory(){ [523,523,523,659,784,659,784,1047].forEach((f,i)=>tone(f,.2,"square",.06,0,i*.12)); },
 beat(){ tone(70,.12,"sine",.12); tone(55,.12,"sine",.1,0,.13); },
 coin2(){ tone(1568,.05,"square",.03); },
 dex(){ [1047,1319,1568,2093].forEach((f,i)=>tone(f,.1,"triangle",.05,0,i*.06)); },
};

// ================= 배경 음악: 중세 기사 이야기 =================
// 준비 시간(성 안의 평화) · 전투(기사단 행진) · 보스(어둠의 성채) 세 곡을 번갈아 틀어요.
const Music = (()=>{
 let bus=null, cur=null, want="prep", step=0, nextT=0, timer=null;
 const mf=m=>440*Math.pow(2,(m-69)/12);
 // 음 이름 → MIDI (예: "D4")
 const N=s=>{ if(!s||s==="-") return null; const m=s.match(/^([A-G])(#|b)?(\d)$/); const b={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==="#"?1:m[2]==="b"?-1:0); return 12*(+m[3]+1)+b; };
 const seq=str=>str.trim().split(/\s+/).map(N);
 // 장면별 곡: 준비 = 성 안뜰 · 전투 1~5웨이브 기사단 행진 / 6~10 방패 진형 / 11~ 기사단 돌격 · 보스 = 마왕성의 문 · 최종 보스 = 최후의 결전
 const SONGS={
  prep:{bpm:96, lead:"triangle", leadV:0.045,
   mel:seq("A4 - D5 E5 F5 - E5 D5  C5 - D5 - A4 - - -  F4 - G4 A4 C5 - D5 -  E5 - D5 C5 D5 - - -  A4 - D5 E5 F5 - G5 A5  G5 - F5 E5 D5 - C5 -  D5 - E5 F5 E5 - C5 -  D5 - - - - - - -"),
   bass:seq("D3 A3 D4 A3 D3 A3 D4 A3  C3 G3 C4 G3 C3 G3 C4 G3  F2 C3 F3 C3 F2 C3 F3 C3  C3 G3 C4 G3 G2 D3 G3 D3  D3 A3 D4 A3 D3 A3 D4 A3  Bb2 F3 Bb3 F3 C3 G3 C4 G3  F2 C3 F3 C3 A2 E3 A3 E3  D3 A3 D4 A3 D3 - - -"), bassT:"triangle", bassV:0.05, drum:"soft"},
  battle1:{bpm:128, lead:"square", leadV:0.035,
   mel:seq("D5 - D5 E5 F5 - A5 -  G5 - F5 E5 D5 - C5 -  D5 - F5 - A5 - D6 -  C6 - A5 G5 A5 - - -  Bb5 - A5 G5 F5 - G5 -  A5 - G5 F5 E5 - C5 -  D5 - F5 E5 D5 - C#5 -  D5 - - - D5 - - -"),
   bass:seq("D3 D3 D3 D3 D3 D3 C3 C3  Bb2 Bb2 Bb2 Bb2 C3 C3 C3 C3  D3 D3 D3 D3 F3 F3 F3 F3  C3 C3 C3 C3 A2 A2 A2 A2  Bb2 Bb2 Bb2 Bb2 G2 G2 G2 G2  F2 F2 F2 F2 C3 C3 C3 C3  Bb2 Bb2 G2 G2 A2 A2 A2 A2  D3 D3 D3 D3 D3 D3 D3 D3"), bassT:"sawtooth", bassV:0.03, drum:"march"},
  battle2:{bpm:124, lead:"square", leadV:0.035,
   mel:seq("A4 - C5 - E5 - D5 C5  B4 - G4 - B4 - D5 -  C5 - E5 - A5 - G5 F5  E5 - - - E5 - - -  F5 - E5 D5 C5 - D5 -  E5 - D5 C5 B4 - G4 -  A4 - B4 C5 D5 - B4 G#4  A4 - - - A4 - - -"),
   bass:seq("A2 A2 A2 A2 A2 A2 A2 A2  G2 G2 G2 G2 G2 G2 G2 G2  F2 F2 F2 F2 F2 F2 F2 F2  E2 E2 E2 E2 E2 E2 E2 E2  D2 D2 D2 D2 D2 D2 D2 D2  E2 E2 E2 E2 E2 E2 E2 E2  F2 F2 F2 F2 E2 E2 E2 E2  A2 A2 A2 A2 A2 A2 A2 A2"), bassT:"sawtooth", bassV:0.03, drum:"march"},
  battle3:{bpm:132, lead:"square", leadV:0.035,
   mel:seq("E5 - E5 - B4 - E5 F#5  G5 - F#5 E5 D5 - B4 -  C5 - C5 - G4 - C5 D5  E5 - D5 C5 B4 - - -  E5 - G5 - B5 - A5 G5  F#5 - E5 F#5 G5 - F#5 E5  D5 - C5 - B4 - A4 -  B4 - - - B4 - - -"),
   bass:seq("E2 E2 E3 E2 E2 E2 E3 E2  E2 E2 E3 E2 G2 G2 G3 G2  C2 C2 C3 C2 C2 C2 C3 C2  A1 A1 A2 A1 B1 B1 B2 B1  E2 E2 E3 E2 E2 E2 E3 E2  D2 D2 D3 D2 D2 D2 D3 D2  C2 C2 C3 C2 A1 A1 A2 A1  B1 B1 B2 B1 B1 B1 B2 B1"), bassT:"sawtooth", bassV:0.03, drum:"march"},
  boss:{bpm:140, lead:"sawtooth", leadV:0.028,
   mel:seq("C5 - - Eb5 D5 - C5 -  G4 - Ab4 G4 F4 - G4 -  C5 - Eb5 F5 G5 - Ab5 G5  F5 - Eb5 D5 Eb5 - - -  Ab5 - G5 F5 Eb5 - F5 -  G5 - F5 Eb5 D5 - C5 -  B4 - C5 D5 Eb5 - D5 B4  C5 - - - G4 - - -"),
   bass:seq("C2 C3 C2 C3 C2 C3 C2 C3  Ab1 Ab2 Ab1 Ab2 Ab1 Ab2 Ab1 Ab2  F1 F2 F1 F2 F1 F2 F1 F2  G1 G2 G1 G2 G1 G2 G1 G2  Ab1 Ab2 Ab1 Ab2 Ab1 Ab2 Ab1 Ab2  Eb2 Eb3 Eb2 Eb3 F2 F3 F2 F3  G1 G2 G1 G2 G1 G2 G1 G2  C2 C3 C2 C3 C2 C3 C2 C3"), bassT:"square", bassV:0.03, drum:"heavy"},
  final:{bpm:150, lead:"sawtooth", leadV:0.028,
   mel:seq("E5 F5 E5 - B4 - E5 -  F5 G5 F5 - C5 - F5 -  E5 F5 G5 A5 B5 - A5 G5  F5 - E5 - D5 - E5 -  E5 F5 E5 - B4 - E5 -  G5 A5 G5 - D5 - G5 -  F5 E5 D5 C5 B4 - C5 D5  E5 - - - E4 - - -"),
   bass:seq("E2 E2 E3 E2 F2 F2 F3 F2  E2 E2 E3 E2 F2 F2 F3 F2  C2 C2 C3 C2 D2 D2 D3 D2  E2 E2 E3 E2 E2 E2 E3 E2  E2 E2 E3 E2 F2 F2 F3 F2  G2 G2 G3 G2 F2 F2 F3 F2  D2 D2 D3 D2 C2 C2 C3 C2  E2 E2 E3 E2 E2 E2 E3 E2"), bassT:"square", bassV:0.03, drum:"heavy"},
 };
 function note(m,t,d,type,v){ if(m==null) return; const o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.setValueAtTime(mf(m),t); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(g).connect(bus); o.start(t); o.stop(t+d+.05); }
 function drum(kind,t,s){ const n=(d,v,hp)=>{ const b=AC.createBuffer(1,Math.max(1,AC.sampleRate*d|0),AC.sampleRate), a=b.getChannelData(0); for(let i=0;i<a.length;i++) a[i]=(Math.random()*2-1)*(1-i/a.length); const src=AC.createBufferSource(); src.buffer=b; const f=AC.createBiquadFilter(); f.type="highpass"; f.frequency.value=hp; const g=AC.createGain(); g.gain.value=v; src.connect(f).connect(g).connect(bus); src.start(t); };
  const kick=(v)=>{ const o=AC.createOscillator(), g=AC.createGain(); o.frequency.setValueAtTime(120,t); o.frequency.exponentialRampToValueAtTime(40,t+.15); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0001,t+.18); o.connect(g).connect(bus); o.start(t); o.stop(t+.2); };
  const p=s%8;
  if(kind==="soft"){ if(p===0) kick(.08); if(p===4) n(.05,.02,3000); }
  else if(kind==="march"){ if(p===0||p===4) kick(.12); if(p===2||p===6) n(.09,.06,1500); if(p===7&&s%32===31) { n(.05,.05,1500); } if(p%2===1) n(.02,.015,6000); }
  else { if(p===0||p===3||p===4) kick(.14); if(p===2||p===6) n(.12,.07,1000); n(.02,.02,7000); }
 }
 function sched(){
  if(!AC||!bus) return;
  if(want!==cur){ cur=want; step=0; nextT=Math.max(nextT,AC.currentTime+.05); }
  const S=SONGS[cur], sp=60/S.bpm/2;
  while(nextT<AC.currentTime+.25){
   const i=step%S.mel.length;
   if(musicOn && !muted){
    note(S.mel[i],nextT,sp*1.7,S.lead,S.leadV);
    if(cur==="prep" && step%2===0 && S.mel[i]!=null) note(S.mel[i]-12,nextT,sp*1.2,"sine",.02);
    note(S.bass[i],nextT,sp*.95,S.bassT,S.bassV);
    drum(S.drum,nextT,step);
   }
   nextT+=sp; step++;
  }
 }
 return {
  kick(){ if(!AC) return; if(!bus){ bus=AC.createGain(); bus.gain.value=.8; bus.connect(MASTER); nextT=AC.currentTime+.1; timer=setInterval(sched,90); } },
  set(name){ want=name; },
 };
})();

// ================= 저장 =================
const store = {
 get(k,d){ try{ const v=localStorage.getItem(k); return v==null?d:JSON.parse(v); }catch(e){ return d; } },
 set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} },
};
let QSTAT = store.get("slot-qstat", {});
function recordQ(q, ok){ const s=QSTAT[q[6]]||[0,0,0]; if(ok){ s[0]++; s[2]=0; } else { s[1]++; s[2]=1; } QSTAT[q[6]]=s; store.set("slot-qstat",QSTAT); }
function unitAcc(g,u){ let c=0,w=0; for(const q of QDATA[g].q){ if(q[0]!==u) continue; const s=QSTAT[q[6]]; if(s){ c+=s[0]; w+=s[1]; } } return {c,w,n:c+w,acc:c+w?c/(c+w):null}; }
const shortUnit = (g,u) => QDATA[g].units[u-1].replace(/^\S+\s/,"");
// 도감
let DEX = new Set(store.get("slot-dex", []));
ACHS = store.get("slot-ach", {}); ACHC = store.get("slot-achc", {elite:0});
function dexAll(){ const L=[]; for(const c of CLS_IDS){ L.push({id:"b:"+c, cls:c, tier:0, name:CLS[c].name, sub:`${CLS[c].t}쌤 · 기본 직업`, desc:CLS[c].role});
  for(const b of BRANCH[c]) L.push({id:"p:"+c+":"+b.id, cls:c, tier:2, col:b.col, name:b.name, sub:`${CLS[c].name} 전직`, desc:b.desc});
  for(const s of CLS_IDS) if(s!==c){ const h=hybBranch(c,s); L.push({id:"h:"+c+":"+s, cls:c, sub2:s, tier:2, col:h.col, name:h.name, sub:`${CLS[c].name} + ${CLS[s].name}`, desc:HYB_FX[s]}); } }
 for(const k in TRIPLE){ const [a,b,c]=k.split(","); L.push({id:"l:"+k, cls:a, tri:[b,c], tier:3, name:TRIPLE[k], sub:k.split(",").map(x=>CLS[x].t).join("+"), desc:"3직업 전설 융합"}); }
 return L; }
function dexAdd(id, name){ if(DEX.has(id)) return; DEX.add(id); store.set("slot-dex",[...DEX]); dexAch(); if(id.startsWith("h:")) achGet("fusion"); if(id.startsWith("l:")) achGet("legend"); if(G && !G.sim){ toast(`📖 도감 등록! ${name}`); SFX.dex(); } }
function dexKey(u){ if(!u.branch) return "b:"+u.cls; if(u.branch.startsWith("h_")) return "h:"+u.cls+":"+u.branch.slice(2); if(u.branch.startsWith("t_")) return "l:"+triKey([u.cls,...u.branch.slice(2).split("_")]); return "p:"+u.cls+":"+u.branch; }

// ================= 스프라이트 =================
const SPR = {mon:{}};
const UNIT_SETS = {};
function heroOf(id){ return HEROES.find(h=>h.id===id); }
function brCol(cls, branch, tier){ const b=getBranch(cls,branch); return b?b.col:(tier>=3?["#ffd84a","#e0a400"]:null); }
function unitSet(cls, branch, tier){
 const key=cls+"|"+(branch||"")+"|"+tier; if(UNIT_SETS[key]) return UNIT_SETS[key];
 const col=brCol(cls,branch,tier), sub=subsOf(branch);
 const mk=(fr,st={})=>unitPix(cls,tier,col,fr,st,sub).canvas(2);
 const set={idle:[mk(-1),mk(-1,{breath:1})], blink:mk(-1,{blink:1}), walk:[0,1,2,3].map(f=>mk(f))};
 set.white=set.idle.map(c=>{ const d=document.createElement("canvas"); d.width=c.width; d.height=c.height; const x=d.getContext("2d"); x.drawImage(c,0,0); x.globalCompositeOperation="source-atop"; x.fillStyle="rgba(255,255,255,.85)"; x.fillRect(0,0,d.width,d.height); return d; });
 return UNIT_SETS[key]=set;
}
function unitCard(cls, tier, branch){ const sub=subsOf(branch); return unitPix(cls,tier,brCol(cls,branch,tier),-1,{},sub).canvas(2); }
function portrait(heroId, gear, dir="down"){ const H=Object.assign({}, heroOf(heroId), {gear}); return heroPix(H,dir,-1,{}).canvas(2); }
const ICONS = {};
function symbolIcon(sym){
 if(ICONS[sym]) return ICONS[sym];
 const c=document.createElement("canvas"); c.width=48; c.height=48; const x=c.getContext("2d"); x.imageSmoothingEnabled=false;
 if(sym==="wild"){ const g=x.createRadialGradient(24,24,3,24,24,24); g.addColorStop(0,"rgba(255,243,160,1)"); g.addColorStop(.55,"rgba(255,207,63,.55)"); g.addColorStop(1,"rgba(255,180,0,0)"); x.fillStyle=g; x.fillRect(0,0,48,48);
  x.fillStyle="#fffbe0"; for(let i=0;i<8;i++){ const a=i*Math.PI/4; x.save(); x.translate(24,24); x.rotate(a); x.fillRect(-1,-23,2,7); x.restore(); } }
 x.drawImage(iconPix(sym).canvas(3),0,0);
 return ICONS[sym]=c;
}
function buildSprites(){
 const mk=(fn,n)=>{ const fr=[]; for(let f=0;f<n;f++) fr.push(fn(f)); return {n:fr.map(p=>p.canvas(2)), hit:fr.map(p=>p.canvas(2,"#ffffff"))}; };
 const MK={makeSlime,makeAtom,makeRock,makeFlask,makeRobot,makeMolecule,makeAtomKid,makeGhost,makeFairy,makeCart,makeGoldSlime};
 for(const k in ETYPES) SPR.mon[k]=mk(MK[ETYPES[k].mk],2);
 SPR.students=["st1","st2","st3","st4"].map(id=>{ const H=Object.assign({},heroOf(id),{gear:null}); return [heroPix(H,"side",-1,{}).canvas(2),heroPix(H,"side",-1,{breath:1}).canvas(2)]; });
}

// ================= 게임 상태 =================
let sel = {grade:3, mode:"clear", units:{1:[],2:[],3:[]}};
(function(){ const s=store.get("slot-sel",null); if(s&&s.units) sel=Object.assign(sel,s); for(const g of [1,2,3]) if(!sel.units[g]||!sel.units[g].length) sel.units[g]=QDATA[g].units.map((_,i)=>i+1); if(!sel.mode) sel.mode="clear"; })();
let uid = 1;
function todayStr(){ const d=new Date(); return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; }
function newGame(sim){
 MAX_LV = sel.mode==="endless" ? MAX_LV_ENDLESS : MAX_LV_CLEAR;
 const g=sel.grade, units=sel.units[g].slice().sort((a,b)=>a-b);
 const pool=QDATA[g].q.filter(q=>units.includes(q[0]));
 const speed=G&&G.speed||1;
 G = {sim:!!sim, grade:g, mode:sel.mode, units, pool, allUnits:units.length===QDATA[g].units.length,
  wave:1, cleared:false, over:false, phase:"prep", prepT:PREP_SEC, prepOn:false,
  gold:START_GOLD, baseHp:BASE_HP, baseMax:BASE_HP, capBase:6,
  allies:[], enemies:[], projs:[], fx:[], parts:[], texts:[], clouds:[], timers:[], hazards:[],
  btime:0, spins:0, coreDue:0, coreNext:5, coreGot:0, res:{}, cores:[], excluded:null, nudges:0, bonusDue:0, feverT:0, scopeN:0, chain:false, magnet:false,
  streak:0, ult:0, quizTotal:0, quizRight:0, qN:0, qUsed:new Set(), uSeen:new Set(), uLast:0, review:[], wrongRun:{}, wrongs:[],
  time:0, spawnQ:[], spawnT:0, speed, firstSpin:false, doubleUsed:false, respinUsed:false, freeSpin:false, freeSpins:0, kc:0, kcT:0, kcPop:0, kcBest:0, perfects:0, nextSpec:null, synSig:"", waveHp0:0, atkBuff:false, nextAtkBuff:false,
  last:{won:true}, bossName:"", shake:0, mergeMode:false, say:null, dmgShow:0, lastRound:null, flashT:0};
 // 🎰 시작 뽑기: 유닛 없이 시작해서 공짜 스핀 3번으로 시작 인원이 정해져요 (최소 2명 보장)
 G.starter=STARTER_SPINS; G.freeSpins=STARTER_SPINS;
 if(!sim){ const plays=store.get("slot-plays",0); G.learn = plays<2; store.set("slot-plays",plays+1); if(G.learn) G.mergeMode=true; } else G.learn=false;
 G.resumes=0;
 reelsInit(); synUpdate(); G.nextSpec=buildWave(1);
}
function starterCheck(){
 if(!G || G.starterDone) return; G.starterDone=true;
 const n=G.allies.length;
 if(n<STARTER_MIN){ const need=STARTER_MIN-n; const ids=CLS_IDS.filter(c=>c!==G.excluded);
  for(let i=0;i<need;i++) summon(pick(ids));
  if(!G.sim){ banner(`🚑 긴급 지원! 선생님 ${need}명이 달려왔어요`); SFX.win(); } }
 else if(n>=4 && !G.sim){ banner(`🎉 시작 대박! ${n}명으로 출발!`); SFX.jackpot&&SFX.jackpot(); coinShower&&coinShower(60); flashScreen&&flashScreen(.4); }
 else if(!G.sim) toast(`🎰 시작 뽑기 끝! ${n}명으로 출발해요`);
 ui();
}
const cap = () => Math.min(isClearMode()?12:15, G.capBase + (hasCore("barracks")?2:0));

// ================= 문제 출제 =================
function levelPref(){ return G.wave<=6?1:(G.wave<=13?2:3); }
function pickQuestion(){
 const due=G.review.filter(r=>r.due<=G.qN);
 if(due.length){ const r=pick(due); G.review.splice(G.review.indexOf(r),1); return {q:r.q, review:true}; }
 // 완전 무작위: 선택한 단원의 모든 문제가 똑같은 확률로 나와요.
 // ① 한 판 안에서는 같은 문제가 다시 나오지 않고 ② 이 기기에서 최근 판들에 나온 문제는 전체를 한 바퀴 돌 때까지 다시 나오지 않아요 (틀린 문제 복습은 따로)
 let cand=G.pool.filter(q=>!G.qUsed.has(q)); if(!cand.length){ G.qUsed.clear(); cand=G.pool.slice(); }
 const bagKey="slot-qbag-"+G.grade, bag=new Set(G.sim?[]:store.get(bagKey,[]));
 let fresh=cand.filter(q=>!bag.has(q[6]));
 if(!fresh.length){ // 전체를 한 바퀴 다 봤으면 이번 판에 나온 문제만 남기고 새로 시작
  for(const q of G.pool) bag.delete(q[6]); for(const q of G.qUsed) bag.add(q[6]); fresh=cand; }
 const q=fresh[(Math.random()*fresh.length)|0];
 G.qUsed.add(q);
 if(!G.sim){ bag.add(q[6]); store.set(bagKey,[...bag]); }
 return {q, review:false};
}

// ================= 슬롯머신 =================
const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let reels=[[],[],[]], spinning=false, held=null;
// 6직업이라 같은 그림 3개가 줄로 맞기 어려워요 → 빛나는 별(와일드)을 넉넉히 넣어 한 번 돌릴 때 평균 0.6줄쯤 맞게 맞췄어요.
function symWeights(){ const w={}; for(const c of CLS_IDS) w[c]=G&&G.excluded===c?0:10; w.wild=(hasCore("golden")?9.5:6)*(G&&G.scopeN>0?3:1)*(G&&G.feverT>0?2:1); return w; }
function randSym(){ const w=symWeights(); let t=0; for(const k in w) t+=w[k]; let r=Math.random()*t; for(const k in w){ r-=w[k]; if(r<=0) return k; } return "warrior"; }
function reelsInit(){ reels=[0,1,2].map(()=>[randSym(),randSym(),randSym()]); held=null; }
const gridOf = () => [0,1,2].flatMap(r=>[0,1,2].map(c=>reels[c][r]));
function evaluate(grid){
 const wins=[];
 LINES.forEach(L=>{ const s=L.map(i=>grid[i]); const nw=[...new Set(s.filter(x=>x!=="wild"))];
  if(nw.length<=1) wins.push({line:L, cls:nw[0]||null, wild:s.includes("wild"), allWild:!nw.length}); });
 return wins;
}
function spinCost(){
 if(G.freeSpin || G.freeSpins>0 || G.feverT>0) return 0;
 let c=10+Math.floor((G.wave-1)/3)*2 + Math.floor((G.wSpin||0)*SPIN_RAMP);   // 한 웨이브에 많이 돌릴수록 조금씩 비싸져요
 if(hasCore("discount") && !G.firstSpin) c=Math.ceil(c/2);
 return c;
}
const fullUnits = () => G.allies.length>=cap();
function hasFreeSpin(){ return !!(G && (G.freeSpin || G.freeSpins>0)); }
function canSpin(){ if(!G || G.phase!=="prep" || spinning || G.over) return false; if(hasFreeSpin()) return true; return G.gold>=spinCost() && (!fullUnits()||G.mergeMode); }
async function doSpin(){
 if(!canSpin()){
  if(G && G.phase==="prep" && !spinning){ if(fullUnits()&&!G.mergeMode) toast("유닛이 꽉 찼어요! 유닛끼리 끌어서 겹치면 합체돼요. 🔁 같은 직업 자동 합체를 켜도 돼요."); else if(G.gold<spinCost()) toast("골드가 모자라요. 웨이브를 막고 정산 퀴즈로 골드를 모으세요!"); }
  return; }
 audioInit();
 const starter=G.starter>0 && !G.freeSpin && G.freeSpins>0;
 const fever=G.feverT>0 && !starter && !G.freeSpin && !(G.freeSpins>0);
 const cost=spinCost(); G.gold-=cost; if(fever){ toast("🔥 피버! 공짜 스핀"); } else if(starter){ G.freeSpins--; G.starter--; toast(`🎰 시작 뽑기! (남은 ${G.starter}번)`); } else if(G.freeSpin){ G.freeSpin=false; toast("🔥 과학 콤보! 공짜 스핀"); } else if(G.freeSpins>0){ G.freeSpins--; toast(`🎁 보물상자 공짜 스핀! (남은 ${G.freeSpins}번)`); }
 G.firstSpin=true; G.spins++; if(!starter) G.wSpin=(G.wSpin||0)+1; G.last={won:false};
 if(G.scopeN>0) G.scopeUse=true;
 held=null;
 await animateSpin([0,1,2,3,4,5,6,7,8]);
 await resolveSpin(true);
 if(starter && G.starter===0) setTimeout(()=>starterCheck(),700);
 if(G.spins>=G.coreNext){ G.coreDue++; G.coreGot++; G.coreNext+=coreGap(G.coreGot); }
 ui();
}
function animateSpin(cells){
 spinning=true; ui();
 return new Promise(res=>{
  const cols=[0,1,2].filter(c=>cells.some(i=>i%3===c));
  const final=[0,1,2].map(c=>reels[c].map((s,r)=>cells.includes(r*3+c)?randSym():s));
  const t0=performance.now(), stopped=new Set(), durs={}; cols.forEach((c,k)=>durs[c]=380+k*220);
  const fg=[0,1,2].flatMap(r=>[0,1,2].map(c=>final[c][r]));
  const tense = cols.includes(2) && LINES.some(L=>{ const c0=L.find(i=>i%3===0), c1=L.find(i=>i%3===1), c2=L.find(i=>i%3===2); if(c0==null||c1==null||c2==null) return false; const a=fg[c0], b=fg[c1]; return a===b||a==="wild"||b==="wild"; }) && Math.random()<.45;
  if(tense){ durs[2]+=900; }
  let tenseOn=false;
  const step=()=>{ const t=performance.now()-t0;
   for(const c of cols){ if(stopped.has(c)) continue;
    if(t>=durs[c]){ reels[c]=final[c]; stopped.add(c); SFX.stop(c); }
    else reels[c]=reels[c].map((s,r)=>cells.includes(r*3+c)?randSym():s); }
   if(tense && stopped.has(1) && !stopped.has(2) && !tenseOn){ tenseOn=true; $("reels").classList.add("tense"); }
   if(((t/(tenseOn?150:70))|0)!==(((t-16)/(tenseOn?150:70))|0)) tenseOn?SFX.beat():SFX.tick();
   drawReels();
   if(stopped.size<cols.length) requestAnimationFrame(step); else { spinning=false; $("reels").classList.remove("tense"); res(); }
  };
  step();
 });
}
async function resolveSpin(first){
 if(G.scopeUse){ G.scopeUse=false; G.scopeN=Math.max(0,G.scopeN-1); }
 const wins=evaluate(gridOf());
 drawReels(wins);
 if(!wins.length){
  if(first && hasCore("respin") && !G.respinUsed){
   const g=gridOf(); let best=null;
   for(const L of LINES){ const s=L.map(i=>g[i]); for(let a=0;a<3&&!best;a++) for(let b=a+1;b<3;b++){ const x=s[a],y=s[b]; if(x===y||x==="wild"||y==="wild"){ best=[L[a],L[b]]; break; } } if(best) break; }
   if(best){ G.respinUsed=true; held=best; drawReels(); $("slotMsg").textContent="🔒 두 칸 고정! 공짜 리스핀"; await new Promise(r=>setTimeout(r,450));
    await animateSpin([0,1,2,3,4,5,6,7,8].filter(i=>!best.includes(i))); held=null; return resolveSpin(false); }
  }
  SFX.lose(); G.last={won:false};
  $("slotMsg").textContent = "꽝! 다시 돌려 보세요";
  ui(); return;
 }
 G.last={won:true};
 for(const w of wins){
  const cls=w.allWild? pick(CLS_IDS.filter(c=>c!==G.excluded)) : w.cls;
  let n=1; if(hasCore("double") && !G.doubleUsed){ n=2; G.doubleUsed=true; }
  if(G.chain){ n*=2; G.chainUsed=true; }
  for(let k=0;k<n;k++) summon(cls, {bonus:w.allWild?3:0, wild:w.allWild});
 }
 if(G.chainUsed){ G.chain=false; G.chainUsed=false; if(!G.sim) toast("⚛️ 연쇄 반응! 선생님이 2명씩!"); }
 if(wins.some(w=>w.allWild)) achGet("jackpot");
 if(wins.length>=2 || wins.some(w=>w.allWild)){ SFX.jackpot(); coinShower(wins.length>=3||wins.some(w=>w.allWild)?90:50); } else SFX.win();
 const names=[...new Set(wins.map(w=>w.allWild?"🌟 별 3개 잭팟":CLS[w.cls].name))].join(", ");
 $("slotMsg").innerHTML = `${wins.length>=2?`<b>${wins.length}줄 동시 당첨!</b> `:""}${esc(names)}!`;
 if(wins.length>=2) banner(`${wins.length}줄 동시 당첨!`);
 ui();
}
function nudge(c, dir){
 if(!G || G.phase!=="prep" || spinning || G.nudges<=0 || G.last.won) return;
 audioInit(); G.nudges--;
 if(dir>0){ reels[c].pop(); reels[c].unshift(randSym()); } else { reels[c].shift(); reels[c].push(randSym()); }
 SFX.stop(c); resolveSpin(false);
}

// ================= 유닛 =================
const tierOfU = u => tierOf(u.lv);
function calcStats(u){
 const C=CLS[u.cls], br=getBranch(u.cls,u.branch)||{};
 const lvM=1+LVK*(u.lv-1), awM=Math.pow(1.2,awakeOf(u.lv));
 let hpM=1, dr=0, asM=1, extra=0, slow=0, splash=C.aoe||0, stun=0, shieldE=0, atkM=1, rng=0, pierce=C.pierce||0, steal=0, regen=0;
 for(const e of u.eng){ const p=e.p;
  if(e.c==="warrior"){ hpM+=.15*p; dr+=.08*p; }
  else if(e.c==="shield"){ shieldE+=.15*p; stun+=.15*p; }
  else if(e.c==="archer"){ asM+=.12*p; extra+=1; }
  else if(e.c==="mage"){ slow+=.2*p; splash+=20*p; }
  else if(e.c==="spear"){ pierce+=1; atkM+=.08*p; }
  else if(e.c==="cleric"){ steal+=.08*p; regen+=.03*p; } }
 const T=u.trait;
 if(T==="tough") hpM+=.1; if(T==="quick") asM+=.1; if(T==="focus") atkM+=.1; if(T==="calm") dr+=.06; if(T==="eye") rng+=30;
 const SL=SYNLV[u.cls]||0;
 if(u.cls==="warrior") atkM+=[0,.15,.35][SL];
 if(u.cls==="shield") hpM+=[0,.2,.45][SL];
 if(u.cls==="archer") asM+=[0,.15,.35][SL];
 if(u.cls==="mage"){ splash+=[0,25,55][SL]; if(SL>=2) slow+=.15; }
 if(u.cls==="spear"){ pierce+=[0,1,2][SL]; if(SL>=2) atkM+=.15; }
 u.healSyn=u.cls==="cleric"?[1,1.25,1.6][SL]:1;
 if((SYNLV.shield||0)>=2) dr+=.1;
 if((SYNLV.cleric||0)>=2) regen+=.02;
 if(br.splash) splash+=br.splash;
 let holy = u.cls==="cleric"?.3:0, mv=1;
 for(const s of (br.subs||[])){
  if(s==="warrior"){ atkM+=.25; if(C.melee) splash+=50; }
  if(s==="shield"){ atkM+=.2; hpM+=.2; stun+=.2; }
  if(s==="archer"){ asM+=.25; mv+=.25; extra+=1; }
  if(s==="mage"){ splash+=60; slow+=.25; }
  if(s==="spear"){ pierce+=2; rng+=30; }
  if(s==="cleric"){ holy+=.6; steal+=.1; }
 }
 u.holy=holy; u.mv=mv;
 if(G&&G.res){ atkM+=.07*(G.res.atk||0); hpM+=.1*(G.res.hp||0); asM+=.05*(G.res.as||0); }
 const old=u.maxHp||0;
 u.maxHp=C.hp*lvM*hpM*awM*(br.hp||1);
 u.atk=C.atk*lvM*awM*atkM*(br.atk||1);
 u.as=C.as*asM; u.rng=C.rng+rng+(br.rng||0);
 u.dr=Math.min(dr,.6); u.extra=Math.min(extra,8); u.slow=Math.min(slow,.7); u.splash=splash; u.stun=Math.min(stun,.6); u.shieldE=Math.min(shieldE,.6); u.pierce=Math.min(pierce,8); u.steal=Math.min(steal,.4); u.regen=Math.min(regen,.12);
 u.br=br; u.tier=tierOf(u.lv);
 if(u.lv>=70) achGet("lv70");
 if(old) u.hp=Math.min(u.maxHp, u.hp+Math.max(0,u.maxHp-old)); else u.hp=u.maxHp;
}
function addUnit(cls, o={}){
 const u={id:uid++, cls, lv:Math.min(MAX_LV,o.lv||1), eng:[], branch:null, trait:pick(TRAITS).id, col:0,row:0, hx:0,hy:0, x:0,y:0, vx:0, face:1, hp:0, maxHp:0, shield:0,
  cd:Math.random(), sT:6, bT:3, rT:4, skT:[0,0,0], dead:false, wDmg:0, totDmg:0, lunge:0, flash:0, born:1, anim:Math.random()*10, revived:false, walk:0};
 calcStats(u); placeUnit(u); G.allies.push(u); dexAdd("b:"+cls, CLS[cls].name); return u;
}
function cellUnit(c,r){ return G.allies.find(u=>u.col===c&&u.row===r); }
function placeUnit(u){
 const C=CLS[u.cls], cols=C.melee?[3,2,1,0]:(u.cls==="spear"?[2,3,1,0]:[0,1,2,3]);
 for(const c of cols){
  const rows=[0,1,2,3].sort((a,b)=>G.allies.filter(x=>x.row===a).length-G.allies.filter(x=>x.row===b).length || Math.random()-.5);
  for(const r of rows) if(!cellUnit(c,r)){ setCell(u,c,r,true); return true; }
 }
 return false;
}
function setCell(u,c,r,snap){ u.col=c; u.row=r; u.hx=colX(c); u.hy=rowY(r); if(snap||G.phase!=="battle"){ u.x=u.hx; u.y=u.hy; } }
function luckyP(){ return Math.random()<(hasCore("lucky")?.7:.35) ? 1.5 : 1; }
function summon(cls, o={}){
 const lv=1+(o.bonus||0)+(hasCore("elite")?1:0);
 // 별 3개 잭팟인데 자리가 꽉 찼으면, 이미 있는 직업 중에서 골라 합쳐요
 if(o.wild && G.allies.length>=cap() && !G.allies.some(x=>x.cls===cls && x.lv<MAX_LV)){ const have=[...new Set(G.allies.filter(x=>x.lv<MAX_LV).map(x=>x.cls))]; if(have.length) cls=pick(have); }
 const same=()=>G.allies.filter(x=>x.cls===cls && x.lv<MAX_LV).sort((a,b)=>b.lv-a.lv)[0];
 // 합체 모드: 새로 뽑은 유닛을 같은 직업 유닛에 바로 합쳐요
 // 같은 직업이 4명(★★ 시너지)이 될 때까지는 자리가 있으면 새로 배치하고, 그 뒤부터 합쳐요
 const sameN=G.allies.filter(x=>x.cls===cls).length;
 if(G.mergeMode && same() && (sameN>=synFull() || G.allies.length>=cap())){ const t=same(); absorbNew(t,cls,lv); return t; }
 if(G.allies.length<cap()){
  const u=addUnit(cls,{lv}); SFX.summon(); burst(u.x,u.y-30,CLS[cls].col,14,140,3);
  if(!G.sim && synNext(cls)===1) setTimeout(()=>toast(`${CLS[cls].ic} ${CLS[cls].name} 1명만 더 모으면 ${G.allies.filter(x=>x.cls===cls).length>=3?"★★":"★"} 시너지!`),400);
  checkLevel(u); return u;
 }
 // 자리가 꽉 찼을 때: 같은 직업에만 자동으로 합쳐요 (다른 직업끼리는 학생이 직접 끌어서 합체)
 const t=same();
 if(t){ absorbNew(t,cls,lv); return t; }
 const back=6; G.gold+=back;
 if(!G.sim){ toast(`🪑 자리가 꽉 차서 ${CLS[cls].t}쌤(${CLS[cls].name})은 돌아갔어요 · +${back}골드. 다른 직업끼리는 직접 끌어서 합체해요!`); SFX.coin&&SFX.coin(); }
 return null;
}
function absorbNew(t, cls, lv){
 const p=luckyP();
 t.lv=Math.min(MAX_LV, t.lv+lv); t.eng.push({c:cls,p}); trimEng(t); calcStats(t); t.flash=.5;
 SFX.merge(); burst(t.x,t.y-30,p>1?"#ffd84a":CLS[cls].col,18,160,3);
 toast(`${CLS[cls].ic} ${CLS[cls].name}가 ${CLS[t.cls].t}쌤에게 합체! Lv.${t.lv}${p>1?" · ✨강화 각인!":""}`);
 checkLevel(t);
}
function trimEng(u){ if(u.eng.length>18){ u.eng.sort((a,b)=>b.p-a.p); u.eng.length=18; } }
// 합체: 레벨이 높은 쪽의 직업·전직을 그대로 이어받아요 (그래서 이미 전직한 유닛을 넣어도 다시 전직하지 않아요)
// 끌어서 겹쳤을 때 어떤 결과가 나올지 미리 알려 줘요
function mergePreview(A, B){
 if(A.lv>=MAX_LV && B.lv>=MAX_LV) return {txt:"만렙끼리는 못 합쳐요", col:"#ff9a9a"};
 const keep = (A.lv>B.lv || (A.lv===B.lv && A.branch && !B.branch)) ? A : B, give = keep===A?B:A;
 const lv=Math.min(MAX_LV, A.lv+B.lv), C=CLS[keep.cls];
 if(give.cls===keep.cls){
  const br = keep.branch||give.branch;
  if(!br && lv>=10) return {txt:`Lv.${lv} ${C.name} · ⭐ 전직!`, col:"#ffcf3f"};
  return {txt:`Lv.${lv} ${br?getBranch(keep.cls,br).name:C.name}`, col:"#ffcf3f"};
 }
 const ks=subsOf(keep.branch)||[];
 if(keep.branch && keep.branch.startsWith("t_")) return {txt:`Lv.${lv} ${keep.br.name}`, col:"#ffd84a"};
 if(ks.length===1 && ks[0]!==give.cls){ const tb=triBranch(keep.cls,ks[0],give.cls), tk="l:"+triKey([keep.cls,ks[0],give.cls]), kn=DEX.has(tk);
  return lv>=20 ? {txt:`🌈 전설 융합 ${kn?tb.name:"???"}${kn?"":" (도감 NEW)"} · Lv.${lv}`, col:"#ffd84a", fuse:true} : {txt:`Lv.${lv} · Lv.20에 🌈 전설 융합 ${kn?tb.name:"???"}`, col:"#ffd84a", fuse:true}; }
 const h=hybBranch(keep.cls, give.cls), known=DEX.has("h:"+keep.cls+":"+give.cls), nm=known?h.name:"???";
 if(keep.branch===h.id) return {txt:`Lv.${lv} ${h.name}`, col:"#7dffb0", fuse:true};
 if(lv>=10) return {txt:`🧬 ${nm}${known?"":" (도감 NEW)"} · Lv.${lv}`, col:"#7dffb0", fuse:true};
 return {txt:`Lv.${lv} ${C.name} + ${CLS[give.cls].ic}각인 · Lv.10에 🧬 ${nm}`, col:"#7dffb0", fuse:true};
}
function mergeUnits(A, B){
 if(A.lv>=MAX_LV && B.lv>=MAX_LV){ toast(`둘 다 만렙(Lv.${MAX_LV})이라 합칠 수 없어요`); return false; }
 const keep = (A.lv>B.lv || (A.lv===B.lv && A.branch && !B.branch)) ? A : B, give = keep===A?B:A;
 const p=luckyP();
 keep.lv=Math.min(MAX_LV, A.lv+B.lv);
 keep.eng.push({c:give.cls,p}); for(const e of give.eng) keep.eng.push(e); trimEng(keep);
 if(!keep.branch && give.branch && give.cls===keep.cls) keep.branch=give.branch;
 // 이미 전직한 유닛에 다른 직업을 합체하면 융합 직업으로 바꿀 수 있어요 (예: 전직한 전사 + 마법사 → 마검사)
 if(keep.branch && give.cls!==keep.cls && !keep.branch.startsWith("t_") && !fusionQueue.some(f=>f.u===keep)){
  const subs=subsOf(keep.branch)||[];
  if(subs.length===1 && !subs.includes(give.cls) && keep.lv>=20){ keep.triAsked=true; fusionQueue.push({u:keep, tri:[subs[0],give.cls]}); }
  else if(!subs.includes(give.cls)) fusionQueue.push({u:keep, sub:give.cls});
 }
 const bc=B.col, br=B.row;
 G.allies.splice(G.allies.indexOf(give),1);
 setCell(keep,bc,br,true);
 calcStats(keep); keep.hp=keep.maxHp; keep.flash=.6;
 SFX.merge(); burst(keep.x,keep.y-30,p>1?"#ffd84a":CLS[give.cls].col,26,200,4); fxAdd({kind:"ring",x:keep.x,y:keep.y-30,t:.5,r:70,col:"#ffffff",w:4});
 toast(`🤝 합체! ${CLS[keep.cls].t}쌤 Lv.${keep.lv} · ${CLS[give.cls].ic} ${p>1?"✨강화 각인(1.5배)!":"각인 획득"}`);
 checkLevel(keep); ui(); return true;
}
let promoQueue=[], fusionQueue=[];
function checkLevel(u){
 if(u.lv>=10 && !u.branch && !promoQueue.includes(u)) promoQueue.push(u);
 // 융합 직업이 Lv.20이 되었을 때 세 번째 직업 각인이 있으면 전설 융합을 제안해요
 if(u.branch && u.branch.startsWith("h_") && u.lv>=20 && !u.triAsked && typeof fusionQueue!=="undefined" && !fusionQueue.some(f=>f.u===u)){ const x=u.branch.slice(2); const cnt={}; for(const e of u.eng) if(e.c!==u.cls && e.c!==x) cnt[e.c]=(cnt[e.c]||0)+1; const top=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0]; if(top){ u.triAsked=true; fusionQueue.push({u, tri:[x,top]}); } }
 const aw=awakeOf(u.lv); if(aw>(u.aw||0)){ u.aw=aw; if(!G.sim){ cutin(u,`✨ ${AWAKE[aw]}!`,`Lv.${u.lv} ${u.branch?u.br.name:CLS[u.cls].name}`); SFX.promo(); burst(u.x,u.y-40,"#ffffff",40,260,4); } }
 if(u.lv>=MAX_LV && !u.maxed){ u.maxed=true; if(!G.sim) toast(`👑 ${CLS[u.cls].t}쌤 만렙 달성!`); }
 const sk=SKILLS[u.cls].filter(s=>u.lv>=s.lv).length; if(sk>(u.skN||0)){ if(u.skN!=null && !G.sim){ const s=SKILLS[u.cls][sk-1]; toast(`✨ 새 스킬! ${CLS[u.cls].t}쌤 「${s.n}」`); } u.skN=sk; }
}
function promoOptions(u){
 const opts=BRANCH[u.cls].slice();
 const cnt={}; for(const e of u.eng) if(e.c!==u.cls) cnt[e.c]=(cnt[e.c]||0)+1;
 const top=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];
 if(top) opts.push(hybBranch(u.cls,top));
 return opts;
}
function applyPromo(u, b){ u.branch=b.id; calcStats(u); u.hp=u.maxHp; dexAdd(dexKey(u), b.name); }
