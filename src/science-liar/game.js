// 진행 규칙 — 선생님 화면에서만 돌아요. 역할과 정답은 학생마다 따로(me) 보내고, 모두가 보는 곳에는 절대 넣지 않아요.
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick1 = a => a[Math.floor(Math.random() * a.length)];
const cleanS = (s, n) => String(s || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const BADW = /시발|씨발|씨빨|ㅅㅂ|ㅆㅂ|병신|ㅂㅅ|좆|존나|졸라|개새|새끼|지랄|ㅈㄹ|꺼져|닥쳐|미친놈|미친년|썅|엿먹|니애미|느금|fuck|shit|bitch|sex|섹스|자지|보지|야동/i;
const T = { see: 20, ask: 60, re: 20, gue: 25 };
const FIRST = .3;   // 라이어가 첫 순서로 걸리면 이 확률로만 그대로 둬요 (5명이면 20% → 6%)
const GN = i => `${i + 1}조`;

function Liar(db, code, cfg, onChange = () => {}, saved = null) {
  // P: {n 닉네임, c 캐릭터, no 번호, g 조, sg 학생이 고른 조, lc 라이어 횟수, cc 후보 횟수}
  // gs: 조마다 하나. 청문회는 조가 하나뿐이고 mem이 후보, 나머지가 배심원이에요
  const G = Object.assign({ code, cfg, ph: 'lobby', rnd: 0, P: {}, gs: [], hist: [], used: [], out: [], left: 0, sc: [], next: [] }, saved || {});
  const R = p => code + '/' + p, court = () => G.cfg.mode === 'court'; let want = null, on = {}, heard = false, offs = [], rT = 0, sent = {};
  const online = () => Object.keys(G.P).filter(u => on[u] && !G.out.includes(u));
  const alive = () => Object.keys(G.P).filter(u => !G.out.includes(u));
  const voters = g => court() ? online().filter(u => !g.mem.includes(u)) : g.mem.filter(u => on[u]);
  const cands = g => g.ph === 're' || g.rv ? g.tie : g.mem;
  const tell = (u, m) => db.set(R('me/' + u), JSON.stringify(m)).catch(() => {});
  const emit = () => onChange(G);

  // ── 모두가 보는 정보
  function pub() {
    const s = { game: 'liar', ph: G.ph, mode: G.cfg.mode, rnd: G.rnd, left: G.left ? 1 : 0, seat: G.cfg.pick === 'seat' ? 1 : 0, gn: G.cfg.gn || 7, cls: G.cfg.cls || '', tot: tot() };
    if (G.ph === 'end') s.words = G.hist.map(h => ({ w: h.w, e: h.e, win: h.win }));
    db.set(R('pub'), JSON.stringify(s)).catch(() => {}); emit();
  }
  function view(g) {
    const s = { rnd: G.rnd, i: g.i, ph: g.ph, mem: g.mem, ord: g.ord, t: g.t, end: g.end, left: g.left || 0, b: g.b.map(x => x.w), un: g.un, vn: Object.keys(g.votes).length, vt: voters(g).length, cd: cands(g), rd: g.rd.length };
    if (g.ph === 'cnt') s.cnt = g.cnt; if (g.ph === 'gue') { s.top = g.top; s.cnt = g.cnt; }
    if (g.ph === 'res') s.res = { win: g.win, liar: g.liar, top: g.top, a: g.a, e: g.b[g.a].e, gs: g.gs, cnt: g.cnt, none: g.none };
    return s;
  }
  const send = g => { const j = JSON.stringify(view(g)); if (sent[g.i] !== j) { sent[g.i] = j; db.set(R('draw/g/g' + g.i), j).catch(() => {}); } emit(); };
  function roster(now) {
    const go = () => { rT = 0; db.set(R('roster'), JSON.stringify(alive().map(u => { const p = G.P[u]; return [u, p.n, p.c, on[u] ? 1 : 0, p.g ?? -1]; }))).catch(() => {}); emit(); };
    if (now) { clearTimeout(rT); go(); } else if (!rT) rT = setTimeout(go, 350);
  }
  // 우리 반 전체 기록: 시민 승, 라이어 승
  const tot = () => [G.hist.filter(h => h.win === 'c').length, G.hist.filter(h => h.win !== 'c').length];

  // ── 조 편성
  function deal(us, size) { const n = us.length; let k = Math.max(1, Math.ceil(n / size)); while (k > 1 && Math.floor(n / k) < 3) k--; shuf(us).forEach((u, i) => G.P[u].g = i % k); return k; }
  const count = () => { const c = []; online().forEach(u => { const g = G.P[u].g; if (g >= 0) c[g] = (c[g] || 0) + 1; }); return c; };
  function groupAll() { if (court()) return; if (G.cfg.pick === 'seat') alive().forEach(u => G.P[u].g = G.P[u].sg ?? -1); else { alive().forEach(u => G.P[u].g = -1); deal(online(), G.cfg.size); } G.sc = []; roster(true); }
  // 판을 시작할 때: 조가 없는 학생은 작은 조로, 3명이 안 되는 조는 다른 조로 합쳐요
  function settle() {
    const o = online(); const put = u => { const c = count(); let b = -1; c.forEach((n, i) => { if (n && i !== G.P[u].g && (b < 0 || n < c[b])) b = i; }); G.P[u].g = b < 0 ? 0 : b; };
    if (!o.some(u => G.P[u].g >= 0)) return groupAll(); o.filter(u => !(G.P[u].g >= 0)).forEach(put);
    for (let q = 0; q < 12; q++) { const c = count(), l = c.map((n, i) => [n, i]).filter(x => x && x[0]); const s = l.filter(x => x[0] < 3).sort((a, b) => a[0] - b[0])[0]; if (!s || l.length < 2) break; const us = o.filter(u => G.P[u].g === s[1]); us.forEach(u => { G.P[u].g = -1; }); us.forEach(put); }
  }

  // ── 한 판 준비
  function word() {
    const us = G.cfg.units.map(unitOf).filter(Boolean), last = G.gs.map(g => g.uk); let c = us.length > 2 ? us.filter(u => !last.includes(u.key)) : us; if (!c.length) c = us; const u = pick1(c), id = w => u.key + w.w; let l = u.words.filter(w => !G.used.includes(id(w)));
    if (!l.length) { G.used = G.used.filter(x => !x.startsWith(u.key)); l = u.words; } const w = pick1(l); G.used.push(id(w));
    const b = shuf([w, ...shuf(u.words.filter(x => x !== w)).slice(0, BOARD_N - 1)]); return { uk: u.key, un: u.grade + ' ' + u.name, b, a: b.indexOf(w) };
  }
  function role(mem) {
    const w = mem.map(u => 1 / (1 + 2 * (G.P[u].lc || 0))), s = w.reduce((a, b) => a + b, 0); let r = Math.random() * s, i = 0; while (i < w.length - 1 && (r -= w[i]) > 0) i++; let liar = mem[i]; if (want && mem.includes(want.u)) { if (want.r === 'l') liar = want.u; else if (want.r && liar === want.u) liar = mem.find(u => u !== want.u); } G.P[liar].lc = (G.P[liar].lc || 0) + 1;
    const ord = shuf(mem); if (ord[0] === liar && ord.length > 1 && Math.random() > FIRST) { const j = 1 + Math.floor(Math.random() * (ord.length - 1)); [ord[0], ord[j]] = [ord[j], ord[0]]; } return { liar, ord };
  }
  function make(i, mem) { const g = { i, mem, ...word(), ...role(mem), ph: 'see', t: 0, at: db.now(), end: db.now() + T.see * 1000, votes: {}, rd: [], tie: [], rv: 0, cnt: null, top: '', win: '', gs: -1 }; mem.forEach(u => tell(u, u === g.liar ? { rnd: G.rnd, role: 'l' } : { rnd: G.rnd, role: 'c', a: g.a })); return g; }
  const need = () => court() ? 5 : 3;
  function candidates() {
    const jr = want && want.r === 'j' ? want.u : '', o = online().filter(u => u !== jr), n = Math.max(3, Math.min(G.cfg.cn || 5, online().length - 2)); if (want && 'lc'.includes(want.r || '-') && !G.next.includes(want.u)) G.next.unshift(want.u); const f = G.next.filter(u => o.includes(u)).slice(0, n); const rest = shuf(o.filter(u => !f.includes(u))).sort((a, b) => (G.P[a].cc || 0) - (G.P[b].cc || 0)); G.next = [...f, ...rest].slice(0, n); emit(); return G.next;
  }
  function round() {
    const o = online(); if (o.length < need()) return false; G.left = 0; G.rnd++; G.ph = 'play'; sent = {}; const old = G.gs.length; G.gs = [];
    if (court()) { const m = candidates(); m.forEach(u => G.P[u].cc = (G.P[u].cc || 0) + 1); G.next = []; const g = make(0, m); G.gs = [g]; o.filter(u => !m.includes(u)).forEach(u => tell(u, { rnd: G.rnd, role: 'j', a: g.a })); }
    else { settle(); const by = {}; o.forEach(u => (by[G.P[u].g] = by[G.P[u].g] || []).push(u)); Object.keys(by).map(Number).sort((a, b) => a - b).forEach(i => { G.gs.push(make(i, by[i])); }); }
    for (let i = 0; i < Math.max(old, 12); i++) if (!G.gs.some(g => g.i === i)) db.set(R('draw/g/g' + i), null).catch(() => {});
    roster(true); G.gs.forEach(send); pub(); return true;
  }

  // ── 조마다 단계 넘기기
  const go = (g, ph, sec) => { g.ph = ph; g.at = db.now(); g.end = db.now() + sec * 1000; };
  function step(g) {
    if (g.ph === 'see') { g.t = 0; go(g, 'talk', G.cfg.talk); }
    else if (g.ph === 'talk') { g.t++; if (g.t < g.ord.length * 2) go(g, 'talk', G.cfg.talk); else if (court()) go(g, 'ask', T.ask); else go(g, 'vote', G.cfg.disc); }
    else if (g.ph === 'ask') go(g, 'vote', 40);
    else if (g.ph === 'vote' || g.ph === 're') tally(g);
    else if (g.ph === 'cnt') { if (g.top && g.top === g.liar) go(g, 'gue', T.gue); else return finish(g, 'l'); }
    else if (g.ph === 'gue') return finish(g, 'c');
    send(g);
  }
  function tally(g) {
    const n = {}; Object.values(g.votes).forEach(v => n[v] = (n[v] || 0) + 1); const c = cands(g).map(u => [u, n[u] || 0]).sort((a, b) => a[1] - b[1]), m = c.length ? c[c.length - 1][1] : 0, top = c.filter(x => x[1] === m && m).map(x => x[0]);
    if (top.length > 1 && !g.rv) { g.rv = 1; g.tie = top; g.votes = {}; go(g, 're', T.re); return; }
    g.cnt = c; g.top = top.length === 1 ? top[0] : ''; go(g, 'cnt', court() ? 2.5 + c.length * 1.5 + 3 : 5);
  }
  function finish(g, win) { g.ph = 'res'; g.win = win; g.none = !g.top; g.end = 0; const w = g.b[g.a], s = G.sc[g.i] = G.sc[g.i] || { c: 0, l: 0 }; s[win === 'c' ? 'c' : 'l']++; G.hist.push({ rnd: G.rnd, i: g.i, w: w.w, e: w.e, un: g.un, win }); send(g); pub(); }
  const gOf = u => G.gs.find(g => g.mem.includes(u)) || (court() ? G.gs[0] : null);

  function inbox(k, m) {
    db.set(R('in/' + k), null).catch(() => {}); if (!m || typeof m !== 'object') return; const u = m.u; if (!G.P[u] || G.out.includes(u)) return;
    const g = gOf(u); if (G.ph !== 'play' || !g || m.rnd !== G.rnd || G.left) return; const mine = g.mem.includes(u);
    if (m.a === 'ok' && g.ph === 'see' && mine) { if (!g.rd.includes(u)) g.rd.push(u); if (g.mem.every(x => g.rd.includes(x) || !on[x])) step(g); else send(g); }
    else if (m.a === 'said' && g.ph === 'talk' && m.t === g.t && g.ord[g.t % g.ord.length] === u) step(g);
    else if (m.a === 'vote' && (g.ph === 'vote' || g.ph === 're') && voters(g).includes(u) && m.v !== u && cands(g).includes(m.v)) { g.votes[u] = m.v; if (voters(g).every(x => g.votes[x])) g.end = Math.min(g.end, db.now() + 4000); send(g); }
    else if (m.a === 'guess' && g.ph === 'gue' && u === g.liar && m.v >= 0 && m.v < g.b.length) { g.gs = m.v | 0; finish(g, g.gs === g.a ? 'r' : 'c'); }
  }
  function tick() {
    if (!heard || G.left || G.ph !== 'play') return; const t = db.now();
    G.gs.forEach(g => { if (g.ph === 'res') return; if (t > g.end) return step(g); if (g.ph === 'talk' && !on[g.ord[g.t % g.ord.length]] && t - g.at > 4000) step(g); });
  }

  offs.push(db.on(R('pl'), v => {
    v = v || {}; let ch = false; for (const u of Object.keys(v)) { let m; try { m = JSON.parse(v[u]); } catch (e) { continue; } if (!m) continue;
      let n = cleanS(m.n, 8) || '이름 없음'; if (BADW.test(n)) n = '착한 말 친구'; const c = avParse(m.c).join('-'), no = cleanS(m.no, 3), sg = m.sg >= 0 && m.sg < 12 ? m.sg | 0 : -1, p = G.P[u];
      if (!p) { G.P[u] = { n, c, no, sg, g: G.cfg.pick === 'seat' ? sg : -1 }; ch = true; if (G.ph === 'play' && court()) tell(u, { rnd: G.rnd, role: 'j', a: G.gs[0].a }); }
      else if ((p.n !== n && !p.fix) || p.c !== c || p.no !== no || p.sg !== sg) { if (!p.fix) p.n = n; p.c = c; p.no = no; if (p.sg !== sg) { p.sg = sg; if (G.cfg.pick === 'seat') p.g = sg; } ch = true; } }
    if (ch) roster(); }));
  offs.push(db.on(R('on'), v => { on = v || {}; heard = true; roster(); }));
  offs.push(db.kids(R('in'), inbox));
  const timer = setInterval(tick, 200); if (!saved) db.set(R('at'), db.now()).catch(() => {}); else G.gs.forEach(send); pub();

  return {
    G, online, alive, need, voters, tot, isOn: u => !!on[u], groupAll, candidates, round, view, court,
    want(x) { want = x; },   // 체험판에서만: 내 역할 고르기
    reroll() { G.next = []; candidates(); },
    addCand(u) { if (!G.next.includes(u)) { G.next = [u, ...G.next.slice(0, -1)]; emit(); } },
    busy: () => G.gs.filter(g => g.ph !== 'res').length,
    skip(i) { const g = G.gs.find(x => x.i === i); if (g && g.ph !== 'res' && !G.left) step(g); },
    pause() { const t = db.now(); if (G.left) { G.gs.forEach(g => { if (g.left) { g.end = t + g.left; g.at = t; g.left = 0; } }); G.left = 0; } else { G.gs.forEach(g => { if (g.ph !== 'res') g.left = Math.max(1, g.end - t); }); G.left = 1; } G.gs.forEach(send); pub(); },
    move(u, i) { G.P[u].g = i; roster(true); },
    kick(u) { if (!G.out.includes(u)) G.out.push(u); tell(u, { out: 1 }); roster(true); },
    rename(u) { G.P[u].n = '학생 ' + (G.P[u].no || '?'); G.P[u].fix = 1; roster(true); },
    // 라이어를 놓친 용어가 위로
    missed() { const m = {}; G.hist.forEach(h => { const x = m[h.un + h.w] = m[h.un + h.w] || { w: h.w, e: h.e, un: h.un, n: 0, l: 0 }; x.n++; if (h.win === 'l') x.l++; }); return Object.values(m).sort((a, b) => b.l / b.n - a.l / a.n || b.l - a.l); },
    end() { G.ph = 'end'; G.left = 0; pub(); },
    again(c) { G.cfg = c || G.cfg; Object.assign(G, { ph: 'lobby', rnd: G.rnd + 1, gs: [], hist: [], sc: [], left: 0, next: [] }); alive().forEach(u => { G.P[u].g = G.cfg.pick === 'seat' ? G.P[u].sg : -1; tell(u, {}); }); db.set(R('draw/g'), null).catch(() => {}); roster(true); pub(); },
    stop() { clearInterval(timer); clearTimeout(rT); offs.forEach(f => f()); }
  };
}
