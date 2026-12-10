// =====================================================================
// 타워 오브 사이언스 — 과학 수호탑 로그라이크 카드 디펜스   (made by 한광여중 이상민)
// =====================================================================
'use strict';
const W = 960, H = 640, CAP = 120, WARN = 90;
const TX = 480, TY = 320;                 // 수호탑 위치 (논리 좌표)
const CRY_H = 172;                        // 수정(발사 지점) 높이
const ROUND_TIME = 30, BOSS_TIME = 50, FINAL_TIME = 100, SPAWN_TIME = 22, QUIZ_TIME = 15;
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = n => n >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1) + 'K' : Math.round(n).toString();
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------------- 트랙(원형 순환 경로) ----------------
const RT = 290;                              // 트랙 반지름 (탑 중심 기준)
const TRACK_LEN = Math.PI * 2 * RT;
const START_D = 0;                           // 맨 뒤쪽(화면 위) 포탈
function trackPos(d, off = 0) {
  const a = d / RT - Math.PI / 2, r = RT + off;
  return { x: TX + Math.cos(a) * r, y: TY + Math.sin(a) * r };
}
// ---------------- 카드 정의 ----------------
const MAXLV = 8;
const CARDS = {
  ice:   { name: '빙결 화살', type: '공격 스킬', icon: '❄️', col: '#7fd8ff', desc: l => `관통 화살 ${1 + Math.floor(l / 3)}발 · 피해 공격력×${(0.7 + 0.22 * l).toFixed(2)} · 40% 둔화 · ⚗️화염·번개와 반응` },
  fire:  { name: '화염구', type: '공격 스킬', icon: '🔥', col: '#ff8a3d', desc: l => `폭발 화염구 ${1 + Math.floor(l / 4)}발 · 범위 피해 공격력×${(1.2 + 0.38 * l).toFixed(2)}` },
  corpse:{ name: '시체 폭발', type: '공격 스킬', icon: '💀', col: '#b6ff5a', desc: l => `처치 시 ${20 + 5 * l}% 확률로 폭발 · 주변에 공격력×${(0.6 + 0.12 * l).toFixed(2)} 피해` },
  orb:   { name: '수호 구체', type: '공격 스킬', icon: '🔮', col: '#c79bff', desc: l => `트랙을 도는 구체 ${1 + Math.floor((l + 1) / 2)}개 · 접촉 피해 공격력×${(0.5 + 0.16 * l).toFixed(2)}` },
  chain: { name: '연쇄 번개', type: '공격 스킬', icon: '⚡', col: '#fff36a', desc: l => `${2 + l}회 튀는 번개 · 피해 공격력×${(0.6 + 0.2 * l).toFixed(2)}` },
  atk:    { name: '공격력', type: '기본 능력치', icon: '⚔️', col: '#ff6a6a', desc: l => `공격력 +${12 * l}%` },
  aspd:   { name: '공격 속도', type: '기본 능력치', icon: '💨', col: '#7cffb2', desc: l => `공격 속도 +${8 * l}%` },
  crit:   { name: '치명타 확률', type: '기본 능력치', icon: '🎯', col: '#ff9ad5', desc: l => `치명타 확률 +${5 * l}% (최대 60%)` },
  critdmg:{ name: '치명타 피해', type: '기본 능력치', icon: '💥', col: '#ffb347', desc: l => `치명타 피해 +${20 * l}%` },
  proj:   { name: '투사체 증가', type: '기본 능력치', icon: '🏹', col: '#9fe8ff', desc: l => `기본 공격·스킬 투사체 +${Math.ceil(l / 2)}` },
  area:   { name: '범위 증가', type: '기본 능력치', icon: '🌀', col: '#a1a8ff', desc: l => `폭발·구체·번개 범위 +${8 * l}%` },
  cdr:    { name: '쿨타임 감소', type: '기본 능력치', icon: '⏳', col: '#d0ff8a', desc: l => `스킬 쿨타임 -${5 * l}%` },
  luck:   { name: '행운', type: '보조', icon: '🍀', col: '#6dff8f', desc: l => `카드 프리즘 확률 +${2 * l}%p` },
  weak:   { name: '약점 노출', type: '보조', icon: '🎯', col: '#ff6a9a', desc: l => `${20 + 5 * l}% 확률로 표식 · 표식 대상 받는 피해 +${8 + 3 * l}% · ⚗️시체 폭발과 반응` },
  avenger:{ name: '복수자', type: '보조', icon: '🗡️', col: '#ff5a5a', desc: l => `같은 적 연속 타격 시 중첩당 +${3 + l}% 피해 (최대 10중첩)` },
  stim:   { name: '스팀팩', type: '보조', icon: '💉', col: '#ff8af0', desc: l => `10초마다 3초간 공격 속도 +${40 + 8 * l}%` },
  goldhunt:{ name: '황금 사냥', type: '경제', icon: '🪙', col: '#ffd34a', desc: l => `처치 골드 +${12 * l}% · 라운드 골드 +${5 * l}` },
};
const EVOS = [
  { id: 'blizzard', name: '눈보라 화살', base: 'ice', mat: 'proj', icon: '🌨️', desc: '화살 +2발, 맞힌 자리에 광역 눈보라(지속 피해·강한 둔화)' },
  { id: 'meteor', name: '유성', base: 'fire', mat: 'critdmg', icon: '☄️', desc: '주기적으로 적이 몰린 곳에 초고화력 대형 유성 낙하' },
  { id: 'chainboom', name: '연쇄 폭발', base: 'corpse', mat: 'area', icon: '🎆', desc: '처치 시 75% 확률로 폭발 · 범위·피해 1.25배 · 폭발로 죽은 적이 한 번 더 연쇄 폭발' },
  { id: 'starorbit', name: '별의 궤도', base: 'orb', mat: 'area', icon: '🌌', desc: '구체 수 2.5배 · 크기와 피해 증가' },
  { id: 'storm', name: '뇌전 폭풍', base: 'chain', mat: 'cdr', icon: '🌩️', desc: '쉬지 않고 여러 갈래 번개가 몰아침 (튕김 +4)' },
  { id: 'hunter', name: '사냥꾼의 눈', base: 'weak', mat: 'luck', icon: '👁️', desc: '모든 공격이 표식 · 표식 피해 1.4배 · 표식 대상 치명타 +15%' },
  { id: 'avatar', name: '복수의 화신', base: 'avenger', mat: 'critdmg', icon: '😈', desc: '최대 중첩 25 · 중첩당 피해 2배' },
  { id: 'berserk', name: '광전사', base: 'stim', mat: 'aspd', icon: '🩸', desc: '공격 속도 상시 +35% · 스팀팩 효과 2배' },
  { id: 'midas', name: '황금손', base: 'goldhunt', mat: 'luck', icon: '🤲', desc: '처치 골드 2배 · 라운드 골드 2배' },
];
const SKILL_SRC = { ice: '빙결 화살', fire: '화염구', corpse: '시체 폭발', orb: '수호 구체', chain: '연쇄 번개', basic: '기본 공격', blizzard: '눈보라', meteor: '유성', smite: '강타' };
const SRC_COL = { '증기 폭발': '#e8f4ff', '전류 전도': '#ffe14a', '연쇄 반응': '#d6ff3a', '과학 폭발': '#9fe8ff', '기본 공격': '#e9e6ff', '빙결 화살': '#7fd8ff', '눈보라': '#bfefff', '화염구': '#ff8a3d', '유성': '#ff4a2a', '시체 폭발': '#b6ff5a', '수호 구체': '#c79bff', '연쇄 번개': '#fff36a', '강타': '#ffcf4a' };

// ---------------- 유물 ----------------
const RELICS = {
  ring:    { name: '황금 반지', icon: '💍', price: 120, desc: '라운드 종료마다 +25 골드' },
  prismB:  { name: '프리즘의 축복', icon: '🌈', price: 200, desc: '카드 뽑기 6회마다 프리즘 등급 확정' },
  smite:   { name: '강타의 징표', icon: '🔨', price: 160, desc: '기본 공격 10타마다 3배 피해' },
  amp:     { name: '마력 증폭기', icon: '🔋', price: 220, desc: '모든 스킬 피해 +30%' },
  glasses: { name: '과학자의 안경', icon: '👓', price: 150, desc: '퀴즈 제한 시간 +5초 · 오답 1회 방어 실드(5라운드마다 충전)' },
};
const BOSSES = [
  { name: '증식하는 세균 여왕', field: '생명과학', col: '#7dff6a', gim: 'split', info: '체력 66%·33%에서 분열체 소환, 처치 시 분열' },
  { name: '강철 껍질 거인', field: '물리', col: '#9fb6d6', gim: 'shield', info: '10초마다 보호막(최대 체력 10%) 재생' },
  { name: '시간 왜곡자', field: '지구과학', col: '#6fd3ff', gim: 'blink', info: '7초마다 순간이동하며 잠시 무적' },
  { name: '역병 소환사', field: '화학', col: '#c77dff', gim: 'summon', info: '5초마다 하수인 4마리 소환' },
  { name: '혼돈의 핵', field: null, col: '#ff3d6e', gim: 'chaos', info: '보호막 + 소환 + 순간이동 (최종 보스)' },
];

// ---------------- 문제 은행 처리 ----------------
const GRADES = ['중1', '중2', '중3', '중학교 전체'];
const FIELDS = ['전체', '물리', '화학', '생명과학', '지구과학'];
const LEVELS = [{ k: 'all', t: '전체 수준' }, { k: 'easy', t: '기초·보통' }, { k: 'hard', t: '보통·도전' }];
const SET = { grade: '중학교 전체', field: '전체', level: 'all' };
function baseFilter(q, s) {
  if (s.grade === '중학교 전체') { if (!q.grade.startsWith('중')) return false; }
  else if (q.grade !== s.grade) return false;
  if (s.field !== '전체' && q.field !== s.field) return false;
  return true;
}
function levelOk(q, lv) { return lv === 'all' || (lv === 'easy' ? q.level <= 2 : q.level >= 2); }
function buildPools(s) {
  const base = SCIENCE_QUESTIONS.filter(q => baseFilter(q, s));
  let normal = base.filter(q => levelOk(q, s.level));
  if (normal.length < 5) normal = base.slice();
  let deep = base.filter(q => q.level === 3);
  if (deep.length < 3) deep = normal.slice();
  return { normal, deep, nBag: [], dBag: [] };
}
function drawQuestion(deep, field) {
  const P = G.pools;
  if (deep && field) { // 보스 단원(분야) 심화 문제
    const fp = P.deep.filter(q => q.field === field); const fb = fp.length ? fp : P.normal.filter(q => q.field === field && q.level >= 2);
    if (fb.length) { P.fBag = P.fBag || {}; let bag = P.fBag[field]; if (!bag || !bag.length) bag = P.fBag[field] = shuffle(fb.slice()); return bag.pop(); }
  }
  const pool = deep ? P.deep : P.normal, key = deep ? 'dBag' : 'nBag';
  if (!P[key].length) P[key] = shuffle(pool.slice()); // 한 바퀴 돌 때까지 중복 없이 랜덤
  return P[key].pop();
}

// ---------------- 게임 상태 ----------------
let G = null, S = {};
function newGame() {
  G = {
    maxRound: 50, round: 0, rtype: 'normal', phase: 'menu',
    gold: 80, timer: 0, spawnQ: [], spawnT: 0, roundTotal: 0, bossRound: false, bossKilledThisRound: false, bossRef: null,
    mons: [], projs: [], fx: [], texts: [], parts: [], zones: [], booms: [], bolts: [], decals: [], flash: null,
    tower: { cd: 0, hits: 0, last: null, stack: 0, aura: 0, pulse: 0, muzzle: 0 },
    know: { atk: 0, aspd: 0, crit: 0 }, cards: {}, evo: {}, relics: [], items: { rush: 0, hint: 0 },
    rushT: 0, combo: 0, maxCombo: 0, freeRerolls: 0, drawMod: 0, forcePrism: false, drawCount: 0, pendingDraws: 0,
    openCost: 50, shield: 0, shieldCd: 0, stimT: 0,
    sk: { ice: 0.5, fire: 1, chain: 0.8, meteor: 2, storm: 0.5 }, orbPhase: 0,
    quizLog: [], wrong: [], dmg: {}, total: 0, kills: 0, priority: null, speed: 1, paused: false,
    pools: buildPools(SET), settle: null, t: 0, over: false,
  };
  calcStats();
}
const lvl = k => G.cards[k] || 0;
const has = r => G.relics.includes(r);
function calcStats() {
  const k = G.know;
  S.atk = 10 * (1 + 0.12 * lvl('atk') + k.atk / 100);
  let as = 1.2 * (1 + 0.08 * lvl('aspd') + k.aspd / 100);
  if (G.evo.berserk) as *= 1.35;
  const stimOn = lvl('stim') > 0 && (G.stimT % 10) < 3;
  if (stimOn) as *= 1 + (0.4 + 0.08 * lvl('stim')) * (G.evo.berserk ? 2 : 1);
  S.stimOn = stimOn;
  S.aspd = as;
  S.crit = Math.min(0.6, 0.05 + 0.05 * lvl('crit') + k.crit / 100);
  S.critDmg = 1.5 + 0.2 * lvl('critdmg');
  S.proj = Math.ceil(lvl('proj') / 2);
  S.area = 1 + 0.08 * lvl('area');
  S.cdr = Math.min(0.4, 0.05 * lvl('cdr'));
  S.skill = has('amp') ? 1.3 : 1;
  S.markAmt = lvl('weak') ? (0.08 + 0.03 * lvl('weak')) * (G.evo.hunter ? 1.4 : 1) : 0;
  S.markCh = G.evo.hunter ? 1 : lvl('weak') ? 0.2 + 0.05 * lvl('weak') : 0;
  S.goldMul = (1 + 0.12 * lvl('goldhunt')) * (G.evo.midas ? 2 : 1);
  let lv = 0; for (const c in G.cards) lv += G.cards[c];
  S.pw = 1 + Math.min(1.3, lv / 60 + Object.keys(G.evo).length * 0.1);
  S.vis = 1 + (S.pw - 1) * 0.45;
}

