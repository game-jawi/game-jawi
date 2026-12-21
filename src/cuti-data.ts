// Program Cuti Sekolah UPKK (Game Jawi v1.3.0) — laluan berpandu
// 4 minggu, 5 misi sehari (~15 minit), disusun daripada bank sedia ada:
// Latih Tubi UPKK (684 soalan), Hafazan, Amali Solat, Tajwid, Akhlak
// Terpuji dan Tiru Tulisan Jawi. Tiada kandungan baharu direka di sini;
// misi hanya menyusun semula bank mengikut topik.
//
// Peraturan santai: semua minggu boleh dibuka awal (intai dahulu),
// tiada kunci keras, tiada hukuman untuk hari yang tertinggal.

import type { CutiProgress } from "./api";
import { upkkQuestionsFor, type UpkkSubjectId } from "./upkk-data";
import { SURAHS, DOA_HARIAN, surahById } from "./hafazan-data";
import { AMALI_QUESTIONS } from "./amali-data";
import { TAJWID_QUESTIONS } from "./tajwid-data";
import { AKHLAK_SCENARIO_QUESTIONS, type AkhlakCategoryId } from "./akhlak-data";
import type { Lang } from "./i18n";

export interface TriText {
  ms: string;
  en: string;
  jw: string;
}

export function tri(t: TriText, lang: Lang): string {
  return lang === "en" ? t.en : lang === "jw" ? t.jw : t.ms;
}

export type CutiStepKind =
  | "latih"
  | "hafazan"
  | "doa"
  | "amali"
  | "tajwid"
  | "akhlak"
  | "tiru"
  | "simulasi"
  | "semak";

export interface CutiStep {
  id: string;
  kind: CutiStepKind;
  subject?: UpkkSubjectId;
  topic?: string;
  count?: number;
  surahId?: string;
  doaId?: string;
  akhlakCategory?: AkhlakCategoryId;
  tiruItemId?: string;
  minutes: number;
}

export interface CutiMission {
  id: string;
  week: number; // 1–4
  day: number; // 1–5
  title: TriText;
  focus: TriText;
  minutes: number;
  steps: CutiStep[];
}

export interface CutiWeek {
  week: number;
  title: TriText;
  theme: TriText;
  color: string;
}

export const CUTI_WEEKS: CutiWeek[] = [
  {
    week: 1,
    title: { ms: "Minggu 1", en: "Week 1", jw: "ميڠݢو ١" },
    theme: { ms: "Asas & Hafazan", en: "Foundations & Memorisation", jw: "اساس دان حفظن" },
    color: "#0e7a4f",
  },
  {
    week: 2,
    title: { ms: "Minggu 2", en: "Week 2", jw: "ميڠݢو ٢" },
    theme: { ms: "Akidah & Ibadah", en: "Creed & Worship", jw: "عقيدة دان عبادة" },
    color: "#1971c2",
  },
  {
    week: 3,
    title: { ms: "Minggu 3", en: "Week 3", jw: "ميڠݢو ٣" },
    theme: { ms: "Sirah, Adab & PCHI", en: "Sirah, Manners & Islamic Way of Life", jw: "سيرة، ادب دان ڤڠحياتن" },
    color: "#d9480f",
  },
  {
    week: 4,
    title: { ms: "Minggu 4", en: "Week 4", jw: "ميڠݢو ٤" },
    theme: {
      ms: "Jawi & Khat, Bahasa Arab + Simulasi Penuh",
      en: "Jawi & Calligraphy, Arabic + Full Simulation",
      jw: "جاوي دان خط، بهاس عرب + سيمولاسي ڤنوه",
    },
    color: "#7048e8",
  },
];

let stepSeq = 0;
function step(partial: Omit<CutiStep, "id" | "minutes"> & { minutes?: number }): CutiStep {
  stepSeq += 1;
  return { id: `s${stepSeq}`, minutes: 5, ...partial };
}

