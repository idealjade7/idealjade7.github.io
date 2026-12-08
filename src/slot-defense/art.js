// =====================================================================
//  새 그림: 슬롯 아이콘 · 오개념 몬스터 · 보스 · 직업별 강화 모습
// =====================================================================
function fillPoly(P, pts, c){
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; for(const [x,y] of pts){ x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,y); y1=Math.max(y1,y); }
 for(let y=Math.floor(y0);y<=y1;y++) for(let x=Math.floor(x0);x<=x1;x++){ const px=x+.5, py=y+.5; let ins=false;
  for(let i=0,j=pts.length-1;i<pts.length;j=i++){ const [xi,yi]=pts[i],[xj,yj]=pts[j]; if(((yi>py)!==(yj>py)) && (px<(xj-xi)*(py-yi)/(yj-yi)+xi)) ins=!ins; }
  if(ins) P.set(x,y,typeof c==="function"?c(x,y):c); }
}
function ell(P,cx,cy,rx,ry,c){ for(let y=Math.floor(cy-ry);y<=cy+ry;y++) for(let x=Math.floor(cx-rx);x<=cx+rx;x++){ const dx=(x+.5-cx)/rx, dy=(y+.5-cy)/ry; if(dx*dx+dy*dy<=1) P.set(x,y,typeof c==="function"?c(x,y,dx,dy):c); } }
function thick(P,x0,y0,x1,y1,w,c){ for(let k=0;k<w;k++) line(P,x0+k*.6,y0,x1+k*.6,y1,c); }
const shade3=(a,b,c)=>(x,y,dx,dy)=>{ const I=-dx*.55-dy*.7; return I>.35?c:I>-.25?b:a; };

// ---------------- 슬롯 아이콘 (16×16) ----------------
function iconPix(sym){
 const P=new Pix(16,16);
 if(sym==="warrior"){        // 검
  for(let t=0;t<10;t++){ P.set(5+t,10-t,"#eef4fc"); P.set(6+t,10-t,"#9fb0c8"); }
  P.set(15,0,"#ffffff"); P.set(14,0,"#ffffff");
  line(P,2,8,7,13,"#ffcf3f"); line(P,3,8,8,13,"#e0a400");
  P.set(4,11,"#7a4a24"); P.set(3,12,"#7a4a24"); P.set(2,13,"#5a3418"); P.rect(0,14,2,2,"#ffcf3f");
 } else if(sym==="shield"){   // 방패
  // 빨강·하양이 엇갈린 기사 방패 (은색 테두리)
  fillPoly(P,[[1,0.5],[15,0.5],[15,8],[8,15.6],[1,8]],(x,y)=>x<8?"#c4cad4":"#8e96a4");
  fillPoly(P,[[2.5,2],[13.5,2],[13.5,7.8],[8,13.8],[2.5,7.8]],(x,y)=>((x<8)===(y<7))?"#d0182c":"#ffffff");
  for(let x=3;x<8;x++) P.set(x,2,"#e8404f");
 } else if(sym==="archer"){   // 활
  for(let y=1;y<15;y++){ const x=Math.round(3+4.2*Math.pow((y-7.5)/6.5,2)); P.set(x,y,"#b8743a"); P.set(x+1,y,"#7a4a24"); }
  line(P,7,1,7,14,"#f2f2f7");
  line(P,1,8,12,8,"#d8c0a0"); fillPoly(P,[[12,6],[15.5,8.5],[12,11]],"#cfd8e6");
  P.rect(0,6,3,1,"#ff6b8a"); P.rect(0,9,3,1,"#ff6b8a"); P.set(1,7,"#ff6b8a");
 } else if(sym==="mage"){     // 마법봉
  thick(P,2,14,9,7,2,"#8a5a2c");
  ell(P,11.5,4.5,3,3,shade3("#3a8ad0","#7ff3ff","#e0fdff")); P.set(10,3,"#ffffff");
  for(const [x,y] of [[15,1],[8,1],[15,8]]){ P.set(x,y,"#fff3a0"); }
 } else if(sym==="spear"){    // 창
  line(P,1,15,11,5,"#8a5a2c"); line(P,2,15,12,5,"#5a3a1c");
  fillPoly(P,[[10,6],[15.5,0.5],[13,7.5]],"#eef4fc"); fillPoly(P,[[10,6],[13,7.5],[11.5,8.5]],"#9fb0c8");
  P.rect(9,7,3,2,"#ffcf3f"); fillPoly(P,[[7,8],[10,10],[5,12]],"#e0463a");
 } else if(sym==="cleric"){   // 성서
  // 노란 표지의 성서 (흰 책장 + 진한 십자가)
  P.rect(2,2,12,12,"#c98a00"); P.rect(3,3,10,10,"#ffd23f"); P.rect(3,3,10,1,"#fff09a");
  P.rect(13,3,1,11,"#fbf6ea"); P.rect(2,13,12,1,"#fbf6ea"); P.rect(14,4,1,10,"#d8cfb8");
  P.rect(7,4,2,8,"#7a3a10"); P.rect(5,6,6,2,"#7a3a10");
  P.rect(3,3,1,10,"#b07800");
  for(const [x,y] of [[1,1],[14,1],[15,6]]) P.set(x,y,"#fff3a0");
 } else if(sym==="wild"){     // 빛나는 별(지연쌤)
  const pts=[]; for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?3.1:7.6; pts.push([7.5+Math.cos(a)*r, 8.2+Math.sin(a)*r]); }
  fillPoly(P,pts,(x,y)=>{ const d=Math.hypot(x+.5-7.5,y+.5-8.2); return d<2.2?"#ffffff":d<4?"#fff3a0":"#ffcf3f"; });
 }
 outline(P,K_OUT);
 return P;
}

