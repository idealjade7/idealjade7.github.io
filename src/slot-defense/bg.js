// ================= 인게임 배경: 5웨이브마다 장소가 바뀌는 원정 =================
// 1~5 과학실 성 안뜰 · 6~10 유리 온실 · 11~15 지하 광물 동굴 · 16~19 천문대 옥상 · 20 대마왕 차원
const THEMES = {
 court:{n:"🏰 과학실 성 안뜰",  floorA:"#2a2433", floorB:"#2f2838", mat:["#2b2a48","#30335a"], matLine:["#44407a","#5a64b8"], lane:"rgba(255,170,90,.06)", mote:"255,200,140"},
 green:{n:"🌿 유리 온실",      floorA:"#1f2a26", floorB:"#22302a", mat:["#24332e","#284038"], matLine:["#3d6b56","#5aa880"], lane:"rgba(120,255,170,.06)", mote:"170,255,140"},
 cave: {n:"⛰️ 지하 광물 동굴",  floorA:"#221d26", floorB:"#28212b", mat:["#2a2436","#30293f"], matLine:["#4a3f6a","#7a68b8"], lane:"rgba(255,120,60,.06)", mote:"255,150,90"},
 astro:{n:"🔭 천문대 옥상",     floorA:"#1b1f2e", floorB:"#1f2436", mat:["#232a44","#283252"], matLine:["#3e4c88","#5a78d0"], lane:"rgba(140,170,255,.07)", mote:"200,220,255"},
 rift: {n:"🌑 대마왕 차원",     floorA:"#1e1218", floorB:"#24141c", mat:["#2c1a26","#34202e"], matLine:["#6a2a44","#b0405c"], lane:"rgba(255,60,80,.07)", mote:"255,90,90"},
};
function themeOf(w){ if(!w) return "court"; const k=((w-1)%20)+1; return k<=5?"court":k<=10?"green":k<=15?"cave":k<=19?"astro":"rift"; }
const BGS={};
function buildBG(theme){
 theme=theme||"court"; const T=THEMES[theme];
 const S=2, c=document.createElement("canvas"); c.width=W*S; c.height=H*S; const x=c.getContext("2d"); x.scale(S,S); x.imageSmoothingEnabled=false;
 const R=(a,b,w,h,col)=>{ x.fillStyle=col; x.fillRect(a,b,w,h); };
 const rr=srand(7+theme.length*13);
 // ── 바닥 ──
 for(let ty=TOP;ty<H;ty+=32) for(let tx=0;tx<W;tx+=32){ const v=rr();
  if(theme==="court"){ R(tx,ty,32,32,((tx+ty)/32)%2?T.floorA:T.floorB); R(tx+1,ty+1,15,15,"rgba(255,255,255,.025)"); R(tx+16,ty+16,15,15,"rgba(0,0,0,.08)"); R(tx,ty,32,1,"rgba(0,0,0,.25)"); R(tx,ty,1,32,"rgba(0,0,0,.25)"); if(v<.15) R(tx+8+rr()*14,ty+10+rr()*10,4,3,"rgba(120,200,90,.18)"); }
  else if(theme==="green"){ R(tx,ty,32,32,v<.5?T.floorA:T.floorB); if(v<.35){ R(tx+rr()*26,ty+rr()*26,2,5,"rgba(120,220,120,.22)"); R(tx+rr()*26,ty+rr()*26,2,4,"rgba(120,220,120,.18)"); } if(v>.85) R(tx+10,ty+12,10,6,"rgba(90,60,40,.35)"); }
  else if(theme==="cave"){ R(tx,ty,32,32,v<.5?T.floorA:T.floorB); if(v<.18){ x.strokeStyle="rgba(255,110,40,.25)"; x.lineWidth=1; x.beginPath(); x.moveTo(tx+4,ty+6); x.lineTo(tx+14,ty+16); x.lineTo(tx+10,ty+28); x.stroke(); } if(v>.9) R(tx+12,ty+14,6,5,"rgba(140,110,200,.3)"); }
  else if(theme==="astro"){ R(tx,ty,32,32,((tx+ty)/32)%2?T.floorA:T.floorB); R(tx,ty,32,1,"rgba(160,180,255,.08)"); R(tx,ty,1,32,"rgba(0,0,0,.3)"); for(const [a,b] of [[3,3],[27,3],[3,27],[27,27]]) R(tx+a,ty+b,2,2,"rgba(170,190,230,.18)"); }
  else { R(tx,ty,32,32,v<.5?T.floorA:T.floorB); if(v<.2){ x.strokeStyle="rgba(255,40,70,.3)"; x.lineWidth=1.5; x.beginPath(); x.moveTo(tx,ty+rr()*32); x.lineTo(tx+16,ty+rr()*32); x.lineTo(tx+32,ty+rr()*32); x.stroke(); } }
 }
 // 적이 오는 4개 레인
 for(let r=0;r<4;r++){ const y=rowY(r)-26;
  R(GX0+4*CW+6, y-38, W, 76, T.lane); R(GX0+4*CW+6, y+37, W, 2, "rgba(255,207,63,.08)");
  x.fillStyle="rgba(255,255,255,.05)"; for(let xx=GX0+4*CW+40;xx<W-60;xx+=90){ x.beginPath(); x.moveTo(xx,y); x.lineTo(xx+14,y-9); x.lineTo(xx+14,y+9); x.fill(); } }
 // 장소별 바닥 소품
 if(theme==="court"){ for(const [px,py] of [[600,170],[820,330],[700,430]]){ R(px,py,26,20,"#5a3c22"); R(px,py,26,3,"#7a5432"); R(px+12,py,2,20,"#3a2414"); } }
 if(theme==="green"){ for(const [px,py,cl] of [[580,150,"#4fd08a"],[760,260,"#ff8ad0"],[660,400,"#ffe066"],[900,350,"#7fd4ff"]]){ R(px+4,py,3,12,"#3a6b3a"); x.fillStyle=cl; x.globalAlpha=.55; x.beginPath(); x.arc(px+5,py-2,5,0,7); x.fill(); x.globalAlpha=1; } }
 if(theme==="cave"){ for(const [px,py,cl] of [[610,180,"#7fe8ff"],[840,300,"#c88aff"],[700,420,"#7fe8ff"],[930,150,"#ff9ad0"]]){ x.fillStyle=cl; x.globalAlpha=.6; x.beginPath(); x.moveTo(px,py); x.lineTo(px+6,py-18); x.lineTo(px+12,py); x.fill(); x.beginPath(); x.moveTo(px+8,py); x.lineTo(px+13,py-11); x.lineTo(px+17,py); x.fill(); x.globalAlpha=1; } }
 if(theme==="astro"){ x.strokeStyle="rgba(150,180,255,.12)"; x.lineWidth=2; x.beginPath(); x.arc(760,300,120,0,7); x.stroke(); x.beginPath(); x.arc(760,300,70,0,7); x.stroke(); }
 if(theme==="rift"){ for(const [px,py] of [[620,200],[800,360],[900,160]]){ const g=x.createRadialGradient(px,py,2,px,py,40); g.addColorStop(0,"rgba(255,60,80,.35)"); g.addColorStop(1,"rgba(255,60,80,0)"); x.fillStyle=g; x.fillRect(px-40,py-40,80,80); } }
 // 아군 배치 칸
 for(let r=0;r<4;r++) for(let cc=0;cc<4;cc++){ const X=GX0+cc*CW, Y=GY0+r*RH;
  R(X+3,Y+3,CW-6,RH-6,cc===3?T.mat[1]:T.mat[0]); R(X+3,Y+3,CW-6,2,"rgba(255,255,255,.06)");
  x.strokeStyle=cc===3?T.matLine[1]:T.matLine[0]; x.lineWidth=2; x.strokeRect(X+4,Y+4,CW-8,RH-8);
  R(X+CW/2-1,Y+RH-14,2,6,"rgba(255,255,255,.08)"); R(X+CW/2-3,Y+RH-12,6,2,"rgba(255,255,255,.08)"); }
 for(let y=TOP;y<H;y+=12){ R(GX0+4*CW+2,y,4,6,"#ffcf3f"); R(GX0+4*CW+2,y+6,4,6,"#1a1426"); }
 // ── 위쪽 벽/하늘 ──
 if(theme==="court"){
  let g=x.createLinearGradient(0,0,0,TOP); g.addColorStop(0,"#3a1f4a"); g.addColorStop(.6,"#a8505a"); g.addColorStop(1,"#f09a5a"); x.fillStyle=g; x.fillRect(0,0,W,TOP);
  x.fillStyle="#ffd38a"; x.beginPath(); x.arc(640,TOP-6,16,0,7); x.fill();
  R(0,TOP-20,W,20,"#3a2c3e"); for(let xx=0;xx<W;xx+=26) R(xx,TOP-28,14,8,"#3a2c3e"); for(let xx=0;xx<W;xx+=52) R(xx+20,TOP-18,2,18,"rgba(0,0,0,.25)");
  R(0,TOP-2,W,2,"#120c1d");
  for(const tx of [160,420,860]){ R(tx,TOP-26,4,16,"#5a3c22"); }
  R(520,TOP-52,4,32,"#4a3a50"); R(524,TOP-50,16,10,"#d0182c"); R(540,TOP-50,16,10,"#fff"); R(524,TOP-40,16,10,"#fff"); R(540,TOP-40,16,10,"#d0182c");
 } else if(theme==="green"){
  let g=x.createLinearGradient(0,0,0,TOP); g.addColorStop(0,"#1d4a3e"); g.addColorStop(1,"#3f8a64"); x.fillStyle=g; x.fillRect(0,0,W,TOP);
  for(let xx=0;xx<W;xx+=60){ R(xx,0,3,TOP,"#cfe8f5"); x.fillStyle="rgba(255,255,255,.07)"; x.beginPath(); x.moveTo(xx+6,0); x.lineTo(xx+26,0); x.lineTo(xx+12,TOP); x.lineTo(xx+6,TOP); x.fill(); }
  R(0,TOP/2,W,2,"#cfe8f5"); R(0,TOP-3,W,3,"#2a4a3a");
  for(let xx=20;xx<W;xx+=110){ x.strokeStyle="#3fa860"; x.lineWidth=3; x.beginPath(); x.moveTo(xx,0); x.quadraticCurveTo(xx+20,TOP*.6,xx+6,TOP+30); x.stroke(); R(xx+10,TOP*.4,8,5,"#58c878"); R(xx+2,TOP+10,8,5,"#58c878"); }
 } else if(theme==="cave"){
  R(0,0,W,TOP,"#1a1420"); for(let xx=0;xx<W;xx+=24){ const h=10+rr()*26; x.fillStyle="#2a2030"; x.beginPath(); x.moveTo(xx,0); x.lineTo(xx+12,h+TOP*.4); x.lineTo(xx+24,0); x.fill(); }
  for(const [cx2,cl] of [[120,"#7fe8ff"],[350,"#c88aff"],[600,"#7fe8ff"],[880,"#ff9ad0"]]){ x.fillStyle=cl; x.beginPath(); x.moveTo(cx2,TOP-30); x.lineTo(cx2+8,TOP-4); x.lineTo(cx2-8,TOP-4); x.fill(); }
  R(0,TOP-3,W,3,"#120c1d");
 } else if(theme==="astro"){
  let g=x.createLinearGradient(0,0,0,TOP); g.addColorStop(0,"#050818"); g.addColorStop(1,"#172350"); x.fillStyle=g; x.fillRect(0,0,W,TOP);
  x.fillStyle="rgba(200,190,255,.12)"; x.beginPath(); x.ellipse(W/2,TOP*.4,W*.6,10,-.03,0,7); x.fill();
  for(let i=0;i<90;i++) R(rr()*W,rr()*TOP,rr()<.2?2:1,rr()<.2?2:1,"#ffffff");
  x.fillStyle="#2a3150"; x.beginPath(); x.arc(860,TOP,34,Math.PI,0); x.fill(); R(850,TOP-34,20,18,"#0a0f24"); R(868,TOP-50,30,6,"#3a4470");
  R(0,TOP-3,W,3,"#3a4470");
 } else {
  let g=x.createLinearGradient(0,0,0,TOP); g.addColorStop(0,"#12040a"); g.addColorStop(1,"#4a0e1e"); x.fillStyle=g; x.fillRect(0,0,W,TOP);
  const mg=x.createRadialGradient(780,26,4,780,26,40); mg.addColorStop(0,"rgba(255,80,80,.9)"); mg.addColorStop(.4,"rgba(200,20,40,.6)"); mg.addColorStop(1,"rgba(120,0,20,0)"); x.fillStyle=mg; x.fillRect(740,0,80,TOP);
  x.strokeStyle="rgba(255,60,80,.5)"; x.lineWidth=2; for(const sx of [150,420,610]){ x.beginPath(); x.moveTo(sx,0); x.lineTo(sx+10,18); x.lineTo(sx-6,32); x.lineTo(sx+8,TOP); x.stroke(); }
  R(0,TOP-3,W,3,"#2a0a14");
 }
 // ── 왼쪽: 지켜야 할 기지(장소마다 다른 문) ──
 const baseCol={court:"#3a2c3e",green:"#2a3a30",cave:"#2a2230",astro:"#262c44",rift:"#2a1820"}[theme];
 R(0,TOP,BASE_X+16,H-TOP,baseCol); for(let y=TOP;y<H;y+=22){ R(0,y,BASE_X+16,2,"rgba(255,255,255,.06)"); for(let xx=(y/22)%2?0:14;xx<BASE_X+16;xx+=28) R(xx,y,2,22,"rgba(255,255,255,.06)"); }
 const doorCol={court:"#6a4422",green:"#5a7a4a",cave:"#5a3c22",astro:"#4a5070",rift:"#4a2030"}[theme];
 R(4,TOP+40,46,120,doorCol); R(8,TOP+44,38,112,"rgba(255,255,255,.08)"); R(12,TOP+52,30,26,theme==="rift"?"#ff6a7a":"#bfe0f0"); R(38,TOP+100,4,8,"#ffcf3f");
 const label={court:"과학실",green:"온실",cave:"광산",astro:"천문대",rift:"방어선"}[theme];
 R(0,TOP+16,BASE_X+14,20,"#f2f2f7"); R(0,TOP+16,BASE_X+14,4,"#2f5fae"); x.font="11px 'Do Hyeon', sans-serif"; x.textAlign="center"; x.fillStyle="#1a1426"; x.fillText(label,(BASE_X+14)/2,TOP+33);
 R(BASE_X+14,TOP,4,H-TOP,"#120c1d"); for(let y=TOP;y<H;y+=10){ R(BASE_X+10,y,4,5,"#ffcf3f"); R(BASE_X+10,y+5,4,5,"#1a1426"); }
 return c;
}
// 장소마다 움직이는 효과 (위쪽과 가장자리 위주)
function drawThemeFx(theme, t){
 if(theme==="court"){ for(const tx of [160,420,860]){ const f=Math.sin(t*12+tx)*1.5; ctx.fillStyle="#ffb347"; ctx.beginPath(); ctx.ellipse(tx+2,TOP-30+f*.3,4,7+f,0,0,7); ctx.fill(); ctx.fillStyle="#fff3a0"; ctx.beginPath(); ctx.ellipse(tx+2,TOP-28,2,3,0,0,7); ctx.fill();
   const g=ctx.createRadialGradient(tx+2,TOP-28,1,tx+2,TOP-28,40); g.addColorStop(0,"rgba(255,180,90,.25)"); g.addColorStop(1,"rgba(255,180,90,0)"); ctx.fillStyle=g; ctx.fillRect(tx-38,TOP-68,80,80); } }
 if(theme==="green"){ for(let i=0;i<14;i++){ const xx=(i*73+t*14*(1+i%3))%W, yy=TOP+30+((i*97)%(H-TOP-60))+Math.sin(t*2+i)*10; ctx.fillStyle=`rgba(220,255,120,${.35+.35*Math.sin(t*4+i)})`; ctx.fillRect(xx,yy,2,2); } }
 if(theme==="cave"){ for(const [cx2,cl] of [[120,"127,232,255"],[350,"200,138,255"],[600,"127,232,255"],[880,"255,154,208"]]){ const g=ctx.createRadialGradient(cx2,TOP-12,1,cx2,TOP-12,36); g.addColorStop(0,`rgba(${cl},${.25+.15*Math.sin(t*2+cx2)})`); g.addColorStop(1,`rgba(${cl},0)`); ctx.fillStyle=g; ctx.fillRect(cx2-36,TOP-48,72,72); }
  for(let i=0;i<8;i++){ const xx=(i*131)%W, yy=TOP+((t*30+i*60)%(H-TOP)); ctx.fillStyle="rgba(200,180,160,.18)"; ctx.fillRect(xx,yy,1,2); } }
 if(theme==="astro"){ for(let i=0;i<12;i++){ const xx=(i*89)%W, yy=(i*17)%TOP; ctx.fillStyle=`rgba(255,255,255,${.3+.6*Math.abs(Math.sin(t*2+i))})`; ctx.fillRect(xx,yy,2,2); }
  const m=(t*.35)%6; if(m<.6){ ctx.strokeStyle=`rgba(255,255,255,${1-m/.6})`; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(700-m*500,4+m*40); ctx.lineTo(730-m*500,-6+m*40); ctx.stroke(); } }
 if(theme==="rift"){ for(let i=0;i<18;i++){ const xx=(i*57+t*20)%W, yy=H-((t*40+i*37)%(H-TOP)); ctx.fillStyle=`rgba(255,${80+i*5},60,${.4+.3*Math.sin(t*3+i)})`; ctx.fillRect(xx,yy,2,3); } }
}
function drawPortal(t){
 // 오른쪽 끝: 오개념 몬스터가 나오는 균열 (대마왕 차원은 붉게)
 const px=W-8, red=G && themeOf(G.wave)==="rift";
 for(let r=0;r<4;r++){ const y=rowY(r)-26;
  const g=ctx.createRadialGradient(px,y,2,px,y,48); g.addColorStop(0,red?"rgba(255,90,90,.6)":"rgba(255,106,216,.55)"); g.addColorStop(.5,red?"rgba(190,20,50,.3)":"rgba(138,58,208,.28)"); g.addColorStop(1,"rgba(60,20,90,0)");
  ctx.fillStyle=g; ctx.fillRect(px-48,y-48,56,96);
  ctx.strokeStyle=red?`rgba(255,120,120,${.5+.3*Math.sin(t*4+r)})`:`rgba(255,140,230,${.5+.3*Math.sin(t*4+r)})`; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(px,y,10+2*Math.sin(t*3+r),30,0,0,Math.PI*2); ctx.stroke();
  for(let i=0;i<4;i++){ const a=t*2+i*1.6+r; ctx.fillStyle=red?"#ffb0b0":"#ffb0f0"; ctx.fillRect(px-6+Math.cos(a)*14-1, y+Math.sin(a)*26-1, 3, 3); } }
}
let MOTES=null;
function drawMotes(t, theme){
 if(!MOTES){ MOTES=[]; for(let i=0;i<26;i++) MOTES.push({x:Math.random()*W, y:TOP+Math.random()*(H-TOP), s:6+Math.random()*12, p:Math.random()*6}); }
 const col=(THEMES[theme]||THEMES.court).mote;
 for(const m of MOTES){ const xx=(m.x - t*m.s + W*10)%W, yy=m.y+Math.sin(t+m.p)*6; ctx.fillStyle=`rgba(${col},${.12+.1*Math.sin(t*2+m.p)})`; ctx.fillRect(xx,yy,2,2); }
}
// 배경 그리기: 장소가 바뀌면 1.2초 동안 부드럽게 넘어가고, 보스가 살아 있으면 어두워지며 번개가 쳐요
let BG_CUR=null, BG_PREV=null, BG_FADE=0, BOLT=null;
function drawBackground(t, dt){
 const th=themeOf(G?G.wave:1);
 if(!BGS[th]) BGS[th]=buildBG(th);
 if(BG_CUR!==th){ BG_PREV=BG_CUR; BG_CUR=th; BG_FADE=BG_PREV?1.2:0;
  if(BG_PREV && G && !G.sim){ banner(`📍 ${THEMES[th].n}에 도착!`); } }
 ctx.drawImage(BGS[th],0,0,W,H);
 if(BG_FADE>0 && BG_PREV){ ctx.globalAlpha=Math.min(1,BG_FADE/1.2); ctx.drawImage(BGS[BG_PREV],0,0,W,H); ctx.globalAlpha=1; BG_FADE-=dt; }
 drawThemeFx(th,t); drawMotes(t,th); drawPortal(t);
 const boss=G && G.phase==="battle" && G.enemies.some(e=>e.boss&&!e.dead);
 if(boss){ ctx.fillStyle="rgba(10,0,20,.28)"; ctx.fillRect(0,0,W,H);
  if(!BOLT && Math.random()<dt*.35){ const bx=80+Math.random()*(W-160); BOLT={t:.35, pts:[[bx,0],[bx+rnd(-20,20),TOP*.5],[bx+rnd(-30,30),TOP],[bx+rnd(-30,30),TOP+50]]}; }
  if(BOLT){ BOLT.t-=dt; ctx.fillStyle=`rgba(255,255,255,${Math.max(0,BOLT.t)*.35})`; ctx.fillRect(0,0,W,H);
   ctx.strokeStyle=`rgba(230,220,255,${Math.max(0,BOLT.t*2.5)})`; ctx.lineWidth=3; ctx.beginPath(); BOLT.pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.stroke(); if(BOLT.t<=0) BOLT=null; } }
}
