// ---------- 직업 장비 ----------
function drawGear(P,g,x,y,col){
 const R=(a,b,w,h,c)=>P.rect(a,b,w,h,c), D=(a,b,c)=>P.set(a,b,c);
 const c1=col?col[0]:null, c2=col?col[1]:null;
 if(g==="sword"){ R(x+1,y-9,1,10,c1||"#e8f0fb"); R(x+2,y-8,1,9,c2||"#9fb0c8"); D(x+1,y-10,"#ffffff"); R(x-1,y+1,5,1,"#ffcf3f"); R(x+1,y+2,2,2,"#7a4a24"); D(x+1,y+4,"#ffcf3f"); }
 else if(g==="shield"){ R(x-2,y-3,6,8,"#1a1426"); R(x-1,y-2,4,6,"#a8b0bc"); R(x-1,y-2,2,3,"#d0182c"); R(x+1,y-2,2,3,"#ffffff"); R(x-1,y+1,2,3,"#ffffff"); R(x+1,y+1,2,3,"#d0182c"); }
 else if(g==="bow"){ const bc=c1||"#a8642a"; D(x+2,y-7,bc); D(x+3,y-6,bc); R(x+4,y-5,1,9,bc); D(x+3,y+4,bc); D(x+2,y+5,bc); R(x+2,y-6,1,11,"#f2f2f7"); D(x+5,y-1,c2||"#ff6b8a"); R(x,y-1,4,1,"#d8c0a0"); D(x-1,y-1,"#9fb0c8"); }
 else if(g==="spear"){ R(x+1,y-12,1,18,"#8a5a2c"); R(x+2,y-11,1,16,"#5a3a1c"); R(x,y-14,3,2,c1||"#dfe6f2"); D(x+1,y-16,c1||"#eef4fc"); D(x+1,y-15,"#ffffff"); R(x,y-12,3,1,"#ffcf3f"); }
 else if(g==="book"){ R(x-2,y-1,5,6,"#c98a00"); R(x-1,y,3,4,"#ffd23f"); D(x+2,y,"#fbf6ea"); D(x+2,y+1,"#fbf6ea"); D(x+2,y+2,"#fbf6ea"); D(x,y+1,"#7a3a10"); D(x,y+2,"#7a3a10"); D(x-1,y+2,"#7a3a10"); D(x+1,y+2,"#7a3a10"); D(x,y+3,"#7a3a10"); }
 else if(g==="staff"){ R(x+1,y-7,1,13,"#8a5a2c"); R(x+2,y-6,1,11,"#5a3a1c"); R(x,y-11,3,3,c1||"#7ff3ff"); D(x+1,y-12,c2||"#e0fdff"); D(x-1,y-10,c2||"#e0fdff"); D(x+3,y-10,c2||"#e0fdff"); D(x,y-11,"#ffffff"); }
}
const LIGHT=(()=>{const v=[-.55,-.7,.5]; const l=Math.hypot(...v); return v.map(a=>a/l);})();
const BAYER=[[0,2],[3,1]];
class Pix{
 constructor(w,h){ this.w=w; this.h=h; this.px=new Array(w*h).fill(null); }
 set(x,y,c){ x=Math.floor(x); y=Math.floor(y); if(x>=0&&y>=0&&x<this.w&&y<this.h) this.px[y*this.w+x]=c; }
 get(x,y){ x=Math.floor(x); y=Math.floor(y); if(x<0||y<0||x>=this.w||y>=this.h) return null; return this.px[y*this.w+x]; }
 rect(x,y,w,h,c){ for(let j=0;j<h;j++) for(let i=0;i<w;i++) this.set(x+i,y+j,c); }
 canvas(scale, tint){
  const c=document.createElement("canvas"); c.width=this.w*scale; c.height=this.h*scale; const x=c.getContext("2d");
  for(let j=0;j<this.h;j++) for(let i=0;i<this.w;i++){ const v=this.px[j*this.w+i]; if(v){ x.fillStyle=tint||v; x.fillRect(i*scale,j*scale,scale,scale);} }
  return c;
 }
}
function srand(seed){ let s=seed>>>0||1; return ()=>((s=Math.imul(s^(s>>>15),2246822507)^Math.imul(s^(s>>>13),3266489909), (s^=s>>>16)>>>0)/4294967296); }
// R(θ)로 정의한 몸통을 구 형태로 음영 처리
function blob(P,cx,cy,Rf,pal,sx=1,sy=1){
 const pts=[];
 for(let y=0;y<P.h;y++) for(let x=0;x<P.w;x++){
  const dx=(x+.5-cx)/sx, dy=(y+.5-cy)/sy, th=Math.atan2(dy,dx), R=Rf(th), d=Math.hypot(dx,dy)/R;
  if(d<=1){
   const nz=Math.sqrt(Math.max(0,1-d*d)), nx=dx/R, ny=dy/R;
   let I=nx*LIGHT[0]+ny*LIGHT[1]+nz*LIGHT[2] + (BAYER[y%2][x%2]/4-.375)*.2;
   P.set(x,y, I>.8?pal[3]: I>.48?pal[2]: I>.14?pal[1]: pal[0]); pts.push([x,y]);
  }
 }
 return pts;
}
function outline(P,col){
 const add=[];
 for(let y=0;y<P.h;y++) for(let x=0;x<P.w;x++){ if(P.get(x,y)) continue; if(P.get(x-1,y)||P.get(x+1,y)||P.get(x,y-1)||P.get(x,y+1)) add.push([x,y]); }
 add.forEach(([x,y])=>P.set(x,y,col));
}
function line(P,x0,y0,x1,y1,c){ const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*2+1; for(let i=0;i<=n;i++){ const t=i/n; P.set(x0+(x1-x0)*t, y0+(y1-y0)*t, c); } }
// 화난 눈(크기 e), 눈썹, 이빨 입
function face(P,cx,cy,gap,e,k,opt={}){
 for(const s of [-1,1]){
  const ex=Math.round(cx+s*gap-e/2), ey=Math.round(cy-e/2);
  for(let j=0;j<e;j++) for(let i=0;i<e;i++){ if(e>=3 && (i===0||i===e-1)&&(j===0||j===e-1)) continue; P.set(ex+i,ey+j,opt.eye||"#ffffff"); }
  const pe=Math.max(1,Math.floor(e/2)); const px=s<0?ex+e-pe-(e>=4?1:0):ex+(e>=4?1:0), py=ey+e-pe-(e>=4?1:0);
  P.rect(px,py,pe,pe,opt.pupil||k);
  if(e>=4) P.set(px+(s<0?0:pe-1),py,"#ffffff");
  // 눈썹(안쪽이 내려간 화난 표정)
  const bw=Math.max(2,e); for(let i=0;i<bw;i++){ const bx=s<0?ex-1+i:ex+e-i, by=ey-2+Math.round(i*(e>=4?1.4:1)/bw*(e>=4?2:1)); P.set(bx,by,k); if(e>=4) P.set(bx,by-1,k); }
 }
 if(opt.mouth!==false){
  const mw=opt.mw||Math.max(3,e+1), my=Math.round(cy+e/2+(opt.my||1)), mx=Math.round(cx-mw/2);
  for(let i=0;i<mw;i++){ P.set(mx+i,my,k); if(e>=4) P.set(mx+i,my+1,k); }
  if(e>=4){ for(let i=1;i<mw-1;i+=2) P.set(mx+i,my,"#ffffff"); for(let i=2;i<mw-1;i+=2) P.set(mx+i,my+1,"#ffffff"); }
  else { P.set(mx+1,my+1,"#ffffff"); }
 }
}
function ellR(a,b,base){ return th=>base/Math.sqrt((Math.cos(th)/a)**2+(Math.sin(th)/b)**2); }

