// ================= 2편 그림: 세균·보스·배경 (모두 코드로 찍은 도트) =================
// 무기별 내성 색 (내성균을 두른 껍질, 무기 단추, 결과 그래프가 모두 같은 색을 써요)
const WCOL = {laser:"#ff5a6b", beaker:"#8dff5a", field:"#b9c6e6", orbit:"#4ff0e0", tesla:"#ffe14a", rocket:"#ff9a3c", water:"#3f8cff", uv:"#c58bff", phage:"#ff8ad0"};

// ---------- 일반 몬스터 틀 ----------
function rod(f,pal,o={}){            // 막대균(간균): 편모를 흔들며 헤엄친다
 const P=new Pix(28,22), cx=14, cy=11, a=o.a||.95, b=o.b||.62, ph=f*2.1;
 for(let k=0;k<(o.fl||4);k++){ const y0=cy-4+k*2.6, L=7; for(let i=0;i<L;i++) P.set(cx-8-i, y0+Math.sin(i*.9+ph+k)*1.5, pal[0]); }
 blob(P,cx+1,cy,th=>7/Math.pow(Math.pow(Math.abs(Math.cos(th))*a*.82,3.2)+Math.pow(Math.abs(Math.sin(th))/b*.78,3.2),1/3.2),pal);
 const r=srand(o.seed||5); for(let i=0;i<5;i++) P.set(cx-4+r()*11,cy-3+r()*7,pal[i%2?0:3]);
 if(o.divide){ for(let y=-6;y<=6;y++) if(P.get(cx+1,cy+y)) P.set(cx+1,cy+y,pal[0]); }
 outline(P,K_OUT); face(P,cx+2,cy,2.6,2,K_OUT); return P;
}
function cocci(f,pal,pts){           // 알균(구균): 포도송이처럼 뭉쳐 있다
 const P=new Pix(26,26), cx=13, cy=13;
 (pts||[[-5,-4],[5,-4],[-6,4],[6,4],[0,-7],[0,7],[0,0]]).forEach(([x,y],i)=>{ const w=Math.sin(f*2+i)*.5; const Q=new Pix(26,26); blob(Q,cx+x*(1+w*.05),cy+y+w*.6,()=>i===6?5.2:4,pal); outline(Q,pal[0]); for(let j=0;j<26;j++) for(let k=0;k<26;k++){ const c=Q.get(k,j); if(c) P.set(k,j,c); } });
 outline(P,K_OUT); face(P,cx,cy,2.4,2,K_OUT); return P;
}
function spiral(f,pal){              // 나선균: 몸을 비틀며 돌진한다
 const P=new Pix(32,22), cy=11; for(let i=0;i<=52;i++){ const t=i/52, x=5+t*20, y=cy+Math.sin(t*9+f*2.1)*3.6, r=i>42?3.6:2.9; for(let a=0;a<6.3;a+=.5) for(let k=0;k<=r;k+=1){ const px=x+Math.cos(a)*k, py=y+Math.sin(a)*k; P.set(px,py, Math.sin(a)*k<-1?pal[3]:Math.sin(a)*k<1?pal[2]:pal[1]); } }
 for(let i=0;i<5;i++) P.set(4-i,cy+Math.sin(f*2.1+i)*2,pal[0]);
 outline(P,K_OUT); const ey=Math.round(cy+Math.sin(9+f*2.1)*3.6); P.rect(23,ey-2,2,2,"#fff"); P.rect(26,ey-2,2,2,"#fff"); P.set(24,ey-1,K_OUT); P.set(27,ey-1,K_OUT); return P;
}
function lump(f,pal,dots,deco){      // 덩어리: 바이오필름·국물 슬라임·치석
 const P=new Pix(32,28), cx=16, cy=15, ph=f*1.4;
 blob(P,cx,cy,th=>ellR(1.2,.86,8.8)(th)+1.3*Math.sin(3*th+ph)+.8*Math.sin(5*th-1.3*ph),pal);
 const r=srand(11); for(let i=0;i<9;i++){ const a=r()*6.28,d=r()*6.5, x=cx+Math.cos(a)*d*1.15, y=cy+Math.sin(a)*d*.85; if(!P.get(x,y)) continue; P.rect(x,y,2,2,dots[i%dots.length]); P.set(x,y,pal[3]); }
 if(deco) deco(P,cx,cy,f);
 outline(P,K_OUT); face(P,cx-1,cy-1,3.3,3,K_OUT,{mw:4}); return P;
}
function spikeBall(f,pal,knob,n=10){ // 바이러스: 돌기가 달린 껍질
 const P=new Pix(26,26), cx=13, cy=13, rot=f*.2;
 for(let i=0;i<n;i++){ const a=i/n*6.283+rot; line(P,cx+Math.cos(a)*5,cy+Math.sin(a)*5,cx+Math.cos(a)*9,cy+Math.sin(a)*9,pal[0]); const x=cx+Math.cos(a)*9.6, y=cy+Math.sin(a)*9.6; P.rect(x-1,y-1,2,2,knob); }
 blob(P,cx,cy,th=>6.2+.5*Math.cos(6*(th+.3)),pal); outline(P,K_OUT); face(P,cx-.3,cy+.3,2.4,2,K_OUT); return P;
}
function mold(f,pal,base){           // 곰팡이: 균사 위에 포자주머니를 달고 포자를 쏜다
 const P=new Pix(26,28), cx=13; for(const [dx,h] of [[-7,9],[7,10],[-3,13],[3,14]]){ const s=Math.sin(f*1.6+dx)*1.2; line(P,cx+dx*.5,17,cx+dx+s,17-h*.9,pal[1]); blob(P,cx+dx+s,17-h*.9,()=>2.4,pal); }
 blob(P,cx,19,th=>ellR(1.25,.9,6.6)(th)+.6*Math.sin(7*th+f),base||pal); outline(P,K_OUT); face(P,cx-.3,18.5,2.6,2,K_OUT); return P;
}
function makeMutant(f){              // 변이균: 틀린 문제 쪽지를 삼킨 보라색 괴물
 const P=new Pix(40,36), cx=20, cy=19, ph=f*1.7, pal=["#4b1470","#8a2fc4","#c66bff","#f2d1ff"];
 for(let i=0;i<7;i++){ const a=i/7*6.283+f*.15; for(let w=-.12;w<=.12;w+=.06) line(P,cx+Math.cos(a+w)*8,cy+Math.sin(a+w)*8,cx+Math.cos(a)*(14+Math.sin(ph+i)*1.5),cy+Math.sin(a)*(13+Math.sin(ph+i)*1.5),i%2?"#ff5ac8":"#8a2fc4"); }
 blob(P,cx,cy,th=>10.4+.9*Math.sin(4*th+ph)+.6*Math.sin(7*th-ph),pal);
 P.rect(cx-4,cy+4,9,6,"#f6f1df"); P.rect(cx-4,cy+4,9,1,"#d8cfae"); for(const [x,y] of [[0,0],[2,2],[2,0],[0,2],[1,1]]) P.set(cx-1+x,cy+6+y,"#ff3b4e");   // 배 속의 × 쪽지
 outline(P,"#1b0430"); face(P,cx,cy-3,4,4,"#1b0430",{eye:"#fff36b",mouth:false}); return P;
}
function makeWBC(f){                 // 백혈구 아군
 const P=new Pix(34,32), cx=17, cy=16, ph=f*1.3; blob(P,cx,cy,th=>11+1.1*Math.sin(4*th+ph)+.7*Math.sin(7*th-ph),["#9fb4d8","#cfdcf2","#eef4ff","#ffffff"]);
 for(const [x,y] of [[-4,5],[1,7],[5,4]]) blob(P,cx+x,cy+y,()=>3.1,["#5b4aa8","#7a68cc","#9d8cea","#cfc4ff"]);
 outline(P,"#2c3a63"); for(const s of [-1,1]){ P.rect(cx+s*4-1,cy-4,2,4,"#22305a"); P.set(cx+s*4-1,cy-4,"#fff"); P.rect(cx+s*7-1,cy,2,1,"#ff9ab0"); } P.rect(cx-1,cy,3,1,"#22305a"); return P;
}
function makeRBC(){ const P=new Pix(24,18); blob(P,12,9,ellR(1.25,.85,8),["#7d0f22","#b81f35","#dd4353","#ff8b8b"]); blob(P,12,9,ellR(1.2,.8,4),["#8d1428","#a51a2f","#b52438","#c83a4b"]); return P; }
function makeSink(f){ const P=new Pix(32,30); P.rect(3,12,26,14,K_OUT); P.rect(4,13,24,12,"#dfe8ef"); P.rect(4,13,24,2,"#fff"); P.rect(7,16,18,6,"#8fb4c8"); P.rect(8,17,16,4,"#5fc8ff"); P.rect(15,4,3,10,K_OUT); P.rect(16,5,1,9,"#c8d4de"); P.rect(15,4,8,3,K_OUT); P.rect(16,5,6,1,"#eef6fb"); for(let i=0;i<3;i++) P.set(21,8+((i*3+f*2)%8),"#9fe6ff");
 for(let i=0;i<5;i++){ const x=8+i*4, y=15-((i*2+f)%4); P.rect(x,y,2,2,"#ffffff"); P.set(x,y,"#bfefff"); } return P; }

