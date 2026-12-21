// Ujian Bismillah + zikir v1.7.1: pemetaan konteks (lompat → Allahuakbar,
// mendarat/gate/misi/solat → Alhamdulillah, point → pusingan), throttle
// 2 saat (giliran terbaharu sahaja), kitaran point, parameter suara
// kanak-kanak, ketekalan tetapan, senyap dihormati, Bismillah sekali
// setiap sesi, teks Arab tepat berbaris penuh, dan pilihan suara sebutan
// (Arab diutamakan, sandaran Rumi+ms-MY).
// Jalankan: bun tests/v171-zikir.mjs
import {
  BISMILLAH,
  ZIKIR_CYCLE,
  ZIKIR_MIN_INTERVAL_MS,
  ZikirGate,
  markBismillahShown,
  parseZikirSettings,
  readZikirSettings,
  shouldShowBismillah,
  shouldSpeakZikir,
  writeZikirSettings,
  zikirForContext,
} from "../src/zikir.ts";
import { LETTER_CLIP_COUNT, letterClipPath, phraseClipPath } from "../src/voice-clips.ts";
import { existsSync, statSync } from "fs";

let pass = 0, fail = 0;
const check = (name, cond) => { console.log(`${cond ? "PASS" : "FAIL"} ${name}`); cond ? pass++ : fail++; };

// ── Teks Arab tepat (bacaan betul) ──────────────────────────────────────────
check("arab: Bismillah tepat", BISMILLAH.arab === "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ");
check("arab: Subhanallah tepat", ZIKIR_CYCLE[0].arab === "سُبْحَانَ اللَّهِ");
check("arab: Alhamdulillah tepat", ZIKIR_CYCLE[1].arab === "الْحَمْدُ لِلَّهِ");
check("arab: Allahuakbar tepat", ZIKIR_CYCLE[2].arab === "اللَّهُ أَكْبَرُ");
check("arab: semua frasa ada makna ms/en/jw", ZIKIR_CYCLE.every((p) => p.meaning.ms && p.meaning.en && p.meaning.jw));

// ── Pemetaan konteks ────────────────────────────────────────────────────────
check("konteks: lompat → Allahuakbar", zikirForContext("jump", 0).id === "allahuakbar");
check("konteks: mendarat → Alhamdulillah", zikirForContext("land", 0).id === "alhamdulillah");
check("konteks: gate → Alhamdulillah", zikirForContext("gate", 0).id === "alhamdulillah");
check("konteks: misi → Alhamdulillah", zikirForContext("mission", 0).id === "alhamdulillah");
check("konteks: solat → Alhamdulillah", zikirForContext("solat", 0).id === "alhamdulillah");
check("konteks: point pusingan 0/1/2/3",
  zikirForContext("point", 0).id === "subhanallah" &&
  zikirForContext("point", 1).id === "alhamdulillah" &&
  zikirForContext("point", 2).id === "allahuakbar" &&
  zikirForContext("point", 3).id === "subhanallah");

// ── Pintu throttle + kitaran ────────────────────────────────────────────────
{
  const g = new ZikirGate();
  const t0 = 100000;
  check("throttle: permintaan pertama bersuara", g.request("point", t0)?.id === "subhanallah");
  check("throttle: dalam 2s digilir (null)", g.request("point", t0 + 500) === null);
  check("throttle: poll sebelum 2s null", g.poll(t0 + 1500) === null);
  check("throttle: poll selepas 2s keluarkan giliran", g.poll(t0 + ZIKIR_MIN_INTERVAL_MS)?.id === "alhamdulillah");
  check("kitaran: mara hanya bila point bersuara", g.cycleIndex === 2);
}
{
  const g = new ZikirGate();
  const t0 = 200000;
  g.request("jump", t0);
  g.request("point", t0 + 100);
  g.request("land", t0 + 200); // terbaharu menggantikan giliran point
  check("throttle: giliran terbaharu sahaja (land menang)", g.poll(t0 + 2100)?.id === "alhamdulillah");
  check("kitaran: point yang diganti tidak mara kitaran", g.cycleIndex === 0);
  check("throttle: selepas selang, permintaan baharu terus bersuara", g.request("point", t0 + 4500)?.id === "subhanallah");
}
{
  const g = new ZikirGate();
  const ids = [];
  let t = 0;
  for (let i = 0; i < 6; i++) { ids.push(g.request("point", t)?.id); t += 2100; }
  check("kitaran: urutan point Subhanallah→Alhamdulillah→Allahuakbar berulang",
    JSON.stringify(ids) === JSON.stringify(["subhanallah", "alhamdulillah", "allahuakbar", "subhanallah", "alhamdulillah", "allahuakbar"]));
}