// ---------------- 몬스터 ----------------
function hpFor(r) { if (G && G.maxRound === 20) r = Math.round(1 + (r - 1) * SHORTK); return 16 * Math.pow(HPG, r - 1) * (1 + Math.max(0, r - 25) * HPL) * (1 + HPB * clamp((r - 12) / 18, 0, 1)); }
let THR_LO = 18, THR_HI = 45, THR_MAX = 6, THR_N = 0.12, THR_H = 0.03;
let SHORTK = 1.62, HPG = 1.165, HPL = 0.02, HPB = 1.9, BOSSK = 1200, BOSSG = 1.16;
function makeMon(kind, extra = {}) {
  const r = G.round, b = hpFor(r) * (18 + r * 0.55) / (22 + r) * (1 + THR_H * (G.threat || 0));
  const T = {
    norm: { hp: 1, spd: 52, size: 11, gold: 1, w: 1 },
    fast: { hp: 0.6, spd: 88, size: 9, gold: 1, w: 1 },
    tank: { hp: 2.4, spd: 36, size: 14, gold: 2, w: 1 },
    elite: { hp: 5, spd: 48, size: 16, gold: 6, w: 1 },
    minion: { hp: 0.8, spd: 70, size: 9, gold: 0, w: 1 },
    wrong: { hp: 3, spd: 46, size: 13, gold: 4, w: 1 },
  }[kind];
  const hp = b * T.hp;
  const m = { kind, d: START_D + rnd(-6, 6), off: rnd(-11, 11), hp, max: hp, spd: T.spd * rnd(0.92, 1.08), size: T.size, gold: T.gold, w: T.w,
    slowT: 0, slowA: 0, mark: 0, x: 0, y: 0, hue: rnd(0, 360), sq: 0, tier: Math.min(4, Math.floor((G.round - 1) / 10)), wob: rnd(0, 6), hitFlash: 0, orbCd: {}, shield: 0, inv: 0, gt: 0, ...extra };
  const hh = kind === 'wrong' ? 265 : kind === 'fast' ? 190 : kind === 'tank' ? 25 : kind === 'minion' ? 285 : kind === 'elite' ? 350 : 120 + (m.hue % 40);
  m.col = hsl2hex(hh, 70, 55);
  const p = trackPos(m.d, m.off); m.x = p.x; m.y = p.y;
  G.mons.push(m); return m;
}
function makeBoss() {
  const idx = Math.min(4, G.round / 10 - 1);
  const B = BOSSES[idx];
  const hp = Math.max(hpFor(G.round) * 8, BOSSK * Math.pow(BOSSG, (G.maxRound === 20 ? 1 + (G.round - 1) * SHORTK : G.round) - 10)) * (idx === 4 ? 1.3 : 1);
  const m = makeMon('norm', { kind: 'boss', boss: B, hp, max: hp, spd: 26, size: 30, gold: 120 + G.round * 4, w: 10, gim: B.gim, phase: 0, gimT: 0 });
  m.d = START_D; G.bossRef = m; G.lastBoss = B;
  if (m.gim === 'shield' || m.gim === 'chaos') m.shield = hp * 0.1;
  return m;
}
function fieldCount() { let n = 0; for (const m of G.mons) n += m.w; return n; }

// ---------------- 라운드 ----------------
function startRound(type) {
  if (G.crisis && G.round > 0) unlockAch('crisis');
  G.round++; G.rtype = type; G.phase = 'battle'; G.crisis = false;
  G.bossRound = G.round % 10 === 0; G.bossKilledThisRound = false;
  const r = G.round;
  const th = G.threat || 0;
  let n = Math.floor((22 + r * 1.0) * (1 + THR_N * th));
  const q = [];
  if (G.bossRound) n = Math.floor(n * 0.5);
  for (let i = 0; i < n; i++) { const x = Math.random(); q.push(x < 0.18 && r > 2 ? 'fast' : x < 0.32 && r > 4 ? 'tank' : 'norm'); }
  if (type === 'hard') for (let i = 0; i < Math.ceil(n * Math.min(0.3, 0.04 + r * 0.012)); i++) q.push('elite');
  shuffle(q);
  // 지난 라운드에 틀린 문제가 '오답 몬스터'로 등장
  G.wrongPend = G.wrongPend || []; for (let i = 0; i < 2 && G.wrongPend.length; i++) q.splice(Math.floor(Math.random() * (q.length + 1)), 0, { wrong: G.wrongPend.shift() });
  G.spawnQ = q; G.roundTotal = q.length; G.spawnT = 0;
  const final = r === G.maxRound;
  G.timer = final ? FINAL_TIME : G.bossRound ? BOSS_TIME : ROUND_TIME;
  if (G.bossRound) {
    const b = makeBoss();
    banner(`⚠ ${r}라운드 보스: ${b.boss.name}`, b.boss.info + (b.boss.field ? ` · 처치하면 ${b.boss.field} 심화 문제` : '') + (final ? ' · 처치하면 승리!' : ''));
    sfx('boss');
  } else if (r > 1 && r % 10 === 1) banner(`ROUND ${r} · 몬스터 진화!`, ['', '뿔이 돋았어요', '가시 갑옷을 둘렀어요', '등에 수정 가시가 돋고 눈이 붉어졌어요', '날개가 돋은 최종 형태예요'][Math.floor((r - 1) / 10)]);
  else banner(`ROUND ${r}`);
  bgmMode(G.bossRound ? 'boss' : 'battle');
  if (G.threatUp) { G.threatUp = false; setTimeout(() => G && banner(`🔥 위협 Lv.${G.threat}!`, '수호탑이 너무 강해서 몬스터가 더 많이 몰려와요 · 처치 골드 증가'), 1400); }
  if (G.shieldCd > 0) { G.shieldCd--; if (G.shieldCd === 0 && has('glasses')) G.shield = 1; }
  hideAll(); updateHud();
}
function endRound() {
  bgmMode('calm');
  const peak = (G.fr || [])[G.round] || 0, th0 = G.threat || 0;
  if (peak < THR_LO && G.round >= 3) G.threat = Math.min(THR_MAX, th0 + 1); else if (peak > THR_HI) G.threat = Math.max(0, th0 - (peak > THR_HI + 30 ? 2 : 1));
  if ((G.threat || 0) > th0) G.threatUp = true;
  (G.rdmg || (G.rdmg = [])).push(Math.round(G.total - (G.lastTotal || 0))); G.lastTotal = G.total;
  G.phase = 'quiz';
  G.priority = null;
  openQuiz();
}

// ---------------- 피해 처리 ----------------
function addDmg(src, d) { G.dmg[src] = (G.dmg[src] || 0) + d; G.total += d; }
function hurt(m, base, src, o = {}) {
  if (m.dead || m.hp <= 0) return 0;
  if (m.inv > 0) { if (Math.random() < 0.2) popText(m.x, m.y, '무적', '#9fe8ff', 11, false, m.size * 2 + 14); return 0; }
  let d = base, crit = false;
  if (o.crit !== false) {
    const ch = S.crit + (m.mark > 0 && G.evo.hunter ? 0.15 : 0);
    if (Math.random() < ch) { d *= S.critDmg; crit = true; playS('crit', 0.42); }
  }
  if (m.mark > 0) d *= 1 + S.markAmt;
  if (o.mark && S.markCh && Math.random() < S.markCh) m.mark = 4;
  if (m.shield > 0) { const a = Math.min(m.shield, d); m.shield -= a; d -= a; addDmg(src, a); if (d <= 0) { m.hitFlash = 0.08; return a; } }
  m.hp -= d; m.hitFlash = 0.07; m.sq = 0.12; addDmg(src, d);
  const big = d > S.atk * 5;
  if (crit && (G.texts.length < 34 || m.kind === 'boss')) { popText(m.x + rnd(-6, 6), m.y, fmt(d) + '!', big ? '#ff9a3d' : '#ffd34a', (m.kind === 'boss' ? 24 : big ? 21 : 17) + (S.vis - 1) * 5, true, m.size * 2 + 12); fxHit(m.x, m.y, '#ffd34a', (16 + 8 * S.vis) * (big ? 1.4 : 1)); }
  else if (m.kind === 'boss' || (G.texts.length < 40 && Math.random() < (big ? 0.35 : 0.25))) popText(m.x + rnd(-6, 6), m.y, fmt(d), big ? '#ffb347' : SRC_COL[src] || '#fff', big ? 16 : 13, false, m.size * 2 + 8);
  if (m.hp <= 0) kill(m, src);
  return d;
}
function kill(m, src) {
  if (m.dead) return; m.dead = true; G.kills++; playS('kill', m.kind === 'boss' ? 0 : 0.25, m.kind === 'elite' ? 0.7 : 1);
  let gold = m.gold * S.goldMul * (1 + 0.06 * (G.threat || 0));
  if (gold > 0) { gold = Math.max(1, Math.round(gold)); G.gold += gold; if (m.kind === 'elite' || m.kind === 'boss') popText(m.x, m.y, '+' + gold + 'G', '#ffd34a', 15, false, m.size * 2 + 24); }
  const kc = m.kind === 'boss' ? m.boss.col : m.col || '#ffffff';
  if (G.fx.length < 120 || m.kind === 'boss') G.fx.push({ k: 'shock', x: m.x, y: m.y, R: m.size * (m.kind === 'boss' ? 6 : 2.8), c: kc, w: m.kind === 'boss' ? 14 : 4, life: 0.32, max: 0.32 });
  burst(m.x, m.y, m.kind === 'boss' ? 70 : m.kind === 'elite' ? 18 : 9, kc, m.kind === 'boss' ? 380 : 170, 0.5);
  if (G.parts.length < 850) for (let i = 0; i < (m.kind === 'boss' ? 14 : 3); i++) addP({ x: m.x, y: m.y, h: m.size, vx: rnd(-110, 110), vy: rnd(-110, 110), vh: rnd(120, 260), grav: 620, life: rnd(0.5, 0.8), c: kc, s: rnd(3, 5.5), chunk: true });
  if (gold > 0 && G.evo.midas && G.parts.length < 900) addP({ x: m.x, y: m.y, h: m.size * 2, vx: rnd(-20, 20), vy: rnd(-20, 20), vh: 200, grav: 450, life: 0.75, c: '#ffd34a', s: 5, coin: true });
  if (m.kind === 'boss') { fxFlash(0.25); for (let i = 0; i < 6; i++) G.booms.push({ x: m.x + rnd(-40, 40), y: m.y + rnd(-40, 40), t: 0.1 + i * 0.12, r: rnd(40, 80), d: 0, src: '', col: pick([kc, '#ffffff', '#ffd34a']), kind: 'fire', shake: 6 }); }
  if (m.kind === 'boss') {
    if (G.bossRef === m && G.bossRound) G.bossKilledThisRound = true;
    if (m.gim === 'split' || m.gim === 'chaos') for (let i = 0; i < 6; i++) makeMon('minion', { d: m.d + rnd(-30, 30), gold: 1 });
    if (G.bossRef === m) G.bossRef = null;
    shake(14); sfx('kill');
  }
  if (G.priority === m) G.priority = null;
  if (m.q) { (G.revengeReady = G.revengeReady || []).push(m.q); popText(m.x, m.y, '⚔ 오답 복수 기회!', '#c9a8ff', 16, true, m.size * 2 + 30); burst(m.x, m.y, 30, '#b98bff', 260, 0.8); }
  G.nova = Math.min(100, (G.nova || 0) + (m.kind === 'boss' ? 30 : m.kind === 'elite' ? 2 : 0.7));
  if (G.novaWave && src === '과학 폭발') G.novaKills = (G.novaKills || 0) + 1;
  // 시체 폭발 (폭발로 죽은 적이 또 터지는 연쇄는 깊이 제한: 기본 1단, 연쇄 폭발 진화 2단)
  const cl = lvl('corpse'), depth = (src === '시체 폭발' || src === '연쇄 반응') ? (G.boomDepth || 1) : 0;
  const maxDepth = G.evo.chainboom ? 2 : 0;
  if (cl && depth <= maxDepth && Math.random() < (G.evo.chainboom ? 0.75 : 0.2 + 0.05 * cl) * (depth ? 0.6 : 1)) {
    const chain = m.mark > 0, k = (G.evo.chainboom ? 1.25 : 1) * (chain ? 1.1 : 1) * Math.pow(0.6, depth);
    if (chain) react(m, 'chain');
    G.booms.push({ x: m.x, y: m.y, t: 0.07, r: 46 * S.area * (G.evo.chainboom ? 1.25 : 1), d: (m.max * 0.03 + S.atk * (0.6 + 0.12 * cl)) * k * S.skill, src: chain ? '연쇄 반응' : '시체 폭발', col: G.evo.chainboom ? '#a8f03a' : '#7fe04a', kind: 'toxic', shake: G.evo.chainboom ? 2 : 0, depth: depth + 1 });
  }

}

