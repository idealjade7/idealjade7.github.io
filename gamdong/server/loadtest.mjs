// 부하 테스트: 가상 관객이 한꺼번에 접속해 투표합니다. 실제 투표와 분리된 'test' 방을 씁니다.
//   사용법: ADMIN_KEY=비밀번호 node loadtest.mjs https://gamdong-vote.아이디.workers.dev 800 3
import WebSocket from "ws";
const [server, nArg, rArg] = process.argv.slice(2);
const N = Number(nArg) || 800, ROUNDS = Number(rArg) || 3;
const ORIGIN = process.env.ORIGIN || "https://idealjade7.github.io";
const url = server.replace(/^http/, "ws").replace(/\/+$/, "") + "/ws?room=test";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pct = (a, p) => a.sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))];

function open(hi) {
  return new Promise((ok, no) => {
    const ws = new WebSocket(url, { origin: ORIGIN });
    const c = { ws, snap: null, count: {}, waits: new Map(), n: 0, onsnap: null };
    c.ask = (m) => new Promise((r) => { const n = ++c.n; c.waits.set(n, r); ws.send(JSON.stringify({ ...m, n })); });
    ws.on("open", () => ws.send(JSON.stringify({ t: "hi", ...hi })));
    ws.on("message", (d) => {
      const m = JSON.parse(d);
      if (m.t === "snap") { c.snap = m; if (c.onsnap) c.onsnap(m); ok(c); }
      if (m.t === "count") c.count = m;
      if (m.t === "ack") { c.waits.get(m.n)?.(m.err); c.waits.delete(m.n); }
      if (m.t === "denied") no(new Error("진행자 비밀번호 확인 필요: " + m.why));
    });
    ws.on("error", no);
  });
}
const admin = await open({ role: "admin", key: process.env.ADMIN_KEY });
const op = async (m) => { const e = await admin.ask({ t: "op", ...m }); if (e) throw new Error(e); };
await op({ op: "set", path: "votes", val: null });
await op({ op: "set", path: "state", val: null });
await op({ op: "set", path: "contestants", val: Object.fromEntries(Array.from({ length: ROUNDS }, (_, i) => ["c" + i, { name: "무대" + i, song: "", order: i }])) });

let t = Date.now();
const res = await Promise.allSettled(Array.from({ length: N }, async (_, i) => { await sleep(Math.random() * 5000); return open({ role: "vote", uid: "load-test-user-" + String(i).padStart(6, "0") }); }));
const people = res.filter((r) => r.status === "fulfilled").map((r) => r.value);
console.log(`접속 ${people.length}/${N}명, ${Date.now() - t}ms`);
let bad = people.length !== N;
for (let r = 0; r < ROUNDS; r++) {
  const cid = "c" + r, lag = [];
  t = Date.now();
  const opened = Promise.all(people.map((p) => new Promise((ok) => { p.onsnap = (m) => { if (m.state?.currentId === cid && m.state.phase === "open") { lag.push(Date.now() - t); ok(); } }; })));
  await op({ op: "set", path: "state", val: { currentId: cid, phase: "open", updatedAt: t } });
  await opened;
  const vt = [], errs = {};
  await Promise.all(people.map(async (p) => { await sleep(Math.random() * 2000); const s = Date.now(); const e = await p.ask({ t: "vote", cid }); vt.push(Date.now() - s); if (e) errs[e] = (errs[e] || 0) + 1; }));
  const dup = new Set(await Promise.all(people.slice(0, 20).map((p) => p.ask({ t: "vote", cid }))));
  await op({ op: "close", cid });
  const late = await people[0].ask({ t: "vote", cid });
  await sleep(500);
  const c = admin.snap.contestants[cid];
  const ok = c.result === people.length && !Object.keys(errs).length && dup.size === 1 && dup.has("already") && late === "closed";
  if (!ok) bad = true;
  console.log(`${r + 1}번째 무대: 집계 ${c.result}표/기준 ${c.base}명, 시작 신호 전달 최대 ${Math.max(...lag)}ms, 투표 응답 중간값 ${pct(vt, .5)}ms·느린 1% ${pct(vt, .99)}ms, 오류 ${JSON.stringify(errs)} → ${ok ? "정상" : "문제 있음"}`);
}
await op({ op: "set", path: "votes", val: null }); await op({ op: "set", path: "state", val: null }); await op({ op: "set", path: "contestants", val: null });
people.forEach((p) => p.ws.close()); admin.ws.close();
console.log(bad ? "결과: 문제 있음" : "결과: 모두 정상");
process.exit(bad ? 1 : 0);
