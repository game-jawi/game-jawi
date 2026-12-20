// Ujian logik Game Jawi v1.3.0 — Program Cuti Sekolah, Mewarna & Lukis,
// e-UPKK AI (luar talian) dan penapis perkataan.
// Jalankan: bun test tests/v130-logic.test.ts
import { describe, expect, test } from "bun:test";
import {
  CUTI_MISSIONS,
  CUTI_WEEKS,
  allMissionsDone,
  buildStepQuestions,
  currentStreak,
  dailyQuestsFor,
  missionStarsTotal,
  nextMission,
  starsForScore,
  weekProgress,
} from "../src/cuti-data";
import type { CutiProgress } from "../src/api";
import {
  COLOUR_PAGES,
  PALETTE_NAMED,
  applyFill,
  colourNameFor,
  fillValue,
  fillWithHistory,
  filledCount,
  isPageComplete,
  magicFillFor,
  parseFill,
  resetFill,
  serializePageSvg,
  stampPoints,
  undoFill,
} from "../src/mewarna-data";
import { belumSiapSummaryLine, buildBelumSiap } from "../src/belum-siap";
import type { Progress } from "../src/api";
import {
  DEFAULT_LAYERS,
  brushAlpha,
  brushWidth,
  floodFillPixels,
  hexToRgba,
  mergePlan,
  mirrorX,
  moveLayer,
  pushHistory,
  redoHistory,
  smoothPoint,
  toggleLayer,
  undoHistory,
  type DrawHistory,
} from "../src/lukis-data";
import { checkText } from "../src/filter-data";
import { offlineAnswer, rumiToJawi } from "../src/chat-data";

function freshCuti(): CutiProgress {
  return {
    doneMissions: {},
    activeMission: null,
    dailyDone: {},
    dailyBonusDates: [],
    bonusStars: 0,
    activeDates: [],
    certDate: null,
  };
}

describe("Program Cuti Sekolah — struktur misi", () => {
  test("20 misi, 4 minggu x 5 misi", () => {
    expect(CUTI_MISSIONS.length).toBe(20);
    expect(CUTI_WEEKS.length).toBe(4);
    for (const w of [1, 2, 3, 4]) {
      expect(CUTI_MISSIONS.filter((m) => m.week === w).length).toBe(5);
    }
  });

  test("setiap misi ada langkah dan soalan sah", () => {
    for (const mission of CUTI_MISSIONS) {
      expect(mission.steps.length).toBeGreaterThan(0);
      for (const step of mission.steps) {
        const qs = buildStepQuestions(step, 42);
        if (["latih", "hafazan", "doa", "amali", "tajwid", "akhlak"].includes(step.kind)) {
          expect(qs.length).toBeGreaterThanOrEqual(Math.min(step.count ?? 2, 2));
          for (const q of qs) {
            if (q.items) expect(q.items.length).toBeGreaterThanOrEqual(2);
            else {
              expect(q.options).toBeDefined();
              expect(q.answer).toBeGreaterThanOrEqual(0);
              expect(q.answer).toBeLessThan(q.options!.length);
            }
            expect(q.explain.length).toBeGreaterThan(0);
          }
        } else {
          expect(qs.length).toBe(0);
        }
      }
    }
  });

  test("bintang misi: >=80% = 3, >=50% = 2, selainnya 1 (santai)", () => {
    expect(starsForScore(8, 10)).toBe(3);
    expect(starsForScore(5, 10)).toBe(2);
    expect(starsForScore(1, 10)).toBe(1);
    expect(starsForScore(0, 0)).toBe(3);
  });

  test("kemajuan minggu dan sijil", () => {
    const cuti = freshCuti();
    expect(weekProgress(cuti, 1)).toEqual({ done: 0, total: 5, pct: 0 });
    expect(allMissionsDone(cuti)).toBe(false);
    expect(nextMission(cuti)?.id).toBe("w1d1");
    for (const m of CUTI_MISSIONS.slice(0, 5)) {
      cuti.doneMissions[m.id] = { date: "2026-12-21", stars: 3, correct: 5, total: 5 };
    }
    expect(weekProgress(cuti, 1).pct).toBe(100);
    expect(nextMission(cuti)?.id).toBe("w2d1");
    for (const m of CUTI_MISSIONS) {
      cuti.doneMissions[m.id] = { date: "2026-12-21", stars: 2, correct: 4, total: 5 };
    }
    expect(allMissionsDone(cuti)).toBe(true);
    expect(missionStarsTotal(cuti)).toBe(40);
    expect(nextMission(cuti)).toBeNull();
  });
});