function buildMonsterSprites(){
 const mk=(fn,n=3)=>{ const fr=[]; for(let f=0;f<n;f++) fr.push(fn(f)); return {n:fr.map(p=>p.canvas(2)), hit:fr.map(p=>p.canvas(2,"#ffffff"))}; };
 const noodle=(P,cx,cy,f)=>{ for(let i=0;i<14;i++) P.set(cx-6+i,cy-8+Math.sin(i*.9+f)*1.4,"#ffe9a8"); P.rect(cx+4,cy+3,3,3,"#4fb35a"); };
 const mut=mk(makeMutant,4), egg=mk(f=>{ const P=new Pix(22,26); blob(P,11,14,th=>ellR(.86,1.1,8.6)(th)+(Math.sin(th)<0?-.6:0),["#a8894e","#dcc28a","#f6e6bd","#ffffff"]); outline(P,K_OUT); for(const [x,y] of [[7,11],[13,15],[9,18],[14,9]]) P.rect(x,y,2,2,"#d86a7c"); if(f) line(P,7,13,10,15+f,K_OUT); return P; });
 // 장마다 같은 역할(기본·빠름·단단·사격·돌진·분열)을 다른 미생물이 맡아요
 SPR.sets=[
  {bact:mk(f=>rod(f,["#14705c","#23a884","#66dcb4","#c9ffe9"])), virus:mk(f=>spikeBall(f,["#274a9c","#4479dd","#8db6ff","#dfeaff"],"#ffd84a")), amoeba:mk(f=>lump(f,["#4c5f2a","#7c9440","#b2c868","#e9f5b5"],["#3c4d22","#5f7433"])),
   spore:mk(f=>mold(f,["#3b5a52","#5f8a7c","#93c2b0","#dcf5ea"])), phage:mk(f=>spiral(f,["#8a3d12","#d06a22","#f7a04e","#ffe0b0"])), split:mk(f=>rod(f,["#8a1f5c","#c83b8a","#f07bc0","#ffd3ef"],{divide:1,a:.82,b:.72})), mutant:mut, egg},
  {bact:mk(f=>cocci(f,["#a86a10","#e0a024","#ffcf5a","#fff1b8"])), virus:mk(f=>spikeBall(f,["#4a6c8c","#7fb0d6","#bfe2f7","#ffffff"],"#ff7b8a",8)), amoeba:mk(f=>lump(f,["#9c3714","#dd6226","#ff9a4e","#ffdca8"],["#b8451a","#7a2a0e"],noodle)),
   spore:mk(f=>mold(f,["#2f6b3a","#4f9a55","#8ccf7a","#dff7c4"],["#8a5a28","#b9803f","#dcae6c","#f5dcae"])), phage:mk(f=>spiral(f,["#6b2a2a","#b04a3f","#e6806a","#ffcdb8"])), split:mk(f=>rod(f,["#a8324a","#e2566f","#ff93a3","#ffdbe0"],{divide:1,a:.82,b:.72,fl:5})), mutant:mut, egg},
  {bact:mk(f=>rod(f,["#2d6b1e","#58a82e","#a0dd58","#ecffc0"],{fl:5,seed:9})), virus:mk(f=>spikeBall(f,["#7a1f9c","#b44be0","#e09bff","#f9e3ff"],"#7ff0ff",11)), amoeba:mk(f=>lump(f,["#8f8158","#c6b684","#eadfb6","#fffdf0"],["#7a6a3c","#a8945a"])),
   spore:mk(f=>mold(f,["#8a7a10","#c9b820","#f2e85a","#ffffd0"],["#4a7a1a","#78b02e","#b5e05a","#eaffb8"])), phage:mk(f=>spiral(f,["#1f6b5a","#35a888","#7fe6c4","#dbfff2"])), split:mk(f=>cocci(f,["#5a2390","#8a46cc","#c08aff","#ecd8ff"],[[-5,0],[5,0]])), mutant:mut, egg},
 ];
 SPR.mon=SPR.sets[0];
 SPR.chest=[0,1,2,3].map(f=>makeChest(f).canvas(2)); SPR.wbc=[0,1,2,3].map(f=>makeWBC(f).canvas(2)); SPR.rbc=makeRBC().canvas(2); SPR.sink=[0,1,2,3].map(f=>makeSink(f).canvas(2));
 // 내성 껍질: 육각형 조각이 몸을 두르는 고리 (뒤쪽 절반·앞쪽 절반)
 SPR.shell={}; for(const [k,c] of Object.entries(WCOL)) SPR.shell[k]=[false,true].map(front=>{ const P=new Pix(28,28); for(let i=0;i<8;i++){ const a=i/8*6.283+.2, s=Math.sin(a); if(front!==(s>-.15)) continue; const x=14+Math.cos(a)*11, y=14+s*11; P.rect(x-2,y-2,5,6,K_OUT); P.rect(x-1,y-1,3,3,c); P.set(x,y+2,c); P.set(x-1,y-1,"#ffffff"); } return P.canvas(2); });
}
function mobSet(type){ const s=SPR.sets[G?G.stageIdx:0]; return s[type]||s.bact; }
const MOB_COLS=[{bact:"#66dcb4",virus:"#8db6ff",amoeba:"#b2c868",spore:"#93c2b0",phage:"#f7a04e",split:"#f07bc0"},{bact:"#ffcf5a",virus:"#bfe2f7",amoeba:"#ff9a4e",spore:"#8ccf7a",phage:"#e6806a",split:"#ff93a3"},{bact:"#a0dd58",virus:"#e09bff",amoeba:"#eadfb6",spore:"#f2e85a",phage:"#7fe6c4",split:"#c08aff"}];
function mobCol(t){ return t==="mutant"?"#c66bff":t==="egg"?"#f6e6bd":(MOB_COLS[G?G.stageIdx:0][t]||"#ffffff"); }

