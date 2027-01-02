// ================= 2편 음악 (직접 작곡한 8비트) =================
CH.Dm3=[50,[0,3,7]]; CH.Bb3=[46,[0,4,7]]; CH.C3=[48,[0,4,7]]; CH.A3=[45,[0,4,7]]; CH.F3=[53,[0,4,7]]; CH.G3=[55,[0,4,7]]; CH.Gm3=[55,[0,3,7]]; CH.Am3=[57,[0,3,7]]; CH.Eb3=[51,[0,4,7]]; CH.Cm3=[48,[0,3,7]];
function leadAt(T,step,t,spb,w,v,echo){ for(const [s,n,l] of T.lead) if(s===step) mtone(t,n,spb*l*.92,w,v,0,echo); }
TRACKS.lab2={ // 1장: 다시 시작된 밤 (D단조)
 bpm:146, bars:["Dm3","Dm3","Bb3","C3","Dm3","F3","Gm3","A3"],
 lead:[[0,74,3],[3,77,3],[6,81,4],[10,79,2],[12,77,2],[14,76,2],[16,74,6],[22,69,2],[24,72,4],[28,74,4],[32,74,3],[35,77,3],[38,82,4],[42,81,2],[44,77,4],[48,79,6],[54,76,2],[56,72,8],[64,81,3],[67,82,3],[70,81,2],[72,77,4],[76,74,4],[80,84,4],[84,81,4],[88,77,4],[92,81,4],[96,82,3],[99,81,3],[102,79,2],[104,74,4],[108,79,4],[112,76,4],[116,81,4],[120,85,6]],
 play(step,t,spb){ const bar=step>>4, s=step%16, [r,iv]=CH[this.bars[bar]]; if(s%2===0) mtone(t,r-12+[0,0,12,0,0,12,0,7][s/2],spb*1.7,"triangle",.2); const a=[0,1,2,3,2,1,0,2][s%8]; mtone(t,r+12+(a===3?12:iv[a]),spb*.8,.125,.04); if(s===0||s===6||s===8) mdrum(t,"k"); if(s===4||s===12) mdrum(t,"s"); if(s%2) mdrum(t,"h"); if(MUSIC.pass%2===1) leadAt(this,step,t,spb,.25,.08); } };
TRACKS.cafe={ // 2장: 급식실 소동 (F장조, 통통 튀는 리듬)
 bpm:132, bars:["F3","F3","Bb3","C3","F3","Dm3","Gm3","C3"],
 lead:[[0,77,2],[3,81,1],[4,84,2],[7,81,1],[8,77,2],[11,76,1],[12,74,4],[16,72,2],[19,77,1],[20,81,4],[26,79,2],[28,77,4],[32,82,2],[35,81,1],[36,79,2],[39,77,1],[40,74,4],[44,77,4],[48,76,2],[51,79,1],[52,84,4],[56,82,2],[58,79,2],[60,76,4],[64,77,2],[67,81,1],[68,84,2],[71,86,1],[72,84,4],[76,81,4],[80,86,2],[83,84,1],[84,81,4],[88,77,4],[92,74,4],[96,79,2],[99,82,1],[100,86,4],[104,84,2],[106,82,2],[108,79,4],[112,76,2],[115,79,1],[116,82,4],[120,84,8]],
 play(step,t,spb){ const bar=step>>4, s=step%16, [r,iv]=CH[this.bars[bar]]; if(s===0||s===6||s===8||s===14) mtone(t,r-12+(s===6?7:s===14?12:0),spb*1.6,"triangle",.22); if(s%4===2) for(const i of iv) mtone(t,r+12+i,spb*.9,.5,.03); if(s===0||s===8) mdrum(t,"k"); if(s===4||s===12) mdrum(t,"s"); if(s%4===2||s%4===3) mdrum(t,"h"); leadAt(this,step,t,spb,MUSIC.pass%2?.25:.125,.065); } };
