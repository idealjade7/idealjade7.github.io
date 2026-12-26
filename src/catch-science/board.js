// 그림판 — 선 한 토막을 "선번호|색|굵기|x,y,x,y…" 글자로 주고받아요 (가로 1000, 세로 750 기준)
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k) { try { return JSON.parse(localStorage.getItem('sd_' + k)); } catch (e) { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem('sd_' + k) : localStorage.setItem('sd_' + k, JSON.stringify(v)); } catch (e) {} } };
const toast = t => { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => e.hidden = true, 3200); };
const PENS = ['#2a2036', '#f2483d', '#ff9a3d', '#ffd23f', '#3fae5a', '#4cb8f0', '#3451d1', '#a45fd6', '#9a6240', '#f7b7a3'];

// 여섯째 칸은 안쪽 색(옮긴 도형). 다섯째 칸은 종류: 없으면 선, p 안을 칠한 선, a 화살표, r 네모, o 동그라미, t 세모, s 별(가로·세로 두 점), b 채우기(누른 점)
function inkLine(g, str, w = 1000) {
  const [, c, lw, pts, kind, fill] = String(str).split('|'); if (!pts) return; const a = pts.split(',').map(Number), k = w / 1000; if (a.length < 2 || a.some(isNaN)) return; const col = /^#[0-9a-f]{6}$/i.test(c) ? c : '#2a2036';
  if (kind === 'b') return flood(g, Math.round(a[0] * k), Math.round(a[1] * k), col);
  g.strokeStyle = col; g.lineWidth = Math.min(80, +lw || 6) * k; g.lineCap = g.lineJoin = 'round'; g.beginPath(); const ins = () => { if (/^#[0-9a-f]{6}$/i.test(fill)) { g.fillStyle = fill; g.fill(); } };
  if (kind && kind !== 'p' && a.length === 4) {
    const [x, y, X, Y] = a.map(v => v * k), mx = (x + X) / 2, my = (y + Y) / 2, rx = Math.abs(X - x) / 2, ry = Math.abs(Y - y) / 2;
    if (kind === 'r') g.rect(Math.min(x, X), Math.min(y, Y), rx * 2, ry * 2); else if (kind === 'o') g.ellipse(mx, my, rx, ry, 0, 0, 7);
    else if (kind === 't') { g.moveTo(mx, y); g.lineTo(X, Y); g.lineTo(x, Y); g.closePath(); }
    else if (kind === 's') { const f = Y < y ? -1 : 1; for (let i = 0; i < 10; i++) { const t = i * Math.PI / 5, q = i % 2 ? .42 : 1; g.lineTo(mx + Math.sin(t) * rx * q, my - Math.cos(t) * ry * q * f); } g.closePath(); }
    else { const t = Math.atan2(Y - y, X - x), h = Math.min(Math.hypot(X - x, Y - y) * .45, 26 * k + g.lineWidth * 1.8); g.moveTo(x, y); g.lineTo(X, Y); [2.6, -2.6].forEach(d => { g.moveTo(X, Y); g.lineTo(X + Math.cos(t + d) * h, Y + Math.sin(t + d) * h); }); }
    if (kind !== 'a') ins(); g.stroke(); return;
  }
  g.moveTo(a[0] * k, a[1] * k); if (a.length === 2) g.lineTo(a[0] * k + .1, a[1] * k); for (let i = 2; i < a.length; i += 2) g.lineTo(a[i] * k, a[i + 1] * k); ins(); g.stroke();
}
const ordered = m => [...m].sort((a, b) => a[0] < b[0] ? -1 : 1).map(x => x[1]);   // 보낸 순서대로
// 채우기: 누른 곳과 비슷한 색으로 이어진 곳을 모두 칠해요. 선 가장자리의 흐린 점까지 한 칸 더 칠해 틈이 안 보여요
function flood(g, sx, sy, col) {
  const W = g.canvas.width, H = g.canvas.height; if (sx < 0 || sy < 0 || sx >= W || sy >= H) return;
  const im = g.getImageData(0, 0, W, H), d = im.data, px = new Uint32Array(d.buffer), s0 = px[sy * W + sx], r = s0 & 255, gr = s0 >> 8 & 255, b = s0 >> 16 & 255, on = new Uint8Array(W * H), n = parseInt(col.slice(1), 16), F = (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; if (F === s0) return;
  let lc = s0, lv = true; const ok = i => { const v = px[i]; if (v === s0) return true; if (v !== lc) { lc = v; const x = (v & 255) - r, y = (v >> 8 & 255) - gr, z = (v >> 16 & 255) - b; lv = x * x + y * y + z * z < 3600; } return lv; };
  const st = [sy * W + sx]; let x0 = W, x1 = 0, y0 = H, y1 = 0;
  while (st.length) {
    let i = st.pop(); if (on[i] || !ok(i)) continue; const y = i / W | 0, lo = y * W, hi = lo + W; while (i > lo && !on[i - 1] && ok(i - 1)) i--; let up = false, dn = false; if (i - lo < x0) x0 = i - lo; if (y < y0) y0 = y; if (y > y1) y1 = y;
    for (; i < hi && !on[i] && ok(i); i++) { on[i] = 1; if (y > 0) { const q = !on[i - W] && ok(i - W); if (q && !up) st.push(i - W); up = q; } if (y < H - 1) { const q = !on[i + W] && ok(i + W); if (q && !dn) st.push(i + W); dn = q; } } if (i - lo > x1) x1 = i - lo;
  }
  for (let y = Math.max(0, y0 - 1); y <= Math.min(H - 1, y1 + 1); y++) for (let x = Math.max(0, x0 - 1); x <= Math.min(W - 1, x1 + 1); x++) { const i = y * W + x; if (on[i] || x > 0 && on[i - 1] || x < W - 1 && on[i + 1] || y > 0 && on[i - W] || y < H - 1 && on[i + W]) px[i] = F; }
  g.putImageData(im, 0, 0);
}
const paper = (cv, w, h) => { cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); return g; };
function Board(cv) {
  const g = paper(cv, 1200, 900), M = new Map(), O = { cv, g, M, gone: 0 }; let raf = 0, top = '';
  const all = () => { raf = 0; g.fillStyle = '#fff'; g.fillRect(0, 0, 1200, 900); ordered(M).forEach(s => inkLine(g, s, 1200)); };
  return Object.assign(O, {
    add(k, s) { const old = k < top; M.set(k, s); if (old) { if (!raf) raf = requestAnimationFrame(all); return; } top = k; if (!raf) inkLine(g, s, 1200); }, rem(k) { M.delete(k); O.gone++; if (!raf) raf = requestAnimationFrame(all); }, all,
    seg(c, w, a) { inkLine(g, 'x|' + c + '|' + w + '|' + a.join(','), 1200); },
    list: () => [...M].sort((a, b) => a[0] < b[0] ? -1 : 1)
  });
}
// 작은 그림도 같은 크기로 그린 뒤 줄여야 채우기가 똑같이 나와요
function paint(cv, list) { const b = document.createElement('canvas'), g = paper(b, 1200, 900); list.forEach(s => inkLine(g, s, 1200)); cv.width = 480; cv.height = 360; const q = cv.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(b, 0, 0, 480, 360); }
// ── 옮기기: 같은 번호의 토막을 한 덩어리로 보고, 어디를 눌렀는지와 무엇이 함께 움직일지 정해요
const inPoly = (x, y, q) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [a, b] = q[i], [d, e] = q[j]; if (b > y !== e > y && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
const segD = (x, y, [a, b], [c, d]) => { const u = c - a, v = d - b, l = u * u + v * v, t = l ? Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / l)) : 0; return Math.hypot(x - a - u * t, y - b - v * t); };
function pieces(list) {
  const L = [], by = {}, fills = [];
  list.forEach(([k, s]) => { const [id, c, w, pts, kind = '', fill = ''] = s.split('|'), a = (pts || '').split(',').map(Number); if (a.length < 2 || a.some(isNaN)) return; if (kind === 'b') return fills.push({ k, s, c, x: a[0], y: a[1] });
    let o = by[id]; if (!o || kind) { o = by[id] = { ks: [], c, w: +w, kind, fill, a: [], er: c === '#ffffff' && +w >= 50 }; L.push(o); } o.ks.push([k, s]); o.a.push(...a); });
  L.forEach(o => {
    const a = o.a, q = []; if ('rots'.includes(o.kind) && o.kind) { const [x, y, X, Y] = a, mx = (x + X) / 2, my = (y + Y) / 2, rx = Math.abs(X - x) / 2, ry = Math.abs(Y - y) / 2, f = Y < y ? -1 : 1; if (o.kind === 'r') q.push([x, y], [X, y], [X, Y], [x, Y]); else if (o.kind === 't') q.push([mx, y], [X, Y], [x, Y]); else for (let i = 0, n = o.kind === 'o' ? 28 : 10; i < n; i++) { const t = i * 2 * Math.PI / n, z = o.kind === 's' && i % 2 ? .42 : 1; q.push([mx + Math.sin(t) * rx * z, my - Math.cos(t) * ry * z * f]); } o.shut = true; }
    else for (let i = 0; i < a.length; i += 2) q.push([a[i], a[i + 1]]);
    o.q = q; const xs = q.map(p => p[0]), ys = q.map(p => p[1]); o.b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; const dg = Math.hypot(o.b[2] - o.b[0], o.b[3] - o.b[1]);
    if (!o.shut) o.shut = o.kind !== 'a' && !o.er && q.length > 7 && dg > 40 && (!!o.fill || Math.hypot(q[0][0] - q[q.length - 1][0], q[0][1] - q[q.length - 1][1]) < Math.max(30, dg * .12));
    o.ar = 0; if (o.shut) { for (let i = 0, j = q.length - 1; i < q.length; j = i++) o.ar += q[j][0] * q[i][1] - q[i][0] * q[j][1]; o.ar = Math.abs(o.ar) / 2; } o.has = (x, y) => o.shut && inPoly(x, y, q); o.own = [];
  });
  // 채우기는 그 점을 둘러싼 가장 작은 모양의 색이 돼요
  fills.forEach(f => { const o = L.filter(o => o.ks[o.ks.length - 1][0] < f.k && o.has(f.x, f.y)).sort((a, b) => a.ar - b.ar)[0]; if (o) o.own.push(f); });
  return L;
}
function grab(list, x, y) {
  const L = pieces(list), T = L.filter(o => !o.er).reverse(), near = o => { const q = o.q; if (q.length === 1) return Math.hypot(x - q[0][0], y - q[0][1]) < o.w / 2 + 20; for (let i = 1; i < q.length; i++) if (segD(x, y, q[i - 1], q[i]) < o.w / 2 + 20) return true; return !!o.shut && segD(x, y, q[0], q[q.length - 1]) < o.w / 2 + 20; };
  const o = T.find(o => near(o) || ((o.fill || o.own.length) && o.has(x, y))) || T.filter(o => o.has(x, y)).sort((a, b) => a.ar - b.ar)[0]; if (!o) return null;
  // 안에 들어 있는 그림도 함께 옮겨요. 바탕이 되는 큰 모양부터 다시 그려요
  const inn = o.shut ? L.filter(z => z !== o && z.ar < o.ar && z.q.every(p => o.has(p[0], p[1]))) : [], all = [o, ...inn.filter(z => z.shut).sort((a, b) => b.ar - a.ar), ...inn.filter(z => !z.shut)];
  const gone = all.flatMap(z => [...z.ks, ...z.own.map(f => [f.k, f.s])]);
  return { b: o.b, gone, make: (dx, dy, id) => all.map((z, i) => { let a = z.a; while (a.length > 2400) a = a.filter((_, j) => j % 4 < 2 || j > a.length - 3); const f = z.own.length ? z.own[z.own.length - 1].c : z.fill, kd = z.kind && z.kind !== 'p' ? z.kind : f ? 'p' : ''; return `${id}${i ? '_' + i : ''}|${z.c}|${z.w}|${a.map((v, j) => Math.round(v + (j % 2 ? dy : dx))).join(',')}${kd ? '|' + kd : ''}${f ? '|' + f : ''}`; }) };
}
// 손가락·펜·마우스로 그리기. P.k = 도구 (없음 펜, l 직선, a·r·o·t·s 도형, b 채우기, m 옮기기)
function Pen(board, push, put = () => {}) {
  const cv = board.cv, P = { c: PENS[0], w: 8, k: '' }; let sid = 0, a = null, sent = 0, id = null, t = 0, k = '', snap = null, gone = 0, lastB = 0, mv = null, tipT = 0; const moved = [];
  const at = e => { const r = cv.getBoundingClientRect(), b = cv.clientLeft; return [Math.round((e.clientX - r.left - b) / cv.clientWidth * 1000), Math.round((e.clientY - r.top - b) / cv.clientHeight * 750)]; };
  const flush = end => { if (!a || k) return; const n = a.length; if (n > sent || (end && sent === 0)) { push(`${sid}|${P.c}|${P.w}|${a.slice(Math.max(0, sent - 2)).join(',')}`); sent = n; } };
  // 거의 똑바르거나 거의 같은 길이면 반듯하게 맞춰요
  const fit = p => { let dx = p[0] - a[0], dy = p[1] - a[1]; const X = Math.abs(dx), Y = Math.abs(dy); if (k === 'l' || k === 'a') { if (Y < X * .06) dy = 0; else if (X < Y * .06) dx = 0; } else if (Math.abs(X - Y) < Math.max(X, Y) * .1) { const m = Math.max(X, Y); dx = Math.sign(dx) * m; dy = Math.sign(dy) * m; } return [a[0], a[1], a[0] + dx, a[1] + dy]; };
  const back = () => board.gone === gone ? board.g.drawImage(snap, 0, 0) : board.all(), shape = q => `${sid}|${P.c}|${P.w}|${q.join(',')}${k === 'l' ? '' : '|' + k}`;
  const drag = () => { const g = board.g, z = mv; g.drawImage(snap, 0, 0); z.make(z.dx, z.dy, 'x').forEach(s => inkLine(g, s, 1200)); g.save(); g.setLineDash([14, 10]); g.lineWidth = 3; g.strokeStyle = '#4a7dff'; g.strokeRect((z.b[0] + z.dx) * 1.2 - 14, (z.b[1] + z.dy) * 1.2 - 14, (z.b[2] - z.b[0]) * 1.2 + 28, (z.b[3] - z.b[1]) * 1.2 + 28); g.restore(); };
  cv.onpointerdown = e => {
    if (id !== null) return; e.preventDefault(); k = P.k; sid = Date.now().toString(36);
    if (k === 'b') { if (Date.now() - lastB < 250) return; lastB = Date.now(); const p = at(e); if (p[0] >= 0 && p[1] >= 0 && p[0] < 1000 && p[1] < 750) { board.all(); push(`${sid}|${P.c}|1|${p.join(',')}|b`); } return; }
    if (k === 'm') { const p = at(e), h = grab(board.list(), p[0], p[1]); if (!h) { if (Date.now() - tipT > 2500) { tipT = Date.now(); toast('그린 도형이나 선을 누른 채 끌어 주세요.'); } return; }
      id = e.pointerId; try { cv.setPointerCapture(id); } catch (x) {} snap = snap || document.createElement('canvas'); const g = paper(snap, 1200, 900), out = new Set(h.gone.map(x => x[0])); board.list().forEach(([q, s]) => { if (!out.has(q)) inkLine(g, s, 1200); }); mv = { ...h, x: p[0], y: p[1], dx: 0, dy: 0 }; drag(); return; }
    id = e.pointerId; try { cv.setPointerCapture(id); } catch (x) {} a = at(e); sent = 0;
    if (k) { snap = snap || document.createElement('canvas'); snap.width = 1200; snap.height = 900; snap.getContext('2d').drawImage(cv, 0, 0); gone = board.gone; } else { board.seg(P.c, P.w, a); t = setInterval(flush, 120); }
  };
  cv.onpointermove = e => { if (e.pointerId !== id) return; if (mv) { const p = at(e), z = mv, X = (z.b[0] + z.b[2]) / 2, Y = (z.b[1] + z.b[3]) / 2; z.dx = Math.max(-X, Math.min(1000 - X, p[0] - z.x)); z.dy = Math.max(-Y, Math.min(750 - Y, p[1] - z.y)); drag(); return; } if (k) { back(); inkLine(board.g, shape(fit(at(e))), 1200); return; } const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; (ev.length ? ev : [e]).forEach(x => { const p = at(x), n = a.length; if (Math.hypot(p[0] - a[n - 2], p[1] - a[n - 1]) < 4) return; board.seg(P.c, P.w, [a[n - 2], a[n - 1], ...p]); a.push(...p); }); };
  const drop = ok => { const z = mv; mv = null; id = null; board.all(); if (!ok || Math.hypot(z.dx, z.dy) < 5) return; const ks = z.make(z.dx, z.dy, Date.now().toString(36)).map(s => push(s)); z.gone.forEach(([q]) => put(q, null)); moved.push({ ks, old: z.gone }); };
  // 되돌리기: 마지막이 옮기기였으면 원래 자리로, 아니면 마지막에 그린 것을 지워요
  P.undo = () => { const l = board.list(), z = l[l.length - 1]; if (!z || id !== null) return; const m = moved[moved.length - 1]; if (m && m.ks.includes(z[0])) { moved.pop(); m.ks.forEach(q => put(q, null)); m.old.forEach(([q, s]) => put(q, s)); return; } const s = z[1].split('|')[0]; l.filter(x => x[1].split('|')[0] === s).forEach(x => put(x[0], null)); };
  const up = e => { if (e.pointerId !== id) return; if (mv) return drop(e.type === 'pointerup'); if (k) { back(); const q = fit(at(e)); if (e.type === 'pointerup' && Math.hypot(q[2] - q[0], q[3] - q[1]) > 8) push(shape(q)); } else flush(true); clearInterval(t); a = null; id = null; };
  cv.onpointerup = up; cv.onpointercancel = up;
  P.off = () => { if (mv) drop(false); flush(true); if (a && k) back(); clearInterval(t); a = null; cv.onpointerdown = cv.onpointermove = cv.onpointerup = cv.onpointercancel = null; cv.style.cursor = ''; }; cv.style.cursor = 'crosshair';
  return P;
}
const TI = (() => { const w = s => `<svg viewBox="0 0 32 32" fill="none" stroke="#2a2036" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`; return [
  ['', '펜', w('<path d="M6 26L8 19L22 5L27 10L13 24Z" fill="#ffd23f"/><path d="M19 8L24 13"/>')], ['l', '직선', w('<path d="M6 26L26 6"/>')], ['a', '화살표', w('<path d="M5 27L25 7M13 6H26V19"/>')],
  ['o', '동그라미', w('<circle cx="16" cy="16" r="11"/>')], ['r', '네모', w('<path d="M5 7H27V25H5Z"/>')], ['t', '세모', w('<path d="M16 5L28 26H4Z"/>')], ['s', '별', w('<path d="M16 4L19.6 12L28 13L21.700 18.700L23.500 27L16 22.600L8.500 27L10.300 18.700L4 13L12.400 12Z"/>')],
  ['b', '채우기', w('<path d="M5 16L15 6L26 17L16 27Q14 28 12 27L5 20Q3 18 5 16Z" fill="#fff"/><path d="M5.500 17H26L16 27Q14 28 12 27L5 20Z" fill="#4cb8f0"/><path d="M15 6L11 2"/><path d="M28 21Q31 26 28 27.500Q25 26 28 21Z" fill="#4cb8f0" stroke-width="2"/>')],
  ['m', '옮기기', w('<path d="M16 4V28M4 16H28M12 8L16 4L20 8M12 24L16 28L20 24M8 12L4 16L8 20M24 12L28 16L24 20"/>')],
  ['e', '지우개', w('<path d="M4 20L17 7Q19 5 21 7L27 13Q29 15 27 17L18 26H10L4 20Z" fill="#fff"/><path d="M11 13L21 23L18 26H10L4 20Z" fill="#ff9fb5"/>')]]; })();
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
