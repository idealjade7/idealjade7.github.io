// ================= 2편 보스 패턴 =================
// 보스마다 고유 기술이 있고, 1편에서 쓰던 기본 탄막은 가끔만 섞여요. 모든 기술은 바닥 표시로 먼저 알려 줘요.
const SKILL={ colony:"세균 군집 배양", wall:"바이오필름 장벽", cluster:"포도알 폭탄", wave:"오한 파동", egg:"알 낳기", rain:"사탕 창 행렬", sweep:"회전 광선", dash:"돌진", safe:"전체 오염! 멸균 구역으로", meteor:"원시 지구의 운석", helix:"이중 나선" };
// 한 번에 몇 번 돌진하는지(보스 번호별). 마지막 돌진이 끝나면 지쳐서 잠깐 멈춰요: 피한 사람에게 주는 공격 기회
const DASHN={2:1,5:2,7:2,8:3,9:2,10:3,12:3}, TIRED={t:1.5,dmg:1.25};
const SIG={1:["colony"],2:["dash","colony"],3:["wall","colony"],4:["cluster","wall"],5:["wave","dash"],6:["egg","cluster"],7:["rain","dash"],8:["dash","wave"],9:["sweep","wall","dash"],10:["safe","sweep","dash","wave","cluster","egg"],12:["meteor","helix","safe","sweep","wall","dash"],11:["wave","sweep","cluster","rain","wall","colony"]};
function bossAttack(e,dt){
 const p=G.p, k=e.raid?6:e.k;
 if(e.later&&e.later.length){ for(const L of e.later) L.t-=dt; for(const L of e.later.filter(L=>L.t<=0)) L.fn(); e.later=e.later.filter(L=>L.t>0); }
 if(e.tired>0){ e.tired-=dt; return; }
 if(e.spiral){ const S=e.spiral; S.t-=dt; S.acc+=dt; while(S.acc>=S.gap){ S.acc-=S.gap; S.ang+=S.turn; for(let j=0;j<S.arms;j++) eShot(e,S.ang+j*6.2832/S.arms,120+k*7); } if(S.t<=0) e.spiral=null; return; }
 if(e.dash) return; e.shootT-=dt; if(e.shootT>0) return;
 const fin=k===BOSS_ROUNDS, sig=SIG[e.k], aim=Math.atan2(p.y-e.y,p.x-e.x); let pat; e.n=(e.n||0)+1;
 if(e.n<=sig.length) pat=sig[e.n-1];                                   // 처음에는 고유 기술을 차례로 한 번씩
 else { const old=["ring"].concat(k>=2?["aim"]:[],k>=3?["spiral"]:[],k>=5?["laser"]:[],k>=7?["bomb"]:[]); const list=(Math.random()<.7?sig:old).filter(q=>q!==e.lastPat); pat=(list.length?list:old.concat(sig).filter(q=>q!==e.lastPat))[0|Math.random()*(list.length||1)]||"ring"; if(pat==="safe"&&G.t-(e.safeAt||-99)<16) pat="ring"; }
 e.lastPat=pat; if(SKILL[pat]&&pat!=="dash"){ G.texts.push({x:e.x,y:e.y-e.r-42,txt:SKILL[pat]+"!",life:1.5,col:"#ffe08a"}); }
 if(e.k===HID.k&&pat==="safe"&&e.n>6&&Math.random()<.5) pat="meteor";
 const extra=(SKILLFN[pat]||(()=>oldPattern(e,pat,k,fin,aim)))(e,k,fin,aim)||0;
 e.shootT=(e.raid?1.35:e.k===HID.k?HID.fast:1)*(fin?1:.9)*Math.max(fin?1.6:1.8,4.4-k*.27)+extra;
}
function oldPattern(e,pat,k,fin,aim){ const p=G.p, spd=(130+k*8)*(fin?1:1.1);
 if(pat==="ring"){ const n=bulletN(7+k*1.6), off=Math.random()*6; for(let i=0;i<n;i++) eShot(e,off+i*6.2832/n,spd); }
 else if(pat==="aim"){ const n=Math.min(9,3+Math.floor(k/2))|1; for(let i=0;i<n;i++) eShot(e,aim+(i-(n-1)/2)*.16,spd*1.25,{r:6}); }
 else if(pat==="spiral"){ e.spiral={t:1.6+k*.08,acc:0,gap:.11,ang:Math.random()*6,turn:(Math.random()<.5?1:-1)*.33,arms:k>=8?3:2}; return 1.2; }
 else if(pat==="laser"){ const n=fin?3:(k>=8?2:1); for(let i=0;i<n;i++) addLaser(e,aim+(i-(n-1)/2)*.42,1); e.hold=1.5; return .6; }
 else if(pat==="dash"){ const n=DASHN[e.k]||1; startDash(e,n-1); return .6+n*.5+TIRED.t; }
 else if(pat==="bomb"){ for(let i=0;i<3;i++){ const a=Math.random()*6,d=i?rnd(70,170):0; bombAt(e,p.x+Math.cos(a)*d,p.y+Math.sin(a)*d,62,1.1+i*.12); } }
}
function bombAt(e,x,y,r,warn,end){ G.hazards.push({kind:"bomb",boss:e,x,y,r,warn,T:warn,dmg:8+Math.min(e.k,10)*1.4,end}); }
const SKILLFN={
 // 숨은 보스 전용: 운석이 떨어진 자리가 한동안 끓는다
 meteor(e,k){ for(let i=0;i<7;i++) (e.later=e.later||[]).push({t:i*.22,fn:()=>{ const p=G.p,a=Math.random()*6.28,d=i%3===0?0:rnd(70,240),x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d; G.hazards.push({kind:"lob",rock:1,boss:e,sx:x+260,sy:y-420,x,y,life:1,T:1}); bombAt(e,x,y,58,1,()=>G.hazards.push({kind:"zone",boss:e,x,y,r:20,R:50,warn:0,T:1,on:2.6,dmg:13,tick:.4,seed:Math.random()*99})); }}); BSFX.bombWarn(); return 1.2; },
 // 탄이 DNA처럼 꼬이며 날아온다
 helix(e,k){ const a0=Math.atan2(G.p.y-e.y,G.p.x-e.x); for(let i=0;i<22;i++) (e.later=e.later||[]).push({t:i*.085,fn:()=>{ for(const arm of [-.9,0,.9]) for(const s of [-1,1]){ const a=a0+arm+s*.24*Math.sin(i*.62); eShot(e,a,190,{r:6,life:4}); } }}); e.hold=2; return 1.6; },
 // 자라나는 세균 군집: 바닥 얼룩이 커지며 한동안 남는다
 colony(e,k){ const p=G.p,n=3+Math.floor(k/2); for(let i=0;i<n;i++){ const a=Math.random()*6.28,d=i?rnd(80,230):rnd(0,40); G.hazards.push({kind:"zone",boss:e,x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,r:12,R:rnd(52,68)+k*2,warn:1,T:1,on:4.2,dmg:5+k,tick:0,seed:Math.random()*99}); } BSFX.bombWarn(); },
 // 탄으로 된 벽이 다가온다. 빈틈으로 빠져나가야 한다
 wall(e,k){ const mk=()=>{ const p=G.p,a=Math.floor(Math.random()*4)*1.5708,cx=Math.cos(a),cy=Math.sin(a),x=p.x-cx*340,y=p.y-cy*340,gap=rnd(-110,110),v=112+k*5; for(let s=-380;s<=380;s+=36){ if(Math.abs(s-gap)<64) continue; G.ebullets.push({x:x-cy*s,y:y+cx*s,vx:cx*v,vy:cy*v,r:8,dmg:5+e.k*1.1,life:5.6,col:e.col}); } G.hazards.push({kind:"gap",boss:e,x:x-cy*gap,y:y+cx*gap,dx:cx,dy:cy,life:1.6,T:1.6}); }; mk(); if(k>=8) (e.later=e.later||[]).push({t:1.9,fn:mk}); BSFX.dashWarn(.6); return .8; },
 // 던진 알이 터지며 여덟 방향으로 흩어진다
 cluster(e,k,fin){ const p=G.p,n=fin?4:2+(k>=5?1:0); for(let i=0;i<n;i++){ const a=Math.random()*6.28,d=i?rnd(90,190):30,x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d; G.hazards.push({kind:"lob",boss:e,sx:e.x,sy:e.y,x,y,life:1.15+i*.18,T:1.15+i*.18}); bombAt(e,x,y,52,1.15+i*.18,()=>{ const o=Math.random()*6; for(let j=0;j<8;j++) G.ebullets.push({x,y,vx:Math.cos(o+j*.785)*(115+k*4),vy:Math.sin(o+j*.785)*(115+k*4),r:6,dmg:4+e.k,life:2.4,col:e.col}); }); } BSFX.bombWarn(); },
 // 퍼져 나가는 고리. 트인 곳으로 통과해야 한다
 wave(e,k,fin){ const mk=()=>G.hazards.push({kind:"wave",boss:e,x:e.x,y:e.y,r:e.r,warn:.8,T:.8,v:165+k*6,gaps:[Math.random()*6.28].flatMap(g=>k>=7?[g]:[g,g+3.1416]),gw:k>=7?.62:.55,dmg:9+k*1.2}); mk(); if(k>=5) (e.later=e.later||[]).push({t:1.3,fn:mk}); if(fin) e.later.push({t:2.6,fn:mk}); e.hold=1.6; BSFX.laserCharge(.8); return .9; },
 egg(e,k,fin){ const n=fin?4:3+(k>=8?1:0); for(let i=0;i<n;i++){ const a=i/n*6.28+Math.random(), m=spawnEnemy("egg"); m.x=e.x+Math.cos(a)*(e.r+55); m.y=e.y+Math.sin(a)*(e.r+55); m.hatch=6; m.res=null; } },
 // 창이 줄지어 떨어지며 나를 향해 온다
 rain(e,k){ const line=(a0)=>{ const p=G.p,a=a0===undefined?Math.atan2(p.y-e.y,p.x-e.x):a0,cx=Math.cos(a),cy=Math.sin(a),x=p.x-cx*210,y=p.y-cy*210; for(let i=0;i<8;i++) bombAt(e,x+cx*i*62,y+cy*i*62,38,.75+i*.11); }; line(); if(k>=7) (e.later=e.later||[]).push({t:.9,fn:()=>line(Math.atan2(G.p.y-e.y,G.p.x-e.x)+1.57)}); BSFX.bombWarn(); return .5; },
 // 광선 두 줄기가 천천히 돈다. 바깥으로 물러나거나 같이 돌아야 한다
 sweep(e,k,fin){ G.hazards.push({kind:"sweep",boss:e,ang:Math.random()*6.28,w:(Math.random()<.5?-1:1)*(fin?.85:.72),arms:fin?3:2,len:360,warn:1.1,T:1.1,on:fin?4:3.4,dmg:10+k*1.2}); e.hold=4.4; BSFX.laserCharge(1.1); return 2.6; },
 // 화면 전체 공격: 초록 멸균 구역 안에 있으면 막는다
 safe(e,k){ const p=G.p,a=Math.atan2(p.y-e.y,p.x-e.x)+rnd(-.5,.5)-.9; e.safeAt=G.t; G.hazards.push({kind:"safe",boss:e,warn:3,T:3,dmg:30,S:[0,1].map(i=>({x:p.x+Math.cos(a+i*1.8)*rnd(130,175),y:p.y+Math.sin(a+i*1.8)*rnd(130,175),r:76}))}); e.hold=3; banner("☣️ 전체 오염 경보!","하늘색 안전 구역으로 들어가요","#6feaff"); SFX.warn(); return 2.4; },
};
// 새 위험 지대 움직임: true를 돌려주면 처리한 것
function hazardStep(h,dt){ const p=G.p;
 if(h.kind==="zone"){ if(h.warn>0){ h.warn-=dt; h.r=12+(h.R*.45-12)*(1-h.warn/h.T); return true; } h.on-=dt; h.r=Math.min(h.R,h.r+h.R*.3*dt); h.tick-=dt; if(h.on<=0) h.done=true; else if(h.tick<=0&&p.inv<=0&&Math.hypot(p.x-h.x,p.y-h.y)<h.r+p.r-9){ h.tick=.6; damagePlayer(h.dmg); } return true; }
 if(h.kind==="mark"||h.kind==="gap"||h.kind==="lob"){ h.life-=dt; if(h.life<=0) h.done=true; return true; }
 if(h.kind==="wave"){ if(h.warn>0){ h.warn-=dt; return true; } h.r+=h.v*dt; if(h.r>640){ h.done=true; return true; } const d=Math.hypot(p.x-h.x,p.y-h.y); if(!h.hit&&Math.abs(d-h.r)<p.r&&p.inv<=0&&!inGap(h,Math.atan2(p.y-h.y,p.x-h.x))){ h.hit=true; damagePlayer(h.dmg); } return true; }
 if(h.kind==="sweep"){ if(h.warn>0){ h.warn-=dt; if(h.warn<=0) BSFX.laserFire(); return true; } h.on-=dt; h.ang+=h.w*dt; if(h.on<=0) h.done=true; else if(p.inv<=0) for(let i=0;i<h.arms;i++){ const a=h.ang+i*6.2832/h.arms; if(segDist(p.x,p.y,h.boss.x,h.boss.y,h.boss.x+Math.cos(a)*h.len,h.boss.y+Math.sin(a)*h.len)<p.r+5){ damagePlayer(h.dmg); break; } } return true; }
 if(h.kind==="safe"){ h.warn-=dt; if(h.warn<=0){ h.done=true; BSFX.boom(); G.shake=.4; if(h.S.some(s=>Math.hypot(p.x-s.x,p.y-s.y)<s.r+4)) G.texts.push({x:p.x,y:p.y-44,txt:"막았다!",life:1.2,col:"#7dff9a"}); else if(p.inv<=0) damagePlayer(h.dmg); } return true; }
 return false; }
