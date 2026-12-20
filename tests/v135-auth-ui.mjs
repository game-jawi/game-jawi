// Ujian jsdom — kemasan skrin log masuk/daftar game: tajuk sambutan,
// butang tunjuk/sembunyi kata laluan (eye), input ≥48px, submit kekal.
// Jalankan: node tests/v135-auth-ui.mjs
import { JSDOM } from "jsdom";
import { readFileSync } from "fs";

let html = readFileSync("/home/hatch/workspace/github-islamik/game-jawi/dist/game.html", "utf8");
const startTag = '<script type="module" crossorigin>';
const si = html.indexOf(startTag);
if (si >= 0) {
  const bodyEnd = html.lastIndexOf("</body>");
  const endTag = html.lastIndexOf("</script>", bodyEnd);
  const code = html.slice(si + startTag.length, endTag);
  html = html.slice(0, si) + html.slice(endTag + "</script>".length);
  html = html.replace("</body>", () => `<script>${code}<\/script></body>`);
}

function makeDom() {
  const dom = new JSDOM(html, {
    url: "https://upkk.cloud/game.html",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    beforeParse(window) {
      window.HTMLCanvasElement.prototype.getContext = () => null;
      window.speechSynthesis = { cancel() {}, speak() {}, getVoices: () => [] };
      window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
      window.scrollTo = () => {};
      window.print = () => {};
      window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    },
  });
  return dom;
}

let pass = 0, fail = 0;
const check = (name, cond) => { console.log(`${cond ? "PASS" : "FAIL"} ${name}`); cond ? pass++ : fail++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const dom = makeDom();
const { window } = dom;
const { document } = window;
const clickEl = (el) => el.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
const nativeSet = (el, v) => {
  const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  s.call(el, v);
  el.dispatchEvent(new window.Event("input", { bubbles: true }));
};

await sleep(600);
// Intro tap-to-continue if present.
const intro = [...document.querySelectorAll("button,div")].find((b) => b.textContent.includes("Ketik untuk mula") || b.textContent.includes("Tap to start"));
if (intro) clickEl(intro);
await sleep(400);

const pw = document.querySelector("#password");
check("auth: medan kata laluan wujud", !!pw);
check("auth: tajuk Selamat kembali", document.body.textContent.includes("Selamat kembali!"));
check("auth: kata laluan tersembunyi lalai", pw && pw.type === "password");

const eye = [...document.querySelectorAll("button")].find((b) => (b.getAttribute("aria-label") || "") === "Tunjuk kata laluan");
check("auth: butang eye Tunjuk kata laluan wujud", !!eye);
check("auth: eye type=button (tidak submit)", eye && eye.type === "button");
check("auth: eye sasaran 44px (h-11 w-11)", eye && eye.className.includes("h-11") && eye.className.includes("w-11"));

if (pw && eye) {
  nativeSet(pw, "rahsia123");
  clickEl(eye);
  await sleep(100);
  check("auth: eye tunjuk kata laluan", pw.type === "text");
  check("auth: nilai kekal selepas toggle", pw.value === "rahsia123");
  check("auth: aria-label bertukar Sembunyi", eye.getAttribute("aria-label") === "Sembunyi kata laluan");
  check("auth: aria-pressed true", eye.getAttribute("aria-pressed") === "true");
  clickEl(eye);
  await sleep(100);
  check("auth: eye sembunyi semula", pw.type === "password" && pw.value === "rahsia123");
}
check("auth: input min-h 48px", pw && pw.className.includes("min-h-[48px]"));

// Register tab heading.
const regTab = [...document.querySelectorAll("button")].find((b) => b.textContent.trim() === "Daftar Baru");
if (regTab) { clickEl(regTab); await sleep(150); }
check("auth: tajuk Daftar akaun anak", document.body.textContent.includes("Daftar akaun anak"));
check("auth: eye kekal pada tab daftar", !![...document.querySelectorAll("button")].find((b) => ["Tunjuk kata laluan", "Sembunyi kata laluan"].includes(b.getAttribute("aria-label") || "")));

// Submit with empty fields shows inline error (not alert).
const submitBtn = [...document.querySelectorAll("button")].find((b) => b.textContent.includes("Daftar & Main"));
if (submitBtn) { clickEl(submitBtn); await sleep(150); }
check("auth: ralat inline role=alert", !!document.querySelector('[role="alert"]'));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
