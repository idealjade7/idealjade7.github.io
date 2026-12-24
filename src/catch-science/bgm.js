// 배경 음악 — 직접 지은 곡을 웹 오디오로 연주해요. 게임 상황(대기, 고르기, 그리기, 막판, 황금, 마지막, 결과)에 따라 편곡이 바뀌어요.
let AC = null; const audio = () => { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; };
const Bgm = (() => {
  // 한 마디 = 8분음표 8칸. 숫자는 음 높이(60 = 가운데 도), 0은 쉼
  const MAIN = { ch: [[48, 0], [45, 1], [41, 0], [43, 0], [48, 0], [40, 2], [41, 0], [43, 0], [45, 1], [40, 1], [41, 0], [48, 0], [50, 1], [43, 0], [45, 2], [43, 2]],
    me: [[67, 0, 76, 0, 72, 74, 76, 0], [69, 0, 76, 0, 74, 72, 69, 0], [65, 69, 72, 0, 74, 0, 72, 69], [71, 0, 74, 0, 79, 0, 0, 0],
      [67, 0, 76, 0, 72, 74, 76, 79], [68, 0, 76, 0, 74, 0, 71, 0], [69, 72, 77, 0, 76, 74, 72, 0], [74, 0, 71, 0, 67, 0, 0, 0],
      [69, 72, 76, 0, 81, 0, 76, 0], [79, 0, 76, 0, 71, 0, 0, 0], [77, 0, 76, 74, 72, 0, 69, 0], [67, 0, 72, 0, 76, 0, 0, 0],
      [77, 0, 74, 0, 69, 0, 74, 0], [79, 0, 74, 0, 71, 0, 67, 0], [76, 73, 69, 0, 73, 0, 76, 0], [77, 0, 74, 0, 71, 0, 79, 0]] };
  const LAST = { ch: [[45, 1], [45, 1], [41, 0], [43, 0], [45, 1], [50, 1], [40, 2], [40, 2]],
    me: [[69, 69, 76, 0, 74, 72, 74, 0], [72, 69, 0, 69, 72, 74, 76, 0], [77, 77, 76, 0, 72, 0, 69, 0], [79, 79, 77, 0, 74, 0, 71, 0],
      [81, 0, 76, 81, 0, 76, 79, 76], [77, 0, 74, 77, 0, 74, 76, 74], [76, 0, 71, 0, 68, 71, 76, 0], [80, 0, 76, 0, 83, 0, 80, 0]] };
  const Q = [[0, 4, 7], [0, 3, 7], [0, 4, 7, 10]];
  const M = {
    lobby: { bpm: 100, song: MAIN, key: 0, me: .5, soft: 1, dr: 1, vol: .75 }, pick: { bpm: 124, song: MAIN, key: 0, me: 0, dr: 2, vol: .8 },
    play: { bpm: 124, song: MAIN, key: 0, me: 1, dr: 3, vol: .85 }, rush: { bpm: 152, song: MAIN, key: 2, me: 1, dr: 4, arp: 1, vol: 1 },
    gold: { bpm: 132, song: MAIN, key: 5, me: 1, dr: 3, arp: 1, vol: .9 }, goldrush: { bpm: 156, song: MAIN, key: 7, me: 1, dr: 4, arp: 1, vol: 1 },
    last: { bpm: 144, song: LAST, key: 0, me: 1, dr: 4, vol: .95 }, lastrush: { bpm: 168, song: LAST, key: 1, me: 1, dr: 4, arp: 1, vol: 1.05 },
    show: { bpm: 100, song: MAIN, key: 0, me: 0, soft: 1, dr: 0, vol: .6 }, end: { bpm: 132, song: MAIN, key: 2, me: 1, dr: 3, arp: 1, vol: .85 }
  };
  const hz = n => 440 * 2 ** ((n - 69) / 12); let noise = null;
  function voice(c, out, t, f, d, v, type, cut) { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0006, t + d); let e = g; if (cut) { const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = cut; g.connect(l); e = l; } o.connect(g); e.connect(out); o.start(t); o.stop(t + d + .02); }
  const mallet = (c, o, t, n, v, d = .42) => { voice(c, o, t, hz(n), d, v, 'triangle'); voice(c, o, t, hz(n) * 4, .07, v * .28, 'sine'); };
  function hit(c, out, t, d, v, type, f) { if (!noise || noise.sampleRate !== c.sampleRate) { noise = c.createBuffer(1, c.sampleRate * .5, c.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = c.createBufferSource(), g = c.createGain(), q = c.createBiquadFilter(); s.buffer = noise; q.type = type; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0006, t + d); s.connect(q).connect(g).connect(out); s.start(t, Math.random() * .2); s.stop(t + d + .02); }
  const kick = (c, o, t, v) => { const s = c.createOscillator(), g = c.createGain(); s.frequency.setValueAtTime(150, t); s.frequency.exponentialRampToValueAtTime(48, t + .11); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0006, t + .2); s.connect(g).connect(o); s.start(t); s.stop(t + .22); };
  // 한 마디를 통째로 예약하고 마디 길이를 돌려줘요
  function bar(c, out, t, name, n) {
    const m = M[name], S = m.song, i = n % S.ch.length, [root, q] = S.ch[i], e = 30 / m.bpm, sw = m.song === MAIN ? e * .14 : 0, at = k => t + k * e + (k % 2 === 1 ? sw : 0), R = root + m.key, C = Q[q].map(x => R + 12 + x);
    S.me[i].forEach((x, k) => { if (x && m.me) { mallet(c, out, at(k), x + m.key, .17 * m.me); if (!m.soft && n % (S.ch.length * 2) >= S.ch.length) mallet(c, out, at(k), x + m.key + 12, .05); } });
    (S === LAST ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 3, 4, 6]).forEach(k => voice(c, out, at(k), hz(R - 12 + (k === 6 && S !== LAST ? 7 : 0) + (S === LAST && k % 2 ? 12 : 0)), e * (m.soft ? 1.6 : .95), .24, 'triangle', 700));
    (m.soft ? [0, 4] : [1, 3, 5, 7]).forEach(k => C.forEach(x => voice(c, out, at(k), hz(x), m.soft ? .7 : .13, m.soft ? .035 : .042, m.soft ? 'triangle' : 'square', 1900)));
    if (m.arp) for (let k = 0; k < 16; k++) voice(c, out, t + k * e / 2, hz(C[k % 3] + 24 + (k % 6 > 2 ? 12 : 0)), .09, .022, 'square', 4200);
    if (m.dr >= 1) [1, 3, 5, 7].forEach(k => hit(c, out, at(k), .04, .05, 'highpass', 7500));
    if (m.dr >= 2) [0, 4].concat(m.dr >= 4 ? [2, 6] : n % 2 ? [3] : []).forEach(k => kick(c, out, at(k), .42));
    if (m.dr >= 3) { [2, 6].forEach(k => { hit(c, out, at(k), .13, .15, 'bandpass', 1900); hit(c, out, at(k), .07, .06, 'highpass', 4000); }); if (n % 4 === 3) [6.5, 7, 7.5].forEach(k => hit(c, out, t + k * e, .07, .1, 'bandpass', 2300)); }
    if (m.dr >= 4) for (let k = 0; k < 16; k++) hit(c, out, t + k * e / 2, .025, .035, 'highpass', 9000);
    return e * 8;
  }
  const LV = [1, .45, 0], LN = ['음악 보통', '음악 작게', '음악 꺼짐']; let lv = store.get('bgm') ?? 0, master = null, bus = null, mode = '', want = '', next = 0, n = 0, iv = 0;
  const fam = x => x.replace('rush', '') === '' ? 'play' : x.replace('rush', '');
  function sw(name, delay = 0) { const c = AC, t = c.currentTime; if (bus) { const b = bus; b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b.gain.value, t); b.gain.linearRampToValueAtTime(0, t + .12); setTimeout(() => b.disconnect(), 400); } bus = null; mode = name; if (!name) return; bus = c.createGain(); bus.gain.value = M[name].vol; bus.connect(master); next = t + .06 + delay; n = 0; }
  function tick() {
    if (!AC || !lv && lv !== 0) return; if (document.hidden || lv === 2) { if (mode) sw(''); return; } if (AC.state !== 'running') return;
    if (want !== mode) { if (mode && want && fam(want) === fam(mode)) { if (AC.currentTime + .2 >= next) { mode = want; bus.gain.setTargetAtTime(M[mode].vol, next, .05); } } else sw(want, want === 'show' ? 2.3 : 0); }
    while (mode && AC.currentTime + .25 >= next) next += bar(AC, bus, next, mode, n++);
  }
  return {
    M, bar, set(x) { want = x; if (!x && !iv) return; const c = audio(); if (!master) { master = c.createGain(); master.gain.value = LV[lv]; const k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 4; master.connect(k).connect(c.destination); } if (!iv) iv = setInterval(tick, 60); },
    stop() { want = ''; if (AC && mode) sw(''); clearInterval(iv); iv = 0; }, get label() { return LN[lv]; }, get now() { return mode; },
    cycle() { lv = (lv + 1) % 3; store.set('bgm', lv); if (master) master.gain.setTargetAtTime(LV[lv], AC.currentTime, .05); }
  };
})();
