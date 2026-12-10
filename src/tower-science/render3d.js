// ---------------- 3D 그리기 (three.js) ----------------
// 게임 논리는 2D 평면(x, y)에서 돌고, 여기서 3D 세계(X = x - TX, Z = y - TY, 높이 h)로 옮겨 그린다.
const cv = $('cv'), OV = $('ov2d'), ox = OV.getContext('2d');
let R3 = null;
function boltCol() { return G.evo.berserk && S.stimOn ? '#ff4a6a' : G.evo.avatar ? '#ff6a4a' : '#b9a6ff'; }
const FLOOR_R = 380, MSC = 1.45;   // 몬스터 크기 배율(보이는 크기)

// --- 절차적 텍스처 ---
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; }
function noiseFill(g, w, h, n, a) { for (let i = 0; i < n; i++) { g.fillStyle = Math.random() < 0.5 ? `rgba(0,0,0,${a * Math.random()})` : `rgba(255,255,255,${a * 0.6 * Math.random()})`; const s = Math.random() * 3 + 1; g.fillRect(Math.random() * w, Math.random() * h, s, s); } }
function floorCanvas() {
  const N = 2048, c = mkCanvas(N), g = c.getContext('2d'), k = N / 2 / FLOOR_R;
  g.fillStyle = '#26212c'; g.fillRect(0, 0, N, N);
  g.translate(N / 2, N / 2); g.scale(k, k);
  const stoneRing = (r0, r1, len, base, var_, mortar) => {
    const n = Math.max(6, Math.round((Math.PI * (r0 + r1)) / len));
    for (let i = 0; i < n; i++) {
      const a0 = i / n * Math.PI * 2 + 0.004, a1 = (i + 1) / n * Math.PI * 2 - 0.004;
      const l = base[2] + (Math.random() - 0.5) * var_;
      g.fillStyle = `hsl(${base[0] + (Math.random() - 0.5) * 8},${base[1]}%,${l}%)`;
      g.beginPath(); g.arc(0, 0, r1 - 0.7, a0, a1); g.arc(0, 0, r0 + 0.7, a1, a0, true); g.closePath(); g.fill();
      // 가장자리 음영
      g.strokeStyle = `rgba(255,255,255,0.07)`; g.lineWidth = 1; g.stroke();
    }
    g.strokeStyle = mortar; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, r0, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, r1, 0, 7); g.stroke();
  };
  // 안쪽 바닥: 동심원 판석
  for (let r = 40, i = 0; r < 262; r += 32, i++) stoneRing(r, Math.min(r + 32, 262), 46 + i * 4, [255, 8, 26], 8, '#100c16');
  // 트랙 (밝은 사암 타일)
  stoneRing(RT - 26, RT, 30, [36, 26, 46], 10, '#3b2a1c');
  stoneRing(RT, RT + 26, 30, [36, 26, 44], 10, '#3b2a1c');
  // 트랙 바깥 경계 & 가장자리
  stoneRing(RT + 26, FLOOR_R - 14, 40, [255, 6, 22], 7, '#0d0a12');
  g.strokeStyle = '#c9a15a'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, FLOOR_R - 12, 0, 7); g.stroke();
  g.strokeStyle = '#8a6a34'; g.lineWidth = 2; [RT - 27, RT + 27].forEach(r => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); });
  // 중앙 나침반 별
  const star = (R, r, n, rot, c1, c2) => {
    for (let i = 0; i < n; i++) {
      const a = rot + i / n * Math.PI * 2, b = a + Math.PI / n, b2 = a - Math.PI / n;
      g.fillStyle = c1; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); g.lineTo(Math.cos(b) * r, Math.sin(b) * r); g.closePath(); g.fill();
      g.fillStyle = c2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); g.lineTo(Math.cos(b2) * r, Math.sin(b2) * r); g.closePath(); g.fill();
    }
  };
  g.fillStyle = '#1b1621'; g.beginPath(); g.arc(0, 0, 170, 0, 7); g.fill();
  g.strokeStyle = '#a8864c'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 170, 0, 7); g.stroke();
  g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 158, 0, 7); g.stroke();
  star(160, 46, 8, -Math.PI / 2 + Math.PI / 8, '#6e5a40', '#4d3e2c');
  star(165, 40, 4, -Math.PI / 2, '#c4a46a', '#8f7446');
  g.fillStyle = '#2a2232'; g.beginPath(); g.arc(0, 0, 48, 0, 7); g.fill();
  g.strokeStyle = '#c4a46a'; g.lineWidth = 2; g.stroke();
  // 원소 기호 룬
  g.font = 'bold 15px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const runes = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Fe', 'Cu', 'Ag', 'Au'];
  runes.forEach((r, i) => { const a = i / runes.length * Math.PI * 2; g.save(); g.translate(Math.cos(a) * 214, Math.sin(a) * 214); g.rotate(a + Math.PI / 2); g.fillStyle = '#0c0910'; g.fillText(r, 0, 1); g.fillStyle = '#7d6aa8'; g.fillText(r, 0, 0); g.restore(); });
  g.strokeStyle = '#4a3d66'; g.lineWidth = 1.5; [198, 230].forEach(r => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); });
  g.setTransform(1, 0, 0, 1, 0, 0);
  noiseFill(g, N, N, 60000, 0.18);
  // 원 밖은 투명
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(N / 2, N / 2, N / 2, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
  return c;
}
function brickCanvas(w, h, base, rows, cols) {
  const c = mkCanvas(w, h), g = c.getContext('2d');
  g.fillStyle = '#120e16'; g.fillRect(0, 0, w, h);
  const bh = h / rows, bw = w / cols;
  for (let r = 0; r < rows; r++) for (let i = -1; i < cols; i++) {
    const x = i * bw + (r % 2 ? bw / 2 : 0); const l = base[2] + (Math.random() - 0.5) * 10;
    g.fillStyle = `hsl(${base[0]},${base[1]}%,${l}%)`; g.fillRect(x + 2, r * bh + 2, bw - 4, bh - 4);
    g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 2, r * bh + 2, bw - 4, 3);
  }
  noiseFill(g, w, h, w * h / 40, 0.2); return c;
}
function roofCanvas() {
  const w = 512, h = 256, c = mkCanvas(w, h), g = c.getContext('2d');
  g.fillStyle = '#4a0d12'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 10; r++) for (let i = -1; i < 24; i++) {
    const x = i * w / 22 + (r % 2 ? w / 44 : 0), y = r * h / 10;
    g.fillStyle = `hsl(${356 + Math.random() * 6},${62 + Math.random() * 10}%,${30 + Math.random() * 10}%)`;
    g.beginPath(); g.ellipse(x + w / 44, y + h / 14, w / 46, h / 13, 0, 0, Math.PI); g.fill();
  }
  noiseFill(g, w, h, 4000, 0.2); return c;
}
function bannerCanvas() {
  const c = mkCanvas(64, 160), g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, '#5a1fd0'); gr.addColorStop(1, '#2a0f6e'); g.fillStyle = gr;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 0); g.lineTo(64, 140); g.lineTo(32, 160); g.lineTo(0, 140); g.closePath(); g.fill();
  g.strokeStyle = '#ffd86b'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#ffd86b'; g.font = 'bold 34px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⚛', 32, 62);
  return c;
}
function glowCanvas(core) {
  const c = mkCanvas(128), g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(core, 'rgba(255,255,255,.75)'); gr.addColorStop(0.45, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c;
}
function softCanvas() { const c = mkCanvas(64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.6, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; }
function scorchCanvas() { const c = mkCanvas(128), g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(8,3,4,.95)'); gr.addColorStop(0.55, 'rgba(40,14,8,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c; }
function ringCanvas() { const c = mkCanvas(256), g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 60, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.8, 'rgba(255,255,255,.9)'); gr.addColorStop(0.88, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return c; }
function runeRingCanvas() {
  const c = mkCanvas(512), g = c.getContext('2d'); g.translate(256, 256);
  g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 236, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 196, 0, 7); g.stroke();
  g.fillStyle = '#fff'; g.font = 'bold 30px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const t = 'ΔΣΩλμπ∞≈∫√αβγ'; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g.save(); g.rotate(a); g.fillText(t[i % t.length], 0, -216); g.restore(); }
  return c;
}

// --- 몬스터 모델 (뾰족한 세균형) ---
function hashDir(x, y, z) { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); }
function colorGeo(T, geo, col) { geo = geo.index ? geo.toNonIndexed() : geo; const n = geo.attributes.position.count, a = new Float32Array(n * 3), c = new T.Color(col); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } geo.setAttribute('color', new T.BufferAttribute(a, 3)); return geo; }
function mergeGeos(T, list) {
  let n = 0; for (const g of list) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
  for (const g of list) { P.set(g.attributes.position.array, o * 3); Nn.set(g.attributes.normal.array, o * 3); C.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; }
  const m = new T.BufferGeometry(); m.setAttribute('position', new T.BufferAttribute(P, 3)); m.setAttribute('normal', new T.BufferAttribute(Nn, 3)); m.setAttribute('color', new T.BufferAttribute(C, 3)); return m;
}
function monsterGeo(T, kind, col, tier = 0) {
  let body = new T.IcosahedronGeometry(1, 1); if (body.index) body = body.toNonIndexed();
  const p = body.attributes.position, spike = kind === 'tank' ? 1.18 : 1.34, thr = kind === 'tank' ? 0.72 : 0.64;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), L = Math.hypot(x, y, z), h = hashDir(Math.round(x * 50), Math.round(y * 50), Math.round(z * 50));
    const s = (h > thr && z < 0.55 ? spike : 0.94 + h * 0.08) / L; // 얼굴 쪽은 가시 없이 매끈하게
    p.setXYZ(i, x * s, y * s * (kind === 'fast' ? 0.8 : 1), z * s * (kind === 'fast' ? 1.25 : 1));
  }
  body.computeVertexNormals(); body = colorGeo(T, body, col);
  const parts = [body];
  const add = (geo, c, f) => { geo = geo.index ? geo.toNonIndexed() : geo; if (f) f(geo); parts.push(colorGeo(T, geo, c)); };
  const fz = kind === 'fast' ? 1.12 : 0.86;   // 얼굴 앞면 위치
  const red = kind === 'elite' || tier >= 3;
  const eye = x => {
    add(new T.SphereGeometry(0.25, 12, 10), '#ffffff', g => { g.scale(1, 1.1, 0.7); g.translate(x, 0.2, fz - 0.06); });
    add(new T.SphereGeometry(0.15, 10, 8), red ? '#ff1a3c' : '#120a18', g => { g.scale(1, 1.1, 0.6); g.translate(x * 1.04, 0.17, fz + 0.05); });
    add(new T.SphereGeometry(0.06, 8, 6), '#ffffff', g => g.translate(x - 0.06, 0.27, fz + 0.12));
  };
  eye(-0.3); eye(0.3);
  // 볼터치 + 입
  for (const s of [-1, 1]) add(new T.SphereGeometry(0.12, 10, 8), '#ff8fb0', g => { g.scale(1.3, 0.6, 0.35); g.translate(s * 0.55, -0.08, fz - 0.12); });
  add(new T.SphereGeometry(0.2, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), '#2a0c18', g => { g.scale(1.1, 0.8, 0.5); g.translate(0, -0.2, fz - 0.02); });
  if (tier >= 2) for (const s of [-1, 1]) add(new T.ConeGeometry(0.05, 0.12, 5), '#ffffff', g => { g.rotateX(Math.PI); g.translate(s * 0.1, -0.24, fz + 0.06); }); // 송곳니
  if (kind === 'elite') {
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; add(new T.ConeGeometry(0.13, 0.42, 5), '#ffc93a', g => g.translate(Math.cos(a) * 0.32, 1.18, Math.sin(a) * 0.32)); }
    add(new T.CylinderGeometry(0.42, 0.46, 0.16, 12, 1, true), '#e0a51e', g => g.translate(0, 0.98, 0));
  }
  // ===== 10라운드마다 강해지는 모습 =====
  const hx = kind === 'elite' ? 0.62 : 0.42;
  if (tier >= 1) for (const s of [-1, 1]) add(new T.ConeGeometry(0.17, tier >= 4 ? 0.8 : 0.58, 8), tier >= 4 ? '#ffd84a' : '#fff4d6', g => { g.rotateZ(-s * 0.55); g.translate(s * (hx + 0.1), 1.02, 0.15); }); // 뿔
  if (tier >= 2) { // 가시 목걸이 갑옷
    add(new T.TorusGeometry(0.86, 0.09, 6, 24), '#4a4458', g => { g.rotateX(Math.PI / 2); g.translate(0, -0.42, 0); });
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; add(new T.ConeGeometry(0.06, 0.2, 5), '#c9d6ea', g => { g.rotateZ(-Math.PI / 2); g.rotateY(-a); g.translate(Math.cos(a) * 0.95, -0.42, Math.sin(a) * 0.95); }); }
  }
  if (tier >= 3) for (let i = 0; i < 3; i++) add(new T.OctahedronGeometry(0.24, 0), '#7fe8ff', g => { g.scale(0.7, 1.9, 0.7); g.rotateX(-0.5); g.translate((i - 1) * 0.38, 0.75 - Math.abs(i - 1) * 0.15, -0.7); }); // 등 수정 가시
  if (tier >= 4) for (const s of [-1, 1]) { // 박쥐 날개
    const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(1.0, 0.55); sh.lineTo(0.82, 0.05); sh.lineTo(0.95, -0.2); sh.lineTo(0.6, -0.12); sh.lineTo(0.5, -0.4); sh.lineTo(0.2, -0.2); sh.lineTo(0, 0);
    add(new T.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false }), '#3a1450', g => { g.scale(s * 1.5, 1.5, 1); g.rotateY(s * 0.45); g.translate(s * 0.6, 0.35, -0.45); });
  }
  return mergeGeos(T, parts);
}

