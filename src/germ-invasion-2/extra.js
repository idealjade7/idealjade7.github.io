// ================= 무기 조합 반응 · 오늘의 변이 · 숨은 보스 · 칭호 =================
function esc2(s){ return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }

// ---------- 기기에 쌓이는 기록과 칭호 ----------
const STAT={d:null,
 get(){ if(!this.d){ let o=null; try{ o=JSON.parse(localStorage.getItem("germ2-stats")||"null"); }catch(e){} this.d=Object.assign({n:{},s:{},got:[],title:""},o||{}); } return this.d; },
 save(){ try{ localStorage.setItem("germ2-stats",JSON.stringify(this.d)); }catch(e){} },
 add(k,v=1){ if(PV.on) return false; const d=this.get(); d.n[k]=(d.n[k]||0)+v; this.check(); }, max(k,v){ if(PV.on) return false; const d=this.get(); if(v>(d.n[k]||0)){ d.n[k]=v; this.check(); } },
 put(k,v){ if(PV.on) return false; const d=this.get(), a=d.s[k]||(d.s[k]=[]); if(a.includes(v)) return false; a.push(v); this.check(); return true; },
 n(k){ return this.get().n[k]||0; }, c(k){ return (this.get().s[k]||[]).length; }, has(k,v){ return (this.get().s[k]||[]).includes(v); },
 check(){ const d=this.d; for(const [id,T] of Object.entries(TITLES)) if(!d.got.includes(id) && T.val()>=T.goal){ d.got.push(id); if(!d.title) d.title=id; d.fresh=true; toast(`🏅 새 칭호 「${T.ic} ${T.name}」`,T.desc); } this.save(); } };
const TITLES={
 clear1:{ic:"🛡️",name:"세균 사냥꾼",desc:"처음으로 클리어하기",goal:1,val:()=>STAT.n("clear")},
 acc90:{ic:"🎯",name:"정답 제조기",desc:"정답률 90% 이상으로 클리어하기",goal:1,val:()=>STAT.n("clear90")},
 acc100:{ic:"💯",name:"백점 백신",desc:"한 문제도 틀리지 않고 클리어하기",goal:1,val:()=>STAT.n("clear100")},
 streak:{ic:"🔥",name:"연속 정답왕",desc:"한 판에서 15문제 연속으로 맞히기",goal:15,val:()=>STAT.n("streak")},
 mutant:{ic:"🧬",name:"오개념 파괴자",desc:"변이균 문제 30번 바로잡기",goal:30,val:()=>STAT.n("mutant")},
 ambush:{ic:"⚔️",name:"허점의 달인",desc:"허 찌르기 50번 성공하기",goal:50,val:()=>STAT.n("ambush")},
 reactAll:{ic:"🔬",name:"조합 연구원",desc:"무기 조합 12가지 모두 발견하기",goal:12,val:()=>STAT.c("react")},
 react500:{ic:"💥",name:"연쇄 반응",desc:"무기 조합 500번 일으키기",goal:500,val:()=>STAT.n("react")},
 evoAll:{ic:"🌈",name:"진화 완성",desc:"무기 9종 모두 진화시켜 보기",goal:9,val:()=>STAT.c("evo")},
 weapAll:{ic:"🧰",name:"무기 박사",desc:"서로 다른 시작 무기 9종으로 클리어하기",goal:9,val:()=>STAT.c("weap")},
 kill:{ic:"🧹",name:"대청소 전문가",desc:"세균 10,000마리 물리치기",goal:10000,val:()=>STAT.n("kill")},
 phoenix:{ic:"🐣",name:"불사조",desc:"부활한 판에서 클리어하기",goal:1,val:()=>STAT.n("phoenix")},
 daily1:{ic:"🗓️",name:"변이 탐험가",desc:"오늘의 변이 5일 도전하기",goal:5,val:()=>STAT.c("day")},
 daily7:{ic:"🌗",name:"변이 정복자",desc:"서로 다른 오늘의 변이 4가지 클리어하기",goal:4,val:()=>STAT.c("dayClear")},
 raid:{ic:"👾",name:"반의 기둥",desc:"반 레이드 10번 출격하기",goal:10,val:()=>STAT.n("raid")},
 origin:{ic:"🌋",name:"태초를 이긴 자",desc:"???",real:"숨은 보스 물리치기",goal:1,val:()=>STAT.n("hidden")},
};
function titleChip(id){ const T=Object.prototype.hasOwnProperty.call(TITLES,id)&&TITLES[id]; return T?`<span class="tchip">${T.ic} ${T.name}</span>`:""; }
let toastQ=[], toastOn=false;
function toast(a,b){ toastQ.push([a,b]); if(!toastOn) toastNext(); }
function toastNext(){ const t=toastQ.shift(), el=document.getElementById("toast"); if(!t||!el){ toastOn=false; return; } toastOn=true; el.innerHTML=`${a2(t[0])}<small>${a2(t[1])}</small>`; el.classList.add("go"); setTimeout(()=>{ el.classList.remove("go"); setTimeout(toastNext,350); },3200); }
function a2(s){ return esc2(s); }
// 한 판이 끝났을 때
function statEnd(win){ if(!G||G.counted) return; G.counted=true; RUNLOG.add(win?"win":"lose"); STAT.add("kill",G.kills); STAT.max("streak",G.bestStreak||0);
 if(G.raid){ STAT.add("raid"); return; } if(!win) return; const acc=accNow(); STAT.add("clear"); STAT.put("weap",sel.weapon); if(acc>=.9) STAT.add("clear90"); if(acc>=1&&G.quizTotal>=10) STAT.add("clear100"); if(G.revived) STAT.add("phoenix"); if(G.daily) STAT.put("dayClear",G.daily.id); }

