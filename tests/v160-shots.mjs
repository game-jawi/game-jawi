// Bukti 360px v1.6.0: kad mula Dunia Jawi (misi + ayat), dunia 3D, obby,
// kuiz stesen, kedai, dan kad tanya solat AI. Chrome CDP 127.0.0.1:9223,
// dist di :8899. Jalankan: TZ=Asia/Kuala_Lumpur bun tests/v160-shots.mjs
import { writeFileSync, mkdirSync } from "fs";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync("docs/dunia-proof", { recursive: true });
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
const holdKey = async (code, ms) => {
  await key(code, "keyDown");
  await sleep(ms);
  await key(code, "keyUp");
};
const clickText = async (re) => {
  await ev(`(() => { const b=[...document.querySelectorAll('button')].find(x=>${re}.test(x.textContent)); b&&b.click(); return !!b; })()`);
};
let letterShotDone = false;
const dismissLetter = async () => {
  const open = await ev(`document.body.innerText.includes('Contoh:') && document.body.innerText.includes('Dengar Sebutan')`);
  if (open) {
    if (!letterShotDone) {
      await shot("dunia-letter");
      letterShotDone = true;
    }
    await clickText(/^Tutup$/);
    await sleep(300);
  }
};

// ── Daftar + masuk permainan ────────────────────────────────────────────────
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
  await ev(`(() => { const ins=[...document.querySelectorAll('input')]; const set=(el,v)=>{const s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; s.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true}));}; if(ins[0])set(ins[0],'dunia2026'); if(ins[1])set(ins[1],'test1234'); if(ins[2])set(ins[2],'test1234'); })()`);
  await sleep(400);
  await ev(`(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Daftar'); b&&b.click(); })()`);
  await sleep(2000);
}
// Intro pintu masjid: klik sebenar (CDP mouse) sehingga hilang.
for (let i = 0; i < 8; i++) {
  const intro = await ev(`document.body.innerText.includes('Tekan di mana-mana')`);
  if (!intro) break;
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: 180, y: 300, button: "left", clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: 180, y: 300, button: "left", clickCount: 1 });
  await sleep(1300);
}
console.log("peta:", await ev(`document.body.innerText.includes('Dunia Jawi 3D')`));

// Set semula keadaan Dunia (kedudukan/huruf) supaya laluan jalan deterministik.
await ev(`(() => {
  const raw = localStorage.getItem('game-jawi-accounts-v1');
  if (!raw) return;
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
})()`);
await send("Page.navigate", { url: "http://127.0.0.1:8899/game.html" });
await sleep(3000);
for (let i = 0; i < 8; i++) {
  const intro = await ev(`document.body.innerText.includes('Tekan di mana-mana')`);
  if (!intro) break;
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: 180, y: 300, button: "left", clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: 180, y: 300, button: "left", clickCount: 1 });
  await sleep(1300);
}

// ── Kad mula Dunia ──────────────────────────────────────────────────────────
await clickText(/Dunia Jawi 3D/);
await sleep(2500);
console.log("start card:", await ev(`document.body.innerText.includes('Misi Hari Ini')`), await ev(`document.body.innerText.includes('Ayat Hari Ini')`));
await shot("dunia-start");

// ── Kedai ───────────────────────────────────────────────────────────────────
await clickText(/^Kedai$/);
await sleep(900);
console.log("shop:", await ev(`document.body.innerText.includes('Kopiah & Tudung')`));
await shot("dunia-shop");
await clickText(/^Tutup$/);
await sleep(500);

// ── Masuk dunia 3D ──────────────────────────────────────────────────────────
await clickText(/Masuk Dunia Jawi/);
await sleep(4500);
console.log("canvas:", await ev(`!!document.querySelector('canvas')`));
// Jika kad solat muncul (masa sebenar), tangguh supaya tidak menutup kawalan.
await clickText(/^Nanti$/);
await sleep(300);
await shot("dunia-world");

// Kemudi berpandu kedudukan simpan (pos disimpan setiap 6 saat dalam dunia).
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
// Anggaran kedudukan (dead reckoning) + pembetulan daripada simpan pos.
let estPos = { x: 0, z: 14 };
const steerTo = async (tx, tz, label, promptRe) => {
  for (let i = 0; i < 40; i++) {
    if (promptRe && (await ev(`${promptRe}.test(document.body.innerText)`))) break;
    const dx = tx - estPos.x;
    const dz = tz - estPos.z;
    const dist = Math.hypot(dx, dz);
    console.log(`steer ${label}: est (${estPos.x.toFixed(1)}, ${estPos.z.toFixed(1)}) dist ${dist.toFixed(1)}`);
    if (dist < 1.4) break;
    const stepMs = 420;
    const stepDist = (5.4 * stepMs) / 1000;
    if (Math.abs(dx) > Math.abs(dz)) {
      await holdKey(dx > 0 ? "KeyD" : "KeyA", stepMs);
      estPos.x += Math.sign(dx) * stepDist;
    } else {
      await holdKey(dz > 0 ? "KeyS" : "KeyW", stepMs);
      estPos.z += Math.sign(dz) * stepDist;
    }
    await dismissLetter();
    const saved = await readPos();
    if (saved && Math.hypot(saved.x - estPos.x, saved.z - estPos.z) > 2.5) {
      estPos = { x: saved.x, z: saved.z };
    }
  }
};

// ── Obby: kemudi ke mula obby ───────────────────────────────────────────────
await steerTo(11, -16, "obby");
await shot("dunia-obby");
await holdKey("KeyD", 500);
await holdKey("KeyW", 450);
await dismissLetter();
await key("Space", "keyDown");
await sleep(120);
await key("Space", "keyUp");
await holdKey("KeyW", 600);
await sleep(300);
await shot("dunia-obby2");

// ── NPC ustazah (5,-6) ──────────────────────────────────────────────────────
await steerTo(5, -6, "npc", "/Bercakap dengan/");
await sleep(400);
await shot("dunia-plaza");
console.log("prompt npc:", await ev(`document.body.innerText.includes('Bercakap dengan')`));
await clickText(/Bercakap dengan/);
await sleep(800);
await shot("dunia-npc");
await clickText(/^Tutup$/);
await sleep(400);

// ── Stesen Adab (0,20) ──────────────────────────────────────────────────────
await steerTo(0, 18.6, "stesen", "/Stesen .*tekan untuk soalan/");
await sleep(400);
console.log("prompt station:", await ev(`/Stesen/.test(document.body.innerText)`));
await shot("dunia-station-prompt");
await clickText(/Stesen/);
await sleep(900);
console.log("quiz:", await ev(`/Soalan 1\\/5/.test(document.body.innerText)`));
await shot("dunia-quiz");
await clickText(/^Tutup$/);
await sleep(400);

// ── Kad tanya solat: paksa masa 13:20 (Zohor) ───────────────────────────────
await send("Page.addScriptToEvaluateOnNewDocument", {
  source: `(() => { const RealDate = Date; const fixed = new RealDate(2026, 11, 21, 13, 20, 0).getTime();
    class FakeDate extends RealDate { constructor(...a) { super(...(a.length ? a : [fixed])); } static now() { return fixed; } }
    window.Date = FakeDate; })();`,
});
await send("Page.navigate", { url: "http://127.0.0.1:8899/game.html" });
await sleep(3500);
console.log("solat card:", await ev(`document.body.innerText.includes('Dah solat Zohor ke belum')`));
await shot("solat-ask");

ws.close();
console.log("done");
