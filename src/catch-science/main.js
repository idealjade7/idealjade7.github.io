// 화면 전환 — 첫 화면, 캐릭터 꾸미기, 방 만들기, 체험판
const PREVIEW = !/github\.io$|^localhost$|^127\./.test(location.hostname);   // claude.ai 미리보기에서는 체험판만 돼요
const QS = new URLSearchParams(location.search), LOCAL_DB = /^(localhost|127\.)/.test(location.hostname) && QS.get('db');
const only = id => { ['home', 'look', 'setup', 'host', 'stu'].forEach(x => $('#' + x).hidden = x !== id); if (id === 'home' || id === 'setup' || id === 'look') Scene.set('day', 1, 1); scrollTo(0, 0); };
const connect = () => Promise.race([LOCAL_DB ? FireDB(LOCAL_DB) : FireDB(), new Promise((_, no) => setTimeout(() => no(new Error('time')), 12000))]);
const wait = (p, ms = 10000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('time')), ms))]);
const vv = () => { const h = window.visualViewport && visualViewport.height; document.documentElement.style.setProperty('--vh', h && /input/i.test(document.activeElement?.tagName) && h < innerHeight - 80 ? h + 'px' : ''); if (h) scrollTo(0, 0); };
if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (!$('#stu').hidden) vv(); });
const uid = () => 'u' + [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join('');
let H = null, S1 = null, demo = null;

function home(msg = '') {
  only('home'); document.body.style.background = ''; const sv = store.get('host'), again = sv && Date.now() - sv.at < 6 * 3600e3;
  const cast = ['0-0-5-1-0-5-0', '4-0-10-9-0-3-0', '7-0-0-3-4-8-0', '6-0-7-6-1-0-0', '2-0-3-8-5-6-0', '5-0-6-4-0-2-0', '3-0-2-2-0-1-0', '9-0-8-10-4-5-0', '8-0-9-7-2-7-0', '10-0-11-11-0-4-0', '11-0-12-5-0-0-0', '1-0-4-1-1-3-0'];
  cast.splice(3, 0, '13-0-0-2-0-3-0'); cast.splice(7, 0, '12-0-10-8-0-8-0'); cast.splice(10, 0, '14-0-0-6-0-6-0'); cast.push('15-0-12-7-0-1-0');
  $('#home').innerHTML = `<div class="hero"><h1>캐치 사이언스</h1><p>한 명이 과학 용어를 그리면, 가장 먼저 맞힌 사람이 점수를 가져가요!</p><div class="pad"><canvas width="1000" height="500" aria-hidden="true"></canvas></div></div>
   <div class="card join"><h2>학생 입장</h2><form id="jf" style="display:grid;gap:10px"><input class="code" type="text" id="cd" inputmode="numeric" maxlength="6" placeholder="000000" aria-label="방 번호 6자리" autocomplete="off"><button class="btn p big">들어가기</button></form><p class="msg" id="hm" role="status">${esc(msg)}</p>
   <div class="or">${again ? '<button class="btn b" id="rs">하던 방 이어서 하기</button>' : ''}<button class="btn ${again ? '' : 'b'}" id="mk">선생님 방 만들기</button><button class="btn fr" id="fr">자유 모드<small>쉬는 시간에 우리끼리</small></button><button class="btn" id="dm">혼자 체험하기</button></div></div>
   <div class="crowd">${cast.map(c => avatar(c, { nobg: 1 })).join('')}</div><div class="credit">made by 한광여중 이상민</div>`;
  const cd = $('#cd'); cd.value = (QS.get('r') || '').replace(/\D/g, '').slice(0, 6); cd.oninput = () => cd.value = cd.value.replace(/\D/g, '').slice(0, 6);
  $('#jf').onsubmit = e => { e.preventDefault(); join(cd.value); }; $('#mk').onclick = () => setup(PREVIEW); $('#dm').onclick = () => setup(true); $('#fr').onclick = () => freeSetup(); if (again) $('#rs').onclick = () => resume(sv.G); sketch($('.pad canvas'));
}
function sketch(cv) {
  const g = cv.getContext('2d'), N = Object.keys(DOODLE); let n = 0; const run = () => { if (!cv.isConnected) return; const st = DOODLE[N[n++ % N.length]]; g.clearRect(0, 0, 1000, 500); let i = 0, j = 2; const put = (s, a) => { g.save(); g.translate(167, 0); inkLine(g, `x|${s[0]}|${s[1]}|${a.join(',')}`, 667); g.restore(); };
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { st.forEach(s => put(s, s[2])); return; }
    const step = () => { if (!cv.isConnected || $('#home').hidden) return; for (let q = 0; q < 1; q++) { const s = st[i]; if (!s) { setTimeout(run, 2600); return; } put(s, s[2].slice(Math.max(0, j - 2), j + 4)); j += 4; if (j >= s[2].length) { i++; j = 2; } } requestAnimationFrame(step); }; step(); }; run();
}
// ── 캐릭터 꾸미기
function look(cur, cls, done, back) {
  only('look'); let a = avParse(cur.c || avRandom()), tab = 0, fre = cls === 'free', rec = recGet(fre ? store.get('rk') : recKey(cls, cur.no)), tt = cur.tt ?? rec.tt ?? 0; const el = $('#look'), demoRec = cls === 'demo';
  if (fre && !cur.n) { const o = store.get('pf') || {}; cur = { ...cur, n: o.n || rec.n, c: o.c || rec.c }; if (cur.c) a = avParse(cur.c); }
  if (demoRec && rec.c && !cur.c) a = avParse(rec.c);
  el.innerHTML = `<div class="me"><div class="pic"></div>${clsName(cls) ? `<b class="cls">${clsName(cls)}</b>` : ''}<div class="row${fre ? ' one' : ''}"><label class="f"${fre ? ' hidden' : ''}>번호<input type="text" id="no" inputmode="numeric" maxlength="3" value="${esc(cur.no || '')}" autocomplete="off" placeholder="번호"></label><label class="f">닉네임 (8자까지)<input type="text" id="nn" maxlength="8" value="${esc(cur.n || '')}" autocomplete="off" placeholder="닉네임"></label></div><p class="rcl" id="rl" role="status"></p><button class="btn" id="rnd">아무거나 골라 줘!</button><p class="msg" id="lm" role="status"></p><button class="btn p big" id="ok">이 모습으로 들어가기</button>${back ? '<button class="back" id="bk">처음으로</button>' : ''}</div><div class="card closet"><div class="tabs">${['동물', '털색', '모자', '옷', '얼굴', '소품', '배경', '칭호·도장'].map((t, i) => `<button data-i="${i}">${t}</button>`).join('')}</div><div class="opts"></div></div>`;
  const pic = () => $('.pic', el).innerHTML = avatar(a.join('-')) + chip(tt);
  const info = () => { const no = $('#no').value; $('#rl').textContent = fre ? '자유 모드 점수는 수업 기록에 쌓이지 않아요.' : !demoRec && !parseInt(no, 10) ? '번호를 적으면 이 기기에 내 기록이 쌓여요.' : rec.g ? `내 기록: ${rec.g}판 · 정답 ${rec.k}개 · 단원 도장 ${rec.u.length}개` : '첫 참여예요! 끝까지 하면 단원 도장을 받아요.'; };
  const fix = () => AV_KEYS.forEach((k, i) => { if (lockOf(k, a[i], rec)) a[i] = 0; });
  function stamps(o) {
    const g = /^\d/.test(cls || '') ? '중' + cls[0] : (rec.u[0] || '중1').split('|')[0], ks = UNITS.filter(u => u.grade === g || rec.u.includes(u.key));
    o.innerHTML = `<div class="sb"><h3>단원 도장</h3><div class="sts">${ks.map(u => `<span class="${rec.u.includes(u.key) ? 'on' : ''}"><b>${esc(u.name.split(' ')[0])}</b><small>${esc(u.name.split(' ').slice(1).join(' '))}</small></span>`).join('')}</div><h3>내 칭호</h3><div class="tls">${[0, ...TITLES.keys()].filter((t, i) => i === 0 || t > 0).map(t => { const n = rec.t[t] || 0; return `<button data-t="${t}" aria-pressed="${tt === t}" ${t && !n ? 'disabled' : ''}>${t ? `<b>${TITLES[t][0]}${n ? ` ${n}번` : ''}</b><small>${TITLES[t][1]}</small>` : '<b>칭호 달지 않기</b>'}</button>`; }).join('')}</div></div>`;
  }
  const opts = () => { $$('.tabs button', el).forEach((b, i) => b.setAttribute('aria-pressed', i === tab)); const o = $('.opts', el); o.classList.toggle('full', tab === 7); if (tab === 7) return stamps(o); o.innerHTML = AV[AV_KEYS[tab]].map((n, i) => { const x = a.slice(), k = lockOf(AV_KEYS[tab], i, rec); x[tab] = i; return `<button data-o="${i}" aria-pressed="${a[tab] === i}" class="${k ? 'lk' : ''}">${avatar(x.join('-'), tab === 6 ? {} : { nobg: 1 })}${n}${k ? `<small>${k}</small>` : ''}</button>`; }).join(''); };
  $('.tabs', el).onclick = e => { const b = e.target.closest('button'); if (b) { tab = +b.dataset.i; opts(); $('.opts', el).scrollTop = 0; } };
  $('.opts', el).onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('t' in b.dataset) { tt = +b.dataset.t; pic(); opts(); return; } if (b.classList.contains('lk')) { const how = $('small', b).textContent; toast(/개$/.test(how) ? `${how}를 모으면 열려요.` : /번$/.test(how) ? '반 친구들과 숲을 완성하면 열려요.' : `${how}를 얻으면 열려요.`); return; } a[tab] = +b.dataset.o; pic(); $$('[data-o]', el).forEach(x => x.setAttribute('aria-pressed', x === b)); };
  // 번호를 적으면 그 학생의 지난 모습과 기록을 불러와요
  if (!demoRec && !fre) $('#no').oninput = e => { e.target.value = e.target.value.replace(/\D/g, ''); rec = recGet(recKey(cls, e.target.value)); if (rec.c) { a = avParse(rec.c); $('#nn').value = rec.n; } tt = rec.t[rec.tt] ? rec.tt : 0; fix(); pic(); opts(); info(); };
  $('#rnd').onclick = () => { avRandom().split('-').forEach((v, i) => a[i] = +v); pic(); opts(); }; if (back) $('#bk').onclick = back;
  $('#ok').onclick = () => { const n = clean($('#nn').value, 8); if (!n) { $('#lm').textContent = '닉네임을 적어 주세요.'; $('#nn').focus(); return; } if (BAD.test(n)) { $('#lm').textContent = '다른 닉네임으로 바꿔 주세요.'; return; } const v = { n, no: fre ? '' : clean($('#no').value, 3), c: a.join('-'), tt }, k = fre ? '' : recKey(cls, v.no); if (k && !demoRec) store.set('rk', k); if (k) store.set(k, { ...recGet(k), n, c: v.c, tt }); store.set('pf', v); done(v); }; fix(); pic(); opts(); info();
}
async function join(code) {
  const m = $('#hm'); if (!/^\d{6}$/.test(code)) { m.textContent = '방 번호 6자리를 넣어 주세요.'; return; } if (PREVIEW) { m.textContent = '미리보기에서는 접속할 수 없어요. 「혼자 체험하기」를 눌러 보세요.'; return; }
  m.textContent = '방을 찾고 있어요…'; try { const db = await connect(), pb = await wait(db.get(code + '/pub')); if (!pb) { m.textContent = '그 번호의 방이 없어요. 번호를 다시 확인해 주세요.'; return; }
    const J = JSON.parse(pb), old = store.get('in'), id = old && old.code === code ? old.uid : uid(), pf = store.get('pf') || {}, go = v => { store.set('in', { code, uid: id }); if (J.cap) return FreeRoom(db, code, { uid: id, ...v }); only('stu'); S1 && S1.stop(); S1 = Student($('#stu'), db, code, { uid: id, ...v }, { look: (me, c, cb) => look(me, c, v => { only('stu'); cb(v); }) }); };
    if (old && old.code === code && pf.n) go(pf); else look({}, J.cap ? 'free' : J.cls, go, () => home()); } catch (e) { m.textContent = /denied/i.test(e.message + e.code) ? '아직 방을 쓸 수 없어요. 선생님께 말씀드려 주세요.' : '인터넷에 연결하지 못했어요. 다시 눌러 주세요.'; }
}
// ── 방 만들기
function setup(isDemo, cur, done) {
  only('setup'); const c = Object.assign({ units: ['중1|Ⅶ 태양계'], lv: [1, 2, 3], rounds: 20, team: 0, items: true, cg: 0, cn: 0, sec: 80, hint: true, auto: true, ownT: '' }, store.get('cfg') || {}, cur || {}); if (isDemo && !cur && !store.get('cfg')) c.rounds = 5; if (![5, 10, 20, 30, 40].includes(c.rounds)) c.rounds = 20; let gr = (c.units[0] || '중1').split('|')[0]; c.units = c.units.filter(u => u.split('|')[0] === gr); const el = $('#setup');
  const seg = (id, o, v) => `<div class="seg" id="${id}">${o.map(([a, b]) => `<button data-v="${a}" aria-pressed="${Array.isArray(v) ? v.includes(a) : v === a}">${b}</button>`).join('')}</div>`;
  el.innerHTML = `<header><button class="back" id="bk">뒤로</button><h1>${isDemo ? '체험판 준비' : done ? '한 판 더 준비' : '방 만들기'}</h1></header><div class="sgrid"><div class="card"><h2>어느 단원으로 할까요?</h2><div class="seg" id="gr">${['중1', '중2', '중3', '자유'].map(g => `<button data-v="${g}">${g}</button>`).join('')}</div><div class="units" id="un"></div></div><div class="card set">
    ${isDemo ? '' : `<div><h3>어느 반 수업인가요?</h3><div class="cl"><select id="cg" aria-label="학년"><option value="0">학년</option>${[1, 2, 3].map(g => `<option value="${g}" ${c.cg === g ? 'selected' : ''}>${g}학년</option>`).join('')}</select><select id="cn" aria-label="반"><option value="0">반</option>${[...Array(11)].map((_, i) => `<option value="${i + 1}" ${c.cn === i + 1 ? 'selected' : ''}>${i + 1}반</option>`).join('')}</select></div><p class="tip">칭호와 도장이 반·번호별로 쌓여요.</p></div>`}<div><h3>대결 방식</h3>${seg('tm', [[0, '개인전'], [2, '2팀'], [3, '3팀'], [4, '4팀']], c.team)}</div><div><h3>난이도</h3>${seg('lv', [[1, '쉬움'], [2, '보통'], [3, '어려움']], c.lv)}</div><div><h3>문제 수</h3>${seg('rn', [[5, '5'], [10, '10'], [20, '20'], [30, '30'], [40, '40']], c.rounds)}</div><div><h3>그리는 시간</h3>${seg('sc', [[60, '60초'], [80, '80초'], [100, '100초'], [120, '120초']], c.sec)}</div><div><h3>아이템</h3>${seg('im', [[1, '먹물·얼음·돋보기'], [0, '없이 하기']], c.items ? 1 : 0)}</div><div><h3>초성 힌트</h3>${seg('hn', [[1, '점점 보여 주기'], [0, '글자 수만']], c.hint ? 1 : 0)}</div><div><h3>정답 공개 뒤</h3>${seg('au2', [[1, '자동으로 다음 문제'], [0, '내가 눌러서 넘기기']], c.auto ? 1 : 0)}</div>
    <details ${c.ownT ? 'open' : ''}><summary>제시어 직접 추가</summary><textarea id="ow" aria-label="추가할 제시어" placeholder="한 줄에 하나씩 적어요&#10;리트머스 종이, 산성과 염기성을 구별하는 종이">${esc(c.ownT)}</textarea></details><details><summary id="wn"></summary><div class="wl" id="wl"></div></details><p class="msg" id="sm" role="status"></p><button class="btn p big" id="mk2">${isDemo ? '체험 시작' : done ? '이 방에서 준비하기' : '방 만들기'}</button></div></div><div class="credit">made by 한광여중 이상민<br><small>악기 소리: FluidR3 GM (Frank Wen), CC BY 3.0</small></div>`;
  const own = () => c.ownT.split('\n').map(l => { const i = l.indexOf(','), w = clean(i < 0 ? l : l.slice(0, i), 14), e = i < 0 ? '선생님이 낸 제시어' : clean(l.slice(i + 1), 90); return { w, e, lv: 2, al: [], unit: '' }; }).filter(x => norm(x.w));
  const words = () => { c.own = own(); const s = new Set(), o = []; [...c.own, ...UNITS.filter(u => c.units.includes(u.key)).flatMap(u => u.words.filter(w => c.lv.includes(w.lv)))].forEach(w => { if (!s.has(norm(w.w))) { s.add(norm(w.w)); o.push(w); } }); return o; };
  const upd = () => { const w = words(); $('#wn').textContent = `나올 수 있는 제시어 ${w.length}개 보기`; $('#wl').innerHTML = w.map(x => `<span>${esc(x.w)}</span>`).join(''); $('#mk2').disabled = w.length < 3; $('#sm').textContent = !c.units.length && w.length < 3 ? '단원을 골라 주세요.' : w.length < 3 ? '제시어가 3개 이상 되도록 단원이나 난이도를 더 골라 주세요.' : w.length < c.rounds ? `제시어가 ${w.length}개라 같은 용어가 다시 나올 수 있어요.` : ''; };
  const units = () => { $$('#gr button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === gr)); $('#un').innerHTML = UNITS.filter(u => u.grade === gr).map(u => `<label><input type="checkbox" value="${u.key}" ${c.units.includes(u.key) ? 'checked' : ''}>${u.name}<small>${u.words.length}개</small></label>`).join(''); };
  $('#gr').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.v !== gr) { gr = b.dataset.v; c.units = []; units(); upd(); } }; $('#un').onchange = e => { const v = e.target.value; c.units = e.target.checked ? [...c.units, v] : c.units.filter(x => x !== v); upd(); }; $('#ow').oninput = e => { c.ownT = e.target.value; upd(); };
  const one = (id, f) => $('#' + id).onclick = e => { const b = e.target.closest('button'); if (!b) return; f(+b.dataset.v); $$('#' + id + ' button').forEach(x => x.setAttribute('aria-pressed', x === b)); upd(); }; one('rn', v => c.rounds = v); one('tm', v => c.team = v); one('im', v => c.items = !!v); if (!isDemo) ['cg', 'cn'].forEach(k => $('#' + k).onchange = e => c[k] = +e.target.value); one('sc', v => c.sec = v); one('hn', v => c.hint = !!v); one('au2', v => c.auto = !!v);
  $('#lv').onclick = e => { const b = e.target.closest('button'); if (!b) return; const v = +b.dataset.v; c.lv = c.lv.includes(v) ? c.lv.filter(x => x !== v) : [...c.lv, v]; b.setAttribute('aria-pressed', c.lv.includes(v)); upd(); };
  $('#bk', el).onclick = () => done ? only('host') : home(); units(); upd();
  $('#mk2').onclick = async () => { words(); if (!isDemo && !c.cg !== !c.cn) { $('#sm').textContent = '학년과 반을 함께 골라 주세요.'; return; } c.cls = isDemo ? 'demo' : c.cg && c.cn ? c.cg + '-' + c.cn : ''; const { own: _, ...keep } = c; store.set('cfg', keep); if (done) { only('host'); demo && demoBar(); return done(c); } if (isDemo) return startDemo(c); $('#mk2').disabled = true; $('#sm').textContent = '방을 만들고 있어요…'; try { await create(c); } catch (e) { $('#mk2').disabled = false; $('#sm').textContent = ''; /denied/i.test(e.message + e.code) ? rules() : $('#sm').textContent = '인터넷에 연결하지 못했어요. 와이파이를 확인하고 다시 눌러 주세요.'; } };
}
const hostOpt = () => ({ exit() { H = null; endDemo(); home(); }, again: (cfg, cb) => setup(!!demo, cfg, cb) });
async function create(c) {
  const db = await connect(); (store.get('rooms') || []).forEach(r => db.set(r, null).catch(() => {})); let code; for (let i = 0; i < 6; i++) { code = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000); if (!await wait(db.get(code + '/at'))) break; }
  await wait(db.set(code + '/at', db.now())); store.set('rooms', [code]); only('host'); H = Host($('#host'), db, code, c, hostOpt());
}
async function resume(G) { $('#hm').textContent = '방을 다시 여는 중이에요…'; try { const db = await connect(); if (!await wait(db.get(G.code + '/at'))) { store.set('host', null); return home('그 방은 이미 닫혔어요.'); } only('host'); H = Host($('#host'), db, G.code, G.cfg, { ...hostOpt(), saved: G }); } catch (e) { $('#hm').textContent = '인터넷에 연결하지 못했어요. 다시 눌러 주세요.'; } }
const RULE = String.raw`"catch_science": {
  "$room": {
    ".read": true,
    ".write": "$room.matches(/^[0-9]{6}$/)",
    "at":     { ".validate": "newData.isNumber()" },
    "pub":    { ".validate": "newData.isString() && newData.val().length <= 20000" },
    "roster": { ".validate": "newData.isString() && newData.val().length <= 20000" },
    "me":     { "$u": { ".validate": "newData.isString() && newData.val().length <= 3000" } },
    "pl":     { "$u": { ".validate": "newData.isString() && newData.val().length <= 300" } },
    "on":     { "$u": { ".validate": "newData.isBoolean()" } },
    "in":     { "$k": { ".validate": "newData.hasChildren(['u','a'])" } },
    "feed":   { "$r": { "$k": { ".validate": "newData.hasChildren(['u','k'])" } } },
    "draw":   { "$r": { "$k": { ".validate": "newData.isString() && newData.val().length <= 12000" } } },
    "$other": { ".validate": false }
  }
}`;
function rules() { const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div role="dialog"><h2>Firebase 규칙을 한 번만 추가해 주세요</h2><p>Firebase 콘솔의 Realtime Database, 규칙 탭에서 "rules" 안에 아래 내용을 넣고 게시하면 돼요. 앞 항목 끝에 쉼표가 있어야 해요.</p><pre>${esc(RULE)}</pre><div class="acts"><button class="btn b" id="cp">복사하기</button><button class="btn" id="cx">닫기</button></div></div>`; document.body.append(m); $('#cx', m).onclick = () => m.remove(); $('#cp', m).onclick = () => navigator.clipboard.writeText(RULE).then(() => toast('복사했어요.'), () => toast('글자를 길게 눌러 복사해 주세요.')); }

// ── 체험판: 가상의 친구 9명과 한 화면에서
function demoBar(v) { const s = $('#sw'); s.hidden = false; document.body.classList.add('demo'); if (v) demo.view = v; s.innerHTML = demo.free ? '<span>체험판 · 가상의 친구들과 자유 모드</span>' : `<span>체험판</span><button data-v="host" aria-pressed="${demo.view === 'host'}">선생님 화면</button><button data-v="stu" aria-pressed="${demo.view === 'stu'}">학생 화면 (나)</button>`; s.onclick = e => { const b = e.target.closest('button'); if (b) demoBar(b.dataset.v); }; only(demo.view); }
function endDemo() { if (!demo) return; clearInterval(demo.iv); demo.offs.forEach(f => f()); S1 && S1.stop(); S1 = null; demo = null; $('#sw').hidden = true; document.body.classList.remove('demo'); }
function startDemo(c) { look({ n: recGet('rec_demo').n || '나', no: '10' }, 'demo', v => runDemo(c, v), () => setup(true)); }
function runDemo(c, meV, free) {
  const db = LocalDB(), code = '000000', R = p => code + '/' + p, me = 'me', B = [['비커냥', '0-0-5-1-0-1-1'], ['판다곰', '4-0-10-9-0-3-2'], ['개굴이', '7-0-0-3-4-8-3'], ['펭귄박사', '6-0-7-6-1-0-4'], ['토깽', '2-0-3-8-5-6-5'], ['여우비', '5-0-6-4-0-2-1'], ['햄찌', '9-0-8-10-4-5-0'], ['삐약이', '8-0-9-7-2-7-2'], ['수달이', '11-0-12-5-0-4-3']].map(([n, c], i) => ({ u: 'b' + i, n, c, no: String(i + 1) }));
  demo = { offs: [], view: free ? 'stu' : 'host', free }; B.forEach((b, i) => setTimeout(() => { if (!demo) return; db.set(R('pl/' + b.u), JSON.stringify(b)); db.here(R('on/' + b.u)); }, 500 + i * 350));
  if (free) FreeRoom(db, code, { uid: me, ...meV }, c); else { H = Host($('#host'), db, code, c, hostOpt()); S1 = Student($('#stu'), db, code, { uid: me, ...meV }, { look: (m, c, cb) => look(m, c, v => { demoBar('stu'); cb(v); }) }); } const api = free ? FR.api : H.api, dw = Object.keys(DOODLE).map(k => UNITS.flatMap(u => u.words).find(w => w.w === k)); api.setBotWords(u => u === me ? null : dw); api.force(me); demoBar(free ? 'stu' : 'host');
  let done = '', plan = null, turn = 0; demo.iv = setInterval(() => {
    const G = api.G, now = Date.now(), bot = G.dr !== me; if (G.ph === 'pick' && done !== 'p' + G.rid) { done = 'p' + G.rid; turn++; if (turn % 3 === 2) api.force(me); if (!bot) demoBar('stu'); else { const r = G.rid, d = G.dr; setTimeout(() => db.push(R('in'), { u: d, rid: r, a: 'pick', v: Math.floor(Math.random() * 3) }), 1800); } }
    if (G.ph === 'draw' && done !== 'd' + G.rid) { done = 'd' + G.rid; const wr = api.pool().filter(w => w.w !== G.word.w), ev = []; B.forEach(b => { if (b.u === G.dr) return; for (let i = 0; i < 1 + Math.random() * 2; i++) ev.push([.06 + Math.random() * .6, b.u, pickOne(wr).w]); if (Math.random() < .3) ev.push([.3 + Math.random() * .6, b.u, G.word.w]); }); plan = { rid: G.rid, ev, st: 0, pt: 2, sid: 0 }; }
    if (G.ph === 'draw' && plan && plan.rid === G.rid && !G.left) { const f = 1 - (G.end - now) / G.cfg.sec / 1000; plan.ev = plan.ev.filter(([t, u, w]) => { if (f < t) return true; db.push(R('in'), { u, rid: G.rid, a: 'say', t: w }); return false; });
      if (bot) { const D = DOODLE[G.word.w]; const s = D && D[plan.st]; if (s) { const a = s[2].slice(Math.max(0, plan.pt - 2), plan.pt + 14); db.push(R('draw/' + G.rid), `s${plan.st}|${s[0]}|${s[1]}|${a.join(',')}`); plan.pt += 14; if (plan.pt >= s[2].length) { plan.st++; plan.pt = 2; } } } }
    if (['draw', 'show'].includes(G.ph) && Math.random() < .07) db.push(R('in'), { u: pickOne(B).u, rid: G.rid, a: 'rx', v: Math.floor(Math.random() * 4) }); if (G.ph === 'draw' && Math.random() < .012) { const b = pickOne(B); if (G.P[b.u] && G.P[b.u].it) db.push(R('in'), { u: b.u, rid: G.rid, a: 'item' }); }
    if (['lobby', 'yard'].includes(G.ph) && Math.random() < .16) { const b = pickOne(B).u; if (api.isOn(b)) { if (Math.random() < .2) db.push(R('in'), { u: b, rid: '', a: 'chat', t: pickOne(['안녕!', '반가워', '사진 찍자!', '오늘은 내가 1등!', '화이팅!', '여기로 모여!', '토성 그릴래']) }); else db.set(R('draw/yard/' + b), [6 + Math.floor(Math.random() * 88), 8 + Math.floor(Math.random() * 90), Math.random() < .35 ? 1 + Math.floor(Math.random() * 4) : 0, Math.floor(Math.random() * 1e6)].join(',')); } }
    if (G.ph === 'vote' && done !== 'v') { done = 'v'; B.forEach((b, i) => setTimeout(() => { const l = api.G.log.filter(x => x.u !== b.u && x.drawn); if (l.length) db.push(R('in'), { u: b.u, rid: '', a: 'vote', v: pickOne(l).rid }); }, 1500 + i * 700)); }
  }, 130);
}
home(); if (/^\d{6}$/.test(QS.get('r') || '') && !PREVIEW) join(QS.get('r'));