export const CUTI_MISSIONS: CutiMission[] = [
  // ── Minggu 1: Asas & Hafazan ──
  {
    id: "w1d1", week: 1, day: 1, minutes: 15,
    title: { ms: "Mula dengan Al-Fatihah", en: "Start with Al-Fatihah", jw: "مولا دڠن الفاتحة" },
    focus: { ms: "Hafazan Al-Fatihah, adab membaca al-Quran, tiru huruf Alif", en: "Al-Fatihah memorisation, Quran reading manners, trace Alif", jw: "حفظن الفاتحة، ادب ممباچ القرءان، تيرو حروف الف" },
    steps: [
      step({ kind: "hafazan", surahId: "al-fatihah", count: 3 }),
      step({ kind: "latih", subject: "quran", topic: "adab-quran", count: 4 }),
      step({ kind: "tiru", tiruItemId: "huruf-0", minutes: 4 }),
    ],
  },
  {
    id: "w1d2", week: 1, day: 2, minutes: 15,
    title: { ms: "Surah Al-Ikhlas & Doa Makan", en: "Surah Al-Ikhlas & Meal Dua", jw: "سورة الاخلاص دان دعا ماکن" },
    focus: { ms: "Hafazan Al-Ikhlas, soalan hafazan, doa makan", en: "Al-Ikhlas memorisation, hafazan questions, meal dua", jw: "حفظن الاخلاص، سوءالن حفظن، دعا ماکن" },
    steps: [
      step({ kind: "hafazan", surahId: "al-ikhlas", count: 3 }),
      step({ kind: "latih", subject: "quran", topic: "hafazan", count: 4 }),
      step({ kind: "doa", doaId: "doa-makan", minutes: 3 }),
    ],
  },
  {
    id: "w1d3", week: 1, day: 3, minutes: 15,
    title: { ms: "Dua Surah Perlindungan", en: "The Two Surahs of Protection", jw: "دوا سورة ڤرليندوڠن" },
    focus: { ms: "Al-Falaq dan An-Nas, hukum nun sakinah", en: "Al-Falaq and An-Nas, nun sakinah rules", jw: "الفلق دان الناس، حکوم نون ساکينة" },
    steps: [
      step({ kind: "hafazan", surahId: "al-falaq", count: 3 }),
      step({ kind: "hafazan", surahId: "an-nas", count: 3 }),
      step({ kind: "tajwid", topic: "nun-sakinah", count: 3 }),
    ],
  },
  {
    id: "w1d4", week: 1, day: 4, minutes: 15,
    title: { ms: "Doa Harian & Syukur", en: "Daily Duas & Gratitude", jw: "دعا هارين دان شكور" },
    focus: { ms: "Doa bangun tidur dan doa belajar, akhlak terhadap Allah", en: "Waking and study duas, character towards Allah", jw: "دعا باڠون تيدور دان دعا بلاجر، اخلاق ترهادڤ الله" },
    steps: [
      step({ kind: "doa", doaId: "doa-bangun-tidur", minutes: 3 }),
      step({ kind: "doa", doaId: "doa-belajar", minutes: 3 }),
      step({ kind: "akhlak", akhlakCategory: "allah", count: 3 }),
    ],
  },
  {
    id: "w1d5", week: 1, day: 5, minutes: 15,
    title: { ms: "Semak Hafazan Minggu 1", en: "Week 1 Hafazan Check", jw: "سيمق حفظن ميڠݢو ١" },
    focus: { ms: "Semak Al-Ikhlas, latih tubi Al-Quran, tiru perkataan Masjid", en: "Check Al-Ikhlas, Quran drills, trace the word Masjid", jw: "سيمق الاخلاص، لاتيه توبي القرءان، تيرو ڤرکاتاان مسجد" },
    steps: [
      step({ kind: "semak", surahId: "al-ikhlas", minutes: 5 }),
      step({ kind: "latih", subject: "quran", count: 5 }),
      step({ kind: "tiru", tiruItemId: "perkataan-11", minutes: 4 }),
    ],
  },
  // ── Minggu 2: Akidah & Ibadah ──
  {
    id: "w2d1", week: 2, day: 1, minutes: 15,
    title: { ms: "Rukun Iman", en: "Pillars of Faith", jw: "روکون ايمان" },
    focus: { ms: "Enam Rukun Iman dan akhlak terhadap Allah", en: "The six Pillars of Faith and character towards Allah", jw: "انم روکون ايمان دان اخلاق ترهادڤ الله" },
    steps: [
      step({ kind: "latih", subject: "aqidah", topic: "rukun-iman", count: 5 }),
      step({ kind: "akhlak", akhlakCategory: "allah", count: 3 }),
    ],
  },
  {
    id: "w2d2", week: 2, day: 2, minutes: 15,
    title: { ms: "Sifat Allah & Malaikat", en: "Allah's Attributes & Angels", jw: "صفة الله دان ملائکة" },
    focus: { ms: "Sifat 20 asas, malaikat dan rasul", en: "Core attributes of Allah, angels and messengers", jw: "صفة ٢٠ اساس، ملائکة دان رسول" },
    steps: [
      step({ kind: "latih", subject: "aqidah", topic: "sifat-allah", count: 4 }),
      step({ kind: "latih", subject: "aqidah", topic: "malaikat-rasul", count: 4 }),
    ],
  },
  {
    id: "w2d3", week: 2, day: 3, minutes: 15,
    title: { ms: "Wudhu Sempurna", en: "Perfect Wudhu", jw: "وضوء سمڤورنا" },
    focus: { ms: "Amali wudhu dan soalan ibadah wudhu", en: "Practical wudhu and wudhu questions", jw: "عملي وضوء دان سوءالن عبادة وضوء" },
    steps: [
      step({ kind: "amali", topic: "wudhu", count: 4 }),
      step({ kind: "latih", subject: "ibadah", topic: "wudhu", count: 4 }),
    ],
  },
  {
    id: "w2d4", week: 2, day: 4, minutes: 15,
    title: { ms: "Solat Lima Waktu", en: "The Five Daily Prayers", jw: "صلاة ليم وقتو" },
    focus: { ms: "Rukun solat, bacaan solat dan waktu solat fardu", en: "Prayer pillars, recitations and prayer times", jw: "روکون صلاة، باچاءن صلاة دان وقتو صلاة فرض" },
    steps: [
      step({ kind: "amali", topic: "rukun-solat", count: 4 }),
      step({ kind: "latih", subject: "ibadah", topic: "solat", count: 4 }),
      step({ kind: "amali", topic: "bacaan", count: 2, minutes: 3 }),
    ],
  },
  {
    id: "w2d5", week: 2, day: 5, minutes: 15,
    title: { ms: "Puasa, Zakat & Haji", en: "Fasting, Zakat & Hajj", jw: "ڤواسا، زکاة دان حج" },
    focus: { ms: "Puasa Ramadan, zakat dan ibadah haji", en: "Ramadan fasting, zakat and hajj", jw: "ڤواسا رمضان، زکاة دان عبادة حج" },
    steps: [
      step({ kind: "latih", subject: "ibadah", topic: "puasa", count: 3 }),
      step({ kind: "latih", subject: "ibadah", topic: "zakat", count: 3 }),
      step({ kind: "latih", subject: "ibadah", topic: "haji", count: 3 }),
    ],
  },
  // ── Minggu 3: Sirah, Adab & PCHI ──
  {
    id: "w3d1", week: 3, day: 1, minutes: 15,
    title: { ms: "Kelahiran & Kenabian", en: "Birth & Prophethood", jw: "کلاهيران دان کنبيان" },
    focus: { ms: "Kelahiran Nabi SAW dan wahyu pertama", en: "The Prophet's birth and the first revelation", jw: "کلاهيران نبي ﷺ دان وحيو ڤرتام" },
    steps: [
      step({ kind: "latih", subject: "sirah", topic: "kelahiran", count: 4 }),
      step({ kind: "latih", subject: "sirah", topic: "kenabian", count: 4 }),
    ],
  },
  {
    id: "w3d2", week: 3, day: 2, minutes: 15,
    title: { ms: "Hijrah ke Madinah", en: "The Hijrah to Madinah", jw: "هجرة ک مدينه" },
    focus: { ms: "Perjalanan hijrah dan akhlak terhadap Rasulullah", en: "The hijrah journey and love for the Prophet", jw: "ڤرجالنن هجرة دان اخلاق ترهادڤ رسول الله" },
    steps: [
      step({ kind: "latih", subject: "sirah", topic: "hijrah", count: 5 }),
      step({ kind: "akhlak", akhlakCategory: "rasul", count: 3 }),
    ],
  },
  {
    id: "w3d3", week: 3, day: 3, minutes: 15,
    title: { ms: "Peperangan & Fathu Makkah", en: "Battles & the Opening of Makkah", jw: "ڤڤراڠن دان فتح مکه" },
    focus: { ms: "Badar, Uhud, Khandak, Fathu Makkah dan kewafatan Nabi SAW", en: "Badr, Uhud, Khandaq, the Opening of Makkah and the Prophet's passing", jw: "بدر، احد، خندق، فتح مکه دان کوفاتن نبي ﷺ" },
    steps: [
      step({ kind: "latih", subject: "sirah", topic: "ghazwah", count: 5 }),
      step({ kind: "latih", subject: "sirah", topic: "wafat", count: 3 }),
    ],
  },
  {
    id: "w3d4", week: 3, day: 4, minutes: 15,
    title: { ms: "Adab Ibu Bapa & Guru", en: "Manners with Parents & Teachers", jw: "ادب ايبو باڤ دان ݢورو" },
    focus: { ms: "Berbakti kepada ibu bapa dan menghormati guru", en: "Kindness to parents and respect for teachers", jw: "بربقتي کڤد ايبو باڤ دان مڠحورمتي ݢورو" },
    steps: [
      step({ kind: "latih", subject: "adab", topic: "adab-ibubapa", count: 3 }),
      step({ kind: "latih", subject: "adab", topic: "adab-guru", count: 3 }),
      step({ kind: "akhlak", akhlakCategory: "ibubapa", count: 3 }),
    ],
  },
  {
    id: "w3d5", week: 3, day: 5, minutes: 15,
    title: { ms: "Cara Hidup Islam", en: "The Islamic Way of Life", jw: "چارا هيدوڤ اسلام" },
    focus: { ms: "Adab harian, solat berjemaah, kebersihan dan tolong-menolong", en: "Daily manners, congregational prayer, cleanliness and helping others", jw: "ادب هارين، صلاة برجماعة، کبرسيهن دان تولوڠ منولوڠ" },
    steps: [
      step({ kind: "latih", subject: "pchi", topic: "adab-harian", count: 3 }),
      step({ kind: "latih", subject: "pchi", topic: "solat-berjemaah", count: 2 }),
      step({ kind: "latih", subject: "pchi", topic: "kebersihan", count: 2 }),
      step({ kind: "akhlak", akhlakCategory: "orang", count: 3 }),
    ],
  },
  // ── Minggu 4: Jawi & Khat, Bahasa Arab + Simulasi ──
  {
    id: "w4d1", week: 4, day: 1, minutes: 15,
    title: { ms: "Huruf & Ejaan Jawi", en: "Jawi Letters & Spelling", jw: "حروف دان ايجاءن جاوي" },
    focus: { ms: "Huruf Jawi, ejaan dan tiru huruf Ba", en: "Jawi letters, spelling and trace Ba", jw: "حروف جاوي، ايجاءن دان تيرو حروف ب" },
    steps: [
      step({ kind: "latih", subject: "jawi", topic: "huruf", count: 4 }),
      step({ kind: "latih", subject: "jawi", topic: "ejaan", count: 4 }),
      step({ kind: "tiru", tiruItemId: "huruf-1", minutes: 4 }),
    ],
  },
  {
    id: "w4d2", week: 4, day: 2, minutes: 15,
    title: { ms: "Baca, Tulis & Khat", en: "Read, Write & Calligraphy", jw: "باچ، توليس دان خط" },
    focus: { ms: "Baca tulis Jawi, khat dan tiru perkataan Sekolah", en: "Jawi reading and writing, khat and trace Sekolah", jw: "باچ توليس جاوي، خط دان تيرو ڤرکاتاان سکوله" },
    steps: [
      step({ kind: "latih", subject: "jawi", topic: "baca-tulis", count: 4 }),
      step({ kind: "latih", subject: "jawi", topic: "khat", count: 3 }),
      step({ kind: "tiru", tiruItemId: "perkataan-10", minutes: 4 }),
    ],
  },
  {
    id: "w4d3", week: 4, day: 3, minutes: 15,
    title: { ms: "Bahasa Arab: Badan & Sekolah", en: "Arabic: Body & School", jw: "بهاس عرب: بادن دان سکوله" },
    focus: { ms: "Kosa kata anggota badan dan sekolah", en: "Body parts and school vocabulary", jw: "کوسا کات اڠݢوتا بادن دان سکوله" },
    steps: [
      step({ kind: "latih", subject: "arab", topic: "vocab-badan", count: 4 }),
      step({ kind: "latih", subject: "arab", topic: "vocab-sekolah", count: 4 }),
    ],
  },
  {
    id: "w4d4", week: 4, day: 4, minutes: 15,
    title: { ms: "Bahasa Arab: Keluarga & Nombor", en: "Arabic: Family & Numbers", jw: "بهاس عرب: کلوارݢ دان نومبور" },
    focus: { ms: "Kosa kata keluarga, nombor dan hukum mad", en: "Family and number vocabulary and mad rules", jw: "کوسا کات کلوارݢ، نومبور دان حکوم مد" },
    steps: [
      step({ kind: "latih", subject: "arab", topic: "vocab-keluarga", count: 4 }),
      step({ kind: "latih", subject: "arab", topic: "vocab-nombor", count: 4 }),
      step({ kind: "tajwid", topic: "mad", count: 3 }),
    ],
  },
  {
    id: "w4d5", week: 4, day: 5, minutes: 35,
    title: { ms: "Simulasi Penuh UPKK", en: "Full UPKK Simulation", jw: "سيمولاسي ڤنوه UPKK" },
    focus: { ms: "Satu kertas simulasi format JAKIM, semak Al-Fatihah, adab kawan", en: "One JAKIM-format simulation paper, Al-Fatihah check, manners with friends", jw: "ساتو کرتس سيمولاسي فورمت JAKIM، سيمق الفاتحة، ادب کاون" },
    steps: [
      step({ kind: "simulasi", minutes: 12 }),
      step({ kind: "semak", surahId: "al-fatihah", minutes: 4 }),
      step({ kind: "latih", subject: "adab", topic: "adab-kawan", count: 3 }),
    ],
  },
];

