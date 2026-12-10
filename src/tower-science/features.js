// ================= 추가 장치: 과학 폭발 · 탑 진화 · 각성 컷신 · 도감/업적 · 순위표 =================
// ---------- 과학 폭발 (액티브 스킬) ----------
function castNova() {
  if (!G || G.phase !== 'battle' || G.paused || (G.nova || 0) < 100) return;
  G.nova = 0; G.novaWave = { r: 0, hit: new Set() }; G.novaKills = 0;
  shake(10); fxFlash(0.12, '#bff3ff'); sfx('nova');
  burst(TX, TY, 60, '#9fe8ff', 420, 0.9, true, 120);
}
function novaUpdate(dt) {
  const w = G.novaWave; if (!w) return;
  w.r += 640 * dt;
  for (const m of G.mons) {
    if (m.dead || w.hit.has(m)) continue;
    if (Math.hypot(m.x - TX, m.y - TY) <= w.r) {
      w.hit.add(m);
      const dmg = (m.kind === 'boss' ? m.max * 0.04 : m.max * 0.3) + S.atk * 8;
      if (m.kind !== 'boss') m.d -= 50;
      m.slowT = 3; m.slowA = Math.max(m.slowA, 0.5);
      fxHit(m.x, m.y, '#bff3ff', 20);
      hurt(m, dmg, '과학 폭발', { crit: false });
    }
  }
  if (w.r > 430) { if ((G.novaKills || 0) >= 20) unlockAch('nova'); G.novaWave = null; }
}
$('bNova').onclick = castNova;
document.addEventListener('keydown', e => { if ((e.key === 'q' || e.key === 'Q' || e.key === 'ㅂ') && G && G.phase === 'battle') castNova(); });

// ---------- 수호탑 진화 단계 (겉모습이 바뀜) ----------
const TIERS = [
  { name: '견습 수호탑', need: 0 },
  { name: '황금 성벽의 탑', need: 14, desc: '황금 왕관 성벽과 깃발, 빛나는 룬 띠' },
  { name: '룬의 탑', need: 34, desc: '보라 지붕과 탑을 도는 룬석' },
  { name: '수정 성채', need: 60, desc: '오벨리스크와 떠도는 수정 파편, 금빛 고리' },
  { name: '빛의 첨탑', need: 92, desc: '하늘로 뻗는 빛기둥과 후광' },
];
function towerScore() { let lv = 0; for (const k in G.cards) lv += G.cards[k]; return lv + Object.keys(G.evo).length * 6 + G.quizLog.filter(q => q.ok).length; }
function checkTowerTier() {
  const s = towerScore(); let t = 0; TIERS.forEach((T, i) => { if (s >= T.need) t = i; });
  if (G.towerTier == null) G.towerTier = 0;
  if (t > G.towerTier) {
    G.towerTier = t; G.tower.aura = 2; sfx('tier');
    burst(TX, TY, 80, '#ffd86b', 320, 1.2, true, 120);
    setTimeout(() => banner(`🏰 수호탑 진화! ${t + 1}단계 · ${TIERS[t].name}`, TIERS[t].desc), G.phase === 'cutscene' ? 2800 : 0);
    if (t === 4) unlockAch('tier5');
  }
}

// ---------- 신화 각성 컷신 ----------
function startCutscene(evo, isNew) {
  G.cutPrev = G.phase; G.phase = 'cutscene'; G.cut = { t: 0, dur: 2.8, evo, isNew, start: performance.now() };
  hideAll(); sfx('awaken');
  const c = { blizzard: '#9fe8ff', meteor: '#ff6a1a', chainboom: '#b6ff5a', starorbit: '#ffe66d', storm: '#c79bff', hunter: '#ff6a9a', avatar: '#ff3d3d', berserk: '#ff5a8a', midas: '#ffd34a' }[evo.id] || '#ffffff';
  G.cut.col = c;
  for (let i = 0; i < 3; i++) setTimeout(() => G && G.cut && burst(TX, TY, 40, c, 300, 1, true, 150), 300 + i * 500);
}
function cutTick(dt) {
  const c = G.cut; if (!c) return;
  c.t = (performance.now() - c.start) / 1000;
  // 컷신 동안에도 이펙트는 움직이게
  for (const p of G.parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.h += p.vh * dt; const dr = p.drag || 0.94; p.vx *= dr; p.vy *= dr; p.vh *= dr; }
  G.parts = G.parts.filter(p => p.life > 0);
  if (G.tower.aura > 0) G.tower.aura -= dt;
  if (c.t >= c.dur) {
    G.cut = null; G.phase = G.cutPrev || 'card';
    if (G.cutNext) { const f = G.cutNext; G.cutNext = null; f(); }
  }
}

