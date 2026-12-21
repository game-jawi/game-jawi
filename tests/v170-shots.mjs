// Bukti 360px v1.7.0 Main Bersama: lobi bilik, bilik menunggu, kad soalan
// perlumbaan, podium, overlay rehat 20 minit, papan pendahulu + obby.
// Backend /api/mp/* dipintas (Fetch CDP) dengan keadaan contoh — backend
// sebenar diuji dalam tests/multiplayer_e2e.php (repo backend).
// Chrome CDP 127.0.0.1:9223, dist di :8899.
// Jalankan: TZ=Asia/Kuala_Lumpur bun tests/v170-shots.mjs
import { writeFileSync, mkdirSync } from "fs";
import { buildQuizRace } from "../src/multiplayer-data.ts";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync("docs/mp-proof", { recursive: true });

const CODE = "K7M2PX";
const race = buildQuizRace("aqidah", CODE);
const refs = race.map((q) => q.ref);

const players = (over = {}) => [
  { player_id: 1, name: "Aisyah", avatar: "kopiah-emerald", is_host: true, is_guest: false, score: 0, correct: 0, answered: 0, finished: false, helper_count: 0, goal_achieved: false, is_me: true, ...over.me },
  { player_id: 2, name: "Ahmad", avatar: "songkok-navy", is_host: false, is_guest: false, score: 0, correct: 0, answered: 0, finished: false, helper_count: 0, goal_achieved: false, is_me: false, ...over.p2 },
  { player_id: 3, name: "Fatimah", avatar: "guest", is_host: false, is_guest: true, score: 0, correct: 0, answered: 0, finished: false, helper_count: 0, goal_achieved: false, is_me: false, ...over.p3 },
];
const meBase = { player_id: 1, is_host: true, can_free_chat: false, muted: false, answers: [], session_seconds: 300, break_due: false, minutes_today: 5, daily_limit_min: 30, limit_reached: false };
const roomBase = { code: CODE, subject: "akidah", mode: "quiz", status: "lobby", goal: { type: "finish_round", target: 10 }, round_started_at: null, question_refs: null };
const chatBase = [
  { id: 1, player_id: 2, name: "Ahmad", kind: "quick", body: "Assalamualaikum!", at: "2026-12-21 20:01:00" },
  { id: 2, player_id: 1, name: "Aisyah", kind: "quick", body: "Bismillah jom mula!", at: "2026-12-21 20:01:20" },
];
const stateLobby = { room: { ...roomBase }, players: players(), chat: chatBase, me: { ...meBase }, podium: null, server_time: "2026-12-21 20:01:30" };
const statePlaying = {
  room: { ...roomBase, status: "playing", round_started_at: "2026-12-21 20:02:00", question_refs: refs },
  players: players({ p2: { score: 240, correct: 2, answered: 2 }, p3: { score: 110, correct: 1, answered: 1 } }),
  chat: chatBase, me: { ...meBase, session_seconds: 360 }, podium: null, server_time: "2026-12-21 20:03:00",
};
const answers10 = race.map((q, i) => ({ q_index: i, choice: q.answer, correct: i < 8, points: i < 8 ? 120 : 0 }));
const stateFinished = {
  room: { ...roomBase, status: "finished", round_started_at: "2026-12-21 20:02:00", question_refs: refs },
  players: players({
    me: { score: 960, correct: 8, answered: 10, finished: true, helper_count: 3, goal_achieved: true },
    p2: { score: 720, correct: 6, answered: 10, finished: true, helper_count: 1 },
    p3: { score: 480, correct: 4, answered: 10, finished: true, helper_count: 2 },
  }),
  chat: [...chatBase, { id: 3, player_id: 3, name: "Fatimah", kind: "quick", body: "Tahniah barakallahu feek!", at: "2026-12-21 20:05:00" }],
  me: { ...meBase, answers: answers10, session_seconds: 600, minutes_today: 10 },
  podium: null, server_time: "2026-12-21 20:05:10",
};
stateFinished.podium = [...stateFinished.players].sort((a, b) => b.score - a.score);
const stateBreak = { ...statePlaying, me: { ...meBase, session_seconds: 1260, break_due: true, minutes_today: 21 } };

const phrases = ["Assalamualaikum!", "MasyaAllah hebat!", "Bismillah jom mula!", "Saya dah siap!", "Tahniah barakallahu feek!", "Sabar cuba lagi ya", "Soalan ni susah sikit", "Alhamdulillah!", "Jazakallahu khairan!", "Jumpa lagi insyaAllah!", "Tolong ajar saya yang ni", "Jom ulang kaji sama-sama"]
  .map((ms, i) => ({ id: i + 1, ms, en: ms }));
