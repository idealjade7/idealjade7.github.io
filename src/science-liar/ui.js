// 화면에서 함께 쓰는 것들
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { raw(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, get(k) { return this.raw('sl_' + k); }, set(k, v) { try { v == null ? localStorage.removeItem('sl_' + k) : localStorage.setItem('sl_' + k, JSON.stringify(v)); } catch (e) {} } };
const toast = t => { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => e.hidden = true, 3200); };
const J = s => { try { return s ? JSON.parse(s) : null; } catch (e) { return null; } };
const wa = n => esc(n) + ((n.charCodeAt(n.length - 1) - 0xAC00) % 28 > 0 && /[가-힣]$/.test(n) ? '이' : '가');
const un = n => esc(n) + ((n.charCodeAt(n.length - 1) - 0xAC00) % 28 > 0 && /[가-힣]$/.test(n) ? '은' : '는');
// 라이어 가면: 캐릭터 눈 위에 덧그려요
const masked = c => avatar(c, { nobg: 1 }).replace(/<\/svg>$/, `<path d="M44 78Q72 66 100 82Q128 66 156 78Q160 112 132 114Q112 114 100 98Q88 114 68 114Q40 112 44 78Z" fill="#f0452a" stroke="#2a2036" stroke-width="5" stroke-linejoin="round"/><ellipse cx="74" cy="93" rx="13" ry="9" fill="#fff"/><ellipse cx="126" cy="93" rx="13" ry="9" fill="#fff"/><circle cx="78" cy="93" r="6" fill="#2a2036"/><circle cx="130" cy="93" r="6" fill="#2a2036"/></svg>`);
const face = c => avatar(c, { nobg: 1 });
const tiles = (b, o = {}) => `<div class="tb">${b.map((w, i) => o.tap ? `<button class="tl" data-b="${i}" aria-pressed="false"><i>${i + 1}</i>${esc(w)}</button>` : `<div class="tl${o.on === i ? ' on' : o.on >= 0 ? ' x' : ''}"><i>${i + 1}</i>${esc(w)}</div>`).join('')}</div>`;
const modal = h => { const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div role="dialog" aria-modal="true">${h}</div>`; document.body.append(m); m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-x]')) m.remove(); }); return m; };
const WIN = { c: '라이어 검거!', l: '라이어 탈출!', r: '역전승!' };
const stamp = (root, w) => { const e = document.createElement('div'); e.className = 'stamp' + (w === 'c' ? ' c' : ''); e.innerHTML = `<b>${WIN[w] || w}</b>`; root.append(e); setTimeout(() => e.remove(), 2200); };
const Sfx = (() => { let ac, off = store.get('mute') === 1; const S = { turn: [[660, 0, .12], [880, .1, .18]], tick: [[600, 0, .05]], go: [[523, 0, .14], [659, .12, .14], [784, .24, .3]], drum: [[150, 0, .12]], c: [[523, 0, .2], [659, .13, .2], [784, .26, .2], [1047, .4, .6]], l: [[330, 0, .25], [262, .22, .3], [196, .46, .6]], r: [[392, 0, .12], [523, .12, .12], [659, .24, .12], [988, .36, .6]] };
  return { play(k) { if (off) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); (S[k] || []).forEach(([f, t, d]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = k === 'drum' ? 'sine' : 'triangle'; o.frequency.value = f; o.connect(g).connect(ac.destination); g.gain.setValueAtTime(k === 'drum' ? .5 : .16, ac.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + t + d); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + d); }); } catch (e) {} }, get off() { return off; }, flip() { off = !off; store.set('mute', off ? 1 : 0); } }; })();
const clsName = c => /^\d-\d+$/.test(c || '') ? c.replace('-', '학년 ') + '반' : '';
const PH = { see: '역할 확인', talk: '설명', ask: '질문 시간', vote: '토론과 투표', re: '다시 투표', cnt: '투표 공개', gue: '라이어의 마지막 기회', res: '끝' };
const secs = (g, now) => Math.max(0, Math.ceil((g.left || g.end - now) / 1000));