describe("Misi harian dan streak lembut", () => {
  test("3 misi harian yang sama untuk tarikh sama, berbeza ikut tarikh", () => {
    const a = dailyQuestsFor("2026-12-21");
    const b = dailyQuestsFor("2026-12-21");
    const c = dailyQuestsFor("2026-12-22");
    expect(a.length).toBe(3);
    expect(a.map((q) => q.id)).toEqual(b.map((q) => q.id));
    expect(new Set(a.map((q) => q.templateId)).size).toBe(3);
    expect(c.map((q) => q.templateId)).not.toEqual(a.map((q) => q.templateId));
    for (const q of a) {
      expect(buildStepQuestions(q.step, 7).length).toBeGreaterThan(0);
    }
  });

  test("streak: hari berturut-turut, semalam masih dikira, tertinggal = mula semula", () => {
    expect(currentStreak(["2026-12-21"], "2026-12-21")).toBe(1);
    expect(currentStreak(["2026-12-19", "2026-12-20", "2026-12-21"], "2026-12-21")).toBe(3);
    expect(currentStreak(["2026-12-19", "2026-12-20"], "2026-12-21")).toBe(2);
    expect(currentStreak(["2026-12-18", "2026-12-20"], "2026-12-21")).toBe(1);
    expect(currentStreak(["2026-12-18"], "2026-12-21")).toBe(0);
    expect(currentStreak([], "2026-12-21")).toBe(0);
  });
});

describe("Mewarna & Lukis — logik isian", () => {
  test("12 halaman, setiap satu ada kawasan boleh disentuh", () => {
    expect(COLOUR_PAGES.length).toBe(12);
    for (const page of COLOUR_PAGES) {
      expect(page.regions.length).toBeGreaterThanOrEqual(6);
      const ids = new Set(page.regions.map((r) => r.id));
      expect(ids.size).toBe(page.regions.length);
    }
  });

  test("isi, undur, mula semula", () => {
    let h = { past: [] as Record<string, string>[], present: {} as Record<string, string> };
    h = fillWithHistory(h, "kubah", "#e63946");
    expect(h.present.kubah).toBe("#e63946");
    h = fillWithHistory(h, "kubah", "#ffd60a");
    expect(h.present.kubah).toBe("#ffd60a");
    h = undoFill(h);
    expect(h.present.kubah).toBe("#e63946");
    h = undoFill(h);
    expect(filledCount(h.present)).toBe(0);
    h = fillWithHistory(h, "pintu", "#0e7a4f");
    h = resetFill(h);
    expect(filledCount(h.present)).toBe(0);
    h = undoFill(h);
    expect(h.present.pintu).toBe("#0e7a4f");
  });

  test("nilai corak pusing balik (round-trip) dan SVG eksport", () => {
    const v = fillValue("dots", "#0e7a4f");
    expect(parseFill(v)).toEqual({ pattern: "dots", colour: "#0e7a4f" });
    expect(parseFill("#e63946")).toEqual({ pattern: "none", colour: "#e63946" });
    const page = COLOUR_PAGES[0]!;
    const fills = applyFill({}, "kubah", v);
    const svg = serializePageSvg(page, fills);
    expect(svg).toContain('id="pat-dots-0e7a4f"');
    expect(svg).toContain("url(#pat-dots-0e7a4f)");
    expect(svg.startsWith("<svg")).toBe(true);
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    expect(dataUrl.startsWith("data:image/svg+xml")).toBe(true);
    expect(decodeURIComponent(dataUrl.split(",")[1]!)).toContain("pat-dots");
  });

  test("cap bintang/hati/bunga ada titik poligon", () => {
    expect(stampPoints("star").length).toBe(10);
    expect(stampPoints("heart").length).toBe(8);
    expect(stampPoints("flower").length).toBe(12);
  });

  test("palet 24+ warna bernama termasuk tona kulit dan kilau", () => {
    expect(PALETTE_NAMED.length).toBeGreaterThanOrEqual(24);
    expect(PALETTE_NAMED.filter((c) => c.name.ms.startsWith("Kulit")).length).toBeGreaterThanOrEqual(4);
    expect(PALETTE_NAMED.some((c) => c.pattern === "sparkle" && c.name.ms.includes("Emas"))).toBe(true);
    expect(PALETTE_NAMED.some((c) => c.pattern === "sparkle" && c.name.ms.includes("Perak"))).toBe(true);
    expect(colourNameFor("#0e7a4f", "ms")).toBe("Hijau zamrud");
    expect(colourNameFor("#e63946", "ms")).toBe("Merah");
    const sparkle = fillValue("sparkle", "#d4af37");
    expect(parseFill(sparkle)).toEqual({ pattern: "sparkle", colour: "#d4af37" });
    const svg = serializePageSvg(COLOUR_PAGES[0]!, { kubah: sparkle });
    expect(svg).toContain('id="pat-sparkle-d4af37"');
  });

  test("Warna Ajaib mengisi semua kawasan setiap halaman", () => {
    for (const page of COLOUR_PAGES) {
      const magic = magicFillFor(page.id);
      expect(isPageComplete(page.id, magic)).toBe(true);
      for (const v of Object.values(magic)) expect(parseFill(v)).not.toBeNull();
    }
    expect(isPageComplete("masjid", {})).toBe(false);
  });
});