// 최근 30판의 기록(이 기기에만 저장, 이름은 남기지 않아요): 어디에서 막혔는지, 무엇을 골랐는지 보고 고치기 위한 것
const RUNLOG={key:"germ2-runs",
 list(){ try{ return JSON.parse(localStorage.getItem(this.key)||"[]"); }catch(e){ return []; } },
 add(end){ if(!G||(G.t<30&&end==="quit")) return; try{ const r1=x=>Math.round(x*10)/10, w={}; for(const [k,o] of Object.entries(G.weapons)) w[k]=G.evolved[k]?"E":o.lv;
  const r={id:G.rid,at:new Date().toISOString(),end,grade:G.grade,mode:G.raid?"raid":G.daily?"daily:"+G.daily.id:G.contest?"contest":"free",t:r1(playT()),qt:r1(G.quizTime||0),q:G.quizTotal,ok:G.quizRight,round:Math.min(BOSS_ROUNDS,G.bossKilled+1),killed:G.bossKilled,lvl:G.lvl,kills:G.kills,start:sel.weapon,w,p:Object.assign({},G.passives),bt:G.bt||{},by:end==="lose"?G.enemies.filter(e=>e.type==="boss"&&!e.dead).map(e=>[e.k,Math.round(e.hp/e.maxhp*100)]):[],hit:G.hitBy||"",rev:G.revived?1:0,resumes:G.resumes||0,rx:G.rx?G.rx.n:0,sw:G.switches||0,hid:G.hidden?(G.hidden.win?2:1):0};
  const a=this.list().filter(x=>x.id!==r.id); a.push(r); localStorage.setItem(this.key,JSON.stringify(a.slice(-30))); }catch(e){} } };
function runTable(){ const a=RUNLOG.list().reverse(); if(!a.length) return `<div class="cnt" style="margin:10px 0">아직 기록이 없어요. 한 판을 마치면 여기에 남아요.</div>`; const E={win:"🏁 클리어",lose:"💀 패배",quit:"🚪 그만두기"};
 return `<div style="overflow-x:auto"><table class="ranks"><tr><th>날짜</th><th>결과</th><th>보스</th><th>시간</th><th>정답률</th><th>무기</th><th>보조·기본</th></tr>`+a.map(r=>{ const d=new Date(r.at); return `<tr><td>${d.getMonth()+1}/${d.getDate()}</td><td>${r.mode==="raid"?"👾 레이드":E[r.end]||""}${r.hid===2?" 👑":""}</td><td>${r.mode==="raid"?"-":r.killed+"마리"}</td><td class="tm">${fmtT(r.t)}</td><td>${r.q?Math.round(r.ok/r.q*100)+"%":"-"}</td><td>${Object.entries(r.w).map(([k,l])=>WEAPONS[k]?(l==="E"?WEAPONS[k].evoIc:WEAPONS[k].ic):"").join("")}</td><td>${Object.entries(r.p).map(([k,l])=>PASSIVES[k]?PASSIVES[k].ic+`<small>${l}</small>`:"").join(" ")}</td></tr>`; }).join("")+`</table></div>`; }

