// Bukti 360px v1.5.0: Latih Tubi (kiraan baharu) + Nota Pantas terbuka +
// halaman nota SEO. Chrome CDP di 127.0.0.1:9223. Jalankan: bun tests/v150-shots.mjs
import { writeFileSync, mkdirSync } from "fs";
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
mkdirSync("docs/bank2-proof", { recursive: true });
const targets = await (await fetch("http://127.0.0.1:9223/json")).json();
const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result); pending.delete(d.id); } };
const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 360, height: 740, deviceScaleFactor: 2, mobile: true });
const ev = async (expr) => (await send("Runtime.evaluate", { expression: expr, awaitPromise: true })).result?.value;
const shot = async (name) => { const s = await send("Page.captureScreenshot", { format: "png" }); writeFileSync(`docs/bank2-proof/${name}-360.png`, Buffer.from(s.data, "base64")); console.log("shot", name); };

await send("Page.navigate", { url: "http://127.0.0.1:8899/game.html" });
for (let i = 0; i < 20; i++) { const n = await ev(`document.querySelectorAll('button').length`); if (n > 3) break; await sleep(1000); }
await ev(`(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Daftar Baru'); b&&b.click(); })()`);
await sleep(700);
await ev(`(() => { const ins=[...document.querySelectorAll('input')]; const set=(el,v)=>{const s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; s.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true}));}; if(ins[0])set(ins[0],'ali2026'); if(ins[1])set(ins[1],'test1234'); if(ins[2])set(ins[2],'test1234'); })()`);
await sleep(400);
await ev(`(() => { const bs=[...document.querySelectorAll('button')]; const b=bs.find(x=>x.textContent.trim()==='Daftar')||bs[bs.length-1]; b&&b.click(); })()`);
await sleep(1800);
await ev(`(() => { const el=document.elementFromPoint(180,370)||document.body; ['pointerdown','mousedown','pointerup','mouseup','click'].forEach(t=>el.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:180,clientY:370}))); })()`); await sleep(1500);
await ev(`(() => { const b=[...document.querySelectorAll('button')].find(x=>/Mula|Main/.test(x.textContent)); b&&b.click(); })()`); await sleep(1200);
// Tab Latih
await ev(`(() => { const b=[...document.querySelectorAll('button')].find(x=>/Latih/.test(x.textContent)); b&&b.click(); })()`); await sleep(1500);
console.log("latih text:", (await ev(`document.body.innerText.slice(0,600)`))?.replace(/\n+/g, " | "));
await shot("latih-tubi-counts");
// Pilih subjek Aqidah
await ev(`(() => { const b=[...document.querySelectorAll('button')].find(x=>/Akidah|Aqidah/.test(x.textContent)); b&&b.click(); })()`); await sleep(1200);
// Buka Nota Pantas
await ev(`(() => { const b=[...document.querySelectorAll('button')].find(x=>/Nota Pantas/.test(x.textContent)); b&&b.click(); })()`); await sleep(1200);
console.log("nota visible:", await ev(`document.body.innerText.includes('Rukun Iman')`));
await ev(`(() => { const el=document.elementFromPoint(180,370)||document.body; ['pointerdown','mousedown','pointerup','mouseup','click'].forEach(t=>el.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:180,clientY:370}))); })()`); await sleep(600);
await ev(`(() => { const h=[...document.querySelectorAll('h4')].find(x=>/Rukun Iman/.test(x.textContent||'')); if(h){ const y=h.getBoundingClientRect().top+window.scrollY-70; window.scrollTo(0,y); } })()`);
await sleep(800);
await shot("nota-pantas-aqidah");
// Halaman nota SEO (landing statik)
await send("Page.navigate", { url: "http://127.0.0.1:8899/nota-aqidah.html" });
await sleep(1800);
await shot("nota-seo-aqidah");
ws.close();
console.log("done");