TRACKS.body={ // 3장: 두근두근 몸속 (심장 박동 위의 C단조)
 bpm:120, bars:["Cm3","Cm3","Eb3","Bb3","Cm3","Gm3","Bb3","G3"],
 lead:[[0,75,6],[8,74,2],[10,72,6],[24,67,4],[28,70,4],[32,79,6],[40,77,2],[42,75,6],[56,74,8],[64,84,6],[72,82,2],[74,79,6],[88,77,4],[92,74,4],[96,77,6],[104,79,2],[106,82,4],[112,83,6],[120,79,6]],
 play(step,t,spb){ const bar=step>>4, s=step%16, [r,iv]=CH[this.bars[bar]]; if(s===0||s===8){ mdrum(t,"k"); mtone(t,r-12,spb*3,"triangle",.24); } if(s===2||s===10){ mdrum(t,"k"); } if(s%2===0){ const a=[0,2,1,3,2,1,3,2][s/2]; mtone(t,r+12+(a===3?12:iv[a]),spb*1.8,"sine",.07); } if(s===0) for(const i of iv) mtone(t,r+i,spb*15,.5,.016); if(s===12) mdrum(t,"s"); if(MUSIC.pass%2&&s%2) mdrum(t,"h"); leadAt(this,step,t,spb,.25,.075,true); } };

// ================= 이야기 영상 =================
function cBlue(x,a="#0a0b26",b="#232056"){ const g=x.createLinearGradient(0,0,0,CHH); g.addColorStop(0,a); g.addColorStop(1,b); x.fillStyle=g; x.fillRect(0,0,CW,CHH); }
function cM(set,type,f){ const m=SPR.sets[set][type]; return m.n[f%m.n.length]; }
function cBoss(k,t){ return bossFrames(k).n[Math.floor(t*6)%4]; }
function cNewLab(x,t){ cLab(x,t,false); x.fillStyle="#3fd6c6"; x.fillRect(0,108,CW,2); for(const wx of [20,250]){ x.fillStyle="rgba(255,243,176,.22)"; x.beginPath(); x.moveTo(wx,16); x.lineTo(wx+50,16); x.lineTo(wx+100,170); x.lineTo(wx+20,170); x.fill(); } for(let i=0;i<6;i++){ const p=(t*.12+i/6)%1; x.fillStyle="#ffc4dc"; x.fillRect((i*57+p*60)%CW,p*110,3,2); } }
function cCafe(x,t){ x.fillStyle="#e9dcc0"; x.fillRect(0,0,CW,96); for(let j=0;j<6;j++) for(let i=0;i<20;i++){ x.fillStyle=(i+j)%2?"#b08a68":"#c7a27e"; x.fillRect(i*16,96+j*14,16,14); } x.fillStyle="#8fc4d8"; x.fillRect(18,14,70,36); x.fillStyle="#fff"; x.fillRect(51,14,3,36); x.fillStyle="#5b3a22"; x.fillRect(120,12,180,40); x.fillStyle="#2c4a3c"; x.fillRect(123,15,174,34); x.font="11px 'Do Hyeon', sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillStyle="#fff6d0"; x.fillText("오늘의 급식",210,24); x.font="9px 'Gowun Dodum', sans-serif"; x.fillText("현미밥 · 미트볼 · 달걀말이 · 사과",210,39);
 x.fillStyle="#7a5a40"; x.fillRect(20,118,280,8); x.fillStyle="#f2f5f0"; x.fillRect(20,108,280,11); for(let i=0;i<5;i++){ const tx=34+i*54; x.fillStyle="#aab6c2"; x.fillRect(tx,103,36,7); x.fillStyle="#e0532a"; x.fillRect(tx+3,100,7,5); x.fillStyle="#f0c64a"; x.fillRect(tx+13,101,8,4); x.fillStyle="#fff"; x.fillRect(tx+24,100,9,5); } }
function cBody(x,t){ x.fillStyle="#5a1424"; x.fillRect(0,0,CW,CHH); for(let i=0;i<9;i++){ const r=150-i*16, b=Math.sin(t*3-i*.5)*4; x.fillStyle=i%2?"#8a2438":"#a8344c"; x.beginPath(); x.ellipse(160,90,r*1.25+b,r*.75+b,0,0,7); x.fill(); } x.fillStyle="#2a0610"; x.beginPath(); x.ellipse(160,90,20,13,0,0,7); x.fill(); for(let i=0;i<10;i++){ const p=(t*.25+i/10)%1, a=i*2.4; const s=.15+p*.9; x.save(); x.globalAlpha=.85; x.drawImage(SPR.rbc,160+Math.cos(a)*p*190-24*s,90+Math.sin(a)*p*110-18*s,48*s,36*s); x.restore(); } }
const CHAMPS=["ej","jh","se","sy","em","cw","nh"];

