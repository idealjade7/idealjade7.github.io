// 학생 화면
function Student(root, db, code, me, opt = {}) {
  const R = p => code + '/' + p; let S = null, g = null, my = null, ros = {}, key = '', gi = -2, gOff = null, offs = [], vote = '', gsel = -1, hold = false, last = '', tk = -1; root.className = 'full';
  const put = () => db.set(R('pl/' + me.uid), JSON.stringify({ n: me.n, c: me.c, no: me.no || '', sg: me.sg ?? -1 })).catch(() => {});
  const send = m => db.push(R('in'), { u: me.uid, rnd: S.rnd, ...m });
  const P = u => ros[u] || { n: '…', c: '' }, court = () => S.mode === 'court', isMem = () => g && g.mem.includes(me.uid);
  function secret() {
    const ok = my && my.rnd === S.rnd; if (!ok) return '<b>…</b><small>역할을 받는 중이에요</small>';
    if (my.role === 'l') return '<b>당신은 라이어!</b><small>용어판에서 무엇인지 알아내세요</small>'; return `<b>${esc(g.b[my.a])}</b><small>${my.role === 'j' ? '이 용어를 모르는 후보를 찾으세요' : '이번 용어예요'}</small>`;
  }
  const SEC = '<button class="sec" id="se"></button>';
  function bindSec() {
    const b = $('#se', root); if (!b) return; const draw = () => { b.innerHTML = `<span>${hold ? secret() : '꾹 누르고 있으면 내 역할이 보여요<small>옆 친구에게 보이지 않게 확인하세요</small>'}</span>`; }; const dn = e => { e.preventDefault(); hold = true; draw(); }, up = () => { if (hold) { hold = false; draw(); const o = $('#okb', root); if (o) o.disabled = false; } };
    b.onpointerdown = e => { try { b.setPointerCapture(e.pointerId); } catch (x) {} dn(e); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = b.onblur = up; b.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) dn(e); }; b.onkeyup = up; b.oncontextmenu = e => e.preventDefault(); hold = false; draw();
  }
  const order = () => `<div class="od">${g.ord.map((u, i) => `<div class="${g.ph === 'talk' ? (i === g.t % g.ord.length ? 'now' : i < g.t % g.ord.length ? 'ago' : '') : ''}">${face(P(u).c)}${esc(P(u).n)}${u === me.uid ? ' (나)' : ''}</div>`).join('')}</div>`;
  const head = (t, s) => `<header class="hd"><div><h1>${t}</h1><p>${s}</p></div><div class="ck" data-t></div></header>`;
  const mid = (h, p, a = '') => { root.innerHTML = `<div class="full mid"><div>${a}</div><h2>${h}</h2><p>${p}</p></div>`; };
  function waiting() {
    const seat = S.seat && !court(); mid(S.ph === 'lobby' ? '들어왔어요!' : '다음 판을 기다려요', S.ph === 'lobby' ? (seat ? '앉은 조를 고르고 선생님이 시작할 때까지 기다려요.' : '선생님이 시작할 때까지 기다려요.') : '다음 판부터 함께해요.', face(me.c));
    const d = $('.mid', root); if (seat) { d.insertAdjacentHTML('beforeend', `<div class="seg" style="justify-content:center;color:var(--ink)">${[...Array(S.gn)].map((_, i) => `<button data-g="${i}" aria-pressed="${me.sg === i}">${GN(i)}</button>`).join('')}</div>`); $('.seg', d).onclick = e => { const b = e.target.closest('button'); if (b) { me.sg = +b.dataset.g; put(); waiting(); } }; }
    if (S.ph === 'lobby' && opt.look) { d.insertAdjacentHTML('beforeend', '<button class="btn" id="lk">캐릭터 바꾸기</button>'); $('#lk', d).onclick = () => opt.look(me, v => { Object.assign(me, v); put(); key = ''; render(); }); }
  }
  function render() {
    if (!S) return; if (my && my.out) { mid('방에서 나왔어요', '선생님께 말씀드려 주세요.'); return stop(); }
    if (S.ph === 'end') { if (key !== 'end') { key = 'end'; root.innerHTML = `<div class="full stu" style="grid-template-rows:auto auto 1fr"><header class="hd"><div><h1>오늘의 결과</h1><p>${esc(clsName(S.cls))}</p></div></header><div class="card bigs"><div><b>${S.tot[0]}</b>시민 승</div><div><b>${S.tot[1]}</b>라이어 승</div></div><div class="card end" style="display:block"><h2>오늘 나온 용어</h2><ul>${(S.words || []).map(w => `<li><b>${esc(w.w)}</b><p>${esc(w.e)}</p></li>`).join('')}</ul></div></div>`; } return; }
    const ing = S.ph === 'play' && g && g.rnd === S.rnd && (court() || isMem()); if (!ing) { const k = 'w' + S.ph + S.seat + me.sg; if (k !== key) { key = k; waiting(); } return; }
    const k = [g.rnd, g.ph, g.ph === 'talk' ? g.t : '', S.left].join('_'); if (k !== key) { if (!key.startsWith(g.rnd + '_' + g.ph)) { vote = ''; gsel = -1; } key = k; screen(); } live();
  }
  function screen() {
    const nm = court() ? '라이어 후보 청문회' : GN(g.i), ut = esc(g.un), M = isMem(), ph = g.ph; let h = '';
    const wrap = (hd, body, ft) => { root.innerHTML = `<div class="full stu">${hd}${body}<div class="ft">${ft}</div></div>`; bindSec(); };
    if (S.left) return mid('잠깐 멈춤', '선생님을 봐 주세요.');
    if (ph === 'see') wrap(head(M ? '내 역할을 확인하세요' : '배심원이에요', `${nm} · ${ut}`), order() + tiles(g.b), SEC + (M ? '<button class="btn p big" id="okb" disabled>확인했어요</button>' : ''));
    else if (ph === 'talk') { const u = g.ord[g.t % g.ord.length], mine = u === me.uid, r = Math.floor(g.t / g.ord.length) + 1; if (mine) Sfx.play('turn'); if (mine && navigator.vibrate) try { navigator.vibrate(120); } catch (e) {}
      wrap(head(mine ? '내 차례! 한 문장으로 설명해요' : `${esc(P(u).n)} 차례`, `${nm} · ${r}바퀴째 · 용어를 그대로 말하면 안 돼요`), order() + tiles(g.b), `<div id="sy"></div>${SEC}${mine ? '<button class="btn p big" id="sd">말했어요</button>' : ''}`); }
    else if (ph === 'ask') wrap(head(M ? '질문에 답하세요' : '후보에게 질문하세요', '용어가 무엇인지 바로 묻는 질문은 안 돼요'), order() + tiles(g.b), SEC);
    else if (ph === 'vote' || ph === 're') { const can = !court() || !M; wrap(head(!can ? '배심원이 투표하고 있어요' : ph === 're' ? '표가 같아요! 다시 투표해요' : court() ? '라이어는 누구일까요?' : '의논하고 라이어를 골라요', `${nm} · <span id="vn"></span>`), can ? `<div class="vt">${g.cd.map(u => `<button data-u="${esc(u)}" aria-pressed="${vote === u}" ${u === me.uid ? 'disabled' : ''}>${face(P(u).c)}${esc(P(u).n)}${u === me.uid ? ' (나)' : ''}</button>`).join('')}</div>` + tiles(g.b) : order() + tiles(g.b), SEC); const v = $('.vt', root); if (v) v.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; vote = b.dataset.u; $$('button', v).forEach(x => x.setAttribute('aria-pressed', x === b)); send({ a: 'vote', v: vote }); }; $('.stu', root).style.gridTemplateRows = can ? 'auto auto 1fr auto' : ''; }
    else if (ph === 'cnt') { const top = g.cnt[g.cnt.length - 1]; if (court()) mid('투표 결과를 공개해요', '교실 화면을 봐 주세요.'); else { const tie = g.cnt.filter(x => x[1] === top[1]).length > 1 || !top[1]; mid(tie ? '의견이 갈렸어요' : `지목된 사람은 ${esc(P(top[0]).n)}`, tie ? '과연 라이어는…' : '정말 라이어일까요?', tie ? '' : face(P(top[0]).c)); } Sfx.play('drum'); }
    else if (ph === 'gue') { const L = my && my.role === 'l' && my.rnd === S.rnd; if (L) { wrap(head('들켰어요! 용어를 맞히면 역전승', '용어판에서 이번 용어를 골라요'), '<span></span>' + tiles(g.b, { tap: 1 }), '<button class="btn p big" id="gb" disabled>이 용어로 결정</button>'); $('.tb', root).onclick = e => { const b = e.target.closest('button'); if (!b) return; gsel = +b.dataset.b; $$('.tl', root).forEach(x => x.setAttribute('aria-pressed', x === b)); $('#gb', root).disabled = false; }; $('#gb', root).onclick = () => { send({ a: 'guess', v: gsel }); $('#gb', root).disabled = true; }; } else { Sfx.play('turn'); wrap(head(`${esc(P(g.top).n)}, 라이어 맞습니다!`, '용어를 맞히면 라이어의 역전승이에요. 정답을 말하면 안 돼요!'), order() + tiles(g.b), SEC); } }
    else if (ph === 'res') { root.innerHTML = `<div class="full stu rs">${head(WIN[g.res.win], `${nm} · ${ut}`)}${resCard(g, P)}${tiles(g.b, { on: g.res.a })}</div>`; stamp(root, g.res.win); Sfx.play(g.res.win); }
    const o = $('#okb', root); if (o) o.onclick = () => { send({ a: 'ok' }); o.disabled = true; o.textContent = '친구들을 기다려요'; }; const s = $('#sd', root); if (s) s.onclick = () => { send({ a: 'said', t: g.t }); s.disabled = true; };
  }
  function live() { const v = $('#vn', root); if (v) v.textContent = `${g.vn} / ${g.vt}명 투표함`; }
  const iv = setInterval(() => { if (!g || !S || S.ph !== 'play') return; const s = secs(g, db.now()); $$('[data-t]', root).forEach(e => { e.textContent = g.ph === 'res' ? '' : s; e.classList.toggle('hot', s <= 5); }); if (g.ph === 'talk' && s <= 3 && s > 0 && s !== tk && !S.left && g.ord[g.t % g.ord.length] === me.uid) Sfx.play('tick'); tk = s; }, 200);
  function sub() { const n = S && S.mode === 'court' ? 0 : ros[me.uid] ? ros[me.uid].g : -1; if (n === gi) return; gi = n; if (gOff) gOff(); g = null; gOff = n < 0 ? null : db.on(R('draw/g/g' + n), v => { g = J(v); render(); }); }
  put(); const bye = db.here(R('on/' + me.uid));
  offs.push(db.on(R('pub'), v => { if (!v) { if (S) { mid('게임이 끝났어요', '수고했어요!'); stop(); opt.gone && opt.gone(); } return; } S = J(v); sub(); render(); }), db.on(R('roster'), v => { ros = {}; (J(v) || []).forEach(([u, n, c, o, gg]) => ros[u] = { n, c, on: o, g: gg }); if (S) sub(); const k = key + Object.keys(ros).length; if (k !== last) { last = k; if (!key.startsWith('w')) key = ''; } render(); }), db.on(R('me/' + me.uid), v => { my = J(v); render(); }));
  if (db.local) offs.push(db.on(R('feed/say'), v => { const e = $('#sy', root); if (e && v) { const m = g && v['g' + g.i]; if (m && m.k === g.i + '_' + g.t) e.innerHTML = `<div class="say">${esc(P(m.u).n)}: “${esc(m.t)}”</div>`; } }));
  let dead = 0; function stop() { if (dead) return; dead = 1; clearInterval(iv); offs.forEach(f => f()); gOff && gOff(); bye(); }
  return { stop };
}
function resCard(g, P) {
  const r = g.res, L = P(r.liar), T = r.top ? P(r.top) : null; const t = r.win === 'c' ? `${wa(L.n)} 라이어였어요. ${r.gs >= 0 ? `「${esc(g.b[r.gs])}」을 골라 틀렸어요.` : '용어를 고르지 못했어요.'}` : r.win === 'r' ? `들켰지만 용어를 알아냈어요. ${wa(L.n)} 라이어!` : T ? `${un(T.n)} 시민이었어요. 진짜 라이어는 ${esc(L.n)}!` : `표가 모이지 않았어요. 라이어는 ${esc(L.n)}!`;
  return `<div class="card who">${masked(L.c)}<div><h2>${t}</h2><div class="wd">${esc(g.b[r.a])}</div><p style="font-size:18px;font-weight:500">${esc(r.e)}</p></div></div>`;
}
