// Ujian v1.3.5 — pautan WhatsApp terus (wa.me chat) di landing + Laporan game.
// Peraturan pemilik: nombor TIDAK kelihatan sebagai teks/alt/aria — hanya dalam href.
// Jalankan: bun tests/v135-ui.mjs (selepas bun run build)
import { JSDOM } from "jsdom";
import { readFileSync } from "fs";

let pass = 0, fail = 0;
function ok(cond, name) {
  if (cond) { pass++; console.log("  PASS", name); }
  else { fail++; console.log("  FAIL", name); }
}
const NUM = /(60139870000|0139870000|013-987|013\s987)/;

function visibleNumberHits(doc) {
  const hits = [];
  const walker = doc.createTreeWalker(doc.body, 4 /* text */);
  let n;
  while ((n = walker.nextNode())) {
    const tag = n.parentElement?.tagName;
    if (tag === "SCRIPT" || tag === "STYLE") continue;
    if (NUM.test(n.textContent || "")) hits.push("text:" + (n.textContent || "").trim().slice(0, 60));
  }
  doc.querySelectorAll("[alt],[aria-label],[title]").forEach((el) => {
    for (const a of ["alt", "aria-label", "title"]) {
      const v = el.getAttribute(a);
      if (v && NUM.test(v)) hits.push(a + ":" + v);
    }
  });
  return hits;
}

// ── Landing ──
const landing = readFileSync("/home/hatch/workspace/github-islamik/game-jawi/dist/index.html", "utf8");
const dom = new JSDOM(landing, { runScripts: "dangerously", url: "https://upkk.cloud/" });
const d = dom.window.document;
const waLinks = [...d.querySelectorAll('a[href*="wa.me/60139870000"]')];
ok(waLinks.length >= 2, `landing: >=2 pautan wa.me (jumpa ${waLinks.length})`);
ok(waLinks.every((a) => a.href.startsWith("https://wa.me/60139870000?text=")), "landing: semua href wa.me + ?text=");
ok(waLinks.every((a) => a.target === "_blank" && (a.rel || "").includes("noopener")), "landing: target _blank + rel noopener");
ok(!!d.querySelector(".wa-float"), "landing: butang terapung wujud");
ok(!!d.querySelector("footer .wa-btn"), "landing: butang footer wujud");
ok(visibleNumberHits(d).length === 0, "landing: tiada nombor kelihatan (teks/alt/aria) — " + visibleNumberHits(d).join(";"));
ok(!d.querySelector('a[href^="tel:"]'), "landing: tiada pautan tel:");
const floatLabel = d.querySelector(".wa-float")?.textContent?.trim();
ok(floatLabel === "WhatsApp kami", `landing: label terapung BM (${floatLabel})`);
ok(d.querySelector(".wa-float")?.getAttribute("aria-label") === "Hubungi kami di WhatsApp", "landing: aria-label BM betul");
dom.window.__setLang("en");
ok(d.querySelector(".wa-float")?.textContent?.trim() === "WhatsApp us", "landing: label terapung EN");
ok(d.querySelector(".wa-float")?.getAttribute("aria-label") === "Contact us on WhatsApp", "landing: aria-label EN betul");
ok(d.querySelector(".wa-float")?.href.includes("I%20would%20like"), "landing: teks pratulis EN selepas togol");

// ── Game: Laporan footer link (semak sumber dist/game.html mengandungi pautan) ──
const game = readFileSync("/home/hatch/workspace/github-islamik/game-jawi/dist/game.html", "utf8");
ok(game.includes("https://wa.me/60139870000?text=Assalamualaikum%2C%20saya%20ingin%20bertanya%20tentang%20upkk.cloud"), "game: href wa.me dalam bundle");
ok(game.includes("Hubungi kami di WhatsApp"), "game: label BM dalam bundle");
ok(game.includes("Contact us on WhatsApp"), "game: label EN dalam bundle");

console.log(`\nv1.3.5 WhatsApp: ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
