// 자유 모드 — 쉬는 시간에 학생들끼리. 방을 만든 학생의 기기가 진행(Game)까지 맡고, 그 학생이 나가면 다른 친구가 이어받아요.
// 단어: "분류: 단어/함께 정답으로 볼 말, …" 분류가 그대로 짧은 설명이 돼요
const FREE_SRC = {
  1: `동물: 강아지/개/멍멍이, 고양이/야옹이, 토끼, 거북이/거북, 기린, 코끼리, 펭귄, 돼지, 닭/수탉/암탉, 병아리, 오리, 개구리, 뱀, 악어, 사자, 호랑이, 원숭이, 곰, 판다/팬더, 상어, 고래, 문어, 오징어, 꽃게/게, 달팽이, 나비, 벌/꿀벌, 거미, 개미, 물고기/생선, 다람쥐, 고슴도치, 부엉이/올빼미
음식: 사과, 바나나, 수박, 포도, 딸기, 파인애플, 당근, 옥수수, 햄버거, 피자, 라면, 김밥, 떡볶이, 치킨, 계란프라이/달걀프라이/계란후라이/달걀후라이, 핫도그, 식빵/빵, 도넛/도너츠, 케이크/케익, 아이스크림, 사탕/막대사탕, 붕어빵, 우유, 만두, 삼각김밥
물건: 우산, 안경, 모자, 시계, 가위, 연필, 지우개, 책, 가방/책가방, 의자, 책상, 침대, 열쇠, 칫솔, 숟가락, 젓가락, 컵, 양말, 신발/운동화, 장갑, 목도리, 티셔츠, 바지, 텔레비전/티비/tv, 컴퓨터, 휴대폰/핸드폰/스마트폰, 헤드폰, 이어폰, 카메라, 풍선, 선물/선물 상자, 거울, 빗자루, 촛불/초/양초
탈것: 자동차, 버스, 기차, 비행기, 배, 자전거, 헬리콥터, 구급차/앰뷸런스, 소방차, 트럭, 잠수함
자연: 해/태양, 구름, 비, 눈, 무지개, 번개, 산, 바다, 섬, 나무, 꽃, 선인장, 해바라기, 낙엽/단풍
생활: 눈사람, 집, 학교, 하트, 별, 왕관, 유령/귀신, 로봇, 축구공, 농구공, 텐트, 깃발`,
  2: `학교: 칠판, 급식/급식판, 교복, 체육복, 교과서, 필통, 사물함, 시험지, 색연필, 삼각자, 컴퍼스, 실내화, 신호등, 급식실, 도서관, 운동장, 졸업식, 소풍/현장체험학습, 수학여행, 체육대회/운동회, 청소, 지각, 숙제, 버스 정류장
놀이와 운동: 줄넘기, 그네, 미끄럼틀, 시소, 철봉, 줄다리기, 숨바꼭질, 가위바위보, 보드게임, 야구, 축구, 농구, 배구, 배드민턴, 탁구, 볼링, 수영, 스키, 스케이트, 스케이트보드, 태권도, 양궁, 씨름, 피구, 달리기, 낚시, 등산, 캠핑
장소: 놀이터, 놀이공원, 편의점, 영화관/극장, 노래방, 병원, 경찰서, 소방서, 동물원, 수족관/아쿠아리움, 공항, 등대, 폭포, 사막, 동굴, 해수욕장, 엘리베이터, 에스컬레이터, 지하철/전철, 롤러코스터, 관람차/대관람차, 회전목마, 분수, 풍차, 찜질방
사람: 의사, 간호사, 경찰/경찰관, 소방관, 요리사, 화가, 가수, 마술사, 농부, 어부, 우주 비행사, 선생님, 축구 선수, 유튜버/크리에이터, 산타클로스/산타/산타 할아버지, 마녀, 인어, 해적, 공주, 천사, 도둑
물건: 선풍기, 에어컨, 냉장고, 세탁기, 청소기, 전자레인지, 드라이기/드라이어/헤어드라이어, 리모컨, 마우스, 키보드, 충전기, 기타, 피아노, 바이올린, 드럼, 탬버린, 마이크, 손전등, 자물쇠, 반창고/밴드/대일밴드, 휴지/두루마리 휴지, 비누, 저울, 사다리, 망치, 택배/택배 상자, 쓰레기통, 달력, 인형/곰 인형, 연, 팽이, 주사위
음식: 비빔밥, 삼겹살, 탕후루, 솜사탕, 팝콘, 샌드위치, 초밥, 돈가스/돈까스, 짜장면/자장면, 국수, 송편, 호떡, 팥빙수/빙수, 버블티, 감자튀김, 계란/달걀, 소시지
자연과 날씨: 고드름, 태풍, 홍수, 소나기, 화산, 폭설, 벚꽃, 단풍잎, 클로버/네잎클로버, 밤하늘, 노을, 파도, 오로라`,
  3: `상황: 하품, 재채기, 벼락치기, 새치기, 늦잠, 낮잠, 꿀잠, 악몽, 딸꾹질, 방귀, 간지럼, 말다툼, 화해, 짝사랑, 첫눈, 생일 파티, 셀카/셀피, 정전, 층간 소음, 다이어트, 충전, 배탈, 멀미, 눈싸움, 분실물, 길 잃음/길을 잃음, 배터리 부족/방전, 와이파이, 데이터 부족
속담과 표현: 작심삼일, 일석이조, 우물 안 개구리, 소 잃고 외양간 고치기/소 잃고 외양간 고친다, 꿩 먹고 알 먹기/꿩 먹고 알 먹는다, 하늘의 별 따기, 누워서 떡 먹기, 그림의 떡, 고래 싸움, 발이 넓다, 귀가 얇다, 눈이 높다, 김칫국, 용두사미, 토끼와 거북이
사회와 생활: 투표, 재활용/분리수거/분리배출, 광고, 뉴스, 지구 온난화, 횡단보도, 고속도로, 비밀번호, 통장, 용돈, 할인, 영수증, 장바구니, 자판기, 무인 계산대/키오스크, 일기 예보, 교통 체증, 안전벨트, 초대장, 지도
이야기와 상상: 보물찾기/보물 지도, 외계인, 타임머신, 마법 지팡이, 투명 인간, 흡혈귀/뱀파이어, 미라, 좀비, 용/드래곤, 유니콘, 램프의 요정, 무인도, 우주 정거장, 순간 이동`
};
// 과학책에 나오는, 그리기 쉬운 것들. 설명을 비우면 단원 제시어의 설명을 가져와요
const FREE_SCI = `태양|1
달|1|지구 둘레를 도는 위성|
보름달|1
초승달|1
상현달|2
토성|1
목성|2
화성|2
지구|1|우리가 사는 행성|
혜성|2
소행성|3
월식|2
일식|2
흑점|3
은하수|2
북극성|2
별자리|1|밝은 별을 이어 모양을 떠올린 것|
망원경|1|멀리 있는 물체를 크게 보는 도구|천체 망원경
인공위성|1
로켓|1
우주복|2|우주에서 몸을 지켜 주는 옷|
비커|1|액체를 담거나 섞을 때 쓰는 실험 기구|
시험관|1|적은 양의 물질을 넣는 길쭉한 유리관|
삼각 플라스크|1|바닥이 넓은 삼각형 모양의 유리 기구|플라스크,삼각플라스크
스포이트|1|액체를 조금씩 옮길 때 쓰는 도구|스포이드
알코올램프|1|알코올을 태워 물질을 가열하는 기구|알콜램프,알코올 램프
눈금실린더|2|액체의 부피를 재는 기구|메스실린더
깔때기|2|좁은 입구에 액체를 부을 때 쓰는 도구|
핀셋|2|작은 물체를 집는 도구|
온도계|1
현미경|1
돋보기|1
나침반|1
막대자석|1
말굽자석|1|말굽처럼 구부러진 자석|
전구|1
건전지|1|전기 회로에 전기를 공급하는 물건|배터리,전지
스위치|2|전기 회로를 잇거나 끊는 장치|
용수철|1
도르래|2|바퀴에 줄을 걸어 물체를 들어 올리는 도구|
지레|2|받침점으로 물체를 쉽게 들어 올리는 막대|
저울|2|물체의 무게나 질량을 재는 도구|양팔저울
보안경|1|실험할 때 눈을 지키는 안경|
실험복|1|실험할 때 입는 하얀 옷|실험 가운,실험가운
화산|1
용암|2|땅 위로 흘러나온 마그마|
지진|1
화석|1
공룡|1|아주 오래전 지구에 살았던 동물|
빙하|2
태풍|1
번개|1
무지개|1
구름|1
이슬|2
프리즘|2
볼록 렌즈|2
오목 렌즈|2
그림자|1|빛이 물체에 가려 생기는 어두운 부분|
세포|2
버섯|1
고사리|2
뿌리|1
씨앗|1|싹이 터서 새 식물이 되는 것|씨
새싹|1|씨앗에서 막 돋아난 어린 식물|
열매|2
광합성|3
심장|1
폐|2
뇌|1|생각하고 몸을 조절하는 기관|
뼈|1|몸을 지탱하는 단단한 부분|
눈|2|빛을 받아들여 보는 감각 기관|
귀|1|소리를 듣는 감각 기관|
갈비뼈|2
적혈구|3
DNA|2
염색체|3
쌍둥이|2
풍선|1
열기구|1
주사기|1
얼음|1
드라이아이스|3
양초|1||초,촛불
잠수함|1
구명조끼|2
비눗방울|1
원자|3
물 분자|3
풍력 발전|2|바람의 힘으로 전기를 만드는 발전|풍차,풍력 발전기
태양광 발전|3
전자석|3
스피커|2
롤러코스터|2
블랙홀|3|빛도 빠져나오지 못할 만큼 중력이 강한 천체|
블루문|3|한 달에 두 번째로 뜨는 보름달|`;
const FREE_UNITS = (() => {
  const E = {}; UNITS.forEach(u => u.words.forEach(w => { E[w.w] = E[w.w] || w; })); const K1 = '자유|과학 그림 단어', K2 = '자유|일상 단어';
  const sci = FREE_SCI.split('\n').map(l => { const [w, lv, e, al] = l.split('|'), o = E[w] || {}; return { w, lv: +lv, e: e || o.e || '', al: [...(al ? al.split(',') : []), ...(o.al || [])], unit: K1 }; });
  const has = new Set(), day = Object.entries(FREE_SRC).flatMap(([lv, t]) => t.split('\n').flatMap(l => { const i = l.indexOf(':'), c = l.slice(0, i).trim(); return l.slice(i + 1).split(',').map(x => { const [w, ...al] = x.trim().split('/'); return { w, lv: +lv, e: c, al, unit: K2 }; }); })).filter(x => !has.has(norm(x.w)) && has.add(norm(x.w)));
  return [{ key: K1, grade: '자유', name: '과학 그림 단어', words: sci }, { key: K2, grade: '자유', name: '일상 단어', words: day }];
})();
UNITS.push(...FREE_UNITS);