// ---------- 무기 조합 반응 ----------
// 두 무기의 효과가 겹치면 일어나요. 반응 피해에는 내성이 통하지 않아요.
const REACT={
 flash:{w:["beaker","field"],ic:"🌨️",name:"급속 냉동",col:"#bff2ff",how:"찬 안개를 소용돌이와 겹치기",sci:"찬 공기가 빠르게 휘돌면 열을 더 빨리 빼앗아요."},
 sup:{w:["beaker","tesla"],ic:"🧲",name:"초전도",col:"#d9b8ff",how:"얼린 적에게 번개 떨어뜨리기",sci:"아주 차가워지면 전기 저항이 0이 되는 물질이 있어요."},
 shock:{w:["beaker","rocket"],ic:"💢",name:"열 충격",col:"#ffb27a",how:"얼린 적에게 용암 떨어뜨리기",sci:"찬 유리에 뜨거운 물을 부으면 깨지는 것과 같아요."},
 refr:{w:["beaker","laser"],ic:"💎",name:"얼음 프리즘",col:"#ffe3ff",how:"얼린 적을 레이저로 맞히기",sci:"빛은 얼음을 지날 때 꺾여서 나아가요(굴절)."},
 fluor:{w:["uv","laser"],ic:"✨",name:"형광 폭발",col:"#b9ff6a",how:"자외선을 쬔 적을 레이저로 맞히기",sci:"형광 물질은 자외선을 받으면 눈에 보이는 빛을 내요."},
 magnet:{w:["orbit","tesla"],ic:"🔩",name:"전자석",col:"#8ad0ff",how:"전자가 도는 안쪽 적에게 번개 떨어뜨리기",sci:"전기를 띤 입자가 빙빙 돌면 둘레에 자기장이 생겨요."},
 wet:{w:["water","tesla"],ic:"💧",name:"감전",col:"#8fe0ff",how:"물로켓에 젖은 적에게 번개 떨어뜨리기",sci:"수돗물처럼 이온이 녹아 있는 물은 전류가 잘 흘러요."},
 steam:{w:["water","rocket"],ic:"♨️",name:"수증기 폭발",col:"#f0f6ff",how:"물로켓에 젖은 적에게 용암 떨어뜨리기",sci:"물이 끓어 수증기가 되면 부피가 1,700배쯤 커져요."},
 whirl:{w:["field","rocket"],ic:"🔥",name:"불꽃 회오리",col:"#ff8a3a",how:"소용돌이 안에 용암 떨어뜨리기",sci:"뜨거운 공기는 위로 올라가며 주변 공기를 빨아들여요."},
 induce:{w:["uv","phage"],ic:"🦠",name:"파지 깨우기",col:"#ff8ad0",how:"자외선을 쬔 적을 파지로 맞히기",sci:"세균 속에 숨어 있던 파지는 자외선을 받으면 깨어나기도 해요."},
 rainbow:{w:["water","laser"],ic:"🌈",name:"무지개",col:"#ffe07a",how:"물로켓에 젖은 적을 레이저로 맞히기",sci:"빛이 물방울에서 색깔마다 다른 각도로 꺾여 무지개가 보여요."},
 sep:{w:["field","phage"],ic:"🧪",name:"파지 분리",col:"#9df0c8",how:"소용돌이 안의 적을 파지로 맞히기",sci:"원심분리기로 돌리면 무거운 세균은 가라앉고 가벼운 파지는 위에 남아요."},
};
const RPOW={dmg:.5};
function rDmg(){ return (13+G.lvl*1.9)*RPOW.dmg*G.dmgmul*(D("react")?2:1); }
function fire(id,x,y,cd){ const S=G.rx||(G.rx={cd:{},n:0}); if(!G.weapons[REACT[id].w[0]]||!G.weapons[REACT[id].w[1]]||G.t<(S.cd[id]||0)) return false; S.cd[id]=G.t+cd*(D("react")?.5:1); S.n++; S.un=(S.un||0)+1; if(S.un>=5){ STAT.add("react",S.un); S.un=0; }
 const R=REACT[id]; G.texts.push({x,y:y-26,txt:`${R.ic} ${R.name}!`,life:.9,col:R.col}); WSFX.react();
 if(!STAT.has("react",id)){ STAT.put("react",id); banner(`${R.ic} 조합 발견: ${R.name}`,R.sci,R.col); SFX.lucky(); } return true; }