// ---------------- 원소 반응 ----------------
const REACT = {
  steam: { name: '증기 폭발', icon: '💨', col: '#e8f4ff', how: '❄ 빙결 + 🔥 화염', sci: '차갑게 언 몸이 갑자기 뜨거워지면 빠르게 기화하며 부피가 커져요 (상태 변화)' },
  shock: { name: '전류 전도', icon: '⚡', col: '#ffe14a', how: '❄ 빙결 + ⚡ 번개', sci: '서리로 젖은 몸에는 전류가 더 잘 흘러요 (전기 전도)' },
  chain: { name: '연쇄 반응', icon: '☢', col: '#d6ff3a', how: '🎯 약점 표식 + 💀 시체 폭발', sci: '한 번의 폭발이 다음 폭발을 부르며 커져요 (연쇄 반응)' },
};
function react(m, k) {
  const R = REACT[k]; G.reactCount = G.reactCount || {}; G.reactCount[k] = (G.reactCount[k] || 0) + 1;
  if (!G.reactSeen) G.reactSeen = {};
  if (!G.reactSeen[k]) { G.reactSeen[k] = true; banner(`⚗️ 원소 반응 발견! ${R.icon} ${R.name}`, `${R.how} — ${R.sci}`); }
  G.reactT = G.reactT || {};
  if ((G.reactT[k] || 0) < G.t) { G.reactT[k] = G.t + 0.35; popText(m.x, m.y, `${R.icon} ${R.name}!`, R.col, 15, true, m.size * 2 + 22); }
  playS(k === 'steam' ? 'steam' : k === 'shock' ? 'zap' : 'boom', 0.4, k === 'chain' ? 1.3 : 1.2);
  if (k === 'steam' && G.parts.length < 900) for (let i = 0; i < 6; i++) addP({ x: m.x + rnd(-10, 10), y: m.y + rnd(-10, 10), h: m.size, vx: rnd(-20, 20), vy: rnd(-20, 20), vh: rnd(40, 90), life: rnd(0.6, 1), c: '#dfe8f2', s: rnd(8, 14), smoke: true });
  if (k === 'shock') { fxHit(m.x, m.y, '#ffe14a', 26); burst(m.x, m.y, 8, '#fff36a', 180, 0.35, true, m.size); }
  if (k === 'chain') G.fx.push({ k: 'shock', x: m.x, y: m.y, R: 90, c: '#d6ff3a', w: 6, life: 0.4, max: 0.4 });
}

// ---------------- 이펙트 ----------------
const GLOWC = {};
function glowSpr(col) {
  let c = GLOWC[col]; if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.16, col); gr.addColorStop(0.42, col + '70'); gr.addColorStop(1, col + '00');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (GLOWC[col] = c);
}
function hsl2hex(h, s, l) { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return '#' + [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join(''); }
const MAXP = 1100;
let lowFx = false, frameEma = 0.016, slowT = 0;
function addP(p) { if (lowFx && Math.random() < 0.5) return; if (p.h == null) p.h = 14; if (p.vh == null) p.vh = 0; if (G.parts.length >= (lowFx ? 450 : MAXP)) G.parts.splice(0, 80); p.max = p.life; G.parts.push(p); }
function popText(x, y, t, c, s = 12, b = false, h = 34) { if (G.texts.length > 90) G.texts.shift(); const L = b ? 0.95 : 0.7; G.texts.push({ x, y, h, t, c, s, b, life: L, max: L, vh: b ? 70 : 50, vx: rnd(-10, 10) }); }
function burst(x, y, n, c, sp = 120, life = 0.6, gl = true, h = 14) {
  if (G.parts.length > 900) n = Math.ceil(n * 0.4);
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(0.3, 1) * sp; addP({ x, y, h, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vh: rnd(-0.3, 1) * sp * 0.7, life: rnd(life * 0.6, life), c, s: rnd(2, 4.5), g: gl }); }
}
function fxHit(x, y, c, r) { if (G.fx.length > 160) return; G.fx.push({ k: 'hit', x, y, c, r, rot: rnd(0, 1.57), life: 0.15, max: 0.15 }); }
function fxBoom(x, y, R, c, kind) {
  const pw = S.vis || 1, busy = G.parts.length > 800;
  G.fx.push({ k: 'boom', x, y, R: R * 1.1, c, kind, life: 0.45, max: 0.45 });
  G.fx.push({ k: 'shock', x, y, R: R * 1.3, c, w: 5 + R / 10, life: 0.4, max: 0.4 });
  const n = Math.round(Math.min(30, 8 + R / 5) * (busy ? 0.35 : 1));
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(0.35, 1) * R * 4.2; addP({ x, y, h: 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vh: rnd(0, 1) * R * 3, life: rnd(0.25, 0.55), c: i % 3 ? c : '#ffffff', s: rnd(2, 4) * pw, g: true, drag: 0.87 }); }
  if (busy) return;
  if (kind === 'fire') for (let i = 0; i < 5; i++) addP({ x: x + rnd(-R, R) * 0.4, y: y + rnd(-R, R) * 0.4, vx: rnd(-20, 20), vy: rnd(-20, 20), h: rnd(5, 25), vh: rnd(30, 70), life: rnd(0.6, 1), c: '#2a1d26', s: rnd(R * 0.22, R * 0.4), smoke: true });
  if (kind === 'toxic') for (let i = 0; i < 7; i++) addP({ x: x + rnd(-R, R) * 0.5, y: y + rnd(-R, R) * 0.5, vx: rnd(-15, 15), vy: rnd(-15, 15), h: rnd(4, 14), vh: rnd(25, 70), life: rnd(0.5, 0.9), c: '#d6ff8a', s: rnd(3, 7), bub: true });
  if (kind === 'ice') for (let i = 0; i < 8; i++) { const a = rnd(0, 6.283), v = rnd(60, 200); addP({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vh: rnd(40, 160), grav: 400, life: 0.45, c: '#e8fbff', s: rnd(4, 8), shard: true, rot: a }); }
}
function fxFlash(a, c = '#ffffff') { if (!G.flash || G.flash.a < a) G.flash = { a, c }; }
let shakeA = 0; function shake(a) { shakeA = Math.min(16, Math.max(shakeA, a)); }
let bannerT = null;
function banner(t, s = '') { const b = $('banner'); b.innerHTML = t + (s ? `<small>${s}</small>` : ''); b.style.opacity = 1; clearTimeout(bannerT); bannerT = setTimeout(() => b.style.opacity = 0, 2600); }

// ---------------- 대상 고르기 ----------------
function alive() { return G.mons.filter(m => !m.dead); }
function nearestTo(x, y, list, maxR = Infinity, ex) { let b = null, bd = maxR * maxR; for (const m of list) { if (m.dead || (ex && ex.has(m))) continue; const d = (m.x - x) ** 2 + (m.y - y) ** 2; if (d < bd) { bd = d; b = m; } } return b; }
function mainTarget(list) {
  if (G.priority && !G.priority.dead) return G.priority;
  // 가장 많이 전진한(오래 산) 몬스터보다, 탑과 가까운 순 + 보스 우선
  let b = null, bs = -1e9;
  for (const m of list) { const s = (m.kind === 'boss' ? 5000 : 0) + (m.kind === 'elite' ? 300 : 0) - Math.hypot(m.x - TX, m.y - TY); if (s > bs) { bs = s; b = m; } }
  return b;
}

