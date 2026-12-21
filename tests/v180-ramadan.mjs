// Ujian Modul Ramadan v1.8.0: penukaran Hijri tabular (tarikh diketahui),
// tetingkap Ramadan + ofset JAKIM, logik diari puasa (tanda, bintang,
// rentetan, ringkasan mingguan), waktu imsak/berbuka, puasa sunat
// Isnin/Khamis, sijil, dan kesempurnaan 30 kad doa.
// Jalankan: TZ=Asia/Kuala_Lumpur bun tests/v180-ramadan.mjs
import {
  DOA_RAMADAN,
  certEligible,
  daysToRamadan,
  displayHijri,
  displayWindow,
  doaForDay,
  freshRamadan,
  gregToHijri,
  hijriToGreg,
  isRamadan,
  isSunatDay,
  markDoaRead,
  markPuasa,
  normalizeRamadan,
  ramadanCounts,
  ramadanDayOf,
  ramadanStreak,
  ramadanTimesFor,
  ramadanWeekSummary,
  ramadanWindow,
  todayDoa,
  toggleSunat,
  unmarkPuasa,
} from "../src/ramadan-data.ts";
import { dateKey, freshSolat, prayerTimesFor } from "../src/solat-data.ts";

let pass = 0;
let fail = 0;
function check(name, cond) {
  if (cond) {
    pass++;
    console.log(`PASS ${name}`);
  } else {
    fail++;
    console.log(`FAIL ${name}`);
  }
}
const D = (y, m, d, h = 12) => new Date(y, m - 1, d, h, 0, 0, 0);
const eqHijri = (h, day, month, year) => h.day === day && h.month === month && h.year === year;

// ── Hijri: tarikh diketahui (tabular) ──────────────────────────────────────
check("hijri: 2025-03-01 -> 1 Ramadan 1446", eqHijri(gregToHijri(D(2025, 3, 1)), 1, 9, 1446));
check("hijri: 2026-02-18 -> 1 Ramadan 1447", eqHijri(gregToHijri(D(2026, 2, 18)), 1, 9, 1447));
check("hijri: 2027-02-08 -> 1 Ramadan 1448", eqHijri(gregToHijri(D(2027, 2, 8)), 1, 9, 1448));
check("hijri: 2027-03-10 -> 1 Syawal 1448", eqHijri(gregToHijri(D(2027, 3, 10)), 1, 10, 1448));
check("hijri: 2027-02-07 -> 29 Syaaban 1448", eqHijri(gregToHijri(D(2027, 2, 7)), 29, 8, 1448));
check("hijri: 2027-03-09 -> 30 Ramadan 1448", eqHijri(gregToHijri(D(2027, 3, 9)), 30, 9, 1448));
check("hijri: 2024-03-11 -> 1 Ramadan 1445", eqHijri(gregToHijri(D(2024, 3, 11)), 1, 9, 1445));

// ── Hijri: perjalanan pergi-balik ──────────────────────────────────────────
{
  let ok = true;
  let cur = D(2026, 1, 1);
  for (let i = 0; i < 2500; i++) {
    const h = gregToHijri(cur);
    const back = hijriToGreg(h);
    if (dateKey(back) !== dateKey(cur)) {
      ok = false;
      console.log(`  round-trip gagal pada ${dateKey(cur)} -> ${JSON.stringify(h)} -> ${dateKey(back)}`);
      break;
    }
    cur = new Date(cur.getTime() + 86400000);
  }
  check("hijri: round-trip 2500 hari", ok);
}
{
  const g = hijriToGreg({ day: 1, month: 9, year: 1448 });
  check("hijri: 1 Ramadan 1448 -> 2027-02-08", dateKey(g) === "2027-02-08");
}

