// 학생 화면
function Student(root, db, code, me, opt = {}) {
  const R = p => code + '/' + p, u = me.uid; let S = null, M = {}, ros = [], board = null, pen = null, key = '', offs = [], inkOff = null, feedOff = null, rid = '', inks = {}, dead = false, nearT = 0, early = null, lockEnd = 0, lateT = 0, rxT = 0, fxT = 0, pz = null, yOff = [], snapT = 0;
  const F = opt.free, cap = () => F && F.api;   // 자유 모드와 방장 도구
  const P = x => ros.find(r => r.u === x) || { n: '…', c: '', k: 0, s: 0 };
  const send = m => db.push(R('in'), { u, rid: S.rid, ...m });
  const publish = () => db.set(R('pl/' + u), JSON.stringify({ n: me.n, c: me.c, no: me.no, tt: me.tt || 0 })).catch(() => {});
  let bye = () => {}; const over = () => { if (!F) return; F.close(); const b = document.createElement('button'); b.className = 'btn p big'; b.textContent = '처음으로'; b.onclick = () => home(); $('.mid', root).append(b); };
  const stamp = (h, s = '') => { const e = document.createElement('div'); e.className = 'stamp'; e.innerHTML = `<b>${h}${s ? `<small>${s}</small>` : ''}</b>`; root.append(e); setTimeout(() => e.remove(), 1700); };
  root.className = 'game';

  const tint = () => { const live = ['pick', 'draw', 'show'].includes(S.ph), fo = S.fo || [0, 1, 0]; Scene.set(live && S.mul === 3 ? 'night' : live && S.mul === 2 ? 'dusk' : ['lobby', 'yard'].includes(S.ph) ? 'day hi' : 'day', fo[0], fo[1], fo[2]); root.classList.toggle('gold', S.mul === 2 && S.ph !== 'end' && S.ph !== 'vote' && S.ph !== 'lobby'); root.classList.toggle('last', S.mul === 3 && ['pick', 'draw', 'show'].includes(S.ph)); };
  const mulTxt = () => S.mul === 3 ? '마지막 문제 3배!' : S.mul === 2 ? '황금 문제 2배!' : '';
  const team = t => S.team ? `<span class="tm" style="--cc:${TEAMS[t || 0][1]}">${TEAMS[t || 0][0]}</span>` : '';
  const curHint = () => early && early.rid === S.rid && early.lv > S.lv ? early.hint : S.hint;
  const tiles = () => S.hint ? curHint().map(c => c === ' ' ? '<b></b>' : `<i class="${c === '○' ? 'o' : isH(c) ? 'f' : 'c'}">${esc(c)}</i>`).join('') : '';
  function ink(id) {
    if (inkOff) inkOff(); board = Board($('canvas', root)); rid = id; const b = board; inks[id] = b.M;
    inkOff = db.kids(R('draw/' + id), (k, v) => b.add(k, v), k => b.rem(k));
  }
  function render() {
    if (dead || !S) return; tint(); const mine = S.dr === u;
    if (M.out) { root.innerHTML = `<div class="mid"><h1>방에서 나왔어요</h1>${F ? '<p>방장이 내보냈어요.</p>' : '<p>선생님께 말씀드려 주세요.</p>'}</div>`; stop(); bye(); return over(); }
    const k = S.ph + (S.ph === 'draw' ? S.rid + mine : S.ph === 'pick' ? S.rid + mine + !!M.pick : S.ph === 'show' ? S.rid : F ? '|' + !!cap() : '');
    if (k !== key) {
      key = k; if (pen) { pen.off(); pen = null; } if (S.ph !== 'draw' && S.ph !== 'show' && inkOff) { inkOff(); inkOff = null; }
      yardOff(); ({ lobby, pick, draw, show, vote, end, yard: lobby })[S.ph](mine);
    } else if (S.ph === 'draw') { const t = $('.tiles', root); if (t) t.innerHTML = tiles(); } else if (S.ph === 'vote') { const c = $('#vc', root); if (c) c.textContent = S.voted + '명 투표함'; }
    if (pz) { folks(); if (S.snap && S.snap !== snapT && S.snap > db.now()) { snapT = S.snap; countdown(root, S.snap, db, () => pz && album(pz.shot(), [clsName(S.cls), S.fo && S.fo[2] ? '숲 완성 기념' : '캐치 사이언스', today()].filter(Boolean).join(' · '))); } }
    if (S.ph === 'draw') extra(); const f = $('.fom', root); if (f) f.innerHTML = forest(S.fo);
  }
  function lobby() {
    const Y = S.ph === 'yard'; let seq = Date.now() % 100000, last = 0, mv = 0, em = 0; const act = i => { if (Date.now() - em < 250) return; em = Date.now(); put(...here(), i); };
    root.innerHTML = `<div class="yh"><b>${Y ? '기념사진을 찍어요!' : '땅을 누르면 걸어가요'}</b><span id="mt"></span><button class="btn" id="re">캐릭터 바꾸기</button></div>${F ? `<div class="fbar"><button class="rm" id="fq0">방 번호 <b>${db.local ? '체험판' : code}</b></button><span id="fw"></span>${cap() ? '<button class="btn" id="fs1">단어·문제 수</button><button class="btn" id="fp">단체 사진</button>' : ''}<button class="btn" data-menu>메뉴</button>${cap() ? '<button class="btn p" id="fgo">시작하기</button>' : ''}</div>` : ''}<div id="gr"></div><div class="yc"><div class="em">${EMO.map((x, i) => `<button data-e="${i + 1}"><kbd>${i + 1}</kbd>${x[0]}</button>`).join('')}<button class="cam" id="sf"><kbd>5</kbd>셀카</button></div><div class="qk">${QUICK.map(x => `<button data-q>${x}</button>`).join('')}</div><form class="ans"><input type="text" id="ct" maxlength="20" placeholder="친구들에게 한마디" autocomplete="off" spellcheck="false" enterkeyhint="send" aria-label="대화"><button class="btn b">말하기</button></form></div>`;
    const put = (x, y, e = 0) => db.set(R('draw/yard/' + u), [x, y, e, ++seq].join(',')).catch(() => {}), here = () => pz.where(u).map(Math.round);
    const chat = t => { t = t.trim(); if (!t) return; if (!S.chat) return toast('지금은 선생님이 대화를 잠갔어요.'); if (Date.now() - last < 1000) return; last = Date.now(); db.push(R('in'), { u, rid: '', a: 'chat', t: t.slice(0, 20) }); return true; };
    pz = Plaza($('#gr', root), { me: u, walk(x, y) { if (Date.now() - mv < 180) return; mv = Date.now(); put(x, y); } }); folks();
    yOff = [db.on(R('draw/yard'), v => pz && pz.move(v)), db.kids(R('feed/yard'), (k, m) => pz && pz.say(m.u, m.t))];
    // 숫자 1~4는 몸짓, 5는 셀카. 방향키나 WASD로 걷기. 두 개를 함께 누르면 대각선으로 걸어요
    const held = new Set(), WAY = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] }; let kt = 0;
    const step = () => { if (!pz || root.hidden) held.clear(); let dx = 0, dy = 0; held.forEach(k => { dx += WAY[k][0]; dy += WAY[k][1]; }); dx = Math.sign(dx); dy = Math.sign(dy); if (!held.size) { clearInterval(kt); kt = 0; return; } if (!dx && !dy) return; mv = Date.now(); const r = $('#gr', root).getBoundingClientRect(), d = Math.max(150, r.width * .26) * .32 / Math.hypot(dx, dy), [x, y] = pz.where(u); put(+Math.max(3, Math.min(97, x + dx * d / r.width * 100)).toFixed(1), +Math.max(0, Math.min(100, y + dy * d / (r.height * .6) * 100)).toFixed(1)); };
    const down = e => { const n = /^(Digit|Numpad)[1-5]$/.test(e.code) && +e.code.slice(-1); if (n && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !root.hidden && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !$('.alb,.modal')) return n === 5 ? $('#sf', root).click() : act(n); if (!WAY[e.code] || e.ctrlKey || e.metaKey || e.altKey || root.hidden) return; const f = document.activeElement; if (/INPUT|TEXTAREA/.test(f.tagName) && (f.value || e.code[0] === 'K')) return; e.preventDefault(); if (held.has(e.code)) return; held.add(e.code); clearInterval(kt); kt = setInterval(step, 190); setTimeout(step, 35); }, rel = e => held.delete(e.code), none = () => held.clear();
    addEventListener('keydown', down); addEventListener('keyup', rel); addEventListener('blur', none); yOff.push(() => { removeEventListener('keydown', down); removeEventListener('keyup', rel); removeEventListener('blur', none); clearInterval(kt); held.clear(); });
    $('.em', root).onclick = e => { const b = e.target.closest('[data-e]'); if (b) act(+b.dataset.e); }; $('.qk', root).onclick = e => { const b = e.target.closest('[data-q]'); if (b) chat(b.textContent); };
    $('form', root).onsubmit = e => { e.preventDefault(); const i = $('#ct', root); if (chat(i.value)) i.value = ''; }; $('#sf', root).onclick = () => album(pz.shot(), `${P(u).n}의 셀카 · ${today()}`, u);
    if (F) { const c = (i, f) => { const b = $('#' + i, root); if (b) b.onclick = f; }; c('fq0', F.qr); c('fs1', F.setup); c('fp', () => cap() && cap().snap()); c('fgo', () => { audio(); cap() && cap().go(); }); }
    $('#re', root).onclick = () => opt.look && opt.look(me, S.cls, v => { Object.assign(me, v); publish(); key = ''; render(); });
  }
  function folks() { if (!pz) return; pz.list(ros.filter(r => r.on).map(r => ({ ...r, team: S.team }))); $('#mt', root).innerHTML = team(P(u).t); const w = $('#fw', root), g = $('#fgo', root), n = ros.filter(r => r.on).length; if (g) g.disabled = n < 2; if (w) w.textContent = n < 2 ? '친구를 기다리고 있어요' : cap() ? `${n}명 모였어요` : `${n}명 · 방장 ${P(S.cap).n}`; }
  function yardOff() { if (!pz) return; yOff.forEach(f => f()); yOff = []; pz.stop(); pz = null; }
  function pick(mine) {
    if (mine && M.pick && M.rid === S.rid) {
      const nm = ['', '쉬움', '보통', '어려움'];
      root.innerHTML = `<div class="mid">${mulTxt() ? `<div class="mulb">${mulTxt()}</div>` : ''}<h1>내가 그릴 차례예요!</h1><p>하나를 골라 주세요. <b data-t></b>초 남았어요.</p><div class="picks">${M.pick.map((x, i) => `<button data-i="${i}"><b>${esc(x.w)}<small>${nm[x.lv] || ''}</small></b><span>${esc(x.e)}</span></button>`).join('')}</div>${M.pass ? '<button class="btn" id="ps">패스 (한 번만 쓸 수 있어요)</button>' : ''}</div>`;
      $$('[data-i]', root).forEach(b => b.onclick = () => { $$('button', root).forEach(x => x.disabled = true); send({ a: 'pick', v: +b.dataset.i }); }); const p = $('#ps', root); if (p) p.onclick = () => { $$('button', root).forEach(x => x.disabled = true); send({ a: 'pass' }); };
      if (navigator.vibrate) try { navigator.vibrate(200); } catch (e) {}
    } else root.innerHTML = `<div class="mid">${mulTxt() ? `<div class="mulb">${mulTxt()}</div>` : ''}<div class="av">${avatar(P(S.dr).c, { nobg: 1 })}</div><h1>${mine ? '잠깐만요!' : esc(P(S.dr).n) + '의 차례'}</h1><p>${mine ? '제시어를 가져오고 있어요.' : '무엇을 그릴지 고르고 있어요.'}</p></div>`;
  }
  function draw(mine) {
    root.innerHTML = `<div class="play${mine ? ' me' : ''}"><div class="stop"><div class="rd">${S.r}/${S.R}${F ? '<button class="mini" data-menu>메뉴</button>' : ''}</div>${mine ? `<div class="word">${esc(M.word || '')}<small>${esc(M.e || '')}</small></div>` : `<div class="tiles">${tiles()}</div>`}<div class="clock" data-t></div></div><div class="bar"><i></i></div><div class="fom sm"></div>
      <div class="sbody${mine ? ' draw' : ''}"><div class="cvb"><canvas aria-label="그림판"></canvas><div class="over" id="pz" hidden><div><h2>잠깐 멈춤</h2></div></div></div>${mine ? `<div class="near" style="background:#fff">글자, 숫자 쓰기 금지! 지금 누가 맞히면 나도 <b id="sc"></b>점</div>${F ? '<div class="dfd" id="df" aria-live="polite"></div>' : ''}<div class="tools" id="tl"></div>` :
        `<div class="chat"><div class="ptb">지금 맞히면 <b id="sc"></b>점<span id="ch" hidden>추격 찬스! 힌트를 먼저 봐요</span></div><div class="feed" id="fd" aria-live="polite"></div><div class="near" id="nr" hidden></div><div class="rx">${S.items ? '<button type="button" class="itb" id="it"></button>' : ''}${RX.map((x, i) => `<button type="button" data-x="${i}" aria-label="${RXN[i]}">${x}</button>`).join('')}</div><form class="ans"><input type="text" id="an" maxlength="20" placeholder="정답을 써 보세요" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="정답"><button class="btn p">보내기</button></form></div>`}</div></div>`;
    ink(S.rid); if (feedOff) { feedOff(); feedOff = null; }
    const fly = m => { if (db.now() - (m.at || 0) > 4000) return; const c = $('.cvb', root); if (!c || !RX[m.t] || $$('.fly', c).length > 16) return; const e = document.createElement('div'); e.className = 'fly'; e.style.left = 6 + Math.random() * 82 + '%'; e.innerHTML = RX[m.t] + avatar(P(m.u).c, { nobg: 1 }); c.append(e); setTimeout(() => e.remove(), 2400); };
    if (mine) {
      if (F) { const f = $('#df', root); feedOff = db.kids(R('feed/' + S.rid), (k, m) => { if (m.k === 'rx') return fly(m); f.prepend(feedRow(m, P(m.u))); while (f.children.length > 8) f.lastChild.remove(); }); }
      const id = S.rid; pen = Pen(board, s => db.push(R('draw/' + id), s), (k, v) => db.set(R(`draw/${id}/${k}`), v)); const W = [4, 9, 20], t = $('#tl', root), p = pen;
      t.innerHTML = `<div class="tg">${PENS.map((c, i) => `<button data-c="${c}" style="background:${c}" aria-label="색 ${i + 1}"></button>`).join('')}</div><div class="tg">${TI.map(([k, n, v]) => `<button data-k="${k}" aria-label="${n}" title="${n}">${v}</button>`).join('')}</div><div class="tg">${W.map((w, i) => `<button data-w="${w}" aria-label="굵기 ${i + 1}"><i style="width:${6 + i * 8}px;height:${6 + i * 8}px"></i></button>`).join('')}<button class="w" id="ud">되돌리기</button><button class="w" id="cl">모두 지우기</button></div>`;
      let col = PENS[0], wd = 9, tk = ''; const upd = () => { const er = tk === 'e'; p.k = er ? '' : tk; p.c = er ? '#ffffff' : col; p.w = er ? 52 : wd; $$('[data-c]', t).forEach(b => b.setAttribute('aria-pressed', !er && tk !== 'm' && b.dataset.c === col)); $$('[data-w]', t).forEach(b => b.setAttribute('aria-pressed', !er && tk !== 'b' && tk !== 'm' && +b.dataset.w === wd)); $$('[data-k]', t).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === tk)); }; upd();
      t.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.c) { col = b.dataset.c; if (tk === 'e' || tk === 'm') tk = ''; } else if (b.dataset.w) { wd = +b.dataset.w; if ('ebm'.includes(tk)) tk = ''; } else if ('k' in b.dataset) tk = b.dataset.k; else if (b.id === 'ud') p.undo(); else if (b.id === 'cl') db.set(R('draw/' + id), null); upd(); };
    } else {
      const f = $('#fd', root); new ResizeObserver(() => f.scrollTop = 1e6).observe(f); feedOff = db.kids(R('feed/' + S.rid), (k, m) => { if (m.k === 'rx') return fly(m); f.append(feedRow(m, P(m.u))); while (f.children.length > 40) f.firstChild.remove(); f.scrollTop = 1e6; });
      $('.rx', root).onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'it') { if (P(u).it && S.ph === 'draw') { send({ a: 'item' }); b.disabled = true; setTimeout(() => b.disabled = false, 900); } return; } if (Date.now() < rxT) return; rxT = Date.now() + 800; send({ a: 'rx', v: +b.dataset.x }); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); };
      let last = 0; $('form', root).onsubmit = e => { e.preventDefault(); const i = $('#an', root), v = i.value.trim(); if (!v || Date.now() - last < 400 || Date.now() < lockEnd) return; last = Date.now(); lockEnd = last + 2000; clock(); send({ a: 'say', t: v.slice(0, 20) }); i.value = ''; i.focus(); };
    }
    extra();
  }
  function extra() {
    const z = $('#pz', root); if (z) z.hidden = !S.left; const c = $('#sc', root); if (c) c.textContent = S.pt; const h = $('#ch', root); if (h) h.hidden = curHint() === S.hint || P(u).k > 0; const q = $('#it', root); if (q) { const i = P(u).it; if (q._i !== i) { q._i = i; q.innerHTML = i ? `${ITI[i]}<b>${ITEMS[i][0]}</b>` : '<small>아이템 없음</small>'; q.classList.toggle('has', !!i); q.title = i ? ITEMS[i][1] : ''; if (i && S.r) toast(`아이템 「${ITEMS[i][0]}」: ${ITEMS[i][1]}`); } }
  }
  function show(mine) {
    if (!$('canvas', root) || rid !== S.rid) { root.innerHTML = `<div class="play"><div class="stop"><div class="rd">${S.r}/${S.R}${F ? '<button class="mini" data-menu>메뉴</button>' : ''}</div><div></div><div class="clock" data-t></div></div><div class="sbody"><div class="cvb"><canvas></canvas></div></div></div>`; ink(S.rid); }
    const d = P(S.dr), H = S.ans.hit, hit = !!H && H.u === u, o = document.createElement('div'); o.className = 'anc';
    o.innerHTML = `<h2>${esc(S.ans.w)}</h2><p>${esc(S.ans.e)}</p><p><b>${!H ? '아무도 맞히지 못했어요' : mine ? `${iga(P(H.u).n)} 내 그림을 알아봤어요! 나도 +${H.pt}점` : hit ? `+${H.pt + H.bonus}점!` : `${iga(P(H.u).n)} ${H.sec}초 만에 맞혔어요`}</b></p>${S.ans.nx ? `<p>다음 차례: <b>${S.ans.nx === u ? '나!' : esc(P(S.ans.nx).n)}</b></p>` : ''}`;
    $$('.tools,.near,.ans,.ptb', root).forEach(x => x.hidden = true); $$('.anc', root).forEach(x => x.remove()); const ct = $('.chat', root); ct ? ct.prepend(o) : $('.sbody', root).append(o); const t = $('.tiles', root); if (t) t.innerHTML = [...S.ans.w].map(c => c === ' ' ? '<b></b>' : `<i class="f">${esc(c)}</i>`).join('');
    if (H && S.end - db.now() > 4000) cutscene(root, H, P(H.u), { me: hit, mul: S.mul, w: S.ans.w, team: S.team }); if (S.ans.grow && S.end - db.now() > 5000) setTimeout(() => { if (S.ph === 'show') festival(root, ros.filter(r => r.on).map(r => r.c), S.items); }, 2500);
  }
  async function gallery(box, list, after) {
    for (const g of list) { const cv = $(`[data-r="${g.rid}"] canvas`, box); if (!cv) continue; let m = inks[g.rid]; if (!m || !m.size) { const v = await db.get(R('draw/' + g.rid)).catch(() => null); m = new Map(Object.entries(v || {})); inks[g.rid] = m; } paint(cv, ordered(m)); } after && after();
  }
  function vote() {
    root.innerHTML = `<div class="fin"><h1>오늘의 명화 뽑기</h1><p>가장 마음에 드는 그림을 눌러 주세요. <b id="vc">${S.voted}명 투표함</b></p>${cap() ? '<p><button class="btn p" id="fn">결과 보기</button></p>' : ''}<div class="gal">${S.gal.map(g => `<button data-r="${esc(g.rid)}" ${g.u === u ? 'disabled' : ''}><canvas></canvas><b>${esc(g.w)}</b><span>${g.u === u ? '내 그림' : esc(P(g.u).n)}</span></button>`).join('')}</div></div>`;
    const fn = $('#fn', root); if (fn) fn.onclick = () => cap() && cap().next();
    $$('.gal button', root).forEach(b => b.onclick = () => { $$('.gal button', root).forEach(x => x.setAttribute('aria-pressed', x === b)); send({ a: 'vote', v: b.dataset.r }); toast('투표했어요. 바꾸고 싶으면 다른 그림을 눌러요.'); }); gallery(root, S.gal);
  }
  function end() {
    $('#toast').hidden = true;
    const l = rankOf(ros), ts = S.team ? teamSum(ros, S.team).sort((a, b) => b.s - a.s) : null, tw = ts && ts.findIndex(t => t.i === P(u).t), i = l.findIndex(r => r.u === u), my = l[i] || { k: 0, s: 0, n: me.n, c: me.c }, w = S.win, news = recAdd(recKey(S.cls, me.no), S, u, my);
    root.innerHTML = `<div class="fin"><h1>${i + 1}등!</h1><p>${my.s}점을 받고 ${my.k}개를 맞혔어요.</p>${F ? `<div class="acts" style="justify-content:center;margin-bottom:14px">${cap() ? '<button class="btn p" id="fa">한 판 더</button>' : '<span class="wt">방장이 한 판 더를 누르면 이어서 해요</span>'}<button class="btn" data-menu>메뉴</button></div>` : ''}${ts ? teamBar(ts) : ''}${S.fo && S.fo[2] ? '<div style="text-align:center;margin-bottom:14px"><div class="mulb">우리 반이 숲을 완성했어요!</div></div>' : ''}${S.fo ? '<div style="text-align:center;margin-bottom:14px"><button class="btn" data-fv>우리 반 숲 보기</button></div>' : ''}${newsCard(news)}<div class="end"><div>${podium(l)}${w ? `<div class="card best" data-r="${esc(w.rid)}" style="margin-top:16px"><h2>오늘의 명화</h2><canvas></canvas><p>${esc(P(w.u).n)}의 「${esc(w.w)}」 (${w.n}표)</p></div>` : ''}</div><div class="card"><h2>오늘 나온 ${F ? '단어' : '용어'}</h2><ul class="rv">${S.words.map(x => `<li><b>${esc(x.w)}</b><p>${esc(x.e)}</p></li>`).join('')}</ul></div></div></div>`;
    const fa = $('#fa', root); if (fa) fa.onclick = () => F.again(null); if (w) gallery(root, [w]); if (ts && tw === 0 && ts[0].s > ts[1].s) stamp('성공!', ts[0].name + ' 승리!'); else if (i < 3 && i >= 0) stamp('성공!', `${i + 1}등을 했어요`);
  }
  function clock() {
    if (!S) return; const l = S.left || S.end - db.now(), s = Math.max(0, Math.ceil(l / 1000)); $$('[data-t]', root).forEach(e => { e.textContent = s; if (e.classList.contains('clock')) e.classList.toggle('hot', S.ph === 'draw' && s <= 10 && !S.left); });
    const b = $('.bar i', root); if (b) b.style.width = S.ph === 'draw' ? Math.max(0, Math.min(100, l / S.sec / 10)) + '%' : '0'; const sb = $('#an', root) && $('.ans .btn', root); if (sb) { const w = Math.ceil((lockEnd - Date.now()) / 1000); sb.disabled = w > 0; sb.textContent = w > 0 ? w + '초' : '보내기'; }
  }
  function stop() { yardOff(); dead = true; clearInterval(iv); offs.forEach(f => f()); inkOff && inkOff(); feedOff && feedOff(); }
  function hitBy(fx, by) {
    const e = document.createElement('div'); if (fx === 1) { e.className = 'inked'; e.innerHTML = `<svg viewBox="0 0 400 300" preserveAspectRatio="none"><path d="M-10 -10H410V200Q380 260 350 210Q330 300 290 230Q250 310 215 235Q180 320 150 230Q110 290 85 215Q50 280 30 205Q10 240 -10 200Z" fill="#2a2036"/></svg><b>${esc(by)}의 먹물!</b>`; ($('.cvb', root) || root).append(e); }
    else { e.className = 'iced'; e.innerHTML = `<b>${esc(by)}의 얼음!</b>`; const f = $('.ans', root); if (f) f.append(e); lockEnd = Math.max(lockEnd, Date.now() + 3000); clock(); } setTimeout(() => e.remove(), 3000); if (navigator.vibrate) try { navigator.vibrate(120); } catch (x) {}
  }
  const iv = setInterval(clock, 200); root.onclick = F ? e => { if (e.target.closest('[data-menu]')) F.menu(); } : null;
  offs.push(db.on(R('roster'), v => { ros = (v ? JSON.parse(v) : []).map(a => ({ u: a[0], n: a[1], c: a[2], k: a[3], s: a[4], on: a[5], ms: a[6], t: a[7] || 0, tt: a[8] || 0, it: a[9] || 0 })); if (S) folks(); }));
  offs.push(db.on(R('me/' + u), v => {
    if (dead) return; M = v ? JSON.parse(v) : {}; if (S && M.rid === S.rid && S.ph === 'draw' && M.word && $('.word', root)) $('.word', root).innerHTML = `${esc(M.word)}<small>${esc(M.e || '')}</small>`;
    if (M.early) early = { rid: M.rid, lv: M.elv, hint: M.early }; if (M.note) toast(M.note); if (M.fx && S && S.ph === 'draw' && M.rid === S.rid && M.at !== fxT) { fxT = M.at; hitBy(M.fx, M.by); } if (M.late && Date.now() - lateT > 3000) { lateT = Date.now(); toast('아깝다! 간발의 차이로 늦었어요.'); }
    if (M.near && S && S.ph === 'draw') { lockEnd = 0; clock(); const n = $('#nr', root); if (n) { n.textContent = `「${M.near}」 아까워요! 거의 맞았어요.`; n.hidden = false; clearTimeout(nearT); nearT = setTimeout(() => n.hidden = true, 3000); } }
    render(); }));
  offs.push(db.on(R('pub'), v => { if (dead) return; if (!v) { if (S) { root.innerHTML = F ? '<div class="mid"><h1>방이 닫혔어요</h1></div>' : '<div class="mid"><h1>수업이 끝났어요</h1><p>오늘도 잘했어요!</p></div>'; stop(); over(); store.set('in', null); } return; } S = JSON.parse(v); F && F.set(S); render(); clock(); }));
  publish(); bye = db.here(R('on/' + u));
  return { stop() { stop(); bye(); }, refresh() { if (!dead && S) render(); }, inked: id => { const m = inks[id]; return !m || m.size > 0; } };
}
const newsCard = n => { if (!n || !(n.t.length + n.u.length + n.o.length)) return ''; const base = [0, 0, 0, 0, 0, 0, 0];
  return `<div class="card news"><h2>새로 얻었어요!</h2><div>${n.u.map(x => `<span class="stp"><b>${esc(x.split('|')[1].split(' ')[0])}</b>단원 도장</span>`).join('')}${n.t.map(t => `<span>${chip(t)}<small>${TITLES[t][1]}</small></span>`).join('')}${n.o.map(i => { const [k, v] = UNLOCK[i], a = base.slice(); a[AV_KEYS.indexOf(k)] = v; return `<span>${avatar(a.join('-'), k === 'bg' ? {} : { nobg: 1 })}<small>${AV[k][v]}</small></span>`; }).join('')}</div></div>`; };
const teamBar = ts => `<div class="tbar">${ts.map(t => `<span style="--cc:${t.c}">${t.name} <b>${t.s}</b></span>`).join('')}</div>`;
const podium = r => { const l = r.filter(p => p.k || p.s); return `<div class="pod">${[1, 0, 2].map(i => l[i] ? `<div class="r${i + 1}">${avatar(l[i].c, { nobg: 1 })}<b>${esc(l[i].n)}</b><span>${l[i].s}점 · ${l[i].k}개</span><i>${i + 1}</i></div>` : '<div></div>').join('')}</div>`; };