// ---------------- 업데이트 ----------------
function update(dt) {
  G.t += dt; G.stimT += dt; G.battleT = (G.battleT || 0) + dt;
  G.nova = Math.min(100, (G.nova || 0) + dt * 1.2);
  novaUpdate(dt);
  // 위기(90마리 돌파)
  if (!G.crisis && fieldCount() >= WARN) { G.crisis = true; banner('🚨 위기! 몬스터 90마리 돌파', '버텨 내면 이번 라운드 문제 보상 2배!'); sfx('alarm'); }
  calcStats();
  const list = alive();
  // 스폰
  if (G.spawnQ.length) {
    G.spawnT -= dt;
    if (G.spawnT <= 0) {
      const pack = Math.min(G.spawnQ.length, 3 + Math.floor(Math.random() * 4)); // 3~6마리 무리
      for (let k = 0; k < pack; k++) { const it = G.spawnQ.pop(), ex = { d: START_D - k * 16 + rnd(-6, 6) }; const m = typeof it === 'object' ? makeMon('wrong', { q: it.wrong, ...ex }) : makeMon(it, ex); const p = trackPos(m.d, m.off); m.x = p.x; m.y = p.y; }
      G.spawnT = SPAWN_TIME / Math.max(1, G.roundTotal) * pack;
    }
  }
  // 몬스터 이동
  for (const m of G.mons) {
    if (m.dead) continue;
    if (m.slowT > 0) m.slowT -= dt; else m.slowA = 0;
    if (m.mark > 0) m.mark -= dt;
    if (m.inv > 0) m.inv -= dt;
    if (m.hitFlash > 0) m.hitFlash -= dt;
    let sp = m.spd * (1 - (m.kind === 'boss' ? m.slowA * 0.5 : m.slowA));
    if (m.kind === 'boss') bossThink(m, dt);
    m.d += sp * dt; m.wob += dt * 6;
    const p = trackPos(m.d, m.off); m.x = p.x; m.y = p.y;
  }
  towerAttack(dt, list);
  skills(dt, list);
  // 투사체
  for (const p of G.projs) {
    p.life -= dt;
    if (p.kind === 'bolt' || p.kind === 'fire') {
      if (p.tg && p.tg.dead) p.tg = nearestTo(p.x, p.y, G.mons, 260);
      if (!p.tg) { p.life = 0; continue; }
      const dx = p.tg.x - p.x, dy = p.tg.y - p.y, dd = Math.hypot(dx, dy);
      if (!p.d0) p.d0 = Math.max(1, dd);
      if (dd < p.tg.size + 4) { projHit(p, p.tg); p.life = 0; continue; }
      p.x += dx / dd * p.v * dt; p.y += dy / dd * p.v * dt;
      const fr = clamp(dd / p.d0, 0, 1), th = p.tg.size; p.h = th + (p.h0 - th) * fr + (p.kind === 'fire' ? Math.sin(fr * Math.PI) * 60 : 0);
    } else if (p.kind === 'ice') {
      p.x += p.vx * dt; p.y += p.vy * dt;
      if ((p.x - TX) ** 2 + (p.y - TY) ** 2 > 470 * 470) p.life = 0;
      p.h = Math.max(14, p.h - 260 * dt);
      for (const m of G.mons) {
        if (m.dead || p.hit.has(m)) continue;
        if ((m.x - p.x) ** 2 + (m.y - p.y) ** 2 < (m.size + 6) ** 2) {
          p.hit.add(m); hurt(m, p.dmg, '빙결 화살', { mark: true });
          m.slowT = 2; m.slowA = Math.max(m.slowA, 0.4);
          fxHit(p.x, p.y, '#dff8ff', 12 * S.vis); burst(p.x, p.y, 4, '#9fe8ff', 120, 0.35); if (G.parts.length < 800) for (let i = 0; i < 3; i++) { const a = Math.atan2(p.vy, p.vx) + rnd(-0.9, 0.9); addP({ x: p.x, y: p.y, h: p.h || 14, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, vh: rnd(40, 140), grav: 400, life: 0.35, c: '#e8fbff', s: rnd(4, 7), shard: true, rot: a }); }
          if (G.evo.blizzard && !p.zoned) { p.zoned = true; G.zones.push({ x: m.x, y: m.y, r: 62 * S.area, t: 2.6, tick: 0, dmg: S.atk * (0.9 + 0.12 * lvl('ice')) * S.skill }); }
        }
      }
    }
    p.trail.push({ x: p.x, y: p.y, h: p.h }); if (p.trail.length > 8) p.trail.shift();
    if (p.kind === 'fire' && G.parts.length < 900 && Math.random() < 0.7) addP({ x: p.x + rnd(-4, 4), y: p.y + rnd(-4, 4), h: p.h || 40, vx: rnd(-25, 25), vy: rnd(-25, 25), vh: rnd(10, 60), life: rnd(0.2, 0.4), c: pick(['#ff5a1a', '#ff9a3d', '#ffe08a']), s: rnd(3, 5) * S.vis, g: true });
  }
  G.projs = G.projs.filter(p => p.life > 0);
  // 눈보라 지대
  for (const z of G.zones) {
    z.t -= dt; z.tick -= dt;
    if (z.tick <= 0) { z.tick = 0.4; for (const m of G.mons) if (!m.dead && (m.x - z.x) ** 2 + (m.y - z.y) ** 2 < z.r * z.r) { hurt(m, z.dmg * 0.4, '눈보라', { crit: false }); m.slowT = 1; m.slowA = Math.max(m.slowA, 0.6); } }
    if (Math.random() < 0.8) { const a = rnd(0, 6.283), r = rnd(0.2, 1) * z.r; addP({ x: z.x + Math.cos(a) * r, y: z.y + Math.sin(a) * r, h: rnd(4, 50), vx: -Math.sin(a) * 90, vy: Math.cos(a) * 90, vh: rnd(-20, 20), life: 0.6, c: '#e6fbff', s: rnd(1.5, 3), g: true }); }
  }
  G.zones = G.zones.filter(z => z.t > 0);
  // 폭발 대기열 (연쇄)
  for (const b of G.booms) {
    b.t -= dt;
    if (b.t <= 0 && !b.done) {
      b.done = true;
      fxBoom(b.x, b.y, b.r, b.col, b.kind);
      if (b.meteor) playS('boom', 0.9, 0.7); else if (b.src !== '화염구') playS('boom', b.d > 0 ? 0.32 : 0.5, b.kind === 'toxic' ? 1.4 : 1);
      if (b.meteor) { fxFlash(0.1, '#ffb347'); G.decals.push({ x: b.x, y: b.y, r: b.r * 0.8, life: 2.5 }); }
      else if (b.kind === 'fire' && b.d > 0 && G.decals.length < 30) G.decals.push({ x: b.x, y: b.y, r: b.r * 0.5, life: 1.2 });
      G.boomDepth = b.depth || 1;
      if (b.d > 0) for (const m of G.mons) if (!m.dead && (m.x - b.x) ** 2 + (m.y - b.y) ** 2 < (b.r + m.size) ** 2) { const wasCold = m.slowA > 0; hurt(m, b.d, b.src, { crit: b.src !== '시체 폭발' && b.src !== '연쇄 반응' }); if (b.src === '화염구' && wasCold && !m.dead) { hurt(m, b.d * 0.8, '증기 폭발', { crit: false }); m.slowA = 0; m.slowT = 0; react(m, 'steam'); } }
      if (b.shake) shake(b.shake);
    }
  }
  G.booms = G.booms.filter(b => !b.done);
  // 번개 이펙트
  for (const l of G.bolts) l.life -= dt;
  G.bolts = G.bolts.filter(l => l.life > 0);
  for (const f of G.fx) f.life -= dt;
  G.fx = G.fx.filter(f => f.life > 0);
  for (const p of G.parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.h += p.vh * dt; if (p.grav) { p.vh -= p.grav * dt; p.vx *= 0.985; p.vy *= 0.985; if (p.h < 1) { p.h = 1; p.vh *= -0.35; p.vx *= 0.6; p.vy *= 0.6; } } else { const dr = p.drag || 0.94; p.vx *= dr; p.vy *= dr; p.vh *= dr; if (p.h < 1) { p.h = 1; p.vh = Math.abs(p.vh) * 0.3; } } }
  for (const d of G.decals) d.life -= dt; G.decals = G.decals.filter(d => d.life > 0);
  if (G.flash) { G.flash.a -= dt * 2.2; if (G.flash.a <= 0) G.flash = null; }
  if (G.tower.muzzle > 0) G.tower.muzzle -= dt;
  for (const m of G.mons) if (m.sq > 0) m.sq -= dt;
  G.parts = G.parts.filter(p => p.life > 0);
  for (const t of G.texts) { t.life -= dt; t.h += t.vh * dt; t.x += t.vx * dt; t.vh *= 0.9; t.vx *= 0.9; }
  G.texts = G.texts.filter(t => t.life > 0);
  G.mons = G.mons.filter(m => !m.dead);
  if (G.tower.aura > 0) G.tower.aura -= dt;
  // 패배 판정
  const fcn = fieldCount(); if (fcn > (G.fmax || 0)) G.fmax = fcn; G.fr = G.fr || []; if (fcn > (G.fr[G.round] || 0)) G.fr[G.round] = fcn;
  if (fcn > CAP) { gameOver(false); return; }
  // 라운드 타이머
  G.timer -= dt;
  const final = G.round === G.maxRound;
  if (final) { if (G.bossKilledThisRound) endRound(); else if (G.timer <= 0 && !G.calm) { G.calm = true; banner('💫 혼돈의 핵이 지쳤습니다!', '이제 보호막·소환·순간이동을 쓰지 않아요'); } }
  else if (G.timer <= 0) endRound();
}
function bossThink(m, dt) {
  m.gimT += dt;
  if (G.calm) return;
  const g = m.gim, chaos = g === 'chaos';
  if (g === 'split' && m.phase < 2 && m.hp / m.max < (m.phase === 0 ? 0.66 : 0.33)) {
    m.phase++; for (let i = 0; i < 8; i++) makeMon('minion', { d: m.d + rnd(-40, 10) });
    banner('🦠 세균 여왕이 분열체를 낳았습니다!'); burst(m.x, m.y, 30, '#7dff6a', 200);
  }
  if ((g === 'shield' || chaos) && m.gimT % 10 < dt) { m.shield = Math.max(m.shield, m.max * (chaos ? 0.06 : 0.1)); G.fx.push({ k: 'shock', x: m.x, y: m.y, R: 70, c: '#9fe8ff', w: 8, life: 0.6, max: 0.6 }); }
  if ((g === 'blink' || chaos) && (m.gimT + 3) % 7 < dt) {
    burst(m.x, m.y, 25, '#6fd3ff', 180); m.d += 180; m.inv = 1.5;
    const p = trackPos(m.d, m.off); burst(p.x, p.y, 25, '#6fd3ff', 180);
  }
  if ((g === 'summon' || chaos) && (m.gimT + 1.5) % 5 < dt) {
    for (let i = 0; i < (chaos ? 3 : 4); i++) makeMon('minion', { d: m.d - 10 - i * 14 });
    G.fx.push({ k: 'shock', x: m.x, y: m.y, R: 80, c: '#c77dff', w: 8, life: 0.5, max: 0.5 });
  }
  // 라운드가 지나도 안 잡히면 점점 빨라짐
  if (!G.bossRound) m.spd = Math.min(60, m.spd + dt * 0.3);
}
function towerAttack(dt, list) {
  const T = G.tower; T.cd -= dt; T.pulse += dt;
  if (T.cd > 0 || !list.length) return;
  T.cd = 1 / S.aspd;
  const main = mainTarget(list);
  const n = 1 + S.proj, used = new Set([main]);
  fireBolt(main);
  for (let i = 1; i < n; i++) { const t = pick(list); if (t) { used.add(t); fireBolt(t); } }
  playS('shot', 0.32);
}
function fireBolt(tg) {
  const T = G.tower; T.hits++; T.muzzle = 0.08;
  let d = S.atk;
  // 복수자
  const al = lvl('avenger');
  if (al) {
    if (T.last === tg) T.stack = Math.min(G.evo.avatar ? 25 : 10, T.stack + 1); else { T.stack = 0; T.last = tg; }
    d *= 1 + T.stack * (3 + al) / 100 * (G.evo.avatar ? 2 : 1);
  }
  let src = '기본 공격', big = false;
  if (has('smite') && T.hits % 10 === 0) { d *= 3; src = '강타'; big = true; }
  G.projs.push({ kind: 'bolt', x: TX, y: TY, h: CRY_H, h0: CRY_H, tg, v: 640, dmg: d, src, life: 3, trail: [], big });
}
function projHit(p, m) {
  if (p.kind === 'bolt') { playS(p.big ? 'crit' : 'hit', p.big ? 0.6 : 0.38); hurt(m, p.dmg, p.src, { mark: true }); const c = p.big ? '#ffcf4a' : boltCol(); fxHit(p.x, p.y, c, (p.big ? 22 : 11) * S.vis); burst(p.x, p.y, p.big ? 12 : 3, c, 110 * S.vis, 0.3); if (p.big) { shake(4); G.fx.push({ k: 'shock', x: m.x, y: m.y, R: 50, c: '#ffcf4a', w: 6, life: 0.3, max: 0.3 }); } }
  else if (p.kind === 'fire') {
    playS('boom', 0.45, 1.25); G.booms.push({ x: m.x, y: m.y, t: 0, r: 55 * S.area, d: p.dmg, src: '화염구', col: '#ff7a1a', kind: 'fire', shake: 2.5 });
  }
}
function skills(dt, list) {
  const cdm = 1 - S.cdr;
  // 빙결 화살
  const il = lvl('ice');
  if (il && list.length) {
    G.sk.ice -= dt;
    if (G.sk.ice <= 0) {
      G.sk.ice = 1.6 * cdm;
      const n = 1 + Math.floor(il / 3) + S.proj + (G.evo.blizzard ? 2 : 0);
      for (let i = 0; i < n; i++) {
        const t = i === 0 ? mainTarget(list) : pick(list); if (!t) continue;
        const a = Math.atan2(t.y - TY, t.x - TX) + (i ? rnd(-0.08, 0.08) : 0);
        if (i === 0) playS('ice', 0.3);
        G.projs.push({ kind: 'ice', x: TX, y: TY, h: CRY_H - 20, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560, dmg: S.atk * (0.7 + 0.22 * il) * S.skill, hit: new Set(), life: 2, trail: [] });
      }
    }
  }
  // 화염구
  const fl = lvl('fire');
  if (fl && list.length) {
    G.sk.fire -= dt;
    if (G.sk.fire <= 0) {
      G.sk.fire = 2.4 * cdm;
      const n = 1 + Math.floor(fl / 4) + S.proj;
      playS('fire', 0.4); for (let i = 0; i < n; i++) { const t = i === 0 ? mainTarget(list) : pick(list); if (t) G.projs.push({ kind: 'fire', x: TX, y: TY, h: CRY_H, h0: CRY_H, tg: t, v: 380, dmg: S.atk * (1.2 + 0.38 * fl) * S.skill, life: 3, trail: [] }); }
    }
  }
  // 유성 (진화)
  if (G.evo.meteor && list.length) {
    G.sk.meteor -= dt;
    if (G.sk.meteor <= 0) {
      G.sk.meteor = 3.5 * cdm;
      let best = list[0], bn = -1;
      for (let i = 0; i < Math.min(14, list.length); i++) { const c = pick(list); let n = 0; for (const o of list) if ((o.x - c.x) ** 2 + (o.y - c.y) ** 2 < 10000) n++; if (n > bn) { bn = n; best = c; } }
      G.fx.push({ k: 'meteor', x: best.x, y: best.y, life: 0.6, max: 0.6 });
      G.booms.push({ x: best.x, y: best.y, t: 0.6, r: 115 * S.area, d: S.atk * 9 * S.skill * (1 + 0.1 * lvl('critdmg')), src: '유성', col: '#ff5a1a', kind: 'fire', shake: 11, meteor: true });
    }
  }
  // 연쇄 번개 / 뇌전 폭풍
  const cl = lvl('chain');
  if (cl && list.length) {
    G.sk.chain -= dt;
    if (G.sk.chain <= 0) {
      const storm = G.evo.storm;
      G.sk.chain = (storm ? 0.7 : 1.8) * cdm;
      const casts = storm ? 3 : 1 + Math.floor(S.proj / 2);
      for (let c = 0; c < casts; c++) chainCast(c === 0 ? mainTarget(list) : pick(list), 2 + cl + (storm ? 4 : 0), S.atk * (0.6 + 0.2 * cl) * S.skill);
    }
  }
  // 수호 구체
  const ol = lvl('orb');
  if (ol) {
    G.orbPhase += dt * 170;
    const n = Math.round((1 + Math.floor((ol + 1) / 2)) * (G.evo.starorbit ? 2.5 : 1));
    const rad = (14 + (G.evo.starorbit ? 5 : 0)) * S.area;
    const dmg = S.atk * (0.5 + 0.16 * ol) * S.skill * (G.evo.starorbit ? 1.4 : 1);
    G.orbs = [];
    for (let i = 0; i < n; i++) {
      const p = trackPos(-G.orbPhase + i * TRACK_LEN / n, 0);
      G.orbs.push({ x: p.x, y: p.y, r: rad, d: -G.orbPhase + i * TRACK_LEN / n });
      for (const m of G.mons) {
        if (m.dead) continue;
        if ((m.x - p.x) ** 2 + (m.y - p.y) ** 2 < (rad + m.size) ** 2) {
          if ((m.orbCd[i] || 0) < G.t) { m.orbCd[i] = G.t + 0.45; playS('orb', 0.2); hurt(m, dmg, '수호 구체'); fxHit(m.x, m.y, G.evo.starorbit ? '#ffe66d' : '#d9b8ff', 12 * S.vis); }
        }
      }
    }
  } else G.orbs = [];
}
function chainCast(first, jumps, dmg) {
  if (!first) return;
  const pts = [{ x: TX, y: TY, h: CRY_H }], hit = new Set(); let cur = first, d = dmg;
  for (let j = 0; j <= jumps && cur; j++) {
    hit.add(cur); pts.push({ x: cur.x, y: cur.y, h: cur.size }); const wet = cur.slowA > 0; hurt(cur, d, '연쇄 번개', { mark: true }); if (wet && !cur.dead) { hurt(cur, d, '전류 전도', { crit: false }); react(cur, 'shock'); } fxHit(cur.x, cur.y, G.evo.storm ? '#e2ccff' : '#fff7b0', 14 * S.vis);
    d *= 0.92; cur = nearestTo(cur.x, cur.y, G.mons, 130 * S.area, hit);
  }
  playS('zap', 0.35, G.evo.storm ? 0.85 : 1);
  G.bolts.push({ pts, life: 0.24, max: 0.24, storm: !!G.evo.storm }); if (G.evo.storm) shake(1.5);
}

/*__RENDER3D__*/
// ---------------- 메인 루프 ----------------
let last = performance.now();
function loop(now) {
  const rawDt = (now - last) / 1000; let dt = Math.min(0.05, rawDt); last = now;
  // 느린 기기에서는 이펙트 양을 자동으로 줄임
  if (G && G.phase === 'battle' && !G.paused && rawDt < 0.5) { frameEma = frameEma * 0.95 + rawDt * 0.05; slowT = frameEma > 0.03 ? slowT + rawDt : Math.max(0, slowT - rawDt); if (!lowFx && slowT > 2) lowFx = true; }
  if (G && G.phase === 'battle' && !G.paused && !G.over) {
    for (let i = 0; i < G.speed && G.phase === 'battle'; i++) update(dt);
  }
  if (G && G.phase === 'quiz') quizTick();
  if (G && G.phase === 'cutscene') cutTick(dt);
  if ($('lobby').classList.contains('show')) { if (R3) { render(now); lobbyDraw(now, true); } else lobbyDraw(now); } else render(now);
  hudT -= dt; if (hudT <= 0) { hudT = 0.25; if (G) { updateHud(); } }
  sideT -= dt; if (sideT <= 0) { sideT = 0.6; if (G) renderSide(); }
  requestAnimationFrame(loop);
}
let hudT = 0, sideT = 0;

