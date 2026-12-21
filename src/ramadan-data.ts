// Modul Ramadan (v1.8.0): Diari Puasa Anak + Doa Harian Ramadan.
//
// - Penukaran tarikh Hijri tabular (kalendar sivil/aritmetik) dikira
//   tempatan, berfungsi offline. 1 Ramadan sebenar diumumkan JAKIM
//   berdasarkan rukyah — ibu bapa boleh laras ofset ±1 hari dalam
//   Laporan Ibu Bapa supaya kalendar diari ikut pengumuman rasmi.
// - Waktu imsak & berbuka diambil daripada enjin waktu solat yang sama
//   dengan peringatan solat (solat-data): imsak = Subuh − 10 minit,
//   berbuka = Maghrib.
// - Diari puasa lembut: puasa penuh / separuh hari / tidak puasa.
//   Tiada hukuman, tiada rasa bersalah — setiap tanda dapat galakan.
// - 30 kad doa harian Ramadan: teks Arab pendek yang masyhur sahaja
//   (al-Quran / hadis sahih-hasan), transliterasi, maksud BM/EN dan
//   penerangan ringkas. Teks sahaja (tiada audio).

import type { Lang } from "./i18n";
import { cityById, dateKey, prayerTimesFor, type SolatProgress } from "./solat-data";

// ── Penukaran Hijri tabular ─────────────────────────────────────────────────

export interface HijriDate {
  day: number;
  month: number; // 1 Muharam … 9 Ramadan … 12 Zulhijjah
  year: number;
}

export const HIJRI_MONTHS: Record<Lang, string[]> = {
  ms: ["Muharam", "Safar", "Rabiulawal", "Rabiulakhir", "Jamadilawal", "Jamadilakhir", "Rejab", "Syaaban", "Ramadan", "Syawal", "Zulkaedah", "Zulhijjah"],
  en: ["Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Thani", "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhu al-Qa'dah", "Dhu al-Hijjah"],
  jw: ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"],
};

function gregToJdn(y: number, m: number, d: number): number {
  const a = Math.floor((14 - m) / 12);
  const y2 = y + 4800 - a;
  const m2 = m + 12 * a - 3;
  return d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
}

function jdnToGreg(jdn: number): { y: number; m: number; d: number } {
  let l = jdn + 68569;
  const n = Math.floor((4 * l) / 146097);
  l = l - Math.floor((146097 * n + 3) / 4);
  const i = Math.floor((4000 * (l + 1)) / 1461001);
  l = l - Math.floor((1461 * i) / 4) + 31;
  const j = Math.floor((80 * l) / 2447);
  const d = l - Math.floor((2447 * j) / 80);
  l = Math.floor(j / 11);
  const m = j + 2 - 12 * l;
  const y = 100 * (n - 49) + i + l;
  return { y, m, d };
}

function jdnToHijri(jdn: number): HijriDate {
  let l = jdn - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
  const month = Math.floor((24 * l) / 709);
  const day = l - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { day, month, year };
}

function hijriToJdn(y: number, m: number, d: number): number {
  return d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) + 1948439;
}

/** Tarikh Hijri tabular bagi tarikh Gregorian (tanpa ofset JAKIM). */
export function gregToHijri(date: Date): HijriDate {
  return jdnToHijri(gregToJdn(date.getFullYear(), date.getMonth() + 1, date.getDate()));
}

/** Tarikh Gregorian bagi tarikh Hijri tabular (tengah hari tempatan). */
export function hijriToGreg(h: HijriDate): Date {
  const g = jdnToGreg(hijriToJdn(h.year, h.month, h.day));
  return new Date(g.y, g.m - 1, g.d, 12, 0, 0, 0);
}

// ── Tetingkap Ramadan ───────────────────────────────────────────────────────

export interface RamadanWindow {
  hijriYear: number;
  start: Date; // 1 Ramadan (selepas ofset), tengah hari tempatan
  end: Date; // hari ke-30
}

const DAY_MS = 86400000;

function atNoon(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12, 0, 0, 0);
}

function addDays(d: Date, n: number): Date {
  const out = new Date(d.getTime());
  out.setDate(out.getDate() + n);
  return out;
}

/** Tetingkap Ramadan bagi tahun Hijri tertentu, dengan ofset JAKIM (−1..+1). */
export function ramadanWindow(hijriYear: number, offset: number): RamadanWindow {
  const start = addDays(hijriToGreg({ day: 1, month: 9, year: hijriYear }), offset);
  return { hijriYear, start, end: addDays(start, 29) };
}

/**
 * Tetingkap yang dipaparkan sekarang: Ramadan semasa jika sedang berlangsung;
 * Ramadan yang baru tamat (dalam 60 hari) supaya sijil & laporan kekal nampak;
 * jika tidak, Ramadan akan datang.
 */
export function displayWindow(now: Date, offset: number): RamadanWindow {
  const today = atNoon(now);
  const hYear = gregToHijri(addDays(today, -offset)).year;
  for (const y of [hYear - 1, hYear, hYear + 1]) {
    const w = ramadanWindow(y, offset);
    if (today >= w.start && today <= w.end) return w;
  }
  const last = ramadanWindow(hYear, offset);
  if (today > last.end && today.getTime() - last.end.getTime() <= 60 * DAY_MS) return last;
  const prev = ramadanWindow(hYear - 1, offset);
  if (today > prev.end && today.getTime() - prev.end.getTime() <= 60 * DAY_MS) return prev;
  return today < last.start ? last : ramadanWindow(hYear + 1, offset);
}

/** Ramadan terakhir yang telah bermula (untuk sijil selepas bulan tamat). */
export function lastRamadanWindow(now: Date, offset: number): RamadanWindow {
  const today = atNoon(now);
  const hYear = gregToHijri(addDays(today, -offset)).year;
  const cur = ramadanWindow(hYear, offset);
  return today >= cur.start ? cur : ramadanWindow(hYear - 1, offset);
}