function burst(x,y,R,dmg,col,n=10){ areaHit(x,y,R,dmg,null); if(!fxLite()) return; shock(x,y,R*1.1,col,.38); flash(x,y,R*1.2,col,.28); for(let i=0;i<n;i++){ const a=i/n*6.283,v=rnd(120,260); G.fx.push({kind:"ember",x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.4,T:.4,col:i%2?"#fff":col}); } }
function react(e,wk){ if(G.inR||!wk||G.nWeap<2) return; if(wk==="uv"){ e.uvT=G.t; return; } if(wk==="water"){ e.wetT=G.t; return; } const cold=e.frz>0||G.t-(e.coldT??-9)<.7, uv=G.t-(e.uvT??-9)<1.6, wet=G.t-(e.wetT??-9)<2, near=wk==="tesla"&&!!W("orbit")&&dist2(e,G.p)<(G.evolved.orbit?185:120)**2*G.areamul; const vx=wk==="phage"&&!!W("field")&&G.gad.find(v=>v.kind==="vortex"&&Math.hypot(v.x-e.x,v.y-e.y)<v.R+e.r); if(!cold&&!uv&&!wet&&!near&&!vx) return; G.inR=true; const d=rDmg();
 if(cold&&wk==="tesla"&&fire("sup",e.x,e.y,.9)){ let c=e; const used=new Set([e]); for(let i=0;i<6;i++){ let n=null,b=230*230; for(const o of G.enemies){ if(o.dead||o.under||used.has(o)) continue; const q=dist2(o,c); if(q<b){ b=q; n=o; } } if(!n) break; used.add(n); G.bolts.push({x1:c.x,y1:c.y,x2:n.x,y2:n.y,life:.24,evo:true}); hurtEnemy(n,d*1.5,false,null,null); c=n; } if(!e.dead) hurtEnemy(e,d*1.5,false,null,null); }
 else if(wet&&wk==="tesla"&&fire("wet",e.x,e.y,.9)){ e.wetT=-9; let n=0; for(const o of G.enemies){ if(o===e||o.dead||o.under||n>=8||dist2(o,e)>200*200) continue; n++; G.bolts.push({x1:e.x,y1:e.y,x2:o.x,y2:o.y,life:.22}); flash(o.x,o.y,36,"#6fc8ff",.2); hurtEnemy(o,d*1.1,false,null,null); } if(!e.dead) hurtEnemy(e,d*1.1,false,null,null); }
 else if(near&&fire("magnet",e.x,e.y,1.4)){ for(const o of G.enemies){ if(o.dead||o.type==="boss") continue; const q=Math.hypot(o.x-e.x,o.y-e.y); if(q<190&&q>10){ o.kb.x+=(e.x-o.x)/q*420; o.kb.y+=(e.y-o.y)/q*420; } } burst(e.x,e.y,120,d*1.5,"#8ad0ff",12); flash(e.x,e.y,130,"#4b8cff",.3); }
 else if(wet&&wk==="rocket"&&fire("steam",e.x,e.y,.8)){ e.wetT=-9; burst(e.x,e.y,115,d*1.7,"#f0f6ff",14); if(fxLite()) for(let i=0;i<9;i++) G.fx.push({kind:"puff",x:e.x+rnd(-50,50),y:e.y+rnd(-40,30),vx:rnd(-20,20),vy:rnd(-70,-30),r:rnd(12,24),life:.7,T:.7}); }
 else if(cold&&wk==="rocket"&&fire("shock",e.x,e.y,.8)){ e.frz=0; e.coldT=-9; burst(e.x,e.y,105,d*1.9,"#ffb27a",14); }
 else if(cold&&wk==="laser"&&fire("refr",e.x,e.y,.8)){ const a0=Math.random()*6.28; for(let i=0;i<5;i++){ const a=a0+i*1.257, x=e.x+Math.cos(a)*230, y=e.y+Math.sin(a)*230; G.gad2.push({kind:"beam",pts:[[e.x,e.y],[x,y]],hue:i*72,life:.28,T:.28}); for(const o of G.enemies) if(!o.dead&&segDist(o.x,o.y,e.x,e.y,x,y)<o.r+6) hurtEnemy(o,d*1.1,false,null,null); } }
 else if(uv&&wk==="laser"&&fire("fluor",e.x,e.y,.7)){ e.uvT=-9; burst(e.x,e.y,85,d*1.5,"#b9ff6a",12); }
 else if(wet&&wk==="laser"&&fire("rainbow",e.x,e.y,.8)){ e.wetT=-9; const a0=Math.random()*6.28; for(let i=0;i<7;i++){ const a=a0+(i-3)*.13; G.gad2.push({kind:"beam",pts:[[e.x,e.y],[e.x+Math.cos(a)*190,e.y+Math.sin(a)*190]],hue:i*45,life:.3,T:.3}); } burst(e.x,e.y,90,d*1.4,"#ffe07a",10); }
 else if(uv&&wk==="phage"&&fire("induce",e.x,e.y,.9)){ e.uvT=-9; for(let i=0;i<4;i++) addPhage(e.x,e.y,i*1.57+Math.random(),1,G.evolved.phage); }
 else if(vx&&fire("sep",e.x,e.y,1.1)){ burst(vx.x,vx.y,vx.R,d*1.1,"#9df0c8",10); for(let i=0;i<3;i++) addPhage(vx.x,vx.y,i*2.1+Math.random(),1,G.evolved.phage); }
 G.inR=false; }