// ---------------- HUD ----------------
function updateHud() {
  $('hRound').textContent = G.round ? `${G.round}/${G.maxRound}` : `0/${G.maxRound}`;
  $('hTimer').textContent = G.phase === 'battle' ? (G.round === G.maxRound ? (G.calm ? '최종 보스 처치!' : `보스 기믹 ${Math.max(0, Math.ceil(G.timer))}초`) : `다음 웨이브 ${Math.max(0, Math.ceil(G.timer))}초`) : '정비 중';
  const fc = fieldCount(); $('hMonN').textContent = fc; $('hMon').classList.toggle('warn', fc >= WARN);
  $('hGold').textContent = Math.floor(G.gold);
  $('hCombo').textContent = G.combo;
  const tc = $('hThreat'); tc.style.display = G.threat ? '' : 'none'; $('hThreatN').textContent = G.threat || 0;
  const k = G.know, parts = [];
  if (k.atk) parts.push(`공격 +${k.atk}%`); if (k.aspd) parts.push(`공속 +${k.aspd}%`); if (k.crit) parts.push(`치명 +${k.crit}%`);
  $('hKnowT').textContent = parts.length ? '지식 버프 ' + parts.join(' · ') : '지식 버프 없음';
  const nv = G.nova || 0, nb = $('bNova'); nb.style.setProperty('--p', Math.floor(nv) + '%'); nb.textContent = nv >= 100 ? '💥 과학 폭발! (Q)' : `💥 과학 폭발 ${Math.floor(nv)}%`; nb.classList.toggle('ready', nv >= 100 && G.phase === 'battle'); nb.disabled = !(nv >= 100 && G.phase === 'battle');
  $('bSpeed').textContent = G.speed + 'x'; $('bSpeed').classList.toggle('on', G.speed > 1);
  $('bPause').textContent = G.paused ? '▶' : '❚❚';
}
let sideTab = 'dmg';
function renderSide() {
  const b = $('tabBody');
  if (sideTab === 'dmg') {
    const e = Object.entries(G.dmg).sort((a, b) => b[1] - a[1]);
    const tot = G.total || 1;
    let h = `<div class="secT">총 피해량 ${fmt(G.total)} · 처치 ${G.kills}</div>`;
    if (!e.length) h += '<div style="color:var(--dim)">아직 피해 기록이 없습니다.</div>';
    for (const [k, v] of e) { const pc = v / tot * 100; h += `<div class="dmgRow"><div class="t"><span>${k}</span><span>${fmt(v)} · ${pc.toFixed(1)}%</span></div><div class="bar"><i style="width:${pc}%;background:${SRC_COL[k] || '#a48bff'}"></i></div></div>`; }
    const tt = G.towerTier || 0, nx = TIERS[tt + 1];
    h += `<div class="secT">🏰 수호탑 ${tt + 1}단계 · ${TIERS[tt].name}</div><div style="font-size:12px;color:#cfc8f2;margin-bottom:4px">${nx ? `다음 단계까지 ${Math.max(0, nx.need - towerScore())}점 <small style="color:var(--dim)">(카드 레벨·정답·진화로 올라요)</small><div class="prog"><i style="width:${Math.min(100, (towerScore() - TIERS[tt].need) / (nx.need - TIERS[tt].need) * 100)}%"></i></div>` : '최고 단계 달성!'}</div>`;
    h += `<div class="secT">현재 탑 능력치</div><div style="font-size:12px;color:#cfc8f2;line-height:1.7">공격력 ${S.atk.toFixed(1)} · 공격 속도 ${S.aspd.toFixed(2)}/초<br>치명타 ${(S.crit * 100).toFixed(0)}% · 치명타 피해 ${(S.critDmg * 100).toFixed(0)}%<br>투사체 +${S.proj} · 범위 ${(S.area * 100).toFixed(0)}% · 쿨감 ${(S.cdr * 100).toFixed(0)}%${G.shield ? '<br>🛡 오답 방어 실드 1' : ''}</div>`;
    b.innerHTML = h;
  } else {
    let h = '<div class="secT">보유 카드</div>';
    const own = Object.keys(G.cards);
    if (!own.length) h += '<div style="color:var(--dim)">아직 카드가 없습니다.</div>';
    for (const k of own) {
      const c = CARDS[k], l = G.cards[k];
      const evo = EVOS.find(e => e.base === k && G.evo[e.id]);
      h += `<div class="cardRow"><div class="h"><span>${c.icon} ${evo ? evo.name + ' ★' : c.name}</span><span>Lv.${l}<span class="lvdots">${Array.from({ length: 8 }, (_, i) => `<i class="${i < l ? 'f' : ''}"></i>`).join('')}</span></span></div><div class="d">${c.desc(l)}${evo ? '<br>★ ' + evo.desc : ''}</div></div>`;
    }
    h += '<div class="secT">진화 도감 (메인 + 재료 모두 Lv.8)</div>';
    for (const e of EVOS) {
      const a = lvl(e.base), m = lvl(e.mat), done = G.evo[e.id];
      h += `<div class="evoRow ${done ? 'done' : ''}"><b>${e.icon} ${e.name}</b> ${done ? '✅ 각성 완료' : ''}<div style="color:var(--dim);margin-top:2px">${CARDS[e.base].name} Lv.${a}/8 + ${CARDS[e.mat].name} Lv.${m}/8</div><div class="prog"><i style="width:${(Math.min(a, 8) + Math.min(m, 8)) / 16 * 100}%"></i></div><div style="font-size:11px;color:#d8b8e8;margin-top:3px">${e.desc}</div></div>`;
    }
    b.innerHTML = h;
  }
  renderRelics();
}
function renderRelics() {
  const r = $('relics'); let h = '';
  for (const k of G.relics) h += `<div class="relic" data-tip="<b>${RELICS[k].icon} ${RELICS[k].name}</b><br>${RELICS[k].desc}">${RELICS[k].icon}</div>`;
  for (let i = G.relics.length; i < 7; i++) h += '<div class="relic empty"></div>';
  r.innerHTML = h;
}
document.addEventListener('mouseover', e => { const t = e.target.closest('[data-tip]'); const tip = $('tip'); if (t) { tip.innerHTML = t.dataset.tip; tip.style.display = 'block'; } else tip.style.display = 'none'; });
document.addEventListener('mousemove', e => { const tip = $('tip'); if (tip.style.display === 'block') { tip.style.left = Math.min(innerWidth - 250, e.clientX + 14) + 'px'; tip.style.top = Math.min(innerHeight - 80, e.clientY + 14) + 'px'; } });
$('tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; sideTab = b.dataset.t; [...$('tabs').children].forEach(x => x.classList.toggle('on', x === b)); if (G) renderSide(); };

// ---------------- 퀴즈 ----------------
let Q = null;
function openQuiz() {
  const deep = G.bossRound && G.bossKilledThisRound;
  const bf = deep && G.lastBoss ? G.lastBoss.field : null;
  const q = drawQuestion(deep, bf);
  const tl = QUIZ_TIME + (has('glasses') ? 5 : 0);
  const golden = !deep && G.round > 1 && Math.random() < 0.15;
  Q = { q, deep, golden, crisis: !!G.crisis, start: performance.now(), limit: tl, done: false, removed: [] };
  $('quiz').classList.toggle('golden', golden); $('quiz').classList.remove('revenge');
  $('qTags').innerHTML = `<span class="qtag">R${G.round} 과학 문제</span>${golden ? '<span class="qtag gold">✨ 골든 문제 — 맞히면 대박 보상!</span>' : ''}${Q.crisis ? '<span class="qtag deep">🚨 위기 보상 2배</span>' : ''}${deep ? `<span class="qtag deep">🔥 ${G.lastBoss ? G.lastBoss.name + '의 ' : '보스 '}${bf || ''} 심화 문제</span>` : ''}<span class="qtag">${q.grade}</span><span class="qtag">${q.field}</span><span class="qtag">${q.unit}</span><span class="qtag">${['', '기초', '보통', '도전'][q.level]}</span>${G.combo ? `<span class="qtag">🔥 ${G.combo}연속 정답 중</span>` : ''}`;
  $('qText').textContent = q.q;
  $('qCh').innerHTML = q.choices.map((c, i) => `<button class="ch" data-i="${i}"><span class="n">${i + 1}</span><span>${esc(c)}</span></button>`).join('');
  [...$('qCh').children].forEach(b => b.onclick = () => answer(+b.dataset.i));
  $('qRes').className = 'qres'; $('qRes').innerHTML = '';
  $('bQNext').style.display = 'none';
  $('bHint').style.display = ''; $('bHint').disabled = !G.items.hint; $('bHint').textContent = `💡 힌트 찬스 (${G.items.hint})`;
  $('qInfo').textContent = has('glasses') ? '👓 과학자의 안경 +5초' + (G.shield ? ' · 🛡 실드 1' : '') : (G.shield ? '🛡 실드 1' : '');
  showOv('quiz');
}
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function quizTick() {
  if (!Q || Q.done || Q.pauseAt) return;
  const el = (performance.now() - Q.start) / 1000, rem = Math.max(0, Q.limit - el);
  $('qBar').style.width = (rem / Q.limit * 100) + '%';
  $('qTimer').classList.toggle('low', rem < 5);
  $('qSec').textContent = rem.toFixed(1) + '초';
  if (rem <= 0) answer(-1);
}
$('bHint').onclick = () => {
  if (!Q || Q.done || !G.items.hint) return;
  G.items.hint--;
  const wrong = shuffle([0, 1, 2, 3].filter(i => i !== Q.q.answer)).slice(0, 2);
  wrong.forEach(i => { const b = $('qCh').children[i]; b.classList.add('gone'); b.disabled = true; });
  $('bHint').disabled = true; $('bHint').textContent = '💡 힌트 사용됨';
};
document.addEventListener('keydown', e => {
  if ($('quiz').classList.contains('show') && Q) {
    if (!Q.done && e.key >= '1' && e.key <= '4') { const b = $('qCh').children[+e.key - 1]; if (!b.disabled) answer(+e.key - 1); }
    else if (Q.done && (e.key === 'Enter' || e.key === ' ')) $('bQNext').click();
  }
  if (e.key === ' ' && G && G.phase === 'battle') { e.preventDefault(); G.paused = !G.paused; }
  if (e.key === 'Escape') { if ($('lobby').classList.contains('show')) { if (!$('vHome').classList.contains('show')) showView('vHome'); } else if ($('confirm').classList.contains('show')) closeConfirm(); else askHome(); }
});
function answer(i) {
  if (Q.done) return; Q.done = true;
  const q = Q.q, ok = i === q.answer, el = (performance.now() - Q.start) / 1000, rem = Math.max(0, Q.limit - el);
  [...$('qCh').children].forEach((b, k) => { b.disabled = true; if (k === q.answer) b.classList.add('ok'); else if (k === i) b.classList.add('no'); });
  if (Q.revenge) { revengeResult(ok, i, q); return; }
  G.quizLog.push({ id: q.id, ok, field: q.field, unit: q.unit, grade: q.grade, deep: Q.deep, round: G.round });
  const lines = [];
  let blocked = false;
  if (ok) {
    G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo);
    const mul = Q.crisis ? 2 : 1;
    G.know.atk += 8 * mul; G.know.aspd += 3 * mul;
    lines.push(`⚔ 타워 영구 강화: 공격력 +${8 * mul}%, 공격 속도 +${3 * mul}%${mul > 1 ? ' (위기 보상 2배!)' : ''}`);
    const gold = (15 + G.round + Math.round(rem * 2)) * mul;
    G.gold += gold; lines.push(`💰 보너스 골드 +${gold} (스피드 보너스 포함)`);
    if (Q.golden) { G.forcePrism = true; G.bonusDraw = 1; const gg = 60 + G.round * 4; G.gold += gg; lines.push(`✨ 골든 문제 정답! 프리즘 카드 확정 + 카드 한 번 더 + 골드 +${gg}`); }
    if (G.combo >= 10) unlockAch('combo10');
    G.drawMod = 15; lines.push('🃏 다음 카드: 골드·프리즘 확률 +15%');
    if (G.combo % 3 === 0) { G.freeRerolls++; G.know.crit = Math.min(40, G.know.crit + 2); lines.push(`🔥 ${G.combo}연속 정답! 무료 다시 뽑기 +1, 치명타 확률 +2%`); }
    if (G.combo % 5 === 0) { G.forcePrism = true; G.know.atk += 10; lines.push('💡 천재의 번뜩임! 이번 카드 뽑기 프리즘 100% 확정 + 공격력 +10%'); }
    G.tower.aura = 2; burst(TX, TY, 50, '#ffe08a', 220, 1, true, 170); sfx('ok'); checkTowerTier();
  } else {
    if (G.shield > 0) {
      G.shield = 0; G.shieldCd = 5; blocked = true;
      lines.push('🛡 과학자의 안경 실드가 오답을 막았습니다! 콤보 유지 (5라운드 뒤 재충전)');
      G.drawMod = 0;
    } else {
      if (G.combo >= 3) lines.push(`💔 ${G.combo}연속 정답 콤보가 끊겼습니다.`);
      G.combo = 0; G.drawMod = -20;
      lines.push('🃏 추가 강화 없음 · 다음 카드는 실버 등급 확률이 높아집니다');
    }
    lines.push('📒 오답 노트에 기록했습니다');
    G.wrong.push({ ...q, chosen: i, round: G.round, deep: Q.deep });
    (G.wrongPend = G.wrongPend || []).push(q); lines.push('👾 이 문제는 다음 라운드에 <b>오답 몬스터</b>로 나타나요. 잡으면 다시 풀 기회!');
    sfx('no');
  }
  const r = $('qRes');
  r.className = 'qres show ' + (ok ? 'ok' : 'no');
  r.innerHTML = `<div class="big">${ok ? '⭕ 정답!' : i < 0 ? '⏰ 시간 초과!' : '❌ 오답!'} ${ok ? '' : `<span style="font-size:14px;font-weight:700">정답: ${q.answer + 1}번 ${esc(q.choices[q.answer])}</span>`}</div><div class="exp">📖 ${esc(q.exp)}</div><ul>${lines.map(l => `<li>${l}</li>`).join('')}</ul>`;
  $('bHint').style.display = 'none';
  const nb = $('bQNext'); nb.style.display = '';
  const final = G.round === G.maxRound;
  nb.textContent = final ? '결과 보기 ▶' : '다음 (카드 뽑기) ▶';
  nb.onclick = () => {
    if (final) { gameOver(true); return; }
    if (ok && Q.deep) { openBossReward(); return; }
    afterQuiz();
  };
  updateHud();
}
function openRevengeQuiz(q) {
  G.phase = 'quiz';
  Q = { q, revenge: true, start: performance.now(), limit: QUIZ_TIME + (has('glasses') ? 5 : 0), done: false };
  $('quiz').classList.remove('golden'); $('quiz').classList.add('revenge');
  $('qTags').innerHTML = `<span class="qtag rev">⚔ 오답 복수전 — 예전에 틀린 문제예요</span><span class="qtag">${q.grade}</span><span class="qtag">${q.field}</span><span class="qtag">${q.unit}</span>`;
  $('qText').textContent = q.q;
  $('qCh').innerHTML = q.choices.map((c, i) => `<button class="ch" data-i="${i}"><span class="n">${i + 1}</span><span>${esc(c)}</span></button>`).join('');
  [...$('qCh').children].forEach(b => b.onclick = () => answer(+b.dataset.i));
  $('qRes').className = 'qres'; $('qRes').innerHTML = ''; $('bQNext').style.display = 'none';
  $('bHint').style.display = ''; $('bHint').disabled = !G.items.hint; $('bHint').textContent = `💡 힌트 찬스 (${G.items.hint})`; $('qInfo').textContent = '';
  showOv('quiz');
}
function revengeResult(ok, i, q) {
  const lines = [];
  (G.revengeLog = G.revengeLog || []).push({ id: q.id, ok });
  if (ok) {
    G.bonusDraw = (G.bonusDraw || 0) + 1; const gold = 20 + G.round * 2; G.gold += gold;
    const w = [...G.wrong].reverse().find(x => x.id === q.id); if (w) w.revenged = true;
    lines.push(`🃏 복수 성공! 카드 한 장 더 + 골드 +${gold}`, '📒 오답 노트에 "복수 성공"으로 표시했어요'); G.tower.aura = 2; sfx('ok');
  } else { lines.push('아쉬워요! 해설을 한 번 더 읽어 보세요.'); sfx('no'); }
  const r = $('qRes'); r.className = 'qres show ' + (ok ? 'ok' : 'no');
  r.innerHTML = `<div class="big">${ok ? '⚔ 복수 성공!' : i < 0 ? '⏰ 시간 초과!' : '❌ 또 틀렸어요'} ${ok ? '' : `<span style="font-size:14px;font-weight:700">정답: ${q.answer + 1}번 ${esc(q.choices[q.answer])}</span>`}</div><div class="exp">📖 ${esc(q.exp)}</div><ul>${lines.map(l => `<li>${l}</li>`).join('')}</ul>`;
  $('bHint').style.display = 'none'; const nb = $('bQNext'); nb.style.display = ''; nb.textContent = '다음 ▶';
  nb.onclick = () => { $('quiz').classList.remove('revenge'); afterQuiz(); };
  updateHud();
}
function openBossReward() {
  const left = Object.keys(RELICS).filter(k => !has(k));
  const rk = left.length ? pick(left) : null;
  $('rwRelicTxt').innerHTML = rk ? `${RELICS[rk].icon} ${RELICS[rk].name}<br><small style="color:#bdb5e8">${RELICS[rk].desc}</small>` : '모든 유물을 보유 중 — 대신 골드 +300';
  $('bRwRelic').onclick = () => { if (rk) gainRelic(rk); else G.gold += 300; afterQuiz(); };
  $('bRwStat').onclick = () => { G.know.atk += 25; G.know.aspd += 10; G.know.crit = Math.min(40, G.know.crit + 3); G.tower.aura = 2; afterQuiz(); };
  showOv('bossRw');
}
function gainRelic(k) { if (has(k)) return; G.relics.push(k); if (k === 'glasses') { G.shield = 1; G.shieldCd = 0; } renderRelics(); }
function afterQuiz() {
  if (G.revengeReady && G.revengeReady.length) { openRevengeQuiz(G.revengeReady.shift()); return; }
  G.pendingDraws = 1 + (G.bonusDraw || 0); G.bonusDraw = 0; G.postQuiz = true;
  openDraw('📚 퀴즈 보상 카드 뽑기');
}

