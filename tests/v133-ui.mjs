// Ujian jsdom v1.3.3 — splash berjenama + statistik awam di landing,
// skrin pemuatan game. Jalankan: bun tests/v133-ui.mjs (jsdom tersedia)
import { JSDOM } from "jsdom";
import { readFileSync } from "fs";

const landing = readFileSync("/home/hatch/workspace/github-islamik/game-jawi/dist/index.html", "utf8");
const game = readFileSync("/home/hatch/workspace/github-islamik/game-jawi/dist/game.html", "utf8");

let pass = 0, fail = 0;
const check = (name, cond) => { console.log(`${cond ? "PASS" : "FAIL"} ${name}`); cond ? pass++ : fail++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function makeLanding(fetchImpl, seedSession = {}) {
  const errors = [];
  const dom = new JSDOM(landing, {
    url: "https://upkk.cloud/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    beforeParse(window) {
      window.addEventListener("error", (e) => errors.push(String(e.message)));
      window.fetch = fetchImpl;
      window.IntersectionObserver = class {
        constructor(cb) { this.cb = cb; }
        observe(el) { this.cb([{ isIntersecting: true, target: el }]); }
        unobserve() {}
        disconnect() {}
      };
      window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
      for (const [k, v] of Object.entries(seedSession)) window.sessionStorage.setItem(k, v);
    },
  });
  return { dom, errors };
}

// --- Kes 1: backend belum hidup (fetch gagal) -> statik sahaja, tiada kiraan langsung ---
{
  const { dom } = makeLanding(() => Promise.reject(new Error("network down")));
  const { document } = dom.window;
  await sleep(1300); // splash cap 900ms + fade
  const sp = document.getElementById("splash");
  check("splash wujud", !!sp);
  check("splash hilang selepas muat (done/display none)", sp.classList.contains("done") || sp.style.display === "none");
  check("splash ada maskot + bar", !!sp.querySelector("img") && !!sp.querySelector(".sbar i"));
  const grid = document.getElementById("statsGrid");
  check("grid statistik wujud", !!grid);
  check("tiada data-live bila backend gagal", !grid.hasAttribute("data-live"));
  const liveVisible = [...grid.querySelectorAll(".stat.live")].filter((e) => !e.hidden);
  check("kiraaan langsung kekal tersembunyi bila backend gagal", liveVisible.length === 0);
  const staticVals = [...grid.querySelectorAll(".stat:not(.live) b")].map((b) => b.textContent.trim());
  check("angka statik 684/9/14 dipapar", staticVals.join(",") === "684,9,14");
  check("nota langsung tersembunyi", document.getElementById("statsNote").hidden === true);
  check("label BM permainan disiapkan", document.body.textContent.includes("Permainan disiapkan"));
  dom.window.close();
}

// --- Kes 2: backend menjawab -> kiraan langsung dipapar + count-up ---
{
  const payload = { parents_registered: 128, children_profiles: 203, questions_answered_total: 15420, games_completed_total: 1876, generated_at: "2026-12-21 00:40:00" };
  const { dom } = makeLanding(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(payload) }));
  const { document } = dom.window;
  // Stats fetch is idle-deferred in production; poll until count-up lands.
  const grid = document.getElementById("statsGrid");
  const readByKey = () => {
    const out = {};
    grid.querySelectorAll(".stat.live").forEach((e) => { out[e.getAttribute("data-stat")] = e.querySelector("b").textContent.replace(/[^\d]/g, ""); });
    return out;
  };
  let byKey = readByKey();
  for (let waited = 0; waited < 8000 && !(byKey.parents_registered === "128" && byKey.questions_answered_total === "15420"); waited += 200) {
    await sleep(200);
    byKey = readByKey();
  }
  check("data-live ditetapkan bila backend menjawab", grid.getAttribute("data-live") === "1");
  const liveVisible = [...grid.querySelectorAll(".stat.live")].filter((e) => !e.hidden);
  check("4 kiraan langsung dipapar", liveVisible.length === 4);
  check("ibu bapa 128", byKey.parents_registered === "128");
  check("anak 203", byKey.children_profiles === "203");
  check("soalan dijawab 15420 (count-up siap)", byKey.questions_answered_total === "15420");
  check("permainan disiapkan 1876", byKey.games_completed_total === "1876");
  check("nota langsung dipapar", document.getElementById("statsNote").hidden === false);
  // EN toggle menukar label statistik
  dom.window.__setLang("en");
  check("label EN games completed", document.body.textContent.includes("Games completed"));
  check("label EN questions answered", document.body.textContent.includes("Questions answered"));
  check("label EN bank statik", document.body.textContent.includes("Questions in the bank"));
  dom.window.close();
}

// --- Kes 3: nilai sifar tidak dipapar sebagai kiraan langsung ---
{
  const payload = { parents_registered: 0, children_profiles: 0, questions_answered_total: 0, games_completed_total: 0 };
  let fetched = false;
  const { dom } = makeLanding(() => { fetched = true; return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(payload) }); });
  const { document } = dom.window;
  for (let waited = 0; waited < 8000 && !fetched; waited += 100) await sleep(100);
  await sleep(400);
  const grid = document.getElementById("statsGrid");
  const liveVisible = [...grid.querySelectorAll(".stat.live")].filter((e) => !e.hidden);
  check("sifar tidak dipapar (tiada angka kosong)", liveVisible.length === 0 && !grid.hasAttribute("data-live"));
  dom.window.close();
}

// --- Kes 4: lawatan ulangan sesi sama -> splash dilangkau ---
{
  const { dom } = makeLanding(() => Promise.reject(new Error("down")), { "upkk-splash": "1" });
  const { document } = dom.window;
  await sleep(150);
  const sp = document.getElementById("splash");
  check("splash dilangkau pada lawatan ulangan sesi", sp.style.display === "none");
  dom.window.close();
}

// --- Kes 5: skrin pemuatan game ---
{
  check("game ada boot-loader", game.includes('id="boot-loader"'));
  check("game ada Memuatkan", game.includes("Memuatkan…"));
  check("game ada nota sambungan perlahan", game.includes("Sambungan perlahan"));
  check("game loader guna ikon maskot", game.includes('src="icon-192.png"'));
  check("game loader shimmer + reduced-motion", game.includes("bootShimmer") && game.includes("prefers-reduced-motion"));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
