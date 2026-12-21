// Bukti 360px v1.8.0 Ramadan: kad rumah Ramadan (kira detik berbuka),
// diari puasa 30 hari, kad doa hari ini, seksyen Laporan Ibu Bapa,
// sijil Ramadan, dan mod persediaan (puasa sunat Isnin/Khamis).
// Tarikh palsu disuntik: 15 Feb 2027 17:30 (Ramadan hari ke-8) dan
// 9 Mac 2027 (hari ke-30, sijil). Chrome CDP 127.0.0.1:9223, dist di :8899.
// Jalankan: TZ=Asia/Kuala_Lumpur bun tests/v180-shots.mjs
import { writeFileSync, mkdirSync } from "fs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync("docs/ramadan-proof", { recursive: true });

// ── CDP ─────────────────────────────────────────────────────────────────────
const targets = await (await fetch("http://127.0.0.1:9223/json")).json();
const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result); pending.delete(d.id); }
};
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Page.enable");
await send("Runtime.enable");
await send("Network.enable");
await send("Network.setCacheDisabled", { cacheDisabled: true });
await send("Emulation.setDeviceMetricsOverride", { width: 360, height: 740, deviceScaleFactor: 2, mobile: true });
const ev = async (expr) => (await send("Runtime.evaluate", { expression: expr, awaitPromise: true })).result?.value;
const shot = async (name) => {
  const s = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(`docs/ramadan-proof/${name}-360.png`, Buffer.from(s.data, "base64"));
  console.log("shot", name);
};
const clickText = async (re, nth = 0) => ev(`(() => { const bs=[...document.querySelectorAll('button')].filter(x=>${re}.test(x.textContent)); const b=bs[${nth}]; b&&b.click(); return bs.length; })()`);
const waitText = async (txt, tries = 20) => {
  for (let i = 0; i < tries; i++) { if (await ev(`document.body.innerText.includes(${JSON.stringify(txt)})`)) return true; await sleep(700); }
  return false;
};
const fakeDateScript = (y, mo, d, h, mi) => `
  (() => {
    const RealDate = Date;
    const fixed = new RealDate(${y}, ${mo - 1}, ${d}, ${h}, ${mi}, 0).getTime();
    class FakeDate extends RealDate {
      constructor(...a) { super(...(a.length ? a : [fixed])); }
      static now() { return fixed; }
    }
    window.Date = FakeDate;
  })();
`;
const skipIntro = async () => {
  for (let i = 0; i < 8; i++) {
    if (!(await ev(`document.body.innerText.includes('Tekan di mana-mana')`))) break;
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x: 180, y: 300, button: "left", clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: 180, y: 300, button: "left", clickCount: 1 });
    await sleep(1300);
  }
};
const dismissSolatCard = async () => {
  await clickText(/^Nanti$/);
  await sleep(500);
};
// Sesi boleh hilang antara laluan (profil CDP bertukar) — log masuk semula
// dengan akaun ujian, atau daftar jika belum wujud.
const ensureLoggedIn = async () => {
  const onAuth = () => ev(`[...document.querySelectorAll('button')].some(x=>x.textContent.trim()==='Daftar Baru')`);
  const setFields = (vals) => ev(`(() => { const ins=[...document.querySelectorAll('input')].filter(x=>x.type==='text'||x.type==='password'); const set=(el,v)=>{const s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; s.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true}));}; ${JSON.stringify(vals)}.forEach((v,i)=>{ if(ins[i]) set(ins[i], v); }); return ins.length; })()`);
  const clickBtn = (txt) => ev(`(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()===${JSON.stringify(txt)}); b&&b.click(); return !!b; })()`);
  for (let i = 0; i < 15; i++) {
    if (!(await onAuth())) return true;
    await clickBtn("Log Masuk");
    await sleep(600);
    await setFields(["ramadan2026", "test1234"]);
    await sleep(400);
    await clickBtn("Masuk & Main");
    await sleep(2000);
    if (!(await onAuth())) return true;
    // Akaun belum wujud pada profil ini — daftar (nama panggilan, nama pengguna, kata laluan).
    await clickBtn("Daftar Baru");
    await sleep(600);
    await setFields(["Aisyah", "ramadan2026", "test1234"]);
    await sleep(400);
    await clickBtn("Daftar & Main");
    await sleep(2200);
    if (!(await onAuth())) return true;
  }
  return false;
};

// ── Laluan A: 15 Feb 2027 17:30 — Ramadan hari ke-8 ────────────────────────
const scriptA = await send("Page.addScriptToEvaluateOnNewDocument", { source: fakeDateScript(2027, 2, 15, 17, 30) });
await send("Page.navigate", { url: "http://127.0.0.1:8899/game.html" });
for (let i = 0; i < 20; i++) { if ((await ev(`document.querySelectorAll('button').length`)) > 3) break; await sleep(1000); }
console.log("logged in:", await ensureLoggedIn());
await skipIntro();
console.log("home ramadan:", await waitText("Ramadan hari ke-8"));
await dismissSolatCard();
await ev(`(() => { const h=[...document.querySelectorAll('h2')].find(x=>x.textContent.includes('Ramadan hari')); h&&h.scrollIntoView({block:'start'}); })()`);
await sleep(500);
await shot("ramadan-home");

// Tanda puasa hari ini (hari ke-8) melalui kad rumah
await clickText(/^Puasa penuh$/);
await sleep(700);
console.log("marked today:", await ev(`document.body.innerText.includes('MasyaAllah, puasa penuh')`));