// ---------------- 카드 뽑기 ----------------
let curDraw = null;
function odds(mod) {
  let s = 50, g = 35, p = 15;
  p += 2 * lvl('luck');
  if (mod > 0) { s -= mod; g += mod * 0.5; p += mod * 0.5; }
  if (mod < 0) { s += -mod; g -= -mod * 0.6; p -= -mod * 0.4; }
  s = Math.max(5, s); g = Math.max(5, g); p = Math.max(2, p);
  const t = s + g + p; return { s: s / t, g: g / t, p: p / t };
}
function rollGrade(o) { const r = Math.random(); return r < o.p ? 'prism' : r < o.p + o.g ? 'gold' : 'silver'; }
const GRADE_LV = { silver: 1, gold: 2, prism: 3 };
const GRADE_NM = { silver: 'SILVER', gold: 'GOLD', prism: 'PRISM', mythic: 'MYTHIC' };
function openDraw(title) {
  G.phase = 'card'; G.drawCount++;
  let mod = G.postQuiz ? G.drawMod : 0;
  if (G.postQuiz && G.rtype === 'hard') mod += 10;
  let force = G.postQuiz && G.forcePrism;
  let blessing = false;
  if (has('prismB') && G.drawCount % 6 === 0) { force = true; blessing = true; }
  curDraw = { title, mod, force, blessing };
  rollCards();
  showOv('draw');
}
function rollCards() {
  const D = curDraw, o = odds(D.mod);
  const pool = Object.keys(CARDS).filter(k => lvl(k) < MAXLV);
  shuffle(pool);
  const opts = [];
  const evo = EVOS.find(e => !G.evo[e.id] && lvl(e.base) >= 8 && lvl(e.mat) >= 8);
  if (evo) opts.push({ evo, grade: 'mythic' });
  for (const k of pool) { if (opts.length >= 3) break; opts.push({ k, grade: D.force ? 'prism' : rollGrade(o) }); }
  while (opts.length < 3) opts.push({ k: opts.length % 2 ? 'essence' : 'pouch', grade: D.force ? 'prism' : rollGrade(o) });
  D.opts = opts;
  $('dTitle').textContent = D.title;
  const sub = [];
  if (D.force) sub.push(D.blessing ? '🌈 프리즘의 축복: 프리즘 등급 확정!' : '💡 천재의 번뜩임: 프리즘 등급 확정!');
  if (D.mod > 0) sub.push(`정답 보너스로 고급 카드 확률 상승`); if (D.mod < 0) sub.push('오답으로 실버 확률 상승');
  sub.push('실버 +1 · 골드 +2 · 프리즘 +3 레벨');
  $('dSub').textContent = sub.join(' · ');
  $('dOdds').innerHTML = D.force ? '<b class="p">프리즘 100%</b>' : `확률 — <b class="s">실버 ${(o.s * 100).toFixed(0)}%</b> · <b class="g">골드 ${(o.g * 100).toFixed(0)}%</b> · <b class="p">프리즘 ${(o.p * 100).toFixed(0)}%</b>`;
  $('dCards').innerHTML = opts.map((op, i) => {
    if (op.evo) { const e = op.evo; return `<div class="card mythic" data-i="${i}"><div class="in"><span class="gr">MYTHIC · 신화 각성</span><div class="ic">${e.icon}</div><div class="nm">${e.name}</div><div class="lv">${CARDS[e.base].name} 진화</div><div class="ds">${e.desc}</div><div class="ty">신화급 각성 카드</div></div></div>`; }
    if (op.k === 'pouch' || op.k === 'essence') { const n = op.k === 'pouch' ? `💰 골드 보따리` : '✨ 공격력 정수'; const d = op.k === 'pouch' ? `골드 +${40 * GRADE_LV[op.grade]}` : `영구 공격력 +${4 * GRADE_LV[op.grade]}%`; return `<div class="card ${op.grade}" data-i="${i}"><div class="in"><span class="gr">${GRADE_NM[op.grade]}</span><div class="ic">${n.slice(0, 2)}</div><div class="nm">${n.slice(2)}</div><div class="ds">${d}</div><div class="ty">모든 카드 최대 레벨 보너스</div></div></div>`; }
    const c = CARDS[op.k], cur = lvl(op.k), nx = Math.min(MAXLV, cur + GRADE_LV[op.grade]);
    return `<div class="card ${op.grade}" data-i="${i}"><div class="in"><span class="gr">${GRADE_NM[op.grade]}</span><div class="ic">${c.icon}</div><div class="nm">${c.name}</div><div class="lv">${cur ? `Lv.${cur} → Lv.${nx}` : `신규 · Lv.${nx}`}</div><div class="ds">${c.desc(nx)}</div><div class="ty">${c.type}${evoHint(op.k)}</div></div></div>`;
  }).join('');
  [...$('dCards').children].forEach(el => el.onclick = () => choose(+el.dataset.i));
  [...$('dCards').children].forEach(el => { // 마우스를 따라 기울어지는 카드 (홀로그램 반사광 위치도 함께)
    el.onpointermove = e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%'); el.style.setProperty('--ry', (x - 0.5) * 16 + 'deg'); el.style.setProperty('--rx', (0.5 - y) * 12 + 'deg'); };
    el.onpointerleave = () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); el.style.setProperty('--mx', '50%'); el.style.setProperty('--my', '50%'); };
  });
  const rb = $('bReroll');
  rb.textContent = `🔄 무료 다시 뽑기 (${G.freeRerolls})`; rb.style.display = G.freeRerolls ? '' : 'none';
  rb.onclick = () => { if (!G.freeRerolls) return; G.freeRerolls--; sfx('card'); rollCards(); updateHud(); };
}
function evoHint(k) {
  const e = EVOS.filter(e => e.base === k || e.mat === k).map(e => e.name);
  return e.length ? `<br>진화: ${e.join(', ')}` : '';
}
function choose(i) {
  const op = curDraw.opts[i]; sfx('card');
  if (op.evo) { G.evo[op.evo.id] = true; G.tower.aura = 2; const isNew = saveEvoDex(op.evo.id); startCutscene(op.evo, isNew); }
  else if (op.k === 'pouch') G.gold += 40 * GRADE_LV[op.grade];
  else if (op.k === 'essence') G.know.atk += 4 * GRADE_LV[op.grade];
  else G.cards[op.k] = Math.min(MAXLV, lvl(op.k) + GRADE_LV[op.grade]);
  if (G.postQuiz && G.pendingDraws <= 1) { G.postQuiz = false; G.forcePrism = false; G.drawMod = 0; }
  calcStats(); renderSide(); updateHud(); checkTowerTier();
  G.pendingDraws--;
  if (G.phase === 'cutscene') { G.cutNext = () => afterChoose(); return; }
  afterChoose();
}
function afterChoose() {
  if (G.pendingDraws > 0) { openDraw('🃏 카드 뽑기'); return; }
  if (G.returnShop) { G.returnShop = false; openShop(true); return; }
  if (G.round === 0) { openShop(); return; }
  settleRound(); openShop();
}