/** Hari Ramadan (1–30) bagi tarikh, atau null jika bukan Ramadan. */
export function ramadanDayOf(date: Date, offset: number): number | null {
  const h = gregToHijri(addDays(atNoon(date), -offset));
  return h.month === 9 ? h.day : null;
}

export function isRamadan(date: Date, offset: number): boolean {
  return ramadanDayOf(date, offset) !== null;
}

/** Bilangan hari menuju 1 Ramadan seterusnya (0 jika sedang Ramadan). */
export function daysToRamadan(now: Date, offset: number): number {
  if (isRamadan(now, offset)) return 0;
  const w = displayWindow(now, offset);
  const today = atNoon(now);
  if (today < w.start) return Math.round((w.start.getTime() - today.getTime()) / DAY_MS);
  const next = ramadanWindow(w.hijriYear + 1, offset);
  return Math.round((next.start.getTime() - today.getTime()) / DAY_MS);
}

/** Tarikh Hijri paparan (mengambil kira ofset pengumuman JAKIM). */
export function displayHijri(date: Date, offset: number): HijriDate {
  return gregToHijri(addDays(atNoon(date), -offset));
}

// ── Waktu sahur & berbuka (enjin solat yang sama) ───────────────────────────

export interface RamadanTimes {
  imsak: number; // minit dari tengah malam
  subuh: number;
  maghrib: number; // waktu berbuka
}

export function ramadanTimesFor(date: Date, solat: SolatProgress): RamadanTimes {
  const city = cityById(solat.city);
  const tz = -date.getTimezoneOffset() / 60;
  const t = prayerTimesFor(date, city.lat, city.lng, tz);
  return { imsak: t.subuh - 10, subuh: t.subuh, maghrib: t.maghrib };
}

/** Minit menuju berbuka hari ini; negatif jika sudah lepas Maghrib. */
export function minutesToIftar(now: Date, solat: SolatProgress): number {
  const t = ramadanTimesFor(now, solat);
  return t.maghrib - (now.getHours() * 60 + now.getMinutes());
}

// ── Progres diari puasa ─────────────────────────────────────────────────────

export type PuasaMark = "penuh" | "separuh" | "tidak";

export interface RamadanProgress {
  enabled: boolean; // ibu bapa boleh matikan modul
  startOffset: number; // larasan 1 Ramadan ikut pengumuman JAKIM: −1, 0, +1
  log: Record<string, PuasaMark>; // kunci yyyy-mm-dd -> tanda puasa
  doaRead: string[]; // id kad doa yang sudah dibaca
  sunatLog: Record<string, true>; // log puasa sunat Isnin/Khamis (mod persediaan)
  certName: string; // nama pada sijil (kosong = nama akaun)
}

export const freshRamadan = (): RamadanProgress => ({
  enabled: true,
  startOffset: 0,
  log: {},
  doaRead: [],
  sunatLog: {},
  certName: "",
});

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function normalizeRamadan(p: Partial<RamadanProgress> | undefined): RamadanProgress {
  const base = freshRamadan();
  if (!p || typeof p !== "object") return base;
  const log: Record<string, PuasaMark> = {};
  if (p.log && typeof p.log === "object") {
    for (const [k, v] of Object.entries(p.log)) {
      if (DATE_KEY_RE.test(k) && (v === "penuh" || v === "separuh" || v === "tidak")) log[k] = v;
    }
  }
  const sunatLog: Record<string, true> = {};
  if (p.sunatLog && typeof p.sunatLog === "object") {
    for (const k of Object.keys(p.sunatLog)) {
      if (DATE_KEY_RE.test(k)) sunatLog[k] = true;
    }
  }
  const offset = Math.round(Number(p.startOffset) || 0);
  return {
    enabled: p.enabled !== false,
    startOffset: Math.max(-1, Math.min(1, offset)),
    log,
    doaRead: Array.isArray(p.doaRead) ? [...new Set(p.doaRead.filter((x) => typeof x === "string"))].slice(0, 60) : [],
    sunatLog,
    certName: typeof p.certName === "string" ? p.certName.slice(0, 60) : "",
  };
}

export function markPuasa(r: RamadanProgress, key: string, mark: PuasaMark): RamadanProgress {
  return { ...r, log: { ...r.log, [key]: mark } };
}

export function unmarkPuasa(r: RamadanProgress, key: string): RamadanProgress {
  const log = { ...r.log };
  delete log[key];
  return { ...r, log };
}

export interface RamadanCounts {
  penuh: number;
  separuh: number;
  tidak: number;
  stars: number; // penuh + separuh
}

export function ramadanCounts(r: RamadanProgress, w: RamadanWindow): RamadanCounts {
  let penuh = 0;
  let separuh = 0;
  let tidak = 0;
  for (let i = 0; i < 30; i++) {
    const mark = r.log[dateKey(addDays(w.start, i))];
    if (mark === "penuh") penuh++;
    else if (mark === "separuh") separuh++;
    else if (mark === "tidak") tidak++;
  }
  return { penuh, separuh, tidak, stars: penuh + separuh };
}

/**
 * Rentetan hari berpuasa berturut-turut sehingga hari ini (atau semalam
 * jika hari ini belum ditanda). Hari "tidak" atau hari lepas tanpa tanda
 * menghentikan rentetan — tetapi tiada hukuman, sekadar kiraan galakan.
 */
