// ================= 배경음악: 웅장한 우주 전쟁 (Web Audio로 직접 연주) =================
// 오케스트라 느낌을 신스로 흉내: 타악(태고), 저음 금관 오스티나토, 현악 패드, 금관 선율, 합창, 반짝이는 아르페지오
let AC = null;
function getAC() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } return AC; }
const BGM = { on: lsGetM('tos_bgm', true), mode: 'lobby', want: 'lobby', step: 0, bar: 0, next: 0, timer: null, out: null, rev: null, dly: null, noise: null };
function lsGetM(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
// 곡 데이터: 화음(근음 midi + 구성음), 금관 선율(8분음표, 0=쉼), 북 패턴(16분)
const SONGS = {
  lobby: { bpm: 72, vol: 0.8,
    prog: [[50, 53, 57], [46, 50, 53], [41, 45, 48, 53], [48, 52, 55]],
    choir: [[74, 0, 0, 0, 72, 0, 69, 0], [70, 0, 0, 0, 69, 0, 65, 0], [69, 0, 0, 0, 0, 0, 72, 0], [67, 0, 0, 0, 64, 0, 0, 0]],
    drum: 'X...............', snare: '................', arp: true },
  calm: { bpm: 72, vol: 0.55,
    prog: [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52]],
    choir: null, drum: '................', snare: '................', arp: true },
  battle: { bpm: 112, vol: 1,
    prog: [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52]],
    lead: [[62, 0, 65, 0, 69, 0, 67, 65], [65, 0, 0, 62, 70, 0, 69, 0], [67, 0, 64, 0, 72, 0, 71, 67], [69, 0, 73, 0, 76, 0, 73, 69]],
    lead2: [[74, 0, 72, 0, 69, 0, 65, 0], [70, 0, 69, 0, 65, 0, 62, 0], [72, 0, 74, 0, 76, 0, 79, 0], [76, 0, 0, 0, 73, 0, 0, 0]],
    drum: 'X..x..X.X..x.x..', snare: '....X.......X...', hat: true, ost: true },
  boss: { bpm: 128, vol: 1,
    prog: [[50, 53, 57], [51, 55, 58], [50, 53, 57], [49, 52, 55]],
    lead: [[62, 63, 62, 0, 69, 0, 68, 0], [70, 0, 67, 0, 63, 0, 62, 0], [62, 63, 62, 0, 74, 0, 73, 0], [70, 0, 69, 0, 64, 0, 61, 0]],
    lead2: [[74, 0, 75, 0, 74, 0, 69, 0], [75, 0, 74, 0, 70, 0, 67, 0], [74, 0, 77, 0, 81, 0, 80, 0], [79, 0, 76, 0, 73, 0, 0, 0]],
    drum: 'X.xX.xX.X.xX.xXx', snare: '....X.......X.XX', hat: true, ost: true },
};
function bgmInit() {
  const ac = getAC(); if (!ac || BGM.out) return;
  BGM.out = ac.createGain(); BGM.out.gain.value = 0; BGM.out.connect(ac.destination);
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.connect(BGM.out); BGM.bus = comp;
  // 우주 공간 잔향
  const len = ac.sampleRate * 3.2, ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
  BGM.rev = ac.createConvolver(); BGM.rev.buffer = ir; const rg = ac.createGain(); rg.gain.value = 0.55; BGM.rev.connect(rg); rg.connect(comp);
  BGM.dly = ac.createDelay(1); BGM.dly.delayTime.value = 0.4; const fb = ac.createGain(); fb.gain.value = 0.32; BGM.dly.connect(fb); fb.connect(BGM.dly); const dg = ac.createGain(); dg.gain.value = 0.5; BGM.dly.connect(dg); dg.connect(BGM.rev); dg.connect(comp);
  const nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; BGM.noise = nb;
}
function vgain(t, v, a, d, s, r, dur) { const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(v * s, t + a, d); g.gain.setTargetAtTime(0.0001, t + dur, r); return g; }
function route(node, dry, wet, delay) { if (dry) { const g = AC.createGain(); g.gain.value = dry; node.connect(g); g.connect(BGM.bus); } if (wet) { const g = AC.createGain(); g.gain.value = wet; node.connect(g); g.connect(BGM.rev); } if (delay) { const g = AC.createGain(); g.gain.value = delay; node.connect(g); g.connect(BGM.dly); } }
function oscs(type, f, dets, t, end, dest) { for (const d of dets) { const o = AC.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = d; o.connect(dest); o.start(t); o.stop(end); } }
function iTaiko(t, v) {
  const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.3);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.9 * v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6); o.connect(g); route(g, 0.9, 0.25); o.start(t); o.stop(t + 0.65);
  const n = AC.createBufferSource(); n.buffer = BGM.noise; const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 180; bp.Q.value = 0.8; const ng = AC.createGain(); ng.gain.setValueAtTime(0.5 * v, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.18); n.connect(bp); bp.connect(ng); route(ng, 0.8, 0.3); n.start(t); n.stop(t + 0.2);
}
function iSnare(t, v) { const n = AC.createBufferSource(); n.buffer = BGM.noise; const hp = AC.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1400; const g = AC.createGain(); g.gain.setValueAtTime(0.32 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); n.connect(hp); hp.connect(g); route(g, 0.7, 0.45); n.start(t, Math.random() * 0.5); n.stop(t + 0.22); }
function iHat(t, v) { const n = AC.createBufferSource(); n.buffer = BGM.noise; const hp = AC.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7500; const g = AC.createGain(); g.gain.setValueAtTime(0.07 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); n.connect(hp); hp.connect(g); route(g, 0.6, 0.1); n.start(t, Math.random() * 0.5); n.stop(t + 0.06); }
function iCrash(t) { const n = AC.createBufferSource(); n.buffer = BGM.noise; n.loop = true; const hp = AC.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3500; const g = AC.createGain(); g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2); n.connect(hp); hp.connect(g); route(g, 0.5, 0.6); n.start(t); n.stop(t + 2.3); }
function iBass(t, m, dur, v) { const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(220, t + dur); const g = vgain(t, 0.26 * v, 0.01, 0.15, 0.6, 0.05, dur * 0.9); oscs('sawtooth', mtof(m), [-6, 6], t, t + dur + 0.3, lp); lp.connect(g); route(g, 0.9, 0.12); }
function iPad(t, ch, dur, v) { const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1300; const g = vgain(t, 0.05 * v, 0.6, 1, 0.85, 0.5, dur); for (const m of ch) oscs('sawtooth', mtof(m), [-9, 9], t, t + dur + 2, lp); lp.connect(g); route(g, 0.5, 0.8); }
function iBrass(t, m, dur, v) { const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2; lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(2600, t + 0.08); lp.frequency.setTargetAtTime(1300, t + 0.1, 0.2); const g = vgain(t, 0.085 * v, 0.04, 0.25, 0.7, 0.12, dur); oscs('sawtooth', mtof(m), [-7, 0, 7], t, t + dur + 0.6, lp); const sq = AC.createOscillator(); sq.type = 'square'; sq.frequency.value = mtof(m - 12); const sg = AC.createGain(); sg.gain.value = 0.35; sq.connect(sg); sg.connect(lp); sq.start(t); sq.stop(t + dur + 0.6); lp.connect(g); route(g, 0.6, 0.55, 0.15); }
function iChoir(t, m, dur, v) { const bp = AC.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.value = 1800; const g = vgain(t, 0.06 * v, 0.7, 1, 0.9, 0.8, dur); const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = 5; lg.gain.value = 6; lfo.connect(lg); for (const d of [-10, 0, 10]) { const o = AC.createOscillator(); o.type = 'triangle'; o.frequency.value = mtof(m); o.detune.value = d; lg.connect(o.detune); o.connect(bp); o.start(t); o.stop(t + dur + 2.5); } lfo.start(t); lfo.stop(t + dur + 2.5); bp.connect(g); route(g, 0.35, 1); }
function iArp(t, m, v) { const g = vgain(t, 0.045 * v, 0.005, 0.08, 0.3, 0.05, 0.12); const o = AC.createOscillator(); o.type = 'triangle'; o.frequency.value = mtof(m); o.connect(g); o.start(t); o.stop(t + 0.4); route(g, 0.5, 0.4, 0.6); }
function bgmSchedule() {
  if (!AC || !BGM.out) return;
  while (BGM.next < AC.currentTime + 0.15) {
    const S_ = SONGS[BGM.mode], sp = 60 / S_.bpm / 4, t = BGM.next, st = BGM.step % 16, bar = BGM.bar % 4, ch = S_.prog[bar], v = S_.vol;
    if (st === 0) {
      if (BGM.want !== BGM.mode && bar === 0) { BGM.mode = BGM.want; continue; }
      iPad(t, ch, sp * 16, v); iBass(t, ch[0] - 12, sp * 8, v * (BGM.mode === 'lobby' || BGM.mode === 'calm' ? 0.6 : 1));
      if (bar === 0 && (BGM.mode === 'battle' || BGM.mode === 'boss' || BGM.bar % 8 === 0)) iCrash(t);
      if (S_.choir) { const c = S_.choir[bar]; c.forEach((m, i) => { if (m) iChoir(t + i * sp * 2, m, sp * 4, v); }); }
    }
    if (S_.ost && st % 2 === 0) iBass(t, (st % 8 === 6 ? ch[0] : ch[0] - 12) - 12 + 12, sp * 1.6, v * 0.55);
    if (S_.drum[st] === 'X') iTaiko(t, v); else if (S_.drum[st] === 'x') iTaiko(t, v * 0.55);
    if (S_.snare[st] === 'X') iSnare(t, v);
    if (S_.hat && st % 2 === 1) iHat(t, v);
    if (S_.lead && st % 2 === 0) { const phrase = Math.floor(BGM.bar / 4) % 3; const L = phrase === 0 ? null : phrase === 1 ? S_.lead : S_.lead2; if (L) { const m = L[bar][st / 2]; if (m) { let d = 1; while (st / 2 + d < 8 && !L[bar][st / 2 + d]) d++; iBrass(t, m, sp * 2 * d * 0.92, v); } } }
    if (S_.arp && st % 2 === 0) { const seq = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 24]; iArp(t, seq[(st / 2) % 4], v * 0.8); }
    BGM.next += sp; BGM.step++; if (BGM.step % 16 === 0) BGM.bar++;
  }
}
function bgmStart() {
  const ac = getAC(); if (!ac) return; if (ac.state === 'suspended') ac.resume();
  bgmInit(); if (!BGM.timer) { BGM.next = ac.currentTime + 0.1; BGM.timer = setInterval(bgmSchedule, 30); }
  BGM.out.gain.cancelScheduledValues(ac.currentTime); BGM.out.gain.setTargetAtTime(BGM.on ? 0.42 : 0, ac.currentTime, 0.4);
}
function bgmMode(m) { BGM.want = m; if (BGM.mode === 'calm' || BGM.mode === 'lobby' || m === 'boss') { /* 다음 마디에서 바로 */ } }
function bgmToggle() { BGM.on = !BGM.on; try { localStorage.setItem('tos_bgm', JSON.stringify(BGM.on)); } catch (e) { } bgmStart(); bgmBtns(); }
function bgmBtns() { for (const id of ['bMusic', 'lMusic']) { const b = $(id); if (b) b.textContent = BGM.on ? '🎵 음악 켜짐' : '🎵 음악 꺼짐'; } $('bMusic').textContent = BGM.on ? '🎵' : '🔇🎵'; }
document.addEventListener('pointerdown', () => bgmStart(), { once: false, passive: true });
document.addEventListener('keydown', () => bgmStart(), { passive: true });