// ── Diari puasa: tanda hari 1–7 ─────────────────────────────────────────────
await send("Page.navigate", { url: "http://127.0.0.1:8899/game.html#ramadan" });
await sleep(1500);
await skipIntro();
console.log("diary:", await waitText("Kalendar 30 Hari Ramadan"));
await dismissSolatCard();
const markDay = async (d, labelRe) => {
  await ev(`(() => { const b=document.querySelector('button[aria-label^="Hari ${d}"]'); b&&b.click(); return !!b; })()`);
  await sleep(400);
  await clickText(labelRe);
  await sleep(400);
};
await markDay(1, /^Puasa penuh$/);
await markDay(2, /^Puasa penuh$/);
await markDay(3, /^Separuh hari$/);
await markDay(4, /^Puasa penuh$/);
await markDay(5, /^Tidak puasa$/);
await markDay(6, /^Puasa penuh$/);
await markDay(7, /^Puasa penuh$/);
await ev(`(() => { const h=[...document.querySelectorAll('h3')].find(x=>x.textContent.includes('Diari Puasa Saya')); h&&h.scrollIntoView({block:'start'}); })()`);
await sleep(500);
await shot("ramadan-diary");

// ── Doa hari ini (hari ke-8: ibu bapa) ──────────────────────────────────────
console.log("doa arabic:", await ev(`document.body.innerText.includes('ارْحَمْهُمَا')`));
await ev(`(() => { const h=[...document.querySelectorAll('h3')].find(x=>x.textContent.trim()==='Doa Hari Ini'); h&&h.scrollIntoView({block:'start'}); })()`);
await sleep(500);
await shot("ramadan-doa");
await clickText(/Saya sudah baca doa ini/);
await sleep(600);
console.log("doa read:", await ev(`document.body.innerText.includes('Doa dibaca: 1 daripada 30')`));

// ── Laporan Ibu Bapa: seksyen Ramadan ───────────────────────────────────────
await clickText(/Laporan/);
console.log("laporan:", await waitText("Ramadan — Diari Puasa Anak", 14));
await dismissSolatCard();
await ev(`(() => { const h=[...document.querySelectorAll('h3')].find(x=>x.textContent.includes('Diari Puasa Anak')); h&&h.scrollIntoView({block:'start'}); })()`);
await sleep(500);
await shot("ramadan-laporan");
console.log("laporan minggu:", await ev(`document.body.innerText.includes('Penuh 5')`));

// ── Laluan B: 9 Mac 2027 — hari ke-30, sijil ────────────────────────────────
const scriptB = await send("Page.addScriptToEvaluateOnNewDocument", { source: fakeDateScript(2027, 3, 9, 18, 0) });
await send("Page.navigate", { url: "about:blank" });
await sleep(600);
await send("Page.navigate", { url: "http://127.0.0.1:8899/game.html#ramadan" });
await sleep(1800);
console.log("logged in B:", await ensureLoggedIn());
await skipIntro();
// Klik intro mungkin terkena banner Dunia — keluar Dunia jika perlu
// (butang "Keluar" Dunia sahaja; jangan klik log keluar di header!).
await ev(`(() => { if (!document.body.innerText.includes('Album Huruf')) return false; const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Keluar'); b&&b.click(); return true; })()`);
await sleep(800);
await ev(`location.hash='peta'`);
await sleep(400);
await ev(`location.hash='ramadan'`);
await sleep(800);
console.log("diary B:", await waitText("Kalendar 30 Hari Ramadan", 14));
// Profil baharu mungkin tiada tanda — tanda 3 hari supaya sijil layak.
if (!(await ev(`document.body.innerText.includes('Lihat Sijil Ramadan')`))) {
  for (const d of [1, 2, 3]) {
    await ev(`(() => { const b=document.querySelector('button[aria-label^="Hari ${d}"]'); b&&b.click(); })()`);
    await sleep(400);
    await clickText(/^Puasa penuh$/);
    await sleep(400);
  }
}
console.log("cert button:", await waitText("Lihat Sijil Ramadan", 14));
await dismissSolatCard();
await clickText(/Lihat Sijil Ramadan/);
console.log("cert:", await waitText("Sijil Ramadan", 10));
await sleep(600);
await shot("ramadan-cert");

// ── Laluan C: tarikh sebenar — mod persediaan ───────────────────────────────
if (scriptA?.identifier) await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: scriptA.identifier });
if (scriptB?.identifier) await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: scriptB.identifier });
await send("Page.navigate", { url: "about:blank" });
await sleep(600);
await send("Page.navigate", { url: "http://127.0.0.1:8899/game.html#ramadan" });
await sleep(1800);
console.log("logged in C:", await ensureLoggedIn());
await skipIntro();
await ev(`(() => { if (!document.body.innerText.includes('Album Huruf')) return false; const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Keluar'); b&&b.click(); return true; })()`);
await sleep(600);
await ev(`location.hash='peta'`);
await sleep(400);
await ev(`location.hash='ramadan'`);
await sleep(800);
console.log("persediaan:", await waitText("Persediaan Ramadan", 14));
await dismissSolatCard();
await ev(`(() => { const h=[...document.querySelectorAll('h3')].find(x=>x.textContent.includes('Persediaan Ramadan')); h&&h.scrollIntoView({block:'start'}); })()`);
await sleep(500);
await shot("ramadan-persediaan");

ws.close();
console.log("DONE");
process.exit(0);