// 설치물끼리 겹칠 때(냉동·회오리·전자석)
function gadReact(dt){ if(G.gad2.length){ G.gad.push(...G.gad2); G.gad2.length=0; } if(G.nWeap<2) return;
 for(const v of G.gad){ if(v.kind!=="vortex") continue;
  for(const f of G.gad){ if(f.kind==="fog"&&!f.used&&Math.hypot(f.x-v.x,f.y-v.y)<v.R+f.R*.4&&fire("flash",v.x,v.y,2)){ f.used=true; f.life=Math.min(f.life,.4); G.inR=true; burst(v.x,v.y,v.R*1.25,rDmg()*1.3,"#bff2ff",16); for(const e of G.enemies) if(!e.dead&&Math.hypot(e.x-v.x,e.y-v.y)<v.R*1.25) chill(e,1); G.inR=false; break; } }
  if(v.fire>0){ v.fire-=dt; v.ft=(v.ft||0)-dt; if(v.ft<=0){ v.ft=.3; G.inR=true; areaHit(v.x,v.y,v.R*1.1,rDmg()*.55,null); G.inR=false; if(fxLite()) for(let i=0;i<8;i++){ const a=Math.random()*6.28,r=rnd(20,v.R); G.fx.push({kind:"spark",x:v.x+Math.cos(a)*r,y:v.y+Math.sin(a)*r,vx:-Math.sin(a)*190,vy:Math.cos(a)*190-70,life:.45,T:.45,col:i%2?"#ffd84a":"#ff6a2a"}); } } } } }
function rockReact(x,y){ for(const v of G.gad) if(v.kind==="vortex"&&Math.hypot(v.x-x,v.y-y)<v.R&&!(v.fire>0)&&fire("whirl",v.x,v.y,1.6)){ v.fire=2; v.life=Math.max(v.life,1.4); return; } }
WSFX.react=()=>{ if(!canPlay("react",.16)) return; const t=AC.currentTime; sTone(t,"triangle",520,1040,.12,.09); sTone(t+.05,"sine",1040,1560,.14,.06); };
function reactHint(k){ const a=Object.values(REACT).filter(R=>R.w.includes(k)&&G.weapons[R.w[0]===k?R.w[1]:R.w[0]]); return a.length?`<div class="mixh">조합: ${a.map(R=>`${WEAPONS[R.w[0]===k?R.w[1]:R.w[0]].ic}+ → ${R.ic} ${R.name}`).join("<br>조합: ")}</div>`:""; }