const boardRows = [
  { rank: 1, name: "Aisyah", subject: "akidah", score: 4820, correct: 41 },
  { rank: 2, name: "Ahmad", subject: "akidah", score: 4310, correct: 37 },
  { rank: 3, name: "Maryam", subject: "akidah", score: 3980, correct: 34 },
  { rank: 4, name: "Fatimah", subject: "akidah", score: 3520, correct: 30 },
  { rank: 5, name: "Yusuf", subject: "akidah", score: 3110, correct: 27 },
];
const obbyRows = [
  { rank: 1, name: "Aisyah", is_guest: false, time_ms: 84200, questions_correct: 2, at: "2026-12-21 19:40:00" },
  { rank: 2, name: "Ahmad", is_guest: false, time_ms: 65100, questions_correct: 1, at: "2026-12-21 19:41:00" },
  { rank: 3, name: "Fatimah", is_guest: true, time_ms: 92300, questions_correct: 2, at: "2026-12-21 19:42:00" },
];

let scenario = "lobby";
let myAnswers = [];
function stateFor() {
  if (scenario === "playing") return { ...statePlaying, me: { ...statePlaying.me, answers: myAnswers } };
  if (scenario === "finished") return stateFinished;
  if (scenario === "break") return stateBreak;
  return stateLobby;
}
function respondFor(url, method, postData) {
  const u = new URL(url);
  const p = u.pathname;
  if (p.endsWith("/api/mp/phrases")) return { phrases };
  if (p.endsWith("/api/mp/room/create")) { scenario = "lobby"; return { code: CODE, state: stateLobby }; }
  if (p.endsWith("/api/mp/room/join")) { scenario = "lobby"; return { code: CODE, guest_token: null, state: stateLobby }; }
  if (p.endsWith("/api/mp/room/state")) return { state: stateFor() };
  if (p.endsWith("/api/mp/room/start")) { scenario = "playing"; myAnswers = []; return { state: stateFor() }; }
  if (p.endsWith("/api/mp/room/answer")) {
    const body = JSON.parse(postData || "{}");
    const q = race[body.q_index];
    const correct = q && body.choice === q.answer;
    myAnswers = [...myAnswers.filter((a) => a.q_index !== body.q_index), { q_index: body.q_index, choice: body.choice, correct, points: correct ? 120 : 0 }];
    return { result: { correct, points: correct ? 120 : 0 }, state: stateFor() };
  }
  if (p.endsWith("/api/mp/room/finish")) { scenario = "finished"; return { state: stateFinished }; }
  if (p.endsWith("/api/mp/room/chat")) return { state: stateFor() };
  if (p.endsWith("/api/mp/room/break-ack")) { scenario = "playing"; return { state: stateFor() }; }
  if (p.endsWith("/api/mp/room/leave")) return { ok: true };
  if (p.endsWith("/api/mp/room/report")) return { ok: true, state: stateFor() };
  if (p.endsWith("/api/mp/leaderboard")) return { board: boardRows };
  if (p.endsWith("/api/mp/obby/board")) return { board: obbyRows };
  if (p.endsWith("/api/mp/obby/time")) return { ok: true, board: obbyRows };
  return { ok: true };
}

// ── CDP ─────────────────────────────────────────────────────────────────────
const targets = await (await fetch("http://127.0.0.1:9223/json")).json();
const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result); pending.delete(d.id); return; }
  if (d.method === "Fetch.requestPaused") {
    const { requestId, request } = d.params;
    const cors = [
      { name: "Access-Control-Allow-Origin", value: "*" },
      { name: "Access-Control-Allow-Headers", value: "Content-Type, X-MP-Token, X-MP-Guest-Token" },
      { name: "Access-Control-Allow-Methods", value: "GET, POST, OPTIONS" },
    ];
    if (request.method === "OPTIONS") {
      void send("Fetch.fulfillRequest", { requestId, responseCode: 204, responseHeaders: cors, body: "" });
    } else {
      const body = Buffer.from(JSON.stringify(respondFor(request.url, request.method, request.postData))).toString("base64");
      void send("Fetch.fulfillRequest", { requestId, responseCode: 200, responseHeaders: [...cors, { name: "Content-Type", value: "application/json" }], body });
    }
  }
};
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Page.enable");
await send("Runtime.enable");
await send("Network.enable");
await send("Network.setCacheDisabled", { cacheDisabled: true });
await send("Fetch.enable", { patterns: [{ urlPattern: "*my.upkk.cloud/api/mp/*", requestStage: "Request" }] });
await send("Emulation.setDeviceMetricsOverride", { width: 360, height: 740, deviceScaleFactor: 2, mobile: true });
const ev = async (expr) => (await send("Runtime.evaluate", { expression: expr, awaitPromise: true })).result?.value;
const shot = async (name) => {
  const s = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(`docs/mp-proof/${name}-360.png`, Buffer.from(s.data, "base64"));
  console.log("shot", name);
};
const clickText = async (re, nth = 0) => ev(`(() => { const bs=[...document.querySelectorAll('button')].filter(x=>${re}.test(x.textContent)); const b=bs[${nth}]; b&&b.click(); return bs.length; })()`);
const waitText = async (txt, tries = 20) => {
  for (let i = 0; i < tries; i++) { if (await ev(`document.body.innerText.includes(${JSON.stringify(txt)})`)) return true; await sleep(700); }
  return false;
};