export function ramadanStreak(r: RamadanProgress, now: Date, offset: number): number {
  const todayDay = ramadanDayOf(now, offset);
  if (todayDay === null) return 0;
  const w = ramadanWindow(displayHijri(now, offset).year, offset);
  let streak = 0;
  for (let d = todayDay; d >= 1; d--) {
    const mark = r.log[dateKey(addDays(w.start, d - 1))];
    if (mark === "penuh" || mark === "separuh") streak++;
    else if (d === todayDay && mark === undefined) continue; // hari ini belum ditanda
    else break;
  }
  return streak;
}

export interface RamadanWeekSummary {
  penuh: number;
  separuh: number;
  tidak: number;
  marked: number;
}

/** Ringkasan 7 hari terakhir untuk Laporan Ibu Bapa. */
export function ramadanWeekSummary(r: RamadanProgress, now: Date): RamadanWeekSummary {
  let penuh = 0;
  let separuh = 0;
  let tidak = 0;
  for (let i = 6; i >= 0; i--) {
    const mark = r.log[dateKey(addDays(atNoon(now), -i))];
    if (mark === "penuh") penuh++;
    else if (mark === "separuh") separuh++;
    else if (mark === "tidak") tidak++;
  }
  return { penuh, separuh, tidak, marked: penuh + separuh + tidak };
}

export function markDoaRead(r: RamadanProgress, doaId: string): RamadanProgress {
  if (r.doaRead.includes(doaId)) return r;
  return { ...r, doaRead: [...r.doaRead, doaId] };
}

/** Isnin (1) atau Khamis (4) — hari puasa sunat mingguan. */
export function isSunatDay(date: Date): boolean {
  const d = date.getDay();
  return d === 1 || d === 4;
}

export function toggleSunat(r: RamadanProgress, key: string): RamadanProgress {
  const sunatLog = { ...r.sunatLog };
  if (sunatLog[key]) delete sunatLog[key];
  else sunatLog[key] = true;
  return { ...r, sunatLog };
}

/** Sijil layak apabila hari ke-30 dicapai, atau selepas Ramadan jika ada tanda diari. */
export function certEligible(r: RamadanProgress, now: Date, offset: number): boolean {
  const today = atNoon(now);
  const w = lastRamadanWindow(now, offset);
  if (today < w.start) return false;
  if (today >= w.end) return ramadanCounts(r, w).stars + ramadanCounts(r, w).tidak > 0;
  return ramadanDayOf(now, offset) === 30;
}

export const PUASA_ENCOURAGE: Record<Lang, Record<PuasaMark, string>> = {
  ms: {
    penuh: "MasyaAllah, puasa penuh hari ini! Allah sayang hamba yang sabar berpuasa. Teruskan usaha hebat ini.",
    separuh: "Bagus, berpuasa separuh hari pun satu usaha yang baik. Badan kecil perlukan tenaga — esok kita cuba lagi, insyaAllah.",
    tidak: "Tidak mengapa. Hari ini rehat dan makan secukupnya supaya badan kuat. Esok kita cuba lagi bersama-sama.",
  },
  en: {
    penuh: "MashaAllah, a full fast today! Allah loves those who fast with patience. Keep up the wonderful effort.",
    separuh: "Well done — fasting half the day is a good effort too. Small bodies need energy. We will try again tomorrow, inshaAllah.",
    tidak: "That is alright. Rest and eat well today so your body stays strong. We will try again together tomorrow.",
  },
  jw: {
    penuh: "ماشاءالله، ڤواس ڤنوه هاري اين! الله سايڠ همب يڠ صبر برڤواس. تروسکن اوسها هيبت اين.",
    separuh: "باݢوس، برڤواس سڤاروه هاري ڤون ساتو اوسها يڠ باءيق. بادن کچيل ڤرلوکن تناݢ — ايسوق کيت چوبا لاݢي، إن شاء الله.",
    tidak: "تيدق مڠاڤ. هاري اين ريحة دان ماکن سچوکوڤڽ سوڤاي بادن کوات. ايسوق کيت چوبا لاݢي برسام-سام.",
  },
};

// ── 30 kad Doa Harian Ramadan ───────────────────────────────────────────────
// Teks Arab pendek yang masyhur sahaja (al-Quran / hadis). Maksud ialah
// terjemahan ringkas untuk kanak-kanak; penerangan ialah parafrasa lembut.

export interface DoaCard {
  id: string;
  day: number; // 1–30
  title: Record<Lang, string>;
  arabic: string;
  transliteration: string;
  meaningMs: string;
  meaningEn: string;
  explainMs: string;
  explainEn: string;
  source: string;
}