// --- 보스 모델: 이름에 맞는 귀여운 개성파 5종 (앞쪽 = +Z) ---
function bossGeo(T, idx) {
  const parts = [];
  const add = (geo, col, f) => { geo = geo.index ? geo.toNonIndexed() : geo; if (f) f(geo); parts.push(colorGeo(T, geo, col)); };
  const sph = (r, w = 20, h = 14) => new T.SphereGeometry(r, w, h);
  const eye = (x, y, z, r, iris = '#1a0f24', glow) => {
    add(sph(r), '#ffffff', g => { g.scale(1, 1.12, 0.7); g.translate(x, y, z); });
    add(sph(r * 0.62), glow || iris, g => { g.scale(1, 1.1, 0.6); g.translate(x + r * 0.05, y - r * 0.05, z + r * 0.38); });
    add(sph(r * 0.24, 10, 8), '#ffffff', g => g.translate(x - r * 0.22, y + r * 0.3, z + r * 0.68));
    add(sph(r * 0.1, 8, 6), '#ffffff', g => g.translate(x + r * 0.22, y - r * 0.2, z + r * 0.66));
  };
  const blush = (x, y, z, col = '#ff8fb0') => add(sph(0.16, 12, 8), col, g => { g.scale(1.3, 0.6, 0.35); g.translate(x, y, z); });
  const smile = (y, z, r = 0.16, col = '#3a1020', open) => {
    if (open) add(sph(r, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), col, g => { g.scale(1.2, 0.9, 0.5); g.translate(0, y, z); });
    else add(new T.TorusGeometry(r, r * 0.22, 6, 16, Math.PI), col, g => { g.rotateZ(Math.PI); g.translate(0, y + r * 0.4, z); });
  };
  if (idx === 0) { // 증식하는 세균 여왕: 말랑한 젤리 몸 + 왕관 + 몸에 붙은 아기 세포들
    add(sph(1, 28, 20), '#7be36a', g => g.scale(1.05, 0.92, 1));
    add(sph(0.62, 20, 14), '#b8ff9e', g => { g.scale(1, 0.85, 0.5); g.translate(0, -0.05, 0.62); }); // 배
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; add(new T.ConeGeometry(0.06, 0.3, 5), '#5fc54e', g => { g.rotateZ(-Math.PI / 2); g.rotateY(-a); g.translate(Math.cos(a) * 1.08, -0.45, Math.sin(a) * 1.0); }); } // 섬모
    [[-0.95, 0.35, 0.25, 0.3], [0.98, 0.15, 0.3, 0.26], [0.55, -0.62, 0.62, 0.22], [-0.6, 0.72, -0.35, 0.24], [0.2, 0.25, -1.0, 0.28]].forEach(([x, y, z, r]) => {
      add(sph(r, 14, 10), '#a6f58f', g => g.translate(x, y, z)); const n = new T.Vector3(x, y, z).normalize();
      add(sph(r * 0.22, 8, 6), '#1a0f24', g => g.translate(x + n.x * r * 0.85 - r * 0.2, y + n.y * r * 0.85 + r * 0.15, z + n.z * r * 0.85));
      add(sph(r * 0.22, 8, 6), '#1a0f24', g => g.translate(x + n.x * r * 0.85 + r * 0.2, y + n.y * r * 0.85 + r * 0.15, z + n.z * r * 0.85));
    });
    eye(-0.36, 0.22, 0.78, 0.24, '#14320f'); eye(0.36, 0.22, 0.78, 0.24, '#14320f');
    blush(-0.62, -0.06, 0.72); blush(0.62, -0.06, 0.72); smile(-0.18, 0.9, 0.14);
    add(new T.CylinderGeometry(0.42, 0.48, 0.2, 16, 1, true), '#ffc93a', g => g.translate(0, 0.98, 0));
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + Math.PI / 2; add(new T.ConeGeometry(0.1, 0.32, 6), '#ffd84a', g => g.translate(Math.cos(a) * 0.42, 1.22, Math.sin(a) * 0.42)); add(sph(0.06, 8, 6), '#ff5aa0', g => g.translate(Math.cos(a) * 0.42, 1.4, Math.sin(a) * 0.42)); }
  } else if (idx === 1) { // 강철 껍질 거인: 둥근 철갑 로봇, 리벳·안테나·작은 팔
    add(new T.CapsuleGeometry(0.82, 0.4, 8, 20), '#9fb6d6', g => g.scale(1.15, 1, 1));
    add(new T.CylinderGeometry(0.98, 0.98, 0.22, 24, 1, true), '#6d7f9c', g => g.translate(0, -0.3, 0)); // 허리 띠
    add(new T.BoxGeometry(1.15, 0.62, 0.3), '#2a3448', g => g.translate(0, 0.38, 0.8)); // 얼굴 화면
    eye(-0.27, 0.4, 0.96, 0.17, '#1a0f24', '#5fe3ff'); eye(0.27, 0.4, 0.96, 0.17, '#1a0f24', '#5fe3ff');
    smile(0.18, 0.97, 0.1, '#5fe3ff');
    blush(-0.5, 0.18, 0.97, '#ff9ab8'); blush(0.5, 0.18, 0.97, '#ff9ab8');
    for (const [x, y] of [[-0.62, 0.7], [0.62, 0.7], [-0.62, 0.06], [0.62, 0.06]]) add(sph(0.07, 8, 6), '#e6edf7', g => g.translate(x, y, 0.88));
    for (const s of [-1, 1]) { add(new T.CapsuleGeometry(0.2, 0.35, 6, 10), '#7f93b3', g => { g.rotateZ(s * 0.5); g.translate(s * 1.12, -0.15, 0.1); }); add(sph(0.24, 12, 10), '#c9d6ea', g => g.translate(s * 1.3, -0.5, 0.15)); }
    add(new T.CylinderGeometry(0.04, 0.04, 0.5, 6), '#c9d6ea', g => g.translate(0, 1.4, 0)); add(sph(0.12, 10, 8), '#ff5a6e', g => g.translate(0, 1.68, 0));
    add(new T.BoxGeometry(0.5, 0.2, 0.3), '#6d7f9c', g => g.translate(0, 1.12, 0));
  } else if (idx === 2) { // 시간 왜곡자: 시계 얼굴, 톱니 귀, 기울어진 시간 고리
    add(sph(1, 28, 20), '#6fd3ff');
    add(new T.CylinderGeometry(0.78, 0.78, 0.12, 32), '#fffbea', g => { g.rotateX(Math.PI / 2); g.translate(0, -0.05, 0.86); });
    add(new T.TorusGeometry(0.78, 0.06, 8, 32), '#e0a51e', g => g.translate(0, -0.05, 0.93));
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(new T.BoxGeometry(0.04, i % 3 ? 0.08 : 0.15, 0.03), '#3a2a50', g => { g.rotateZ(-a); g.translate(Math.sin(a) * 0.66, -0.05 + Math.cos(a) * 0.66, 0.94); }); }
    add(new T.BoxGeometry(0.05, 0.36, 0.03), '#3a2a50', g => { g.translate(0, 0.18, 0); g.rotateZ(-0.9); g.translate(0, -0.05, 0.95); });
    add(new T.BoxGeometry(0.06, 0.26, 0.03), '#d02a4a', g => { g.translate(0, 0.13, 0); g.rotateZ(2.3); g.translate(0, -0.05, 0.96); });
    eye(-0.32, 0.22, 0.92, 0.2, '#123a5a'); eye(0.32, 0.22, 0.92, 0.2, '#123a5a');
    blush(-0.55, -0.12, 0.92); blush(0.55, -0.12, 0.92); smile(-0.3, 0.95, 0.1);
    for (const s of [-1, 1]) { add(new T.CylinderGeometry(0.3, 0.3, 0.14, 10), '#e0a51e', g => { g.rotateZ(Math.PI / 2); g.translate(s * 1.0, 0.55, 0); }); add(new T.CylinderGeometry(0.12, 0.12, 0.18, 10), '#fffbea', g => { g.rotateZ(Math.PI / 2); g.translate(s * 1.03, 0.55, 0); }); }
    add(new T.TorusGeometry(1.38, 0.07, 8, 48), '#bff3ff', g => { g.rotateX(Math.PI / 2 - 0.35); g.rotateZ(0.3); });
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; add(sph(0.11, 10, 8), '#ffe66d', g => { g.translate(Math.cos(a) * 1.38, 0, Math.sin(a) * 1.38); g.rotateX(-0.35); }); }
    add(new T.ConeGeometry(0.18, 0.25, 12), '#e0a51e', g => { g.rotateX(Math.PI); g.translate(0, 1.18, 0); }); add(new T.ConeGeometry(0.18, 0.25, 12), '#e0a51e', g => g.translate(0, 1.42, 0)); add(sph(0.08, 8, 6), '#fff3b0', g => g.translate(0, 1.32, 0)); // 모래시계 모자
  } else if (idx === 3) { // 역병 소환사: 후드 쓴 꼬마 마법사, 빛나는 눈, 문어 다리, 지팡이
    add(sph(0.88, 24, 16), '#d9b8ff', g => g.scale(1, 0.95, 1));
    add(new T.ConeGeometry(1.08, 1.6, 24, 1, true), '#6a2fb0', g => { g.translate(0, 0.55, -0.12); });
    add(new T.TorusGeometry(0.86, 0.12, 8, 28), '#4a1f80', g => { g.rotateX(-0.25); g.translate(0, 0.12, 0.12); });
    add(sph(0.12, 10, 8), '#ffd84a', g => g.translate(0.08, 1.42, -0.28)); // 후드 끝 방울
    eye(-0.3, 0.05, 0.74, 0.21, '#1a0f24', '#7dff6a'); eye(0.3, 0.05, 0.74, 0.21, '#1a0f24', '#7dff6a');
    blush(-0.56, -0.25, 0.68); blush(0.56, -0.25, 0.68); smile(-0.38, 0.82, 0.1, '#3a1020', true);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; add(new T.CapsuleGeometry(0.14, 0.45, 6, 10), i % 2 ? '#a66df0' : '#8a4fe0', g => { g.rotateX(0.9); g.rotateY(-a + Math.PI / 2); g.translate(Math.cos(a) * 0.62, -0.78, Math.sin(a) * 0.62); }); }
    add(new T.CylinderGeometry(0.05, 0.05, 1.8, 8), '#8a5a2a', g => { g.rotateZ(-0.15); g.translate(1.05, 0.05, 0.3); });
    add(sph(0.22, 16, 12), '#7dff6a', g => g.translate(1.18, 0.98, 0.3)); add(new T.TorusGeometry(0.24, 0.04, 6, 16), '#ffd84a', g => g.translate(1.18, 0.98, 0.3));
    for (const s of [-1, 1]) add(new T.ConeGeometry(0.22, 0.5, 12), '#6a2fb0', g => { g.rotateZ(s * 1.9); g.translate(s * 0.86, -0.15, 0.2); });
  } else { // 혼돈의 핵: 큰 외눈 핵 + 주위를 도는 무지개 결정 + 작은 송곳니
    add(sph(1, 28, 20), '#ff3d6e');
    add(sph(0.7, 20, 14), '#ff9ab8', g => { g.scale(1, 1, 0.45); g.translate(0, 0.05, 0.7); });
    add(sph(0.46), '#ffffff', g => { g.scale(1, 1.05, 0.55); g.translate(0, 0.12, 0.88); });
    add(sph(0.3), '#2a0a3a', g => { g.scale(1, 1.1, 0.5); g.translate(0, 0.1, 1.04); });
    add(sph(0.14, 10, 8), '#ff3d6e', g => { g.scale(1, 1, 0.5); g.translate(0, 0.1, 1.12); });
    add(sph(0.11, 10, 8), '#ffffff', g => g.translate(-0.12, 0.26, 1.14)); add(sph(0.05, 8, 6), '#ffffff', g => g.translate(0.12, 0.0, 1.13));
    for (let i = 0; i < 5; i++) add(new T.BoxGeometry(0.04, 0.16, 0.03), '#2a0a3a', g => { g.translate(0, 0.62, 0); g.rotateZ((i - 2) * 0.32); g.translate(0, 0.1, 0.96); }); // 속눈썹
    for (const s of [-1, 1]) add(new T.ConeGeometry(0.07, 0.16, 6), '#ffffff', g => { g.rotateX(Math.PI); g.translate(s * 0.16, -0.5, 0.86); });
    add(new T.TorusGeometry(0.2, 0.04, 6, 14, Math.PI), '#2a0a3a', g => { g.rotateZ(Math.PI); g.translate(0, -0.38, 0.88); });
    blush(-0.62, -0.25, 0.72); blush(0.62, -0.25, 0.72);
    const cols = ['#ff5a5a', '#ffb347', '#ffe66d', '#5df2a8', '#5fb8ff', '#b98bff', '#ff7ad9', '#ffffff'];
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8; add(new T.OctahedronGeometry(0.16, 0), cols[i], g => { g.scale(0.8, 1.5, 0.8); g.translate(Math.cos(a) * 1.4, Math.sin(a * 2) * 0.25 + 0.1, Math.sin(a) * 1.4); }); }
    add(new T.TorusGeometry(1.4, 0.03, 6, 64), '#ffd6e8');
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(new T.ConeGeometry(0.1, 0.34, 6), '#c21f4a', g => { g.translate(0, 1.08, 0); g.rotateZ(Math.cos(a) * 0.5); g.rotateX(Math.sin(a) * 0.5); }); }
  }
  const m = mergeGeos(T, parts); m.computeBoundingSphere(); return m;
}