// ================= 전투 효과음: 발사·타격 (미리 합성해 둔 소리를 짧게 재생) =================
const SFXB = { bufs: null, last: {}, voices: 0, out: null };
const SFX_GAP = { shot: 0.05, ice: 0.07, fire: 0.09, zap: 0.08, hit: 0.035, crit: 0.07, boom: 0.09, kill: 0.045, orb: 0.08, steam: 0.15 };
function sfxBuild() {
  const ac = getAC(); if (!ac || SFXB.bufs) return;
  const sr = ac.sampleRate;
  const mk = (dur, fn) => { const n = Math.floor(sr * dur), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0); let st = { lp: 0, ph: 0, ph2: 0 }; for (let i = 0; i < n; i++) d[i] = fn(i / sr, st) || 0; let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i])); if (pk > 0) for (let i = 0; i < n; i++) d[i] /= pk; return b; };
  const sweep = (st, key, f, t) => { st[key] += 2 * Math.PI * f / sr; return Math.sin(st[key]); };
  const lp = (st, x, a) => (st.lp += (x - st.lp) * a);
  const N = () => Math.random() * 2 - 1;
  const f1 = (st, k, x, a) => (st[k] = (st[k] || 0) + (x - (st[k] || 0)) * a);           // 1차 저역 통과
  const bp = (st, k, x, lo, hi) => { const l = f1(st, k + 'h', x, hi); return l - f1(st, k + 'l', l, lo); }; // 대역 통과(대략)
  SFXB.bufs = {
    // 기본 공격 발사: 바람 가르는 '휙' (높은 삑소리 없이 걸러진 잡음)
    shot: mk(0.11, (t, st) => bp(st, 'a', N(), 0.06, 0.35) * Math.min(1, t * 300) * Math.exp(-t * 34) + sweep(st, 'ph', 220 - 900 * t, t) * 0.25 * Math.exp(-t * 40)),
    // 빙결 화살: 서걱이는 얼음 '쉭'
    ice: mk(0.16, (t, st) => bp(st, 'a', N(), 0.25, 0.7) * Math.exp(-t * 22) * (0.7 + 0.3 * Math.sin(t * 900)) + sweep(st, 'ph', 330, t) * 0.12 * Math.exp(-t * 30)),
    // 화염구: '후웅' 불꽃
    fire: mk(0.3, (t, st) => f1(st, 'a', N(), 0.07) * 3 * Math.min(1, t * 35) * Math.exp(-t * 8) + sweep(st, 'ph', 110 + 40 * t, t) * 0.45 * Math.exp(-t * 10)),
    // 연쇄 번개: 낮게 갈라지는 '콰직'
    zap: mk(0.2, (t, st) => bp(st, 'a', (Math.random() < 0.4 ? N() : 0) * 1.6, 0.05, 0.5) * Math.exp(-t * 13) + sweep(st, 'ph', 70, t) * 0.3 * Math.exp(-t * 16)),
    // 타격: 묵직한 '퍽'
    hit: mk(0.12, (t, st) => sweep(st, 'ph', 130 - 600 * t, t) * Math.exp(-t * 30) + f1(st, 'a', N(), 0.12) * 1.6 * Math.exp(-t * 90)),
    // 치명타: 더 무거운 '콱' + 짧은 금속 마찰
    crit: mk(0.2, (t, st) => sweep(st, 'ph', 150 - 700 * t, t) * Math.exp(-t * 24) + bp(st, 'a', N(), 0.2, 0.6) * 0.9 * Math.exp(-t * 45) + f1(st, 'b', N(), 0.1) * 1.4 * Math.exp(-t * 70)),
    // 폭발: 낮게 울리는 '쿠웅'
    boom: mk(0.6, (t, st) => f1(st, 'a', N(), 0.035) * 3.5 * Math.exp(-t * 6) + sweep(st, 'ph', 70 - 45 * t, t) * 0.9 * Math.exp(-t * 7)),
    // 처치: 짧게 바람 빠지는 '푸슉'
    kill: mk(0.12, (t, st) => bp(st, 'a', N(), 0.04, 0.25) * Math.exp(-t * 32) + sweep(st, 'ph', 180 - 500 * t, t) * 0.3 * Math.exp(-t * 40)),
    // 수호 구체 접촉: 낮고 둥근 '웅'
    orb: mk(0.2, (t, st) => sweep(st, 'ph', 240 + 80 * Math.exp(-t * 30), t) * Math.min(1, t * 120) * Math.exp(-t * 18) * 0.8 + f1(st, 'a', N(), 0.08) * 0.4 * Math.exp(-t * 40)),
    // 증기: 치익
    steam: mk(0.4, (t, st) => bp(st, 'a', N(), 0.3, 0.8) * Math.min(1, t * 25) * Math.exp(-t * 7) * 0.8),
  };
  SFXB.out = ac.createGain(); SFXB.out.gain.value = 0.34;
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 6; comp.attack.value = 0.002; comp.release.value = 0.12;
  SFXB.out.connect(comp); comp.connect(ac.destination);
  // 배경음악과 같은 우주 잔향을 살짝 입혀 어울리게
  bgmInit(); if (BGM.rev) { const sg = ac.createGain(); sg.gain.value = 0.18; SFXB.out.connect(sg); sg.connect(BGM.rev); }
}
function playS(name, vol = 1, rate = 1) {
  if (!soundOn || !AC || AC.state !== 'running') return;
  if (!SFXB.bufs) sfxBuild(); const b = SFXB.bufs && SFXB.bufs[name]; if (!b) return;
  const now = AC.currentTime, gap = (SFX_GAP[name] || 0.05) / (G && G.speed > 1 ? 1.5 : 1);
  if (now - (SFXB.last[name] || 0) < gap || SFXB.voices > 22) return;
  SFXB.last[name] = now; SFXB.voices++;
  const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.playbackRate.value = rate * (0.93 + Math.random() * 0.14);
  g.gain.value = vol; s.connect(g); g.connect(SFXB.out); s.onended = () => { SFXB.voices--; }; s.start(now);
}
