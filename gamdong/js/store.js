// 데이터 저장소 — Cloudflare 투표 서버 또는 데모(브라우저 탭 간 연동)
(function () {
  const CFG = window.GAMDONG_CONFIG || {};
  const isDemo = !CFG.server;

  const split = (p) => p.split("/").filter(Boolean);
  const newId = () =>
    Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function voteUrl() {
    if (CFG.voteUrl) return CFG.voteUrl;
    const u = new URL("index.html", location.href);
    u.search = "";
    u.hash = "";
    return u.toString();
  }

  // ---------------------------------------------------------- 데모 백엔드
  function DemoBackend() {
    const KEY = "gamdong-demo-v1";
    const chan = "BroadcastChannel" in window ? new BroadcastChannel(KEY) : null;
    const listeners = new Set();
    let uid = sessionStorage.getItem(KEY + "-uid");
    if (!uid) {
      uid = "demo-" + newId();
      sessionStorage.setItem(KEY + "-uid", uid);
    }

    const load = () => {
      try {
        return JSON.parse(localStorage.getItem(KEY)) || {};
      } catch (e) {
        return {};
      }
    };
    const get = (tree, path) =>
      split(path).reduce((n, k) => (n == null ? null : n[k] ?? null), tree);

    function fire() {
      const tree = load();
      listeners.forEach((l) => {
        const v = get(tree, l.path);
        const s = JSON.stringify(v);
        if (s !== l.last) {
          l.last = s;
          l.cb(v == null ? null : JSON.parse(s));
        }
      });
    }
    function mutate(fn) {
      const tree = load();
      fn(tree);
      localStorage.setItem(KEY, JSON.stringify(tree));
      if (chan) chan.postMessage("x");
      fire();
    }
    function setIn(tree, path, val) {
      const ks = split(path);
      let n = tree;
      ks.slice(0, -1).forEach((k) => {
        if (typeof n[k] !== "object" || n[k] === null) n[k] = {};
        n = n[k];
      });
      const last = ks[ks.length - 1];
      if (val === null || val === undefined) delete n[last];
      else n[last] = val;
    }
    if (chan) chan.onmessage = fire;
    window.addEventListener("storage", (e) => e.key === KEY && fire());

    // 데모 연결 상태: 브라우저의 온라인/오프라인을 따름 (리허설에서 비행기 모드로 확인 가능)
    let connected = navigator.onLine !== false;
    const connCbs = new Set();
    const setConn = (v) => { connected = v; connCbs.forEach((cb) => cb(v)); };
    window.addEventListener("online", () => setConn(true));
    window.addEventListener("offline", () => setConn(false));

    return {
      mode: "demo",
      init: async () => ({ uid }),
      onAuth: (cb) => cb({ email: "데모 진행자", isAdmin: true }),
      adminSignIn: async () => {},
      adminSignOut: async () => {},
      on(path, cb) {
        const l = { path, cb, last: undefined };
        listeners.add(l);
        setTimeout(fire, 0);
        return () => listeners.delete(l);
      },
      onPresence(cb) { return this.on("presence", (p) => cb(p ? Object.keys(p).length : 0)); },
      onVotes(cid, cb) { return this.on(`votes/${cid}`, (v) => cb(v ? Object.keys(v).length : 0)); },
      closeVoting: async (cid) =>
        mutate((t) => {
          const n = (o) => (o ? Object.keys(o).length : 0);
          const result = n(get(t, `votes/${cid}`));
          const total = Number((t.config || {}).totalAudience) || 0;
          setIn(t, "state", { currentId: cid, phase: "closed", updatedAt: Date.now() });
          setIn(t, `contestants/${cid}/result`, result);
          setIn(t, `contestants/${cid}/base`, Math.max(total > 0 ? total : n(t.presence), result));
          setIn(t, `contestants/${cid}/revealedAt`, Date.now());
        }),
      set: async (path, val) => mutate((t) => setIn(t, path, val)),
      update: async (path, obj) =>
        mutate((t) =>
          Object.entries(obj).forEach(([k, v]) =>
            setIn(t, path.replace(/\/$/, "") + "/" + k, v)
          )
        ),
      remove: async (path) => mutate((t) => setIn(t, path, null)),
      onConnection(cb) { connCbs.add(cb); cb(connected); return () => connCbs.delete(cb); },
      get connected() { return connected; },
      refresh() { listeners.forEach((l) => (l.last = undefined)); fire(); setTimeout(() => setConn(navigator.onLine !== false), 300); },
      async vote(cid) {
        if (!connected) throw new Error("offline");
        const t = load();
        const st = t.state || {};
        if (st.phase !== "open" || st.currentId !== cid)
          throw new Error("closed");
        if (get(t, `votes/${cid}/${uid}`)) throw new Error("already");
        mutate((tt) => setIn(tt, `votes/${cid}/${uid}`, Date.now()));
      },
      join: async () => {
        mutate((t) => setIn(t, `presence/${uid}`, Date.now()));
        window.addEventListener("pagehide", () =>
          mutate((t) => setIn(t, `presence/${uid}`, null))
        );
      },
      resetDemo() {
        localStorage.removeItem(KEY);
        if (chan) chan.postMessage("x");
        fire();
      },
      get uid() {
        return uid;
      }
    };
  }

  // ---------------------------------------------------------- Cloudflare 백엔드
  //  서버와 WebSocket 하나로 계속 연결하고, 서버가 보내 주는 내용을 tree 에 담아 화면에 알려 줌
  function CloudflareBackend() {
    const KEY_UID = "gamdong-uid", KEY_ADMIN = "gamdong-admin";
    const keep = (store, k, v) => {
      try {
        if (v === undefined) return window[store].getItem(k);
        if (v === null) window[store].removeItem(k); else window[store].setItem(k, v);
      } catch (e) {}
      return null;
    };
    const url = String(CFG.server).replace(/^http/, "ws").replace(/\/+$/, "") + "/ws";
    const SILENT = 75000;               // 서버 신호(30초마다)가 이만큼 없으면 끊긴 것으로 봄
    let role = null, uid = null, adminKey = null;
    let ws = null, connected = false, synced = false, tries = 0, retry = null, lastMsg = 0, seq = 0;
    let tree = {}, counts = { presence: 0, live: 0, cid: null }, login = null;
    const listeners = new Set(), connCbs = new Set(), countCbs = new Set(), authCbs = new Set(), waits = new Map();

    const get = (path) => split(path).reduce((n, k) => (n == null ? null : n[k] ?? null), tree);
    function fire() {
      if (!synced) return;
      listeners.forEach((l) => {
        const v = get(l.path), s = JSON.stringify(v);
        if (s !== l.last) { l.last = s; l.cb(v == null ? null : JSON.parse(s)); }
      });
    }
    const setConn = (v) => { if (v !== connected) { connected = v; connCbs.forEach((cb) => cb(v)); } };
    const authNow = () => (role === "admin" && adminKey ? { email: "진행자", isAdmin: true } : null);
    const tellAuth = () => authCbs.forEach((cb) => cb(authNow()));

    function drop() {
      if (ws) { const old = ws; ws = null; old.onopen = old.onmessage = old.onclose = null; try { old.close(); } catch (e) {} }
      waits.forEach((w) => w.no(new Error("offline")));
      waits.clear();
      setConn(false);
    }
    function connect() {
      clearTimeout(retry);
      drop();
      const me = (ws = new WebSocket(url));
      lastMsg = Date.now();
      me.onopen = () => me.send(JSON.stringify({ t: "hi", role, uid: uid || undefined, key: adminKey || (login && login.key) || undefined }));
      me.onmessage = (e) => { if (me === ws) onMessage(JSON.parse(e.data)); };
      me.onclose = () => { if (me === ws) again(); };
    }
    // 수백 대가 한꺼번에 다시 접속하지 않도록 무작위로 조금씩 나눠서 재접속
    function again() {
      drop();
      if (login) { login.no(new Error("서버에 연결하지 못했어요")); login = null; }
      if (role === "admin" && !adminKey) return;
      const wait = Math.min(8000, 500 * 2 ** tries++) * (0.5 + Math.random());
      retry = setTimeout(connect, wait);
    }
    setInterval(() => {
      if (ws && Date.now() - lastMsg > (connected ? SILENT : 10000)) again();
    }, 5000);
    window.addEventListener("offline", () => { if (role && ws) again(); });
    window.addEventListener("online", () => { if (role && !connected && (role !== "admin" || adminKey)) { tries = 0; connect(); } });

    function onMessage(m) {
      lastMsg = Date.now();
      if (m.t === "snap") {
        tries = 0;
        const cid = m.state && m.state.currentId;
        tree = { config: m.config, state: m.state, contestants: m.contestants,
                 votes: m.mine && cid ? { [cid]: { [uid]: 1 } } : null };
        synced = true;
        if (login) { adminKey = login.key; keep("sessionStorage", KEY_ADMIN, adminKey); login.ok(); login = null; tellAuth(); }
        fire();
        setConn(true);
      } else if (m.t === "count") {
        counts = { ...counts, ...m };
        countCbs.forEach((f) => f());
      } else if (m.t === "ack") {
        const w = waits.get(m.n);
        if (w) { waits.delete(m.n); m.err ? w.no(new Error(m.err)) : w.ok(); }
      } else if (m.t === "denied") {
        const msg = { nokey: "서버에 진행자 비밀번호(ADMIN_KEY)가 등록되지 않았어요", locked: "여러 번 틀려서 10분 동안 잠겼어요" }[m.why] || "비밀번호가 맞지 않아요";
        adminKey = null; keep("sessionStorage", KEY_ADMIN, null);
        drop();
        if (login) { login.no(new Error(msg)); login = null; }
        tellAuth();
      }
    }
    function ask(msg) {
      if (!connected || !ws) return Promise.reject(new Error("offline"));
      return new Promise((ok, no) => {
        const n = ++seq;
        const t = setTimeout(() => { if (waits.has(n)) again(); }, 6000); // 답이 없으면 새로 접속해서 최신 상태를 받음
        waits.set(n, { ok: () => { clearTimeout(t); ok(); }, no: (e) => { clearTimeout(t); no(e); } });
        ws.send(JSON.stringify({ ...msg, n }));
      });
    }
    const onCount = (read, cb) => {
      let last;
      const f = () => { const v = read(); if (v !== last) { last = v; cb(v); } };
      countCbs.add(f); f();
      return () => countCbs.delete(f);
    };

    return {
      mode: "cloudflare",
      async init(opts = {}) {
        role = opts.role;
        if (role === "vote") {
          uid = keep("localStorage", KEY_UID);
          if (!uid) {
            uid = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
            keep("localStorage", KEY_UID, uid);
          }
        }
        if (role === "admin") adminKey = keep("sessionStorage", KEY_ADMIN);
        if (role !== "admin" || adminKey) connect();
        return { uid };
      },
      onAuth(cb) { authCbs.add(cb); cb(authNow()); },
      adminSignIn: (key) => new Promise((ok, no) => { login = { key, ok, no }; connect(); }),
      adminSignOut: async () => { adminKey = null; keep("sessionStorage", KEY_ADMIN, null); clearTimeout(retry); drop(); tellAuth(); },
      onConnection(cb) { connCbs.add(cb); cb(connected); return () => connCbs.delete(cb); },
      get connected() { return connected; },
      // 다른 앱에 갔다 돌아왔을 때: 연결을 새로 맺어 최신 상태를 다시 받음
      refresh() { tries = 0; connect(); },
      on(path, cb) {
        const l = { path, cb, last: undefined };
        listeners.add(l);
        setTimeout(fire, 0);
        return () => listeners.delete(l);
      },
      onPresence: (cb) => onCount(() => counts.presence, cb),
      onVotes: (cid, cb) => onCount(() => (counts.cid === cid ? counts.live : 0), cb),
      set: (path, val) => ask({ t: "op", op: "set", path, val: val ?? null }),
      update: (path, val) => ask({ t: "op", op: "update", path, val }),
      remove: (path) => ask({ t: "op", op: "set", path, val: null }),
      closeVoting: (cid) => ask({ t: "op", op: "close", cid }),
      // 실패 이유: offline = 연결 끊김 / already = 이미 투표함 / closed = 그 무대 투표가 끝남 / error = 그 밖
      async vote(cid) {
        await ask({ t: "vote", cid });
        tree.votes = { [cid]: { [uid]: 1 } };
        fire();
      },
      join() {},                          // 접속 자체가 곧 입장이라 따로 할 일이 없음
      get uid() { return uid; }
    };
  }

  const backend = isDemo ? DemoBackend() : CloudflareBackend();
  backend.newId = newId;
  backend.voteUrl = voteUrl;
  backend.isDemo = isDemo;
  window.GD = backend;
})();