// ── Tetapan + klip prajana ──────────────────────────────────────────────────
check("tetapan: lalai ON", parseZikirSettings(null).enabled === true);
check("tetapan: zikir false dimatikan", parseZikirSettings(JSON.stringify({ zikir: false })).enabled === false);
check("senyap: muted menyekat suara", shouldSpeakZikir({ enabled: true }, true) === false);
check("senyap: dimatikan ibu bapa menyekat suara", shouldSpeakZikir({ enabled: false }, false) === false);
check("senyap: ON + tidak muted bersuara", shouldSpeakZikir({ enabled: true }, false) === true);

{
  const store = new Map();
  const fake = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  writeZikirSettings({ enabled: false }, fake);
  check("ketekalan: tulis→baca semula", readZikirSettings(fake).enabled === false);
  writeZikirSettings({ enabled: true }, fake);
  check("ketekalan: kunci gj-settings lain kekal", JSON.parse(store.get("gj-settings")).zikir === true);
}

// Setiap huruf ada fail klip + pemetaan konteks→klip betul.
check("klip: 37 klip huruf", LETTER_CLIP_COUNT === 37);
let clipsOk = true;
for (let i = 0; i < 37; i++) {
  const p = `public/audio/huruf-${i}.mp3`;
  if (!existsSync(p) || statSync(p).size < 5000) clipsOk = false;
}
check("klip: semua 37 fail huruf wujud >5KB", clipsOk);
check("klip: laluan huruf", letterClipPath(5) === "./audio/huruf-5.mp3");
for (const id of ["bismillah", "subhanallah", "alhamdulillah", "allahuakbar"]) {
  check(`klip: fail ${id} wujud`, existsSync(`public/audio/${id}.mp3`) && statSync(`public/audio/${id}.mp3`).size > 3000);
}
check("klip: lompat → klip allahuakbar", phraseClipPath(zikirForContext("jump", 0).id) === "./audio/allahuakbar.mp3");
check("klip: mendarat/gate/misi/solat → klip alhamdulillah",
  ["land", "gate", "mission", "solat"].every((c) => phraseClipPath(zikirForContext(c, 0).id) === "./audio/alhamdulillah.mp3"));
check("klip: point pusingan klip",
  phraseClipPath(zikirForContext("point", 0).id) === "./audio/subhanallah.mp3" &&
  phraseClipPath(zikirForContext("point", 1).id) === "./audio/alhamdulillah.mp3" &&
  phraseClipPath(zikirForContext("point", 2).id) === "./audio/allahuakbar.mp3");
check("klip: tiada speechSynthesis dalam zikir/huruf Dunia", (() => {
  const fs = require("fs");
  return !fs.readFileSync("src/zikir.ts", "utf8").includes("SpeechSynthesisUtterance") &&
    !fs.readFileSync("src/dunia-views.tsx", "utf8").includes("SpeechSynthesisUtterance") &&
    fs.readFileSync("src/voice-clips.ts", "utf8").includes("unlockVoiceClips");
})());

// ── Bismillah sekali setiap sesi ────────────────────────────────────────────
{
  const store = new Map();
  const fake = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  check("bismillah: sesi baharu tunjuk", shouldShowBismillah(fake) === true);
  markBismillahShown(fake);
  check("bismillah: selepas ditunjuk tidak ulang", shouldShowBismillah(fake) === false);
}

console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
