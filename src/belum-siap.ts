// "Latihan Belum Siap" (v1.3.1): senarai kerja yang sedang diusahakan
// untuk Laporan Ibu Bapa. Ayat lembut — tiada malu, hanya "sedang
// diusahakan". Item yang siap keluar sendiri daripada senarai.

import type { Progress } from "./api";
import { CUTI_MISSIONS, missionById } from "./cuti-data";
import { filledCount, isPageComplete, COLOUR_PAGES } from "./mewarna-data";
import { SURAHS } from "./hafazan-data";
import { UPKK_SUBJECTS } from "./upkk-data";
import { loadMiniProgress, miniBelumSiap } from "./mini-data";

export type BelumSiapKind = "misi" | "latihan" | "topik" | "simulasi" | "hafazan" | "mewarna" | "lukisan" | "mini";

export interface BelumSiapItem {
  kind: BelumSiapKind;
  /** Kunci unik untuk senarai (cth id misi / kunci topik). */
  key: string;
  /** Label mesra kanak-kanak (BM asas; UI setempatkan sebahagian). */
  label: string;
  /** Peratus siap 0–100. */
  pct: number;
  /** Tarikh aktif terakhir (ISO) atau null. */
  date: string | null;
  /** Butiran tambahan untuk label khas (ayat, minggu/hari). */
  week?: number;
  day?: number;
  ayat?: number;
  ayatTotal?: number;
  subject?: string;
  topic?: string;
  surahId?: string;
  pageId?: string;
  /** Permainan Mini yang separuh jalan (v1.4.0). */
  miniGame?: "susun" | "teka";
}

function subjectName(id: string): string {
  return UPKK_SUBJECTS.find((s) => s.id === id)?.label ?? id;
}

export function buildBelumSiap(progress: Progress): BelumSiapItem[] {
  const items: BelumSiapItem[] = [];

  // 1) Misi cuti yang dimulakan tetapi belum siap.
  const active = progress.cuti.activeMission;
  if (active) {
    const mission = missionById(active.missionId) ?? CUTI_MISSIONS.find((m) => m.id === active.missionId);
    if (mission && !progress.cuti.doneMissions[mission.id]) {
      const steps = mission.steps.length;
      const pct = Math.min(95, Math.max(5, Math.round((active.stepIdx / steps) * 100)));
      items.push({
        kind: "misi",
        key: `misi-${mission.id}`,
        label: mission.title.ms,
        pct,
        date: active.startedDate ?? null,
        week: mission.week,
        day: mission.day,
      });
    }
  }

  // 2) Set latihan yang belum habis dijawab.
  const ld = progress.latihDraft;
  if (ld && ld.answered < ld.total) {
    items.push({
      kind: "latihan",
      key: `latihan-${ld.subject}-${ld.topic}`,
      label: `${subjectName(ld.subject)} — ${ld.topic}`,
      pct: ld.total ? Math.round((ld.answered / ld.total) * 100) : 0,
      date: ld.date,
      subject: ld.subject,
      topic: ld.topic,
    });
  }

  // 3) Topik yang dicuba tetapi bawah 60% — perlu ulang santai.
  for (const [key, stat] of Object.entries(progress.upkk.topics)) {
    if (stat.total < 3) continue;
    const pct = Math.round((stat.correct / stat.total) * 100);
    if (pct >= 60) continue;
    const [subject, ...rest] = key.split("/");
    const topic = rest.join("/");
    items.push({
      kind: "topik",
      key: `topik-${key}`,
      label: `${subjectName(subject ?? "")} — ${topic}`,
      pct,
      date: stat.last ?? null,
      subject,
      topic,
    });
  }

  // 4) Simulasi yang dimulakan tetapi belum dihantar.
  const sd = progress.simDraft;
  if (sd) {
    const total = sd.answers.length;
    const answered = sd.answers.filter((a, i) => a !== null || sd.selfMarks[i] !== null).length;
    items.push({
      kind: "simulasi",
      key: `simulasi-${sd.subject}`,
      label: subjectName(sd.subject),
      pct: total ? Math.round((answered / total) * 100) : 0,
      date: sd.date,
      subject: sd.subject,
    });
  }

  // 5) Surah hafazan yang sedang diusahakan.
  for (const surah of SURAHS) {
    const rec = progress.hafazan.surah[surah.id];
    if (!rec || rec.status !== "sedang") continue;
    const ayat = Math.min(surah.ayatCount, rec.lastAyat ?? 0);
    items.push({
      kind: "hafazan",
      key: `hafazan-${surah.id}`,
      label: surah.name,
      pct: surah.ayatCount ? Math.round((ayat / surah.ayatCount) * 100) : 0,
      date: null,
      ayat,
      ayatTotal: surah.ayatCount,
      surahId: surah.id,
    });
  }

  // 6) Halaman mewarna yang separuh siap (yang lengkap keluar senarai).
  for (const [pageId, draft] of Object.entries(progress.seni.colourDrafts)) {
    const page = COLOUR_PAGES.find((p) => p.id === pageId);
    if (!page) continue;
    const filled = filledCount(draft.fills);
    if (filled === 0) continue;
    if (isPageComplete(pageId, draft.fills)) continue;
    items.push({
      kind: "mewarna",
      key: `mewarna-${pageId}`,
      label: page.title.ms,
      pct: Math.round((filled / page.regions.length) * 100),
      date: draft.date,
      pageId,
    });
  }

  // 7) Draf lukisan bebas yang tersimpan.
  const dd = progress.seni.drawDraft;
  if (dd && dd.strokes > 0) {
    items.push({
      kind: "lukisan",
      key: "lukisan-draf",
      label: "Lukisan bebas",
      pct: Math.min(90, 10 + dd.strokes * 8),
      date: dd.date,
    });
  }

  // 8) Permainan Mini yang dimulakan tetapi belum siap (Susun/Teka,
  // v1.4.0) — kemajuan disimpan dalam gj-mini-v1, bukan Progress.
  for (const m of miniBelumSiap(loadMiniProgress())) {
    items.push({
      kind: "mini",
      key: `mini-${m.game}`,
      label: m.game === "susun" ? "Susun Ayat Jawi" : "Teka Perkataan",
      pct: m.pct,
      date: m.date,
      miniGame: m.game,
    });
  }

  return items;
}

/** Baris ringkasan WhatsApp: "Belum siap: Misi Minggu 2 Hari 3 (60%), Hafazan Al-Fil (ayat 3/5)". */
export function belumSiapSummaryLine(items: BelumSiapItem[]): string | null {
  if (items.length === 0) return null;
  const priority: BelumSiapKind[] = ["misi", "hafazan", "simulasi", "latihan", "topik", "mini", "mewarna", "lukisan"];
  const ordered = [...items].sort((a, b) => priority.indexOf(a.kind) - priority.indexOf(b.kind));
  const parts = ordered.slice(0, 3).map((it) => {
    if (it.kind === "misi") return `Misi Minggu ${it.week} Hari ${it.day} (${it.pct}%)`;
    if (it.kind === "hafazan") return `Hafazan ${it.label} (ayat ${it.ayat}/${it.ayatTotal})`;
    if (it.kind === "simulasi") return `Simulasi ${it.label} (${it.pct}%)`;
    if (it.kind === "mini") return `Permainan Mini ${it.label} (${it.pct}%)`;
    return `${it.label} (${it.pct}%)`;
  });
  return `Belum siap: ${parts.join(", ")}`;
}