// ---------- 보스 10종 + 레이드 보스 ----------
const BOSS_SWIRL=[["#23a884","#c9ffe9"],["#5f8a7c","#dff7c4"],["#7c9440","#e9f5b5"],["#e0a024","#fff1b8"],["#7fb0d6","#ffffff"],["#e2566f","#ffdbe0"],["#a8945a","#fffdf0"],["#58a82e","#ecffc0"],["#c8324a","#ffb0c0"],["#7a1fc4","#7dff9a"],["#7a1fc4","#7dff9a"],["#c8324a","#ffe6a0"]];
function crown(P,cx,y,big){ const C="#ffd84a",D="#c98a10",w=big?9:6; P.rect(cx-w,y+3,w*2+1,4,K_OUT); P.rect(cx-w+1,y+4,w*2-1,2,C); P.rect(cx-w+1,y+5,w*2-1,1,D); for(const dx of big?[-8,-4,0,4,8]:[-5,0,5]){ P.rect(cx+dx-1,y-(big&&dx===0?2:0),3,5+(big&&dx===0?2:0),K_OUT); P.rect(cx+dx,y+1-(big&&dx===0?2:0),1,3+(big&&dx===0?2:0),C); } P.set(cx,y+4,"#ff4b5c"); }
function ball(P,x,y,r,pal,line){ const Q=new Pix(P.w,P.h); blob(Q,x,y,()=>r,pal); outline(Q,line||K_OUT); for(let j=Math.max(0,Math.floor(y-r-2));j<Math.min(P.h,y+r+3);j++) for(let i=Math.max(0,Math.floor(x-r-2));i<Math.min(P.w,x+r+3);i++){ const c=Q.get(i,j); if(c) P.set(i,j,c); } }
function layer(P,fn){ const Q=new Pix(P.w,P.h); fn(Q); outline(Q,K_OUT); for(let i=0;i<Q.px.length;i++) if(Q.px[i]) P.px[i]=Q.px[i]; }
const BOSS_DRAW=[
 // 1 배양접시 대왕
 (P,cx,cy,f)=>{ layer(P,Q=>{ for(const s of [-1,1]) blob(Q,cx+s*17,cy+4+(f%2)*s,()=>3.6,["#14705c","#23a884","#66dcb4","#c9ffe9"]); });
  layer(P,Q=>{ blob(Q,cx,cy+1,ellR(1.18,.95,15),["#7fa6bf","#a9cbe0","#d3e9f5","#ffffff"]); blob(Q,cx,cy+1,ellR(1.18,.95,12.6),["#c98a2a","#e5ac45","#f7cc70","#ffe7ab"]);
   for(const [x,y,r,c] of [[-9,6,2.6,0],[9,7,2.2,1],[11,-3,1.8,0],[-11,-4,2,1],[1,10,2.4,0],[6,-9,1.7,1]]) blob(Q,cx+x,cy+y,()=>r,c?["#8a1f5c","#c83b8a","#f07bc0","#ffd3ef"]:["#14705c","#23a884","#66dcb4","#c9ffe9"]); });
  layer(P,Q=>{ const y=cy-17-(f%2)*2; Q.rect(cx-13,y,26,3,"#d3e9f5"); Q.rect(cx-13,y,26,1,"#ffffff"); Q.rect(cx-3,y-3,6,3,"#a9cbe0"); }); face(P,cx,cy,5,4,K_OUT,{mw:8,my:2}); },
 // 2 곰팡이 마법사
 (P,cx,cy,f)=>{ layer(P,Q=>{ line(Q,cx+17,cy+14,cx+19,cy-12,"#8a5a28"); line(Q,cx+18,cy+14,cx+20,cy-12,"#6b421a"); blob(Q,cx+19,cy-14,()=>4+(f%2)*.6,["#b8a410","#e6d83a","#fff88a","#ffffff"]); });
  layer(P,Q=>blob(Q,cx,cy+3,th=>12.5+.8*Math.sin(9*th+f)+(Math.sin(th)>.5?1.5:0),["#3b5a52","#5f8a7c","#93c2b0","#dcf5ea"])); const r=srand(4); for(let i=0;i<22;i++){ const a=r()*6.28,d=7+r()*6; P.set(cx+Math.cos(a)*d,cy+3+Math.sin(a)*d,i%2?"#dcf5ea":"#3b5a52"); }
  layer(P,Q=>{ for(let j=0;j<17;j++){ const w=j*.62, sx=cx+Math.sin((17-j)*.22)*(17-j)*.35+(f%2&&j<5?1:0); for(let i=-w;i<=w;i++) Q.set(sx+i,cy-25+j,i<-w*.3?"#8a5fe0":i<w*.4?"#6a40c4":"#4a2894"); } Q.rect(cx-15,cy-9,30,3,"#4a2894"); Q.rect(cx-15,cy-9,30,1,"#8a5fe0"); Q.rect(cx-10,cy-12,20,2,"#ffd84a"); });
  face(P,cx,cy+1,4.6,4,K_OUT,{mw:7,my:2}); },
 // 3 바이오필름 골렘
 (P,cx,cy,f)=>{ const pal=["#4c5f2a","#7c9440","#b2c868","#e9f5b5"], pal2=["#2f6b52","#48987a","#86d0b0","#dcfff0"]; for(const s of [-1,1]){ const d=(f%2)*s; ball(P,cx+s*18,cy+2+d,5,pal); ball(P,cx+s*19,cy+9+d,5.4,pal2); }
  for(const [x,y,r,k] of [[-9,-8,6,0],[0,-11,6.4,1],[9,-8,6,0],[-12,1,6,1],[12,1,6,0],[-9,10,6,0],[9,10,6,1],[0,12,6.4,0],[0,0,9.5,0]]) ball(P,cx+x,cy+y,r,k?pal2:pal,"#3c4d22");
  for(const [dx,l] of [[-8,4],[3,6],[10,3]]) for(let j=0;j<l+(f%2);j++) P.rect(cx+dx,cy+15+j,2,1,"#cfe88a"); outline(P,K_OUT); face(P,cx,cy-1,4.8,4,K_OUT,{eye:"#fff36b",mw:8,my:2}); },
 // 4 포도상구균 군단장
 (P,cx,cy,f)=>{ const pal=["#a86a10","#e0a024","#ffcf5a","#fff1b8"]; [[-6,-13],[6,-13],[-14,-6],[14,-6],[-15,4],[15,4],[-9,11],[9,11],[0,14],[0,-9],[-7,2],[7,2]].forEach(([x,y],i)=>ball(P,cx+x,cy+y+Math.sin(f*1.57+i)*.8,6,pal)); ball(P,cx,cy,9,pal); face(P,cx,cy-1,4.4,4,K_OUT,{mw:7,my:2});
  layer(P,Q=>{ Q.rect(cx-9,cy-23,18,4,"#b8322f"); Q.rect(cx-7,cy-27,14,4,"#d8453f"); Q.rect(cx-9,cy-20,18,1,"#ffd84a"); Q.rect(cx-1,cy-25,3,3,"#ffd84a"); }); },
 // 5 노로 바이러스 단장 (겨울에 강한 바이러스)
 (P,cx,cy,f)=>{ layer(P,Q=>{ for(let i=0;i<12;i++){ const a=i/12*6.283+f*.06; for(let w=-.07;w<=.07;w+=.035) line(Q,cx+Math.cos(a+w)*12,cy+Math.sin(a+w)*12,cx+Math.cos(a+w)*18,cy+Math.sin(a+w)*18,"#7fb0d6"); blob(Q,cx+Math.cos(a)*19,cy+Math.sin(a)*19,()=>2.3,["#4a6c8c","#7fb0d6","#bfe2f7","#ffffff"]); } });
  layer(P,Q=>blob(Q,cx,cy,th=>13.5+1.1*Math.cos(6*(th+.52)),["#4a7ca6","#7fb4de","#c2e6fb","#ffffff"])); for(let i=0;i<6;i++){ const a=i/6*6.283+.52; line(P,cx+Math.cos(a)*6,cy+Math.sin(a)*6,cx+Math.cos(a)*12,cy+Math.sin(a)*12,"#8fc2e6"); }
  layer(P,Q=>{ Q.rect(cx-12,cy+7,24,5,"#e2405a"); for(let i=0;i<24;i+=6) Q.rect(cx-12+i,cy+7,3,5,"#ffffff"); Q.rect(cx+7,cy+11,5,9+(f%2),"#e2405a"); Q.rect(cx+7,cy+14,5,2,"#fff"); }); face(P,cx,cy-3,4.8,4,K_OUT,{mw:7,my:1}); crown(P,cx,cy-21); },
 // 6 살모넬라 대장 (달걀 껍데기 투구)
 (P,cx,cy,f)=>{ for(let k=0;k<6;k++){ const a=Math.PI*(.25+k*.3)*1; for(let i=0;i<13;i++) P.rect(cx+Math.cos(a+1.2)*(13+i)+Math.sin(i*.8+f*1.57+k)*1.6, cy+2+Math.sin(a+1.2)*(10+i*.8),2,1,"#a8324a"); }
  layer(P,Q=>blob(Q,cx,cy+2,th=>13/Math.pow(Math.pow(Math.abs(Math.cos(th))*.78,3)+Math.pow(Math.abs(Math.sin(th))*.98,3),1/3),["#a8324a","#e2566f","#ff93a3","#ffdbe0"]));
  layer(P,Q=>{ for(let y=0;y<13;y++) for(let x=-14;x<=14;x++){ const e=(x/14.5)**2+((y-13)/14)**2; if(e<=1 && y<10+((Math.abs(x)+1)%5>2?2:-1)) Q.set(cx+x,cy-19+y,x<-5?"#fffaf0":x<5?"#f4e6cf":"#d8c3a0"); } }); P.rect(cx-5,cy-17,3,2,"#ffffff");
  face(P,cx,cy+1,5.4,4,K_OUT,{mw:9,my:2}); },
 // 7 충치 기사
 (P,cx,cy,f)=>{ layer(P,Q=>{ line(Q,cx+18,cy+17,cx+18,cy-16,"#f4f4f4"); line(Q,cx+19,cy+17,cx+19,cy-16,"#ff6a8a"); for(let j=-16;j<17;j+=5) Q.rect(cx+18,cy+j,2,2,"#ff6a8a"); blob(Q,cx+18.5,cy-19,()=>4.6,["#c22a5a","#ff5a8a","#ff9ab8","#ffffff"]); });
  layer(P,Q=>{ blob(Q,cx,cy-3,th=>ellR(1.1,.9,14)(th)+(Math.sin(th)<-.3?1.6*Math.abs(Math.cos(th*1)):0),["#8f8158","#cfc397","#f2ebcd","#ffffff"]); for(const s of [-1,1]) for(let j=0;j<13;j++) Q.rect(cx+s*7-4+(s>0?0:0)+Math.round(j*.15)*s,cy+6+j,8-Math.floor(j*.45),1,j%5===0?"#d8cda0":"#eee6c4"); });
  for(const [x,y,r] of [[-9,-9,3.4],[9,2,2.4],[7,-12,2]]) blob(P,cx+x,cy+y,()=>r,["#1a0f08","#3a2412","#573a1e","#7a5632"]); face(P,cx,cy-2,4.8,4,K_OUT,{eye:"#ffe66b",mw:8,my:2}); layer(P,Q=>{ Q.rect(cx-20,cy-2,7,12,"#7c8aa6"); Q.rect(cx-19,cy-1,5,10,"#b9c4da"); Q.rect(cx-17,cy+1,1,6,"#ff5a8a"); Q.rect(cx-19,cy+3,5,1,"#ff5a8a"); }); },
 // 8 헬리코박터 드릴
 (P,cx,cy,f)=>{ layer(P,Q=>{ for(let k=0;k<4;k++) for(let i=0;i<9;i++) Q.set(cx-6+k*4+Math.sin(i*.9+f*1.57+k)*2,cy-16-i,"#a0dd58"); for(let i=0;i<=90;i++){ const t=i/90, y=cy-14+t*32, amp=8*(1-t*.75), x=cx+Math.sin(t*12+f*1.57)*amp, r=7.2*(1-t*.72); for(let a=0;a<6.3;a+=.35) for(let d=0;d<=r;d+=1){ const px=Math.cos(a)*d, py=Math.sin(a)*d; Q.set(x+px,y+py*.8,px+py<-3?"#ecffc0":px+py<1.5?"#a0dd58":px+py<5?"#58a82e":"#2d6b1e"); } } });
  for(let i=0;i<6;i++){ const a=i*1.05+f*1.57; bossDrop(P,cx+Math.cos(a)*19,cy+6+Math.sin(a)*9,"#d8ff4a"); } const fx=cx+Math.sin(.12*12+f*1.57)*6; face(P,fx,cy-9,4,4,K_OUT,{mw:6,my:1}); crown(P,Math.round(fx),cy-23); },
 // 9 슈퍼박테리아
 (P,cx,cy,f)=>{ layer(P,Q=>{ for(let k=0;k<5;k++) for(let i=0;i<11;i++) Q.rect(cx-9+k*4.5+Math.sin(i*.8+f*1.57+k)*1.6,cy+13+i*.8,2,1,"#7a1430"); blob(Q,cx,cy,th=>15/Math.pow(Math.pow(Math.abs(Math.cos(th))*.95,3.4)+Math.pow(Math.abs(Math.sin(th))*.9,3.4),1/3.4),["#6b0f2a","#b0203f","#e8506a","#ffb0c0"]); });
  for(let i=0;i<4;i++) P.rect(cx-12,cy-10+i*7,24,1,"#7a1430"); layer(P,Q=>{ Q.rect(cx-16,cy-5,32,9,"#1a1426"); }); face(P,cx,cy-1,5.4,5,"#1a1426",{eye:"#ff4b5c",pupil:"#fff36b",mouth:false}); P.rect(cx-5,cy+8,10,3,K_OUT); for(let i=0;i<5;i++) P.rect(cx-5+i*2,cy+8,1,2,"#fff");
  for(let i=0;i<3;i++){ const a=i*2.1+f*.5, x=cx+Math.cos(a)*21, y=cy-2+Math.sin(a)*16; layer(P,Q=>{ Q.rect(x-4,y-2,4,4,"#ff5a5a"); Q.rect(x,y-2,4,4,"#ffffff"); }); line(P,x-1,y-2,x+1,y+2,K_OUT); } },
 // 10 내성왕 제로 (1편 쿠키 영상의 그 균)
 (P,cx,cy,f)=>{ layer(P,Q=>{ for(let j=0;j<26;j++){ const w=8+j*.5; for(let i=-w;i<=w;i++) Q.set(cx+i+Math.sin(j*.3+f*1.57)*1.2,cy-8+j,Math.abs(i)>w-2?"#ffd84a":j%7===0?"#4a1080":"#6a1aa8"); } });
  for(let i=0;i<8;i++){ const a=i/8*6.283+f*.12; line(P,cx+Math.cos(a)*12,cy+Math.sin(a)*12,cx+Math.cos(a)*17,cy+Math.sin(a)*17,K_OUT); P.rect(cx+Math.cos(a)*18-1,cy+Math.sin(a)*18-1,2,2,"#7dff9a"); }
  layer(P,Q=>blob(Q,cx,cy,th=>13.6+.6*Math.sin(5*th+f*1.57),["#0f4a2a","#1f8f4a","#4fd36b","#c9ffd4"]));
  for(const [x,y] of [[-8,-6],[8,-6],[-9,5],[9,5],[0,10]]){ layer(P,Q=>{ for(let j=-3;j<=3;j++){ const w=3-Math.max(0,Math.abs(j)-1); Q.rect(cx+x-w,cy+y+j,w*2+1,1,j<0?"#8a8fb0":"#5d6184"); } }); P.set(cx+x-1,cy+y-2,"#ffffff"); }
  face(P,cx,cy-1,4.8,5,"#06140b",{eye:"#ff3b4e",pupil:"#fff36b",mw:9,my:2}); crown(P,cx,cy-22,true);
  ["#ff5a6b","#6fb8ff","#ffe14a"].forEach((c,i)=>{ const a=i*2.09+f*.52, x=cx+Math.cos(a)*23, y=cy+Math.sin(a)*17; layer(P,Q=>{ for(let j=-4;j<=4;j++){ const w=j<1?3:4-j; Q.rect(x-w,y+j,w*2+1,1,c); } }); P.rect(x-2,y-3,1,3,"#fff"); }); },
 // 11 제로 군체 (반 레이드)
 (P,cx,cy,f)=>{ const g=["#0f4a2a","#1f8f4a","#4fd36b","#c9ffd4"], v=["#3b0f6b","#6a1aa8","#a04be8","#e6c2ff"]; for(let i=0;i<16;i++){ const a=i/16*6.283, d=17+Math.sin(f*1.57+i*1.3)*1.4; ball(P,cx+Math.cos(a)*d,cy+Math.sin(a)*d*.9,4.6,i%2?g:v); } for(let i=0;i<9;i++){ const a=i/9*6.283+.2; ball(P,cx+Math.cos(a)*10.5,cy+Math.sin(a)*9.5,5.4,i%2?v:g); } ball(P,cx,cy,9.5,g); face(P,cx,cy-1,4.4,5,"#06140b",{eye:"#ff3b4e",pupil:"#fff36b",mw:9,my:2}); crown(P,cx,cy-24,true); },
 // 12 공통 조상 루카 (숨은 보스)
 (P,cx,cy,f)=>{ const m=["#5a1230","#a8324a","#f08a4a","#ffe6a0"], g=["#3a0f4a","#6a1f7a","#b04ab8","#ffc8f6"];
  layer(P,Q=>{ for(let i=0;i<10;i++){ const a=i/10*6.283+f*.16, d=19+Math.sin(f*1.57+i*2)*1.5; line(Q,cx+Math.cos(a)*13,cy+Math.sin(a)*12,cx+Math.cos(a+.25)*d,cy+Math.sin(a+.25)*d*.95,"#f08a4a"); blob(Q,cx+Math.cos(a+.25)*d,cy+Math.sin(a+.25)*d*.95,()=>1.9,m); } });
  layer(P,Q=>{ blob(Q,cx,cy,th=>15.5+.9*Math.cos(5*th+f*1.57),m); blob(Q,cx,cy+1,()=>11.5,g); for(let y=-10;y<=10;y++){ const w=Math.sin(y*.55+f*1.57)*5; if(y%3===0) line(Q,cx-w,cy+12+y*.15,cx+w,cy+12+y*.15,"#ffe6a0"); } for(let x=-10;x<=10;x++){ const w=Math.sin(x*.6+f*1.57)*2.6; Q.set(cx+x,cy+8+w,"#7df0ff"); Q.set(cx+x,cy+8-w,"#ffe14a"); } });
  face(P,cx,cy-3,4.6,5,"#1a0410",{eye:"#ffe14a",pupil:"#ffffff",mw:7,my:1}); crown(P,cx,cy-23,true); },
];
function bossDrop(P,x,y,c){ P.rect(x-1,y-1,3,3,c); P.set(x,y-2,c); P.set(x-1,y-1,"#ffffff"); }
function makeBoss(k,f){
 const N=56, P=new Pix(N,N), cx=28, cy=30, base=13, sw=BOSS_SWIRL[k-1];
 const ring=front=>{ for(let a=0;a<6.283;a+=.03){ const s=Math.sin(a); if(front!==(s>0)) continue; if(((a*6/Math.PI+f*1.5)%2)>=1.2) continue; P.set(cx+Math.cos(a)*19,cy+base+4+s*4.2,(Math.floor(a*10+f)%3===0)?sw[1]:sw[0]); } };
 ring(false); BOSS_DRAW[k-1](P,cx,cy,f); ring(true); return P;
}

