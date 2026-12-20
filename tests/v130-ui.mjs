// Ujian runtime jsdom Game Jawi v1.3.0 — Program Cuti Sekolah,
// Mewarna & Lukis, e-UPKK AI, penapis perkataan, kunci simulasi, sijil.
// Jalankan dari folder yang ada jsdom: node test-v130.mjs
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

function makeDom(seedStorage = {}) {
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
      window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
      for (const [k, v] of Object.entries(seedStorage)) window.localStorage.setItem(k, v);
    },
  });
  return { dom, errors };
}

let pass = 0, fail = 0;
const check = (name, cond) => { console.log(`${cond ? "PASS" : "FAIL"} ${name}`); cond ? pass++ : fail++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const { dom } = makeDom();
const { window } = dom;
const { document } = window;
const clickEl = (el) => el.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
const buttons = () => [...document.querySelectorAll("button")];
const clickText = (txt) => {
  const el = buttons().find((b) => b.textContent.trim().startsWith(txt) || b.textContent.includes(txt));
  if (!el) throw new Error(`button not found: ${txt} | ${buttons().map((b) => b.textContent.trim()).join(" | ")}`);
  clickEl(el);
  return el;
};
const visibleText = (doc = document) => { const c = doc.body.cloneNode(true); c.querySelectorAll("script,style").forEach((n) => n.remove()); return c.textContent; };
const bodyHas = (txt) => visibleText().includes(txt);
const nativeSet = (el, v) => {
  const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  s.call(el, v);
  el.dispatchEvent(new window.Event("input", { bubbles: true }));
};

function quizRoot() {
  const p = [...document.querySelectorAll("p")].find((x) => /^\d+\/\d+$/.test(x.textContent.trim()));
  return p ? p.parentElement : null;
}
function nextBtn(root) {
  return [...root.querySelectorAll("button")].find((b) => ["Soalan Seterusnya", "Siap — Hantar"].includes(b.textContent.trim()));
}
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

await sleep(1500);
document.body.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await sleep(500);

// Penapis nama anak: nama tidak baik ditolak
clickText("Daftar Baru");
await sleep(300);
let ins = document.querySelectorAll("input");
nativeSet(ins[0], "Bodoh");
nativeSet(ins[1], "penguji130");
nativeSet(ins[2], "rahsia1");
clickText("Daftar & Main");
await sleep(400);
check("nama anak ditapis (mesej lembut)", bodyHas("Jom guna nama yang baik"));

// Daftar dengan nama baik
ins = document.querySelectorAll("input");
nativeSet(ins[0], "Penguji");
clickText("Daftar & Main");
await sleep(800);
check("daftar berjaya, laman utama", bodyHas("Misi hari ini"));
check("sepanduk cuti sekolah", bodyHas("Program Cuti Sekolah — 4 minggu berpandu UPKK"));

// Misi harian pertama
const mulaBtn = buttons().find((b) => b.textContent.trim() === "Mula");
clickEl(mulaBtn);
await sleep(300);
check("kuiz misi harian dibuka", !!quizRoot());
check("misi harian siap dijawab", await answerQuiz());
await sleep(300);
check("misi harian direkod 1/3", bodyHas("1/3 siap hari ini"));

// Hab Cuti Sekolah + misi w1d1 penuh
clickText("Cuti Sekolah");
await sleep(400);
check("hab cuti: 4 minggu", bodyHas("Minggu 1") && bodyHas("Minggu 4") && bodyHas("Asas & Hafazan"));
check("sijil berkunci sebelum siap", bodyHas("Siapkan semua 20 misi"));
clickText("Mula misi");
await sleep(300);
check("pelari misi dibuka", bodyHas("Langkah 1 daripada 3"));
check("langkah 1-2 kuiz siap", await answerQuiz());
await sleep(300);
check("langkah tiru (goto) muncul", bodyHas("Saya dah buat — teruskan"));
clickText("Saya dah buat — teruskan");
await sleep(400);
check("misi siap + bintang", bodyHas("Misi siap!"));
const accounts1 = JSON.parse(window.localStorage.getItem("game-jawi-accounts-v1"));
const prog1 = accounts1["penguji130"].progress;
check("kemajuan misi tersimpan", !!prog1.cuti.doneMissions.w1d1 && prog1.cuti.doneMissions.w1d1.stars >= 1);

// Latihan Belum Siap: misi separuh jalan → Laporan → Sambung → siap → keluar senarai
clickText("Kembali ke Program Cuti Sekolah");
await sleep(400);
clickText("Mula misi");
await sleep(400);
check("misi kedua dibuka", bodyHas("Langkah 1 daripada"));
// Jawab satu soalan sahaja — misi kekal separuh jalan
const firstOpt = [...quizRoot().querySelectorAll("button")][0];
clickEl(firstOpt);
await sleep(300);
clickText("Laporan");
await sleep(500);
check("belum siap: misi separuh jalan dipapar", bodyHas("Latihan Belum Siap") && bodyHas("Misi Minggu 1 Hari 2"));
check("belum siap: peratus dan tarikh", bodyHas("% siap") && bodyHas("Aktif terakhir"));
const sambungMisi = buttons().find((b) => b.textContent.trim() === "Sambung");
clickEl(sambungMisi);
await sleep(500);
check("sambung kembali ke langkah misi seterusnya", bodyHas("Langkah 1 daripada"));
for (let i = 0; i < 8 && !bodyHas("Misi siap!"); i++) {
  if (quizRoot()) await answerQuiz();
  else if (bodyHas("Saya dah buat — teruskan")) clickText("Saya dah buat — teruskan");
  await sleep(400);
}
check("misi kedua siap selepas sambung", bodyHas("Misi siap!"));
clickText("Laporan");
await sleep(500);
check("misi siap keluar daripada belum siap", !bodyHas("Misi Minggu 1 Hari 2"));

// Mewarna: isi, undur, simpan, galeri
clickText("Mewarna & Lukis");
await sleep(400);
check("12 halaman mewarna", buttons().filter((b) => b.querySelector("svg")).length >= 12);
clickText("Masjid Berkubah");
await sleep(300);
const editorSvg = () => [...document.querySelectorAll("svg")].find((s) => s.getAttribute("viewBox") === "0 0 400 300");
const kubahPath = () => editorSvg().querySelectorAll("path")[1];
clickEl(kubahPath());
await sleep(200);
check("sentuh kawasan mengisi warna", kubahPath().getAttribute("fill") !== "#ffffff");
clickText("Undur");
await sleep(200);
check("undur memulihkan warna asal", kubahPath().getAttribute("fill") === "#ffffff");
// Palet bernama: pilih Hijau zamrud → nama warna ditunjuk
const zamrudBtn = buttons().find((b) => b.getAttribute("aria-label") === "Hijau zamrud");
clickEl(zamrudBtn);
await sleep(200);
check("nama warna ditunjuk semasa pilih", bodyHas("Warna dipilih: Hijau zamrud"));
check("palet 24+ warna", buttons().filter((b) => b.getAttribute("aria-label") && b.style.backgroundColor).length >= 24);
// Warna Ajaib: semua kawasan terisi + pujian
clickText("Warna Ajaib");
await sleep(300);
const allFilled = [...editorSvg().querySelectorAll(":scope > path")].every((p) => p.getAttribute("fill") !== "#ffffff");
check("Warna Ajaib mengisi semua kawasan", allFilled);
check("kubah emas berkilau (corak kilau)", ([...editorSvg().querySelectorAll(":scope > path")][2].getAttribute("fill") || "").includes("pat-sparkle"));
check("pujian Cantiknya muncul", bodyHas("Cantiknya!"));
clickEl(kubahPath());
await sleep(200);
clickText("Simpan dalam Hasil Saya");
await sleep(2800);
await sleep(1000);
check("hasil disimpan", bodyHas("Disimpan dalam Hasil Saya"));
clickText("Hasil Saya");
await sleep(300);
check("galeri memaparkan hasil", document.querySelectorAll("img").length >= 1 && bodyHas("1 hasil tersimpan"));

// Lukis Bebas mini ibis Paint: berus, lapisan, simetri, undur/buat semula, simpan
clickText("Lukis Bebas");
await sleep(400);
check("alat lukis lengkap", bodyHas("Pen") && bodyHas("Penanda") && bodyHas("Warna Air") && bodyHas("Krayon") && bodyHas("Sembur") && bodyHas("Baldi Isi") && bodyHas("Penitis Warna"));
const crayonBtn = buttons().find((b) => b.textContent.includes("Krayon"));
clickEl(crayonBtn);
await sleep(200);
check("tukar berus krayon", crayonBtn.getAttribute("aria-pressed") === "true");
const symBtn = buttons().find((b) => b.textContent.includes("Cermin kiri-kanan"));
clickEl(symBtn);
await sleep(200);
check("simetri dihidupkan", symBtn.getAttribute("aria-pressed") === "true");
check("panel lapisan 3 lapisan", bodyHas("Lapisan") && bodyHas("Latar") && bodyHas("Lukisan") && bodyHas("Cap"));
const hideBtn = buttons().find((b) => b.textContent.trim() === "Sembunyi");
clickEl(hideBtn);
await sleep(200);
check("lapisan boleh disembunyikan", buttons().some((b) => b.textContent.trim() === "Papar"));
const redoBtn = buttons().find((b) => b.textContent.includes("Buat semula"));
check("buat semula lumpuh pada awal", redoBtn.disabled === true);
clickText("Simpan dalam Hasil Saya");
await sleep(600);
check("lukisan disimpan (lapisan digabung)", bodyHas("Disimpan dalam Hasil Saya"));
clickText("Hasil Saya");
await sleep(300);
check("galeri kini 2 hasil", bodyHas("2 hasil tersimpan"));

// e-UPKK AI: logo kosong, cip, jawapan luar talian, penapis
clickText("e-UPKK AI");
await sleep(400);
check("logo e-UPKK AI pada keadaan kosong", [...document.querySelectorAll("img")].some((i) => i.alt === "UPKK AI"));
check("mod luar talian ditunjuk", bodyHas("Mod luar talian"));
clickText("Terangkan hukum nun sakinah");
await sleep(1600);
check("cip menghantar dan jawapan luar talian tiba", bodyHas("Izhar") && bodyHas("Ikhfa"));
const chatInput = [...document.querySelectorAll("input")].find((i) => i.placeholder.includes("Tulis soalan"));
nativeSet(chatInput, "bodoh");
clickText("Hantar");
await sleep(400);
check("input tersekat: mesej lembut", bodyHas("Jom guna perkataan yang baik"));
check("input tersekat tidak dihantar sebagai gelembung pengguna", !bodyHas("bodoh"));

// Kunci simulasi
clickText("Latih Tubi");
await sleep(400);
const simBtn = buttons().find((b) => b.className.includes("gold") && b.textContent.includes("Sirah"));
clickEl(simBtn);
await sleep(500);
clickText("e-UPKK AI");
await sleep(400);
check("kunci simulasi: AI berehat", bodyHas("Simulasi sedang berjalan — AI berehat dahulu"));
const lockedInput = [...document.querySelectorAll("input")].find((i) => i.placeholder.includes("Tulis soalan"));
check("kunci simulasi: input dilumpuhkan", lockedInput.disabled === true);

// Belum siap: simulasi belum dihantar → Sambung menyambung kertas sama
clickText("Laporan");
await sleep(500);
check("belum siap: simulasi dipapar", bodyHas("Simulasi Sirah"));
const sambungSim = buttons().find((b) => b.textContent.trim() === "Sambung" && b.closest("div")?.textContent.includes("Simulasi"));
clickEl(sambungSim ?? buttons().find((b) => b.textContent.trim() === "Sambung"));
await sleep(600);
check("sambung simulasi membuka kertas semula", bodyHas("Bahagian A") || bodyHas("Soalan")); 

// Sijil: benih semua misi siap, muat semula
const accounts2 = JSON.parse(window.localStorage.getItem("game-jawi-accounts-v1"));
const missionIds = ["w1d1","w1d2","w1d3","w1d4","w1d5","w2d1","w2d2","w2d3","w2d4","w2d5","w3d1","w3d2","w3d3","w3d4","w3d5","w4d1","w4d2","w4d3","w4d4","w4d5"];
for (const id of missionIds) accounts2["penguji130"].progress.cuti.doneMissions[id] = { date: "2026-12-21", stars: 3, correct: 8, total: 8 };
accounts2["penguji130"].progress.cuti.certDate = "2026-12-21";
accounts2["penguji130"].progress.hafazan.surah["al-fil"] = { status: "sedang", repeats: 1, best: 0, lastAyat: 3 };
accounts2["penguji130"].progress.seni.colourDrafts = { fanous: { fills: { api: "#ffd60a", penutup: "#d4af37" }, date: "2026-12-21" } };
const seed = {
  "game-jawi-accounts-v1": JSON.stringify(accounts2),
  "game-jawi-token": window.localStorage.getItem("game-jawi-token"),
};
const sessionsRaw = window.localStorage.getItem("game-jawi-sessions-v1");
if (sessionsRaw) seed["game-jawi-sessions-v1"] = sessionsRaw;
const { dom: dom2 } = makeDom(seed);
const doc2 = dom2.window.document;
await sleep(2000);
doc2.body.dispatchEvent(new dom2.window.MouseEvent("click", { bubbles: true }));
await sleep(600);
const cutiBtn2 = [...doc2.querySelectorAll("button")].find((b) => b.textContent.trim() === "Cuti Sekolah");
cutiBtn2.dispatchEvent(new dom2.window.MouseEvent("click", { bubbles: true }));
await sleep(500);
check("sijil dibuka selepas 20 misi", visibleText(doc2).includes("Lihat sijil saya"));
const certBtn = [...doc2.querySelectorAll("button")].find((b) => b.textContent.trim() === "Lihat sijil saya");
certBtn.dispatchEvent(new dom2.window.MouseEvent("click", { bubbles: true }));
await sleep(400);
check("sijil memaparkan nama dan bintang", visibleText(doc2).includes("Sijil Cuti Sekolah") && visibleText(doc2).includes("Penguji") && visibleText(doc2).includes("Bintang misi terkumpul: 60"));

// Laporan: bahagian cuti + seni + sembang
const lapBtn = [...doc2.querySelectorAll("button")].find((b) => b.textContent.trim() === "Laporan");
lapBtn.dispatchEvent(new dom2.window.MouseEvent("click", { bubbles: true }));
await sleep(600);
check("laporan: kemajuan cuti mingguan", visibleText(doc2).includes("20 daripada 20 misi siap"));
check("laporan: hasil seni", visibleText(doc2).includes("1 karya tersimpan"));
check("laporan: topik sembang AI", visibleText(doc2).includes("Tajwid: Nun Sakinah"));
check("laporan belum siap: hafazan Al-Fil ayat 3/5", visibleText(doc2).includes("Hafazan Al-Fil (ayat 3/5)"));
check("laporan belum siap: mewarna separuh siap", visibleText(doc2).includes("Mewarna: Tanglung Ramadan"));

console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