// ---------- 도감 · 업적 (이 기기에 저장) ----------
const ACH = {
  first_evo: { icon: '🧬', name: '첫 신화 각성', desc: '진화 카드를 처음으로 각성' },
  all_evo: { icon: '📖', name: '진화 도감 완성', desc: '9가지 진화를 모두 한 번 이상 각성 (누적)' },
  combo10: { icon: '🔥', name: '지식의 폭주', desc: '10연속 정답' },
  crisis: { icon: '🚨', name: '위기 탈출', desc: '몬스터 90마리를 넘긴 라운드를 버텨 냄' },
  nova: { icon: '💥', name: '대폭발', desc: '과학 폭발 한 번으로 20마리 처치' },
  tier5: { icon: '🌟', name: '빛의 첨탑', desc: '수호탑을 5단계까지 진화' },
  win50: { icon: '🥇', name: '50라운드 클리어', desc: '최종 보스를 물리치고 승리' },
  perfect: { icon: '💯', name: '완벽한 과학자', desc: '정답률 100%로 승리' },
};
function lsGet(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
function saveEvoDex(id) {
  const d = lsGet('tos_evo', {}); const isNew = !d[id]; d[id] = true; lsSet('tos_evo', d);
  unlockAch('first_evo'); if (EVOS.every(e => d[e.id])) unlockAch('all_evo');
  return isNew;
}
let toastQ = [], toastOn = false;
function toast(html) { toastQ.push(html); if (!toastOn) nextToast(); }
function nextToast() { const h = toastQ.shift(); if (!h) { toastOn = false; return; } toastOn = true; const el = $('toast'); el.innerHTML = h; el.classList.add('show'); setTimeout(() => { el.classList.remove('show'); setTimeout(nextToast, 350); }, 2600); }
function unlockAch(id) {
  const a = lsGet('tos_ach', {}); if (a[id]) return; a[id] = Date.now(); lsSet('tos_ach', a);
  const A = ACH[id]; toast(`<span class="ti">${A.icon}</span><div><b>업적 달성!</b><br>${A.name}</div>`); sfx('tier');
}
function dexHtml() {
  const d = lsGet('tos_evo', {}), a = lsGet('tos_ach', {}), n = EVOS.filter(e => d[e.id]).length;
  let h = `<div class="secT">📖 내 진화 도감 ${n}/9 <small style="color:var(--dim);font-weight:500">(이 기기에 저장)</small></div><div class="dexGrid">` +
    EVOS.map(e => `<div class="dx ${d[e.id] ? '' : 'locked'}"><span class="e">${d[e.id] ? e.icon : '❔'}</span><div><b>${d[e.id] ? e.name : '???'}</b><small>${CARDS[e.base].name} + ${CARDS[e.mat].name}</small><p>${d[e.id] ? e.desc : '두 카드를 모두 Lv.8로 키우면 각성'}</p></div></div>`).join('') + '</div>';
  h += `<div class="secT">🏅 업적 ${Object.keys(a).filter(k => ACH[k]).length}/${Object.keys(ACH).length}</div><div class="dexGrid">` +
    Object.entries(ACH).map(([k, A]) => `<div class="dx ${a[k] ? '' : 'locked'}"><span class="e">${a[k] ? A.icon : '🔒'}</span><div><b>${A.name}</b><p>${A.desc}</p></div></div>`).join('') + '</div>';
  return h;
}

// ---------- 순위표 (기존 Firebase 실시간 DB 사용) ----------
const RANK_DB_URL = 'https://hkgms-820ff-default-rtdb.asia-southeast1.firebasedatabase.app';
const RANK_PATH = 'tower_ranks';
const CLASSES = ['1반', '2반', '3반', '4반', '5반', '6반', '7반', '8반', '9반', '10반', '11반', 'QA'];
const Rank = {
  url() { return `${RANK_DB_URL}/${RANK_PATH}.json`; },
  async req(method, body) { const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 8000); try { const r = await fetch(this.url(), { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined, signal: ac.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(tm); } },
  local() { return lsGet('tos_ranks', []); },
  saveLocal(rec) { const a = this.local(); a.push(rec); lsSet('tos_ranks', a.slice(-200)); },
  async add(rec) { this.saveLocal(rec); try { await this.req('POST', rec); return 'online'; } catch (e) { return 'local'; } },
  async list() { try { const d = await this.req('GET'); return { rows: Object.values(d || {}).filter(r => r && r.mode), where: 'online' }; } catch (e) { return { rows: this.local(), where: 'local' }; } },
};
function rankSort(a, b) { return (b.win - a.win) || (b.round - a.round) || (a.win ? a.time - b.time : 0) || (b.acc - a.acc); }
function fmtTime(s) { s = Math.round(s || 0); return `${Math.floor(s / 60)}분 ${String(s % 60).padStart(2, '0')}초`; }
function afterGameRecord(win, n, k) {
  const mode = String(G.maxRound), acc = n ? Math.round(k / n * 100) : 0;
  if (win) { unlockAch('win50'); if (n && k === n) unlockAch('perfect'); }
  const P = lsGet('tos_player', {}), msg = $('rankMsg');
  if (!P.name) { msg.innerHTML = '이름을 적고 시작하면 순위표에 기록돼요 (출격 준비 화면).'; return; }
  const rec = { cls: P.cls || '1반', name: P.name, mode, cont: G.cont || 0, win: win ? 1 : 0, round: G.round, acc, correct: k, total: n, time: Math.round(G.battleT || 0), grade: SET.grade, field: SET.field, ts: Date.now() };
  msg.innerHTML = '순위표에 기록하는 중…';
  Rank.add(rec).then(w => { msg.innerHTML = w === 'online' ? `🏆 순위표에 기록했어요! (${esc(rec.cls)} ${esc(rec.name)} · ${win ? '클리어 ' + fmtTime(rec.time) : rec.round + '라운드'} · 정답률 ${acc}%)` : '인터넷 순위표에 연결하지 못해 이 기기에만 기록했어요.'; });
}
let rankMode = '50', rankCls = '전체';
async function renderRank() {
  const box = $('rankBody');
  $('rankCls').innerHTML = ['전체', ...CLASSES].map(c => `<button class="chip ${rankCls === c ? 'on' : ''}" data-v="${c}">${c}</button>`).join('');
  box.innerHTML = '<div style="color:var(--dim);padding:10px">불러오는 중…</div>';
  const { rows, where } = await Rank.list();
  const list = rows.filter(r => String(r.mode) === rankMode && (rankCls === '전체' || r.cls === rankCls)).sort(rankSort).slice(0, 30);
  box.innerHTML = (where === 'local' ? '<div class="rkNote">인터넷 순위표에 연결하지 못해 이 기기 기록만 보여요.</div>' : '') +
    (list.length ? `<table class="rk"><thead><tr><th>#</th><th>반</th><th>이름</th><th>결과</th><th>정답률</th><th>시간</th></tr></thead><tbody>${list.map((r, i) => `<tr class="${i < 3 ? 'top' + i : ''}"><td>${['🥇', '🥈', '🥉'][i] || i + 1}</td><td>${esc(r.cls)}</td><td>${esc(r.name)}</td><td>${r.win ? '🏆 클리어' : esc(r.round) + 'R'}${r.cont ? ` <small style="color:var(--dim)">(이어하기 ${esc(r.cont)})</small>` : ''}</td><td>${esc(r.acc)}%</td><td>${fmtTime(r.time)}</td></tr>`).join('')}</tbody></table>` : '<div style="color:var(--dim);padding:10px">아직 기록이 없어요. 첫 번째 주인공이 되어 보세요!</div>');
}
$('rankMode').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; rankMode = b.dataset.v; renderRank(); };
$('rankCls').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; rankCls = b.dataset.v; renderRank(); };
(function initPlayer() {
  const P = lsGet('tos_player', {});
  $('selCls').innerHTML = CLASSES.map(c => `<option ${P.cls === c ? 'selected' : ''}>${c}</option>`).join('');
  $('inName').value = P.name || '';
  const save = () => lsSet('tos_player', { cls: $('selCls').value, name: $('inName').value.trim().slice(0, 8) });
  $('selCls').onchange = save; $('inName').oninput = save;
})();
bgmBtns();