function freeSetup(cur, done, back) {
  only('setup'); const c = Object.assign({ kind: 0, rounds: 10, sec: 60 }, store.get('fcfg') || {}, cur || {}), el = $('#setup');
  const seg = (id, o, v) => `<div class="seg" id="${id}">${o.map(([a, b]) => `<button data-v="${a}" aria-pressed="${v === a}">${b}</button>`).join('')}</div>`;
  el.innerHTML = `<header><button class="back" id="bk">뒤로</button><h1>자유 모드</h1></header><div class="card set fset"><p class="tip" style="font-size:17px">쉬는 시간에 우리끼리! 방을 만들고 친구들에게 방 번호를 알려 주세요. 2명부터 할 수 있어요.</p>
    <div><h3>어떤 단어로 할까요?</h3>${seg('kd', [[0, '모두 섞어서'], [1, '과학 그림 단어'], [2, '일상 단어']], c.kind)}</div><div><h3>문제 수</h3>${seg('rn', [[5, '5'], [10, '10'], [15, '15'], [20, '20']], c.rounds)}</div><div><h3>그리는 시간</h3>${seg('sc', [[40, '40초'], [60, '60초'], [80, '80초']], c.sec)}</div><p class="msg" id="sm" role="status"></p><button class="btn p big" id="mk2">${done ? '이대로 바꾸기' : '방 만들기'}</button></div><div class="credit">made by 한광여중 이상민<br><small>악기 소리: FluidR3 GM (Frank Wen), CC BY 3.0</small></div>`;
  const upd = () => $('#sm').textContent = `한 판에 ${Math.max(2, Math.round(c.rounds * (c.sec * .55 + 14) / 60))}분쯤 걸려요.`; upd();
  [['kd', 'kind'], ['rn', 'rounds'], ['sc', 'sec']].forEach(([id, k]) => $('#' + id).onclick = e => { const b = e.target.closest('button'); if (!b) return; c[k] = +b.dataset.v; $$('button', $('#' + id)).forEach(x => x.setAttribute('aria-pressed', x === b)); upd(); });
  $('#bk', el).onclick = () => back ? back() : home();
  $('#mk2').onclick = () => { store.set('fcfg', c); const cfg = { ...c, units: FREE_UNITS.filter((_, i) => !c.kind || c.kind === i + 1).map(u => u.key), lv: [1, 2, 3], team: 0, items: true, hint: true, auto: true, own: [], cls: '', order: true }; done ? done(cfg) : freeCreate(cfg); };
}
function freeCreate(cfg) {
  look({}, 'free', async v => {
    if (PREVIEW) return runDemo(cfg, v, true);
    try {
      const db = await connect(), old = store.get('froom'), id = uid();
      // 예전에 내가 만든 방이 비어 있으면 치워요
      if (old) wait(db.get(old + '/on')).then(x => x || db.set(old, null)).catch(() => {});
      let code; for (let i = 0; i < 6; i++) { code = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000); if (!await wait(db.get(code + '/at'))) break; }
      await wait(db.set(code + '/at', db.now())); store.set('froom', code); store.set('in', { code, uid: id }); FreeRoom(db, code, { uid: id, ...v }, cfg);
    } catch (e) { home('방을 만들지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.'); }
  }, () => freeSetup());
}
// 방장: 진행을 맡고, 이어받을 수 있게 진행 상황을 적어 둬요. 기기가 잠들었다 깨면 방장이 바뀌었는지 먼저 확인해요
function Captain(db, code, me, cfg, saved, inked, lost) {
  const R = p => code + '/' + p, W = R('feed/cap/who'); let last = Date.now(), sus = false, dead = false, t = 0, ph = '', wl = null, api = null;
  const claim = () => db.set(W, { u: me, k: 'cap' }), write = () => { clearTimeout(t); t = 0; if (api && !dead) return db.set(R('feed/sav/s'), { u: me, k: 'sav', g: JSON.stringify(api.G) }).catch(() => {}); };
  if (saved) saved.cfg.cap = me; else cfg = { ...cfg, cap: me };
  api = Game(db, code, saved ? saved.cfg : cfg, G => { if (!t && !dead) t = setTimeout(write, 1200); if (G.ph !== ph) { ph = G.ph; if (api) write(); if (ph === 'show') Sfx.play(G.hit ? 'hit' : 'end'); else if (ph === 'end') Sfx.play('win'); } }, saved, inked, () => dead || sus || Date.now() - last > 5000);
  api.onReact((u, v) => db.push(R('feed/' + api.G.rid), { u, k: 'rx', t: String(v), at: db.now() })); claim(); write();
  const drop = () => { if (dead) return; end(); lost(); };
  const off = db.on(W, v => { if (v && v.u !== me) setTimeout(drop, 0); });
  const lock = () => { if (!dead && !document.hidden && navigator.wakeLock) navigator.wakeLock.request('screen').then(x => wl = x).catch(() => {}); }; lock(); document.addEventListener('visibilitychange', lock);
  const iv = setInterval(() => {
    const n = Date.now(); if (n - last > 5000 && !sus) { sus = true; db.get(W).then(v => { if (v && v.u !== me) drop(); else { sus = false; last = Date.now(); } }).catch(() => { sus = false; }); return; } if (!sus) last = n;
    const G = api.G, s = (G.end - db.now()) / 1000, m = api.mult(), a = m === 3 ? 'last' : m === 2 ? 'gold' : 'play'; Bgm.set(G.left ? '' : { lobby: 'lobby', yard: 'lobby', vote: 'lobby', end: 'end', show: 'show', pick: m > 1 ? a : 'pick', draw: s > 15 ? a : a === 'play' ? 'rush' : a + 'rush' }[G.ph]);
  }, 700);
  function end() { dead = true; clearTimeout(t); clearInterval(iv); off(); api.stop(); Bgm.stop(); document.removeEventListener('visibilitychange', lock); if (wl) wl.release().catch(() => {}); }
  return { api, end, write, again(c) { api.again(c ? { ...c, cap: me } : null); claim(); write(); } };
}
let FR = null;
function FreeRoom(db, code, me, cfg) {
  const u = me.uid, R = p => code + '/' + p; let cap = null, S = null, on = null, since = 0, busy = false, offs = [], iv = 0, shut = false; only('stu'); if (store.get('bgm') == null) Bgm.cycle(); if (FR) FR.close();
  const inked = id => S1 ? S1.inked(id) : true, lost = () => { cap = null; since = 0; toast('방장이 다른 친구로 바뀌었어요.'); S1 && S1.refresh(); };
  if (cfg) cap = Captain(db, code, u, cfg, null, inked, lost);
  const self = FR = {
    get api() { return cap && cap.api; }, code, again: c => cap && cap.again(c),
    close() { if (shut) return; shut = true; clearInterval(iv); offs.forEach(f => f()); if (cap) cap.end(); cap = null; if (FR === self) FR = null; },
    // 나가기: 남은 친구가 있으면 이어서 하고, 내가 마지막이면 방을 지워요
    async leave() { const solo = !Object.keys(on || {}).some(x => x !== u), c = cap; if (c && !solo) await Promise.race([c.write(), new Promise(r => setTimeout(r, 1500))]); self.close(); S1 && S1.stop(); S1 = null; store.set('in', null); if (solo) db.set(code, null).catch(() => {}); endDemo(); home(); },
    set(v) { if (S && S.cap !== v.cap) since = 0; S = v; }, menu() { freeMenu(self, S); }, setup() { freeSetup(null, c => { only('stu'); self.again(c); if (demo) demoBar('stu'); }, () => { only('stu'); if (demo) demoBar('stu'); }); }, qr: () => freeQr(db, code)
  };
  S1 && S1.stop(); S1 = Student($('#stu'), db, code, me, { free: self, look: (m, c, cb) => look(m, 'free', v => { only('stu'); if (demo) demoBar('stu'); cb(v); }) });
  offs.push(db.on(R('on'), v => { on = v || {}; }));
  // 방장이 나갔거나 멈췄으면 순서대로 이어받아요
  async function take(old) {
    busy = true; try {
      const w = await wait(db.get(R('feed/cap/who')), 5000); if (w && w.u !== old && w.u !== u) return; await db.set(R('feed/cap/who'), { u, k: 'cap' }); await new Promise(r => setTimeout(r, 900));
      const x = await wait(db.get(R('feed/cap/who')), 5000); if (!x || x.u !== u || shut) return; const s = await wait(db.get(R('feed/sav/s')), 5000); if (!s || shut || cap) return;
      cap = Captain(db, code, u, null, JSON.parse(s.g), inked, lost); if (old !== u) toast('방장이 나가서 내가 방장이 됐어요!'); S1 && S1.refresh();
    } catch (e) {} finally { busy = false; since = 0; }
  }
  iv = setInterval(() => {
    if (cap || busy || !S || !on || !on[u] || document.hidden) { since = 0; return; } if (S.cap === u) return take(u);
    const gone = !on[S.cap], stuck = !S.left && ['pick', 'draw', 'show', 'vote'].includes(S.ph) && db.now() > S.end + 4000; if (!gone && !stuck) { since = 0; return; }
    since = since || Date.now(); const i = Object.keys(on).filter(x => x !== S.cap).sort().indexOf(u); if (i >= 0 && Date.now() - since > 1500 + i * 3500) take(S.cap);
  }, 500);
  return self;
}
const freeBox = h => { $$('.fmo').forEach(x => x.remove()); const m = document.createElement('div'); m.className = 'modal fmo'; m.innerHTML = `<div role="dialog" aria-modal="true">${h}</div>`; document.body.append(m); m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-x]')) m.remove(); }); return m; };
function freeQr(db, code) {
  const m = freeBox(`<div class="qr" style="padding:0;text-align:center"><p>카메라로 찍거나 방 번호를 넣어요</p><div id="fq"></div><div class="n">${db.local ? '체험판' : code}</div><button class="btn b" data-x>닫기</button></div>`), q = $('#fq', m);
  if (db.local) { q.innerHTML = '<p>체험판에서는 가상의 친구들이 대신 들어와요.</p>'; return; } loadScript('lib/ppt-share/qrcode.min.js').then(() => { new QRCode(q, { text: location.origin + location.pathname + '?r=' + code, width: 560, height: 560, correctLevel: QRCode.CorrectLevel.M }); q.removeAttribute('title'); }).catch(() => {});
}
function freeMenu(F, S) {
  const a = F.api, G = a && a.G, live = S && ['pick', 'draw', 'show'].includes(S.ph), ps = a ? a.online().filter(x => x !== G.cfg.cap) : [];
  const m = freeBox(`<h2>${a ? '방장 메뉴' : '메뉴'}</h2><p>방 번호 <b>${F.code === '000000' ? '체험판' : F.code}</b></p><div class="acts">${a && live ? `<button class="btn" id="a1" data-x>${G.left ? '계속하기' : '잠깐 멈춤'}</button>${S.ph === 'show' ? '' : '<button class="btn" id="a2" data-x>이 문제 넘기기</button>'}<button class="btn" id="a3" data-x>여기서 마무리</button>` : ''}<button class="btn" id="a4">친구 부르기</button>${a ? `<button class="btn" id="a5">${Bgm.label}</button>` : ''}<button class="btn" id="a6" data-x>방에서 나가기</button></div>${ps.length ? `<h3>친구 내보내기</h3><p class="tip">장난치거나 나쁜 그림을 그리는 친구가 있을 때만 써요.</p><div class="acts">${ps.map(x => `<button class="btn" data-out="${esc(x)}">${esc(G.P[x].n)}</button>`).join('')}</div>` : ''}<button class="btn b" data-x>닫기</button>`);
  const c = (i, f) => { const b = $('#' + i, m); if (b) b.addEventListener('click', f); }; c('a1', () => a.pause()); c('a2', () => a.skip()); c('a3', () => a.wrap()); c('a4', () => F.qr()); c('a5', e => { Bgm.cycle(); e.target.textContent = Bgm.label; }); c('a6', () => F.leave());
  $$('[data-out]', m).forEach(b => { b.onclick = () => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent += ' 내보낼까요?'; b.classList.add('p'); return; } a.kick(b.dataset.out); m.remove(); toast('내보냈어요.'); }; });
}
