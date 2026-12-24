// 선생님 화면
const Sfx = (() => { let ac = null, off = store.get('mute') === 1; const n = (f, t, d, v = .16, ty = 'triangle') => { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.value = f; o.connect(g).connect(ac.destination); g.gain.setValueAtTime(v, ac.currentTime + t); g.gain.exponentialRampToValueAtTime(.0008, ac.currentTime + t + d); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + d); };
  const S = { ok: [[784, 0, .15], [1175, .09, .3]], tick: [[660, 0, .07, .08, 'square']], start: [[523, 0, .15], [659, .12, .15], [784, .24, .3]], end: [[659, 0, .2], [523, .16, .4]], win: [[523, 0, .2], [659, .13, .2], [784, .26, .2], [1047, .4, .7]], hint: [[880, 0, .12, .1], [988, .1, .2, .1]] };
  return { play(k) { if (off) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); S[k].forEach(a => n(...a)); } catch (e) {} }, get off() { return off; }, toggle() { off = !off; store.set('mute', off ? 1 : 0); } }; })();

const rankRow = (p, i, by) => { const v = by === 'k' ? p.k : p.s; return `<div data-u="${esc(p.u)}" class="${v && i < 3 ? 't ' : ''}${p.on ? '' : 'off'}"><em>${v ? i + 1 : '-'}</em>${avatar(p.c, { nobg: 1 })}<span>${esc(p.n)}</span><em>${v}${by === 'k' ? '개' : '점'}</em></div>`; };
function Host(root, db, code, cfg, opt = {}) {
  const R = p => code + '/' + p, url = location.origin + location.pathname + '?r=' + code; let key = '', board = null, inkOff = null, feedOff = null, rid = '', inks = {}, by = 'k', lastTick = -1, seen = { solved: 0, lv: 0 }, saveT = 0, ready = false, G;
  root.className = 'game';
  const save = () => { if (db.local || saveT) return; saveT = setTimeout(() => { saveT = 0; store.set('host', { at: Date.now(), G }); }, 500); };
  const api = Game(db, code, cfg, g => { G = g; if (!ready) return; save(); render(); }, opt.saved, id => { const m = inks[id]; return !m || m.size > 0; }); G = api.G;
  const list = () => Object.keys(G.P).filter(u => !G.out.includes(u)).map(u => ({ u, ...G.P[u], on: api.isOn(u) })), P = u => G.P[u] || { n: '…', c: '' };
  const stamp = (h, s = '') => { const e = document.createElement('div'); e.className = 'stamp'; e.innerHTML = `<b>${h}${s ? `<small>${s}</small>` : ''}</b>`; root.append(e); setTimeout(() => e.remove(), 1900); };
  const modal = h => { const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div role="dialog" aria-modal="true">${h}</div>`; document.body.append(m); m.onclick = e => { if (e.target === m || e.target.closest('[data-x]')) m.remove(); }; return m; };
  const qrInto = el => { if (!el) return; if (db.local) { el.innerHTML = '<p>체험판에서는 가상의 친구들이 대신 들어와요.</p>'; return; } loadScript('lib/ppt-share/qrcode.min.js').then(() => { el.innerHTML = ''; new QRCode(el, { text: url, width: 560, height: 560, correctLevel: QRCode.CorrectLevel.M }); el.removeAttribute('title'); }).catch(() => {}); };
  const joinCard = () => `<p>카메라로 찍거나 방 번호를 넣어요</p><div id="qr"></div><div class="n">${db.local ? '체험판' : code}</div>${db.local ? '' : `<p>${esc((location.host + location.pathname))}</p>`}`;
  const clockH = '<div class="clock" data-t></div>';

  function render() {
    if (!G) return; const k = G.ph + (['pick', 'draw', 'show'].includes(G.ph) ? 'g' : '');
    if (k.endsWith('g')) { if (!$('.hmain', root)) stage(); play(); return; }
    if (k !== key) { key = k; if (inkOff) { inkOff(); inkOff = null; } ({ lobby, vote, end })[G.ph](); }
    if (G.ph === 'lobby') people(); if (G.ph === 'vote') { const c = $('#vc', root); if (c) c.textContent = `${Object.keys(G.votes).length} / ${api.online().length}명 투표함`; } if (G.ph === 'end') fullRank();
  }
  function lobby() {
    root.innerHTML = `<div class="lob"><div class="card qr">${joinCard()}</div><div class="pls"><h1 id="ct"></h1><div class="grid" id="gr"></div></div></div><div class="dock"><button id="x">방 닫기</button><button id="snd"></button><button id="fs">전체 화면</button><span class="s"></span><span id="inf"></span><button class="p" id="go" style="min-height:56px;font:400 25px var(--d);padding:8px 34px">시작하기</button></div>`;
    qrInto($('#qr', root)); $('#go', root).onclick = () => { Sfx.play('start'); api.go(); }; common(); $('#x', root).onclick = quit; $('#inf', root).textContent = `${G.cfg.rounds}문제 · ${G.cfg.sec}초`; $('#gr', root).onclick = e => { const b = e.target.closest('[data-u]'); if (b) person(b.dataset.u); };
  }
  function people() {
    const n = api.online().length, g = $('#gr', root); if (!g) return; $('#ct', root).textContent = n ? `${n}명 들어왔어요` : '친구들을 기다리고 있어요'; $('#go', root).disabled = n < 2;
    g.classList.toggle('many', list().length > 20); const want = list(), have = new Map($$('[data-u]', g).map(b => [b.dataset.u, b])); want.forEach(p => { const sig = p.n + p.c + p.on; let b = have.get(p.u); if (!b) { b = document.createElement('button'); b.dataset.u = p.u; g.append(b); } have.delete(p.u); if (b._s !== sig) { b._s = sig; b.className = p.on ? '' : 'off'; b.innerHTML = avatar(p.c) + `<span>${esc(p.n)}</span>`; } }); have.forEach(b => b.remove());
  }
  function person(u) {
    const p = G.P[u]; if (!p) return; const m = modal(`<div class="av" style="text-align:center">${avatar(p.c)}</div><h2>${esc(p.n)}</h2><p>번호: ${esc(p.no || '적지 않음')} · ${p.k}개 맞힘 · ${p.d}번 그림</p><div class="acts"><button class="btn" id="a" data-x>다음에 그리게 하기</button><button class="btn" id="b" data-x>닉네임 가리기</button><button class="btn" id="c" data-x>내보내기</button><button class="btn b" data-x>닫기</button></div>`);
    $('#a', m).addEventListener('click', () => { api.force(u); toast(p.n + ' 학생이 다음에 그려요.'); }); $('#b', m).addEventListener('click', () => api.rename(u)); $('#c', m).addEventListener('click', () => api.kick(u));
  }
  function common() { const s = $('#snd', root), t = () => { s.textContent = Sfx.off ? '소리 켜기' : '소리 끄기'; }; t(); s.onclick = () => { Sfx.toggle(); t(); }; $('#fs', root).onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {}); }; }
  function stage() {
    key = 'g'; root.innerHTML = `<div class="htop"><div class="rd" id="rd"></div><div class="tiles" id="ti"></div>${clockH}</div><div class="bar"><i></i></div><div class="hmain"><div class="cvb"><canvas aria-label="그림판"></canvas><div class="over" id="ov" hidden></div></div><div class="hside"><div class="card dr" id="dr"></div><div class="card"><h3><span id="rt"></span><button class="mini" id="by"></button></h3><div class="rk" id="rk"></div></div><div class="card fd"><h3>친구들의 답</h3><div class="feed" id="fd"></div></div></div></div><div class="aud" id="au" aria-hidden="true"></div>
      <div class="dock"><button id="wp">그림 지우기</button><button id="sk">넘기기</button><button id="sw2">그리는 사람 바꾸기</button><button id="pl">+20초</button><button id="pa"></button><button id="ch"></button><button id="snd"></button><button id="fs">전체 화면</button><span class="s"></span><button id="jq">접속 QR</button><button id="nx" class="p" hidden>다음 문제</button><button id="wr">마무리하기</button></div>`;
    common(); const c = (i, f) => $('#' + i, root).onclick = f; c('wp', api.wipe); c('sk', api.skip); c('sw2', api.swap); c('pl', api.plus); c('pa', api.pause); c('ch', api.chat); c('nx', api.next); c('by', () => { by = by === 'k' ? 's' : 'k'; play(); });
    c('jq', () => { const m = modal(`<div class="qr" style="padding:0">${joinCard()}<button class="btn b" data-x>닫기</button></div>`); qrInto($('#qr', m)); }); c('wr', () => { const m = modal('<h2>여기서 마무리할까요?</h2><p>지금까지 그린 그림으로 명화를 뽑고 순위를 보여 줘요.</p><div class="acts"><button class="btn p" id="y" data-x>마무리하기</button><button class="btn" data-x>계속하기</button></div>'); $('#y', m).addEventListener('click', api.wrap); });
    $('#rk', root).onclick = e => { const b = e.target.closest('[data-u]'); if (b) person(b.dataset.u); }; board = null; rid = '';
  }
  function play() {
    const el = i => $('#' + i, root), d = P(G.dr), ov = el('ov'); if (!ov) return;
    if (rid !== G.rid) {
      rid = G.rid; seen = { solved: 0, lv: 0 }; if (inkOff) inkOff(); if (feedOff) feedOff(); board = Board($('canvas', root)); const b = board; inks[rid] = b.M; inkOff = db.kids(R('draw/' + rid), (k, v) => b.add(k, v), k => b.rem(k)); const f = el('fd'); f.innerHTML = '';
      feedOff = db.kids(R('feed/' + rid), (k, m) => { const p = document.createElement('p'), n = document.createElement('b'); n.textContent = P(m.u).n; p.append(n, m.k === 'ok' ? '정답!' : m.t); if (m.k === 'ok') p.className = 'ok'; f.append(p); while (f.children.length > 60) f.firstChild.remove(); f.scrollTop = 1e6; });
    }
    el('rd').innerHTML = `${G.r} / ${G.cfg.rounds}<small>${G.ph === 'draw' && G.word.unit ? esc(G.word.unit.split('|')[1]) : ''}</small>`;
    const w = G.ph === 'draw' ? makeHint(G.word.w, G.lv, G.mask) : G.ph === 'show' ? [...G.word.w] : []; el('ti').innerHTML = w.map(c => c === ' ' ? '<b></b>' : `<i class="${c === '○' ? 'o' : isH(c) || G.ph === 'show' ? 'f' : 'c'}">${esc(c)}</i>`).join('');
    const ds = G.dr + d.n + d.c + G.solved.length + G.ph; if (el('dr')._s !== ds) { el('dr')._s = ds; el('dr').innerHTML = avatar(d.c, { nobg: 1 }) + `<div><span>${G.ph === 'pick' ? '고르는 중' : '그리는 친구'}</span><b>${esc(d.n)}</b><span>맞힌 친구 ${G.solved.length}명</span></div>`; }
    el('rt').textContent = by === 'k' ? '많이 맞힌 순위' : '점수 순위'; el('by').textContent = by === 'k' ? '점수로 보기' : '개수로 보기';
    const l = rankOf(list(), by), rs = JSON.stringify(l.map(p => [p.u, p.n, p.c, p.k, p.s, p.on])) + by; if (el('rk')._s !== rs) { el('rk')._s = rs; el('rk').innerHTML = l.map((p, i) => rankRow(p, i, by)).join(''); }
    const as = api.guessers().join() + '|' + l.map(p => p.c).sort().join() + G.dr, a = el('au'); if (a._s !== as) { a._s = as; a.innerHTML = api.guessers().map(u => `<div data-a="${esc(u)}">${avatar(P(u).c, { nobg: 1 })}</div>`).join(''); } $$('[data-a]', a).forEach(x => x.className = G.solved.some(s => s.u === x.dataset.a) ? 'ok' : '');
    el('pa').textContent = G.left ? '계속하기' : '잠깐 멈춤'; el('pa').classList.toggle('on', !!G.left); el('ch').textContent = G.chat ? '틀린 답 숨기기' : '틀린 답 보이기'; el('nx').hidden = G.ph !== 'show'; el('nx').textContent = G.log.length >= G.cfg.rounds ? '명화 뽑으러 가기' : '다음 문제'; ['wp', 'pl'].forEach(i => el(i).disabled = G.ph !== 'draw'); ['sk', 'sw2'].forEach(i => el(i).disabled = G.ph === 'show');
    if (G.solved.length > seen.solved) { seen.solved = G.solved.length; Sfx.play('ok'); } if (G.lv > seen.lv) { seen.lv = G.lv; Sfx.play('hint'); }
    const os = G.ph + G.rid + !!G.left; if (ov._s !== os) {
      ov._s = os; ov.className = G.ph === 'show' ? 'over lowr' : 'over'; ov.hidden = G.ph === 'draw' && !G.left;
      if (G.left && G.ph === 'draw') ov.innerHTML = '<div><h2>잠깐 멈춤</h2></div>'; else if (G.ph === 'pick') ov.innerHTML = `<div><div class="av">${avatar(d.c, { nobg: 1 })}</div><h2>이번에는 ${esc(d.n)}!</h2><p>무엇을 그릴지 고르고 있어요.</p></div>`;
      else if (G.ph === 'show') { const all = G.solved.length > 1 && G.solved.length >= G.tries; ov.innerHTML = `<div><h2>${esc(G.word.w)}</h2><p style="font-size:clamp(16px,1.7vw,24px)">${esc(G.word.e)}</p><p><b>${G.tries}명 중 ${G.solved.length}명이 맞혔어요</b></p></div>`; if (!G.left) { Sfx.play(all ? 'win' : 'end'); if (all) stamp('성공!', '모두 맞혔어요'); } }
    }
  }
  const shots = (box, l) => l.forEach(async g => { const cv = $(`[data-r="${g.rid}"] canvas`, box); if (!cv) return; let m = inks[g.rid]; if (!m || !m.size) { m = new Map(Object.entries(await db.get(R('draw/' + g.rid)).catch(() => null) || {})); inks[g.rid] = m; } paint(cv, [...m.values()]); });
  function vote() {
    const l = G.log.filter(x => x.drawn); root.innerHTML = `<div class="htop"><div></div><h1 style="text-align:center;font-size:42px">오늘의 명화를 뽑아요</h1>${clockH}</div><div class="fin"><p>내 기기에서 마음에 드는 그림을 눌러 주세요. <b id="vc"></b></p><div class="gal">${l.map(g => `<figure data-r="${esc(g.rid)}"><canvas></canvas><b>${esc(g.w)}</b><span>${esc(P(g.u).n)}</span></figure>`).join('')}</div></div><div class="dock"><button id="snd"></button><button id="fs">전체 화면</button><span class="s"></span><button class="p" id="nx">결과 보기</button></div>`; common(); $('#nx', root).onclick = api.next; shots(root, l);
  }
  function end() {
    const l = rankOf(list()), w = G.win, words = G.log.slice().sort((a, b) => a.ok / (a.of || 1) - b.ok / (b.of || 1)); Sfx.play('win');
    root.innerHTML = `<div class="fin"><h1>오늘의 결과</h1><p></p><div class="end"><div>${podium(l)}<div class="card" style="margin-top:0"><h2 style="display:flex;justify-content:space-between"><span id="rt"></span><button class="mini" id="by"></button></h2><div class="rk" id="fr" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))"></div></div></div><div style="display:grid;gap:16px;align-content:start">${w ? `<div class="card best" data-r="${esc(w.rid)}"><h2>오늘의 명화</h2><canvas></canvas><p>${esc(P(w.u).n)}의 「${esc(w.w)}」 (${w.n}표)</p></div>` : ''}<div class="card"><h2>오늘 나온 용어</h2><ul class="rv">${words.map(x => `<li class="${x.of && x.ok / x.of < .5 ? 'low' : ''}"><b>${esc(x.w)}</b><em>${x.of}명 중 ${x.ok}명 맞힘</em><p>${esc(x.e)}</p></li>`).join('')}</ul></div></div></div></div><div class="dock"><button id="x">방 닫고 끝내기</button><button id="snd"></button><button id="fs">전체 화면</button>${db.local ? '' : '<button id="sv">그림 모두 저장</button>'}<span class="s"></span><button class="p" id="ag">한 판 더</button></div>`;
    common(); $('#by', root).onclick = () => { by = by === 'k' ? 's' : 'k'; fullRank(); }; $('#x', root).onclick = quit; $('#ag', root).onclick = () => opt.again(G.cfg, c => { inks = {}; key = ''; api.again(c); }); if (w) shots(root, [w]); stamp('수고했어요!');
    const sv = $('#sv', root); if (sv) sv.onclick = async () => { const g = G.log.filter(x => x.drawn), cols = 4, cw = 480, ch = 420, cv = document.createElement('canvas'); cv.width = cols * cw; cv.height = Math.ceil(g.length / cols) * ch; const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); for (let i = 0; i < g.length; i++) { const t = document.createElement('canvas'); let m = inks[g[i].rid]; if (!m || !m.size) m = new Map(Object.entries(await db.get(R('draw/' + g[i].rid)) || {})); paint(t, [...m.values()]); const x = i % cols * cw, y = Math.floor(i / cols) * ch; c.drawImage(t, x, y); c.strokeStyle = '#2a2036'; c.lineWidth = 3; c.strokeRect(x + 6, y + 6, cw - 12, ch - 12); c.fillStyle = '#2a2036'; c.font = '26px Jua,"Malgun Gothic",sans-serif'; c.textAlign = 'center'; c.fillText(`${g[i].w} (${P(g[i].u).n})`, x + cw / 2, y + 396); } const a = document.createElement('a'); a.download = '캐치사이언스_그림모음.png'; a.href = cv.toDataURL('image/png'); a.click(); };
  }
  function fullRank() { const f = $('#fr', root); if (!f) return; $('#rt', root).textContent = by === 'k' ? '많이 맞힌 순위' : '점수 순위'; $('#by', root).textContent = by === 'k' ? '점수로 보기' : '개수로 보기'; f.innerHTML = rankOf(list(), by).map((p, i) => rankRow(p, i, by)).join(''); }
  function quit() { const m = modal('<h2>방을 닫을까요?</h2><p>학생들 화면도 함께 끝나고, 그림과 닉네임 기록은 모두 지워져요.</p><div class="acts"><button class="btn p" id="y" data-x>방 닫기</button><button class="btn" data-x>돌아가기</button></div>'); $('#y', m).addEventListener('click', async () => { stop(); store.set('host', null); clearTimeout(saveT); await Promise.race([db.set(code, null).catch(() => {}), new Promise(r => setTimeout(r, 2500))]); opt.exit(); }); }
  const iv = setInterval(() => { const l = G.left || G.end - db.now(), s = Math.max(0, Math.ceil(l / 1000)); $$('[data-t]', root).forEach(e => { e.textContent = s; e.classList.toggle('hot', G.ph === 'draw' && s <= 10 && !G.left); }); const b = $('.bar i', root); if (b) b.style.width = G.ph === 'draw' ? Math.max(0, Math.min(100, l / G.cfg.sec / 10)) + '%' : '0'; if (G.ph === 'draw' && !G.left && s <= 5 && s > 0 && s !== lastTick) { lastTick = s; Sfx.play('tick'); } }, 200);
  function stop() { clearInterval(iv); api.stop(); inkOff && inkOff(); feedOff && feedOff(); }
  ready = true; render(); return { api, stop };
}
