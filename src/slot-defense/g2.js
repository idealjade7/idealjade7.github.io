// ================= 웨이브·전투 =================
function bossUnitName(){
 const keys=Object.keys(G.wrongRun); let u;
 if(keys.length) u=+keys.sort((a,b)=>G.wrongRun[b]-G.wrongRun[a])[0]; else u=pick(G.units);
 return shortUnit(G.grade,u);
}
const ELITE_AB = {shield:{n:"보호막",ic:"🔵"}, haste:{n:"가속 오라",ic:"💨"}, clone:{n:"분신",ic:"👥"}};
function bossKind(w){ if(!isBossWave(w)) return null; if(w%20===0) return "final"; if(w%15===0) return "twin"; return "single"; }
function buildWave(w){
 const types=Object.keys(ETYPES).filter(k=>ETYPES[k].w[0]<=w);
 const n=Math.min(80, Math.round((6+Math.floor(w*1.9))*chm(CH_N,w)));
 const bk=bossKind(w), cnt=bk?Math.ceil(n*.6):n, list=[];
 const gap=Math.max(.26, .95-w*.03);
 const role=types.filter(t=>t==="ghost"||t==="flask");
 for(let i=0;i<cnt;i++){ let t=pick(types); if(Math.random()<.3) t="slime"; if(w>=6 && role.length && Math.random()<.18) t=pick(role); list.push({t, at:i*gap}); }
 // 엘리트 몬스터
 const ne = w<3?0 : w<8?1 : w<15?2 : 3;
 const pool=types.filter(t=>t!=="slime"||types.length===1);
 for(let i=0;i<ne;i++) list.push({t:pick(pool.length?pool:types), at:rnd(.2,.8)*cnt*gap, elite:pick(Object.keys(ELITE_AB))});
 // 미니 보스 (3·8·13·18…)
 const mini = w%5===3 ? pick(types.filter(t=>["rock","robot","flask","slime","atom"].includes(t))) : null;
 if(mini) list.push({t:mini, at:cnt*gap*.55, mini:true});
 // 보스
 if(bk==="single") list.push({t:"boss", at:3*gap+.5});
 if(bk==="twin"){ list.push({t:"boss", at:3*gap+.5, twin:0}); list.push({t:"boss", at:3*gap+1.5, twin:1}); }
 if(bk==="final"){ list.push({t:"boss", at:3*gap+.5, final:true}); list.push({t:"boss", at:3*gap+4, escort:0}); list.push({t:"boss", at:3*gap+5, escort:1}); }
 // 황금 슬라임 (가끔 깜짝 등장)
 if(w>=2 && Math.random()<.35) list.push({t:"gold", at:rnd(.3,.7)*cnt*gap});
 list.sort((a,b)=>a.at-b.at);
 return {w, list, boss:bk, mini, elites:ne};
}
function startBattle(){
 if(!G || G.phase!=="prep" || spinning || G.over) return;
 audioInit(); closeTip(); G.feverT=0; document.body.classList.remove("fever");
 if(G.wave===1 && !G.starterDone){ G.freeSpins=Math.max(0,G.freeSpins-(G.starter||0)); G.starter=0; starterCheck(); }   // 시작 뽑기를 다 안 돌려도 최소 인원은 보장
 synUpdate();
 if(!G.sim){ if(G.prepOn && G.prepT>=5 && !G.learn){ const b=Math.floor(G.prepT/5); G.gold+=b; toast(`⚡ 빠른 준비 보너스 +${b}골드`); SFX.coin(); } saveGame(); }
 const w=G.wave, spec=(G.nextSpec&&G.nextSpec.w===w)?G.nextSpec:buildWave(w);
 G.bossName = spec.boss ? bossUnitName() : "";
 G.spawnQ=spec.list.map(x=>Object.assign({},x)); G.spawnT=0; G.curSpec=spec;
 G.phase="battle"; G.prepOn=false; G.atkBuff=G.nextAtkBuff; G.nextAtkBuff=false;
 G.kc=0; G.kcT=0; G.waveHp0=G.baseHp; G.raged=false; G.rageT=0;
 for(const u of G.allies){ u.wDmg=0; u.wTank=0; u.wHeal=0; u.cd=Math.random()*.5; u.sT=1; u.bT=2; u.rT=4; u.skT=SKILLS[u.cls].map((s,i)=>2+i*1.5+Math.random()); u.revived=false; u.x=u.hx; u.y=u.hy; }
 Music.set(spec.boss==="final"?"final":spec.boss?"boss":G.wave<=5?"battle1":G.wave<=10?"battle2":"battle3");
 if(!G.sim){ SFX.start();
  if(spec.boss==="final"){ banner(`😈 최종 보스 ‘${G.bossName}’ 오개념 대마왕!`, true); SFX.boss(); }
  else if(spec.boss==="twin"){ banner(`👑👑 쌍둥이 보스 등장!`, true); SFX.boss(); }
  else if(spec.boss){ const k=((Math.floor(w/BOSS_EVERY)-1)%10)+1; banner(`👑 ‘${G.bossName}’ ${BOSS_TITLES[(k-1)%4]} 등장!`, true); SFX.boss(); }
  else if(spec.mini) banner(`⚠️ 웨이브 ${w} · 중간 보스 출현!`, true);
  else banner(`웨이브 ${w} 시작! 돌격!`); }
 ui();
}
function spawnEnemy(t, o={}){
 const w=G.wave, row=o.row!=null?o.row:(Math.random()*4)|0;
 if(t==="boss"){
  const k=((Math.floor(w/BOSS_EVERY)-1)%10)+1, bi=Math.floor(w/BOSS_EVERY);
  let hp=waveHp(w)*(BOSSM+bi*BOSSI)*(w<=5?FIRST_BOSS:1), title=BOSS_TITLES[(k-1)%4], kk=k, y=rowY(1)+RH/2, sc=1, fin=false;
  if(o.twin!=null){ hp*=.62; y=o.twin? rowY(2)+RH/2 : rowY(0)+RH/2; kk=((k+o.twin-1)%4)+1; title=BOSS_TITLES[(kk-1)%4]; }
  if(o.final){ hp*=.85; fin=true; title="오개념 대마왕"; }
  if(o.escort!=null){ hp*=.2; y=o.escort? rowY(3)+RH/2-30 : rowY(0)+RH/2; kk=((k+o.escort)%4)+1; title="호위 "+BOSS_TITLES[(kk-1)%4]; sc=.75; }
  const e={t, boss:true, escort:o.escort!=null, final:fin, k:kk, title, x:W+60, y, hp, maxHp:hp, spd:fin?14:17, dmg:waveDmg(w)*(fin?3:3.2)*(w<=5?.65:1), atkT:1, slamT:3.5, sumT:fin?5:(w<=5?9:6), slow:0, slowT:0, stun:0, flash:0, armor:.15, name:G.bossName, anim:0, sc, trait:null, demon:true, pT:3, phase:0, kind:fin?"final":((kk-1)%4)};
  G.enemies.push(e); return e;
 }
 const T=ETYPES[t]; let hp=waveHp(w)*T.hp*(o.mul||1), dmg=waveDmg(w)*T.dmg*(o.mul||1), spd=T.spd*rnd(.92,1.08);
 if(o.elite){ hp*=6; dmg*=1.6; }
 if(o.mini){ hp=waveHp(w)*T.hp*8; dmg*=2.5; spd*=.7; }
 const e={t, row, x:o.x||W+20+Math.random()*30, y:o.y||rowY(row)-4+Math.random()*8, hp, maxHp:hp, spd, dmg, atkT:.5, slow:0, slowT:0, stun:0, flash:0, armor:T.armor||0, ranged:T.ranged||0, split:T.split&&!o.child, small:!!o.child, anim:Math.random()*10,
  trait:T.trait, demon:t==="ghost"||!!o.mini, elite:o.elite||null, mini:!!o.mini, gold:t==="gold", blinkT:3, healT:2, laneT:2.5, ty:null, eshield:0, eshT:0, cloned:false, weakT:0};
 if(e.elite==="shield") e.eshield=hp*.25;
 if(e.gold){ e.y=rowY(row)-4; }
 G.enemies.push(e); return e;
}
// 위치·거리
const ecy = e => e.y-(e.boss?55:16);       // 적 몸통 중심
const erad = e => e.boss?46:13;
const ucy = u => u.y-24;
const dist = (u,e) => Math.max(0, Math.hypot(e.x-u.x, ecy(e)-ucy(u))-erad(e));
const alive = () => G.allies.filter(u=>!u.dead);
// ================= 역할: 방패병 도발 · 후열을 노리는 몬스터 =================
const TAUNT_R = 170;                       // 방패병 도발 범위
const isTaunter = u => !u.dead && u.cls==="shield";
function tauntOf(e, AL){ let t=null, td=TAUNT_R; for(const u of AL){ if(!isTaunter(u)) continue; const d=Math.hypot(u.x-e.x, ucy(u)-ecy(e)); if(d<td){ td=d; t=u; } } return t; }
// 후열 딜러: 방패병이 아닌 아군 중 공격력이 가장 센 유닛
function backlineDealer(AL){ let best=null; for(const u of AL){ if(u.dead||u.cls==="shield") continue; if(!best||u.atk>best.atk) best=u; } return best; }
// 탄환이 날아가는 줄에 방패병이 있으면 대신 막아요
function shieldInterceptor(e, t, AL){ for(const u of AL){ if(!isTaunter(u)||u===t) continue; if(Math.abs(ucy(u)-ucy(t))<34 && u.x>t.x && u.x<e.x) return u; } return null; }
function hurtAlly(u, d){
 if(u.dead) return;
 u.wTank=(u.wTank||0)+d;
 d*=(1-u.dr);
 if(u.shield>0){ const s=Math.min(u.shield,d); u.shield-=s; d-=s; }
 u.hp-=d; u.flash=.12;
 if(u.hp<=0){ u.hp=0; u.dead=true; burst(u.x,u.y-30,"#ffffff",12,120,3); }
}
function healAlly(u, amt, src){
 if(u.dead||amt<=0) return; const before=u.hp; u.hp=Math.min(u.maxHp,u.hp+amt);
  const h=u.hp-before; if(src) src.wHeal=(src.wHeal||0)+h;
 if(h>=1 && Math.random()<.5) G.texts.push({x:u.x+rnd(-6,6), y:u.y-70, t:.7, txt:"+"+Math.round(h), col:"#7dffb0", sz:14});
}
function hitEnemy(u, e, dmg, o={}){
 if(!e||e.dead) return;
 dmg*=(1-e.armor);
 if(o.crit) dmg*=1.8;
 if(u && isWeak(u,e)){ dmg*=WEAK_MUL/(1-e.armor*.5); if(e.weakT<=0 && !G.sim){ e.weakT=.8; G.texts.push({x:e.x, y:ecy(e)-34, t:.8, txt:"효과 굉장!", col:"#ffe58a", sz:14, skill:true}); } }
 if(u && u.holy>0 && e.demon){ dmg*=1+u.holy; if(e.weakT<=0 && !G.sim){ e.weakT=.8; G.texts.push({x:e.x, y:ecy(e)-(e.boss?110:34), t:.8, txt:"✝ 신성!", col:"#fff6b0", sz:15, skill:true}); } }
 if(e.eshield>0){ const a=Math.min(e.eshield,dmg); e.eshield-=a; dmg-=a; if(dmg<=0){ e.flash=.05; return; } }
 e.hp-=dmg; e.flash=.1;
 if(u){ u.wDmg+=dmg; u.totDmg+=dmg;
  if(u.steal>0) healAlly(u, dmg*u.steal);
  if(u.slow>0){ e.slow=Math.max(e.slow,u.slow); e.slowT=1.5; }
  if(!o.noStun && u.stun>0 && Math.random()<u.stun) e.stun=Math.max(e.stun, e.boss?.25:.6);
  if(u.br.push && !o.noPush){ knock(e,40); e.stun=Math.max(e.stun,.3); }
 }
 if(o.stun) e.stun=Math.max(e.stun, e.boss?o.stun*.3:o.stun);
 if(dmg>=1 && (o.big || Math.random()<.5)) G.texts.push({x:e.x+rnd(-8,8), y:ecy(e)-(e.boss?60:22), t:o.big?1:.7, txt:Math.round(dmg)+(o.crit?"!":""), col:o.col||"#fff", sz:o.big?22:15});
 if(!G.sim) SFX.hit();
 if(e.hp<=0) killEnemy(e);
}
function killEnemy(e){
 if(e.dead) return; e.dead=true;
 burst(e.x, ecy(e), e.boss||e.gold?"#ffd84a":e.elite?"#ffcf3f":"#e8e0ff", e.boss?60:e.elite||e.mini?30:10, e.boss?320:e.mini?260:140, e.boss?5:3);
 // 연속 처치 콤보
 if(G.magnet && !e.boss && Math.random()<.3){ G.gold+=1; }
 G.kc++; G.kcT=2.2; G.kcPop=.25; G.kcBest=Math.max(G.kcBest,G.kc);
 if(G.kc%25===0){ G.gold+=3; if(!G.sim){ G.texts.push({x:W/2,y:TOP+70,t:1.2,txt:`🔥 ${G.kc} 콤보! +3골드`,col:"#ffb347",sz:22,skill:true}); SFX.coin2(); } }
 if(G.kc>=50) achGet("combo50"); if(G.kc>=150) achGet("combo150");
 const w=G.wave;
 if(e.elite){ const g=4+Math.floor(w/3); G.gold+=g; ACHC.elite=(ACHC.elite||0)+1; store.set("slot-achc",ACHC); if(ACHC.elite>=10) achGet("elite10");
  let gift; if(Math.random()<.35){ G.freeSpins++; gift="🎁 공짜 스핀!"; } else { G.gold+=4; gift=`🎁 +${g+4}골드`; }
  if(!G.sim){ G.texts.push({x:e.x,y:ecy(e)-40,t:1.3,txt:gift,col:"#ffcf3f",sz:18,skill:true}); SFX.coin(); } }
 // 보스전: 보스(호위 제외)를 모두 쓰러뜨리면 남은 잡몹은 도망가고 웨이브 클리어!
 if(e.boss && !e.escort){
  const left=G.enemies.some(x=>!x.dead && x.boss && !x.escort) || G.spawnQ.some(q=>q.t==="boss" && q.escort==null);
  if(!left){ G.spawnQ=[]; for(const x of G.enemies){ if(x.dead||x===e) continue; x.dead=true; if(!G.sim) burst(x.x,ecy(x),"#c8bcff",8,120,3); }
   if(!G.sim){ banner("👑 보스 격파! 남은 몬스터가 모두 도망쳐요!"); flashScreen&&flashScreen(.3); } }
 }
 if(e.mini){ G.gold+=15; G.freeSpins++; if(!G.sim){ G.texts.push({x:e.x,y:ecy(e)-70,t:1.4,txt:"⭐ 중간 보스 격파! 🎁 공짜 스핀",col:"#ffcf3f",sz:20,skill:true}); SFX.big(); G.shake=.35; } }
 if(e.gold){ G.gold+=12+w; G.freeSpins++; achGet("golden"); if(!G.sim){ coinShower(60); banner(`💰 황금 슬라임 처치! +${12+w}골드 · 공짜 스핀`); SFX.jackpot(); } }
 if(e.split){ for(const dy of [-14,14]){ spawnEnemy("kid",{row:e.row, x:e.x+10, y:e.y+dy, mul:.45, child:true}); } }
 if(e.boss && !G.sim){ SFX.boom(); G.shake=.6; flashScreen(.5); banner("👑 보스 격파!"); }
}
// ---------- 보스 고유 패턴 ----------
const BOSS_SKILL = ["산성 플라스크 투척","낙뢰","자력 흡인","중력 블랙홀"];
function bossSay(e,txt){ if(!G.sim) G.texts.push({x:e.x, y:ecy(e)-90, t:1.3, txt, col:"#ff9ad0", sz:19, skill:true}); }
function hazard(h){ h.t0=h.t; G.hazards.push(h); }
function bossPattern(e,dt,AL){
 e.pT-=dt;
 // 대마왕: 체력 66%·33%에서 단계가 바뀌어요
 if(e.final){ const ph=e.hp<e.maxHp*.33?2:e.hp<e.maxHp*.66?1:0;
  if(ph>e.phase){ e.phase=ph; e.eshield=e.maxHp*.08; bossSay(e,`😈 대마왕 ${ph+1}단계! 오개념 결계!`); spawnEnemy(pick(["robot","rock","ghost"]),{row:(Math.random()*4)|0,x:e.x+10,elite:pick(Object.keys(ELITE_AB))}); if(!G.sim){ flashScreen(.4); SFX.boss(); } G.shake=.5; } }
 if(e.pT>0 || !AL.length) return;
 const k = e.final ? [1,0,3][e.phase] : e.kind;
 if(k===0){ // 플라스크 대왕: 아군 자리에 산성 웅덩이
  e.pT=(e.final?4.5:6)*(G.wave<=5?1.4:1); bossSay(e,"🧪 "+BOSS_SKILL[0]+"!");
  for(const u of shuffle(AL.slice()).slice(0,e.final?4:3)) hazard({kind:"acid", x:u.x, y:u.y-6, r:48, t:4.6, delay:.9, dps:e.dmg*.2, col:"#7bd22e"});
 } else if(k===1){ // 먹구름 대마왕: 예고 원 뒤에 낙뢰
  e.pT=(e.final?4.5:5.5)*(G.wave<=5?1.4:1); bossSay(e,"⚡ "+BOSS_SKILL[1]+"!");
  for(const u of shuffle(AL.slice()).slice(0,e.final?4:3)) hazard({kind:"bolt", x:u.x, y:u.y-6, r:44, t:.9, delay:.9, dmg:e.dmg*.75, stun:.7, col:"#fff36b"});
 } else if(k===2){ // 자석 골렘: 아군을 끌어당기고 잠깐 묶어요
  e.pT=7*(G.wave<=5?1.4:1); bossSay(e,"🧲 "+BOSS_SKILL[2]+"!");
  for(const u of AL){ const d=Math.hypot(u.x-e.x,u.y-e.y); if(d<340){ const p=Math.min(90,d-60); if(p>0){ u.x+= (e.x-u.x)/d*p; u.y+=(e.y-u.y)/d*p*.5; } u.stunT=Math.max(u.stunT||0,.4); } }
  fxAdd({kind:"blast",x:e.x,y:ecy(e),t:.6,r:340,col:"#7ff3ff",w:4}); G.shake=Math.max(G.shake,.25);
 } else { // 블랙홀 슬라임: 아군이 모인 곳에 중력장
  e.pT=(e.final?6:8)*(G.wave<=5?1.4:1); bossSay(e,"🌀 "+BOSS_SKILL[3]+"!");
  let best=AL[0], bn=0; for(const u of AL){ const n=AL.filter(o=>Math.hypot(o.x-u.x,o.y-u.y)<120).length; if(n>bn){ bn=n; best=u; } }
  hazard({kind:"hole", x:best.x, y:best.y-10, r:120, t:3.2, delay:.7, dps:e.dmg*.16, col:"#8a3ad0"});
 }
}
function updateHazards(dt, AL){
 for(const h of G.hazards){ h.t-=dt; const live=h.t0-h.t>=h.delay;
  if(!live) continue;
  if(h.kind==="bolt" && !h.done){ h.done=true; for(const u of AL) if(Math.hypot(u.x-h.x,u.y-h.y)<h.r){ hurtAlly(u,h.dmg); u.stunT=Math.max(u.stunT||0,h.stun); } fxAdd({kind:"bolt",pts:[[h.x+rnd(-20,20),TOP],[h.x+rnd(-14,14),h.y-60],[h.x,h.y]],t:.35,col:"#fff36b",w:6}); burst(h.x,h.y,"#fff36b",18,200,3); if(!G.sim) SFX.big(); G.shake=Math.max(G.shake,.2); }
  if(h.kind==="acid"){ for(const u of AL) if(Math.hypot(u.x-h.x,u.y-h.y)<h.r) hurtAlly(u,h.dps*dt); }
  if(h.kind==="hole"){ for(const u of AL){ const d=Math.hypot(u.x-h.x,u.y-h.y); if(d<h.r){ hurtAlly(u,h.dps*dt); if(d>8){ u.x+=(h.x-u.x)/d*70*dt; u.y+=(h.y-u.y)/d*70*dt; } } } }
 }
 G.hazards=G.hazards.filter(h=>h.t>0);
}
function hasteMul(e){ for(const o of G.enemies) if(o.elite==="haste" && !o.dead && o!==e && Math.hypot(o.x-e.x,o.y-e.y)<150) return 1.4; return e.elite==="haste"?1.2:1; }
// 밀치기·끌어오기: 포탈(PORTAL_X) 뒤로는 밀리지 않아요. 슈퍼아머 몹(보스·중간 보스·엘리트·운석 골렘·녹슨 로봇)은 밀리지 않아요
const PORTAL_X = W-34;
function superArmor(e){ return e.boss || e.mini || e.elite || (ETYPES[e.t]&&ETYPES[e.t].sa); }
function knock(e, dx){
 if(superArmor(e)){ if(!G.sim && (e.saT||0)<=0){ e.saT=1.2; G.texts.push({x:e.x, y:ecy(e)-(e.boss?100:40), t:.8, txt:"🛡 슈퍼아머", col:"#ffd27a", sz:13, skill:true}); } return false; }
 if(dx>0){ if(e.x<PORTAL_X) e.x=Math.min(PORTAL_X, e.x+dx); } else e.x+=dx;
 return true;
}
function enemiesNear(x,y,r){ return G.enemies.filter(e=>!e.dead && e.x<W+20 && Math.hypot(e.x-x, ecy(e)-y)-erad(e)<=r); }
function findTarget(u){
 let best=null, bd=1e9;
 for(const e of G.enemies){ if(e.dead||e.x>W+10) continue; const d=dist(u,e)+Math.abs(ecy(e)-ucy(u))*.35; if(d<bd){ bd=d; best=e; } }
 return best;
}
// ---------- 공격 ----------
function attack(u, t){
 const C=CLS[u.cls], br=u.br, tier=u.tier, crit=Math.random()<.06+tier*.03;
 const col=br.col?br.col[0]:C.col;
 if(C.melee){
  u.lunge=.16;
  hitEnemy(u,t,u.atk,{crit});
  slashFx(t.x-6, ecy(t), col, tier, crit);
  if(u.splash>0){ for(const e of enemiesNear(t.x,ecy(t),u.splash)) if(e!==t) hitEnemy(u,e,u.atk*(br.splashFull?1:.6),{noPush:true,noStun:true}); fxAdd({kind:"ring",x:t.x,y:ecy(t),t:.3,r:u.splash,col,w:3+tier}); }
  if(u.extra){ const others=enemiesNear(u.x,ucy(u),u.rng+20).filter(e=>e!==t).slice(0,u.extra); for(const e of others){ hitEnemy(u,e,u.atk*.6,{noStun:true}); slashFx(e.x-6,ecy(e),col,Math.max(0,tier-1)); } }
  return;
 }
 if(u.cls==="spear"){
  u.lunge=.16;
  if(br.whirl){ const L=enemiesNear(u.x,ucy(u),br.whirl); for(const e of L) hitEnemy(u,e,u.atk,{crit}); fxAdd({kind:"ring",x:u.x,y:ucy(u),t:.3,r:br.whirl,col,w:4+tier}); burst(u.x,ucy(u),col,8+tier*4,180,3); return; }
  // 찌르기: 목표 방향으로 일직선 관통
  const ang=Math.atan2(ecy(t)-ucy(u), t.x-u.x), len=br.lineAll?u.rng+40:u.rng+20;
  const hits=G.enemies.filter(e=>!e.dead && segDist(u.x,ucy(u),u.x+Math.cos(ang)*len,ucy(u)+Math.sin(ang)*len,e.x,ecy(e))<=erad(e)+10);
  hits.sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y));
  const lim=br.lineAll?99:1+u.pierce;
  hits.slice(0,lim).forEach((e,i)=>hitEnemy(u,e,u.atk*(i?.8:1),{crit:crit&&!i}));
  fxAdd({kind:"thrust",x:u.x+10,y:ucy(u),a:ang,len,t:.18,col,w:3+tier*1.5});
  return;
 }
 if(u.cls==="archer"){
  u.lunge=.08;
  if(br.laser){
   const ang=Math.atan2(ecy(t)-ucy(u), t.x-u.x), len=u.rng+40;
   for(const e of G.enemies) if(!e.dead && segDist(u.x,ucy(u),u.x+Math.cos(ang)*len,ucy(u)+Math.sin(ang)*len,e.x,ecy(e))<=erad(e)+8) hitEnemy(u,e,u.atk,{col:"#ff9a9a",crit});
   fxAdd({kind:"laser", x:u.x+16, y:ucy(u)-6, x2:u.x+Math.cos(ang)*len, y2:ucy(u)+Math.sin(ang)*len, t:.2, col:br.col[0], w:4+tier*2});
  } else shoot(u,t,"arrow",u.atk,{bounce:br.bounce||0,crit});
  if(u.extra){ const others=enemiesNear(u.x,ucy(u),u.rng).filter(e=>e!==t); shuffle(others); for(const e of others.slice(0,u.extra)) shoot(u,e,"arrow",u.atk*.6,{}); }
  return;
 }
 if(u.cls==="cleric"){
  // 다친 아군이 있으면 치료, 없으면 빛의 화살
  const hurt=alive().filter(a=>a.hp<a.maxHp*.92 && Math.hypot(a.x-u.x,a.y-u.y)<=u.rng+40).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
  if(hurt){ const amt=u.atk*2.6*(br.healM||1)*(u.healSyn||1); healAlly(hurt,amt,u); fxAdd({kind:"beam",x:u.x+10,y:ucy(u)-8,x2:hurt.x,y2:ucy(hurt),t:.25,col:"#7dffb0",w:3+tier}); burst(hurt.x,ucy(hurt),"#7dffb0",6+tier*3,90,3); if(!G.sim&&Math.random()<.3) SFX.heal(); return; }
  if(br.holyChain){ let cur=t, hit=[]; const pts=[[u.x+10,ucy(u)-8]]; for(let i=0;i<br.holyChain&&cur;i++){ hitEnemy(u,cur,u.atk*1.3,{col:"#fff36b"}); hit.push(cur); pts.push([cur.x,ecy(cur)]); cur=G.enemies.filter(e=>!e.dead&&!hit.includes(e)).sort((a,b)=>Math.hypot(a.x-cur.x,a.y-cur.y)-Math.hypot(b.x-cur.x,b.y-cur.y))[0]; if(cur&&Math.hypot(cur.x-hit[hit.length-1].x,cur.y-hit[hit.length-1].y)>180) cur=null; }
   fxAdd({kind:"bolt",pts,t:.22,col:"#fff36b",w:3+tier}); for(const a of alive()) if(Math.hypot(a.x-t.x,a.y-t.y)<160) healAlly(a,u.atk*.6,u); return; }
  shoot(u,t,"holy",u.atk*1.2,{});
  return;
 }
 // 마법사
 u.lunge=.1;
 if(br.chain){
  let cur=t, hit=[t], d=u.atk*1.1; const pts=[[u.x+16,ucy(u)-14],[t.x,ecy(t)]];
  hitEnemy(u,t,d,{col:"#fff36b",crit});
  for(let i=1;i<br.chain;i++){ const nx=G.enemies.filter(e=>!e.dead&&!hit.includes(e)).sort((a,b)=>Math.hypot(a.x-cur.x,a.y-cur.y)-Math.hypot(b.x-cur.x,b.y-cur.y))[0]; if(!nx||Math.hypot(nx.x-cur.x,nx.y-cur.y)>180) break; d*=.85; hitEnemy(u,nx,d,{col:"#fff36b"}); hit.push(nx); pts.push([nx.x,ecy(nx)]); cur=nx; }
  fxAdd({kind:"bolt", pts, t:.22, col:br.col[0], w:3+tier});
  for(const e of hit){ burst(e.x,ecy(e),"#fff36b",4+tier*2,120,2); if(u.slow>0){ e.slow=Math.max(e.slow,u.slow); e.slowT=1.5; } }
 } else shoot(u,t,"orb",u.atk,{aoe:u.splash, poison:!!br.poison, crit});
 if(u.extra){ const others=enemiesNear(u.x,ucy(u),u.rng).filter(e=>e!==t); shuffle(others); for(const e of others.slice(0,u.extra)) shoot(u,e,"orb",u.atk*.6,{aoe:u.splash*.6}); }
}
function segDist(x1,y1,x2,y2,px,py){ const dx=x2-x1, dy=y2-y1, l=dx*dx+dy*dy; let t=l?((px-x1)*dx+(py-y1)*dy)/l:0; t=clamp(t,0,1); return Math.hypot(px-(x1+dx*t), py-(y1+dy*t)); }
function shoot(u,t,kind,dmg,o){ const col=u.br.col?u.br.col[0]:CLS[u.cls].col; G.projs.push({kind, x:u.x+16, y:ucy(u)-8, t, dmg, src:u, o, spd:kind==="arrow"?820:kind==="holy"?700:520, col, tier:u.tier, size:o.size||1}); }
function projHit(p){
 const t=p.t, u=p.src, tier=p.tier||0;
 if(p.kind==="arrow"){ hitEnemy(u,t,p.dmg,{col:"#ffd0e0",crit:p.o.crit});
  burst(t.x,ecy(t),p.col,3+tier*3,110,2);
  if(p.o.bounce>0){ const nx=G.enemies.filter(e=>!e.dead&&e!==t&&!(p.o.seen||[]).includes(e)).sort((a,b)=>Math.hypot(a.x-t.x,a.y-t.y)-Math.hypot(b.x-t.x,b.y-t.y))[0];
   if(nx && Math.hypot(nx.x-t.x,nx.y-t.y)<260) G.projs.push({kind:"arrow", x:t.x, y:ecy(t), t:nx, dmg:p.dmg*.75, src:u, o:{bounce:p.o.bounce-1, seen:[...(p.o.seen||[]),t]}, spd:900, col:p.col, tier}); }
 } else if(p.kind==="orb"){
  const r=p.o.aoe||60;
  for(const e of enemiesNear(t.x,ecy(t),r)) hitEnemy(u,e,e===t?p.dmg:p.dmg*.75,{col:"#d8c8ff",crit:p.o.crit&&e===t,big:p.o.big});
  fxAdd({kind:"blast", x:t.x, y:ecy(t), t:.35, r, col:p.col, w:3+tier});
  burst(t.x,ecy(t),p.col,8+tier*5,90+r,3);
  if(p.o.poison) G.clouds.push({x:t.x, y:t.y-10, r:r*.9, t:3, dps:u.atk*.45, src:u});
  if(p.o.big && !G.sim){ SFX.big(); G.shake=Math.max(G.shake,.25); }
 } else if(p.kind==="holy"){ hitEnemy(u,t,p.dmg,{col:"#fff36b"}); burst(t.x,ecy(t),"#fff36b",5+tier*3,100,2); }
 else if(p.kind==="spore"){ hurtAlly(p.t, p.dmg); burst(p.t.x,ucy(p.t),"#c890ff",5,80,2); }
}
// ---------- 스킬 ----------
function castSkill(u, s){
 const C=CLS[u.cls], col=u.br.col?u.br.col[0]:C.col, A=u.atk*(1+.1*((G.res&&G.res.skill)||0));
 const say=()=>{ G.texts.push({x:u.x, y:u.y-92, t:1.2, txt:`「${s.n}」`, col:"#ffe58a", sz:18, skill:true}); if(!G.sim) SFX.skill(); };
 const tgt=findTarget(u);
 const k=s.k;
 if(k==="nova"||k==="whirl"){
  const L=enemiesNear(u.x,ucy(u),s.r); if(!L.length) return false; say();
  for(const e of L){ hitEnemy(u,e,A*s.m,{stun:s.stun||0,big:true,col:"#ffe58a"}); if(k==="whirl" && e.x-30>u.x+20) knock(e,Math.max(u.x+20,e.x-30)-e.x); }
  fxAdd({kind:"blast",x:u.x,y:ucy(u),t:.5,r:s.r,col,w:8}); burst(u.x,ucy(u),col,40,s.r*2.2,4);
  if(s.bolt){ for(const e of L.slice(0,6)) fxAdd({kind:"bolt",pts:[[e.x+rnd(-20,20),TOP],[e.x+rnd(-10,10),ecy(e)-40],[e.x,ecy(e)]],t:.35,col:"#fff36b",w:4}); flashScreen(.25); }
  if(!G.sim) SFX.big(); G.shake=Math.max(G.shake,.3); return true;
 }
 if(k==="dash"){ if(!tgt||dist(u,tgt)>320) return false; say(); const ox=u.x, oy=u.y; u.x=clamp(tgt.x-30,BASE_X+20,W-60); u.y=clamp(tgt.y+2,GY0+40,H-6);
  fxAdd({kind:"trail",x:ox,y:oy-24,x2:u.x,y2:u.y-24,t:.35,col,w:10});
  for(const e of enemiesNear(u.x,ucy(u),s.r)) hitEnemy(u,e,A*s.m,{big:true,col:"#ffe58a"}); fxAdd({kind:"blast",x:u.x,y:ucy(u),t:.4,r:s.r,col,w:6}); burst(u.x,ucy(u),col,30,240,4); return true; }
 if(k==="taunt"){ const L=enemiesNear(u.x,ucy(u),s.r); if(!L.length) return false; say();
  for(const e of L){ if(e.x-40>u.x+30) knock(e,Math.max(u.x+30,e.x-40)-e.x); e.stun=Math.max(e.stun,e.boss?.3:.8); }
  u.shield=Math.min(u.maxHp*.8,u.shield+u.maxHp*.35); fxAdd({kind:"blast",x:u.x,y:ucy(u),t:.5,r:s.r,col:"#ff6b6b",w:5}); return true; }
 if(k==="guard"){ if(!G.enemies.length) return false; say(); for(const a of alive()){ a.shield=Math.min(a.maxHp*.8,a.shield+a.maxHp*s.v); burst(a.x,ucy(a),"#7ff3ff",8,100,3); } fxAdd({kind:"dome",t:.8}); return true; }
 if(k==="volley"){ if(!tgt||dist(u,tgt)>u.rng) return false; say(); const L=enemiesNear(u.x,ucy(u),u.rng); for(let i=0;i<s.c;i++){ const e=L[i%L.length]; G.timers.push({t:i*.08, fn:()=>{ if(!e.dead) shoot(u,e,"arrow",A*s.m,{crit:true}); }}); } return true; }
 if(k==="rain"){ if(!tgt) return false; say(); const cx=tgt.x, cy=ecy(tgt);
  for(let i=0;i<s.c;i++){ const px=cx+rnd(-s.r,s.r), py=cy+rnd(-s.r*.6,s.r*.6); G.timers.push({t:.15+i*.05, fn:()=>{ fxAdd({kind:"drop",x:px,y:py,t:.25,col}); for(const e of enemiesNear(px,py,30)) hitEnemy(u,e,A*s.m,{col:"#ffd0e0"}); burst(px,py,col,4,80,2); }}); }
  return true; }
 if(k==="lance"){ if(!tgt) return false; say(); const y=ucy(u), len=s.len;
  for(const e of G.enemies) if(!e.dead && e.x>u.x-10 && e.x-u.x<=len && Math.abs(ecy(e)-y)<=erad(e)+26) hitEnemy(u,e,A*s.m,{big:true,col:"#ffe58a"});
  fxAdd({kind:"laser",x:u.x+10,y,x2:Math.min(W,u.x+len),y2:y,t:.45,col:s.col||col,w:16}); burst(u.x+40,y,s.col||col,24,260,4); if(!G.sim) SFX.big(); G.shake=Math.max(G.shake,.3); return true; }
 if(k==="fireball"){ if(!tgt||dist(u,tgt)>u.rng+40) return false; say(); shoot(u,tgt,"orb",A*s.m,{aoe:s.r,big:true,size:2.4}); G.projs[G.projs.length-1].col="#ff7a2a"; return true; }
 if(k==="frost"){ if(!tgt) return false; say(); const L=enemiesNear(tgt.x,ecy(tgt),s.r); for(const e of L){ hitEnemy(u,e,A*s.m,{col:"#bfeaff"}); e.slow=.6; e.slowT=3; }
  fxAdd({kind:"blast",x:tgt.x,y:ecy(tgt),t:.6,r:s.r,col:"#bfeaff",w:6}); for(let i=0;i<30;i++) G.parts.push({x:tgt.x+rnd(-s.r,s.r),y:ecy(tgt)-rnd(60,140),vx:rnd(-20,20),vy:rnd(80,160),life:1,max:1,col:"#e0fdff",sz:3}); return true; }
 if(k==="meteor"){ if(!tgt) return false; say(); const cx=tgt.x, cy=ecy(tgt);
  fxAdd({kind:"meteor",x:cx,y:cy,t:.6,col:"#ff7a2a"});
  G.timers.push({t:.55, fn:()=>{ for(const e of enemiesNear(cx,cy,s.r)) hitEnemy(u,e,A*s.m,{stun:s.stun,big:true,col:"#ffb347"}); fxAdd({kind:"blast",x:cx,y:cy,t:.7,r:s.r,col:"#ff7a2a",w:12}); burst(cx,cy,"#ffb347",70,360,5); if(!G.sim){ SFX.boom(); flashScreen(.35); } G.shake=.6; }}); return true; }
 if(k==="healAll"){ const hurt=alive().filter(a=>a.hp<a.maxHp*.8); if(!hurt.length) return false; say(); for(const a of alive()){ healAlly(a,a.maxHp*s.v); burst(a.x,ucy(a),"#7dffb0",10,110,3); } fxAdd({kind:"dome",t:.8,col:"#7dffb0"}); if(!G.sim) SFX.heal(); return true; }
 if(k==="revive"){ const d=G.allies.find(a=>a.dead); if(!d){ const lo=alive().sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0]; if(!lo||lo.hp>lo.maxHp*.5) return false; say(); healAlly(lo,lo.maxHp*.4); return true; }
  say(); d.dead=false; d.hp=d.maxHp*s.v; d.x=u.x-20; d.y=u.y; fxAdd({kind:"pillar",x:d.x,y:d.y,t:.9,col:"#fff36b"}); burst(d.x,d.y-30,"#fff36b",30,200,4); if(!G.sim) SFX.heal(); return true; }
 if(k==="judge"){ if(!G.enemies.length) return false; say(); for(const e of G.enemies.slice()){ hitEnemy(u,e,A*s.m,{col:"#fff36b"}); fxAdd({kind:"pillar",x:e.x,y:e.y,t:.6,col:"#fff36b"}); } for(const a of alive()) healAlly(a,a.maxHp*s.v); flashScreen(.3); if(!G.sim) SFX.big(); return true; }
 return false;
}
// ---------- 전투 진행 ----------
function useUlt(){
 if(!G || G.phase!=="battle" || G.ult<ultNeed()) return;
 G.ult=0; if(!G.sim){ SFX.ult(); flashScreen(.6); } G.shake=.6;
 const mul=(hasCore("megaphone")?1.3:1)*(1+.1*((G.res&&G.res.skill)||0));
 for(const e of G.enemies){ if(e.dead) continue; hitEnemy(null,e,(e.boss?e.maxHp*.05:e.maxHp*.38)*mul,{col:"#ffcf3f",big:true}); e.stun=Math.max(e.stun,1.2); }
 fxAdd({kind:"wave", t:.8});
 G.say={t:2, txt:"📢 개념 폭격!!"};
 ui();
}
// 기록은 "전투 시간"만 세요: 준비·퀴즈·조합 시간은 빠지고, 배속을 켜도 게임 속 시간으로 세므로 공평해요
function update(dt){
 if(G && G.phase==="battle" && !G.over) G.btime=(G.btime||0)+dt;
 updateFx(dt);
 if(G.phase!=="battle"){ for(const u of G.allies){ // 준비 시간: 제자리로 걸어 돌아가요
   const dx=u.hx-u.x, dy=u.hy-u.y, d=Math.hypot(dx,dy); if(d>2){ const s=Math.min(d,260*dt); u.x+=dx/d*s; u.y+=dy/d*s; u.walk+=dt*10; u.face=dx<-1?-1:1; u.moving=true; } else { u.x=u.hx; u.y=u.hy; u.face=1; u.moving=false; } }
  return; }
 G.spawnT+=dt;
 // 전투가 60초를 넘기면 몬스터가 폭주해요 (교착 방지). 보스와 싸우는 동안은 폭주하지 않고, 보스가 쓰러진 뒤부터 다시 재요.
 if(G.enemies.some(e=>e.boss||e.mini) || G.spawnQ.some(s=>s.t==="boss"||s.mini)) G.rageT=0; else G.rageT=(G.rageT||0)+dt;
 const rage = Math.max(0, G.rageT-60)/15;
 if(rage>0 && !G.raged && !G.sim){ G.raged=true; banner("⚠️ 오개념 폭주! 몬스터가 거칠어져요", true); }
 while(G.spawnQ.length && G.spawnQ[0].at<=G.spawnT){ const s=G.spawnQ.shift(); const e=spawnEnemy(s.t, s); if(!G.sim){ if(s.elite) G.texts.push({x:W-80,y:e.y-50,t:1.2,txt:`★ 엘리트 ${ETYPES[s.t].n}`,col:"#ffcf3f",sz:16,skill:true}); if(s.t==="gold"){ banner("💰 황금 슬라임 출현! 도망가기 전에 잡아요!"); SFX.coin(); } } }
 for(const tm of G.timers){ tm.t-=dt; if(tm.t<=0&&!tm.done){ tm.done=true; tm.fn(); } } G.timers=G.timers.filter(t=>!t.done);
 const AL=alive();
 updateHazards(dt, AL);
 // 아군: 앞으로 걸어 나가 소탕해요
 for(const u of AL){
  u.lunge=Math.max(0,u.lunge-dt);
  const C=CLS[u.cls];
  if(u.stunT>0){ u.stunT-=dt; u.moving=false; continue; }
  if(u.shieldE>0){ u.sT-=dt; if(u.sT<=0){ u.sT=6; u.shield=Math.min(u.maxHp*.5, u.shield+u.shieldE*u.maxHp); } }
  if(u.regen>0){ u.rT-=dt; if(u.rT<=0){ u.rT=4; for(const a of AL) if(Math.hypot(a.x-u.x,a.y-u.y)<130) healAlly(a,a.maxHp*u.regen,u); } }
  if(u.br.magnet){ u.bT-=dt; if(u.bT<=0){ u.bT=5; for(const a of AL) if(Math.hypot(a.x-u.x,a.y-u.y)<190) a.shield=Math.min(a.maxHp*.6, a.shield+a.maxHp*.2); fxAdd({kind:"ring",x:u.x,y:ucy(u),t:.5,r:190,col:"#ff6bd5",w:4}); } }
  if(u.br.gravity){ u.bT-=dt; if(u.bT<=0){ u.bT=4; let any=false; for(const e of G.enemies) if(!e.dead && e.x>u.x && e.x-u.x<230 && Math.abs(e.y-u.y)<130){ any=true; e.stun=Math.max(e.stun,e.boss?.4:1.2); if(e.x>u.x+36) knock(e,Math.max(u.x+36, e.x-60)-e.x); } if(any) fxAdd({kind:"ring",x:u.x+60,y:ucy(u),t:.5,r:200,col:"#9b7bff",w:4}); } }
  if(u.br.revive && !u.revived){ const d=G.allies.find(a=>a.dead); if(d){ u.revived=true; d.dead=false; d.hp=d.maxHp*.5; d.x=u.x-20; d.y=u.y; fxAdd({kind:"pillar",x:d.x,y:d.y,t:.9,col:"#ffffff"}); burst(d.x,d.y-30,"#fff36b",24,180,3); } }
  // 스킬
  SKILLS[u.cls].forEach((s,i)=>{ if(u.lv<s.lv) return; u.skT[i]-=dt; if(u.skT[i]<=0){ if(castSkill(u,s)) u.skT[i]=s.cd; else u.skT[i]=.6; } });
  // 이동
  const t=findTarget(u);
  let gx, gy, stopAt=0;
  if(t){ gx=t.x; gy=t.y+ (t.boss?40:0); stopAt = C.melee? u.rng*.75 : u.rng*.85; if(u.cls==="cleric") stopAt=Math.min(stopAt,200); }
  else { const ax=Math.min(W-200, u.hx+(C.melee?300:160));   // 적이 없으면: 앞으로만 나아가고, 이미 앞에 있으면 그 자리에서 대기
   if(u.x<ax-4){ gx=ax; gy=u.hy; } else { gx=u.x; gy=u.y; } stopAt=4; }
  const d = t? dist(u,t) : Math.hypot(gx-u.x,gy-u.y);
  if(d>stopAt){ const dx=gx-u.x, dy=gy-u.y, l=Math.hypot(dx,dy)||1, sp=C.spd*(1+u.tier*.08)*(u.mv||1)*dt; u.x+=dx/l*Math.min(sp,d-stopAt+1); u.y+=dy/l*Math.min(sp,d-stopAt+1)*.8; u.walk+=dt*10; u.face=dx<-2?-1:1; u.moving=true; } else { u.face=t&&t.x<u.x?-1:1; u.moving=false; }
  u.x=clamp(u.x,BASE_X+24,W-60); u.y=clamp(u.y,GY0+44,H-6);
  // 공격
  u.cd-=dt*u.as*(G.atkBuff?1.25:1);
  if(u.cd<=0){ if(t && dist(u,t)<=u.rng){ u.cd=1; attack(u,t); } else u.cd=0; }
 }
 // 아군끼리 겹치지 않게
 for(let i=0;i<AL.length;i++) for(let j=i+1;j<AL.length;j++){ const a=AL[i], b=AL[j], dx=b.x-a.x, dy=b.y-a.y, d=Math.hypot(dx,dy); if(d<26&&d>0){ const p=(26-d)/2; a.x-=dx/d*p; a.y-=dy/d*p; b.x+=dx/d*p; b.y+=dy/d*p; } else if(d===0){ b.y+=2; } }
 // 독 구름
 for(const c of G.clouds){ c.t-=dt; for(const e of G.enemies) if(!e.dead && Math.hypot(e.x-c.x,e.y-c.y)<=c.r+(e.boss?40:0)){ e.hp-=c.dps*dt; if(c.src){ c.src.wDmg+=c.dps*dt; c.src.totDmg+=c.dps*dt; } if(e.hp<=0) killEnemy(e); } }
 G.clouds=G.clouds.filter(c=>c.t>0);
 // 적
 for(const e of G.enemies){
  if(e.dead) continue;
  e.anim+=dt; e.flash=Math.max(0,e.flash-dt);
  if(e.slowT>0){ e.slowT-=dt; if(e.slowT<=0) e.slow=0; }
  e.weakT-=dt; if(e.saT>0) e.saT-=dt;
  if(e.stun>0){ e.stun-=dt; continue; }
  // 황금 슬라임: 중간까지 오다가 오른쪽으로 도망가요
  if(e.gold){ if(!e.flee && e.x<W*.5) e.flee=true; e.x+= (e.flee?1:-1)*e.spd*(1-e.slow)*dt; e.y+=Math.sin(e.anim*4)*20*dt; if(e.flee && e.x>W+40){ e.dead=true; if(!G.sim) toast("💨 황금 슬라임이 도망갔어요!"); } continue; }
  // 엘리트 능력
  if(e.elite==="shield"){ e.eshT-=dt; if(e.eshT<=0){ e.eshT=6; e.eshield=Math.max(e.eshield,e.maxHp*.25); } }
  if(e.elite==="clone" && !e.cloned && e.hp<e.maxHp*.5){ e.cloned=true; for(const dy of [-26,26]) spawnEnemy(e.t,{row:e.row, x:e.x+20, y:e.y+dy}); if(!G.sim) burst(e.x,ecy(e),"#c8bcff",16,160,3); }
  // 촉매 요정: 주변 몬스터 회복
  if(e.t==="fairy" && rage<=0){ e.healT-=dt; if(e.healT<=0){ e.healT=2; for(const o of G.enemies) if(o!==e && !o.dead && !o.boss && Math.hypot(o.x-e.x,o.y-e.y)<130){ o.hp=Math.min(o.maxHp,o.hp+o.maxHp*.06); } fxAdd({kind:"ring",x:e.x,y:ecy(e),t:.4,r:130,col:"#7dffb0",w:2}); } }
  // 자석 수레: 줄을 바꿔 가며 돌진
  if(e.t==="cart"){ e.laneT-=dt; if(e.laneT<=0){ e.laneT=2.5; e.row=(e.row+(Math.random()<.5?1:3))%4; e.ty=rowY(e.row)-4; } if(e.ty!=null){ const d=e.ty-e.y; e.y+=Math.sign(d)*Math.min(Math.abs(d),90*dt); } }
  // 방패병 도발: 범위 안이면 방패병 쪽 줄로 몰려가요 (보스·황금 슬라임 제외)
  const tn = !e.boss ? tauntOf(e,AL) : null; e.taunted=tn;
  if(tn && e.t!=="cart"){ const ty=tn.y-4; const d=ty-e.y; if(Math.abs(d)>2) e.y+=Math.sign(d)*Math.min(Math.abs(d),110*dt); }
  // 앞을 막은 아군 찾기
  let b=null, bd=1e9;
  for(const u of AL){ if(u.dead) continue; const dx=e.x-u.x, dy=Math.abs(ecy(e)-ucy(u)); if(dx>-24 && dx<(e.boss?92:40) && dy<(e.boss?90:30)){ if(dx<bd){ bd=dx; b=u; } } }
  let shooter=null;
  if(!b && e.ranged){ // 저격: 도발당하지 않았으면 사거리 안의 가장 센 딜러를 노려요
   if(tn && Math.hypot(tn.x-e.x,ucy(tn)-ecy(e))<e.ranged) shooter=tn;
   else { let best=null; for(const u of AL){ if(u.dead) continue; if(Math.hypot(u.x-e.x,ucy(u)-ecy(e))<e.ranged && (!best||u.atk>best.atk)) best=u; } shooter=best; } }
  // 중반부터 산성 플라스크가 아군 자리에 산성 웅덩이를 던져요 (성직자가 치료해야 버텨요)
  if(e.t==="flask" && G.wave>=7 && shooter && !e.taunted){ e.acidT=(e.acidT==null?3+Math.random()*3:e.acidT)-dt; if(e.acidT<=0){ e.acidT=7; hazard({kind:"acid", x:shooter.x, y:shooter.y-6, r:46, t:4, delay:.8, dps:e.dmg*.55, col:"#7bd22e"}); } }
  // 양자 유령: 후열 딜러를 노려 순간이동 (방패병 도발 범위 안이면 못 해요)
  if(e.t==="ghost" && !tn && !e.dove){ const nearest=AL.reduce((m,u)=>u.dead?m:Math.min(m,e.x-u.x),1e9); if(nearest<260){ const tg=backlineDealer(AL); if(tg){ e.dove=true; if(!G.sim) burst(e.x,ecy(e),"#c8bcff",10,120,3); e.x=tg.x+30; e.y=tg.y-4; e.row=tg.row; if(!G.sim){ burst(e.x,ecy(e),"#7ff3ff",10,120,3); G.texts.push({x:e.x,y:ecy(e)-30,t:.9,txt:"👻 후열 기습!",col:"#c8bcff",sz:14,skill:true}); } } } }
  // 양자 유령: 막히면 순간이동해 뒤로 빠져나가요
  if(b && e.t==="ghost" && e.dove){ /* 기습한 뒤에는 그 자리에서 싸워요 */ } else if(b && e.t==="ghost"){ e.blinkT-=dt; if(e.blinkT<=0){ e.blinkT=4; if(!G.sim) burst(e.x,ecy(e),"#c8bcff",10,120,3); e.x=Math.max(BASE_X+10,b.x-70); if(!G.sim) burst(e.x,ecy(e),"#7ff3ff",10,120,3); continue; } }
  // 자석 수레가 방패병에 부딪히면 멈칫
  if(b && e.t==="cart" && b.cls==="shield" && !e.bonked){ e.bonked=true; e.stun=1.5; if(!G.sim){ G.texts.push({x:e.x,y:ecy(e)-30,t:.8,txt:"쾅!",col:"#7ff3ff",sz:16,skill:true}); SFX.hit(); } }
  const tgt=b||shooter;
  if(tgt){
   e.atkT-=dt;
   if(e.atkT<=0){ e.atkT=e.boss?(e.enraged?.85:1.4):1.1;
    if(!b){ let pt=tgt; const sh=shieldInterceptor(e,tgt,AL); if(sh){ pt=sh; if(!G.sim && Math.random()<.4) G.texts.push({x:sh.x,y:ucy(sh)-40,t:.7,txt:"🛡 막기!",col:"#7ff3ff",sz:13,skill:true}); }
     G.projs.push({kind:"spore", x:e.x-10, y:ecy(e), t:pt, dmg:e.dmg, src:null, o:{}, spd:300, col:"#c890ff"}); }
    else { hurtAlly(b,e.dmg*(1+rage)); fxAdd({kind:"bite",x:b.x+14,y:ucy(b),t:.15}); }
   }
   if(!b && e.ranged) e.x-=e.spd*.3*(1-e.slow)*dt;
  } else e.x-=e.spd*(1-e.slow)*hasteMul(e)*(1+rage*.3)*dt;
  if(e.boss){
   // 분노: 체력이 절반 아래로 떨어지면 공격이 빨라지고 졸개를 더 자주 불러요
   if(!e.enraged && !e.escort && G.wave>5 && e.hp<e.maxHp*.5){ e.enraged=true; e.dmg*=1.2; e.sumT=Math.min(e.sumT,1); e.aimT=Math.min(e.aimT==null?3:e.aimT,3); e.pT=Math.min(e.pT||0,1);
    if(!G.sim){ bossSay&&bossSay(e,"😡 분노! 더 이상 봐주지 않겠다!"); G.shake=.4; flashScreen&&flashScreen(.25); SFX.boom&&SFX.boom(); } }
   bossPattern(e,dt,AL);
   if(e.enraged) e.pT-=dt*.6;   // 고유 패턴도 더 자주
   // 보스 조준 사격: 가장 센 딜러를 노려요. 방패병이 있으면 방패병이 대신 맞아요
   // 1.2초 전에 조준선이 보이고, 한 방에 체력의 35%까지만 깎아요(한 번에 쓸리지 않게)
   e.aimT=(e.aimT==null?6:e.aimT)-dt;
   if(e.aimT<=1.2 && !e.aimU && G.wave>=10){ const dealer=AL.filter(u=>!u.dead).sort((a,b)=>b.wDmg-a.wDmg)[0]; const tank=AL.filter(isTaunter).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0]; e.aimU=tank||dealer; e.aimTank=!!tank; }
   if(e.aimU && !e.aimU.dead && !G.sim && Math.random()<.5) fxAdd({kind:"beam",x:e.x-20,y:ecy(e),x2:e.aimU.x,y2:ucy(e.aimU),t:.05,col:e.aimTank?"rgba(127,243,255,.5)":"rgba(255,74,74,.5)",w:2});
   if(e.aimT<=0 && G.wave>=10){ e.aimT=e.enraged?6:9; const tank=e.aimTank; const hitU=e.aimU&&!e.aimU.dead?e.aimU:null; e.aimU=null;
    if(hitU){ hurtAlly(hitU,Math.min(e.dmg*(tank?1.6:2.4), hitU.maxHp*(tank?.25:.35))); fxAdd({kind:"beam",x:e.x-20,y:ecy(e),x2:hitU.x,y2:ucy(hitU),t:.3,col:tank?"#7ff3ff":"#ff4a4a",w:6}); if(!G.sim) G.texts.push({x:hitU.x,y:ucy(hitU)-44,t:1,txt:tank?"🛡 도발! 대신 막았다":"🎯 보스 조준 사격!",col:tank?"#7ff3ff":"#ff6b6b",sz:15,skill:true}); } }
   e.slamT-=dt; if(e.slamT<=0){ e.slamT=4; const near=AL.filter(u=>!u.dead && Math.hypot(u.x-e.x,ucy(u)-ecy(e))<170); for(const u of near) hurtAlly(u,e.dmg*1.4); if(near.length){ fxAdd({kind:"blast",x:e.x-30,y:ecy(e)+30,t:.45,r:160,col:"#ff6b6b",w:6}); G.shake=.25; if(!G.sim) SFX.boom(); } }
   e.sumT-=dt; if(e.sumT<=0){ e.sumT=(e.final?8:7.5)*(e.enraged?.55:1); for(let i=0;i<3;i++) spawnEnemy(pick(e.final?["robot","ghost","atom","rock"]:["slime","atom"]),{row:(Math.random()*4)|0, x:e.x+20}); if(e.final && Math.random()<.15) spawnEnemy(pick(["robot","rock"]),{row:(Math.random()*4)|0, x:e.x+20, elite:"shield"}); }
  }
  if(e.x<BASE_X){ e.dead=true; G.baseHp-=e.boss?10:e.mini?5:e.elite?2:1; G.scare=1.2; if(!G.sim){ SFX.leak(); fxAdd({kind:"leak",t:.4}); } G.shake=.3; if(G.baseHp<=0) G.baseHp=0; }
 }
 G.enemies=G.enemies.filter(e=>!e.dead);
 // 투사체
 for(const p of G.projs){
  const tx=p.t.x, ty=p.kind==="spore"?ucy(p.t):ecy(p.t);
  const dx=tx-p.x, dy=ty-p.y, d=Math.hypot(dx,dy), s=p.spd*dt;
  if(p.t.dead){ p.done=true; continue; }
  if(d<=s){ p.done=true; projHit(p); }
  else { p.x+=dx/d*s; p.y+=dy/d*s; p.a=Math.atan2(dy,dx); if((p.tier||0)>=2 && !G.sim) G.parts.push({x:p.x,y:p.y,vx:0,vy:0,life:.25,max:.25,col:p.col,sz:2+(p.tier||0)*.5}); }
 }
 G.projs=G.projs.filter(p=>!p.done);
 if(G.baseHp<=0 && !G.over){ gameOver(); return; }
 if(!G.spawnQ.length && !G.enemies.length) endWave();
}
function updateFx(dt){
 for(const f of G.fx) f.t-=dt; G.fx=G.fx.filter(f=>f.t>0);
 for(const p of G.parts){ p.life-=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; if(!p.g){ p.vx*=.92; p.vy*=.92; } } G.parts=G.parts.filter(p=>p.life>0);
 if(G.parts.length>900) G.parts.splice(0,G.parts.length-900);
 for(const t of G.texts){ t.t-=dt; t.y-=(t.skill?20:40)*dt; } G.texts=G.texts.filter(t=>t.t>0);
 for(const u of G.allies){ u.flash=Math.max(0,u.flash-dt); u.born=Math.max(0,u.born-dt*2); u.anim+=dt; }
 if(G.say){ G.say.t-=dt; if(G.say.t<=0) G.say=null; }
 G.shake=Math.max(0,G.shake-dt); G.flashT=Math.max(0,G.flashT-dt); G.scare=Math.max(0,(G.scare||0)-dt);
 if(G.kcT>0){ G.kcT-=dt; if(G.kcT<=0) G.kc=0; } G.kcPop=Math.max(0,G.kcPop-dt);
 for(const p of G.parts) if(p.g) p.vy+=p.g*dt;
}
function fxAdd(f){ if(G.sim) return; f.t0=f.t; G.fx.push(f); }
function burst(x,y,col,n,spd,sz){ if(G.sim) return; for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2, v=spd*(.3+Math.random()*.7); G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,life:.4+Math.random()*.4,max:.8,col,sz:sz*(.6+Math.random()*.7)}); } }
function coinShower(n){ if(G.sim) return; for(let i=0;i<n;i++) G.parts.push({x:rnd(60,W-60), y:TOP-rnd(0,120), vx:rnd(-30,30), vy:rnd(40,140), g:420, life:1.6+Math.random(), max:2.4, col:Math.random()<.5?"#ffd84a":"#ffb700", sz:5, coin:true}); }
function slashFx(x,y,col,tier,crit){ if(G.sim) return; fxAdd({kind:"slash",x,y,t:.2+tier*.03,col,r:20+tier*9+(crit?8:0),w:3+tier*1.5}); burst(x,y,col,3+tier*4+(crit?6:0),100+tier*40,2+tier*.6); }
function flashScreen(v){ if(G) G.flashT=Math.max(G.flashT,v); }
function endWave(){
 const w=G.wave, boss=isBossWave(w);
 G.phase="prep"; G.projs=[]; G.clouds=[]; G.timers=[]; G.hazards=[]; for(const u of G.allies) u.stunT=0;
 let g=3+Math.floor(w/3)+(boss?15:0)+(w<=4?8:0)+WAVE_BASE+Math.floor(w*WAVE_GROW);   // 1~4웨이브는 성장 지원금 +8 (첫 보스 전에 선생님을 모을 수 있게)
 if(hasCore("interest")) g+=Math.min(20, Math.floor(G.gold*.15));
 const pay=WAVE_BASE+Math.floor(w*WAVE_GROW); G.wavePay=(G.wavePay||0)+pay; g-=pay;   // 방어 보상은 다음 정산 퀴즈 결과에 따라 지급
 G.gold+=g;
 for(const u of G.allies){ if(u.dead){ u.dead=false; u.hp=u.maxHp*.3; } else u.hp=Math.min(u.maxHp, u.hp+u.maxHp*.4); u.shield=0; }
 G.magnet=false; G.firstSpin=false; G.wSpin=0; G.doubleUsed=false; G.respinUsed=false; G.atkBuff=false;
 G.dmgShow=0;
 if(boss && G.baseHp>=G.waveHp0) achGet("nodmg");
 if(G.mode==="endless" && w>=30) achGet("endless30");
 const mvp=G.allies.slice().sort((a,b)=>b.wDmg-a.wDmg)[0];
 const tankM=G.allies.filter(a=>a.cls==="shield").sort((a,b)=>(b.wTank||0)-(a.wTank||0))[0], healM=G.allies.filter(a=>(a.wHeal||0)>0).sort((a,b)=>b.wHeal-a.wHeal)[0];
 const roleMsg=[tankM&&tankM.wTank>0?`🛡 탱커 MVP ${tankM.branch?tankM.br.name:CLS[tankM.cls].t+"쌤"} · 받아낸 피해 ${Math.round(tankM.wTank).toLocaleString()}`:"", healM?`✚ 힐러 MVP ${healM.branch?healM.br.name:CLS[healM.cls].t+"쌤"} · 치유 ${Math.round(healM.wHeal).toLocaleString()}`:""].filter(Boolean).join("  ");
 if(roleMsg && !G.sim) setTimeout(()=>toast(roleMsg), 1900);
 if(mvp && mvp.wDmg>0 && !G.sim) setTimeout(()=>cutin(mvp, "🏅 웨이브 MVP!", `${mvp.branch?mvp.br.name:CLS[mvp.cls].name} · 피해 ${Math.round(mvp.wDmg).toLocaleString()}${G.kcBest>=10?` · 최고 ${G.kcBest}콤보`:""}`), 300);
 G.kcBest=0;
 const capPrev=cap(); if(boss) G.capBase=Math.min(isClearMode()?10:15, G.capBase+(!isClearMode()&&w>20?2:1));   // 무한 모드 20웨이브 이후 보스는 +2명 const capUp=cap()>capPrev;   // 무한 모드는 보스마다 계속 늘어 최대 15명(빈칸 1개는 자리 바꾸기용)
 Music.set("prep");
 if(G.mode==="clear" && w===CLEAR_WAVE){ achGet("clear"); if(!G.sim){ clearSave(); } G.cleared=true; G.clearTime=G.btime||0; G.over=true; if(!G.sim){ successFx("성공!"); SFX.victory(); setTimeout(showVictory, 1600); } ui(); return; }
 G.wave++; G.nextSpec=buildWave(G.wave);
 if(!G.sim){ SFX.clear();
  if(boss){ successFx("보스 격파!"); toast(capUp?`보스 격파 보너스! 최대 유닛 수 +${cap()-capPrev} (지금 ${cap()}명) · +${g}골드`:`보스 격파 보너스! +${g}골드 (유닛 수는 최대 ${cap()}명)`); }
  else banner(`웨이브 ${w} 클리어! +${g}골드 · 방어 보상 ${pay}골드는 정산 퀴즈 뒤에`);
  setTimeout(()=>{ if(G&&!G.over) startRound(`웨이브 ${w} 정산 퀴즈`); }, boss?2300:1100); }
 ui();
}
function gameOver(){
 G.over=true; G.phase="over";
 if(G.sim) return;
 clearSave(); sendStats(G.mode==="endless"?"endless":"lose");
 SFX.lose(); SFX.boom(); Music.set("prep");
 setTimeout(()=>showResult(G.mode==="endless"?"endless":"lose"),900);
}
