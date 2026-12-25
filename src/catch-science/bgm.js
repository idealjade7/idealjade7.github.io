// 배경 음악 — 직접 지은 곡을 실제 악기 소리(lib/catch-science/snd.js)로 연주해요. 게임 상황(대기, 고르기, 그리기, 막판, 황금, 마지막, 결과)에 따라 편곡이 바뀌어요.
let AC = null; const audio = () => { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; };
const Bgm = (() => {
  // 한 마디 = 8분음표 8칸. 음이름은 치고, - 는 이어 가고, . 은 쉬어요
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, QL = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10] };
  const num = x => PC[x[0]] + (x[1] === '#' ? 1 : x[1] === 'b' ? -1 : 0) + 12 * (+x.slice(-1) + 1);
  const line = str => str.trim().split(/\s*\|\s*/).map(b => { const r = []; b.split(/\s+/).forEach((x, k) => { if (x === '-') { if (r.length) r[r.length - 1][2]++; } else if (x !== '.') r.push([k, num(x), 1]); }); return r; });
  const chords = str => str.trim().split(/\s+/).map(x => { const m = x.match(/^([A-G])([#b]?)(.*)$/); return [(PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? 11 : 0)) % 12, QL[m[3]], x]; });
  const P = (ch, me, a) => ({ ch: chords(ch), me: line(me), ...a });
  const A = `E5 . G5 . E5 D#5 E5 . | C5 . E5 . G4 - - . | A4 . C5 . E5 D#5 E5 . | C5 . A4 . E4 - - . | F5 . A5 . F5 E5 D5 . | D5 . F5 . B4 - - .`;
  // 그리기 곡: 장난스러운 주제 → 부드러운 가운데 부분 → 주고받기
  const PLAY = [
    P('C C Am Am Dm G7 C G7', A + '| C5 D5 E5 F5 G5 . E5 . | D5 . B4 . G4 - - .', { lead: 'mar', dbl: 'piz', st: 'tip' }),
    P('C C Am Am Dm G7 C C', A + '| C5 D5 E5 G5 A5 . G5 . | C6 . G5 . C5 - - .', { lead: 'whi', dbl: 'mar', st: 'walk', cn: 1 }),
    P('F G Em Am Dm G7 C C7', 'A5 - . F5 A5 - C6 - | B5 - . G5 D5 - - - | G5 - . E5 G5 - B5 - | A5 - . E5 C5 - - - | D5 - F5 - A5 - F5 - | G5 - F5 - D5 - B4 - | C5 - E5 - G5 - E5 - | Bb5 - A5 - G5 - E5 -', { lead: 'cla', st: 'strum' }),
    P('F Fm C A7 Dm G7 C G7', 'F5 . A5 . C6 - A5 . | G#5 . F5 . C5 - - . | E5 . G5 . C6 - G5 . | E5 . C#5 . A4 - - . | D5 E5 F5 . A5 . F5 . | G5 F5 D5 . B4 . D5 . | C5 . E5 . C5 - - . | G4 A4 B4 D5 G5 . . .', { lead: 'cla', dbl: 'glo', st: 'strum', cn: 1 }),
    P('Am Am Dm Dm G7 G7 C G7', 'E5 . E5 . . . C5 D5 | E5 - - - . . . . | F5 . F5 . . . D5 E5 | F5 - - - . . . . | G5 . G5 . . . E5 F5 | G5 - F5 - D5 - B4 - | C5 . G5 . E5 - - - | . . G5 F#5 G5 . . .', { lead: 'piz', dbl: 'mar', st: 'stop', an: line('. . . . C6 B5 . . | . . . . A5 C6 E6 . | . . . . D6 C6 . . | . . . . A5 D6 F6 . | . . . . D6 B5 . . | . . . . . . . . | . . . . . G5 C6 E6 | . . . . . . . .') }),
    P('C C Am Am Dm G7 C C', A + '| C5 D5 E5 G5 A5 . G5 . | C6 . G5 . C5 - - .', { lead: 'cla', dbl: 'glo', st: 'walk', cn: 1 })];
  // 공터 곡: 느긋한 산책
  const LOBBY = [
    P('F Am Bb C7 F Dm Gm C7', 'C5 - A4 C5 F5 - - . | E5 - C5 - A4 - - . | Bb4 - D5 - F5 - D5 - | C5 - - - - - . . | A4 - C5 - F5 - A5 - | G5 - F5 - D5 - - . | Bb4 - D5 - G5 - F5 - | E5 - - - C5 - . .', { lead: 'whi', st: 'pick' }),
    P('Bb C7 Am Dm Gm C7 F F', 'D5 - F5 - Bb5 - A5 - | G5 - E5 - C5 - - . | C5 - E5 - A5 - G5 - | F5 - - - D5 - . . | G5 - F5 - D5 - Bb4 - | C5 - D5 - E5 - G5 - | F5 - - - C5 - A4 - | F4 - - - - . . .', { lead: 'cla', st: 'pick', cn: 1 }),
    P('F Am Bb C7 F Dm Gm C7', 'C5 . A4 C5 F5 . . . | E5 . C5 . A4 . . . | Bb4 . D5 . F5 . D5 . | C5 . E5 . G5 . . . | A4 . C5 . F5 . A5 . | G5 . F5 . D5 . . . | Bb4 . D5 . G5 . F5 . | E5 . G5 . C6 . . .', { lead: 'mar', dbl: 'glo', st: 'strum' }),
    P('Bb C7 Am Dm Gm C7 F F', 'D5 - F5 - Bb5 - A5 - | G5 - E5 - C5 - - . | C5 - E5 - A5 - G5 - | F5 - - - D5 - . . | G5 - F5 - D5 - Bb4 - | C5 - D5 - E5 - G5 - | F5 - - - A5 - C6 - | F5 - - - - . . .', { lead: 'whi', dbl: 'cla', st: 'strum', cn: 1 })];
  // 마지막 문제 곡: 살금살금 긴장
  const LAST = [
    P('Am Am Dm Am F E7 Am E7', 'A4 . C5 . E5 . C5 . | D#5 . E5 . C5 - . . | D5 . F5 . A5 . F5 . | E5 . C5 . A4 - . . | F5 . A5 . C6 . A5 . | G#5 . E5 . B4 - . . | A4 B4 C5 D5 E5 . A5 . | G#5 . E5 . . . . .', { lead: 'piz', dbl: 'cla', st: 'tip' }),
    P('Dm Am E7 Am F C Dm E7', 'F5 . F5 E5 D5 . F5 . | E5 . E5 D5 C5 . E5 . | D5 . B4 . G#4 . B4 . | C5 . E5 . A5 - - . | A5 . F5 . C5 . F5 . | G5 . E5 . C5 . E5 . | F5 . D5 . A4 . D5 . | E5 F5 G#5 B5 E5 . . .', { lead: 'mar', dbl: 'piz', st: 'walk', cn: 1 })];
  const M = {
    lobby: { bpm: 96, song: LOBBY, key: 0, me: 1, dr: 1, vol: .8 }, pick: { bpm: 112, song: PLAY, key: 0, me: 0, dr: 1, vol: .8 },
    play: { bpm: 112, song: PLAY, key: 0, me: 1, dr: 2, vol: .85 }, rush: { bpm: 138, song: PLAY, key: 2, me: 1, dr: 3, arp: 1, vol: .95 },
    gold: { bpm: 120, song: PLAY, key: 3, me: 1, dr: 2, arp: 1, vol: .9 }, goldrush: { bpm: 144, song: PLAY, key: 5, me: 1, dr: 3, arp: 1, vol: .95 },
    last: { bpm: 126, song: LAST, key: 0, me: 1, dr: 2, vol: .95 }, lastrush: { bpm: 150, song: LAST, key: 1, me: 1, dr: 3, arp: 1, vol: 1 },
    show: { bpm: 96, song: LOBBY, key: 0, me: 0, dr: 0, vol: .6 }, end: { bpm: 124, song: PLAY, key: 2, me: 1, dr: 3, vol: .9 }
  };
  // ── 악기: 가까운 음의 녹음을 골라 높낮이를 맞춰요
  const B = {}, VOL = { uke: .3, mar: .32, glo: .15, cla: .21, piz: .47, bas: .36, whi: .24, wood: .18, tai: .3 }, TU = { whi: { 72: 15, 76: 15, 80: 15, 84: 15, 88: 30, 92: 35 }, piz: { 45: -75, 60: 20, 65: 30, 70: -10, 75: 25 }, bas: { 41: 10, 45: -20, 49: 20, 53: 15 }, glo: { 94: 10, 99: 10 } }; let ld = null, noise = null;
  const dec = (c, a) => new Promise((ok, no) => { const p = c.decodeAudioData(a, ok, no); if (p && p.catch) p.catch(no); });
  const load = c => ld = ld || (async () => {
    if (!window.SND) await loadScript('lib/catch-science/snd.js');
    await Promise.all(Object.entries(window.SND).map(async ([k, o]) => { const L = await Promise.all(Object.entries(o).map(async ([n, s]) => {
      const q = atob(s), u = new Uint8Array(q.length); for (let i = 0; i < u.length; i++) u[i] = q.charCodeAt(i); const b = await dec(c, u.buffer), d = b.getChannelData(0); let pk = 0; for (const x of d) pk = Math.max(pk, Math.abs(x)); let i = 0; while (i < d.length && Math.abs(d[i]) < pk * .03) i++;
      return { n: +n, c: (TU[k]?.[n] || 0) / 100, b, g: 1 / (pk || 1), o: Math.max(0, i / b.sampleRate - .003) }; })); B[k] = L; })); window.SND = null; return true;
  })().catch(() => { ld = null; });
  function note(c, out, k, t, n, v, d = 9) {
    const L = B[k]; if (!L) return; let s = L[0]; for (const x of L) if (Math.abs(x.n - n) < Math.abs(s.n - n)) s = x;
    const o = c.createBufferSource(), g = c.createGain(), a = k === 'cla' || k === 'whi' ? .022 : .002, V = v * VOL[k] * s.g * (.92 + Math.random() * .16); t = Math.max(0, t + Math.random() * .007); o.buffer = s.b; o.playbackRate.value = 2 ** ((n - s.n - s.c) / 12);
    const len = Math.min(d, (s.b.duration - s.o) / o.playbackRate.value); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(V, t + a); g.gain.setValueAtTime(V, t + Math.max(a, len - .05)); g.gain.linearRampToValueAtTime(0, t + len + .03); o.connect(g).connect(out); o.start(t, s.o); o.stop(t + len + .05);
  }
  // 셰이커와 손뼉
  function hit(c, out, t, d, v, type, f) { if (!noise || noise.sampleRate !== c.sampleRate) { noise = c.createBuffer(1, c.sampleRate * .5, c.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = c.createBufferSource(), g = c.createGain(), q = c.createBiquadFilter(); s.buffer = noise; q.type = type; q.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (d > .05 ? .003 : .012)); g.gain.exponentialRampToValueAtTime(.0006, t + d + .02); s.connect(q).connect(g).connect(out); s.start(t, Math.random() * .2); s.stop(t + d + .04); }
  const clap = (c, o, t, v) => [0, .011, .023].forEach((x, i) => hit(c, o, t + x, i === 2 ? .11 : .02, v * (i === 2 ? 1 : .6), 'bandpass', 1500));
  // 한 마디를 통째로 예약하고 마디 길이를 돌려줘요
  function bar(c, out, t, name, n) {
    const m = M[name], total = m.song.reduce((a, p) => a + p.ch.length, 0); let i = n % total, pi = 0; while (i >= m.song[pi].ch.length) i -= m.song[pi++].ch.length;
    const p = m.song[pi], [root, q] = p.ch[i], nx = p.ch[i + 1] || m.song[(pi + 1) % m.song.length].ch[0], e = 30 / m.bpm, sw = e * .2, at = k => t + k * e + (k % 2 === 1 ? sw : 0), K = m.key, end = i === p.ch.length - 1, fill = end && m.dr > 1;
    const lo = r => { let x = (r + K) % 12 + 36; return x < 40 ? x + 12 : x; }, R = lo(root), V = q.map(x => { let y = (root + x + K) % 12 + 60; return y > 69 ? y - 12 : y; }).sort((a, b) => a - b); if (V.length < 4) V.push(V[0] + 12);
    const long = k => k === 'cla' || k === 'whi', up = k => k === 'whi' ? 12 : k === 'glo' ? 24 : 0;
    // 가락
    if (m.me) { p.me[i].forEach(([k, x, d], j) => {
      const T = at(k), len = d * e * .94, acc = k % 4 === 0 ? 1 : .86; let l = p.lead; note(c, out, l, T, x + K + up(l), acc, long(l) ? len : 9);
      if (long(l) && j === 0 && d > 1) note(c, out, l, T - .055, x + K + up(l) - 1, .4, .05);
      if (p.dbl) note(c, out, p.dbl, T, x + K + (p.dbl === 'glo' ? 12 : up(p.dbl)), long(p.dbl) ? .4 : .5, long(p.dbl) ? len : 9);
    }); if (p.an) p.an[i].forEach(([k, x]) => { note(c, out, 'glo', at(k), x + K, .9); note(c, out, 'mar', at(k), x + K, .4); }); }
    // 베이스
    const fifth = R + 7 > 52 ? R - 5 : R + 7, N = lo(nx[0]), st = m.me ? p.st : m.dr ? 'tip' : 'pick';
    (st === 'walk' ? [[0, R], [2, R + q[1]], [4, R + 7], [6, N + (N > R ? -2 : 2)]] : st === 'stop' ? [[0, R], [2, R]].concat(i % 2 ? [[6, N + (N > R ? -1 : 1)]] : []) : st === 'pick' ? [[0, R], [3, R], [4, fifth]] : [[0, R], [4, fifth]].concat(end ? [[6, N + (N > R ? -2 : 2)], [7, N + (N > R ? -1 : 1)]] : [])).forEach(([k, x], j) => note(c, out, 'bas', at(k), x, j ? .8 : 1, e * (st === 'pick' ? 2.4 : 1.7)));
    // 화음
    const strum = (k, v, dn) => (dn ? V : V.slice().reverse()).forEach((x, j) => note(c, out, 'uke', at(k) + j * .013, x, v * (1 - j * .07), e * 1.8));
    if (st === 'strum') [[0, .55, 1], [2, .9, 1], [3, .45, 0], [5, .5, 0], [6, .9, 1], [7, .45, 0]].forEach(a => strum(...a));
    else if (st === 'pick') [0, 2, 1, 3, 2, 1, 3, 1].forEach((x, k) => note(c, out, 'uke', at(k), V[x % V.length], k % 4 ? .75 : 1, e * 3));
    else if (st === 'stop') { strum(0, .9, 1); strum(2, .9, 1); } else [2, 6].forEach(k => { V.slice(0, 3).forEach(x => note(c, out, 'piz', at(k), x, .34)); strum(k, .45, 1); });
    // 곁가락
    if (p.cn && m.me) [1, 3, 5, 7].forEach((k, j) => note(c, out, 'mar', at(k), V[[0, 2, 1, 2][j]] + (j === 3 ? 12 : 0), .28));
    if (m.arp) for (let k = 0; k < 8; k++) note(c, out, 'glo', at(k), V[k % 3] + 24 + (k > 3 ? 12 : 0), k % 2 ? .3 : .45);
    // 리듬
    if (m.dr) { for (let k = 0; k < 8; k++) hit(c, out, at(k), .035, k % 2 ? .05 : .026, 'highpass', 6500); if (st === 'tip' || st === 'stop') [3, 7].forEach(k => note(c, out, 'wood', at(k), k === 3 ? 72 : 67, .8)); }
    if (m.dr > 1) { [0, 4].forEach(k => note(c, out, 'tai', at(k), 45, .7, .3)); if (st !== 'tip') [2, 6].forEach(k => clap(c, out, at(k), .17)); if (fill) [[5, 76], [6, 72], [6.5, 72], [7, 67]].forEach(([k, x]) => note(c, out, 'wood', t + k * e, x, 1)); }
    if (m.dr > 2) { [2, 6].forEach(k => clap(c, out, at(k), .13)); for (let k = 0; k < 8; k++) hit(c, out, t + (k + .5) * e, .03, .03, 'highpass', 8000); }
    if (pi && !i && m.me) note(c, out, 'glo', t, V[0] + 36, .6);
    return e * 8;
  }
  // 작은 방 울림
  function room(c, dest) { const inp = c.createGain(), k = c.createDynamicsCompressor(), v = c.createConvolver(), w = c.createGain(), n = c.sampleRate * .9 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let h = 0; h < 2; h++) { const d = b.getChannelData(h); let l = 0; for (let i = 0; i < n; i++) { l += ((Math.random() * 2 - 1) - l) * .35; d[i] = l * (1 - i / n) ** 3.2; } } v.buffer = b; w.gain.value = .2; inp.gain.value = .85; k.threshold.value = -14; k.ratio.value = 4; inp.connect(k); inp.connect(v); v.connect(w); w.connect(k); k.connect(dest); return inp; }
  const LV = [.62, .28, 0], LN = ['음악 보통', '음악 작게', '음악 꺼짐']; let lv = store.get('bgm') ?? 0, master = null, bus = null, mode = '', want = '', next = 0, n = 0, iv = 0;
  const fam = x => x.replace('rush', '') === '' ? 'play' : x.replace('rush', '');
  function sw(name, delay = 0) { const c = AC, t = c.currentTime; if (bus) { const b = bus; b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b.gain.value, t); b.gain.linearRampToValueAtTime(0, t + .12); setTimeout(() => b.disconnect(), 400); } bus = null; mode = name; if (!name) return; bus = c.createGain(); bus.gain.value = M[name].vol; bus.connect(master); next = t + .06 + delay; n = 0; }
  function tick() {
    if (!AC || !lv && lv !== 0) return; if (document.hidden || lv === 2) { if (mode) sw(''); return; } if (AC.state !== 'running' || !B.uke) return;
    if (want !== mode) { if (mode && want && fam(want) === fam(mode)) { if (AC.currentTime + .25 >= next) { mode = want; bus.gain.setTargetAtTime(M[mode].vol, next, .05); } } else sw(want, want === 'show' ? 2.3 : 0); }
    while (mode && AC.currentTime + .25 >= next) next += bar(AC, bus, next, mode, n++);
  }
  return {
    M, bar, load, room, set(x) { want = x; if (!x && !iv) return; const c = audio(); load(c); if (!master) { master = c.createGain(); master.gain.value = LV[lv]; master.connect(room(c, c.destination)); } if (!iv) iv = setInterval(tick, 60); },
    stop() { want = ''; if (AC && mode) sw(''); clearInterval(iv); iv = 0; }, get label() { return LN[lv]; }, get now() { return mode; },
    cycle() { lv = (lv + 1) % 3; store.set('bgm', lv); if (master) master.gain.setTargetAtTime(LV[lv], AC.currentTime, .05); }
  };
})();