// ---------- 전체화면 (태블릿 주소창 숨기기) ----------
function toggleFull() { const d = document; try { if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else { const el = d.documentElement; (el.requestFullscreen || el.webkitRequestFullscreen).call(el); } } catch (e) { } }
$('bFull').onclick = toggleFull; $('lFull').onclick = e => { e.stopPropagation(); toggleFull(); };
document.addEventListener('fullscreenchange', () => { const on = !!document.fullscreenElement; $('lFull').textContent = on ? '⛶ 전체화면 끝내기' : '⛶ 전체화면'; setTimeout(resize3D, 200); });

// ---------- 이어하기 (같은 기기, 오늘만) ----------
function todayStr() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
const SAVE_KEYS = ['round', 'gold', 'cards', 'evo', 'relics', 'items', 'know', 'combo', 'maxCombo', 'freeRerolls', 'quizLog', 'wrong', 'dmg', 'total', 'kills', 'openCost', 'shield', 'shieldCd', 'towerTier', 'battleT', 'nova', 'wrongPend', 'drawCount', 'fmax', 'threat', 'fr', 'reactCount', 'reactSeen', 'revengeLog', 'cont'];
function saveRun() {
  if (!G || G.over) return;
  const d = { date: todayStr(), set: { ...SET } };
  for (const k of SAVE_KEYS) d[k] = G[k];
  d.lastBoss = G.lastBoss ? BOSSES.indexOf(G.lastBoss) : -1;
  d.bags = { n: G.pools.nBag.map(q => q.id), d: G.pools.dBag.map(q => q.id), f: Object.fromEntries(Object.entries(G.pools.fBag || {}).map(([k, v]) => [k, v.map(q => q.id)])) };
  d.mons = G.mons.filter(m => !m.dead).map(m => ({ kind: m.kind, d: m.d, off: m.off, hp: m.hp, max: m.max, spd: m.spd, size: m.size, gold: m.gold, w: m.w, tier: m.tier, hue: m.hue, boss: m.boss ? BOSSES.indexOf(m.boss) : -1, gim: m.gim, phase: m.phase, gimT: m.gimT, shield: m.shield, q: m.q || null, isRef: m === G.bossRef }));
  lsSet('tos_save', d);
}
function clearRun() { try { localStorage.removeItem('tos_save'); } catch (e) { } }
function loadRun() { const d = lsGet('tos_save', null); return d && d.date === todayStr() && d.round > 0 ? d : null; }
function resumeRun() {
  const d = loadRun(); if (!d) return;
  Object.assign(SET, d.set);
  newGame(); hideAll(); $('lobby').classList.remove('show');
  for (const k of SAVE_KEYS) if (d[k] !== undefined) G[k] = d[k];
  G.cont = (d.cont || 0) + 1; G.lastBoss = d.lastBoss >= 0 ? BOSSES[d.lastBoss] : null;
  const byId = new Map(SCIENCE_QUESTIONS.map(q => [q.id, q])), ids = a => (a || []).map(i => byId.get(i)).filter(Boolean);
  G.pools.nBag = ids(d.bags.n); G.pools.dBag = ids(d.bags.d); G.pools.fBag = Object.fromEntries(Object.entries(d.bags.f || {}).map(([k, v]) => [k, ids(v)]));
  G.mons = [];
  for (const s of d.mons || []) {
    const m = makeMon(s.kind === 'boss' ? 'norm' : s.kind, {});
    Object.assign(m, { kind: s.kind, d: s.d, off: s.off, hp: s.hp, max: s.max, spd: s.spd, size: s.size, gold: s.gold, w: s.w, tier: s.tier, hue: s.hue, gim: s.gim, phase: s.phase, gimT: s.gimT, shield: s.shield, q: s.q });
    if (s.boss >= 0) m.boss = BOSSES[s.boss];
    if (s.isRef) G.bossRef = m;
    const p = trackPos(m.d, m.off); m.x = p.x; m.y = p.y;
  }
  calcStats(); renderSide(); updateHud(); bgmMode('calm');
  G.settle = null; openShop();
  $('sSettle').innerHTML = `💾 ${G.round}라운드까지 진행한 게임을 이어서 해요! (이어하기 ${G.cont}회)<br>필드 몬스터 ${fieldCount()}/120 · 퀴즈 정답률 ${accText()}`;
}
function refreshResume() {
  const d = loadRun(), b = $('bResume');
  if (d) { b.style.display = ''; b.innerHTML = `<i>💾</i>이어하기<small>${d.round}라운드 · 정답률 ${d.quizLog.length ? Math.round(d.quizLog.filter(q => q.ok).length / d.quizLog.length * 100) : 0}% · 오늘만 가능</small>`; }
  else b.style.display = 'none';
}
$('bResume').onclick = e => { e.stopPropagation(); sfx('card'); resumeRun(); };
refreshResume();