// ---------- 오늘의 변이: 날마다 규칙이 하나씩 바뀐다 ----------
const DAILY=[
 {id:"resist",ic:"🧫",name:"내성 폭증",good:"허 찌르기가 7초 동안 공격력 2배, 8초마다 가능",bad:"내성이 훨씬 빨리 생겨요"},
 {id:"swarm",ic:"🐜",name:"분열 폭주",good:"세균이 약해지고 금화가 많이 나와요",bad:"세균 수가 훨씬 많아요"},
 {id:"ice",ic:"⛸️",name:"빙판 과학실",good:"이동 속도가 15% 빨라요",bad:"관성 때문에 바로 멈추지 못해요"},
 {id:"giant",ic:"🦣",name:"거대 세균",good:"수가 적고 금화를 1.6배 줘요",bad:"몸집이 크고 아주 튼튼해요"},
 {id:"quiz",ic:"📚",name:"지식 폭발",good:"3문제 연속으로 맞힐 때마다 공격력이 올라요",bad:"틀린 문제가 15초 만에 변이균으로 돌아와요"},
 {id:"react",ic:"⚗️",name:"조합 폭주",good:"조합 반응 피해가 2배, 두 배 자주 일어나요",bad:"세균의 체력이 20% 늘어요"},
 {id:"rush",ic:"👹",name:"보스 연속 출현",good:"보스의 체력이 15% 적어요",bad:"보스가 45초마다 나와요"},
];
function D(id){ return !!(G&&G.daily&&G.daily.id===id); }
function dayKey(){ return new Date(Date.now()+9*3600e3).toISOString().slice(0,10); }
function todayRule(k=dayKey()){ const n=Math.floor(Date.parse(k+"T00:00:00Z")/864e5); return DAILY[(n*3+Math.floor(n/7))%DAILY.length]; }
function iceMove(p,mx,my,bsp,dt){ const k=Math.min(1,dt*3.6); p.svx=(p.svx||0)+(mx*bsp*1.15-(p.svx||0))*k; p.svy=(p.svy||0)+(my*bsp*1.15-(p.svy||0))*k; p.x+=p.svx*dt; p.y+=p.svy*dt; }
const DAYDB={ url(){ return `${RANK_DB_URL}/germ2_daily/${dayKey()}.json`; }, key(){ return "germ2-daily-"+dayKey(); },
 local(){ try{ return JSON.parse(localStorage.getItem(this.key())||"[]"); }catch(e){ return []; } }, save(a){ try{ localStorage.setItem(this.key(),JSON.stringify(a.slice(-60))); }catch(e){} },
 async add(rec){ try{ await RANK.req(this.url(),"POST",rec,9000); return {}; }catch(e){ const a=this.local(); a.push(rec); this.save(a); return {err:true}; } },
 async list(){ const mine=this.local(); try{ for(const r of mine.slice()){ await RANK.req(this.url(),"POST",r,9000); mine.splice(mine.indexOf(r),1); this.save(mine); } }catch(e){}
  try{ const d=await RANK.req(this.url()); return {rows:Object.values(d||{}).filter(r=>r&&typeof r.time==="number").concat(mine),online:true}; }catch(e){ return {rows:mine,online:false}; } } };