function inGap(h,a){ return h.gaps.some(g=>Math.abs(((a-g)%6.2832+9.4248)%6.2832-3.1416)<h.gw); }
function hazardDraw(h){ const t=G.t;
 if(h.kind==="zone"){ const on=h.warn<=0, a=on?Math.min(1,h.on*2):.5; ctx.save(); ctx.globalAlpha=(on?.5:.25)*a; ctx.fillStyle=h.boss.col; ctx.beginPath(); for(let i=0;i<=20;i++){ const u=i/20*6.283,r=h.r*(1+.08*Math.sin(u*5+h.seed+t*3)); ctx.lineTo(h.x+Math.cos(u)*r,h.y+Math.sin(u)*r); } ctx.fill(); ctx.globalAlpha=.95*a; ctx.strokeStyle=on?"#ff5a5a":"#ffb04a"; ctx.lineWidth=2.5; if(!on) ctx.setLineDash([7,6]); ctx.stroke(); ctx.setLineDash([]); if(on){ ctx.fillStyle="rgba(30,10,30,.55)"; for(let i=0;i<7;i++){ const u=h.seed+i*2.4,d=h.r*(.2+.1*i); ctx.beginPath(); ctx.arc(h.x+Math.cos(u)*d,h.y+Math.sin(u)*d,4+Math.sin(t*4+i)*1.2,0,7); ctx.fill(); } } ctx.restore(); return true; }
 if(h.kind==="mark"){ ctx.save(); ctx.globalAlpha=.8; ctx.strokeStyle="#ffb04a"; ctx.lineWidth=3; ctx.setLineDash([10,7]); ctx.lineDashOffset=-t*60; ctx.beginPath(); ctx.arc(h.x,h.y,h.r,0,7); ctx.stroke(); ctx.globalAlpha=.25*(1-h.life/h.T); ctx.fillStyle=h.boss.col; ctx.fill(); ctx.restore(); return true; }
 if(h.kind==="gap") return true;
 if(h.kind==="lob"&&h.rock){ const k=1-h.life/h.T,x=h.sx+(h.x-h.sx)*k,y=h.sy+(h.y-h.sy)*k; ctx.save(); ctx.globalAlpha=.5; ctx.strokeStyle="#ff8a3a"; ctx.lineWidth=14; ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+46,y-74); ctx.stroke(); ctx.globalAlpha=1; ctx.fillStyle="#120c1d"; ctx.beginPath(); ctx.arc(x,y,16,0,7); ctx.fill(); ctx.fillStyle="#8a5236"; ctx.beginPath(); ctx.arc(x,y,13,0,7); ctx.fill(); ctx.fillStyle="#ffb04a"; ctx.fillRect(x-7,y-6,6,5); ctx.fillRect(x+2,y+1,6,5); ctx.restore(); return true; }
 if(h.kind==="lob"){ const k=1-h.life/h.T,x=h.sx+(h.x-h.sx)*k,y=h.sy+(h.y-h.sy)*k-Math.sin(k*3.1416)*130; for(const [dx,dy] of [[-7,0],[7,0],[0,-8],[0,7]]){ ctx.fillStyle="#120c1d"; ctx.beginPath(); ctx.arc(x+dx,y+dy,9,0,7); ctx.fill(); } for(const [dx,dy] of [[-7,0],[7,0],[0,-8],[0,7]]){ ctx.fillStyle=h.boss.col; ctx.beginPath(); ctx.arc(x+dx,y+dy,7,0,7); ctx.fill(); ctx.fillStyle="#fff"; ctx.fillRect(x+dx-4,y+dy-4,3,3); } return true; }
 if(h.kind==="wave"){ ctx.save(); const w=h.warn>0,r=w?h.boss.r*1.7:h.r,G0=h.gaps.slice().sort((a,b)=>a-b); ctx.lineCap="butt"; for(let i=0;i<G0.length;i++){ const s=G0[i]+h.gw,e=(i+1<G0.length?G0[i+1]:G0[0]+6.2832)-h.gw; for(const [lw,c,a] of [[20,h.boss.col,.35],[9,h.boss.col,.95],[3,"#fff",1]]){ ctx.globalAlpha=a*(w?.5:1); ctx.strokeStyle=c; ctx.lineWidth=lw; ctx.beginPath(); ctx.arc(h.x,h.y,r,s,e); ctx.stroke(); } } ctx.restore(); return true; }
 if(h.kind==="sweep"){ ctx.save(); ctx.lineCap="round"; const w=h.warn>0; for(let i=0;i<h.arms;i++){ const a=h.ang+i*6.2832/h.arms,x=h.boss.x+Math.cos(a)*h.len,y=h.boss.y+Math.sin(a)*h.len; const L=(lw,c,al)=>{ ctx.globalAlpha=al; ctx.strokeStyle=c; ctx.lineWidth=lw; ctx.beginPath(); ctx.moveTo(h.boss.x,h.boss.y); ctx.lineTo(x,y); ctx.stroke(); }; if(w){ ctx.setLineDash([12,10]); L(3,"#ff5a5a",.8); ctx.setLineDash([]); ctx.globalAlpha=.16; ctx.fillStyle="#ff5a5a"; ctx.beginPath(); ctx.moveTo(h.boss.x,h.boss.y); ctx.arc(h.boss.x,h.boss.y,h.len,h.w>0?a:a-.7,h.w>0?a+.7:a); ctx.fill(); } else { L(26,"#ff3b4e",.3); L(13,h.boss.col,.9); L(5,"#fff",.9); } } ctx.restore(); return true; }
 if(h.kind==="safe") return true;   // 안전 구역은 모든 효과 위에 safeTop()이 그려요
 return false; }

