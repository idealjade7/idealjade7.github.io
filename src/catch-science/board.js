// 그림판 — 선 한 토막을 "선번호|색|굵기|x,y,x,y…" 글자로 주고받아요 (가로 1000, 세로 750 기준)
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k) { try { return JSON.parse(localStorage.getItem('sd_' + k)); } catch (e) { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem('sd_' + k) : localStorage.setItem('sd_' + k, JSON.stringify(v)); } catch (e) {} } };
const toast = t => { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => e.hidden = true, 3200); };
const PENS = ['#2a2036', '#f2483d', '#ff9a3d', '#ffd23f', '#3fae5a', '#4cb8f0', '#3451d1', '#a45fd6', '#9a6240', '#f7b7a3'];

function inkLine(g, str, w = 1000) {
  const [, c, lw, pts] = String(str).split('|'); if (!pts) return; const a = pts.split(',').map(Number), k = w / 1000; if (a.length < 2 || a.some(isNaN)) return;
  g.strokeStyle = /^#[0-9a-f]{6}$/i.test(c) ? c : '#2a2036'; g.lineWidth = Math.min(80, +lw || 6) * k; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(a[0] * k, a[1] * k);
  if (a.length === 2) g.lineTo(a[0] * k + .1, a[1] * k); for (let i = 2; i < a.length; i += 2) g.lineTo(a[i] * k, a[i + 1] * k); g.stroke();
}
function Board(cv) {
  cv.width = 1200; cv.height = 900; const g = cv.getContext('2d'), M = new Map(); let raf = 0;
  const all = () => { raf = 0; g.clearRect(0, 0, 1200, 900); M.forEach(s => inkLine(g, s, 1200)); };
  return {
    cv, M, add(k, s) { M.set(k, s); if (!raf) inkLine(g, s, 1200); }, rem(k) { M.delete(k); if (!raf) raf = requestAnimationFrame(all); },
    seg(c, w, a) { inkLine(g, 'x|' + c + '|' + w + '|' + a.join(','), 1200); },
    lastSid() { let s = ''; M.forEach(v => s = v.split('|')[0]); return s; }
  };
}
function paint(cv, list) { cv.width = 480; cv.height = 360; const g = cv.getContext('2d'); list.forEach(s => inkLine(g, s, 480)); }
// 손가락·펜·마우스로 그리기
function Pen(board, push) {
  const cv = board.cv, P = { c: PENS[0], w: 8 }; let sid = 0, a = null, sent = 0, id = null, t = 0;
  const at = e => { const r = cv.getBoundingClientRect(), b = cv.clientLeft; return [Math.round((e.clientX - r.left - b) / cv.clientWidth * 1000), Math.round((e.clientY - r.top - b) / cv.clientHeight * 750)]; };
  const flush = end => { if (!a) return; const n = a.length; if (n > sent || (end && sent === 0)) { push(`${sid}|${P.c}|${P.w}|${a.slice(Math.max(0, sent - 2)).join(',')}`); sent = n; } };
  cv.onpointerdown = e => { if (id !== null) return; e.preventDefault(); id = e.pointerId; try { cv.setPointerCapture(id); } catch (x) {} sid = Date.now().toString(36); a = at(e); sent = 0; board.seg(P.c, P.w, a); t = setInterval(flush, 120); };
  cv.onpointermove = e => { if (e.pointerId !== id) return; const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; (ev.length ? ev : [e]).forEach(x => { const p = at(x), n = a.length; if (Math.hypot(p[0] - a[n - 2], p[1] - a[n - 1]) < 4) return; board.seg(P.c, P.w, [a[n - 2], a[n - 1], ...p]); a.push(...p); }); };
  const up = e => { if (e.pointerId !== id) return; flush(true); clearInterval(t); a = null; id = null; };
  cv.onpointerup = up; cv.onpointercancel = up;
  P.off = () => { flush(true); clearInterval(t); a = null; cv.onpointerdown = cv.onpointermove = cv.onpointerup = cv.onpointercancel = null; cv.style.cursor = ''; }; cv.style.cursor = 'crosshair';
  return P;
}
// 정답 순간 연출과 불꽃
const FLAME = '<svg class="fl" viewBox="0 0 100 120" aria-hidden="true"><path d="M50 4 Q58 30 78 44 Q98 62 90 88 Q82 116 50 116 Q18 116 10 88 Q4 64 24 48 Q26 62 36 64 Q30 32 50 4Z" fill="#ff6b2c" stroke="#2a2036" stroke-width="5" stroke-linejoin="round"/><path d="M52 48 Q58 66 70 78 Q76 104 50 108 Q26 104 32 82 Q38 86 44 84 Q42 64 52 48Z" fill="#ffd23f"/></svg>';
const RAYS = `<svg class="rays" viewBox="-100 -100 200 200" aria-hidden="true">${[...Array(12)].map((_, i) => `<path d="M0 0L-14 -150H14Z" transform="rotate(${i * 30})"/>`).join('')}</svg>`;
function cutscene(root, h, who, o = {}) {
  $$('.cut', root).forEach(x => x.remove()); const e = document.createElement('div'), tag = []; e.className = 'cut'; if (who.t !== undefined && o.team) e.style.setProperty('--cc', TEAMS[who.t][1]);
  if (o.mul === 3) tag.push('마지막 문제 3배'); else if (o.mul === 2) tag.push('황금 문제 2배'); if (h.combo >= 2) tag.push(`${h.combo}문제 연속! +1`); if (h.cut) tag.push(`${h.cut}연승 저지! +1`);
  e.innerHTML = `${RAYS}<div class="cin"><div class="cav">${h.combo >= 2 ? FLAME : ''}${avatar(who.c, { nobg: 1 })}</div><b>${o.me ? '내가 맞혔다!' : esc(who.n) + ' 정답!'}</b>${who.tt ? chip(who.tt) : ''}<div class="ctg"><i>+${h.pt + h.bonus}점</i>${tag.map(x => `<span>${x}</span>`).join('')}</div><p>${h.sec}초 만에 「${esc(o.w)}」</p></div>`; root.append(e); setTimeout(() => e.remove(), 2600);
}
// 체험 화면과 첫 화면에서 쓰는 견본 그림
const DOODLE = (() => {
  const arc = (x, y, rx, ry, a = 0, b = 360, rot = 0) => { const o = [], R = rot * Math.PI / 180; for (let d = a; d <= b + .1; d += Math.max(4, (b - a) / 60)) { const t = d * Math.PI / 180, u = Math.cos(t) * rx, v = Math.sin(t) * ry; o.push(Math.round(x + u * Math.cos(R) - v * Math.sin(R) + Math.sin(d * .05) * 3), Math.round(y + u * Math.sin(R) + v * Math.cos(R) + Math.cos(d * .04) * 3)); } return o; };
  const ln = (...p) => { const o = [p[0], p[1]]; for (let i = 2; i < p.length; i += 2) for (let k = 1; k <= 12; k++) o.push(Math.round(p[i - 2] + (p[i] - p[i - 2]) * k / 12), Math.round(p[i - 1] + (p[i + 1] - p[i - 1]) * k / 12)); return o; };
  const fill = (x, y, r) => { const o = []; for (let i = -r; i <= r; i += 14) { const w = Math.sqrt(Math.max(0, r * r - i * i)); (o.length / 4) % 2 ? o.push(Math.round(x + w), y + i, Math.round(x - w), y + i) : o.push(Math.round(x - w), y + i, Math.round(x + w), y + i); } return o; };
  const K = PENS[0], star = (x, y) => [[PENS[3], 8, ln(x - 16, y, x + 16, y)], [PENS[3], 8, ln(x, y - 16, x, y + 16)]];
  return {
    '토성': [[PENS[3], 20, fill(500, 375, 130)], [K, 10, arc(500, 375, 140, 140)], [PENS[2], 16, arc(500, 375, 270, 70, -30, 210, -14)], [K, 8, arc(500, 375, 292, 84, -34, 214, -14)], ...star(150, 150), ...star(850, 610), ...star(820, 130)],
    '초승달': [[PENS[3], 22, arc(470, 375, 185, 185, -80, 80)], [K, 10, arc(470, 375, 200, 200, -90, 90)], [K, 10, arc(400, 375, 212, 212, -71, 71)], ...star(230, 220), ...star(760, 190), ...star(790, 560)],
    '혜성': [[PENS[5], 20, fill(330, 480, 66)], [K, 10, arc(330, 480, 78, 78)], [PENS[5], 14, ln(385, 420, 800, 130)], [PENS[5], 14, ln(405, 470, 850, 230)], [PENS[5], 14, ln(350, 400, 700, 90)], ...star(180, 180), ...star(760, 560)],
    '흑점': [[PENS[2], 22, fill(500, 375, 200)], [PENS[1], 12, arc(500, 375, 212, 212)], [K, 26, arc(440, 320, 16, 10)], [K, 24, arc(560, 420, 18, 12)], [K, 18, arc(480, 470, 8, 6)], [PENS[1], 10, ln(230, 160, 300, 220)], [PENS[1], 10, ln(770, 160, 700, 220)], [PENS[1], 10, ln(500, 60, 500, 130)], [PENS[4], 12, ln(730, 330, 610, 400, 640, 370)]],
    '목성': [[PENS[9], 22, fill(500, 375, 215)], [K, 10, arc(500, 375, 226, 226)], [PENS[8], 20, ln(310, 280, 690, 280)], [PENS[8], 24, ln(285, 350, 715, 350)], [PENS[8], 18, ln(320, 500, 680, 500)], [PENS[1], 22, arc(590, 430, 40, 20)], [PENS[6], 12, arc(860, 620, 22, 22)]],
    '월식': [[PENS[3], 20, fill(140, 375, 80)], [PENS[1], 10, arc(140, 375, 92, 92)], [PENS[5], 20, fill(500, 375, 90)], [PENS[4], 18, ln(450, 350, 500, 330, 540, 380)], [K, 10, arc(500, 375, 102, 102)], [K, 8, ln(505, 272, 900, 310)], [K, 8, ln(505, 478, 900, 440)], [PENS[0], 18, fill(800, 375, 38)], [PENS[2], 10, arc(800, 375, 50, 50)]]
  };
})();