describe("Latihan Belum Siap", () => {
  const base = {
    cuti: { doneMissions: {}, activeMission: null, dailyDone: {}, dailyBonusDates: [], bonusStars: 0, activeDates: [], certDate: null },
    upkk: { subjects: {}, topics: {}, latihanPlays: 0, simBest: null, simPlays: 0, simPass: 0 },
    hafazan: { surah: {}, doa: {} },
    seni: { artworks: [], colourDrafts: {}, drawDraft: null },
    latihDraft: null,
    simDraft: null,
  } as unknown as Progress;

  test("misi separuh jalan muncul dengan peratus, siap keluar senarai", () => {
    const mission = CUTI_MISSIONS.find((m) => m.id === "w2d3")!;
    const p = {
      ...base,
      cuti: {
        ...base.cuti,
        activeMission: { missionId: mission.id, stepIdx: 1, correct: 3, total: 4, results: [], baselineSimPlays: 0, startedDate: "2026-12-21" },
      },
    } as Progress;
    const items = buildBelumSiap(p);
    const misi = items.find((i) => i.kind === "misi");
    expect(misi).toBeDefined();
    expect(misi!.week).toBe(2);
    expect(misi!.day).toBe(3);
    expect(misi!.pct).toBe(Math.round((1 / mission.steps.length) * 100));
    expect(misi!.date).toBe("2026-12-21");
    const done = { ...p, cuti: { ...p.cuti, activeMission: null, doneMissions: { [mission.id]: { date: "2026-12-21", stars: 3, correct: 8, total: 8 } } } } as Progress;
    expect(buildBelumSiap(done).find((i) => i.kind === "misi")).toBeUndefined();
  });

  test("hafazan sedang, topik bawah 60%, draf mewarna dan lukisan", () => {
    const p = {
      ...base,
      hafazan: { surah: { "al-fil": { status: "sedang", repeats: 2, best: 0, lastAyat: 3 } }, doa: {} },
      upkk: { ...base.upkk, topics: { "akidah/rukun-iman": { correct: 2, total: 5, last: "2026-12-20" }, "sirah/hijrah": { correct: 9, total: 10 } } },
      seni: {
        artworks: [],
        colourDrafts: { masjid: { fills: { kubah: "#0e7a4f", pintu: "#e63946" }, date: "2026-12-21" } },
        drawDraft: { layers: { latar: "", lukisan: "data:,x", cap: "" }, strokes: 3, date: "2026-12-21" },
      },
      simDraft: { subject: "akidah", seed: 42, answers: [1, null, 0], written: ["", "", ""], selfMarks: [null, null, null], secondsLeft: 4000, date: "2026-12-21" },
      latihDraft: { subject: "sirah", topic: "hijrah", answered: 4, total: 10, date: "2026-12-21" },
    } as unknown as Progress;
    const items = buildBelumSiap(p);
    const kinds = items.map((i) => i.kind);
    expect(kinds).toContain("hafazan");
    expect(kinds).toContain("topik");
    expect(kinds).toContain("mewarna");
    expect(kinds).toContain("lukisan");
    expect(kinds).toContain("simulasi");
    expect(kinds).toContain("latihan");
    const haf = items.find((i) => i.kind === "hafazan")!;
    expect(haf.ayat).toBe(3);
    expect(haf.ayatTotal).toBe(5);
    expect(items.find((i) => i.kind === "topik")!.pct).toBe(40);
    expect(items.filter((i) => i.kind === "topik").length).toBe(1); // topik 90% tidak masuk
    const line = belumSiapSummaryLine(items);
    expect(line).toContain("Belum siap:");
    expect(line).toContain("Hafazan Al-Fil (ayat 3/5)");
  });

  test("halaman mewarna lengkap keluar senarai", () => {
    const p = {
      ...base,
      seni: { artworks: [], colourDrafts: { masjid: { fills: magicFillFor("masjid"), date: "2026-12-21" } }, drawDraft: null },
    } as unknown as Progress;
    expect(buildBelumSiap(p).find((i) => i.kind === "mewarna")).toBeUndefined();
  });
});