// ---------- 일반 몬스터 ----------
const K_OUT="#120c1d";
function makeBact(f){
 const P=new Pix(22,20), cx=11, cy=11, ph=f*2.1;
 const R=th=>ellR(1.12,.94,6.4)(th)+.45*Math.sin(th*5+ph)+.25*Math.sin(th*3-ph);
 const pal=["#1f7d3f","#38b85c","#73e38b","#c9ffd4"];
 blob(P,cx,cy,R,pal);
 const rnd=srand(7); for(let i=0;i<4;i++){ const a=rnd()*6.28, d=rnd()*4; P.set(cx+Math.cos(a)*d*1.1+1, cy+Math.sin(a)*d+2, "#2a9a4c"); }
 outline(P,K_OUT);
 for(let i=0;i<10;i++){ const a=i/10*Math.PI*2+f*.35, r0=R(a)+1.2; const curl=(i%2?1:-1)*.35*(f%2?1:-1);
  line(P,cx+Math.cos(a)*r0, cy+Math.sin(a)*r0*.94, cx+Math.cos(a+curl)*(r0+2.2), cy+Math.sin(a+curl)*(r0+2.2)*.94, K_OUT); }
 face(P,cx-.5,cy+.5,2.6,2,K_OUT);
 return P;
}
function makeVirus(f){
 const P=new Pix(24,24), cx=12, cy=12, rot=f*.22;
 const pal=["#5d2399","#8f49de","#bd86ff","#ead7ff"];
 for(let i=0;i<9;i++){ const a=i/9*Math.PI*2+rot, r0=5.2, r1=8.6;
  line(P,cx+Math.cos(a)*r0,cy+Math.sin(a)*r0,cx+Math.cos(a)*r1,cy+Math.sin(a)*r1,"#7a3cc4");
  const kx=cx+Math.cos(a)*(r1+.6), ky=cy+Math.sin(a)*(r1+.6); P.rect(kx-1,ky-1,2,2,i%3===0?"#ffd84a":"#ff7bd5"); }
 blob(P,cx,cy,th=>6+.25*Math.sin(th*6+f),pal);
 P.set(cx+2,cy+3,"#7a3cc4"); P.set(cx-3,cy+2,"#7a3cc4"); P.set(cx+3,cy-1,"#7a3cc4");
 outline(P,K_OUT);
 face(P,cx-.3,cy+.3,2.4,2,K_OUT);
 return P;
}
function makeAmoeba(f){
 const P=new Pix(30,26), cx=15, cy=14, ph=f*1.4;
 const R=th=>ellR(1.15,.9,8.6)(th)+1.5*Math.sin(3*th+ph)+.9*Math.sin(5*th-1.3*ph)+.5*Math.sin(2*th+2*ph);
 const pal=["#2462c4","#3f8ef0","#86c2ff","#d9eeff"];
 blob(P,cx,cy,R,pal);
 // 핵·액포
 blob(P,cx+4,cy+3,()=>2.7,["#1b3f8a","#2756b0","#3d74d4","#8db8ff"]);
 for(const [vx,vy] of [[cx-5,cy+4],[cx+6,cy-3]]){ P.set(vx,vy,"#d9eeff"); P.set(vx+1,vy,"#86c2ff"); P.set(vx,vy+1,"#86c2ff"); }
 outline(P,"#0b1d3d");
 face(P,cx-2.5,cy-1,3.2,3,"#0b1d3d",{mw:4});
 return P;
}
// ---------- 5·7·9라운드 이후 새 몬스터 ----------
function makeSpore(f){   // 곰팡이 포자: 멀리서 포자탄을 쏜다
 const P=new Pix(24,24), cx=12, cy=13, ph=f*.9;
 const pal=["#8a3d12","#c9661f","#f29a45","#ffd9a6"];
 blob(P,cx,cy,th=>6.8+.5*Math.sin(th*8+ph),pal);
 for(const [dx,dy] of [[-3,-3],[3,-4],[4,2],[-4,3],[0,4]]){ P.set(cx+dx,cy+dy,"#ffe9c9"); P.set(cx+dx+1,cy+dy,"#e0782c"); }
 for(let i=0;i<8;i++){ const a=i/8*Math.PI*2+f*.4, r0=7.4; P.set(cx+Math.cos(a)*(r0+1.2),cy+Math.sin(a)*(r0+1.2),"#ffd84a"); }
 outline(P,"#2a0f04");
 face(P,cx-.4,cy+.4,2.5,2,"#2a0f04");
 return P;
}
function makePhage(f){   // 박테리오파지: 경고 후 돌진
 const P=new Pix(24,28), cx=12, hy=8;
 const pal=["#2e5f6b","#4b98a8","#8fd3df","#e3fbff"];
 // 다리
 const sp=(f%2)?1:0;
 for(const s of [-1,1]) for(const k of [0,1]){ const x0=cx+s*1.5, y0=20, x1=cx+s*(5+k*2), y1=23+k*2-sp;
  line(P,x0,y0,x1,y1,"#6e8a92"); line(P,x1,y1,x1+s,y1+2,"#6e8a92"); }
 // 꼬리
 P.rect(cx-1,13,3,8,"#6e8a92"); for(let y=14;y<20;y+=2) P.rect(cx-2,y,5,1,"#9ab3ba");
 // 머리(정이십면체 느낌)
 blob(P,cx,hy,th=>{ const k=Math.cos(3*(th+Math.PI/2)); return 6.2+.7*k; },pal);
 line(P,cx-5,hy,cx+5,hy,"#2e5f6b"); line(P,cx,hy-6,cx-5,hy,"#2e5f6b"); line(P,cx,hy-6,cx+5,hy,"#2e5f6b");
 outline(P,"#071a1f");
 face(P,cx-.2,hy+1.6,2.3,2,"#071a1f",{mouth:false});
 return P;
}
function makeSplit(f){   // 분열 세포: 3방향 탄, 죽으면 둘로 나뉜다
 const P=new Pix(30,28), cx=15, cy=14, ph=f*1.1;
 const pal=["#8a1f5c","#c83b8a","#f07bc0","#ffd3ef"];
 blob(P,cx,cy,th=>ellR(1.1,.95,8.4)(th)+1.1*Math.sin(4*th+ph)+.6*Math.sin(7*th-ph),pal);
 for(const [nx,ny] of [[cx-4,cy+3],[cx+5,cy+2]]) blob(P,nx,ny,()=>2.2,["#4a0f33","#6e1a4c","#952a68","#c95b97"]);
 P.set(cx-1,cy+5,"#ffd3ef"); P.set(cx+2,cy-5,"#ffd3ef");
 outline(P,"#2a0619");
 face(P,cx-.5,cy-2,3,3,"#2a0619",{mw:4});
 return P;
}
function makeChest(f){
 const P=new Pix(24,22), O=K_OUT;
 const body="#d9902a", bodyL="#f2b648", bodyD="#a8611a", lid="#f5c451", lidL="#ffe08a", metal="#9aa3b8", metalL="#d8deea", metalD="#5e667c";
 P.rect(2,5,20,15,O); P.rect(3,6,18,13,body);
 P.rect(1,2,22,5,O); P.rect(2,3,20,3,lid); P.rect(2,3,20,1,lidL); P.rect(2,6,20,1,bodyD);
 // 위험 표시 줄무늬
 for(let x=3;x<21;x++){ const on=((x+f)%4)<2; P.set(x,16,on?"#1a1426":"#ffd84a"); P.set(x,17,((x+1+f)%4)<2?"#1a1426":"#ffd84a"); }
 P.rect(3,7,18,1,bodyL); P.rect(3,15,18,1,bodyD); P.rect(3,18,18,1,bodyD);
 // 금속 모서리와 리벳
 for(const [mx,my] of [[1,2],[19,2],[2,15],[18,15]]){ P.rect(mx,my,4,4,O); P.rect(mx+1,my+1,2,2,metal); P.set(mx+1,my+1,metalL); }
 P.set(5,10,metalD); P.set(18,10,metalD);
 // 가운데 잠금판과 빛나는 플라스크
 P.rect(8,7,8,8,O); P.rect(9,8,6,6,"#2b2140");
 const glow=f%2?"#9dffc8":"#5ff0a0";
 P.set(11,8,"#d8f1ff"); P.set(12,8,"#d8f1ff"); P.set(11,9,"#d8f1ff"); P.set(12,9,"#d8f1ff");
 P.rect(10,10,4,1,"#d8f1ff"); P.rect(10,11,4,2,glow); P.rect(9,12,6,1,glow); P.set(10,11,"#ffffff");
 P.set(9,6,O); P.set(14,6,O);
 return P;
}