// ---------------- 오개념 몬스터 ----------------
function makeSlime(f){      // 물음표 슬라임 (기본)
 const P=new Pix(24,24), cx=12, cy=15, sq=(f%2)?.6:0;
 const pal=["#1f8a6a","#36c08f","#7bf0c0","#d9fff0"];
 const pts=blob(P,cx,cy,th=>{ const b=Math.sin(th)>0?6.2:7.2; return b+.4*Math.sin(th*4+f); },pal,1.15+sq*.1,1-sq*.12);
 for(let x=4;x<21;x++) for(let y=20;y<24;y++) P.set(x,y,null);
 P.rect(5,19,15,1,"#1f8a6a");
 outline(P,K_OUT);
 // 머리 위 물음표
 const qy=f%2?0:1, qc="#ffd84a";
 P.rect(10,qy,4,1,qc); P.set(14,qy+1,qc); P.set(13,qy+2,qc); P.set(12,qy+3,qc); P.set(12,qy+5,qc);
 face(P,cx,cy+.5,2.6,2,K_OUT,{mw:3});
 P.set(cx-4,cy-3,"#ffffff"); P.set(cx-3,cy-4,"#ffffff");
 return P;
}
function makeAtom(f){       // 폭주 전자 (빠름)
 const P=new Pix(26,26), cx=13, cy=13;
 const ring=(rot,c)=>{ for(let a=0;a<Math.PI*2;a+=.04){ const x=Math.cos(a)*11, y=Math.sin(a)*4.2; P.set(cx+x*Math.cos(rot)-y*Math.sin(rot), cy+x*Math.sin(rot)+y*Math.cos(rot), c); } };
 ring(.6,"#5fc8ff"); ring(-.6,"#5fc8ff");
 blob(P,cx,cy,()=>5.4,["#a8241a","#e8462f","#ff8a5a","#ffd0b0"]);
 outline(P,"#2a0606");
 face(P,cx,cy+.3,2.2,2,"#2a0606",{mw:3});
 for(const [rot,ph] of [[.6,0],[-.6,Math.PI]]){ const a=f*1.4+ph, x=Math.cos(a)*11, y=Math.sin(a)*4.2; const ex=cx+x*Math.cos(rot)-y*Math.sin(rot), ey=cy+x*Math.sin(rot)+y*Math.cos(rot); P.rect(ex-1,ey-1,3,3,"#e0fdff"); P.set(ex,ey,"#ffffff"); }
 return P;
}
function makeRock(f){       // 운석 골렘 (튼튼함)
 const P=new Pix(32,28), cx=16, cy=15;
 const rr=srand(11);
 const R=th=>9.6+1.3*Math.sin(th*3+.7)+.9*Math.sin(th*5)+.4*Math.sin(th*9);
 blob(P,cx,cy,R,["#3d3440","#5f5363","#857a8a","#b8aebb"],1.12,.95);
 // 마그마 균열
 const crack=[[8,12,12,15],[12,15,11,19],[20,9,23,13],[23,13,21,17],[15,20,19,21]];
 for(const [a,b,c,d] of crack){ line(P,a,b,c,d,(f%2)?"#ffb347":"#ff7a2a"); }
 for(let i=0;i<4;i++){ const x=8+rr()*16, y=8+rr()*12; P.set(x,y,"#3d3440"); P.set(x+1,y,"#2a2230"); }
 // 짧은 팔
 P.rect(4,17-(f%2),3,4,"#5f5363"); P.rect(26,17-((f+1)%2),3,4,"#5f5363");
 outline(P,"#140f18");
 face(P,cx-1,cy-1,3.4,3,"#140f18",{mw:5,eye:"#ffd36a",pupil:"#140f18"});
 return P;
}
function makeFlask(f){      // 산성 플라스크 (원거리)
 const P=new Pix(24,30), G1="#cfe8f5", G2="#9cc4dc";
 P.rect(9,2,6,2,"#9a6a3a"); P.rect(9,2,6,1,"#c08a50");   // 코르크
 P.rect(9,4,6,7,G1); P.rect(13,4,2,7,G2);
 fillPoly(P,[[9,10],[15,10],[21,24],[3,24]],(x,y)=>y>=15?(x>14?"#7a2fc0":"#a64aff"):(x>14?G2:G1));
 P.rect(3,24,19,1,"#7a2fc0");
 for(const [x,y] of [[8,20],[12,17],[15,21],[10,22]]) P.set(x,y+((f+x)%2),"#e8c8ff");
 // 다리
 P.rect(7,25,2,3+(f%2),"#5a4a6e"); P.rect(15,25,2,3+((f+1)%2),"#5a4a6e");
 outline(P,K_OUT);
 P.set(10,6,"#ffffff"); P.set(10,7,"#ffffff");
 face(P,12,14,2.4,2,K_OUT,{mw:3});
 // 위로 피어오르는 거품
 const by=f%2; P.set(16,1-by+1,"#c890ff"); P.set(17,0+by,"#e8c8ff");
 return P;
}
function makeRobot(f){      // 녹슨 로봇 (철갑)
 const P=new Pix(26,30), S1="#8a94a8", S2="#b8c2d4", S3="#5e667c", RU="#a8642a";
 P.rect(12,0,1,4,S3); P.rect(11,0,3,2,(f%2)?"#ff4b5c":"#ffb0b8");   // 안테나
 P.rect(6,4,13,9,S1); P.rect(6,4,13,2,S2); P.rect(17,5,2,8,S3);
 P.rect(7,7,11,3,"#2a0a10"); P.rect(8,8,9,1,(f%2)?"#ff4b5c":"#ff8a8a");   // 붉은 눈 띠
 P.rect(5,14,15,9,S1); P.rect(5,14,15,1,S2); P.rect(18,14,2,9,S3);
 P.rect(9,16,7,5,S3); P.rect(10,17,5,3,"#ffcf3f"); P.set(12,18,"#fff3a0");
 for(const [x,y] of [[6,15],[18,15],[6,21],[18,21]]) P.set(x,y,"#dfe6f2");
 P.set(7,19,RU); P.set(8,20,RU); P.set(16,22,RU);
 P.rect(2,15+(f%2),3,6,S3); P.rect(20,15+((f+1)%2),3,6,S3);
 P.rect(7,23,4,4+(f%2),S3); P.rect(14,23,4,4+((f+1)%2),S3);
 outline(P,K_OUT);
 return P;
}
function makeMolecule(f){   // 분자 쌍둥이 (쓰러지면 원자 둘로 나뉨)
 const P=new Pix(32,24), b=(f%2);
 thick(P,11,12,21,12,3,"#dfe6f2");
 blob(P,9,12+b,()=>6.2,["#2462c4","#3f8ef0","#86c2ff","#d9eeff"]);
 blob(P,23,12-b,()=>6.2,["#b8361a","#ec5a2a","#ff9a5a","#ffe0b8"]);
 outline(P,K_OUT);
 face(P,9,12.5+b,2.2,2,K_OUT,{mw:3}); face(P,23,12.5-b,2.2,2,K_OUT,{mw:3});
 return P;
}
function makeAtomKid(f){    // 나뉜 원자
 const P=new Pix(16,16), b=f%2;
 blob(P,8,8+b,()=>5,["#5d2399","#8f49de","#bd86ff","#ead7ff"]);
 outline(P,K_OUT); face(P,8,8.5+b,2,2,K_OUT,{mw:2});
 return P;
}

