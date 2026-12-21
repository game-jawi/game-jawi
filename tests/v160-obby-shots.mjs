// Bukti obby + gate checkpoint 360px (susulan v160-shots).
// Jalankan: TZ=Asia/Kuala_Lumpur bun tests/v160-obby-shots.mjs
import { writeFileSync } from "fs";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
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
  writeFileSync(`docs/dunia-proof/${name}-360.png`, Buffer.from(s.data, "base64"));
  console.log("shot", name);
};
const key = async (code, type) =>
  send("Input.dispatchKeyEvent", { type, code, key: code === "Space" ? " " : code.replace("Key", "").toLowerCase(), windowsVirtualKeyCode: code === "Space" ? 32 : code.charCodeAt(3) });
const holdKeys = async (codes, ms) => {
  for (const c of codes) await key(c, "keyDown");
  await sleep(ms);
  for (const c of codes) await key(c, "keyUp");
};
const clickText = async (re) => {
  await ev(`(() => { const b=[...document.querySelectorAll('button')].find(x=>${re}.test(x.textContent)); b&&b.click(); return !!b; })()`);
};
const dismissLetter = async () => {
  const open = await ev(`document.body.innerText.includes('Dengar Sebutan')`);
  if (open) {
    await clickText(/^Tutup$/);
    await sleep(250);
  }
};
const readPos = async () => {
  const raw = await ev(`(() => {
    const raw = localStorage.getItem('game-jawi-accounts-v1');
    if (!raw) return '';
    const accounts = JSON.parse(raw);
    for (const a of Object.values(accounts)) {
      if (a && a.progress && a.progress.dunia && a.progress.dunia.pos) return JSON.stringify(a.progress.dunia.pos);
    }
    return JSON.stringify({ x: 0, z: 14 });
  })()`);
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};
let estPos = { x: 0, z: 14 };
const steerTo = async (tx, tz, label) => {
  for (let i = 0; i < 60; i++) {
    const dx = tx - estPos.x;
    const dz = tz - estPos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 1.2) break;
    const stepMs = 420;
    const stepDist = (5.4 * stepMs) / 1000;
    if (Math.abs(dx) > Math.abs(dz)) {
      await holdKeys([dx > 0 ? "KeyD" : "KeyA"], stepMs);
      estPos.x += Math.sign(dx) * stepDist;
    } else {
      await holdKeys([dz > 0 ? "KeyS" : "KeyW"], stepMs);
      estPos.z += Math.sign(dz) * stepDist;
    }
    await dismissLetter();
  }
  console.log(`steer ${label} done est (${estPos.x.toFixed(1)}, ${estPos.z.toFixed(1)})`);
};

// Masuk dunia (sesi sedia ada; set semula pos/gate dahulu)
await send("Page.navigate", { url: "http://127.0.0.1:8899/game.html" });
await sleep(3000);
const needRegister = await ev(`[...document.querySelectorAll('button')].some(x=>x.textContent.trim()==='Daftar Baru')`);
if (needRegister) {
  await ev(`(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Daftar Baru'); b&&b.click(); })()`);
  await sleep(700);
  await ev(`(() => { const ins=[...document.querySelectorAll('input')]; const set=(el,v)=>{const st=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; st.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true}));}; if(ins[0])set(ins[0],'Dunia'); if(ins[1])set(ins[1],'dunia2026'); if(ins[2])set(ins[2],'test1234'); if(ins[3])set(ins[3],'test1234'); })()`);
  await sleep(400);
  await ev(`(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Daftar & Main'); b&&b.click(); })()`);
  await sleep(2000);
}
await ev(`(() => {
  const raw = localStorage.getItem('game-jawi-accounts-v1');
  if (!raw) return;
  const accounts = JSON.parse(raw);
  for (const a of Object.values(accounts)) {
    if (a && a.progress && a.progress.dunia) {
      a.progress.dunia.pos = null;
      a.progress.dunia.obbyCheckpoint = 0;
      a.progress.dunia.gates = [];
      a.progress.dunia.obbyDone = false;
    }
  }
  localStorage.setItem('game-jawi-accounts-v1', JSON.stringify(accounts));
})()`);
await send("Page.navigate", { url: "http://127.0.0.1:8899/game.html#dunia" });
await sleep(3000);
for (let i = 0; i < 8; i++) {
  const intro = await ev(`document.body.innerText.includes('Tekan di mana-mana')`);
  if (!intro) break;
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: 180, y: 300, button: "left", clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: 180, y: 300, button: "left", clickCount: 1 });
  await sleep(1200);
}
await clickText(/Masuk Dunia Jawi/);
await sleep(4000);
await clickText(/^Nanti$/);
await sleep(300);