// ---------- 보스 (라운드별 디자인) ----------
const BOSS_STYLE = [
 {pal:["#2a69c9","#4a9af5","#93cbff","#e0f2ff"], lobes:[1.6,3,.8,5], nucleus:true, arms:true, orbs:{n:6,kind:"bubble",c:["#5fc8ff","#d9f2ff"]}, swirl:["#3a8af0","#9fe0ff"]},
 {pal:["#5d2399","#8f49de","#bd86ff","#ead7ff"], spikes:{n:12,len:6,knob:"#ff7bd5"}, orbs:{n:5,kind:"orb",c:["#b05aff","#f0c8ff"]}, swirl:["#a03ae0","#ff8af0"]},
 {pal:["#56708f","#7b97b8","#a9c1dc","#e3edf8"], cloud:true, rain:true, orbs:{n:6,kind:"crystal",c:["#7fc8ff","#e8f8ff"]}, swirl:["#4a8ad0","#bfeaff"]},
 {pal:["#b8361a","#ec5a2a","#ff9a5a","#ffe0b8"], wings:true, bigEyes:"#ff3b3b", orbs:{n:6,kind:"flame",c:["#ff5a1a","#ffd36a"]}, swirl:["#ff6a1a","#ffd36a"]},
 {pal:["#4e9a1a","#7bd22e","#b5ff6a","#ecffd0"], drips:true, arms:true, orbs:{n:5,kind:"crystal",c:["#5fd23a","#d8ffb0"]}, swirl:["#4ec22a","#c8ff8a"], puddle:true},
 {pal:["#8a6a10","#c9a020","#f5d04a","#fff3b8"], block:true, bigBolts:true, eye:"#7ff3ff", swirl:["#e0b020","#fff3a0"]},
 {pal:["#a32012","#e8461f","#ff8a3a","#ffd36a"], flame:true, orbs:{n:5,kind:"rock",c:["#5a2a1a","#c8561a"]}, swirl:["#e8461f","#ffb347"]},
 {pal:["#1f7d99","#35b6d6","#7fe8ff","#e0fbff"], horns:true, wings:true, wingCol:["#5fb8d8","#9fe8ff","#d8faff","#ffffff"], orbs:{n:5,kind:"feather",c:["#7fe8ff","#e0fbff"]}, swirl:["#35b6d6","#c8f6ff"]},
 {pal:["#1c1233","#33215a","#563a92","#9d7fe0"], ring:true, eye:"#ffcf3f", orbs:{n:6,kind:"rock",c:["#2a1a4a","#7a5ac8"]}, swirl:["#8a3ad0","#ff6ad8"]},
 {pal:["#c9a020","#f2cf55","#fff2b0","#ffffff"], spikes:{n:10,len:9,cone:true}, sparkle:true, halo:true, orbs:{n:6,kind:"spark",c:["#ffd84a","#ffffff"]}, swirl:["#f2cf55","#fff8d0"]},
];
// 보스 주변을 도는 장식(구슬·결정·불꽃·바위·깃털·별빛)
function bossOrb(P,x,y,kind,c,f){
 x=Math.round(x); y=Math.round(y);
 if(kind==="bubble"){ for(const [dx,dy] of [[-1,-2],[0,-2],[1,-2],[-2,-1],[2,-1],[-2,0],[2,0],[-2,1],[2,1],[-1,2],[0,2],[1,2]]) P.set(x+dx,y+dy,c[0]); P.set(x-1,y-1,c[1]); P.set(x,y-1,c[1]); P.set(x,y,c[0]); }
 else if(kind==="orb"){ P.rect(x-1,y-2,3,5,c[0]); P.rect(x-2,y-1,5,3,c[0]); P.set(x-1,y-1,c[1]); P.set(x,y-1,c[1]); P.set(x-1,y-2,K_OUT); P.set(x+1,y+2,K_OUT); }
 else if(kind==="crystal"){ for(let j=0;j<7;j++){ const w=j<3?j:6-j; for(let i=-w;i<=w;i++) P.set(x+i,y-3+j,i<0?c[1]:c[0]); } P.set(x,y-3,"#ffffff"); P.set(x-1,y-1,"#ffffff"); }
 else if(kind==="flame"){ const h=(f%2)?5:4; for(let j=0;j<h;j++){ const w=j<1?0:j<3?1:2; for(let i=-w;i<=w;i++) P.set(x+i,y-h+1+j,Math.abs(i)<1&&j>1?c[1]:c[0]); } P.set(x,y,c[1]); }
 else if(kind==="rock"){ P.rect(x-2,y-1,5,3,c[0]); P.rect(x-1,y-2,3,5,c[0]); P.set(x-1,y-2,c[1]); P.set(x,y-2,c[1]); P.set(x-2,y-1,c[1]); P.set(x+2,y+1,K_OUT); P.set(x+1,y+2,K_OUT); }
 else if(kind==="feather"){ for(let j=0;j<6;j++){ P.set(x-2+Math.round(j*.7),y+2-j,c[0]); P.set(x-1+Math.round(j*.7),y+2-j,c[1]); } P.set(x-3,y+3,c[0]); }
 else if(kind==="spark"){ const r=(f%2)?2:1; P.set(x,y,"#ffffff"); for(let k=1;k<=r;k++){ P.set(x+k,y,c[0]); P.set(x-k,y,c[0]); P.set(x,y+k,c[0]); P.set(x,y-k,c[0]); } }
}
function makeBoss(k,f){
 const S=BOSS_STYLE[k-1], N=56, P=new Pix(N,N), cx=28, cy=30, base=13, pal=S.pal;
 // 바닥 소용돌이(에너지 고리)
 const swirlRing=(front)=>{ if(!S.swirl) return; for(let a=0;a<Math.PI*2;a+=.03){ const sa=Math.sin(a); if(front!==(sa>0)) continue; const x=cx+Math.cos(a)*19, y=cy+base+3+sa*4.2; const seg=((a*6/Math.PI+f*1.5)%2)<1.2; if(!seg) continue; P.set(x,y,(Math.floor(a*10+f)%3===0)?S.swirl[1]:S.swirl[0]); } };
 // 몸을 가리지 않게 둘레의 정해진 자리에서 둥실둥실 떠다녀요
 const SLOTS=[-155,-118,-62,-25,160,20].map(d=>d*Math.PI/180);
 const orbPos=i=>{ const a=SLOTS[i%SLOTS.length]+Math.sin(f*Math.PI/2+i)*.06, bob=Math.round(Math.sin(f*Math.PI/2+i*1.7)*1.5); return [cx+Math.cos(a)*24, cy-2+Math.sin(a)*19+bob, 1]; };
 if(S.puddle){ for(let y=0;y<4;y++) for(let x=-17+y;x<=17-y;x++) P.set(cx+x,cy+base+2+y,y===0?pal[2]:pal[1]); }
 swirlRing(false);
 if(S.halo){ for(let a=0;a<Math.PI*2;a+=.02){ if(((a*8+f)%2)<1.3) P.set(cx+Math.cos(a)*25,cy+Math.sin(a)*25,(Math.floor(a*20)%2)?"#fff2b0":"#ffd84a"); } }
 if(S.arms){ for(const s2 of [-1,1]){ const ay=cy+4+(f%2)*(s2>0?1:-1); blob(P,cx+s2*13,ay,()=>3.6,pal); } }
 let R=th=>base;
 if(S.lobes) R=th=>base+S.lobes[0]*Math.sin(S.lobes[1]*th+f*1.3)+S.lobes[2]*Math.sin(S.lobes[3]*th-f);
 if(S.cloud) R=th=>base+(Math.sin(th)<.2? 2.4*Math.abs(Math.sin(4*th+.4)) : -1.5*Math.max(0,Math.sin(th))+.3);
 if(S.block) R=th=>base*.92/Math.max(Math.abs(Math.cos(th)),Math.abs(Math.sin(th)))**.85;
 if(S.flame) R=th=>base+.5*Math.sin(6*th+f);
 if(S.drips) R=th=>base*(Math.sin(th)>0?1.05:1)+.6*Math.sin(4*th+f);
 // 몸 뒤쪽 요소
 if(S.wings){ for(const s of [-1,1]){ const fl=(f%2)?1:0; blob(P,cx+s*13,cy-9+fl,th=>ellR(1.5,.75,6.6)(th),S.wingCol||["#9cc8e8","#bfe0f5","#dff2ff","#ffffff"]); for(let i=0;i<3;i++) P.set(cx+s*(9+i*3),cy-6+fl+i%2,(S.wingCol||["#9cc8e8"])[0]); } }
 if(S.tail){ for(let i=0;i<14;i++){ const t=i/14; const x=cx-12-i*1.4, y=cy+4+Math.sin(t*5+f)*3; const r=3.5*(1-t); for(let a=0;a<6.3;a+=.5) P.set(x+Math.cos(a)*r,y+Math.sin(a)*r,t<.4?pal[1]:pal[2]); } }
 if(S.ring){ for(let a=Math.PI;a<Math.PI*2;a+=.02){ const x=cx+Math.cos(a+f*.1)*22, y=cy+Math.sin(a+f*.1)*6; P.set(x,y,"#ffb347"); P.set(x,y+1,"#ff7a2a"); } }
 if(S.spikes){ const sp=S.spikes; for(let i=0;i<sp.n;i++){ const a=i/sp.n*Math.PI*2+f*.12, r0=base-1, r1=base+sp.len;
  if(sp.cone){ for(let w=-1.5;w<=1.5;w+=.5){ line(P,cx+Math.cos(a+w*.06)*r0,cy+Math.sin(a+w*.06)*r0,cx+Math.cos(a)*r1,cy+Math.sin(a)*r1,Math.abs(w)<.6?pal[3]:pal[2]); } }
  else { line(P,cx+Math.cos(a)*r0,cy+Math.sin(a)*r0,cx+Math.cos(a)*r1,cy+Math.sin(a)*r1,pal[0]); line(P,cx+Math.cos(a)*r0+.6,cy+Math.sin(a)*r0,cx+Math.cos(a)*r1+.6,cy+Math.sin(a)*r1,pal[0]); P.rect(cx+Math.cos(a)*(r1+1)-1.5,cy+Math.sin(a)*(r1+1)-1.5,3,3,sp.knob); } } }
 if(S.flame){ for(let i=0;i<7;i++){ const a=-Math.PI*(.12+.76*i/6), L=base+5+3*Math.abs(Math.sin(i*1.9+f*2.2))+(i===3?3:0);
  for(let w=-2;w<=2;w+=.5){ const c=Math.abs(w)<.8?"#ffe08a":Math.abs(w)<1.6?"#ff8a3a":"#e8461f"; line(P,cx+Math.cos(a+w*.09)*(base-2),cy+Math.sin(a+w*.09)*(base-2),cx+Math.cos(a)*L,cy+Math.sin(a)*L,c); } } }
 if(S.horns){ for(const s of [-1,1]){ for(let i=0;i<8;i++){ P.rect(cx+s*(7+i*.6)-1,cy-11-i*1.1,2,2,i<5?"#e0fbff":"#ffffff"); } } }
 // 몸통
 blob(P,cx,cy,R,pal);
 if(S.nucleus) blob(P,cx+6,cy+5,()=>3.5,["#173d85","#2456b0","#3a74d4","#8db8ff"]);
 if(S.radiation){ const rx=cx+8, ry=cy+7; P.rect(rx-3,ry-4,7,9,"#ffd84a"); P.rect(rx-4,ry-3,9,7,"#ffd84a"); P.set(rx,ry,"#1a1426");
  P.rect(rx-1,ry-4,3,2,"#1a1426"); P.set(rx,ry-2,"#1a1426");
  P.rect(rx-4,ry+1,2,3,"#1a1426"); P.set(rx-2,ry+1,"#1a1426");
  P.rect(rx+3,ry+1,2,3,"#1a1426"); P.set(rx+2,ry+1,"#1a1426"); }
 if(S.flame){ for(let i=0;i<9;i++){ const a=-Math.PI*(i+.5)/9; const r=R(a)-2; P.set(cx+Math.cos(a)*r,cy+Math.sin(a)*r,"#ffe08a"); } }
 outline(P,K_OUT);
 if(S.ring){ for(let a=0;a<Math.PI;a+=.02){ const x=cx+Math.cos(a+f*.1)*22, y=cy+Math.sin(a+f*.1)*6; P.set(x,y,"#ffd36a"); P.set(x,y+1,"#ff7a2a"); P.set(x,y-1,K_OUT); } }
 if(S.drips){ for(const [dx,len] of [[-8,4+f],[-2,6-f],[5,3+f*2],[10,5]]){ for(let j=0;j<len;j++) P.set(cx+dx,cy+base-1+j,j===len-1?pal[3]:pal[1]); P.set(cx+dx-1,cy+base+len-2,K_OUT); P.set(cx+dx+1,cy+base+len-2,K_OUT); } }
 if(S.rain){ for(let i=0;i<6;i++){ const x=cx-10+i*4, y=cy+base+2+((i*3+f*3)%6); P.set(x,y,"#7fd4ff"); P.set(x,y+1,"#bfeaff"); } }
 if(S.bigBolts){ for(const s2 of [-1,1]){ let x=cx+s2*17, y=cy-18+(f%2)*2; for(let i=0;i<9;i++){ const c=i%3===0?"#ffffff":"#fff36b"; P.set(x,y,c); P.set(x,y+1,c); P.set(x+s2,y,"#ffd84a"); P.set(x+s2,y+1,"#ffd84a"); P.set(x-s2,y,K_OUT); P.set(x+2*s2,y+1,K_OUT); x+=s2*((i%2)?2:-1); y+=2; } }
  for(let a=0;a<Math.PI*2;a+=.05){ if(((a*5+f)%2)<1){ const r=17+((Math.floor(a*7)+f)%2), px=cx+Math.cos(a)*r*1.15, py=cy+3+Math.sin(a)*r*.55; if(!P.get(px,py)) P.set(px,py,"#7ff3ff"); } } }
 swirlRing(true);
 if(S.orbs) for(let i=0;i<S.orbs.n;i++){ const [x,y,z]=orbPos(i); if(z>=0) bossOrb(P,x,y,S.orbs.kind,S.orbs.c,f); }
 if(S.bolts){ for(const s of [-1,1]){ let x=cx+s*16, y=cy-8; for(let i=0;i<6;i++){ P.set(x,y,"#fff3b8"); P.set(x+1,y,"#7ff3ff"); x+=s*((i%2)?1:-1); y+=2; } } }
 if(S.sparkle){ for(const [x,y] of [[6,8],[48,12],[10,46],[46,44]]){ const c=f?"#ffffff":"#fff2b0"; P.set(x,y,c); P.set(x-1,y,c); P.set(x+1,y,c); P.set(x,y-1,c); P.set(x,y+1,c); } }
 // 얼굴
 face(P,cx,cy-1, S.bigEyes?5.5:4.6, S.bigEyes?6:4, K_OUT, {eye:S.bigEyes||S.eye||"#ffffff", pupil:S.bigEyes?"#5a0000":K_OUT, mw:8, my:2});
 // 왕관
 const cyTop=cy-base-(S.flame?4:S.cloud?2:1)-6; const C1="#ffd84a", C2="#c98a10";
 P.rect(cx-6,cyTop+3,13,4,K_OUT); P.rect(cx-5,cyTop+4,11,2,C1); P.rect(cx-5,cyTop+5,11,1,C2);
 for(const dx of [-5,0,5]){ P.rect(cx+dx-1,cyTop,3,4,K_OUT); P.set(cx+dx,cyTop+1,C1); P.set(cx+dx,cyTop+2,C1); }
 P.set(cx,cyTop+4,"#ff4b5c"); P.set(cx-3,cyTop+4,"#5fc8ff"); P.set(cx+3,cyTop+4,"#5fc8ff");
 return P;
}
const BOSS_CACHE={};
function bossFrames(k){
 if(BOSS_CACHE[k]) return BOSS_CACHE[k];
 const fr=[0,1,2,3].map(f=>makeBoss(k,f));
 return BOSS_CACHE[k]={n:fr.map(p=>p.canvas(3)), hit:fr.map(p=>p.canvas(3,"#ffffff")), body:13, size:56};
}
const HEROES = [
 {id:"jk", name:"재경", hair:"short", female:false, glasses:true, hc:["#1e1714","#33261f","#5a4434"], skin:["#f9d3ab","#e2aa82"], shirt:["#7a5cff","#5a3fd0"], legs:["#34406e","#232b4f"]},
 {id:"sg", name:"성근", hair:"spiky", female:false, sharp:true, hc:["#17131f","#2a2433","#4a4058"], skin:["#f3c69a","#d99f74"], shirt:["#3fb37f","#2a7d58"], legs:["#3a3f4a","#262a33"]},
 {id:"jy", name:"지연", hair:"pony",  female:true, bigEye:true, hc:["#17131f","#2a2433","#4a4058"], skin:["#fad6b4","#e5ae8a"], shirt:["#ffcf3f","#d9a400"], legs:["#34406e","#232b4f"], tie:"#ff7bd5"},
 {id:"yr", name:"여림", hair:"wave",  female:true, bigEye:true, sharp:true, hc:["#0e0b12","#1d1824","#3a3245"], skin:["#f9d3ab","#e2aa82"], shirt:["#ff6b8a","#c8405f"], legs:["#5a3b6e","#3e2850"]},
 {id:"hs", name:"호선", hair:"long",  female:true, glasses:true, hc:["#2a1810","#4a2a1a","#7a4a2c"], skin:["#fbdcc0","#e8b892"], shirt:["#ff8a3c","#d0661e"], legs:["#2f4a5e","#1f3342"]},
 {id:"sm", name:"상민", chibi:"sm", hair:"mop", lip:"#7a3b34", female:false, glasses:true, blush:true, collar:true, coat:["#cfe0ef","#b3c8dc","#8ea6bf"], hc:["#141018","#23202b","#3d3848"], skin:["#fbe3c4","#e8c29c"], shirt:["#ffffff","#e6ecf3"], legs:["#4a5568","#323a48"]},
 {id:"st1", chibi:"cw", hair:"long2", uniform:true, female:true, lip:"#e58a8f", coat:["#ffffff","#e6eaf2","#b9c1d3"], hc:["#2a1712","#3e241b","#6a4232"], skin:["#fff1ea","#f1d3c6"], shirt:["#ffffff","#e6eaf2"], legs:["#5d6070","#44475a"]},
 {id:"st2", chibi:"sy", hair:"long2", uniform:"winter", kneeSocks:true, female:true, lip:"#d9707a", coat:["#2a2f45","#1e2235","#121524"], hc:["#141016","#221b24","#3d3442"], skin:["#fff1ea","#f1d3c6"], shirt:["#ffffff","#e6eaf2"], legs:["#b4b8c4","#7c8193"]},
 {id:"st3", chibi:"ej", ponyHigh:true, lip:"#d9707a", tie:"#e0475a", hc:["#1e1410","#33231b","#5a4032"], hair:"ponyC", uniform:"winter", kneeSocks:true, female:true, coat:["#2a2f45","#1e2235","#121524"], skin:["#fff1ea","#f1d3c6"], shirt:["#ffffff","#e6eaf2"], legs:["#b4b8c4","#7c8193"]},
 {id:"st4", chibi:"jh", ponyLow:true, lip:"#e08a90", tie:"#9b7be0", hc:["#141016","#241c26","#43384a"], hair:"ponyC", uniform:true, female:true, coat:["#ffffff","#e6eaf2","#b9c1d3"], skin:["#fff1ea","#f1d3c6"], shirt:["#ffffff","#e6eaf2"], legs:["#5d6070","#44475a"]},
];
const HC={W:"#f6f8fd",w:"#cfd6e8",v:"#98a2bd",F:"#2d3350",G:"#58d2ff",g:"#e6fdff",O:"#3a2a24",o:"#1f1613",m:"#c0605a",e:"#1a1426",b:"#f2a0a0",y:"#ffcf3f",C:"#d8f1ff",c:"#5ff0a0",x:"#2fbf74",sock:"#f2f2f7"};
// 사진 캐릭터는 머리를 크게(16×15) 손으로 찍은 도트로 그려요.
const HEAD_PIX={"sm": {"down": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHLLLHHHHHHh.", "hHHHHHHLLHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHLHHHHh", "hHHHHHHSSSSSHHHh", "hHSGGGSSSSGGGSHh", "sSGSSWGGGGSSWGSs", "sSGSESGSSGSESGSs", ".SGSESGSSGSESGS.", ".SSGGGSSSSGGGSS.", ".SPPSSSSSSSSPPS.", "..sSSSMSSMSSSs..", "...sssSMMSsss..."], "dside": [".....hhhhhhhh...", "...hhHHHHHHHHh..", "..hHHHHLLLHHHHh.", ".hHHHHHHHLLHHHHh", ".hHHHHHHHHHHHHHh", "hHHHHHHHHHHHLHHh", "hHHHHHHHHSSSSSHh", "hHHHSSGGGSSSGGSh", "hHssSGSSWGGGSWG.", "hHssSGSESGSGESG.", "hHsSSGSESGSGESG.", ".hSSSSGGGSSSGGS.", ".hSSSPPSSSSSSPS.", "..sSSSSSMSSMSS..", "...sssSSSMMSs..."], "side": [".....hhhhhhh....", "...hhHHHHHHHh...", "..hHHHHLLLHHHh..", ".hHHHHHHHLLHHHh.", ".hHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHSSSSh", "hHHHHHHHSSSGGGS.", "hHHHHHssSSGSSWG.", "hHHHHHssSSGSESGS", ".hHHHHHSSSGSESG.", ".hHHHHSSSSSGGGS.", "..hHHSSSSSSSPSS.", "...sSSSSSSSSMSS.", "....sssSSSSMMs.."], "up": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLHHHHHh.", "hHHHHHHLLHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "GHHHHHHHHHHHHHHG", "sHHHHHHHHHHHHHHs", ".hHHHHHHHHHHHHh.", ".hHHHHHHHHHHHHh.", "..hHHHHHHHHHHh..", "..ssHHHHHHHHss..", "...ssssssssss..."]}, "cw": {"down": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLLHHHHh.", "hHHHHHHLLHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHhHhhHHhhHhHHh", "hHHESSSSSSSSEHHh", "hHHEWESSSSEWEHHh", "hHHSEESSSSEESHHh", "hHHSSSSSSSSSSHHh", "hHHPPSSSSSSPPHHh", "hHHSSSSRRSSSSHHh", "hHHHsSSSSSSsHHHh", ".LHHHssssssHHHL."], "dside": [".....hhhhhhhh...", "...hhHHHHHHHHh..", "..hHHHHHLLLHHHh.", ".hHHHHHHHHLLHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHhHhhhHhhHh", "hHHHHESSSSSSSEHh", "hHHHHEWESSSWEEHh", "hHHHHSEESSSEESHh", "hHHHHSSSSSSSSSHh", "hHHHHSPPSSSSPSHh", "hHHHHHSSSRRSSSh.", "hHHHHHHsSSSSsHh.", ".LHHHHHHssssHHL."], "side": [".....hhhhhhh....", "...hhHHHHHHHh...", "..hHHHHHLLLHHh..", ".hHHHHHHHHLLHHh.", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHhhhhhh", "hHHHHHHHHHSESSS.", "hHHHHHHHHSSEWES.", "hHHHHHHHHSSSEES.", "hHHHHHHHHSSSSSSS", "hHHHHHHHHSSSSPS.", "hHHHHHHHHHSSSRS.", "hHHHHHHHHHHsSs..", ".LHHHHHHHHHL...."], "up": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLLHHHHh.", "hHHHHHHLLHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", ".LHHHHHHHHHHHHL."]}, "sy": {"down": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLLHHHHh.", "hHHHHHHLLHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHhhhhhhhhhhHHh", "hHHESSSSSSSSEHHh", "hHHEWESSSSEWEHHh", "hHHSEESSSSEESHHh", "hHHSSSSSSSSSSHHh", "hHHSSSSSSSSSSHHh", "hHHSSSSRRSSSSHHh", "hHHHsSSSSSSsHHHh", ".LHHHssssssHHHL."], "dside": [".....hhhhhhhh...", "...hhHHHHHHHHh..", "..hHHHHHLLLHHHh.", ".hHHHHHHHHLLHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHhhhhhhhhHh", "hHHHHESSSSSSSEHh", "hHHHHEWESSSWEEHh", "hHHHHSEESSSEESHh", "hHHHHSSSSSSSSSHh", "hHHHHSSSSSSSSSHh", "hHHHHHSSSRRSSSh.", "hHHHHHHsSSSSsHh.", ".LHHHHHHssssHHL."], "side": [".....hhhhhhh....", "...hhHHHHHHHh...", "..hHHHHHLLLHHh..", ".hHHHHHHHHLLHHh.", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHhhhhhh", "hHHHHHHHHHSESSS.", "hHHHHHHHHSSEWES.", "hHHHHHHHHSSSEES.", "hHHHHHHHHSSSSSSS", "hHHHHHHHHSSSSSS.", "hHHHHHHHHHSSSRS.", "hHHHHHHHHHHsSs..", ".LHHHHHHHHHL...."], "up": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLLHHHHh.", "hHHHHHHLLHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", ".LHHHHHHHHHHHHL."]}, "ej": {"down": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLLHHHHh.", "hHHHHHHLLHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHhhhHHHh", "hHHhhhhhhSSSHHHh", "hHSGGGSSSSGGGSHh", "hSGECCGSSGCCEGSh", "hSGCEEGGGGEECGSh", "hSGCCCGSSGCCCGSh", "hSSGGGSSSSGGGSSh", "hPPSSSSSSSSSSPPh", ".hSSSSSRRSSSSSh.", "..ssssssssssss.."], "dside": [".....hhhhhhhh...", "...hhHHHHHHHHh..", "..hHHHHHLLLHHHh.", ".hHHHHHHHHLLHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHhhhHHh", "hHHHHhhhhhSSSHHh", "hHHHHGGSSSGGGSHh", "hHHHGECGSGCCEGSh", "hHHHGEEGGGEECGSh", "hHHHGCCGSGCCCGSh", "hHHHSGGSSSGGGSSh", "hHHHSPSSSSSSPPSh", ".hHHSSSSSRRSSSh.", "..hHsssssssss..."], "side": [".....hhhhhhh....", "...hhHHHHHHHh...", "..hHHHHHLLLHHh..", ".hHHHHHHHHLLHHh.", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHhhhhhh", "hHHHHHHHHSSGGGS.", "hHHHHHHHHSGECCG.", "hHHHHHHGGGGCEEG.", "hHHHHHHSSSGCCCGS", "hHHHHHHSSSSGGGS.", "hHHHHHHSSSSSSPS.", "hHHHHHHHSSSSSRS.", ".hHHHHHHssssss.."], "up": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLLHHHHh.", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", ".hHHHHHHHHHHHHh.", "..hHHHHHHHHHHh..", "...ssssssssss..."]}, "jh": {"down": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLLHHHHh.", "hHHHHHHLLHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHhhhhhhhhhhHHh", "hHSGGGSSSSGGGSHh", "hHGCCCGSSGCCCGHh", "hHGCEEGGGGEECGHh", "hHGECCGSSGCCEGHh", "hHSGGGSSSSGGGSHh", "hHPSSSSSSSSSSPHh", ".hHSSSSRRSSSSHh.", "..ssssssssssss.."], "dside": [".....hhhhhhhh...", "...hhHHHHHHHHh..", "..hHHHHHLLLHHHh.", ".hHHHHHHHHLLHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHhhhhhhhhhHh", "hHHHHGGSSSGGGSHh", "hHHHGCCGSGCCCGHh", "hHHHGEEGGGEECGHh", "hHHHGECGSGCCEGHh", "hHHHSGGSSSGGGSHh", "hHHHSPSSSSSSPPHh", ".hHHSSSSSRRSSSh.", "..hHsssssssss..."], "side": [".....hhhhhhh....", "...hhHHHHHHHh...", "..hHHHHHLLLHHh..", ".hHHHHHHHHLLHHh.", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHhhhhhh", "hHHHHHHHHSSGGGS.", "hHHHHHHHHSGCCCG.", "hHHHHHHGGGGCEEG.", "hHHHHHHSHHGECCGS", "hHHHHHHSHHSGGGS.", "hHHHHHHSHHSSSPS.", "hHHHHHHHHHSSSRS.", ".hHHHHHHssssss.."], "up": ["....hhhhhhhh....", "..hhHHHHHHHHhh..", ".hHHHHLLLLHHHHh.", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", "hHHHHHHHHHHHHHHh", ".hHHHHHHHHHHHHh.", "..hHHHHHHHHHHh..", "...ssssssssss..."]}};
function stampHead(P, H, dir, y0, st){
 const v = dir==="uside" ? "up" : dir; const rows = HEAD_PIX[H.chibi][v]; if(!rows) return;
 const hc=H.hc, S=H.skin;
 const pal={h:hc[0],H:hc[1],L:hc[2],S:S[0],s:S[1],E:"#1a1426",W:"#ffffff",G:"#1b1620",P:"#f59aa8",M:"#7a3b34",R:H.lip||"#e0475a",C:"#e8f1f8"};
 const x0 = dir==="dside"?5:(dir==="uside"?5:4);
 rows.forEach((r,y)=>{ for(let x=0;x<16;x++){ let c=r[x]; if(c===".") continue;
  if(st.blink && (c==="E"||c==="W") && (v==="down"||v==="dside"||v==="side")){ const below=rows[y+1]&&rows[y+1][x]; c = (below==="E"||below==="W") ? "S" : "E"; }
  P.set(x0+x, y0+y, pal[c]); } });
}
// 우승자 세은: 큰 얼굴 + 작은 몸, 귀 끝이 파란 고양이 (24×28 도트, 미리 그린 프레임)
const CAT_PIX={};
function catPix(dir, fr, st){
 const rows = (CAT_PIX[dir]||CAT_PIX.down)[fr>=0 ? fr : 0], P=new Pix(24,31), oy = 3 + (fr<0 && st.breath ? 1 : 0);
 rows.forEach((r,y)=>{ for(let x=0;x<24;x++){ let c=r[x]; if(c===".") continue;
  if(st.blink && c==="e" && rows[y+1] && rows[y+1][x]==="e") c="w";
  P.set(x, oy+y, CAT_PAL[c]); } });
 return P;
}
function heroPix(H, dir, fr, st){
 if(H.cat) return catPix(dir, fr, st);
 const P=new Pix(24,31), S=H.skin, hc=H.hc, walking=fr>=0;
 const bob = walking ? ((fr===1||fr===3)?-1:0) : (st.breath?1:0);
 const sw = walking ? [1,0,-1,0][fr] : 0;             // 팔 흔들기
 const R=(x,y,w,h,c)=>P.rect(x,y,w,h,c), D=(x,y,c)=>P.set(x,y,c);
 const side=dir==="side", qd=dir==="dside", qu=dir==="uside", back=dir==="up"||qu, q=qd||qu, o=q?2:0;   // o: ¾ 방향일 때 얼굴·옷 앞섶을 오른쪽으로 옮기는 양
 // ---------- 다리 ----------
 const shoe=(x,y,w)=>{ R(x,y,w,2,HC.O); R(x,y+1,w,1,HC.o); };
 if(!side){
  const liftL = walking&&fr===2?1:0, liftR = walking&&fr===0?1:0;
  const lx = 8 + (q&&walking&&fr===2?1:0), rx = 13 + (q?1:0) + (q&&walking&&fr===0?1:0);
  if(H.female){
   R(lx,22-liftL,3,5,S[0]); R(rx,22-liftR,3,5,S[0]); const sk=H.kneeSocks?23:24; R(lx,sk-liftL,3,27-sk,HC.sock); R(rx,sk-liftR,3,27-sk,HC.sock);
  } else { R(lx,22-liftL,3,5,H.legs[0]); R(rx,22-liftR,3,5,H.legs[0]); R(lx+2,22-liftL,1,5,H.legs[1]); R(rx+2,22-liftR,1,5,H.legs[1]); }
  shoe(lx-1+(q?1:0),27-liftL,4); shoe(rx+(q?1:0),27-liftR,4);
 } else {
  const pos=[[13,7],[11,10],[7,13],[10,11]][walking?fr:1].map(v=>v+0);   // 앞다리 x, 뒷다리 x
  const lift = walking&&(fr===1||fr===3)?1:0;
  const legC = H.female?S:[H.legs[0],H.legs[1]];
  // 뒷다리(어둡게)
  R(pos[1],22,3,5,H.female?S[1]:H.legs[1]); if(H.female) R(pos[1],24,3,3,"#d8d8e2"); shoe(pos[1],27,4);
  // 앞다리
  R(pos[0],22-lift,3,5,legC[0]); if(H.female) R(pos[0],24-lift,3,3,HC.sock); shoe(pos[0],27-lift,4);
 }
 const T=(H.chibi?15:13)+bob;   // 어깨 높이
 const CW=H.coat?H.coat[0]:HC.W, Cw=H.coat?H.coat[1]:HC.w, Cv=H.coat?H.coat[2]:HC.v;
 // ---------- 뒤쪽 머리(포니테일 등) ----------
 const swing = walking ? [1,0,-1,0][fr] : 0;
 if(H.hair==="pony"){
  if(back){}
  else if(qd){ R(2+swing,T-8,4,3,hc[1]); R(2+swing,T-5,3,4,hc[1]); R(3+swing,T-7,1,3,hc[2]); R(5,T-8,2,2,H.tie); }
  else if(side){ R(2+swing,T-8,5,4,hc[1]); R(1+swing,T-5,4,5,hc[1]); R(2+swing,T-7,2,3,hc[2]); R(6,T-8,2,2,H.tie); }
  else { R(17+(swing>0?1:0),T-7,2,7,hc[0]); }
 }
 // ---------- 몸통(가운) ----------
 if(!side){
  R(6,T,12,9,CW); R(5,T+5,14,5,CW); R(5,T+9,14,1,Cw);
  R(15,T+1,2,8,Cw); R(17,T+5,2,5,Cv);
  if(!back && H.coat){
   if(H.collar){ R(8+o,T,3,2,"#ffffff"); R(13+o,T,3,2,"#ffffff"); D(10+o,T+2,"#ffffff"); D(13+o,T+2,"#ffffff"); D(11+o,T,Cv); D(12+o,T,Cv); }
   if(H.neck){ R(10+o,T,4,1,H.skin[1]); R(9+o,T+1,6,1,Cw); }
   if(!H.uniform){ R(6,T+8,12,1,Cw); for(let i=0;i<6;i++) D(7+i*2,T+9,Cv); }   // 니트 밑단
   if(q) R(5,T+1,2,8,Cw);
  } else if(!back){
   if(H.female){ R(10+o,T,4,6,"#ffffff"); R(11+o,T,2,2,H.tie); D(10+o,T+1,H.tie); D(13+o,T+1,H.tie); R(7,T+7,10,3,H.legs[0]); R(7,T+9,10,1,H.legs[1]); for(let i=0;i<5;i++) D(8+i*2,T+8,H.legs[1]); }
   else { R(10+o,T,4,6,H.shirt[0]); R(11+o,T+1,2,5,H.shirt[1]); }
   R(9+o,T,1,6,HC.w); R(14+o,T,1,6,HC.w);        // 옷깃
   R(6,T+7,3,1,HC.w); if(!q) D(15,T+2,HC.y); else R(5,T+1,2,8,HC.w);   // 주머니, 배지 / ¾: 왼쪽 옆구리 그늘
  } else { if(!H.coat){ R(11+o,T+4,2,6,HC.w); R(6,T+6,12,1,HC.w); } else R(6,T+8,12,1,Cw); if(qu) R(16,T+1,2,8,Cv); }
 } else {
  R(8,T,8,9,CW); R(7,T+5,10,5,CW); R(7,T+9,10,1,Cw); R(14,T+1,2,8,Cw); R(16,T+5,1,5,Cv);
  if(H.collar){ R(14,T,3,2,"#ffffff"); } else if(!H.coat) R(15,T,1,5,H.female?"#ffffff":H.shirt[0]); if(H.female){ R(8,T+7,8,3,H.legs[0]); }
  if(H.robe){   // 마법사 로브: 아래로 퍼지는 자락·금테·허리끈·앞섶 무늬
   const RB=H.robe; R(7,T+10,10,1,CW); R(6,T+11,12,1,Cw); R(6,T+12,12,1,RB.trim); D(16,T+10,Cv); D(17,T+11,Cv);
   R(7,T+5,10,1,RB.belt); D(14,T+5,RB.trim); D(14,T+6,RB.trim); D(15,T+7,RB.trim);
   R(14,T+1,1,4,RB.trim); D(9,T+2,Cw); D(9,T+8,Cw); D(11,T+9,Cv);
   R(14,T,3,2,RB.trim); D(15,T+1,Cv);
  }
  if(H.vest){   // 창병 조끼: 흰 깃·금 단추 두 줄·가죽 허리띠
   const VS=H.vest; R(14,T,3,2,"#ffffff"); D(13,T+1,"#ffffff");
   for(let y=T+2;y<T+8;y+=2){ D(13,y,VS.btn); D(15,y,VS.btn); }
   R(7,T+6,10,1,VS.belt); R(12,T+6,2,1,VS.btn); D(9,T+3,Cw); D(9,T+4,Cw);
   R(8,T+9,8,1,Cv); D(10,T+9,VS.btn);
  }
 }
 // ---------- 교복(우승자 채원) ----------
 if(H.uniform==="casual"){
  const HD=H.shirt[0], HD2=H.shirt[1];
  if(!side){
   if(!back){
    R(9+o,T,6,7,HD); R(9+o,T,6,1,HD2);                          // 후드티 앞판
    R(8+o,T,1,2,HD2); R(15+o,T,1,2,HD2);                         // 후드 테두리
    D(10+o,T+1,"#ffffff"); D(10+o,T+2,"#ffffff"); D(13+o,T+1,"#ffffff"); D(13+o,T+2,"#ffffff");   // 후드 끈
    R(10+o,T+5,4,1,HD2);                                          // 캥거루 주머니
    R(8+o,T+1,1,8,Cv); R(15+o,T+1,1,8,Cv);                       // 야상 앞섶
    if(!q){ R(5,T+5,3,1,Cv); R(16,T+5,3,1,Cv); D(6,T+2,Cv); D(17,T+2,Cv); }   // 주머니·견장
   } else { R(8,T,8,3,HD); R(8,T+2,8,1,HD2); R(9,T+3,6,1,HD2); }  // 등 뒤 후드
  } else {
   R(8,T,4,3,HD); R(8,T+2,4,1,HD2); R(15,T,1,7,HD); R(10,T+5,3,1,Cv);
  }
 } else if(H.uniform==="winter"){
  const SK=H.legs, GD="#e8c34a", RB="#d8434f";
  if(!side){
   R(5,T+7,14,3,SK[0]); for(let i=0;i<7;i++){ D(5+i*2,T+8,SK[1]); D(6+i*2,T+9,SK[1]); } for(let x=5;x<19;x+=3) R(x,T+7,1,3,SK[1]); R(5,T+7,14,1,"#9a9eaa");   // 체크 치마
   if(!back){
    R(10+o,T,4,1,H.skin[1]);                                       // 목
    R(9+o,T,2,2,"#ffffff"); R(13+o,T,2,2,"#ffffff"); R(11+o,T+1,2,3,"#ffffff");   // 흰 셔츠 깃(V자)
    D(11+o,T+4,H.coat[2]); D(12+o,T+4,H.coat[2]);
    D(12+o,T+5,GD); D(12+o,T+7,GD);                               // 금단추
    if(!q){ R(15,T+2,2,1,RB); D(15,T+3,"#ffffff"); D(16,T+3,RB); } else R(16,T+2,2,1,RB);   // 가슴 배지
   } else { R(9,T,6,1,"#ffffff"); }
  } else {
   R(7,T+7,10,3,SK[0]); for(let x=7;x<17;x+=3) R(x,T+7,1,3,SK[1]); R(7,T+7,10,1,"#9a9eaa");
   R(14,T,2,2,"#ffffff"); D(15,T+4,GD);
  }
 } else if(H.uniform){
  const PL=["#9a9ca8","#3d4158","#d6d8df"], SK=H.legs;
  if(!side){
   // 체크 치마
   R(5,T+7,14,3,SK[0]); for(let i=0;i<7;i++){ D(5+i*2,T+8,SK[1]); D(6+i*2,T+9,SK[1]); } R(5,T+7,14,1,SK[1]);
   if(!back){
    R(7+o,T,10,2,"#ffffff"); R(7+o,T+2,2,1,"#ffffff"); R(15+o,T+2,2,1,"#ffffff");      // 넓은 깃
    D(7+o,T+2,PL[0]); D(16+o,T+2,PL[0]); R(8+o,T,1,1,PL[0]); R(15+o,T,1,1,PL[0]);       // 깃 테두리 체크
    R(10+o,T,4,1,H.skin[1]);                                                            // 목
    // 체크 리본
    R(8+o,T+1,3,2,PL[0]); R(13+o,T+1,3,2,PL[0]); D(8+o,T+1,PL[1]); D(10+o,T+2,PL[1]); D(13+o,T+2,PL[1]); D(15+o,T+1,PL[1]); D(9+o,T+1,PL[2]); D(14+o,T+2,PL[2]);
    R(11+o,T+1,2,2,PL[1]); D(10+o,T+3,PL[0]); D(10+o,T+4,PL[1]); D(13+o,T+3,PL[1]); D(13+o,T+4,PL[0]);   // 체크 리본과 꼬리
    if(!q){ D(15,T+5,"#5e8fd6"); D(15,T+6,"#e8c34a"); }                                // 학교 배지
   } else { R(7,T,10,3,"#ffffff"); R(7,T+2,10,1,PL[0]); }                               // 등 뒤 세일러 깃
  } else {
   R(7,T+7,10,3,SK[0]); for(let i=0;i<5;i++) D(8+i*2,T+8,SK[1]); R(7,T+7,10,1,SK[1]);
   R(9,T,6,2,"#ffffff"); D(15,T+1,PL[1]); D(15,T+2,PL[0]); D(16,T+1,PL[0]);
  }
 }
 // ---------- 긴 생머리(어깨 아래까지) ----------
 if(H.hair==="long2"){
  const h1=hc[1], h0=hc[0], h2=hc[2];
  if(back){ R(6,T,12,7,h1); R(5,T,1,6,h0); R(18,T,1,6,h0); R(8,T+1,1,5,h2); R(13,T+1,1,4,h2); R(7,T+7,10,1,h0); }
  else if(side){ R(5,T,5,7,h1); R(4,T,1,6,h0); R(6,T+1,1,5,h2); R(5,T+7,4,1,h0); }
  else if(qd){ R(5,T,3,7,h1); R(5,T,1,7,h0); R(17,T,2,6,h1); R(18,T,1,6,h0); }
  else { R(5,T,2,7,h1); R(5,T,1,7,h0); R(17,T,2,7,h1); R(18,T,1,7,h0); }
 }
 // ---------- 팔 ----------
 const flask=(x,y)=>{ if(H.gear){ drawGear(P,H.gear,x,y,H.gearCol); return; } R(x,y,3,5,HC.C); R(x,y+2,3,3,HC.c); D(x,y+2,"#ffffff"); D(x+1,y-1,HC.C); };
 if(!side){
  const aL=back?-sw:sw, aR=-aL;
  if(q){ R(5,T+2+aL,2,6,Cw); R(5,T+8+aL,2,2,S[1]); }
  else { R(4,T+1+aL,2,7,CW); R(4,T+1+aL,1,7,Cw); R(4,T+8+aL,2,2,S[0]); }
  R(18,T+1+aR,2,7,CW); R(19,T+1+aR,1,7,Cv); R(18,T+8+aR,2,2,S[0]);
  if(back) flask(q?2:1,T+6+aL); else flask(20,T+6+aR);
 } else {
  const fx=11+sw*2;                         // 아래팔 위치(앞뒤로 흔들림)
  R(11,T+1,3,4,CW); R(fx,T+4,3,4,CW);
  R(11,T+1,1,4,Cv); R(fx,T+4,1,4,Cv); R(13,T+1,1,3,Cw); R(fx+2,T+4,1,4,Cw);
  R(fx,T+8,3,2,S[0]); flask(fx+3,T+5);
 }
 if(H.hair==="long2" && !back && !side){ const h1=hc[1],h0=hc[0],h2=hc[2]; const lx=qd?6:6, rx=qd?17:16;
  R(lx,T,2,6,h1); D(lx,T+6,h0); D(lx+1,T+1,h2); R(rx,T,2,5,h1); D(rx+1,T+5,h0); if(!qd) D(rx,T+1,h2); }
 if(H.chibi){ stampHead(P,H,dir,bob,st);
  if(H.hair==="ponyC" && H.ponyHigh){ const sw2=walking?[1,0,-1,0][fr]:0, h0=hc[0],h1=hc[1],h2=hc[2];   // 높이 묶은 포니테일
   if(back||qu){ const x=(qu?9:10)+sw2; R(x+1,bob+2,2,2,H.tie); R(x,bob+4,4,7,h1); R(x+1,bob+11,3,6,h1); R(x+1,bob+17,2,2,h0); R(x+1,bob+5,1,8,h2); R(x-1,bob+5,1,5,h0); R(x+4,bob+5,1,5,h0); }
   else if(side){ R(5,bob+1,2,2,H.tie); R(1+sw2,bob+2,5,3,h1); R(0+sw2,bob+5,4,6,h1); R(1+sw2,bob+11,3,4,h1); R(1+sw2,bob+15,2,2,h0); R(0+sw2,bob+5,1,6,h0); R(2+sw2,bob+3,1,8,h2); }
   else if(qd){ R(5,bob+1,2,2,H.tie); R(2+sw2,bob+2,4,3,h1); R(1+sw2,bob+5,3,7,h1); R(1+sw2,bob+12,2,2,h0); R(1+sw2,bob+5,1,7,h0); }
   else { R(18,bob+1,2,2,H.tie); R(19,bob+3,3,4,h1); R(20,bob+7,2,6,h1); R(20,bob+13,2,2,h0); R(21,bob+4,1,9,h0); }
  } else if(H.hair==="ponyC" && H.ponyLow){ const sw2=walking?[1,0,-1,0][fr]:0, h0=hc[0],h1=hc[1],h2=hc[2];   // 낮게 묶은 포니테일 (리본)
   if(back||qu){ const x=(qu?9:10)+sw2; R(x,bob+12,4,2,H.tie); D(x-1,bob+12,H.tie); D(x+4,bob+12,H.tie); R(x+1,bob+14,3,6,h1); R(x+1,bob+20,2,2,h0); R(x+2,bob+15,1,4,h2); }
   else if(side){ R(4,bob+12,2,2,H.tie); R(3+sw2,bob+14,3,6,h1); R(3+sw2,bob+20,2,2,h0); R(3+sw2,bob+14,1,6,h0); }
   else if(qd){ D(4,bob+13,H.tie); D(5,bob+13,H.tie); R(3+sw2,bob+14,2,5,h1); R(3+sw2,bob+19,2,1,h0); }
   else { D(19,bob+13,H.tie); D(20,bob+12,H.tie); R(20,bob+14,2,5,h1); R(20,bob+19,2,1,h0); }
  } else if(H.hair==="ponyC"){ const sw2=walking?[1,0,-1,0][fr]:0, h0=hc[0],h1=hc[1],h2=hc[2];
   if(back){ const x=10+sw2; R(x+1,bob+9,2,1,H.tie); R(x,bob+10,4,5,h1); R(x+1,bob+15,3,4,h1); R(x+1,bob+19,2,2,h0); R(x+1,bob+11,1,5,h2); R(x-1,bob+11,1,4,h0); R(x+4,bob+11,1,4,h0); }
   else if(side){ R(5,bob+6,2,2,H.tie); R(2+sw2,bob+7,4,4,h1); R(2+sw2,bob+11,3,5,h1); R(3+sw2,bob+16,2,2,h0); R(2+sw2,bob+8,1,8,h0); R(3+sw2,bob+8,1,5,h2); }
   else if(qd){ R(3+sw2,bob+6,3,6,h1); R(3+sw2,bob+12,2,3,h0); R(3+sw2,bob+6,1,8,h0); D(5,bob+5,H.tie); D(5,bob+6,H.tie); }
   else if(!back){ R(19,bob+6,2,2,H.tie); R(20,bob+8,2,5,h1); R(20,bob+13,2,2,h0); R(21,bob+8,1,6,h0); }   // 정면: 뒤로 묶은 머리가 살짝 보임
   else if(qu){ const x=8+sw2; R(x+1,bob+9,2,1,H.tie); R(x,bob+10,4,5,h1); R(x+1,bob+15,3,4,h1); R(x+1,bob+19,2,2,h0); R(x+1,bob+11,1,5,h2); }
  }
 } else {
 // ---------- 머리 ----------
 const hy=T-11;
 if(!side){
  R(7,hy,10,10,S[0]); R(6,hy+1,12,8,S[0]); R(16,hy+2,1,7,S[1]); R(8,hy+9,8,1,S[1]);
  if(!back&&!q){ R(5,hy+5,1,2,S[1]); R(18,hy+5,1,2,S[1]); }
  if(qd){ R(18,hy+5,1,2,S[0]); }
 } else {
  R(7,hy,10,10,S[0]); R(6,hy+1,12,8,S[0]); R(18,hy+5,1,2,S[0]); R(17,hy+6,2,1,S[1]);   // 코
 }
 // ---------- 얼굴 ----------
 const eyesF=(l,r,ey)=>{ const E=HC.e;
  const one=(x,o)=>{ const out=o<0?x-1:x+2, inn=o<0?x+1:x;
   if(H.bigEye){ R(x,ey-1,2,3,E); D(x,ey-1,"#ffffff"); D(inn,ey+1,"#6a5a8a"); if(H.sharp){ D(out,ey-1,E); D(out,ey-2,E); } }
   else if(H.sharp){ R(x,ey,2,1,E); D(out,ey,E); D(out,ey-1,E); D(inn,ey+1,E); }
   else { R(x,ey,2,2,E); D(x,ey,"#ffffff"); } };
  if(l!=null) one(l,-1); one(r,1); };
 const MC=H.lip||HC.m, BC=H.blush?"#f59aa8":HC.b;
 if(!back){
  const ey=hy+5;
  if(qd){
   if(st.blink){ R(10,ey+1,2,1,HC.e); R(15,ey+1,2,1,HC.e); }
   else eyesF(10,15,ey);
   D(9,ey+2,BC); D(17,ey+2,BC);  R(13,ey+3,2,1,MC); R(7,ey,2,2,S[1]);   // 귀
  } else if(!side){
   if(st.blink){ R(8,ey+1,2,1,HC.e); R(14,ey+1,2,1,HC.e); }
   else eyesF(8,14,ey);
   D(7,ey+2,BC); D(16,ey+2,BC);  R(11,ey+3,2,1,MC); if(H.blush){ D(10,ey+3,MC); D(13,ey+3,MC); R(11,ey+4,2,1,MC); R(11,ey+3,2,1,S[0]); }
  } else {
   if(st.blink) R(14,ey+1,2,1,HC.e); else eyesF(null,14,ey);
   D(16,ey+2,BC); R(16,ey+3,2,1,MC); R(10,ey,2,2,S[1]);    // 귀
  }
 }
 // ---------- 머리카락 ----------
 const hairTop=()=>{ R(7,hy-1,10,1,hc[1]); R(6,hy,12,3,hc[1]); R(5,hy+1,1,3,hc[0]); R(18,hy+1,1,3,hc[0]); R(8,hy,4,1,hc[2]); R(7,hy+1,2,1,hc[2]); };
 if(back){
  hairTop(); R(6,hy+3,12,6,hc[1]); R(5,hy+3,1,5,hc[0]); R(18,hy+3,1,5,hc[0]); R(7,hy+3,2,2,hc[2]);
  if(H.hair==="bob"||H.hair==="pony") { R(5,hy+8,14,2,hc[1]); }
  else R(8,hy+9,8,1,S[1]);
  if(H.hair==="spiky") for(const x of [7,10,13,16]) R(x,hy-2,2,1,hc[1]);
  if(qu){ R(17,hy+4,2,4,S[0]); R(18,hy+5,1,2,S[1]); D(16,hy+5,S[1]); if(H.hair==="bob") R(17,hy+3,2,4,hc[1]); }
 if(H.hair==="pony"){ const px=(qu?8:10)+swing; R(px,T-7,4,2,H.tie); R(px,T-5,4,3,hc[1]); R(px+1,T-2,3,3,hc[1]); R(px+1,T+1,2,2,hc[0]); R(px+1,T-5,1,4,hc[2]); }
 } else if(qd){
  hairTop(); R(6,hy+3,3,4,hc[1]); R(6,hy+7,2,2,hc[1]); R(9,hy+3,3,1,hc[1]); R(16,hy+3,2,1,hc[1]); R(18,hy+3,1,2,hc[1]);
  if(H.hair==="spiky"){ for(const x of [7,10,13,16]) R(x,hy-2,2,1,hc[1]); }
  if(H.hair==="bob"){ R(5,hy+3,3,7,hc[1]); R(5,hy+3,1,7,hc[0]); R(17,hy+3,2,6,hc[1]); R(10,hy+3,6,1,hc[1]); D(17,hy+3,H.pin); D(18,hy+2,H.pin); }
  if(H.hair==="pony"){ R(6,hy+3,2,6,hc[1]); R(17,hy+3,2,4,hc[1]); }
 } else if(!side){
  hairTop(); R(7,hy+3,3,1,hc[1]); R(14,hy+3,3,1,hc[1]); R(6,hy+3,1,3,hc[1]); R(17,hy+3,1,3,hc[1]);
  if(H.hair==="spiky"){ for(const x of [7,10,13,16]) R(x,hy-2,2,1,hc[1]); R(11,hy+3,2,1,hc[1]); }
  if(H.hair==="bob"){ R(5,hy+3,2,7,hc[1]); R(17,hy+3,2,7,hc[1]); R(5,hy+3,1,7,hc[0]); R(9,hy+3,6,1,hc[1]); D(16,hy+3,H.pin); D(17,hy+2,H.pin); }
  if(H.hair==="pony"){ R(5,hy+3,2,5,hc[1]); R(17,hy+3,2,5,hc[1]); R(9,hy+3,2,1,hc[1]); }
 } else {
  hairTop(); R(6,hy+3,6,4,hc[1]); R(6,hy+7,4,2,hc[1]); R(12,hy+3,5,1,hc[1]); R(7,hy+3,2,2,hc[2]);
  if(H.hair==="spiky") for(const x of [7,10,13]) R(x,hy-2,2,1,hc[1]);
  if(H.hair==="bob"){ R(6,hy+3,5,7,hc[1]); D(12,hy+2,H.pin); }
 }
 if(H.hair==="long"||H.hair==="wave"){   // 호선: 허리까지 오는 긴 생머리 + 머리띠
  if(back){ R(5,hy+3,14,13,hc[1]); R(5,hy+3,1,13,hc[0]); R(18,hy+3,1,13,hc[0]); R(9,hy+4,1,9,hc[2]); R(14,hy+5,1,7,hc[2]); R(6,hy+16,12,1,hc[0]); R(6,hy,12,1,H.band); }
  else if(qd){ R(5,hy+3,3,12,hc[1]); R(5,hy+3,1,12,hc[0]); R(6,hy+5,1,7,hc[2]); R(17,hy+3,2,11,hc[1]); R(18,hy+4,1,10,hc[0]); R(9,hy+3,4,1,hc[1]); R(7,hy,11,1,H.band); }
  else if(!side){ R(4,hy+3,3,12,hc[1]); R(17,hy+3,3,12,hc[1]); R(4,hy+3,1,12,hc[0]); R(19,hy+3,1,12,hc[0]); R(5,hy+5,1,7,hc[2]); R(18,hy+5,1,7,hc[2]); R(8,hy+3,3,1,hc[1]); R(6,hy,12,1,H.band); }
  else { R(5,hy+3,6,13,hc[1]); R(5,hy+3,1,13,hc[0]); R(7,hy+5,1,8,hc[2]); R(6,hy,11,1,H.band); }
 }

 if(H.hair==="wave"){ const h0=hc[0], h2=hc[2];
  const xs = back?[4,19]: qd?[4,19]: side?[4,11]: [3,20];
  for(let j=0;j<12;j++){ const ph=(j%4)<2?0:1; xs.forEach((x,k)=>D(x+(k===0?-1:1)*ph,hy+4+j,h0)); }
  if(!side&&!back){ for(let j=0;j<10;j+=3){ D(5,hy+5+j,h2); D(18,hy+5+j,h2); } }
 }
 // ---------- 사진 캐릭터 전용 머리 ----------
 if(H.hair==="mop"){   // 상민: 둥근 바가지 머리 + 옆으로 넘긴 앞머리 한 가닥
  R(6,hy-2,12,1,hc[1]); R(5,hy-1,14,4,hc[1]); R(8,hy-2,4,1,hc[2]);
  if(back){ R(5,hy+3,14,6,hc[1]); R(5,hy+3,1,5,hc[0]); R(18,hy+3,1,5,hc[0]); R(7,hy,3,2,hc[2]); }
  else if(qd){ R(6,hy+3,9,1,hc[1]); R(6,hy+4,3,3,hc[1]); R(14,hy+3,2,2,hc[1]); R(17,hy+2,2,3,hc[1]); R(9,hy,4,1,hc[2]); }
  else if(!side){ R(5,hy+3,9,1,hc[1]); R(5,hy+4,2,3,hc[1]); R(17,hy+3,2,3,hc[1]); R(13,hy+3,2,2,hc[1]); R(8,hy,4,1,hc[2]); D(14,hy+3,hc[2]); }
  else { R(5,hy+3,8,4,hc[1]); R(6,hy+7,4,2,hc[1]); R(13,hy+3,5,1,hc[1]); R(17,hy+4,1,1,hc[1]); R(7,hy,3,1,hc[2]); }
 }
 if(H.hair==="hime"){   // 소희: 일자 앞머리 + 어깨까지 오는 단발, 끝이 살짝 바깥으로
  R(6,hy-2,12,1,hc[1]); R(5,hy-1,14,4,hc[1]); R(9,hy-1,4,1,hc[2]);
  if(back){ R(4,hy+3,16,9,hc[1]); R(4,hy+3,1,9,hc[0]); R(19,hy+3,1,9,hc[0]); D(4,hy+11,hc[2]); D(19,hy+11,hc[2]); R(6,hy+12,12,1,hc[1]); }
  else if(qd){ R(7,hy+3,11,2,hc[1]); R(4,hy+3,4,9,hc[1]); R(4,hy+3,1,9,hc[0]); D(4,hy+11,hc[2]); R(17,hy+3,3,8,hc[1]); D(19,hy+10,hc[2]); R(10,hy+3,5,1,hc[0]); }
  else if(!side){ R(6,hy+3,12,2,hc[1]); R(7,hy+4,10,1,hc[0]); R(4,hy+3,3,9,hc[1]); R(17,hy+3,3,9,hc[1]); R(4,hy+3,1,9,hc[0]); R(19,hy+3,1,9,hc[0]); D(4,hy+11,hc[2]); D(19,hy+11,hc[2]); }
  else { R(4,hy+3,9,9,hc[1]); R(4,hy+3,1,9,hc[0]); D(4,hy+11,hc[2]); R(13,hy+3,5,2,hc[1]); R(14,hy+4,4,1,hc[0]); }
 }
 // ---------- 안경 ----------
 if(H.glasses && !back){ const ey=hy+5, G0="#1b1620", L0="rgba(220,240,255,.0)";
  // 동그란 안경 안에 세로로 긴 눈(키링 캐릭터처럼)
  const lens=(x,ex)=>{ R(x+1,ey-1,2,1,G0); R(x+1,ey+2,2,1,G0); R(x,ey,1,2,G0); R(x+3,ey,1,2,G0); R(x+1,ey,2,2,"#fff6ea");
   if(st.blink) R(x+1,ey+1,2,1,HC.e); else { R(ex,ey,1,2,HC.e); } };
  if(qd){ lens(9,11); lens(14,15); D(13,ey,G0); R(7,ey,2,1,G0); }
  else if(!side){ lens(7,9); lens(13,14); R(11,ey,2,1,G0); R(5,ey,2,1,G0); R(17,ey,2,1,G0); }
  else { lens(13,15); R(10,ey,3,1,G0); }
 }
 // ---------- 고글(이마 위) ----------
 const gy=hy+1;
 if(!H.glasses && !H.coat){
 if(back){ R(5,gy+1,14,1,HC.F); if(qu){ R(17,gy,2,3,HC.F); D(18,gy+1,HC.G); } }
 else if(qd){ R(5,gy+1,14,1,HC.F); R(9,gy,4,3,HC.F); R(14,gy,4,3,HC.F); R(10,gy+1,2,1,HC.G); R(15,gy+1,2,1,HC.G); D(10,gy+1,HC.g); D(15,gy+1,HC.g); }
 else if(!side){ R(5,gy+1,14,1,HC.F); R(7,gy,4,3,HC.F); R(13,gy,4,3,HC.F); R(8,gy+1,2,1,HC.G); R(14,gy+1,2,1,HC.G); D(8,gy+1,HC.g); D(14,gy+1,HC.g); }
 else { R(6,gy+1,12,1,HC.F); R(13,gy,4,3,HC.F); R(14,gy+1,2,1,HC.G); D(14,gy+1,HC.g); }
 }
 }
 outline(P,K_OUT);
 return P;
}
function buildHeroSet(H){
 const mk=(dir,fr,st={})=>heroPix(H,dir,fr,st).canvas(2);
 const tint=(src)=>{ const c=document.createElement("canvas"); c.width=src.width; c.height=src.height; const x=c.getContext("2d"); x.drawImage(src,0,0); x.globalCompositeOperation="source-atop"; x.fillStyle="rgba(255,70,70,.7)"; x.fillRect(0,0,c.width,c.height); return c; };
 const set={};
 const DIRS=["down","dside","side","uside","up"].concat(H.cat?["dsideL","sideL","usideL"]:[]);
 for(const dir of DIRS){
  set[dir]={walk:[0,1,2,3].map(f=>mk(dir,f)), idle:[mk(dir,-1,{}),mk(dir,-1,{breath:1})], blink:mk(dir,-1,{blink:1})};
 }
 set.red=new Map(); for(const dir of DIRS) for(const c of [...set[dir].walk,...set[dir].idle,set[dir].blink]) set.red.set(c,tint(c));
 return set;
}
const HERO_SETS={};
function heroSet(id){ if(!HERO_SETS[id]) HERO_SETS[id]=buildHeroSet(HEROES.find(h=>h.id===id)||HEROES[0]); return HERO_SETS[id]; }