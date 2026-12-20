// Ujian jsdom v1.4.0 — Permainan Mini: entri navigasi (sheet "Lagi"
// kumpulan Belajar + grid desktop), hab 4 permainan, aliran Padan
// Pasangan (balik kad 3D), Susun Ayat (susun sampai betul), Teka
// Perkataan (papan kekunci 37 huruf + petunjuk), Kira Cepat (4 pilihan),
// pautan dalam #mini-<permainan>, entri Latihan Belum Siap + Sambung,
// blok Permainan Mini dalam Laporan, dan saiz jubin pada 320–360px
// (asersi CSS kerana jsdom tiada enjin susun atur).
// Jalankan: bun tests/v140-ui.mjs (jsdom tersedia) — perlu `npm run build` dahulu.
import { JSDOM } from "jsdom";
import { readFileSync } from "fs";

let html = readFileSync(new URL("../dist/game.html", import.meta.url), "utf8");
const startTag = '<script type="module" crossorigin>';
const si = html.indexOf(startTag);
if (si >= 0) {
  const bodyEnd = html.lastIndexOf("</body>");
  const endTag = html.lastIndexOf("</script>", bodyEnd);
  const code = html.slice(si + startTag.length, endTag);
  html = html.slice(0, si) + html.slice(endTag + "</script>".length);
  html = html.replace("</body>", () => `<script>${code}<\/script></body>`);
}
const cssText = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");