function dayCmp(a,b){ return (b.clear||0)-(a.clear||0)||(b.boss||0)-(a.boss||0)||(a.clear?a.time-b.time:b.time-a.time); }
let dayReq=0;
async function dayBoard(box,src,me){ const my=++dayReq, gr=me?me.grade:sel.grade; box.innerHTML=`<div class="cnt" style="margin:12px 0">불러오는 중…</div>`; const L=await DAYDB.list(); if(my!==dayReq) return; const best=new Map(); for(const r of L.rows.filter(r=>+r.grade===gr).sort(dayCmp)){ const k=r.cls+"|"+r.name; if(!best.has(k)) best.set(k,r); }
 const rows=[...best.values()], i=me?rows.findIndex(r=>+r.cls===me.cls&&r.name===me.name):-1, top=rows.slice(0,10); if(i>=10) top.push(rows[i]);
 box.innerHTML=rows.length?`<table class="ranks"><tr><th>순위</th><th>반</th><th>이름</th><th>보스</th><th>시간</th><th>정답률</th></tr>`+top.map(r=>{ const n=rows.indexOf(r); return `<tr class="${n===i?"me":""}"><td class="no">${n+1}</td><td>${clsName(+r.cls)}</td><td class="nm">${esc2(r.name)}${titleChip(r.title)}</td><td>${r.clear?"🏁 클리어":`${+r.boss||0}마리`}</td><td class="tm">${fmtT(+r.time||0)}</td><td>${+r.acc||0}%</td></tr>`; }).join("")+`</table>`:`<div class="cnt" style="margin:12px 0">오늘 도전한 사람이 아직 없어요. 첫 기록을 남겨 보세요!</div>`;
 src.textContent=L.online?`${gr}학년 오늘의 순위 · 한 사람의 가장 좋은 기록만 보여요`:"이 기기에 저장된 기록이에요 · 온라인 순위는 홈페이지에서 보여요"; }
function ruleCard(R){ return `<div class="rcard"><span class="ic">${R.ic}</span><div><b>${R.name}</b><div class="g">＋ ${R.good}</div><div class="b">－ ${R.bad}</div></div></div>`; }
function openDaily(){ const $=id=>document.getElementById(id), R=todayRule(), tm=todayRule(new Date(Date.now()+33*3600e3).toISOString().slice(0,10)); $("dailyRule").innerHTML=ruleCard(R)+`<div class="cnt">내일의 변이: ${tm.ic} ${tm.name} · 지금까지 ${STAT.c("day")}일 도전</div>`; const c=$("dailyClass"); c.innerHTML=`<option value="">${sel.grade}학년 반 선택</option>`+Array.from({length:CLASS_COUNT},(_,i)=>`<option value="${i+1}">${clsName(i+1)}</option>`).join(""); try{ c.value=localStorage.getItem("germ2-class")||""; }catch(e){} $("dailyOv").classList.remove("hidden"); dayBoard($("dailyList"),$("dailySrc")); }
function startDaily(cls){ const R=todayRule(); if(!pool().length) return; try{ localStorage.setItem("germ2-class",cls); }catch(e){} document.getElementById("dailyOv").classList.add("hidden"); startGame(false,{daily:{id:R.id,cls,day:dayKey()}}); if(!G) return; STAT.put("day",dayKey()); banner(`${R.ic} 오늘의 변이: ${R.name}`,R.bad,"#ffd84a"); }
async function dailyResult(win){ const box=document.getElementById("dailyRes"); box.classList.toggle("hidden",!G.daily); if(!G.daily||G.daySent) return; G.daySent=true; const rec={grade:G.grade,cls:+G.daily.cls,name:(G.pname||"이름 없음").slice(0,10),rule:G.daily.id,boss:Math.min(BOSS_ROUNDS,G.bossKilled),clear:win?1:0,time:Math.round(totalT()*10)/10,acc:Math.round(accNow()*100),at:new Date().toISOString()}; if(STAT.get().title) rec.title=STAT.get().title; const R=DAILY.find(r=>r.id===G.daily.id);
 box.innerHTML=`<div class="sec">${R.ic} 오늘의 변이: ${R.name}</div><div id="dayMini"></div><div class="src" id="dayMiniSrc"></div>`; await DAYDB.add(rec); const m=document.getElementById("dayMini"); if(m) dayBoard(m,document.getElementById("dayMiniSrc"),rec); }

