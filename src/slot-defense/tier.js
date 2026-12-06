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
var TIER_WRONG_SEC = 15, TIER_TOP_ACC = 90;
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