// --- 초기화 ---
function init3D() {
  const { THREE: T, EffectComposer, RenderPass, UnrealBloomPass, OutputPass } = window.T3;
  const renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(); scene.background = new T.Color('#05040c'); scene.fog = new T.Fog('#090616', 1100, 2600);
  const camera = new T.PerspectiveCamera(40, 1, 10, 6000);
  const tex = (c, rep) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  // 빛
  scene.add(new T.HemisphereLight('#8f86ff', '#2b1a12', 1.1));
  const sun = new T.DirectionalLight('#ffe4c4', 2.6); sun.position.set(-320, 700, 260); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = sc.bottom = -420; sc.right = sc.top = 420; sc.near = 100; sc.far = 1600; sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.6;
  scene.add(sun);
  const rim = new T.DirectionalLight('#7f6bff', 1.2); rim.position.set(300, 200, -500); scene.add(rim);
  const towerLight = new T.PointLight('#8fdcff', 60000, 900, 2); towerLight.position.set(0, CRY_H, 0); scene.add(towerLight);
  const portalLight = new T.PointLight('#ff5ad5', 25000, 500, 2); scene.add(portalLight);
  // 별 하늘
  { const n = 2200, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = 2600 + Math.random() * 1200, s = Math.sqrt(1 - u * u); pos[i * 3] = Math.cos(th) * s * r; pos[i * 3 + 1] = u * r * 0.8 - 300; pos[i * 3 + 2] = Math.sin(th) * s * r; const c = new T.Color().setHSL(0.6 + Math.random() * 0.25, 0.5, 0.65 + Math.random() * 0.35); col.set([c.r, c.g, c.b], i * 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
    const starTex = new T.CanvasTexture(softCanvas()); scene.add(new T.Points(g, new T.PointsMaterial({ size: 5, map: starTex, vertexColors: true, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.95, depthWrite: false, blending: T.AdditiveBlending }))); }
  // 성운 (멀리 있는 커다란 빛 덩어리)
  const glowTex = tex(glowCanvas(0.12)), softTex = tex(softCanvas());
  [['#5b2fd1', -1400, -500, -2200, 2400], ['#b02f8a', 1600, -200, -2000, 1900], ['#1d6fb8', 300, -1200, -1500, 2200], ['#2fb59a', -1800, -1000, 600, 1600]].forEach(([c, x, y, z, s]) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, transparent: true, opacity: 0.35, blending: T.AdditiveBlending, depthWrite: false, fog: false })); sp.position.set(x, y, z); sp.scale.set(s, s, 1); scene.add(sp); });
  // 떠 있는 섬 (바닥 + 돌벽 + 아래로 깎인 바위)
  const floorMat = new T.MeshStandardMaterial({ map: tex(floorCanvas()), roughness: 0.88, metalness: 0.05, transparent: true });
  floorMat.bumpMap = floorMat.map; floorMat.bumpScale = 2.2;
  const floor = new T.Mesh(new T.CircleGeometry(FLOOR_R, 128), floorMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const wallTex = tex(brickCanvas(1024, 128, [260, 8, 24], 3, 40), [3, 1]);
  const wall = new T.Mesh(new T.CylinderGeometry(FLOOR_R, FLOOR_R - 20, 70, 128, 1, true), new T.MeshStandardMaterial({ map: wallTex, roughness: 0.95 })); wall.position.y = -35; wall.receiveShadow = true; scene.add(wall);
  const rockTex = tex(brickCanvas(512, 256, [270, 10, 15], 6, 10), [6, 2]);
  const rockGeo = new T.CylinderGeometry(FLOOR_R - 20, 40, 380, 48, 6, true); { const p = rockGeo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 185) { const k = 1 + (Math.random() - 0.5) * 0.18; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } } rockGeo.computeVertexNormals(); }
  const rock = new T.Mesh(rockGeo, new T.MeshStandardMaterial({ map: rockTex, roughness: 1, flatShading: true, color: '#8a7f9a' })); rock.position.y = -70 - 190; scene.add(rock);
  // 가장자리 금테 + 기둥과 화로
  const trim = new T.Mesh(new T.TorusGeometry(FLOOR_R, 3.2, 8, 160), new T.MeshStandardMaterial({ color: '#c9a15a', metalness: 0.8, roughness: 0.35 })); trim.rotation.x = Math.PI / 2; trim.position.y = 1; scene.add(trim);
  const pillarMat = new T.MeshStandardMaterial({ map: tex(brickCanvas(256, 256, [255, 7, 30], 8, 3)), roughness: 0.9 });
  const braziers = [];
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) / 8 * Math.PI * 2, x = Math.cos(a) * (FLOOR_R - 22), z = Math.sin(a) * (FLOOR_R - 22);
    if (z > 200 && Math.abs(x) < 160) continue; // 카메라 앞을 가리지 않게
    const pl = new T.Mesh(new T.CylinderGeometry(9, 12, 56, 8), pillarMat); pl.position.set(x, 28, z); pl.castShadow = true; scene.add(pl);
    const cap = new T.Mesh(new T.CylinderGeometry(15, 10, 8, 8), new T.MeshStandardMaterial({ color: '#3b3048', metalness: 0.4, roughness: 0.6 })); cap.position.set(x, 60, z); scene.add(cap);
    braziers.push({ x, z, ph: Math.random() * 6 });
  }
  // 포탈 (트랙 시작점, 세워진 소용돌이 고리)
  const pp = trackPos(START_D), pX = pp.x - TX, pZ = pp.y - TY;
  const portal = new T.Group(); portal.position.set(pX, 34, pZ); scene.add(portal); portalLight.position.set(pX, 40, pZ);
  const pr1 = new T.Mesh(new T.TorusGeometry(30, 3.5, 10, 48), new T.MeshStandardMaterial({ color: '#2a1838', emissive: '#ff4ad0', emissiveIntensity: 2.2, roughness: 0.3 })); portal.add(pr1);
  const pDisk = new T.Mesh(new T.CircleGeometry(28, 40), new T.MeshBasicMaterial({ map: tex(runeRingCanvas()), color: '#ff7ae6', transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); portal.add(pDisk);
  for (const s of [-1, 1]) { const st = new T.Mesh(new T.BoxGeometry(10, 74, 10), pillarMat); st.position.set(s * 38, 3, 0); st.castShadow = true; portal.add(st); }
  // 수호탑
  const tower = new T.Group(); scene.add(tower);
  const stoneMat = new T.MeshStandardMaterial({ map: tex(brickCanvas(512, 256, [258, 8, 36], 8, 10), [2, 1]), roughness: 0.85 });
  const darkMat = new T.MeshStandardMaterial({ color: '#2e2640', roughness: 0.7, metalness: 0.3 });
  const goldMat = new T.MeshStandardMaterial({ color: '#d9b25a', metalness: 0.85, roughness: 0.3 });
  const add = (geo, mat, y, cast = true) => { const m = new T.Mesh(geo, mat); m.position.y = y; m.castShadow = cast; m.receiveShadow = true; tower.add(m); return m; };
  add(new T.CylinderGeometry(54, 60, 14, 12), darkMat, 7);
  add(new T.CylinderGeometry(46, 50, 10, 12), stoneMat, 19);
  add(new T.CylinderGeometry(30, 40, 78, 16), stoneMat, 63);
  add(new T.TorusGeometry(31, 2.2, 6, 24), goldMat, 70).rotation.x = Math.PI / 2;
  add(new T.CylinderGeometry(42, 34, 12, 16), darkMat, 108);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const b = add(new T.BoxGeometry(10, 12, 8), stoneMat, 120); b.position.x = Math.cos(a) * 38; b.position.z = Math.sin(a) * 38; b.rotation.y = -a; }
  const roof = add(new T.ConeGeometry(48, 46, 16), new T.MeshStandardMaterial({ map: tex(roofCanvas(), [2, 1]), roughness: 0.6, metalness: 0.1 }), 140);
  add(new T.SphereGeometry(4, 10, 8), goldMat, 165);
  // 창문 빛
  const winMat = new T.MeshStandardMaterial({ color: '#111', emissive: '#7fd8ff', emissiveIntensity: 1.6 });
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4; const w = new T.Mesh(new T.BoxGeometry(6, 14, 2), winMat); w.position.set(Math.cos(a) * 33.5, 78, Math.sin(a) * 33.5); w.rotation.y = -a + Math.PI / 2; tower.add(w); }
  const crystalMat = new T.MeshStandardMaterial({ color: '#bff3ff', emissive: '#4fd0ff', emissiveIntensity: 0.9, roughness: 0.08, metalness: 0.2, flatShading: true, transparent: true, opacity: 0.95 });
  const crystal = new T.Mesh(new T.OctahedronGeometry(15, 0), crystalMat); crystal.scale.set(1, 1.6, 1); crystal.position.y = CRY_H + 12; crystal.castShadow = true; tower.add(crystal);
  const knowRings = []; for (let i = 0; i < 6; i++) { const r = new T.Mesh(new T.TorusGeometry(24 + i * 6, 0.9, 6, 48), new T.MeshBasicMaterial({ color: new T.Color().setHSL((45 + i * 40) / 360, 1, 0.65), transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false })); r.position.y = CRY_H + 12; r.visible = false; tower.add(r); knowRings.push(r); }
  // ===== 수호탑 진화 단계별 장식 =====
  const tierG = [null, new T.Group(), new T.Group(), new T.Group(), new T.Group()]; tierG.slice(1).forEach(g => { g.visible = false; tower.add(g); });
  { // 2단계: 황금 왕관 성벽 + 깃발 + 룬 띠
    const g = tierG[1];
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, c = new T.Mesh(new T.ConeGeometry(3.4, 11, 6), goldMat); c.position.set(Math.cos(a) * 38, 131, Math.sin(a) * 38); c.castShadow = true; g.add(c); }
    const bTex = tex(bannerCanvas());
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + Math.PI / 4, b = new T.Mesh(new T.PlaneGeometry(15, 38), new T.MeshStandardMaterial({ map: bTex, transparent: true, side: T.DoubleSide, roughness: 0.8 })); b.position.set(Math.cos(a) * 43.5, 88, Math.sin(a) * 43.5); b.rotation.y = -a + Math.PI / 2; g.add(b); }
    const band = new T.Mesh(new T.TorusGeometry(35.2, 1.6, 6, 48), new T.MeshStandardMaterial({ color: '#1a2a3a', emissive: '#4fd0ff', emissiveIntensity: 0.9 })); band.rotation.x = Math.PI / 2; band.position.y = 45; g.add(band);
  }
  const stones = new T.Group();
  { // 3단계: 보라 지붕(재질 교체) + 지붕 금테 + 탑을 도는 룬석
    const g = tierG[2];
    const trim2 = new T.Mesh(new T.TorusGeometry(46, 2.4, 6, 40), goldMat); trim2.rotation.x = Math.PI / 2; trim2.position.y = 118; g.add(trim2);
    const sMat = new T.MeshStandardMaterial({ color: '#3a3058', roughness: 0.6, emissive: '#7b5bff', emissiveIntensity: 0.55, flatShading: true });
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2, s = new T.Mesh(new T.OctahedronGeometry(9, 0), sMat); s.scale.set(0.8, 1.6, 0.8); s.position.set(Math.cos(a) * 82, 0, Math.sin(a) * 82); s.castShadow = true; stones.add(s); }
    stones.position.y = 96; g.add(stones);
  }
  const shards = new T.Group(), halo = new T.Mesh(new T.TorusGeometry(32, 1.6, 8, 64), goldMat);
  { // 4단계: 오벨리스크 + 수정 파편 + 금빛 고리
    const g = tierG[3];
    const oMat = new T.MeshStandardMaterial({ color: '#2e2640', roughness: 0.5, metalness: 0.4 }), tipMat = new T.MeshStandardMaterial({ color: '#bff3ff', emissive: '#4fd0ff', emissiveIntensity: 1.2 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3, o = new T.Mesh(new T.CylinderGeometry(2.5, 6, 44, 4), oMat); o.position.set(Math.cos(a) * 78, 22, Math.sin(a) * 78); o.castShadow = true; g.add(o); const tip = new T.Mesh(new T.OctahedronGeometry(4, 0), tipMat); tip.position.set(Math.cos(a) * 78, 48, Math.sin(a) * 78); g.add(tip); }
    const shMat = new T.MeshStandardMaterial({ color: '#dff8ff', emissive: '#6fd8ff', emissiveIntensity: 0.9, flatShading: true });
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, s = new T.Mesh(new T.OctahedronGeometry(4.5, 0), shMat); s.scale.set(0.7, 1.5, 0.7); s.position.set(Math.cos(a) * 30, Math.sin(i * 2) * 6, Math.sin(a) * 30); shards.add(s); }
    g.add(shards); halo.rotation.x = Math.PI / 2; g.add(halo);
  }
  const beam = new T.Mesh(new T.CylinderGeometry(16, 30, 1400, 24, 1, true), new T.MeshBasicMaterial({ color: '#9fe8ff', transparent: true, opacity: 0.12, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
  const groundHalo = new T.Mesh(new T.RingGeometry(104, 112, 96), new T.MeshBasicMaterial({ color: '#ffd86b', transparent: true, opacity: 0.45, blending: T.AdditiveBlending, depthWrite: false }));
  { // 5단계: 빛기둥 + 바닥 후광
    const g = tierG[4]; beam.position.y = CRY_H + 700; g.add(beam); groundHalo.rotation.x = -Math.PI / 2; groundHalo.position.y = 1.8; g.add(groundHalo);
  }
  const roofRed = roof.material, roofPurple = new T.MeshStandardMaterial({ map: roofRed.map, color: '#a98bff', roughness: 0.45, metalness: 0.3, emissive: '#2a0f6e', emissiveIntensity: 0.4 });
  const powerRing = new T.Mesh(new T.RingGeometry(66, 96, 64), new T.MeshBasicMaterial({ map: tex(runeRingCanvas()), color: '#a88bff', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); powerRing.rotation.x = -Math.PI / 2; powerRing.position.y = 1.5; scene.add(powerRing);
  { // 링 지오메트리 UV를 원형 텍스처에 맞춤
    const g = powerRing.geometry, p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 192 + 0.5, p.getY(i) / 192 + 0.5); }
  // 몬스터 지오메트리
  const KCOL = { norm: '#4fe07a', fast: '#33d0e8', tank: '#e0842e', elite: '#e8304f', minion: '#b45cf0', wrong: '#7b4dff' };
  const mgeo = {}; for (const k in KCOL) { mgeo[k] = monsterGeo(T, k, KCOL[k]); for (let ti = 1; ti <= 4; ti++) mgeo[k + ti] = monsterGeo(T, k, KCOL[k], ti); }
  const bgeo = {}; BOSSES.forEach((B, i) => bgeo[B.name] = bossGeo(T, i));
  const shieldGeo = new T.SphereGeometry(1, 24, 16);
  // 파티클 (빛: 가산 혼합 / 일반: 연기·조각)
  const ptsShader = (map, additive) => new T.ShaderMaterial({
    uniforms: { map: { value: map }, scale: { value: 500 } },
    vertexShader: 'attribute float size; attribute float alpha; attribute vec3 color; varying vec3 vC; varying float vA; uniform float scale; void main(){ vC=color; vA=alpha; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=min(512.0, size*scale/ -mv.z); gl_Position=projectionMatrix*mv; }',
    fragmentShader: 'uniform sampler2D map; varying vec3 vC; varying float vA; void main(){ vec4 t=texture2D(map,gl_PointCoord); gl_FragColor=vec4(vC*t.rgb, t.a*vA); }',
    transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending,
  });
  const mkPts = (N, map, additive) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(N * 3), 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('size', new T.BufferAttribute(new Float32Array(N), 1).setUsage(T.DynamicDrawUsage));
    g.setAttribute('alpha', new T.BufferAttribute(new Float32Array(N), 1).setUsage(T.DynamicDrawUsage));
    const m = new T.Points(g, ptsShader(map, additive)); m.frustumCulled = false; m.renderOrder = additive ? 10 : 5; scene.add(m);
    return { m, g, N, n: 0, P: g.attributes.position.array, C: g.attributes.color.array, Sz: g.attributes.size.array, A: g.attributes.alpha.array };
  };
  const glowPts = mkPts(6000, glowTex, true), softPts = mkPts(1500, softTex, false);
  // 큰 빛(폭발·유성) 스프라이트, 바닥 고리, 그을음
  const pool = (n, make) => { const arr = []; for (let i = 0; i < n; i++) { const o = make(); o.visible = false; scene.add(o); arr.push(o); } return arr; };
  const sprites = pool(70, () => new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false })));
  const ringTex = tex(ringCanvas());
  const rings = pool(70, () => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map: ringTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 8; return m; });
  const scTex = tex(scorchCanvas());
  const decals = pool(32, () => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map: scTex, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.6; m.renderOrder = 2; return m; });
  const runeTex = tex(runeRingCanvas());
  const zoneMeshes = pool(12, () => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map: runeTex, color: '#bff3ff', transparent: true, blending: T.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 1.2; return m; });
  // 후처리 (빛 번짐)
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new T.Vector2(512, 512), 0.38, 0.4, 0.88); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  R3 = { tierG, stones, shards, halo, beam, groundHalo, roofRed, roofPurple, curTier: -1, T, renderer, scene, camera, composer, bloom, sun, towerLight, portalLight, portal, pr1, pDisk, tower, crystal, crystalMat, roof, knowRings, powerRing, mgeo, bgeo, shieldGeo, glowPts, softPts, sprites, rings, decals, zoneMeshes, braziers, monMeshes: new Map(), v: new T.Vector3(), col: new T.Color(), w: 0, h: 0, camBase: new T.Vector3(), look: new T.Vector3(0, 30, 20) };
  resize3D();
}
function resize3D() {
  if (!R3) return;
  const st = cv.parentElement, w = st.clientWidth, h = st.clientHeight; if (!w || !h) return;
  R3.w = w; R3.h = h; if (R3.vo) { R3.camera.clearViewOffset(); R3.vo = 0; }
  R3.renderer.setSize(w, h, false); R3.composer.setSize(w, h);
  const dpr = R3.renderer.getPixelRatio(); if (st.id === 'stage') { OV.width = Math.round(w * dpr); OV.height = Math.round(h * dpr); }
  const cam = R3.camera; cam.aspect = w / h;
  // 화면 비율에 맞춰 경기장이 다 보이도록 거리 조절
  const fitW = 860 / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect), fitH = 800 / (2 * Math.tan(cam.fov * Math.PI / 360));
  const dist = Math.max(fitW, fitH) * 1.0;
  R3.camBase.set(0, dist * 0.78, dist * 0.66); cam.updateProjectionMatrix();
  for (const p of [R3.glowPts, R3.softPts]) p.m.material.uniforms.scale.value = h * dpr / (2 * Math.tan(cam.fov * Math.PI / 360));
}
window.addEventListener('resize', resize3D);
// 로비에서는 같은 3D 화면을 전체 화면 배경으로 옮겨 천천히 돌려 보여 준다
function placeCanvas() {
  const inLobby = $('lobby').classList.contains('show'), target = inLobby ? $('lobby3d') : $('stage');
  if (cv.parentElement !== target) { target.insertBefore(cv, target.firstChild); R3.w = 0; R3.vo = 0; R3.camera.clearViewOffset(); resize3D(); }
  return inLobby;
}
function lobbyScene(t) {
  const T = R3.T;
  if (!R3.demo) {
    R3.demo = [];
    const kinds = ['norm', 'fast', 'norm', 'tank', 'elite', 'norm', 'fast', 'minion', 'norm', 'tank', 'norm', 'elite', 'fast', 'norm', 'minion', 'norm', 'tank', 'norm'];
    const mat = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.55, metalness: 0.1 });
    kinds.forEach((k, i) => { const me = new T.Mesh(R3.mgeo[k], mat); me.castShadow = true; R3.scene.add(me); R3.demo.push({ me, d: i / kinds.length * TRACK_LEN + rnd(-20, 20), s: { norm: 11, fast: 9, tank: 14, elite: 16, minion: 9 }[k] * MSC, off: rnd(-10, 10), sp: { fast: 80, tank: 36 }[k] || 52, wob: rnd(0, 6) }); });
    const bm = new T.Mesh(R3.bgeo[BOSSES[4].name], new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.05, emissive: BOSSES[4].col, emissiveIntensity: 0.12 }));
    bm.castShadow = true; R3.scene.add(bm); R3.demo.push({ me: bm, d: TRACK_LEN * 0.53, s: 30 * MSC, off: 0, sp: 26, wob: 0, boss: true });
    R3.demoZap = 0; R3.demoBolt = null;
  }
  for (const o of R3.demo) {
    o.me.visible = true; o.d += o.sp / 60; o.wob += 0.1;
    const p = trackPos(o.d, o.off), a = o.d / RT - Math.PI / 2;
    o.x = p.x; o.y = p.y;
    o.me.position.set(p.x - TX, o.s * 1.05 + Math.abs(Math.sin(o.wob)) * o.s * 0.25, p.y - TY);
    o.me.rotation.set(0, Math.atan2(-Math.sin(a), Math.cos(a)), 0); o.me.scale.set(o.s, o.s, o.s);
    if (o.boss) gp(p.x, p.y, o.s, o.s * 5, BOSSES[4].col, 0.35);
  }
  // 수정에서 번개가 가끔 튄다
  if (t > R3.demoZap) {
    R3.demoZap = t + 1.1 + Math.random(); const tg = R3.demo[Math.floor(Math.random() * (R3.demo.length - 1))];
    R3.demoBolt = { pts: [{ x: TX, y: TY, h: CRY_H }, { x: tg.x, y: tg.y, h: tg.s }], life: 0.3, tg };
  }
  const b = R3.demoBolt;
  if (b && b.life > 0) {
    b.life -= 1 / 60; const a = b.life / 0.3, A = b.pts[0], B = b.pts[1];
    for (let k = 0; k <= 36; k++) { const f = k / 36, e = k && k < 36 ? 1 : 0; gp(A.x + (B.x - A.x) * f + rnd(-8, 8) * e, A.y + (B.y - A.y) * f + rnd(-8, 8) * e, A.h + (B.h - A.h) * f + rnd(-8, 8) * e, 20, '#fff36a', 0.5 * a); }
    bigGlow(B.x, B.y, B.h, 120 * a + 30, '#fff36a', a); groundRing(B.x, B.y, 60 * (1 - a) + 10, '#fff36a', a);
  }
  // 수호 구체 4개
  for (let i = 0; i < 4; i++) { const d = -t * 140 + i * TRACK_LEN / 4, p = trackPos(d, 0); for (let j = 4; j >= 1; j--) { const q = trackPos(d + j * 9, 0); gp(q.x, q.y, 18, 40 - j * 6, '#b98bff', 0.35 - j * 0.06); } gp(p.x, p.y, 18, 50, '#b98bff', 0.85); gp(p.x, p.y, 18, 16, '#ffffff', 1); }
  R3.crystal.rotation.y = t * 1.3; R3.crystal.position.y = CRY_H + 12 + Math.sin(t * 2.2) * 4; R3.crystal.scale.set(1, 1.6, 1);
  R3.crystalMat.emissive.set('#9fe8ff'); R3.crystalMat.emissiveIntensity = 0.9; R3.towerLight.color.set('#9fe8ff'); R3.towerLight.intensity = 40000;
  gp(TX, TY, CRY_H + 12, 54, '#9fe8ff', 0.25);
  R3.knowRings.forEach((r, i) => { r.visible = i < 3; r.rotation.set(Math.PI / 2 + Math.sin(t * (0.6 + i * 0.2) + i) * 0.5, t * (0.5 + i * 0.15), Math.cos(t * 0.7 + i) * 0.4); r.position.y = R3.crystal.position.y; });
  R3.powerRing.material.opacity = 0.35; R3.powerRing.rotation.z = t * 0.3;
  applyTier(3, t);
}
function hideDemo() { if (R3 && R3.demo) for (const o of R3.demo) o.me.visible = false; }

