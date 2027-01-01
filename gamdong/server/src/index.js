// 감동 투표 서버
//  - 휴대폰·무대·진행자 화면이 WebSocket 으로 계속 연결되어 있고, 바뀐 내용만 서버가 보내 줌
//  - 서버가 보내는 메시지는 무료 한도에 포함되지 않으므로 접속 유지 신호(beat)도 서버가 보냄
import { DurableObject } from "cloudflare:workers";

const ROOMS = new Set(["main", "test"]); // test = 부하 테스트용 (실제 투표와 분리)
const BEAT_MS = 30000;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/") return new Response("감동 투표 서버가 켜져 있습니다.", { headers: { "content-type": "text/plain; charset=utf-8" } });
    if (url.pathname !== "/ws") return new Response("Not found", { status: 404 });
    if (req.headers.get("Upgrade") !== "websocket") return new Response("WebSocket only", { status: 426 });
    const allowed = String(env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim());
    if (!allowed.includes(req.headers.get("Origin"))) return new Response("Forbidden", { status: 403 });
    const room = url.searchParams.get("room") || "main";
    if (!ROOMS.has(room)) return new Response("Not found", { status: 404 });
    return env.ROOM.get(env.ROOM.idFromName(room), { locationHint: "apac" }).fetch(req);
  }
};

const okKey = (k) => /^[\w-]{1,80}$/.test(k) && k !== "__proto__" && k !== "constructor" && k !== "prototype";
const DOCS = ["state", "config", "contestants"];