// ---------------- 정산 & 상점 ----------------
function settleRound() {
  const r = G.round;
  let base = Math.round((32 + r * 3 + 5 * lvl('goldhunt')));
  const ring = has('ring') ? 25 : 0;
  if (G.evo.midas) base *= 2;
  G.gold += base + ring;
  G.settle = { base, ring };
}
function openShop(keep) {
  G.phase = 'shop';
  if (G.round > 0) saveRun();
  const st = G.settle;
  $('sTitle').textContent = G.round === 0 ? '🛒 출격 준비' : `🛒 ${G.round}라운드 종료 — 정비 & 상점`;
  $('sSettle').innerHTML = G.round === 0 ? '시작 카드를 받았습니다. 상점에서 정비하고 1라운드를 시작하세요!' :
    st ? `라운드 골드 <b>+${st.base}</b>${st.ring ? ` · 💍 황금 반지 <b>+${st.ring}</b>` : ''}<br>필드 몬스터 ${fieldCount()}/120 · 퀴즈 정답률 ${accText()}` : '';
  renderShop();
  const nx = G.round + 1, boss = nx % 10 === 0;
  $('sNextT').textContent = `다음: ${nx}라운드${boss ? ' ⚠ 보스 라운드' : ''}${nx === G.maxRound ? ' (최종)' : ''}`;
  showOv('shop');
}
function accText() { const n = G.quizLog.length, k = G.quizLog.filter(q => q.ok).length; return n ? `${k}/${n} (${Math.round(k / n * 100)}%)` : '-'; }
function openCostNow() { return G.openCost; }
function renderShop() {
  $('sGold').textContent = Math.floor(G.gold);
  const it = [];
  const oc = openCostNow();
  it.push(`<div class="si"><div class="h"><span>🃏</span>추가 카드 오픈</div><div class="d">카드 3장 중 1장을 바로 뽑습니다. 구매할수록 비용이 올라갑니다.</div><button data-a="open" ${G.gold < oc ? 'disabled' : ''}>${oc} 골드</button></div>`);
  it.push(`<div class="si"><div class="h"><span>💡</span>힌트 찬스 <small style="color:var(--dim)">(${G.items.hint}개)</small></div><div class="d">과학 문제에서 오답 보기 2개 제거</div><button data-a="hint" ${G.gold < 40 ? 'disabled' : ''}>40 골드</button></div>`);
  for (const [k, r] of Object.entries(RELICS)) {
    const own = has(k);
    it.push(`<div class="si ${own ? 'owned' : ''}"><div class="h"><span>${r.icon}</span>${r.name}</div><div class="d">영구 유물 · ${r.desc}</div><button data-a="relic" data-k="${k}" ${own || G.gold < r.price ? 'disabled' : ''}>${own ? '보유 중' : r.price + ' 골드'}</button></div>`);
  }
  $('sGrid').innerHTML = it.join('');
  [...$('sGrid').querySelectorAll('button')].forEach(b => b.onclick = () => buy(b.dataset.a, b.dataset.k));
}
function buy(a, k) {
  if (a === 'open') { const c = openCostNow(); if (G.gold < c) return; G.gold -= c; G.openCost += 25; G.pendingDraws = 1; G.returnShop = true; openDraw('🃏 추가 카드 오픈'); }
  else if (a === 'hint') { if (G.gold < 40) return; G.gold -= 40; G.items.hint++; }
  else if (a === 'relic') { const r = RELICS[k]; if (has(k) || G.gold < r.price) return; G.gold -= r.price; gainRelic(k); }
  sfx('card'); updateHud(); if (G.phase === 'shop') renderShop();
}
$('bNext').onclick = () => startRound('hard');

// ---------------- 종료 ----------------
function gameOver(win, why) {
  if (G.over) return; G.over = true; clearRun(); G.phase = 'end'; bgmMode(win ? 'calm' : 'calm');
  const n = G.quizLog.length, k = G.quizLog.filter(q => q.ok).length;
  const byF = {}; for (const q of G.quizLog) { const f = byF[q.field] || (byF[q.field] = { n: 0, k: 0 }); f.n++; if (q.ok) f.k++; }
  const byU = {}; for (const q of G.quizLog) { const u = byU[q.unit] || (byU[q.unit] = { n: 0, k: 0, g: q.grade }); u.n++; if (q.ok) u.k++; }
  const weakU = Object.entries(byU).filter(([, v]) => v.k < v.n).sort((a, b) => a[1].k / a[1].n - b[1].k / b[1].n || b[1].n - a[1].n).slice(0, 3);
  const fRows = Object.entries(byF).sort((a, b) => a[1].k / a[1].n - b[1].k / b[1].n).map(([f, v]) => { const p = v.k / v.n * 100; return `<div class="fieldRow"><span class="nm">${f}</span><span class="bar"><i style="width:${p}%;background:${p >= 80 ? '#5df2a8' : p >= 50 ? '#ffcf4a' : '#ff5a6e'}"></i></span><span class="pc">${v.k}/${v.n} (${Math.round(p)}%)</span></div>`; }).join('');
  const wn = G.wrong.map(w => `<div class="wn"><div class="m">${w.revenged ? '<b style="color:#5df2a8">⚔ 복수 성공</b> · ' : ''}R${w.round}${w.deep ? ' · 보스 심화' : ''} · ${w.grade} · ${w.field} · ${esc(w.unit)}</div><div class="q">Q. ${esc(w.q)}</div><div class="o">${w.choices.map((c, i) => `<span class="${i === w.answer ? 'c' : i === w.chosen ? 'x' : ''}">${i + 1}) ${esc(c)}${i === w.answer ? ' ✔' : ''}</span>`).join('&nbsp;&nbsp; ')}${w.chosen < 0 ? '<br><span style="color:var(--dim)">(시간 초과)</span>' : ''}</div><div class="e">📖 ${esc(w.exp)}</div></div>`).join('');
  const dmgTop = Object.entries(G.dmg).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([s, v]) => `${s} ${Math.round(v / (G.total || 1) * 100)}%`).join(' · ');
  $('endBox').innerHTML = `
   <div class="endHead"><h2>${win ? '🏆 승리!' : '💀 패배'}</h2><div class="sub">${win ? `${G.maxRound}라운드를 모두 막아 냈습니다!` : (why === 'boss' ? `제한 시간 안에 최종 보스를 처치하지 못했습니다` : `필드 몬스터가 120마리를 넘었습니다 (${G.round}라운드)`)}</div></div>
   <div class="stats">
    <div class="st"><div class="v">${G.round}/${G.maxRound}</div><div class="k">도달 라운드</div></div>
    <div class="st"><div class="v">${fmt(G.total)}</div><div class="k">총 딜량</div></div>
    <div class="st"><div class="v">${accText()}</div><div class="k">과학 퀴즈 정답률</div></div>
    <div class="st"><div class="v">${G.maxCombo}</div><div class="k">최고 연속 정답</div></div>
    <div class="st"><div class="v">${G.kills}</div><div class="k">처치 수</div></div>
   </div>
   <div style="font-size:12.5px;color:var(--dim);margin-bottom:8px">⚗️ 원소 반응: ${Object.entries(G.reactCount || {}).map(([k, v]) => REACT[k].icon + REACT[k].name + ' ' + v + '회').join(' · ') || '없음'}<br>주요 피해: ${dmgTop || '-'} · 각성: ${Object.keys(G.evo).map(e => EVOS.find(x => x.id === e).name).join(', ') || '없음'}</div>
   <div class="secT">🔬 분야별 정답률</div>${fRows || '<div style="color:var(--dim)">풀이 기록 없음</div>'}
   ${weakU.length ? `<div class="weak">⚠ <b>취약 영역</b><br>${weakU.map(([u, v]) => `· ${v.g} ${esc(u)} — ${v.k}/${v.n} 정답`).join('<br>')}</div>` : n ? '<div class="weak" style="background:#0f3226;border-color:#2fb57a">🎉 틀린 문제가 없습니다! 모든 분야 완벽!</div>' : ''}
   <div class="secT">📒 오답 노트 (${G.wrong.length}문제)</div>${wn || '<div style="color:var(--dim)">틀린 문제가 없습니다.</div>'}
   <div class="rankMsg" id="rankMsg"></div>
   <div style="display:flex;gap:10px;justify-content:center;margin-top:14px;flex-wrap:wrap"><button class="btn" id="bAgain">🔁 다시 하기</button><button class="btn gray" id="bMenu">🏠 처음 화면</button></div>
   <div class="credit2">made by 한광여중 이상민</div>`;
  $('bAgain').onclick = () => { hideAll(); beginGame(); };
  $('bMenu').onclick = () => { hideAll(); G = null; showLobby('vHome'); };
  showOv('end');
  afterGameRecord(win, n, k);
  if (win) { const f = $('flash'), s = $('successSign'); f.classList.remove('go'); s.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); s.classList.add('go'); sfx('win'); }
  else sfx('lose');
}

// ---------------- 오버레이 ----------------
function hideAll() { document.querySelectorAll('.ov').forEach(o => o.classList.remove('show')); }
function showOv(id) { hideAll(); $(id).classList.add('show'); }

// ---------------- 소리 ----------------
let soundOn = true;
function sfx(k) {
  if (!soundOn) return;
  try {
    if (!getAC()) return;
    const now = AC.currentTime;
    const tone = (f, t0, d, type = 'sine', v = 0.12, f2) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, now + t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, now + t0 + d); g.gain.setValueAtTime(v, now + t0); g.gain.exponentialRampToValueAtTime(0.0001, now + t0 + d); o.connect(g); g.connect(AC.destination); o.start(now + t0); o.stop(now + t0 + d + 0.02); };
    if (k === 'shot') { if (Math.random() < 0.3) tone(900, 0, 0.05, 'triangle', 0.02, 500); }
    else if (k === 'ok') { tone(660, 0, 0.12, 'triangle'); tone(880, 0.1, 0.12, 'triangle'); tone(1320, 0.2, 0.25, 'triangle'); }
    else if (k === 'no') { tone(220, 0, 0.25, 'sawtooth', 0.08, 140); }
    else if (k === 'card') tone(1200, 0, 0.08, 'triangle', 0.06, 1800);
    else if (k === 'boss') { tone(110, 0, 0.6, 'sawtooth', 0.1, 70); tone(165, 0.2, 0.6, 'sawtooth', 0.08, 90); }
    else if (k === 'kill') tone(300, 0, 0.5, 'square', 0.08, 60);
    else if (k === 'win') [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.35, 'triangle', 0.12));
    else if (k === 'lose') [392, 330, 262].forEach((f, i) => tone(f, i * 0.2, 0.4, 'sine', 0.1));
    else if (k === 'alarm') [0, 0.35, 0.7].forEach(d => { tone(880, d, 0.25, 'square', 0.05, 660); });
    else if (k === 'nova') { tone(80, 0, 1.2, 'sawtooth', 0.14, 30); tone(1200, 0, 0.6, 'triangle', 0.08, 200); }
    else if (k === 'tier') [523, 784, 1047, 1568].forEach((f, i) => tone(f, i * 0.09, 0.5, 'triangle', 0.08));
    else if (k === 'awaken') { tone(130, 0, 2, 'sawtooth', 0.08, 260); [659, 880, 1175, 1568].forEach((f, i) => tone(f, 0.4 + i * 0.18, 0.9, 'triangle', 0.07)); }
  } catch (e) { }
}

// ---------------- 버튼 ----------------
$('bSpeed').onclick = () => { if (G) { G.speed = G.speed === 1 ? 2 : 1; updateHud(); } };
$('bPause').onclick = () => { if (G && G.phase === 'battle') { G.paused = !G.paused; updateHud(); } };
$('bSound').onclick = () => { soundOn = !soundOn; $('bSound').textContent = soundOn ? '🔊' : '🔇'; };
$('bMusic').onclick = bgmToggle; $('lMusic').onclick = e => { e.stopPropagation(); bgmToggle(); };