function openingScenes(){ return [
 {dur:5, text:"1년 전, 과학실 수호대는 빅뱅 마왕을 물리쳤다.", draw(x,t){ cNightSchool(x,t); TEACHERS.forEach((id,i)=>cSprite(x,cHeroImg(id,"down",-1,{breath:Math.floor(t*2+i)%2}),60+i*40,174,1.3)); const k=Math.max(0,1-t/3); x.globalAlpha=k; x.fillStyle="#fff2b0"; x.beginPath(); x.arc(160,44,30+t*16,0,7); x.fill(); x.globalAlpha=1; for(let i=0;i<30;i++){ const a=i*2.4,d=t*(12+i%7*5); x.fillStyle=`hsla(${i*40},100%,75%,${Math.max(0,1-t/4)})`; x.fillRect(160+Math.cos(a)*d,44+Math.sin(a)*d,2,2); } }},
 {dur:5.4, text:"하지만 소독약 속에서 단 하나, 살아남은 균이 있었다.", draw(x,t){ x.fillStyle="#0c1018"; x.fillRect(0,0,CW,CHH); x.fillStyle="#5d6b80"; x.fillRect(40,40,240,120); x.fillStyle="#3a4558"; x.fillRect(56,52,208,100); x.fillStyle="rgba(90,170,255,.5)"; x.beginPath(); x.ellipse(160,112,64,24,0,0,7); x.fill();
   for(let i=0;i<9;i++){ const a=i*.7; x.globalAlpha=Math.max(0,1-t/2.6); cSprite(x,SPR.mon.bact.n[i%3],160+Math.cos(a)*46,120+Math.sin(a)*16,.4); } x.globalAlpha=1; cSprite(x,SPR.mon.bact.n[Math.floor(t*4)%3],160,124,.55); if(t>2.4){ x.strokeStyle="#ffd84a"; x.strokeRect(144,102,32,26); cText(x,"0번 균",160,94,10,"#ffd84a"); } }},
 {dur:6, text:"하나가 둘, 둘이 넷… 살아남은 균의 자손은 점점 불어났다.", draw(x,t){ cBlue(x,"#06080d","#14301f"); const n=Math.min(64,Math.pow(2,Math.floor(t*1.25))), c=Math.ceil(Math.sqrt(n*2)), s=Math.min(.9,4.6/c); for(let i=0;i<n;i++){ const gx=i%c, gy=Math.floor(i/c), rows=Math.ceil(n/c); cSprite(x,SPR.mon.bact.n[(Math.floor(t*6)+i)%3],160+(gx-(c-1)/2)*Math.min(44,290/c),96+(gy-(rows-1)/2)*Math.min(34,150/rows)+14*s,s); } cText(x,`${n}마리`,160,18,14,"#ffd84a"); }},
 {dur:5.6, who:"소희", text:"선생님, 소독약을 뿌렸는데… 얘들이 안 죽어요!", draw(x,t){ cNewLab(x,t); cIncubator(x,t,t>1.5); cDish(x,160,112,t,true); cSprite(x,cHeroImg("sh","side",-1,{}),84,152,2); x.fillStyle="#e8f6ff"; x.fillRect(112,96,8,16); x.fillStyle="#5fc8ff"; x.fillRect(113,102,6,9); for(let i=0;i<6;i++){ x.fillStyle="rgba(160,220,255,.7)"; x.fillRect(122+((t*50+i*7)%34),98+Math.sin(i*2)*5,2,2); } if(t>1.2) for(let i=0;i<5;i++) cSprite(x,SPR.mon.bact.n[(Math.floor(t*6)+i)%3],146+i*16,114-Math.abs(Math.sin(t*4+i))*16*Math.min(1,t-1.2),.5); }},
 {dur:6.6, who:"상민", text:"세균이 마음먹고 강해진 게 아니야. 원래 섞여 있던 내성균만 살아남아 늘어난 거지.", draw(x,t){ cNewLab(x,t); TEACHERS.forEach((id,i)=>{ const at=i*.3; if(t<at) return; x.globalAlpha=Math.min(1,(t-at)/.25); cSprite(x,cHeroImg(id,"down",-1,{breath:Math.floor(t*2+i)%2}),40+i*48,164,2); x.globalAlpha=1; }); x.fillStyle="#1b1430"; x.fillRect(58,10,204,56); x.strokeStyle="#ffd84a"; x.strokeRect(58.5,10.5,203,55); for(let i=0;i<10;i++){ const res=i===3||i===8, k=!res&&t>2.6?Math.max(0,1-(t-2.6)):1; x.globalAlpha=k; cSprite(x,SPR.mon.bact.n[0],74+i*19,46,.34); if(res){ x.strokeStyle="#ff5a6b"; x.lineWidth=2; x.beginPath(); x.arc(74+i*19,39,9,0,7); x.stroke(); x.lineWidth=1; } x.globalAlpha=1; } cText(x,t>3.4?"내성균만 남았다":"소독약 투입!",160,56,9,"#fff"); }},
 {dur:6, who:"1대 수호자", text:"한 가지 무기만 쓰면 안 돼! 무기를 바꿔 가며 싸워야 해!", draw(x,t){ cBlue(x,"#2a1244","#5a2a5a"); for(let i=0;i<12;i++){ x.save(); x.translate(160,190); x.rotate(i/12*6.283+t*.1); x.fillStyle="rgba(255,216,74,.10)"; x.beginPath(); x.moveTo(0,0); x.lineTo(-26,-260); x.lineTo(26,-260); x.fill(); x.restore(); } CHAMPS.forEach((id,i)=>{ const k=Math.min(1,Math.max(0,(t-i*.18)/.3)); cSprite(x,cHeroImg(id,"down",-1,{breath:Math.floor(t*2+i)%2}),34+i*42,168+(1-k)*60,2); }); cText(x,"1대 과학실 수호자",160,28,20,"#ffd84a"); ["🔦","🧊","🌀","⚡","🧬"].forEach((c,i)=>{ x.font="18px sans-serif"; x.fillText(c,80+i*40,62+Math.sin(t*3+i)*4); }); }},
 {dur:5.4, text:"", draw(x,t){ cBlue(x,"#14040c","#4a1030"); for(let i=0;i<26;i++){ const a=i*2.4, d=60+i*5+Math.sin(t*2+i)*4; cSprite(x,SPR.mon[["bact","virus","split"][i%3]].n[(Math.floor(t*6)+i)%3],160+Math.cos(a+t*.1)*d*1.3,104+Math.sin(a+t*.1)*d*.75,.5); } cSprite(x,cBoss(10,t),160,150,.72); const s=Math.min(1,t/.5); cText(x,"세균 대침공 2",160,60,38*s+1,"#ff5a5a","#2a0006"); if(t>.8) cText(x,"내성균의 역습",160,98,24,"#ffffff","#2a0006"); }},
]; }

