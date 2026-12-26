// 게임 진행 — 선생님 화면에서만 돌아요. 정답은 그리는 학생에게만 따로 보내고, 나머지에게는 힌트만 보내요.
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const iga = n => { const c = n.slice(-1); return esc(n) + (c >= '가' && c <= '힣' && (c.charCodeAt(0) - 0xAC00) % 28 ? '이' : '가'); };   // 하늘이, 바다가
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
const PICK_MS = 12000, LOCK_MS = 2000, EARLY_MS = 5000;

function makeHint(word, lv, mask) {
  return [...word].map((c, i) => c === ' ' ? ' ' : lv >= 3 && i === mask.one ? c : lv >= 2 || (lv === 1 && mask.half.includes(i)) ? choOf(c) : '○');
}

function Game(db, code, cfg, onChange = () => {}, saved = null, inked = () => true, hold = () => false) {
  // P: 학생별 기록 {n 닉네임, c 캐릭터, no 번호, k 맞힌 개수, s 점수, ms 걸린 시간, d 그린 횟수, x 패스 사용}
  const G = Object.assign({ code, cfg, ph: 'lobby', r: 0, rid: '', dr: '', cand: [], word: null, end: 0, left: 0, solved: [], tries: 0, lv: 0, mask: null, used: [], P: {}, log: [], votes: {}, win: null, last: '', out: [], chat: true, gold: [], stk: { u: '', n: 0 }, hit: null, eLv: 0, turn: [] }, saved || {});
  const TN = () => G.cfg.team || 0, lock = {}, rxAt = {}, chAt = {}; let onRx = () => {}, onFx = () => {}, on = {}, offs = [], timer = 0, rosterT = 0, botWords = null; const R = p => code + '/' + p;
  const online = () => Object.keys(G.P).filter(u => on[u] && !G.out.includes(u));
  const guessers = () => online().filter(u => u !== G.dr);
  const emit = () => onChange(G);
  const pool = () => { const c = G.cfg, w = []; UNITS.forEach(u => { if (c.units.includes(u.key)) u.words.forEach(x => { if (c.lv.includes(x.lv)) w.push(x); }); }); const seen = new Set(); return [...(c.own || []), ...w].filter(x => !seen.has(norm(x.w)) && seen.add(norm(x.w))); };

  let heard = false;
  function pub() {
    const s = { cap: G.cfg.cap || '', ph: G.ph, r: G.r, R: G.cfg.rounds, dr: G.dr, rid: G.rid, end: G.end, left: G.left, sec: G.cfg.sec, solved: G.solved.map(x => x.u), chat: G.chat, mul: G.r ? mult() : 1, stk: G.stk.n >= 2 ? G.stk : null, team: TN(), cls: G.cfg.cls || '', items: !!G.cfg.items, snap: G.snap || 0, fo: G.r ? [grown(), goal(), G.fest ? 1 : 0] : null };
    if (G.ph === 'draw') { s.hint = makeHint(G.word.w, G.lv, G.mask); s.lv = G.lv; s.pt = base() * mult(); s.unit = G.word.unit || ''; }
    if (G.ph === 'show') s.ans = { w: G.word.w, e: G.word.e, hit: G.hit, grow: G.grow, last: G.log.length >= G.cfg.rounds, nx: G.cfg.order && G.log.length < G.cfg.rounds ? nextUp() : '' };
    if (G.ph === 'vote') { s.gal = G.log.filter(l => l.drawn).map(l => ({ rid: l.rid, w: l.w, u: l.u })); s.voted = Object.keys(G.votes).length; }
    if (G.ph === 'end') { s.win = G.win; s.gid = G.gid; s.tt = G.tt; s.un = G.cfg.units.length <= 2 ? G.cfg.units.filter(x => !x.startsWith('자유')) : []; s.words = G.log.map(l => ({ w: l.w, e: l.e })); }
    db.set(R('pub'), JSON.stringify(s)).catch(() => {}); emit();
  }
  // 협동 목표: 전체 문제의 4분의 3을 맞히면 숲이 완성돼요
  function goal() { return Math.max(1, Math.round(G.cfg.rounds * .75)); }
  function grown() { return G.log.filter(l => l.by).length; }
  function roster(now) {
    const go = () => { rosterT = 0; db.set(R('roster'), JSON.stringify(Object.keys(G.P).filter(u => !G.out.includes(u)).map(u => { const p = G.P[u]; return [u, p.n, p.c, p.k, p.s, on[u] ? 1 : 0, p.ms, TN() ? p.t : 0, p.tt || 0, G.cfg.items ? p.it || 0 : 0]; }))).catch(() => {}); emit(); };
    if (now) { clearTimeout(rosterT); go(); } else if (!rosterT) rosterT = setTimeout(go, 400);
  }
  const say = (u, t, k) => { if (G.rid) db.push(R('feed/' + G.rid), { u, t, k }); };
  const tell = (u, m) => db.set(R('me/' + u), JSON.stringify({ ...m, at: db.now() })).catch(() => {});

  function nextRound() { if (G.log.length >= G.cfg.rounds) return vote(); G.r = G.log.length + 1; choose(); }
  function choose(skip = '') {
    const all = online(), o = all.filter(u => u !== skip); if (!o.length) { G.ph = 'lobby'; return pub(); }
    if (G.dr) tell(G.dr, {});
    // G.turn = 이번 바퀴에 이미 그린 학생. 모두 한 번씩 그리면 비우고 새 바퀴를 시작해요. 「한 판 더」를 해도 이어져요
    if (o.includes(G.force)) G.dr = G.force; else { let c = o.filter(u => !G.turn.includes(u)); if (!c.length) { const prev = G.last || G.dr; G.turn = skip ? [skip] : []; c = o; if (c.length > 1 && !G.cfg.order) c = c.filter(u => u !== prev); } G.dr = G.cfg.order ? c[0] : pickOne(c); }
    G.force = ''; start();
  }
  const done = u => { if (u && !G.turn.includes(u)) G.turn.push(u); };
  // 차례대로 그릴 때 다음 학생
  const nextUp = () => { const o = online(), c = o.filter(u => !G.turn.includes(u)); return c[0] || o[0] || ''; };
  function start() {
    let w = botWords && botWords(G.dr) || pool(), left = w.filter(x => !G.used.includes(norm(x.w))); if (left.length < 3) { G.used = G.used.slice(-3); left = w.filter(x => !G.used.includes(norm(x.w))); if (!left.length) left = w; }
    const s = shuffle(left), cand = []; [1, 2, 3].forEach(l => { const x = s.find(y => y.lv === l && !cand.includes(y)); if (x) cand.push(x); }); s.forEach(x => { if (cand.length < 3 && !cand.includes(x)) cand.push(x); });
    G.cand = cand.sort((a, b) => a.lv - b.lv); G.word = null; G.solved = []; G.hit = null; G.lens = {}; G.atk = 0; G.box = G.cfg.items && G.r > 1 && G.r % 5 === 1; if (G.box) { online().forEach(u => { if (!G.P[u].it) give(u); }); roster(); } G.lv = 0; G.eLv = 0; G.left = 0; G.rid = 'r' + G.r + '_' + Math.random().toString(36).slice(2, 7);
    G.ph = 'pick'; G.end = db.now() + PICK_MS; pub();
    tell(G.dr, { pick: G.cand.map(x => ({ w: x.w, lv: x.lv, e: x.e })), pass: !G.P[G.dr].x && online().length > 2, rid: G.rid });
  }
  function begin(i) {
    G.word = G.cand[i] || G.cand[0]; G.used.push(norm(G.word.w)); G.P[G.dr].d++; done(G.dr);
    const ix = [...G.word.w].map((c, i) => c === ' ' ? -1 : i).filter(i => i >= 0); G.mask = { half: shuffle(ix).slice(0, Math.max(1, Math.floor(ix.length / 2))), one: ix.length > 1 ? pickOne(ix) : -1 };
    G.ph = 'draw'; G.end = db.now() + G.cfg.sec * 1000; G.tries = guessers().length; pub();
    tell(G.dr, { word: G.word.w, e: G.word.e, rid: G.rid });
  }
  // 지금 맞히면 받는 점수: 글자 수만 3점, 초성이 나오면 2점, 한 글자가 나오면 1점. 황금 문제 2배, 마지막 문제 3배
  const mult = () => G.cfg.rounds >= 5 && G.r === G.cfg.rounds ? 3 : G.gold.includes(G.r) ? 2 : 1;
  const base = () => G.lv >= 3 ? 1 : G.lv >= 1 ? 2 : 3;
  function finish(u = '') {
    if (G.ph !== 'draw') return; const ms = Math.max(0, G.cfg.sec * 1000 - (G.end - db.now())); G.hit = null;
    if (u) {
      const p = G.P[u], pt = base() * mult(); let bonus = 0, combo = 1, cut = 0; const k = G.stk;
      if (k.u === u) { combo = k.n + 1; bonus = 1; } else if (k.n >= 2) { cut = k.n; bonus = 1; }
      G.stk = { u, n: combo }; p.k++; p.ms += ms; p.s += pt + bonus; p.fast = Math.min(p.fast || 1e9, ms); p.best = Math.max(p.best || 0, combo); if (cut) p.cut = (p.cut || 0) + 1; [u, G.dr].forEach(charge); G.P[G.dr].s += pt; G.P[G.dr].h = (G.P[G.dr].h || 0) + 1;
      G.hit = { u, pt, bonus, combo, cut, cutU: cut ? k.u : '', sec: Math.max(1, Math.round(ms / 1000)) }; G.solved = [{ u, ms }]; say(u, '', 'ok');
    }
    G.last = G.dr; G.log.push({ rid: G.rid, w: G.word.w, e: G.word.e, u: G.dr, by: u, sec: Math.round(ms / 1000), drawn: inked(G.rid) });
    G.grow = 0; if (u && !G.fest && grown() >= goal()) { G.fest = G.grow = 1; if (G.cfg.items) online().forEach(x => { if (!G.P[x].it) give(x); }); }
    G.ph = 'show'; G.left = 0; G.end = db.now() + (u ? 8500 : 6500) + (G.grow ? 4000 : 0); G.shown = db.now(); tell(G.dr, {}); roster(true); pub();
  }
  // 아이템: 맞히거나 내 그림을 누가 맞히면 칸이 차고, 두 칸이면 하나 받아요. 5문제마다 빈손인 학생 모두에게도 하나씩
  const give = u => { G.P[u].it = 1 + Math.floor(Math.random() * 3); };
  const charge = u => { const p = G.P[u]; if (!G.cfg.items) return; p.gz = (p.gz || 0) + 1; if (p.gz >= 2 && !p.it) { p.gz = 0; give(u); } };
  function use(u) {
    const p = G.P[u], it = p.it; if (!G.cfg.items || !it || G.ph !== 'draw' || G.left || u === G.dr) return;
    if (it === 3) { const e = Math.max(G.lv, G.lens[u] || 0) + 1; if (e > 3) return tell(u, { note: '이미 힌트를 모두 봤어요.', rid: G.rid }); G.lens[u] = e; p.it = 0; tell(u, { early: makeHint(G.word.w, e, G.mask), elv: e, rid: G.rid }); }
    else {
      // 한 문제에 공격은 3번까지, 같은 학생이 두 문제 연달아 맞지 않아요
      const foes = rankOf(guessers().filter(x => x !== u && !(TN() && G.P[x].t === p.t) && !((G.P[x].hitR || -9) >= G.r - 1)).map(x => ({ u: x, ...G.P[x] }))); if (G.atk >= 3 || !foes.length) return tell(u, { note: G.atk >= 3 ? '이번 문제는 공격이 끝났어요. 다음 문제에 써요.' : '지금은 맞힐 상대가 없어요.', rid: G.rid });
      const v = (it === 2 ? foes[0] : pickOne(foes.slice(0, 5))).u; G.atk++; G.P[v].hitR = G.r; p.it = 0; if (it === 2) lock[v] = Math.max(lock[v] || 0, db.now() + 2800); onFx(v, it); tell(v, { fx: it, by: p.n, rid: G.rid }); say(u, `${G.P[v].n}에게 ${ITEMS[it][0]}!`, 'it');
    }
    roster();
  }
  // 칭호: 한 학생이 두 개까지만 받아서 여러 학생에게 돌아가요
  function award() {
    const L = Object.keys(G.P).filter(u => !G.out.includes(u)).map(u => ({ u, ...G.P[u] })), n = {}, tt = []; const best = (id, ok, by) => { const x = L.filter(p => ok(p) && (n[p.u] || 0) < 2).sort((a, b) => by(b) - by(a))[0]; if (x) { n[x.u] = (n[x.u] || 0) + 1; tt.push([x.u, id]); } };
    best(1, p => p.k > 0, p => p.k * 1e7 - p.ms / p.k); if (G.win) best(4, p => p.u === G.win.u, () => 0); best(3, p => p.best >= 2, p => p.best); best(2, p => p.fast, p => -p.fast); best(5, p => p.h > 0, p => p.h); best(8, p => p.cut, p => p.cut); best(7, p => p.rx >= 3, p => p.rx); best(6, p => p.w >= 3, p => p.w); return tt;
  }
  function vote() { G.ph = 'vote'; G.left = 0; G.dr = ''; G.votes = {}; G.end = db.now() + 60000; if (!G.log.some(l => l.drawn)) return over(); pub(); }
  function over() {
    const n = {}; Object.values(G.votes).forEach(r => n[r] = (n[r] || 0) + 1); const best = Object.keys(n).sort((a, b) => n[b] - n[a]), l = best.length && G.log.find(x => x.rid === best[0]);
    G.win = l ? { rid: l.rid, w: l.w, u: l.u, n: n[l.rid] } : null; G.ph = 'end'; G.dr = ''; G.tt = award(); roster(true); pub();
  }
  const smallTeam = () => { const n = TN(); if (!n) return 0; const c = Array(n).fill(0); Object.keys(G.P).forEach(u => { if (!G.out.includes(u)) c[G.P[u].t || 0]++; }); return c.indexOf(Math.min(...c)); };
  const plan = () => { const g = [], R = G.cfg.rounds; for (let a = 1; a < R; a += 5) { const c = []; for (let i = Math.max(2, a); i < Math.min(R, a + 5); i++) if (!g.includes(i - 1)) c.push(i); if (c.length) g.push(pickOne(c)); } G.gid = Math.random().toString(36).slice(2, 10); G.gold = g; G.stk = { u: '', n: 0 }; };
  function inbox(k, m) {
    if (hold()) return;
    db.set(R('in/' + k), null).catch(() => {}); if (!m || typeof m !== 'object') return; const p = G.P[m.u]; if (!p || G.out.includes(m.u)) return;
    if (m.a === 'vote') { if (G.ph === 'vote' && G.log.some(l => l.rid === m.v && l.u !== m.u)) { G.votes[m.u] = m.v; pub(); if (Object.keys(G.votes).length >= online().length) over(); } return; }
    if (m.a === 'chat') { const t = db.now(), x = clean(m.t, 20); if (!G.chat || !x || !['lobby', 'yard'].includes(G.ph) || t < (chAt[m.u] || 0)) return; chAt[m.u] = t + 900; const k = db.push(R('feed/yard'), { u: m.u, t: BAD.test(x) ? '♡♡♡' : x, k: 'c' }); setTimeout(() => db.set(R('feed/yard/' + k), null).catch(() => {}), 9000); return; }
    if (m.rid !== G.rid) return;
    if (m.a === 'rx') { const t = db.now(); if (!G.chat || !['draw', 'show'].includes(G.ph) || t < (rxAt[m.u] || 0) || !RX[m.v]) return; rxAt[m.u] = t + 700; p.rx = (p.rx || 0) + 1; return onRx(m.u, m.v | 0); }
    if (m.a === 'item') return use(m.u);
    if (m.a === 'pick' && G.ph === 'pick' && m.u === G.dr) return begin(m.v | 0);
    if (m.a === 'pass' && G.ph === 'pick' && m.u === G.dr && !p.x) { p.x = 1; done(m.u); return choose(m.u); }
    if (m.a === 'say' && G.ph === 'draw' && m.u !== G.dr && !G.left) {
      const now = db.now(); if (now < (lock[m.u] || 0)) return; const t = clean(m.t, 20); if (!t) return; const j = judge(t, G.word);
      if (j === 'ok') finish(m.u);
      else if (j === 'near') tell(m.u, { near: t, rid: G.rid });
      else { lock[m.u] = now + LOCK_MS - 400; p.w = (p.w || 0) + 1; onFx(m.u, 0); if (G.chat) say(m.u, BAD.test(t) ? '♡♡♡' : t, 'no'); }
    } else if (m.a === 'say' && G.ph === 'show' && G.hit && m.u !== G.dr && m.u !== G.hit.u && db.now() - G.shown < 1500 && judge(clean(m.t, 20), G.word) === 'ok') tell(m.u, { late: 1, rid: G.rid });
  }
  function tick() {
    if (G.left || !heard || hold()) return; const t = db.now();
    if (G.ph === 'pick' && t > G.end) return on[G.dr] ? begin(Math.floor(Math.random() * G.cand.length)) : choose(G.dr);
    if (G.ph === 'draw') {
      if (t > G.end) return finish(); if (!G.cfg.hint) return;
      const f = 1 - (G.end - t) / (G.cfg.sec * 1000); let lv = 0; HINT_AT.forEach((h, i) => { if (f >= h) lv = i; }); if (lv > G.lv) { G.lv = lv; pub(); }
      // 추격 찬스: 4번째 문제부터, 아직 하나도 못 맞힌 학생에게는 힌트를 5초 먼저 보여 줘요
      const f2 = 1 - (G.end - t - EARLY_MS) / (G.cfg.sec * 1000); let e = 0; HINT_AT.forEach((h, i) => { if (f2 >= h) e = i; });
      if (e > G.eLv) { G.eLv = e; if (e > G.lv && G.r >= 4) guessers().forEach(u => { if (!G.P[u].k) tell(u, { early: makeHint(G.word.w, e, G.mask), elv: e, rid: G.rid }); }); }
    }
    if (G.ph === 'show' && t > G.end && G.cfg.auto) return nextRound();
    if (G.ph === 'vote' && t > G.end) return over();
  }
  offs.push(db.on(R('pl'), v => {
    v = v || {}; let ch = false; for (const u of Object.keys(v)) { let m; try { m = JSON.parse(v[u]); } catch (e) { continue; } if (!m) continue;
      let n = clean(m.n, 8) || '이름 없음'; if (BAD.test(n)) n = '착한 말 친구'; const c = avParse(m.c).join('-'), no = clean(m.no, 6), tt = TITLES[m.tt] ? m.tt | 0 : 0, p = G.P[u];
      if (!p) { G.P[u] = { n, c, no, tt, k: 0, s: 0, ms: 0, d: Object.keys(G.P).length && G.log.length ? Math.min(...Object.values(G.P).map(q => q.d)) : 0, x: 0, t: smallTeam() }; ch = true; }
      else if ((p.n !== n && !p.fix) || p.c !== c || p.no !== no || (p.tt || 0) !== tt) { p.tt = tt; if (!p.fix) p.n = n; p.c = c; p.no = no; ch = true; } }
    if (ch) roster(); }));
  offs.push(db.on(R('on'), v => { on = v || {}; heard = true; roster(); }));
  offs.push(db.kids(R('in'), inbox));
  timer = setInterval(tick, 250); if (saved) { roster(true); pub(); } else { db.set(R('at'), db.now()).catch(() => {}); pub(); }

  return {
    G, online, guessers, pool, isOn: u => !!on[u],
    setBotWords(f) { botWords = f; },
    go() { if (G.ph === 'lobby' && online().length >= 2) { if (!G.log.length) plan(); nextRound(); } },
    next() { if (G.ph === 'show') nextRound(); else if (G.ph === 'vote') over(); },
    yard(on) { if (on && G.ph === 'end') G.ph = 'yard'; else if (!on && G.ph === 'yard') G.ph = 'end'; pub(); },
    snap() { G.snap = db.now() + 3600; pub(); },
    skip() { if (G.ph === 'draw') finish(); else if (G.ph === 'pick') { done(G.dr); choose(G.dr); } },
    swap() { if (['draw', 'pick'].includes(G.ph)) { done(G.dr); choose(G.dr); } },
    wipe() { if (G.ph === 'draw') db.set(R('draw/' + G.rid), null); },
    plus() { if (G.ph === 'draw' && !G.left) { G.end += 20000; pub(); } },
    pause() { if (G.left) { G.end = db.now() + G.left; G.left = 0; pub(); } else if (['pick', 'draw', 'show'].includes(G.ph)) { G.left = Math.max(1, G.end - db.now()); pub(); } },
    chat() { G.chat = !G.chat; pub(); },
    wrap() { if (G.ph === 'draw') finish(); vote(); },
    kick(u) { if (!G.out.includes(u)) G.out.push(u); tell(u, { out: 1 }); if (G.dr === u && ['pick', 'draw'].includes(G.ph)) choose(u); roster(true); },
    goal, grown, onReact(f) { onRx = f; }, onEffect(f) { onFx = f; }, mult, base, shift(u) { const p = G.P[u]; p.t = ((p.t || 0) + 1) % TN(); roster(true); pub(); },
    force(u) { G.force = u; },
    rename(u) { G.P[u].n = '학생 ' + (G.P[u].no || '?'); G.P[u].fix = 1; roster(true); },
    again(cfg) { const keep = {}; online().forEach(u => { const p = G.P[u]; keep[u] = { n: p.n, c: p.c, no: p.no, tt: p.tt, fix: p.fix, k: 0, s: 0, ms: 0, d: 0, x: 0, h: 0 }; }); Object.assign(G, { cfg: cfg || G.cfg, ph: 'lobby', r: 0, rid: '', dr: '', cand: [], word: null, solved: [], log: [], votes: {}, win: null, left: 0, P: keep, gold: [], stk: { u: '', n: 0 }, hit: null, fest: 0, grow: 0 }); shuffle(Object.keys(keep)).forEach((u, i) => { keep[u].t = TN() ? i % TN() : 0; }); ['draw', 'feed', 'me', 'in'].forEach(x => db.set(R(x), null).catch(() => {})); roster(true); pub(); },
    stop() { clearInterval(timer); clearTimeout(rosterT); offs.forEach(f => f()); }
  };
}
// 순위: 많이 맞힌 순서, 같으면 걸린 시간이 짧은 순서. by='s'면 점수 순서
const TEAMS = [['빨강팀', '#ff6b5e'], ['파랑팀', '#5cc4ff'], ['초록팀', '#7fd66b'], ['노랑팀', '#ffd23f']];
const teamSum = (list, n) => TEAMS.slice(0, n).map(([name, c], i) => ({ i, name, c, s: list.filter(p => (p.t || 0) === i).reduce((a, p) => a + p.s, 0) }));
const rankOf = (list, by = 's') => list.slice().sort((a, b) => by === 's' ? b.s - a.s || b.k - a.k || a.ms - b.ms : b.k - a.k || a.ms - b.ms || b.s - a.s);
