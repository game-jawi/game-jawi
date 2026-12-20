// Ujian jsdom v1.3.6 — halaman "30 Sekolah Agama Popular" + Direktori Sekolah Agama.
// Jalankan: bun tests/v136-ui.mjs (selepas build; jsdom tersedia)
import { JSDOM } from "jsdom";
import { readFileSync } from "fs";

const page = readFileSync("/home/hatch/workspace/github-islamik/game-jawi/dist/sekolah-agama-popular.html", "utf8");
const data = JSON.parse(readFileSync("/home/hatch/workspace/github-islamik/game-jawi/dist/sekolah-data.json", "utf8"));
const landing = readFileSync("/home/hatch/workspace/github-islamik/game-jawi/dist/index.html", "utf8");

let pass = 0, fail = 0;
const check = (name, cond) => { console.log(`${cond ? "PASS" : "FAIL"} ${name}`); cond ? pass++ : fail++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function makePage(url = "https://upkk.cloud/sekolah-agama-popular.html") {
  const errors = [];
  const dom = new JSDOM(page, {
    url,
    runScripts: "dangerously",
    pretendToBeVisual: true,
    beforeParse(window) {
      window.addEventListener("error", (e) => errors.push(String(e.message)));
      window.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(data) });
      window.IntersectionObserver = class {
        constructor(cb) { this.cb = cb; }
        observe(el) { this.cb([{ isIntersecting: true, target: el }]); }
        unobserve() {}
        disconnect() {}
      };
      window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    },
  });
  return { dom, errors };
}

// --- Kes 1: paparan popular ---
{
  const { dom, errors } = makePage();
  const { document } = dom.window;
  await sleep(400);
  check("tiada ralat JS", errors.length === 0);
  const cards = document.querySelectorAll("#popularGroups .card");
  check("30 kad sekolah popular", cards.length === 30);
  check("penafian populariti dipapar", document.body.textContent.includes("Senarai populariti — bukan ranking prestasi rasmi"));
  const groupHeads = [...document.querySelectorAll("#popularGroups h3")].map((h) => h.textContent);
  check("4 kumpulan kategori", groupHeads.length === 4);
  check("kumpulan SMKA 11", groupHeads.some((t) => t.includes("SMKA") && t.includes("(11)")));
  check("kumpulan Imtiaz & SBP 7", groupHeads.some((t) => t.includes("Imtiaz") && t.includes("(7)")));
  check("kumpulan Maahad & SABK 5", groupHeads.some((t) => t.includes("Maahad") && t.includes("(5)")));
  check("kumpulan SRA/SAR/KAFA 7", groupHeads.some((t) => t.includes("SRA") && t.includes("(7)")));
  const srcLinks = document.querySelectorAll("#popularGroups .card .src a");
  check("setiap kad ada pautan sumber", srcLinks.length === 30);
  check("semua pautan sumber https", [...srcLinks].every((a) => a.href.startsWith("https://")));
  check("Imtiaz Besut dalam senarai", document.body.textContent.includes("Imtiaz Yayasan Terengganu — Besut") || document.body.textContent.includes("Besut"));
  check("stat direktori 8,937", document.getElementById("statDir").textContent.replace(/[^\d]/g, "") === "8937");
  dom.window.close();
}

