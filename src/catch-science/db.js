// 저장소 — 실제 접속은 Firebase, 미리보기·혼자 체험은 이 화면 안에서만 도는 LocalDB. 쓰는 방법은 똑같아요.
const DB_URL = 'https://hkgms-820ff-default-rtdb.asia-southeast1.firebasedatabase.app';
const DB_NODE = 'catch_science';

function LocalDB() {
  const L = []; let tree = {}, seq = 0;
  const parts = p => p.split('/').filter(Boolean);
  const read = p => { let q = tree; for (const k of parts(p)) { if (q == null || typeof q !== 'object') return null; q = q[k]; } return q === undefined ? null : q; };
  const write = (p, v) => { const k = parts(p), last = k.pop(); let q = tree; for (const x of k) q = q[x] = q[x] && typeof q[x] === 'object' ? q[x] : {}; if (v == null) delete q[last]; else q[last] = v; };
  const fire = p => setTimeout(() => L.slice().forEach(l => { if (!l.dead && (p === l.p || p.startsWith(l.p + '/') || l.p.startsWith(p + '/'))) l.run(); }), 15);
  const add = l => { L.push(l); setTimeout(() => !l.dead && l.run(), 0); return () => { l.dead = 1; L.splice(L.indexOf(l), 1); }; };
  return {
    local: true, now: () => Date.now(),
    set: async (p, v) => { write(p, v); fire(p); },
    push(p, v) { const k = 'k' + String(++seq).padStart(8, '0'); write(p + '/' + k, v); fire(p + '/' + k); return k; },
    get: async p => read(p),
    on(p, cb) { let was; return add({ p, run() { const v = read(p), j = JSON.stringify(v); if (j !== was) { was = j; cb(v); } } }); },
    kids(p, addCb, remCb) { const seen = new Map(); return add({ p, run() { const v = read(p) || {}; for (const k of Object.keys(v)) if (!seen.has(k)) { seen.set(k, v[k]); addCb(k, v[k]); } for (const k of [...seen.keys()]) if (!(k in v)) { seen.delete(k); remCb && remCb(k); } } }); },
    here(p) { write(p, true); fire(p); return () => { write(p, null); fire(p); }; },
    link(cb) { cb(true); }
  };
}

let fireReady = null;
function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('load')); document.head.appendChild(s); }); }
async function FireDB(url = DB_URL, node = DB_NODE) {
  if (!fireReady) fireReady = (async () => {
    await loadScript('lib/catch-science/firebase-app-compat.js'); await loadScript('lib/catch-science/firebase-database-compat.js');
    return firebase.initializeApp({ databaseURL: url }).database();
  })().catch(e => { fireReady = null; throw e; });
  const db = await fireReady, R = p => db.ref(node + '/' + p); let off = 0;
  db.ref('.info/serverTimeOffset').on('value', s => { off = s.val() || 0; });
  return {
    now: () => Date.now() + off,
    set: (p, v) => R(p).set(v == null ? null : v),
    push(p, v) { const r = R(p).push(); r.set(v).catch(() => {}); return r.key; },
    get: async p => (await R(p).once('value')).val(),
    on(p, cb) { const r = R(p), f = s => cb(s.val()); r.on('value', f); return () => r.off('value', f); },
    kids(p, addCb, remCb) { const r = R(p), a = s => addCb(s.key, s.val()), d = s => remCb && remCb(s.key); r.on('child_added', a); r.on('child_removed', d); return () => { r.off('child_added', a); r.off('child_removed', d); }; },
    // 접속 표시: 끊기면 서버가 알아서 지우고, 다시 이어지면 다시 켜요
    here(p) { const c = db.ref('.info/connected'), f = s => { if (s.val()) { R(p).onDisconnect().remove(); R(p).set(true).catch(() => {}); } }; c.on('value', f); return () => { c.off('value', f); R(p).onDisconnect().cancel(); R(p).remove().catch(() => {}); }; },
    link(cb) { db.ref('.info/connected').on('value', s => cb(!!s.val())); }
  };
}