function chapterScenes(i){ return i===1?[
 {dur:4.4, text:"살아남은 세균들은 배수구를 타고 달아났다.", draw(x,t){ x.fillStyle="#0c141a"; x.fillRect(0,0,CW,CHH); x.fillStyle="#3c5a66"; x.fillRect(0,46,CW,88); x.fillStyle="#1a2c34"; x.fillRect(0,54,CW,72); x.fillStyle="#24505e"; x.fillRect(0,104,CW,22); for(let k=0;k<CW+40;k+=40){ x.fillStyle="#4f7482"; x.fillRect((k-t*60%40),42,8,96); } for(let j=0;j<11;j++) cSprite(x,SPR.sets[0][["bact","virus","amoeba"][j%3]].n[(Math.floor(t*7)+j)%3],((t*90+j*34)%380)-30,108+Math.sin(t*6+j)*6,.62); }},
 {dur:5, who:"여림", text:"급식실이야! 점심시간 전에 막아야 해!", draw(x,t){ cCafe(x,t); cSprite(x,cHeroImg("f2","side",Math.floor(t*6)%4),Math.min(74,t*50),160,2); cSprite(x,cHeroImg(sel.hero,"side",Math.floor(t*6)%4),Math.min(38,t*40-20),166,2); for(let j=0;j<7;j++) cSprite(x,cM(1,["bact","amoeba","virus"][j%3],Math.floor(t*6)+j),170+j*21,(j%2?108:150)+Math.sin(t*5+j)*3,.6); }},
]:[
 {dur:4.8, who:"소희", text:"으… 아까 급식을 먼저 한 입 먹었는데… 배가…", draw(x,t){ cCafe(x,t); const s=Math.round(Math.sin(t*22)); cSprite(x,cHeroImg("sh","down",-1,{blink:1}),160+s,164,2.6); x.fillStyle=`rgba(110,200,80,${.25+.15*Math.sin(t*5)})`; x.beginPath(); x.arc(160,140,18,0,7); x.fill(); for(let i=0;i<4;i++) cText(x,"꾸륵",110+i*34+(i%2)*6,58+Math.sin(t*4+i)*6,10,"#b5e05a"); }},
 {dur:5, who:"재경", text:"축소 광선 준비 완료. 소희 몸속으로 들어간다!", draw(x,t){ cNewLab(x,t); x.fillStyle="#5d6b80"; x.fillRect(20,96,60,24); x.fillStyle="#9fe6ff"; x.fillRect(80,102,12,12); cSprite(x,cHeroImg("m1","side",-1),44,160,2); const k=Math.max(.3,1-Math.max(0,t-1.4)*.4); if(t>1){ x.globalAlpha=.35+.2*Math.sin(t*30); x.fillStyle="#9fe6ff"; x.beginPath(); x.moveTo(92,104); x.lineTo(290,64); x.lineTo(290,170); x.lineTo(92,112); x.fill(); x.globalAlpha=1; } ["f1","m2",sel.hero].forEach((id,i)=>cSprite(x,cHeroImg(id,"down",-1),190+i*38*k,160,2*k)); }},
 {dur:4.4, text:"여기는 몸속. 마지막 싸움이 시작된다!", draw(x,t){ cBody(x,t); cSprite(x,cHeroImg(sel.hero,"up",Math.floor(t*6)%4),160,158,1.8); x.drawImage(SPR.wbc[Math.floor(t*5)%4],56,86+Math.sin(t*3)*5,50,47); for(let j=0;j<5;j++) cSprite(x,cM(2,["bact","virus","split"][j%3],Math.floor(t*6)+j),226+(j%3)*26,80+j*18,.6); }},
]; }