// --- Kes 2: paparan ikut negeri ---
{
  const { dom } = makePage();
  const { document } = dom.window;
  await sleep(300);
  document.querySelector('[data-view="state"]').click();
  check("paparan negeri dibuka", document.getElementById("view-state").hidden === false);
  const chips = document.querySelectorAll("#stateChips .chip");
  check("cip negeri: Semua + 16", chips.length === 17);
  const heads = [...document.querySelectorAll("#stateSections h3")].map((h) => h.textContent);
  check("16 tajuk negeri", heads.length === 16);
  check("tajuk SEO Terengganu", heads.some((t) => t.includes("Sekolah Agama Popular di Terengganu")));
  check("tajuk SEO Sarawak", heads.some((t) => t.includes("Sekolah Agama Popular di Sarawak")));
  // Terengganu: 3 popular (Sheikh Abdul Malek, Imtiaz Besut, SBPI Batu Rakit, SMA(A)SZA = 4) + 10 extra = 14
  const trg = heads.find((t) => t.includes("Terengganu"));
  check("Terengganu 14 sekolah", !!trg && trg.includes("(14"));
  // tapis satu negeri
  const kelChip = [...chips].find((c) => c.dataset.state === "Kelantan");
  kelChip.click();
  const heads2 = [...document.querySelectorAll("#stateSections h3")];
  check("tapis Kelantan: 1 tajuk", heads2.length === 1 && heads2[0].textContent.includes("Kelantan"));
  const kelCards = document.querySelectorAll("#stateSections .card");
  check("Kelantan 10 kad (4 popular + 6 tambahan)", kelCards.length === 10);
  // nota jujur Pahang & Labuan
  [...document.querySelectorAll("#stateChips .chip")].find((c) => c.dataset.state === "Semua").click();
  check("nota jurang Pahang dipapar", document.body.textContent.includes("bilangan UPKK peringkat sekolah yang terverifikasi belum ditemui"));
  check("nota jurang Labuan dipapar", document.body.textContent.includes("tiada sekolah rendah KAFA/SRA Labuan"));
  check("SM Agama Nilai dalam paparan negeri", document.body.textContent.includes("Sekolah Menengah Agama Nilai"));
  check("SRA JAIM Jelatang dalam paparan negeri", document.body.textContent.includes("SRA JAIM Jelatang"));
  check("SRA Sungai Kantan dalam paparan negeri", document.body.textContent.includes("SRA Sungai Kantan"));
  check("KISAS dalam paparan negeri", document.body.textContent.includes("Kolej Islam Sultan Alam Shah"));
  check("SMKA Putrajaya GPS 1.54", document.body.textContent.includes("1.54"));
  dom.window.close();
}

// --- Kes 3: direktori penuh ---
{
  const { dom } = makePage();
  const { document } = dom.window;
  await sleep(300);
  document.querySelector('[data-view="directory"]').click();
  await sleep(300);
  check("paparan direktori dibuka", document.getElementById("view-directory").hidden === false);
  check("kiraan awal 8,937", document.getElementById("dirCount").textContent.replace(/[^\d]/g, "") === "8937");
  const rows = document.querySelectorAll("#dirBody tr");
  check("100 baris pertama", rows.length === 100);
  check("butang Tunjuk lagi dipapar", document.getElementById("dirMore").hidden === false);
  document.getElementById("dirMore").click();
  check("Tunjuk lagi -> 300 baris", document.querySelectorAll("#dirBody tr").length === 300);
  // carian
  const input = document.getElementById("dirSearch");
  input.value = "Imtiaz";
  input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  const imtiazCount = data.schools.filter((s) => (s[0] + " " + s[2]).toLowerCase().includes("imtiaz")).length;
  check("carian Imtiaz sepadan data", document.getElementById("dirCount").textContent.replace(/[^\d]/g, "") === String(imtiazCount));
  check("carian Imtiaz > 0", imtiazCount > 0);
  // tapisan kategori SMKA
  input.value = "";
  input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  const smkaIdx = data.cats.indexOf("SMKA");
  const smkaCount = data.schools.filter((s) => s[1] === smkaIdx).length;
  [...document.querySelectorAll("#dirCatChips .chip")].find((c) => c.dataset.dc === String(smkaIdx)).click();
  check("tapis SMKA = 62", smkaCount === 62 && document.getElementById("dirCount").textContent.replace(/[^\d]/g, "") === "62");
  // tapisan negeri
  const trgIdx = data.states.indexOf("Terengganu");
  const trgCount = data.schools.filter((s) => s[3] === trgIdx).length;
  [...document.querySelectorAll("#dirStateChips .chip")].find((c) => c.dataset.ds === String(trgIdx)).click();
  const both = data.schools.filter((s) => s[3] === trgIdx && s[1] === smkaIdx).length;
  check("tapis SMKA + Terengganu sepadan data", document.getElementById("dirCount").textContent.replace(/[^\d]/g, "") === String(both) && both > 0);
  check("bilangan Terengganu keseluruhan 592", trgCount === 592);
  // carian kosong -> mesej
  input.value = "zzzztiada";
  input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  check("mesej tiada hasil dipapar", document.getElementById("dirEmpty").hidden === false);
  dom.window.close();
}

