// 숲속 교실 — 모든 화면 뒤에 깔리는 배경. 반 친구들이 문제를 맞힐 때마다 나무와 꽃이 자라요.
const Scene = (() => {
  const K = '#4a3524', s = `stroke="${K}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`, sv = (h, b = '0 0 120 140') => `<svg viewBox="${b}">${h}</svg>`;
  const trunk = `<path d="M50 134L54 88H68L72 134Z" fill="#a5693a" ${s}/>`;
  const PL = [
    sv(trunk + `<path d="M60 8Q84 6 90 28Q112 34 108 58Q110 86 82 88Q60 102 40 88Q10 88 12 60Q6 34 30 28Q36 8 60 8Z" fill="#6fc05a" ${s}/><path d="M34 44Q42 32 54 34M70 60Q80 56 86 62" fill="none" stroke="#a5e08a" stroke-width="6" stroke-linecap="round"/>`),
    sv(trunk + `<path d="M60 4L88 44H76L100 78H84L108 108H12L36 78H20L44 44H32Z" fill="#3f9a63" ${s}/><path d="M50 40L60 24M40 74L52 58" fill="none" stroke="#83cf9a" stroke-width="6" stroke-linecap="round"/>`),
    sv(`<path d="M34 134Q36 104 30 84M62 134Q62 92 62 66M90 134Q88 112 94 96" fill="none" stroke="#3f8f4e" stroke-width="7" stroke-linecap="round"/>` + [[30, 74, '#ff8fb0'], [62, 54, '#fff'], [94, 86, '#ffd75e']].map(([x, y, c]) => [0, 72, 144, 216, 288].map(a => `<ellipse cx="${x}" cy="${y - 13}" rx="10" ry="12" fill="${c}" stroke="${K}" stroke-width="4" transform="rotate(${a} ${x} ${y})"/>`).join('') + `<circle cx="${x}" cy="${y}" r="7" fill="#ff9f3e"/>`).join('')),
    sv(`<path d="M44 132Q50 106 46 88H76Q72 108 78 132Z" fill="#fff6e0" ${s}/><path d="M12 90Q14 44 60 42Q106 44 108 90Q60 104 12 90Z" fill="#ee5a3c" ${s}/><g fill="#fff"><circle cx="40" cy="68" r="8"/><circle cx="68" cy="58" r="7"/><circle cx="86" cy="78" r="7"/></g>`),
    sv(`<path d="M8 132Q0 98 28 92Q32 68 58 74Q84 64 92 90Q118 96 112 132Z" fill="#8ad06a" ${s}/><g fill="#ff5a7a" stroke="${K}" stroke-width="3"><circle cx="36" cy="108" r="7"/><circle cx="62" cy="96" r="7"/><circle cx="86" cy="114" r="7"/></g>`),
    sv(trunk + `<path d="M60 10Q88 8 96 34Q114 46 104 68Q98 92 70 88Q56 98 42 88Q12 90 14 62Q8 36 32 30Q40 10 60 10Z" fill="#8fce54" ${s}/><g fill="#ee5a3c" stroke="${K}" stroke-width="4"><circle cx="40" cy="50" r="8"/><circle cx="72" cy="38" r="8"/><circle cx="82" cy="68" r="8"/><circle cx="50" cy="74" r="8"/></g>`)];
  // [가로 %, 바닥에서 %, 크기 vh, 종류] — 그림판과 순위표에 가리지 않는 자리부터
  const AT = [[2, 24, 19, 0], [7, 10, 9, 2], [64, 25, 18, 1], [92, 9.5, 10, 4], [8.5, 27, 15, 1], [21, 10, 9, 3], [68.5, 21, 15, 5], [80, 9.5, 9, 2], [13, 9, 13, 5], [1, 10, 11, 4], [61.5, 20, 10, 2], [86, 9, 13, 0], [5, 20, 9, 3], [26, 9.5, 8, 2], [97, 9.5, 13, 1], [71.5, 27, 13, 0], [17, 12, 10, 4], [75, 9.5, 9, 3], [10.5, 20, 8, 2], [66, 18, 8, 4], [30, 10, 7, 3], [89, 12, 8, 2], [70, 10, 8, 2], [3.5, 9, 8, 2]];
  const cloud = '<svg viewBox="0 0 200 90"><path d="M24 80Q4 78 8 60Q12 44 32 48Q36 18 70 18Q96 18 104 38Q128 22 148 38Q160 48 156 58Q188 52 192 70Q190 82 172 80Z" fill="#fff"/></svg>';
  let box = null, was = '';
  function init() {
    box = document.createElement('div'); box.id = 'scene'; box.setAttribute('aria-hidden', 'true');
    box.innerHTML = `<div class="sun"></div><div class="stars">${[...Array(26)].map((_, i) => `<i style="left:${(i * 37.7) % 100}%;top:${(i * 17.3) % 44}%;animation-delay:-${i % 5 * .5}s"></i>`).join('')}</div>${[[6, 7, 17, 0], [46, 3, 12, 30], [78, 12, 15, 55]].map(([x, y, w, d]) => `<div class="cl0" style="left:${x}%;top:${y}%;width:${w}vw;min-width:110px;animation-delay:-${d}s">${cloud}</div>`).join('')}
      <svg class="hill" viewBox="0 0 1366 460" preserveAspectRatio="none"><path d="M0 130Q230 10 520 118T1050 88T1366 60V460H0Z" class="h1"/><path d="M0 250Q330 160 700 248T1366 214V460H0Z" class="h2"/></svg><div class="lamp">${[...Array(17)].map((_, i) => `<i style="left:${i * 6.25}%;top:${Math.round(34 * Math.sin((i % 4) / 4 * Math.PI))}px;background:${['#ff5a7a', '#ffd75e', '#5cc4ff', '#8ad06a'][i % 4]};animation-delay:-${i % 4 * .3}s"></i>`).join('')}</div><div class="plants"></div>`;
    document.body.prepend(box);
  }
  return {
    PL, now: [0, 1, 0], set(mode, k = 0, goal = 1, fest = 0) {
      this.now = [k, goal, fest]; if (!box) init(); const n = Math.min(AT.length, Math.round(k / goal * AT.length)), key = mode + n + !!fest; if (key === was) return; was = key; box.className = mode + (fest ? ' fest' : ''); const p = $('.plants', box);
      while (p.children.length > n) p.lastChild.remove();
      for (let i = p.children.length; i < n; i++) { const [x, b, h, t] = AT[i], e = document.createElement('div'); e.style.cssText = `left:${x}%;bottom:${b}%;height:${h}vh;z-index:${100 - Math.round(b)};animation-delay:${Math.min(.5, (i % 6) * .09)}s`; e.innerHTML = PL[t]; p.append(e); }
    }
  };
})();
const forest = f => f ? `${Scene.PL[0]}<span><i style="width:${Math.min(100, f[0] / f[1] * 100)}%"></i></span><b>${f[2] ? '숲 완성!' : `${f[0]}/${f[1]}`}</b>` : '';
// 숲 전체 풍경: 앞을 가리는 것 없이 지금까지 자란 만큼 보여 줘요. 뒤쪽부터 [가로 %, 바닥에서 %, 크기, 종류]
const VIEW = [[12, 40, 17, 1], [86, 41, 17, 0], [50, 43, 15, 5], [30, 42, 16, 0], [69, 42, 16, 1], [4, 36, 20, 5], [96, 36, 20, 1], [21, 34, 20, 5], [79, 34, 20, 5], [40, 36, 17, 1], [60, 36, 17, 0], [50, 32, 11, 4], [10, 25, 23, 0], [90, 25, 23, 0], [31, 27, 11, 2], [69, 27, 11, 3], [20, 20, 11, 4], [80, 20, 11, 2], [42, 25, 9, 3], [59, 25, 9, 2], [3, 14, 13, 3], [97, 14, 13, 4], [14, 9, 12, 2], [87, 9, 12, 2]];
function woods(k, goal, sec = 1.6) {
  const n = Math.min(VIEW.length, Math.round(k / goal * VIEW.length));
  return `<div class="wd"><svg class="hill" viewBox="0 0 1366 460" preserveAspectRatio="none" aria-hidden="true"><path d="M0 110Q230 10 520 90T1050 70T1366 50V460H0Z" fill="#a9dc8a"/><path d="M0 230Q330 150 700 220T1366 196V460H0Z" fill="#86c96a"/></svg>${VIEW.slice(0, n).map(([x, b, h, t], i) => `<div style="left:${x}%;bottom:${b}%;--h:${h};animation-delay:${(.15 + i / n * sec).toFixed(2)}s">${Scene.PL[t]}</div>`).join('')}</div>`;
}
// 게임 중 아무 때나 숲 막대를 누르면 열려요
function forestView(root) {
  $$('.fview', root).forEach(x => x.remove()); const [k, goal, fest] = Scene.now, e = document.createElement('div'); e.className = 'fes fview'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', '우리 반 숲');
  e.innerHTML = `${woods(k, goal, .8)}<div class="fin2"><h2>${fest ? '우리 반이 완성한 숲' : k ? '우리 반 숲이 자라고 있어요' : '아직 빈 땅이에요'}</h2><p>${fest ? `함께 ${k}문제를 맞혔어요!` : `${k} / ${goal} · ${goal - k}문제만 더 맞히면 완성!`}</p><button class="btn">닫기</button></div>`;
  root.append(e); const t = setTimeout(() => e.remove(), 9000); e.onclick = () => { clearTimeout(t); e.remove(); };
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.fom,[data-fv]'), r = b && b.closest('#host,#stu'); if (r) forestView(r); });
// 목표를 채운 순간의 축제: 나무가 차례로 솟아 숲이 완성돼요
function festival(root, who, gift) {
  const e = document.createElement('div'), C = ['#ff5a7a', '#ffd75e', '#5cc4ff', '#8ad06a', '#c9a0ff']; $$('.fview', root).forEach(x => x.remove()); e.className = 'fes go';
  e.innerHTML = `${woods(1, 1)}${[...Array(46)].map((_, i) => `<i class="cf" style="left:${(i * 23.7) % 100}%;background:${C[i % 5]};animation-delay:${1.5 + (i % 9) * .12}s;animation-duration:${1.9 + (i % 5) * .28}s"></i>`).join('')}<div class="fin2"><b>성공!</b><h2>우리 반이 숲을 완성했어요</h2>${gift ? '<p>빈손인 친구들에게 아이템 선물!</p>' : ''}</div><div class="dance">${shuffle(who).slice(0, 8).map(c => avatar(c, { nobg: 1 })).join('')}</div>`;
  root.append(e); setTimeout(() => e.remove(), 6600);
}