// ---------- 배경: 1장 과학실 · 2장 급식실 · 3장 몸속 ----------
function drawLabChunk(c,ch,R){       // 1년 사이 새 단장한 과학실: 청록 바닥과 LED 줄
 const T=64; for(let j=0;j<CHUNK/T;j++) for(let i=0;i<CHUNK/T;i++){ const v=R(), b=v<.33?"#1f4a55":v<.66?"#22505b":"#1c444f"; pr(c,i*T,j*T,T,T,"#12313a"); pr(c,i*T+2,j*T+2,T-4,T-4,b); pr(c,i*T+2,j*T+2,T-4,2,"#33707c"); if(R()<.16) for(let k=0;k<4;k++) pr(c,i*T+10+k*8,j*T+44,4,2,"#2b606c"); if(R()<.07){ c.fillStyle="rgba(102,220,180,.20)"; c.beginPath(); c.arc(i*T+32,j*T+32,16+R()*10,0,7); c.fill(); } }
 if(R()<.5){ const x=64*Math.floor(R()*8); pr(c,x,0,4,CHUNK,"#3fd6c6"); pr(c,x-2,0,2,CHUNK,"#1a5b62"); pr(c,x+4,0,2,CHUNK,"#1a5b62"); for(let k=0;k<3;k++) ch.lights.push({x:ch.x+x+2,y:ch.y+90+k*170,r:90,col:"rgba(63,214,198,"}); }
 const placed=[]; for(let k=0;k<14&&placed.length<4;k++){ const type=["bench","bench","incub","sink","bench","board","papers","bench"][Math.floor(R()*8)]; const x=20+R()*(CHUNK-190), y=20+R()*(CHUNK-110); if(placed.some(p=>Math.abs(p[0]-x)<180&&Math.abs(p[1]-y)<100)) continue; placed.push([x,y]);
  if(type==="incub"){ shadow(c,x,y,76,62); pr(c,x,y,76,62,"#0d0f17"); pr(c,x+2,y+2,72,58,"#dbe6ee"); pr(c,x+8,y+10,44,42,"#14323a"); pr(c,x+12,y+14,36,34,"#1f5a4a"); for(let q=0;q<3;q++){ pr(c,x+14+q*11,y+38,9,4,"#bfe7f5"); pr(c,x+15+q*11,y+36,7,2,"#66dcb4"); } pr(c,x+58,y+12,10,6,"#ff4b5c"); pr(c,x+58,y+24,10,4,"#9fb0bd"); pr(c,x+58,y+32,10,4,"#9fb0bd"); pr(c,x+30,y+14,2,14,"#eaf8ff"); pr(c,x+32,y+24,8,2,"#eaf8ff"); ch.lights.push({x:ch.x+x+30,y:ch.y+y+30,r:100,col:"rgba(102,220,180,",f:true}); }
  else if(type==="board"){ shadow(c,x,y,120,54); pr(c,x,y,120,54,"#0d0f17"); pr(c,x+3,y+3,114,48,"#10243a"); ["#ff5a6b","#6fb8ff","#ffe14a"].forEach((q,i)=>{ let yy=y+40-i*6; for(let s=0;s<14;s++){ pr(c,x+10+s*7,yy,6,2,q); yy-=(R()-.35)*7; yy=Math.max(y+8,Math.min(y+46,yy)); } }); ch.lights.push({x:ch.x+x+60,y:ch.y+y+26,r:110,col:"rgba(111,184,255,"}); }
  else labProp(c,ch,type,x,y,R); }
 ch.lights.push({x:ch.x+60+R()*(CHUNK-120), y:ch.y+60+R()*(CHUNK-120), r:190, col:"rgba(190,240,255,"});
}
function drawCafeChunk(c,ch,R){      // 급식실: 체크무늬 바닥, 긴 식탁과 식판, 엎질러진 국물
 const T=32; for(let j=0;j<16;j++) for(let i=0;i<16;i++){ const d=(i+j)%2, v=R(); pr(c,i*T,j*T,T,T,"#3a2a20"); pr(c,i*T+1,j*T+1,T-2,T-2,d?(v<.5?"#6b5140":"#705643"):(v<.5?"#8a6d52":"#8f7257")); pr(c,i*T+2,j*T+2,T-4,2,d?"#7a5d49":"#a08062"); if(R()<.06) pr(c,i*T+8+R()*14,j*T+8+R()*14,4,2,"#e8d9a8"); }
 const tray=(x,y)=>{ pr(c,x,y,40,26,"#3a3f4a"); pr(c,x+2,y+2,36,22,"#c3ccd6"); pr(c,x+4,y+4,10,8,"#8a949f"); pr(c,x+5,y+5,8,6,"#e0532a"); pr(c,x+16,y+4,9,8,"#8a949f"); pr(c,x+17,y+5,7,6,"#5fae4a"); pr(c,x+27,y+4,9,8,"#8a949f"); pr(c,x+28,y+5,7,6,"#f0c64a"); pr(c,x+4,y+14,15,9,"#8a949f"); pr(c,x+5,y+15,13,7,"#fbfaf2"); pr(c,x+21,y+14,15,9,"#8a949f"); pr(c,x+22,y+15,13,7,"#c8742a"); };
 const placed=[]; for(let k=0;k<16&&placed.length<4;k++){ const ty=["table","table","table","spill","veg","pot"][Math.floor(R()*6)], x=16+R()*(CHUNK-230), y=20+R()*(CHUNK-120); if(placed.some(p=>Math.abs(p[0]-x)<220&&Math.abs(p[1]-y)<105)) continue; placed.push([x,y]);
  if(ty==="table"){ shadow(c,x,y,200,62); pr(c,x,y,200,62,"#1d120b"); pr(c,x+2,y+2,196,58,"#e0e6df"); pr(c,x+2,y+2,196,4,"#ffffff"); pr(c,x+2,y+52,196,8,"#9fb0a6"); for(let i=0;i<4;i++) if(R()<.75) tray(x+8+i*48,y+(R()<.5?8:24)); for(let i=0;i<4;i++){ c.fillStyle="#1d120b"; c.beginPath(); c.arc(x+28+i*48,y+78,11,0,7); c.fill(); c.fillStyle="#3f8fc4"; c.beginPath(); c.arc(x+28+i*48,y+77,9,0,7); c.fill(); c.fillStyle="#6db6e4"; c.beginPath(); c.arc(x+26+i*48,y+74,4,0,7); c.fill(); } }
  else if(ty==="spill"){ for(let i=0;i<8;i++){ c.fillStyle="#a8441a"; c.beginPath(); c.arc(x+44+Math.cos(i*.8)*26,y+36+Math.sin(i*.8)*13,11+R()*13,0,7); c.fill(); } for(let i=0;i<5;i++){ c.fillStyle="#d8692a"; c.beginPath(); c.arc(x+44+Math.cos(i*1.3)*14,y+35+Math.sin(i*1.3)*7,9+R()*6,0,7); c.fill(); } for(let i=0;i<10;i++) pr(c,x+14+R()*60,y+18+R()*34,i%3?4:6,i%3?4:2,i%3?"#5fae4a":"#ffe9a8"); pr(c,x+30,y+26,6,2,"#ffd8a8"); }
  else if(ty==="veg"){ shadow(c,x,y,64,46); pr(c,x,y,64,46,"#1d120b"); pr(c,x+2,y+2,60,42,"#a8743a"); for(let i=0;i<9;i++){ const vx=x+12+(i%3)*19, vy=y+12+Math.floor(i/3)*11; c.fillStyle=["#e8532a","#5fae4a","#f0c64a"][(i+Math.floor(R()*3))%3]; c.beginPath(); c.arc(vx,vy,7,0,7); c.fill(); pr(c,vx-3,vy-4,2,2,"#fff3d0"); } pr(c,x+2,y+34,60,4,"#7a5126"); }
  else { shadow(c,x,y,70,58); c.fillStyle="#1d120b"; c.beginPath(); c.arc(x+35,y+30,31,0,7); c.fill(); c.fillStyle="#aeb8c2"; c.beginPath(); c.arc(x+35,y+30,29,0,7); c.fill(); c.fillStyle="#6f7a86"; c.beginPath(); c.arc(x+35,y+30,24,0,7); c.fill(); c.fillStyle="#d8692a"; c.beginPath(); c.arc(x+35,y+31,22,0,7); c.fill(); for(let i=0;i<7;i++) pr(c,x+20+R()*28,y+16+R()*26,4,4,i%2?"#5fae4a":"#ffe9a8"); ch.vents.push({x:ch.x+x+35,y:ch.y+y+22}); ch.lights.push({x:ch.x+x+35,y:ch.y+y+30,r:100,col:"rgba(255,160,80,",f:true}); } }
 for(let k=0;k<2;k++) ch.lights.push({x:ch.x+60+R()*(CHUNK-120), y:ch.y+60+R()*(CHUNK-120), r:190, col:"rgba(255,226,170,"});
}
function drawBodyChunk(c,ch,R){      // 몸속: 융털과 핏줄이 보이는 점막
 c.fillStyle="#6b1a2b"; c.fillRect(0,0,CHUNK,CHUNK);
 for(let j=0;j<CHUNK;j+=16) for(let i=0;i<CHUNK;i+=16){ const v=R(); if(v<.5) pr(c,i+R()*6,j+R()*6,10,6,v<.25?"#751f31":"#611525"); }
 for(let k=0;k<4;k++){ let x=R()*CHUNK,y=R()*CHUNK,a=R()*6.28; for(let i=0;i<46;i++){ a+=(R()-.5)*.7; x+=Math.cos(a)*6; y+=Math.sin(a)*6; if(x<8||y<8||x>CHUNK-12||y>CHUNK-12) break; const w=Math.max(2,8-i*.12); pr(c,x-w/2,y-w/2,w,w,k%3===0?"#3a2a6b":"#94213a"); if(i%3===0) pr(c,x-w/2,y-w/2,2,2,k%3===0?"#5b48a0":"#c8405a"); } }
 const placed=[]; for(let k=0;k<30&&placed.length<9;k++){ const r=20+R()*24, x=46+R()*(CHUNK-92), y=46+R()*(CHUNK-92); if(placed.some(p=>Math.hypot(p[0]-x,p[1]-y)<p[2]+r+16)) continue; placed.push([x,y,r]);
  c.fillStyle="rgba(40,0,10,.45)"; c.beginPath(); c.ellipse(x+5,y+9,r,r*.82,0,0,7); c.fill(); [["#541022",1],["#a3324a",.93],["#c4506a",.74],["#dd7a8c",.46]].forEach(([q,s])=>{ c.fillStyle=q; c.beginPath(); c.ellipse(x-(1-s)*r*.35,y-(1-s)*r*.4,r*s,r*.82*s,0,0,7); c.fill(); }); pr(c,x-r*.45,y-r*.45,6,4,"#ffc4cc"); if(R()<.35){ c.fillStyle="#3b0a18"; c.beginPath(); c.arc(x,y,r*.28,0,7); c.fill(); ch.pools.push({x:ch.x+x,y:ch.y+y,r:r*.4}); } }
 for(let k=0;k<2;k++) ch.lights.push({x:ch.x+60+R()*(CHUNK-120), y:ch.y+60+R()*(CHUNK-120), r:200, col:"rgba(255,120,140,", f:true});
}
function drawFloorFx(chs){ if(G.stage.theme!=="body") return; const b=Math.pow(Math.max(0,Math.sin(G.t*5.2)),8); for(const ch of chs) for(const p of ch.pools){ ctx.globalAlpha=.15+.35*b; ctx.fillStyle="#ff8fa0"; ctx.beginPath(); ctx.arc(p.x,p.y,p.r*(1.6+b*.5),0,7); ctx.fill(); } ctx.globalAlpha=1; }   // 두근거리는 샘
function newMote(anywhere){
 const th=G.stage.theme, p=G.p, x=p.x+rnd(-VW*.6,VW*.6), y=p.y+rnd(-VH*.6,VH*.6);
 if(th==="body") return {rbc:true,x:anywhere?x:p.x-VW*.6,y,vx:rnd(40,75),vy:rnd(-8,8),life:rnd(14,26),ph:Math.random()*6,w:rnd(1,2),z:rnd(.7,1.15)};
 if(th==="cafe") return {x,y,vx:rnd(-6,6),vy:rnd(-22,-8),life:rnd(4,8),ph:Math.random()*6,w:rnd(1,3),col:Math.random()<.5?"#ffe9c0":"#fff",s:2};
 return {x,y,vx:rnd(-8,8),vy:rnd(-6,2),life:rnd(4,9),ph:Math.random()*6,w:rnd(1,3),col:"#aef5ea",s:2};
}
function drawRBC(m){ const w=SPR.rbc.width*m.z, h=SPR.rbc.height*m.z*(.55+.45*Math.abs(Math.sin(m.ph*.5))); ctx.globalAlpha=.42; ctx.drawImage(SPR.rbc,m.x-w/2,m.y-h/2,w,h); }

