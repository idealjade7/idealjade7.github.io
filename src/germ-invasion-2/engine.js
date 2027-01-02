// ================= 문제 데이터 =================
// [단원번호, 수준(1기초 2보통 3도전), 문제, 보기4, 정답index, 해설]
// 학년별 문제은행: {학년: {units:[단원명], short:[짧은 이름], q:[[단원번호, 수준, 문제, 보기4, 정답index, 해설], ...]}}
const QDATA = /*__QDATA__*/null;
let UNITS = QDATA[3].units, UNIT_SHORT = QDATA[3].short;   // 메뉴에서 고른 학년의 단원
function shortOf(grade, unit){ const d=QDATA[grade]||QDATA[3]; return d.short[unit-1]||""; }
const LVN = {1:"기초",2:"보통",3:"도전"};

// ================= 순위표 설정 =================
// Firebase Realtime Database 주소를 넣으면 반 전체가 함께 쓰는 순위표가 됩니다.
// 비워 두면 기록은 이 기기(브라우저)에만 저장됩니다.
// ================= 원소·천체 티어 =================
// 기록 점수 = 클리어 타임 + 오답 1개당 15초. 블랙홀·초신성·중성자별은 정답률 90% 이상일 때만 받아요.
const TIERS = [
 {id:"bh",  n:"블랙홀",   lol:"챌린저",       sky:true},
 {id:"sn",  n:"초신성",   lol:"그랜드마스터", sky:true},
 {id:"ns",  n:"중성자별", lol:"마스터",       sky:true},
 {id:"dia", n:"다이아몬드", lol:"다이아",  sym:"C",  num:6,  c1:"#e8fbff", c2:"#7fd8f0", ink:"#0b4a5e"},
 {id:"pt",  n:"백금",     lol:"플래티넘", sym:"Pt", num:78, c1:"#e9fff6", c2:"#5fc9a5", ink:"#0d4a3a"},
 {id:"au",  n:"금",       lol:"골드",     sym:"Au", num:79, c1:"#fff6c2", c2:"#f0b92a", ink:"#5a3c00"},
 {id:"ag",  n:"은",       lol:"실버",     sym:"Ag", num:47, c1:"#f6f8fb", c2:"#aab4c3", ink:"#2c3442"},
 {id:"cu",  n:"구리",     lol:"브론즈",   sym:"Cu", num:29, c1:"#ffd9bf", c2:"#c8693a", ink:"#4a1d06"},
 {id:"fe",  n:"철",       lol:"아이언",   sym:"Fe", num:26, c1:"#d9dde3", c2:"#6f7782", ink:"#1d2229"},
];
const TIER_WRONG_SEC = 15, TIER_TOP_ACC = 90;
function tierScore(time, acc, quiz){ const wrong=Math.round((quiz||0)*(1-(acc||0)/100)); return {score:time+wrong*TIER_WRONG_SEC, wrong}; }
// cut: 블랙홀 … 구리까지 8개의 '이 점수 이하' 기준(초). 그보다 느리면 철.
function rankTier(cut, time, acc, quiz){
 const {score}=tierScore(time,acc,quiz);
 for(let i=0;i<cut.length;i++){ if(i<3 && acc<TIER_TOP_ACC) continue; if(score<=cut[i]) return Object.assign({idx:i},TIERS[i]); }
 return Object.assign({idx:8},TIERS[8]);
}
function tierNextHint(cut, time, acc, quiz){
 const t=rankTier(cut,time,acc,quiz); if(t.idx===0) return "최고 티어 달성! 🕳️";
 const {score}=tierScore(time,acc,quiz), g=t.idx-1, need=Math.ceil(score-cut[g]), parts=[];
 if(need>0) parts.push(`${tierFmt(need)} 단축`); if(g<3 && acc<TIER_TOP_ACC) parts.push(`정답률 ${TIER_TOP_ACC}% 이상`);
 return `다음 티어 ${TIERS[g].n}: ${parts.join(" + ")}`;
}
function tierFmt(s){ s=Math.round(s); return s>=60?`${Math.floor(s/60)}분 ${s%60}초`:`${s}초`; }
// 배지 그림 (SVG)
function tierSvg(t, size){
 const S=size||48, id="tg"+t.id+Math.random().toString(36).slice(2,7);
 if(!t.sky) return `<svg width="${S}" height="${S}" viewBox="0 0 48 48" style="vertical-align:middle"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.c1}"/><stop offset="1" stop-color="${t.c2}"/></linearGradient></defs>
  <rect x="2" y="2" width="44" height="44" rx="5" fill="url(#${id})" stroke="${t.ink}" stroke-width="2.5"/><rect x="5" y="5" width="38" height="5" rx="2" fill="#fff" opacity=".35"/>
  <text x="7" y="15" font-size="9" font-family="sans-serif" font-weight="700" fill="${t.ink}">${t.num}</text>
  <text x="24" y="34" text-anchor="middle" font-size="${t.sym.length>1?19:22}" font-family="sans-serif" font-weight="900" fill="${t.ink}">${t.sym}</text>
  <text x="24" y="43" text-anchor="middle" font-size="7" font-family="sans-serif" font-weight="700" fill="${t.ink}">${t.n}</text></svg>`;
 if(t.id==="ns") return `<svg width="${S}" height="${S}" viewBox="0 0 48 48" style="vertical-align:middle"><defs><radialGradient id="${id}"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#bfe9ff"/><stop offset="1" stop-color="#3a7bd5" stop-opacity="0"/></radialGradient></defs>
  <rect x="2" y="2" width="44" height="44" rx="5" fill="#0c1430" stroke="#7fc8ff" stroke-width="2"/>
  <path d="M24 3 L27 24 L24 45 L21 24 Z" fill="#9fdcff" opacity=".75"/><circle cx="24" cy="24" r="14" fill="url(#${id})"/><circle cx="24" cy="24" r="4.5" fill="#fff"/>
  <circle cx="9" cy="10" r=".9" fill="#fff"/><circle cx="40" cy="37" r=".9" fill="#fff"/><circle cx="38" cy="9" r=".7" fill="#fff"/></svg>`;
 if(t.id==="sn") return `<svg width="${S}" height="${S}" viewBox="0 0 48 48" style="vertical-align:middle"><defs><radialGradient id="${id}"><stop offset="0" stop-color="#fffbe0"/><stop offset=".3" stop-color="#ffd24a"/><stop offset=".65" stop-color="#ff6a2a"/><stop offset="1" stop-color="#b0124a" stop-opacity="0"/></radialGradient></defs>
  <rect x="2" y="2" width="44" height="44" rx="5" fill="#1a0c22" stroke="#ff8a4a" stroke-width="2"/>
  <polygon points="24,3 27,19 42,10 30,22 45,26 29,28 37,43 24,31 12,44 19,28 3,25 18,21 7,9 21,18" fill="#ff9a3a" opacity=".85"/><circle cx="24" cy="24" r="12" fill="url(#${id})"/><circle cx="24" cy="24" r="4" fill="#fff"/></svg>`;
 return `<svg width="${S}" height="${S}" viewBox="0 0 48 48" style="vertical-align:middle"><defs><radialGradient id="${id}"><stop offset=".5" stop-color="#000"/><stop offset=".75" stop-color="#3b1a5e"/><stop offset="1" stop-color="#0a0614"/></radialGradient></defs>
  <rect x="2" y="2" width="44" height="44" rx="5" fill="#07040f" stroke="#c88aff" stroke-width="2"/>
  <circle cx="24" cy="24" r="19" fill="url(#${id})"/>
  <ellipse cx="24" cy="25" rx="20" ry="5.5" fill="none" stroke="#ffb347" stroke-width="3" opacity=".95"/><ellipse cx="24" cy="25" rx="20" ry="5.5" fill="none" stroke="#fff3c0" stroke-width="1"/>
  <circle cx="24" cy="24" r="8.5" fill="#000"/><path d="M15.5 22 A8.5 8.5 0 0 1 32.5 22" fill="none" stroke="#ffd27a" stroke-width="1.6"/></svg>`;
}
function tierChip(t){ return `<span class="tierChip" title="${t.n} (${t.lol}급)">${tierSvg(t,22)}<b>${t.n}</b></span>`; }
function tierCard(t, hint, sub){ return `<div class="tierCard" onclick="openTierGuide()" title="눌러서 티어 안내 보기">${tierSvg(t,84)}<div><div class="tierName">${t.n} 티어</div><div class="tierLol">롤로 치면 ${t.lol}급</div>${sub?`<div class="tierSub">${sub}</div>`:""}<div class="tierHint">${hint}</div><div class="tierSub">🏅 눌러서 전체 티어 보기</div></div></div>`; }
const TIER_CSS = `.tierChip{display:inline-flex;align-items:center;gap:3px;margin-left:4px;vertical-align:middle}.tierChip b{font-size:12px;font-weight:700}
.tierCard{display:flex;align-items:center;gap:14px;justify-content:center;margin:8px auto;padding:8px 14px;border:2px solid rgba(255,207,63,.6);border-radius:10px;background:rgba(0,0,0,.25);max-width:460px;text-align:left;animation:tierPop .7s cubic-bezier(.2,1.6,.4,1)}
.tierName{font-size:24px;font-weight:900;color:#ffcf3f}.tierLol{font-size:13px;opacity:.8}.tierSub{font-size:12px;opacity:.75;margin-top:2px}.tierHint{font-size:13px;color:#9fe6ff;margin-top:4px}
@keyframes tierPop{0%{transform:scale(.3) rotate(-8deg);opacity:0}100%{transform:none;opacity:1}}`;
(function(){ try{ const st=document.createElement("style"); st.textContent=TIER_CSS; document.head.appendChild(st); }catch(e){} })();
// ---------- 티어 안내표 ----------
// 게임마다 TIER_CFG = {cut:[…8개], waveCut:[…8개](선택), timeLabel:"클리어 타임"} 을 정해 두면 안내표를 열 수 있어요
var TIER_CFG = TIER_CFG || null;
function openTierGuide(){
 const C=TIER_CFG; if(!C) return;
 let ov=document.getElementById("tierGuideOv");
 if(!ov){ ov=document.createElement("div"); ov.id="tierGuideOv"; document.body.appendChild(ov); ov.onclick=e=>{ if(e.target===ov) ov.remove(); }; }
 const f=s=>{ const m=Math.floor(s/60), r=Math.round(s%60); return r?`${m}분 ${r}초`:`${m}분`; };
 const rows=TIERS.map((t,i)=>`<tr${i<3?' class="sky"':''}><td>${tierSvg(Object.assign({},t),40)}</td><td><b>${t.n}</b><small>${t.sym?` ${t.sym} · 원자 번호 ${t.num}`:" 천체"}</small></td><td>${t.lol}</td>
  <td>${i<8?`${f(C.cut[i])} 이내`:"클리어하면"}${i<3?'<br><small>+ 정답률 90% 이상</small>':''}</td>${C.waveCut?`<td>${i<8?`${C.waveCut[i]}웨이브 이상`:`${C.waveCut[7]}웨이브 미만`}${i<3?'<br><small>+ 정답률 90% 이상</small>':''}</td>`:""}</tr>`).join("");
 ov.innerHTML=`<div class="tgPanel"><div class="tgTitle">🏅 원소·천체 티어 안내</div>
  <div class="tgSub">기록 점수 = ${C.timeLabel||"클리어 타임"} + <b>오답 1개당 ${TIER_WRONG_SEC}초</b> · 점수가 작을수록 높은 티어예요<br>위쪽 세 티어(블랙홀·초신성·중성자별)는 <b>정답률 ${TIER_TOP_ACC}% 이상</b>이어야 받을 수 있어요</div>
  <table class="tgTable"><tr><th></th><th>티어</th><th>롤로 치면</th><th>기록 점수</th>${C.waveCut?"<th>♾️ 무한 모드</th>":""}</tr>${rows}</table>
  <div class="tgNote">💡 철·구리·은·금·백금은 실제 원소, 다이아몬드는 탄소(C)로 된 결정이에요. 그 위로는 무거운 별이 일생의 마지막에 남기는 천체 — 중성자별, 초신성, 블랙홀!</div>
  <button class="tgClose" onclick="document.getElementById('tierGuideOv').remove()">닫기</button></div>`;
}
(function(){ try{ const st=document.createElement("style"); st.textContent=`#tierGuideOv{position:fixed;inset:0;z-index:9999;background:rgba(5,3,12,.78);display:flex;align-items:center;justify-content:center;padding:10px}
.tgPanel{background:#211836;border:3px solid #6a4fa0;border-radius:10px;padding:14px 18px;max-width:640px;width:100%;max-height:94vh;overflow:auto;color:#efe9ff;text-align:center;font-family:inherit}
.tgTitle{font-size:26px;font-weight:900;color:#ffcf3f}.tgSub{font-size:13px;opacity:.85;margin:4px 0 8px;line-height:1.5}
.tgTable{width:100%;border-collapse:collapse;font-size:14px}.tgTable th{font-size:12px;opacity:.7;font-weight:400;padding:2px}.tgTable td{padding:3px 6px;border-top:1px solid rgba(255,255,255,.08);text-align:left}
.tgTable td:first-child{width:46px}.tgTable td small{display:block;font-size:11px;opacity:.65}.tgTable tr.sky b{color:#c8a8ff}
.tgNote{font-size:12px;opacity:.8;margin:8px 0;line-height:1.5}.tgClose{font:inherit;font-size:16px;padding:6px 26px;border-radius:6px;border:2px solid #6a4fa0;background:#3a2a5c;color:#fff;cursor:pointer}
.tierCard{cursor:pointer}.tierGuideBtn{font:inherit;font-size:13px;padding:4px 12px;border-radius:6px;border:2px solid #b08a2a;background:#3a2c10;color:#ffcf3f;cursor:pointer;margin:6px auto 0;display:inline-block}`; document.head.appendChild(st); }catch(e){} })();

// 2편 티어 기준(초, 클리어 타임 + 오답×15초): 2027-01-03 조정.
// 1편 학생 기록 176건의 점수 분포에, 2편에서 더 걸리는 시간(문제 수·전투 시간, 약 85초)을 더하고 2편 클리어 기록 7건으로 맞춰 보았어요
const GERM_CUT = [880, 910, 945, 1010, 1100, 1180, 1270, 1360];
TIER_CFG = {cut:GERM_CUT, timeLabel:"클리어 타임(플레이 + 문제 풀이)"};
const RANK_DB_URL = "https://hkgms-820ff-default-rtdb.asia-southeast1.firebasedatabase.app";
const RANK_PATH = "germ2_ranks";
const RANK_GRADE = 3;        // 기록에 학년이 없으면(예전 기록) 3학년으로 봄
const CLASS_COUNT = 12;      // 반 수 (반을 고르는 목록에 1반~이 숫자까지 나와요)
const QA_CLS = 12;           // 12반 칸은 선생님(QA팀) 기록으로 써요

// ================= 기본 설정 =================
const BOSS_INTERVAL = 60;    // 1분마다 보스
const PACE = 1.4;            // 몹이 강해지는 속도 배율
const MOBMUL = 1.15;         // 몹 수 배율
const XPMUL = 0.722;          // 레벨업에 필요한 경험치 배율
const BOSS_ROUNDS = 10;      // 10라운드 보스까지 처치하면 클리어
const EVO_TIME = 150;        // 2분 30초 이후 진화 가능
const LUCKY_CHANCE = 0.3;     // 정답일 때 '2단계 강화' 행운 카드가 나올 확률
const CLEAR_ACC = 0.8;       // 이 정답률 아래에서는 최종 보스에 보호막이 생긴다

// ================= 상태 =================
const sel = {grade:3, units:new Set([0,1,2,3,4,5,6]), levels:new Set([1,2,3]), stage:0, weapon:"laser", hero:"sm"};
try{ const hv=localStorage.getItem("germ2-hero"); if(hv) sel.hero=hv; }catch(e){}
function setGrade(g){ if(!QDATA[g]) g=3; sel.grade=g; UNITS=QDATA[g].units; UNIT_SHORT=QDATA[g].short; sel.units=new Set(UNITS.map((_,i)=>i)); const sub=document.getElementById("menuSub"); if(sub) sub.textContent=`1년 뒤, 살아남은 세균이 돌아왔다 · 중${g} 과학 개념 서바이벌`; }
try{ setGrade(+(localStorage.getItem("germ2-grade")||3)); }catch(e){ setGrade(3); }
let G = null; // 게임 상태
let muted = false; let SFXVOL = .7;

// ================= 오디오 =================
let AC = null;
function audioInit(){ try{ if(!AC) AC = new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==="suspended") AC.resume(); }catch(e){ AC=null; } }
function beep(freq=440, dur=.08, type="square", vol=.05, slide=0){
 if(muted||!AC) return;
 try{
  const o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.value=freq;
  if(slide) o.frequency.linearRampToValueAtTime(freq+slide, AC.currentTime+dur);
  vol*=SFXVOL*1.4; if(vol<=0) return; g.gain.value=vol; g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime+dur);
  o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime+dur+.02);
 }catch(e){}
}
const SFX = {
 hit:(c)=>{ const t=performance.now(); if(t-(SFX._h||0)<45 && !c) return; SFX._h=t; beep(c?1400:900+Math.random()*200,.025,"square",c?.04:.018,-300); if(c) setTimeout(()=>beep(1900,.04,"square",.03),25); },
 pop:()=>{ const t=performance.now(); if(t-(SFX._p||0)<40) return; SFX._p=t; beep(320+Math.random()*80,.06,"triangle",.035,-200); },
 revive:()=>{ [523,659,784,1047,1319,1568].forEach((f,i)=>setTimeout(()=>{ beep(f,.35,"triangle",.06); beep(f*2,.2,"square",.02); },i*85)); setTimeout(()=>{ for(const f of [1047,1319,1568,2093]) beep(f,.9,"triangle",.035); },560); },
 bigCoin:()=>{ [1047,1319,1568,2093].forEach((f,i)=>setTimeout(()=>beep(f,.09,"square",.03),i*45)); setTimeout(()=>beep(2637,.18,"triangle",.04),190); },
 gem:()=>{ beep(1320+Math.random()*120,.035,"square",.022); setTimeout(()=>beep(1760,.04,"square",.018),35); },
 lvl:()=>{beep(523,.1,"square",.05);setTimeout(()=>beep(659,.1,"square",.05),90);setTimeout(()=>beep(784,.16,"square",.05),180)},
 ok:()=>{beep(660,.1,"triangle",.08);setTimeout(()=>beep(990,.18,"triangle",.08),100)},
 bad:()=>{beep(220,.25,"sawtooth",.05,-80)},
 hurt:()=>beep(140,.08,"sawtooth",.04),
 warn:()=>{beep(880,.06,"square",.035);setTimeout(()=>beep(880,.06,"square",.035),110)},
 laserBoss:()=>{beep(220,.35,"sawtooth",.06,-160)},
 dash:()=>{beep(300,.25,"sawtooth",.06,500)},
 boom:()=>{beep(70,.3,"sawtooth",.07,-40)},
 boss:()=>{beep(110,.5,"sawtooth",.07,-40);setTimeout(()=>beep(98,.6,"sawtooth",.07,-30),300)},
 chest:()=>{beep(392,.08,"square",.05);setTimeout(()=>beep(523,.12,"square",.05),80)},
 kill:()=>beep(300+Math.random()*80,.03,"square",.015),
 lucky:()=>{[880,1175,1568,2093].forEach((f,i)=>setTimeout(()=>beep(f,.12,"triangle",.07),i*70))},
 win:()=>{[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.22,"triangle",.09),i*140))},
};

// ================= 배경음악 (8비트, 직접 작곡) =================
const MUSIC = {on:true, vol:.35, playing:false, track:"main", want:"main", step:0, next:0, pass:0, bus:null, duck:1};
const midi = n => 440*Math.pow(2,(n-69)/12);
let PULSE = {}, NOISE = null;
function pulseWave(d){
 if(PULSE[d]) return PULSE[d];
 const N=40, re=new Float32Array(N), im=new Float32Array(N);
 for(let n=1;n<N;n++){ re[n]=2*Math.sin(Math.PI*n*d)/(Math.PI*n); }
 return PULSE[d]=AC.createPeriodicWave(re,im);
}
// ================= 보스 공격 효과음 (경고 → 발사가 귀로도 구분되게) =================
const BSFX_LAST={};
function bsOk(id,gap=.09){ if(muted||!AC||SFXVOL<=0) return false; const t=AC.currentTime; if(BSFX_LAST[id] && t-BSFX_LAST[id]<gap) return false; BSFX_LAST[id]=t; return true; }
function bsOut(vol){ const g=AC.createGain(); g.gain.value=vol*SFXVOL*1.4; g.connect(AC.destination); return g; }
let DIST=null; function distCurve(){ if(DIST) return DIST; const n=1024, c=new Float32Array(n); for(let i=0;i<n;i++){ const x=i/n*2-1; c[i]=Math.tanh(x*4); } return DIST=c; }
function bsNoise(t,dur,f0,f1,vol,type="lowpass",out){ const s=AC.createBufferSource(); s.buffer=noiseBuf(); const f=AC.createBiquadFilter(), g=AC.createGain(); f.type=type; f.frequency.setValueAtTime(f0,t); f.frequency.exponentialRampToValueAtTime(f1,t+dur); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+dur); s.connect(f); f.connect(g); g.connect(out); s.start(t,Math.random()*.4); s.stop(t+dur+.02); }
function bsOsc(t,dur,type,f0,f1,vol,out,attack=.005){ const o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+attack); g.gain.exponentialRampToValueAtTime(.001,t+dur); o.connect(g); g.connect(out); o.start(t); o.stop(t+dur+.02); return o; }
const BSFX = {
 // 레이저 충전: 점점 높아지는 "위이이잉"
 laserCharge(dur){ if(!bsOk("lc",.25)) return; try{ const t=AC.currentTime, out=bsOut(.05);
  const o=bsOsc(t,dur,"square",240,1500,.6,out,dur*.6); const l=AC.createOscillator(), lg=AC.createGain(); l.frequency.value=18; lg.gain.value=40; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t+dur);
  bsOsc(t,dur,"sine",120,700,.5,out,dur*.7); }catch(e){} },
 // 레이저 발사: "삐융~" + 빔 웅웅
 laserFire(){ if(!bsOk("lf",.08)) return; try{ const t=AC.currentTime, out=bsOut(.075);
  const o=bsOsc(t,.42,"square",2400,160,.75,out); const l=AC.createOscillator(), lg=AC.createGain(); l.frequency.value=32; lg.gain.value=120; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t+.42);
  bsOsc(t+.02,.38,"sawtooth",1800,120,.35,out);
  const ws=AC.createWaveShaper(); ws.curve=distCurve(); ws.connect(out); bsOsc(t,.45,"sawtooth",95,70,.55,ws,.01);
  bsNoise(t,.25,6000,800,.35,"bandpass",out); }catch(e){} },
 // 돌진 예고: 낮게 으르렁거리는 소리
 dashWarn(dur){ if(!bsOk("dw",.2)) return; try{ const t=AC.currentTime, out=bsOut(.07); const ws=AC.createWaveShaper(); ws.curve=distCurve(); ws.connect(out);
  const o=bsOsc(t,dur+.05,"sawtooth",48,80,.7,ws,dur*.5); const l=AC.createOscillator(), lg=AC.createGain(); l.frequency.value=11; lg.gain.value=12; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t+dur+.05);
  bsNoise(t,dur,300,1400,.5,"lowpass",out); }catch(e){} },
 // 돌진: "콰광!"
 dash(){ if(!bsOk("dg",.1)) return; try{ const t=AC.currentTime, out=bsOut(.11); const ws=AC.createWaveShaper(); ws.curve=distCurve(); ws.connect(out);
  bsNoise(t,.55,4200,140,1.0,"lowpass",out);              // 쾅 터지는 잡음
  bsOsc(t,.4,"sine",170,32,1.0,out,.002);                   // 쿵 울리는 저음
  bsOsc(t,.3,"square",110,40,.6,ws,.002);                   // 찌그러진 충격음
  bsNoise(t+.06,.35,2200,300,.45,"bandpass",out);           // 뒤따르는 "광"
  bsOsc(t+.05,.5,"sawtooth",70,38,.35,ws,.01); }catch(e){} },
 // 폭발 장판
 boom(){ if(!bsOk("bm",.07)) return; try{ const t=AC.currentTime, out=bsOut(.08); bsNoise(t,.4,3000,120,.9,"lowpass",out); bsOsc(t,.3,"sine",140,35,.9,out,.002); }catch(e){} },
 bombWarn(){ if(!bsOk("bw",.2)) return; try{ const t=AC.currentTime, out=bsOut(.04); for(let i=0;i<3;i++) bsOsc(t+i*.13,.09,"square",1250,1250,.6,out,.003); }catch(e){} },
};
function noiseBuf(){
 if(NOISE) return NOISE;
 const b=AC.createBuffer(1,AC.sampleRate,AC.sampleRate), d=b.getChannelData(0);
 for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
 return NOISE=b;
}
function mtone(t, n, dur, wave, vol, slide, send){
 const o=AC.createOscillator(), g=AC.createGain();
 if(typeof wave==="number") o.setPeriodicWave(pulseWave(wave)); else o.type=wave;
 const f=midi(n); o.frequency.setValueAtTime(f,t);
 if(slide) o.frequency.exponentialRampToValueAtTime(f*slide, t+dur);
 g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+.006);
 g.gain.setValueAtTime(vol*.8,t+Math.max(.01,dur*.6)); g.gain.linearRampToValueAtTime(0,t+dur);
 o.connect(g); g.connect(MUSIC.bus); if(send&&MUSIC.dly) g.connect(MUSIC.dly); o.start(t); o.stop(t+dur+.02);
}
function mdrum(t, kind){
 if(kind==="k"){ const o=AC.createOscillator(), g=AC.createGain(); o.type="sine"; o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(42,t+.12); g.gain.setValueAtTime(.55,t); g.gain.exponentialRampToValueAtTime(.001,t+.15); o.connect(g); g.connect(MUSIC.bus); o.start(t); o.stop(t+.16); return; }
 const s=AC.createBufferSource(); s.buffer=noiseBuf(); const f=AC.createBiquadFilter(), g=AC.createGain();
 const isS=kind==="s"; f.type=isS?"bandpass":"highpass"; f.frequency.value=isS?1800:7000;
 const L=isS?.12:.035; g.gain.setValueAtTime(isS?.32:.12,t); g.gain.exponentialRampToValueAtTime(.001,t+L);
 s.connect(f); f.connect(g); g.connect(MUSIC.bus); s.start(t, Math.random()*.5); s.stop(t+L+.01);
}
// 화음: [근음(MIDI), 구성음 반음 간격]
const CH = {Am:[57,[0,3,7]], F:[53,[0,4,7]], G:[55,[0,4,7]], Dm:[50,[0,3,7]], E:[52,[0,4,7]], C:[48,[0,4,7]], Bb:[58,[0,4,7]]};
// 평소 곡: 수상한 실험실의 밤 (A단조, 8마디)
const MAIN = {
 bpm:138,
 bars:["Am","Am","F","G","Am","C","Dm","E"],
 // [시작 스텝, MIDI, 길이(스텝)]
 lead:[[0,69,2],[2,72,2],[4,76,2],[6,81,4],[10,79,2],[12,76,4],
       [16,74,2],[18,76,2],[20,72,4],[24,71,2],[26,69,6],
       [32,77,2],[34,76,2],[36,72,2],[38,69,2],[40,72,4],[44,77,4],
       [48,79,4],[52,77,2],[54,76,2],[56,74,4],[60,71,4],
       [64,81,2],[66,79,2],[68,76,2],[70,72,2],[72,76,4],[76,81,4],
       [80,79,2],[82,76,2],[84,72,4],[88,76,4],[92,79,4],
       [96,74,2],[98,77,2],[100,81,4],[104,79,2],[106,77,2],[108,74,4],
       [112,76,4],[116,80,4],[120,83,6],[126,80,2]],
 play(step,t,spb){
  const bar=Math.floor(step/16), s=step%16, [root,iv]=CH[this.bars[bar]];
  // 아르페지오 (얇은 펄스, 실험실 기계음 느낌)
  const arp=[0,1,2,1,0,1,2,3][s%8]; const an= root+12+(arp===3?12:iv[arp]);
  mtone(t, an+12, spb*.9, .125, .045);
  // 베이스 (삼각파)
  if(s%2===0){ const pat=[0,0,12,0,7,0,12,7][s/2]; mtone(t, root-12+pat, spb*1.8, "triangle", .2); }
  // 드럼
  if(s===0||s===8||s===10) mdrum(t,"k");
  if(s===4||s===12) mdrum(t,"s");
  if(s%2===1) mdrum(t,"h");
  // 멜로디 (두 번째 바퀴부터)
  if(MUSIC.pass%2===1){ for(const [st,n,len] of this.lead) if(st===step) mtone(t, n, spb*len*.92, .25, .085); }
  else if(s===0 && bar%2===1){ mtone(t, root+36+iv[2], spb*2, "sine", .05, 1.5); } // 삑— 하는 계기음
  // 반짝이는 계측기 신호음
  if(s===14 && bar%2===0) mtone(t, root+36+iv[1], spb*.6, "sine", .04, 1.25);
 }
};
// 보스 곡: 긴박한 반음계 진행
const BOSS = {
 bpm:162,
 bars:["Am","Bb","Am","Bb","Am","F","E","E"],
 play(step,t,spb){
  const bar=Math.floor(step/16), s=step%16, [root,iv]=CH[this.bars[bar]];
  mtone(t, root-12+(s%2?12:0), spb*.9, "triangle", .2);
  if(s%4===0) mdrum(t,"k");
  if(s===4||s===12) mdrum(t,"s");
  mdrum(t,"h");
  if([0,3,6,10].includes(s)) mtone(t, root+12+iv[[0,1,2,1][[0,3,6,10].indexOf(s)]], spb*1.6, .25, .08);
  if(s===12 || s===14) mtone(t, root+24+iv[2]-(s===14?1:0), spb*1.8, .5, .05);
  if(bar===7 && s%2===0) mtone(t, 76+s/2, spb*.9, .125, .05);
 }
};
// 5라운드 이후 평소 곡: 깊은 밤의 실험실 (D단조, 메아리 아르페지오와 긴 화음)
CH.Gm=[55,[0,3,7]]; CH.A=[57,[0,4,7]];
const MAIN2 = {
 bpm:126,
 bars:["Dm","Bb","F","C","Dm","Bb","Gm","A"],
 lead:[[0,74,6],[6,77,2],[8,76,4],[12,72,4],
       [16,74,3],[19,70,1],[20,69,4],[24,65,4],[28,67,4],
       [32,69,6],[38,72,2],[40,77,4],[44,76,2],[46,74,2],
       [48,72,8],[56,74,4],[60,76,4],
       [64,81,6],[70,79,2],[72,77,4],[76,74,4],
       [80,77,3],[83,76,1],[84,74,4],[88,70,4],[92,74,4],
       [96,70,4],[100,74,4],[104,79,4],[108,77,4],
       [112,76,6],[118,73,2],[120,76,4],[124,81,4]],
 play(step,t,spb){
  const bar=Math.floor(step/16), s=step%16, [root,iv]=CH[this.bars[bar]];
  // 긴 화음 패드 (마디 처음)
  if(s===0){ for(const i of iv) mtone(t, root+12+i, spb*15.5, "triangle", .05); mtone(t, root+24, spb*15.5, "sine", .03); }
  // 메아리 아르페지오
  const ap=[0,2,1,2,0,1,2,1][s%8]; if(s%2===0) mtone(t, root+24+iv[ap]+(s%8===6?12:0), spb*1.6, .125, .04, 0, true);
  // 낮게 맥박 치는 베이스
  if(s%2===0) mtone(t, root-12+((s%8===6)?7:0), spb*1.5, "triangle", s%4===0?.24:.16);
  // 묵직한 북 (반박자 느낌)
  if(s===0||s===7||s===10) mdrum(t,"k");
  if(s===8) mdrum(t,"s");
  if(s%2===1 && MUSIC.pass>0) mdrum(t,"h");
  if(s===14 && bar%2===1) mdrum(t,"h");
  // 두 번째 바퀴부터 멜로디
  if(MUSIC.pass%2===1){ for(const [st,n,len] of this.lead) if(st===step) mtone(t, n, spb*len*.95, .25, .07, 0, true); }
  else if(s===4 && bar%2===0) mtone(t, root+36+iv[2], spb*3, "sine", .04, 1.01, true);
 }
};
// 최종 보스 곡: 빅뱅 마왕 (E 프리지아, 빠르고 웅장하게)
CH.Em=[52,[0,3,7]]; CH.Fm=[53,[0,4,7]]; CH.B=[59,[0,4,7]]; CH.Cm=[48,[0,4,7]];
const FINAL = {
 bpm:174,
 bars:["Em","Fm","Em","Fm","Cm","B","Em","B"],
 lead:[[0,76,4],[4,77,2],[6,76,2],[8,74,4],[12,71,4],
       [16,77,4],[20,76,2],[22,77,2],[24,79,8],
       [32,76,2],[34,79,2],[36,83,4],[40,82,2],[42,79,2],[44,76,4],
       [48,77,4],[52,76,4],[56,74,4],[60,77,4],
       [64,79,4],[68,76,4],[72,72,4],[76,76,4],
       [80,75,4],[84,78,4],[88,83,8],
       [96,88,2],[98,86,2],[100,83,2],[102,79,2],[104,76,4],[108,79,4],
       [112,78,2],[114,75,2],[116,71,4],[120,75,2],[122,78,2],[124,83,4]],
 play(step,t,spb){
  const bar=Math.floor(step/16), s=step%16, [root,iv]=CH[this.bars[bar]];
  // 16분음표로 몰아치는 베이스
  mtone(t, root-12+(s%2?12:0), spb*.85, "sawtooth", .07); mtone(t, root-12+(s%2?12:0), spb*.85, "triangle", .14);
  // 4박 킥 + 스네어 + 하이햇
  if(s%4===0) mdrum(t,"k"); if(s===4||s===12) mdrum(t,"s"); if(s%2===1) mdrum(t,"h"); if(s===14&&bar%2===1){ mdrum(t,"s"); }
  // 오르간 같은 화음 찌르기
  if(s===0||s===6||s===10){ for(const i of iv) mtone(t, root+12+i, spb*1.8, .5, .035); }
  // 경보음 (마디 처음, 2마디마다)
  if(s===0 && bar%2===0) mtone(t, root+36, spb*4, "sine", .035, 1.06);
  // 멜로디 (항상)
  for(const [st,n,len] of this.lead) if(st===step){ mtone(t, n, spb*len*.92, .25, .085, 0, true); mtone(t, n+12, spb*len*.6, .125, .025); }
 }
};
// 클리어 축하곡: 실험실을 지켜냈다! (C장조, 8마디, 팡파르로 시작해 결과 화면에서 계속 흘러요)
const VICTORY = {
 bpm:140,
 bars:["C","F","G","C","Am","F","G","C"],
 lead:[[0,67,1],[1,72,1],[2,76,1],[3,79,1],[4,84,6],[10,79,2],[12,84,4],
       [16,81,4],[20,77,2],[22,81,2],[24,84,6],[30,81,2],
       [32,79,2],[34,83,2],[36,86,4],[40,83,2],[42,79,2],[44,74,4],
       [48,76,2],[50,79,2],[52,84,8],[60,79,2],[62,84,2],
       [64,81,4],[68,84,2],[70,88,2],[72,86,4],[76,84,4],
       [80,77,2],[82,81,2],[84,84,4],[88,81,2],[90,77,2],[92,81,4],
       [96,79,2],[98,83,2],[100,86,2],[102,89,2],[104,91,4],[108,86,2],[110,83,2],
       [112,84,2],[114,79,2],[116,76,2],[118,79,2],[120,84,8]],
 play(step,t,spb){
  const bar=Math.floor(step/16), s=step%16, [root,iv]=CH[this.bars[bar]];
  // 통통 튀는 베이스
  if(s%4===0) { mtone(t, root-12, spb*1.6, "triangle", .16); mtone(t, root-12, spb*1.2, .5, .04); }
  if(s%4===2) mtone(t, root, spb*1.2, "triangle", .12);
  // 신나는 드럼
  if(s%4===0) mdrum(t,"k"); if(s===4||s===12) mdrum(t,"s"); if(s%2===1) mdrum(t,"h");
  if(bar===7 && s>=12) mdrum(t,"s");                                   // 마지막 마디 스네어 몰아치기
  // 반짝이는 화음 (8분 아르페지오)
  if(s%2===0){ const i=iv[(s/2)%3]; mtone(t, root+24+i, spb*.9, .125, .024); }
  if(s===0||s===8){ for(const i of iv) mtone(t, root+12+i, spb*3, .5, .03); }
  // 첫 팡파르: 처음 한 번만 나오는 '빰빠밤!' 금관 화음
  if(MUSIC.pass===0 && step===4){ for(const n of [60,64,67,72]) mtone(t, n, spb*8, "sawtooth", .03); }
  // 멜로디
  for(const [st,n,len] of this.lead) if(st===step){ mtone(t, n, spb*len*.92, .25, .09); mtone(t, n+12, spb*len*.6, .125, .022); }
 }
};
const TRACKS={main:MAIN, main2:MAIN2, boss:BOSS, final:FINAL, victory:VICTORY};
// 클리어하면 곡을 바로 축하곡으로 바꿔요
function musicVictory(){ if(!AC) return;
 // 전투 음악(예약된 음·메아리까지)을 담은 출력 통로를 빠르게 끄고 버린 뒤, 새 통로에서 축하곡만 시작해요
 if(MUSIC.bus){ const old=MUSIC.bus, g=old.gain, now=AC.currentTime; g.cancelScheduledValues(now); g.setValueAtTime(g.value,now); g.linearRampToValueAtTime(0,now+.12); setTimeout(()=>{ try{ old.disconnect(); }catch(e){} },400); MUSIC.bus=null; MUSIC.dly=null; }
 musicStart(); MUSIC.playing=true; MUSIC.track=MUSIC.want="victory"; MUSIC.step=0; MUSIC.pass=0; MUSIC.next=AC.currentTime+.3; MUSIC.duck=1; musicVol(); }
function musicStart(){
 if(!AC) return;
 if(!MUSIC.bus){ MUSIC.bus=AC.createGain(); MUSIC.bus.gain.value=0; MUSIC.bus.connect(AC.destination);
  const d=AC.createDelay(1), fb=AC.createGain(), wet=AC.createGain(), lp=AC.createBiquadFilter(); d.delayTime.value=.33; fb.gain.value=.38; wet.gain.value=.5; lp.type="lowpass"; lp.frequency.value=2600;
  d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(wet); wet.connect(MUSIC.bus); MUSIC.dly=d; }
 MUSIC.playing=true; MUSIC.track=MUSIC.want="lab2"; MUSIC.step=0; MUSIC.pass=0; MUSIC.next=AC.currentTime+.08;
 musicVol();
}
function musicStop(fade=.6){ MUSIC.playing=false; if(MUSIC.bus&&AC){ const g=MUSIC.bus.gain; g.cancelScheduledValues(AC.currentTime); g.setValueAtTime(g.value,AC.currentTime); g.linearRampToValueAtTime(0,AC.currentTime+fade); } }
function musicVol(){
 if(!MUSIC.bus||!AC) return;
 const target = (MUSIC.on&&MUSIC.playing) ? .9*MUSIC.vol*MUSIC.duck : 0;
 MUSIC.bus.gain.setTargetAtTime(target, AC.currentTime, .15);
}
function musicTick(){
 if(bgmTick()||!AC||!MUSIC.playing||!MUSIC.bus) return;
 const now=AC.currentTime;
 if(MUSIC.next < now-.25) MUSIC.next = now+.05;   // 탭이 쉬었다 돌아오면 다시 맞춤
 let guard=0;
 while(MUSIC.next < now+.16 && guard++<64){
  if(MUSIC.want!==MUSIC.track && MUSIC.step%16===0){ MUSIC.track=MUSIC.want; MUSIC.step=0; MUSIC.pass=(MUSIC.track==="main"||MUSIC.track==="main2")?1:0; }
  const T=TRACKS[MUSIC.track], spb=60/T.bpm/4;
  if(MUSIC.on) T.play(MUSIC.step, MUSIC.next, spb);
  MUSIC.step++; if(MUSIC.step>=(T.len||128)){ MUSIC.step=0; MUSIC.pass++; }
  MUSIC.next+=spb;
 }
}
setInterval(()=>{ try{ musicTick(); }catch(e){ logErr("music",e); } }, 30);


// ---- 무기 효과음 (쏘는 무기만) ----
const _lastW = {};
function canPlay(key, gap){ if(muted||!AC||!G||G.mode!=="play") return false; const n=AC.currentTime; if(_lastW[key] && n-_lastW[key]<gap) return false; _lastW[key]=n; return true; }
function sNoise(t, dur, ftype, f1, f2, vol, q=1){
 const src=AC.createBufferSource(); src.buffer=noiseBuf(); const f=AC.createBiquadFilter(), g=AC.createGain();
 f.type=ftype; f.Q.value=q; f.frequency.setValueAtTime(f1,t); if(f2) f.frequency.exponentialRampToValueAtTime(f2,t+dur);
 const v=vol*SFXVOL*1.4; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.008); g.gain.exponentialRampToValueAtTime(.0005,t+dur);
 src.connect(f); f.connect(g); g.connect(AC.destination); src.start(t, Math.random()*.4); src.stop(t+dur+.02);
}
function sTone(t, type, f1, f2, dur, vol){
 const o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.setValueAtTime(f1,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+dur);
 const v=vol*SFXVOL*1.4; g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0005,t+dur);
 o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+dur+.02);
}
const WSFX = {
 field(evo){ if(!canPlay("field",.38)) return; const t=AC.currentTime; sTone(t,"sawtooth",evo?140:110,evo?90:70,.16,.05); sTone(t,"square",evo?1700:1300,evo?2600:2100,.05,.025); sNoise(t,.08,"bandpass",3000,5000,.18,4); },
 laser(evo){ if(!canPlay("laser",.07)) return; const t=AC.currentTime;
  sTone(t,"square",evo?1900:1500,evo?500:380,.12,.12); sTone(t,"sawtooth",evo?2400:1800,600,.08,.05);
  if(evo) sTone(t+.03,"square",2600,900,.09,.04); },
 throwB(){ if(!canPlay("throw",.12)) return; const t=AC.currentTime; sNoise(t,.18,"bandpass",900,2600,.4,2); },
 splash(evo){ if(!canPlay("splash",.09)) return; const t=AC.currentTime;
  sTone(t,"sine",2300,2100,.12,.09); sTone(t+.01,"sine",3300,3000,.1,.06);       // 유리 깨지는 '쨍'
  sNoise(t+.02,evo?.5:.35,"bandpass",3000,700,.16,1.5);                            // 산성 용액 '치이익'
  if(evo) sTone(t,"sine",120,45,.25,.25); },
 tesla(evo){ if(!canPlay("tesla",.1)) return; const t=AC.currentTime;
  for(let i=0;i<5;i++) sNoise(t+i*.035+Math.random()*.015,.06,"bandpass",2500+Math.random()*2500,0,.32,3); // 지지직
  sNoise(t,.35,"lowpass",900,120,.35,1);                                           // 쾅
  sTone(t,"sine",110,38,.4,.35);
  if(evo) sTone(t+.05,"square",880,220,.18,.05); },
 rboom(){ if(!canPlay("rboom",.09)) return; const t=AC.currentTime; sNoise(t,.22,"lowpass",900,300,.18,.8); sTone(t,"sine",120,45,.18,.22); },
 rocket(evo){ if(!canPlay("rocket",.12)) return; const t=AC.currentTime;
  sNoise(t,.45,"bandpass",500,2600,.22,1.2);                                       // 슈우욱
  sTone(t,"square",160,520,.22,.06); sTone(t,"sine",90,60,.12,.18);
  if(evo) sNoise(t+.08,.35,"bandpass",700,3000,.12,1.2); },
};
// ================= 픽셀 스프라이트 =================
function mkSprite(half, pal, scale=3){
 const rows = half.map(r=>r+r.split("").reverse().join(""));
 const w = rows[0].length, h = rows.length;
 const c = document.createElement("canvas"); c.width=w*scale; c.height=h*scale;
 const x = c.getContext("2d");
 rows.forEach((r,j)=>{ for(let i=0;i<r.length;i++){ const ch=r[i]; if(ch!=="."&&pal[ch]){ x.fillStyle=pal[ch]; x.fillRect(i*scale,j*scale,scale,scale);} } });
 return c;
}
const PAL_P = {k:"#14101f",h:"#4a2e22",s:"#f6c99c",g:"#2b3550",G:"#7fe3ff",w:"#f5f5fa",b:"#c3cbe0",p:"#334372",d:"#1f2236",t:"#ff5d7a"};
const SPR_PLAYER = [
 "....kk",
 "..kkhh",
 ".khhhh",
 ".khhss",
 ".kgGGs",
 ".kssss",
 "..ksst",
 "..kwww",
 ".kwwbw",
 "kswwbw",
 "kswwbw",
 ".kwwww",
 "..kppk",
 "..kppk",
 "..kddk",
];
const SPR_BACT = [
 "..kkk",
 ".kggl",
 "kgggl",
 "kgwog",
 "kgggg",
 "kgggg",
 ".kggg",
 "..kkk",
];
const PAL_BACT = {k:"#0d2414",g:"#4fd36b",l:"#9df5a8",w:"#ffffff",o:"#102010"};
const SPR_VIRUS = [
 ".k..k.",
 "..kkkk",
 ".kmmmm",
 "kkmlmm",
 ".kmwom",
 ".kmmmm",
 "kkmmmm",
 ".kmmmm",
 "..kkkk",
 ".k..k.",
];
const PAL_VIRUS = {k:"#2a0b3a",m:"#b25cff",l:"#e2b8ff",w:"#fff",o:"#2a0b3a"};
const SPR_AMOEBA = [
 "...kkkk",
 "..kbbbb",
 ".kbbbbb",
 "kbblbbb",
 "kbbbcbb",
 "kbbbccb",
 "kbbwobb",
 "kbbbbbb",
 ".kbbbbb",
 "..kkbbb",
 "....kkk",
];
const PAL_AMOEBA = {k:"#0b2340",b:"#4aa3ff",l:"#bfe3ff",c:"#2361b3",w:"#fff",o:"#0b2340"};
const HERO_PAL = {"k": "#1a1426", "H": "#3b2418", "h": "#5c3a26", "L": "#8f5e3c", "l": "#b07a50", "S": "#f9d3ab", "s": "#e2aa82", "m": "#c0605a", "F": "#2d3350", "G": "#58d2ff", "g": "#e6fdff", "D": "#2a8fc2", "W": "#f6f8fd", "w": "#cfd6e8", "v": "#98a2bd", "T": "#4a86e0", "t": "#2f5fae", "B": "#ffcf3f", "P": "#34406e", "p": "#232b4f", "O": "#3a2a24", "o": "#1f1613", "C": "#d8f1ff", "c": "#5ff0a0", "x": "#2fbf74"};
const HERO_FRAMES = {"idle": ["......kkkkkk........", "....kkLLhhhhkk......", "...kLLlLhhhhhhk.....", "..khLLhhhhhhhhHk....", "..khhhhhhhhhhhHHk...", ".kHhhhSSSSShhhhHk...", ".kHhSSSSSSSSShhHk...", ".kHFFFFFFFFFFFFHk...", ".kFGGgFkkkFGGgFFk...", ".kFGDGFSSSFGDGFkk...", ".kHFFFSSSSSFFFSk....", "..kSSSSSSSSSSssk....", "..ksSSSSmmSSSsk.....", "...kssSSSSSSsk......", "....kkwWTTWwkk......", "...kWWWwTtWWWWk.....", "..kWWWWwTtWBWWwk....", ".kWWkWWwTtWWWwvk....", ".kWkWWWwTtWWWwvkCk..", ".kSkWWWwTTWWWwvkCCk.", "..kkWWWWwwWWWwvkcck.", "...kWWWWWwWWWwvkxxk.", "...kWWWWkkWWWwvkkk..", "....kPPpk.kPPpk.....", "....kPPpk.kPPpk.....", "...kooOOk.koOOOk....", "...kkkkk...kkkkk...."], "w1": ["......kkkkkk........", "....kkLLhhhhkk......", "...kLLlLhhhhhhk.....", "..khLLhhhhhhhhHk....", "..khhhhhhhhhhhHHk...", ".kHhhhSSSSShhhhHk...", ".kHhSSSSSSSSShhHk...", ".kHFFFFFFFFFFFFHk...", ".kFGGgFkkkFGGgFFk...", ".kFGDGFSSSFGDGFkk...", ".kHFFFSSSSSFFFSk....", "..kSSSSSSSSSSssk....", "..ksSSSSmmSSSsk.....", "...kssSSSSSSsk......", "....kkwWTTWwkk......", "...kWWWwTtWWWWk.....", "..kWWWWwTtWBWWwk....", ".kWWkWWwTtWWWwvk....", ".kWkWWWwTtWWWwvkCk..", ".kSkWWWwTTWWWwvkCCk.", "..kkWWWWwwWWWwvkcck.", "...kWWWWWwWWWwvkxxk.", "...kWWWWkkWWWwvkkk..", "....kPPpk..kPPk.....", "...kPPpk...kPPpk....", "..kooOOk....kOOOk...", "..kkkkk.....kkkkk..."], "w2": ["......kkkkkk........", "....kkLLhhhhkk......", "...kLLlLhhhhhhk.....", "..khLLhhhhhhhhHk....", "..khhhhhhhhhhhHHk...", ".kHhhhSSSSShhhhHk...", ".kHhSSSSSSSSShhHk...", ".kHFFFFFFFFFFFFHk...", ".kFGGgFkkkFGGgFFk...", ".kFGDGFSSSFGDGFkk...", ".kHFFFSSSSSFFFSk....", "..kSSSSSSSSSSssk....", "..ksSSSSmmSSSsk.....", "...kssSSSSSSsk......", "....kkwWTTWwkk......", "...kWWWwTtWWWWk.....", "..kWWWWwTtWBWWwk....", ".kWWkWWwTtWWWwvk....", ".kWkWWWwTtWWWwvkCk..", ".kSkWWWwTTWWWwvkCCk.", "..kkWWWWwwWWWwvkcck.", "...kWWWWWwWWWwvkxxk.", "...kWWWWkkWWWwvkkk..", "....kPPk..kPPpk.....", "....kPPpk...kPPpk...", "...kooOOk...kooOOk..", "...kkkkk.....kkkkk.."]};
function mkSpriteFull(rows, pal, scale=2){
 const w=rows[0].length, h=rows.length; const c=document.createElement("canvas"); c.width=w*scale; c.height=h*scale; const x=c.getContext("2d");
 rows.forEach((r,j)=>{ for(let i=0;i<r.length;i++){ const ch=r[i]; if(ch!=="."&&pal[ch]){ x.fillStyle=pal[ch]; x.fillRect(i*scale,j*scale,scale,scale);} } }); return c;
}
let SPR = {};
function buildSprites(){
 SPR.bact = mkSprite(SPR_BACT, PAL_BACT, 3);
 SPR.virus = mkSprite(SPR_VIRUS, PAL_VIRUS, 3);
 SPR.amoeba = mkSprite(SPR_AMOEBA, PAL_AMOEBA, 3);
 // 붉게 물든 버전(피격)
 for(const k of ["bact","virus","amoeba"]){
  const s=SPR[k], c=document.createElement("canvas"); c.width=s.width; c.height=s.height;
  const x=c.getContext("2d"); x.drawImage(s,0,0); x.globalCompositeOperation="source-atop"; x.fillStyle="rgba(255,255,255,.85)"; x.fillRect(0,0,c.width,c.height);
  SPR[k+"_hit"]=c;
 }
 buildMonsterSprites();
}

// ================= 도트 생성기 (음영·외곽선·디더링) =================
const LIGHT=(()=>{const v=[-.55,-.7,.5]; const l=Math.hypot(...v); return v.map(a=>a/l);})();
const BAYER=[[0,2],[3,1]];
class Pix{
 constructor(w,h){ this.w=w; this.h=h; this.px=new Array(w*h).fill(null); }
 set(x,y,c){ x=Math.floor(x); y=Math.floor(y); if(x>=0&&y>=0&&x<this.w&&y<this.h) this.px[y*this.w+x]=c; }
 get(x,y){ x=Math.floor(x); y=Math.floor(y); if(x<0||y<0||x>=this.w||y>=this.h) return null; return this.px[y*this.w+x]; }
 rect(x,y,w,h,c){ for(let j=0;j<h;j++) for(let i=0;i<w;i++) this.set(x+i,y+j,c); }
 canvas(scale, tint){
  const c=document.createElement("canvas"); c.width=this.w*scale; c.height=this.h*scale; const x=c.getContext("2d");
  for(let j=0;j<this.h;j++) for(let i=0;i<this.w;i++){ const v=this.px[j*this.w+i]; if(v){ x.fillStyle=tint||v; x.fillRect(i*scale,j*scale,scale,scale);} }
  return c;
 }
}
function srand(seed){ let s=seed>>>0||1; return ()=>((s=Math.imul(s^(s>>>15),2246822507)^Math.imul(s^(s>>>13),3266489909), (s^=s>>>16)>>>0)/4294967296); }
// R(θ)로 정의한 몸통을 구 형태로 음영 처리
function blob(P,cx,cy,Rf,pal,sx=1,sy=1){
 const pts=[];
 for(let y=0;y<P.h;y++) for(let x=0;x<P.w;x++){
  const dx=(x+.5-cx)/sx, dy=(y+.5-cy)/sy, th=Math.atan2(dy,dx), R=Rf(th), d=Math.hypot(dx,dy)/R;
  if(d<=1){
   const nz=Math.sqrt(Math.max(0,1-d*d)), nx=dx/R, ny=dy/R;
   let I=nx*LIGHT[0]+ny*LIGHT[1]+nz*LIGHT[2] + (BAYER[y%2][x%2]/4-.375)*.2;
   P.set(x,y, I>.8?pal[3]: I>.48?pal[2]: I>.14?pal[1]: pal[0]); pts.push([x,y]);
  }
 }
 return pts;
}
function outline(P,col){
 const add=[];
 for(let y=0;y<P.h;y++) for(let x=0;x<P.w;x++){ if(P.get(x,y)) continue; if(P.get(x-1,y)||P.get(x+1,y)||P.get(x,y-1)||P.get(x,y+1)) add.push([x,y]); }
 add.forEach(([x,y])=>P.set(x,y,col));
}
function line(P,x0,y0,x1,y1,c){ const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*2+1; for(let i=0;i<=n;i++){ const t=i/n; P.set(x0+(x1-x0)*t, y0+(y1-y0)*t, c); } }
// 화난 눈(크기 e), 눈썹, 이빨 입
function face(P,cx,cy,gap,e,k,opt={}){
 for(const s of [-1,1]){
  const ex=Math.round(cx+s*gap-e/2), ey=Math.round(cy-e/2);
  for(let j=0;j<e;j++) for(let i=0;i<e;i++){ if(e>=3 && (i===0||i===e-1)&&(j===0||j===e-1)) continue; P.set(ex+i,ey+j,opt.eye||"#ffffff"); }
  const pe=Math.max(1,Math.floor(e/2)); const px=s<0?ex+e-pe-(e>=4?1:0):ex+(e>=4?1:0), py=ey+e-pe-(e>=4?1:0);
  P.rect(px,py,pe,pe,opt.pupil||k);
  if(e>=4) P.set(px+(s<0?0:pe-1),py,"#ffffff");
  // 눈썹(안쪽이 내려간 화난 표정)
  const bw=Math.max(2,e); for(let i=0;i<bw;i++){ const bx=s<0?ex-1+i:ex+e-i, by=ey-2+Math.round(i*(e>=4?1.4:1)/bw*(e>=4?2:1)); P.set(bx,by,k); if(e>=4) P.set(bx,by-1,k); }
 }
 if(opt.mouth!==false){
  const mw=opt.mw||Math.max(3,e+1), my=Math.round(cy+e/2+(opt.my||1)), mx=Math.round(cx-mw/2);
  for(let i=0;i<mw;i++){ P.set(mx+i,my,k); if(e>=4) P.set(mx+i,my+1,k); }
  if(e>=4){ for(let i=1;i<mw-1;i+=2) P.set(mx+i,my,"#ffffff"); for(let i=2;i<mw-1;i+=2) P.set(mx+i,my+1,"#ffffff"); }
  else { P.set(mx+1,my+1,"#ffffff"); }
 }
}
function ellR(a,b,base){ return th=>base/Math.sqrt((Math.cos(th)/a)**2+(Math.sin(th)/b)**2); }

// ---------- 일반 몬스터 ----------
const K_OUT="#120c1d";
function makeBact(f){
 const P=new Pix(22,20), cx=11, cy=11, ph=f*2.1;
 const R=th=>ellR(1.12,.94,6.4)(th)+.45*Math.sin(th*5+ph)+.25*Math.sin(th*3-ph);
 const pal=["#1f7d3f","#38b85c","#73e38b","#c9ffd4"];
 blob(P,cx,cy,R,pal);
 const rnd=srand(7); for(let i=0;i<4;i++){ const a=rnd()*6.28, d=rnd()*4; P.set(cx+Math.cos(a)*d*1.1+1, cy+Math.sin(a)*d+2, "#2a9a4c"); }
 outline(P,K_OUT);
 for(let i=0;i<10;i++){ const a=i/10*Math.PI*2+f*.35, r0=R(a)+1.2; const curl=(i%2?1:-1)*.35*(f%2?1:-1);
  line(P,cx+Math.cos(a)*r0, cy+Math.sin(a)*r0*.94, cx+Math.cos(a+curl)*(r0+2.2), cy+Math.sin(a+curl)*(r0+2.2)*.94, K_OUT); }
 face(P,cx-.5,cy+.5,2.6,2,K_OUT);
 return P;
}
function makeVirus(f){
 const P=new Pix(24,24), cx=12, cy=12, rot=f*.22;
 const pal=["#5d2399","#8f49de","#bd86ff","#ead7ff"];
 for(let i=0;i<9;i++){ const a=i/9*Math.PI*2+rot, r0=5.2, r1=8.6;
  line(P,cx+Math.cos(a)*r0,cy+Math.sin(a)*r0,cx+Math.cos(a)*r1,cy+Math.sin(a)*r1,"#7a3cc4");
  const kx=cx+Math.cos(a)*(r1+.6), ky=cy+Math.sin(a)*(r1+.6); P.rect(kx-1,ky-1,2,2,i%3===0?"#ffd84a":"#ff7bd5"); }
 blob(P,cx,cy,th=>6+.25*Math.sin(th*6+f),pal);
 P.set(cx+2,cy+3,"#7a3cc4"); P.set(cx-3,cy+2,"#7a3cc4"); P.set(cx+3,cy-1,"#7a3cc4");
 outline(P,K_OUT);
 face(P,cx-.3,cy+.3,2.4,2,K_OUT);
 return P;
}
function makeAmoeba(f){
 const P=new Pix(30,26), cx=15, cy=14, ph=f*1.4;
 const R=th=>ellR(1.15,.9,8.6)(th)+1.5*Math.sin(3*th+ph)+.9*Math.sin(5*th-1.3*ph)+.5*Math.sin(2*th+2*ph);
 const pal=["#2462c4","#3f8ef0","#86c2ff","#d9eeff"];
 blob(P,cx,cy,R,pal);
 // 핵·액포
 blob(P,cx+4,cy+3,()=>2.7,["#1b3f8a","#2756b0","#3d74d4","#8db8ff"]);
 for(const [vx,vy] of [[cx-5,cy+4],[cx+6,cy-3]]){ P.set(vx,vy,"#d9eeff"); P.set(vx+1,vy,"#86c2ff"); P.set(vx,vy+1,"#86c2ff"); }
 outline(P,"#0b1d3d");
 face(P,cx-2.5,cy-1,3.2,3,"#0b1d3d",{mw:4});
 return P;
}
// ---------- 5·7·9라운드 이후 새 몬스터 ----------
function makeSpore(f){   // 곰팡이 포자: 멀리서 포자탄을 쏜다
 const P=new Pix(24,24), cx=12, cy=13, ph=f*.9;
 const pal=["#8a3d12","#c9661f","#f29a45","#ffd9a6"];
 blob(P,cx,cy,th=>6.8+.5*Math.sin(th*8+ph),pal);
 for(const [dx,dy] of [[-3,-3],[3,-4],[4,2],[-4,3],[0,4]]){ P.set(cx+dx,cy+dy,"#ffe9c9"); P.set(cx+dx+1,cy+dy,"#e0782c"); }
 for(let i=0;i<8;i++){ const a=i/8*Math.PI*2+f*.4, r0=7.4; P.set(cx+Math.cos(a)*(r0+1.2),cy+Math.sin(a)*(r0+1.2),"#ffd84a"); }
 outline(P,"#2a0f04");
 face(P,cx-.4,cy+.4,2.5,2,"#2a0f04");
 return P;
}
function makePhage(f){   // 박테리오파지: 경고 후 돌진
 const P=new Pix(24,28), cx=12, hy=8;
 const pal=["#2e5f6b","#4b98a8","#8fd3df","#e3fbff"];
 // 다리
 const sp=(f%2)?1:0;
 for(const s of [-1,1]) for(const k of [0,1]){ const x0=cx+s*1.5, y0=20, x1=cx+s*(5+k*2), y1=23+k*2-sp;
  line(P,x0,y0,x1,y1,"#6e8a92"); line(P,x1,y1,x1+s,y1+2,"#6e8a92"); }
 // 꼬리
 P.rect(cx-1,13,3,8,"#6e8a92"); for(let y=14;y<20;y+=2) P.rect(cx-2,y,5,1,"#9ab3ba");
 // 머리(정이십면체 느낌)
 blob(P,cx,hy,th=>{ const k=Math.cos(3*(th+Math.PI/2)); return 6.2+.7*k; },pal);
 line(P,cx-5,hy,cx+5,hy,"#2e5f6b"); line(P,cx,hy-6,cx-5,hy,"#2e5f6b"); line(P,cx,hy-6,cx+5,hy,"#2e5f6b");
 outline(P,"#071a1f");
 face(P,cx-.2,hy+1.6,2.3,2,"#071a1f",{mouth:false});
 return P;
}
function makeSplit(f){   // 분열 세포: 3방향 탄, 죽으면 둘로 나뉜다
 const P=new Pix(30,28), cx=15, cy=14, ph=f*1.1;
 const pal=["#8a1f5c","#c83b8a","#f07bc0","#ffd3ef"];
 blob(P,cx,cy,th=>ellR(1.1,.95,8.4)(th)+1.1*Math.sin(4*th+ph)+.6*Math.sin(7*th-ph),pal);
 for(const [nx,ny] of [[cx-4,cy+3],[cx+5,cy+2]]) blob(P,nx,ny,()=>2.2,["#4a0f33","#6e1a4c","#952a68","#c95b97"]);
 P.set(cx-1,cy+5,"#ffd3ef"); P.set(cx+2,cy-5,"#ffd3ef");
 outline(P,"#2a0619");
 face(P,cx-.5,cy-2,3,3,"#2a0619",{mw:4});
 return P;
}
function makeChest(f){
 const P=new Pix(24,22), O=K_OUT;
 const body="#d9902a", bodyL="#f2b648", bodyD="#a8611a", lid="#f5c451", lidL="#ffe08a", metal="#9aa3b8", metalL="#d8deea", metalD="#5e667c";
 P.rect(2,5,20,15,O); P.rect(3,6,18,13,body);
 P.rect(1,2,22,5,O); P.rect(2,3,20,3,lid); P.rect(2,3,20,1,lidL); P.rect(2,6,20,1,bodyD);
 // 위험 표시 줄무늬
 for(let x=3;x<21;x++){ const on=((x+f)%4)<2; P.set(x,16,on?"#1a1426":"#ffd84a"); P.set(x,17,((x+1+f)%4)<2?"#1a1426":"#ffd84a"); }
 P.rect(3,7,18,1,bodyL); P.rect(3,15,18,1,bodyD); P.rect(3,18,18,1,bodyD);
 // 금속 모서리와 리벳
 for(const [mx,my] of [[1,2],[19,2],[2,15],[18,15]]){ P.rect(mx,my,4,4,O); P.rect(mx+1,my+1,2,2,metal); P.set(mx+1,my+1,metalL); }
 P.set(5,10,metalD); P.set(18,10,metalD);
 // 가운데 잠금판과 빛나는 플라스크
 P.rect(8,7,8,8,O); P.rect(9,8,6,6,"#2b2140");
 const glow=f%2?"#9dffc8":"#5ff0a0";
 P.set(11,8,"#d8f1ff"); P.set(12,8,"#d8f1ff"); P.set(11,9,"#d8f1ff"); P.set(12,9,"#d8f1ff");
 P.rect(10,10,4,1,"#d8f1ff"); P.rect(10,11,4,2,glow); P.rect(9,12,6,1,glow); P.set(10,11,"#ffffff");
 P.set(9,6,O); P.set(14,6,O);
 return P;
}

// ---------- 보스 (라운드별 디자인) ----------
// 보스 주변을 도는 장식(구슬·결정·불꽃·바위·깃털·별빛)
function bossOrb(P,x,y,kind,c,f){
 x=Math.round(x); y=Math.round(y);
 if(kind==="bubble"){ for(const [dx,dy] of [[-1,-2],[0,-2],[1,-2],[-2,-1],[2,-1],[-2,0],[2,0],[-2,1],[2,1],[-1,2],[0,2],[1,2]]) P.set(x+dx,y+dy,c[0]); P.set(x-1,y-1,c[1]); P.set(x,y-1,c[1]); P.set(x,y,c[0]); }
 else if(kind==="orb"){ P.rect(x-1,y-2,3,5,c[0]); P.rect(x-2,y-1,5,3,c[0]); P.set(x-1,y-1,c[1]); P.set(x,y-1,c[1]); P.set(x-1,y-2,K_OUT); P.set(x+1,y+2,K_OUT); }
 else if(kind==="crystal"){ for(let j=0;j<7;j++){ const w=j<3?j:6-j; for(let i=-w;i<=w;i++) P.set(x+i,y-3+j,i<0?c[1]:c[0]); } P.set(x,y-3,"#ffffff"); P.set(x-1,y-1,"#ffffff"); }
 else if(kind==="flame"){ const h=(f%2)?5:4; for(let j=0;j<h;j++){ const w=j<1?0:j<3?1:2; for(let i=-w;i<=w;i++) P.set(x+i,y-h+1+j,Math.abs(i)<1&&j>1?c[1]:c[0]); } P.set(x,y,c[1]); }
 else if(kind==="rock"){ P.rect(x-2,y-1,5,3,c[0]); P.rect(x-1,y-2,3,5,c[0]); P.set(x-1,y-2,c[1]); P.set(x,y-2,c[1]); P.set(x-2,y-1,c[1]); P.set(x+2,y+1,K_OUT); P.set(x+1,y+2,K_OUT); }
 else if(kind==="feather"){ for(let j=0;j<6;j++){ P.set(x-2+Math.round(j*.7),y+2-j,c[0]); P.set(x-1+Math.round(j*.7),y+2-j,c[1]); } P.set(x-3,y+3,c[0]); }
 else if(kind==="spark"){ const r=(f%2)?2:1; P.set(x,y,"#ffffff"); for(let k=1;k<=r;k++){ P.set(x+k,y,c[0]); P.set(x-k,y,c[0]); P.set(x,y+k,c[0]); P.set(x,y-k,c[0]); } }
}
const BOSS_CACHE={};
function bossFrames(k){
 if(BOSS_CACHE[k]) return BOSS_CACHE[k];
 const fr=[0,1,2,3].map(f=>makeBoss(k,f));
 return BOSS_CACHE[k]={n:fr.map(p=>p.canvas(3)), hit:fr.map(p=>p.canvas(3,"#ffffff")), body:13, size:56};
}
// ================= 주인공 캐릭터 (3방향 걷기) =================
const HEROES = [
 {id:"m1", name:"재경", hair:"short", female:false, glasses:true, hc:["#1e1714","#33261f","#5a4434"], skin:["#f9d3ab","#e2aa82"], shirt:["#7a5cff","#5a3fd0"], legs:["#b59a74","#8f7753"], wear:{k:"blazer", c:["#3d5196","#2c3c74","#182142"], in:["#e6f0fd","#b4cbe6"], tie:"#8a6cff"}},
 {id:"m2", name:"성근", hair:"spiky", female:false, sharp:true, hc:["#17131f","#2a2433","#4a4058"], skin:["#f3c69a","#d99f74"], shirt:["#3fb37f","#2a7d58"], legs:["#3a3f4a","#262a33"], wear:{k:"zip", c:["#2f9a6e","#227452","#124833"], in:["#f2f5fa","#cfd6e8"], pt:"#26324a"}},
 {id:"f1", name:"지연", hair:"pony",  female:true, bigEye:true, hc:["#17131f","#2a2433","#4a4058"], skin:["#fad6b4","#e5ae8a"], shirt:["#ffcf3f","#d9a400"], legs:["#3c4a80","#2a3560"], tie:"#ff7bd5", wear:{k:"cardigan", c:["#f5c84f","#d9a32e","#9a6a12"], in:["#ffffff","#dfe6f2"], pt:"#ffffff", skirt:true}},
 {id:"f2", name:"여림", hair:"wave",  female:true, bigEye:true, sharp:true, hc:["#0e0b12","#1d1824","#3a3245"], skin:["#f9d3ab","#e2aa82"], shirt:["#ff6b8a","#c8405f"], legs:["#4a4364","#332e48"], wear:{k:"blouse", c:["#f593aa","#d96f88","#a03f58"], in:["#ffffff","#f4dfe6"], pt:"#8a2f4e"}},
 {id:"f3", name:"호선", hair:"long",  female:true, glasses:true, hc:["#2a1810","#4a2a1a","#7a4a2c"], skin:["#fbdcc0","#e8b892"], shirt:["#ff8a3c","#d0661e"], legs:["#2f5a66","#1f4049"], wear:{k:"blazer", c:["#e0a566","#bf8347","#7d4d22"], in:["#ffffff","#e4e0d8"]}},
 // 사진 속 캐릭터를 도트로 옮긴 선생님 캐릭터
 {id:"sm", name:"상민", chibi:"sm", hair:"mop", lip:"#7a3b34", female:false, glasses:true, blush:true, collar:true, coat:["#cfe0ef","#b3c8dc","#8ea6bf"], hc:["#141018","#23202b","#3d3848"], skin:["#fbe3c4","#e8c29c"], shirt:["#ffffff","#e6ecf3"], legs:["#8a7a62","#685b47"], wear:{k:"vest", c:["#41569a","#2f3f74","#1b2547"], in:["#ffffff","#d3dcea","#a9b6cc"], tie:"#d0483f"}},
 // 반별 우승자 기념 캐릭터 (winner 표시가 있으면 「🏆 우승자」 탭에 나와요)
 {id:"cw", name:"채원", winner:"3학년 10반 우승", chibi:"cw", hair:"long2", uniform:true, female:true, lip:"#e58a8f", coat:["#ffffff","#e6eaf2","#b9c1d3"], hc:["#2a1712","#3e241b","#6a4232"], skin:["#fff1ea","#f1d3c6"], shirt:["#ffffff","#e6eaf2"], legs:["#5d6070","#44475a"]},
 {id:"em", name:"은미T", winner:"3학년 9반 우승 · 셀라", chibi:"em", hair:"ponyC", uniform:"casual", female:false, lip:"#c9606a", tie:"#f07c6a", coat:["#8a8550","#706b3c","#55512c"], hc:["#2a1a14","#432a1e","#6e4a36"], skin:["#fbe0cc","#ecbfa4"], shirt:["#b8bcc6","#9196a3"], legs:["#4a6a94","#344d6e"]},
 {id:"sy", name:"시윤", winner:"3학년 8반 우승", chibi:"sy", hair:"long2", uniform:"winter", kneeSocks:true, female:true, lip:"#d9707a", coat:["#2a2f45","#1e2235","#121524"], hc:["#141016","#221b24","#3d3442"], skin:["#fff1ea","#f1d3c6"], shirt:["#ffffff","#e6eaf2"], legs:["#b4b8c4","#7c8193"]},
 {id:"ej", name:"은재", winner:"3학년 5반 우승", chibi:"ej", ponyHigh:true, lip:"#d9707a", tie:"#e0475a", hc:["#1e1410","#33231b","#5a4032"], hair:"ponyC", uniform:"winter", kneeSocks:true, female:true, coat:["#2a2f45","#1e2235","#121524"], skin:["#fff1ea","#f1d3c6"], shirt:["#ffffff","#e6eaf2"], legs:["#b4b8c4","#7c8193"]},
 {id:"jh", name:"준희", winner:"3학년 6반 우승", chibi:"jh", ponyLow:true, lip:"#e08a90", tie:"#9b7be0", hc:["#141016","#241c26","#43384a"], hair:"ponyC", uniform:true, female:true, coat:["#ffffff","#e6eaf2","#b9c1d3"], skin:["#fff1ea","#f1d3c6"], shirt:["#ffffff","#e6eaf2"], legs:["#5d6070","#44475a"]},
 {id:"se", name:"세은", winner:"3학년 7반 우승", cat:true, female:true, hc:["#7cb0e2","#7cb0e2","#7cb0e2"], skin:["#fcfaf4","#dedce6"], legs:["#fcfaf4","#dedce6"], shirt:["#fcfaf4","#dedce6"]},
 {id:"sh", name:"소희", chibi:"sh", hair:"hime", female:false, lip:"#e0475a", coat:["#fbf6ea","#ece2cc","#cdbf9f"], neck:true, hc:["#120d10","#221a1e","#4a3a36"], skin:["#fde8dc","#ecc6b6"], shirt:["#fbf6ea","#ece2cc"], legs:["#3a3340","#27222c"], wear:{k:"cardigan", c:["#b39ae0","#9179c4","#5d468a"], in:["#fffaf0","#e8dfcf"], pt:"#fff3c8"}},
 {id:"nh", name:"QA", winner:"3학년 11반 우승", pix:"nh", female:true, hc:["#f7f5fc","#dcd8ea","#aaa4c4"], skin:["#fff3ee","#efd3cf"], legs:["#fbf8f8","#d6d3df"], shirt:["#3f72d8","#2b52a6"]},
];const HC={W:"#f6f8fd",w:"#cfd6e8",v:"#98a2bd",F:"#2d3350",G:"#58d2ff",g:"#e6fdff",O:"#3a2a24",o:"#1f1613",m:"#c0605a",e:"#1a1426",b:"#f2a0a0",y:"#ffcf3f",C:"#d8f1ff",c:"#5ff0a0",x:"#2fbf74",sock:"#f2f2f7"};
// 사진 캐릭터는 머리를 크게(16×15) 손으로 찍은 도트로 그려요.
const HEAD_PIX={"sm": {"down": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHLLLHHHHHHh.", "hHHHHHHLLHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHLHHHHh", "hHHHHHHSSSSSHHHh", "hHSGGGSSSSGGGSHh", "sSGSSWGGGGSSWGSs", "sSGSESGSSGSESGSs", ".SGSESGSSGSESGS.", ".SSGGGSSSSGGGSS.", ".SPPSSSSSSSSPPS.", "..sSSSMSSMSSSs..", "...sssSMMSsss..."], "dside": [".....hhhhhhhh...", "...hhHHHHHHHHh..", "..hHHHHLLLHHHHh.", ".hHHHHHHHLLHHHHh", ".hHHHHHHHHHHHHHh", "hHHHHHHHHHHHLHHh", "hHHHHHHHHSSSSSHh", "hHHHSSGGGSSSGGSh", "hHssSGSSWGGGSWG.", "hHssSGSESGSGESG.", "hHsSSGSESGSGESG.", ".hSSSSGGGSSSGGS.", ".hSSSPPSSSSSSPS.", "..sSSSSSMSSMSS..", "...sssSSSMMSs..."], "side": [".....hhhhhhh....", "...hhHHHHHHHh...", "..hHHHHLLLHHHh..", ".hHHHHHHHLLHHHh.", ".hHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHSSSSh", "hHHHHHHHSSSGGGS.", "hHHHHHssSSGSSWG.", "hHHHHHssSSGSESGS", ".hHHHHHSSSGSESG.", ".hHHHHSSSSSGGGS.", "..hHHSSSSSSSPSS.", "...sSSSSSSSSMSS.", "....sssSSSSMMs.."], "up": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLHHHHHh.", "hHHHHHHLLHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "GHHHHHHHHHHHHHHG", "sHHHHHHHHHHHHHHs", ".hHHHHHHHHHHHHh.", ".hHHHHHHHHHHHHh.", "..hHHHHHHHHHHh..", "..ssHHHHHHHHss..", "...ssssssssss..."]}, "sh": {"down": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLLHHHHh.", "hHHHHHHLLHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHhhhhhhhhhhHHh", "hHHSSSSSSSSSSHHh", "hHHSEESSSSEESHHh", "hHHSEWSSSSWESHHh", "hHHSSSSSSSSSSHHh", "hHHPPSSSSSSPPHHh", "hHHSSSSRRSSSSHHh", "hHHHsSSSSSSsHHHh", ".LHHHssssssHHHL."], "dside": [".....hhhhhhhh...", "...hhHHHHHHHHh..", "..hHHHHHLLLHHHh.", ".hHHHHHHHHLLHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHhhhhhhhhHh", "hHHHHHSSSSSSSSHh", "hHHHHSEESSSEESHh", "hHHHHSEWSSSWESHh", "hHHHHSSSSSSSSSHh", "hHHHHSPPSSSSPSHh", "hHHHHHSSSRRSSSh.", "hHHHHHHsSSSSsHh.", ".LHHHHHHssssHHL."], "side": [".....hhhhhhh....", "...hhHHHHHHHh...", "..hHHHHHLLLHHh..", ".hHHHHHHHHLLHHh.", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHhhhhhh", "hHHHHHHHHHSSSSS.", "hHHHHHHHHSSSEES.", "hHHHHHHHHSSSWES.", "hHHHHHHHHSSSSSSS", "hHHHHHHHHSSSSPS.", "hHHHHHHHHHSSSRS.", "hHHHHHHHHHHsSs..", ".LHHHHHHHHHL...."], "up": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLLHHHHh.", "hHHHHHHLLHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", ".LHHHHHHHHHHHHL."]}, "cw": {"down": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLLHHHHh.", "hHHHHHHLLHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHhHhhHHhhHhHHh", "hHHESSSSSSSSEHHh", "hHHEWESSSSEWEHHh", "hHHSEESSSSEESHHh", "hHHSSSSSSSSSSHHh", "hHHPPSSSSSSPPHHh", "hHHSSSSRRSSSSHHh", "hHHHsSSSSSSsHHHh", ".LHHHssssssHHHL."], "dside": [".....hhhhhhhh...", "...hhHHHHHHHHh..", "..hHHHHHLLLHHHh.", ".hHHHHHHHHLLHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHhHhhhHhhHh", "hHHHHESSSSSSSEHh", "hHHHHEWESSSWEEHh", "hHHHHSEESSSEESHh", "hHHHHSSSSSSSSSHh", "hHHHHSPPSSSSPSHh", "hHHHHHSSSRRSSSh.", "hHHHHHHsSSSSsHh.", ".LHHHHHHssssHHL."], "side": [".....hhhhhhh....", "...hhHHHHHHHh...", "..hHHHHHLLLHHh..", ".hHHHHHHHHLLHHh.", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHhhhhhh", "hHHHHHHHHHSESSS.", "hHHHHHHHHSSEWES.", "hHHHHHHHHSSSEES.", "hHHHHHHHHSSSSSSS", "hHHHHHHHHSSSSPS.", "hHHHHHHHHHSSSRS.", "hHHHHHHHHHHsSs..", ".LHHHHHHHHHL...."], "up": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLLHHHHh.", "hHHHHHHLLHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", ".LHHHHHHHHHHHHL."]}, "sy": {"down": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLLHHHHh.", "hHHHHHHLLHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHhhhhhhhhhhHHh", "hHHESSSSSSSSEHHh", "hHHEWESSSSEWEHHh", "hHHSEESSSSEESHHh", "hHHSSSSSSSSSSHHh", "hHHSSSSSSSSSSHHh", "hHHSSSSRRSSSSHHh", "hHHHsSSSSSSsHHHh", ".LHHHssssssHHHL."], "dside": [".....hhhhhhhh...", "...hhHHHHHHHHh..", "..hHHHHHLLLHHHh.", ".hHHHHHHHHLLHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHhhhhhhhhHh", "hHHHHESSSSSSSEHh", "hHHHHEWESSSWEEHh", "hHHHHSEESSSEESHh", "hHHHHSSSSSSSSSHh", "hHHHHSSSSSSSSSHh", "hHHHHHSSSRRSSSh.", "hHHHHHHsSSSSsHh.", ".LHHHHHHssssHHL."], "side": [".....hhhhhhh....", "...hhHHHHHHHh...", "..hHHHHHLLLHHh..", ".hHHHHHHHHLLHHh.", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHhhhhhh", "hHHHHHHHHHSESSS.", "hHHHHHHHHSSEWES.", "hHHHHHHHHSSSEES.", "hHHHHHHHHSSSSSSS", "hHHHHHHHHSSSSSS.", "hHHHHHHHHHSSSRS.", "hHHHHHHHHHHsSs..", ".LHHHHHHHHHL...."], "up": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLLHHHHh.", "hHHHHHHLLHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", ".LHHHHHHHHHHHHL."]}, "em": {"down": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLLHHHHh.", "hHHHHHHLLHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHhhhhhhhHHHHHh", "hHSSSSSSSSShHHHh", "hHSSSESSSSESSHHh", "hSSSESESSESESSHh", "hSPPSSSSSSSSPPSh", "hSSSSSMSSMSSSSSh", ".hSSSSSMMSSSSSh.", "..sSSSSSSSSSSs..", "...ssssssssss..."], "dside": [".....hhhhhhhh...", "...hhHHHHHHHHh..", "..hHHHHHLLLHHHh.", ".hHHHHHHHHLLHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHhhhhhhHHHHh", "hHHHSSSSSSSShHHh", "hHHSSSESSSSESHHh", "hHHSSESESSESESHh", "hHHSPPSSSSSSPPSh", "hHHSSSSMSSMSSSSh", ".hHSSSSSMMSSSSh.", "..hHsSSSSSSSSs..", "...LsssssssssL.."], "side": [".....hhhhhhh....", "...hhHHHHHHHh...", "..hHHHHHLLLHHh..", ".hHHHHHHHHLLHHh.", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHhhhhhh", "hHHHHHHHHSSSSSS.", "hHHHHHHHSSSSESS.", "hHHHHHHSSSSESES.", "hHHHHHHSSSSSPPSS", "hHHHHHHSSSSSSMS.", ".hHHHHHSSSSSSS..", "..hHHHsSSSSSs...", "...LLLsssss....."], "up": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLLHHHHh.", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", ".hHHHHHHHHHHHHh.", "..hHHHHHHHHHHh..", "...ssssssssss..."]}, "ej": {"down": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLLHHHHh.", "hHHHHHHLLHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHhhhHHHh", "hHHhhhhhhSSSHHHh", "hHSGGGSSSSGGGSHh", "hSGECCGSSGCCEGSh", "hSGCEEGGGGEECGSh", "hSGCCCGSSGCCCGSh", "hSSGGGSSSSGGGSSh", "hPPSSSSSSSSSSPPh", ".hSSSSSRRSSSSSh.", "..ssssssssssss.."], "dside": [".....hhhhhhhh...", "...hhHHHHHHHHh..", "..hHHHHHLLLHHHh.", ".hHHHHHHHHLLHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHhhhHHh", "hHHHHhhhhhSSSHHh", "hHHHHGGSSSGGGSHh", "hHHHGECGSGCCEGSh", "hHHHGEEGGGEECGSh", "hHHHGCCGSGCCCGSh", "hHHHSGGSSSGGGSSh", "hHHHSPSSSSSSPPSh", ".hHHSSSSSRRSSSh.", "..hHsssssssss..."], "side": [".....hhhhhhh....", "...hhHHHHHHHh...", "..hHHHHHLLLHHh..", ".hHHHHHHHHLLHHh.", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHhhhhhh", "hHHHHHHHHSSGGGS.", "hHHHHHHHHSGECCG.", "hHHHHHHGGGGCEEG.", "hHHHHHHSSSGCCCGS", "hHHHHHHSSSSGGGS.", "hHHHHHHSSSSSSPS.", "hHHHHHHHSSSSSRS.", ".hHHHHHHssssss.."], "up": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLLHHHHh.", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", ".hHHHHHHHHHHHHh.", "..hHHHHHHHHHHh..", "...ssssssssss..."]}, "jh": {"down": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLLHHHHh.", "hHHHHHHLLHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHhhhhhhhhhhHHh", "hHSGGGSSSSGGGSHh", "hHGCCCGSSGCCCGHh", "hHGCEEGGGGEECGHh", "hHGECCGSSGCCEGHh", "hHSGGGSSSSGGGSHh", "hHPSSSSSSSSSSPHh", ".hHSSSSRRSSSSHh.", "..ssssssssssss.."], "dside": [".....hhhhhhhh...", "...hhHHHHHHHHh..", "..hHHHHHLLLHHHh.", ".hHHHHHHHHLLHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHhhhhhhhhhHh", "hHHHHGGSSSGGGSHh", "hHHHGCCGSGCCCGHh", "hHHHGEEGGGEECGHh", "hHHHGECGSGCCEGHh", "hHHHSGGSSSGGGSHh", "hHHHSPSSSSSSPPHh", ".hHHSSSSSRRSSSh.", "..hHsssssssss..."], "side": [".....hhhhhhh....", "...hhHHHHHHHh...", "..hHHHHHLLLHHh..", ".hHHHHHHHHLLHHh.", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHhhhhhh", "hHHHHHHHHSSGGGS.", "hHHHHHHHHSGCCCG.", "hHHHHHHGGGGCEEG.", "hHHHHHHSHHGECCGS", "hHHHHHHSHHSGGGS.", "hHHHHHHSHHSSSPS.", "hHHHHHHHHHSSSRS.", ".hHHHHHHssssss.."], "up": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLLHHHHh.", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", ".hHHHHHHHHHHHHh.", "..hHHHHHHHHHHh..", "...ssssssssss..."]}};
function stampHead(P, H, dir, y0, st){
 const v = dir==="uside" ? "up" : dir; const rows = HEAD_PIX[H.chibi][v]; if(!rows) return;
 const hc=H.hc, S=H.skin;
 const pal={h:hc[0],H:hc[1],L:hc[2],S:S[0],s:S[1],E:"#1a1426",W:"#ffffff",G:"#1b1620",P:"#f59aa8",M:"#7a3b34",R:H.lip||"#e0475a",C:"#e8f1f8"};
 const x0 = dir==="dside"?5:(dir==="uside"?5:4);
 rows.forEach((r,y)=>{ for(let x=0;x<16;x++){ let c=r[x]; if(c===".") continue;
  if(st.blink && (c==="E"||c==="W") && (v==="down"||v==="dside"||v==="side")){ const below=rows[y+1]&&rows[y+1][x]; c = (below==="E"||below==="W") ? "S" : "E"; }
  P.set(x0+x, y0+y, pal[c]); } });
}
// 우승자 세은: 큰 얼굴 + 작은 몸, 귀 끝이 파란 고양이 (24×28 도트, 미리 그린 프레임)
const CAT_PIX={"down": [["....oo............oo....", "...oaao..........oaao...", "...oaaaoo......ooaaao...", "..oaapaaaooooooaaapaao..", "..oappppwwwwwwwwppppao..", "..oappppwwwwwwwwppppao..", "..oapwwwwwwwwwwwwwwpao..", "..owwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwweewwwwwweewwwwwo.", ".owwwwweewwwwwweewwwwwo.", ".owwwbbwwwmwwmwwwbbwwwo.", "..owwwwwwwwmmwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwo..", "...oowwwwwwwwwwwwwwoo...", ".....owwwwwwwwwwwwo.....", ".....ooooowwwwooooo.....", ".....owwwoooooowwwo.....", ".....owwowwwwwwowwoo....", "....owwwowwwwwgowwwoo...", "....owwwowwwwggowwwoo...", ".....ooowwwwwwwwoooo....", ".......ovvvvvvvvooo.....", ".......oooovvoooo.......", ".......ovvvoovvvo.......", "........ovoooovo........", ".........o....o........."], ["....oo............oo....", "...oaao..........oaao...", "...oaaaoo......ooaaao...", "..oaapaaaooooooaaapaao..", "..oappppwwwwwwwwppppao..", "..oappppwwwwwwwwppppao..", "..oapwwwwwwwwwwwwwwpao..", "..owwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwweewwwwwweewwwwwo.", ".owwwwweewwwwwweewwwwwo.", ".owwwbbwwwmwwmwwwbbwwwo.", "..owwwwwwwwmmwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwo..", "...oowwwwwwwwwwwwwwoo...", ".....owwwwwwwwwwwwo.....", ".....ooooowwwwooooo.....", ".....owwwoooooowwwo.....", ".....owwowwwwwwowwoo....", "....owwwowwwwwgowwogo...", ".....owowwwwwggowwwoo...", "......owwwwwwwwowwoo....", ".......ovvvvvvvvooo.....", ".......oooovvoooo.......", "........ovooovvvo.......", ".........o..oovo........", "..............o........."], ["....oo............oo....", "...oaao..........oaao...", "...oaaaoo......ooaaao...", "..oaapaaaooooooaaapaao..", "..oappppwwwwwwwwppppao..", "..oappppwwwwwwwwppppao..", "..oapwwwwwwwwwwwwwwpao..", "..owwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwweewwwwwweewwwwwo.", ".owwwwweewwwwwweewwwwwo.", ".owwwbbwwwmwwmwwwbbwwwo.", "..owwwwwwwwmmwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwo..", "...oowwwwwwwwwwwwwwoo...", ".....owwwwwwwwwwwwo.....", ".....ooooowwwwooooo.....", ".....owwwoooooowwwo.....", ".....owwowwwwwwowwoo....", "....owwwowwwwwgowwwoo...", "....owwwowwwwggowwwoo...", ".....ooowwwwwwwwoooo....", ".......ovvvvvvvvooo.....", ".......oooovvoooo.......", ".......ovvvoovvvo.......", "........ovoooovo........", ".........o....o........."], ["....oo............oo....", "...oaao..........oaao...", "...oaaaoo......ooaaao...", "..oaapaaaooooooaaapaao..", "..oappppwwwwwwwwppppao..", "..oappppwwwwwwwwppppao..", "..oapwwwwwwwwwwwwwwpao..", "..owwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwweewwwwwweewwwwwo.", ".owwwwweewwwwwweewwwwwo.", ".owwwbbwwwmwwmwwwbbwwwo.", "..owwwwwwwwmmwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwo..", "...oowwwwwwwwwwwwwwoo...", ".....owwwwwwwwwwwwo.....", ".....ooooowwwwooooo.....", ".....owwwoooooowwwo.....", ".....owwowwwwwwowwoo....", ".....owwowwwwwgowwwoo...", "....owwwowwwwgggowogo...", ".....owwowwwwwwwwowo....", "......oovvvvvvvvooo.....", ".......oooovvoooo.......", ".......ovvvooovo........", "........ovoo..o.........", ".........o.............."]], "dside": [["......oo..........oo....", ".....oaao.......ooaao...", ".....oaaao.....oaaaao...", ".....oapaaoooooaappao...", "....oaappwwwwwwwpppaao..", "....oapppwwwwwwwppppao..", "...owwwwwwwwwwwwwwwwao..", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwweewwwwweewwwwo.", ".owwwwwwweewwwwweewwwwo.", ".owwwwwbbwwwmwwmwwbbwwo.", "..owwwwwwwwwwmmwwwwwwo..", "...owwwwwwwwwwwwwwwwwo..", "....owwwwwwwwwwwwwwwo...", ".....oowwwwwwwwwwwoo....", "......oooowwwwwoooo.....", "......owwwoooooowwo.....", "....ooowwowwwwwowwo.....", "...oggowwowwwwwowwwo....", "...owwowwowwwwgowwwo....", "....oowoowwwwwwwooo.....", "......o.ovvvvvvvo.......", ".......ovooovvoovo......", ".......ovvvvoovvvo......", "........oovo.ovvo.......", "..........o...oo........"], ["......oo..........oo....", ".....oaao.......ooaao...", ".....oaaao.....oaaaao...", ".....oapaaoooooaappao...", "....oaappwwwwwwwpppaao..", "....oapppwwwwwwwppppao..", "...owwwwwwwwwwwwwwwwao..", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwweewwwwweewwwwo.", ".owwwwwwweewwwwweewwwwo.", ".owwwwwbbwwwmwwmwwbbwwo.", "..owwwwwwwwwwmmwwwwwwo..", "...owwwwwwwwwwwwwwwwwo..", "....owwwwwwwwwwwwwwwo...", ".....oowwwwwwwwwwwoo....", "......oooowwwwwoooo.....", "......owwwoooooowwo.....", "....ooowwwowwwwowwo.....", "...oggowwowwwwwowwo.....", "...owwwowowwwwgowwo.....", "....oowoowwwwwwowwo.....", "......o.ovvvvvvvoo......", "........oooovvooo.......", ".........ovvoovvo.......", "..........oooovo........", "..............o........."], ["......oo..........oo....", ".....oaao.......ooaao...", ".....oaaao.....oaaaao...", ".....oapaaoooooaappao...", "....oaappwwwwwwwpppaao..", "....oapppwwwwwwwppppao..", "...owwwwwwwwwwwwwwwwao..", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwweewwwwweewwwwo.", ".owwwwwwweewwwwweewwwwo.", ".owwwwwbbwwwmwwmwwbbwwo.", "..owwwwwwwwwwmmwwwwwwo..", "...owwwwwwwwwwwwwwwwwo..", "....owwwwwwwwwwwwwwwo...", ".....oowwwwwwwwwwwoo....", "......oooowwwwwoooo.....", "......owwwoooooowwo.....", "....ooowwowwwwwowwo.....", "...oggowwowwwwwowwwo....", "...owwowwowwwwgowwwo....", "....oowoowwwwwwwooo.....", "......o.ovvvvvvvo.......", ".......ovooovvoovo......", ".......ovvvvoovvvo......", "........oovo.ovvo.......", "..........o...oo........"], ["......oo..........oo....", ".....oaao.......ooaao...", ".....oaaao.....oaaaao...", ".....oapaaoooooaappao...", "....oaappwwwwwwwpppaao..", "....oapppwwwwwwwppppao..", "...owwwwwwwwwwwwwwwwao..", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwweewwwwweewwwwo.", ".owwwwwwweewwwwweewwwwo.", ".owwwwwbbwwwmwwmwwbbwwo.", "..owwwwwwwwwwmmwwwwwwo..", "...owwwwwwwwwwwwwwwwwo..", "....owwwwwwwwwwwwwwwo...", ".....oowwwwwwwwwwwoo....", "......oooowwwwwoooo.....", "......owwwoooooowwo.....", "....ooowwowwwwwowwwo....", "...ogowwwowwwwwowwwo....", "...owowwwowwwwggowo.....", "....oowwowwwwwwwwo......", "......ooovvvvvvvovo.....", ".......ovooovvoovvo.....", ".......ovvvvooovoo......", "........ovvo...o........", ".........oo............."]], "side": [["........o......o........", ".......oao....oao.......", "......oaaao..oaao.......", "......oaaaaooaaaao......", "......oawwwwwwwwao......", ".....owwwwwwwwwwwwo.....", "....owwwwwwwwwwwwwwo....", "...owwwwwwwwwwwwwwwwo...", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwweewwwwo.", ".owwwwwwwwwwwwwweewwwwo.", "..owwwwwwwwwwwwwwwbbwm..", "..owwwwwwwwwwwwwwwwwmo..", "...owwwwwwwwwwwwwwwwo...", "....owwwwwwwwwwwwwwo....", ".....oowwwwwwwwwwoo.....", "......oooowwwwooo.......", "...oooowwwooooowwo......", "..oggowwggowwwowwo......", "..ogwowwggowwwowwo......", "..owwowwwwowwwowwo......", "...oooowwwwooowwo.......", ".......ovvvvvvvo........", ".......ooovvvoovo.......", ".......ovvooovvvo.......", "........ovvoovoo........", ".........oo..o.........."], ["........o......o........", ".......oao....oao.......", "......oaaao..oaao.......", "......oaaaaooaaaao......", "......oawwwwwwwwao......", ".....owwwwwwwwwwwwo.....", "....owwwwwwwwwwwwwwo....", "...owwwwwwwwwwwwwwwwo...", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwweewwwwo.", ".owwwwwwwwwwwwwweewwwwo.", "..owwwwwwwwwwwwwwwbbwm..", "..owwwwwwwwwwwwwwwwwmo..", "...owwwwwwwwwwwwwwwwo...", "....owwwwwwwwwwwwwwo....", ".....oowwwwwwwwwwoo.....", "......oooowwwwooo.......", "...oooowwwooooowwo......", "..oggowwgggowwwowo......", "..ogwowwgggowwwowo......", "..owwowwwwwwowwowo......", "...oooowwwwwwoowo.......", ".......ovvvvvvvo........", "........oovvvooo........", "........ovooovvo........", ".........ovvvoo.........", "..........ooo..........."], ["........o......o........", ".......oao....oao.......", "......oaaao..oaao.......", "......oaaaaooaaaao......", "......oawwwwwwwwao......", ".....owwwwwwwwwwwwo.....", "....owwwwwwwwwwwwwwo....", "...owwwwwwwwwwwwwwwwo...", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwweewwwwo.", ".owwwwwwwwwwwwwweewwwwo.", "..owwwwwwwwwwwwwwwbbwm..", "..owwwwwwwwwwwwwwwwwmo..", "...owwwwwwwwwwwwwwwwo...", "....owwwwwwwwwwwwwwo....", ".....oowwwwwwwwwwoo.....", "......oooowwwwooo.......", "...oooowwwooooowwo......", "..oggowwggowwwowwo......", "..ogwowwggowwwowwo......", "..owwowwwwowwwowwo......", "...oooowwwwooowwo.......", ".......ovvvvvvvo........", ".......ooovvvoovo.......", ".......ovvooovvvo.......", "........ovvoovoo........", ".........oo..o.........."], ["........o......o........", ".......oao....oao.......", "......oaaao..oaao.......", "......oaaaaooaaaao......", "......oawwwwwwwwao......", ".....owwwwwwwwwwwwo.....", "....owwwwwwwwwwwwwwo....", "...owwwwwwwwwwwwwwwwo...", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwweewwwwo.", ".owwwwwwwwwwwwwweewwwwo.", "..owwwwwwwwwwwwwwwbbwm..", "..owwwwwwwwwwwwwwwwwmo..", "...owwwwwwwwwwwwwwwwo...", "....owwwwwwwwwwwwwwo....", ".....oowwwwwwwwwwoo.....", "......oooowwwwooo.......", "...oooowwwooooowwo......", "..oggowwgowwwowwwo......", "..ogwowwgowwwowwwo......", "..owwowwwowwowwwwo......", "...oooowwwoowwwwo.......", ".......ovvvvvvvoo.......", "......ovoovvvoovvo......", "......ovvvooovvvvo......", ".......ovvo..ovoo.......", "........oo....o........."]], "uside": [["......oo..........oo....", ".....oaao.......ooaao...", ".....oaaao.....oaaaao...", ".....oaaaaoooooaaaaao...", "....oaaawwwwwwwwaaaaao..", "....oawwwwwwwwwwwwwaao..", "...owwwwwwwwwwwwwwwwao..", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", "..owwwwwwwwwwwwwwwwwwo..", "...owwwwwwwwwwwwwwwwwo..", "....owwwwwwwwwwwwwwwo...", ".....oowwwwwwwwwwwoo....", "......oooowwwwwoooo.....", "......owwoooooowwwo.....", "......owwoggwwowwwo.....", ".....owwwoggwwwowwo.....", ".....owwwowwwwwowwo.....", "......ooowwwwwwwoo......", "........ovvvvvvvo.......", ".......ovoovvooovo......", ".......ovvvoovvvvo......", "........oovo.ovvo.......", "..........o...oo........"], ["......oo..........oo....", ".....oaao.......ooaao...", ".....oaaao.....oaaaao...", ".....oaaaaoooooaaaaao...", "....oaaawwwwwwwwaaaaao..", "....oawwwwwwwwwwwwwaao..", "...owwwwwwwwwwwwwwwwao..", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", "..owwwwwwwwwwwwwwwwwwo..", "...owwwwwwwwwwwwwwwwwo..", "....owwwwwwwwwwwwwwwo...", ".....oowwwwwwwwwwwoo....", "......oooowwwwwoooo.....", "......owwoooooowwwo.....", "......owwoggwwowwwo.....", ".....owwwoggwwwowwo.....", ".....owwwowwwwwowwo.....", "......owwowwwwwwoo......", ".......oovvvvvvvo.......", "........ooovvoooo.......", ".........ovoovvvo.......", "..........oooovo........", "..............o........."], ["......oo..........oo....", ".....oaao.......ooaao...", ".....oaaao.....oaaaao...", ".....oaaaaoooooaaaaao...", "....oaaawwwwwwwwaaaaao..", "....oawwwwwwwwwwwwwaao..", "...owwwwwwwwwwwwwwwwao..", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", "..owwwwwwwwwwwwwwwwwwo..", "...owwwwwwwwwwwwwwwwwo..", "....owwwwwwwwwwwwwwwo...", ".....oowwwwwwwwwwwoo....", "......oooowwwwwoooo.....", "......owwoooooowwwo.....", "......owwoggwwowwwo.....", ".....owwwoggwwwowwo.....", ".....owwwowwwwwowwo.....", "......ooowwwwwwwoo......", "........ovvvvvvvo.......", ".......ovoovvooovo......", ".......ovvvoovvvvo......", "........oovo.ovvo.......", "..........o...oo........"], ["......oo..........oo....", ".....oaao.......ooaao...", ".....oaaao.....oaaaao...", ".....oaaaaoooooaaaaao...", "....oaaawwwwwwwwaaaaao..", "....oawwwwwwwwwwwwwaao..", "...owwwwwwwwwwwwwwwwao..", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", "..owwwwwwwwwwwwwwwwwwo..", "...owwwwwwwwwwwwwwwwwo..", "....owwwwwwwwwwwwwwwo...", ".....oowwwwwwwwwwwoo....", "......oooowwwwwoooo.....", "......owwoooooowwwo.....", ".....owwwoggwwowwwo.....", ".....owwwoggwwwowwo.....", "......owowwwwwwowwo.....", ".......owwwwwwwowwo.....", "........ovvvvvvvooo.....", ".......ovoovvooovvo.....", ".......ovvvoo.ovoo......", "........ovvo...o........", ".........oo............."]], "up": [["....oo............oo....", "...oaao..........oaao...", "...oaaaoo......ooaaao...", "..oaaaaaaooooooaaaaaao..", "..oaaaaawwwwwwwwaaaaao..", "..oaawwwwwwwwwwwwwwaao..", "..oawwwwwwwwwwwwwwwwao..", "..owwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwo..", "...oowwwwwwwwwwwwwwoo...", ".....owwwwwwwwwwwwo.....", ".....ooooowwwwooooo.....", ".....owwwoooooowwwo.....", ".....owwogggwwwowwo.....", "....owwwogggwwwowwwo....", "....owwwowwwwwwowwwo....", ".....ooowwwwwwwwooo.....", ".......ovvvvvvvvo.......", ".......oooovvoooo.......", ".......ovvvoovvvo.......", "........ovoooovo........", ".........o....o........."], ["....oo............oo....", "...oaao..........oaao...", "...oaaaoo......ooaaao...", "..oaaaaaaooooooaaaaaao..", "..oaaaaawwwwwwwwaaaaao..", "..oaawwwwwwwwwwwwwwaao..", "..oawwwwwwwwwwwwwwwwao..", "..owwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwo..", "...oowwwwwwwwwwwwwwoo...", ".....owwwwwwwwwwwwo.....", ".....ooooowwwwooooo.....", ".....owwwoooooowwwo.....", ".....owwogggwwwowwo.....", "....owwwogggwwwowwo.....", ".....owowwwwwwwowwwo....", "......owwwwwwwwowwo.....", ".......ovvvvvvvvoo......", ".......oooovvoooo.......", "........ovooovvvo.......", ".........o..oovo........", "..............o........."], ["....oo............oo....", "...oaao..........oaao...", "...oaaaoo......ooaaao...", "..oaaaaaaooooooaaaaaao..", "..oaaaaawwwwwwwwaaaaao..", "..oaawwwwwwwwwwwwwwaao..", "..oawwwwwwwwwwwwwwwwao..", "..owwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwo..", "...oowwwwwwwwwwwwwwoo...", ".....owwwwwwwwwwwwo.....", ".....ooooowwwwooooo.....", ".....owwwoooooowwwo.....", ".....owwogggwwwowwo.....", "....owwwogggwwwowwwo....", "....owwwowwwwwwowwwo....", ".....ooowwwwwwwwooo.....", ".......ovvvvvvvvo.......", ".......oooovvoooo.......", ".......ovvvoovvvo.......", "........ovoooovo........", ".........o....o........."], ["....oo............oo....", "...oaao..........oaao...", "...oaaaoo......ooaaao...", "..oaaaaaaooooooaaaaaao..", "..oaaaaawwwwwwwwaaaaao..", "..oaawwwwwwwwwwwwwwaao..", "..oawwwwwwwwwwwwwwwwao..", "..owwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwo..", "...oowwwwwwwwwwwwwwoo...", ".....owwwwwwwwwwwwo.....", ".....ooooowwwwooooo.....", ".....owwwoooooowwwo.....", ".....owwogggwwwowwo.....", ".....owwogggwwwowwwo....", "....owwwowwwwwwwowo.....", ".....owwowwwwwwwwo......", "......oovvvvvvvvo.......", ".......oooovvoooo.......", ".......ovvvooovo........", "........ovoo..o.........", ".........o.............."]], "dsideL": [["....oo..........oo......", "...oaaoo.......oaao.....", "...oaaaao.....oaaao.....", "...oappaaoooooaapao.....", "..oaapppwwwwwwwppaao....", "..oappppwwwwwwwpppao....", "..oawwwwwwwwwwwwwwwwo...", "..owwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwweewwwwweewwwwwwwo.", ".owwwweewwwwweewwwwwwwo.", ".owwbbwwmwwmwwwbbwwwwwo.", "..owwwwwwmmwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwo...", "...owwwwwwwwwwwwwwwo....", "....oowwwwwwwwwwwoo.....", ".....oooowwwwwoooo......", ".....owwoooooowwwo......", ".....owwowwwwwowwooo....", "....owwwowwwwwowwoggo...", "....owwwogwwwwowwowwo...", ".....ooowwwwwwwoowoo....", ".......ovvvvvvvo.o......", "......ovoovvooovo.......", "......ovvvoovvvvo.......", ".......ovvo.ovoo........", "........oo...o.........."], ["....oo..........oo......", "...oaaoo.......oaao.....", "...oaaaao.....oaaao.....", "...oappaaoooooaapao.....", "..oaapppwwwwwwwppaao....", "..oappppwwwwwwwpppao....", "..oawwwwwwwwwwwwwwwwo...", "..owwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwweewwwwweewwwwwwwo.", ".owwwweewwwwweewwwwwwwo.", ".owwbbwwmwwmwwwbbwwwwwo.", "..owwwwwwmmwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwo...", "...owwwwwwwwwwwwwwwo....", "....oowwwwwwwwwwwoo.....", ".....oooowwwwwoooo......", ".....owwoooooowwwo......", ".....owwowwwwowwwooo....", ".....owwowwwwwowwoggo...", ".....owwogwwwwowowwwo...", ".....owwowwwwwwoowoo....", "......oovvvvvvvo.o......", ".......ooovvoooo........", ".......ovvoovvo.........", "........ovoooo..........", ".........o.............."], ["....oo..........oo......", "...oaaoo.......oaao.....", "...oaaaao.....oaaao.....", "...oappaaoooooaapao.....", "..oaapppwwwwwwwppaao....", "..oappppwwwwwwwpppao....", "..oawwwwwwwwwwwwwwwwo...", "..owwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwweewwwwweewwwwwwwo.", ".owwwweewwwwweewwwwwwwo.", ".owwbbwwmwwmwwwbbwwwwwo.", "..owwwwwwmmwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwo...", "...owwwwwwwwwwwwwwwo....", "....oowwwwwwwwwwwoo.....", ".....oooowwwwwoooo......", ".....owwoooooowwwo......", ".....owwowwwwwowwooo....", "....owwwowwwwwowwoggo...", "....owwwogwwwwowwowwo...", ".....ooowwwwwwwoowoo....", ".......ovvvvvvvo.o......", "......ovoovvooovo.......", "......ovvvoovvvvo.......", ".......ovvo.ovoo........", "........oo...o.........."], ["....oo..........oo......", "...oaaoo.......oaao.....", "...oaaaao.....oaaao.....", "...oappaaoooooaapao.....", "..oaapppwwwwwwwppaao....", "..oappppwwwwwwwpppao....", "..oawwwwwwwwwwwwwwwwo...", "..owwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwweewwwwweewwwwwwwo.", ".owwwweewwwwweewwwwwwwo.", ".owwbbwwmwwmwwwbbwwwwwo.", "..owwwwwwmmwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwo...", "...owwwwwwwwwwwwwwwo....", "....oowwwwwwwwwwwoo.....", ".....oooowwwwwoooo......", ".....owwoooooowwwo......", "....owwwowwwwwowwooo....", "....owwwowwwwwowwwogo...", ".....owoggwwwwowwwowo...", "......owwwwwwwwowwoo....", ".....ovovvvvvvvooo......", ".....ovvoovvooovo.......", "......oovooovvvvo.......", "........o...ovvo........", ".............oo........."]], "sideL": [["........o......o........", ".......oao....oao.......", ".......oaao..oaaao......", "......oaaaaooaaaao......", "......oawwwwwwwwao......", ".....owwwwwwwwwwwwo.....", "....owwwwwwwwwwwwwwo....", "...owwwwwwwwwwwwwwwwo...", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwo..", ".owwwweewwwwwwwwwwwwwwo.", ".owwwweewwwwwwwwwwwwwwo.", "..mwbbwwwwwwwwwwwwwwwo..", "..omwwwwwwwwwwwwwwwwwo..", "...owwwwwwwwwwwwwwwwo...", "....owwwwwwwwwwwwwwo....", ".....oowwwwwwwwwwoo.....", ".......ooowwwwoooo......", "......owwooooowwwoooo...", "......owwowwwoggwwoggo..", "......owwowwwoggwwowgo..", "......owwowwwowwwwowwo..", ".......owwooowwwwoooo...", "........ovvvvvvvo.......", ".......ovoovvvooo.......", ".......ovvvooovvo.......", "........oovoovvo........", "..........o..oo........."], ["........o......o........", ".......oao....oao.......", ".......oaao..oaaao......", "......oaaaaooaaaao......", "......oawwwwwwwwao......", ".....owwwwwwwwwwwwo.....", "....owwwwwwwwwwwwwwo....", "...owwwwwwwwwwwwwwwwo...", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwo..", ".owwwweewwwwwwwwwwwwwwo.", ".owwwweewwwwwwwwwwwwwwo.", "..mwbbwwwwwwwwwwwwwwwo..", "..omwwwwwwwwwwwwwwwwwo..", "...owwwwwwwwwwwwwwwwo...", "....owwwwwwwwwwwwwwo....", ".....oowwwwwwwwwwoo.....", ".......ooowwwwoooo......", "......owwooooowwwoooo...", "......owowwwogggwwoggo..", "......owowwwogggwwowgo..", "......owowwowwwwwwowwo..", ".......owoowwwwwwoooo...", "........ovvvvvvvo.......", "........ooovvvoo........", "........ovvooovo........", ".........oovvvo.........", "...........ooo.........."], ["........o......o........", ".......oao....oao.......", ".......oaao..oaaao......", "......oaaaaooaaaao......", "......oawwwwwwwwao......", ".....owwwwwwwwwwwwo.....", "....owwwwwwwwwwwwwwo....", "...owwwwwwwwwwwwwwwwo...", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwo..", ".owwwweewwwwwwwwwwwwwwo.", ".owwwweewwwwwwwwwwwwwwo.", "..mwbbwwwwwwwwwwwwwwwo..", "..omwwwwwwwwwwwwwwwwwo..", "...owwwwwwwwwwwwwwwwo...", "....owwwwwwwwwwwwwwo....", ".....oowwwwwwwwwwoo.....", ".......ooowwwwoooo......", "......owwooooowwwoooo...", "......owwowwwoggwwoggo..", "......owwowwwoggwwowgo..", "......owwowwwowwwwowwo..", ".......owwooowwwwoooo...", "........ovvvvvvvo.......", ".......ovoovvvooo.......", ".......ovvvooovvo.......", "........oovoovvo........", "..........o..oo........."], ["........o......o........", ".......oao....oao.......", ".......oaao..oaaao......", "......oaaaaooaaaao......", "......oawwwwwwwwao......", ".....owwwwwwwwwwwwo.....", "....owwwwwwwwwwwwwwo....", "...owwwwwwwwwwwwwwwwo...", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwwo..", ".owwwweewwwwwwwwwwwwwwo.", ".owwwweewwwwwwwwwwwwwwo.", "..mwbbwwwwwwwwwwwwwwwo..", "..omwwwwwwwwwwwwwwwwwo..", "...owwwwwwwwwwwwwwwwo...", "....owwwwwwwwwwwwwwo....", ".....oowwwwwwwwwwoo.....", ".......ooowwwwoooo......", "......owwooooowwwoooo...", "......owwwowwwogwwoggo..", "......owwwowwwogwwowgo..", "......owwwwowwowwwowwo..", ".......owwwwoowwwoooo...", ".......oovvvvvvvo.......", "......ovvoovvvoovo......", "......ovvvvooovvvo......", ".......oovo..ovvo.......", ".........o....oo........"]], "usideL": [["....oo..........oo......", "...oaaoo.......oaao.....", "...oaaaao.....oaaao.....", "...oaaaaaoooooaaaao.....", "..oaaaaawwwwwwwwaaao....", "..oaawwwwwwwwwwwwwao....", "..oawwwwwwwwwwwwwwwwo...", "..owwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwo...", "...owwwwwwwwwwwwwwwo....", "....oowwwwwwwwwwwoo.....", ".....oooowwwwwoooo......", ".....owwwoooooowwo......", ".....owwwowwggowwo......", ".....owwowwwggowwwo.....", ".....owwowwwwwowwwo.....", "......oowwwwwwwooo......", ".......ovvvvvvvo........", "......ovooovvoovo.......", "......ovvvvoovvvo.......", ".......ovvo.ovoo........", "........oo...o.........."], ["....oo..........oo......", "...oaaoo.......oaao.....", "...oaaaao.....oaaao.....", "...oaaaaaoooooaaaao.....", "..oaaaaawwwwwwwwaaao....", "..oaawwwwwwwwwwwwwao....", "..oawwwwwwwwwwwwwwwwo...", "..owwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwo...", "...owwwwwwwwwwwwwwwo....", "....oowwwwwwwwwwwoo.....", ".....oooowwwwwoooo......", ".....owwwoooooowwo......", ".....owwwowwggowwo......", ".....owwowwwggowwwo.....", ".....owwowwwwwowwwo.....", "......oowwwwwwowwo......", ".......ovvvvvvvoo.......", ".......oooovvooo........", ".......ovvvoovo.........", "........ovoooo..........", ".........o.............."], ["....oo..........oo......", "...oaaoo.......oaao.....", "...oaaaao.....oaaao.....", "...oaaaaaoooooaaaao.....", "..oaaaaawwwwwwwwaaao....", "..oaawwwwwwwwwwwwwao....", "..oawwwwwwwwwwwwwwwwo...", "..owwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwo...", "...owwwwwwwwwwwwwwwo....", "....oowwwwwwwwwwwoo.....", ".....oooowwwwwoooo......", ".....owwwoooooowwo......", ".....owwwowwggowwo......", ".....owwowwwggowwwo.....", ".....owwowwwwwowwwo.....", "......oowwwwwwwooo......", ".......ovvvvvvvo........", "......ovooovvoovo.......", "......ovvvvoovvvo.......", ".......ovvo.ovoo........", "........oo...o.........."], ["....oo..........oo......", "...oaaoo.......oaao.....", "...oaaaao.....oaaao.....", "...oaaaaaoooooaaaao.....", "..oaaaaawwwwwwwwaaao....", "..oaawwwwwwwwwwwwwao....", "..oawwwwwwwwwwwwwwwwo...", "..owwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwo..", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", ".owwwwwwwwwwwwwwwwwwwwo.", "..owwwwwwwwwwwwwwwwwwo..", "..owwwwwwwwwwwwwwwwwo...", "...owwwwwwwwwwwwwwwo....", "....oowwwwwwwwwwwoo.....", ".....oooowwwwwoooo......", ".....owwwoooooowwo......", ".....owwwowwggowwwo.....", ".....owwowwwggowwwo.....", ".....owwowwwwwwowo......", ".....owwowwwwwwwo.......", ".....ooovvvvvvvo........", ".....ovvooovvoovo.......", "......oovo.oovvvo.......", "........o...ovvo........", ".............oo........."]]}, CAT_PAL={"o": "#2a2230", "w": "#fcfaf4", "v": "#dedce6", "a": "#7cb0e2", "A": "#568ac4", "p": "#f6aab6", "e": "#1e1828", "h": "#ffffff", "b": "#fabec4", "m": "#783c46", "g": "#9696a5", "G": "#78788a"};
function catPix(dir, fr, st){
 const rows = (CAT_PIX[dir]||CAT_PIX.down)[fr>=0 ? fr : 0], P=new Pix(24,31), oy = 3 + (fr<0 && st.breath ? 1 : 0);
 rows.forEach((r,y)=>{ for(let x=0;x<24;x++){ let c=r[x]; if(c===".") continue;
  if(st.blink && c==="e" && rows[y+1] && rows[y+1][x]==="e") c="w";
  P.set(x, oy+y, CAT_PAL[c]); } });
 return P;
}
// 새 캐릭터: 흰 트윈테일 + 곰 지팡이 (24×28 도트, 미리 그린 프레임)
const PIX_HEROES={nh:{pal:{"o": "#2a2238", "W": "#f7f5fc", "V": "#dcd8ea", "U": "#aaa4c4", "s": "#fff3ee", "S": "#efd3cf", "b": "#f6a6b9", "e": "#3c3848", "E": "#8c899c", "h": "#ffffff", "m": "#e0475a", "f": "#ef6aa0", "F": "#ffb3d1", "y": "#ffd84a", "d": "#3f72d8", "D": "#2b52a6", "c": "#ffffff", "C": "#c8d2ea", "r": "#e0475a", "R": "#a8304b", "l": "#fbf8f8", "L": "#d6d3df", "g": "#b9b6c8", "n": "#9a6538", "B": "#ffffff", "K": "#cdd6f6", "k": "#5a6fe0", "p": "#f6a6b9"},f:{"down": [["........oooWWooooo......", "......ooWWWWWWWFffo.....", ".oooooWWWWWWWWWfyfo..ooo", "oWWWVoWWWWWWWWWffFo.oVWW", "oooWooWWWWWWWWWWWWWooVWW", "BBBoBBoWWWWWWWWWWWWWoWWW", "BBBBBoWWVWWVWWWVWWWWoWVW", "BkBBkoWWsWWsVWWsWWWWoWWo", "BBKKBossssssssssssWWoWWo", "oBpBoWssehssssehssWWoWWo", "WoooWWssEessssEessWWoWWo", "WVWoVWsseEsssseEssWVoVWo", "WWooVWVbbssssssbbVWVoWWo", "oonoVWVssssmmssssVWVoWWW", "oWonoWooVssssssVooWVoWWW", ".oonoooooooVVooo..ooVWWW", ".oonooodcccooccco..oVWVW", ".oWonddocccRRcccooooVVWW", "oWWonddodrdccddDoddoWWWo", "oWWossdoddrddddDoddoWWWo", "oWWossoddddrdrrroddoWWo.", "oWVVooddddddrrFroddoWo..", "oWWVoodddddddRrRossoWo..", "oWWVooDDDDDDDDDDossoWo..", ".oWWVoooolLoollooooWWo..", ".oWWVo..olloogggooVWWo..", "..ooo..ogggo.ooo..ooo...", "........ooo............."], ["......ooWWWWWWWFffo.....", ".oooooWWWWWWWWWfyfo..ooo", "oWWVVoWWWWWWWWWffFo.oVVW", "oooWooWWWWWWWWWWWWWooVWW", "BBBoBBoWWWWWWWWWWWWWoVWW", "BBBBBoWWVWWVWWWVWWWWoVWW", "BkBBkoWWsWWsVWWsWWWWoWVW", "BBKKBossssssssssssWWoVWW", "oBpBoWssehssssehssWWoWWo", "WoooWWssEessssEessWWoWWo", "WWVoVWsseEsssseEssWVoWWo", "VWooVWVbbssssssbbVWVoVWo", "WonoVWVssssmmssssVWVoVWW", "WWonoWooVssssssVooWVoWWW", "oWonoo.ooooVVooo..oooVWW", "oWonooodcccoocccooo.oVWW", "oWVonddocccRRcccoddooVWV", "oWWonddodrdccddDoddooVVW", "WWWossdoddrddddDoddoVWWW", "WWWossoddddrdrrroddoVWWW", "WWVoooddddddrrFrossoWWWo", "WVVo.odddddddRrRossoVWo.", "WWVo.oDDDDDDDDDDDoooWWo.", "WWVo..ooolloollooooVWWo.", "WWVo....olLoolLo..oVWWo.", "oWWVo...olloollo...oVWWo", ".ooo...ogggoogggo...ooo.", "........ooo..ooo........"], ["........oooWWooooo......", "......ooWWWWWWWFffo.....", ".oooooWWWWWWWWWfyfo..ooo", "oWWWVoWWWWWWWWWffFo.oVWW", "oooWooWWWWWWWWWWWWWooVWW", "BBBoBBoWWWWWWWWWWWWWoVWW", "BBBBBoWWVWWVWWWVWWWWoWVW", "BkBBkoWWsWWsVWWsWWWWoVWW", "BBKKBossssssssssssWWoWWW", "oBpBoWssehssssehssWWoWWo", "WoooWWssEessssEessWWoWWW", "VWVoVWsseEsssseEssWVoWVW", "WVooVWVbbssssssbbVWVoVWW", "WonoVWVssssmmssssVWVoVWW", "WWonoWooVssssssVooWVoVWW", "WWonoo.ooooVVooo.ooo.oVW", "WVonooodcccoocccoddo.oVW", "WWVonddocccRRcccoddo.oVV", "WWVonddodrdccddDoddooVWW", "WWVossdoddrddddDoddooVWW", "WVoossoddddrdrrrossooVWW", "VVo.ooddddddrrFrossoVVWo", "WVo..odddddddRrRdoooVWWo", "WVo..oDDDDDDDDDDDDdoVWWo", "WVo...ooolloolLoooo.oVWW", "WVo....ogggoollo....oVWW", "oo......ooo.ogggo....ooo", ".............ooo........"], ["......ooWWWWWWWFffo.....", ".oooooWWWWWWWWWfyfo..ooo", "oWWVVoWWWWWWWWWffFo.oVVW", "oooWooWWWWWWWWWWWWWooVWW", "BBBoBBoWWWWWWWWWWWWWoVWW", "BBBBBoWWVWWVWWWVWWWWoVWW", "BkBBkoWWsWWsVWWsWWWWoWVW", "BBKKBossssssssssssWWoVWW", "oBpBoWssehssssehssWWoWWo", "WoooWWssEessssEessWWoWWo", "WWVoVWsseEsssseEssWVoWWo", "VWooVWVbbssssssbbVWVoVWo", "WonoVWVssssmmssssVWVoVWW", "WWonoWooVssssssVooWVoWWW", "oWonoo.ooooVVooo..oooVWW", "oWonooodcccoocccooo.oVWW", "oWVonddocccRRcccoddooVWV", "oWWonddodrdccddDoddooVVW", "WWWossdoddrddddDoddoVWWW", "WWWossoddddrdrrroddoVWWW", "WWVoooddddddrrFrossoWWWo", "WVVo.odddddddRrRossoVWo.", "WWVo.oDDDDDDDDDDDoooWWo.", "WWVo..ooolloollooooVWWo.", "WWVo....olLoolLo..oVWWo.", "oWWVo...olloollo...oVWWo", ".ooo...ogggoogggo...ooo.", "........ooo..ooo........"]], "up": [["......oooooWWooo........", ".....oFffWWWWWWWoo......", ".ooooofyfWWWWWWWWWo..ooo", "oWWWVoffFWWWVWWWWWo.oVWW", "oWWWoWWWWVWWWWWWWWWooVWW", "oWWoWWWWWWWWWWWVWWWWoWWW", "WVWoWWWWWWWWVWWWWWWWoWVW", "WWVoVWWWWWWWWWWWWWoooWoo", "WWWoVWWWWWWWWWWWWoBBooBB", "WWVoVWWWWWWWVWWWWoBBBBBo", "WWWoVVWWWWWWWWWWWoBkBBko", "WVWVoVWWWWWWWWWWWoBBKKBo", "WWVVooVWWWWWVWWWWVoBpBoo", "oWWWVoVVWWWWWWWWVVooooWW", "oWWWVoooVVVVVVVVoo.oVWWW", ".oWWWooooooVVooo...ooWWW", ".oWVoddocccooccco..onoVW", ".oWWoddoccccccccooonoVWW", "oWWWoddoCCCCCCCCoddnoWWo", "oWWWoddodddddddDoddnoWWo", "oWWWossodddddddDoddoWWo.", "oWVVossodddddddDoddoWo..", "oWWVoooddddddddDossoWo..", "oWWVooDDDDDDDDDDossoWo..", ".oWWVoooolLoollooooWWo..", ".oWWVo..olloogggooVWWo..", "..ooo..ogggo.ooo..ooo...", "........ooo............."], [".....oFffWWWWWWWoo......", ".ooooofyfWWWWWWWWWo..ooo", "oWWVVoffFWWWVWWWWWo.oVVW", "oWWWoWWWWVWWWWWWWWWooVWW", "oWWoWWWWWWWWWWWVWWWWoVWW", "oWWoWWWWWWWWVWWWWWWWoVWW", "WVWoVWWWWWWWWWWWWWoooWoo", "WWVoVWWWWWWWWWWWWoBBooBB", "WWVoVWWWWWWWVWWWWoBBBBBo", "WWVoVVWWWWWWWWWWWoBkBBko", "WWVooVWWWWWWWWWWWoBBKKBo", "VWVo.oVWWWWWVWWWWVoBpBoo", "WWVVooVVWWWWWWWWVVooooWW", "WWWVo.ooVVVVVVVVoo.oVWWW", "oWWWVo.ooooVVooo....oVWW", "oWWWVoodcccoocccoooonoWW", "oWVWoddoccccccccoddnoVWV", "oWWVoddoCCCCCCCCoddnoVVW", "WWWVoddodddddddDoddnoWWW", "WWWVoddodddddddDoddoVWWW", "WWVoossodddddddDossoWWWo", "WVVoossodddddddDossoVWo.", "WWVo.ooDDDDDDDDDDoooWWo.", "WWVo..ooolloollooooVWWo.", "WWVo....olLoolLo..oVWWo.", "oWWVo...olloollo...oVWWo", ".ooo...ogggoogggo...ooo.", "........ooo..ooo........"], ["......oooooWWooo........", ".....oFffWWWWWWWoo......", ".ooooofyfWWWWWWWWWo..ooo", "oWWWVoffFWWWVWWWWWo.oVWW", "oWWWoWWWWVWWWWWWWWWooVWW", "WWWoWWWWWWWWWWWVWWWWoVWW", "WVWoWWWWWWWWVWWWWWWWoWVW", "WVVoVWWWWWWWWWWWWWoooVoo", "WWVoVWWWWWWWWWWWWoBBooBB", "WWVoVWWWWWWWVWWWWoBBBBBo", "WWVoVVWWWWWWWWWWWoBkBBko", "VWVooVWWWWWWWWWWWoBBKKBo", "WVVo.oVWWWWWVWWWWVoBpBoW", "WWWVooVVWWWWWWWWVVooooWW", "WWWVo.ooVVVVVVVVoo..oVWW", "WWWVo..ooooVVooo.oo.ooVW", "WVWVo.odcccoocccoddonoVW", "WWVVooodccccccccoddnooVV", "WWVooddoCCCCCCCCoddnoVWW", "WWVooddodddddddDoddnoVWW", "WVo.oddodddddddDossooVWW", "VVo.oddodddddddDossoVVWo", "WVo.ossodddddddDdoooVWWo", "WVo.ossoDDDDDDDDDDdoVWWo", "WVo..oooolloolLoooo.oVWW", "WVo....ogggoollo....oVWW", "oo......ooo.ogggo....ooo", ".............ooo........"], [".....oFffWWWWWWWoo......", ".ooooofyfWWWWWWWWWo..ooo", "oWWVVoffFWWWVWWWWWo.oVVW", "oWWWoWWWWVWWWWWWWWWooVWW", "oWWoWWWWWWWWWWWVWWWWoVWW", "oWWoWWWWWWWWVWWWWWWWoVWW", "WVWoVWWWWWWWWWWWWWoooWoo", "WWVoVWWWWWWWWWWWWoBBooBB", "WWVoVWWWWWWWVWWWWoBBBBBo", "WWVoVVWWWWWWWWWWWoBkBBko", "WWVooVWWWWWWWWWWWoBBKKBo", "VWVo.oVWWWWWVWWWWVoBpBoo", "WWVVooVVWWWWWWWWVVooooWW", "WWWVo.ooVVVVVVVVoo.oVWWW", "oWWWVo.ooooVVooo....oVWW", "oWWWVoodcccoocccoooonoWW", "oWVWoddoccccccccoddnoVWV", "oWWVoddoCCCCCCCCoddnoVVW", "WWWVoddodddddddDoddnoWWW", "WWWVoddodddddddDoddoVWWW", "WWVoossodddddddDossoWWWo", "WVVoossodddddddDossoVWo.", "WWVo.ooDDDDDDDDDDoooWWo.", "WWVo..ooolloollooooVWWo.", "WWVo....olLoolLo..oVWWo.", "oWWVo...olloollo...oVWWo", ".ooo...ogggoogggo...ooo.", "........ooo..ooo........"]], "side": [["........oooWWWooo.......", ".......oWWWFffWWWo......", "...ooooWWWWfyfWWWWo.....", "..oWWoWWWWWffFWWWWWo....", "..oWoWWWWWWWWWWWWWWWo...", "..oWoWWWWWWWWWWWWWWWo...", ".oWVoWWWWWWWWVWWWVWWo...", ".oWWoVWWWWWWssWsWsWVo...", ".oWWoVWWWVWWsssssssVo...", "oWWWoVWWWWWWssssehsso...", ".oWWoVWWWWWWssssEesso...", ".oWVoVVVWWVWsssseEssso..", ".oWWVoVVWWWWsssssbooo.oo", "..oWWoVVWWWWsssssoBBooBB", "..oWWoVVWWWWVssssoBBBBBo", "...oWWoooooVVVooooBkBBko", "...oWVWWoddoooccooBBKKBo", "...oWWVWoddoddoco.oBpBo.", "..oWWWWVoddoddoooonooo..", "..oWWWWVoddoddsssno.....", "..oWWWWoddddoossso......", "..oWVWVodddddroooo......", "..oWWVVodddddRrrddo.....", "..oWWWVoDDDDDDDDDdo.....", "...oWWWoLLooollooo......", "...oWWWoLLo.ollo........", "....ooogggo.ogggo.......", ".......ooo...ooo........"], [".......oWWWFffWWWo......", "..oooooWWWWfyfWWWWo.....", ".oWWVoWWWWWffFWWWWWo....", ".oWWoWWWWWWWWWWWWWWWo...", ".oWWoWWWWWWWWWWWWWWWo...", ".oWWoWWWWWWWWVWWWVWWo...", "oWVWoVWWWWWWssWsWsWVo...", "oWWVoVWWWVWWsssssssVo...", "WWWWoVWWWWWWssssehsso...", "WWWWoVWWWWWWssssEesso...", "WWWWoVVVWWVWsssseEssso..", "WVWWVoVVWWWWsssssbooo.oo", "oWWVWoVVWWWWsssssoBBooBB", "oWWWWoVVWWWWVssssoBBBBBo", ".oWWWWoooooVVVooooBkBBko", ".oWWWWVooddoooccooBBKKBo", ".oWVWWVooddoddocoonBpBo.", ".oWWVWVooddoddooonoooo..", "oWWWWVo.oddodsssno......", "oWWWWVooddddosssoo......", "WWWWVo.odddddooodo......", "oWVWVo.odddddRrrddo.....", "oWWVVo.oDDDDDDDDDdo.....", "oWWWVo..ooLllooooo......", "oWWWVo...oLllo..........", ".oWWWVo..oLgggo.........", "..oooo..ogggoo..........", ".........ooo............"], ["........oooWWWooo.......", ".......oWWWFffWWWo......", ".ooooooWWWWfyfWWWWo.....", "oWWWWoWWWWWffFWWWWWo....", "oWWWoWWWWWWWWWWWWWWWo...", "WWWWoWWWWWWWWWWWWWWWo...", "WVWWoWWWWWWWWVWWWVWWo...", "WVWVoVWWWWWWssWsWsWVo...", "WWWVoVWWWVWWsssssssVo...", "WWWVoVWWWWWWssssehsso...", "WWWVoVWWWWWWssssEesso...", "VWWVoVVVWWVWsssseEssso..", "WVWVooVVWWWWsssssbooo.oo", "WWWWVoVVWWWWsssssoBBooBB", "WWWWVoVVWWWWVssssoBBBBBo", "WWWWVooooooVVVooooBkBBko", "WVWWVo..oddoooccooBBKKBo", "WWVWVo..oddoddoconoBpBo.", "WWWVo...oddoddoono.ooo..", "WWWVo...oddosssnoo......", "WWVo...odddosssodo......", "VWVo...oddddooordo......", "WVVo...odddddRrrddo.....", "WWVo...oDDDDDDDDDdo.....", "WWVo...olloooLLooo......", "WWVo...ollo.oLLo........", "ooo....ogggogggo........", "........ooo.ooo........."], [".......oWWWFffWWWo......", "..oooooWWWWfyfWWWWo.....", ".oWWVoWWWWWffFWWWWWo....", ".oWWoWWWWWWWWWWWWWWWo...", ".oWWoWWWWWWWWWWWWWWWo...", ".oWWoWWWWWWWWVWWWVWWo...", "oWVWoVWWWWWWssWsWsWVo...", "oWWVoVWWWVWWsssssssVo...", "WWWWoVWWWWWWssssehsso...", "WWWWoVWWWWWWssssEesso...", "WWWWoVVVWWVWsssseEssso..", "WVWWVoVVWWWWsssssbooo.oo", "oWWVWoVVWWWWsssssoBBooBB", "oWWWWoVVWWWWVssssoBBBBBo", ".oWWWWoooooVVVooooBkBBko", ".oWWWWVooddoooccooBBKKBo", ".oWVWWVooddoddocoonBpBo.", ".oWWVWVooddoddooonoooo..", "oWWWWVo.oddodsssno......", "oWWWWVooddddosssoo......", "WWWWVo.odddddooodo......", "oWVWVo.odddddRrrddo.....", "oWWVVo.oDDDDDDDDDdo.....", "oWWWVo..oollLooooo......", "oWWWVo...ollLo..........", ".oWWWVo..ogggo..........", "..oooo...ogggo..........", "..........ooo..........."]], "dside": [["........oooWWooooo......", "......ooWWWWWWWFffo.....", "...oooWWWWWWWWWfyfo.....", "..oWWoWWWWWWWWWffFWoooo.", "oooWooWWWWWWWWWWWWWoVWWo", "BBBoBBoWWWWWWWWWWWWWoWWo", "BBBBBoWWWWVWWVWWWWWWoWo.", "BkBBkoWWWWsWWssWsWWVoo..", "BBKKBoWWsssssssssssVoo..", "oBpBoWWWssehsssehssVoo..", ".oooVWWWssEesssEessVoo..", ".oWVoVWWsseEssseEssoWo..", ".ooWoVWWsbbsssssbbsoWo..", ".onooVWWWssssmmsssoVWWo.", "..onoVWWVVsssssssooVWWo.", "..onoooooooVVoooo.oVWWo.", "..onoooWodcoorcco.oVVWo.", "...onddoodcccRcco.oVWWo.", "..oonddooddrdddddoVWWo..", "..oossdoodddrddddoVWWo..", "..oossoodddddrrrroWoo...", "..oWooVoddddddrrroWo....", "..oWWVVoddddddRrrdoo....", "..oWWWVoDDDDDDDDDdoo....", "...oWWWoLLooolloooWo....", "...oWWWoLLo.ollo.oo.....", "....ooogggo.ogggo.......", ".......ooo...ooo........"], ["......ooWWWWWWWFffo.....", "..ooooWWWWWWWWWfyfo.....", ".oWWVoWWWWWWWWWffFWoooo.", "oooWooWWWWWWWWWWWWWoVWWo", "BBBoBBoWWWWWWWWWWWWWoWWo", "BBBBBoWWWWVWWVWWWWWWoWWo", "BkBBkoWWWWsWWssWsWWVoWo.", "BBKKBoWWsssssssssssVoWo.", "oBpBoWWWssehsssehssVoo..", "WoooVWWWssEesssEessVoo..", "WWWWoVWWsseEssseEssoWo..", "WVoWoVWWsbbsssssbbsoWo..", "oonooVWWWssssmmsssoVWWo.", "oWonoVWWVVsssssssooVWWo.", ".oonoooooooVVoooo..oVWWo", ".oonooooodcoorcco..oVWWo", ".oWonddoodcccRcco..oVVWo", ".oWonddooddrdddddo.oVWWo", "oWWossdoodddrddddooVWWo.", "oWWossoodddddrrrrooVWWo.", "WWWWoo.oddddddrrroVWoo..", "oWVWVo.oddddddRrrdoWo...", "oWWVVo.oDDDDDDDDDdoWo...", "oWWWVo..ooLlloooooVWo...", "oWWWVo...oLllo...oVWo...", ".oWWWVo..oLgggo...oo....", "..oooo..ogggoo..........", ".........ooo............"], ["........oooWWooooo......", "......ooWWWWWWWFffo.....", ".oooooWWWWWWWWWfyfo.....", "oWWWWoWWWWWWWWWffFWoooo.", "oooWooWWWWWWWWWWWWWoVWWo", "BBBoBBoWWWWWWWWWWWWWoWWo", "BBBBBoWWWWVWWVWWWWWWoWo.", "BkBBkoWWWWsWWssWsWWVoWo.", "BBKKBoWWsssssssssssVoWo.", "oBpBoWWWssehsssehssVoo..", "WoooVWWWssEesssEessVoo..", "VWWVoVWWsseEssseEssoVWo.", "WVoVoVWWsbbsssssbbsoWWo.", "WonooVWWWssssmmsssooVWWo", "WWonoVWWVVssssssso.oVWWo", "WWonoooooooVVoooo...oVWW", "WVonooo.odcoorcco...oVVW", "WWVonddoodcccRcco...oVWW", "WWWonddooddrdddddo.oVWWo", "WWWossdoodddrddddo.oVWWo", "WWVossoodddddrrrro.oVWo.", "VWVooo.oddddddrrrooVWo..", "WVVo...oddddddRrrdoVWo..", "WWVo...oDDDDDDDDDdooVWo.", "WWVo...olloooLLooo.oVWo.", "WWVo...ollo.oLLo....oo..", "ooo....ogggogggo........", "........ooo.ooo........."], ["......ooWWWWWWWFffo.....", "..ooooWWWWWWWWWfyfo.....", ".oWWVoWWWWWWWWWffFWoooo.", "oooWooWWWWWWWWWWWWWoVWWo", "BBBoBBoWWWWWWWWWWWWWoWWo", "BBBBBoWWWWVWWVWWWWWWoWWo", "BkBBkoWWWWsWWssWsWWVoWo.", "BBKKBoWWsssssssssssVoWo.", "oBpBoWWWssehsssehssVoo..", "WoooVWWWssEesssEessVoo..", "WWWWoVWWsseEssseEssoWo..", "WVoWoVWWsbbsssssbbsoWo..", "oonooVWWWssssmmsssoVWWo.", "oWonoVWWVVsssssssooVWWo.", ".oonoooooooVVoooo..oVWWo", ".oonooooodcoorcco..oVWWo", ".oWonddoodcccRcco..oVVWo", ".oWonddooddrdddddo.oVWWo", "oWWossdoodddrddddooVWWo.", "oWWossoodddddrrrrooVWWo.", "WWWWoo.oddddddrrroVWoo..", "oWVWVo.oddddddRrrdoWo...", "oWWVVo.oDDDDDDDDDdoWo...", "oWWWVo..oollLoooooVWo...", "oWWWVo...ollLo...oVWo...", ".oWWWVo..ogggo....oo....", "..oooo...ogggo..........", "..........ooo..........."]], "uside": [["........oooWWooooo......", "......ooWWWWWWWFffo.....", "...oooWWWWWWWWWfyfo.....", "..oWWoWWWWWVWWWffFo.oooo", "..oWoWWWWWWWWWWWWWWoVWWW", "..ooWWWWWWWWWWWWWWWWoWWW", ".oWoWWWWWWWVWWWWWWWWoVWo", ".oWoVWWWWWWWWWWWWWWVoWo.", ".oWoVWWWWWWWWWWWWWWVoWo.", "oWWoVWWWWWWVWWWWWWWVoWo.", ".oWoVVWWWWWWWWWWWWVVoWo.", ".oWVoVWWWWWWWWWWWWVoVWo.", ".oWWVoVWWWWVWWWWWVoVWWo.", "..oWWoVVWWWWWWWWVVoVWWWo", "..oWWWooVVVVVVVVoooVWWWo", "...oWWWWoooVVooo..oVWWWo", "...oWVWocccoooodo.oVWVWo", "...oWWVoccccoddoo.oVVWWo", "..oWWWWoCCCCoddodoVWWWo.", "..oWWWWVodddoddodoVWWWo.", "..oWWWWoddddoddodoWWWo..", "..oWVWVoddddossodoVWo...", "..oWWVVoddddossoddoWo...", "..oWWWVoDDDDDooDDdoWo...", "...oWWWoLLooolloooWWo...", "...oWWWoLLo.ollooVWWo...", "....ooogggo.ogggoooo....", ".......ooo...ooo........"], ["......ooWWWWWWWFffo.....", "..ooooWWWWWWWWWfyfo.....", ".oWWVoWWWWWVWWWffFo.oooo", ".oWWoWWWWWWWWWWWWWWoVWWW", ".oWoWWWWWWWWWWWWWWWWoWWW", ".oWoWWWWWWWVWWWWWWWWoWWW", "oWVoVWWWWWWWWWWWWWWVoVWo", "oWWoVWWWWWWWWWWWWWWVoWWo", "WWWoVWWWWWWVWWWWWWWVoWo.", "WWWoVVWWWWWWWWWWWWVVoWo.", "WWWWoVWWWWWWWWWWWWVoWWo.", "WVWWVoVWWWWVWWWWWVoWVWo.", "oWWVWoVVWWWWWWWWVVoVVWWo", "oWWWWVooVVVVVVVVoooVWWWo", ".oWWWWVooooVVooo...oVWWW", ".oWWWWVocccoooodo..oVWWW", ".oWVWWVoccccoddoo..oVWVW", ".oWWVWVoCCCCoddodo.oVVWW", "oWWWWVo.odddoddodooVWWWo", "oWWWWVooddddoddodooVWWWo", "WWWWVo.oddddossodoVWWWo.", "oWVWVo.oddddossoddoVWo..", "oWWVVo.oDDDDDooDDdoWWo..", "oWWWVo..ooLlloooooVWWo..", "oWWWVo...oLllo...oVWWo..", ".oWWWVo..oLgggo...oVWWo.", "..oooo..ogggoo.....ooo..", ".........ooo............"], ["........oooWWooooo......", "......ooWWWWWWWFffo.....", ".oooooWWWWWWWWWfyfo.....", "oWWWWoWWWWWVWWWffFo.oooo", "oWWWoWWWWWWWWWWWWWWoVWWW", "WWWoWWWWWWWWWWWWWWWWoWWW", "WVWoWWWWWWWVWWWWWWWWoVWo", "WVWoVWWWWWWWWWWWWWWVoWWo", "WWWoVWWWWWWWWWWWWWWVoWWo", "WWWoVWWWWWWVWWWWWWWVoWo.", "WWWoVVWWWWWWWWWWWWVVoWo.", "VWWVoVWWWWWWWWWWWWVoWVWo", "WVWVooVWWWWVWWWWWVoVVWWo", "WWWWVoVVWWWWWWWWVVooVWWW", "WWWWVoooVVVVVVVVoo.oVWWW", "WWWWVo..oooVVooo....oVWW", "WVWWVo.occcoooodo...oVWV", "WWVWVo.occccoddoo...oVVW", "WWWVo..oCCCCoddodo.oVWWW", "WWWVo...odddoddodo.oVWWW", "WWVo...oddddoddodo.oVWWW", "VWVo...oddddossodooVVWoo", "WVVo...oddddossoddoVWWo.", "WWVo...oDDDDDooDDdoVWWo.", "WWVo...olloooLLooo.oVWWo", "WWVo...ollo.oLLo...oVWWo", "ooo....ogggogggo....ooo.", "........ooo.ooo........."], ["......ooWWWWWWWFffo.....", "..ooooWWWWWWWWWfyfo.....", ".oWWVoWWWWWVWWWffFo.oooo", ".oWWoWWWWWWWWWWWWWWoVWWW", ".oWoWWWWWWWWWWWWWWWWoWWW", ".oWoWWWWWWWVWWWWWWWWoWWW", "oWVoVWWWWWWWWWWWWWWVoVWo", "oWWoVWWWWWWWWWWWWWWVoWWo", "WWWoVWWWWWWVWWWWWWWVoWo.", "WWWoVVWWWWWWWWWWWWVVoWo.", "WWWWoVWWWWWWWWWWWWVoWWo.", "WVWWVoVWWWWVWWWWWVoWVWo.", "oWWVWoVVWWWWWWWWVVoVVWWo", "oWWWWVooVVVVVVVVoooVWWWo", ".oWWWWVooooVVooo...oVWWW", ".oWWWWVocccoooodo..oVWWW", ".oWVWWVoccccoddoo..oVWVW", ".oWWVWVoCCCCoddodo.oVVWW", "oWWWWVo.odddoddodooVWWWo", "oWWWWVooddddoddodooVWWWo", "WWWWVo.oddddossodoVWWWo.", "oWVWVo.oddddossoddoVWo..", "oWWVVo.oDDDDDooDDdoWWo..", "oWWWVo..oollLoooooVWWo..", "oWWWVo...ollLo...oVWWo..", ".oWWWVo..ogggo....oVWWo.", "..oooo...ogggo.....ooo..", "..........ooo..........."]]}}};
function pixHero(H, dir, fr, st){
 const S=PIX_HEROES[H.pix], rows=(S.f[dir]||S.f.down)[fr>=0?fr:0], P=new Pix(24,31), oy=3+(fr<0&&st.breath?1:0);
 const isEye=c=>c==="e"||c==="E"||c==="h";
 rows.forEach((r,y)=>{ for(let x=0;x<24;x++){ let c=r[x]; if(c===".") continue;
  if(st.blink && isEye(c)) c = (rows[y+1]&&isEye(rows[y+1][x])) ? "s" : "e";
  P.set(x, oy+y, S.pal[c]); } });
 return P;
}
// 선생님들의 출근복: blazer 재킷 · zip 집업 · cardigan 카디건 · blouse 블라우스 · vest 니트 조끼
function drawWear(P,H,T,view,o,q){
 const W=H.wear, [c,d,k]=W.c, [n,n2]=W.in, L=H.legs, SK=H.skin[1], h=H.chibi?8:9;      // h: 윗옷 길이
 const R=(x,y,w,hh,col)=>P.rect(x,y,w,hh,col), D=(x,y,col)=>P.set(x,y,col);
 R(5,T,14,10,null);                                                               // 가운 자락을 지우고 새로 입혀요
 const skirt=(x,w)=>{ const y0=T+h-1; R(x,y0,w,1,L[1]); R(x,y0+1,w,1,L[0]); R(x-1,y0+2,w+2,2,L[0]); for(let i=x+1;i<x+w;i+=3) R(i,y0+1,1,3,L[1]); };
 if(view==="side"){
  R(8,T,8,h,c); R(8,T+1,2,h-1,d); if(W.skirt) skirt(8,8); else R(8,T+h,8,10-h,L[0]);
  if(W.k==="blazer"){ R(14,T,2,2,n); R(15,T+1,1,3,W.tie||n); D(13,T,k); D(14,T+1,k); D(14,T+2,k); D(15,T+4,k); R(8,T+h-1,8,1,k); }
  else if(W.k==="zip"){ R(8,T,8,3,W.pt); R(8,T+3,8,1,k); R(15,T+1,1,h-2,"#a9dcc4"); R(8,T+h-1,8,1,k); }
  else if(W.k==="cardigan"){ R(14,T,2,h-1,n); R(13,T,1,h-1,k); D(13,T+3,W.pt); D(13,T+5,W.pt); if(!W.skirt) R(8,T+h-1,6,1,k); }
  else if(W.k==="blouse"){ R(13,T,3,1,n); R(14,T+1,2,2,W.pt); D(15,T+3,W.pt); R(8,T+h-1,8,1,k); }
  else { R(13,T,3,2,n); R(15,T+1,1,2,W.tie); D(13,T+2,k); D(14,T+3,k); R(8,T+4,8,1,d); R(8,T+h-1,8,1,k); }
  return; }
 R(6,T,12,h,c); R(15,T+1,3,h-1,d); if(q&&view!=="back") R(6,T+1,1,h-1,d);
 if(W.skirt) skirt(6,12); else R(7,T+h,10,10-h,L[0]);
 if(view==="back"){
  if(W.k==="blazer"){ R(9,T,6,1,k); R(11,T+4,1,h-4,k); R(6,T+h-1,12,1,k); }
  else if(W.k==="zip"){ R(6,T,12,3,W.pt); R(6,T+3,12,1,k); R(6,T+h-1,12,1,k); }
  else if(W.k==="vest"){ R(9,T,6,1,n); R(6,T+4,12,1,d); R(6,T+h-1,12,1,k); }
  else if(W.k==="blouse"){ R(9,T,6,1,n); R(6,T+h-1,12,1,k); }
  else { R(9,T,6,1,k); if(!W.skirt) R(6,T+h-1,12,1,k); }
  return; }
 const a=o;
 if(W.k==="blazer"){                                                              // V자 깃 사이로 셔츠(넥타이)
  R(9+a,T,6,2,n); R(10+a,T+2,4,2,n); R(11+a,T+4,2,1,n);
  if(W.tie){ R(11+a,T,2,5,W.tie); D(10+a,T,n2); D(13+a,T,n2); } else { R(11+a,T,2,2,SK); D(11+a,T+3,n2); D(12+a,T+4,n2); }
  for(const [x,y] of [[8,0],[8,1],[9,2],[9,3],[10,4],[15,0],[15,1],[14,2],[14,3],[13,4]]) D(x+a,T+y,k);
  R(12+a,T+5,1,h-5,k); D(11+a,T+6,"#ffe0a0"); if(!q) R(15,T+6,2,1,k); R(7,T+6,2,1,k); R(6,T+h-1,12,1,d);
 } else if(W.k==="zip"){                                                          // 어깨 배색 바람막이
  R(6,T,12,3,W.pt); R(6,T+3,12,1,k); R(9+a,T,6,1,"#3c4d70"); R(11+a,T,2,2,n); R(12+a,T+2,1,h-2,"#a9dcc4"); R(8,T+4,2,1,"#ffffff"); R(7,T+6,2,1,k); if(!q) R(15,T+6,2,1,k); R(6,T+h-1,12,1,k);
 } else if(W.k==="cardigan"){                                                     // 앞을 연 카디건
  const b=W.skirt?h-1:h; R(10+a,T,4,b,n); R(11+a,T,2,1,SK); R(13+a,T+1,1,b-1,n2); R(9+a,T,1,b,k); R(14+a,T,1,b,k); for(const y of [3,5]) D(14+a,T+y,W.pt); if(!q){ R(6,T+5,2,1,k); R(16,T+5,2,1,k); }
  if(!W.skirt){ R(6,T+h-1,3+a,1,k); R(15+a,T+h-1,3-a,1,k); }
 } else if(W.k==="blouse"){                                                       // 리본 블라우스를 바지 안에 넣어 입음
  R(8+a,T,3,1,n); R(13+a,T,3,1,n); R(11+a,T,2,1,SK); R(9+a,T+1,2,2,W.pt); R(13+a,T+1,2,2,W.pt); R(11+a,T+1,2,2,"#b8547a"); D(10+a,T+3,W.pt); D(10+a,T+4,W.pt); D(13+a,T+3,W.pt); D(13+a,T+4,W.pt); D(11+a,T+5,n); D(11+a,T+7,n); D(8,T+6,d); R(6,T+h-1,12,1,"#2a2438"); R(11+a,T+h-1,2,1,"#ffd98a");
 } else {                                                                         // 니트 조끼: 셔츠 깃과 넥타이, 마름모 무늬
  R(8+a,T,8,2,n); R(9+a,T+2,6,1,n); R(10+a,T+3,4,1,n); R(11+a,T,2,4,W.tie); D(8+a,T+2,k); D(15+a,T+2,k); D(9+a,T+3,k); D(14+a,T+3,k); R(10+a,T+4,4,1,k);
  for(let x=7;x<18;x+=4){ D(x,T+5,"#9dbcf5"); D(x-1,T+6,d); D(x+1,T+6,d); } R(6,T+h-1,12,1,k);
 }
}
function heroPix(H, dir, fr, st){
 if(H.cat) return catPix(dir, fr, st);
 if(H.pix) return pixHero(H, dir, fr, st);
 const P=new Pix(24,31), S=H.skin, hc=H.hc, walking=fr>=0;
 const bob = walking ? ((fr===1||fr===3)?-1:0) : (st.breath?1:0);
 const sw = walking ? [1,0,-1,0][fr] : 0;             // 팔 흔들기
 const R=(x,y,w,h,c)=>P.rect(x,y,w,h,c), D=(x,y,c)=>P.set(x,y,c);
 const side=dir==="side", qd=dir==="dside", qu=dir==="uside", back=dir==="up"||qu, q=qd||qu, o=q?2:0;   // o: ¾ 방향일 때 얼굴·옷 앞섶을 오른쪽으로 옮기는 양
 // ---------- 다리 ----------
 const shoe=(x,y,w)=>{ R(x,y,w,2,HC.O); R(x,y+1,w,1,HC.o); };
 if(!side){
  const liftL = walking&&fr===2?1:0, liftR = walking&&fr===0?1:0;
  const lx = 8 + (q&&walking&&fr===2?1:0), rx = 13 + (q?1:0) + (q&&walking&&fr===0?1:0);
  const bare=H.female&&(!H.wear||H.wear.skirt), sock=H.female&&!H.wear;
  if(bare){
   R(lx,22-liftL,3,5,S[0]); R(rx,22-liftR,3,5,S[0]); if(sock){ const sk=H.kneeSocks?23:24; R(lx,sk-liftL,3,27-sk,HC.sock); R(rx,sk-liftR,3,27-sk,HC.sock); }
  } else { R(lx,22-liftL,3,5,H.legs[0]); R(rx,22-liftR,3,5,H.legs[0]); R(lx+2,22-liftL,1,5,H.legs[1]); R(rx+2,22-liftR,1,5,H.legs[1]); }
  shoe(lx-1+(q?1:0),27-liftL,4); shoe(rx+(q?1:0),27-liftR,4);
 } else {
  const pos=[[13,7],[11,10],[7,13],[10,11]][walking?fr:1].map(v=>v+0);   // 앞다리 x, 뒷다리 x
  const lift = walking&&(fr===1||fr===3)?1:0;
  const bare=H.female&&(!H.wear||H.wear.skirt), sock=H.female&&!H.wear, legC = bare?S:[H.legs[0],H.legs[1]];
  // 뒷다리(어둡게)
  R(pos[1],22,3,5,bare?S[1]:H.legs[1]); if(sock) R(pos[1],24,3,3,"#d8d8e2"); shoe(pos[1],27,4);
  // 앞다리
  R(pos[0],22-lift,3,5,legC[0]); if(sock) R(pos[0],24-lift,3,3,HC.sock); shoe(pos[0],27-lift,4);
 }
 const T=(H.chibi?15:13)+bob;   // 어깨 높이
 const WR=H.wear, SL=WR?(WR.k==="vest"?WR.in:WR.c):H.coat;             // 소매 색(조끼는 셔츠 색)
 const CW=SL?SL[0]:HC.W, Cw=SL?SL[1]:HC.w, Cv=SL?SL[2]:HC.v;
 // ---------- 뒤쪽 머리(포니테일 등) ----------
 const swing = walking ? [1,0,-1,0][fr] : 0;
 if(H.hair==="pony"){
  if(back){}
  else if(qd){ R(2+swing,T-8,4,3,hc[1]); R(2+swing,T-5,3,4,hc[1]); R(3+swing,T-7,1,3,hc[2]); R(5,T-8,2,2,H.tie); }
  else if(side){ R(2+swing,T-8,5,4,hc[1]); R(1+swing,T-5,4,5,hc[1]); R(2+swing,T-7,2,3,hc[2]); R(6,T-8,2,2,H.tie); }
  else { R(17+(swing>0?1:0),T-7,2,7,hc[0]); }
 }
 // ---------- 몸통(가운) ----------
 if(!side){
  R(6,T,12,9,CW); R(5,T+5,14,5,CW); R(5,T+9,14,1,Cw);
  R(15,T+1,2,8,Cw); R(17,T+5,2,5,Cv);
  if(!back && H.coat){
   if(H.collar){ R(8+o,T,3,2,"#ffffff"); R(13+o,T,3,2,"#ffffff"); D(10+o,T+2,"#ffffff"); D(13+o,T+2,"#ffffff"); D(11+o,T,Cv); D(12+o,T,Cv); }
   if(H.neck){ R(10+o,T,4,1,H.skin[1]); R(9+o,T+1,6,1,Cw); }
   if(!H.uniform){ R(6,T+8,12,1,Cw); for(let i=0;i<6;i++) D(7+i*2,T+9,Cv); }   // 니트 밑단
   if(q) R(5,T+1,2,8,Cw);
  } else if(!back){
   if(H.female){ R(10+o,T,4,6,"#ffffff"); R(11+o,T,2,2,H.tie); D(10+o,T+1,H.tie); D(13+o,T+1,H.tie); R(7,T+7,10,3,H.legs[0]); R(7,T+9,10,1,H.legs[1]); for(let i=0;i<5;i++) D(8+i*2,T+8,H.legs[1]); }
   else { R(10+o,T,4,6,H.shirt[0]); R(11+o,T+1,2,5,H.shirt[1]); }
   R(9+o,T,1,6,HC.w); R(14+o,T,1,6,HC.w);        // 옷깃
   R(6,T+7,3,1,HC.w); if(!q) D(15,T+2,HC.y); else R(5,T+1,2,8,HC.w);   // 주머니, 배지 / ¾: 왼쪽 옆구리 그늘
  } else { if(!H.coat){ R(11+o,T+4,2,6,HC.w); R(6,T+6,12,1,HC.w); } else R(6,T+8,12,1,Cw); if(qu) R(16,T+1,2,8,Cv); }
 } else {
  R(8,T,8,9,CW); R(7,T+5,10,5,CW); R(7,T+9,10,1,Cw); R(14,T+1,2,8,Cw); R(16,T+5,1,5,Cv);
  if(H.collar){ R(14,T,3,2,"#ffffff"); } else if(!H.coat) R(15,T,1,5,H.female?"#ffffff":H.shirt[0]); if(H.female){ R(8,T+7,8,3,H.legs[0]); }
 }
 if(WR) drawWear(P,H,T,side?"side":back?"back":"front",o,q);
 // ---------- 교복(우승자 채원) ----------
 if(H.uniform==="casual"){
  const HD=H.shirt[0], HD2=H.shirt[1];
  if(!side){
   if(!back){
    R(9+o,T,6,7,HD); R(9+o,T,6,1,HD2);                          // 후드티 앞판
    R(8+o,T,1,2,HD2); R(15+o,T,1,2,HD2);                         // 후드 테두리
    D(10+o,T+1,"#ffffff"); D(10+o,T+2,"#ffffff"); D(13+o,T+1,"#ffffff"); D(13+o,T+2,"#ffffff");   // 후드 끈
    R(10+o,T+5,4,1,HD2);                                          // 캥거루 주머니
    R(8+o,T+1,1,8,Cv); R(15+o,T+1,1,8,Cv);                       // 야상 앞섶
    if(!q){ R(5,T+5,3,1,Cv); R(16,T+5,3,1,Cv); D(6,T+2,Cv); D(17,T+2,Cv); }   // 주머니·견장
   } else { R(8,T,8,3,HD); R(8,T+2,8,1,HD2); R(9,T+3,6,1,HD2); }  // 등 뒤 후드
  } else {
   R(8,T,4,3,HD); R(8,T+2,4,1,HD2); R(15,T,1,7,HD); R(10,T+5,3,1,Cv);
  }
 } else if(H.uniform==="winter"){
  const SK=H.legs, GD="#e8c34a", RB="#d8434f";
  if(!side){
   R(5,T+7,14,3,SK[0]); for(let i=0;i<7;i++){ D(5+i*2,T+8,SK[1]); D(6+i*2,T+9,SK[1]); } for(let x=5;x<19;x+=3) R(x,T+7,1,3,SK[1]); R(5,T+7,14,1,"#9a9eaa");   // 체크 치마
   if(!back){
    R(10+o,T,4,1,H.skin[1]);                                       // 목
    R(9+o,T,2,2,"#ffffff"); R(13+o,T,2,2,"#ffffff"); R(11+o,T+1,2,3,"#ffffff");   // 흰 셔츠 깃(V자)
    D(11+o,T+4,H.coat[2]); D(12+o,T+4,H.coat[2]);
    D(12+o,T+5,GD); D(12+o,T+7,GD);                               // 금단추
    if(!q){ R(15,T+2,2,1,RB); D(15,T+3,"#ffffff"); D(16,T+3,RB); } else R(16,T+2,2,1,RB);   // 가슴 배지
   } else { R(9,T,6,1,"#ffffff"); }
  } else {
   R(7,T+7,10,3,SK[0]); for(let x=7;x<17;x+=3) R(x,T+7,1,3,SK[1]); R(7,T+7,10,1,"#9a9eaa");
   R(14,T,2,2,"#ffffff"); D(15,T+4,GD);
  }
 } else if(H.uniform){
  const PL=["#9a9ca8","#3d4158","#d6d8df"], SK=H.legs;
  if(!side){
   // 체크 치마
   R(5,T+7,14,3,SK[0]); for(let i=0;i<7;i++){ D(5+i*2,T+8,SK[1]); D(6+i*2,T+9,SK[1]); } R(5,T+7,14,1,SK[1]);
   if(!back){
    R(7+o,T,10,2,"#ffffff"); R(7+o,T+2,2,1,"#ffffff"); R(15+o,T+2,2,1,"#ffffff");      // 넓은 깃
    D(7+o,T+2,PL[0]); D(16+o,T+2,PL[0]); R(8+o,T,1,1,PL[0]); R(15+o,T,1,1,PL[0]);       // 깃 테두리 체크
    R(10+o,T,4,1,H.skin[1]);                                                            // 목
    // 체크 리본
    R(8+o,T+1,3,2,PL[0]); R(13+o,T+1,3,2,PL[0]); D(8+o,T+1,PL[1]); D(10+o,T+2,PL[1]); D(13+o,T+2,PL[1]); D(15+o,T+1,PL[1]); D(9+o,T+1,PL[2]); D(14+o,T+2,PL[2]);
    R(11+o,T+1,2,2,PL[1]); D(10+o,T+3,PL[0]); D(10+o,T+4,PL[1]); D(13+o,T+3,PL[1]); D(13+o,T+4,PL[0]);   // 체크 리본과 꼬리
    if(!q){ D(15,T+5,"#5e8fd6"); D(15,T+6,"#e8c34a"); }                                // 학교 배지
   } else { R(7,T,10,3,"#ffffff"); R(7,T+2,10,1,PL[0]); }                               // 등 뒤 세일러 깃
  } else {
   R(7,T+7,10,3,SK[0]); for(let i=0;i<5;i++) D(8+i*2,T+8,SK[1]); R(7,T+7,10,1,SK[1]);
   R(9,T,6,2,"#ffffff"); D(15,T+1,PL[1]); D(15,T+2,PL[0]); D(16,T+1,PL[0]);
  }
 }
 // ---------- 긴 생머리(어깨 아래까지) ----------
 if(H.hair==="long2"){
  const h1=hc[1], h0=hc[0], h2=hc[2];
  if(back){ R(6,T,12,7,h1); R(5,T,1,6,h0); R(18,T,1,6,h0); R(8,T+1,1,5,h2); R(13,T+1,1,4,h2); R(7,T+7,10,1,h0); }
  else if(side){ R(5,T,5,7,h1); R(4,T,1,6,h0); R(6,T+1,1,5,h2); R(5,T+7,4,1,h0); }
  else if(qd){ R(5,T,3,7,h1); R(5,T,1,7,h0); R(17,T,2,6,h1); R(18,T,1,6,h0); }
  else { R(5,T,2,7,h1); R(5,T,1,7,h0); R(17,T,2,7,h1); R(18,T,1,7,h0); }
 }
 // ---------- 팔 ----------
 const flask=(x,y)=>{ R(x,y,3,5,HC.C); R(x,y+2,3,3,HC.c); D(x,y+2,"#ffffff"); D(x+1,y-1,HC.C); };
 if(!side){
  const aL=back?-sw:sw, aR=-aL;
  if(q){ R(5,T+2+aL,2,6,Cw); R(5,T+8+aL,2,2,S[1]); }
  else { R(4,T+1+aL,2,7,CW); R(4,T+1+aL,1,7,Cw); R(4,T+8+aL,2,2,S[0]); }
  R(18,T+1+aR,2,7,CW); R(19,T+1+aR,1,7,Cv); R(18,T+8+aR,2,2,S[0]);
  if(back) flask(q?2:1,T+6+aL); else flask(20,T+6+aR);
 } else {
  const fx=11+sw*2;                         // 아래팔 위치(앞뒤로 흔들림)
  R(11,T+1,3,4,CW); R(fx,T+4,3,4,CW);
  R(11,T+1,1,4,Cv); R(fx,T+4,1,4,Cv); R(13,T+1,1,3,Cw); R(fx+2,T+4,1,4,Cw);
  R(fx,T+8,3,2,S[0]); flask(fx+3,T+5);
 }
 if(H.hair==="long2" && !back && !side){ const h1=hc[1],h0=hc[0],h2=hc[2]; const lx=qd?6:6, rx=qd?17:16;
  R(lx,T,2,6,h1); D(lx,T+6,h0); D(lx+1,T+1,h2); R(rx,T,2,5,h1); D(rx+1,T+5,h0); if(!qd) D(rx,T+1,h2); }
 if(H.chibi){ stampHead(P,H,dir,bob,st);
  if(H.hair==="ponyC" && H.ponyHigh){ const sw2=walking?[1,0,-1,0][fr]:0, h0=hc[0],h1=hc[1],h2=hc[2];   // 높이 묶은 포니테일
   if(back||qu){ const x=(qu?9:10)+sw2; R(x+1,bob+2,2,2,H.tie); R(x,bob+4,4,7,h1); R(x+1,bob+11,3,6,h1); R(x+1,bob+17,2,2,h0); R(x+1,bob+5,1,8,h2); R(x-1,bob+5,1,5,h0); R(x+4,bob+5,1,5,h0); }
   else if(side){ R(5,bob+1,2,2,H.tie); R(1+sw2,bob+2,5,3,h1); R(0+sw2,bob+5,4,6,h1); R(1+sw2,bob+11,3,4,h1); R(1+sw2,bob+15,2,2,h0); R(0+sw2,bob+5,1,6,h0); R(2+sw2,bob+3,1,8,h2); }
   else if(qd){ R(5,bob+1,2,2,H.tie); R(2+sw2,bob+2,4,3,h1); R(1+sw2,bob+5,3,7,h1); R(1+sw2,bob+12,2,2,h0); R(1+sw2,bob+5,1,7,h0); }
   else { R(18,bob+1,2,2,H.tie); R(19,bob+3,3,4,h1); R(20,bob+7,2,6,h1); R(20,bob+13,2,2,h0); R(21,bob+4,1,9,h0); }
  } else if(H.hair==="ponyC" && H.ponyLow){ const sw2=walking?[1,0,-1,0][fr]:0, h0=hc[0],h1=hc[1],h2=hc[2];   // 낮게 묶은 포니테일 (리본)
   if(back||qu){ const x=(qu?9:10)+sw2; R(x,bob+12,4,2,H.tie); D(x-1,bob+12,H.tie); D(x+4,bob+12,H.tie); R(x+1,bob+14,3,6,h1); R(x+1,bob+20,2,2,h0); R(x+2,bob+15,1,4,h2); }
   else if(side){ R(4,bob+12,2,2,H.tie); R(3+sw2,bob+14,3,6,h1); R(3+sw2,bob+20,2,2,h0); R(3+sw2,bob+14,1,6,h0); }
   else if(qd){ D(4,bob+13,H.tie); D(5,bob+13,H.tie); R(3+sw2,bob+14,2,5,h1); R(3+sw2,bob+19,2,1,h0); }
   else { D(19,bob+13,H.tie); D(20,bob+12,H.tie); R(20,bob+14,2,5,h1); R(20,bob+19,2,1,h0); }
  } else if(H.hair==="ponyC"){ const sw2=walking?[1,0,-1,0][fr]:0, h0=hc[0],h1=hc[1],h2=hc[2];
   if(back){ const x=10+sw2; R(x+1,bob+9,2,1,H.tie); R(x,bob+10,4,5,h1); R(x+1,bob+15,3,4,h1); R(x+1,bob+19,2,2,h0); R(x+1,bob+11,1,5,h2); R(x-1,bob+11,1,4,h0); R(x+4,bob+11,1,4,h0); }
   else if(side){ R(5,bob+6,2,2,H.tie); R(2+sw2,bob+7,4,4,h1); R(2+sw2,bob+11,3,5,h1); R(3+sw2,bob+16,2,2,h0); R(2+sw2,bob+8,1,8,h0); R(3+sw2,bob+8,1,5,h2); }
   else if(qd){ R(3+sw2,bob+6,3,6,h1); R(3+sw2,bob+12,2,3,h0); R(3+sw2,bob+6,1,8,h0); D(5,bob+5,H.tie); D(5,bob+6,H.tie); }
   else if(!back){ R(19,bob+6,2,2,H.tie); R(20,bob+8,2,5,h1); R(20,bob+13,2,2,h0); R(21,bob+8,1,6,h0); }   // 정면: 뒤로 묶은 머리가 살짝 보임
   else if(qu){ const x=8+sw2; R(x+1,bob+9,2,1,H.tie); R(x,bob+10,4,5,h1); R(x+1,bob+15,3,4,h1); R(x+1,bob+19,2,2,h0); R(x+1,bob+11,1,5,h2); }
  }
 } else {
 // ---------- 머리 ----------
 const hy=T-11;
 if(!side){
  R(7,hy,10,10,S[0]); R(6,hy+1,12,8,S[0]); R(16,hy+2,1,7,S[1]); R(8,hy+9,8,1,S[1]);
  if(!back&&!q){ R(5,hy+5,1,2,S[1]); R(18,hy+5,1,2,S[1]); }
  if(qd){ R(18,hy+5,1,2,S[0]); }
 } else {
  R(7,hy,10,10,S[0]); R(6,hy+1,12,8,S[0]); R(18,hy+5,1,2,S[0]); R(17,hy+6,2,1,S[1]);   // 코
 }
 // ---------- 얼굴 ----------
 const MC=H.lip||HC.m, BC=H.blush?"#f59aa8":HC.b;
 if(!back){
 const eyesF=(l,r,ey)=>{ const E=HC.e;
  const one=(x,o)=>{ const out=o<0?x-1:x+2, inn=o<0?x+1:x;
   if(H.bigEye){ R(x,ey-1,2,3,E); D(x,ey-1,"#ffffff"); D(inn,ey+1,"#6a5a8a"); if(H.sharp){ D(out,ey-1,E); D(out,ey-2,E); } }
   else if(H.sharp){ R(x,ey,2,1,E); D(out,ey,E); D(out,ey-1,E); D(inn,ey+1,E); }
   else { R(x,ey,2,2,E); D(x,ey,"#ffffff"); } };
  if(l!=null) one(l,-1); one(r,1); };
  const ey=hy+5;
  if(qd){
   if(st.blink){ R(10,ey+1,2,1,HC.e); R(15,ey+1,2,1,HC.e); }
   else eyesF(10,15,ey);
   D(9,ey+2,BC); D(17,ey+2,BC);  R(13,ey+3,2,1,MC); R(7,ey,2,2,S[1]);   // 귀
  } else if(!side){
   if(st.blink){ R(8,ey+1,2,1,HC.e); R(14,ey+1,2,1,HC.e); }
   else eyesF(8,14,ey);
   D(7,ey+2,BC); D(16,ey+2,BC);  R(11,ey+3,2,1,MC); if(H.blush){ D(10,ey+3,MC); D(13,ey+3,MC); R(11,ey+4,2,1,MC); R(11,ey+3,2,1,S[0]); }
  } else {
   if(st.blink) R(14,ey+1,2,1,HC.e); else eyesF(null,14,ey);
   D(16,ey+2,BC); R(16,ey+3,2,1,MC); R(10,ey,2,2,S[1]);    // 귀
  }
 }
 // ---------- 머리카락 ----------
 const hairTop=()=>{ R(7,hy-1,10,1,hc[1]); R(6,hy,12,3,hc[1]); R(5,hy+1,1,3,hc[0]); R(18,hy+1,1,3,hc[0]); R(8,hy,4,1,hc[2]); R(7,hy+1,2,1,hc[2]); };
 if(back){
  hairTop(); R(6,hy+3,12,6,hc[1]); R(5,hy+3,1,5,hc[0]); R(18,hy+3,1,5,hc[0]); R(7,hy+3,2,2,hc[2]);
  if(H.hair==="bob"||H.hair==="pony") { R(5,hy+8,14,2,hc[1]); }
  else R(8,hy+9,8,1,S[1]);
  if(H.hair==="spiky") for(const x of [7,10,13,16]) R(x,hy-2,2,1,hc[1]);
  if(qu){ R(17,hy+4,2,4,S[0]); R(18,hy+5,1,2,S[1]); D(16,hy+5,S[1]); if(H.hair==="bob") R(17,hy+3,2,4,hc[1]); }
 if(H.hair==="pony"){ const px=(qu?8:10)+swing; R(px,T-7,4,2,H.tie); R(px,T-5,4,3,hc[1]); R(px+1,T-2,3,3,hc[1]); R(px+1,T+1,2,2,hc[0]); R(px+1,T-5,1,4,hc[2]); }
 } else if(qd){
  hairTop(); R(6,hy+3,3,4,hc[1]); R(6,hy+7,2,2,hc[1]); R(9,hy+3,3,1,hc[1]); R(16,hy+3,2,1,hc[1]); R(18,hy+3,1,2,hc[1]);
  if(H.hair==="spiky"){ for(const x of [7,10,13,16]) R(x,hy-2,2,1,hc[1]); }
  if(H.hair==="bob"){ R(5,hy+3,3,7,hc[1]); R(5,hy+3,1,7,hc[0]); R(17,hy+3,2,6,hc[1]); R(10,hy+3,6,1,hc[1]); D(17,hy+3,H.pin); D(18,hy+2,H.pin); }
  if(H.hair==="pony"){ R(6,hy+3,2,6,hc[1]); R(17,hy+3,2,4,hc[1]); }
 } else if(!side){
  hairTop(); R(7,hy+3,3,1,hc[1]); R(14,hy+3,3,1,hc[1]); R(6,hy+3,1,3,hc[1]); R(17,hy+3,1,3,hc[1]);
  if(H.hair==="spiky"){ for(const x of [7,10,13,16]) R(x,hy-2,2,1,hc[1]); R(11,hy+3,2,1,hc[1]); }
  if(H.hair==="bob"){ R(5,hy+3,2,7,hc[1]); R(17,hy+3,2,7,hc[1]); R(5,hy+3,1,7,hc[0]); R(9,hy+3,6,1,hc[1]); D(16,hy+3,H.pin); D(17,hy+2,H.pin); }
  if(H.hair==="pony"){ R(5,hy+3,2,5,hc[1]); R(17,hy+3,2,5,hc[1]); R(9,hy+3,2,1,hc[1]); }
 } else {
  hairTop(); R(6,hy+3,6,4,hc[1]); R(6,hy+7,4,2,hc[1]); R(12,hy+3,5,1,hc[1]); R(7,hy+3,2,2,hc[2]);
  if(H.hair==="spiky") for(const x of [7,10,13]) R(x,hy-2,2,1,hc[1]);
  if(H.hair==="bob"){ R(6,hy+3,5,7,hc[1]); D(12,hy+2,H.pin); }
 }
 if(H.hair==="long"||H.hair==="wave"){ const BD=H.band||hc[2];   // 호선: 허리까지 오는 긴 생머리 + 머리띠
  if(back){ R(5,hy+3,14,13,hc[1]); R(5,hy+3,1,13,hc[0]); R(18,hy+3,1,13,hc[0]); R(9,hy+4,1,9,hc[2]); R(14,hy+5,1,7,hc[2]); R(6,hy+16,12,1,hc[0]); R(6,hy,12,1,BD); }
  else if(qd){ R(5,hy+3,3,12,hc[1]); R(5,hy+3,1,12,hc[0]); R(6,hy+5,1,7,hc[2]); R(17,hy+3,2,11,hc[1]); R(18,hy+4,1,10,hc[0]); R(9,hy+3,4,1,hc[1]); R(7,hy,11,1,BD); }
  else if(!side){ R(4,hy+3,3,12,hc[1]); R(17,hy+3,3,12,hc[1]); R(4,hy+3,1,12,hc[0]); R(19,hy+3,1,12,hc[0]); R(5,hy+5,1,7,hc[2]); R(18,hy+5,1,7,hc[2]); R(8,hy+3,3,1,hc[1]); R(6,hy,12,1,BD); }
  else { R(5,hy+3,6,13,hc[1]); R(5,hy+3,1,13,hc[0]); R(7,hy+5,1,8,hc[2]); R(6,hy,11,1,BD); }
 }
 if(H.hair==="wave"){ const h0=hc[0], h2=hc[2];   // 여림: 물결치는 긴 머리
  const xs = back?[4,19]: qd?[4,19]: side?[4,11]: [3,20];
  for(let j=0;j<12;j++){ const ph=(j%4)<2?0:1; xs.forEach((x,k)=>D(x+(k===0?-1:1)*ph,hy+4+j,h0)); }
  if(!side&&!back){ for(let j=0;j<10;j+=3){ D(5,hy+5+j,h2); D(18,hy+5+j,h2); } }
 }
 // ---------- 사진 캐릭터 전용 머리 ----------
 if(H.hair==="mop"){   // 상민: 둥근 바가지 머리 + 옆으로 넘긴 앞머리 한 가닥
  R(6,hy-2,12,1,hc[1]); R(5,hy-1,14,4,hc[1]); R(8,hy-2,4,1,hc[2]);
  if(back){ R(5,hy+3,14,6,hc[1]); R(5,hy+3,1,5,hc[0]); R(18,hy+3,1,5,hc[0]); R(7,hy,3,2,hc[2]); }
  else if(qd){ R(6,hy+3,9,1,hc[1]); R(6,hy+4,3,3,hc[1]); R(14,hy+3,2,2,hc[1]); R(17,hy+2,2,3,hc[1]); R(9,hy,4,1,hc[2]); }
  else if(!side){ R(5,hy+3,9,1,hc[1]); R(5,hy+4,2,3,hc[1]); R(17,hy+3,2,3,hc[1]); R(13,hy+3,2,2,hc[1]); R(8,hy,4,1,hc[2]); D(14,hy+3,hc[2]); }
  else { R(5,hy+3,8,4,hc[1]); R(6,hy+7,4,2,hc[1]); R(13,hy+3,5,1,hc[1]); R(17,hy+4,1,1,hc[1]); R(7,hy,3,1,hc[2]); }
 }
 if(H.hair==="hime"){   // 소희: 일자 앞머리 + 어깨까지 오는 단발, 끝이 살짝 바깥으로
  R(6,hy-2,12,1,hc[1]); R(5,hy-1,14,4,hc[1]); R(9,hy-1,4,1,hc[2]);
  if(back){ R(4,hy+3,16,9,hc[1]); R(4,hy+3,1,9,hc[0]); R(19,hy+3,1,9,hc[0]); D(4,hy+11,hc[2]); D(19,hy+11,hc[2]); R(6,hy+12,12,1,hc[1]); }
  else if(qd){ R(7,hy+3,11,2,hc[1]); R(4,hy+3,4,9,hc[1]); R(4,hy+3,1,9,hc[0]); D(4,hy+11,hc[2]); R(17,hy+3,3,8,hc[1]); D(19,hy+10,hc[2]); R(10,hy+3,5,1,hc[0]); }
  else if(!side){ R(6,hy+3,12,2,hc[1]); R(7,hy+4,10,1,hc[0]); R(4,hy+3,3,9,hc[1]); R(17,hy+3,3,9,hc[1]); R(4,hy+3,1,9,hc[0]); R(19,hy+3,1,9,hc[0]); D(4,hy+11,hc[2]); D(19,hy+11,hc[2]); }
  else { R(4,hy+3,9,9,hc[1]); R(4,hy+3,1,9,hc[0]); D(4,hy+11,hc[2]); R(13,hy+3,5,2,hc[1]); R(14,hy+4,4,1,hc[0]); }
 }
 // ---------- 안경 ----------
 if(H.glasses && !back){ const ey=hy+5, G0="#1b1620", L0="rgba(220,240,255,.0)";
  // 동그란 안경 안에 세로로 긴 눈(키링 캐릭터처럼)
  const lens=(x,ex)=>{ R(x+1,ey-1,2,1,G0); R(x+1,ey+2,2,1,G0); R(x,ey,1,2,G0); R(x+3,ey,1,2,G0); R(x+1,ey,2,2,"#fff6ea");
   if(st.blink) R(x+1,ey+1,2,1,HC.e); else { R(ex,ey,1,2,HC.e); } };
  if(qd){ lens(9,11); lens(14,15); D(13,ey,G0); R(7,ey,2,1,G0); }
  else if(!side){ lens(7,9); lens(13,14); R(11,ey,2,1,G0); R(5,ey,2,1,G0); R(17,ey,2,1,G0); }
  else { lens(13,15); R(10,ey,3,1,G0); }
 }
 // ---------- 고글(이마 위) ----------
 const gy=hy+1;
 if(!H.glasses && !H.coat && !H.wear){
 if(back){ R(5,gy+1,14,1,HC.F); if(qu){ R(17,gy,2,3,HC.F); D(18,gy+1,HC.G); } }
 else if(qd){ R(5,gy+1,14,1,HC.F); R(9,gy,4,3,HC.F); R(14,gy,4,3,HC.F); R(10,gy+1,2,1,HC.G); R(15,gy+1,2,1,HC.G); D(10,gy+1,HC.g); D(15,gy+1,HC.g); }
 else if(!side){ R(5,gy+1,14,1,HC.F); R(7,gy,4,3,HC.F); R(13,gy,4,3,HC.F); R(8,gy+1,2,1,HC.G); R(14,gy+1,2,1,HC.G); D(8,gy+1,HC.g); D(14,gy+1,HC.g); }
 else { R(6,gy+1,12,1,HC.F); R(13,gy,4,3,HC.F); R(14,gy+1,2,1,HC.G); D(14,gy+1,HC.g); }
 }
 }
 outline(P,K_OUT);
 return P;
}
function buildHeroSet(H){
 const mk=(dir,fr,st={})=>heroPix(H,dir,fr,st).canvas(2);
 const tint=(src)=>{ const c=document.createElement("canvas"); c.width=src.width; c.height=src.height; const x=c.getContext("2d"); x.drawImage(src,0,0); x.globalCompositeOperation="source-atop"; x.fillStyle="rgba(255,70,70,.7)"; x.fillRect(0,0,c.width,c.height); return c; };
 const set={};
 const DIRS=["down","dside","side","uside","up"].concat(H.cat?["dsideL","sideL","usideL"]:[]);
 for(const dir of DIRS){
  set[dir]={walk:[0,1,2,3].map(f=>mk(dir,f)), idle:[mk(dir,-1,{}),mk(dir,-1,{breath:1})], blink:mk(dir,-1,{blink:1})};
 }
 set.red=new Map(); for(const dir of DIRS) for(const c of [...set[dir].walk,...set[dir].idle,set[dir].blink]) set.red.set(c,tint(c));
 return set;
}
const HERO_SETS={};
function heroSet(id){ if(!HERO_SETS[id]) HERO_SETS[id]=buildHeroSet(HEROES.find(h=>h.id===id)||HEROES[0]); return HERO_SETS[id]; }

// ================= 시작 화면 =================
function chip(text, on, onclick, cls="chip"){ const b=document.createElement("button"); b.className=cls+(on?" on":""); b.innerHTML=text; b.onclick=()=>{audioInit(); onclick(b)}; return b; }
function pool(){ return QDATA[sel.grade].q.filter(q=>sel.units.has(q[0]-1) && sel.levels.has(q[1])); }

// ================= 캔버스 =================
let cv = document.getElementById("game"), ctx = cv.getContext("2d");   // 로비 무기 미리보기가 잠깐 바꿔 쓰고 돌려놓아요
let VW=0, VH=0, DPR=1, SCALE=1;
function resize(){
 DPR = Math.min(window.devicePixelRatio||1, 2);
 cv.width = Math.floor(innerWidth*DPR); cv.height = Math.floor(innerHeight*DPR);
 SCALE = Math.max(.6, Math.min(1.8, Math.min(innerWidth/1000, innerHeight/640)));
 VW = innerWidth/SCALE; VH = innerHeight/SCALE; // 보이는 월드 크기
}
addEventListener("resize", resize); resize();

// ================= 입력 =================
const keys = {};
addEventListener("keydown", e=>{
 if(e.target && e.target.tagName==="INPUT" && e.target.type!=="range") return;
 if(e.code) keys[e.code] = true;   // 한/영 상태와 관계없이 같은 자판 위치로 인식
 if(!document.getElementById("menu").classList.contains("hidden") && document.getElementById("rankOv").classList.contains("hidden") && document.getElementById("guideOv").classList.contains("hidden") && e.key==="Enter"){ menuStart(); e.preventDefault(); return; }
 if(G && G.mode==="quiz") quizKey(e);
 else if(G && G.mode==="cards") cardKey(e);
 else if(G && G.mode==="slot"){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); closeSlot(); } }
 else if(G && (G.mode==="play"||G.mode==="coach") && /^(Digit|Numpad)[1-5]$/.test(e.code)) setMain(Object.keys(G.weapons)[+e.code.slice(-1)-1]);
 else if(G && (G.mode==="play"||G.mode==="coach") && e.code==="Space"){ e.preventDefault(); cycleMain(); }
 else if(G && (e.key==="p"||e.key==="P"||e.key==="Escape")){ if(G.mode==="play") pauseGame(); else if(G.mode==="pause") resumeGame(); }
 if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(e.key.toLowerCase())) e.preventDefault();
});
function clearKeys(){ for(const k in keys) keys[k]=false; }
addEventListener("keyup", e=>{ if(e.code) keys[e.code] = false; if(e.key==="Shift"||e.key==="HangulMode"||e.key==="Process") clearKeys(); });
addEventListener("blur", ()=>{ clearKeys(); if(G&&G.mode==="play") pauseGame(); });
document.addEventListener("visibilitychange", ()=>{ if(document.hidden){ clearKeys(); if(G&&G.mode==="play") pauseGame(); } });
const drag = {on:false, sx:0, sy:0, x:0, y:0, id:null};
cv.addEventListener("pointerdown", e=>{ drag.on=true; drag.id=e.pointerId; drag.sx=drag.x=e.clientX; drag.sy=drag.y=e.clientY; try{cv.setPointerCapture(e.pointerId)}catch(_){} });
cv.addEventListener("pointermove", e=>{ if(drag.on && e.pointerId===drag.id){ drag.x=e.clientX; drag.y=e.clientY; } });
const endDrag = e=>{ if(e.pointerId===drag.id) drag.on=false; };
cv.addEventListener("pointerup", endDrag); cv.addEventListener("pointercancel", endDrag); cv.addEventListener("lostpointercapture", endDrag);

// ================= 유틸 =================
const rnd=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist2=(a,b)=>{const dx=a.x-b.x, dy=a.y-b.y; return dx*dx+dy*dy;};
function shuffle(a){ for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; }
function fmt(t){ t=Math.max(0,Math.floor(t)); return `${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`; }
function esc(s){ return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }

// ================= 게임 시작 =================
// 반별 대회 기록 조건: 모든 단원·모든 수준
function isContest(){ return sel.units.size===QDATA[sel.grade].units.length && [1,2,3].every(l=>sel.levels.has(l)); }
// ================= 이어하기 (중간 저장) =================
// 같은 기기·같은 브라우저에서 오늘 안에 다시 들어오면 이어서 할 수 있어요.
const SAVE_KEY="germ2-save";
const SAVE_SKIP=new Set(["enemies","shots","pools","gems","chests","fx","texts","bolts","ebullets","hazards","drops","mobShots","emo","revFx","amb","_chs","__stuck","shake","stage","mode","wbc","sinks","gad","gad2"]);
function todayStr(){ const d=new Date(); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); }
function qIdx(q){ return QDATA[G.grade].q.indexOf(q); }
function clearSave(){ try{ localStorage.removeItem(SAVE_KEY); }catch(e){} }
function loadSave(){ try{ const S=JSON.parse(localStorage.getItem(SAVE_KEY)||"null"); if(!S||!S.g) return null; if(S.day!==todayStr()){ clearSave(); return null; } return S; }catch(e){ return null; } }
function saveRun(){
 if(!G||G.raid||G.over||G.cleared||G.mode==="end") return;
 try{
  const g={};
  for(const [k,v] of Object.entries(G)){ if(SAVE_SKIP.has(k)) continue;
   if(k==="qpool") g[k]=v.map(qIdx);
   else if(k==="qused") g[k]=[...v].map(qIdx);
   else if(k==="uSeen") g[k]=[...v];
   else if(k==="weapons"){ g[k]={}; for(const [wk,w] of Object.entries(v)) g[k][wk]={lv:w.lv,cd:w.cd||0,ang:w.ang||0}; }
   else if(k==="p"){ const p={}; for(const [pk,pv] of Object.entries(v)) if(typeof pv!=="object"||pk==="face") p[pk]=pv; g.p=p; }
   else g[k]=v;
  }
  let pend=null;
  if(G.mode==="quiz" && curQ && curQ.q){
   if(qAnswered) pend={t:"reward", item:curQ.item, ok:curQ.ok};
   else { const bs=choiceBtns(); pend={t:"quiz", item:curQ.item, qi:qIdx(curQ.q), order:curQ.order, review:curQ.review, el:Math.min(90,(performance.now()-curQ.t0)/1000),
    halfUsed:!!curQ.halfUsed, usedAnswer:!!curQ.usedAnswer, retried:!!curQ.retried, asking:!!curQ.asking, pw:curQ.pendingWrong,
    gone:bs.map((b,j)=>b.classList.contains("gone")?j:-1).filter(j=>j>=0), wrong:bs.map((b,j)=>b.classList.contains("wrong")&&!(curQ.asking&&j===curQ.pendingWrong)?j:-1).filter(j=>j>=0)}; }
  } else if(G.mode==="cards" && curCards.length) pend={t:"cards", cards:curCards, title:document.getElementById("cTitle").textContent, fin:!!cardDone};
  else if(G.mode==="slot" && slot) pend={t:"slot", ok:slot.ok, pick:slot.pick};
  const bosses=G.enemies.filter(e=>e.type==="boss"&&!e.dead&&e.hp>0).map(e=>({k:e.k,hp:e.hp,res:e.res}));
  const S={v:1, day:todayStr(), at:Date.now(), sel:{grade:sel.grade, units:[...sel.units], levels:[...sel.levels], stage:sel.stage, weapon:sel.weapon, hero:sel.hero}, g, pend, bosses, queue:quizQueue.slice()};
  localStorage.setItem(SAVE_KEY, JSON.stringify(S));
 }catch(e){}
}
setInterval(()=>{ if(G && (G.mode==="play"||G.mode==="pause")) saveRun(); }, 3000);
addEventListener("pagehide", ()=>saveRun());
document.addEventListener("visibilitychange", ()=>{ if(document.hidden) saveRun(); });
function resumeRun(){
 const S=loadSave(); if(!S){ buildMenu(); return; }
 const s0=S.sel; sel.grade=s0.grade; sel.units=new Set(s0.units); sel.levels=new Set(s0.levels); sel.stage=s0.stage; sel.weapon=s0.weapon; if(HEROES.some(h=>h.id===s0.hero)) sel.hero=s0.hero;
 startGame(true); if(!G) return;
 const g=S.g, Q=QDATA[g.grade].q, toQ=a=>(a||[]).map(i=>Q[i]).filter(Boolean);
 for(const [k,v] of Object.entries(g)){
  if(k==="qpool") G[k]=toQ(v);
  else if(k==="qused") G[k]=new Set(toQ(v));
  else if(k==="uSeen") G[k]=new Set(v);
  else if(k==="weapons"){ G.weapons={}; for(const [wk,w] of Object.entries(v)) G.weapons[wk]={lv:w.lv,cd:w.cd,ang:w.ang,hits:new Map()}; }
  else if(k==="p") Object.assign(G.p, v);
  else G[k]=v;
 }
 if(!G.qpool.length) G.qpool=shuffle(pool());
 G.stage=STAGES[G.stageIdx]; for(const m of G.mutOn){ G.mut.push({qi:m.qi,n:m.n,at:G.t+4}); } G.mutOn=[]; buildWbar();
 G.resumes=(g.resumes||0)+1; G.pname=G.pname||menuName();
 G.p.inv=3; G.p.hp=Math.max(1,G.p.hp);
 for(const b of S.bosses||[]){ const fa=G.finalAt; spawnBoss(b.k); G.finalAt=fa; const e=G.enemies[G.enemies.length-1]; e.hp=Math.min(e.maxhp,b.hp); e.res=b.res; }
 quizQueue=S.queue||[];
 G.mode="play"; last=performance.now();
 G.texts.push({x:G.p.x,y:G.p.y-40,txt:`이어하기! (${G.resumes}회째) 3초 무적`,life:2.4,col:"#7dd3ff"});
 const P=S.pend;
 if(P && P.t==="quiz" && Q[P.qi]){
  openQuiz(P.item,{q:Q[P.qi],order:P.order,review:P.review,el:P.el});
  curQ.halfUsed=P.halfUsed; curQ.usedAnswer=P.usedAnswer; curQ.retried=P.retried;
  const bs=choiceBtns(); P.gone.forEach(j=>{ bs[j].disabled=true; bs[j].classList.add("gone"); }); P.wrong.forEach(j=>{ bs[j].disabled=true; bs[j].classList.add("wrong"); });
  if(P.usedAnswer){ bs[curQ.ans].classList.add("hint"); }
  renderQItems();
  if(P.asking && P.pw!=null) answer(P.pw);
 } else if(P && P.t==="reward"){ curQ={q:null,item:P.item,ok:P.ok}; qAnswered=true; giveReward(); }
 else if(P && P.t==="cards"){ G.mode="cards"; drag.on=false; curCards=P.cards; cardDone=P.fin?()=>{ if(G.bossKilled>=BOSS_ROUNDS) return winGame(); }:null; drawCards(P.title); document.getElementById("cardOv").classList.remove("hidden"); }
 else if(P && P.t==="slot"){ giveBuff(P.ok, P.pick); nextModal(); }
 else nextModal();
 saveRun();
}
function renderResume(){
 const box=document.getElementById("resumeBox"); if(!box) return; box.innerHTML="";
 const S=loadSave(); if(!S) return;
 const g=S.g, H=HEROES.find(h=>h.id===S.sel.hero)||HEROES[0], st=STAGES[g.stageIdx||0]||STAGES[0];
 const acc=g.quizTotal?Math.round(g.quizRight/g.quizTotal*100)+"%":"-";
 const tm=new Date(S.at), hm=String(tm.getHours()).padStart(2,"0")+":"+String(tm.getMinutes()).padStart(2,"0");
 box.innerHTML=`<div class="rsCard"><canvas width="48" height="62"></canvas><div class="inf"><b>💾 이어하기</b>${g.contest?' <span class="cbadge">대회</span>':""}${g.resumes?` <span class="rsbadge">이어하기 ${g.resumes}회</span>`:""}
  <div>${H.name} · Lv.${g.lvl} · ROUND ${Math.min(BOSS_ROUNDS,(g.bossKilled||0)+1)} · ${fmt(g.t)} · 정답률 ${acc}</div><div style="opacity:.7">${S.sel.grade}학년 · ${st.name} · ${hm} 저장 · 오늘까지 유효</div></div>
  <div style="display:flex;flex-direction:column;gap:5px"><button id="rsGo">이어하기</button><button class="no" id="rsNo">지우기</button></div></div>`;
 const cx=box.querySelector("canvas").getContext("2d"); cx.imageSmoothingEnabled=false; cx.drawImage(heroSet(H.id).down.idle[0],0,0);
 document.getElementById("rsGo").onclick=resumeRun;
 document.getElementById("rsNo").onclick=()=>{ if(confirmClear()){ clearSave(); renderResume(); } };
}
function confirmClear(){ const b=document.getElementById("rsNo"); if(b.dataset.sure){ return true; } b.dataset.sure=1; b.textContent="한 번 더 누르면 삭제"; return false; }
// 메뉴에서 적은 이름: 엔딩 칠판과 기록 등록 칸에 그대로 써요
function cleanName(v){ return String(v||"").trim().replace(/\s+/g," ").slice(0,10); }
function savedName(){ try{ return cleanName(localStorage.getItem("germ2-name")); }catch(e){ return ""; } }
function menuName(){ const n=cleanName(document.getElementById("playerName").value); try{ localStorage.setItem("germ2-name",n); }catch(e){} return n; }
function boardName(){ const n=(G&&G.pname)||savedName(); return n ? (n.replace(/^\d+\s*번?\s*/,"")||n) : ""; }   // 칠판에는 번호를 빼고 이름만
{ const el=document.getElementById("playerName"); el.value=savedName(); el.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); el.blur(); } }); }
function newState(p,st,opt){ return {
  mode:"play", t:0, pname:menuName(), grade:sel.grade, stage:st, stageIdx:opt.raid?2:0,
  p:{x:0,y:0,r:14,hp:120,maxhp:120,spd:170,inv:0,face:{x:1,y:0},flip:false,regen:.6,walk:0},
  lvl:1, xp:0, need:xpNeed(1), pendingLv:0,
  weapons:{}, passives:{}, evolved:{},
  enemies:[], shots:[], pools:[], gems:[], chests:[], fx:[], texts:[], bolts:[], ebullets:[], hazards:[], drops:[], items:{half:0,retry:0,answer:0}, uSeen:new Set(), wbc:[], sinks:[],
  spawnAcc:0, chestTimer:25, nextBoss:BOSS_INTERVAL, bossSpawned:0, bossKilled:0,
  kills:0, quizRight:0, quizTotal:0, quizTime:0, wrongs:[], qpool:shuffle(p.slice()), qused:new Set(),
  cdmul:1, dmgmul:1, areamul:1, durmul:1, magnet:110, buffs:{atk:0,spd:0,inv:0,rapid:0,coin2:0}, score:0, shake:0, cleared:false, over:false,
 } }
function startGame(resuming, opt={}){
 audioInit();
 if(!resuming && !opt.raid) clearSave();
 const p = pool();
 if(!p.length){ buildMenu(); return; }
 const st = STAGES[opt.raid?2:0];
 G = newState(p,st,opt);
 G.rid=Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36); G.contest = isContest()&&!opt.daily; G.gad2=[]; G.rx={cd:{},n:0}; if(opt.daily){ G.daily=opt.daily; if(opt.daily.id==="rush") G.nextBoss=45; }
 initRules(opt);
 addWeapon(sel.weapon);
 buildWbar();
 hideAll(); document.getElementById("topbtns").classList.remove("hidden");
 musicStart();
 last = performance.now();
}
function xpNeed(l){ return Math.max(3, Math.floor((4 + l*3 + 0.06*Math.pow(l,3.2))*XPMUL)); }
function hideAll(){ ["menu","quizOv","cardOv","pauseOv","resultOv","rankOv"].forEach(id=>document.getElementById(id).classList.add("hidden")); }

// ================= 무기 =================
function addWeapon(k){ G.weapons[k] = {lv:1, cd:0, ang:0, hits:new Map()}; }
function W(k){ return G.weapons[k]; }
function recalcPassives(){
 const P=G.passives, lv=k=>P[k]||0;
 G.dmgmul = 1 + .10*lv("prism");
 G.cdmul = Math.pow(.93, lv("catalyst"));
 G.areamul = 1 + .10*lv("coil");
 G.p.spd = 170 * (1 + .08*lv("shoes"));
 G.durmul = 1 + .12*lv("capacitor");
 const newMax = 120 + 15*lv("vitamin");
 if(newMax>G.p.maxhp){ G.p.hp += newMax-G.p.maxhp; }
 G.p.maxhp = newMax; G.p.regen = .6 + .3*lv("vitamin");
 G.magnet = 110 * (1 + .3*lv("magnet"));
}
function nearestEnemies(n, maxD=99999){
 const p=G.p; const arr=[];
 for(const e of G.enemies){ let d=dist2(e,p); if(d<maxD*maxD){ if(e.under) continue; if(e.type==="boss") d*=.03; arr.push([d,e]); } }
 arr.sort((a,b)=>a[0]-b[0]); return arr.slice(0,n).map(a=>a[1]);
}
function accNow(){ return G.quizTotal ? G.quizRight/G.quizTotal : 1; }
function accMul(){ return G.quizTotal<3 ? 1 : clamp(.55+.55*accNow(), .55, 1.1); }
function shielded(e){ return e.type==="boss" && e.k===BOSS_ROUNDS && accNow()<CLEAR_ACC; }
// 정답률이 낮을수록 보호막이 단단해진다 (50% 이하 0.15배 ~ 79% 약 0.6배)
function shieldFactor(){ return clamp(.15+1.5*(accNow()-.5), .15, .6); }
// 치명타 1.5배·12% → 평균 화력이 약 6% 오르므로, 몹·보스 체력도 HP_TUNE만큼 올려 난이도를 맞춰요
const CRIT_MUL = 1.5, HP_TUNE = 1.06;
function hurtEnemy(e,dmg,kb,src,wk){
 if(e.dead||e.under||!inReach(e)) return;
 dmg=weaponRule(e,dmg,wk); react(e,wk); if(e.dead) return;
 dmg*=accMul(); if(G.buffs&&G.buffs.atk>0) dmg*=1.6; if(shielded(e)){ dmg*=shieldFactor(); e.shieldHit=.15; }
 // 치명타: 12% 확률로 1.5배
 const crit = Math.random()<.12+.05*(G.passives.goggles||0); if(crit) dmg*=CRIT_MUL;
 if(e.type==="boss"){ if(e.tired>0) dmg*=TIRED.dmg; dmg=bossGuard(e,dmg); }
 if(e.raid){ G.raid.dmg+=dmg; e.hp=e.maxhp; } else e.hp-=dmg; const fresh=!(e.hitT>0); e.hitT=.12; e.squash=.14;
 if(kb && e.type!=="boss"){ const s=src||G.p; const a=Math.atan2(e.y-s.y,e.x-s.x), f=crit?240:170; e.kb.x+=Math.cos(a)*f; e.kb.y+=Math.sin(a)*f; }
 // 맞는 순간 작은 불꽃 + 섬광 + 톡 소리
 if(fresh||crit){ const s=src||G.p, a=Math.atan2(e.y-s.y,e.x-s.x), hx=e.x-Math.cos(a)*e.r*.6, hy=e.y-Math.sin(a)*e.r*.6;
  for(let i=0;i<(crit?7:3);i++){ const b=a+rnd(-.9,.9), v=rnd(90,crit?320:200); G.fx.push({kind:"spark",x:hx,y:hy,vx:Math.cos(b)*v,vy:Math.sin(b)*v,life:.22,T:.22,col:crit?"#ffd84a":"#fff6d8"}); }
  G.fx.push({kind:"hit",x:hx,y:hy,r:crit?16:10,life:.1,T:.1,col:crit?"#ffd84a":"#ffffff"});
  SFX.hit(crit); if(crit) G.shake=Math.max(G.shake,.08); }
 if(crit) e.critHit=true;
 // 데미지 숫자: 매번 띄우되, 아주 짧은 사이(0.12초)에 들어온 피해는 합쳐서 한 번에 보여 줘요
 e.dmgAcc=(e.dmgAcc||0)+dmg; if(!(e.dmgT>0) || e.hp<=0) showDmg(e);
 if(e.hp<=0) killEnemy(e,wk); else if(e.type==="boss") shellCheck(e);
}
function mobShot(e,ang,spd,o={}){ if(G.ebullets.length>140 || G.mobShots>45) return; G.mobShots=(G.mobShots||0)+1; G.ebullets.push(Object.assign({x:e.x,y:e.y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,r:6,dmg:e.dmg*.8,life:3.2,col:mobCol(e.type),mob:true},o)); }
function showDmg(e){ const v=Math.round(e.dmgAcc||0); e.dmgAcc=0; e.dmgT=.12; if(v<=0) return; const c=e.critHit; e.critHit=false;
 const rs=e.resHit>0; G.texts.push({x:e.x+rnd(-10,10),y:e.y-e.r-rnd(0,6),txt:v,life:c?.8:.6,T:c?.8:.6,dmg:true,crit:c,vx:rnd(-25,25),col:rs?"#9a93ad":c?"#ffd84a":v>40?"#ffe9a6":"#fff"}); if(G.texts.length>160) G.texts.splice(0,G.texts.length-160); }
function killEnemy(e,wk){
 if(e.raid) return;
 e.dead=true; onKill(e,wk); G.kills++; G.score+=e.type==="boss"?1000*e.k:10;
 { const col=e.type==="boss"?e.col:mobCol(e.type), big=e.r>=16;
  for(let i=0;i<(big?14:9);i++){ const a=Math.random()*7, v=rnd(80,big?260:190); G.fx.push({kind:"spark",x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.45,T:.45,col:i%3?col:"#ffffff"}); }
  G.fx.push({kind:"ring",x:e.x,y:e.y,r:e.r*.5,R:e.r*(big?2.6:2),life:.22,T:.22,col}); G.fx.push({kind:"puff",x:e.x,y:e.y,r:e.r*.7,life:.3,T:.3});
  if(big && e.type!=="boss") G.shake=Math.max(G.shake,.07); if(e.type!=="boss") SFX.pop(); }
 if(e.type==="split" && !e.small){ for(const s of [-1,1]) G.enemies.push({x:e.x+s*12,y:e.y,type:"split",small:true,res:e.res,seed:Math.random()*3,r:11,hp:e.maxhp*.3,maxhp:e.maxhp*.3,spd:e.spd*1.35,dmg:e.dmg*.6,xp:2,hitT:0,slow:0,kb:{x:s*160,y:0},st:2}); }
 if(e.type==="boss"){
  if(e.born!==undefined) (G.bt=G.bt||{})[e.k]=Math.round((G.t-e.born)*10)/10;
  G.bossKilled++; G.shake=.6;
  for(let i=0;i<40;i++) G.fx.push({kind:"spark",x:e.x,y:e.y,vx:rnd(-300,300),vy:rnd(-300,300),life:.9,T:.9,col:e.col});
  for(let i=0;i<12;i++) G.gems.push({x:e.x+rnd(-50,50),y:e.y+rnd(-50,50),v:5});
  G.ebullets = []; G.hazards = G.hazards.filter(h=>h.boss!==e);
  if(e.k>=BOSS_ROUNDS){ if(e.k===HID.k) hiddenEnd(true); winGame(); return; }   // 최종 보스는 보상 퀴즈 없이 바로 클리어
  const cd=rollBossCard(); if(cd) G.drops.push({x:e.x,y:e.y,id:cd,t:0});
  queueQuiz("boss", e.k);
 } else if(e.type==="mutant"){ onMutantKill(e);
 } else {
  if(Math.random()<.02) SFX.kill();
  G.gems.push({x:e.x,y:e.y,v:e.xp*(G.raid?RAID.xp:1)});
  if(Math.random()<.006) G.gems.push({x:e.x+8,y:e.y,v:0,heal:true});
 }
}

// ================= 보급 상자 =================
function spawnChest(){
 const p=G.p; const a=Math.random()*Math.PI*2, R=rnd(260,420);
 let x=p.x+Math.cos(a)*R, y=p.y+Math.sin(a)*R;
 G.chests.push({x,y,t:0});
}

// ================= 퀴즈 =================
// ================= 보스 드랍 카드(퀴즈 도우미) =================
// 보스를 잡으면 반반 30%, 다시 풀기 30%, 정답 5% 확률로 카드 1장이 떨어져요(35%는 없음).
const QCARDS = {
 half:  {name:"반반 카드",     ch:"반", col:"#5fd0ff", rate:.30, desc:"퀴즈에서 오답 보기 2개를 지워요."},
 retry: {name:"다시 풀기 카드", ch:"재", col:"#7dffb0", rate:.30, desc:"틀렸을 때 한 번 더 고를 수 있어요. 다시 골라 맞히면 정답으로 쳐요."},
 answer:{name:"정답 카드",     ch:"정", col:"#ffd84a", rate:.05, desc:"정답 보기를 빛나게 알려 줘요. 이 카드를 쓴 문제는 정답률에 들어가지 않아요."},
};
function rollBossCard(){ let r=Math.random(); for(const [id,c] of Object.entries(QCARDS)){ if(r<c.rate) return id; r-=c.rate; } return null; }
function drawCardIcon(x, cx, cy, id, sc=1){   // 작은 카드 그림(게임 화면·도감 공용)
 const c=QCARDS[id], w=18*sc, h=24*sc;
 x.fillStyle="#120c1d"; x.fillRect(cx-w/2-2*sc,cy-h/2-2*sc,w+4*sc,h+4*sc);
 x.fillStyle=c.col; x.fillRect(cx-w/2,cy-h/2,w,h);
 x.fillStyle="rgba(255,255,255,.55)"; x.fillRect(cx-w/2,cy-h/2,w,3*sc); x.fillStyle="rgba(0,0,0,.25)"; x.fillRect(cx-w/2,cy+h/2-3*sc,w,3*sc);
 x.fillStyle="#1a1426"; x.font=`${Math.round(14*sc)}px 'Do Hyeon', sans-serif`; x.textAlign="center"; x.textBaseline="middle"; x.fillText(c.ch,cx,cy+1*sc); x.textBaseline="alphabetic";
}
let quizQueue=[];
function queueQuiz(kind, k){ quizQueue.push({kind,k}); }
function pickQuestion(kind, item){
 if(kind==="mutant" && item && QDATA[G.grade].q[item.qi]) return QDATA[G.grade].q[item.qi];   // 변이균은 틀렸던 그 문제를 다시 내요

  // 라운드가 올라갈수록 높은 수준이 나올 확률을 높인다(선택한 수준 안에서)
 const r = Math.min(BOSS_ROUNDS, G.bossKilled+1);
 const pref = r<=3?1:(r<=7?2:3);
 let cand = G.qpool.filter(q=>!G.qused.has(q));
 if(!cand.length){ G.qused.clear(); cand=G.qpool.slice(); }
 // 단원 돌려가며 출제: 모든 단원이 한 번씩 나오기 전까지는 이미 나온 단원을 피해요
 if(!G.uSeen) G.uSeen=new Set();
 let uc=cand.filter(q=>!G.uSeen.has(q[0]));
 if(!uc.length){ G.uSeen.clear(); uc=cand.filter(q=>q[0]!==G.uLast); if(!uc.length) uc=cand; }
 cand=uc;
 const prefC = cand.filter(q=>q[1]===pref);
 const useC = (prefC.length && Math.random()<(kind==="boss"?.7:.5)) ? prefC : cand;
 const q = useC[Math.floor(Math.random()*useC.length)];
 G.qused.add(q); G.uSeen.add(q[0]); G.uLast=q[0]; return q;
}
let curQ=null, qAnswered=false;
function openQuiz(item, fixed){ clearKeys(); document.getElementById("buffBanner").classList.remove("go");
 G.mode="quiz"; drag.on=false;
 const q=fixed?fixed.q:pickQuestion(item.kind,item), isReview=item.kind==="mutant";
 // 보기 순서를 매번 섞는다 (이어하기면 저장된 순서 그대로)
 const order=fixed?fixed.order.slice():shuffle([0,1,2,3]);
 curQ={q,item,order,ans:order.indexOf(q[4]),t0:performance.now()-(fixed&&fixed.el||0)*1000,review:isReview};
 qAnswered=false;
 document.getElementById("qTitle").textContent = item.kind==="boss" ? `ROUND ${item.k} 보스 격파! 퀴즈` : item.kind==="level" ? `레벨 업! Lv.${item.k} 퀴즈` : item.kind==="mutant" ? "🧬 변이균 격파! 틀렸던 문제 다시 풀기" : item.kind==="prep" ? `출격 준비 퀴즈 ${item.k} / ${RAID.prep}` : "보급 상자 퀴즈";
 document.getElementById("qUnit").textContent = shortOf(G.grade, q[0]);
 const rv=document.getElementById("qReview"); rv.classList.toggle("hidden",!isReview);
 const lvEl=document.getElementById("qLv"); lvEl.textContent=LVN[q[1]]; lvEl.className="tag lv"+q[1];
 document.getElementById("qText").textContent = q[2];
 const box=document.getElementById("qChoices"); box.innerHTML="";
 order.forEach((oi,i)=>{ const b=document.createElement("button"); b.className="choice"; b.innerHTML=`<span class="n">${i+1}</span><span>${esc(q[3][oi])}</span>`; b.onclick=()=>answer(i); box.appendChild(b); });
 document.getElementById("qFeed").innerHTML="";
 document.getElementById("qNext").classList.add("hidden");
 renderQItems();
 document.getElementById("quizOv").classList.remove("hidden");
 if(!fixed) saveRun();
}
function renderQItems(){
 const box=document.getElementById("qItems"); box.innerHTML="";
 if(qAnswered || curQ.asking) return;
 const mk=(id,label,fn,dis)=>{ const n=G.items[id]; if(!n) return; const b=document.createElement("button"); b.innerHTML=`${label}<span class="cnt">×${n}</span>`; b.disabled=!!dis; b.onclick=fn; box.appendChild(b); };
 mk("half",'✂️ 반반 카드',useHalf,curQ.halfUsed);
 mk("answer",'💡 정답 카드',useAnswerCard,curQ.usedAnswer);
 if(G.items.retry && !curQ.retried){ const t=document.createElement("button"); t.disabled=true; t.innerHTML=`🔁 다시 풀기 카드<span class="cnt">×${G.items.retry}</span> <small>(틀리면 쓸 수 있어요)</small>`; box.appendChild(t); }
}
function choiceBtns(){ return [...document.querySelectorAll("#qChoices .choice")]; }
function useHalf(){ if(qAnswered||curQ.halfUsed||!G.items.half) return; G.items.half--; curQ.halfUsed=true;
 const bs=choiceBtns(), wrong=bs.map((b,j)=>j).filter(j=>j!==curQ.ans && !bs[j].disabled); shuffle(wrong).slice(0,2).forEach(j=>{ bs[j].disabled=true; bs[j].classList.add("gone"); });
 SFX.lvl(); renderQItems(); }
function useAnswerCard(){ if(qAnswered||curQ.usedAnswer||!G.items.answer) return; G.items.answer--; curQ.usedAnswer=true;
 choiceBtns()[curQ.ans].classList.add("hint"); SFX.lucky(); renderQItems();
 document.getElementById("qFeed").innerHTML=`<div class="feedback" style="border-color:#ffd84a;background:#2e2610">💡 빛나는 보기가 정답이에요. 정답 카드를 쓴 문제는 정답률에 들어가지 않아요.</div>`; }
function answer(i){
 if(qAnswered || curQ.asking) return;
 const btn=choiceBtns()[i]; if(!btn || btn.disabled) return;
 const ok = i===curQ.ans;
 // 다시 풀기 카드가 있으면 틀린 순간 한 번 더 고를지 물어봐요
 if(!ok && G.items.retry>0 && !curQ.retried){
  curQ.asking=true; curQ.pendingWrong=i; btn.classList.add("wrong"); btn.disabled=true; SFX.bad(); renderQItems();
  document.getElementById("qFeed").innerHTML=`<div class="feedback bad"><b>틀렸어요!</b> 🔁 다시 풀기 카드(${G.items.retry}장)를 써서 한 번 더 고를까요?<div class="retryAsk"><button class="go" id="rtYes">카드 쓰고 다시 고르기 (R)</button><button id="rtNo">그냥 정답 보기 (Enter)</button></div></div>`;
  document.getElementById("rtYes").onclick=useRetry; document.getElementById("rtNo").onclick=()=>finishAnswer(curQ.pendingWrong);
  return;
 }
 finishAnswer(i);
}
function useRetry(){ if(!curQ.asking) return; G.items.retry--; curQ.retried=true; curQ.asking=false; document.getElementById("qFeed").innerHTML=`<div class="feedback" style="border-color:#7dffb0">🔁 다시 풀기 카드 사용! 남은 보기 중에서 다시 골라 보세요.</div>`; SFX.lvl(); renderQItems(); }
function finishAnswer(i){
 curQ.asking=false; qAnswered=true;
 const ok = i===curQ.ans; G.quizTime += Math.min(90,(performance.now()-curQ.t0)/1000);   // 문제 하나당 최대 90초까지 셈
 const counted=!curQ.usedAnswer;   // 정답 카드를 쓴 문제는 정답률에서 빼요
 if(counted) G.quizTotal++;
 choiceBtns().forEach((b,j)=>{ b.disabled=true; if(j===curQ.ans) b.classList.add("right"); if(j===i&&!ok) b.classList.add("wrong"); });
 const q=curQ.q;
 emote(ok?"ok":"bad"); onAnswer(ok,counted);
 if(ok){ if(counted) G.quizRight++; SFX.ok(); if(G.raid) raidStrike(); }
 else { SFX.bad(); G.wrongs.push({q:q[2],ans:q[3][q[4]],mine:q[3][curQ.order[i]],exp:q[5],unit:q[0]});
  queueMutant(q, curQ.item); }   // 틀린 문제는 잠시 뒤 변이균이 되어 돌아와요
 curQ.ok=ok;
 const kind=curQ.item.kind;
 const win = kind==="chest" ? `정답! 특수 효과 ${BUFF_TIME.ok}초` : kind==="mutant" ? "오개념 격파! 퀴즈 카드 1장 + 금화 + 체력 회복" : "정답! 카드 3장 중에서 고르세요";
 const lose = (kind==="level"||kind==="prep") ? "아쉬워요! 오답 패널티로 카드 1장만 받아요" : kind==="chest" ? `아쉬워요! 특수 효과 ${BUFF_TIME.no}초` : kind==="mutant" ? "아직 헷갈려요! 해설을 꼼꼼히 읽어 두세요" : "아쉬워요! 카드 2장 중에서 고르세요";
 const note = curQ.usedAnswer ? " · 💡 정답 카드 사용(정답률 제외)" : (curQ.retried&&ok ? " · 🔁 다시 풀기로 정답" : "");
 renderQItems();
 document.getElementById("qFeed").innerHTML = `<div class="feedback ${ok?"":"bad"}"><b>${ok?win:lose}</b><br>${esc(q[5])}${!ok&&curQ.mutQueued?'<br><span style="color:#e39bff">🧬 이 문제는 잠시 뒤 <b style="font-size:15px">변이균</b>이 되어 돌아와요. 해설을 기억해 두세요!</span>':""}<br><span style="color:var(--dim);font-size:13px">현재 정답률 ${G.quizTotal?Math.round(accNow()*100)+"%":"-"}${ok&&G.streak>1?` · 🔥 ${G.streak}문제 연속 정답${curQ.bonus?" (공격력 상승!)":""}`:""}${note}</span></div>`;
 const nb=document.getElementById("qNext"); nb.classList.remove("hidden"); nb.focus();
 saveRun();
}
function quizKey(e){
 if(curQ && curQ.asking){ if(e.code==="KeyR") useRetry(); else if(e.key==="Enter"){ e.preventDefault(); finishAnswer(curQ.pendingWrong); } return; }
 if(!qAnswered && ["1","2","3","4"].includes(e.key)) answer(+e.key-1);
 else if(qAnswered && (e.key==="Enter"||e.key===" ")){ e.preventDefault(); afterQuiz(); }
}
document.getElementById("qNext").onclick=()=>afterQuiz();
// ================= 보급 상자 특수 효과 =================
// 세 가지 중 하나가 같은 확률로 나와요. 정답이면 15초, 오답이면 8초 동안 지속돼요.
const BUFFS = {
 atk:   {ic:"⚔️", tag:"공격↑", name:"공격력 상승",    desc:"모든 무기 공격력 ×1.6", col:"#ff6b4a"},
 spd:   {ic:"👟", tag:"이속↑", name:"이동 속도 증가", desc:"이동 속도 ×1.45",       col:"#5fd0ff"},
 magnet:{ic:"🧲", name:"전체 금화 흡수", desc:"맵의 모든 금화가 날아와요", col:"#ffd84a"},
 inv:   {ic:"🛡️", tag:"무적", name:"무적 보호막",   desc:"피해를 받지 않아요 (다른 효과의 절반 시간)", col:"#9be7ff", half:true},
 clear: {ic:"💣", name:"화면 정화",      desc:"화면 안의 잡몹이 한 번에 터지고 적 탄이 사라져요", col:"#ff9a3c"},
 rapid: {ic:"🔥", tag:"연사", name:"연사 폭주", desc:"무기 재사용 시간 절반", col:"#ff5d3c"},
 coin2: {ic:"💰", tag:"금화×2", name:"금화 2배", desc:"금화 경험치 2배", col:"#ffe066"},
};
const BUFF_TIME = {ok:15, no:8};
// ---- 슬롯머신: 효과가 고르는 모습을 보여 준 뒤 적용 ----
let slot=null;
function spinSlot(ok){
 G.mode="slot";
 const keys=Object.keys(BUFFS), pick=keys[Math.floor(Math.random()*keys.length)], H=70;
 const reel=document.getElementById("slotReel"), win=document.getElementById("slotWin"); win.classList.remove("done");
 // 효과 목록을 여러 번 이어 붙이고, 마지막에 뽑힌 효과가 가운데 칸에 오도록 해요
 const strip=[]; const loops=6+Math.floor(Math.random()*2); for(let i=0;i<loops;i++) strip.push(...shuffle(keys.slice()));
 strip.push(pick, keys[(keys.indexOf(pick)+1)%keys.length]); strip.unshift(keys[(keys.indexOf(strip[0])+keys.length-1)%keys.length]);
 reel.innerHTML=strip.map(k=>`<div class="slotItem" style="color:${BUFFS[k].col}"><span class="ic">${BUFFS[k].ic}</span>${BUFFS[k].name}</div>`).join("");
 const target=(strip.length-2)-1;   // 뽑힌 칸이 가운데(두 번째 줄)에 오도록
 const endY=-target*H, dur=2200, t0=performance.now();
 document.getElementById("slotSub").textContent = ok ? `정답! 효과 ${BUFF_TIME.ok}초` : `오답… 효과 ${BUFF_TIME.no}초`;
 document.getElementById("slotRes").innerHTML=""; document.getElementById("slotBtn").innerHTML='건너뛰기 <small>(Enter)</small>';
 document.getElementById("slotOv").classList.remove("hidden");
 slot={ok,pick,endY,dur,t0,done:false,lastIdx:-1}; saveRun();
 const ease=t=>1-Math.pow(1-t,3.2);
 const step=now=>{ if(!slot||slot.done) return; const t=Math.min(1,(now-slot.t0)/slot.dur), y=slot.endY*ease(t);
  reel.style.transform=`translateY(${y}px)`; const idx=Math.floor(-y/H+.5); if(idx!==slot.lastIdx){ slot.lastIdx=idx; beep(520+(idx%3)*90,.03,"square",.025); }
  if(t<1) requestAnimationFrame(step); else landSlot(); };
 requestAnimationFrame(step);
}
function landSlot(){
 if(!slot || slot.done) return; slot.done=true;
 document.getElementById("slotReel").style.transform=`translateY(${slot.endY}px)`; document.getElementById("slotWin").classList.add("done");
 const B=BUFFS[slot.pick]; document.getElementById("slotRes").innerHTML=`<span style="color:${B.col};font-size:24px">${B.ic} ${B.name}!</span><br>${B.desc}`;
 [784,988,1175,1568].forEach((f,i)=>setTimeout(()=>beep(f,.1,"square",.045),i*70));
 document.getElementById("slotBtn").innerHTML='확인 <small>(Enter)</small>'; document.getElementById("slotBtn").focus();
 slot.closeT=setTimeout(closeSlot,1600);
}
function closeSlot(){
 if(!slot) return; if(!slot.done){ landSlot(); return; }
 clearTimeout(slot.closeT); const s=slot; slot=null;
 document.getElementById("slotOv").classList.add("hidden");
 G.mode="play"; giveBuff(s.ok, s.pick); last=performance.now(); nextModal(); saveRun();
}
document.getElementById("slotBtn").onclick=()=>closeSlot();
function screenClear(){
 const p=G.p; G.shake=.5; BSFX.boom&&BSFX.boom();
 for(const e of G.enemies){ if(e.type==="boss"||e.dead) continue; if(Math.abs(e.x-p.x)<VW*.62 && Math.abs(e.y-p.y)<VH*.62){ for(let i=0;i<4;i++) G.fx.push({kind:"spark",x:e.x,y:e.y,vx:rnd(-200,200),vy:rnd(-200,200),life:.45,T:.45,col:"#ff9a3c"}); killEnemy(e); } }
 G.enemies=G.enemies.filter(e=>!e.dead); G.ebullets=[];
 G.fx.push({kind:"ring",x:p.x,y:p.y,r:20,R:Math.max(VW,VH)*.7,life:.6,T:.6,col:"#ff9a3c"}); G.fx.push({kind:"ring",x:p.x,y:p.y,r:10,R:Math.max(VW,VH)*.45,life:.45,T:.45,col:"#fff3c4"});
}
function giveBuff(ok, forced){
 const keys=Object.keys(BUFFS), id=forced||keys[Math.floor(Math.random()*keys.length)], B=BUFFS[id], dur=ok?BUFF_TIME.ok:BUFF_TIME.no;
 const d2 = B.half ? dur/2 : dur;
 if(id==="magnet"){ for(const g of G.gems) g.pull=true; }
 else if(id==="clear"){ screenClear(); }
 else G.buffs[id]=Math.max(G.buffs[id]||0, d2);
 const bb=document.getElementById("buffBanner"); bb.innerHTML=`${B.ic} ${B.name}<small>${(id==="magnet"||id==="clear")?B.desc:`${d2}초 동안 · ${B.desc.replace(" (다른 효과의 절반 시간)","")}`}</small>`; bb.style.color=B.col; bb.classList.remove("go"); void bb.offsetWidth; bb.classList.add("go");
 G.fx.push({kind:"ring",x:G.p.x,y:G.p.y,r:10,R:200,life:.6,T:.6,col:B.col}); SFX.lucky();
 return id;
}
function afterQuiz(){
 if(!qAnswered || document.getElementById("quizOv").classList.contains("hidden")) return;
 document.getElementById("quizOv").classList.add("hidden");
 giveReward();
}
function giveReward(){
 const kind=curQ.item.kind, isBoss = kind==="boss", k = curQ.item.k;
 if(kind==="chest"){ spinSlot(curQ.ok); return; }
 if(curQ.bonus){ curQ.bonus=false; G.bonusUp=(G.bonusUp||0)+1; }
 if(kind==="mutant"){ G.mode="play"; if(curQ.ok) mutantReward(); last=performance.now(); nextModal(); saveRun(); return; }
 const n = curQ.ok?3:((kind==="level"||kind==="prep")?1:2);
 if(isBoss && k%BASIC_EVERY===0 && k<BOSS_ROUNDS) G.basicUp=(G.basicUp||0)+1;

 const lucky = curQ.ok && Math.random()<LUCKY_CHANCE;
 showCards(n, true, isBoss?`ROUND ${k} 보상`:kind==="level"?`레벨 업! Lv.${k}`:kind==="prep"?"출격 준비":"보급 상자 보상", ()=>{
  if(isBoss && G.bossKilled>=BOSS_ROUNDS) return winGame();
 }, lucky);
 saveRun();
}

// ================= 카드 =================
let curCards=[], cardDone=null;
function cardOptions(n, allowEvo){
 const opts=[];
 if(allowEvo){
  for(const [k,w] of Object.entries(G.weapons)){
   const pw=WEAPONS[k];
   if(!G.evolved[k] && w.lv>=5 && G.passives[pw.pair] && G.t>=EVO_TIME) opts.push({type:"evo",k,ic:pw.evoIc,nm:pw.evo,lv:"진화!",ds:pw.evoDesc,cls:"evo"});
  }
 }
 const pool=[];
 for(const [k,w] of Object.entries(WEAPONS)){
  const o=G.weapons[k];
  if(!o){ if(Object.keys(G.weapons).length<MAX_W) pool.push({type:"wnew",k,ic:w.ic,nm:w.name,lv:"NEW",ds:w.desc+(G.nWeap===1?"<br><span style=\"color:#7ff0c0\">무기가 둘 이상이면 내성에 대처할 수 있어요</span>":""),cls:"new"}); }
  else if(o.lv<5 && !G.evolved[k]) pool.push({type:"wup",k,ic:w.ic,nm:w.name,lv:`Lv.${o.lv} → ${o.lv+1}`,ds:weapUpDesc(k,o.lv+1)});
 }
 for(const [k,ps] of Object.entries(PASSIVES)){
  const l=G.passives[k]||0;
  if(!passiveOk(k)) continue;
  if(isBasic(k) && curQ && curQ.item && curQ.item.kind==="boss" && !(!l && G.weapons[pairOf(k)] && !G.evolved[pairOf(k)])) continue;   // 이속·체력·자석은 보스 보상과 겹치지 않게 보너스로 따로 줘요(진화에 필요한 짝만 예외)
  if(l<5) pool.push({type:"pas",k,ic:ps.ic,nm:ps.name,lv:l?`Lv.${l} → ${l+1}`:"NEW",ds:ps.desc+(Object.values(WEAPONS).find(w=>w.pair===k)?`<br><span style="color:#ff9cf6">진화 짝: ${Object.values(WEAPONS).find(w=>w.pair===k).ic} ${Object.values(WEAPONS).find(w=>w.pair===k).name}</span>`:""),cls:l?"":"new"});
 }
 shuffle(pool);
 // 4레벨 이상 키운 무기의 진화 짝은 더 잘 나와요(진화를 못 보고 끝나지 않게)
 if(Math.random()<.65){ const i=pool.findIndex(c=>c.type==="pas"&&!G.passives[c.k]&&Object.entries(G.weapons).some(([k,w])=>w.lv>=4&&!G.evolved[k]&&WEAPONS[k].pair===c.k)); if(i>0) pool.unshift(pool.splice(i,1)[0]); }
 // 진화 카드가 있으면 1장 보장
 const out = opts.slice(0,1).concat(pool).slice(0,n);
 while(out.length<n){
  out.push(out.some(o=>o.type==="heal") ? {type:"score",ic:"🏅",nm:"연구 성과",lv:"+500점",ds:"점수 500점을 얻는다"} : {type:"heal",ic:"🩹",nm:"구급상자",lv:"회복",ds:"체력을 40% 회복한다"});
 }
 return out;
}
function weapUpDesc(k,l){
 const d={laser:{2:"반사 +1, 피해 증가",3:"반사 +1, 피해 증가",4:"반사 +1, 피해 증가",5:"반사 +1, 피해 증가"},
  beaker:{2:"안개 크기·피해 증가",3:"드라이아이스 +1",4:"안개 크기·피해 증가",5:"드라이아이스 +1"},
  field:{2:"크기·피해 증가",3:"크기·피해 증가, 더 자주",4:"소용돌이 +1",5:"크기·피해 증가, 더 자주"},
  orbit:{2:"전자 +1",3:"회전·피해 증가",4:"전자 +1",5:"전자 +1, 피해 증가"},
  tesla:{2:"번개 +1",3:"피해 증가, 더 자주",4:"번개 +1",5:"번개 +1"},
  water:{2:"피해 증가, 더 자주",3:"로켓 +1",4:"피해 증가, 더 자주",5:"로켓 +1"},
  rocket:{2:"폭발 크기·피해 증가",3:"화산 +1",4:"폭발 크기·피해 증가",5:"화산 +1"},
  uv:{2:"범위·피해 증가",3:"빛줄기 +1",4:"범위·피해 증가",5:"빛줄기 +1"},
  phage:{2:"파지 +1",3:"피해 증가",4:"파지 +1",5:"증식 확률·피해 증가"}};
 return (d[k]&&d[k][l])||"강화";
}
function hasUpgrades(){
 for(const k of Object.keys(WEAPONS)){ const o=G.weapons[k]; if(!o ? Object.keys(G.weapons).length<MAX_W : (o.lv<5 && !G.evolved[k])) return true; }
 for(const k of Object.keys(PASSIVES)) if((G.passives[k]||0)<5 && passiveOk(k)) return true;
 return false;
}
function showCards(n, allowEvo, title, done, lucky){
 G.mode="cards"; drag.on=false;
 curCards=cardOptions(n, allowEvo); cardDone=done||null;
 if(lucky){
  const cand=curCards.map((c,i)=>[c,i]).filter(([c])=> (c.type==="wnew") || (c.type==="wup" && G.weapons[c.k].lv<=3) || (c.type==="pas" && (G.passives[c.k]||0)<=3));
  if(cand.length){ const [c]=cand[Math.floor(Math.random()*cand.length)];
   const cur = c.type==="wnew"?0 : c.type==="wup"?G.weapons[c.k].lv : (G.passives[c.k]||0);
   c.double=true; c.cls="double"; c.lv = cur===0 ? "NEW → Lv.2" : `Lv.${cur} → ${Math.min(5,cur+2)}`;
   c.ds = `<b style="color:#ffd84a">한 번에 2단계 강화!</b><br>`+c.ds; SFX.lucky(); }
 }
 drawCards(title);
}
function drawCards(title){ document.getElementById("buffBanner").classList.remove("go");
 document.getElementById("cTitle").textContent=title;
 document.getElementById("cSub").textContent= curCards[0]&&curCards[0].basic ? `보스 보상과 별도로 하나 더 드려요! (1~${curCards.length})` : curCards.length===1 ? "오답 패널티: 이 카드 1장만 받을 수 있어요 (1)" : `카드를 하나 고르세요 (1~${curCards.length})`; if(G.basicUp>0 && !(curCards[0]&&curCards[0].basic) && basicCards().length) document.getElementById("cSub").innerHTML+=`<br><b class="bonusNote">🎁 이 카드를 고르면 이속·체력·자석 보너스 카드를 따로 또 받아요</b>`;
 document.getElementById("cardOv").classList.toggle("bonus",!!(curCards[0]&&curCards[0].basic));
 const box=document.getElementById("cards"); box.innerHTML="";
 curCards.forEach((c,i)=>{ const d=document.createElement("div"); const KT=c.type==="evo"?["ev","🌟 무기 진화"]:(c.type==="wnew"||c.type==="wup")?["ac","⚔️ 무기 · 액티브"]:c.type==="pas"?(c.basic?["ba","🎁 보너스"]:isBasic(c.k)?["ba","💪 기본 체력"]:["pa","🛡️ 보조 · 패시브"]):["et","🎁 보너스"]; d.className=`card k-${KT[0]} `+(c.cls||""); d.innerHTML=`<div class="kt">${KT[1]}</div>`+(c.double?`<div class="luck">✨ 행운 카드</div>`:"")+`<div class="ic">${c.ic}</div><div class="nm">${c.nm}</div><div class="lv">${c.lv}</div><div class="ds">${c.ds}</div>${c.type==="wnew"?reactHint(c.k):""}`; d.onclick=()=>pickCard(i); box.appendChild(d); });
 drawLoadout();
 document.getElementById("cardOv").classList.remove("hidden");
}
function cardKey(e){ const i=+e.key-1; if(i>=0&&i<curCards.length) pickCard(i); }
function pickCard(i){
 const c=curCards[i]; if(!c) return;
 if(c.type!=="evo") emote("love");
 const up = c.double?2:1;
 if(c.type==="wnew"){ addWeapon(c.k); if(c.double) G.weapons[c.k].lv=2; buildWbar(); }
 else if(c.type==="wup") G.weapons[c.k].lv=Math.min(5,G.weapons[c.k].lv+up);
 else if(c.type==="pas"){ G.passives[c.k]=Math.min(5,(G.passives[c.k]||0)+up); recalcPassives(); }
 if(c.double) G.fx.push({kind:"ring",x:G.p.x,y:G.p.y,r:10,R:160,life:.5,T:.5,col:"#ffd84a"});
 else if(c.type==="evo"){ emote("star",2); G.evolved[c.k]=true; STAT.put("evo",c.k); buildWbar(); G.fx.push({kind:"ring",x:G.p.x,y:G.p.y,r:10,R:220,life:.6,T:.6,col:"#ff9cf6"}); }
 else if(c.type==="heal") G.p.hp=Math.min(G.p.maxhp,G.p.hp+G.p.maxhp*.4);
 else if(c.type==="score") G.score+=500;
 SFX.chest();
 document.getElementById("cardOv").classList.add("hidden");
 const done=cardDone; cardDone=null;
 G.mode="play";
 if(done){ const r=done(); if(r===false) return; }
 if(G.over||G.cleared) return;
 nextModal();
 saveRun();
}
function nextModal(){
 if(G.mode!=="play") return;
 if(G.basicUp>0){ G.basicUp--; if(openBasic()) return; }
 if(G.bonusUp>0 && !quizQueue.length && !G.pendingLv){ G.bonusUp=0; G.buffs.atk=Math.max(G.buffs.atk,12); SFX.lucky(); banner(`🔥 ${G.streak}문제 연속 정답!`,"12초 동안 공격력 1.6배","#ffb04a"); }
 if(quizQueue.length){ openQuiz(quizQueue.shift()); return; }
 if(G.pendingLv>0){
  G.pendingLv--;
  if(!hasUpgrades()){ G.p.hp=Math.min(G.p.maxhp,G.p.hp+G.p.maxhp*.1); G.score+=100; G.texts.push({x:G.p.x,y:G.p.y-30,txt:"LEVEL UP",life:.8,col:"#ffd84a"}); return; }
  SFX.lvl(); openQuiz({kind:"level", k:G.lvl-G.pendingLv}); return;
 }
}

// ================= 일시정지 / 종료 =================
function pauseGame(){ if(!G||G.mode!=="play") return; G.mode="pause"; document.getElementById("pauseInfo").textContent=`ROUND ${Math.min(BOSS_ROUNDS,G.bossKilled+1)} · ${fmt(G.t)} · 퀴즈 ${G.quizRight}/${G.quizTotal}`; document.getElementById("pauseOv").classList.remove("hidden"); }
function resumeGame(){ document.getElementById("pauseOv").classList.add("hidden"); G.mode="play"; last=performance.now(); nextModal(); }
document.getElementById("pauseBtn").onclick=()=>{ if(G&&G.mode==="play") pauseGame(); };
document.getElementById("resumeBtn").onclick=resumeGame;
document.getElementById("quitBtn").onclick=()=>toMenu();
function saveSound(){ try{ localStorage.setItem("labnight-sound", JSON.stringify({bgm:MUSIC.on, sfx:!muted, bv:MUSIC.vol, sv:SFXVOL})); }catch(e){} }
function syncSoundBtns(){ document.getElementById("muteBtn").textContent=muted?"🔇":"🔊"; const b=document.getElementById("bgmBtn"); b.textContent=MUSIC.on?"🎵":"🎵✕"; b.style.opacity=MUSIC.on?1:.6; }
try{ const v=JSON.parse(localStorage.getItem("labnight-sound")||"null"); if(v){ MUSIC.on=v.bgm!==false; muted=v.sfx===false; if(typeof v.bv==="number") MUSIC.vol=v.bv; if(typeof v.sv==="number") SFXVOL=v.sv; } }catch(e){}
document.getElementById("muteBtn").onclick=()=>{ muted=!muted; syncSoundBtns(); saveSound(); };
document.getElementById("bgmBtn").onclick=()=>{ audioInit(); MUSIC.on=!MUSIC.on; musicVol(); syncSoundBtns(); saveSound(); };
syncSoundBtns();
function syncSliders(){
 document.querySelectorAll(".bgmVol").forEach(el=>{ el.value=Math.round(MUSIC.vol*100); el.nextElementSibling.textContent=el.value+"%"; });
 document.querySelectorAll(".sfxVol").forEach(el=>{ el.value=Math.round(SFXVOL*100); el.nextElementSibling.textContent=el.value+"%"; });
}
document.querySelectorAll(".bgmVol").forEach(el=>el.addEventListener("input",()=>{ audioInit(); MUSIC.vol=el.value/100; if(MUSIC.vol>0&&!MUSIC.on){ MUSIC.on=true; syncSoundBtns(); } musicVol(); syncSliders(); saveSound(); }));
document.querySelectorAll(".sfxVol").forEach(el=>{ el.addEventListener("input",()=>{ audioInit(); SFXVOL=el.value/100; syncSliders(); saveSound(); }); el.addEventListener("change",()=>SFX.gem()); });
document.querySelectorAll('input[type=range]').forEach(el=>el.addEventListener("keydown",e=>e.stopPropagation()));
syncSliders();
function toMenu(){ if(G&&!G.counted) RUNLOG.add("quit"); hideWbar(); musicStop(.4); G=null; setTimeout(lobbyMusic,500); quizQueue=[]; hideAll(); document.getElementById("topbtns").classList.add("hidden"); document.getElementById("menu").classList.remove("hidden"); buildMenu(); }
document.getElementById("homeBtn").onclick=toMenu;
document.getElementById("retryBtn").onclick=()=>{ quizQueue=[]; const d=G&&G.daily; if(d&&d.day===dayKey()) startDaily(d.cls); else startGame(); };

function winGame(){
 if(hiddenReady()){ startHidden(); return false; }
 statEnd(true);
 G.cleared=true; G.mode="end"; clearSave();
 const lost=!!(G.hidden&&!G.hidden.win), beat=!!(G.hidden&&G.hidden.win); if(lost){ musicStop(1); SFX.bad(); G.shake=.8; } else musicVictory();   // 축하곡 팡파르가 승리 효과음을 대신해요
 const f=document.getElementById("flash"), s=document.getElementById("successSign");
 f.classList.remove("go"); s.classList.remove("go"); void f.offsetWidth; if(!lost){ s.textContent=beat?"👑 루카 격파!":"성공!"; s.style.fontSize=beat?"min(110px,13vw)":""; f.classList.add("go"); s.classList.add("go"); }
 setTimeout(()=>{ if(!G||!G.cleared) return; G.ending=true; try{ localStorage.setItem("germ2-ending-seen","1"); }catch(e){}
  playCine("ending", endingScenes(), ()=>{ if(!G) return; G.ending=false; musicVictory(); showResult(true); storyBtnSync(); }, {music:lost?"hidden":"ending"}); }, lost?1100:2600);
 return false;
}
// 한 번 쓰러졌을 때 정답률에 따라 부활(게임당 1번): 90% 이상 → 체력 30%, 80% 이상 → 10%, 그 미만 → 게임 오버
const REVIVE_RULES = [{acc:.9, hp:.3}, {acc:.8, hp:.1}];
function tryRevive(){
 if(G.revived || G.quizTotal<3) return false;
 const acc=accNow(), r=REVIVE_RULES.find(x=>acc>=x.acc); if(!r) return false;
 const p=G.p; G.revived=true; p.hp=Math.max(1,Math.round(p.maxhp*r.hp)); p.inv=3;
 G.ebullets=[]; G.hazards=G.hazards.filter(h=>h.kind!=="bomb");
 for(const e of G.enemies){ const d=Math.hypot(e.x-p.x,e.y-p.y); if(d<260){ if(e.type==="boss"){ const a=Math.atan2(e.y-p.y,e.x-p.x); e.x+=Math.cos(a)*(300-d); e.y+=Math.sin(a)*(300-d); e.dash=null; } else killEnemy(e); } }
 G.enemies=G.enemies.filter(e=>!e.dead);
 for(let i=0;i<3;i++) G.fx.push({kind:"ring",x:p.x,y:p.y,r:10,R:220+i*120,life:.6+i*.25,T:.6+i*.25,col:i===1?"#ffffff":"#7dffb0"});
 for(let i=0;i<40;i++){ const a=i/40*Math.PI*2, v=rnd(160,420); G.fx.push({kind:"spark",x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.9,T:.9,col:i%3?"#7dffb0":"#ffffff"}); }
 G.revFx=2.6; G.shake=.5;   // 2.6초 동안 캐릭터 위로 빛기둥과 올라가는 빛 알갱이
 const rf=document.getElementById("reviveFx"); rf.querySelector("small").textContent=`정답률 ${Math.round(acc*100)}% · 체력 ${Math.round(r.hp*100)}%로 부활`; rf.classList.remove("go"); void rf.offsetWidth; rf.classList.add("go");
 SFX.revive(); return true;
}
function loseGame(){ if(G.hidden){ const b=G.enemies.find(e=>e.type==="boss"&&e.k===HID.k&&!e.dead); G.hidden.left=b?Math.max(1,Math.ceil(b.hp/b.maxhp*100)):100; hiddenEnd(false); return winGame(); } statEnd(false); G.over=true; G.mode="end"; clearSave(); musicStop(1.2); SFX.bad(); setTimeout(()=>showResult(false), 900); }
function showResult(win){
 document.getElementById("topbtns").classList.add("hidden");
 document.getElementById("rTitle").textContent = win ? (G.hidden&&G.hidden.win?"👑 루카 격파! 완전한 승리":"클리어! 내성왕을 물리쳤어요") : "게임 오버";
 document.getElementById("rSub").innerHTML = win ? `10라운드 보스를 모두 물리쳤습니다 · 클리어 타임 = 플레이 ${fmtT(playT())} + 문제 풀이 ${fmtT(G.quizTime)}${G.hidden?(G.hidden.win?"":`<br><b style="color:#ffb25a;font-weight:400">루카는 체력 ${G.hidden.left}%를 남긴 채 어둠 속으로 사라졌다…</b>`):""}` : `ROUND ${Math.min(BOSS_ROUNDS,G.bossKilled+1)}에서 쓰러졌어요 · 보스 ${G.bossKilled}마리 처치`;
 const rate = G.quizTotal?Math.round(G.quizRight/G.quizTotal*100):0;
 document.getElementById("rStats").innerHTML = [[win?"클리어 타임":"생존 시간",win?fmtT(totalT()):fmt(G.t)],["처치",G.kills],["퀴즈 정답",`${G.quizRight}/${G.quizTotal}`],["정답률",rate+"%"]].map(([a,b])=>`<div class="stat"><b>${b}</b><span>${a}</span></div>`).join("");
 { const tb=document.getElementById("rTier");
  if(win){ const T=totalT(), t=rankTier(GERM_CUT,T,rate,G.quizTotal), sc=tierScore(T,rate,G.quizTotal);
   tb.innerHTML=tierCard(t, tierNextHint(GERM_CUT,T,rate,G.quizTotal), `기록 점수 ${fmtT(sc.score)} = 클리어 타임 ${fmtT(T)} + 오답 ${sc.wrong}개×${TIER_WRONG_SEC}초`); }
  else tb.innerHTML=""; }
 const wl=document.getElementById("rWrongs");
 if(G.wrongs.length){
  document.getElementById("wrongHead").textContent=`오답 노트 (${G.wrongs.length}문제)`;
  wl.innerHTML = G.wrongs.map(w=>`<div class="wrong-item"><div>[${shortOf(G.grade, w.unit)}] ${esc(w.q)}</div><div class="x">내 답: ${esc(w.mine)}</div><div class="a">정답: ${esc(w.ans)}</div><div class="e">${esc(w.exp)}</div></div>`).join("");
 } else { document.getElementById("wrongHead").textContent= G.quizTotal? "오답 노트 — 틀린 문제가 없어요!":"오답 노트"; wl.innerHTML=""; }
 const rb=document.getElementById("rankBox");
 drawResGraph(); dailyResult(win);
 if(win&&!G.daily){
  rb.classList.remove("hidden"); document.getElementById("rankMsg").textContent=`클리어 타임 ${fmtT(totalT())} (문제 풀이 ${fmtT(G.quizTime)} 포함) · 정답률 ${rate}%${G.contest?" · 🏆 대회 기록":" · 연습 기록(대회 조건 아님)"} · 반과 이름을 적고 등록하세요`; document.getElementById("rankMini").innerHTML=""; const inp=document.getElementById("rankName"); const cs=document.getElementById("rankClass"); cs.innerHTML=`<option value="">반 선택</option>`+Array.from({length:CLASS_COUNT},(_,i)=>`<option value="${i+1}">${i+1===QA_CLS?"👩‍🏫 QA팀(선생님)":`${G.grade}학년 ${i+1}반`}</option>`).join(""); try{ inp.value=G.pname||savedName(); cs.value=localStorage.getItem("germ2-class")||""; }catch(e){} document.getElementById("rankSave").disabled=false; setTimeout(()=>inp.focus(),300); }
 else { rb.classList.add("hidden"); }
 document.getElementById("resultOv").classList.remove("hidden");
}

// ================= 순위표 =================
function totalT(){ return playT() + (G.quizTime||0); }
function fmtT(t){ const m=Math.floor(t/60), s=t-m*60; return `${m}:${s.toFixed(1).padStart(4,"0")}`; }
const RANK = {
 online(){ return !!RANK_DB_URL; },
 url(q=""){ return `${RANK_DB_URL.replace(/\/$/,"")}/${RANK_PATH}.json${q}`; },
 async req(url, method="GET", body, ms=10000){ const ac=new AbortController(); const tm=setTimeout(()=>ac.abort(),ms);
  try{ const r=await fetch(url,{method,headers:body?{"Content-Type":"application/json"}:undefined,body:body?JSON.stringify(body):undefined,signal:ac.signal}); if(!r.ok) throw new Error("HTTP "+r.status); return await r.json(); } finally{ clearTimeout(tm); } },
 local(){ try{ return JSON.parse(localStorage.getItem("germ2-ranks")||"[]"); }catch(e){ return []; } },
 saveLocal(rec){ const a=this.local(); a.push(rec); a.sort((x,y)=>x.time-y.time||y.acc-x.acc); try{ localStorage.setItem("germ2-ranks",JSON.stringify(a.slice(0,200))); }catch(e){} },
 pending(){ try{ return JSON.parse(localStorage.getItem("germ2-pending")||"[]"); }catch(e){ return []; } },
 setPending(a){ try{ localStorage.setItem("germ2-pending",JSON.stringify(a.slice(-30))); }catch(e){} },
 async post(rec){ let err; for(let i=0;i<2;i++){ try{ return await this.req(this.url(),"POST",rec,12000); }catch(e){ err=e; if(/HTTP 4/.test(e.message)) break; await new Promise(r=>setTimeout(r,800)); } } throw err; },
 // 인터넷이 잠깐 끊겨 못 올린 기록은 이 기기에 남겨 두었다가 다음에 순위표를 열 때 다시 올려요.
 async flush(){ const a=this.pending(); if(!a.length) return; const left=[]; for(const r of a){ try{ await this.post(r); }catch(e){ if(!/HTTP 4/.test(e.message)) left.push(r); } } this.setPending(left); },
 async add(rec){
  if(this.online()){
   try{ await this.post(rec); return {where:"online"}; }
   catch(e){ if((rec.contest||rec.resumes||rec.title||rec.hidden) && /HTTP 4/.test(e.message)){ try{ const r2=Object.assign({},rec); delete r2.contest; delete r2.resumes; delete r2.title; delete r2.hidden; await this.post(r2); this.saveLocal(rec); return {where:"online"}; }catch(e2){} }
    this.saveLocal(rec); if(!/HTTP 4/.test(e.message)){ const a=this.pending(); a.push(rec); this.setPending(a); } return {where:"local", err:true}; }
  }
  this.saveLocal(rec); return {where:"local"};
 },
 async list(){
  if(this.online()){
   try{
    await this.flush().catch(()=>{});
    let data;
    try{ data=await this.req(this.url('?orderBy="time"&limitToFirst=300')); }
    catch(e){ data=await this.req(this.url()); }          // 색인(.indexOn)이 없을 때
    const rows=Object.values(data||{}).filter(r=>r&&typeof r.time==="number").map(r=>({cls:+r.cls||0,name:String(r.name||"?"),time:r.time,play:+r.play||0,qtime:+r.qtime||0,acc:+r.acc||0,stage:+r.stage||0,weapon:String(r.weapon||""),quiz:+r.quiz||0,at:String(r.at||""),grade:+r.grade||RANK_GRADE,contest:+r.contest||0,resumes:+r.resumes||0,hidden:+r.hidden||0,title:String(r.title||"")}));
    for(const r of this.pending()) if(!rows.some(x=>x.at===r.at&&x.name===r.name)) rows.push(Object.assign({grade:RANK_GRADE},r,{wait:true}));   // 아직 못 올린 내 기록
    rows.sort((a,b)=>a.time-b.time||b.acc-a.acc);
    return {rows, where:"online"};
   } catch(e){ return {rows:this.local(), where:"local", err:true}; }
  }
  return {rows:this.local(), where:"local"};
 },
 table(rows, me){
  if(!rows.length) return `<div class="cnt" style="margin:14px 0">아직 등록된 기록이 없어요. 첫 번째 주인공이 되어 보세요!</div>`;
  return `<table class="ranks"><tr><th>순위</th><th>반</th><th>이름</th><th>클리어 타임</th><th>문제 풀이</th><th>정답률</th><th>무기</th><th>날짜</th></tr>`+
   rows.map((r,i)=>{ const d=r.at?new Date(r.at):null; const ds=d&&!isNaN(d)?`${d.getMonth()+1}/${d.getDate()}`:""; const isMe=me&&r.at===me.at&&r.name===me.name;
    return `<tr class="${isMe?"me":""}"><td class="no">${i+1}</td><td>${r.cls?(r.cls===QA_CLS?"QA팀":r.cls+"반"):"-"}</td><td class="nm">${esc(r.name)}${r.hidden?' <span title="숨은 보스까지 격파">👑</span>':""}${titleChip(r.title)}${tierChip(rankTier(GERM_CUT,+r.time||0,+r.acc||0,+r.quiz||0))}${r.contest?'<span class="cbadge">대회</span>':""}${r.resumes?`<span class="rsbadge" title="방전·종료 뒤 이어서 한 기록">이어하기 ${r.resumes}회</span>`:""}${r.wait?' <small title="아직 못 올린 기록">⏳</small>':""}</td><td class="tm">${fmtT(r.time)}</td><td class="tm" style="color:var(--dim)">${r.qtime?fmtT(r.qtime):"-"}</td><td>${r.acc}%</td><td>${WEAPONS[r.weapon]?WEAPONS[r.weapon].ic:""}</td><td>${ds}</td></tr>`; }).join("")+`</table>`;
 },
 srcText(where, err){ if(where!=="online" && !/github\.io$/.test(location.hostname)) return "이 화면(미리보기)에서는 공유 순위표에 연결되지 않아요 · idealjade7.github.io 홈페이지의 '과학 게임' 탭에서 하면 모든 기기에서 같은 순위표가 보여요";
  return where==="online" ? "모든 기기에서 함께 보는 온라인 순위표" : (err ? "온라인 순위표에 연결하지 못해 이 기기에 저장된 기록을 보여 줘요 · 인터넷이 되면 다음에 순위표를 열 때 자동으로 다시 올려요" : "이 기기(브라우저)에만 저장된 기록이에요 · 반 전체 순위표는 선생님이 온라인 설정을 하면 열려요"); },
};
document.getElementById("rankSave").onclick=async ()=>{
 const inp=document.getElementById("rankName"), btn=document.getElementById("rankSave"), msg=document.getElementById("rankMsg");
 const name=inp.value.trim().replace(/\s+/g," ").slice(0,10), cls=+document.getElementById("rankClass").value;
 if(!cls){ msg.textContent="반을 골라 주세요."; document.getElementById("rankClass").focus(); return; }
 if(!name){ msg.textContent="번호와 이름을 적어 주세요."; inp.focus(); return; }
 if(!G||!G.cleared||G.saved) return;
 btn.disabled=true; msg.textContent="등록하는 중…";
 try{ localStorage.setItem("germ2-name",name); localStorage.setItem("germ2-class",cls); document.getElementById("playerName").value=name; }catch(e){}
 const rec={grade:G.grade, cls, name, time:Math.round(totalT()*10)/10, play:Math.round(playT()*10)/10, qtime:Math.round(G.quizTime*10)/10, acc:Math.round(accNow()*100), stage:1, weapon:sel.weapon, quiz:G.quizTotal, at:new Date().toISOString()};
 if(G.contest) rec.contest=1;
 if(G.resumes) rec.resumes=G.resumes;
 if(G.hidden&&G.hidden.win) rec.hidden=1; if(STAT.get().title) rec.title=STAT.get().title;
 const g0=G; const r=await RANK.add(rec); g0.saved=true;
 const L=await RANK.list(); const same=x=>x.at===rec.at&&x.name===rec.name;
 const all=L.rows.filter(x=>(x.grade||RANK_GRADE)===rec.grade&&x.stage===rec.stage), rows=all.filter(x=>x.cls===cls);
 const pos=rows.findIndex(same), apos=all.findIndex(same);
 msg.textContent = (r.err?(/github\.io$/.test(location.hostname)?"인터넷 연결이 불안정해 이 기기에 먼저 저장했어요(다음에 순위표를 열면 자동으로 다시 올려요). ":"미리보기 화면이라 이 기기에만 저장했어요. "):"등록 완료! ")+(pos>=0?`${rec.grade}학년 ${cls}반 ${pos+1}위 (${rec.grade}학년 전체 ${apos+1}위)`:"");
 rankCls=cls; rankGrade=rec.grade;
 const top=rows.slice(0,10); if(pos>=10) top.push(rows[pos]);
 document.getElementById("rankMini").innerHTML=RANK.table(top, rec)+`<div class="src">${RANK.srcText(L.where,L.err)}</div>`;
};
document.getElementById("rankName").addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); document.getElementById("rankSave").click(); } });
let rankTab=0, rankCls=0, rankGrade=0, rankContest=false; try{ rankCls=+(localStorage.getItem("germ2-class")||0); }catch(e){}
let rankReq=0;
async function openRanks(){
 const my=++rankReq;
 document.getElementById("rankOv").classList.remove("hidden");
 const tabs=document.getElementById("rankTabs"); tabs.innerHTML="";
 { const b=document.createElement("button"); b.className="chip"+(rankContest?" on":""); b.textContent="🏆 대회 기록만"; b.onclick=()=>{ rankContest=!rankContest;  openRanks(); }; tabs.appendChild(b); }
 if(!rankGrade) rankGrade=sel.grade;
 const gt=document.getElementById("rankGrades"); gt.innerHTML="";
 [1,2,3].forEach(g=>{ const b=document.createElement("button"); b.className="chip grade"+(rankGrade===g?" on":""); b.textContent=`${g}학년`; b.onclick=()=>{ rankGrade=g; openRanks(); }; gt.appendChild(b); });
 const ct=document.getElementById("rankCls"); ct.innerHTML="";
 [0,...Array.from({length:CLASS_COUNT},(_,i)=>i+1)].forEach(c=>{ const b=document.createElement("button"); b.className="chip"+(rankCls===c?" on":""); b.textContent=c?(c===QA_CLS?"👩‍🏫 QA팀":`${c}반`):"전체 반"; b.onclick=()=>{ rankCls=c; openRanks(); }; ct.appendChild(b); });
 document.getElementById("rankFull").innerHTML=`<div class="cnt" style="margin:14px 0">불러오는 중…</div>`;
 const L=await RANK.list(); if(my!==rankReq) return; const rows=L.rows.filter(r=>(r.grade||RANK_GRADE)===rankGrade&&(!rankTab||r.stage===rankTab)&&(!rankCls||r.cls===rankCls)&&(!rankContest||r.contest)).slice(0,30);
 document.getElementById("rankFull").innerHTML=RANK.table(rows);
 document.getElementById("rankSrc").textContent=RANK.srcText(L.where,L.err);
}
function guideIcon(draw){ const c=document.createElement("canvas"); c.width=44; c.height=44; const x=c.getContext("2d"); x.imageSmoothingEnabled=false; draw(x); return c; }
function openGuide(){ 
 const body=document.getElementById("guideBody"); body.innerHTML="";
 const sec=t=>{ const h=document.createElement("h3"); h.textContent=t; body.appendChild(h); };
 const item=(icon,name,desc,pr)=>{ const d=document.createElement("div"); d.className="it"; if(typeof icon==="string"){ const s=document.createElement("span"); s.className="ic"; s.textContent=icon; d.appendChild(s); } else d.appendChild(icon);
  const t=document.createElement("div"); t.innerHTML=`<b>${name}</b>${pr?` <span class="pr">${pr}</span>`:""}<br>${desc}`; d.appendChild(t); body.appendChild(d); };
 const coin=v=>guideIcon(x=>drawCoin({x:22,y:22,v},x,.25));
 const heart=guideIcon(x=>{ const c="#ff5d7a",s=10,gx=22,gy=22; x.fillStyle="#14101f"; x.beginPath(); x.moveTo(gx,gy-s-3); x.lineTo(gx+s+2,gy); x.lineTo(gx,gy+s+3); x.lineTo(gx-s-2,gy); x.fill(); x.fillStyle=c; x.beginPath(); x.moveTo(gx,gy-s-1); x.lineTo(gx+s,gy); x.lineTo(gx,gy+s+1); x.lineTo(gx-s,gy); x.fill(); x.fillStyle="#fff"; x.fillRect(gx-4,gy-1,8,3); x.fillRect(gx-1,gy-4,3,8); });
 const chest=guideIcon(x=>{ if(SPR.chest) x.drawImage(SPR.chest[0],-2,0); });
 guideRules(sec,item);
 sec("🪙 떨어지는 아이템");
 item(coin(1),"금화","경험치를 올려 줘요. 클수록 경험치가 많아요.");
 item(coin(25),"큰 금화","강한 몬스터가 떨어뜨리는 반짝이는 금화예요.");
 item(heart,"체력 회복","체력을 회복해요.");
 item(chest,"보급 상자","열면 퀴즈를 풀고 룰렛으로 특수 효과를 받아요.");
 sec("✨ 특수 효과");
 for(const B of Object.values(BUFFS)) item(B.ic,B.name,B.desc.replace(" (다른 효과의 절반 시간)",""));
 sec("🃏 보스 카드");
 const QSHORT={half:"오답 보기 2개를 지워요.",retry:"틀렸을 때 한 번 더 고를 수 있어요.",answer:"정답을 알려 줘요. 이 문제는 정답률에 들어가지 않아요."};
 for(const [id,c] of Object.entries(QCARDS)) item(guideIcon(x=>drawCardIcon(x,22,22,id,1.3)),c.name,QSHORT[id]);
 document.getElementById("guideOv").classList.remove("hidden");
}
document.getElementById("guideOpenBtn").onclick=()=>{ audioInit(); openGuide(); };
document.getElementById("guideClose").onclick=()=>document.getElementById("guideOv").classList.add("hidden");
addEventListener("keydown",e=>{ if(e.key==="Escape" && !document.getElementById("guideOv").classList.contains("hidden")) document.getElementById("guideOv").classList.add("hidden"); });
document.getElementById("rankOpenBtn").onclick=()=>{ audioInit(); rankGrade=sel.grade; openRanks(); };
document.getElementById("rankClose").onclick=()=>document.getElementById("rankOv").classList.add("hidden");

// ================= 업데이트 =================
function update(dt){
 const p=G.p;
 G.t+=dt;
 for(const b in G.buffs) G.buffs[b]=Math.max(0,G.buffs[b]-dt);
 if(G.p.blockT>0) G.p.blockT-=dt;
 if(G.revFx>0){ G.revFx-=dt; const p=G.p; if(Math.random()<.8) G.fx.push({kind:"spark",x:p.x+rnd(-26,26),y:p.y+rnd(-10,30),vx:rnd(-10,10),vy:rnd(-180,-90),life:.7,T:.7,col:Math.random()<.5?"#7dffb0":"#eafff2"}); }
 for(const c of G.drops){ c.t+=dt; const p=G.p, d=Math.hypot(p.x-c.x,p.y-c.y);
  if(c.t>.9 && d>1){ const v=Math.min(d, 520*dt); c.x+=(p.x-c.x)/d*v; c.y+=(p.y-c.y)/d*v; }   // 잠깐 뒤 내게 날아와요
  if(c.t>.9 && Math.hypot(p.x-c.x,p.y-c.y)<p.r+10){ c.dead=true; G.items[c.id]++; SFX.lucky(); G.texts.push({x:p.x,y:p.y-34,txt:`${QCARDS[c.id].name} +1`,life:1.2,col:QCARDS[c.id].col}); } }
 G.drops=G.drops.filter(c=>!c.dead);
 // 이동
 let mx=0,my=0;
 if(keys.KeyA||keys.ArrowLeft) mx-=1; if(keys.KeyD||keys.ArrowRight) mx+=1;
 if(keys.KeyW||keys.ArrowUp) my-=1; if(keys.KeyS||keys.ArrowDown) my+=1;
 if(drag.on){ const dx=drag.x-drag.sx, dy=drag.y-drag.sy, L=Math.hypot(dx,dy); if(L>6){ mx=dx/Math.max(L,40); my=dy/Math.max(L,40); } }
 const ml=Math.hypot(mx,my); p.moving=ml>0; if(ml>0){ p.mvx=mx/ml; p.mvy=my/ml; }
 if(G.emo) G.emo.t-=dt;
 p.still = p.moving ? 0 : (p.still||0)+dt;
 if(p.still>5 && (!G.emo||G.emo.t<=0)) emote("zzz",2.2);
 if(p.hp<p.maxhp*.3 && (!G.emo||G.emo.t<=0) && Math.random()<dt*.5) emote("sweat",1.2);
 const bsp=p.spd*(G.buffs.spd>0?1.45:1);
 if(ml>0){ if(ml>1){mx/=ml;my/=ml;} if(!D("ice")){ p.x+=mx*bsp*dt; p.y+=my*bsp*dt; } const fl=Math.hypot(mx,my); p.face={x:mx/fl,y:my/fl}; if(mx) p.flip=mx<0; p.walk+=dt*10; }
 if(D("ice")) iceMove(p,mx,my,bsp,dt);
 if(G.bounds){ p.y=clamp(p.y,G.bounds.y1+p.r,G.bounds.y2-p.r); }
 p.inv=Math.max(0,p.inv-dt);
 if(p.regen) p.hp=Math.min(p.maxhp,p.hp+p.regen*dt);

 // 스폰
 const alive=G.enemies.length;
 const T=(G.t+(G.raid?RAID.t0:0))*PACE; const rate = Math.min(20, (0.8 + T/70 + Math.pow(T/250,2)) * MOBMUL) * G.stage.mob * (D("swarm")?1.4:D("giant")?.62:G.hidden?.5:G.enemies.some(e=>e.type==="boss"&&!e.raid)?BOSSX.mob:1);   // 보스전 중에는 일반 세균이 절반만 나와요
  if(alive<(G.raid?150:230)){ G.spawnAcc+=rate*dt; while(G.spawnAcc>1){ G.spawnAcc--; spawnEnemy(); } }
 if(!G.raid && G.t>=G.nextBoss && G.bossSpawned<BOSS_ROUNDS && !chapterHold()){ G.bossSpawned++; spawnBoss(G.bossSpawned); G.nextBoss+=D("rush")?45:BOSS_INTERVAL; if(G.bossSpawned===BOSS_ROUNDS) startFinalCut(); }
 G.chestTimer-=dt; if(G.chestTimer<=0){ if(G.chests.length<2) spawnChest(); G.chestTimer=rnd(45,58); }

 fireWeapons(dt);
 ambientUpdate(dt);
 rulesUpdate(dt); if(!G||G.over) return; gadReact(dt); hiddenUpdate();

 // 적 이동
 for(const e of G.enemies){
  if(e.dead) continue;
  const a=Math.atan2(p.y-e.y,p.x-e.x);
  let sp=e.frz>0?0:e.spd*(e.slow?.55:1); if(e.hatch!==undefined&&(e.hatch-=dt)<=0){ hatchEgg(e); continue; } if(e.frz>0&&e.type!=="boss"){ e.x+=e.kb.x*dt; e.y+=e.kb.y*dt; e.kb.x*=.85; e.kb.y*=.85; e.hitT=Math.max(0,e.hitT-dt); continue; } e.slow=Math.max(0,e.slow-dt);
  if(e.type==="boss"&&e.tired>0) sp=0;
  else if(e.type==="boss"){ const dd=Math.hypot(p.x-e.x,p.y-e.y); if(dd>Math.min(VW,VH)*.42) sp=Math.max(sp, G.p.spd*1.08); }   // 멀어지면 빠르게 따라붙는다
  // 새 몬스터 행동
  if(e.type==="spore"){ const dd=Math.hypot(p.x-e.x,p.y-e.y); if(dd<170) sp=-sp*.6; else if(dd<250) sp=0;
   e.st-=dt; if(e.st<=0 && dd<520){ mobShot(e,a,165); if(G.bossKilled>=8){ mobShot(e,a+.25,150); mobShot(e,a-.25,150); } e.st=rnd(2.4,3.2); } }
  else if(e.type==="phage"){ const dd=Math.hypot(p.x-e.x,p.y-e.y);
   if(e.ch){ const C=e.ch; sp=0; if(C.warn>0){ C.warn-=dt; } else { e.x+=C.dx*C.spd*dt; e.y+=C.dy*C.spd*dt; C.t-=dt; if(C.t<=0){ e.ch=null; e.st=rnd(2.2,3.2); } } }
   else { e.st-=dt; if(e.st<=0 && dd<300 && dd>60){ const d=dd||1; e.ch={warn:.6, t:.38, spd:560, dx:(p.x-e.x)/d, dy:(p.y-e.y)/d}; } } }
  else if(e.type==="split" && !e.small){ e.st-=dt; if(e.st<=0){ const dd=Math.hypot(p.x-e.x,p.y-e.y); if(dd<480){ for(const o of [-.32,0,.32]) mobShot(e,a+o,140); } e.st=rnd(3,3.8); } }
  if(e.type==="boss" && e.dash){ const D=e.dash; sp=0;
   if(D.warn>0){ D.warn-=dt; if(D.warn<=0){ BSFX.dash(); G.shake=Math.max(G.shake,.22); } }
   else { e.x+=D.dx*D.spd*dt; e.y+=D.dy*D.spd*dt; D.t-=dt;
    if(D.trail){ D.tAcc=(D.tAcc||0)+dt; if(D.tAcc>.07){ D.tAcc=0; const a=Math.atan2(D.dy,D.dx); eShot(e,a+Math.PI/2,90+e.k*6,{r:6,life:2.6}); eShot(e,a-Math.PI/2,90+e.k*6,{r:6,life:2.6}); } }
    if(D.t<=0){ if(D.left>0) startDash(e, D.left-1); else { e.dash=null; e.tired=TIRED.t; } } } }
  else if(e.type==="boss" && e.hold>0){ e.hold-=dt; sp*=.15; }
  e.x+=Math.cos(a)*sp*dt+e.kb.x*dt; e.y+=Math.sin(a)*sp*dt+e.kb.y*dt;
  e.kb.x*=.85; e.kb.y*=.85; e.hitT=Math.max(0,e.hitT-dt); if(e.shieldHit) e.shieldHit-=dt;
  if(G.bounds) e.y=clamp(e.y,G.bounds.y1+e.r,G.bounds.y2-e.r);
  // 너무 멀어진 적은 앞쪽으로 재배치
  if(e.type!=="boss" && (Math.abs(e.x-p.x)>VW*.9 || Math.abs(e.y-p.y)>VH*.9)){ if(e.type==="mutant"){ [e.x,e.y]=edgePos(); continue; } e.dead=true; G.spawnAcc+=1; continue; }
  if(e.type==="boss"){
   bossAttack(e, dt);
  }
  // 접촉 피해
  const rr=e.r+p.r-4;
  if(!e.under && dist2(e,p)<rr*rr && p.inv<=0){ damagePlayer(e.dmg); }
 }
 // 적끼리 살짝 밀어내기(가까운 일부만)
 const en=G.enemies;
 for(let i=0;i<en.length;i+=2){ const a=en[i]; const b=en[(i*7+3)%en.length]; if(a===b||a.dead||b.dead) continue; const dx=a.x-b.x, dy=a.y-b.y, d=Math.hypot(dx,dy), m=a.r+b.r; if(d>0&&d<m){ const push=(m-d)/2; a.x+=dx/d*push; a.y+=dy/d*push; if(b.type!=="boss"){ b.x-=dx/d*push; b.y-=dy/d*push; } } }

 // 적 탄
 for(const b of G.ebullets){ b.x+=b.vx*dt; b.y+=b.vy*dt; b.life-=dt; if(dist2(b,p)<(b.r+p.r-3)**2 && p.inv<=0){ damagePlayer(b.dmg); b.life=0; } }
 G.ebullets=G.ebullets.filter(b=>b.life>0); G.mobShots=G.ebullets.reduce((n,b)=>n+(b.mob?1:0),0);
 hazardsUpdate(dt);

 // 투사체
 for(const s of G.shots){
  if(s.kind==="phage") steerPhage(s,dt);
  if(s.kind==="rk"&&rkStep(s,dt)) continue;
  s.x+=s.vx*dt; s.y+=s.vy*dt; s.life-=dt;
  for(const e of G.enemies){ if(e.dead||s.hit.has(e)) continue; if(dist2(s,e)<(s.r+e.r)**2){ s.hit.add(e); hurtEnemy(e,s.dmg,true,s,SHOT_W[s.kind]); s.pierce--; if(s.pierce<=0){ s.dead=true; break; } } }
  if(s.life<=0) s.dead=true;
 }
 G.shots=G.shots.filter(s=>!s.dead);
 G.enemies=G.enemies.filter(e=>!e.dead);

 // 보석
 for(const g of G.gems){
  const d=Math.sqrt(dist2(g,p));
  if(d<G.magnet || g.pull){ g.pull=true; const a=Math.atan2(p.y-g.y,p.x-g.x), sp=Math.max(260,520-d); g.x+=Math.cos(a)*sp*dt; g.y+=Math.sin(a)*sp*dt; }
  if(d<p.r+8){ g.dead=true; if(g.heal){ emote("yum"); p.hp=Math.min(p.maxhp,p.hp+30); G.texts.push({x:p.x,y:p.y-20,txt:"+30",life:.8,col:"#7ff59a"}); } else { const xv=g.v*(G.buffs.coin2>0?2:1); gainXp(xv*(1+.08*(G.passives.culture||0))); if(g.v>=20){ /* 큰 금화를 연달아 먹으면 숫자 하나에 합쳐서 보여 줘요 */ const xt=G.texts.find(t=>t.xpSum && t.life>.3); if(xt){ xt.xpSum+=xv; xt.txt="+"+xt.xpSum+" XP"; xt.life=xt.T=.8; xt.x=p.x; xt.y=p.y-30; } else { SFX.bigCoin(); G.fx.push({kind:"ring",x:p.x,y:p.y,r:8,R:70,life:.35,T:.35,col:"#ffd84a"}); for(let i=0;i<10;i++) G.fx.push({kind:"spark",x:p.x,y:p.y,vx:rnd(-160,160),vy:rnd(-160,160),life:.4,T:.4,col:i%2?"#ffd84a":"#fff3a0"}); G.texts.push({x:p.x,y:p.y-30,txt:"+"+xv+" XP",life:.8,T:.8,col:"#ffd84a",xpSum:xv}); } } else SFX.gem(); } }
 }
 G.gems=G.gems.filter(g=>!g.dead);
 if(G.gems.length>320){ // 너무 많으면 합치기
  const keep=G.gems.slice(-220), extra=G.gems.slice(0,-220); let v=0; extra.forEach(g=>v+=g.v); keep.push({x:p.x+rnd(-80,80),y:p.y+rnd(-80,80),v}); G.gems=keep;
 }
 // 상자
 for(const c of G.chests){ c.t+=dt; if(dist2(c,p)<(p.r+18)**2){ c.dead=true; SFX.chest(); queueQuiz("chest"); } }
 G.chests=G.chests.filter(c=>!c.dead);

 // 효과
 for(const e of G.enemies) if(e.squash>0) e.squash-=dt;
 for(const f of G.fx){ f.life-=dt; if(f.vx!==undefined){ f.x+=f.vx*dt; f.y+=f.vy*dt; f.vx*=.9; f.vy*=.9; } }
 G.fx=G.fx.filter(f=>f.life>0);
 for(const t of G.texts){ t.life-=dt; t.y-=30*dt; if(t.vx) t.x+=t.vx*dt; } G.texts=G.texts.filter(t=>t.life>0);
 for(const e of G.enemies){ if(e.dmgT>0){ e.dmgT-=dt; if(e.dmgT<=0 && e.dmgAcc>0 && !e.dead) showDmg(e); } }
 for(const b of G.bolts) b.life-=dt; G.bolts=G.bolts.filter(b=>b.life>0);
 G.shake=Math.max(0,G.shake-dt);

 if(p.hp<=0 && !G.over){ if(G.raid){ p.hp=0; endRaid(true); return; } if(tryRevive()) return; p.hp=0; loseGame(); return; }
 nextModal();
 if(G&&G.mode==="play") checkChapter();
}
// ================= 보스 공격 패턴 =================
// 라운드가 올라갈수록 새 패턴이 열리고, 위험한 공격(레이저·돌진·폭발)은 항상 미리 경고가 나와요.
function bulletN(n){ return Math.max(3, Math.round(n*(1))); }
function eShot(e, ang, spd, o={}){ G.ebullets.push(Object.assign({x:e.x,y:e.y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,r:7,dmg:5+e.k*1.2,life:4,col:e.col},o)); }
// 돌진: 라운드가 높을수록 경고가 짧아지고, 빨라지고, 연속 돌진·탄 흔적·예측 조준이 붙어요.
function startDash(e, left){
 const p=G.p, k=e.k, lead=k>=8?.35:0;   // 8라운드부터는 내가 움직이는 쪽을 예측
 const tx=p.x+(p.moving?(p.mvx||0)*p.spd*lead:0), ty=p.y+(p.moving?(p.mvy||0)*p.spd*lead:0);
 const d=Math.hypot(tx-e.x,ty-e.y)||1, spd=Math.min(1250,520+k*45+d*.5), warn=Math.max(.5,.95-(k-5)*.07)*(left>0&&e.dash?.85:1);
 e.dash={warn, t:.5, spd, dx:(tx-e.x)/d, dy:(ty-e.y)/d, len:spd*.5, left, trail:k>=8};
 G.hazards.push({kind:"dashwarn",boss:e,life:warn,T:warn}); BSFX.dashWarn(warn);
}
function addLaser(e, ang, warn, fixed){ G.hazards.push({kind:"laser",boss:e,ang,warn,T:warn,on:.4,len:1500,w:26,dmg:10+e.k*1.6,fixed,hit:false}); BSFX.laserCharge(warn); }
function hazardsUpdate(dt){
 const p=G.p;
 for(const h of G.hazards){
  if(h.boss && h.boss.dead){ h.life=0; h.on=0; h.warn=0; h.done=true; continue; }
  if(hazardStep(h,dt)) continue;
  if(h.kind==="laser"){
   if(h.warn>0){ h.warn-=dt; if(!h.fixed && h.warn>h.T*.45) { const ta=Math.atan2(p.y-h.boss.y,p.x-h.boss.x), d=((ta-h.ang+Math.PI*3)%(Math.PI*2))-Math.PI; h.ang+=d*Math.min(1,dt*3); } if(h.warn<=0){ BSFX.laserFire(); G.shake=Math.max(G.shake,.12); } continue; }
   h.on-=dt; if(h.on<=0){ h.done=true; continue; }
   const bx=h.boss.x, by=h.boss.y, cx=Math.cos(h.ang), cy=Math.sin(h.ang), t=(p.x-bx)*cx+(p.y-by)*cy;
   if(!h.hit && t>0 && t<h.len && Math.abs(-(p.x-bx)*cy+(p.y-by)*cx)<h.w/2+p.r-4 && p.inv<=0){ h.hit=true; damagePlayer(h.dmg); }
  } else if(h.kind==="bomb"){
   h.warn-=dt; if(h.warn<=0){ h.done=true; if(h.end) h.end(); BSFX.boom(); G.shake=Math.max(G.shake,.18);
    for(let i=0;i<14;i++) G.fx.push({kind:"spark",x:h.x,y:h.y,vx:rnd(-220,220),vy:rnd(-220,220),life:.45,T:.45,col:h.boss.col});
    G.fx.push({kind:"ring",x:h.x,y:h.y,r:10,R:h.r,life:.3,T:.3,col:"#ffb02e"});
    if(Math.hypot(p.x-h.x,p.y-h.y)<h.r+p.r-4 && p.inv<=0) damagePlayer(h.dmg); }
  } else if(h.kind==="dashwarn"){ h.life-=dt; if(h.life<=0) h.done=true; }
 }
 G.hazards=G.hazards.filter(h=>!h.done);
 // 유도탄: 일정 시간 동안 나를 향해 방향을 튼다
 for(const b of G.ebullets) if(b.seek>0){ b.seek-=dt; const a=Math.atan2(p.y-b.y,p.x-b.x), v=Math.hypot(b.vx,b.vy); let c=Math.atan2(b.vy,b.vx), d=((a-c+Math.PI*3)%(Math.PI*2))-Math.PI; c+=clamp(d,-2.2*dt,2.2*dt); b.vx=Math.cos(c)*v; b.vy=Math.sin(c)*v; }
}
// 경험치 금화: 빙글빙글 도는 픽셀 금화 (큰 금화일수록 경험치가 많아요)
// 금화는 회전 단계별 그림을 미리 그려 두고 붙여요(금화가 수백 개여도 가볍게)
const COIN_CACHE=new Map(), COIN_PH=20;
function drawCoin(g, X=ctx, T=(G?G.t:0), fast=false){
 if(fast){
  const R=g.v>=20?26:g.v>=5?12:7, ph=T*5+(g.x*.37+g.y*.13), bob=Math.sin(T*4+g.x*.1)*2;
  const pi=((Math.round((((ph%(Math.PI*2))+Math.PI*2)%(Math.PI*2))/(Math.PI*2)*COIN_PH))%COIN_PH);
  const tw=g.v>=20?Math.round((Math.sin(T*4+g.x)+1)*1.5):0, Sx=Math.max(1,Math.round(fast*2)/2);
  const key=R+"|"+pi+"|"+tw+"|"+Sx; let im=COIN_CACHE.get(key);
  if(!im){ const half=R+12, c=document.createElement("canvas"); c.width=c.height=Math.ceil(half*2*Sx); const cx=c.getContext("2d"); cx.scale(Sx,Sx);
   drawCoin({x:half,y:half,v:g.v,__ph:pi/COIN_PH*Math.PI*2,__tw:tw/3}, cx, 0); im={c,half}; COIN_CACHE.set(key,im); }
  X.drawImage(im.c, g.x-im.half, g.y+bob-im.half, im.half*2, im.half*2); return;
 }
 const R=g.v>=20?26:g.v>=5?12:7, ph=g.__ph!==undefined?g.__ph:T*5+(g.x*.37+g.y*.13), c=Math.cos(ph), w=Math.max(.14,Math.abs(c)), bob=g.__ph!==undefined?0:Math.sin(T*4+g.x*.1)*2, x=g.x, y=g.y+bob, rx=R*w;
 X.save();
 X.globalAlpha=g.__ph!==undefined?.38:.32+.12*Math.sin(T*6+g.x); X.fillStyle="#ffd84a"; X.beginPath(); X.arc(x,y,R+6,0,7); X.fill(); X.globalAlpha=1;
 X.fillStyle="#5a3600"; X.beginPath(); X.ellipse(x,y,rx+2,R+2,0,0,7); X.fill();               // 테두리
 X.fillStyle=c>0?"#e09b12":"#d48a0a"; X.beginPath(); X.ellipse(x,y,rx+.5,R,0,0,7); X.fill(); // 옆면
 if(w>.3){ X.fillStyle="#ffcf2e"; X.beginPath(); X.ellipse(x-(c>0?.8:-.8),y,rx*.82,R*.82,0,0,7); X.fill();
  X.strokeStyle="#c27c06"; X.lineWidth=1.4; X.beginPath(); X.ellipse(x,y,rx*.55,R*.55,0,0,7); X.stroke();
  if(w>.55){ X.fillStyle="#b06f04"; X.fillRect(x-1,y-R*.38,2,R*.76); X.fillRect(x-rx*.25,y-R*.18,rx*.5,2); } // 가운데 무늬
  X.fillStyle="rgba(255,255,255,.85)"; X.fillRect(x-rx*.5,y-R*.62,Math.max(1.5,rx*.28),2.5); }
 else { X.fillStyle="#fff3a0"; X.fillRect(x-1,y-R+2,2,R*2-4); }                                    // 옆으로 선 순간 반짝
 if(g.v>=20){ const tw=g.__tw!==undefined?g.__tw:(Math.sin(T*4+g.x)+1)/2; X.globalAlpha=.4+.6*tw; X.fillStyle="#fff"; for(const [sx,sy,k] of [[.7,-1.05,1],[-.95,-.4,.7],[.8,.75,.6]]){ const px=x+R*sx, py=y+R*sy, L=Math.round(5*k*(.6+.4*tw)); X.fillRect(px-1,py-L,2,L*2); X.fillRect(px-L,py-1,L*2,2); } X.globalAlpha=1; }
 X.restore();
}
function drawHazards(){
 for(const h of G.hazards){
  if(hazardDraw(h)) continue;
  if(h.kind==="laser"){
   const bx=h.boss.x, by=h.boss.y, ex=bx+Math.cos(h.ang)*h.len, ey=by+Math.sin(h.ang)*h.len;
   ctx.save(); ctx.lineCap="round";
   if(h.warn>0){ const f=1-h.warn/h.T, blink=(Math.sin(G.t*30)>0)?1:.45;
    ctx.globalAlpha=(.25+.5*f)*blink; ctx.strokeStyle="#ff3b3b"; ctx.lineWidth=2+f*4; ctx.setLineDash([14,10]); ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(ex,ey); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalAlpha=.12+.12*f; ctx.lineWidth=h.w; ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(ex,ey); ctx.stroke();
   } else { const a=Math.max(0,h.on/.4);
    ctx.globalAlpha=.7*a; ctx.strokeStyle="#ff3b3b"; ctx.lineWidth=h.w+16; ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(ex,ey); ctx.stroke();
    ctx.globalAlpha=a; ctx.strokeStyle=h.boss.col; ctx.lineWidth=h.w*.75; ctx.stroke(); ctx.strokeStyle="#fff"; ctx.lineWidth=h.w*.35; ctx.stroke(); }
   ctx.restore();
  } else if(h.kind==="bomb"){ const f=1-h.warn/h.T;
   ctx.save(); ctx.globalAlpha=.18+.22*f; ctx.fillStyle="#ff3b3b"; ctx.beginPath(); ctx.arc(h.x,h.y,h.r,0,7); ctx.fill();
   ctx.globalAlpha=.9; ctx.strokeStyle="#ff6b4a"; ctx.lineWidth=2; ctx.setLineDash([8,6]); ctx.beginPath(); ctx.arc(h.x,h.y,h.r,0,7); ctx.stroke(); ctx.setLineDash([]);
   ctx.globalAlpha=.55; ctx.fillStyle="#ffb02e"; ctx.beginPath(); ctx.arc(h.x,h.y,h.r*f,0,7); ctx.fill();
   ctx.globalAlpha=1; ctx.fillStyle="#fff"; ctx.font="bold 18px 'Do Hyeon'"; ctx.textAlign="center"; ctx.fillText("!",h.x,h.y+6); ctx.restore();
  } else if(h.kind==="dashwarn"){ const e=h.boss, D=e.dash; if(!D) continue; const f=1-h.life/h.T;
   continue; }   // 돌진 길은 모든 효과 위에 safeTop()이 그려요
 }
}
function damagePlayer(d){ if(PV.on) return; const p=G.p; if(G.buffs && G.buffs.inv>0){ if(!(p.blockT>0)){ p.blockT=.3; G.texts.push({x:p.x,y:p.y-26,txt:"막음!",life:.5,col:"#9be7ff"}); } return; } if(G.hidden) d*=HID.dmg; { const by=G.enemies.find(e=>!e.dead&&!e.under&&dist2(e,p)<(e.r+p.r)**2); G.hitBy=by?(by.type==="boss"?"boss":by.type):"skill"; } p.hp-=d; p.inv=.6; p.hurtT=.18; G.shake=.15; SFX.hurt(); G.texts.push({x:p.x,y:p.y-24,txt:"-"+Math.round(d),life:.6,col:"#ff6b6b"}); }
function gainXp(v){ G.xp+=v; while(G.xp>=G.need){ G.xp-=G.need; G.lvl++; G.need=xpNeed(G.lvl); G.pendingLv++; } }

// ================= 그리기 =================
function hash(x,y){ let h=(Math.imul(x,374761393)+Math.imul(y,668265263))|0; h=Math.imul(h^(h>>>13),1274126177); h^=h>>>16; return (h>>>0)/4294967296; }
// ================= 맵 (청크 단위 도트 배경 + 조명) =================
const CHUNK=512, PXU=2;               // 청크 크기, 도트 한 칸 크기
const chunkCache=new Map();
function crng(a,b,salt){ return srand((Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(salt||1,83492791))>>>0); }
function pr(c,x,y,w,h,col){ c.fillStyle=col; c.fillRect(Math.round(x/PXU)*PXU,Math.round(y/PXU)*PXU,Math.max(PXU,Math.round(w/PXU)*PXU),Math.max(PXU,Math.round(h/PXU)*PXU)); }
function getChunk(cx,cy){
 const theme=G.stage.theme, key=theme+":"+cx+","+cy;
 let ch=chunkCache.get(key); if(ch){ chunkCache.delete(key); chunkCache.set(key,ch); return ch; }
 const cv=document.createElement("canvas"); cv.width=CHUNK; cv.height=CHUNK; const c=cv.getContext("2d");
 ch={cv, lights:[], vents:[], pools:[], x:cx*CHUNK, y:cy*CHUNK};
 const R=crng(cx,cy,theme.length*7);
 if(theme==="lab") drawLabChunk(c,ch,R); else if(theme==="cafe") drawCafeChunk(c,ch,R); else drawBodyChunk(c,ch,R);
 chunkCache.set(key,ch); if(chunkCache.size>48) chunkCache.delete(chunkCache.keys().next().value);
 return ch;
}
// ---------- 실험실 ----------
function shadow(c,x,y,w,h){ c.fillStyle="rgba(0,0,0,.35)"; c.fillRect(x+6,y+h,w-4,8); c.fillRect(x+w,y+6,6,h-2); }
function labProp(c,ch,type,x,y,R){
 if(type==="bench"){
  const w=150,h=58; shadow(c,x,y,w,h);
  pr(c,x,y,w,h,"#0d0f17"); pr(c,x+2,y+2,w-4,h-4,"#2a3042"); pr(c,x+2,y+2,w-4,4,"#3d455e"); pr(c,x+2,y+h-8,w-4,6,"#20253a");
  let ix=x+10;
  while(ix<x+w-24){
   const t=R();
   if(t<.25){ // 비커
    const col=["#5ff0a0","#ff7bd5","#7fd4ff","#ffd84a"][Math.floor(R()*4)];
    pr(c,ix,y+12,12,16,"#0d0f17"); pr(c,ix+2,y+14,8,12,"#d8ecff"); pr(c,ix+2,y+20,8,6,col); pr(c,ix+2,y+14,2,6,"#ffffff");
    ch.lights.push({x:ch.x+ix+6,y:ch.y+y+22,r:46,col:col.startsWith("#5f")?"rgba(95,240,160,":"rgba(127,212,255,",f:true,small:true}); ix+=18;
   } else if(t<.45){ // 현미경
    pr(c,ix,y+30,16,6,"#0d0f17"); pr(c,ix+2,y+31,12,4,"#9aa3b8"); pr(c,ix+6,y+12,6,20,"#0d0f17"); pr(c,ix+7,y+13,4,18,"#c8d0e2"); pr(c,ix+3,y+12,10,5,"#6c7488"); ix+=22;
   } else if(t<.62){ // 분젠 버너
    pr(c,ix+2,y+30,10,6,"#0d0f17"); pr(c,ix+4,y+16,6,15,"#7d8698"); pr(c,ix+4,y+10,6,6,"#5fb8ff"); pr(c,ix+6,y+8,2,4,"#e8f6ff");
    ch.lights.push({x:ch.x+ix+7,y:ch.y+y+12,r:70,col:"rgba(95,184,255,",f:true,small:true}); ix+=18;
   } else if(t<.8){ // 시험관 꽂이
    pr(c,ix,y+28,26,6,"#6b4a2a"); ["#ff7b9c","#ffd84a","#7fd4ff"].forEach((cc,i)=>{ pr(c,ix+3+i*8,y+12,6,18,"#cfe7ff"); pr(c,ix+3+i*8,y+22,6,8,cc); }); ix+=32;
   } else { // 노트북
    pr(c,ix,y+14,28,20,"#0d0f17"); pr(c,ix+2,y+16,24,14,"#3a4ad0"); pr(c,ix+4,y+18,14,2,"#9fd3ff"); pr(c,ix+4,y+22,18,2,"#9fd3ff"); pr(c,ix,y+34,30,4,"#555d72");
    ch.lights.push({x:ch.x+ix+14,y:ch.y+y+24,r:55,col:"rgba(120,150,255,",small:true}); ix+=34;
   }
  }
 } else if(type==="sink"){
  const w=70,h=56; shadow(c,x,y,w,h);
  pr(c,x,y,w,h,"#0d0f17"); pr(c,x+2,y+2,w-4,h-4,"#8e98ad"); pr(c,x+10,y+12,w-20,h-22,"#3f4a63"); pr(c,x+12,y+14,w-24,4,"#5b6885"); pr(c,x+w/2-2,y+4,4,10,"#c8d0e2"); pr(c,x+w/2-1,y+h/2,2,2,"#0d0f17");
 } else if(type==="cabinet"){
  const w=110,h=40; shadow(c,x,y,w,h);
  pr(c,x,y,w,h,"#0d0f17"); pr(c,x+2,y+2,w-4,h-4,"#3c5e5a"); for(let i=0;i<3;i++){ pr(c,x+6+i*34,y+6,30,h-12,"#4b7570"); pr(c,x+18+i*34,y+h/2-2,6,4,"#c8d0e2"); }
  pr(c,x+2,y+2,w-4,3,"#5d8d87");
 } else if(type==="spill"){
  const col=R()<.5?["#2f8f5c","#5ff0a0","rgba(95,240,160,"]:["#8a3ea0","#ff7bd5","rgba(255,123,213,"];
  for(let i=0;i<7;i++){ const a=i*0.9, rr=10+R()*14; c.fillStyle=col[0]; c.beginPath(); c.arc(x+30+Math.cos(a)*14,y+20+Math.sin(a)*8,rr,0,7); c.fill(); }
  c.fillStyle=col[1]; c.beginPath(); c.arc(x+30,y+20,12,0,7); c.fill(); pr(c,x+22,y+12,4,2,"#ffffff");
  ch.lights.push({x:ch.x+x+30,y:ch.y+y+20,r:90,col:col[2],f:true});
 } else if(type==="papers"){
  for(let i=0;i<4;i++){ const px=x+R()*60, py=y+R()*30; pr(c,px,py,18,22,"#0d0f17"); pr(c,px+2,py+2,14,18,"#d8dcea"); for(let l=0;l<4;l++) pr(c,px+4,py+5+l*4,10,2,"#8f97ad"); }
 }
}
function visibleChunks(camX,camY){
 const out=[]; const x0=Math.floor((camX-VW/2)/CHUNK), x1=Math.floor((camX+VW/2)/CHUNK), y0=Math.floor((camY-VH/2)/CHUNK), y1=Math.floor((camY+VH/2)/CHUNK);
 for(let i=x0;i<=x1;i++) for(let j=y0;j<=y1;j++) out.push(getChunk(i,j));
 return out;
}
function drawFloor(camX,camY){
 const chs=visibleChunks(camX,camY);
 for(const ch of chs) ctx.drawImage(ch.cv,ch.x,ch.y);
 G._chs=chs;
 drawFloorFx(chs);
}
// ---------- 주변 입자 (먼지·포자·불티) ----------
function ambientUpdate(dt){
 if(!G.amb) G.amb=[];
 const th=G.stage.theme, p=G.p, want=th==="body"?26:40;
 while(G.amb.length<want) G.amb.push(newMote(true));
 for(const m of G.amb){ m.x+=m.vx*dt; m.y+=m.vy*dt; m.life-=dt; m.ph+=dt*m.w;
  if(m.life<=0 || Math.abs(m.x-p.x)>VW*.7 || Math.abs(m.y-p.y)>VH*.7) Object.assign(m,newMote(false)); }
 for(const ch of (G._chs||[])) for(const v of ch.vents){ if(Math.random()<dt*3) G.fx.push({kind:"smoke",x:v.x+rnd(-4,4),y:v.y,vx:rnd(-8,8),vy:rnd(-40,-25),life:2,T:2,r:6}); }
}
function ambientDraw(){
 for(const m of G.amb||[]){ if(m.rbc){ drawRBC(m); continue; } ctx.globalAlpha=Math.min(1,m.life)*(.35+.3*Math.sin(m.ph)); ctx.fillStyle=m.col; ctx.fillRect(Math.round(m.x),Math.round(m.y),m.s,m.s); }
 ctx.globalAlpha=1;
}
// ---------- 조명 ----------
const LM=document.createElement("canvas"), lmc=LM.getContext("2d");
const DARK={lab:"rgba(3,10,22,.42)", cafe:"rgba(16,8,4,.40)", body:"rgba(26,0,10,.38)"};
// 빛 구멍은 둥근 그라데이션 하나를 미리 그려 두고 크기만 바꿔 붙여요(매 프레임 그라데이션을 새로 만들지 않게)
const HOLE=(()=>{ const c=document.createElement("canvas"); c.width=c.height=128; const x=c.getContext("2d"), g=x.createRadialGradient(64,64,0,64,64,64); g.addColorStop(0,"rgba(0,0,0,1)"); g.addColorStop(.55,"rgba(0,0,0,.6)"); g.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle=g; x.fillRect(0,0,128,128); return c; })();
function drawLighting(camX,camY){
 const w=cv.width, h=cv.height, S=SCALE*DPR, q=.4;
 if(LM.width!==Math.ceil(w*q)||LM.height!==Math.ceil(h*q)){ LM.width=Math.ceil(w*q); LM.height=Math.ceil(h*q); }
 const toS=(x,y)=>[((x-camX)*S+w/2)*q, ((y-camY)*S+h/2)*q];
 lmc.globalCompositeOperation="source-over"; lmc.clearRect(0,0,LM.width,LM.height);
 lmc.fillStyle=DARK[G.stage.theme]; lmc.fillRect(0,0,LM.width,LM.height);
 lmc.globalCompositeOperation="destination-out";
 const hole=(x,y,r,a=1)=>{ const [sx,sy]=toS(x,y), rr=r*S*q; if(sx<-rr||sy<-rr||sx>LM.width+rr||sy>LM.height+rr) return; lmc.globalAlpha=Math.min(1,a); lmc.drawImage(HOLE,sx-rr,sy-rr,rr*2,rr*2); lmc.globalAlpha=1; };
 const p=G.p; hole(p.x,p.y,300,1); hole(p.x,p.y,120,1);
 const lights=[]; for(const ch of (G._chs||[])) for(const l of ch.lights) lights.push(l);
 for(const l of lights){ const fl=l.f?(.85+.15*Math.sin(G.t*(l.small?9:3)+l.x)):1; hole(l.x,l.y,l.r*fl,.9); }
 for(const c of G.chests) hole(c.x,c.y,110,.9);
 for(const c of G.sinks) hole(c.x,c.y,100,.9);
 for(const e of G.enemies) if(e.type==="boss") hole(e.x,e.y,e.r*3,.8); else if(e.type==="mutant") hole(e.x,e.y,90,.9);
 for(const b of G.bolts) if(b.big) hole(b.x2,b.y2,180,.9);
 for(const h of G.hazards){
  if(h.kind==="laser"){ const on=h.warn<=0, cx=Math.cos(h.ang), cy=Math.sin(h.ang); for(let d=40; d<Math.min(h.len,900); d+=80) hole(h.boss.x+cx*d,h.boss.y+cy*d,on?90:55,on?.9:.45); }
  else if(h.kind==="safe") for(const s of h.S) hole(s.x,s.y,120,1);
  else if(h.kind==="zone") hole(h.x,h.y,h.R*1.4,.8);
  else if(h.kind==="bomb") hole(h.x,h.y,h.r*1.5,.75);
 }
 for(const b of G.ebullets) hole(b.x,b.y,30,.5);
 for(const c of G.drops) hole(c.x,c.y,70,.9);
 { let n=0; for(const g of G.gems){ if(Math.abs(g.x-p.x)<VW*.6&&Math.abs(g.y-p.y)<VH*.6){ hole(g.x,g.y,g.v>=20?70:g.v>=5?34:26,.55); if(++n>140) break; } } }
 for(const g of G.gad) if(g.kind!=="beam") hole(g.x,g.y,g.R?g.R*1.3:70,.7);
 for(const s of G.shots) hole(s.x,s.y,50,.6);
 ctx.setTransform(1,0,0,1,0,0); ctx.imageSmoothingEnabled=true; ctx.drawImage(LM,0,0,w,h); ctx.imageSmoothingEnabled=false;
 // 색 있는 빛 (더하기)
 ctx.globalCompositeOperation="lighter";
 for(const l of lights){ const [sx,sy]=[(l.x-camX)*S+w/2,(l.y-camY)*S+h/2], rr=l.r*S*.8; if(sx<-rr||sy<-rr||sx>w+rr||sy>h+rr) continue; const fl=l.f?(.8+.2*Math.sin(G.t*(l.small?9:3)+l.x)):1; const g=ctx.createRadialGradient(sx,sy,0,sx,sy,rr); g.addColorStop(0,l.col+(.22*fl)+")"); g.addColorStop(1,l.col+"0)"); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(sx,sy,rr,0,7); ctx.fill(); }
 ctx.globalCompositeOperation="source-over";
}

function draw(){
 const w=cv.width, h=cv.height;
 ctx.setTransform(1,0,0,1,0,0); ctx.imageSmoothingEnabled=false;
 ctx.fillStyle="#0b0d14"; ctx.fillRect(0,0,w,h);
 if(!G){ drawLobby(w,h); return; }
 const p=G.p;
 const sh=G.shake>0?G.shake*14:0;
 let cy0=p.y; if(G.bounds){ const lim=Math.max(0,(G.bounds.y2-G.bounds.y1)/2+70-VH/2); cy0=clamp(p.y,-lim,lim); }
 const camX=p.x+rnd(-sh,sh), camY=cy0+rnd(-sh,sh);
 const S=SCALE*DPR;
 ctx.setTransform(S,0,0,S, w/2-camX*S, h/2-camY*S);
 drawFloor(camX,camY);
 drawGadFloor();
 // 보석
 const vx0=camX-w/2/S-40, vx1=camX+w/2/S+40, vy0=camY-h/2/S-40, vy1=camY+h/2/S+40;
 for(const g of G.gems){ if(g.x<vx0||g.x>vx1||g.y<vy0||g.y>vy1) continue; if(!g.heal){ drawCoin(g,ctx,G.t,S); continue; } const c="#ff5d7a", s=10; const bob=Math.sin(G.t*4+g.x*.1)*1.5; const gy=g.y+bob;
  ctx.globalAlpha=.28; ctx.fillStyle=c; ctx.beginPath(); ctx.arc(g.x,gy,s+4,0,7); ctx.fill(); ctx.globalAlpha=1;
  ctx.fillStyle="#14101f"; ctx.beginPath(); ctx.moveTo(g.x,gy-s-3); ctx.lineTo(g.x+s+2,gy); ctx.lineTo(g.x,gy+s+3); ctx.lineTo(g.x-s-2,gy); ctx.fill();
  ctx.fillStyle=c; ctx.beginPath(); ctx.moveTo(g.x,gy-s-1); ctx.lineTo(g.x+s,gy); ctx.lineTo(g.x,gy+s+1); ctx.lineTo(g.x-s,gy); ctx.fill();
  ctx.fillStyle="rgba(255,255,255,.45)"; ctx.beginPath(); ctx.moveTo(g.x,gy-s-1); ctx.lineTo(g.x-s,gy); ctx.lineTo(g.x,gy); ctx.fill();
  ctx.fillStyle="rgba(255,255,255,.9)"; ctx.fillRect(g.x-2,gy-s+2,3,3); if(g.heal){ ctx.fillStyle="#fff"; ctx.fillRect(g.x-4,gy-1,8,3); ctx.fillRect(g.x-1,gy-4,3,8); } }
 // 보스 드랍 카드
 for(const c of G.drops){ const bob=Math.sin(G.t*5)*3; ctx.save(); ctx.globalAlpha=.35+.15*Math.sin(G.t*8); ctx.fillStyle=QCARDS[c.id].col; ctx.beginPath(); ctx.arc(c.x,c.y+bob,24,0,7); ctx.fill(); ctx.restore(); drawCardIcon(ctx,c.x,c.y+bob,c.id,1.2); }
 // 상자
 for(const c of G.chests){ const bob=Math.round(Math.sin(c.t*3)*3), img=SPR.chest[Math.floor(c.t*4)%4];
  ctx.save(); ctx.translate(c.x,c.y);
  ctx.globalAlpha=.25+.15*Math.sin(c.t*5); const gl=ctx.createRadialGradient(0,0,4,0,0,46); gl.addColorStop(0,"rgba(255,216,74,1)"); gl.addColorStop(1,"rgba(255,216,74,0)"); ctx.fillStyle=gl; ctx.beginPath(); ctx.arc(0,0,46,0,7); ctx.fill(); ctx.globalAlpha=1;
  ctx.fillStyle="rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(0,22,20,5,0,0,7); ctx.fill();
  ctx.drawImage(img,-img.width/2,-img.height/2-4+bob);
  for(let i=0;i<3;i++){ const ph=(c.t*1.2+i/3)%1, a=i*2.1+c.t*.5, rr=18+ph*16; ctx.globalAlpha=1-ph; ctx.fillStyle="#fff6c0"; const sx=Math.cos(a)*rr, sy=Math.sin(a)*rr*.6-10-ph*14; ctx.fillRect(sx-1,sy-3,2,6); ctx.fillRect(sx-3,sy-1,6,2); }
  ctx.globalAlpha=1; ctx.restore(); }
 // 적
 for(const e of G.enemies){
  if(e.type==="boss"){ drawBoss(e); continue; }
  if(e.res) drawShell(e,false);
  const M=mobSet(e.type), fi=Math.floor(G.t*6+(e.seed||0))%3, s=e.hitT>.06?M.hit[fi]:M.n[fi];
  if(e.type==="phage" && e.ch && e.ch.warn>0){ ctx.save(); ctx.globalAlpha=.35+.35*((Math.sin(G.t*30)>0)?1:0); ctx.strokeStyle="#ffd84a"; ctx.lineWidth=e.r*1.3; ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(e.x,e.y); ctx.lineTo(e.x+e.ch.dx*210,e.y+e.ch.dy*210); ctx.stroke(); ctx.restore(); }
  if((e.type==="spore"||(e.type==="split"&&!e.small)) && e.st<.45){ ctx.save(); ctx.globalAlpha=.5*(1-e.st/.45); ctx.fillStyle=mobCol(e.type); ctx.beginPath(); ctx.arc(e.x,e.y,e.r*1.5,0,7); ctx.fill(); ctx.restore(); }
  ctx.fillStyle="rgba(0,0,0,.28)"; ctx.beginPath(); ctx.ellipse(e.x,e.y+e.r*.9,e.r*.9,e.r*.3,0,0,7); ctx.fill();
  ctx.save(); ctx.translate(Math.round(e.x),Math.round(e.y)); if(G.p.x<e.x) ctx.scale(-1,1); if(e.small) ctx.scale(.65,.65); if(e.big) ctx.scale(e.big,e.big); if(e.squash>0){ const q=e.squash/.14; ctx.scale(1+.22*q,1-.16*q); } ctx.drawImage(s,-s.width/2,-s.height/2); ctx.restore();
  if(e.res) drawShell(e,true); if(e.frz>0) drawFrozen(e); if(e.type==="mutant") drawMutantTag(e);
 }
 drawExtras();
 // 플레이어
 drawHero();
 drawGadTop();
 for(const s of G.shots) if(s.kind==="phage") drawPhageShot(s);
 // 보스 위험 지대(경고·레이저·폭발)
 drawHazards();
 // 적 탄
 for(const b of G.ebullets){ ctx.fillStyle=b.col; ctx.globalAlpha=.35; ctx.beginPath(); ctx.arc(b.x,b.y,b.r+5,0,7); ctx.fill(); ctx.globalAlpha=1; ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(b.x,b.y,b.r-2,0,7); ctx.fill(); ctx.strokeStyle=b.col; ctx.lineWidth=2; ctx.stroke(); }
 // 번개
 for(const b of G.bolts){ if(b.evo){ const pts=[[b.x1,b.y1]]; const seg=9; for(let i=1;i<seg;i++){ const k=i/seg; pts.push([b.x1+(b.x2-b.x1)*k+rnd(-14,14), b.y1+(b.y2-b.y1)*k+rnd(-14,14)]); } pts.push([b.x2,b.y2]);
   ctx.save(); ctx.lineCap="round"; ctx.lineJoin="round"; for(const [lw,col] of [[b.big?16:10,"rgba(170,90,255,.35)"],[b.big?7:4,"#d8a8ff"],[b.big?3:2,"#ffffff"]]){ ctx.strokeStyle=col; ctx.lineWidth=lw; ctx.beginPath(); pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.stroke(); }
   if(b.big){ for(let k2=0;k2<2;k2++){ const i=2+((Math.random()*5)|0); const [x0,y0]=pts[i]; ctx.strokeStyle="#e8d0ff"; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x0+rnd(-30,30),y0+rnd(10,40)); ctx.stroke(); } }
   ctx.restore(); continue; }
  ctx.strokeStyle=b.big?"#e8f6ff":"#bfe9ff"; ctx.lineWidth=b.big?4:2.5; ctx.beginPath(); ctx.moveTo(b.x1,b.y1); const seg=7; for(let i=1;i<seg;i++){ const k=i/seg; ctx.lineTo(b.x1+(b.x2-b.x1)*k+rnd(-10,10), b.y1+(b.y2-b.y1)*k+rnd(-10,10)); } ctx.lineTo(b.x2,b.y2); ctx.stroke(); ctx.strokeStyle="rgba(120,200,255,.5)"; ctx.lineWidth=b.big?9:5; ctx.stroke(); }
 // 효과
 for(const f of G.fx){ const a=f.life/f.T; if(drawFxX(f,a)) continue; if(f.kind==="prism"){ ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(f.a); ctx.globalAlpha=a; for(let i=0;i<5;i++){ const an=(i-2)*.16; ctx.fillStyle=`hsla(${i*60},100%,65%,.35)`; ctx.beginPath(); ctx.moveTo(14,0); ctx.lineTo(14+150*Math.cos(an-.07),150*Math.sin(an-.07)); ctx.lineTo(14+150*Math.cos(an+.07),150*Math.sin(an+.07)); ctx.fill(); }
   ctx.fillStyle="rgba(230,250,255,.9)"; ctx.strokeStyle="#ffffff"; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(22,0); ctx.lineTo(6,-11); ctx.lineTo(6,11); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); continue; }
  if(f.kind==="boom"){ const r=f.R*(1.05-a*.55), g=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,r); g.addColorStop(0,`rgba(255,255,240,${a})`); g.addColorStop(.35,`hsla(${f.hue},100%,70%,${a*.85})`); g.addColorStop(1,`hsla(${f.hue},100%,55%,0)`); ctx.globalAlpha=1; ctx.fillStyle=g; ctx.beginPath(); ctx.arc(f.x,f.y,r,0,7); ctx.fill(); continue; }
  if(f.kind==="puff"){ ctx.globalAlpha=a*.55; ctx.fillStyle="#cfd6e8"; ctx.beginPath(); ctx.arc(f.x,f.y,f.r+(1-a)*6,0,7); ctx.fill(); } else if(f.kind==="smoke"){ ctx.globalAlpha=a*.35; ctx.fillStyle="#8a7a74"; ctx.beginPath(); ctx.arc(f.x,f.y,f.r+(1-a)*14,0,7); ctx.fill(); } else if(f.kind==="spark"){ ctx.globalAlpha=a; ctx.fillStyle=f.col; ctx.fillRect(f.x-2,f.y-2,4,4); } else if(f.kind==="ring"){ ctx.globalAlpha=a; ctx.strokeStyle=f.col; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(f.x,f.y,f.r+(f.R-f.r)*(1-a),0,7); ctx.stroke(); }
  else if(f.kind==="hit"){ ctx.globalAlpha=a; ctx.fillStyle=f.col; const r=f.r*(1.3-a*.3); ctx.beginPath(); for(let i=0;i<8;i++){ const an=i*Math.PI/4, rr=i%2?r*.35:r; ctx.lineTo(f.x+Math.cos(an)*rr,f.y+Math.sin(an)*rr); } ctx.fill(); }
  else if(f.kind==="zap"){ ctx.globalAlpha=a; ctx.strokeStyle=f.col; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(f.x,f.y); const n=5; for(let i=1;i<=n;i++){ const t=i/n, j=i<n?rnd(-7,7):0; ctx.lineTo(f.x+(f.x2-f.x)*t+j, f.y+(f.y2-f.y)*t+j); } ctx.stroke(); ctx.globalAlpha=a*.5; ctx.lineWidth=5; ctx.stroke(); } }
 ctx.globalAlpha=1;
 // 데미지 숫자
 ctx.font="bold 13px DotGothic16, monospace"; ctx.textAlign="center";
 for(const t of G.texts){ ctx.globalAlpha=Math.min(1,t.life*2);
  if(t.dmg){ const age=t.T-t.life, sc=(t.crit?1.5:1.15)*(age<.08?1+(.08-age)*6:1); ctx.save(); ctx.translate(t.x,t.y); ctx.scale(sc,sc); ctx.lineWidth=3; ctx.strokeStyle="rgba(10,6,18,.9)"; ctx.strokeText(t.txt,0,0); ctx.fillStyle=t.col; ctx.fillText(t.txt,0,0); ctx.restore(); continue; }
  ctx.fillStyle="#000"; ctx.fillText(t.txt,t.x+1,t.y+1); ctx.fillStyle=t.col; ctx.fillText(t.txt,t.x,t.y); }
 ctx.globalAlpha=1;
 safeTop();
 ambientDraw();
 drawLighting(camX,camY);
 // 비네팅
 ctx.setTransform(1,0,0,1,0,0);
 const vg=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.75); vg.addColorStop(0,"rgba(0,0,0,0)"); vg.addColorStop(1,G.stage.theme==="body"?"rgba(60,0,16,.6)":G.stage.theme==="cafe"?"rgba(30,12,0,.5)":"rgba(0,0,10,.55)"); ctx.fillStyle=vg; ctx.fillRect(0,0,w,h);
 if(PV.on) return;
 drawOffscreenMarkers(camX,camY);
 if(drag.on){ ctx.globalAlpha=.35; ctx.strokeStyle="#fff"; ctx.lineWidth=3*DPR; ctx.beginPath(); ctx.arc(drag.sx*DPR,drag.sy*DPR,44*DPR,0,7); ctx.stroke(); const dx=drag.x-drag.sx, dy=drag.y-drag.sy, L=Math.min(44,Math.hypot(dx,dy)), a=Math.atan2(dy,dx); ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc((drag.sx+Math.cos(a)*L)*DPR,(drag.sy+Math.sin(a)*L)*DPR,18*DPR,0,7); ctx.fill(); ctx.globalAlpha=1; }
 drawHUD();
}
// ---------- 감정 표현: 머리 옆에 작은 도트 말풍선 아이콘 ----------
// k: ok(정답 반짝) · bad(오답 땀방울) · love(레벨업 하트) · star(진화 별) · boss(깜짝 !) · sweat(체력 낮음) · zzz(가만히 있을 때) · yum(회복)
function emote(k, dur){ if(!G||!G.p) return; const pr={sweat:1,zzz:0}; if(G.emo && G.emo.t>0 && (pr[k]??2)<(pr[G.emo.k]??2)) return; G.emo={k,t:dur||1.6,T:dur||1.6}; }
const EMO_PIX={
 ok:   {c:{y:"#ffd84a",w:"#fff6c8"}, p:["..y......y..","..y..y...y..",".....y......","yy..yyy..yy.",".....y......","..y..y...y..","..y......y.."]},
 bad:  {c:{b:"#5fb8ff",w:"#e6f6ff",d:"#2a6fb8"}, p:["...b...","..bbb..",".bbwbb.",".bwbbb.","bbbbbbd",".bbbbd.","..ddd.."]},
 love: {c:{p:"#ff6f9c",w:"#ffd0de",d:"#c23a66"}, p:[".pp.pp.","pwppppp","pwppppp","ppppppd",".pppdd.","..pdd..","...d..."]},
 star: {c:{y:"#ffe14a",w:"#fffbe0",o:"#e0a21a"}, p:["....y....","....y....","...yyy...","yyyywyyyy",".yyyyyyo.","..yyyyo..","..yy.yo..",".yo...yo."]},
 boss: {c:{r:"#ff4f5e",w:"#ffe0e3"}, p:["rr.rr","rr.rr","rr.rr","rr.rr",".....","rr.rr","rr.rr"]},
 sweat:{c:{b:"#7fd0ff",w:"#ffffff"}, p:[".b..",".bb.","bwbb","bbbb",".bb."]},
 zzz:  {c:{z:"#a9bcff"}, p:["zzzz.....","...z.....","..z......",".z.......","zzzz.zzz.",".......z.","......z..",".....zzz."]},
 yum:  {c:{g:"#7ff59a",w:"#e8ffe8",d:"#2fa84f"}, p:["..gg..","..gg..","gggggg","gwgggd","..gg..","..dd.."]},
};
function drawEmote(){
 const p=G.p, e=G.emo; if(!e || e.t<=0) return;
 const s=EMO_PIX[e.k]; if(!s) return;
 const age=e.T-e.t, pop=age<.15? .4+age/.15*.8 : age<.25? 1.2-(age-.15)/.1*.2 : 1;
 const a=e.t<.3? e.t/.3 : 1, sc=3*pop, w=s.p[0].length*sc, h=s.p.length*sc;
 const bob=Math.sin(G.t*6)*1.5, x=Math.round(p.x+20), y=Math.round(p.y-58+bob-(e.k==="zzz"?age*6:0));
 ctx.save(); ctx.globalAlpha=a; ctx.translate(x,y);
 // 배경 없이 아이콘만: 어두운 테두리를 한 겹 둘러 밝은 바닥에서도 보이게
 const px=(fill)=>s.p.forEach((row,j)=>{ for(let i=0;i<row.length;i++){ const ch=row[i]; if(ch==="."||!s.c[ch]) continue; ctx.fillStyle=fill||s.c[ch]; ctx.fillRect(Math.round(-w/2+i*sc),Math.round(-h/2+j*sc),Math.ceil(sc),Math.ceil(sc)); } });
 for(const [ox,oy] of [[-2,0],[2,0],[0,-2],[0,2]]){ ctx.save(); ctx.translate(ox,oy); px("#120c1d"); ctx.restore(); }
 px();
 ctx.restore();
}
function drawHero(){
 const p=G.p, H=heroSet(sel.hero);
 if(p.moving){
  // 8방향: 이동 각도를 45°씩 나누고, 경계 근처에서는 이전 방향을 유지해 깜빡임을 막는다
  const ang=Math.atan2(p.mvy||0,p.mvx||0), sec=((Math.round(ang/(Math.PI/4))%8)+8)%8;
  const center=(p.sec??sec)*Math.PI/4; let dif=Math.abs(((ang-center+Math.PI*3)%(Math.PI*2))-Math.PI);
  if(p.sec===undefined || dif>Math.PI/8+.12) p.sec=sec;
  const MAP=[["side",0],["dside",0],["down",0],["dside",1],["side",1],["uside",1],["up",0],["uside",0]];
  p.dir=MAP[p.sec][0]; p.flipS=!!MAP[p.sec][1];
 }
 const dir=p.dir||"down", useL=!!(p.flipS && H[dir+"L"]), set=useL?H[dir+"L"]:H[dir];
 let fr, step=-1;
 if(p.moving){ step=Math.floor(p.walk/1.5)%4; fr=set.walk[step]; }
 else fr=((G.t%3.4)<.13)?set.blink:set.idle[Math.floor(G.t*1.4)%2];
 if(p.moving && step!==p.lastStep){ p.lastStep=step; if(step===0||step===2){ G.fx.push({kind:"puff",x:p.x+(dir==="side"?(p.flipS?6:-6):(step===0?-5:5)),y:p.y+25,vx:-(p.mvx||0)*25,vy:-6,life:.35,T:.35,r:4}); } }
 const hurt=p.hurtT>0; if(hurt) p.hurtT-=1/60;
 const fade = p.inv>0 && !hurt && Math.floor(G.t*16)%2;
 if(G.revFx>0){ const a=Math.min(1,G.revFx/1.2); ctx.save(); ctx.globalAlpha=.35*a; const gr=ctx.createLinearGradient(0,p.y-260,0,p.y+30); gr.addColorStop(0,"rgba(125,255,176,0)"); gr.addColorStop(.7,"rgba(125,255,176,.9)"); gr.addColorStop(1,"rgba(255,255,255,1)"); ctx.fillStyle=gr; const w=44+10*Math.sin(G.t*12); ctx.fillRect(p.x-w/2,p.y-260,w,290);
   ctx.globalAlpha=.6*a; ctx.strokeStyle="#b6ffd3"; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(p.x,p.y+22,36+8*Math.sin(G.t*10),12,0,0,7); ctx.stroke(); ctx.restore(); }
 if(G.buffs.inv>0){ ctx.save(); const a=.35+.15*Math.sin(G.t*10)*(G.buffs.inv<2?2:1); ctx.globalAlpha=a; ctx.strokeStyle="#9be7ff"; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(p.x,p.y-4,34,0,7); ctx.stroke(); ctx.globalAlpha=a*.35; ctx.fillStyle="#9be7ff"; ctx.fill(); ctx.restore(); }
 if(G.buffs.rapid>0||G.buffs.coin2>0){ ctx.save(); ctx.globalAlpha=.22+.1*Math.sin(G.t*9); ctx.fillStyle=G.buffs.rapid>0?BUFFS.rapid.col:BUFFS.coin2.col; ctx.beginPath(); ctx.ellipse(p.x,p.y+18,24,8,0,0,7); ctx.fill(); ctx.restore(); }
 if(G.buffs.atk>0||G.buffs.spd>0){ ctx.save(); ctx.globalAlpha=.25+.12*Math.sin(G.t*8); ctx.fillStyle=G.buffs.atk>0?BUFFS.atk.col:BUFFS.spd.col; ctx.beginPath(); ctx.ellipse(p.x,p.y+4,22,30,0,0,7); ctx.fill(); ctx.restore();
  if(G.buffs.spd>0 && p.moving && Math.random()<.5) G.fx.push({kind:"spark",x:p.x-(p.mvx||0)*14+rnd(-6,6),y:p.y+rnd(-14,20),vx:-(p.mvx||0)*60,vy:-(p.mvy||0)*60,life:.3,T:.3,col:BUFFS.spd.col}); }
 ctx.save(); ctx.translate(Math.round(p.x),Math.round(p.y));
 ctx.fillStyle="rgba(0,0,0,.38)"; ctx.beginPath(); ctx.ellipse(0,26,13,4,0,0,7); ctx.fill();
 if(p.flipS && !useL && dir!=="down" && dir!=="up") ctx.scale(-1,1);
 ctx.globalAlpha = fade ? .45 : 1;
 const img = hurt ? (H.red.get(fr)||fr) : fr;
 ctx.drawImage(img, -24 + (hurt?(Math.random()<.5?-1:1):0), -32);
 ctx.globalAlpha=1; ctx.restore();
 drawEmote();
 // 머리 위 체력바
 const W=34, hpR=Math.max(0,Math.min(1,p.hp/p.maxhp)), bx=Math.round(p.x-W/2), by=Math.round(p.y-40);
 ctx.fillStyle="rgba(10,6,18,.85)"; ctx.fillRect(bx-1,by-1,W+2,6);
 ctx.fillStyle="#3a1f2a"; ctx.fillRect(bx,by,W,4);
 ctx.fillStyle = hpR>.5?"#4fe38a":hpR>.25?"#ffcf3f":"#ff4f5e"; ctx.fillRect(bx,by,Math.round(W*hpR),4);
 ctx.fillStyle="rgba(255,255,255,.35)"; ctx.fillRect(bx,by,Math.round(W*hpR),1);
 // 특수 효과 남은 시간
 const act=Object.entries(G.buffs).filter(([,t])=>t>0);
 if(act.length){ ctx.save(); ctx.font="bold 11px 'Do Hyeon'"; ctx.textAlign="center";
  const lab=act.map(([id,t])=>`${BUFFS[id].tag} ${Math.ceil(t)}`), ws=lab.map(t=>ctx.measureText(t).width+10), tot=ws.reduce((a,b)=>a+b,0)+(ws.length-1)*4; let cx=p.x-tot/2;
  act.forEach(([id,t],i)=>{ const B=BUFFS[id], w=ws[i], x=cx+w/2, y=by-6, blink=t<3&&Math.floor(G.t*6)%2; cx+=w+4;
   ctx.globalAlpha=blink?.45:1; ctx.fillStyle="rgba(10,6,18,.85)"; ctx.fillRect(x-w/2,y-11,w,14); ctx.strokeStyle=B.col; ctx.lineWidth=1; ctx.strokeRect(x-w/2+.5,y-10.5,w-1,13); ctx.fillStyle=B.col; ctx.fillText(lab[i],x,y); });
  ctx.restore(); }
}
function drawBoss(e){
 if(e.under){ ctx.save(); ctx.fillStyle="rgba(30,12,6,.6)"; ctx.beginPath(); ctx.ellipse(e.x,e.y,e.r,e.r*.5,0,0,7); ctx.fill(); ctx.strokeStyle=e.col; ctx.lineWidth=3; for(let i=0;i<6;i++){ const a=i*1.05+G.t*6; ctx.beginPath(); ctx.moveTo(e.x+Math.cos(a)*e.r*.4,e.y+Math.sin(a)*e.r*.2); ctx.lineTo(e.x+Math.cos(a)*e.r,e.y+Math.sin(a)*e.r*.5); ctx.stroke(); } ctx.restore(); return; }
 ctx.save();
 drawBoss0(e); ctx.restore();
}
function drawBoss0(e){
 const r=e.r, t=G.t, B=bossFrames(e.k), fi=Math.floor(t*6)%4, img=B.n[fi];
 const D=r*2*B.size/(B.body*2), top=e.y-D*30/56, left=e.x-D/2;
 ctx.save(); ctx.globalAlpha*=.22+.08*Math.sin(t*4); ctx.fillStyle=e.col; ctx.beginPath(); ctx.arc(e.x,e.y,r*1.45,0,7); ctx.fill(); ctx.restore();
 ctx.fillStyle="rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(e.x,e.y+r*1.05,r*1.1,r*.32,0,0,7); ctx.fill();
 ctx.save(); ctx.translate(e.x,0); if(G.p.x<e.x) ctx.scale(-1,1); ctx.drawImage(img,-D/2,top,D,D); if(e.hitT>0){ ctx.globalAlpha=.3*Math.min(1,e.hitT/.12); ctx.drawImage(B.hit[fi],-D/2,top,D,D); } ctx.restore();   // 맞을 때 눈부시지 않게 옅게만 번쩍여요
 const hy=top+D*.06;
 if(e.res) drawBossShell(e);
 if(shielded(e)){ const sf=1-shieldFactor(); ctx.save(); ctx.globalAlpha=(.2+.35*sf)+.12*Math.sin(t*6)+(e.shieldHit>0?.25:0); ctx.strokeStyle="#9fe8ff"; ctx.lineWidth=5; ctx.beginPath(); ctx.arc(e.x,e.y,r*1.6,0,7); ctx.stroke(); ctx.globalAlpha=.12; ctx.fillStyle="#9fe8ff"; ctx.fill(); ctx.restore();
  ctx.font="14px 'Do Hyeon', sans-serif"; ctx.textAlign="center"; const tx="🛡 보호막 · 퀴즈를 맞힐수록 약해져요"; ctx.fillStyle="#000"; ctx.fillText(tx,e.x+1,e.y+r*1.6+19); ctx.fillStyle="#bff0ff"; ctx.fillText(tx,e.x,e.y+r*1.6+18); }
 // 체력바
 const bw=r*2.4; ctx.fillStyle="#14101f"; ctx.fillRect(e.x-bw/2-2,hy-12,bw+4,10); ctx.fillStyle="#ff4b5c"; ctx.fillRect(e.x-bw/2,hy-10,bw*Math.max(0,e.raid?1:e.hp/e.maxhp),6); ctx.fillStyle="rgba(255,255,255,.3)"; ctx.fillRect(e.x-bw/2,hy-10,bw*Math.max(0,e.hp/e.maxhp),2);
 ctx.font="15px 'Do Hyeon', sans-serif"; ctx.textAlign="center"; ctx.fillStyle="#000"; ctx.fillText(e.name,e.x+1,hy-15); ctx.fillStyle="#ffd0d0"; ctx.fillText(e.name,e.x,hy-16);
 if(e.born!==undefined && G.t-e.born<4.5) bossBubble(e, hy-30, G.t-e.born);
}
// 보스 등장 대사 말풍선 (4.5초)
function bossBubble(e,by,age){ const txt=BOSS_LINES[e.k-1]; if(!txt) return; const a=Math.min(1,age/.25,(4.5-age)/.4); if(a<=0) return;
 ctx.save(); ctx.globalAlpha=a; ctx.font="bold 14px 'Gowun Dodum', sans-serif"; ctx.textAlign="center"; ctx.textBaseline="middle";
 const n=Math.min(txt.length, Math.floor(age*22)), shown=txt.slice(0,n), w=ctx.measureText(txt).width+20, h=26, x0=e.x-w/2, y0=by-h-8;
 ctx.fillStyle="#fffdf4"; ctx.strokeStyle="#120c1d"; ctx.lineWidth=3; ctx.beginPath(); ctx.rect(x0,y0,w,h); ctx.fill(); ctx.stroke();
 ctx.beginPath(); ctx.moveTo(e.x-7,y0+h-1); ctx.lineTo(e.x,y0+h+9); ctx.lineTo(e.x+7,y0+h-1); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(e.x-7,y0+h); ctx.lineTo(e.x,y0+h+9); ctx.lineTo(e.x+7,y0+h); ctx.stroke();
 ctx.fillStyle="#2a1730"; ctx.textAlign="left"; ctx.fillText(shown, x0+10, y0+h/2+1); ctx.restore(); }
function drawOffscreenMarkers(camX,camY){
 const w=cv.width,h=cv.height,S=SCALE*DPR;
 const items=[...G.sinks.map(c=>({x:c.x,y:c.y,col:"#7fe0ff",ic:"🧼"})), ...G.enemies.filter(e=>e.type==="mutant").map(e=>({x:e.x,y:e.y,col:"#c66bff",ic:"🧬"})), ...G.chests.map(c=>({x:c.x,y:c.y,col:"#ffd84a",ic:"📦"})), ...G.enemies.filter(e=>e.type==="boss").map(e=>({x:e.x,y:e.y,col:"#ff5a5a",ic:"💀"}))];
 for(const it of items){
  const sx=w/2+(it.x-camX)*S, sy=h/2+(it.y-camY)*S, m=34*DPR;
  if(sx>m&&sx<w-m&&sy>m&&sy<h-m) continue;
  const a=Math.atan2(sy-h/2,sx-w/2); const cx=clamp(sx,m,w-m), cy=clamp(sy,(cx<260*DPR||cx>w-200*DPR)?150*DPR:m+30*DPR,h-m);
  ctx.save(); ctx.translate(cx,cy); ctx.fillStyle=it.col; ctx.globalAlpha=.9; ctx.beginPath(); ctx.arc(0,0,16*DPR,0,7); ctx.fill(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(22*DPR,0); ctx.lineTo(12*DPR,-7*DPR); ctx.lineTo(12*DPR,7*DPR); ctx.fill(); ctx.restore();
  ctx.font=`${16*DPR}px sans-serif`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText(it.ic,cx,cy+1); ctx.textBaseline="alphabetic";
 }
}
function drawHUD(){
 const w=cv.width, d=DPR, p=G.p;
 ctx.setTransform(d,0,0,d,0,0);
 const W2=w/d;
 // XP 바
 ctx.fillStyle="#120c1d"; ctx.fillRect(0,0,W2,22); ctx.fillStyle="#4fb8ff"; ctx.fillRect(2,2,(W2-4)*Math.min(1,G.xp/G.need),18); ctx.fillStyle="rgba(255,255,255,.25)"; ctx.fillRect(2,2,(W2-4)*Math.min(1,G.xp/G.need),5);
 ctx.font="15px DotGothic16, monospace"; ctx.textAlign="left"; ctx.fillStyle="#fff"; ctx.fillText(`LV ${G.lvl}`,8,16);
 // 시간·라운드
 if(G.raid){ raidHUD(W2); ctx.textAlign="left"; return; }
 const round=Math.min(BOSS_ROUNDS,G.bossKilled+1);
 const toBoss = G.bossSpawned<BOSS_ROUNDS ? G.nextBoss-G.t : 0;
 ctx.textAlign="center"; ctx.font="26px DotGothic16, monospace"; ctx.fillStyle="#000"; ctx.fillText(fmt(G.t),W2/2+2,52); ctx.fillStyle="#fff"; ctx.fillText(fmt(G.t),W2/2,50);
 ctx.font="16px 'Do Hyeon', sans-serif"; ctx.fillStyle="#ffcf3f";
 const bossAlive=G.enemies.some(e=>e.type==="boss");
 const fin = G.finalAt!==undefined && G.bossKilled<BOSS_ROUNDS ? " · 최종 보스 등장!" : "";
 ctx.fillText(G.hidden?"👑 숨은 보스전 · 클리어 기록은 이미 확정!":(G.daily?DAILY.find(r=>r.id===G.daily.id).ic+" ":"")+`ROUND ${round} / ${BOSS_ROUNDS}`+(fin? fin : bossAlive?" · 보스 출현 중!":(chapterHold()?" · 다음 장으로 이동!":G.bossSpawned<BOSS_ROUNDS?` · 다음 보스까지 ${fmt(toBoss)}`:"")),W2/2,72);
 // 체력
 ctx.textAlign="left";
 const hx=10, hy=34, hw=Math.min(220,W2*.3);
 ctx.fillStyle="#120c1d"; ctx.fillRect(hx,hy,hw,16); ctx.fillStyle=p.hp/p.maxhp<.3?"#ff4b5c":"#5ee08a"; ctx.fillRect(hx+2,hy+2,(hw-4)*Math.max(0,p.hp/p.maxhp),12);
 ctx.font="12px DotGothic16, monospace"; ctx.fillStyle="#fff"; ctx.fillText(`${Math.ceil(p.hp)} / ${p.maxhp}`,hx+6,hy+12);
 // 패시브 아이콘(무기는 아래쪽 주력 단추에 있어요)
 let ix=hx;
 for(const [k,l] of Object.entries(G.passives)){ ctx.fillStyle="rgba(35,26,51,.7)"; ctx.fillRect(ix,hy+22,24,24); ctx.font="14px sans-serif"; ctx.fillStyle="#fff"; ctx.fillText(PASSIVES[k].ic,ix+4,hy+40); ctx.font="9px DotGothic16, monospace"; ctx.fillStyle="#7cc8ff"; ctx.fillText(l,ix+17,hy+46); ix+=27; }
 // 보유한 퀴즈 카드
 { let cx=hx; for(const id of ["half","retry","answer"]){ const n=G.items[id]; if(!n) continue; drawCardIcon(ctx,cx+10,hy+66,id,.9); ctx.font="13px 'Do Hyeon', sans-serif"; ctx.textAlign="left"; ctx.fillStyle="#fff"; ctx.fillText(`×${n}`,cx+22,hy+72); cx+=46; } }
 // 오른쪽 정보
 ctx.textAlign="right"; ctx.font="15px 'Do Hyeon', sans-serif"; ctx.fillStyle="#efe9ff";
 ctx.fillText(`처치 ${G.kills}`,W2-12,82); ctx.fillText(`퀴즈 ${G.quizRight} / ${G.quizTotal}`,W2-12,102);
 const ac=Math.round(accNow()*100); ctx.fillStyle=G.quizTotal===0?"#a99cc4":accNow()>=CLEAR_ACC?"#5ee08a":"#ff8c8c"; ctx.fillText(`정답률 ${G.quizTotal?ac+"%":"-"}`,W2-12,122);
 ctx.fillStyle="#a99cc4"; ctx.fillText(`문제 풀이 ${fmt(G.quizTime)}`,W2-12,142); ctx.fillText(G.stage.name,W2-12,162);
 ctx.textAlign="left";
}

// ================= 메인 루프 =================
let last=performance.now();
// 한 프레임에서 오류가 나도 게임 전체가 멈추지 않게: 다음 프레임 예약을 먼저 하고, 오류는 기록만 해요
let loopErrs=0;
function logErr(where,e){ loopErrs++; try{ const L=JSON.parse(localStorage.getItem("germ2-errlog")||"[]"); L.push({at:new Date().toISOString(),where,msg:String(e&&e.stack||e).slice(0,400)}); localStorage.setItem("germ2-errlog",JSON.stringify(L.slice(-20))); }catch(_){} if(loopErrs<5) console.error(where,e); }
window.addEventListener("error",ev=>logErr("window",ev.error||ev.message));
function loop(now){
 requestAnimationFrame(loop);
 try{ loopBody(now); }catch(e){ logErr("loop",e); }
}
function loopBody(now){
 let dt=(now-last)/1000; last=now; dt=Math.max(0,Math.min(dt,.05));   // 음수 시간 방지
 if(G && G.mode==="play"){ try{ update(dt); }catch(e){ logErr("update",e); } }
 if(G) try{ watchdog(dt); }catch(e){ logErr("watchdog",e); }
 if(G && G.ending){}
 else if(G && MUSIC.playing && (G.cleared||(G.raid&&G.over))){ MUSIC.want="victory"; if(MUSIC.duck!==1){ MUSIC.duck=1; musicVol(); } }
 else if(G && MUSIC.playing){ const bs=G.enemies.filter(e=>e.type==="boss"); MUSIC.want = G.raid ? "final" : bs.some(e=>e.k===HID.k) ? "hidden" : bs.some(e=>e.k===BOSS_ROUNDS) ? "final" : bs.length ? ["boss1","boss2","boss3"][G.stageIdx] : ["lab2","cafe","body"][G.stageIdx]; const d = (G.mode==="play"||G.mode==="cut")?1:(G.mode==="pause"?0:.45); if(d!==MUSIC.duck){ MUSIC.duck=d; musicVol(); } }
 try{ draw(); }catch(e){ logErr("draw",e); }
 if(!G) try{ pvFrame(now); }catch(e){ logErr("preview",e); }
}
// 퀴즈·카드·슬롯 상태인데 해당 창이 안 보이는 채로 1.5초가 지나면 게임을 다시 진행시켜요(멈춤 방지)
const MODE_OV={quiz:"quizOv", cards:"cardOv", slot:"slotOv", pause:"pauseOv", coach:"coach"};
function watchdog(dt){
 const id=MODE_OV[G.mode]; const hidden = id ? document.getElementById(id).classList.contains("hidden") : false;
 if(!hidden){ G.__stuck=0; return; }
 G.__stuck=(G.__stuck||0)+dt;
 if(G.__stuck>1.5){ logErr("stuck",G.mode); G.__stuck=0; if(G.mode==="slot"&&slot){ slot.done=true; closeSlot(); return; } G.mode="play"; clearKeys(); last=performance.now(); nextModal(); }
}
// ================= 이야기 영상 (도트 컷신) =================
// 오프닝(메뉴에서 선택해서 보기) · 최종 보스 등장 장면 · 클리어 엔딩(+쿠키 영상, 건너뛰기 가능)
// --- 이야기 영상용 음악 (기존 칩튠 음악 체계를 그대로 써요) ---
CH.Cs=[48,[0,4,7]]; CH.Gs=[55,[0,4,7]]; CH.Ams=[57,[0,3,7]]; CH.Fs=[53,[0,4,7]]; CH.Em2=[52,[0,3,7]]; CH.Dm2=[50,[0,3,7]];
const STORY = {   // 오프닝: 어두운 과학실 → 수호대 등장
 bpm:104, len:128,
 bars:["Am","F","G","E","Am","F","G","E"],
 lead:[[0,69,4],[4,72,4],[8,71,6],[14,67,2],[16,69,4],[20,65,4],[24,64,8],
       [32,69,4],[36,72,4],[40,74,6],[46,72,2],[48,71,8],[56,68,8],
       [64,76,4],[68,74,2],[70,72,2],[72,74,4],[76,71,4],[80,72,4],[84,69,4],[88,71,8],
       [96,76,4],[100,77,2],[102,76,2],[104,74,4],[108,72,4],[112,71,4],[116,74,4],[120,76,8]],
 play(step,t,spb){
  const bar=Math.floor(step/16), s=step%16, [root,iv]=CH[this.bars[bar]];
  if(s%2===0) mtone(t, root-12, spb*1.8, "triangle", .14);
  if(bar>=4){ if(s%4===0) mdrum(t,"k"); if(s===4||s===12) mdrum(t,"s"); if(s%2===1) mdrum(t,"h"); }
  else if(s===0) mdrum(t,"k");
  if(s%4===0){ const i=iv[(s/4)%3]; mtone(t, root+12+i, spb*3.5, .5, .028); }
  for(const [st,n,len] of this.lead) if(st===step){ mtone(t, n, spb*len*.92, .25, .08); mtone(t, n+12, spb*len*.5, .125, .02); }
 }
};
const ENDING = {  // 엔딩: 따뜻하고 천천히 (C-G-Am-Em-F-C-F-G)
 bpm:84, len:128,
 bars:["C","G","Am","Em2","F","C","F","G"],
 lead:[[0,76,4],[4,74,2],[6,72,2],[8,74,4],[12,79,4],
       [16,79,4],[20,77,2],[22,76,2],[24,74,8],
       [32,72,4],[36,74,2],[38,76,2],[40,76,4],[44,72,4],
       [48,71,4],[52,72,2],[54,74,2],[56,67,8],
       [64,69,4],[68,72,2],[70,77,2],[72,76,4],[76,72,4],
       [80,79,4],[84,76,2],[86,74,2],[88,72,8],
       [96,69,4],[100,72,2],[102,77,2],[104,81,4],[108,79,4],
       [112,77,4],[116,76,2],[118,74,2],[120,74,8]],
 play(step,t,spb){
  const bar=Math.floor(step/16), s=step%16, [root,iv]=CH[this.bars[bar]];
  if(s===0||s===8) mtone(t, root-12, spb*7, "triangle", .16);
  if(s%2===0){ const ar=[0,1,2,1]; const i=iv[ar[(s/2)%4]]; mtone(t, root+12+i, spb*2.2, "sine", .05); }
  if(s===0) for(const i of iv) mtone(t, root+i, spb*15, .5, .018);
  if(bar>=4 && s===8) mdrum(t,"s");
  if(bar>=4 && s%4===0) mdrum(t,"k");
  for(const [st,n,len] of this.lead) if(st===step){ mtone(t, n, spb*len*.95, "triangle", .14); mtone(t, n+12, spb*len*.7, .25, .035, 0, true); }
 }
};
const COOKIE = {  // 쿠키 영상: 낮게 웅웅거리는 불길한 소리
 bpm:70, len:64,
 bars:["Am","Am","Fm","Fm"],
 play(step,t,spb){
  const s=step%16, bar=Math.floor(step/16), [root]=CH[this.bars[bar]];
  if(s===0) mtone(t, root-24, spb*16, "sawtooth", .05);
  if(s===0||s===3) mtone(t, root-12, spb*1.2, "triangle", .18);
  if(s===8 && bar%2===1) mtone(t, root+27, spb*6, "sine", .03, 1.02);
 }
};
TRACKS.story=STORY; TRACKS.ending=ENDING; TRACKS.cookie=COOKIE;
function musicPlay(track){
 audioInit(); if(!AC) return;
 if(MUSIC.bus){ const old=MUSIC.bus, g=old.gain, now=AC.currentTime; g.cancelScheduledValues(now); g.setValueAtTime(g.value,now); g.linearRampToValueAtTime(0,now+.25); setTimeout(()=>{ try{ old.disconnect(); }catch(e){} },500); MUSIC.bus=null; }
 musicStart(); MUSIC.track=MUSIC.want=track; MUSIC.step=0; MUSIC.pass=0; MUSIC.next=AC.currentTime+.3; MUSIC.duck=1; musicVol();
}

// --- 그림 도구 (320×180 도트 화면) ---
const CW=320, CHH=180;
const CINE = {on:false, scenes:null, i:0, t:0, last:0, onEnd:null, kind:"", cv:null, x:null, typed:0};
function cHero(id){ return HEROES.find(h=>h.id===id)||HEROES[0]; }
const _cHeroCache={};
function cHeroImg(id,dir="down",fr=-1,st={}){ const k=id+dir+fr+(st.blink?1:0)+(st.breath?1:0); return _cHeroCache[k]||(_cHeroCache[k]=heroPix(cHero(id),dir,fr,st).canvas(1)); }
function cRand(seed){ return srand(seed); }
function cStars(x,t,n=60,seed=7){ const r=cRand(seed); for(let i=0;i<n;i++){ const sx=r()*CW, sy=r()*CHH*.6, tw=.5+.5*Math.sin(t*3+i); x.fillStyle=`rgba(255,255,255,${.25+.6*tw*r()})`; x.fillRect(sx|0,sy|0,1,1); } }
function cNightSchool(x,t){
 const g=x.createLinearGradient(0,0,0,CHH); g.addColorStop(0,"#0a0b26"); g.addColorStop(1,"#232056"); x.fillStyle=g; x.fillRect(0,0,CW,CHH);
 cStars(x,t); x.fillStyle="#fff6c8"; x.beginPath(); x.arc(262,34,13,0,7); x.fill(); x.fillStyle="#0e0f2e"; x.beginPath(); x.arc(268,30,12,0,7); x.fill();
 x.fillStyle="#14122b"; x.fillRect(0,150,CW,30);
 x.fillStyle="#2b2850"; x.fillRect(40,70,240,82); x.fillStyle="#232046"; x.fillRect(140,52,40,100); x.fillStyle="#35326a"; x.fillRect(40,66,240,6);
 x.fillStyle="#ffd84a"; x.fillRect(153,60,14,10); x.fillStyle="#2b2850";
 for(let r=0;r<3;r++) for(let c=0;c<9;c++){ const wx=52+c*25+(c>=4?14:0), wy=80+r*22; const lit=(r===1&&c===6); x.fillStyle=lit?(Math.sin(t*9)>-.3?"#ffe7a0":"#bfa95a"):"#1a183a"; x.fillRect(wx,wy,14,12); if(lit){ x.fillStyle="rgba(255,231,160,.18)"; x.fillRect(wx-6,wy-6,26,24); } }
 x.fillStyle="#1d1b3c"; x.fillRect(150,124,20,28);
}
function cLab(x,t,dark=true){
 x.fillStyle=dark?"#151a33":"#cfe6f2"; x.fillRect(0,0,CW,CHH);
 x.fillStyle=dark?"#1d2445":"#e8f4fa"; x.fillRect(0,0,CW,110);
 for(let i=0;i<CW;i+=16){ x.fillStyle=dark?((i/16)%2?"#121731":"#171d3a"):((i/16)%2?"#b9d3df":"#c8dfe9"); x.fillRect(i,110,16,70); }
 // 창문
 for(const wx of [20,250]){ x.fillStyle=dark?"#0b0e24":"#fff7d6"; x.fillRect(wx,16,50,40); x.fillStyle=dark?"#2a3160":"#9fb7c4"; x.fillRect(wx+24,16,2,40); x.fillRect(wx,35,50,2); }
 // 선반과 비커
 x.fillStyle=dark?"#3a2d22":"#8a6a4a"; x.fillRect(90,30,140,4); x.fillRect(90,58,140,4);
 const cols=["#7ff59a","#4fb8ff","#ff7aa8","#ffd84a","#c39bff"];
 for(let i=0;i<9;i++){ const bx=96+i*15; x.fillStyle=dark?"rgba(160,190,230,.35)":"rgba(255,255,255,.7)"; x.fillRect(bx,18,8,12); x.fillStyle=cols[i%5]; x.globalAlpha=dark?.55:.8; x.fillRect(bx+1,24,6,6); x.globalAlpha=1; }
 for(let i=0;i<8;i++){ const bx=100+i*16; x.fillStyle=dark?"rgba(160,190,230,.3)":"rgba(255,255,255,.7)"; x.fillRect(bx,46,6,12); }
 // 실험대
 x.fillStyle=dark?"#3b2f25":"#9a7652"; x.fillRect(30,118,260,10); x.fillStyle=dark?"#2a211a":"#6f533a"; x.fillRect(36,128,8,40); x.fillRect(276,128,8,40); x.fillRect(150,128,8,40);
}
function cIncubator(x,t,alarm){
 x.fillStyle="#9aa6bf"; x.fillRect(236,70,52,48); x.fillStyle="#6c7894"; x.fillRect(236,70,52,4); x.fillStyle="#1b2236"; x.fillRect(242,78,26,18);
 if(alarm){ const on=Math.sin(t*14)>0; x.fillStyle=on?"#ff3b4e":"#5a1a22"; x.fillRect(244,80,22,14); x.fillStyle="#fff"; if(on){ x.fillRect(254,82,2,7); x.fillRect(254,91,2,2); } x.fillStyle=on?"rgba(255,60,80,.18)":"rgba(0,0,0,0)"; x.fillRect(0,0,CW,CHH); }
 x.fillStyle="#cfd6e6"; x.fillRect(272,82,10,4); x.fillRect(272,90,10,4);
}
function cDish(x,cx,cy,t,shake){ const dx=shake?Math.round(Math.sin(t*40)*1.2):0, lid=shake?Math.max(0,Math.sin(t*16))*3:0;
 x.fillStyle="rgba(190,225,255,.55)"; x.fillRect(cx-16+dx,cy,32,5); x.fillStyle="#9dffa8"; x.fillRect(cx-13+dx,cy+1,26,3);
 x.fillStyle="rgba(220,240,255,.7)"; x.fillRect(cx-17,cy-2-lid,34,2); }
function cSprite(x,img,cx,cy,s=1,flip=false){ const w=img.width*s, h=img.height*s; x.save(); x.translate(Math.round(cx),Math.round(cy)); if(flip) x.scale(-1,1); x.drawImage(img,-w/2,-h,w,h); x.restore(); }
function cMob(type,f){ const m=SPR.mon[type]; return m.n[f%m.n.length]; }
function cText(x,txt,cx,cy,size,col,stroke="#120c1d",font="Do Hyeon"){ x.font=`${size}px '${font}', sans-serif`; x.textAlign="center"; x.textBaseline="middle"; x.lineWidth=Math.max(2,size/6); x.strokeStyle=stroke; x.strokeText(txt,cx,cy); x.fillStyle=col; x.fillText(txt,cx,cy); }
function cFade(x,a){ if(a<=0) return; x.fillStyle=`rgba(0,0,0,${Math.min(1,a)})`; x.fillRect(0,0,CW,CHH); }
const TEACHERS=["sm","m1","m2","f1","f2","f3"];

// --- 재생기 ---
function cineEl(){ return document.getElementById("cineOv"); }
function playCine(kind, scenes, onEnd, opt={}){
 const ov=cineEl(), cv=document.getElementById("cineCv");
 CINE.on=true; CINE.hold=!!opt.hold; CINE.kind=kind; CINE.scenes=scenes; CINE.i=0; CINE.t=0; CINE.last=performance.now(); CINE.onEnd=onEnd; CINE.cv=cv; CINE.x=cv.getContext("2d"); CINE.x.imageSmoothingEnabled=false;
 document.getElementById("cineSkip").textContent = opt.skipLabel || "건너뛰기 ▶▶";
 document.getElementById("cineNext").classList.toggle("hidden", !!opt.noNext);
 ov.classList.remove("hidden");
 if(opt.music) musicPlay(opt.music);
 cineScene(0);
 requestAnimationFrame(cineLoop);
}
function cineScene(i){ CINE.i=i; CINE.t=0; const S=CINE.scenes[i]; if(!S) return;
 if(S.music) musicPlay(S.music);
 document.getElementById("cineWho").textContent=S.who||""; document.getElementById("cineWho").classList.toggle("hidden",!S.who);
 document.getElementById("cineCap").textContent=""; document.getElementById("cineBox").classList.toggle("empty",!S.text&&!S.who);
 document.getElementById("cineDots").innerHTML=CINE.scenes.map((_,j)=>`<i class="${j===i?"on":""}"></i>`).join("");
}
function cineLoop(now){
 if(!CINE.on) return;
 const dt=Math.max(0,Math.min(.05,(now-CINE.last)/1000)); CINE.last=now; CINE.t+=dt;
 const S=CINE.scenes[CINE.i];
 try{ CINE.x.setTransform(1,0,0,1,0,0); CINE.x.clearRect(0,0,CW,CHH); S.draw(CINE.x,CINE.t); if(CINE.t<.35) cFade(CINE.x,1-CINE.t/.35); if(!CINE.hold && S.dur-CINE.t<.3) cFade(CINE.x,1-(S.dur-CINE.t)/.3); }catch(e){ logErr&&logErr("cine",e); }
 const txt=S.text||"", n=Math.min(txt.length, Math.floor(CINE.t*16)); const cap=document.getElementById("cineCap"); if(cap.textContent.length!==n) cap.textContent=txt.slice(0,n);
 if(CINE.t>=S.dur && !CINE.hold){ if(CINE.i+1<CINE.scenes.length) cineScene(CINE.i+1); else { endCine(); return; } }
 requestAnimationFrame(cineLoop);
}
function cineNext(){ if(!CINE.on) return; const S=CINE.scenes[CINE.i], txt=S.text||"";
 if(Math.floor(CINE.t*16)<txt.length){ CINE.t=Math.max(CINE.t, txt.length/16); return; }   // 글자가 다 나오기 전에는 글자부터 모두 보여 줘요
 if(CINE.i+1<CINE.scenes.length) cineScene(CINE.i+1); else endCine(); }
function endCine(){ if(!CINE.on) return; CINE.on=false; cineEl().classList.add("hidden"); const f=CINE.onEnd; CINE.onEnd=null; if(f) f(); }
document.getElementById("cineSkip").onclick=e=>{ e.stopPropagation(); endCine(); };
document.getElementById("cineNext").onclick=e=>{ e.stopPropagation(); cineNext(); };
document.getElementById("cineOv").addEventListener("pointerdown",e=>{ if(e.target.closest("button")) return; if(CINE.hold && !e.target.closest("#cineBox")) return; cineNext(); });   // 최종 보스 장면은 대화창을 직접 눌러야 넘어가요
addEventListener("keydown",e=>{ if(!CINE.on) return;
 if(e.repeat || (CINE.hold && e.key!=="Enter")){ e.stopImmediatePropagation(); e.preventDefault(); return; }   // 누르고 있던 이동 키로는 넘어가지 않아요
 if(e.key==="Escape"){ endCine(); e.stopImmediatePropagation(); e.preventDefault(); } else if(e.key===" "||e.key==="Enter"||e.key==="ArrowRight"){ cineNext(); e.stopImmediatePropagation(); e.preventDefault(); } }, true);

// 메뉴에서 보는 오프닝 (강제로 나오지 않아요)
function openStory(){ try{ localStorage.setItem("germ2-story-seen","1"); }catch(e){} storyBtnSync();
 playCine("opening", openingScenes(), ()=>{ musicStop(.6); setTimeout(lobbyMusic,700); }, {music:"story"}); }
function openEndingReplay(){ playCine("ending", endingScenes(), ()=>{ musicStop(.8); setTimeout(lobbyMusic,900); }, {music:"ending"}); }
function storyBtnSync(){ const b=document.getElementById("storyBtn"); if(!b) return; let seen=false, clr=false; try{ seen=!!localStorage.getItem("germ2-story-seen"); clr=!!localStorage.getItem("germ2-ending-seen"); }catch(e){}
 b.innerHTML=`📜 이야기 보기${seen?"":' <span class="newb">NEW</span>'}`; document.getElementById("endingBtn").classList.toggle("hidden",!clr); }
document.getElementById("storyBtn").onclick=()=>{ audioInit(); openStory(); };
document.getElementById("endingBtn").onclick=()=>{ audioInit(); openEndingReplay(); };
storyBtnSync();

function startFinalCut(){ if(!G) return; G.mode="cut"; clearKeys(); drag.on=false;
 playCine("final", finalScenes(), ()=>{ if(G && G.mode==="cut"){ G.mode="play"; last=performance.now(); nextModal(); } }, {skipLabel:"전투 시작 ▶ (Enter)", hold:true, noNext:true}); }