export const DOA_RAMADAN: DoaCard[] = [
  {
    id: "anak-bulan",
    day: 1,
    title: { ms: "Doa Melihat Anak Bulan", en: "Dua on Seeing the Crescent", jw: "دعاء مليهت انق بولن" },
    arabic: "اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالْيُمْنِ وَالْإِيمَانِ وَالسَّلَامَةِ وَالْإِسْلَامِ، رَبِّي وَرَبُّكَ اللَّهُ",
    transliteration: "Allahumma ahillahu 'alaina bil-yumni wal-iman, was-salamati wal-Islam, Rabbi wa Rabbukallah.",
    meaningMs: "Ya Allah, jadikanlah anak bulan ini terbit ke atas kami dengan keberkatan dan keimanan, keselamatan dan Islam. Tuhanku dan Tuhanmu ialah Allah.",
    meaningEn: "O Allah, let this crescent rise over us with blessing and faith, safety and Islam. My Lord and your Lord is Allah.",
    explainMs: "Apabila anak bulan Ramadan kelihatan, kita berdoa supaya bulan ini membawa keberkatan, iman yang kuat dan keselamatan untuk semua.",
    explainEn: "When the Ramadan crescent appears, we ask Allah to make this month full of blessing, strong faith and safety for everyone.",
    source: "Hadis riwayat at-Tirmizi",
  },
  {
    id: "niat-puasa",
    day: 2,
    title: { ms: "Niat Puasa Ramadan", en: "Intention for Fasting Ramadan", jw: "نية ڤواس رمضان" },
    arabic: "نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ فَرْضِ شَهْرِ رَمَضَانَ هَذِهِ السَّنَةِ لِلَّهِ تَعَالَى",
    transliteration: "Nawaitu sauma ghadin 'an ada'i fardhi shahri Ramadhana hadzihis-sanati lillahi ta'ala.",
    meaningMs: "Sahaja aku berpuasa esok hari untuk menunaikan fardu bulan Ramadan tahun ini kerana Allah Taala.",
    meaningEn: "I intend to fast tomorrow to fulfil the obligation of the month of Ramadan this year for Allah the Exalted.",
    explainMs: "Niat yang sebenar ialah niat di dalam hati sebelum Subuh. Lafaz ini membantu kita mengingati niat itu setiap malam Ramadan.",
    explainEn: "The real intention is made in the heart before Fajr. Saying these words helps us remember that intention every night of Ramadan.",
    source: "Lafaz niat puasa Ramadan (niat di dalam hati sebelum Subuh)",
  },
  {
    id: "sahur",
    day: 3,
    title: { ms: "Doa Sebelum Sahur", en: "Dua Before Sahur", jw: "دعاء سبلوم سحور" },
    arabic: "بِسْمِ اللَّهِ وَعَلَى بَرَكَةِ اللَّهِ",
    transliteration: "Bismillahi wa 'ala barakatillah.",
    meaningMs: "Dengan nama Allah dan atas keberkatan Allah.",
    meaningEn: "In the name of Allah and upon the blessing of Allah.",
    explainMs: "Kita mulakan sahur dengan nama Allah. Sahur itu berkat — ia memberi tenaga untuk berpuasa sepanjang hari.",
    explainEn: "We begin sahur with Allah's name. Sahur is blessed — it gives us energy to fast through the day.",
    source: "Hadis riwayat Abu Dawud dan at-Tirmizi",
  },
  {
    id: "berbuka",
    day: 4,
    title: { ms: "Doa Berbuka Puasa", en: "Dua for Breaking the Fast", jw: "دعاء بربوک ڤواس" },
    arabic: "ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ",
    transliteration: "Dzahabaz-zhama'u wabtallatil-'uruqu wa tsabatal-ajru in sya' Allah.",
    meaningMs: "Telah hilang dahaga, urat-urat telah basah, dan pahala telah tetap, insyaAllah.",
    meaningEn: "The thirst has gone, the veins are moistened, and the reward is confirmed, if Allah wills.",
    explainMs: "Doa ini dibaca selepas berbuka dengan tamar atau air. Kita bersyukur kerana Allah memberi rezeki dan pahala puasa.",
    explainEn: "This dua is read after breaking the fast with dates or water. We thank Allah for His provision and the reward of fasting.",
    source: "Hadis riwayat Abu Dawud",
  },
  {
    id: "selepas-makan",
    day: 5,
    title: { ms: "Doa Selepas Makan", en: "Dua After Eating", jw: "دعاء سلڤس ماکن" },
    arabic: "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ",
    transliteration: "Alhamdu lillahil-ladzi at'amani hadza wa razaqanihi min ghairi haulin minni wa la quwwah.",
    meaningMs: "Segala puji bagi Allah yang memberi aku makan ini dan mengurniakan rezeki ini kepadaku tanpa daya dan kekuatan daripadaku.",
    meaningEn: "All praise is for Allah who fed me this and provided it for me without any power or strength from me.",
    explainMs: "Setiap suapan makanan ialah rezeki daripada Allah. Doa ini mengajar kita bersyukur selepas makan.",
    explainEn: "Every bite of food is provision from Allah. This dua teaches us to be grateful after eating.",
    source: "Hadis riwayat at-Tirmizi dan Abu Dawud",
  },
  {
    id: "pagi",
    day: 6,
    title: { ms: "Doa Pagi Hari", en: "Morning Dua", jw: "دعاء ڤاݢي هاري" },
    arabic: "اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ",
    transliteration: "Allahumma bika asbahna wa bika amsaina wa bika nahya wa bika namutu wa ilaikan-nusyur.",
    meaningMs: "Ya Allah, dengan-Mu kami memasuki pagi, dengan-Mu kami memasuki petang, dengan-Mu kami hidup, dengan-Mu kami mati, dan kepada-Mu kami dibangkitkan.",
    meaningEn: "O Allah, by You we enter the morning and by You we enter the evening; by You we live and by You we die, and to You is the resurrection.",
    explainMs: "Doa pagi ini mengingatkan kita bahawa hidup kita di tangan Allah. Mulakan hari puasa dengan hati yang ingat kepada-Nya.",
    explainEn: "This morning dua reminds us that our lives are in Allah's hands. Begin the fasting day with a heart that remembers Him.",
    source: "Hadis riwayat at-Tirmizi",
  },
  {
    id: "petang",
    day: 7,
    title: { ms: "Doa Petang Hari", en: "Evening Dua", jw: "دعاء ڤتڠ هاري" },
    arabic: "اللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ أَصْبَحْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ",
    transliteration: "Allahumma bika amsaina wa bika asbahna wa bika nahya wa bika namutu wa ilaikal-masir.",
    meaningMs: "Ya Allah, dengan-Mu kami memasuki petang, dengan-Mu kami memasuki pagi, dengan-Mu kami hidup, dengan-Mu kami mati, dan kepada-Mu tempat kembali.",
    meaningEn: "O Allah, by You we enter the evening and by You we enter the morning; by You we live and by You we die, and to You is the return.",
    explainMs: "Menjelang berbuka, kita berdoa dengan hati yang tenang — tidak lama lagi kita akan berbuka dengan rezeki Allah.",
    explainEn: "As iftar approaches, we make dua with a calm heart — soon we will break our fast with Allah's provision.",
    source: "Hadis riwayat at-Tirmizi",
  },
  {
    id: "ibu-bapa",
    day: 8,
    title: { ms: "Doa untuk Ibu Bapa", en: "Dua for Parents", jw: "دعاء اونتوق ايبو باڤ" },
    arabic: "رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا",
    transliteration: "Rabbir-hamhuma kama rabbayani saghira.",
    meaningMs: "Wahai Tuhanku, sayangilah kedua-dua ibu bapaku sebagaimana mereka menyayangiku ketika aku kecil.",
    meaningEn: "My Lord, have mercy on my parents just as they cared for me when I was small.",
    explainMs: "Ibu bapa menjaga kita sejak kecil. Ramadan ialah masa terbaik mendoakan mereka setiap hari.",
    explainEn: "Our parents have cared for us since we were small. Ramadan is the best time to pray for them every day.",
    source: "Al-Quran, Surah al-Isra' 17:24",
  },
  {
    id: "ilmu",
    day: 9,
    title: { ms: "Doa Mohon Ilmu", en: "Dua for Knowledge", jw: "دعاء موهون علمو" },
    arabic: "رَبِّ زِدْنِي عِلْمًا",
    transliteration: "Rabbi zidni 'ilma.",
    meaningMs: "Wahai Tuhanku, tambahkanlah ilmuku.",
    meaningEn: "My Lord, increase me in knowledge.",
    explainMs: "Doa pendek ini diajar Allah kepada Nabi Muhammad SAW. Kita baca sebelum belajar supaya Allah mudahkan kita memahami pelajaran.",
    explainEn: "Allah taught this short dua to Prophet Muhammad SAW. We read it before studying so Allah helps us understand our lessons.",
    source: "Al-Quran, Surah Taha 20:114",
  },
  {
    id: "keampunan",
    day: 10,
    title: { ms: "Doa Mohon Keampunan", en: "Dua for Forgiveness", jw: "دعاء موهون کامڤونن" },
    arabic: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
    transliteration: "Astaghfirullah wa atubu ilaih.",
    meaningMs: "Aku memohon ampun kepada Allah dan aku bertaubat kepada-Nya.",
    meaningEn: "I seek Allah's forgiveness and I repent to Him.",
    explainMs: "Nabi Muhammad SAW beristighfar banyak kali setiap hari. Di bulan Ramadan, kita perbanyakkan istighfar supaya hati bersih.",
    explainEn: "Prophet Muhammad SAW sought forgiveness many times each day. In Ramadan, we say istighfar often so our hearts stay clean.",
    source: "Hadis riwayat al-Bukhari dan Muslim",
  },
  {
    id: "qunut-witir",
    day: 11,
    title: { ms: "Doa Qunut Witir", en: "Dua Qunut in Witr", jw: "دعاء قنوت ويتر" },
    arabic: "اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ وَعَافِنِي فِيمَنْ عَافَيْتَ وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ",
    transliteration: "Allahummah-dini fiman hadait, wa 'afini fiman 'afait, wa tawallani fiman tawallait.",
    meaningMs: "Ya Allah, berilah aku hidayah bersama orang yang Engkau beri hidayah, sihatkanlah aku bersama orang yang Engkau sihatkan, dan lindungilah aku bersama orang yang Engkau lindungi.",
    meaningEn: "O Allah, guide me among those You have guided, grant me wellbeing among those You have granted wellbeing, and protect me among those You have protected.",
    explainMs: "Doa qunut ini diajar Nabi SAW kepada cucunda Hasan untuk dibaca dalam solat witir — solat penutup malam Ramadan.",
    explainEn: "The Prophet SAW taught this qunut dua to his grandson Hasan to read in the witr prayer — the closing prayer of Ramadan nights.",
    source: "Hadis riwayat at-Tirmizi dan Abu Dawud",
  },
  {
    id: "wuduk",
    day: 12,
    title: { ms: "Doa Selepas Wuduk", en: "Dua After Wudu", jw: "دعاء سلڤس وضوء" },
    arabic: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ",
    transliteration: "Asyhadu an la ilaha illallah wahdahu la syarika lah, wa asyhadu anna Muhammadan 'abduhu wa rasuluh.",
    meaningMs: "Aku bersaksi bahawa tiada tuhan melainkan Allah, Dia Maha Esa tiada sekutu bagi-Nya, dan aku bersaksi bahawa Muhammad ialah hamba dan utusan-Nya.",
    meaningEn: "I bear witness that there is no god but Allah, He is One with no partner, and I bear witness that Muhammad is His servant and Messenger.",
    explainMs: "Selepas berwuduk, kita mengucap dua kalimah syahadah. Nabi SAW berjanji pintu syurga dibuka untuk orang yang membaca doa ini dengan sempurna wuduknya.",
    explainEn: "After wudu, we say the two testimonies of faith. The Prophet SAW promised the gates of Paradise open for one who says this after a complete wudu.",
    source: "Hadis riwayat Muslim",
  },
  {
    id: "masuk-masjid",
    day: 13,
    title: { ms: "Doa Masuk Masjid", en: "Dua Entering the Mosque", jw: "دعاء ماسوق مسجد" },
    arabic: "اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ",
    transliteration: "Allahummaf-tah li abwaba rahmatik.",
    meaningMs: "Ya Allah, bukakanlah untukku pintu-pintu rahmat-Mu.",
    meaningEn: "O Allah, open for me the doors of Your mercy.",
    explainMs: "Kita masuk masjid dengan kaki kanan dan membaca doa ini — memohon rahmat Allah di rumah-Nya, terutama untuk solat tarawih.",
    explainEn: "We enter the mosque with the right foot and read this dua — asking for Allah's mercy in His house, especially for tarawih prayer.",
    source: "Hadis riwayat Muslim",
  },
  {
    id: "keluar-masjid",
    day: 14,
    title: { ms: "Doa Keluar Masjid", en: "Dua Leaving the Mosque", jw: "دعاء کلوار مسجد" },
    arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ",
    transliteration: "Allahumma inni as'aluka min fadlik.",
    meaningMs: "Ya Allah, sesungguhnya aku memohon kepada-Mu daripada kurniaan-Mu.",
    meaningEn: "O Allah, I ask You from Your bounty.",
    explainMs: "Kita keluar masjid dengan kaki kiri sambil memohon kurniaan Allah — rezeki, kesihatan dan kebaikan di luar masjid.",
    explainEn: "We leave the mosque with the left foot while asking Allah for His bounty — provision, health and goodness outside the mosque.",
    source: "Hadis riwayat Muslim",
  },
  {
    id: "berbuka-rumah-orang",
    day: 15,
    title: { ms: "Doa Berbuka di Rumah Orang", en: "Dua When Breaking Fast at Someone's Home", jw: "دعاء بربوک درومه اورڠ" },
    arabic: "أَفْطَرَ عِنْدَكُمُ الصَّائِمُونَ وَأَكَلَ طَعَامَكُمُ الْأَبْرَارُ وَصَلَّتْ عَلَيْكُمُ الْمَلَائِكَةُ",
    transliteration: "Aftara 'indakumus-sa'imun, wa akala ta'amakumul-abrar, wa sallat 'alaikumul-mala'ikah.",
    meaningMs: "Orang yang berpuasa telah berbuka di rumah kamu, orang yang baik telah makan makanan kamu, dan para malaikat telah berselawat ke atas kamu.",
    meaningEn: "Those who fast have broken their fast with you, the righteous have eaten your food, and the angels have prayed for you.",
    explainMs: "Apabila kita berbuka di rumah kawan atau saudara, doa ini ialah tanda terima kasih dan doa kebaikan untuk tuan rumah.",
    explainEn: "When we break fast at a friend's or relative's home, this dua thanks the host and wishes them goodness.",
    source: "Hadis riwayat Abu Dawud",
  },
  {
    id: "orang-memberi-makan",
    day: 16,
    title: { ms: "Doa untuk Orang yang Memberi Makan", en: "Dua for the One Who Feeds Us", jw: "دعاء اونتوق اورڠ يڠ ممبري ماکن" },
    arabic: "اللَّهُمَّ أَطْعِمْ مَنْ أَطْعَمَنِي وَاسْقِ مَنْ سَقَانِي",
    transliteration: "Allahumma at'im man at'amani wasqi man saqani.",
    meaningMs: "Ya Allah, berilah makan kepada orang yang memberi aku makan, dan berilah minum kepada orang yang memberi aku minum.",
    meaningEn: "O Allah, feed the one who fed me and give drink to the one who gave me drink.",
    explainMs: "Ramadan mengajar kita berkongsi makanan. Doa ini membalas kebaikan orang yang menjamu kita berbuka.",
    explainEn: "Ramadan teaches us to share food. This dua repays the kindness of those who host us for iftar.",
    source: "Hadis riwayat Muslim",
  },
  {
    id: "minum",
    day: 17,
    title: { ms: "Doa Selepas Minum", en: "Dua After Drinking", jw: "دعاء سلڤس مينوم" },
    arabic: "الْحَمْدُ لِلَّهِ",
    transliteration: "Alhamdu lillah.",
    meaningMs: "Segala puji bagi Allah.",
    meaningEn: "All praise is for Allah.",
    explainMs: "Sebelum minum kita sebut Bismillah, selepas minum kita ucap Alhamdulillah. Air yang sejuk selepas seharian berpuasa ialah nikmat yang besar.",
    explainEn: "Before drinking we say Bismillah, and after drinking we say Alhamdulillah. Cool water after a day of fasting is a great blessing.",
    source: "Hadis riwayat at-Tirmizi",
  },
  {
    id: "kesihatan",
    day: 18,
    title: { ms: "Doa Mohon Kesihatan", en: "Dua for Health", jw: "دعاء موهون کصيحتن" },
    arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ",
    transliteration: "Allahumma inni as'alukal-'afwa wal-'afiyata fid-dunya wal-akhirah.",
    meaningMs: "Ya Allah, sesungguhnya aku memohon kepada-Mu keampunan dan kesihatan di dunia dan di akhirat.",
    meaningEn: "O Allah, I ask You for pardon and wellbeing in this world and the Hereafter.",
    explainMs: "Badan yang sihat membantu kita berpuasa dan beribadah dengan baik. Kita mohon kesihatan untuk diri dan keluarga.",
    explainEn: "A healthy body helps us fast and worship well. We ask Allah for health for ourselves and our family.",
    source: "Hadis riwayat Abu Dawud dan Ibn Majah",
  },
  {
    id: "rezeki",
    day: 19,
    title: { ms: "Doa Mohon Rezeki Halal", en: "Dua for Halal Provision", jw: "دعاء موهون رزقي حلال" },
    arabic: "اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ",
    transliteration: "Allahummak-fini bihalalika 'an haramik, wa aghnini bifadhlika 'amman siwak.",
    meaningMs: "Ya Allah, cukupkanlah aku dengan rezeki halal-Mu daripada yang haram, dan kayakanlah aku dengan kurniaan-Mu daripada selain-Mu.",
    meaningEn: "O Allah, suffice me with Your halal provision against Your haram, and enrich me by Your bounty over all others.",
    explainMs: "Kita memohon rezeki yang halal dan berkat — makanan berbuka yang halal menjadikan puasa kita diterima.",
    explainEn: "We ask for halal and blessed provision — halal food at iftar helps our fast be accepted.",
    source: "Hadis riwayat at-Tirmizi",
  },
  {
    id: "syukur",
    day: 20,
    title: { ms: "Doa Syukur dan Ibadah", en: "Dua of Gratitude and Worship", jw: "دعاء شکور دان عباده" },
    arabic: "اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ",
    transliteration: "Allahumma a'inni 'ala dzikrika wa syukrika wa husni 'ibadatik.",
    meaningMs: "Ya Allah, bantulah aku untuk mengingati-Mu, bersyukur kepada-Mu dan beribadah kepada-Mu dengan sebaik-baiknya.",
    meaningEn: "O Allah, help me to remember You, to thank You, and to worship You in the best way.",
    explainMs: "Nabi SAW berpesan supaya doa ini dibaca selepas setiap solat. Ia merangkum tiga perkara penting: zikir, syukur dan ibadah yang baik.",
    explainEn: "The Prophet SAW advised reading this dua after every prayer. It gathers three important things: remembrance, gratitude and good worship.",
    source: "Hadis riwayat Abu Dawud",
  },
  {
    id: "lailatul-qadar",
    day: 21,
    title: { ms: "Doa Lailatul Qadar", en: "Dua for Laylatul Qadr", jw: "دعاء ليلة القدر" },
    arabic: "اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي",
    transliteration: "Allahumma innaka 'afuwwun tuhibbul-'afwa fa'fu 'anni.",
    meaningMs: "Ya Allah, sesungguhnya Engkau Maha Pemaaf dan menyukai kemaafan, maka maafkanlah aku.",
    meaningEn: "O Allah, You are Pardoning and You love pardon, so pardon me.",
    explainMs: "Doa ini diajar Nabi SAW kepada Saidatina Aisyah untuk dibaca pada malam Lailatul Qadar — malam yang lebih baik daripada seribu bulan.",
    explainEn: "The Prophet SAW taught this dua to Aishah to read on Laylatul Qadr — the night better than a thousand months.",
    source: "Hadis riwayat at-Tirmizi",
  },
  {
    id: "kebaikan-dunia-akhirat",
    day: 22,
    title: { ms: "Doa Kebaikan Dunia dan Akhirat", en: "Dua for Good in This World and the Next", jw: "دعاء کباءيقن دنيا دان اخيرة" },
    arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
    transliteration: "Rabbana atina fid-dunya hasanah, wa fil-akhirati hasanah, wa qina 'adzaban-nar.",
    meaningMs: "Wahai Tuhan kami, berikanlah kami kebaikan di dunia dan kebaikan di akhirat, dan peliharalah kami daripada azab neraka.",
    meaningEn: "Our Lord, give us good in this world and good in the Hereafter, and shield us from the punishment of the Fire.",
    explainMs: "Ini doa yang paling kerap dibaca Nabi SAW. Ia memohon semua kebaikan — di dunia dan di akhirat — dalam satu doa pendek.",
    explainEn: "This was the dua the Prophet SAW read most often. It asks for all goodness — in this world and the next — in one short dua.",
    source: "Al-Quran, Surah al-Baqarah 2:201",
  },
  {
    id: "syurga",
    day: 23,
    title: { ms: "Doa Mohon Syurga", en: "Dua Asking for Paradise", jw: "دعاء موهون شرݢ" },
    arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْجَنَّةَ وَأَعُوذُ بِكَ مِنَ النَّارِ",
    transliteration: "Allahumma inni as'alukal-jannah wa a'udzu bika minan-nar.",
    meaningMs: "Ya Allah, sesungguhnya aku memohon kepada-Mu syurga dan aku berlindung dengan-Mu daripada neraka.",
    meaningEn: "O Allah, I ask You for Paradise and I seek refuge in You from the Fire.",
    explainMs: "Di bulan Ramadan pintu syurga dibuka. Kita berdoa supaya Allah masukkan kita dan keluarga ke dalam syurga-Nya.",
    explainEn: "In Ramadan the gates of Paradise are opened. We ask Allah to admit us and our family into His Paradise.",
    source: "Hadis riwayat Abu Dawud",
  },
  {
    id: "susah",
    day: 24,
    title: { ms: "Doa Apabila Susah", en: "Dua When Things Are Hard", jw: "دعاء اڤابيلا سوسه" },
    arabic: "اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا",
    transliteration: "Allahumma la sahla illa ma ja'altahu sahla, wa anta taj'alul-hazna idza syi'ta sahla.",
    meaningMs: "Ya Allah, tiada yang mudah melainkan apa yang Engkau jadikan mudah, dan Engkau menjadikan kesusahan itu mudah apabila Engkau kehendaki.",
    meaningEn: "O Allah, nothing is easy except what You make easy, and You make hardship easy if You will.",
    explainMs: "Apabila puasa terasa susah atau pelajaran terasa berat, doa ini mengingatkan kita bahawa Allah boleh memudahkan segala-galanya.",
    explainEn: "When fasting feels hard or lessons feel heavy, this dua reminds us that Allah can make everything easy.",
    source: "Hadis riwayat Ibn Hibban",
  },
  {
    id: "hujan",
    day: 25,
    title: { ms: "Doa Ketika Hujan", en: "Dua When It Rains", jw: "دعاء کتيک هوجن" },
    arabic: "اللَّهُمَّ صَيِّبًا نَافِعًا",
    transliteration: "Allahumma sayyiban nafi'a.",
    meaningMs: "Ya Allah, jadikanlah hujan ini hujan yang bermanfaat.",
    meaningEn: "O Allah, make this rain beneficial rain.",
    explainMs: "Hujan ialah rahmat Allah. Doa pendek ini dibaca apabila hujan turun supaya hujan itu membawa manfaat kepada semua.",
    explainEn: "Rain is Allah's mercy. This short dua is read when rain falls so that the rain brings benefit to everyone.",
    source: "Hadis riwayat al-Bukhari",
  },
  {
    id: "perjalanan",
    day: 26,
    title: { ms: "Doa Menaiki Kenderaan", en: "Dua for Riding a Vehicle", jw: "دعاء مناءيقي کندراءن" },
    arabic: "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ",
    transliteration: "Subhanal-ladzi sakhkhara lana hadza wa ma kunna lahu muqrinin, wa inna ila Rabbina lamunqalibun.",
    meaningMs: "Maha Suci Allah yang memudahkan kenderaan ini untuk kami, sedangkan kami tidak mampu menguasainya, dan sesungguhnya kami akan kembali kepada Tuhan kami.",
    meaningEn: "Glory be to Him who has subjected this to us, and we could never have it by our efforts; and to our Lord we shall surely return.",
    explainMs: "Doa ini dibaca apabila menaiki kenderaan — contohnya dalam perjalanan pulang ke kampung untuk berbuka bersama keluarga.",
    explainEn: "This dua is read when riding a vehicle — for example on the journey home to break fast with family.",
    source: "Al-Quran, Surah az-Zukhruf 43:13–14",
  },
  {
    id: "selawat",
    day: 27,
    title: { ms: "Selawat ke atas Nabi SAW", en: "Blessings upon the Prophet SAW", jw: "صلاوة کأتس نبي ﷺ" },
    arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ",
    transliteration: "Allahumma salli 'ala Muhammad wa 'ala ali Muhammad.",
    meaningMs: "Ya Allah, limpahkanlah rahmat ke atas Nabi Muhammad dan keluarga Nabi Muhammad.",
    meaningEn: "O Allah, send blessings upon Muhammad and the family of Muhammad.",
    explainMs: "Berselawat ialah amalan yang sangat digalakkan, lebih-lebih lagi di bulan Ramadan. Setiap selawat dibalas Allah dengan sepuluh rahmat.",
    explainEn: "Sending blessings on the Prophet is highly encouraged, especially in Ramadan. Every salawat is answered by Allah with ten mercies.",
    source: "Hadis riwayat al-Bukhari dan Muslim (selawat Ibrahimiyyah)",
  },
  {
    id: "tidur",
    day: 28,
    title: { ms: "Doa Sebelum Tidur", en: "Dua Before Sleep", jw: "دعاء سبلوم تيدور" },
    arabic: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
    transliteration: "Bismika Allahumma amutu wa ahya.",
    meaningMs: "Dengan nama-Mu ya Allah aku mati dan aku hidup.",
    meaningEn: "In Your name, O Allah, I die and I live.",
    explainMs: "Tidur ialah rehat yang Allah kurniakan. Kita tidur dengan nama Allah supaya bangun untuk sahur dengan segar.",
    explainEn: "Sleep is a rest Allah grants us. We sleep in Allah's name so we wake up fresh for sahur.",
    source: "Hadis riwayat al-Bukhari",
  },
  {
    id: "bangun-tidur",
    day: 29,
    title: { ms: "Doa Bangun Tidur", en: "Dua on Waking Up", jw: "دعاء باڠون تيدور" },
    arabic: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ",
    transliteration: "Alhamdu lillahil-ladzi ahyana ba'da ma amatana wa ilaihin-nusyur.",
    meaningMs: "Segala puji bagi Allah yang menghidupkan kami selepas mematikan kami, dan kepada-Nya kami dibangkitkan.",
    meaningEn: "All praise is for Allah who gave us life after causing us to die, and to Him is the resurrection.",
    explainMs: "Bangun untuk sahur ialah peluang berharga. Doa ini bersyukur kerana Allah memberi kita hari baharu untuk berpuasa.",
    explainEn: "Waking up for sahur is a precious chance. This dua thanks Allah for giving us a new day to fast.",
    source: "Hadis riwayat al-Bukhari",
  },
  {
    id: "aidilfitri",
    day: 30,
    title: { ms: "Ucapan Hari Raya", en: "Eid Greeting", jw: "اوچڤن هاري راي" },
    arabic: "تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ",
    transliteration: "Taqabbalallahu minna wa minkum.",
    meaningMs: "Semoga Allah menerima amalan kami dan amalan kamu.",
    meaningEn: "May Allah accept it from us and from you.",
    explainMs: "Ucapan ini disebut para sahabat Nabi SAW pada hari raya. Kita ucapkan kepada keluarga dan kawan sebagai doa supaya puasa kita diterima Allah.",
    explainEn: "The companions of the Prophet SAW said this greeting on Eid. We say it to family and friends as a dua that Allah accepts our fasting.",
    source: "Ucapan para sahabat Nabi SAW pada hari raya (riwayat Jubayr ibn Nufayr)",
  },
];

export function doaForDay(day: number): DoaCard {
  const d = Math.max(1, Math.min(30, Math.round(day)));
  return DOA_RAMADAN.find((c) => c.day === d) ?? (DOA_RAMADAN[0] as DoaCard);
}

/** Kad doa hari ini: ikut hari Ramadan; di luar Ramadan berputar ikut hari tahun. */
export function todayDoa(now: Date, offset: number): DoaCard {
  const day = ramadanDayOf(now, offset);
  if (day !== null) return doaForDay(day);
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((atNoon(now).getTime() - start.getTime()) / DAY_MS);
  return doaForDay((dayOfYear % 30) + 1);
}