const MISCON=["무거운 물체가 더 빨리 떨어진다","에너지는 쓰면 사라진다","겨울은 태양이 멀어서 춥다","항생제는 감기 바이러스도 죽인다","전류는 쓰면 줄어든다","세균은 필요해서 내성을 만든다"];
function finalScenes(){ return [
 {dur:5.6, who:"내성왕 제로", text:BOSS_LINES[9], draw(x,t){ x.fillStyle="#0a0210"; x.fillRect(0,0,CW,CHH); for(let i=0;i<2;i++){ x.fillStyle=Math.floor(t*4)%2?"#ff2a3a":"#7a0d16"; x.fillRect(0,i?150:18,CW,12); cText(x,"WARNING · 최종 보스 · WARNING",160+((t*60)%40)-20,(i?150:18)+6,10,"#fff","#300"); }
   const k=Math.min(1,t/1.3); x.globalAlpha=.25+.12*Math.sin(t*5); x.fillStyle="#7dff9a"; x.beginPath(); x.arc(160,92,58*k,0,7); x.fill(); x.globalAlpha=1; const s=.74*k+.01; cSprite(x,cBoss(10,t),160,92+168*s/2+30*(1-k),s); MISCON.forEach((m,i)=>{ const a=t*.45+i/6*6.28; x.globalAlpha=Math.min(1,Math.max(0,t-1)); cText(x,m,160+Math.cos(a)*112,90+Math.sin(a)*52,8,"#d8ffe2","#06200f"); x.globalAlpha=1; }); cText(x,"자주 쓴 무기에 내성 껍질을 두른다! 주력을 바꿔라!",160,171,11,"#ffd84a"); }},
]; }



