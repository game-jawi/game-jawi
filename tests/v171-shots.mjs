// Bukti 360px v1.7.1: kad Bismillah (skrin mula + masuk Dunia) dan cip
// zikir terapung masa lompat (Allahuakbar) + masa dapat point.
// Chrome CDP 127.0.0.1:9223, dist di :8899.
// Jalankan: TZ=Asia/Kuala_Lumpur bun tests/v171-shots.mjs
import { writeFileSync, mkdirSync } from "fs";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync("docs/zikir-proof", { recursive: true });
const targets = await (await fetch("http://127.0.0.1:9223/json")).json();
const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pending.has(d.id)) {
    pending.get(d.id)(d.result);
    pending.delete(d.id);
  }
};
const send = (method, params = {}) =>
  new Promise((res) => {
    const i = ++id;
    pending.set(i, res);
    ws.send(JSON.stringify({ id: i, method, params }));
  });
await send("Page.enable");
await send("Runtime.enable");
await send("Network.enable");
await send("Network.setCacheDisabled", { cacheDisabled: true });
await send("Emulation.setDeviceMetricsOverride", { width: 360, height: 740, deviceScaleFactor: 2, mobile: true });
const ev = async (expr) => (await send("Runtime.evaluate", { expression: expr, awaitPromise: true })).result?.value;
const shot = async (name) => {
  const s = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(`docs/zikir-proof/${name}-360.png`, Buffer.from(s.data, "base64"));
  console.log("shot", name);
};
const clickText = async (re) => {
  await ev(`(() => { const b=[...document.querySelectorAll('button')].find(x=>${re}.test(x.textContent)); b&&b.click(); return !!b; })()`);
};
const tap = async (x, y) => {
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
};

// ── Masuk permainan (daftar jika perlu) ─────────────────────────────────────
await send("Page.navigate", { url: "http://127.0.0.1:8899/game.html" });
for (let i = 0; i < 20; i++) {
  const n = await ev(`document.querySelectorAll('button').length`);
  if (n > 3) break;
  await sleep(1000);
}
const needRegister = await ev(`[...document.querySelectorAll('button')].some(x=>x.textContent.trim()==='Daftar Baru')`);
if (needRegister) {
  await ev(`(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Daftar Baru'); b&&b.click(); })()`);
  await sleep(700);
  await ev(`(() => { const ins=[...document.querySelectorAll('input')]; const set=(el,v)=>{const s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; s.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true}));}; if(ins[0])set(ins[0],'zikir2026'); if(ins[1])set(ins[1],'test1234'); if(ins[2])set(ins[2],'test1234'); })()`);
  await sleep(400);
  await ev(`(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Daftar'); b&&b.click(); })()`);
  await sleep(2000);
}

// Set semula bendera sesi Bismillah + keadaan Dunia, muat semula.
await ev(`(() => {
  sessionStorage.removeItem('gj-bismillah-shown');
  const raw = localStorage.getItem('game-jawi-accounts-v1');
  if (raw) {
    const accounts = JSON.parse(raw);
    for (const a of Object.values(accounts)) {
      if (a && a.progress && a.progress.dunia) {
        a.progress.dunia.pos = null;
        a.progress.dunia.letters = [];
        a.progress.dunia.worldCoins = [];
        a.progress.dunia.obbyCheckpoint = 0;
        a.progress.dunia.gates = [];
        a.progress.dunia.today = { date: '', letters: 0, questions: 0, minutes: 0 };
      }
    }
    localStorage.setItem('game-jawi-accounts-v1', JSON.stringify(accounts));
  }
})()`);
await send("Page.navigate", { url: "http://127.0.0.1:8899/game.html" });
await sleep(2500);

// ── Intro → kad Bismillah skrin mula ────────────────────────────────────────
for (let i = 0; i < 8; i++) {
  const intro = await ev(`document.body.innerText.includes('Tekan di mana-mana')`);
  if (!intro) break;
  await tap(180, 300);
  await sleep(900);
}
let bismillahStart = false;
for (let i = 0; i < 10; i++) {
  bismillahStart = await ev(`document.body.innerText.includes('Bismillahirrahmanirrahim')`);
  if (bismillahStart) break;
  await sleep(300);
}
console.log("bismillah start:", bismillahStart);
await shot("bismillah-start");
await clickText(/Mula Bermain/);
await sleep(600);

// ── Masuk Dunia: kad Bismillah Dunia ────────────────────────────────────────
await clickText(/Dunia Jawi 3D/);
await sleep(1200);
let bismillahDunia = false;
for (let i = 0; i < 10; i++) {
  bismillahDunia = await ev(`document.body.innerText.includes('Bismillahirrahmanirrahim')`);
  if (bismillahDunia) break;
  await sleep(300);
}
console.log("bismillah dunia:", bismillahDunia);
await shot("bismillah-dunia");
await clickText(/Mula Bermain/);
await sleep(600);

// ── Tetapan ibu bapa: suara zikir ───────────────────────────────────────────
await ev(`(() => { const d=[...document.querySelectorAll('details')].find(x=>x.textContent.includes('Tetapan Ibu Bapa')); if(d){d.open=true;} })()`);
await sleep(500);
console.log("parent zikir setting:", await ev(`document.body.innerText.includes('Suara zikir')`));
await shot("zikir-parent-settings");

// ── Masuk dunia 3D: lompat → cip Allahuakbar ────────────────────────────────
await clickText(/Masuk Dunia Jawi/);
await sleep(4500);
await clickText(/^Nanti$/);
await sleep(300);
const pressJump = async () => {
  await ev(`(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Lompat'); b&&b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); })()`);
};
let jumpChip = false;
for (let i = 0; i < 8 && !jumpChip; i++) {
  await pressJump();
  await sleep(350);
  jumpChip = await ev(`document.body.innerText.includes('Allahuakbar')`);
}
console.log("chip lompat:", jumpChip);
await shot("zikir-chip-jump");
await sleep(2600);

// Dapat point: jalan ke depan kutip syiling dunia → cip zikir pusingan.
const key = async (code, type) =>
  send("Input.dispatchKeyEvent", { type, code, key: code.replace("Key", "").toLowerCase(), windowsVirtualKeyCode: code.charCodeAt(3) });
let pointChip = false;
await key("KeyW", "keyDown");
for (let i = 0; i < 40 && !pointChip; i++) {
  await sleep(300);
  pointChip = await ev(`document.body.innerText.includes('Subhanallah') || document.body.innerText.includes('Alhamdulillah') || document.body.innerText.includes('Allahuakbar')`);
}
await key("KeyW", "keyUp");
console.log("chip point:", pointChip);
await shot("zikir-chip-point");

console.log("siap");
process.exit(0);