// ── Tetingkap Ramadan & ofset ──────────────────────────────────────────────
{
  const w = ramadanWindow(1448, 0);
  check("window: mula 2027-02-08", dateKey(w.start) === "2027-02-08");
  check("window: tamat hari ke-30 = 2027-03-09", dateKey(w.end) === "2027-03-09");
  const wPlus = ramadanWindow(1448, 1);
  check("window: ofset +1 mula 2027-02-09", dateKey(wPlus.start) === "2027-02-09");
  const wMinus = ramadanWindow(1448, -1);
  check("window: ofset -1 mula 2027-02-07", dateKey(wMinus.start) === "2027-02-07");
}
check("dayOf: 2027-02-15 -> hari 8", ramadanDayOf(D(2027, 2, 15), 0) === 8);
check("dayOf: 2027-02-15 ofset +1 -> hari 7", ramadanDayOf(D(2027, 2, 15), 1) === 7);
check("dayOf: 2026-12-21 -> null", ramadanDayOf(D(2026, 12, 21), 0) === null);
check("isRamadan: 2027-03-09 true", isRamadan(D(2027, 3, 9), 0));
check("isRamadan: 2027-03-10 false (Syawal)", !isRamadan(D(2027, 3, 10), 0));
check("displayHijri: 2027-02-09 ofset +1 -> 1 Ramadan", eqHijri(displayHijri(D(2027, 2, 9), 1), 1, 9, 1448));
check("daysTo: 2027-02-01 -> 7 hari", daysToRamadan(D(2027, 2, 1), 0) === 7);
check("daysTo: dalam Ramadan -> 0", daysToRamadan(D(2027, 2, 15), 0) === 0);
{
  const w = displayWindow(D(2027, 3, 20), 0);
  check("displayWindow: 11 hari selepas tamat -> tetingkap lepas", w.hijriYear === 1448 && dateKey(w.start) === "2027-02-08");
  const w2 = displayWindow(D(2027, 6, 1), 0);
  check("displayWindow: jauh selepas -> Ramadan akan datang 1449", w2.hijriYear === 1449);
}

// ── Waktu imsak & berbuka ──────────────────────────────────────────────────
{
  const solat = freshSolat();
  const date = D(2027, 2, 15);
  const t = ramadanTimesFor(date, solat);
  const pt = prayerTimesFor(date, 5.329, 103.137, 8);
  check("waktu: imsak = Subuh - 10", t.imsak === pt.subuh - 10);
  check("waktu: berbuka = Maghrib", t.maghrib === pt.maghrib);
  check("waktu: imsak sebelum Subuh sebelum Maghrib", t.imsak < t.subuh && t.subuh < t.maghrib);
}

// ── Diari puasa ────────────────────────────────────────────────────────────
{
  let r = freshRamadan();
  const w = ramadanWindow(1448, 0);
  const k = (i) => dateKey(new Date(w.start.getTime() + (i - 1) * 86400000));
  r = markPuasa(r, k(1), "penuh");
  r = markPuasa(r, k(2), "penuh");
  r = markPuasa(r, k(3), "separuh");
  r = markPuasa(r, k(4), "tidak");
  r = markPuasa(r, k(5), "penuh");
  const c = ramadanCounts(r, w);
  check("diari: kiraan penuh 3 separuh 1 tidak 1", c.penuh === 3 && c.separuh === 1 && c.tidak === 1);
  check("diari: bintang = penuh + separuh = 4", c.stars === 4);
  r = unmarkPuasa(r, k(4));
  check("diari: buang tanda -> tidak 0", ramadanCounts(r, w).tidak === 0);
  r = markPuasa(r, k(4), "tidak");
  // Rentetan pada hari ke-5: hari 5 penuh, hari 4 tidak -> rentetan 1
  check("rentetan: hari 5 selepas tidak -> 1", ramadanStreak(r, D(2027, 2, 12), 0) === 1);
  // Hari ke-6 belum ditanda: rentetan kekal 1 (hari ini tidak memutus)
  check("rentetan: hari 6 belum tanda -> 1", ramadanStreak(r, D(2027, 2, 13), 0) === 1);
  r = markPuasa(r, k(6), "separuh");
  r = markPuasa(r, k(7), "penuh");
  check("rentetan: hari 7 -> 3", ramadanStreak(r, D(2027, 2, 14), 0) === 3);
  check("rentetan: luar Ramadan -> 0", ramadanStreak(r, D(2027, 4, 1), 0) === 0);
  // Ringkasan mingguan pada hari ke-7 (2027-02-14): 7 hari lepas = hari 1..7
  const ws = ramadanWeekSummary(r, D(2027, 2, 14));
  check("mingguan: penuh 4 separuh 2 tidak 1", ws.penuh === 4 && ws.separuh === 2 && ws.tidak === 1 && ws.marked === 7);
}