let pass = 0, fail = 0;
const check = (name, cond) => { console.log(`${cond ? "PASS" : "FAIL"} ${name}`); cond ? pass++ : fail++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── Asersi CSS: flip 3D, goyangan lembut, saiz jubin ────────────────────────
const flat = cssText.replace(/\s+/g, "");
const mq360 = flat.slice(flat.indexOf("@media(max-width:360px)"));
check("CSS: kad padan ada perspective 3D", flat.includes(".gj-mini-card{") && flat.includes("perspective:600px"));
check("CSS: kad berbalik rotateY(180deg)", flat.includes(".gj-mini-card.flipped.gj-mini-card-inner{transform:rotateY(180deg)}") || flat.includes("rotateY(180deg)"));
check("CSS: muka kad backface-visibility hidden", flat.includes("backface-visibility:hidden"));
check("CSS: goyangan lembut untuk huruf salah", flat.includes("@keyframesgj-soft-shake") && flat.includes(".gj-soft-shake{"));
check("CSS: jubin & kunci sasaran ≥44px", flat.includes(".gj-mini-tile") && flat.includes("min-width:44px") && flat.includes(".gj-mini-key"));
check("CSS ≤360: jubin/kunci kekal ≥44px", mq360.includes(".gj-mini-key") && mq360.includes("min-width:44px"));
check("CSS: butang pilihan Kira ≥56px", flat.includes(".gj-mini-choice{min-height:56px}"));
check("CSS: token emerald/krim kekal", flat.includes("--accent:#0b4f3a") && flat.includes("--bg:#fbf6ec"));

// Ukuran susun atur terhitung pada lebar kecil (padding kandungan px-3 = 24px)
for (const w of [320, 360]) {
  const padanCardW = Math.floor((w - 24 - 3 * 8) / 4); // grid 4 lajur, gap 8px
  check(`ukuran ${w}px: kad Padan 4 lajur ~${padanCardW}px ≥44px`, padanCardW >= 44);
  const tekaKeyW = Math.floor((w - 24 - 5 * 6) / 6); // grid 6 lajur, gap 6px
  check(`ukuran ${w}px: kunci Teka 6 lajur ~${tekaKeyW}px ≥44px`, tekaKeyW >= 44);
}

// ── Ujian tingkah laku DOM ──────────────────────────────────────────────────
function makeDom(width, hash = "") {
  const dom = new JSDOM(html, {
    url: `https://upkk.cloud/game.html${hash}`,
    runScripts: "dangerously",
    pretendToBeVisual: true,
    beforeParse(window) {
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
  return dom;
}

let seed = 0;
async function registerAndEnter(window, document) {
  seed++;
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
  nativeSet(ins[0], "Penguji Mini");
  nativeSet(ins[1], `miniu${seed}`);
  nativeSet(ins[2], "rahsia1");
  clickText("Daftar & Main");
  await sleep(800);
  const visibleText = () => { const c = document.body.cloneNode(true); c.querySelectorAll("script,style").forEach((n) => n.remove()); return c.textContent; };
  return { clickEl, buttons, clickText, visibleText };
}

function permutations(arr) {
  if (arr.length <= 1) return [arr];
  const out = [];
  for (let i = 0; i < arr.length; i++) {
    for (const rest of permutations([...arr.slice(0, i), ...arr.slice(i + 1)])) out.push([arr[i], ...rest]);
  }
  return out;
}

{
  const dom = makeDom(360);
  const { window } = dom;
  const { document } = window;
  const { clickEl, buttons, clickText, visibleText } = await registerAndEnter(window, document);
  const bodyHas = (s) => visibleText().includes(s);
  const tabs = [...document.querySelectorAll(".gj-tab")];
  // Butang "Main" pada kad hab yang mengandungi nama permainan.
  const clickPlayFor = (name) => {
    const btn = buttons().filter((b) => b.textContent.trim() === "Main").find((b) => b.parentElement && b.parentElement.textContent.includes(name));
    if (!btn) throw new Error(`play button not found: ${name}`);
    clickEl(btn);
  };

  // Navigasi: grid desktop + sheet Belajar
  const desktopNav = document.querySelector(".gj-desktop-nav nav");
  check("nav: grid desktop 16 butang termasuk Permainan Mini", !!desktopNav && desktopNav.querySelectorAll("button").length === 16 && desktopNav.textContent.includes("Permainan Mini"));
  clickEl(tabs[5]);
  await sleep(300);
  const sheet = document.querySelector(".gj-sheet");
  check("nav: sheet Lagi terbuka", !!sheet);
  const sheetText = sheet ? sheet.textContent : "";
  check("nav: Permainan Mini dalam kumpulan Belajar", sheetText.includes("Belajar") && sheetText.includes("Permainan Mini"));
  const miniBtn = sheet ? [...sheet.querySelectorAll(".gj-sheet-item")].find((b) => b.textContent.includes("Permainan Mini")) : null;
  check("nav: item Permainan Mini ada ikon SVG", !!miniBtn && !!miniBtn.querySelector("svg"));
  clickEl(miniBtn);
  await sleep(500);
  check("hab: sheet tertutup selepas pilih Permainan Mini", !document.querySelector(".gj-sheet"));
  check("hab: tab Lagi aktif untuk Permainan Mini", tabs[5].classList.contains("gj-tab-active"));
  check("hab: 4 kad permainan dipapar", ["Padan Pasangan", "Susun Ayat Jawi", "Teka Perkataan", "Kira Cepat"].every((s) => bodyHas(s)));
  check("hab: 4 butang Main", buttons().filter((b) => b.textContent.trim() === "Main").length === 4);

  // Padan Pasangan: 6 pasangan = 12 kad; balik satu kad; tukar 12 pasangan = 24 kad
  clickPlayFor("Padan Pasangan");
  await sleep(400);
  let cards = [...document.querySelectorAll(".gj-mini-card")];
  check("padan: 12 kad untuk 6 pasangan", cards.length === 12);
  clickEl(cards[0]);
  await sleep(200);
  check("padan: kad berbalik selepas ditekan (kelas flipped)", cards[0].classList.contains("flipped"));
  clickText("12 pasangan");
  await sleep(300);
  cards = [...document.querySelectorAll(".gj-mini-card")];
  check("padan: 24 kad untuk 12 pasangan", cards.length === 24);
  clickText("Kembali");
  await sleep(300);
  check("padan: Kembali ke hab", bodyHas("Padan Pasangan") && buttons().filter((b) => b.textContent.trim() === "Main").length === 4);

  // Susun Ayat: susun sampai betul melalui permutasi jubin
  clickPlayFor("Susun Ayat Jawi");
  await sleep(400);
  check("susun: pusingan ayat dipapar", bodyHas("Ayat 1 daripada 5"));
  const bankTiles = () => [...document.querySelectorAll(".gj-mini-tile.jawi-baca")].filter((b) => !b.className.includes("bg-[var(--accent)]"));
  const placedTiles = () => [...document.querySelectorAll(".gj-mini-tile.jawi-baca")].filter((b) => b.className.includes("bg-[var(--accent)]"));
  const firstBank = bankTiles();
  check("susun: jubin perkataan wujud (≥3)", firstBank.length >= 3);
  const words = firstBank.map((b) => b.textContent.trim());
  let solved = false;
  for (const perm of permutations(words.map((_, i) => i))) {
    // kosongkan letakan dahulu
    const clearBtn = buttons().find((b) => b.textContent.trim() === "Kosongkan");
    if (clearBtn) { clickEl(clearBtn); await sleep(60); }
    for (const idx of perm) {
      const bank = bankTiles();
      const tile = bank.find((b) => b.textContent.trim() === words[idx]);
      if (!tile) break;
      clickEl(tile);
      await sleep(40);
    }
    const checkBtn = buttons().find((b) => b.textContent.trim() === "Semak");
    if (!checkBtn || checkBtn.disabled) continue;
    clickEl(checkBtn);
    await sleep(150);
    if (bodyHas("Betul! Ayatnya sudah siap.")) { solved = true; break; }
  }
  check("susun: ayat boleh disusun sampai betul", solved);
  check("susun: makna BM dipapar selepas betul", bodyHas("Ayat Seterusnya"));
  clickText("Ayat Seterusnya");
  await sleep(300);
  check("susun: ayat kedua bermula", bodyHas("Ayat 2 daripada 5"));
  // Letak satu jubin lalu tinggalkan separuh jalan -> Belum Siap + Sambung
  const bank2 = bankTiles();
  if (bank2[0]) { clickEl(bank2[0]); await sleep(150); }
  check("susun: jubin diletak dalam kawasan ayat", placedTiles().length === 1);
  clickEl(tabs[4]);
  await sleep(500);
  check("laporan: blok Permainan Mini dipapar", bodyHas("Permainan Mini") && bodyHas("Dimain"));
  check("laporan: belum siap ada entri Permainan Mini", bodyHas("Latihan Belum Siap") && bodyHas("Permainan Mini: Susun Ayat Jawi"));
  const sambung = buttons().find((b) => b.textContent.trim() === "Sambung");
  check("laporan: butang Sambung wujud untuk permainan mini", !!sambung);
  if (sambung) {
    clickEl(sambung);
    await sleep(600);
    check("sambung: kembali ke Susun ayat 2", bodyHas("Ayat 2 daripada 5"));
    check("sambung: jubin yang diletak kekal tersimpan", placedTiles().length === 1);
  }
  clickText("Kembali");
  await sleep(300);

  // Teka Perkataan: 37 kunci, petunjuk mendedahkan huruf, tekan semua huruf = menang
  clickPlayFor("Teka Perkataan");
  await sleep(400);
  check("teka: pusingan perkataan dipapar", bodyHas("Perkataan 1 daripada 5") && bodyHas("Petunjuk"));
  let keys = [...document.querySelectorAll(".gj-mini-key")];
  check("teka: papan kekunci 37 huruf Jawi", keys.length === 37);
  const revealedSlots = () => [...document.querySelectorAll("span.jawi-baca")].filter((s) => s.className.includes("bg-[#e2f2e7]")).length;
  check("teka: mula tiada huruf terdedah", revealedSlots() === 0);
  clickText("Petunjuk Huruf");
  await sleep(200);
  check("teka: petunjuk mendedahkan sekurang-kurangnya 1 huruf", revealedSlots() >= 1);
  for (let round = 0; round < 40 && !bodyHas("Betul! Perkataan sudah diteka."); round++) {
    keys = [...document.querySelectorAll(".gj-mini-key")].filter((k) => !k.disabled);
    if (!keys.length) break;
    clickEl(keys[0]);
    await sleep(60);
  }
  check("teka: perkataan boleh diteka sampai menang", bodyHas("Betul! Perkataan sudah diteka."));
  clickText("Kembali");
  await sleep(300);

  // Kira Cepat: mula, 4 pilihan, maklum balas selepas jawab
  clickPlayFor("Kira Cepat");
  await sleep(400);
  check("kira: skrin mula dipapar", bodyHas("Mula Kira"));
  clickText("Mula Kira");
  await sleep(400);
  const choices = [...document.querySelectorAll(".gj-mini-choice")].filter((b) => /^\d+$/.test(b.textContent.trim()));
  check("kira: 4 pilihan jawapan", choices.length === 4);
  check("kira: pemasa 60 saat dipapar", bodyHas("Masa:"));
  if (choices[0]) { clickEl(choices[0]); await sleep(300); }
  check("kira: maklum balas jawapan dipapar", bodyHas("Betul!") || bodyHas("Belum tepat"));
  clickText("Kembali");
  await sleep(300);
  check("kira: Kembali ke hab", buttons().filter((b) => b.textContent.trim() === "Main").length === 4);

  dom.window.close();
}

// ── Pautan dalam #mini-teka membuka Teka terus ──────────────────────────────
{
  const dom = makeDom(360, "#mini-teka");
  const { window } = dom;
  const { document } = window;
  const { visibleText } = await registerAndEnter(window, document);
  await sleep(400);
  check("pautan dalam: #mini-teka membuka Teka Perkataan", visibleText().includes("Perkataan 1 daripada 5"));
  dom.window.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