describe("Lukis Bebas mini ibis Paint — logik", () => {
  test("kelegapan dan lebaran berus", () => {
    expect(brushAlpha("pen", 100)).toBe(1);
    expect(brushAlpha("water", 100)).toBeLessThan(brushAlpha("pen", 100));
    expect(brushAlpha("marker", 50)).toBeCloseTo(0.275);
    expect(brushWidth("water", 10)).toBeGreaterThan(brushWidth("pen", 10));
  });

  test("penstabil melicinkan titik, cermin simetri", () => {
    const prev = { x: 0, y: 0 };
    const raw = { x: 100, y: 50 };
    expect(smoothPoint(prev, raw, false)).toEqual(raw);
    const smoothed = smoothPoint(prev, raw, true);
    expect(smoothed.x).toBeLessThan(100);
    expect(smoothed.x).toBeGreaterThan(0);
    expect(mirrorX(100, 900)).toBe(800);
    expect(mirrorX(450, 900)).toBe(450);
  });

  test("lapisan: susun semula, tunjuk/sembunyi, pelan gabungan", () => {
    let layers = DEFAULT_LAYERS;
    expect(mergePlan(layers)).toEqual(["latar", "lukisan", "cap"]);
    layers = moveLayer(layers, "cap", "down");
    expect(layers.map((l) => l.id)).toEqual(["latar", "cap", "lukisan"]);
    layers = moveLayer(layers, "cap", "up");
    expect(layers.map((l) => l.id)).toEqual(["latar", "lukisan", "cap"]);
    layers = moveLayer(layers, "latar", "down");
    expect(layers.map((l) => l.id)).toEqual(["latar", "lukisan", "cap"]);
    layers = toggleLayer(layers, "cap");
    expect(mergePlan(layers)).toEqual(["latar", "lukisan"]);
  });

  test("sejarah undur/buat semula had 20 langkah", () => {
    let h: DrawHistory<number> = { past: [], present: 0, future: [] };
    for (let i = 1; i <= 25; i++) h = pushHistory(h, i);
    expect(h.present).toBe(25);
    expect(h.past.length).toBe(20);
    h = undoHistory(h);
    expect(h.present).toBe(24);
    h = undoHistory(h);
    expect(h.present).toBe(23);
    h = redoHistory(h);
    expect(h.present).toBe(24);
    h = pushHistory(h, 99);
    expect(h.future.length).toBe(0);
    expect(redoHistory(h).present).toBe(99);
  });

  test("baldi isi mengisi kawasan tertutup sahaja", () => {
    const w = 10, hgt = 10;
    const data = new Uint8ClampedArray(w * hgt * 4);
    // Latar putih, dinding hitam menegak di x=5.
    for (let i = 0; i < w * hgt; i++) {
      data[i * 4] = 255; data[i * 4 + 1] = 255; data[i * 4 + 2] = 255; data[i * 4 + 3] = 255;
    }
    for (let y = 0; y < hgt; y++) {
      const idx = (y * w + 5) * 4;
      data[idx] = 0; data[idx + 1] = 0; data[idx + 2] = 0; data[idx + 3] = 255;
    }
    const filled = floodFillPixels(data, w, hgt, 1, 1, hexToRgba("#e63946"));
    expect(filled).toBe(50); // 5 lajur kiri x 10 baris
    const rightIdx = (1 * w + 8) * 4;
    expect(data[rightIdx]).toBe(255); // kanan dinding tidak terisi
    const again = floodFillPixels(data, w, hgt, 1, 1, hexToRgba("#e63946"));
    expect(again).toBe(0); // warna sama — tiada kerja
  });
});

