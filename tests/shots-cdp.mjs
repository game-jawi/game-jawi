import { writeFileSync } from "fs";
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const targets = await (await fetch("http://127.0.0.1:9223/json")).json();
const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result); pending.delete(d.id); } };
const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 360, height: 740, deviceScaleFactor: 2, mobile: true });
const ev = async (expr) => (await send("Runtime.evaluate", { expression: expr, awaitPromise: true })).result?.value;
await send("Page.navigate", { url: "file://" + process.cwd() + "/dist/game.html" });
for (let i=0;i<20;i++){ const n=await ev(`document.querySelectorAll('button').length`); if(n>3) break; await sleep(1000); }
console.log('buttons:', await ev(`[...document.querySelectorAll('button')].map(b=>b.textContent.trim()).join('|')`));
await ev(`(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Daftar Baru'); b&&b.click(); })()`);
await sleep(700);
await ev(`(() => { const ins=[...document.querySelectorAll('input')]; const set=(el,v)=>{const s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; s.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true}));}; if(ins[0])set(ins[0],'ali2026'); if(ins[1])set(ins[1],'test1234'); if(ins[2])set(ins[2],'test1234'); })()`);
await sleep(400);
await ev(`(() => { const bs=[...document.querySelectorAll('button')]; const b=bs.find(x=>x.textContent.trim()==='Daftar')||bs[bs.length-1]; b&&b.click(); })()`);
await sleep(1500);
await ev(`(() => { const el=document.elementFromPoint(180,370)||document.body; ['pointerdown','mousedown','pointerup','mouseup','click'].forEach(t=>el.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:180,clientY:370}))); })()`); await sleep(1500);
await ev(`(() => { const b=[...document.querySelectorAll('button')].find(x=>/Mula|Main/.test(x.textContent)); b&&b.click(); })()`); await sleep(1200);
for (const [hash, name] of [["#mini","mini-hub"],["#mini-padan","mini-padan"],["#mini-susun","mini-susun"],["#mini-teka","mini-teka"],["#mini-kira","mini-kira"]]) {
  await ev(`location.hash='${hash}'`); await sleep(1000);
  if (name === "mini-padan") { await ev(`(() => { const c=document.querySelector('.gj-mini-card'); c&&c.click(); })()`); await sleep(600); }
  if (name === "mini-kira") { await ev(`(() => { const b=[...document.querySelectorAll('button')].find(x=>/Mula/.test(x.textContent)); b&&b.click(); })()`); await sleep(800); }
  const shot = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(`docs/mini-proof/${name}-360.png`, Buffer.from(shot.data, "base64"));
  console.log("shot", name);
}
ws.close();