// --- 그리기 도우미 ---
function hexCol(c) { return R3.col.set(c); }
function gp(x, y, h, size, c, a) { // 빛 파티클 한 개
  const P = R3.glowPts; if (P.n >= P.N || a <= 0.01) return; const i = P.n++; const col = hexCol(c);
  P.P[i * 3] = x - TX; P.P[i * 3 + 1] = h; P.P[i * 3 + 2] = y - TY; P.C[i * 3] = col.r; P.C[i * 3 + 1] = col.g; P.C[i * 3 + 2] = col.b; P.Sz[i] = size; P.A[i] = Math.min(1, a);
}
function sp_(x, y, h, size, c, a) { const P = R3.softPts; if (P.n >= P.N) return; const i = P.n++; const col = hexCol(c); P.P[i * 3] = x - TX; P.P[i * 3 + 1] = h; P.P[i * 3 + 2] = y - TY; P.C[i * 3] = col.r; P.C[i * 3 + 1] = col.g; P.C[i * 3 + 2] = col.b; P.Sz[i] = size; P.A[i] = Math.min(1, a); }
let sprI = 0, ringI = 0, decI = 0, zoneI = 0;
function bigGlow(x, y, h, size, c, a) { const s = R3.sprites[sprI]; if (!s || a <= 0.01) return; sprI++; s.visible = true; s.position.set(x - TX, h, y - TY); s.scale.set(size, size, 1); s.material.color.set(c); s.material.opacity = Math.min(1, a); }
function groundRing(x, y, r, c, a, h = 1.5) { const m = R3.rings[ringI]; if (!m || a <= 0.01) return; ringI++; m.visible = true; m.position.set(x - TX, h, y - TY); m.scale.set(r, r, 1); m.material.color.set(c); m.material.opacity = Math.min(1, a); }
function toScreen(x, y, h) { const v = R3.v.set(x - TX, h, y - TY).project(R3.camera); return { x: (v.x + 1) / 2 * R3.w, y: (1 - v.y) / 2 * R3.h, ok: v.z < 1 }; }

