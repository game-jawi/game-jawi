// Ujian v1.4.0 — lapisan interaktiviti (maskot, fx, bunyi).
// Jalankan: node tests/v140-fx.mjs   (tidak perlu build; sumber TS dibundel
// dengan esbuild ke fail sementara, kemudian diuji dalam jsdom.)
import { JSDOM } from "jsdom";
import { buildSync } from "esbuild";
import { mkdtempSync } from "fs";
import { tmpdir } from "os";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

let pass = 0, fail = 0;
function ok(cond, name) {
  if (cond) { pass++; console.log("  PASS", name); }
  else { fail++; console.log("  FAIL", name); }
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(mkdtempSync(join(tmpdir(), "gj140-")), "bundle.mjs");

// Bundle the real sources (mascot + fx + sound + react) for jsdom.
buildSync({
  stdin: {
    contents: `
      import React from "react";
      import { createRoot } from "react-dom/client";
      import { act } from "react";
      import { MascotOverlay, MascotBubble, emitMascot, mascotForAnswer, MASCOT_EVENT } from ${JSON.stringify(join(root, "src/mascot.tsx"))};
      import { confettiBurst, flyReward, haptic, getFxSettings, setFxSettings, prefersReducedMotion } from ${JSON.stringify(join(root, "src/fx.ts"))};
      import * as sound from ${JSON.stringify(join(root, "src/sound.ts"))};
      export { React, createRoot, act, MascotOverlay, MascotBubble, emitMascot, mascotForAnswer, MASCOT_EVENT, confettiBurst, flyReward, haptic, getFxSettings, setFxSettings, prefersReducedMotion, sound };
    `,
    resolveDir: root,
    loader: "tsx",
  },
  bundle: true,
  format: "esm",
  platform: "browser",
  jsx: "automatic",
  loader: { ".webp": "dataurl" },
  outfile: out,
  logLevel: "silent",
});

// jsdom with prefers-reduced-motion ON (fx must no-op).
const dom = new JSDOM(`<!doctype html><body><div id="app"></div>
  <span class="gj-chip">◉ 10</span><span class="gj-chip">★ 3</span></body>`, {
  url: "https://upkk.cloud/game.html",
  pretendToBeVisual: true,
});
const { window } = dom;
window.matchMedia = (q) => ({
  matches: q.includes("prefers-reduced-motion"),
  media: q,
  addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {},
});
globalThis.window = window;
globalThis.document = window.document;
Object.defineProperty(globalThis, "navigator", { value: window.navigator, configurable: true });
globalThis.localStorage = window.localStorage;
globalThis.CustomEvent = window.CustomEvent;
globalThis.HTMLElement = window.HTMLElement;
globalThis.Element = window.Element;
globalThis.requestAnimationFrame = window.requestAnimationFrame.bind(window);
globalThis.cancelAnimationFrame = window.cancelAnimationFrame.bind(window);
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const M = await import(out);

// ── Sound API exists + safe without AudioContext ──
for (const fn of ["sfxFlip", "sfxSnap", "sfxPop", "sfxWinArpeggio", "sfxCorrect", "sfxWrongSoft", "startAmbient", "stopAmbient", "isAmbientOn", "setAmbientEnabled", "sfxWrong", "sfxTap", "sfxCoin", "sfxComplete", "isSoundMuted", "setSoundMuted"]) {
  ok(typeof M.sound[fn] === "function", `sound: ${fn} exists`);
}
let threw = false;
try { M.sound.sfxFlip(); M.sound.sfxWinArpeggio(); M.sound.sfxWrongSoft(); } catch { threw = true; }
ok(!threw, "sound: new sfx do not throw without AudioContext");
ok(M.sound.isAmbientOn() === false, "sound: ambient OFF by default");
ok(M.sound.startAmbient() === false, "sound: startAmbient no-ops without AudioContext");

// ── FX under reduced motion ──
ok(M.prefersReducedMotion() === true, "fx: reduced motion detected");
ok(M.confettiBurst() === false, "fx: confettiBurst no-op under reduced motion");
ok(M.confettiBurst(window.document.querySelector(".gj-chip")) === false, "fx: confettiBurst(el) no-op under reduced motion");
ok(!window.document.querySelector(".gj-confetti-canvas"), "fx: no confetti canvas left behind");
ok(M.flyReward(window.document.querySelector(".gj-chip"), "star") === false, "fx: flyReward no-op under reduced motion");

// ── Haptics guarded ──
ok(M.haptic("correct") === false, "fx: haptic guarded when navigator.vibrate missing");
let vibrated = null;
Object.defineProperty(window.navigator, "vibrate", { value: (p) => { vibrated = p; return true; }, configurable: true });
ok(M.haptic("correct") === true && vibrated === 30, "fx: haptic('correct') vibrates 30ms");
ok(M.haptic("win") === true && JSON.stringify(vibrated) === "[40,60,40]", "fx: haptic('win') vibrates [40,60,40]");
M.setFxSettings({ haptics: false });
ok(M.haptic("correct") === false, "fx: haptic respects gj-settings haptics:false");
M.setFxSettings({ haptics: true });
ok(M.getFxSettings().haptics === true, "fx: gj-settings round-trips");

// ── Mascot event → state change ──
const container = window.document.getElementById("app");
const rootEl = M.createRoot(container);
await M.act(async () => { rootEl.render(M.React.createElement(M.MascotOverlay, { lang: "ms" })); });
const mascot = () => container.querySelector("[data-testid='gj-mascot']");
ok(!!mascot(), "mascot: overlay renders");
ok(mascot()?.getAttribute("data-mascot-state") === "idle", "mascot: starts idle");

await M.act(async () => { M.emitMascot("celebrating"); });
ok(mascot()?.getAttribute("data-mascot-state") === "celebrating", "mascot: gj-mascot event → celebrating");
const bubble = container.querySelector(".gj-mascot-bubble");
ok(!!bubble && (bubble.textContent || "").length > 0, "mascot: speech bubble shows a line");

await M.act(async () => { M.mascotForAnswer(false); });
ok(mascot()?.getAttribute("data-mascot-state") === "encouraging", "mascot: mascotForAnswer(false) → encouraging");

await M.act(async () => { M.emitMascot("thinking", "Baris tersuai mini-game"); });
ok((container.querySelector(".gj-mascot-bubble")?.textContent || "").includes("Baris tersuai"), "mascot: literal lineKey shows custom line");

await M.act(async () => { window.dispatchEvent(new window.CustomEvent("gj-mascot", { detail: { state: "celebrating" } })); });
ok(mascot()?.getAttribute("data-mascot-state") === "celebrating", "mascot: raw CustomEvent also works");

await M.act(async () => { rootEl.unmount(); });

console.log(`\nv1.4.0 fx: ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