// ---------- 내성 껍질·변이균 표시 ----------
function drawShell(e,front){ const im=SPR.shell[e.res]; if(!im) return; const D=(e.type==="mutant"?e.r*3.4:e.r*3.1)*(e.small?.8:1); if(e.resHit>0) ctx.globalAlpha=1; else ctx.globalAlpha=.92; ctx.drawImage(im[front?1:0],e.x-D/2,e.y-D/2,D,D); ctx.globalAlpha=1;
 if(front&&e.resHit>0){ ctx.globalAlpha=e.resHit/.15*.6; ctx.strokeStyle=WCOL[e.res]; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(e.x,e.y,e.r*1.7,0,7); ctx.stroke(); ctx.globalAlpha=1; } }
function drawBossShell(e){ const R=e.r*1.55, c=WCOL[e.res], t=G.t; ctx.save(); ctx.translate(e.x,e.y); ctx.rotate(t*.5); for(let i=0;i<12;i++){ ctx.save(); ctx.rotate(i/12*6.283); ctx.translate(R,0); ctx.fillStyle="#120c1d"; ctx.fillRect(-6,-10,12,20); ctx.fillStyle=c; ctx.globalAlpha=e.resHit>0?1:.85; ctx.fillRect(-4,-8,8,16); ctx.fillStyle="#fff"; ctx.fillRect(-4,-8,3,5); ctx.restore(); } ctx.restore();
 ctx.font="bold 16px 'Do Hyeon', sans-serif"; ctx.textAlign="center"; const tx=`${wIcon(e.res)} 안 통함!`, y=e.y+R+(shielded(e)?42:22), w=ctx.measureText(tx).width+16; ctx.fillStyle="#120c1d"; ctx.fillRect(e.x-w/2,y-16,w,22); ctx.strokeStyle=c; ctx.lineWidth=2; ctx.strokeRect(e.x-w/2,y-16,w,22); ctx.fillStyle="#ff9a9a"; ctx.fillText(tx,e.x,y); }
