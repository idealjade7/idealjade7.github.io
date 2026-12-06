// ================= 로비 배경: 밤의 과학실 성 · 포탈에서 몰려오는 오개념 몬스터 · 행진하는 선생님 기사단 =================
const LobbyBG = (()=>{
 let cv=null, cx=null, W2=0, H2=0, stars=[], dust=[], marchers=[], mons=[], frames=null, run=false, t0=0, sparks=[];
 function init(){
  cv=document.getElementById("lobbyBg"); if(!cv) return false; cx=cv.getContext("2d");
  const dpr=Math.min(2,window.devicePixelRatio||1); W2=innerWidth; H2=innerHeight; cv.width=W2*dpr; cv.height=H2*dpr; cv.style.width=W2+"px"; cv.style.height=H2+"px"; cx.setTransform(dpr,0,0,dpr,0,0); cx.imageSmoothingEnabled=false;
  stars=Array.from({length:Math.round(W2*H2/5000)},()=>({x:Math.random()*W2,y:Math.random()*H2*.62,r:Math.random()*1.6+.3,p:Math.random()*6.28,s:.6+Math.random()*2}));
  dust=Array.from({length:40},()=>({x:Math.random()*W2,y:Math.random()*H2,v:8+Math.random()*18,a:Math.random()*6.28}));
  if(!frames){ frames={}; for(const k of CLS_IDS){ frames[k]=[0,1,2,3].map(f=>unitPix(k,2,brCol(k,null,2),f,{},null).canvas(2)); } }
  return true;
 }
 const ground = () => H2*.80;
 function spawnMarcher(){ const k=pick(CLS_IDS); marchers.push({k, x:-60, sp:38+Math.random()*16, f:Math.random()*4, lane:Math.random()}); }
 function spawnMon(){ const ks=Object.keys(SPR.mon).filter(k=>k!=="gold"); const k=pick(ks); mons.push({k, x:W2*.86, sp:22+Math.random()*14, a:Math.random()*6, lane:Math.random(), hp:3}); }
 function drawCastle(){
  const gy=ground(), bx=W2*.06, bw=Math.min(360,W2*.3), bh=H2*.30;
  cx.fillStyle="#140c26";
  cx.fillRect(bx, gy-bh, bw, bh);                       // 본관
  for(let i=0;i<=bw;i+=18) cx.fillRect(bx+i-2, gy-bh-10, 10, 10);   // 성벽 톱니
  // 플라스크 모양 탑 두 개
  for(const [tx,tw,th] of [[bx-20,64,bh*1.45],[bx+bw-44,70,bh*1.65]]){
   cx.fillRect(tx+tw*.32, gy-th, tw*.36, th*.55);          // 목
   cx.beginPath(); cx.arc(tx+tw/2, gy-th*.38, tw*.62, 0, Math.PI*2); cx.fill();   // 둥근 플라스크 몸통
   cx.fillRect(tx+tw*.24, gy-th-8, tw*.52, 10);
  }
  // 깃발 (빨강·하양 방패)
  const fx=bx+bw-9, fy=gy-bh*1.65-60; cx.fillStyle="#3a2c4a"; cx.fillRect(fx,fy,3,50);
  const wv=Math.sin(performance.now()/300)*3; cx.fillStyle="#d0182c"; cx.fillRect(fx+3,fy+2,14,10+wv*.3); cx.fillStyle="#fff"; cx.fillRect(fx+17,fy+2,14,10-wv*.3); cx.fillRect(fx+3,fy+12,14,10); cx.fillStyle="#d0182c"; cx.fillRect(fx+17,fy+12,14,10);
  // 창문 불빛
  const tt=performance.now()/1000;
  for(let r=0;r<3;r++) for(let c=0;c<6;c++){ const wx=bx+20+c*(bw-40)/5.5, wy=gy-bh+24+r*bh*.27; const fl=.65+.35*Math.sin(tt*2+r*3+c*1.7);
   cx.fillStyle=`rgba(255,${190+40*fl|0},90,${.55+.4*fl})`; cx.fillRect(wx,wy,12,16); cx.fillStyle="rgba(255,220,120,.12)"; cx.fillRect(wx-6,wy-6,24,28); }
  // 탑 몸통의 빛나는 용액
  for(const [tx,tw,th,col] of [[bx-20,64,bh*1.45,"#3cf0a0"],[bx+bw-44,70,bh*1.65,"#c86bff"]]){ const g=cx.createRadialGradient(tx+tw/2,gy-th*.33,2,tx+tw/2,gy-th*.33,tw*.6); g.addColorStop(0,col); g.addColorStop(1,"rgba(0,0,0,0)"); cx.globalAlpha=.45+.2*Math.sin(tt*1.5); cx.fillStyle=g; cx.beginPath(); cx.arc(tx+tw/2,gy-th*.36,tw*.5,0,7); cx.fill(); cx.globalAlpha=1; }
  // 성문
  cx.fillStyle="#2a1a10"; cx.beginPath(); cx.moveTo(bx+bw/2-26,gy); cx.lineTo(bx+bw/2-26,gy-44); cx.arc(bx+bw/2,gy-44,26,Math.PI,0); cx.lineTo(bx+bw/2+26,gy); cx.fill();
  cx.fillStyle="rgba(255,200,90,.25)"; cx.fillRect(bx+bw/2-22,gy-60,44,60);
 }
 function drawPortal(t){
  const px=W2*.9, py=ground()-H2*.13, rx=Math.min(110,W2*.08), ry=H2*.15;
  const g=cx.createRadialGradient(px,py,4,px,py,rx*1.8); g.addColorStop(0,"rgba(255,120,240,.55)"); g.addColorStop(.5,"rgba(140,40,220,.25)"); g.addColorStop(1,"rgba(60,0,120,0)");
  cx.fillStyle=g; cx.beginPath(); cx.ellipse(px,py,rx*1.8,ry*1.5,0,0,7); cx.fill();
  for(let i=0;i<5;i++){ cx.strokeStyle=`rgba(${200+i*10},${80+i*25},255,${.75-i*.12})`; cx.lineWidth=4-i*.5; cx.beginPath(); cx.ellipse(px,py,rx*(1-i*.15),ry*(1-i*.15),Math.sin(t*.7+i)*.15,t*(1+i*.3),t*(1+i*.3)+Math.PI*1.6); cx.stroke(); }
  cx.fillStyle="#1a0630"; cx.beginPath(); cx.ellipse(px,py,rx*.45,ry*.5,0,0,7); cx.fill();
 }
 function frame(now){
  if(!run) return; requestAnimationFrame(frame);
  const t=now/1000, dt=Math.min(.05,(now-(t0||now))/1000); t0=now;
  const gy=ground();
  // 하늘
  let g=cx.createLinearGradient(0,0,0,H2); g.addColorStop(0,"#07041a"); g.addColorStop(.45,"#1d0f45"); g.addColorStop(.75,"#4a1e5c"); g.addColorStop(1,"#1a0e1c"); cx.fillStyle=g; cx.fillRect(0,0,W2,H2);
  // 오로라 띠
  for(let i=0;i<3;i++){ cx.strokeStyle=`rgba(${80+i*40},255,${200-i*30},.06)`; cx.lineWidth=40-i*10; cx.beginPath(); for(let x=0;x<=W2;x+=20){ const y=H2*.22+i*28+Math.sin(x/180+t*.4+i)*24; x?cx.lineTo(x,y):cx.moveTo(x,y); } cx.stroke(); }
  // 별
  for(const s of stars){ const a=.35+.65*Math.abs(Math.sin(t*s.s+s.p)); cx.fillStyle=`rgba(255,255,${220+Math.random()*35|0},${a})`; cx.fillRect(s.x,s.y,s.r,s.r); }
  if(Math.random()<.004) sparks.push({kind:"meteor",x:Math.random()*W2*.6+W2*.3,y:Math.random()*H2*.2,t:.9});
  // 달
  const mx=W2*.78, my=H2*.16, mr=Math.min(60,W2*.05); g=cx.createRadialGradient(mx,my,mr*.5,mx,my,mr*3); g.addColorStop(0,"rgba(255,245,200,.35)"); g.addColorStop(1,"rgba(255,245,200,0)"); cx.fillStyle=g; cx.fillRect(mx-mr*3,my-mr*3,mr*6,mr*6);
  cx.fillStyle="#fff4cf"; cx.beginPath(); cx.arc(mx,my,mr,0,7); cx.fill(); cx.fillStyle="rgba(200,180,140,.35)"; cx.beginPath(); cx.arc(mx-mr*.3,my-mr*.2,mr*.2,0,7); cx.arc(mx+mr*.35,my+mr*.25,mr*.13,0,7); cx.fill();
  // 먼 산
  cx.fillStyle="#170b2c"; cx.beginPath(); cx.moveTo(0,gy); for(let x=0;x<=W2;x+=40) cx.lineTo(x,gy-60-Math.abs(Math.sin(x/130))*70-Math.sin(x/47)*12); cx.lineTo(W2,gy); cx.fill();
  drawCastle(); drawPortal(t);
  // 땅
  g=cx.createLinearGradient(0,gy,0,H2); g.addColorStop(0,"#2a1a3a"); g.addColorStop(1,"#0e0816"); cx.fillStyle=g; cx.fillRect(0,gy,W2,H2-gy);
  cx.fillStyle="#3c2a52"; for(let x=0;x<W2;x+=16) cx.fillRect(x,gy,8,3);
  // 선생님 행진 & 몬스터
  if(Math.random()<dt*.45 && marchers.length<10) spawnMarcher();
  if(Math.random()<dt*.5 && mons.length<10) spawnMon();
  const lanes=y=>gy+8+y*(H2-gy-40);
  const all=[...marchers.map(m=>({...m,ty:"m",ref:m})),...mons.map(m=>({...m,ty:"e",ref:m}))].sort((a,b)=>a.lane-b.lane);
  for(const o of all){ const m=o.ref, y=lanes(m.lane);
   if(o.ty==="m"){ const fr=frames[m.k][Math.floor(m.f)%4]; m.f+=dt*8; m.x+=m.sp*dt; const sc=.75+m.lane*.45; cx.drawImage(fr, m.x, y-fr.height*sc, fr.width*sc, fr.height*sc); }
   else { const sp=SPR.mon[m.k]; const img=sp.n[Math.floor(t*4+m.a)%2]; m.x-=m.sp*dt; const sc=.9+m.lane*.5; cx.drawImage(img, m.x, y-img.height*sc+Math.sin(t*5+m.a)*2, img.width*sc, img.height*sc); }
  }
  // 부딪히면 번쩍! 하고 몬스터가 사라져요
  for(const e of mons){ for(const m of marchers){ if(Math.abs(e.x-m.x)<30 && Math.abs(e.lane-m.lane)<.25){ e.hp-=dt*2; if(Math.random()<.2) sparks.push({kind:"hit",x:e.x+10,y:lanes(e.lane)-30,t:.3}); } } }
  for(const e of mons) if(e.hp<=0 && !e.dead){ e.dead=true; for(let i=0;i<8;i++) sparks.push({kind:"star",x:e.x+16,y:lanes(e.lane)-30,vx:(Math.random()-.5)*160,vy:-Math.random()*160,t:.7}); }
  mons=mons.filter(e=>!e.dead && e.x>-80); marchers=marchers.filter(m=>m.x<W2+80);
  // 반짝이
  for(const s of sparks){ s.t-=dt;
   if(s.kind==="meteor"){ s.x-=420*dt; s.y+=180*dt; cx.strokeStyle=`rgba(255,255,255,${s.t})`; cx.lineWidth=2; cx.beginPath(); cx.moveTo(s.x,s.y); cx.lineTo(s.x+60,s.y-26); cx.stroke(); }
   else if(s.kind==="hit"){ cx.fillStyle=`rgba(255,240,150,${s.t*3})`; cx.beginPath(); cx.arc(s.x,s.y,10*(1-s.t*2)+4,0,7); cx.fill(); }
   else { s.x+=s.vx*dt; s.y+=s.vy*dt; s.vy+=300*dt; cx.fillStyle=`rgba(255,220,90,${s.t})`; cx.fillRect(s.x,s.y,3,3); } }
  sparks=sparks.filter(s=>s.t>0);
  // 마법 가루
  for(const d of dust){ d.y-=d.v*dt; d.a+=dt; if(d.y<-5){ d.y=H2+5; d.x=Math.random()*W2; } cx.fillStyle=`rgba(200,170,255,${.25+.25*Math.sin(d.a*2)})`; cx.fillRect(d.x+Math.sin(d.a)*8,d.y,2,2); }
  // 가장자리 어둡게
  g=cx.createRadialGradient(W2/2,H2/2,Math.min(W2,H2)*.3,W2/2,H2/2,Math.max(W2,H2)*.75); g.addColorStop(0,"rgba(0,0,0,0)"); g.addColorStop(1,"rgba(0,0,0,.55)"); cx.fillStyle=g; cx.fillRect(0,0,W2,H2);
 }
 return {
  start(){ if(run) return; if(!init()) return; run=true; t0=0; requestAnimationFrame(frame); },
  stop(){ run=false; },
  resize(){ if(run){ init(); } }
 };
})();

// 로비가 보일 때만 배경을 그려요
(function(){ const lb=document.getElementById("lobby"); if(!lb) return;
 const sync=()=>{ if(lb.classList.contains("hidden")) LobbyBG.stop(); else LobbyBG.start(); };
 new MutationObserver(sync).observe(lb,{attributes:true,attributeFilter:["class"]});
 addEventListener("resize",()=>LobbyBG.resize());
 setTimeout(sync,50);
})();
