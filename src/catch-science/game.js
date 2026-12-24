// 게임 진행 — 선생님 화면에서만 돌아요. 정답은 그리는 학생에게만 따로 보내고, 나머지에게는 힌트만 보내요.
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const isH = c => c >= '가' && c <= '힣';
const choOf = c => isH(c) ? CHO[Math.floor((c.charCodeAt(0) - 0xAC00) / 588)] : c;
const norm = s => String(s).normalize('NFC').toLowerCase().replace(/[\s\-_.,!?~'"·…()]/g, '');
const jamo = s => [...s].map(c => { if (!isH(c)) return c; const n = c.charCodeAt(0) - 0xAC00; return String.fromCharCode(0x1100 + Math.floor(n / 588), 0x1161 + Math.floor(n % 588 / 28)) + (n % 28 ? String.fromCharCode(0x11A7 + n % 28) : ''); }).join('');
function dist(a, b) { const d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return d[b.length]; }
// 'ok' 정답 · 'near' 아까움 · 'no'
function judge(text, word) {
  const g = norm(text), A = [word.w, ...(word.al || [])].map(norm); if (!g) return 'no';
  if (A.includes(g)) return 'ok';
  if (A.some(a => a.length > 1 && (g.includes(a) || (g.length > 1 && dist(jamo(g), jamo(a)) <= 1)))) return 'near';
  return 'no';
}
const BAD = /시발|씨발|씨빨|ㅅㅂ|ㅆㅂ|병신|ㅂㅅ|좆|존나|졸라|개새|새끼|지랄|ㅈㄹ|꺼져|닥쳐|미친놈|미친년|썅|엿먹|니애미|느금|fuck|shit|bitch|sex|섹스|자지|보지|야동/i;
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickOne = a => a[Math.floor(Math.random() * a.length)];
const HINT_AT = [0, .375, .625, .8125];   // 80초면 30초, 50초, 65초
const PICK_MS = 15000, SHOW_MS = 9000;

function makeHint(word, lv, mask) {
  return [...word].map((c, i) => c === ' ' ? ' ' : lv >= 3 && i === mask.one ? c : lv >= 2 || (lv === 1 && mask.half.includes(i)) ? choOf(c) : '○');
}

function Game(db, code, cfg, onChange = () => {}, saved = null, inked = () => true) {
  // P: 학생별 기록 {n 닉네임, c 캐릭터, no 번호, k 맞힌 개수, s 점수, ms 걸린 시간, d 그린 횟수, x 패스 사용}
  const G = saved || { code, cfg, ph: 'lobby', r: 0, rid: '', dr: '', cand: [], word: null, end: 0, left: 0, solved: [], tries: 0, lv: 0, mask: null, used: [], P: {}, log: [], votes: {}, win: null, last: '', out: [], chat: true };
  let on = {}, offs = [], timer = 0, rosterT = 0, botWords = null; const R = p => code + '/' + p;
  const online = () => Object.keys(G.P).filter(u => on[u] && !G.out.includes(u));
  const guessers = () => online().filter(u => u !== G.dr);
  const emit = () => onChange(G);
  const pool = () => { const c = G.cfg, w = []; UNITS.forEach(u => { if (c.units.includes(u.key)) u.words.forEach(x => { if (c.lv.includes(x.lv)) w.push(x); }); }); const seen = new Set(); return [...(c.own || []), ...w].filter(x => !seen.has(norm(x.w)) && seen.add(norm(x.w))); };

  function pub() {
    const s = { ph: G.ph, r: G.r, R: G.cfg.rounds, dr: G.dr, rid: G.rid, end: G.end, left: G.left, sec: G.cfg.sec, solved: G.solved.map(x => x.u), chat: G.chat };
    if (G.ph === 'draw') { s.hint = makeHint(G.word.w, G.lv, G.mask); s.lv = G.lv; s.unit = G.word.unit || ''; }
    if (G.ph === 'show') s.ans = { w: G.word.w, e: G.word.e, all: allIn(), last: G.log.length >= G.cfg.rounds };
    if (G.ph === 'vote') { s.gal = G.log.filter(l => l.drawn).map(l => ({ rid: l.rid, w: l.w, u: l.u })); s.voted = Object.keys(G.votes).length; }
    if (G.ph === 'end') { s.win = G.win; s.words = G.log.map(l => ({ w: l.w, e: l.e })); }
    db.set(R('pub'), JSON.stringify(s)).catch(() => {}); emit();
  }
  const allIn = () => G.solved.length > 1 && G.solved.length >= G.tries;
  function roster(now) {
    const go = () => { rosterT = 0; db.set(R('roster'), JSON.stringify(Object.keys(G.P).filter(u => !G.out.includes(u)).map(u => { const p = G.P[u]; return [u, p.n, p.c, p.k, p.s, on[u] ? 1 : 0, p.ms]; }))).catch(() => {}); emit(); };
    if (now) { clearTimeout(rosterT); go(); } else if (!rosterT) rosterT = setTimeout(go, 400);
  }
  const say = (u, t, k) => { if (G.rid) db.push(R('feed/' + G.rid), { u, t, k }); };
  const tell = (u, m) => db.set(R('me/' + u), JSON.stringify({ ...m, at: db.now() })).catch(() => {});

  function nextRound() { if (G.log.length >= G.cfg.rounds) return vote(); G.r = G.log.length + 1; choose(); }
  function choose(skip = '') {
    const o = online().filter(u => u !== skip); if (!o.length) { G.ph = 'lobby'; return pub(); }
    if (G.dr) tell(G.dr, {});
    // 아직 안 그린 학생부터. 모두 그렸으면 가장 적게 그린 학생 중에서
    const least = Math.min(...o.map(u => G.P[u].d)); let c = o.filter(u => G.P[u].d === least); if (c.length > 1) c = c.filter(u => u !== G.dr);
    G.dr = o.includes(G.force) ? G.force : c.length ? pickOne(c) : pickOne(o); G.force = ''; start();
  }
  function start() {
    let w = botWords && botWords(G.dr) || pool(), left = w.filter(x => !G.used.includes(norm(x.w))); if (left.length < 3) { G.used = G.used.slice(-3); left = w.filter(x => !G.used.includes(norm(x.w))); if (!left.length) left = w; }
    const s = shuffle(left), cand = []; [1, 2, 3].forEach(l => { const x = s.find(y => y.lv === l && !cand.includes(y)); if (x) cand.push(x); }); s.forEach(x => { if (cand.length < 3 && !cand.includes(x)) cand.push(x); });
    G.cand = cand.sort((a, b) => a.lv - b.lv); G.word = null; G.solved = []; G.lv = 0; G.left = 0; G.rid = 'r' + G.r + '_' + Math.random().toString(36).slice(2, 7);
    G.ph = 'pick'; G.end = db.now() + PICK_MS; pub();
    tell(G.dr, { pick: G.cand.map(x => ({ w: x.w, lv: x.lv, e: x.e })), pass: !G.P[G.dr].x && online().length > 2, rid: G.rid });
  }
  function begin(i) {
    G.word = G.cand[i] || G.cand[0]; G.used.push(norm(G.word.w)); G.P[G.dr].d++;
    const ix = [...G.word.w].map((c, i) => c === ' ' ? -1 : i).filter(i => i >= 0); G.mask = { half: shuffle(ix).slice(0, Math.max(1, Math.floor(ix.length / 2))), one: ix.length > 1 ? pickOne(ix) : -1 };
    G.ph = 'draw'; G.end = db.now() + G.cfg.sec * 1000; G.tries = guessers().length; pub();
    tell(G.dr, { word: G.word.w, e: G.word.e, rid: G.rid });
  }
  function finish() {
    if (G.ph !== 'draw') return; G.tries = Math.max(G.solved.length, guessers().length);
    const gain = Math.min(10, G.solved.length); G.P[G.dr].s += gain; G.last = G.dr;
    G.log.push({ rid: G.rid, w: G.word.w, e: G.word.e, u: G.dr, ok: G.solved.length, of: G.tries, drawn: inked(G.rid) });
    G.ph = 'show'; G.left = 0; G.end = db.now() + SHOW_MS; tell(G.dr, { gain }); roster(true); pub();
  }
  function vote() { G.ph = 'vote'; G.left = 0; G.dr = ''; G.votes = {}; G.end = db.now() + 60000; if (!G.log.some(l => l.drawn)) return over(); pub(); }
  function over() {
    const n = {}; Object.values(G.votes).forEach(r => n[r] = (n[r] || 0) + 1); const best = Object.keys(n).sort((a, b) => n[b] - n[a]), l = best.length && G.log.find(x => x.rid === best[0]);
    G.win = l ? { rid: l.rid, w: l.w, u: l.u, n: n[l.rid] } : null; G.ph = 'end'; G.dr = ''; roster(true); pub();
  }
  function inbox(k, m) {
    db.set(R('in/' + k), null).catch(() => {}); if (!m || typeof m !== 'object') return; const p = G.P[m.u]; if (!p || G.out.includes(m.u)) return;
    if (m.a === 'vote') { if (G.ph === 'vote' && G.log.some(l => l.rid === m.v && l.u !== m.u)) { G.votes[m.u] = m.v; pub(); if (Object.keys(G.votes).length >= online().length) over(); } return; }
    if (m.rid !== G.rid) return;
    if (m.a === 'pick' && G.ph === 'pick' && m.u === G.dr) return begin(m.v | 0);
    if (m.a === 'pass' && G.ph === 'pick' && m.u === G.dr && !p.x) { p.x = 1; return choose(m.u); }
    if (m.a === 'say' && G.ph === 'draw' && m.u !== G.dr && !G.left && !G.solved.some(s => s.u === m.u)) {
      const t = clean(m.t, 20); if (!t) return; const j = judge(t, G.word);
      if (j === 'ok') {
        const ms = Math.max(0, G.cfg.sec * 1000 - (G.end - db.now())); G.solved.push({ u: m.u, ms }); p.k++; p.ms += ms; const pt = Math.max(5, 11 - G.solved.length); p.s += pt;
        tell(m.u, { ok: G.solved.length, pt, word: G.word.w, rid: G.rid }); say(m.u, '', 'ok'); roster(); pub();
        if (guessers().every(u => G.solved.some(s => s.u === u))) setTimeout(finish, 900);
      } else if (j === 'near') tell(m.u, { near: t, rid: G.rid });
      else if (G.chat) say(m.u, BAD.test(t) ? '♡♡♡' : t, 'no');
    }
  }
  function tick() {
    if (G.left) return; const t = db.now();
    if (G.ph === 'pick' && t > G.end) return on[G.dr] ? begin(Math.floor(Math.random() * G.cand.length)) : choose(G.dr);
    if (G.ph === 'draw') {
      if (t > G.end) return finish(); if (!G.cfg.hint) return;
      const f = 1 - (G.end - t) / (G.cfg.sec * 1000); let lv = 0; HINT_AT.forEach((h, i) => { if (f >= h) lv = i; }); if (lv > G.lv) { G.lv = lv; pub(); }
    }
    if (G.ph === 'show' && t > G.end && G.cfg.auto) return nextRound();
    if (G.ph === 'vote' && t > G.end) return over();
  }
  offs.push(db.on(R('pl'), v => {
    v = v || {}; let ch = false; for (const u of Object.keys(v)) { let m; try { m = JSON.parse(v[u]); } catch (e) { continue; } if (!m) continue;
      let n = clean(m.n, 8) || '이름 없음'; if (BAD.test(n)) n = '착한 말 친구'; const c = avParse(m.c).join('-'), no = clean(m.no, 6), p = G.P[u];
      if (!p) { G.P[u] = { n, c, no, k: 0, s: 0, ms: 0, d: Object.keys(G.P).length && G.log.length ? Math.min(...Object.values(G.P).map(q => q.d)) : 0, x: 0 }; ch = true; }
      else if ((p.n !== n && !p.fix) || p.c !== c || p.no !== no) { if (!p.fix) p.n = n; p.c = c; p.no = no; ch = true; } }
    if (ch) roster(); }));
  offs.push(db.on(R('on'), v => { on = v || {}; roster(); }));
  offs.push(db.kids(R('in'), inbox));
  timer = setInterval(tick, 250); if (saved) { roster(true); pub(); } else { db.set(R('at'), db.now()).catch(() => {}); pub(); }

  return {
    G, online, guessers, pool, isOn: u => !!on[u],
    setBotWords(f) { botWords = f; },
    go() { if (G.ph === 'lobby' && online().length >= 2) { nextRound(); } },
    next() { if (G.ph === 'show') nextRound(); else if (G.ph === 'vote') over(); },
    skip() { if (G.ph === 'draw') finish(); else if (G.ph === 'pick') choose(G.dr); },
    swap() { if (G.ph === 'draw') { choose(G.dr); } else if (G.ph === 'pick') choose(G.dr); },
    wipe() { if (G.ph === 'draw') db.set(R('draw/' + G.rid), null); },
    plus() { if (G.ph === 'draw' && !G.left) { G.end += 20000; pub(); } },
    pause() { if (G.left) { G.end = db.now() + G.left; G.left = 0; pub(); } else if (['pick', 'draw', 'show'].includes(G.ph)) { G.left = Math.max(1, G.end - db.now()); pub(); } },
    chat() { G.chat = !G.chat; pub(); },
    wrap() { if (G.ph === 'draw') finish(); vote(); },
    kick(u) { if (!G.out.includes(u)) G.out.push(u); tell(u, { out: 1 }); if (G.dr === u && ['pick', 'draw'].includes(G.ph)) choose(u); roster(true); },
    force(u) { G.force = u; },
    rename(u) { G.P[u].n = '학생 ' + (G.P[u].no || '?'); G.P[u].fix = 1; roster(true); },
    again(cfg) { const keep = {}; online().forEach(u => { const p = G.P[u]; keep[u] = { ...p, k: 0, s: 0, ms: 0, d: 0, x: 0 }; }); Object.assign(G, { cfg: cfg || G.cfg, ph: 'lobby', r: 0, rid: '', dr: '', cand: [], word: null, solved: [], log: [], votes: {}, win: null, left: 0, P: keep }); ['draw', 'feed', 'me', 'in'].forEach(x => db.set(R(x), null).catch(() => {})); roster(true); pub(); },
    stop() { clearInterval(timer); clearTimeout(rosterT); offs.forEach(f => f()); }
  };
}
// 순위: 많이 맞힌 순서, 같으면 걸린 시간이 짧은 순서. by='s'면 점수 순서
const rankOf = (list, by = 'k') => list.slice().sort((a, b) => by === 's' ? b.s - a.s || b.k - a.k || a.ms - b.ms : b.k - a.k || a.ms - b.ms || b.s - a.s);