// ---------------- 로비(메인 페이지) ----------------
let confirmPrev = null, confirmPaused = false;
function askHome() {
  if (!G || G.over) { showLobby('vHome'); return; }
  confirmPrev = [...document.querySelectorAll('.ov.show')].map(o => o.id);
  confirmPaused = G.paused; G.paused = true;
  if (Q && !Q.done) Q.pauseAt = performance.now();
  $('confirm').classList.add('show');
}
function closeConfirm() {
  $('confirm').classList.remove('show');
  if (G) { G.paused = confirmPaused; if (Q && Q.pauseAt) { Q.start += performance.now() - Q.pauseAt; Q.pauseAt = 0; } }
}
$('cNo').onclick = closeConfirm;
$('cYes').onclick = () => { $('confirm').classList.remove('show'); hideAll(); G = null; Q = null; showLobby('vHome'); };
$('bHome').onclick = askHome;
function showView(id) { document.querySelectorAll('.lview').forEach(v => v.classList.toggle('show', v.id === id)); if (id === 'vSetup') refreshStart(); if (id === 'vRank') renderRank(); if (id === 'vDex') { buildDex(); $('dexBody').innerHTML = dexHtml() + $('dexBody').innerHTML; } }
function showLobby(view) { hideAll(); $('lobby').classList.add('show'); showView(view || 'vHome'); bgmMode('lobby'); if (typeof refreshResume === 'function') refreshResume(); }
$('lobby').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { sfx('card'); showView(b.dataset.go); } });
function buildDex() {
  const groups = {};
  for (const [k, c] of Object.entries(CARDS)) (groups[c.type] || (groups[c.type] = [])).push([k, c]);
  let h = `<div class="gradeRow">
   <div style="background:linear-gradient(135deg,#8d97a8,#eef3fa,#8d97a8)"><span><b style="color:#dfe6f0">실버 50%</b><br>카드 레벨 +1</span></div>
   <div style="background:linear-gradient(135deg,#a66d00,#ffe28a,#c98a00)"><span><b style="color:#ffcf4a">골드 35%</b><br>카드 레벨 +2</span></div>
   <div style="background:linear-gradient(135deg,#ff6ad5,#ad8cff,#94d0ff,#6ff7c8)"><span><b style="color:#d9b8ff">프리즘 15%</b><br>카드 레벨 +3 · 정답·행운으로 확률↑</span></div></div>`;
  for (const [g, list] of Object.entries(groups)) {
    h += `<div class="secT">${g}</div><div class="dexGrid">` + list.map(([k, c]) => `<div class="dx"><span class="e">${c.icon}</span><div><b>${c.name}</b><small>최대 Lv.8</small><p>Lv.8: ${c.desc(8)}</p></div></div>`).join('') + '</div>';
  }
  h += '<div class="secT">⚗️ 원소 반응 (스킬끼리 만나면 추가 피해)</div><div class="dexGrid">' + Object.values(REACT).map(R => `<div class="dx"><span class="e">${R.icon}</span><div><b>${R.name}</b><small>${R.how}</small><p>${R.sci}</p></div></div>`).join('') + '</div>';
  h += '<div class="secT">🧬 신화급 진화 레시피 (두 카드 모두 Lv.8)</div>' + EVOS.map(e => `<div class="evoLine"><span>${CARDS[e.base].icon} ${CARDS[e.base].name}</span><span class="pl">+</span><span>${CARDS[e.mat].icon} ${CARDS[e.mat].name}</span><span class="pl">→</span><span class="res">${e.icon} ${e.name}</span><span class="d">${e.desc}</span></div>`).join('');
  $('dexBody').innerHTML = h;
  let r = '<div class="secT">🏺 영구 유물 (상점에서 구매 · 보스 심화 문제 보상)</div><div class="dexGrid">' + Object.values(RELICS).map(x => `<div class="dx"><span class="e">${x.icon}</span><div><b>${x.name}</b><small>${x.price} 골드</small><p>${x.desc}</p></div></div>`).join('') + '</div>';
  r += '<div class="secT">🧴 소비 아이템</div><div class="dexGrid"><div class="dx"><span class="e">💡</span><div><b>힌트 찬스</b><small>40 골드</small><p>과학 문제에서 오답 보기 2개 제거</p></div></div><div class="dx"><span class="e">🃏</span><div><b>추가 카드 오픈</b><small>50 골드~</small><p>카드 3택 1을 한 번 더. 살수록 비싸져요.</p></div></div></div>';
  r += '<div class="secT">👑 보스 (10라운드마다)</div><div class="dexGrid">' + BOSSES.map((b, i) => `<div class="dx"><span class="e" style="color:${b.col}">◆</span><div><b style="color:${b.col}">${b.name}</b><small>${(i + 1) * 10}라운드${i === 4 ? ' · 최종' : ''} · ${b.field ? b.field + ' 심화 문제' : '전 분야 심화 문제'}</small><p>${b.info}</p></div></div>`).join('') + '</div>';
  $('relicBody').innerHTML = r;
}
buildDex();

// 로비 배경 애니메이션
const lcv = $('lcv'), lc = lcv.getContext('2d');
const LB = { stars: [], cards: [], sym: [], mons: [], blobs: [] };
(function initLobby() {
  for (let i = 0; i < 220; i++) LB.stars.push({ x: Math.random(), y: Math.random(), s: rnd(0.4, 1.8), p: rnd(0, 6), z: rnd(0.2, 1) });
  const gr = ['silver', 'gold', 'prism', 'gold', 'prism', 'silver', 'mythic'], ic = ['❄️', '🔥', '⚡', '🔮', '💀', '☄️', '🌌', '🎯', '💉'];
  for (let i = 0; i < 9; i++) LB.cards.push({ x: Math.random(), y: Math.random(), r: rnd(-0.4, 0.4), vr: rnd(-0.15, 0.15), vy: rnd(-0.012, -0.004), s: rnd(0.6, 1.1), g: gr[i % gr.length], ic: ic[i] });
  const sy = ['⚛', 'H₂O', 'CO₂', 'DNA', 'F=ma', 'E=mc²', 'Na⁺', 'Cl⁻', 'O₂', '🧪', '🔭', '🧬', 'V=IR', 'pH'];
  for (let i = 0; i < 26; i++) LB.sym.push({ x: Math.random(), y: Math.random(), t: sy[i % sy.length], vy: rnd(-0.02, -0.006), s: rnd(12, 22), a: rnd(0.12, 0.35), p: rnd(0, 6) });
  for (let i = 0; i < 22; i++) LB.mons.push({ a: i / 22 * 6.283 + rnd(-0.1, 0.1), h: pick([120, 190, 25, 285, 350]), s: rnd(7, 12), boss: i === 0 });
  LB.blobs = [{ c: '#5b2fd1', x: 0.2, y: 0.3, r: 0.5 }, { c: '#1d6fb8', x: 0.8, y: 0.7, r: 0.45 }, { c: '#b02f8a', x: 0.75, y: 0.2, r: 0.35 }, { c: '#2fb59a', x: 0.15, y: 0.85, r: 0.3 }];
})();
const GRADE_FILL = { silver: ['#8d97a8', '#eef3fa'], gold: ['#a66d00', '#ffe28a'], prism: ['#ff6ad5', '#94d0ff'], mythic: ['#ff2d55', '#7d2cff'] };
function lobbyDraw(now, over) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), w = lcv.clientWidth, h = lcv.clientHeight;
  if (lcv.width !== Math.round(w * dpr) || lcv.height !== Math.round(h * dpr)) { lcv.width = Math.round(w * dpr); lcv.height = Math.round(h * dpr); }
  const t = now / 1000, c = lc; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (over) { c.clearRect(0, 0, w, h); lobbyFloaters(c, t, w, h); return; }
  c.fillStyle = '#06040f'; c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'lighter';
  for (const b of LB.blobs) {
    const x = (b.x + Math.sin(t * 0.07 + b.r * 9) * 0.06) * w, y = (b.y + Math.cos(t * 0.05 + b.r * 7) * 0.05) * h, r = b.r * Math.max(w, h);
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, b.c + '55'); g.addColorStop(1, b.c + '00'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  }
  c.globalCompositeOperation = 'source-over';
  for (const s of LB.stars) { c.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(t * s.z + s.p)); c.fillStyle = s.z > 0.8 ? '#fff4d6' : '#cfc8ff'; const x = ((s.x * w + t * 4 * s.z) % w); c.fillRect(x, s.y * h, s.s, s.s); }
  c.globalAlpha = 1;
  // 궤도 트랙과 몬스터
  const cx0 = w / 2, cy0 = h * 0.52, rx = Math.min(w * 0.46, 620), ry = Math.min(h * 0.4, 330);
  c.save(); c.lineWidth = 34; c.strokeStyle = '#1a143466'; c.beginPath(); c.ellipse(cx0, cy0, rx, ry, 0, 0, 6.283); c.stroke();
  c.lineWidth = 1.5; c.strokeStyle = '#8a5cff55'; c.setLineDash([10, 14]); c.lineDashOffset = -t * 30; c.beginPath(); c.ellipse(cx0, cy0, rx, ry, 0, 0, 6.283); c.stroke(); c.setLineDash([]);
  for (const o of [-17, 17]) { c.strokeStyle = '#6b4bd044'; c.beginPath(); c.ellipse(cx0, cy0, rx + o, ry + o, 0, 0, 6.283); c.stroke(); }
  c.restore();
  for (const m of LB.mons) {
    const a = m.a + t * 0.12, x = cx0 + Math.cos(a) * rx, y = cy0 + Math.sin(a) * ry, s = m.boss ? 24 : m.s;
    c.save(); c.shadowColor = m.boss ? '#ff3d6e' : `hsl(${m.h},80%,60%)`; c.shadowBlur = m.boss ? 30 : 12; c.fillStyle = m.boss ? '#ff3d6e' : `hsl(${m.h},70%,58%)`;
    c.beginPath(); const n = m.boss ? 14 : 12; for (let i = 0; i < n; i++) { const aa = i / n * 6.283 + t, r = s * (i % 2 ? 0.75 : 1); i ? c.lineTo(x + Math.cos(aa) * r, y + Math.sin(aa) * r) : c.moveTo(x + Math.cos(aa) * r, y + Math.sin(aa) * r); } c.closePath(); c.fill();
    c.shadowBlur = 0; c.fillStyle = '#0d0716cc'; c.beginPath(); c.arc(x, y, s * 0.45, 0, 6.283); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x - s * 0.2, y - 1, s * 0.14, 0, 6.283); c.arc(x + s * 0.2, y - 1, s * 0.14, 0, 6.283); c.fill(); c.restore();
  }
  // 수호 구체
  for (let i = 0; i < 4; i++) { const a = -t * 0.45 + i * 1.5708, x = cx0 + Math.cos(a) * rx, y = cy0 + Math.sin(a) * ry; const g = c.createRadialGradient(x, y, 1, x, y, 18); g.addColorStop(0, '#fff'); g.addColorStop(0.35, '#d9b8ff'); g.addColorStop(1, '#7d4dff00'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 18, 0, 6.283); c.fill(); }
  // 중앙 아래 수호탑 실루엣 + 빛기둥
  const tx = cx0, ty = h * 0.98;
  const beam = c.createLinearGradient(0, ty - h * 0.9, 0, ty); beam.addColorStop(0, '#9fe8ff00'); beam.addColorStop(1, '#9fe8ff22');
  c.fillStyle = beam; c.beginPath(); c.moveTo(tx - 40, ty); c.lineTo(tx - 140, ty - h * 0.9); c.lineTo(tx + 140, ty - h * 0.9); c.lineTo(tx + 40, ty); c.fill();
  lobbyFloaters(c, t, w, h);
}
function lobbyFloaters(c, t, w, h) {
  // 떠다니는 과학 기호
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const s of LB.sym) { s.y += s.vy / 60; if (s.y < -0.05) { s.y = 1.05; s.x = Math.random(); } c.globalAlpha = s.a * (0.6 + 0.4 * Math.sin(t + s.p)); c.fillStyle = '#c9b8ff'; c.font = `700 ${s.s}px "Pretendard",sans-serif`; c.fillText(s.t, s.x * w + Math.sin(t * 0.5 + s.p) * 12, s.y * h); }
  c.globalAlpha = 1;
  // 떠다니는 카드
  for (const k of LB.cards) {
    k.y += k.vy / 60; k.r += k.vr / 60; if (k.y < -0.15) { k.y = 1.15; k.x = Math.random(); }
    const x = k.x * w, y = k.y * h, cw = 54 * k.s, ch = 76 * k.s, f = GRADE_FILL[k.g];
    const flip = Math.cos(t * 0.6 + k.x * 9);
    c.save(); c.translate(x, y); c.rotate(k.r); c.scale(Math.max(0.15, Math.abs(flip)), 1); c.globalAlpha = 0.75;
    const g = c.createLinearGradient(-cw / 2, -ch / 2, cw / 2, ch / 2); g.addColorStop(0, f[0]); g.addColorStop(0.5, f[1]); g.addColorStop(1, f[0]);
    c.shadowColor = f[1]; c.shadowBlur = 18; c.fillStyle = g; rr(c, -cw / 2, -ch / 2, cw, ch, 8); c.fill(); c.shadowBlur = 0;
    c.fillStyle = '#16122c'; rr(c, -cw / 2 + 3, -ch / 2 + 3, cw - 6, ch - 6, 6); c.fill();
    if (flip > 0) { c.font = `${26 * k.s}px sans-serif`; c.fillText(k.ic, 0, 0); } else { c.fillStyle = f[1]; c.font = `900 ${20 * k.s}px sans-serif`; c.fillText('?', 0, 0); }
    c.restore();
  }
  c.globalAlpha = 1;
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

// ---------------- 출격 준비 ----------------
function countPool(s) { const b = SCIENCE_QUESTIONS.filter(q => baseFilter(q, s)); return { all: b.length, lv: b.filter(q => levelOk(q, s.level)).length, deep: b.filter(q => q.level === 3).length }; }
function refreshStart() {
  $('optGrade').innerHTML = GRADES.map(g => `<button class="chip ${SET.grade === g ? 'on' : ''}" data-v="${g}">${g}<small>${countPool({ ...SET, grade: g, field: '전체' }).all}</small></button>`).join('');
  $('optField').innerHTML = FIELDS.map(f => { const c = countPool({ ...SET, field: f }).all; return `<button class="chip ${SET.field === f ? 'on' : ''}" data-v="${f}" ${c ? '' : 'disabled'}>${f}<small>${c}</small></button>`; }).join('');
  $('optLevel').innerHTML = LEVELS.map(l => `<button class="chip ${SET.level === l.k ? 'on' : ''}" data-v="${l.k}">${l.t}</button>`).join('');
  const c = countPool(SET);
  $('poolInfo').textContent = `✅ 출제 가능 문제 ${c.lv}개 (보스 심화용 도전 문제 ${c.deep}개) — 한 바퀴 돌 때까지 중복 없이 랜덤 출제`;
  $('bStart').disabled = c.all === 0;
}
$('optGrade').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; SET.grade = b.dataset.v; if (!countPool(SET).all) SET.field = '전체'; refreshStart(); };
$('optField').onclick = e => { const b = e.target.closest('.chip'); if (!b || b.disabled) return; SET.field = b.dataset.v; refreshStart(); };
$('optLevel').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; SET.level = b.dataset.v; refreshStart(); };
function beginGame() {
  clearRun(); newGame(); hideAll(); $('lobby').classList.remove('show'); bgmMode('calm'); renderSide(); updateHud();
  G.pendingDraws = 1; G.postQuiz = false;
  openDraw('🎁 시작 카드 뽑기');
  $('dSub').textContent = '첫 카드를 고르세요! (공격 스킬 카드를 추천해요)';
}
$('bStart').onclick = () => { sfx('card'); beginGame(); };
refreshStart();
showLobby('vHome');
requestAnimationFrame(loop);
