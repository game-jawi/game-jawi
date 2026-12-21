// Ujian Bank 2 + Nota Pantas v1.5.0: skema soalan (jawapan + penerangan,
// tiada pendua, kiraan subjek), kertas simulasi masih terpasang 45 soalan /
// 70 markah, dan kandungan Nota Pantas lengkap 9 subjek.
// Jalankan: bun tests/v150-bank2.mjs
import { UPKK_QUESTIONS, UPKK_COUNTS, UPKK_SUBJECTS, buildUpkkPaper, WRITTEN_SUBJECTS } from "../src/upkk-data.ts";
import { NOTA } from "../src/nota-data.ts";

let pass = 0, fail = 0;
const check = (name, cond) => { console.log(`${cond ? "PASS" : "FAIL"} ${name}`); cond ? pass++ : fail++; };

const EXPECTED = { quran: 66, aqidah: 81, ibadah: 81, sirah: 81, adab: 83, jawi: 76, arab: 81, amali: 66, pchi: 69 };

// ── Kiraan ──────────────────────────────────────────────────────────────────
check("bank: jumlah keseluruhan 684 soalan", UPKK_QUESTIONS.length === 684);
for (const s of UPKK_SUBJECTS) {
  check(`bank: ${s.id} = ${EXPECTED[s.id]} soalan (asal + 40 baharu)`, UPKK_COUNTS[s.id] === EXPECTED[s.id]);
}
check("bank: semua ID unik", new Set(UPKK_QUESTIONS.map((q) => q.id)).size === UPKK_QUESTIONS.length);
check("bank: bank2 hadir 360 soalan (id -x)", UPKK_QUESTIONS.filter((q) => /-x\d+$/.test(q.id)).length === 360);

// ── Skema ───────────────────────────────────────────────────────────────────
check("skema: setiap soalan ada prompt + explain", UPKK_QUESTIONS.every((q) => q.prompt.trim() && q.explain.trim()));
check("skema: mcq/fill/match ada 4 pilihan + jawapan sah", UPKK_QUESTIONS.filter((q) => q.kind !== "order").every((q) => Array.isArray(q.options) && q.options.length === 4 && q.answer !== undefined && q.answer >= 0 && q.answer <= 3 && new Set(q.options).size === 4));
check("skema: order ada >=3 item unik", UPKK_QUESTIONS.filter((q) => q.kind === "order").every((q) => Array.isArray(q.items) && q.items.length >= 3 && new Set(q.items).size === q.items.length));
check("skema: fill ada ____ dalam prompt", UPKK_QUESTIONS.filter((q) => q.kind === "fill").every((q) => q.prompt.includes("____")));
const topicIds = Object.fromEntries(UPKK_SUBJECTS.map((s) => [s.id, new Set(s.topics.map((t) => t.id))]));
check("skema: semua topik sah mengikut subjek", UPKK_QUESTIONS.every((q) => topicIds[q.subject].has(q.topic)));
const norm = (p) => p.toLowerCase().replace(/\s+/g, " ").trim();
// Pendua = prompt sama DAN pilihan/item sama (prompt generik "Padankan…"
// dengan pilihan berbeza ialah soalan berbeza — wujud dalam bank asal).
const sig = (q) => norm(q.prompt) + "|" + (q.options || q.items || []).map(norm).join("|");
check("skema: tiada soalan pendua (prompt + pilihan/item)", new Set(UPKK_QUESTIONS.map(sig)).size === UPKK_QUESTIONS.length);

// ── Kertas simulasi ─────────────────────────────────────────────────────────
for (const sid of WRITTEN_SUBJECTS) {
  const paper = buildUpkkPaper(sid, 4242);
  const marks = paper.reduce((a, i) => a + i.marks, 0);
  check(`kertas ${sid}: 45 soalan`, paper.length === 45);
  check(`kertas ${sid}: 70 markah`, marks === 70);
  const bySection = {};
  for (const i of paper) bySection[i.section] = (bySection[i.section] ?? 0) + i.marks;
  check(`kertas ${sid}: pecahan A10 B10 C30 D20`, bySection.A === 10 && bySection.B === 10 && bySection.C === 30 && bySection.D === 20);
  check(`kertas ${sid}: semua soalan subjek sama`, paper.every((i) => i.subject === sid));
}

// ── Nota Pantas ─────────────────────────────────────────────────────────────
check("nota: 9 subjek lengkap", Object.keys(NOTA).length === 9);
for (const s of UPKK_SUBJECTS) {
  const n = NOTA[s.id];
  check(`nota ${s.id}: >=3 bahagian BM + jadual + EN`, !!n && n.sections.length >= 3 && n.sections.every((x) => x.h && x.points.length >= 3) && !!n.table && n.table.rows.length >= 3 && n.en.length >= 2 && !!n.slug && !!n.intro && !!n.introEn);
}
check("nota: slug unik", new Set(Object.values(NOTA).map((n) => n.slug)).size === 9);

console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
