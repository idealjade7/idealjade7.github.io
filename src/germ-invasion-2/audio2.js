// ================= 배경음악 재생기 (녹음된 곡) =================
// bgm/germ2-*.mp3를 필요할 때만 받아 이음매 없이 돌려요. 파일을 못 받으면 예전 8비트 음악이 대신 나와요.
TRACKS.lobby=STORY;
const BGMF={lobby:["lobby",62.6087],lab2:["lab",71.1111],cafe:["cafe",60.9524],body:["body",66.2069],boss1:["boss1",44.6512],boss2:["boss2",52.6027],boss3:["boss3",54.8571],final:["final",54.8571],hidden:["hidden",45.7143],story:["story",36.9231],ending:["ending",45.7143],cookie:["cookie",54.8571],victory:["victory",30]};
const BGMNEXT={lobby:["lab2"],lab2:["boss1"],boss1:["cafe"],cafe:["boss2"],boss2:["body"],body:["boss3","final"],boss3:["final"],final:["victory","ending"],ending:["cookie"]};
const RESUME=new Set(["lab2","cafe","body"]);          // 보스전이 끝나면 듣던 곳부터 이어져요
const BGM={raw:{},buf:{},fail:{},load:{},use:[],cur:null,bus:null,lp:null,pos:{},since:0,synth:false};
function bgmRaw(f){ const u=`bgm/germ2-${f}.mp3`; if(typeof BGMDATA!=="undefined"&&BGMDATA[f]) return Promise.resolve(unb64(BGMDATA[f]));
 return fetch(u).then(r=>{ if(!r.ok||/html/.test(r.headers.get("content-type")||"")) throw new Error("HTTP "+r.status); return r.arrayBuffer(); }).catch(()=>new Promise((ok,no)=>{   // 미리보기처럼 직접 받을 수 없는 곳에서는 스크립트로 받아요
  const s=document.createElement("script"); s.src=`bgm/germ2-${f}.js`; s.onload=()=>{ const d=window.BGMDATA&&window.BGMDATA[f]; d?ok(unb64(d)):no(new Error("no data")); }; s.onerror=()=>no(new Error("load")); document.head.appendChild(s); })); }
function unb64(b){ const s=atob(b), u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return u.buffer; }
function bgmLoad(t,decode=true){ const F=BGMF[t]; if(!F||BGM.fail[t]) return Promise.resolve(null); if(BGM.buf[t]) return Promise.resolve(BGM.buf[t]);
 const raw=BGM.raw[t]||(BGM.raw[t]=bgmRaw(F[0])); if(!decode||!AC) return raw.then(()=>null,()=>{ BGM.fail[t]=true; return null; });
 return BGM.load[t]||(BGM.load[t]=raw.then(b=>new Promise((ok,no)=>{ const p=AC.decodeAudioData(b.slice(0),ok,no); if(p&&p.catch) p.catch(no); })).then(b=>{ BGM.buf[t]=b; delete BGM.load[t]; BGM.use=BGM.use.filter(x=>x!==t).concat(t); while(BGM.use.length>4){ const o=BGM.use.find(x=>x!==t&&!(BGM.cur&&BGM.cur.t===x)); if(!o) break; BGM.use=BGM.use.filter(x=>x!==o); delete BGM.buf[o]; } return b; }).catch(()=>{ BGM.fail[t]=true; delete BGM.load[t]; return null; })); }
function bgmBus(){ if(BGM.bus) return; BGM.bus=AC.createGain(); BGM.bus.gain.value=0; BGM.lp=AC.createBiquadFilter(); BGM.lp.type="lowpass"; BGM.lp.frequency.value=20000; BGM.lp.Q.value=.5; BGM.lp.connect(BGM.bus); BGM.bus.connect(AC.destination); }
function bgmOff(fade){ const c=BGM.cur; if(!c) return; BGM.cur=null; const n=AC.currentTime; if(RESUME.has(c.t)) BGM.pos[c.t]=(c.at+(n-c.t0))%c.len; c.g.gain.cancelScheduledValues(n); c.g.gain.setValueAtTime(c.g.gain.value,n); c.g.gain.linearRampToValueAtTime(0,n+fade); try{ c.s.stop(n+fade+.05); }catch(e){} setTimeout(()=>{ try{ c.g.disconnect(); }catch(e){} },(fade+.3)*1000); }
function bgmOn(t,fade){ const b=BGM.buf[t], len=Math.min(BGMF[t][1],b.duration), pad=b.duration>len+.001?Math.min(.0251,b.duration-len):0, n=AC.currentTime, at=RESUME.has(t)?(BGM.pos[t]||0):0; bgmOff(fade);
 const s=AC.createBufferSource(), g=AC.createGain(); s.buffer=b; s.loop=true; s.loopStart=pad; s.loopEnd=pad+len; g.gain.setValueAtTime(0,n); g.gain.linearRampToValueAtTime(1,n+fade*.6); s.connect(g); g.connect(BGM.lp); s.start(n,pad+at); BGM.cur={t,s,g,t0:n,at,len}; for(const x of BGMNEXT[t]||[]) bgmLoad(x,false); }
// 0.03초마다: 지금 나와야 할 곡을 맞추고, 음량과 먹먹함을 조절해요. 8비트 음악으로 대신해야 하면 false
function bgmTick(){ if(!AC) return true; bgmBus(); const n=AC.currentTime, want=MUSIC.want, hid=document.hidden;
 const on=MUSIC.on&&MUSIC.playing&&!hid; BGM.bus.gain.setTargetAtTime(on?.66*MUSIC.vol*(MUSIC.duck<1&&MUSIC.duck>0?.62:MUSIC.duck):0,n,.12); BGM.lp.frequency.setTargetAtTime(MUSIC.duck>0&&MUSIC.duck<1?620:20000,n,MUSIC.duck<1?.10:.05);
 if(!MUSIC.playing){ if(BGM.cur) bgmOff(.8); BGM.since=0; BGM.synth=false; return true; } if(!MUSIC.on) return true;
 if(BGM.fail[want]){ if(BGM.cur) bgmOff(.3); BGM.synth=true; return false; } if(BGM.synth){ BGM.synth=false; if(MUSIC.bus) MUSIC.bus.gain.setTargetAtTime(0,n,.1); }
 if(BGM.cur&&BGM.cur.t===want) return true; if(BGM.buf[want]) bgmOn(want,BGM.cur?.7:.3); else bgmLoad(want); return true; }
function lobbyMusic(){ if(!AC||G||CINE.on) return; if(MUSIC.playing&&MUSIC.want==="lobby") return; musicPlay("lobby"); }
function lobbyWake(e){ if(G||CINE.on) return; audioInit(); setTimeout(lobbyMusic,60); }
addEventListener("pointerdown",lobbyWake); addEventListener("keydown",lobbyWake);      // 브라우저는 첫 누르기 전에는 소리를 낼 수 없어요
setTimeout(()=>bgmLoad("lobby",false),400);