// --- 수호탑 진화 단계 적용 ---
function applyTier(n, t) {
  if (R3.curTier !== n) { R3.curTier = n; R3.tierG.forEach((g, i) => { if (g) g.visible = i <= n; }); R3.roof.material = n >= 2 ? R3.roofPurple : R3.roofRed; }
  if (n >= 2) { R3.stones.rotation.y = t * 0.45; R3.stones.children.forEach((s, i) => { s.position.y = Math.sin(t * 1.5 + i * 2) * 8; s.rotation.y = t * 1.2; }); }
  if (n >= 3) { R3.shards.position.y = R3.crystal.position.y; R3.shards.rotation.y = -t * 1.3; R3.halo.position.y = R3.crystal.position.y; R3.halo.rotation.set(Math.PI / 2 + Math.sin(t * 0.8) * 0.35, 0, t * 0.6); }
  if (n >= 4) { R3.beam.material.opacity = 0.15 + 0.05 * Math.sin(t * 2.5); R3.beam.rotation.y = t * 0.3; R3.groundHalo.material.opacity = 0.35 + 0.15 * Math.sin(t * 2); }
}
// --- 몬스터 메시 동기화 ---
function syncMonsters(t) {
  const T = R3.T, seen = new Set();
  for (const m of G.mons) {
    let me = R3.monMeshes.get(m);
    if (!me) {
      const geo = m.kind === 'boss' ? R3.bgeo[m.boss.name] : R3.mgeo[m.kind + (m.tier || '')] || R3.mgeo.norm;
      const mat = new T.MeshStandardMaterial({ vertexColors: true, flatShading: m.kind !== 'boss', roughness: m.kind === 'boss' ? 0.42 : 0.55, metalness: m.kind === 'boss' && m.boss.gim === 'shield' ? 0.45 : 0.1, emissive: '#000000' });
      me = new T.Mesh(geo, mat); me.castShadow = true; R3.scene.add(me);
      if (m.kind === 'boss') { const sh = new T.Mesh(R3.shieldGeo, new T.MeshStandardMaterial({ color: '#9fe8ff', emissive: '#4fb8ff', emissiveIntensity: 0.8, transparent: true, opacity: 0.25, roughness: 0.1, depthWrite: false })); me.add(sh); me.userData.shield = sh; }
      me.userData.hueShift = m.kind === 'norm' ? (m.hue % 40) / 360 : 0;
      R3.monMeshes.set(m, me);
    }
    seen.add(m);
    const s = m.size * MSC, q = m.sq > 0 ? m.sq / 0.12 : 0;
    const a = m.d / RT - Math.PI / 2, tx = -Math.sin(a), tz = Math.cos(a);
    me.position.set(m.x - TX, s * 1.05 + Math.abs(Math.sin(m.wob)) * s * 0.25, m.y - TY);
    me.rotation.set(Math.sin(m.wob) * 0.12, Math.atan2(tx, tz) + Math.sin(m.wob * 0.5) * 0.2, 0);
    me.scale.set(s * (1 + 0.3 * q), s * (1 - 0.25 * q), s * (1 + 0.3 * q));
    const mat = me.material;
    if (m.hitFlash > 0) { mat.emissive.set('#ffffff'); mat.emissiveIntensity = 1.4; }
    else if (m.kind === 'boss') { mat.emissive.set(m.boss.col); mat.emissiveIntensity = 0.08 + 0.06 * Math.sin(t * 4); }
    else if (m.kind === 'elite') { mat.emissive.set('#ff2040'); mat.emissiveIntensity = 0.25; }
    else if (m.q) { mat.emissive.set('#8a5cff'); mat.emissiveIntensity = 0.3 + 0.2 * Math.sin(t * 5); }
    else if (m.mark > 0) { mat.emissive.set('#ff3a7a'); mat.emissiveIntensity = 0.35; }
    else { mat.emissive.set('#000000'); mat.emissiveIntensity = 0; }
    mat.color.set(m.slowA ? '#a8e6ff' : '#ffffff');
    mat.transparent = m.inv > 0; mat.opacity = m.inv > 0 ? 0.45 : 1;
    if (me.userData.shield) { const on = m.shield > 0; me.userData.shield.visible = on; if (on) { const k = 1.35 + 0.05 * Math.sin(t * 6); me.userData.shield.scale.set(k, k, k); } }
  }
  for (const [m, me] of R3.monMeshes) if (!seen.has(m)) { R3.scene.remove(me); me.material.dispose(); R3.monMeshes.delete(m); }
}