// 내 머리 위 말풍선: 주력이 안 통할 때 무엇으로 바꿀지 알려 줘요
function drawSwapHint(){ const k=needSwap(); if(!k) return; const p=G.p, n=Object.keys(G.weapons).indexOf(k)+1, tx=`${wIcon(G.main)}✕  →  ${wIcon(k)}${isTouch()?"":` [${n}]`}`; ctx.save(); ctx.font="bold 17px 'Do Hyeon', sans-serif"; ctx.textAlign="center"; const w=ctx.measureText(tx).width+18, y=p.y-62+Math.sin(G.t*8)*3; ctx.fillStyle="#221430"; ctx.strokeStyle="#ffd84a"; ctx.lineWidth=3; ctx.beginPath(); ctx.rect(p.x-w/2,y-18,w,26); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(p.x-6,y+8); ctx.lineTo(p.x,y+16); ctx.lineTo(p.x+6,y+8); ctx.fill(); ctx.fillStyle="#fff"; ctx.fillText(tx,p.x,y+1); ctx.restore(); }
function drawMutantTag(e){ const y=e.y-e.r-20+Math.sin(G.t*5)*2; ctx.font="bold 13px 'Do Hyeon', sans-serif"; ctx.textAlign="center"; ctx.fillStyle="#1b0430"; ctx.fillRect(e.x-27,y-13,54,18); ctx.strokeStyle="#c66bff"; ctx.lineWidth=2; ctx.strokeRect(e.x-27,y-13,54,18); ctx.fillStyle="#f2d1ff"; ctx.fillText("변이균",e.x,y+1); const bw=e.r*2; ctx.fillStyle="#14101f"; ctx.fillRect(e.x-bw/2-1,y+8,bw+2,6); ctx.fillStyle="#c66bff"; ctx.fillRect(e.x-bw/2,y+9,bw*Math.max(0,e.hp/e.maxhp),4); }
function drawExtras(){
 for(const s of G.sinks){ const im=SPR.sink[Math.floor(G.t*6)%4]; ctx.globalAlpha=.25+.1*Math.sin(G.t*4); ctx.fillStyle="#7fe0ff"; ctx.beginPath(); ctx.arc(s.x,s.y,40,0,7); ctx.fill(); ctx.globalAlpha=1; ctx.drawImage(im,s.x-32,s.y-36); ctx.font="13px 'Do Hyeon', sans-serif"; ctx.textAlign="center"; ctx.fillStyle="#000"; ctx.fillText("손 씻기",s.x+1,s.y+39); ctx.fillStyle="#d8f6ff"; ctx.fillText("손 씻기",s.x,s.y+38); }
 for(const w of G.wbc){ const im=SPR.wbc[Math.floor(G.t*5+w.seed)%4], k=Math.min(1,w.t/.4,w.life/.6), D=62*k*(w.eat>0?1.18:1); ctx.fillStyle="rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(w.x,w.y+24*k,22*k,6*k,0,0,7); ctx.fill(); ctx.drawImage(im,w.x-D/2,w.y-D/2,D,D*im.height/im.width); }
 drawUV(); drawSwapHint();
 if(G.ambush>0){ const p=G.p, a=Math.min(1,G.ambush); ctx.save(); ctx.globalAlpha=.55*a; ctx.strokeStyle=WCOL[G.main]; ctx.lineWidth=3; for(let i=0;i<3;i++){ const q=G.t*5+i*2.09; ctx.beginPath(); ctx.arc(p.x,p.y,30,q,q+1.1); ctx.stroke(); } ctx.restore(); }
}
