// 학생 기록 — 이 기기의 브라우저에만 저장해요. 태블릿을 여러 반이 함께 써도 학년도·반·번호로 나뉘어 섞이지 않아요.
const TITLES = [null, ['정답왕', '가장 많이 맞힌 학생'], ['번개손', '가장 빨리 맞힌 학생'], ['연승왕', '가장 길게 연속으로 맞힌 학생'], ['오늘의 화가', '명화로 뽑힌 학생'], ['족집게 화가', '친구들이 가장 많이 알아본 그림을 그린 학생'], ['도전왕', '가장 많이 답을 써 본 학생'], ['응원단장', '반응을 가장 많이 보낸 학생'], ['연승 브레이커', '친구의 연승을 끊은 학생']];
const ITEMS = [null, ['먹물', '상위권 친구 한 명의 화면을 3초 동안 가려요'], ['얼음', '1등 친구의 답 보내기를 3초 동안 막아요'], ['돋보기', '다음 힌트를 나만 미리 봐요']];
const stampN = r => r.u.length;
// 열리는 의상: 단원 도장은 대단원 게임을 끝까지 하면 하나씩 받아요
const UNLOCK = [
  ['item', 9, r => stampN(r) >= 1, '단원 도장 1개'], ['hat', 13, r => stampN(r) >= 2, '단원 도장 2개'], ['top', 12, r => stampN(r) >= 3, '단원 도장 3개'], ['bg', 8, r => stampN(r) >= 4, '단원 도장 4개'], ['hat', 17, r => stampN(r) >= 5, '단원 도장 5개'], ['top', 13, r => stampN(r) >= 7, '단원 도장 7개'],
  ['hat', 16, r => r.k >= 10, '정답 모두 10개'], ['hat', 14, r => r.t[2], '번개손 칭호'], ['hat', 15, r => r.t[3], '연승왕 칭호'], ['item', 10, r => r.t[4], '오늘의 화가 칭호'], ['item', 11, r => r.t[1], '정답왕 칭호'], ['bg', 9, r => r.t[6] || r.t[7], '도전왕이나 응원단장 칭호'], ['hat', 18, r => r.f >= 1, '숲 축제 1번']];
const lockOf = (key, i, r) => { const x = UNLOCK.find(a => a[0] === key && a[1] === i); return x && !x[2](r) ? x[3] : ''; };
const schoolYear = () => { const d = new Date(); return d.getFullYear() - (d.getMonth() < 2 ? 1 : 0); };
const recKey = (cls, no) => { if (cls === 'demo') return 'rec_demo'; const n = parseInt(no, 10); return n ? `rec_${schoolYear()}_${cls || 'x'}_${n}` : ''; };
const recGet = key => { const r = key && store.get(key) || {}; return { g: 0, k: 0, t: {}, u: [], n: '', c: '', tt: 0, last: '', news: null, f: 0, ...r }; };
// 한 판이 끝나면 한 번만 더해요. 새로 얻은 것을 돌려줘요
function recAdd(key, S, u, my) {
  if (!key) return null; const r = recGet(key); if (r.last === S.gid) return r.news;
  const had = UNLOCK.map(x => !!x[2](r)), news = { t: [], u: [], o: [] }; r.last = S.gid; r.g++; r.k += my.k; if (S.fo && S.fo[2]) r.f++; r.n = my.n; r.c = my.c;
  (S.tt || []).filter(x => x[0] === u).forEach(x => { r.t[x[1]] = (r.t[x[1]] || 0) + 1; news.t.push(x[1]); }); (S.un || []).forEach(x => { if (!r.u.includes(x)) { r.u.push(x); news.u.push(x); } });
  UNLOCK.forEach((x, i) => { if (!had[i] && x[2](r)) news.o.push(i); }); r.news = news; store.set(key, r); return news;
}
const chip = t => TITLES[t] ? `<i class="ti">${TITLES[t][0]}</i>` : '';
const clsName = c => /^\d-\d+$/.test(c || '') ? c.replace('-', '학년 ') + '반' : '';
const RX = [
  '<svg viewBox="0 0 48 48"><path d="M24 42C4 28 4 10 15 8Q22 7 24 15Q26 7 33 8C44 10 44 28 24 42Z" fill="#ff5a7a" stroke="#2a2036" stroke-width="3" stroke-linejoin="round"/></svg>',
  '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" fill="#ffd23f" stroke="#2a2036" stroke-width="3"/><path d="M12 20Q16 14 20 20M28 20Q32 14 36 20" fill="none" stroke="#2a2036" stroke-width="3" stroke-linecap="round"/><path d="M13 27H35Q33 38 24 38Q15 38 13 27Z" fill="#c22f3e" stroke="#2a2036" stroke-width="3" stroke-linejoin="round"/></svg>',
  '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" fill="#5cc4ff" stroke="#2a2036" stroke-width="3"/><path d="M18 19Q18 12 24 12Q31 12 31 19Q31 23 24 26V29" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="36" r="3" fill="#fff"/></svg>',
  '<svg viewBox="0 0 48 48"><path d="M24 4L30 17L44 19L34 29L36 43L24 36L12 43L14 29L4 19L18 17Z" fill="#ffd23f" stroke="#2a2036" stroke-width="3" stroke-linejoin="round"/></svg>'];
const RXN = ['좋아요', '웃겨요', '모르겠어요', '멋져요'];
const ITI = ['', '<svg viewBox="0 0 48 48"><path d="M24 5Q39 7 38 21Q46 23 43 33Q38 45 25 41Q11 46 6 34Q3 24 11 20Q9 7 24 5Z" fill="#2a2036"/><circle cx="17" cy="19" r="4" fill="#fff" opacity=".7"/></svg>',
  '<svg viewBox="0 0 48 48"><path d="M24 4L42 14V34L24 44L6 34V14Z" fill="#9be4ff" stroke="#2a2036" stroke-width="3" stroke-linejoin="round"/><path d="M6 14L24 24L42 14M24 24V44" fill="none" stroke="#fff" stroke-width="3"/></svg>',
  '<svg viewBox="0 0 48 48"><path d="M30 30L42 42" stroke="#2a2036" stroke-width="8" stroke-linecap="round"/><circle cx="20" cy="20" r="14" fill="#d6f3ff" stroke="#2a2036" stroke-width="4"/><path d="M13 18Q15 12 21 12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>'];
