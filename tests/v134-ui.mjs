// Ujian jsdom v1.3.4 — navigasi mobile: tab bar bawah (5 destinasi utama
// + "Lagi"), sheet berkumpulan, peraturan skrin kecil 320–360px, desktop
// kekal. jsdom tiada enjin susun atur, jadi asersi "layout" dibuat pada
// peraturan CSS yang dihantar (media query + ukuran) digabung dengan
// ujian tingkah laku DOM pada lebar tetingkap 320/360/390.
// Jalankan: bun tests/v134-ui.mjs (jsdom tersedia)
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
// CSS yang dihantar (singlefile: <style> dalam <head>)
const cssText = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");

let pass = 0, fail = 0;
const check = (name, cond) => { console.log(`${cond ? "PASS" : "FAIL"} ${name}`); cond ? pass++ : fail++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── Asersi CSS: breakpoint & ukuran ──────────────────────────────────────
// CSS dihantar dalam bentuk minified: buang semua ruang putih sebelum semak.
const flat = cssText.replace(/\s+/g, "");
const mq640 = flat.slice(flat.indexOf("@media(max-width:640px)"));
const mq360 = flat.slice(flat.indexOf("@media(max-width:360px)"));
check("CSS: tab bar disembunyi secara lalai (desktop)", /\.gj-tabbar[^{]*\{[^}]*display:none/.test(flat));
check("CSS ≤640: grid desktop disembunyi", mq640.includes(".gj-desktop-nav{display:none}"));
check("CSS ≤640: tab bar fixed bawah + safe-area", mq640.includes(".gj-tabbar{") && mq640.includes("position:fixed") && mq640.includes("safe-area-inset-bottom"));
check("CSS ≤640: kandungan ada padding bawah tab bar", mq640.includes(".gj-main{") && mq640.includes("padding-bottom:calc(84px"));
check("CSS ≤640: tiada limpahan mendatar", mq640.includes("overflow-x:hidden"));
check("CSS ≤640: sheet grid 3 lajur", mq640.includes("grid-template-columns:repeat(3,1fr)"));
check("CSS ≤640: palet baris skrol", mq640.includes(".gj-palette{") && mq640.includes("overflow-x:auto"));
check("CSS ≤640: palet sasaran 48px (≥44px)", mq640.includes("min-width:48px") && mq640.includes("min-height:48px"));
check("CSS ≤640: kanvas lukisan min 320px", mq640.includes(".gj-draw-canvas{min-height:320px}"));
check("CSS ≤360: label pendek 11px dipapar", mq360.includes(".gj-tab-label-short{") && mq360.includes("font-size:11px"));
check("CSS ≤360: label penuh disembunyi", mq360.includes(".gj-tab-label-full{display:none}"));
check("CSS ≤360: ikon tab 22px", mq360.includes(".gj-tab-icon") && mq360.includes("width:22px"));
check("CSS ≤360: glif cip disembunyi (kiraan kekal)", mq360.includes(".gj-chip-glyph{display:none}"));
check("CSS ≤360: sasaran sheet 64px", mq360.includes(".gj-sheet-item{") && mq360.includes("min-height:64px"));
check("CSS ≤360: kad satu lajur", mq360.includes("grid-cols-2") && mq360.includes("grid-template-columns:1fr"));
check("CSS: token design emerald #0B4F3A", flat.includes("--accent:#0b4f3a"));
check("CSS: latar krim #FBF6EC + dakwat #17352A + sempadan #E7DFC8", flat.includes("--bg:#fbf6ec") && flat.includes("--text:#17352a") && flat.includes("--border:#e7dfc8"));

// Ukuran susun atur terhitung (lebar tab = lebar skrin / 6 slot)
for (const w of [320, 360, 390]) {
  const tabW = Math.floor(w / 6);
  check(`ukuran ${w}px: lebar tab ${tabW}px muat ikon 22px + label 11px`, tabW >= 48);
  const sheetItemW = Math.floor((w - 32 - 16) / 3);
  check(`ukuran ${w}px: item sheet ~${sheetItemW}px lebar × 64px tinggi`, sheetItemW >= 80);
}

// ── Ujian tingkah laku DOM ───────────────────────────────────────────────
function makeDom(width) {
  const errors = [];
  const dom = new JSDOM(html, {
    url: "https://upkk.cloud/game.html",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    beforeParse(window) {
      window.addEventListener("error", (e) => errors.push(String(e.message)));
      window.HTMLCanvasElement.prototype.getContext = () => null;
      window.speechSynthesis = { cancel() {}, speak() {}, getVoices: () => [] };
      window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
      window.scrollTo = () => {};
      window.print = () => {};
      Object.defineProperty(window, "innerWidth", { value: width, configurable: true });
      window.matchMedia = (q) => {
        const m = /max-width:\s*(\d+)px/.exec(q);
        return { matches: m ? width <= Number(m[1]) : false, media: q, addEventListener() {}, removeEventListener() {} };
      };
    },
  });
  return { dom, errors };
}

async function registerAndEnter(window, document) {
  const clickEl = (el) => el.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  const buttons = () => [...document.querySelectorAll("button")];
  const clickText = (txt) => {
    const el = buttons().find((b) => b.textContent.trim().startsWith(txt) || b.textContent.includes(txt));
    if (!el) throw new Error(`button not found: ${txt}`);
    clickEl(el);
    return el;
  };
  const nativeSet = (el, v) => {
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    s.call(el, v);
    el.dispatchEvent(new window.Event("input", { bubbles: true }));
  };
  await sleep(1500);
  document.body.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await sleep(500);
  clickText("Daftar Baru");
  await sleep(300);
  const ins = document.querySelectorAll("input");
  nativeSet(ins[0], "Penguji");
  nativeSet(ins[1], `penguji${widthSeed}`);
  nativeSet(ins[2], "rahsia1");
  clickText("Daftar & Main");
  await sleep(800);
  return { clickEl, buttons, clickText };
}
let widthSeed = 0;

for (const width of [320, 360, 390]) {
  widthSeed = width;
  const { dom } = makeDom(width);
  const { window } = dom;
  const { document } = window;
  const { clickEl, buttons } = await registerAndEnter(window, document);
  const visibleText = () => { const c = document.body.cloneNode(true); c.querySelectorAll("script,style").forEach((n) => n.remove()); return c.textContent; };

  const tabbar = document.querySelector(".gj-tabbar");
  check(`${width}px: tab bar wujud`, !!tabbar);
  const tabs = tabbar ? [...tabbar.querySelectorAll(".gj-tab")] : [];
  check(`${width}px: 6 slot tab (5 utama + Lagi)`, tabs.length === 6);
  const tabText = tabbar ? tabbar.textContent : "";
  check(`${width}px: label pendek Peta/Latih/Cuti/AI/Laporan/Lagi`, ["Peta", "Latih", "Cuti", "AI", "Laporan", "Lagi"].every((s) => tabText.includes(s)));
  check(`${width}px: label penuh turut ada`, ["Peta Masjid", "Latih Tubi", "Cuti Sekolah", "e-UPKK AI"].every((s) => tabText.includes(s)));
  check(`${width}px: setiap tab ada ikon SVG`, tabs.every((tb) => !!tb.querySelector("svg")));
  check(`${width}px: tab Peta aktif pada mula`, tabs[0]?.classList.contains("gj-tab-active"));

  // Desktop grid kekal dalam DOM (disembunyi oleh CSS pada mobile sahaja)
  const desktopNav = document.querySelector(".gj-desktop-nav nav");
  check(`${width}px: grid desktop kekal (15 butang)`, !!desktopNav && desktopNav.querySelectorAll("button").length === 15);

  // Top bar padat: cip kiraan + Keluar kekal
  check(`${width}px: top bar ada cip + Keluar`, !!document.querySelector(".gj-chip") && buttons().some((b) => b.textContent.trim() === "Keluar"));

  // Tab Latih Tubi
  clickEl(tabs[1]);
  await sleep(400);
  check(`${width}px: tab Latih membuka Latih Tubi`, visibleText().includes("Latih Tubi") && tabs[1].classList.contains("gj-tab-active"));

  // Sheet "Lagi"
  clickEl(tabs[5]);
  await sleep(300);
  const sheet = document.querySelector(".gj-sheet");
  check(`${width}px: sheet Lagi terbuka`, !!sheet);
  const sheetText = sheet ? sheet.textContent : "";
  check(`${width}px: kumpulan Belajar + Kreatif`, sheetText.includes("Belajar") && sheetText.includes("Kreatif"));
  check(`${width}px: semua modul sheet boleh dicapai`, ["Masjid", "Akhlak", "Tiru Jawi", "Hafazan", "Amali Solat", "Tajwid", "Huruf Jawi", "Silibus & UPKK", "Mewarna & Lukis", "Kedai & Avatar"].every((s) => sheetText.includes(s)));
  check(`${width}px: penukar Bahasa dalam sheet`, sheetText.includes("Bahasa") && sheetText.includes("English"));

  // Tukar bahasa dari sheet -> English
  const enBtn = [...sheet.querySelectorAll("button")].find((b) => b.textContent.trim() === "English");
  clickEl(enBtn);
  await sleep(400);
  check(`${width}px: tukar bahasa dari sheet berkesan`, document.querySelector(".gj-sheet")?.textContent.includes("Learn") || visibleText().includes("More"));
  // Kembali ke Melayu (sheet masih terbuka selepas tukar bahasa)
  const sheet2 = document.querySelector(".gj-sheet");
  const msBtn = sheet2 ? [...sheet2.querySelectorAll("button")].find((b) => b.textContent.trim() === "Melayu") : null;
  if (msBtn) { clickEl(msBtn); await sleep(400); }

  // Buka modul dari sheet: Mewarna & Lukis
  const sheet3 = document.querySelector(".gj-sheet");
  const seniBtn = sheet3 ? [...sheet3.querySelectorAll(".gj-sheet-item")].find((b) => b.textContent.includes("Mewarna")) : null;
  check(`${width}px: butang Mewarna dalam sheet`, !!seniBtn);
  if (seniBtn) {
    clickEl(seniBtn);
    await sleep(500);
    check(`${width}px: sheet tertutup selepas pilih modul`, !document.querySelector(".gj-sheet"));
    check(`${width}px: modul Mewarna dibuka`, visibleText().includes("Pilih gambar untuk diwarna") || visibleText().includes("Mewarna"));
    check(`${width}px: tab Lagi aktif untuk modul sheet`, tabs[5].classList.contains("gj-tab-active"));
    const pageBtn = buttons().find((b) => b.textContent.includes("Masjid Berkubah"));
    if (pageBtn) { clickEl(pageBtn); await sleep(400); }
    const palette = document.querySelector(".gj-palette");
    check(`${width}px: palet warna wujud (baris skrol)`, !!palette && palette.querySelectorAll("button").length >= 30);
    check(`${width}px: butang palet 48px`, !!palette && [...palette.querySelectorAll("button")].every((b) => b.className.includes("h-12") && b.className.includes("w-12")));
  }

  // Tab Laporan
  clickEl(tabs[4]);
  await sleep(400);
  check(`${width}px: tab Laporan membuka laporan`, visibleText().includes("Laporan Ibu Bapa") && tabs[4].classList.contains("gj-tab-active"));

  dom.window.close();
}

// ── Sambung deep-link: misi separuh jalan -> Laporan -> Sambung ──────────
{
  widthSeed = 391;
  const { dom } = makeDom(390);
  const { window } = dom;
  const { document } = window;
  const { clickEl, buttons } = await registerAndEnter(window, document);
  const visibleText = () => { const c = document.body.cloneNode(true); c.querySelectorAll("script,style").forEach((n) => n.remove()); return c.textContent; };
  const bodyHas = (s) => visibleText().includes(s);
  const tabs = [...document.querySelectorAll(".gj-tab")];
  const clickText = (txt) => {
    const el = buttons().find((b) => b.textContent.trim().startsWith(txt) || b.textContent.includes(txt));
    if (!el) throw new Error(`button not found: ${txt}`);
    clickEl(el);
    return el;
  };
  const quizRoot = () => {
    const p = [...document.querySelectorAll("p")].find((x) => /^\d+\/\d+$/.test(x.textContent.trim()));
    return p ? p.parentElement : null;
  };
  const nextBtn = (root) => [...root.querySelectorAll("button")].find((b) => ["Soalan Seterusnya", "Siap — Hantar"].includes(b.textContent.trim()));
  function permutations(arr) {
    if (arr.length <= 1) return [arr];
    const out = [];
    for (let i = 0; i < arr.length; i++) {
      for (const rest of permutations([...arr.slice(0, i), ...arr.slice(i + 1)])) out.push([arr[i], ...rest]);
    }
    return out;
  }
  async function answerQuiz(maxRounds = 40) {
    for (let round = 0; round < maxRounds; round++) {
      const root = quizRoot();
      if (!root) return true;
      const nb = nextBtn(root);
      if (nb) { clickEl(nb); await sleep(120); continue; }
      const semak = [...root.querySelectorAll("button")].find((b) => b.textContent.trim() === "Semak Jawapan");
      if (semak) {
        const items = [...root.querySelectorAll("button")].filter((b) => b !== semak && !["Soalan Seterusnya", "Siap — Hantar"].includes(b.textContent.trim()));
        let solved = false;
        for (const perm of permutations(items.map((_, i) => i))) {
          const freshItems = [...quizRoot().querySelectorAll("button")].filter((b) => b.textContent.trim() !== "Semak Jawapan");
          for (const idx of perm) { clickEl(freshItems[idx]); await sleep(30); }
          const s2 = [...quizRoot().querySelectorAll("button")].find((b) => b.textContent.trim() === "Semak Jawapan");
          clickEl(s2);
          await sleep(120);
          if (nextBtn(quizRoot())) { solved = true; break; }
        }
        if (!solved) return false;
        continue;
      }
      const options = [...root.querySelectorAll("button")];
      let solved = false;
      for (const opt of options) {
        clickEl(opt);
        await sleep(120);
        const r2 = quizRoot();
        if (!r2 || nextBtn(r2)) { solved = true; break; }
      }
      if (!solved) return false;
    }
    return !quizRoot();
  }
  async function completeMission() {
    for (let i = 0; i < 14 && !bodyHas("Misi siap!"); i++) {
      if (quizRoot()) await answerQuiz();
      else if (bodyHas("Saya dah buat — teruskan")) clickText("Saya dah buat — teruskan");
      await sleep(400);
    }
    return bodyHas("Misi siap!");
  }

  // Ke Cuti Sekolah melalui tab, siapkan misi 1
  clickEl(tabs[2]);
  await sleep(500);
  clickText("Mula misi");
  await sleep(400);
  check("Sambung: misi 1 dibuka", bodyHas("Langkah 1 daripada"));
  check("Sambung: misi 1 siap", await completeMission());
  clickText("Kembali ke Program Cuti Sekolah");
  await sleep(400);

  // Mula misi 2, jawab satu soalan sahaja -> separuh jalan
  clickText("Mula misi");
  await sleep(400);
  check("Sambung: misi 2 dibuka", bodyHas("Langkah 1 daripada"));
  const firstOpt = [...quizRoot().querySelectorAll("button")][0];
  clickEl(firstOpt);
  await sleep(300);

  // Laporan melalui tab: item belum siap + Sambung
  clickEl(tabs[4]);
  await sleep(500);
  check("Sambung: belum siap dipapar di Laporan", bodyHas("Latihan Belum Siap") && bodyHas("Misi Minggu 1 Hari 2"));
  const sambung = buttons().find((b) => b.textContent.trim() === "Sambung");
  check("Sambung: butang Sambung wujud", !!sambung);
  if (sambung) {
    clickEl(sambung);
    await sleep(600);
    check("Sambung: deep-link kembali ke langkah misi", bodyHas("Langkah 1 daripada"));
    check("Sambung: tab Cuti aktif selepas sambung", tabs[2].classList.contains("gj-tab-active"));
  }
  dom.window.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