// ---------- 숨은 보스: 정답률 90% 이상으로 클리어하면 나타난다 ----------
// 클리어 기록은 이미 확정된 뒤라, 져도 손해가 없어요.
const HID={k:12,acc:.9,quiz:10,hp:8.5,dmg:2,fast:.62};
function hiddenReady(){ return !G.raid && !G.daily && !G.hidden && G.quizTotal>=HID.quiz && accNow()>=HID.acc; }
function playT(){ return G.clearT??G.t; }
function startHidden(){ G.clearT=G.t; G.hidden={at:G.t+4.5}; G.need=1e12; G.chestTimer=1e9; quizQueue.length=0; G.pendingLv=0; for(const e of G.enemies) e.dead=true; G.mut=[]; G.mutOn=[]; G.ebullets=[]; G.hazards=[]; G.p.hp=G.p.maxhp; G.p.inv=5; G.shake=.8; document.getElementById("bossBanner").classList.remove("go"); banner("🏁 클리어 확정! 그런데…","정답률 90%를 넘긴 수호자 앞에 무언가가 깨어난다","#ffcf7a"); SFX.warn(); saveRun(); }
function hiddenUpdate(){ const H=G.hidden; if(!H||H.up||G.t<H.at) return; H.up=true; G.enemies=G.enemies.filter(e=>!e.dead); spawnBoss(HID.k); STAT.put("seen","hidden"); }
function hiddenEnd(win){ const H=G.hidden; if(H.done) return; H.done=true; H.win=win; if(win) STAT.add("hidden"); }

// ---------- 도감 화면 ----------
function openCol(){ const $=id=>document.getElementById(id), d=STAT.get(); d.fresh=false; STAT.save(); colDot();
 $("colReact").innerHTML=Object.entries(REACT).map(([id,R])=>{ const on=STAT.has("react",id); return `<div class="rx${on?" on":""}"><div class="w">${WEAPONS[R.w[0]].ic} + ${WEAPONS[R.w[1]].ic}</div><b>${on?`${R.ic} ${R.name}`:"？？？"}</b><div>${R.how}</div>${on?`<small>${R.sci}</small>`:""}</div>`; }).join("");
 $("colTitle").innerHTML=Object.entries(TITLES).map(([id,T])=>{ const on=d.got.includes(id), v=Math.min(T.goal,T.val()); return `<button class="tt${on?" on":""}${d.title===id?" use":""}" data-id="${id}" ${on?"":"disabled"}><span class="ic">${on?T.ic:"🔒"}</span><span><b>${T.name}</b><small>${on&&T.real||T.desc}</small>${T.goal>1?`<i><u style="width:${v/T.goal*100}%"></u></i><small>${v.toLocaleString()} / ${T.goal.toLocaleString()}</small>`:""}</span></button>`; }).join("");
 for(const b of $("colTitle").querySelectorAll(".tt.on")) b.onclick=()=>{ d.title=d.title===b.dataset.id?"":b.dataset.id; STAT.save(); const y=$("colOv").querySelector(".panel").scrollTop; openCol(); $("colOv").querySelector(".panel").scrollTop=y; syncTitle(); };
 $("colRuns").innerHTML=runTable();
 $("colCnt").textContent=`조합 ${STAT.c("react")}/${Object.keys(REACT).length} · 칭호 ${d.got.length}/${Object.keys(TITLES).length}`; $("colOv").classList.remove("hidden"); }
function colDot(){ document.getElementById("colBtn").classList.toggle("dot",!!STAT.get().fresh); }
function syncTitle(){ colDot(); document.getElementById("myTitle").innerHTML=titleChip(STAT.get().title); const R=todayRule(); document.getElementById("dailyBtn").innerHTML=`${R.ic} 오늘의 변이 <small>${R.name}</small>`; }

// 카드 고르는 화면 아래: 지금 가진 무기와 보조 도구
function drawLoadout(){ const el=document.getElementById("loadout"); if(!el||!G) return; const row=(cls,nm,max,L)=>`<div class="lo ${cls}"><b>${nm} ${L.length}/${Math.max(max,L.length)}</b>${L.map(([ic,lv])=>`<span>${ic}<i>${lv}</i></span>`).join("")}${"<span class='e'></span>".repeat(Math.max(0,max-L.length))}</div>`;
 el.innerHTML=row("ac","⚔️ 무기",MAX_W,Object.keys(G.weapons).map(k=>[wIcon(k),G.evolved[k]?"★":G.weapons[k].lv]))+row("pa","🛡️ 보조",MAX_P,Object.keys(G.passives).filter(k=>!isBasic(k)).map(k=>[PASSIVES[k].ic,G.passives[k]]))+row("ba","💪 기본",3,BASIC.filter(k=>G.passives[k]).map(k=>[PASSIVES[k].ic,G.passives[k]])); }