// ================= 시작 무기 미리보기 =================
// 진짜 게임 규칙을 그대로 작은 화면에서 돌려요. 그리는 동안만 G와 화면을 바꿔 끼우고, 끝나면 반드시 되돌려요.
// 진화 전 모습만 보여 줘요. 소리·칭호 기록·저장에는 영향을 주지 않아요.
const PV={on:false,g:null,key:"",lv:1,at:0,seen:true,bad:false};
function pvStart(){ const g=newState([],STAGES[0],{}); G=g; Object.assign(g,{rid:"pv",contest:false,gad2:[],rx:{cd:{},n:0}}); initRules({}); addWeapon(sel.weapon); g.weapons[sel.weapon].lv=PV.lv; Object.assign(g,{t:PV.lv>1?200:20,nextBoss:1e12,chestTimer:1e12,need:1e12,spawnAcc:-1e12,resT:1e12,wbT:1e12,magnet:0}); PV.g=g; PV.key=sel.weapon+PV.lv; for(let i=0;i<8;i++) pvMob(rnd(110,230)); }
function pvMob(d){ const e=spawnEnemy(Math.random()<.65?"bact":"virus"), a=Math.random()*6.283; e.x=G.p.x+Math.cos(a)*d*1.25; e.y=G.p.y+Math.sin(a)*d*.8; e.res=null; e.xp=0; }
function pvFrame(now){ const c=document.getElementById("weapPv"); if(PV.bad||!c||CINE.on||!SPR.sets||!PV.seen||document.getElementById("menu").classList.contains("hidden")||document.querySelector(".overlay.dim:not(.hidden)")) return;
 let dt=(now-PV.at)/1000; if(dt<.03) return; PV.at=now; dt=Math.min(dt,.05);
 const K=[G,cv,ctx,SCALE,DPR,VW,VH,muted];
 try{ PV.on=true; muted=true; cv=c; ctx=c.getContext("2d"); DPR=1; SCALE=c.width/660; VW=660; VH=c.height/SCALE;
  if(PV.key!==sel.weapon+PV.lv||PV.g.t>(PV.lv>1?245:65)) pvStart(); else G=PV.g;
  const p=G.p; p.hp=p.maxhp; p.still=0; G.gems=[]; if(G.enemies.length<9) pvMob(rnd(190,250)); update(dt); G.gems=[]; draw(); }
 catch(e){ PV.bad=true; logErr("preview",e); }
 finally{ [G,cv,ctx,SCALE,DPR,VW,VH,muted]=K; PV.on=false; } }
function pvSync(){ for(const b of document.querySelectorAll("#weapPvBox button")){ b.classList.toggle("on",+b.dataset.lv===PV.lv); b.onclick=()=>{ PV.lv=+b.dataset.lv; pvSync(); }; } }
if(window.IntersectionObserver) new IntersectionObserver(r=>{ PV.seen=r[r.length-1].isIntersecting; }).observe(document.getElementById("weapPv"));

// ================= 로비 =================
const LB=document.createElement("canvas"); LB.width=320; LB.height=180; const lbx=LB.getContext("2d");
function drawLobby(w,h){ if(CINE.on||!SPR.sets) return; const t=performance.now()/1000, x=lbx; x.imageSmoothingEnabled=false; cBody(x,t*.5); x.fillStyle="rgba(20,2,16,.45)"; x.fillRect(0,0,320,180);
 for(let i=0;i<34;i++){ const a=i*2.4+t*.06*(i%2?1:-1), d=70+(i*23%90), im=SPR.sets[i%3][["bact","virus","amoeba","split","spore","phage"][i%6]].n[(Math.floor(t*6)+i)%3]; cSprite(x,im,160+Math.cos(a)*d*1.35,100+Math.sin(a)*d*.8,.55); }
 const S=Math.max(w/320,h/180); ctx.drawImage(LB,(w-320*S)/2,(h-180*S)/2,320*S,180*S); }