// ---------------- 오개념 보스 (56×56) ----------------
function crown(P,cx,top){ const C1="#ffd84a", C2="#c98a10";
 P.rect(cx-6,top+3,13,4,K_OUT); P.rect(cx-5,top+4,11,2,C1); P.rect(cx-5,top+5,11,1,C2);
 for(const dx of [-5,0,5]){ P.rect(cx+dx-1,top,3,4,K_OUT); P.set(cx+dx,top+1,C1); P.set(cx+dx,top+2,C1); }
 P.set(cx,top+4,"#ff4b5c"); P.set(cx-3,top+4,"#5fc8ff"); P.set(cx+3,top+4,"#5fc8ff"); }
function makeBossArt(k,f){
 const P=new Pix(56,56), kind=(k-1)%4, tier=Math.floor((k-1)/4);
 const hue=(c)=>c;   // 같은 모양이 다시 나올 땐 아래에서 왕관 장식을 더해요
 if(kind===0){        // 플라스크 대왕
  const G1="#cfe8f5", G2="#9cc4dc", L1="#4ec22a", L2="#7bd22e";
  P.rect(23,6,10,3,"#9a6a3a"); P.rect(23,9,10,10,G1); P.rect(29,9,4,10,G2);
  fillPoly(P,[[23,18],[33,18],[48,47],[8,47]],(x,y)=>y>=30?(x>32?L1:L2):(x>32?G2:G1));
  P.rect(8,47,41,1,"#2f7a1a");
  for(let i=0;i<7;i++){ const x=14+((i*7+f*3)%28), y=34+((i*5+f*2)%12); P.set(x,y,"#d8ffb0"); P.set(x+1,y,"#b5ff6a"); }
  for(const s of [-1,1]){ const ay=32+(f%2)*(s); thick(P,28+s*18,ay,28+s*23,ay-6,3,"#9cc4dc"); }
  P.rect(18,48,5,5,"#3a5a2a"); P.rect(33,48,5,5,"#3a5a2a");
  outline(P,K_OUT);
  P.set(25,11,"#ffffff"); P.set(25,12,"#ffffff");
  face(P,28,27,5,4,K_OUT,{mw:8,my:2,eye:"#ffffff"});
  crown(P,28,0);
  for(let i=0;i<3;i++){ const bx=20+i*8, by=4-((f+i)%3); P.set(bx,by+8,"#b5ff6a"); }
 } else if(kind===1){ // 먹구름 대마왕
  const pal=["#3a3456","#5a5280","#8a82b0","#c8c2e8"];
  blob(P,28,22,th=>14+(Math.sin(th)<.2?2.8*Math.abs(Math.sin(4*th+.4+f*.2)):-1.5*Math.max(0,Math.sin(th))),pal,1.35,.9);
  for(let i=0;i<6;i++){ const x=12+i*6, y=36+((i*3+f*3)%8); P.set(x,y,"#7fd4ff"); P.set(x,y+1,"#bfeaff"); }
  const bolt=(x,y)=>{ const c=(f%2)?"#ffffff":"#fff36b"; for(let i=0;i<10;i++){ P.set(x,y,c); P.set(x+1,y,"#ffd84a"); x+=(i%3===1)?-2:1; y+=1; } };
  bolt(14,34); bolt(38,35);
  outline(P,"#120c1d");
  face(P,28,22,6,5,"#120c1d",{mw:9,my:2,eye:"#ff4b5c",pupil:"#3a0000"});
  crown(P,28,2);
 } else if(kind===2){ // 자석 골렘
  const R1="#e0463a", R2="#ff8a7a", R0="#8a1f18", S1="#dfe6f2", S2="#9aa3b8";
  // 말굽 자석 (U자)
  for(let a=Math.PI;a<=Math.PI*2;a+=.01){ for(let r=8;r<=17;r+=.5){ const x=28+Math.cos(a)*r, y=24+Math.sin(a)*r*.9; P.set(x,y, r>15?R0:r<10?R2:R1); } }
  P.rect(11,24,9,16,R1); P.rect(36,24,9,16,R1); P.rect(11,24,2,16,R2); P.rect(43,24,2,16,R0);
  P.rect(11,40,9,6,S1); P.rect(36,40,9,6,S1); P.rect(18,40,2,6,S2); P.rect(43,40,2,6,S2);
  P.rect(20,30,16,10,"#5e667c"); P.rect(20,30,16,2,"#8a94a8");
  P.rect(14,46,5,6,"#5e667c"); P.rect(37,46,5,6,"#5e667c");
  outline(P,K_OUT);
  face(P,28,16,5,4,K_OUT,{mw:7,my:2,eye:"#7ff3ff"});
  for(let i=0;i<5;i++){ const x=8+((i*11+f*7)%40), y=48+((i*3+f)%6); P.set(x,y,"#7ff3ff"); P.set(x+1,y-1,"#e0fdff"); }
  crown(P,28,0);
 } else {            // 블랙홀 슬라임
  for(let a=0;a<Math.PI*2;a+=.02){ const r=21+Math.sin(a*3+f)*1.2; const x=28+Math.cos(a+f*.15)*r, y=30+Math.sin(a+f*.15)*r*.42; P.set(x,y,(Math.floor(a*6)%2)?"#ff6ad8":"#8a3ad0"); }
  blob(P,28,28,th=>14+1.2*Math.sin(5*th+f),["#0a0612","#1c1233","#33215a","#563a92"]);
  for(let a=0;a<Math.PI*2;a+=.03){ const r=7+a*1.1; const x=28+Math.cos(a*2+f*.5)*r*.6, y=28+Math.sin(a*2+f*.5)*r*.6; if(r<13) P.set(x,y,"#7a5ac8"); }
  outline(P,K_OUT);
  ell(P,28,27,5,5,"#ffcf3f"); ell(P,28,27,2.4,3.6,"#2a0a10"); P.set(27,25,"#ffffff");
  for(const [x,y] of [[6,10],[50,14],[8,46],[48,44],[30,4]]){ const c=(f+x)%2?"#ffffff":"#fff2b0"; P.set(x,y,c); P.set(x-1,y,c); P.set(x+1,y,c); P.set(x,y-1,c); P.set(x,y+1,c); }
  crown(P,28,6);
 }
 if(tier>=1){ for(let i=0;i<tier*3+2;i++){ const a=i/(tier*3+2)*Math.PI*2+f*.4; P.set(28+Math.cos(a)*26,30+Math.sin(a)*24,"#fff36b"); } }
 return P;
}
const BOSS_ART={};
function bossArt(k){
 if(BOSS_ART[k]) return BOSS_ART[k];
 const fr=[0,1,2,3].map(f=>makeBossArt(k,f));
 return BOSS_ART[k]={n:fr.map(p=>p.canvas(3)), hit:fr.map(p=>p.canvas(3,"#ffffff"))};
}
const BOSS_TITLES=["플라스크 대왕","먹구름 대마왕","자석 골렘","블랙홀 슬라임"];