// Ke mula obby, kamera pusing ke timur
await steerTo(9, 13, "timur");
await steerTo(9, -15.5, "utara");
await sleep(300);
await shot("dunia-obby");

// Naik platform 0 (13,-18), kemudian lompat zigzag ke checkpoint 1 (platform 4)
const jumpDir = async (codes, ms = 680) => {
  await key("Space", "keyDown");
  await sleep(90);
  await key("Space", "keyUp");
  await holdKeys(codes, ms);
  await sleep(350);
  await dismissLetter();
};
const readCheckpoint = async () =>
  ev(`(() => {
    const raw = localStorage.getItem('game-jawi-accounts-v1');
    if (!raw) return -1;
    const accounts = JSON.parse(raw);
    for (const a of Object.values(accounts)) {
      if (a && a.progress && a.progress.dunia) return a.progress.dunia.obbyCheckpoint;
    }
    return -1;
  })()`);
const jumpRun = async (codes) => {
  await dismissLetter();
  for (const c of codes) await key(c, "keyDown");
  await sleep(50);
  await key("Space", "keyDown");
  await sleep(90);
  await key("Space", "keyUp");
  await sleep(200);
  for (const c of codes) await key(c, "keyUp");
  await sleep(550);
  await dismissLetter();
};
const gateOpen = async () => ev(`document.body.innerText.includes('Pintu Checkpoint')`);
let reached = false;
for (let attempt = 0; attempt < 6 && !reached; attempt++) {
  await steerTo(10.8, -17.6, "obby-start");
  await holdKeys(["KeyD"], 240); // langkah naik platform 0
  await sleep(300);
  await dismissLetter();
  if (attempt === 0) await shot("dunia-obby2");
  await jumpRun(["KeyS", "KeyD"]); // -> platform 1
  await jumpRun(["KeyS", "KeyA"]); // -> platform 2
  await jumpRun(["KeyS", "KeyD"]); // -> platform 3
  await jumpRun(["KeyS", "KeyA"]); // -> platform 4 checkpoint 1
  await sleep(500);
  reached = (await gateOpen()) || (await readCheckpoint()) >= 1;
  console.log("attempt", attempt, "reached:", reached);
  if (!reached) {
    // Mungkin jatuh ke air dan respawn; tunggu simpan pos lalu ke mula obby semula.
    await sleep(6500);
    const saved = await readPos();
    if (saved) estPos = { x: saved.x, z: saved.z };
    await steerTo(10.8, -17.6, "obby-retry");
  }
}
await sleep(600);
console.log("gate:", await ev(`document.body.innerText.includes('Pintu Checkpoint')`));
await shot("dunia-gate");
// Jawab: cuba pilihan pertama; jika salah, guna Tunjuk Jawapan.
await ev(`(() => { const bs=[...document.querySelectorAll('button')].filter(b=>b.className.includes('rounded-full') && b.textContent.length>2); const opt=bs.find(b=>!/Tutup|Tunjuk|Album|Kedai|Keluar|Lompat/.test(b.textContent)); opt&&opt.click(); })()`);
await sleep(1000);
await clickText(/Tunjuk Jawapan/);
await sleep(800);
console.log("gate open toast:", await ev(`document.body.innerText.includes('Pintu terbuka')`));
await shot("dunia-gate-open");

ws.close();
console.log("done");