// ── Sijil ──────────────────────────────────────────────────────────────────
{
  let r = freshRamadan();
  check("sijil: sebelum Ramadan tidak layak", !certEligible(r, D(2027, 1, 15), 0));
  r = markPuasa(r, "2027-02-08", "penuh");
  check("sijil: hari 1 belum layak", !certEligible(r, D(2027, 2, 8), 0));
  check("sijil: hari 30 layak", certEligible(r, D(2027, 3, 9), 0));
  check("sijil: selepas Ramadan dengan tanda layak", certEligible(r, D(2027, 3, 15), 0));
  check("sijil: selepas Ramadan tanpa tanda tidak layak", !certEligible(freshRamadan(), D(2027, 3, 15), 0));
}

// ── Puasa sunat Isnin/Khamis ───────────────────────────────────────────────
check("sunat: Isnin 2027-02-15? semak hari", isSunatDay(D(2026, 12, 21)) === true); // 21 Dis 2026 = Isnin
check("sunat: Khamis 2026-12-24", isSunatDay(D(2026, 12, 24)) === true);
check("sunat: Selasa 2026-12-22 bukan", isSunatDay(D(2026, 12, 22)) === false);
{
  let r = freshRamadan();
  r = toggleSunat(r, "2026-12-21");
  check("sunat: tanda", r.sunatLog["2026-12-21"] === true);
  r = toggleSunat(r, "2026-12-21");
  check("sunat: nyah tanda", r.sunatLog["2026-12-21"] === undefined);
}

// ── Doa: kesempurnaan data ─────────────────────────────────────────────────
check("doa: 30 kad", DOA_RAMADAN.length === 30);
check("doa: hari 1..30 unik & lengkap", new Set(DOA_RAMADAN.map((c) => c.day)).size === 30 && DOA_RAMADAN.every((c) => c.day >= 1 && c.day <= 30));
check("doa: id unik", new Set(DOA_RAMADAN.map((c) => c.id)).size === 30);
check(
  "doa: setiap kad ada Arab, transliterasi, maksud MS/EN, penerangan, sumber",
  DOA_RAMADAN.every(
    (c) =>
      c.arabic.trim().length > 0 &&
      /[\u0600-\u06FF]/.test(c.arabic) &&
      c.transliteration.trim().length > 0 &&
      c.meaningMs.trim().length > 10 &&
      c.meaningEn.trim().length > 10 &&
      c.explainMs.trim().length > 10 &&
      c.explainEn.trim().length > 10 &&
      c.source.trim().length > 0 &&
      c.title.ms.trim().length > 0 &&
      c.title.en.trim().length > 0 &&
      c.title.jw.trim().length > 0,
  ),
);
check("doa: hari 8 = ibu bapa", doaForDay(8).id === "ibu-bapa");
check("doa: hari 4 = berbuka", doaForDay(4).id === "berbuka");
check("doa: hari 21 = lailatul qadar", doaForDay(21).id === "lailatul-qadar");
check("doa: hari luar julat dikekang", doaForDay(99).day === 30 && doaForDay(0).day === 1);
check("doa hari ini: 2027-02-15 -> hari 8", todayDoa(D(2027, 2, 15), 0).day === 8);
check("doa hari ini: luar Ramadan tetap ada kad", todayDoa(D(2026, 12, 21), 0).day >= 1);
{
  let r = freshRamadan();
  r = markDoaRead(r, "berbuka");
  r = markDoaRead(r, "berbuka");
  check("doa: tanda baca sekali sahaja", r.doaRead.length === 1);
}

// ── Normalize ──────────────────────────────────────────────────────────────
{
  const r = normalizeRamadan({
    enabled: false,
    startOffset: 5,
    log: { "2027-02-08": "penuh", "bukan-tarikh": "penuh", "2027-02-09": "salah" },
    doaRead: ["berbuka", "berbuka", 42],
    sunatLog: { "2026-12-21": true, xx: true },
    certName: "Aisyah",
  });
  check("normalize: enabled false kekal", r.enabled === false);
  check("normalize: ofset dikekang +1", r.startOffset === 1);
  check("normalize: log sah sahaja", Object.keys(r.log).length === 1 && r.log["2027-02-08"] === "penuh");
  check("normalize: doaRead unik & string", r.doaRead.length === 1);
  check("normalize: sunatLog sah sahaja", Object.keys(r.sunatLog).length === 1);
  const r2 = normalizeRamadan(undefined);
  check("normalize: undefined -> lalai", r2.enabled === true && r2.startOffset === 0);
  const r3 = normalizeRamadan({ startOffset: -7 });
  check("normalize: ofset dikekang -1", r3.startOffset === -1);
}

console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
