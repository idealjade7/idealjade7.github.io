// ================= 그리기 =================
const cv=$("field"), ctx=cv.getContext("2d");
let view={s:1,dpr:1};
let BG=null;
function resize(){
 const wrap=$("fieldWrap"), ww=wrap.clientWidth, wh=wrap.clientHeight;
 const s=Math.min(ww/W, wh/H); const cw=Math.floor(W*s), ch=Math.floor(H*s);
 const touch=(window.matchMedia&&matchMedia("(pointer:coarse)").matches)||navigator.maxTouchPoints>0;
 const dpr=Math.min(touch?1.5:2, window.devicePixelRatio||1);   // 태블릿은 그리는 양을 줄여 프레임을 지켜요
 cv.style.width=cw+"px"; cv.style.height=ch+"px"; cv.width=cw*dpr; cv.height=ch*dpr;
 view={s, dpr};
}
function drawReelsCell(el, sym){ const c=el.querySelector("canvas"); const x=c.getContext("2d"); x.clearRect(0,0,48,48); x.imageSmoothingEnabled=false; x.drawImage(symbolIcon(sym),0,0); el.classList.toggle("wild",sym==="wild"); }
function buildReelsDom(){
 const box=$("reels"); box.innerHTML="";
 for(let c=0;c<3;c++){ const col=document.createElement("div"); col.className="reel";
  const up=document.createElement("button"); up.className="nud"; up.textContent="▲"; up.onclick=()=>nudge(c,-1); col.appendChild(up);
  for(let r=0;r<3;r++){ const d=document.createElement("div"); d.className="cell"; d.id=`cell${r*3+c}`; const cc=document.createElement("canvas"); cc.width=48; cc.height=48; d.appendChild(cc); col.appendChild(d); }
  const dn=document.createElement("button"); dn.className="nud"; dn.textContent="▼"; dn.onclick=()=>nudge(c,1); col.appendChild(dn); box.appendChild(col); }
}
let WIN_SHOW=null;   // 당첨 줄 불빛은 다음 스핀 전까지(최대 4초) 유지돼요
function drawReels(wins){
 if(wins && wins.length) WIN_SHOW={wins, until:performance.now()+4000, drawn:false};
 if(spinning || (WIN_SHOW && performance.now()>WIN_SHOW.until)) WIN_SHOW=null;
 if(!wins || !wins.length) wins = WIN_SHOW ? WIN_SHOW.wins : [];
 const g=gridOf(); const winSet=new Set((wins||[]).flatMap(w=>w.line));
 for(let i=0;i<9;i++){ const el=$("cell"+i); drawReelsCell(el,g[i]); el.classList.toggle("win",winSet.has(i)); if(!winSet.has(i)) el.classList.remove("lit"); el.classList.toggle("held",!!held&&held.includes(i)); }
 const showN = G && G.phase==="prep" && !spinning && G.nudges>0 && G.last && G.last.won===false && G.spins>0;
 document.querySelectorAll(".nud").forEach(b=>b.classList.toggle("on",!!showN));
 if(!WIN_SHOW || !WIN_SHOW.drawn || !wins.length){ drawWinLines(wins); if(WIN_SHOW) WIN_SHOW.drawn=true; }
}
// 당첨 줄에 불빛 줄기: 칸 가운데를 잇는 빛나는 선 (별 3개 잭팟은 무지개)
function drawWinLines(wins){
 const box=$("reels"); let svg=document.getElementById("reelLines");
 if(!svg){ svg=document.createElementNS("http://www.w3.org/2000/svg","svg"); svg.id="reelLines"; box.appendChild(svg); }
 svg.innerHTML=""; if(!wins.length){ svg.style.display="none"; return; }
 const br=box.getBoundingClientRect(); svg.style.display="block"; svg.setAttribute("width",br.width); svg.setAttribute("height",br.height); svg.setAttribute("viewBox",`0 0 ${br.width} ${br.height}`);
 const ctr=i=>{ const r=$("cell"+i).getBoundingClientRect(); return [r.left-br.left+r.width/2, r.top-br.top+r.height/2]; };
 let defs=`<defs><linearGradient id="rbw" x1="0" x2="1"><stop offset="0" stop-color="#ff5a5a"/><stop offset=".25" stop-color="#ffd23f"/><stop offset=".5" stop-color="#6aff9a"/><stop offset=".75" stop-color="#5ac8ff"/><stop offset="1" stop-color="#c88aff"/></linearGradient>
  <filter id="glw" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
 let body="";
 wins.forEach((w,k)=>{ const [a,b,c]=w.line.map(ctr); const col=w.allWild?"url(#rbw)":(w.cls?CLS[w.cls].col:"#ffcf3f");
  const d=`M${a[0]},${a[1]} L${b[0]},${b[1]} L${c[0]},${c[1]}`;
  body+=`<path d="${d}" stroke="${col}" stroke-width="${w.allWild?11:9}" stroke-linecap="round" fill="none" opacity=".55" filter="url(#glw)" class="wl-glow" style="animation-delay:${k*.12}s"/>
   <path d="${d}" stroke="#fffbe6" stroke-width="3" stroke-linecap="round" fill="none" class="wl-core" style="animation-delay:${k*.12}s"/>
   <circle r="5" fill="#fff" filter="url(#glw)"><animateMotion dur="${w.allWild?.6:.9}s" repeatCount="indefinite" path="${d}" begin="${k*.12}s"/></circle>`; });
 svg.innerHTML=defs+body;
 for(const w of wins) for(const i of w.line){ const el=$("cell"+i); el.classList.add("lit"); el.style.setProperty("--lit", w.allWild?"#fff3a0":(w.cls?CLS[w.cls].col:"#ffcf3f")); }
 clearTimeout(drawWinLines._t); drawWinLines._t=setTimeout(()=>{ document.querySelectorAll(".cell.lit").forEach(el=>el.classList.remove("lit")); },2600);
}
function drawUnit(u, t){
 const tier=u.tier, set=unitSet(u.cls,u.branch,tier), aw=awakeOf(u.lv);
 const sc=1.08*(1+Math.min(.3,(u.lv-1)*.006))*(1-u.born*.5);
 let img;
 if(u.flash>0&&!u.dead) img=set.white[0];
 else if(u.moving && u.lunge<=0 && !u.dead) img=set.walk[Math.floor(u.walk)%4];
 else img=(Math.floor(u.anim*1.6)%7===6)?set.blink:set.idle[Math.floor(u.anim*2)%2];
 const iw=img.width*sc, ih=img.height*sc;
 const lx=u.lunge>0?(u.face*(CLS[u.cls].melee||u.cls==="spear"?14:-4))*Math.sin(u.lunge/.16*Math.PI):0;
 const x=u.x+lx, y=u.y;
 const col=u.br.col?u.br.col[0]:CLS[u.cls].col;
 if(u.br.triple && !u.dead){ ctx.strokeStyle=`hsl(${(t*160)%360},100%,70%)`; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(x,y-4,40,13,0,0,Math.PI*2); ctx.stroke(); }
 else if(u.br.hybrid && !u.dead){ ctx.strokeStyle=`rgba(125,255,176,${.45+.25*Math.sin(t*3+u.id)})`; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(x,y-4,36,12,0,0,Math.PI*2); ctx.stroke(); }
 if(u.lv>=5 || u.branch){
  const pul=.5+.5*Math.sin(t*3+u.id);
  ctx.globalAlpha=.3+.25*pul;
  const ac=(aw>=1||u.br.triple)?`hsl(${(t*120+u.id*40)%360},100%,65%)`:col;
  const rr=26+tier*8;
  const g=ctx.createRadialGradient(x,y-4,3,x,y-4,rr); g.addColorStop(0,ac); g.addColorStop(1,"rgba(0,0,0,0)"); ctx.fillStyle=g;
  ctx.beginPath(); ctx.ellipse(x,y-4,rr+6,10+tier*2,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
 }
 ctx.fillStyle="rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(x,y,18*sc,5,0,0,Math.PI*2); ctx.fill();
 if(u.dead) ctx.globalAlpha=.22;
 ctx.save(); ctx.translate(x,y); if(u.face<0) ctx.scale(-1,1);
 ctx.drawImage(img, -iw/2+4*sc, -ih+4*sc, iw, ih);
 ctx.restore();
 if((u.branch||aw) && !u.dead){ for(let i=0;i<2+aw;i++){ const a=t*2+i*2.1+u.id; ctx.fillStyle=aw?`hsl(${(t*200+i*90)%360},100%,75%)`:col; ctx.fillRect(x+Math.cos(a)*26-1, y-ih*.35+Math.sin(a*1.3)*ih*.3, 3, 3); } }
 ctx.globalAlpha=1;
 if(u.shield>0 && !u.dead){ ctx.strokeStyle="rgba(127,243,255,.7)"; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(x,y-ih*.3,iw*.32,ih*.36,0,0,Math.PI*2); ctx.stroke(); }
 const by=y-ih*.72-6;
 if(!u.dead){
  ctx.fillStyle="#120c1d"; ctx.fillRect(x-14,by,38,6);
  ctx.fillStyle=u.hp/u.maxHp>.4?"#5ee08a":"#ff6b6b"; ctx.fillRect(x-13,by+1,36*clamp(u.hp/u.maxHp,0,1),4);
  if(u.shield>0){ ctx.fillStyle="#7ff3ff"; ctx.fillRect(x-13,by+1,36*clamp(u.shield/u.maxHp,0,1),2); }
  // 레벨 배지 (각성하면 금테·무지개 숫자)
  const lvS=u.lv>=MAX_LV?"MAX":String(u.lv);
  ctx.fillStyle="#120c1d"; ctx.fillRect(x-31,by-4,18,13); ctx.fillStyle=aw?"#ffcf3f":u.branch?"#8a6a2a":"#3a2d5c"; ctx.fillRect(x-30,by-3,16,11); ctx.fillStyle="#1c1428"; ctx.fillRect(x-29,by-2,14,9);
  ctx.font=(lvS.length>2?"8px":"10px")+" 'DotGothic16', monospace"; ctx.textAlign="center"; ctx.fillStyle=aw?`hsl(${(t*120)%360},100%,75%)`:(u.branch?"#ffcf3f":"#efe9ff"); ctx.fillText(lvS,x-22,by+6);
 }
 ctx.textAlign="center";
 // ② 전직·융합 직업 이름표 (발밑) + ③ 조합한 직업 아이콘
 let plateH=0;
 if(u.branch && !u.dead){
  const subs=subsOf(u.branch)||[], icons=[u.cls,...subs].map(k=>CLS[k].ic).join(""), nm=u.br.name;
  const lab=(subs.length?icons+" ":"")+nm; ctx.font="11px 'Do Hyeon', sans-serif"; const tw=ctx.measureText(lab).width+10;
  const py=y+5; ctx.globalAlpha=G.phase==="battle"?.6:1;
  ctx.fillStyle="rgba(18,12,29,.85)"; ctx.fillRect(x-tw/2,py,tw,14);
  ctx.fillStyle=u.br.triple?`hsl(${(t*160)%360},100%,65%)`:u.br.hybrid?"#7dffb0":"#efe9ff"; ctx.fillRect(x-tw/2,py,tw,1.5); ctx.fillRect(x-tw/2,py+12.5,tw,1.5);
  ctx.fillStyle=u.br.triple?`hsl(${(t*160+60)%360},100%,78%)`:u.br.hybrid?"#bfffd6":"#ffffff"; ctx.fillText(lab,x,py+11);
  ctx.globalAlpha=1; plateH=15; }
 if(u.eng.length && G.phase!=="battle"){ const counts={}; for(const e of u.eng) counts[e.c]=(counts[e.c]||0)+1; const ks=Object.keys(counts); let ex=x-ks.length*9+1;
  ctx.font="10px 'Do Hyeon', sans-serif";
  for(const k of ks){ ctx.fillStyle="#120c1d"; ctx.fillRect(ex-1,y+3+plateH,17,12); ctx.fillStyle=CLS[k].col; ctx.fillRect(ex,y+4+plateH,15,10); ctx.fillStyle="#120c1d"; ctx.fillText(ENG_SHORT[k]+(counts[k]>1?counts[k]:""),ex+7.5,y+13+plateH); ex+=18; } }
 if(u.dead){ ctx.font="13px 'Do Hyeon'"; ctx.fillStyle="#ff9a9a"; ctx.fillText("부상",x,y-20); }
}
function drawEnemy(e,t){
 if(e.boss){
  const fr=e.final?finalArt():bossArt(e.k), i=Math.floor(e.anim*5)%4, img=e.flash>0?fr.hit[i]:fr.n[i], sc=e.sc||1;
  const w=img.width*sc, h=img.height*sc;
  if(e.final){ const g=ctx.createRadialGradient(e.x,e.y-80,10,e.x,e.y-80,140); g.addColorStop(0,"rgba(255,60,120,.35)"); g.addColorStop(1,"rgba(80,0,40,0)"); ctx.fillStyle=g; ctx.fillRect(e.x-150,e.y-230,300,260); }
  ctx.fillStyle="rgba(0,0,0,.4)"; ctx.beginPath(); ctx.ellipse(e.x,e.y+6,60*sc,14*sc,0,0,Math.PI*2); ctx.fill();
  ctx.drawImage(img, e.x-w/2, e.y-h+30*sc, w, h);
  if(e.stun>0){ ctx.fillStyle="#ffcf3f"; ctx.font="16px sans-serif"; ctx.textAlign="center"; ctx.fillText("✦ ✦",e.x+Math.sin(t*10)*8,e.y-h+20); }
  return;
 }
 const sp=SPR.mon[e.t], i=Math.floor(e.anim*4)%2, img=e.flash>0?sp.hit[i]:sp.n[i];
 let s=(e.small?1.5:1.85)*(e.t==="rock"?1.05:1);
 if(e.elite) s*=1.35; if(e.mini) s*=2.3;
 const w=img.width/2*s, h=img.height/2*s;
 if(e.elite||e.mini||e.gold){ const pul=.5+.5*Math.sin(t*5+e.x*.05); const g=ctx.createRadialGradient(e.x,e.y-h/2,4,e.x,e.y-h/2,w*.9); g.addColorStop(0,`rgba(255,207,63,${.35+.25*pul})`); g.addColorStop(1,"rgba(255,207,63,0)"); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(e.x,e.y-h/2,w*.9,0,Math.PI*2); ctx.fill(); }
 ctx.fillStyle="rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(e.x,e.y+2,w*.4,5,0,0,Math.PI*2); ctx.fill();
 ctx.drawImage(img, e.x-w/2, e.y-h+4, w, h);
 if(e.eshield>0){ ctx.strokeStyle="rgba(95,200,255,.85)"; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(e.x,e.y-h/2+2,w*.55,h*.55,0,0,Math.PI*2); ctx.stroke(); }
 const bw=e.mini?60:e.elite?40:30;
 if(e.hp<e.maxHp||e.elite||e.mini){ ctx.fillStyle="#120c1d"; ctx.fillRect(e.x-bw/2,e.y-h-2,bw,5); ctx.fillStyle=e.elite||e.mini?"#ffb347":"#ff6b6b"; ctx.fillRect(e.x-bw/2+1,e.y-h-1,(bw-2)*clamp(e.hp/e.maxHp,0,1),3); }
 ctx.textAlign="center";
 if(e.elite||e.mini){ ctx.font="12px 'Do Hyeon', sans-serif"; ctx.fillStyle="#120c1d"; const lab=e.mini?"⭐ 중간 보스":`★ ${ELITE_AB[e.elite].ic} ${ELITE_AB[e.elite].n}`; ctx.fillText(lab,e.x+1,e.y-h-6); ctx.fillStyle="#ffcf3f"; ctx.fillText(lab,e.x,e.y-h-7); }
 else if(e.trait && !e.small && feat("scout")){ ctx.font="11px sans-serif"; ctx.fillText(ETRAIT[e.trait].ic,e.x+w*.45,e.y-h+8); }
 if(e.gold){ ctx.font="13px 'Do Hyeon', sans-serif"; ctx.fillStyle="#ffd84a"; ctx.fillText("💰",e.x,e.y-h-4); }
 if(e.stun>0){ ctx.fillStyle="#ffcf3f"; ctx.font="12px sans-serif"; ctx.textAlign="center"; ctx.fillText("✦",e.x+Math.sin(t*10)*6,e.y-h-14); }
 if(e.slow>0){ ctx.fillStyle="rgba(155,200,255,.35)"; ctx.beginPath(); ctx.ellipse(e.x,e.y,w*.45,5,0,0,Math.PI*2); ctx.fill(); }
 if(e.taunted && !e.dead && !G.sim){ ctx.font="11px sans-serif"; ctx.textAlign="center"; ctx.fillStyle="#7ff3ff"; ctx.fillText("🛡",e.x-(e.boss?0:14),ecy(e)-(e.boss?70:24)); }
 if(e.boss && e.enraged && !e.dead){ ctx.save(); ctx.globalAlpha=.25+.15*Math.sin(t*10); ctx.fillStyle="#ff2a2a"; ctx.beginPath(); ctx.ellipse(e.x,ecy(e),70,62,0,0,Math.PI*2); ctx.fill(); ctx.restore(); }
}
// 준비 시간: 다음 웨이브 예고 (몬스터 구성 + 약점 직업)
// 과학실 안의 학생들: 선생님들이 지켜 줘요
const STUDENT_POS=[[22,TOP+196],[38,TOP+262],[20,TOP+330],[36,TOP+404]];
function drawStudents(t){
 if(!SPR.students) return;
 const near=G.enemies.some(e=>!e.dead && e.x<300), scared=G.scare>0||near;
 STUDENT_POS.forEach(([x,y],i)=>{ const set=SPR.students[i], img=set[Math.floor(t*2+i)%2];
  const jx=scared?Math.sin(t*40+i)*1.5:0, w=img.width*.62, h=img.height*.62;
  ctx.fillStyle="rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(x+jx,y,10,3,0,0,Math.PI*2); ctx.fill();
  ctx.drawImage(img,x-w/2+jx,y-h+2,w,h);
  if(scared && (Math.floor(t*1.3+i*.7)%4===0)){ ctx.font="11px 'Do Hyeon', sans-serif"; ctx.textAlign="center"; ctx.fillStyle="#fff"; ctx.fillText(G.scare>0?"😱":["꺄!","무서워…","쌤!","힘내요!"][i],x+jx+4,y-h-2); }
  else if(G.phase==="prep" && !G.over && (Math.floor(t*.5+i)%7===0)){ ctx.font="11px 'Do Hyeon', sans-serif"; ctx.textAlign="center"; ctx.fillStyle="#ffe58a"; ctx.fillText(["화이팅!","쌤 최고!","지켜 주세요!","오개념 싫어!"][i],x+4,y-h-2); }
 });
}
// 예고판 접기/펴기 (오른쪽 위 제목줄을 누르면 접혀요)
let PV_FOLD=store.get("slot-pv-fold",0), PV_RECT=null;
function drawPreview(){
 PV_RECT=null;
 const S=G.nextSpec; if(!S || G.phase!=="prep" || G.over || !feat("scout")) return;
 if(PV_FOLD){ const wd=150, x0=W-wd-8, y0=TOP+6; PV_RECT={x:x0,y:y0,w:wd,h:24};
  ctx.fillStyle="rgba(18,12,29,.85)"; ctx.fillRect(x0,y0,wd,24); ctx.strokeStyle="#ff6ad8"; ctx.lineWidth=2; ctx.strokeRect(x0,y0,wd,24);
  ctx.font="14px 'Do Hyeon', sans-serif"; ctx.textAlign="left"; ctx.fillStyle="#ffb0f0"; ctx.fillText(`🔮 웨이브 ${S.w} 예고 ▼`,x0+8,y0+17); return; }
 const cnt={}; let el=0; for(const x of S.list){ if(x.t==="boss"||x.t==="gold") continue; if(x.elite){ el++; continue; } if(x.mini) continue; cnt[x.t]=(cnt[x.t]||0)+1; }
 const ks=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]);
 const rows=ks.length+(el?1:0)+(S.mini?1:0)+(S.boss?1:0);
 const x0=W-262, y0=TOP+6, wd=254, hh=28+rows*24;
 ctx.fillStyle="rgba(18,12,29,.88)"; ctx.fillRect(x0,y0,wd,hh); ctx.strokeStyle="#ff6ad8"; ctx.lineWidth=2; ctx.strokeRect(x0,y0,wd,hh);
 PV_RECT={x:x0,y:y0,w:wd,h:24};
 ctx.font="14px 'Do Hyeon', sans-serif"; ctx.textAlign="left"; ctx.fillStyle="#ffb0f0"; ctx.fillText(`🔮 웨이브 ${S.w} 예고 · 약점 직업`,x0+8,y0+18);
 ctx.textAlign="right"; ctx.fillStyle="#ff9ad0"; ctx.fillText("접기 ▲",x0+wd-8,y0+18); ctx.textAlign="left";
 let y=y0+26;
 const line=(img,label,weak,col)=>{ if(img){ const s=Math.min(20/img.height*2, 22/img.width*2); ctx.drawImage(img,x0+8,y+2,img.width/2*s,img.height/2*s); }
  ctx.fillStyle=col||"#efe9ff"; ctx.font="13px 'Do Hyeon', sans-serif"; ctx.fillText(label,x0+34,y+16);
  if(weak){ ctx.textAlign="right"; ctx.fillText(weak,x0+wd-8,y+16); ctx.textAlign="left"; } y+=24; };
 for(const k of ks){ const T=ETYPES[k], tr=T.trait&&ETRAIT[T.trait]; line(SPR.mon[k].n[0], `${T.n} ×${cnt[k]}${tr?" "+tr.ic:""}`, tr?tr.weak.map(c=>CLS[c].ic).join(""):"", null); }
 if(el) line(null,`★ 엘리트 ×${el} (처치하면 🎁)`, "", "#ffcf3f");
 if(S.mini) line(SPR.mon[S.mini].n[0],`⭐ 중간 보스: 거대 ${ETYPES[S.mini].n}`, ETYPES[S.mini].trait?ETRAIT[ETYPES[S.mini].trait].weak.map(c=>CLS[c].ic).join(""):"", "#ffcf3f");
 if(S.boss) line(null, S.boss==="final"?"😈 최종 보스 + 호위 2":S.boss==="twin"?"👑👑 쌍둥이 보스":"👑 보스 웨이브", "", "#ff8a8a");
}
// 피해량 표: 전장을 가리지 않도록 아래 조작판(정산 퀴즈 칸)에 보여 줘요
let dmgTick=0;
function updateDmgView(dt){
 dmgTick-=dt; if(dmgTick>0) return; dmgTick=.25;
 const on = G && G.phase==="battle" && !G.over;
 const list = on ? G.allies.filter(u=>u.wDmg>0).sort((a,b)=>b.wDmg-a.wDmg).slice(0,5) : [];
 $("roundView").classList.toggle("hidden", on);
 $("dmgView").classList.toggle("hidden", !on);
 if(!on) return;
 if(!list.length){ $("dmgView").innerHTML='<div class="dt">📊 피해량 (이번 웨이브)</div><div class="mini">전투가 시작되면 여기에 표시돼요</div>'; return; }
 const top=list[0].wDmg, tot=G.allies.reduce((s,u)=>s+u.wDmg,0)||1;
 const tk=G.allies.filter(u=>u.cls==="shield"&&u.wTank>0).sort((a,b)=>b.wTank-a.wTank)[0], hl=G.allies.filter(u=>u.wHeal>0).sort((a,b)=>b.wHeal-a.wHeal)[0];
 const nm=u=>esc(u.branch?u.br.name:CLS[u.cls].t+"쌤");
 const role=(tk||hl)?`<div class="mini" style="text-align:left;margin-top:3px">${tk?`🛡 ${nm(tk)} 받아낸 피해 <b>${Math.round(tk.wTank).toLocaleString()}</b>`:""}${tk&&hl?" · ":""}${hl?`✚ ${nm(hl)} 치유 <b>${Math.round(hl.wHeal).toLocaleString()}</b>`:""}</div>`:"";
 $("dmgView").innerHTML='<div class="dt">📊 피해량 (이번 웨이브)</div>'+role+list.map(u=>`<div class="dr"><i style="width:${(u.wDmg/top*100).toFixed(1)}%;background:${CLS[u.cls].col}"></i><span>${CLS[u.cls].ic} ${esc(u.branch?u.br.name:CLS[u.cls].t+"쌤")} Lv${u.lv}</span><b>${Math.round(u.wDmg/tot*100)}%</b></div>`).join("");
}
function drawFx(t){
 for(const f of G.fx){ const k=f.t/f.t0, w=f.w||3;
  ctx.globalAlpha=Math.min(1,k*1.3);
  if(f.kind==="slash"){ ctx.strokeStyle=f.col; ctx.lineWidth=w; ctx.beginPath(); ctx.arc(f.x,f.y,f.r,-1.3+(1-k)*.6,1.1+(1-k)*.6); ctx.stroke(); ctx.strokeStyle="#ffffff"; ctx.lineWidth=Math.max(1,w/2.5); ctx.beginPath(); ctx.arc(f.x,f.y,f.r-w*.3,-1+(1-k)*.6,.8+(1-k)*.6); ctx.stroke(); }
  else if(f.kind==="ring"){ ctx.strokeStyle=f.col; ctx.lineWidth=w; ctx.beginPath(); ctx.arc(f.x,f.y,f.r*(1.1-k*.5),0,Math.PI*2); ctx.stroke(); }
  else if(f.kind==="blast"){ const r=f.r*(1.05-k*.55); const g=ctx.createRadialGradient(f.x,f.y,r*.1,f.x,f.y,r); g.addColorStop(0,"rgba(255,255,255,.9)"); g.addColorStop(.35,f.col); g.addColorStop(1,"rgba(0,0,0,0)"); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(f.x,f.y,r,0,Math.PI*2); ctx.fill(); ctx.strokeStyle=f.col; ctx.lineWidth=w; ctx.beginPath(); ctx.arc(f.x,f.y,r,0,Math.PI*2); ctx.stroke(); }
  else if(f.kind==="thrust"){ ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(f.a); const L=f.len*(1-k*.3); ctx.fillStyle=f.col; ctx.beginPath(); ctx.moveTo(0,-w/2); ctx.lineTo(L,0); ctx.lineTo(0,w/2); ctx.fill(); ctx.fillStyle="#fff"; ctx.beginPath(); ctx.moveTo(0,-w/5); ctx.lineTo(L*.95,0); ctx.lineTo(0,w/5); ctx.fill(); ctx.restore(); }
  else if(f.kind==="laser"){ ctx.strokeStyle=f.col; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(f.x,f.y); ctx.lineTo(f.x2,f.y2); ctx.stroke(); ctx.strokeStyle="#fff"; ctx.lineWidth=Math.max(1.5,w/3); ctx.stroke(); }
  else if(f.kind==="beam"){ ctx.strokeStyle=f.col; ctx.lineWidth=w; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(f.x,f.y); ctx.lineTo(f.x2,f.y2); ctx.stroke(); ctx.setLineDash([]); }
  else if(f.kind==="trail"){ ctx.strokeStyle=f.col; ctx.lineWidth=w*k; ctx.beginPath(); ctx.moveTo(f.x,f.y); ctx.lineTo(f.x2,f.y2); ctx.stroke(); }
  else if(f.kind==="bolt"){ ctx.strokeStyle=f.col; ctx.lineWidth=w; ctx.beginPath(); f.pts.forEach((p,i)=>{ const jx=i?rnd(-6,6):0, jy=i?rnd(-6,6):0; i?ctx.lineTo(p[0]+jx,p[1]+jy):ctx.moveTo(p[0],p[1]); }); ctx.stroke(); ctx.strokeStyle="#fff"; ctx.lineWidth=Math.max(1,w/3); ctx.stroke(); }
  else if(f.kind==="drop"){ ctx.strokeStyle=f.col; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(f.x-10*k,f.y-60*k); ctx.lineTo(f.x,f.y); ctx.stroke(); }
  else if(f.kind==="meteor"){ const yy=f.y-(k)*260, xx=f.x+k*160; const g=ctx.createRadialGradient(xx,yy,2,xx,yy,26); g.addColorStop(0,"#fff6c0"); g.addColorStop(.4,"#ff7a2a"); g.addColorStop(1,"rgba(255,80,0,0)"); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(xx,yy,26,0,Math.PI*2); ctx.fill(); ctx.strokeStyle="rgba(255,150,60,.6)"; ctx.lineWidth=10; ctx.beginPath(); ctx.moveTo(xx,yy); ctx.lineTo(xx+60,yy-90); ctx.stroke(); }
  else if(f.kind==="pillar"){ const g=ctx.createLinearGradient(f.x-18,0,f.x+18,0); g.addColorStop(0,"rgba(255,243,107,0)"); g.addColorStop(.5,f.col); g.addColorStop(1,"rgba(255,243,107,0)"); ctx.fillStyle=g; ctx.fillRect(f.x-18,TOP,36,f.y-TOP); }
  else if(f.kind==="dome"){ ctx.fillStyle=f.col||"rgba(127,243,255,1)"; ctx.globalAlpha=k*.14; ctx.fillRect(0,TOP,W,H-TOP); }
  else if(f.kind==="bite"){ ctx.fillStyle="#ff6b6b"; ctx.fillRect(f.x-3,f.y-3,6,6); }
  else if(f.kind==="wave"){ ctx.strokeStyle="#ffcf3f"; ctx.lineWidth=12; ctx.beginPath(); ctx.arc(BASE_X,H/2,(1-k)*1100,-1.5,1.5); ctx.stroke(); }
  else if(f.kind==="leak"){ ctx.fillStyle="rgba(255,40,40,.35)"; ctx.fillRect(0,0,W,H); }
  ctx.globalAlpha=1;
 }
 for(const p of G.parts){ ctx.globalAlpha=clamp(p.life/(p.max||.8),0,1); ctx.fillStyle=p.col; if(p.coin){ const wv=Math.abs(Math.sin(p.life*9))*p.sz; ctx.beginPath(); ctx.ellipse(p.x,p.y,wv+1,p.sz,0,0,Math.PI*2); ctx.fill(); } else ctx.fillRect(p.x-p.sz/2,p.y-p.sz/2,p.sz,p.sz); } ctx.globalAlpha=1;
}
function render(t){
 const {s,dpr}=view;
 ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,cv.width,cv.height);
 let sx=0, sy=0; if(G&&G.shake>0){ sx=rnd(-4,4)*G.shake*4; sy=rnd(-3,3)*G.shake*4; }
 ctx.setTransform(s*dpr,0,0,s*dpr,sx*s*dpr,sy*s*dpr);
 ctx.imageSmoothingEnabled=false;
 { const now=performance.now()/1000, dtb=Math.min(.05,now-(window._bgLast||now)); window._bgLast=now; drawBackground(t, dtb); }
 if(!G) return;
  if(drag.on && drag.moved && feat("merge")){
  // B. 집어 든 유닛과 합칠 수 있는 유닛 발밑 표시: 같은 직업 = 노랑, 다른 직업 = 초록 🧬
  for(const o of G.allies){ if(o===drag.u) continue; const same=o.cls===drag.u.cls, pul=.6+.4*Math.sin(t*6);
   ctx.strokeStyle=same?`rgba(255,207,63,${pul})`:`rgba(125,255,176,${pul})`; ctx.lineWidth=3; if(!same) ctx.setLineDash([5,3]);
   ctx.beginPath(); ctx.ellipse(o.x,o.y,26,9,0,0,Math.PI*2); ctx.stroke(); ctx.setLineDash([]);
   if(!same){ ctx.font="14px sans-serif"; ctx.textAlign="center"; ctx.fillText("🧬",o.x+24,o.y+4); } }
  const c=cellAt(drag.wx,drag.wy); if(c){ const o=cellUnit(c.c,c.r); ctx.fillStyle=o&&o!==drag.u?(o.cls===drag.u.cls?"rgba(255,207,63,.3)":"rgba(125,255,176,.35)"):"rgba(255,255,255,.12)"; ctx.fillRect(GX0+c.c*CW+3,GY0+c.r*RH+3,CW-6,RH-6); } }
 ctx.font="13px 'Do Hyeon', sans-serif"; ctx.textAlign="center"; ctx.fillStyle="#120c1d"; ctx.fillRect(2,TOP+2,52,16); ctx.fillStyle="#ff8a9a"; ctx.fillText(`🏫 ${G.baseHp}`, 28, TOP+15);
 for(const h of G.hazards){ const el=h.t0-h.t, live=el>=h.delay;
  if(!live){ const k=el/h.delay; ctx.strokeStyle="rgba(255,60,80,.9)"; ctx.lineWidth=2; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.ellipse(h.x,h.y,h.r,h.r*.45,0,0,Math.PI*2); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle="rgba(255,60,80,.18)"; ctx.beginPath(); ctx.ellipse(h.x,h.y,h.r*k,h.r*.45*k,0,0,Math.PI*2); ctx.fill(); ctx.font="16px sans-serif"; ctx.textAlign="center"; ctx.fillText("⚠",h.x,h.y-h.r*.45-4); }
  else if(h.kind==="acid"){ ctx.fillStyle=`rgba(123,210,46,${.35*Math.min(1,h.t)})`; ctx.beginPath(); ctx.ellipse(h.x,h.y,h.r,h.r*.45,0,0,Math.PI*2); ctx.fill(); for(let i=0;i<3;i++){ const a=t*3+i*2; ctx.fillStyle="#d8ffb0"; ctx.fillRect(h.x+Math.cos(a)*h.r*.6,h.y+Math.sin(a*1.3)*h.r*.25,3,3); } }
  else if(h.kind==="hole"){ for(let i=0;i<3;i++){ ctx.strokeStyle=`rgba(138,58,208,${.6-i*.15})`; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(h.x,h.y,h.r*(.3+i*.3+.1*Math.sin(t*6)),h.r*.45*(.3+i*.3),t*2,0,Math.PI*2); ctx.stroke(); } ctx.fillStyle="#0a0612"; ctx.beginPath(); ctx.ellipse(h.x,h.y,14,7,0,0,Math.PI*2); ctx.fill(); }
 }
 drawStudents(t);
 for(const c of G.clouds){ ctx.fillStyle=`rgba(125,255,106,${.2*Math.min(1,c.t)})`; ctx.beginPath(); ctx.arc(c.x,c.y,c.r,0,Math.PI*2); ctx.fill(); }
 const list=[...G.allies.filter(u=>!(drag.on&&drag.moved&&drag.u===u)).map(u=>({y:u.y,f:()=>drawUnit(u,t)})), ...G.enemies.map(e=>({y:e.y+(e.boss?40:0),f:()=>drawEnemy(e,t)}))];
 list.sort((a,b)=>a.y-b.y).forEach(d=>d.f());
 for(const p of G.projs){
  const sz=p.size||1;
  if(p.kind==="arrow"){ ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.a||0); const L=14+(p.tier||0)*4; ctx.fillStyle="#f2f2f7"; ctx.fillRect(-L,-1,L+2,2+((p.tier||0)>=2?1:0)); ctx.fillStyle=p.col; ctx.fillRect(2,-2-(p.tier||0)*.5,5+(p.tier||0),4+(p.tier||0)); ctx.restore(); }
  else if(p.kind==="orb"||p.kind==="holy"){ const r=(5+(p.tier||0)*1.5)*sz; const g=ctx.createRadialGradient(p.x,p.y,1,p.x,p.y,r*1.8); g.addColorStop(0,"#ffffff"); g.addColorStop(.4,p.kind==="holy"?"#fff36b":p.col); g.addColorStop(1,"rgba(0,0,0,0)"); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(p.x,p.y,r*1.8,0,Math.PI*2); ctx.fill(); }
  else { ctx.fillStyle="#c890ff"; ctx.fillRect(p.x-3,p.y-3,6,6); }
 }
 drawFx(t);
 for(const tx of G.texts){ ctx.globalAlpha=Math.min(1,tx.t*2); ctx.font=`bold ${tx.sz||15}px ${tx.skill?"'Do Hyeon', sans-serif":"'DotGothic16', monospace"}`; ctx.textAlign="center"; ctx.fillStyle="#120c1d"; ctx.fillText(tx.txt,tx.x+1.5,tx.y+1.5); ctx.fillStyle=tx.col; ctx.fillText(tx.txt,tx.x,tx.y); ctx.globalAlpha=1; }
 const bl=G.enemies.filter(e=>e.boss||e.mini).slice(0,3);
 bl.forEach((b,i)=>{ const bw=340, bx=W/2-bw/2+80, by=H-20-i*32; ctx.fillStyle="#120c1d"; ctx.fillRect(bx-2,by-2,bw+4,14); ctx.fillStyle=b.final?"#ff2a6a":b.mini?"#ffb347":"#ff4b5c"; ctx.fillRect(bx,by,bw*clamp(b.hp/b.maxHp,0,1),10);
  ctx.font="13px 'Do Hyeon', sans-serif"; ctx.fillStyle="#fff"; ctx.textAlign="center"; const nm=b.mini?`⭐ 중간 보스 · 거대 ${ETYPES[b.t].n}`:b.title.startsWith("호위")?`🛡 ${b.title}`:`${b.final?"😈":"👑"} ‘${b.name}’ ${b.title}`; ctx.fillStyle="#120c1d"; ctx.fillText(nm,bx+bw/2+1,by-3); ctx.fillStyle="#fff"; ctx.fillText(nm,bx+bw/2,by-4); });
 drawPreview();
 if(G.kc>=5 && G.phase==="battle"){ const sc=1+G.kcPop*1.6; ctx.save(); ctx.translate(W/2,TOP+40); ctx.scale(sc,sc); ctx.font="26px 'Do Hyeon', sans-serif"; ctx.textAlign="center"; ctx.fillStyle="#120c1d"; ctx.fillText(`🔥 ${G.kc} COMBO`,2,2); ctx.fillStyle=G.kc>=50?"#ff6ad8":G.kc>=25?"#ffb347":"#ffe58a"; ctx.fillText(`🔥 ${G.kc} COMBO`,0,0); ctx.restore(); }
 if(G.say){ ctx.font="15px 'Do Hyeon', sans-serif"; const tw=ctx.measureText(G.say.txt).width+16; ctx.fillStyle="#fff"; ctx.fillRect(64,TOP+6,tw,24); ctx.strokeStyle="#120c1d"; ctx.lineWidth=2; ctx.strokeRect(64,TOP+6,tw,24); ctx.fillStyle="#120c1d"; ctx.textAlign="left"; ctx.fillText(G.say.txt,72,TOP+23); }
 if(drag.on && drag.moved && drag.u){ const u=drag.u; const img=unitSet(u.cls,u.branch,u.tier).idle[0]; ctx.globalAlpha=.85; ctx.drawImage(img,drag.wx-img.width/2,drag.wy-img.height+14,img.width,img.height); ctx.globalAlpha=1;
  // A. 겹칠 칸 위에 합체 결과 말풍선
  const c=cellAt(drag.wx,drag.wy), o=c&&cellUnit(c.c,c.r);
  if(o && o!==u && feat("merge")){ const P=mergePreview(u,o); ctx.font="15px 'Do Hyeon', sans-serif"; const tw=ctx.measureText(P.txt).width+18, bx=clamp(o.x-tw/2,4,W-tw-4), by=o.y-112;
   ctx.fillStyle="rgba(18,12,29,.95)"; ctx.fillRect(bx,by,tw,26); ctx.strokeStyle=P.col; ctx.lineWidth=2; ctx.strokeRect(bx,by,tw,26);
   ctx.fillStyle="rgba(18,12,29,.95)"; ctx.beginPath(); ctx.moveTo(o.x-6,by+26); ctx.lineTo(o.x,by+33); ctx.lineTo(o.x+6,by+26); ctx.fill();
   ctx.fillStyle=P.col; ctx.textAlign="center"; ctx.fillText(P.txt,bx+tw/2,by+18); }
  else if(!c){ ctx.font="13px 'Do Hyeon', sans-serif"; ctx.fillStyle="#efe9ff"; ctx.textAlign="center"; ctx.fillText("배치 칸 위에 놓아 주세요",drag.wx,drag.wy+24); } }
 if(G.phase==="prep" && !G.over){ ctx.font="13px 'Do Hyeon', sans-serif"; ctx.textAlign="left"; ctx.fillStyle="rgba(239,233,255,.6)"; ctx.fillText("준비 시간 · 빈칸에 끌면 자리 이동, 다른 유닛 위에 겹치면 합체! (다른 직업끼리 겹치면 🧬 융합)", GX0, H-6); }
 if(G.flashT>0){ ctx.fillStyle=`rgba(255,255,255,${G.flashT*.8})`; ctx.fillRect(0,0,W,H); }
}

// ================= 입력 (끌어서 배치·합체) =================
const drag={on:false,u:null,sx:0,sy:0,wx:0,wy:0,moved:false};
function toWorld(ev){ const r=cv.getBoundingClientRect(); return {x:(ev.clientX-r.left)/r.width*W, y:(ev.clientY-r.top)/r.height*H}; }
function cellAt(x,y){ const c=Math.floor((x-GX0)/CW), r=Math.floor((y-GY0)/RH); return (c>=0&&c<4&&r>=0&&r<4)?{c,r}:null; }
function unitAt(x,y){ let best=null; for(const u of G.allies){ if(Math.abs(x-u.x)<=32 && y<=u.y+8 && y>=u.y-78){ if(!best||Math.abs(x-u.x)<Math.abs(x-best.x)) best=u; } } return best; }
cv.addEventListener("pointerdown",ev=>{
 if(!G) return; audioInit(); const p=toWorld(ev);
 if(PV_RECT && p.x>=PV_RECT.x && p.x<=PV_RECT.x+PV_RECT.w && p.y>=PV_RECT.y && p.y<=PV_RECT.y+PV_RECT.h){ PV_FOLD=PV_FOLD?0:1; store.set("slot-pv-fold",PV_FOLD); SFX.tick&&SFX.tick(); return; }
 const u=unitAt(p.x,p.y);
 if(!u){ closeTip(); return; }
 Object.assign(drag,{on:true,u,sx:p.x,sy:p.y,wx:p.x,wy:p.y,moved:false});
 try{ cv.setPointerCapture(ev.pointerId); }catch(e){}
});
cv.addEventListener("pointermove",ev=>{
 if(!G) return; const p=toWorld(ev);
 if(drag.on){ drag.wx=p.x; drag.wy=p.y; if(!drag.moved && Math.hypot(p.x-drag.sx,p.y-drag.sy)>8 && G.phase==="prep"){ drag.moved=true; closeTip(); } return; }
 if(ev.pointerType==="mouse"){ const u=unitAt(p.x,p.y); if(u) showTip(u,ev.clientX,ev.clientY); else closeTip(); }
});
cv.addEventListener("pointerup",ev=>{
 if(!drag.on) return; const p=toWorld(ev); const u=drag.u; drag.on=false;
 if(!drag.moved){ showTip(u,ev.clientX,ev.clientY,true); return; }
 drag.moved=false;
 if(G.phase!=="prep") return;
 const c=cellAt(p.x,p.y); if(!c) return;
 const other=cellUnit(c.c,c.r);
 if(other===u) return;
 if(other && feat("merge")){ mergeUnits(u,other); return; }   // C. 겹치면 언제든 합체 (빈칸에 놓으면 자리 이동)
 if(other){ const oc=u.col, orr=u.row; setCell(u,c.c,c.r,true); setCell(other,oc,orr,true); toast("🔒 합체는 웨이브 2부터 열려요. 지금은 자리만 바꿨어요"); SFX.tick(); return; }
 else setCell(u,c.c,c.r,true);
 SFX.tick();
});
cv.addEventListener("pointercancel",()=>{ drag.on=false; drag.moved=false; });
cv.addEventListener("pointerleave",ev=>{ if(ev.pointerType==="mouse" && !drag.on) closeTip(); });
let tipFor=null;
function showTip(u,cx,cy,toggle){
 if(toggle && tipFor===u){ closeTip(); return; }
 tipFor=u; const C=CLS[u.cls], tip=$("tip");
 const counts={}; for(const e of u.eng) counts[e.c]=(counts[e.c]||0)+(e.p);
 const engTxt=Object.keys(counts).map(k=>`${CLS[k].ic}${ENG_SHORT[k]}×${+counts[k].toFixed(1)}`).join(" ")||"없음";
 const tr=TRAITS.find(x=>x.id===u.trait), aw=awakeOf(u.lv);
 const sk=SKILLS[u.cls].map(s=>`<span style="color:${u.lv>=s.lv?"#ffe58a":"#7d6aa3"}">Lv${s.lv} ${s.n}</span>`).join(" · ");
 tip.innerHTML=`<h4>${C.ic} ${u.branch?u.br.name:C.name} · ${C.t}쌤</h4>
 <div style="color:var(--dim)">${u.lv>=MAX_LV?"<b style='color:#ffcf3f'>Lv.${MAX_LV} MAX</b>":"Lv."+u.lv}${aw?` · <b style="color:#ffcf3f">${AWAKE[aw]}</b>`:""} · ${C.role}</div>
 <div class="st"><span>❤️ 체력 ${Math.ceil(u.hp)}/${Math.ceil(u.maxHp)}</span><span>⚔️ 공격력 ${u.atk.toFixed(1)}</span><span>⏱ 공속 ${u.as.toFixed(2)}/초</span><span>📏 사거리 ${Math.round(u.rng)}</span>
 ${u.dr?`<span>🛡 피해 감소 ${Math.round(u.dr*100)}%</span>`:""}${u.extra?`<span>➕ 추가 타격 ${u.extra}</span>`:""}${u.slow?`<span>🐌 둔화 ${Math.round(u.slow*100)}%</span>`:""}${u.stun?`<span>✦ 기절 ${Math.round(u.stun*100)}%</span>`:""}${u.cls==="spear"||u.pierce?`<span>🔱 관통 ${u.pierce}</span>`:""}${u.steal?`<span>🩸 흡혈 ${Math.round(u.steal*100)}%</span>`:""}</div>
 <div>🎲 특성: <b>${tr.n}</b> (${tr.d})</div>
 <div class="eg">🧬 각인: ${engTxt}</div>
 <div class="eg">✨ 스킬: ${sk}</div>
 <div class="eg">🧭 조합: ${(()=>{ const subs=subsOf(u.branch)||[]; const path=[u.cls,...subs].map(k=>`${CLS[k].ic}${CLS[k].name.replace("과학 ","")}`).join(" + "); return u.branch?`${path} → <b style="color:${u.br.triple?"#ffcf3f":u.br.hybrid?"#7dffb0":"#efe9ff"}">${u.br.triple?"🌈 전설 ":u.br.hybrid?"🧬 융합 ":"전직 "}${u.br.name}</b>`:`${path} (기본 직업)`; })()}</div>
 <div class="eg">🔗 시너지: ${(()=>{ const n=G.allies.filter(a=>a.cls===u.cls).length, lv=(SYNLV||{})[u.cls]||0, nx=synNext(u.cls); return `${CLS[u.cls].ic} ${n}명 ${lv?"★".repeat(lv)+" "+SYN[u.cls][lv]:nx?`· ${nx}명 더 모으면 ★`:""}`; })()}</div>
 ${u.branch?`<div class="eg">${u.br.ic} ${u.br.desc}</div>`:`<div style="color:var(--dim)">Lv.10이 되면 전직해요 (다른 직업을 합체하면 융합 직업도 나와요)</div>`}`;
 tip.style.display="block";
 const r=tip.getBoundingClientRect(); let x=cx+14, y=cy-r.height-10; if(x+r.width>innerWidth-4) x=cx-r.width-14; if(y<4) y=cy+14; if(y+r.height>innerHeight-4) y=innerHeight-r.height-4;
 tip.style.left=Math.max(4,x)+"px"; tip.style.top=y+"px";
}
function closeTip(){ $("tip").style.display="none"; tipFor=null; }