describe("Penapis perkataan", () => {
  test("varian leetspeak dan ejaan berjarak dikesan", () => {
    for (const bad of ["b0d0h", "BODOH", "b o d o h", "kau sialan", "fuck you", "puk1mak", "mak kau", "sh1t", "anak haram", "bodooh"]) {
      expect(checkText(bad).ok).toBe(false);
    }
  });

  test("soalan UPKK biasa lulus", () => {
    for (const good of [
      "Terangkan hukum nun sakinah",
      "Kuiz aku Sirah",
      "Semak hafazan Al-Fil",
      "Tolong eja dalam Jawi",
      "Kenapa kita solat lima waktu?",
      "Apa maksud syaitan dalam al-Quran?",
      "Ceritakan hijrah Nabi ke Madinah",
      "Assalamualaikum, apa khabar?",
      "Ahmad",
      "Siti Aminah",
    ]) {
      expect(checkText(good).ok).toBe(true);
    }
  });
});

describe("e-UPKK AI luar talian", () => {
  test("nun sakinah menerangkan 4 hukum", () => {
    const r = offlineAnswer("Terangkan hukum nun sakinah", "ms");
    expect(r.reply).toContain("Izhar");
    expect(r.reply).toContain("Ikhfa");
    expect(r.topic).toContain("Nun Sakinah");
  });

  test("kuiz sirah memberi soalan latihan", () => {
    const r = offlineAnswer("Kuiz aku Sirah", "ms");
    expect(r.practice).toBeDefined();
    expect(r.practice!.options.length).toBeGreaterThanOrEqual(2);
    expect(r.topic).toContain("Sirah");
  });

  test("semak hafazan Al-Fil menyenaraikan ayat", () => {
    const r = offlineAnswer("Semak hafazan Al-Fil", "ms");
    expect(r.reply).toContain("Al-Fil");
    expect(r.reply).toContain("Alam tara");
  });

  test("eja Jawi menghasilkan tulisan Jawi", () => {
    const r = offlineAnswer("eja sekolah", "ms");
    expect(r.reply).toMatch(/[\u0600-\u06ff]/);
    expect(rumiToJawi("masjid")).toMatch(/[\u0600-\u06ff]/);
    const ask = offlineAnswer("Tolong eja dalam Jawi", "ms");
    expect(ask.reply).toContain("eja sekolah");
  });

  test("salam dan fallback mesra", () => {
    expect(offlineAnswer("Assalamualaikum", "ms").reply).toContain("Waalaikumussalam");
    expect(offlineAnswer("xyz abc", "ms").reply).toContain("UPKK");
    const en = offlineAnswer("Explain the nun sakinah rules", "en");
    expect(en.reply).toContain("Izhar");
  });

  test("jawapan luar talian bersih daripada perkataan tersekat", () => {
    for (const q of ["Terangkan hukum nun sakinah", "Kuiz aku Sirah", "Terangkan wudhu", "apa itu mad?"]) {
      expect(checkText(offlineAnswer(q, "ms").reply).ok).toBe(true);
    }
  });
});