// ---------------- 직업별 강화 모습 (48×48 합성) ----------------
// tier 0: Lv1~4 · 1: Lv5~9 · 2: Lv10~19(전직) · 3: Lv20+(각성)
const tierOf = lv => lv>=20?3:lv>=10?2:lv>=5?1:0;
function unitPix(cls, tier, col, fr, st, sub){
 const heroId={warrior:"hs",shield:"sg",archer:"yr",mage:"jk",spear:"sm",cleric:"jy"}[cls];
 const gearBase={warrior:"sword",shield:"shield",archer:"bow",mage:"staff",spear:"spear",cleric:"book"}[cls];
 let gear=gearBase;
 if(cls==="warrior" && tier>=1) gear=null;       // 큰 검을 따로 그려요
 if(cls==="shield" && tier>=1) gear=null;        // 큰 방패를 따로 그려요
 if(cls==="archer" && tier>=2) gear=null;        // 장궁
 if(cls==="spear") gear=null;                    // 창은 늘 따로 그려요
 if(cls==="mage") gear=null;                     // 구슬 지팡이
 const gc = tier>=2 && col ? col : null;
 const H=Object.assign({}, HEROES.find(h=>h.id===heroId), {gear, gearCol:gc});
 const hp=heroPix(H,"side",fr,st);
 const P=new Pix(48,48);
 const ride = (cls==="warrior" && tier>=2) || (cls==="spear" && tier>=2 && (Array.isArray(sub)?sub:[sub]).includes("warrior"));
 const subs = Array.isArray(sub)?sub:(sub?[sub]:[]); const has=k=>subs.includes(k);
 const chibi = cls==="spear";
 const ox=12, oy= ride? 4 : 14;
 const back=new Pix(48,48), front=new Pix(48,48);
 const C1=col?col[0]:null, C2=col?col[1]:null;
 const bob = st&&st.breath ? 1 : 0;
 // ----- 뒤쪽 레이어 -----
 if(ride){   // 말
  const armored = tier>=3, HB="#8a5a34", HL="#b07a4a", HD="#5a3418", MN="#2a1810";
  ell(back,22,33+bob*.5,13,5.5,(x,y,dx,dy)=>dy<-.3?HL:HB);
  thick(back,31,31,37,21,5,HB); thick(back,33,31,39,22,1,HL);
  back.rect(36,18,7,6,HB); back.rect(41,21,4,4,HB); back.rect(43,23,2,2,HD); back.set(38,17,HB); back.set(39,16,HB);
  back.set(39,20,"#120c1d");
  for(let i=0;i<8;i++) back.set(33+Math.round(i*.6),30-i,MN);
  for(let i=0;i<9;i++) back.set(10-Math.round(i*.45),31+i,MN), back.set(11-Math.round(i*.45),31+i,MN);
  const legs=[[13,0],[17,1],[28,1],[32,0]];
  for(const [x,ph] of legs){ const l=(fr>=0&&((fr+ph)%2))?1:0; back.rect(x,37,2,8-l,HB); back.rect(x,44-l,2,2,"#2a1a10"); }
  if(armored){ ell(back,22,31,11,3,(x,y)=>"#c8d0dc"); back.rect(36,17,6,3,"#c8d0dc"); back.set(37,16,C1||"#ff4b5c"); back.set(37,15,C1||"#ff4b5c"); back.set(38,14,C1||"#ff4b5c"); for(let x=12;x<32;x+=3) back.set(x,34,"#ffcf3f"); }
 }
 if(cls==="archer" && tier>=1){   // 화살통
  back.rect(ox+3,oy+12,4,9,"#7a4a24"); back.rect(ox+3,oy+12,4,1,"#a8642a");
  for(let i=0;i<3;i++){ back.set(ox+3+i,oy+10,"#ff6b8a"); back.set(ox+3+i,oy+11,"#f2f2f7"); }
 }
 if(cls==="archer" && tier>=2){   // 망토
  fillPoly(back,[[ox+5,oy+12],[ox+11,oy+12],[ox+9,oy+28],[ox+1,oy+28]],C1||"#2fbf74");
 }
 if(cls==="archer" && tier>=3){   // 날개
  const sx=ox+7, sy=oy+14;
  const wing=(dx,c1,c2)=>{ fillPoly(back,[[sx+dx,sy],[sx+dx-3,sy-9],[sx+dx-9,sy-16],[sx+dx-15,sy-17],[sx+dx-16,sy-11],[sx+dx-14,sy-3],[sx+dx-11,sy+4],[sx+dx-5,sy+7]],c1);
   for(let i=0;i<4;i++) line(back,sx+dx-3-i*3,sy-6-i*2.5,sx+dx-6-i*2.5,sy+4-i,c2); };
  wing(4,"#e8e0ff","#c8b8f0"); wing(0,"#ffffff","#ffd84a");
 }
 if(cls==="mage" && tier>=2){     // 마법사 망토
  fillPoly(back,[[ox+5,oy+12],[ox+12,oy+12],[ox+11,oy+29],[ox+1,oy+29]],(x,y)=>(x+y)%5?"#4a2a8a":"#6a3ab8");
 }
 if(cls==="warrior" && tier>=3){  // 전사 망토
  fillPoly(back,[[ox+5,oy+13],[ox+11,oy+13],[ox+6,oy+27],[ox-2,oy+25]],C1||"#e0463a");
 }

 if(cls==="spear" && tier>=3){ fillPoly(back,[[ox+5,oy+13],[ox+11,oy+13],[ox+7,oy+28],[ox-1,oy+27]],C1||"#e0463a"); }
 if(cls==="cleric" && tier>=2){ fillPoly(back,[[ox+5,oy+12],[ox+12,oy+12],[ox+11,oy+29],[ox+1,oy+29]],(x,y)=>(x+y)%6?"#f2f2f7":"#ffe9a8"); }
 if(cls==="cleric" && tier>=3){
  const sx=ox+7, sy=oy+14;
  const wing=(dx,c1,c2)=>{ fillPoly(back,[[sx+dx,sy],[sx+dx-3,sy-9],[sx+dx-9,sy-16],[sx+dx-15,sy-17],[sx+dx-16,sy-11],[sx+dx-14,sy-3],[sx+dx-11,sy+4],[sx+dx-5,sy+7]],c1);
   for(let i=0;i<4;i++) line(back,sx+dx-3-i*3,sy-6-i*2.5,sx+dx-6-i*2.5,sy+4-i,c2); };
  wing(4,"#fff6d0","#e8d08a"); wing(0,"#ffffff","#ffd84a");
 }
 // 융합 직업: 등 뒤에 다른 직업의 상징 장비
 if(has("warrior")){ thick(back,ox+3,oy+24,ox+9,oy+8,1,"#dfe6f2"); back.rect(ox+5,oy+20,5,1,"#ffcf3f"); }
 if(has("spear")){ line(back,ox+2,oy+28,ox+10,oy+4,"#8a5a2c"); fillPoly(back,[[ox+9,oy+5],[ox+12,oy+0],[ox+11,oy+6]],"#dfe6f2"); }
 if(has("shield")){ back.rect(ox+1,oy+12,8,10,"#a8b0bc"); back.rect(ox+2,oy+13,3,4,"#d0182c"); back.rect(ox+5,oy+13,3,4,"#ffffff"); back.rect(ox+2,oy+17,3,4,"#ffffff"); back.rect(ox+5,oy+17,3,4,"#d0182c"); }
 if(has("archer")){ back.rect(ox+3,oy+12,4,9,"#7a4a24"); for(let i=0;i<3;i++){ back.set(ox+3+i,oy+10,"#ff6b8a"); back.set(ox+3+i,oy+11,"#f2f2f7"); } }
 outline(back,K_OUT);
 // ----- 앞쪽 레이어 -----
 const hx=ox+14, hy=oy+18+bob;   // 손 위치(옆모습)
 if(cls==="warrior"){
  if(tier>=1 && has("shield")){   // 🔨 철퇴병: 무거운 철퇴
   front.rect(hx+4,hy-12,2,16,"#7a4a24"); ell(front,hx+5,hy-14,4.5,4.5,(x,y,dx,dy)=>dx+dy<-.4?"#dfe6f2":"#8a94a8");
   for(const [dx,dy] of [[0,-6],[5,0],[-5,0],[0,5],[4,-4],[-4,-4]]) front.set(hx+5+dx,hy-14+dy,"#5e667c");
   front.rect(ox+9,oy+12+bob,5,3,"#c8d0dc");
  } else if(tier>=1 && has("spear")){   // 기사 장창
   line(front,hx+1,hy+4,hx+10,hy-20,"#8a5a2c"); fillPoly(front,[[hx+9,hy-19],[hx+14,hy-28],[hx+12,hy-18]],C1||"#dfe6f2"); front.rect(hx-1,hy,5,2,"#ffcf3f");
   front.rect(ox+9,oy+12+bob,5,3,"#c8d0dc");
  } else if(tier>=1){ const L=tier>=2?18:14, bc=C1||"#eef4fc", bs=C2||"#9fb0c8";
   front.rect(hx+1,hy-L,2,L,bc); front.rect(hx+3,hy-L+1,1,L-1,bs); front.set(hx+1,hy-L-1,"#ffffff"); front.set(hx+2,hy-L-1,bc);
   front.rect(hx-2,hy,8,2,"#ffcf3f"); front.rect(hx+1,hy+2,2,3,"#7a4a24"); front.rect(hx+1,hy+5,2,1,"#ffcf3f");
   front.rect(ox+9,oy+12+bob,5,3,"#c8d0dc"); front.rect(ox+9,oy+12+bob,5,1,"#ffffff");   // 어깨 갑옷
   if(tier>=3){ for(let i=0;i<4;i++) front.set(hx+4,hy-L+3+i*4,"#fff36b"); }
  }
  }
 if(ride){ ell(front,21,32+bob*.5,9,3,(x,y,dx,dy)=>dy<0?"#b07a4a":"#8a5a34"); front.rect(15,29+bob,10,3,C1||"#e0463a"); front.rect(15,29+bob,10,1,"#ffcf3f"); }
 if(cls==="shield" && tier>=1){
  const w=[0,7,10,12][tier], h=[0,10,15,19][tier], x0=hx-1, y0=hy-Math.round(h*.55);
  const ex=Math.round(x0+w/2), ey=Math.round(y0+h*.42);
  fillPoly(front,[[x0-1,y0-1],[x0+w+1,y0-1],[x0+w+1,y0+h*.7],[x0+w/2,y0+h+1.5],[x0-1,y0+h*.7]],"#a8b0bc");
  fillPoly(front,[[x0,y0],[x0+w,y0],[x0+w,y0+h*.7],[x0+w/2,y0+h],[x0,y0+h*.7]],(x,y)=>((x<ex)===(y<ey))?"#d0182c":"#ffffff");
  for(let x=x0;x<x0+w;x++) front.set(x,y0-1,"#e6ebf2");
  if(tier>=3){ for(let i=0;i<6;i++){ const a=i/6*Math.PI*2+(fr<0?0:fr); front.set(ex+Math.cos(a)*(w/2+2),ey+Math.sin(a)*(h/2+1),"#7ff3ff"); } }
 }
 if(cls==="shield" && tier>=2){   // 투구
  front.rect(ox+5,oy+bob,13,3,"#c8d0dc"); front.rect(ox+5,oy+bob,13,1,"#ffffff"); front.rect(ox+15,oy+3+bob,4,1,"#9aa3b8");
  if(tier>=3){ const pc=C1||"#ff4b5c"; front.rect(ox+6,oy-2+bob,9,2,pc); front.rect(ox+5,oy-4+bob,8,2,pc); front.rect(ox+4,oy-5+bob,5,1,pc); front.set(ox+14,oy-1+bob,"#ffcf3f"); }
 }
 if(cls==="archer" && tier>=2 && has("shield")){   // 석궁
  front.rect(hx-1,hy-1,12,3,"#7a4a24"); front.rect(hx-1,hy-1,12,1,"#a8642a");
  for(let y=-7;y<=7;y++) front.set(hx+9+Math.round(2*(1-Math.pow(y/7,2))),hy+y,"#5e667c");
  line(front,hx+9,hy-7,hx+5,hy,"#f2f2f7"); line(front,hx+9,hy+7,hx+5,hy,"#f2f2f7"); front.rect(hx+3,hy,9,1,"#dfe6f2"); front.set(hx+12,hy,"#ffffff");
 } else if(cls==="archer" && tier>=2){   // 장궁
  const bc=C1||"#a8642a";
  for(let y=-11;y<=11;y++){ const x=hx+3+Math.round(3.5*(1-Math.pow(y/11,2))); front.set(x,hy+y,bc); front.set(x+1,hy+y,y%3?bc:"#ffcf3f"); }
  line(front,hx+3,hy-11,hx+3,hy+11,"#f2f2f7");
  line(front,hx-2,hy,hx+8,hy,"#d8c0a0"); front.set(hx+9,hy,"#cfd8e6"); front.set(hx+9,hy-1,"#cfd8e6"); front.set(hx+9,hy+1,"#cfd8e6");
  if(tier>=3) for(const d of [-12,12]) front.set(hx+3,hy+d,"#fff36b");
 }
 if(cls==="mage" && tier>=1){     // 마법사 모자
  const hc="#5a3ab8", hl="#7a5ae0", hgt=[0,10,14,18][tier], bw=[0,16,19,22][tier];
  const bx=ox+12-Math.round(bw/2), by=oy+2+bob;
  front.rect(bx,by,bw,2,hc); front.rect(bx,by,bw,1,hl);
  fillPoly(front,[[ox+5,by],[ox+18,by],[ox+9,by-hgt],[ox+6,by-hgt+1]],(x,y)=>x<ox+10?hl:hc);
  front.rect(ox+5,by-2,13,2,C1||"#ffcf3f");
  if(tier>=2){ front.set(ox+10,by-6,"#fff36b"); front.set(ox+13,by-4,"#fff36b"); }
  if(tier>=3){ front.set(ox+8,by-11,"#fff36b"); front.set(ox+11,by-9,"#ffffff");   // 떠다니는 마법책
   const kx=ox+26, ky=oy-2+bob; front.rect(kx,ky,7,5,"#8a1f5c"); front.rect(kx+3,ky,1,5,"#ffcf3f"); front.rect(kx+1,ky+1,2,3,"#fbf6ea"); front.rect(kx+4,ky+1,2,3,"#fbf6ea"); }
 }

 // 기본 모습 구분: 마법사는 보라 로브·빛나는 구슬 지팡이, 창병은 빨간 머리띠·붉은 조끼
 if(cls==="mage"){ const sx=hx+3, top=hy-15, oc=["#b98cff","#c8a0ff","#7ff3ff","#fff36b"][tier];
  front.rect(sx,top,1,22,"#6a4424"); front.rect(sx+1,top+1,1,21,"#4a2c14");
  ell(front,sx+1,top-2,2.6,2.6,(x,y,dx,dy)=>dx+dy<-.5?"#ffffff":oc); front.set(sx-2,top-5,oc); front.set(sx+4,top-4,"#ffffff");
  front.rect(ox+6,oy+14+bob,12,11,"#5a3ab8"); front.rect(ox+6,oy+14+bob,12,1,"#9b7bff");   // 보라 로브
  front.rect(ox+11,oy+15+bob,2,10,"#7a5ae0"); front.rect(ox+6,oy+19+bob,12,1,"#ffcf3f");   // 앞섶·금색 띠
 }
 if(cls==="spear" && tier===0){ const sx=hx+5, top=hy-14;
  front.rect(sx,top,1,20,"#8a5a2c"); front.rect(sx+1,top+1,1,19,"#5a3a1c");
  fillPoly(front,[[sx-2,top],[sx+3,top],[sx+1,top-7]],"#e6ebf2"); front.rect(sx-1,top+1,4,1,"#ffcf3f");
 }
 if(cls==="spear"){ front.rect(ox+6,oy+15+bob,11,6,"#c0392b"); front.rect(ox+6,oy+15+bob,11,1,"#e0463a"); front.rect(ox+11,oy+16+bob,1,5,"#ffcf3f"); }
 if(cls==="spear" && tier>=1){ const L=[0,24,27,30][tier], pc=C1||"#dfe6f2", sx=hx+5, top=hy-L+6;
  front.rect(sx,top,1,L,"#8a5a2c"); front.rect(sx+1,top+1,1,L-1,"#5a3a1c");
  if(tier>=3){ fillPoly(front,[[sx-3,top-1],[sx+4,top-1],[sx+1,top-7]],pc); front.rect(sx-4,top,4,4,"#ffcf3f"); }
  else { fillPoly(front,[[sx-1,top],[sx+3,top],[sx+1,top-6]],pc); }
  front.rect(sx-1,top+1,4,1,"#ffcf3f");
  if(tier>=2){ fillPoly(front,[[sx-8,top+3],[sx,top+3],[sx,top+9],[sx-8,top+9],[sx-5,top+6]],C1||"#e0463a"); front.rect(sx-6,top+5,3,2,"#ffcf3f"); }
  if(tier>=2){ front.rect(ox+9,oy+14+bob,5,3,"#c8d0dc"); front.rect(ox+9,oy+14+bob,5,1,"#ffffff"); }
  if(tier>=3){ front.rect(ox+6,oy-2+bob,10,3,"#c8d0dc"); front.rect(ox+6,oy-2+bob,10,1,"#ffffff"); front.rect(ox+9,oy-6+bob,3,4,C1||"#ff4b5c"); }
 }
 if(cls==="cleric" && tier>=1){   // 후광
  const hr=[0,5,6,7][tier], cx=ox+12, cy=oy-2+bob;
  for(let a=0;a<Math.PI*2;a+=.08) front.set(cx+Math.cos(a)*hr, cy+Math.sin(a)*1.8, tier>=3?"#ffffff":"#ffd84a");
  if(tier>=2) for(let i=0;i<4;i++){ const a=i*Math.PI/2+.4; front.set(hx+2+Math.cos(a)*5, hy+1+Math.sin(a)*5, "#fff3a0"); }
 }
 if(has("mage")&&cls!=="mage"){ const by=oy+2+bob; front.rect(ox+5,by,13,2,"#5a3ab8"); fillPoly(front,[[ox+6,by],[ox+16,by],[ox+9,by-7]],"#7a5ae0"); }
 if(has("cleric")&&cls!=="cleric"){ for(let a=0;a<Math.PI*2;a+=.1) front.set(ox+12+Math.cos(a)*5, oy-2+bob+Math.sin(a)*1.6, "#ffd84a"); }
 outline(front,K_OUT);
 // ----- 합치기 -----
 const put=(S,dx,dy)=>{ for(let y=0;y<S.h;y++) for(let x=0;x<S.w;x++){ const c=S.px[y*S.w+x]; if(c) P.set(x+dx,y+dy,c); } };
 put(back,0,0); put(hp,ox,oy); put(front,0,0);
 return P;
}