// ---------- 안전 표시: 무기 효과보다 위에 그려서 후반에도 잘 보이게 ----------
const SAFE_C="#2fe6ff", SAFE_K="#06121f";
function safeEdge(path,w=5){ for(const [lw,c] of [[w+10,SAFE_K],[w+5,"#ffffff"],[w,SAFE_C]]){ ctx.strokeStyle=c; ctx.lineWidth=lw; ctx.beginPath(); path(); ctx.stroke(); } }
function safeTop(){ const t=G.t,p=G.p;
 for(const e of G.enemies) if(e.type==="boss"&&e.tired>0&&!e.dead){ ctx.save(); ctx.textAlign="center"; ctx.lineJoin="round"; ctx.font="bold 28px 'Do Hyeon', sans-serif"; ctx.lineWidth=7; ctx.strokeStyle=SAFE_K; const y=e.y+e.r+38; ctx.strokeText("💦 지쳤다! 지금 공격!",e.x,y); ctx.fillStyle="#7df0ff"; ctx.fillText("💦 지쳤다! 지금 공격!",e.x,y); ctx.restore(); }
 for(const h of G.hazards){
  if(h.done) continue;
  if(h.kind==="dashwarn"){ const e=h.boss,D=e.dash; if(!D||e.dead) continue; const f=1-h.life/h.T, W=e.r*1.7, L=D.len+e.r; ctx.save(); ctx.translate(e.x,e.y); ctx.rotate(Math.atan2(D.dy,D.dx));
   ctx.fillStyle="rgba(255,40,60,.2)"; ctx.fillRect(0,-W/2,L,W); ctx.fillStyle="rgba(255,60,70,.38)"; ctx.fillRect(0,-W/2,L*f,W);
   for(const y of [-W/2,W/2]) for(const [lw,c] of [[9,SAFE_K],[5,"#ff4b5c"]]){ ctx.strokeStyle=c; ctx.lineWidth=lw; ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(L,y); ctx.stroke(); }
   ctx.lineJoin="miter"; for(let x=(t*260)%70;x<L-16;x+=70){ ctx.beginPath(); ctx.moveTo(x,-W*.28); ctx.lineTo(x+20,0); ctx.lineTo(x,W*.28); for(const [lw,c] of [[12,SAFE_K],[7,"#ffd84a"]]){ ctx.strokeStyle=c; ctx.lineWidth=lw; ctx.stroke(); } }
   ctx.restore(); ctx.save(); ctx.font="bold 34px 'Do Hyeon', sans-serif"; ctx.textAlign="center"; ctx.lineWidth=7; ctx.strokeStyle=SAFE_K; const s="돌진!"+(D.left>0?` ×${D.left+1}`:""); ctx.strokeText(s,e.x,e.y-e.r-20); ctx.fillStyle="#ffd84a"; ctx.fillText(s,e.x,e.y-e.r-20); ctx.restore(); }
  else if(h.kind==="gap"){ ctx.save(); ctx.translate(h.x,h.y); ctx.rotate(Math.atan2(h.dy,h.dx)); ctx.globalAlpha=Math.min(1,h.life)*.22; ctx.fillStyle=SAFE_C; ctx.fillRect(0,-46,640,92); ctx.globalAlpha=Math.min(1,h.life)*.9; for(const y of [-46,46]) safeEdge(()=>{ ctx.moveTo(0,y); ctx.lineTo(640,y); },2); ctx.restore(); }
  else if(h.kind==="wave"){ ctx.save(); ctx.lineCap="round"; const w=h.warn>0; for(const g of h.gaps){ const a=g-h.gw,b=g+h.gw,r0=w?h.boss.r*1.2:Math.max(h.boss.r,h.r-26),r1=w?300:h.r+26;
    ctx.globalAlpha=w?.26+.1*Math.sin(t*16):.3; ctx.fillStyle=SAFE_C; ctx.beginPath(); ctx.arc(h.x,h.y,r1,a,b); ctx.arc(h.x,h.y,r0,b,a,true); ctx.fill(); ctx.globalAlpha=.95; for(const q of [a,b]) safeEdge(()=>{ ctx.moveTo(h.x+Math.cos(q)*r0,h.y+Math.sin(q)*r0); ctx.lineTo(h.x+Math.cos(q)*r1,h.y+Math.sin(q)*r1); },3); } ctx.restore(); }
  else if(h.kind==="safe"&&h.warn>0){ const f=1-h.warn/h.T, inn=h.S.some(s=>Math.hypot(p.x-s.x,p.y-s.y)<s.r+4); ctx.save();
   ctx.fillStyle=`rgba(40,2,14,${Math.min(1,f*6)*(.44+.14*f)})`; ctx.beginPath(); ctx.rect(p.x-1400,p.y-1400,2800,2800); for(const s of h.S){ ctx.moveTo(s.x+s.r,s.y); ctx.arc(s.x,s.y,s.r,0,6.2832,true); } ctx.fill("evenodd");
   for(const b of G.ebullets){ ctx.fillStyle=b.col; ctx.beginPath(); ctx.arc(b.x,b.y,b.r+1,0,7); ctx.fill(); ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(b.x,b.y,Math.max(1,b.r-2),0,7); ctx.fill(); }
   for(const s of h.S){ ctx.fillStyle="rgba(16,120,190,.42)"; ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,7); ctx.fill(); safeEdge(()=>ctx.arc(s.x,s.y,s.r,0,7));
    ctx.strokeStyle="#ffd84a"; ctx.lineWidth=6; ctx.beginPath(); ctx.arc(s.x,s.y,s.r+12,-1.57,-1.57+6.2832*(1-f)); ctx.stroke();
    const q=(t*1.6)%1; ctx.globalAlpha=1-q; ctx.strokeStyle="#fff"; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(s.x,s.y,s.r*(1.5-.5*q),0,7); ctx.stroke(); ctx.globalAlpha=1;
    ctx.textAlign="center"; ctx.lineJoin="round"; ctx.strokeStyle=SAFE_K; ctx.fillStyle="#fff"; ctx.lineWidth=6; for(const [fs,tx,y] of [[24,"안전",-20],[38,String(Math.ceil(h.warn)),24]]){ ctx.font=`bold ${fs}px 'Do Hyeon', sans-serif`; ctx.strokeText(tx,s.x,s.y+y); ctx.fillText(tx,s.x,s.y+y); } }
   drawHero();
   if(!inn){ const s=h.S.reduce((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)<Math.hypot(b.x-p.x,b.y-p.y)?a:b), d=44+Math.sin(t*12)*5; ctx.translate(p.x,p.y); ctx.rotate(Math.atan2(s.y-p.y,s.x-p.x)); ctx.beginPath(); ctx.moveTo(d+24,0); ctx.lineTo(d,-15); ctx.lineTo(d+6,0); ctx.lineTo(d,15); ctx.closePath(); ctx.lineWidth=6; ctx.strokeStyle=SAFE_K; ctx.stroke(); ctx.fillStyle="#ffd84a"; ctx.fill(); }
   ctx.restore(); } } ctx.globalAlpha=1; }