// --- Kes 4: hash #direktori membuka tab direktori ---
{
  const { dom } = makePage("https://upkk.cloud/sekolah-agama-popular.html#direktori");
  const { document } = dom.window;
  await sleep(300);
  check("#direktori membuka paparan direktori", document.getElementById("view-directory").hidden === false);
  dom.window.close();
}

// --- Kes 5: toggle EN ---
{
  const { dom } = makePage();
  const { document } = dom.window;
  await sleep(300);
  document.querySelector('[data-setlang="en"]').click();
  check("EN: penafian populariti", document.body.textContent.includes("A popularity list — not an official performance ranking"));
  check("EN: tajuk negeri", document.body.textContent.includes("Popular Religious Schools in"));
  check("EN: kad kekal 30", document.querySelectorAll("#popularGroups .card").length === 30);
  check("EN: title meta", document.title.includes("30 Popular Religious Schools"));
  dom.window.close();
}

// --- Kes 6: peraturan web (nombor WhatsApp tersembunyi, tiada nama Mizan) ---
{
  check("halaman sekolah: tiada 'Mizan' dalam teks", !page.replace(/<script[\s\S]*?<\/script>/g, "").includes("Mizan"));
  const { dom } = makePage();
  const { document } = dom.window;
  await sleep(300);
  check("nombor WhatsApp tidak kelihatan dalam teks", !document.body.textContent.includes("0139870000") && !document.body.textContent.includes("60139870000"));
  const wa = document.querySelector('a[href*="wa.me"]');
  check("pautan wa.me wujud (nombor dalam href sahaja)", !!wa);
  dom.window.close();
}

// --- Kes 7: pautan dalaman dari landing ---
{
  check("landing ada seksyen sekolah-agama", landing.includes('id="sekolah-agama"'));
  check("landing pautan ke halaman sekolah", landing.includes('href="sekolah-agama-popular.html"'));
  check("landing pautan direktori", landing.includes('sekolah-agama-popular.html#direktori'));
  check("footer landing ada foot.l6", landing.includes('data-i18n="foot.l6"'));
  check("i18n foot.l6 BM", landing.includes('"foot.l6": "Direktori Sekolah Agama"'));
  check("i18n foot.l6 EN", landing.includes('"foot.l6": "Religious Schools Directory"'));
  check("i18n dir.h BM", landing.includes('"dir.h": "30 Sekolah Agama Popular di Malaysia"'));
}

// --- Kes 8: data JSON sihat ---
{
  check("JSON: 8,937 sekolah", data.schools.length === 8937);
  check("JSON: 16 negeri/wilayah", data.states.length === 16);
  check("JSON: 11 kategori", data.cats.length === 11);
  check("JSON: semua baris sah", data.schools.every((s) => s[0] && s[1] >= 0 && s[1] < 11 && s[3] >= 0 && s[3] < 16));
  check("JSON: tiada Tadika", data.schools.every((s) => !/tadika/i.test(s[0])));
  check("JSON: SMKA tepat 62 (senarai BPI KPM)", data.schools.filter((s) => data.cats[s[1]] === "SMKA").length === 62);
  check("JSON: Tun Ahmad Zaidi berkategori SABK", data.schools.some((s) => s[0].includes("Tun Ahmad Zaidi") && data.cats[s[1]] === "SABK"));
  check("JSON: tiada SBPI Ranau (tidak terverifikasi)", !data.schools.some((s) => s[0].includes("Integrasi Ranau")));
  check("JSON: SM Sains Sultan Iskandar wujud", data.schools.some((s) => s[0].includes("Sultan Iskandar") && data.cats[s[1]] === "SBP Agama"));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