export function missionById(id: string): CutiMission | undefined {
  return CUTI_MISSIONS.find((m) => m.id === id);
}

export function missionsOfWeek(week: number): CutiMission[] {
  return CUTI_MISSIONS.filter((m) => m.week === week);
}

// ── Soalan misi (format seragam) ────────────────────────────────────────────
export interface MissionQ {
  id: string;
  subject: string;
  topic: string;
  prompt: string;
  options?: string[];
  answer?: number;
  items?: string[];
  explain: string;
}

function seededShuffle<T>(arr: readonly T[], seed: number): T[] {
  const a = [...arr];
  let s = (seed * 9301 + 49297) % 233280;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

function hafazanQuestions(surahId: string, count: number, seed: number): MissionQ[] {
  const surah = surahById(surahId);
  if (!surah || surah.ayat.length < 2) return [];
  const qs: MissionQ[] = [];
  const n = surah.ayat.length;
  // Ayat seterusnya
  const iNext = seed % (n - 1);
  const correctNext = surah.ayat[iNext + 1]!;
  const otherAyat = seededShuffle(
    SURAHS.flatMap((s) => s.ayat.map((a) => a.arab)).filter((a) => a !== correctNext.arab),
    seed + 7,
  ).slice(0, 3);
  const nextOpts = seededShuffle([correctNext.arab, ...otherAyat], seed + 11);
  qs.push({
    id: `cuti-haf-${surahId}-next`,
    subject: "quran",
    topic: "hafazan",
    prompt: `Dalam Surah ${surah.name}, ayat selepas "${surah.ayat[iNext]!.rumi}" ialah…`,
    options: nextOpts,
    answer: nextOpts.indexOf(correctNext.arab),
    explain: `Ayat seterusnya bermaksud: ${correctNext.meaning}`,
  });
  // Susun ayat
  const orderCount = Math.min(4, n);
  qs.push({
    id: `cuti-haf-${surahId}-order`,
    subject: "quran",
    topic: "hafazan",
    prompt: `Susun ayat-ayat Surah ${surah.name} ini mengikut urutan yang betul:`,
    items: surah.ayat.slice(0, orderCount).map((a) => a.arab),
    explain: `Urutan bacaan: ${surah.ayat.slice(0, orderCount).map((a) => a.rumi).join(" · ")}`,
  });
  // Maksud ayat
  const iMean = (seed + 2) % n;
  const meanAyat = surah.ayat[iMean]!;
  const otherMeanings = seededShuffle(
    surah.ayat.filter((_, j) => j !== iMean).map((a) => a.meaning),
    seed + 13,
  ).slice(0, 3);
  const meanOpts = seededShuffle([meanAyat.meaning, ...otherMeanings], seed + 17);
  qs.push({
    id: `cuti-haf-${surahId}-meaning`,
    subject: "quran",
    topic: "hafazan",
    prompt: `Maksud ayat "${meanAyat.arab}" (Surah ${surah.name}) ialah…`,
    options: meanOpts,
    answer: meanOpts.indexOf(meanAyat.meaning),
    explain: meanAyat.meaning,
  });
  // Bilangan ayat
  if (count >= 4) {
    const counts = seededShuffle([surah.ayatCount, surah.ayatCount + 1, Math.max(2, surah.ayatCount - 1), surah.ayatCount + 2], seed + 19);
    qs.push({
      id: `cuti-haf-${surahId}-count`,
      subject: "quran",
      topic: "hafazan",
      prompt: `Surah ${surah.name} mempunyai berapa ayat?`,
      options: counts.map((c) => `${c} ayat`),
      answer: counts.indexOf(surah.ayatCount),
      explain: `Surah ${surah.name} mempunyai ${surah.ayatCount} ayat. ${surah.note}`,
    });
  }
  return qs.slice(0, Math.max(1, count));
}

function doaQuestions(doaId: string, seed: number): MissionQ[] {
  const doa = DOA_HARIAN.find((d) => d.id === doaId);
  if (!doa) return [];
  const others = DOA_HARIAN.filter((d) => d.id !== doaId);
  const whenOpts = seededShuffle([doa.when, ...seededShuffle(others, seed + 3).slice(0, 3).map((d) => d.when)], seed + 5);
  const meanOpts = seededShuffle([doa.meaning, ...seededShuffle(others, seed + 7).slice(0, 3).map((d) => d.meaning)], seed + 9);
  return [
    {
      id: `cuti-doa-${doaId}-when`,
      subject: "quran",
      topic: "hafazan",
      prompt: `Doa "${doa.title}" (${doa.rumi}) dibaca apabila…`,
      options: whenOpts,
      answer: whenOpts.indexOf(doa.when),
      explain: `${doa.title} dibaca ${doa.when.toLowerCase()}.`,
    },
    {
      id: `cuti-doa-${doaId}-meaning`,
      subject: "quran",
      topic: "hafazan",
      prompt: `Maksud ${doa.title} ialah…`,
      options: meanOpts,
      answer: meanOpts.indexOf(doa.meaning),
      explain: doa.meaning,
    },
  ];
}

export function buildStepQuestions(stepDef: CutiStep, seed: number): MissionQ[] {
  const count = stepDef.count ?? 4;
  switch (stepDef.kind) {
    case "latih": {
      if (!stepDef.subject) return [];
      let pool = upkkQuestionsFor(stepDef.subject, stepDef.topic);
      if (pool.length < count) {
        const extra = upkkQuestionsFor(stepDef.subject).filter((q) => !pool.includes(q));
        pool = [...pool, ...extra];
      }
      return seededShuffle(pool, seed)
        .slice(0, count)
        .map((q) => ({
          id: `cuti-${q.id}`,
          subject: q.subject,
          topic: q.topic,
          prompt: q.prompt,
          options: q.options,
          answer: q.answer,
          items: q.items,
          explain: q.explain,
        }));
    }
    case "hafazan":
      return stepDef.surahId ? hafazanQuestions(stepDef.surahId, count, seed) : [];
    case "doa":
      return stepDef.doaId ? doaQuestions(stepDef.doaId, seed) : [];
    case "amali": {
      const pool = AMALI_QUESTIONS.filter((q) => !stepDef.topic || q.topic === stepDef.topic);
      return seededShuffle(pool, seed)
        .slice(0, count)
        .map((q) => ({
          id: `cuti-${q.id}`,
          subject: "amali",
          topic: q.topic,
          prompt: q.prompt,
          options: q.options,
          answer: q.answer,
          items: q.items,
          explain: q.explain,
        }));
    }
    case "tajwid": {
      const pool = TAJWID_QUESTIONS.filter((q) => !stepDef.topic || q.topic === stepDef.topic);
      return seededShuffle(pool, seed)
        .slice(0, count)
        .map((q) => ({
          id: `cuti-${q.id}`,
          subject: "quran",
          topic: "tajwid",
          prompt: q.prompt,
          options: q.options,
          answer: q.answer,
          explain: q.explain,
        }));
    }
    case "akhlak": {
      const pool = AKHLAK_SCENARIO_QUESTIONS.filter((q) => !stepDef.akhlakCategory || q.category === stepDef.akhlakCategory);
      return seededShuffle(pool, seed)
        .slice(0, count)
        .map((q) => ({
          id: `cuti-${q.id}`,
          subject: "adab",
          topic: q.category === "ibubapa" ? "adab-ibubapa" : q.category === "allah" ? "adab-allah" : q.category === "alam" ? "adab-alam" : "adab-kawan",
          prompt: q.scenario && !q.prompt.startsWith(q.scenario.slice(0, 24)) ? `${q.scenario} ${q.prompt}` : q.prompt,
          options: q.options,
          answer: q.answer,
          explain: q.explain,
        }));
    }
    default:
      return [];
  }
}

export function stepQuestionCount(stepDef: CutiStep): number {
  if (stepDef.kind === "tiru" || stepDef.kind === "simulasi" || stepDef.kind === "semak") return 0;
  return buildStepQuestions(stepDef, 1).length;
}

export function missionQuestionCount(mission: CutiMission): number {
  return mission.steps.reduce((a, s) => a + stepQuestionCount(s), 0);
}

// ── Tarikh & streak lembut ──────────────────────────────────────────────────
export function todayISO(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function addDaysISO(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y ?? 2000, (m ?? 1) - 1, d ?? 1);
  dt.setDate(dt.getDate() + days);
  return todayISO(dt);
}

// Streak lembut: hari berturut-turut yang berakhir hari ini atau semalam.
// Hari yang tertinggal tidak dihukum — streak hanya bermula semula.
export function currentStreak(activeDates: string[], today: string): number {
  const set = new Set(activeDates);
  let cursor = set.has(today) ? today : addDaysISO(today, -1);
  if (!set.has(cursor)) return 0;
  let streak = 0;
  while (set.has(cursor)) {
    streak += 1;
    cursor = addDaysISO(cursor, -1);
  }
  return streak;
}

export function withActiveDate(cuti: CutiProgress, date: string): CutiProgress {
  if (cuti.activeDates.includes(date)) return cuti;
  return { ...cuti, activeDates: [...cuti.activeDates, date].sort().slice(-400) };
}

// ── Kemajuan minggu & bintang ───────────────────────────────────────────────
export function weekProgress(cuti: CutiProgress, week: number): { done: number; total: number; pct: number } {
  const missions = missionsOfWeek(week);
  const done = missions.filter((m) => cuti.doneMissions[m.id]).length;
  return { done, total: missions.length, pct: missions.length ? Math.round((done / missions.length) * 100) : 0 };
}

export function totalMissionsDone(cuti: CutiProgress): number {
  return CUTI_MISSIONS.filter((m) => cuti.doneMissions[m.id]).length;
}

export function allMissionsDone(cuti: CutiProgress): boolean {
  return totalMissionsDone(cuti) >= CUTI_MISSIONS.length;
}

export function missionStarsTotal(cuti: CutiProgress): number {
  return Object.values(cuti.doneMissions).reduce((a, d) => a + d.stars, 0);
}

// Bintang misi (santai): siap sahaja dapat sekurang-kurangnya 1 bintang.
export function starsForScore(correct: number, total: number): number {
  if (total <= 0) return 3;
  const pct = correct / total;
  return pct >= 0.8 ? 3 : pct >= 0.5 ? 2 : 1;
}

// Misi seterusnya yang dicadangkan (misi pertama belum siap mengikut susunan).
export function nextMission(cuti: CutiProgress): CutiMission | null {
  return CUTI_MISSIONS.find((m) => !cuti.doneMissions[m.id]) ?? null;
}

// ── Misi harian (Misi hari ini) ─────────────────────────────────────────────
export interface DailyQuest {
  id: string;
  templateId: string;
  step: CutiStep;
  label: TriText;
}

interface DailyTemplate {
  id: string;
  step: Omit<CutiStep, "id" | "minutes">;
  label: TriText;
}

const DAILY_TEMPLATES: DailyTemplate[] = [
  { id: "dq-aqidah", step: { kind: "latih", subject: "aqidah", topic: "rukun-iman", count: 3 }, label: { ms: "3 soalan Rukun Iman", en: "3 Pillars of Faith questions", jw: "٣ سوءالن روکون ايمان" } },
  { id: "dq-ikhlas", step: { kind: "hafazan", surahId: "al-ikhlas", count: 3 }, label: { ms: "Hafazan Al-Ikhlas", en: "Al-Ikhlas memorisation", jw: "حفظن الاخلاص" } },
  { id: "dq-akhlak-ibu", step: { kind: "akhlak", akhlakCategory: "ibubapa", count: 3 }, label: { ms: "Akhlak terhadap ibu bapa", en: "Kindness to parents", jw: "اخلاق ترهادڤ ايبو باڤ" } },
  { id: "dq-solat", step: { kind: "latih", subject: "ibadah", topic: "solat", count: 3 }, label: { ms: "3 soalan solat", en: "3 prayer questions", jw: "٣ سوءالن صلاة" } },
  { id: "dq-tajwid", step: { kind: "tajwid", topic: "nun-sakinah", count: 3 }, label: { ms: "Tajwid nun sakinah", en: "Nun sakinah tajwid", jw: "تجوید نون ساکينة" } },
  { id: "dq-sirah", step: { kind: "latih", subject: "sirah", topic: "hijrah", count: 3 }, label: { ms: "3 soalan hijrah", en: "3 hijrah questions", jw: "٣ سوءالن هجرة" } },
  { id: "dq-falaq", step: { kind: "hafazan", surahId: "al-falaq", count: 3 }, label: { ms: "Hafazan Al-Falaq", en: "Al-Falaq memorisation", jw: "حفظن الفلق" } },
  { id: "dq-wudhu", step: { kind: "amali", topic: "wudhu", count: 3 }, label: { ms: "Amali wudhu", en: "Practical wudhu", jw: "عملي وضوء" } },
  { id: "dq-jawi", step: { kind: "latih", subject: "jawi", topic: "ejaan", count: 3 }, label: { ms: "3 soalan ejaan Jawi", en: "3 Jawi spelling questions", jw: "٣ سوءالن ايجاءن جاوي" } },
  { id: "dq-akhlak-kawan", step: { kind: "akhlak", akhlakCategory: "orang", count: 3 }, label: { ms: "Akhlak terhadap kawan", en: "Kindness to friends", jw: "اخلاق ترهادڤ کاون" } },
  { id: "dq-arab", step: { kind: "latih", subject: "arab", topic: "vocab-sekolah", count: 3 }, label: { ms: "Bahasa Arab: sekolah", en: "Arabic: school words", jw: "بهاس عرب: سکوله" } },
  { id: "dq-nasr", step: { kind: "hafazan", surahId: "an-nasr", count: 3 }, label: { ms: "Hafazan An-Nasr", en: "An-Nasr memorisation", jw: "حفظن النصر" } },
  { id: "dq-pchi", step: { kind: "latih", subject: "pchi", topic: "kebersihan", count: 3 }, label: { ms: "PCHI: kebersihan", en: "PCHI: cleanliness", jw: "ڤڠحياتن: کبرسيهن" } },
  { id: "dq-makhraj", step: { kind: "tajwid", topic: "makhraj", count: 3 }, label: { ms: "Tajwid makhraj", en: "Makhraj tajwid", jw: "تجوید مخرج" } },
  { id: "dq-doa", step: { kind: "doa", doaId: "doa-belajar" }, label: { ms: "Doa belajar", en: "Study dua", jw: "دعا بلاجر" } },
];

function hashDate(iso: string): number {
  let h = 0;
  for (let i = 0; i < iso.length; i++) h = (h * 31 + iso.charCodeAt(i)) >>> 0;
  return h;
}

// Tiga misi harian yang sama untuk semua pemain pada tarikh yang sama.
export function dailyQuestsFor(dateISO: string): DailyQuest[] {
  const h = hashDate(dateISO);
  const picked: DailyTemplate[] = [];
  const used = new Set<number>();
  let cursor = h % DAILY_TEMPLATES.length;
  while (picked.length < 3) {
    if (!used.has(cursor)) {
      used.add(cursor);
      picked.push(DAILY_TEMPLATES[cursor]!);
    }
    cursor = (cursor + 5) % DAILY_TEMPLATES.length;
  }
  return picked.map((tpl, i) => ({
    id: `${dateISO}:${tpl.id}`,
    templateId: tpl.id,
    step: { ...tpl.step, id: `dq-${dateISO}-${i}`, minutes: 3 },
    label: tpl.label,
  }));
}

export const DAILY_BONUS_STARS = 3;
export const DAILY_BONUS_COINS = 15;