export class VoteRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS docs (k TEXT PRIMARY KEY, v TEXT) WITHOUT ROWID");
    this.sql.exec("CREATE TABLE IF NOT EXISTS votes (cid TEXT, uid TEXT, at INTEGER, PRIMARY KEY (cid, uid)) WITHOUT ROWID");
    this.d = { state: null, config: null, contestants: null };
    for (const r of this.sql.exec("SELECT k, v FROM docs")) this.d[r.k] = JSON.parse(r.v);
    this.loadVoted();
    this.fails = new Map();   // 비밀번호 오류 횟수 (접속 주소별)
    this.rev = 0;
    this.lastAudience = null;
    this.timer = null;
    this.beating = false;
  }

  // ------------------------------------------------ 접속
  fetch(req) {
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);            // 쉬는 동안 사용 시간이 계산되지 않는 방식
    server.serializeAttachment({ role: null, ip: req.headers.get("CF-Connecting-IP") || "" });
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== "string" || raw.length > 20000) return ws.close(1009, "too big");
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== "object") return;
    const me = ws.deserializeAttachment() || {};
    if (!me.role) return m.t === "hi" ? this.hello(ws, me, m) : undefined;
    if (m.t === "vote" && me.role === "vote") return this.reply(ws, m.n, this.vote(me.uid, m.cid));
    if (m.t === "op" && me.role === "admin") {
      let err = null;
      try { this.adminOp(m); } catch (e) { err = e.message || "error"; }
      return this.reply(ws, m.n, err);
    }
  }
  webSocketClose() { this.countSoon(); }
  webSocketError() { this.countSoon(); }

  async hello(ws, me, m) {
    if (m.role === "vote") {
      if (!/^[\w-]{16,64}$/.test(m.uid || "")) return ws.close(1008, "bad id");
      ws.serializeAttachment({ role: "vote", uid: m.uid });
      this.send(ws, this.audienceView(this.voted.has(m.uid)));
    } else if (m.role === "stage") {
      ws.serializeAttachment({ role: "stage" });
      this.send(ws, this.stageView());
    } else if (m.role === "admin") {
      const why = await this.checkKey(me.ip, m.key);
      if (why) { this.send(ws, JSON.stringify({ t: "denied", why })); return ws.close(1008, "denied"); }
      ws.serializeAttachment({ role: "admin" });
      this.send(ws, this.adminView());
    } else return ws.close(1008, "bad role");
    this.countSoon();
    if (!this.beating) {
      this.beating = true;
      if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(Date.now() + BEAT_MS);
    }
  }

  async checkKey(ip, key) {
    if (!this.env.ADMIN_KEY) return "nokey";
    const now = Date.now();
    const f = this.fails.get(ip);
    if (f && now - f.at < 600000 && f.n >= 10) return "locked";
    const h = (s) => crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s ?? "")));
    const [a, b] = await Promise.all([h(key), h(this.env.ADMIN_KEY)]);
    if (crypto.subtle.timingSafeEqual(a, b)) { this.fails.delete(ip); return null; }
    const g = this.fails.get(ip);
    this.fails.set(ip, { n: g && now - g.at < 600000 ? g.n + 1 : 1, at: now });
    return "wrong";
  }

  // 30초마다 살아 있다는 신호 → 휴대폰은 이 신호가 끊기면 스스로 다시 접속
  async alarm() {
    const all = this.ctx.getWebSockets();
    this.beating = all.length > 0;
    if (!all.length) return;
    for (const ws of all) this.send(ws, '{"t":"beat"}');
    await this.ctx.storage.setAlarm(Date.now() + BEAT_MS);
  }

  // ------------------------------------------------ 투표
  loadVoted() {
    const cid = this.d.state && this.d.state.currentId;
    this.voted = new Set();
    if (cid) for (const r of this.sql.exec("SELECT uid FROM votes WHERE cid = ?", cid)) this.voted.add(r.uid);
  }
  vote(uid, cid) {
    const st = this.d.state || {};
    if (st.phase !== "open" || st.currentId !== cid) return "closed";
    if (this.voted.has(uid)) return "already";
    this.sql.exec("INSERT OR IGNORE INTO votes (cid, uid, at) VALUES (?, ?, ?)", cid, uid, Date.now());
    this.voted.add(uid);
    this.countSoon();
    return null;
  }

  // ------------------------------------------------ 진행자 명령
  adminOp(m) {
    const before = this.d.state && this.d.state.currentId;
    let votesChanged = false;
    const touched = new Set();
    const put = (path, val) => {
      const ks = String(path).split("/").filter(Boolean);
      if (!ks.length || !ks.every(okKey)) throw new Error("bad path");
      if (ks[0] === "votes" && val === null && ks.length <= 2) {
        if (ks[1]) this.sql.exec("DELETE FROM votes WHERE cid = ?", ks[1]);
        else this.sql.exec("DELETE FROM votes");
        votesChanged = true;
        return;
      }
      if (ks[0] === "presence") return;           // 접속 수는 항상 실제 연결로 셈
      if (!DOCS.includes(ks[0])) throw new Error("bad path");
      touched.add(ks[0]);
      let n = this.d;
      ks.slice(0, -1).forEach((k) => {
        if (typeof n[k] !== "object" || n[k] === null) n[k] = {};
        n = n[k];
      });
      const last = ks[ks.length - 1];
      if (val === null || val === undefined) delete n[last]; else n[last] = val;
    };
    this.ctx.storage.transactionSync(() => {
      if (m.op === "set") put(m.path, m.val);
      else if (m.op === "update") for (const [k, v] of Object.entries(m.val || {})) put(`${m.path}/${k}`, v);
      else if (m.op === "close") {
        // 마감과 표 저장을 한 번에 처리 → 마감 뒤에 들어온 표가 섞이지 않음
        const st = this.d.state || {};
        if (st.currentId !== m.cid || !(this.d.contestants || {})[m.cid]) throw new Error("bad path");
        const result = this.voted.size;
        const total = Number((this.d.config || {}).totalAudience) || 0;
        const base = Math.max(total > 0 ? total : this.presence(), result);
        put("state", { currentId: m.cid, phase: "closed", updatedAt: Date.now() });
        put(`contestants/${m.cid}/result`, result);
        put(`contestants/${m.cid}/base`, base);
        put(`contestants/${m.cid}/revealedAt`, Date.now());
      } else throw new Error("bad op");
      for (const k of touched) {
        if (this.d[k] == null) { this.d[k] = null; this.sql.exec("DELETE FROM docs WHERE k = ?", k); }
        else this.sql.exec("INSERT OR REPLACE INTO docs (k, v) VALUES (?, ?)", k, JSON.stringify(this.d[k]));
      }
    });
    if (votesChanged) this.rev++;
    if (votesChanged || (this.d.state && this.d.state.currentId) !== before) this.loadVoted();
    this.broadcast();
  }

  // ------------------------------------------------ 보낼 내용 (역할마다 볼 수 있는 것만)
  audienceView(mine) {
    const st = this.d.state || {}, c = (this.d.contestants || {})[st.currentId];
    return JSON.stringify({
      t: "snap",
      config: { title: (this.d.config || {}).title || "" },
      state: st.phase ? { currentId: st.currentId, phase: st.phase } : null,
      contestants: c ? { [st.currentId]: { name: c.name, song: c.song } } : null,
      mine: !!mine
    });
  }
  stageView() {
    const st = this.d.state || {}, fin = st.phase === "final" || st.phase === "ranking";
    const top = fin ? this.topThree() : new Set();
    const contestants = {};
    for (const [id, c] of Object.entries(this.d.contestants || {})) {
      contestants[id] = { name: c.name, song: c.song, order: c.order, createdAt: c.createdAt };
      if (top.has(id)) Object.assign(contestants[id], { result: c.result, base: c.base });
    }
    return JSON.stringify({ t: "snap", config: this.d.config, state: this.d.state, contestants });
  }
  adminView() {
    return JSON.stringify({ t: "snap", ...this.d });
  }
  topThree() { // js/ranking.js 와 같은 규칙
    const ratio = (this.d.config || {}).rankBy === "ratio";
    const L = Object.entries(this.d.contestants || {}).filter(([, c]) => typeof c.result === "number").map(([id, c]) => {
      const base = Math.max(c.base || 0, c.result);
      return { id, r: c.result, k: ratio ? (base ? c.result / base : 0) : c.result };
    });
    return new Set(L.filter((x) => L.filter((y) => y.k > x.k || (y.k === x.k && y.r > x.r)).length < 3).map((x) => x.id));
  }

  send(ws, s) { try { ws.send(s); } catch {} }
  reply(ws, n, err) { this.send(ws, JSON.stringify({ t: "ack", n, err: err || null })); }
  sockets() {
    return this.ctx.getWebSockets().filter((w) => w.readyState === 1).map((ws) => ({ ws, a: ws.deserializeAttachment() || {} }));
  }
  presence() {
    return new Set(this.sockets().filter((x) => x.a.role === "vote").map((x) => x.a.uid)).size;
  }
  broadcast() {
    const yes = this.audienceView(true), no = this.audienceView(false);
    const key = no + this.rev, aud = key !== this.lastAudience; // 관객 화면에 바뀐 게 없으면 보내지 않음
    this.lastAudience = key;
    const st = this.stageView(), ad = this.adminView();
    for (const { ws, a } of this.sockets()) {
      if (a.role === "vote") { if (aud) this.send(ws, this.voted.has(a.uid) ? yes : no); }
      else if (a.role === "stage") this.send(ws, st);
      else if (a.role === "admin") this.send(ws, ad);
    }
    this.countSoon();
  }
  // 접속 수·표 수는 0.3초에 한 번만 모아서 보냄
  countSoon() {
    if (this.timer) return;
    this.timer = setTimeout(() => {
      this.timer = null;
      const all = this.sockets();
      const presence = new Set(all.filter((x) => x.a.role === "vote").map((x) => x.a.uid)).size;
      const cid = (this.d.state || {}).currentId || null;
      const s = JSON.stringify({ t: "count", presence }), ad = JSON.stringify({ t: "count", presence, cid, live: this.voted.size });
      for (const { ws, a } of all) {
        if (a.role === "admin") this.send(ws, ad);
        else if (a.role === "stage") this.send(ws, s);
      }
    }, 300);
  }
}