// ── Masuk permainan ─────────────────────────────────────────────────────────
await send("Page.navigate", { url: "http://127.0.0.1:8899/game.html" });
for (let i = 0; i < 20; i++) { if ((await ev(`document.querySelectorAll('button').length`)) > 3) break; await sleep(1000); }
const needRegister = await ev(`[...document.querySelectorAll('button')].some(x=>x.textContent.trim()==='Daftar Baru')`);
if (needRegister) {
  await ev(`(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Daftar Baru'); b&&b.click(); })()`);
  await sleep(700);
  await ev(`(() => { const ins=[...document.querySelectorAll('input')]; const set=(el,v)=>{const s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; s.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true}));}; if(ins[0])set(ins[0],'mp2026'); if(ins[1])set(ins[1],'test1234'); if(ins[2])set(ins[2],'test1234'); })()`);
  await sleep(400);
  await ev(`(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Daftar'); b&&b.click(); })()`);
  await sleep(2000);
}
for (let i = 0; i < 8; i++) {
  if (!(await ev(`document.body.innerText.includes('Tekan di mana-mana')`))) break;
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: 180, y: 300, button: "left", clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: 180, y: 300, button: "left", clickCount: 1 });
  await sleep(1300);
}
// Kod Pemain contoh + masuk mod Main Bersama
await ev(`localStorage.setItem('gj-mp-token-v1','MP-TESTTESTTESTTEST')`);
await send("Page.navigate", { url: "http://127.0.0.1:8899/game.html#mp" });
await sleep(2500);
for (let i = 0; i < 8; i++) {
  if (!(await ev(`document.body.innerText.includes('Tekan di mana-mana')`))) break;
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: 180, y: 300, button: "left", clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: 180, y: 300, button: "left", clickCount: 1 });
  await sleep(1300);
}
console.log("lobby:", await waitText("Kod Pemain"));
// Kad tanya solat (v1.6.0) mungkin muncul ikut waktu — tangguh untuk bukti bersih.
await clickText(/^Nanti$/);
await sleep(600);
await shot("mp-lobby");

// ── Buat bilik ──────────────────────────────────────────────────────────────
const nCreate = await clickText(/^Buat Bilik$/, 1);
console.log("create buttons:", nCreate);
console.log("room:", await waitText(CODE));
await sleep(800);
await shot("mp-room");

// ── Mula perlumbaan ─────────────────────────────────────────────────────────
await clickText(/^Mula Perlumbaan$/);
console.log("race:", await waitText("Soalan 1"));
await sleep(600);
await shot("mp-race");

// Jawab soalan pertama dengan pilihan betul (dalam kad soalan sahaja)
const correctIdx = race[0].answer;
await ev(`(() => { const sec=[...document.querySelectorAll('section')].find(s=>s.textContent.includes('Soalan 1/10')); if(!sec) return -1; const bs=[...sec.querySelectorAll('button')]; bs[${correctIdx}]&&bs[${correctIdx}].click(); return bs.length; })()`);
await sleep(1200);
console.log("feedback:", await ev(`document.body.innerText.includes('Betul')`));
await ev(`(() => { const sec=[...document.querySelectorAll('section')].find(s=>s.textContent.includes('Soalan 1/10')); sec&&sec.scrollIntoView({block:'start'}); })()`);
await sleep(400);
await shot("mp-race-feedback");
await clickText(/Soalan Seterusnya/);
await sleep(600);

// ── Podium ──────────────────────────────────────────────────────────────────
scenario = "finished";
console.log("podium:", await waitText("Keputusan", 12));
await sleep(800);
await ev(`(() => { const h=[...document.querySelectorAll('h2')].find(x=>x.textContent.trim()==='Keputusan'); h&&h.scrollIntoView({block:'start'}); })()`);
await sleep(400);
await shot("mp-podium");

// ── Overlay rehat ───────────────────────────────────────────────────────────
scenario = "break";
console.log("break:", await waitText("Rehat sekejap", 12));
await ev(`window.scrollTo(0, 0)`);
await sleep(600);
await shot("mp-break");
await clickText(/Sudah rehat/);
await sleep(800);

// ── Papan pendahulu ─────────────────────────────────────────────────────────
await clickText(/Keluar Bilik/);
await sleep(900);
await clickText(/^Papan Pendahulu$/);
console.log("board:", await waitText("Aisyah", 12));
await sleep(700);
await ev(`window.scrollTo(0, document.body.scrollHeight)`);
await sleep(400);
await shot("mp-board");
await ev(`(() => { const h=[...document.querySelectorAll('h2')].find(x=>x.textContent.trim()==='Obby Dunia Jawi'); h&&h.scrollIntoView({block:'start'}); return !!h; })()`);
await sleep(500);
await shot("mp-obby-board");
console.log("done");
ws.close();
process.exit(0);