// --- 매 프레임 그리기 ---
let lastRender = 0;
function render(now) {
  if (!R3) return;
  const t = now / 1000, rdt = Math.min(0.05, (now - (lastRender || now)) / 1000); lastRender = now;
  const T = R3.T;
  if (!R3.w) resize3D();
  const inLobby = placeCanvas();
  // 카메라 흔들림
  const cam = R3.camera; cam.position.copy(R3.camBase);
  if (inLobby) { const a = t * 0.07, d = Math.max(1150, R3.camBase.length() * 1.05); cam.position.set(Math.sin(a) * d * 0.9, d * 0.36, Math.cos(a) * d * 0.9); }
  if (shakeA > 0.3) { cam.position.x += rnd(-shakeA, shakeA) * 1.4; cam.position.y += rnd(-shakeA, shakeA) * 1.4; shakeA *= 0.86; } else shakeA = 0;
  const wide = inLobby && R3.w > 1000;
  if (wide) { if (!R3.vo) { cam.setViewOffset(R3.w, R3.h, -R3.w * 0.21, 0, R3.w, R3.h); R3.vo = R3.w; } }
  else if (R3.vo) { cam.clearViewOffset(); R3.vo = 0; }
  if (!inLobby && G && G.cut) {
    const c = G.cut, k = Math.min(1, c.t / 0.7), out = c.t > c.dur - 0.6 ? Math.max(0, (c.dur - c.t) / 0.6) : 1, f = (1 - Math.cos(Math.PI * k)) / 2 * out, a = c.t * 0.8 + 0.4;
    cam.position.lerp(R3.v.set(Math.sin(a) * 330, 250, Math.cos(a) * 330), f);
    cam.lookAt(0, 30 + 140 * f, 20 - 20 * f);
  } else if (inLobby) cam.lookAt(0, wide ? 150 : R3.w < 700 ? 330 : 250, 0); else cam.lookAt(R3.look);
  R3.glowPts.n = 0; R3.softPts.n = 0; sprI = ringI = decI = zoneI = 0;
  // 포탈·화로 애니메이션
  R3.pr1.rotation.z = t * 0.8; R3.pDisk.rotation.z = -t * 1.6; R3.pDisk.material.opacity = 0.65 + 0.2 * Math.sin(t * 3);
  for (const b of R3.braziers) { const f = 0.8 + 0.2 * Math.sin(t * 9 + b.ph) + Math.random() * 0.1; gp(b.x + TX, b.z + TY, 72, 34 * f, '#ff8a2a', 0.85); gp(b.x + TX, b.z + TY, 70, 14 * f, '#ffe6a0', 1); }
  const ppos = trackPos(START_D); bigGlow(ppos.x, ppos.y, 34, 130, '#ff4ad0', 0.35 + 0.1 * Math.sin(t * 3));
  if (inLobby || !G) { if (inLobby) lobbyScene(t); else hideDemo(); finishRender(t); return; }
  hideDemo();
  const vis = S.vis || 1, pw = S.pw || 1;
  applyTier(G.towerTier || 0, t);
  // 수호탑
  const crCol = S.stimOn ? (G.evo.berserk ? '#ff3d5e' : '#ff8af0') : (G.towerTier || 0) >= 4 ? '#ffe9a8' : (G.towerTier || 0) >= 2 ? '#c9a8ff' : '#9fe8ff';
  R3.crystal.rotation.y = t * 1.3; R3.crystal.position.y = CRY_H + 12 + Math.sin(t * 2.2) * 4;
  const tr = G.towerTier || 0, cs = (1 + (pw - 1) * 0.3) * (1 + tr * 0.1); R3.crystal.scale.set(cs, 1.6 * cs, cs);
  R3.crystalMat.emissive.set(crCol); R3.crystalMat.emissiveIntensity = 0.9 + (G.tower.muzzle > 0 ? 0.4 : 0);
  R3.towerLight.color.set(crCol); R3.towerLight.intensity = 40000 + 15000 * (pw - 1) + (G.tower.aura > 0 ? 40000 * G.tower.aura / 2 : 0);
  gp(TX, TY, CRY_H + 12, 50 * cs + 6 * Math.sin(t * 2), crCol, 0.25);
  if (G.tower.muzzle > 0) gp(TX, TY, CRY_H + 12, 34 * cs, crCol, G.tower.muzzle / 0.08 * 0.25);
  const rn = Math.min(6, Math.floor(G.quizLog.filter(q => q.ok).length / 3));
  R3.knowRings.forEach((r, i) => { r.visible = i < rn; r.rotation.set(Math.PI / 2 + Math.sin(t * (0.6 + i * 0.2) + i) * 0.5, t * (0.5 + i * 0.15), Math.cos(t * 0.7 + i) * 0.4); r.position.y = R3.crystal.position.y; });
  R3.powerRing.material.opacity = pw > 1.25 ? Math.min(0.55, (pw - 1.25) * 1.2) : 0; R3.powerRing.rotation.z = t * 0.3;
  const EC = { blizzard: '#9fe8ff', meteor: '#ff6a1a', chainboom: '#b6ff5a', starorbit: '#ffe66d', storm: '#c79bff', hunter: '#ff6a9a', avatar: '#ff3d3d', berserk: '#ff5a8a', midas: '#ffd34a' };
  const evs = Object.keys(G.evo); evs.forEach((e, i) => { const a = t * 1.4 + i / evs.length * Math.PI * 2; const x = TX + Math.cos(a) * 52, y = TY + Math.sin(a) * 52, h = CRY_H - 20 + Math.sin(t * 2 + i) * 10; gp(x, y, h, 26, EC[e], 0.9); gp(x, y, h, 9, '#ffffff', 1); });
  if (G.tower.aura > 0) { const f = 1 - G.tower.aura / 2; for (let i = 0; i < 3; i++) { const r = (f * 1.4 + i * 0.22) % 1; groundRing(TX, TY, 40 + r * 300, '#ffd86b', (1 - r) * 0.9); } bigGlow(TX, TY, CRY_H, 180 * (1 - f) + 60, '#ffd86b', G.tower.aura / 2 * 0.45); }
  if (G.shield > 0) groundRing(TX, TY, 64, '#6fd3ff', 0.35 + 0.1 * Math.sin(t * 4));
  if (G.novaWave) { const w = G.novaWave, a = Math.max(0, 1 - w.r / 430); groundRing(TX, TY, w.r * 1.12, '#9fe8ff', a); groundRing(TX, TY, w.r * 0.9, '#ffffff', a * 0.5); bigGlow(TX, TY, 80, 260, '#6fd3ff', a * 0.45); for (let i = 0; i < 48; i++) { const an = i / 48 * Math.PI * 2; gp(TX + Math.cos(an) * w.r, TY + Math.sin(an) * w.r, 14 + Math.sin(i * 3 + t * 20) * 6, 26, '#bff3ff', a * 0.7); } }
  if (G.cut) { const c = G.cut, col = c.col; for (let i = 0; i < 3; i++) { const r = ((c.t * 0.9 + i / 3) % 1); groundRing(TX, TY, 30 + r * 320, col, (1 - r) * 0.8); } bigGlow(TX, TY, CRY_H + 12, 160 + 40 * Math.sin(c.t * 8), col, 0.55); for (let i = 0; i < 40; i++) { const an = i / 40 * Math.PI * 2 + c.t * 2, rr = 50 + (i % 5) * 12, hh = ((c.t * 120 + i * 37) % 260); gp(TX + Math.cos(an) * rr, TY + Math.sin(an) * rr, hh, 18, col, 0.7); } }
  // 몬스터
  syncMonsters(t);
  // 그을음
  for (const d of G.decals) { const m = R3.decals[decI++]; if (!m) break; m.visible = true; m.position.set(d.x - TX, 0.6, d.y - TY); m.scale.set(d.r, d.r, 1); m.material.opacity = Math.min(1, d.life / 1.5) * 0.8; }
  // 눈보라 지대
  for (const z of G.zones) { const m = R3.zoneMeshes[zoneI++]; if (!m) break; const a = Math.min(1, z.t / 0.5); m.visible = true; m.position.set(z.x - TX, 1.2, z.y - TY); m.scale.set(z.r, z.r, 1); m.rotation.z = t * 1.5; m.material.opacity = 0.8 * a; bigGlow(z.x, z.y, 20, z.r * 2.4, '#6fd3ff', 0.45 * a); }
  // 수호 구체
  const oc = G.evo.starorbit ? '#ffd84a' : '#b98bff';
  for (const o of G.orbs || []) {
    const orr = Math.min(o.r, 22), bob = 18 + Math.sin(t * 4 + o.d) * 4;
    if (!lowFx) for (let j = 5; j >= 1; j--) { const p = trackPos(o.d + j * 8, 0); gp(p.x, p.y, bob, orr * (2.2 - j * 0.25), oc, 0.4 - j * 0.06); }
    gp(o.x, o.y, bob, orr * 3.2, oc, 0.85); gp(o.x, o.y, bob, orr * 1.1, '#ffffff', 1);
  }
  // 투사체
  const bc = boltCol(), crowd = lowFx || G.projs.length > 60;
  for (const p of G.projs) {
    const h = p.h || 20;
    if (p.kind === 'bolt') {
      const c = p.big ? '#ffcf4a' : bc, r = (p.big ? 30 : 18) * vis;
      if (!crowd) for (let i = 0; i < p.trail.length; i++) { const q = p.trail[i], f = (i + 1) / p.trail.length; gp(q.x, q.y, q.h || h, r * f, c, 0.45 * f); }
      gp(p.x, p.y, h, r * 1.3, c, 0.7); gp(p.x, p.y, h, r * 0.4, '#ffffff', 0.75);
    } else if (p.kind === 'ice') {
      const c = G.evo.blizzard ? '#dff8ff' : '#7fd8ff';
      for (let i = 0; i < p.trail.length; i++) { const q = p.trail[i], f = (i + 1) / p.trail.length; gp(q.x, q.y, q.h || h, 16 * vis * f, '#7fd8ff', 0.6 * f); }
      gp(p.x, p.y, h, 30 * vis, c, 0.9); gp(p.x, p.y, h, 10 * vis, '#ffffff', 1);
    } else if (p.kind === 'fire') {
      for (let i = 0; i < p.trail.length; i++) { const q = p.trail[i], f = (i + 1) / p.trail.length; gp(q.x, q.y, q.h || h, 30 * vis * f, '#ff5a1a', 0.5 * f); }
      gp(p.x, p.y, h, 40 * vis, '#ff6a1a', 0.8); gp(p.x, p.y, h, 15 * vis, '#ffe08a', 0.85);
    }
  }
  // 번개
  for (const l of G.bolts) {
    const a = l.life / l.max, storm = l.storm, c = storm ? '#b98bff' : '#fff36a';
    for (let i = 1; i < l.pts.length; i++) {
      const A = l.pts[i - 1], B = l.pts[i], ah = A.h ?? 14, bh = B.h ?? 14, L = Math.hypot(B.x - A.x, B.y - A.y, bh - ah), n = Math.max(4, Math.min(40, Math.round(L / 7)));
      let jx = 0, jy = 0, jh = 0;
      for (let k = 0; k <= n; k++) {
        const f = k / n; if (k % 3 === 0) { jx = rnd(-9, 9); jy = rnd(-9, 9); jh = rnd(-9, 9); } const e = k === 0 || k === n ? 0 : 1;
        const x = A.x + (B.x - A.x) * f + jx * e, y = A.y + (B.y - A.y) * f + jy * e, h = ah + (bh - ah) * f + jh * e;
        gp(x, y, h, (storm ? 24 : 16) * vis, c, 0.4 * a); gp(x, y, h, 5 * vis, '#ffffff', 0.8 * a);
      }
      gp(B.x, B.y, bh, 46 * vis, c, 0.7 * a);
    }
  }
  // 효과 (폭발·충격파·타격·유성)
  let nb = 0, boomDrawn = 0; for (const f of G.fx) if (f.k === 'boom') nb++;
  const bdim = nb > 3 ? 3 / nb : 1;
  for (const f of G.fx) {
    const k = 1 - f.life / f.max, e = 1 - (1 - k) * (1 - k);
    if (f.k === 'boom') { if (++boomDrawn > 16) continue; const R = Math.min(f.R, 170) * (f.kind === 'toxic' ? 0.5 : 1); bigGlow(f.x, f.y, R * 0.35, R * (1.0 + 0.8 * e), f.c, (1 - k) * 0.5 * bdim); if (f.kind !== 'toxic') bigGlow(f.x, f.y, R * 0.3, R * 0.55 * (1 - k), '#ffe6c0', (1 - k) * 0.4 * bdim); }
    else if (f.k === 'shock') groundRing(f.x, f.y, f.R * (0.2 + 0.85 * e), f.c, (1 - k) * 0.7 * bdim);
    else if (f.k === 'hit') { gp(f.x, f.y, 16, f.r * 2.2 * (0.8 + 0.5 * e), f.c, (1 - k) * 0.6); gp(f.x, f.y, 16, f.r * 0.8 * (1 - k), '#ffffff', (1 - k) * 0.7); }
    else if (f.k === 'meteor') {
      const R = 115 * S.area, sx = f.x - 160 * (1 - e), sy = f.y - 260 * (1 - e), sh = 700 * (1 - e) + 20;
      groundRing(f.x, f.y, R, '#ff3a2a', 0.5 + 0.4 * Math.sin(t * 30)); groundRing(f.x, f.y, R * e, '#ff6a3a', 0.6);
      for (let i = 1; i <= 10; i++) { const b = i * 0.035; gp(sx - 160 * b, sy - 260 * b, sh + 700 * b, (70 - i * 5) * vis, '#ff5a1a', 0.6 - i * 0.05); }
      bigGlow(sx, sy, sh, 120 * vis, '#ff7a1a', 0.75); bigGlow(sx, sy, sh, 45 * vis, '#ffe6c0', 0.7);
    }
  }
  // 파티클
  for (const p of G.parts) {
    const a = Math.max(0, p.life / p.max);
    if (p.smoke) sp_(p.x, p.y, p.h, p.s * 2.6 * (1.6 - a * 0.6), p.c, a * 0.55);
    else if (p.chunk) sp_(p.x, p.y, p.h, p.s * 2.2, p.c, Math.min(1, a * 2));
    else if (p.coin) { sp_(p.x, p.y, p.h, 11, '#ffd34a', Math.min(1, a * 2)); gp(p.x, p.y, p.h, 16, '#ffd34a', a * 0.6); }
    else if (p.bub) gp(p.x, p.y, p.h, p.s * 2, p.c, a * 0.4);
    else if (p.shard) { gp(p.x, p.y, p.h, p.s * 2.6, '#bff3ff', a * 0.7); gp(p.x, p.y, p.h, p.s, '#ffffff', a); }
    else if (p.g) gp(p.x, p.y, p.h, p.s * 3 * vis, p.c, a * (G.parts.length > 400 ? 0.35 : 0.55));
    else sp_(p.x, p.y, p.h, p.s * 2, p.c, a);
  }
  finishRender(t);
}
function finishRender(t) {
  for (const P of [R3.glowPts, R3.softPts]) { P.g.setDrawRange(0, P.n); for (const k of ['position', 'color', 'size', 'alpha']) P.g.attributes[k].needsUpdate = true; }
  for (let i = sprI; i < R3.sprites.length; i++) R3.sprites[i].visible = false;
  for (let i = ringI; i < R3.rings.length; i++) R3.rings[i].visible = false;
  for (let i = decI; i < R3.decals.length; i++) R3.decals[i].visible = false;
  for (let i = zoneI; i < R3.zoneMeshes.length; i++) R3.zoneMeshes[i].visible = false;
  const useBloom = !lowFx;
  R3.renderer.shadowMap.enabled = !lowFx;
  if (lowFx && !R3.low) { R3.low = true; R3.renderer.setPixelRatio(1); resize3D(); }
  if (useBloom) R3.composer.render(); else R3.renderer.render(R3.scene, R3.camera);
  if (!inLobbyNow()) drawOverlay(t);
}
function inLobbyNow() { return $('lobby').classList.contains('show'); }
// --- 2D 덧그림: 체력바, 데미지 숫자, 표적 표시, 경고 ---
function drawOverlay(t) {
  const dpr = R3.renderer.getPixelRatio(), W2 = R3.w, H2 = R3.h;
  ox.setTransform(dpr, 0, 0, dpr, 0, 0); ox.clearRect(0, 0, W2, H2);
  // 비네팅
  const vg = ox.createRadialGradient(W2 / 2, H2 / 2, Math.min(W2, H2) * 0.4, W2 / 2, H2 / 2, Math.max(W2, H2) * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,8,.55)'); ox.fillStyle = vg; ox.fillRect(0, 0, W2, H2);
  if (!G) return;
  // 체력바
  for (const m of G.mons) {
    if (m.hp >= m.max && m.kind !== 'boss' && !m.q) continue;
    const p = toScreen(m.x, m.y, m.size * MSC * 2.4 + 8); if (!p.ok) continue;
    const boss = m.kind === 'boss', w = boss ? 90 : Math.max(22, m.size * 3), hh = boss ? 7 : 4;
    if (m.hpShow == null) m.hpShow = m.hp; m.hpShow += (m.hp - m.hpShow) * 0.12;
    ox.fillStyle = 'rgba(5,3,10,.85)'; ox.fillRect(p.x - w / 2 - 1, p.y - 1, w + 2, hh + 2);
    ox.fillStyle = 'rgba(255,255,255,.55)'; ox.fillRect(p.x - w / 2, p.y, w * clamp(m.hpShow / m.max, 0, 1), hh);
    ox.fillStyle = boss ? '#ff3d6e' : m.kind === 'elite' ? '#ffb347' : '#5df2a8'; ox.fillRect(p.x - w / 2, p.y, w * Math.max(0, m.hp / m.max), hh);
    if (m.shield > 0) { ox.fillStyle = '#9fe8ff'; ox.fillRect(p.x - w / 2, p.y - 3, w * Math.min(1, m.shield / (m.max * 0.1)), 2); }
    if (m.q) { ox.font = '800 18px sans-serif'; ox.textAlign = 'center'; ox.fillStyle = '#e2ccff'; ox.fillText('❓', p.x, p.y - 8 + Math.sin(t * 4) * 2); }
    if (m.mark > 0) { ox.fillStyle = '#ff6a9a'; ox.font = 'bold 12px sans-serif'; ox.textAlign = 'center'; ox.fillText(G.evo.hunter ? '👁' : '◆', p.x, p.y - 5); }
  }
  // 집중 공격 표시
  if (G.priority && !G.priority.dead) {
    const m = G.priority, p = toScreen(m.x, m.y, m.size); ox.save(); ox.translate(p.x, p.y); ox.rotate(t * 2);
    ox.strokeStyle = '#ff3d6e'; ox.lineWidth = 3; const r = m.size * 1.6 + 10 + Math.sin(t * 8) * 2;
    for (let i = 0; i < 4; i++) { ox.rotate(Math.PI / 2); ox.beginPath(); ox.moveTo(r, -6); ox.lineTo(r + 9, 0); ox.lineTo(r, 6); ox.stroke(); }
    ox.restore();
  }
  // 데미지 숫자
  ox.textAlign = 'center'; ox.textBaseline = 'middle'; ox.lineJoin = 'round';
  for (const tx of G.texts) {
    const p = toScreen(tx.x, tx.y, tx.h); if (!p.ok) continue;
    const age = tx.max - tx.life, sc = age < 0.09 ? 1 + (0.09 - age) * (tx.b ? 10 : 6) : 1;
    ox.globalAlpha = Math.min(1, tx.life * 3);
    ox.save(); ox.translate(p.x, p.y); ox.scale(sc, sc);
    ox.font = `${tx.b ? 900 : 800} ${tx.s}px "Pretendard",sans-serif`;
    ox.lineWidth = tx.b ? 5 : 3.5; ox.strokeStyle = '#120818'; ox.strokeText(tx.t, 0, 0);
    if (tx.b) { const g = ox.createLinearGradient(0, -tx.s / 2, 0, tx.s / 2); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.5, tx.c); g.addColorStop(1, '#ff7a1a'); ox.fillStyle = g; } else ox.fillStyle = tx.c;
    ox.fillText(tx.t, 0, 0); ox.restore();
  }
  ox.globalAlpha = 1; ox.textBaseline = 'alphabetic';
  const fc = fieldCount();
  if (fc >= WARN && G.phase === 'battle') { const a = 0.18 + 0.15 * Math.sin(t * 8); const g = ox.createRadialGradient(W2 / 2, H2 / 2, Math.min(W2, H2) * 0.3, W2 / 2, H2 / 2, Math.max(W2, H2) * 0.7); g.addColorStop(0, 'rgba(255,30,60,0)'); g.addColorStop(1, `rgba(255,30,60,${a})`); ox.fillStyle = g; ox.fillRect(0, 0, W2, H2); }
  if (G.flash && G.flash.a > 0) { ox.globalAlpha = Math.min(0.3, G.flash.a); ox.fillStyle = G.flash.c; ox.fillRect(0, 0, W2, H2); ox.globalAlpha = 1; }
  if (G.cut) {
    const c = G.cut, a = Math.min(1, c.t / 0.4) * Math.min(1, (c.dur - c.t) / 0.4), y0 = H2 * 0.22, sc = 1 + Math.max(0, 0.25 - c.t) * 2;
    ox.save(); ox.globalAlpha = a; ox.textAlign = 'center'; ox.textBaseline = 'middle';
    const bg = ox.createLinearGradient(0, y0 - 70, 0, y0 + 90); bg.addColorStop(0, 'rgba(0,0,0,0)'); bg.addColorStop(0.5, 'rgba(8,4,20,.6)'); bg.addColorStop(1, 'rgba(0,0,0,0)'); ox.fillStyle = bg; ox.fillRect(0, y0 - 70, W2, 160);
    ox.font = '800 16px "Pretendard",sans-serif'; ox.fillStyle = c.col; ox.fillText('✦ 신화 각성 ✦', W2 / 2, y0 - 38);
    ox.translate(W2 / 2, y0 + 6); ox.scale(sc, sc); ox.font = `400 ${Math.min(54, W2 / 11)}px "Black Han Sans","Pretendard",sans-serif`; ox.lineWidth = 6; ox.strokeStyle = '#120818'; ox.strokeText(`${c.evo.icon} ${c.evo.name}`, 0, 0);
    const g2 = ox.createLinearGradient(0, -26, 0, 26); g2.addColorStop(0, '#ffffff'); g2.addColorStop(1, c.col); ox.fillStyle = g2; ox.fillText(`${c.evo.icon} ${c.evo.name}`, 0, 0);
    ox.setTransform(R3.renderer.getPixelRatio(), 0, 0, R3.renderer.getPixelRatio(), 0, 0); ox.globalAlpha = a;
    ox.font = '600 15px "Pretendard",sans-serif'; ox.fillStyle = '#e9e1ff'; ox.textAlign = 'center'; ox.fillText(c.evo.desc, W2 / 2, y0 + 52);
    if (c.isNew) { ox.font = '800 14px "Pretendard",sans-serif'; ox.fillStyle = '#ffd86b'; ox.fillText('📖 진화 도감에 새로 등록!', W2 / 2, y0 + 78); }
    ox.restore();
  }
  if (G.paused && G.phase === 'battle') { ox.fillStyle = 'rgba(0,0,0,.55)'; ox.fillRect(0, 0, W2, H2); ox.fillStyle = '#fff'; ox.font = '900 40px "Pretendard",sans-serif'; ox.textAlign = 'center'; ox.fillText('일시정지', W2 / 2, H2 / 2); }
}
// --- 클릭으로 집중 공격 대상 지정 ---
function selectAt(e) {
  if (!G || G.phase !== 'battle' || !R3) return;
  const r = OV.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
  let best = null, bd = 40 * 40;
  for (const m of G.mons) { const p = toScreen(m.x, m.y, m.size); const d = (p.x - px) ** 2 + (p.y - py) ** 2; if (d < bd) { bd = d; best = m; } }
  G.priority = best && best !== G.priority ? best : null;
  if (best && G.priority) popText(best.x, best.y, '집중 공격!', '#ff3d6e', 14, true, best.size * 2 + 30);
}
OV.addEventListener('pointerdown', e => { e.preventDefault(); selectAt(e); });
OV.addEventListener('contextmenu', e => e.preventDefault());
function start3D() {
  if (R3) return;
  try { init3D(); } catch (err) { console.error(err); $('banner').innerHTML = '3D 화면을 시작하지 못했습니다<small>브라우저의 하드웨어 가속(WebGL)을 켜 주세요</small>'; $('banner').style.opacity = 1; }
}
if (window.T3) start3D(); else window.addEventListener('t3ready', start3D);