// ---------------- 새 몬스터 ----------------
function makeGhost(f){      // 양자 유령 (위상형: 앞을 막아도 순간이동해 지나가요)
 const P=new Pix(24,26), b=f%2;
 const pal=["#5a4a9e","#8a7ad8","#c8bcff","#f0ecff"];
 blob(P,12,11+b,th=>8+.6*Math.sin(th*3+f),pal,1,1.05);
 for(let x=4;x<21;x++){ const wv=Math.round(1.5*Math.sin(x*.9+f*2)); for(let y=17+wv;y<26;y++) P.set(x,y,null); if((x+f)%4<2) P.set(x,17+wv,"#8a7ad8"); }
 outline(P,"#1a1233");
 face(P,12,11+b,2.4,2,"#1a1233",{mw:3,eye:"#7ff3ff",pupil:"#1a1233"});
 for(const [x,y] of [[2,4],[21,7],[3,16]]) P.set(x,y+b,(f%2)?"#7ff3ff":"#ffffff");
 return P;
}
function makeFairy(f){      // 촉매 요정 (지원형: 주변 몬스터를 회복시켜요)
 const P=new Pix(24,24), b=f%2;
 // 날개
 const wc=b?"#b8ffd0":"#e0fff0";
 fillPoly(P,[[11,11],[3,4+b],[2,10],[9,14]],wc); fillPoly(P,[[13,11],[21,4+b],[22,10],[15,14]],wc);
 blob(P,12,13,()=>5,["#1f8a4a","#2fbf74","#7dffb0","#e0fff0"]);
 P.rect(11,18,2,4,"#2fbf74");
 outline(P,"#0a2a18");
 face(P,12,13,2,2,"#0a2a18",{mw:2});
 P.rect(11,3-b,3,1,"#ffd84a"); P.set(12,2-b,"#fff3a0");          // 촉매 반짝이
 P.set(5,16,"#7dffb0"); P.set(19,17,"#7dffb0"); P.set(12,22,"#b8ffd0");
 return P;
}
function makeCart(f){       // 자석 수레 (돌진형: 줄을 바꿔 가며 달려요)
 const P=new Pix(30,24), b=f%2;
 P.rect(4,9,22,8,"#5e667c"); P.rect(4,9,22,2,"#8a94a8"); P.rect(24,10,2,7,"#3a4054");
 // 앞쪽(왼쪽)의 말굽 자석
 for(let a=Math.PI/2;a<=Math.PI*1.5;a+=.05){ for(let r=3;r<=6;r+=.5) P.set(6+Math.cos(a)*r, 6+Math.sin(a)*r, r>5?"#8a1f18":"#e0463a"); }
 P.rect(6,0,4,2,"#dfe6f2"); P.rect(6,10,4,2,"#dfe6f2");
 for(const x of [8,20]){ P.rect(x-2,17,5,5,"#2a2230"); P.set(x+((f+x)%2?1:-1),19,"#8a94a8"); P.set(x,19,"#5e667c"); }
 P.rect(13,11,7,3,"#2a0a10"); P.rect(14,12,5,1,b?"#ff4b5c":"#ffb0b8");
 outline(P,K_OUT);
 for(let i=0;i<3;i++) P.set(27+((i+f)%3),11+i*2,"#7ff3ff");
 return P;
}
function makeGoldSlime(f){  // 황금 슬라임 (보물)
 const P=makeSlime(f);
 const map={"#1f8a6a":"#a86a00","#36c08f":"#ffb700","#7bf0c0":"#ffe066","#d9fff0":"#fffbe0"};
 for(let i=0;i<P.px.length;i++){ const c=P.px[i]; if(c&&map[c]) P.px[i]=map[c]; }
 for(const [x,y] of [[3,6],[20,9],[2,14]]) P.set(x,y,(f%2)?"#ffffff":"#fff3a0");
 return P;
}
// 최종 보스: 오개념 대마왕
function makeFinalBoss(f){
 const P=new Pix(64,64);
 // 망토 같은 어둠
 fillPoly(P,[[32,10],[56,58],[8,58]],(x,y)=>(x+y+f)%7?"#2a1440":"#3a1a58");
 blob(P,32,28,th=>15+1.5*Math.sin(th*5+f),["#3a0a2a","#6a1a4a","#a8306a","#ff6ad8"]);
 // 뿔
 fillPoly(P,[[20,18],[14,2],[24,14]],"#dfe6f2"); fillPoly(P,[[44,18],[50,2],[40,14]],"#dfe6f2");
 // 손에 든 물음표 지팡이
 P.rect(54,20,2,36,"#8a5a2c"); P.rect(51,12,8,2,"#ffd84a"); P.set(58,14,"#ffd84a"); P.set(58,15,"#ffd84a"); P.set(57,16,"#ffd84a"); P.set(56,17,"#ffd84a"); P.set(56,19,"#ffd84a");
 outline(P,K_OUT);
 // 세 개의 눈
 for(const [x,y] of [[25,26],[39,26],[32,20]]){ P.rect(x-2,y-1,5,3,"#ffcf3f"); P.rect(x,y-1,1,3,"#2a0a10"); }
 P.rect(25,35,15,2,"#120c1d"); for(let x=26;x<39;x+=3) P.set(x,34,"#ffffff");
 crown(P,32,0);
 for(let i=0;i<6;i++){ const a=i/6*Math.PI*2+f*.5; P.set(32+Math.cos(a)*29,34+Math.sin(a)*26,"#ff6ad8"); }
 return P;
}
const FINAL_ART={};
function finalArt(){ if(FINAL_ART.n) return FINAL_ART; const fr=[0,1,2,3].map(f=>makeFinalBoss(f)); FINAL_ART.n=fr.map(p=>p.canvas(3)); FINAL_ART.hit=fr.map(p=>p.canvas(3,"#ffffff")); return FINAL_ART; }