function buildMenu(){
 renderResume(); syncTitle(); const $=id=>document.getElementById(id);
 const gr=$("gradeRow"); gr.innerHTML=""; [1,2,3].forEach(g=>gr.appendChild(chip(`${g}학년`,sel.grade===g,()=>{ if(sel.grade===g) return; setGrade(g); try{ localStorage.setItem("germ2-grade",g); }catch(e){} buildMenu(); },"chip grade")));
 const ur=$("unitRow"); ur.innerHTML=""; ur.appendChild(chip("전체",sel.units.size===UNITS.length,()=>{ if(sel.units.size===UNITS.length) sel.units.clear(); else UNITS.forEach((_,i)=>sel.units.add(i)); buildMenu(); }));
 UNIT_SHORT.forEach((u,i)=>ur.appendChild(chip(u,sel.units.has(i),()=>{ sel.units.has(i)?sel.units.delete(i):sel.units.add(i); buildMenu(); })));
 const lr=$("levelRow"); lr.innerHTML=""; [[1,"기초"],[2,"보통"],[3,"도전"]].forEach(([l,n])=>lr.appendChild(chip(n,sel.levels.has(l),()=>{ sel.levels.has(l)?sel.levels.delete(l):sel.levels.add(l); buildMenu(); })));
 if(!sel.heroTab) sel.heroTab=(HEROES.find(h=>h.id===sel.hero)||{}).winner?"w":"t";
 const ht=$("heroTabs"); ht.innerHTML=""; [["t","선생님"],["w","🏆 1대 수호자"],["n","2대 수호자"]].forEach(([k,n])=>ht.appendChild(chip(n,sel.heroTab===k,()=>{ sel.heroTab=k; buildMenu(); },"chip htab")));
 const hr=$("heroRow"); hr.innerHTML=""; const wNo=H=>{ const m=/(\d+)학년\s*(\d+)반/.exec(H.winner||""); return m?+m[1]*100 + +m[2]:0; };
 if(sel.heroTab==="n") hr.innerHTML=`<div class="next2"><canvas width="48" height="62" id="shadowHero"></canvas><div><b>다음 주인공은 누구?</b><br>2편 반 대회 우승자가 2대 수호자로 이곳에 새겨져요.</div></div>`, (()=>{ const x=$("shadowHero").getContext("2d"); x.imageSmoothingEnabled=false; x.drawImage(heroSet("cw").down.idle[0],0,0); x.globalCompositeOperation="source-in"; x.fillStyle="#0b0614"; x.fillRect(0,0,48,62); x.globalCompositeOperation="source-over"; x.fillStyle="#ffd84a"; x.font="24px 'Do Hyeon'"; x.textAlign="center"; x.fillText("?",24,38); })();
 else HEROES.filter(H=>(sel.heroTab==="w")===!!H.winner).sort((a,b)=>wNo(a)-wNo(b)).forEach(H=>{ const b=chip(`<canvas width="48" height="62"></canvas><span>${H.name}</span>${H.winner?`<small class="wtag">${H.winner.replace(" 우승","")}</small>`:""}`,sel.hero===H.id,()=>{ sel.hero=H.id; try{ localStorage.setItem("germ2-hero",H.id); }catch(e){} buildMenu(); },"chip hero"); const cx=b.querySelector("canvas").getContext("2d"); cx.imageSmoothingEnabled=false; cx.drawImage(heroSet(H.id).down.idle[0],0,0); hr.appendChild(b); });
 const wr=$("weapRow"); wr.innerHTML=""; Object.entries(WEAPONS).forEach(([k,w])=>wr.appendChild(chip(`<span class="ic">${w.ic}</span><span>${w.name}</span>`,sel.weapon===k,()=>{ sel.weapon=k; buildMenu(); },"chip weap")));
 pvSync(); const w=WEAPONS[sel.weapon]; $("weapDesc").textContent=`${w.desc} · 진화 짝: ${PASSIVES[w.pair].ic} ${PASSIVES[w.pair].name}`;
 const n=pool().length; $("poolCnt").textContent=`선택한 범위의 문제 ${n}개`; { const cn=$("contestNote"), ok=isContest(); cn.textContent=ok?"🏆 대회 조건 충족 · 이대로 클리어하면 대회 기록이 돼요":"대회 기록 조건: 단원 전체 · 기초·보통·도전 모두"; cn.style.color=ok?"#ffd84a":"#9a90b8"; }
 $("warn").textContent=n===0?"단원과 수준을 하나 이상 골라 주세요.":""; { const c=$("logoBoss").getContext("2d"); c.imageSmoothingEnabled=false; c.clearRect(0,0,168,168); c.drawImage(bossFrames(10).n[0],0,0); }
}
