// Waktu solat & peringatan solat (v1.6.0) — "AI boleh tanya dah solat ke
// belum". Kiraan astronomi tempatan (algoritma PrayTimes) dengan parameter
// gaya JAKIM: Subuh 20°, Isyak 18°, Asar Syafi'i (faktor bayang 1), Maghrib
// = matahari terbenam, ihtiyat +2 minit. Tiada API luar — berfungsi offline.
// Lalai Kuala Terengganu; ibu bapa boleh pilih bandar dalam Laporan.

import type { Lang } from "./i18n";

export type PrayerId = "subuh" | "zohor" | "asar" | "maghrib" | "isyak";
export const PRAYERS: PrayerId[] = ["subuh", "zohor", "asar", "maghrib", "isyak"];

export const PRAYER_NAMES: Record<Lang, Record<PrayerId, string>> = {
  ms: { subuh: "Subuh", zohor: "Zohor", asar: "Asar", maghrib: "Maghrib", isyak: "Isyak" },
  en: { subuh: "Fajr", zohor: "Dhuhr", asar: "Asr", maghrib: "Maghrib", isyak: "Isha" },
  jw: { subuh: "صبح", zohor: "ظهر", asar: "عصر", maghrib: "مغرب", isyak: "عشاء" },
};

export interface City {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export const CITIES: City[] = [
  { id: "kuala-terengganu", name: "Kuala Terengganu", lat: 5.329, lng: 103.137 },
  { id: "kuala-lumpur", name: "Kuala Lumpur", lat: 3.139, lng: 101.687 },
  { id: "kuantan", name: "Kuantan", lat: 3.807, lng: 103.326 },
  { id: "kota-bharu", name: "Kota Bharu", lat: 6.125, lng: 102.238 },
  { id: "alor-setar", name: "Alor Setar", lat: 6.118, lng: 100.368 },
  { id: "ipoh", name: "Ipoh", lat: 4.597, lng: 101.09 },
  { id: "melaka", name: "Melaka", lat: 2.189, lng: 102.25 },
  { id: "johor-bahru", name: "Johor Bahru", lat: 1.492, lng: 103.741 },
  { id: "kuching", name: "Kuching", lat: 1.553, lng: 110.359 },
  { id: "kota-kinabalu", name: "Kota Kinabalu", lat: 5.98, lng: 116.073 },
];

export function cityById(id: string): City {
  return CITIES.find((c) => c.id === id) ?? (CITIES[0] as City);
}

// ── Kiraan waktu solat (PrayTimes) ──────────────────────────────────────────
const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

function julianDate(y: number, m: number, d: number): number {
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}

function sunPosition(jd: number): { decl: number; eqt: number } {
  const D = jd - 2451545.0;
  const g = ((357.529 + 0.98560028 * D) % 360) * D2R;
  const q = ((280.459 + 0.98564736 * D) % 360) * D2R;
  const L = q + (1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * D2R;
  const e = (23.439 - 0.00000036 * D) * D2R;
  const RA = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) * R2D;
  const decl = Math.asin(Math.sin(e) * Math.sin(L)) * R2D;
  let eqt = q * R2D / 15 - ((RA / 15) % 24);
  if (eqt > 12) eqt -= 24;
  if (eqt < -12) eqt += 24;
  return { decl, eqt };
}

function hourAngle(lat: number, decl: number, altitudeDeg: number): number {
  const cosH =
    (Math.sin(altitudeDeg * D2R) - Math.sin(lat * D2R) * Math.sin(decl * D2R)) /
    (Math.cos(lat * D2R) * Math.cos(decl * D2R));
  return Math.acos(Math.max(-1, Math.min(1, cosH))) * R2D;
}

export type PrayerTimes = Record<PrayerId, number>; // minit dari tengah malam tempatan

/** Waktu solat untuk tarikh + koordinat + zon masa (jam offset, cth +8). */
export function prayerTimesFor(date: Date, lat: number, lng: number, tzHours: number): PrayerTimes {
  const jd = julianDate(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);
  const { decl, eqt } = sunPosition(jd);
  const noon = 12 + tzHours - lng / 15 - eqt; // jam
  const t = (h: number) => h * 60 + 2; // ihtiyat +2 minit (gaya JAKIM)
  // Sudut Subuh 18.5° + ihtiyat 2 minit memadankan jadual JAKIM
  // (semakan Kuala Terengganu 21 Dis 2026: Subuh 05:57, Isyak 20:16).
  const fajr = noon - hourAngle(lat, decl, -18.5) / 15;
  const sunrise = noon - hourAngle(lat, decl, -0.833) / 15;
  const sunset = noon + hourAngle(lat, decl, -0.833) / 15;
  const isha = noon + hourAngle(lat, decl, -18) / 15;
  // Asar Syafi'i: bayang = tinggi objek + bayang tengah hari.
  const asrAlt = Math.atan(1 / (1 + Math.tan(Math.abs(lat - decl) * D2R))) * R2D;
  const asr = noon + hourAngle(lat, decl, asrAlt) / 15;
  void sunrise;
  return {
    subuh: Math.round(t(fajr)),
    zohor: Math.round(t(noon)),
    asar: Math.round(t(asr)),
    maghrib: Math.round(t(sunset)),
    isyak: Math.round(t(isha)),
  };
}

export function formatTime(minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(mm).padStart(2, "0")} ${h < 12 ? "pagi" : h < 19 ? "petang" : "malam"}`;
}

export function formatTimeShort(minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// ── Progres solat ───────────────────────────────────────────────────────────
export type SolatAnswer = "dah" | "belum" | "nanti";

export interface SolatProgress {
  log: Record<string, Partial<Record<PrayerId, SolatAnswer>>>; // kunci: yyyy-mm-dd
  stars: number; // bintang terkumpul daripada jawapan "dah"
  reminders: boolean; // ibu bapa boleh matikan
  city: string; // id bandar
  snooze: Record<string, number>; // kunci "yyyy-mm-dd:waktu" -> epoch ms
}

export const freshSolat = (): SolatProgress => ({
  log: {},
  stars: 0,
  reminders: true,
  city: "kuala-terengganu",
  snooze: {},
});

export function normalizeSolat(p: Partial<SolatProgress> | undefined): SolatProgress {
  const base = freshSolat();
  if (!p || typeof p !== "object") return base;
  const log: SolatProgress["log"] = {};
  if (p.log && typeof p.log === "object") {
    for (const [k, v] of Object.entries(p.log)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && v && typeof v === "object") {
        const day: Partial<Record<PrayerId, SolatAnswer>> = {};
        for (const pr of PRAYERS) {
          const a = v[pr];
          if (a === "dah" || a === "belum" || a === "nanti") day[pr] = a;
        }
        log[k] = day;
      }
    }
  }
  // Kekalkan 60 hari terakhir sahaja.
  const keys = Object.keys(log).sort().slice(-60);
  const trimmed: SolatProgress["log"] = {};
  for (const k of keys) trimmed[k] = log[k] as Partial<Record<PrayerId, SolatAnswer>>;
  return {
    log: trimmed,
    stars: Math.max(0, Math.floor(Number(p.stars) || 0)),
    reminders: p.reminders !== false,
    city: typeof p.city === "string" && CITIES.some((c) => c.id === p.city) ? p.city : base.city,
    snooze: p.snooze && typeof p.snooze === "object" ? { ...p.snooze } : {},
  };
}

export function todayTimes(solat: SolatProgress, now: Date): PrayerTimes {
  const city = cityById(solat.city);
  const tz = -now.getTimezoneOffset() / 60;
  return prayerTimesFor(now, city.lat, city.lng, tz);
}

/**
 * Waktu solat yang patut ditanya sekarang, atau null.
 * Peraturan hormat: tiada tanya 22:00–05:00 (kecuali kad Subuh bila dibuka
 * pagi), tanya dalam 150 minit selepas masuk waktu, "nanti" tangguh 15
 * minit, "belum" tanya semula selepas 20 minit, "dah" tidak ditanya lagi.
 */
export function duePrayer(solat: SolatProgress, now: Date): PrayerId | null {
  if (!solat.reminders) return null;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  if (nowMin >= 22 * 60 || nowMin < 5 * 60) return null;
  const times = todayTimes(solat, now);
  const key = dateKey(now);
  const day = solat.log[key] ?? {};
  // Waktu terakhir yang sudah masuk.
  let current: PrayerId | null = null;
  for (const p of PRAYERS) {
    if (times[p] <= nowMin) current = p;
  }
  if (!current) return null;
  if (day[current] === "dah") return null;
  if (nowMin - times[current] > 150) return null;
  const snoozeUntil = solat.snooze[`${key}:${current}`] ?? 0;
  if (now.getTime() < snoozeUntil) return null;
  return current;
}

/** Waktu solat seterusnya (untuk paparan). */
export function nextPrayer(solat: SolatProgress, now: Date): { prayer: PrayerId; minutes: number; tomorrow: boolean } {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const times = todayTimes(solat, now);
  for (const p of PRAYERS) {
    if (times[p] > nowMin) return { prayer: p, minutes: times[p], tomorrow: false };
  }
  const tomorrow = new Date(now.getTime() + 86400000);
  const t2 = todayTimes(solat, tomorrow);
  return { prayer: "subuh", minutes: t2.subuh, tomorrow: true };
}

export function answerPrayer(solat: SolatProgress, prayer: PrayerId, ans: SolatAnswer, now: Date): SolatProgress {
  const key = dateKey(now);
  const day = { ...(solat.log[key] ?? {}) };
  const firstDah = ans === "dah" && day[prayer] !== "dah";
  day[prayer] = ans;
  const snooze = { ...solat.snooze };
  if (ans === "nanti") snooze[`${key}:${prayer}`] = now.getTime() + 15 * 60000;
  if (ans === "belum") snooze[`${key}:${prayer}`] = now.getTime() + 20 * 60000;
  if (ans === "dah") delete snooze[`${key}:${prayer}`];
  return {
    ...solat,
    log: { ...solat.log, [key]: day },
    stars: solat.stars + (firstDah ? 1 : 0),
    snooze,
  };
}

/** 7 hari terakhir untuk Laporan Ibu Bapa. */
export function last7Days(solat: SolatProgress, now: Date): { date: string; ticks: Partial<Record<PrayerId, SolatAnswer>> }[] {
  const out: { date: string; ticks: Partial<Record<PrayerId, SolatAnswer>> }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000);
    const key = dateKey(d);
    out.push({ date: key, ticks: solat.log[key] ?? {} });
  }
  return out;
}

// ── Ayat galakan (parafrasa maksud, bersumber) ──────────────────────────────
export const SOLAT_ENCOURAGE: Record<Lang, string[]> = {
  ms: [
    "Solat ialah tiang agama — jom ambil wuduk dan solat. Allah sayang hamba yang menjaga solatnya. (maksud hadis riwayat at-Tirmizi)",
    "Sebaik-baik amalan ialah solat pada awal waktunya. (maksud hadis riwayat al-Bukhari dan Muslim)",
    "Jom solat dulu. Lepas solat, hati jadi tenang dan kita boleh sambung main.",
  ],
  en: [
    "Prayer is the pillar of religion — let us take wudu and pray. Allah loves those who guard their prayers. (meaning of a hadith narrated by at-Tirmidhi)",
    "The best deed is prayer at the beginning of its time. (meaning of a hadith narrated by al-Bukhari and Muslim)",
    "Let us pray first. After praying, the heart feels calm and we can continue playing.",
  ],
  jw: [
    "صلاة اياله تيڠ اݢام — جوم امبيل وضوء دان صلاة. الله سايڠ همب يڠ منجاݢ صلاتڽ. (مقصود حديث رواية الترمذي)",
    "سباءيق-باءيق عملن اياله صلاة ڤد اول وقتوڽ. (مقصود حديث رواية البخاري دان مسلم)",
    "جوم صلاة دولو. لڤس صلاة، هاتي جادي تنڠ دان کيت بوله سمبوڠ ماين.",
  ],
};

export function encourageLine(lang: Lang, seed: number): string {
  const lines = SOLAT_ENCOURAGE[lang];
  return lines[Math.abs(seed) % lines.length] ?? (lines[0] as string);
}

// ── Jawapan chat AI tentang solat (konsisten dengan log) ────────────────────
export function solatChatAnswer(text: string, lang: Lang, solat: SolatProgress, now: Date): string | null {
  const low = text.toLowerCase();
  const aboutSolat = /solat|prayer|صلاة|صلات/.test(low);
  if (!aboutSolat) return null;
  const asksStatus = /dah|belum|sudah|ke\b|waktu|bila|when|already|tanya/.test(low);
  if (!asksStatus) return null;
  const key = dateKey(now);
  const day = solat.log[key] ?? {};
  const times = todayTimes(solat, now);
  const next = nextPrayer(solat, now);
  const names = PRAYER_NAMES[lang];
  const doneList = PRAYERS.filter((p) => day[p] === "dah").map((p) => names[p]);
  const due = duePrayer(solat, now);
  if (lang === "en") {
    const done = doneList.length ? `Prayed today: ${doneList.join(", ")}. ⭐ ${solat.stars} stars collected.` : "No prayers ticked yet today.";
    const ask = due ? ` It is ${names[due]} time (${formatTimeShort(times[due])}) — have you prayed ${names[due]} yet? Tap "Dah ✓" on the reminder card after praying.` : ` Next prayer: ${names[next.prayer]} at ${formatTimeShort(next.minutes)}${next.tomorrow ? " tomorrow" : ""}.`;
    return `${done}${ask}`;
  }
  if (lang === "jw") {
    const done = doneList.length ? `سوده صلاة هاري اين: ${doneList.join("، ")}. ⭐ ${solat.stars} بينتڠ ترکومڤول.` : "بلوم اد صلاة دتندا هاري اين.";
    const ask = due ? ` سکارڠ وقتو ${names[due]} (${formatTimeShort(times[due])}) — سوده صلاة ${names[due]} ک بلوم؟` : ` صلاة سترسڽ: ${names[next.prayer]} جم ${formatTimeShort(next.minutes)}${next.tomorrow ? " ايسوق" : ""}.`;
    return `${done}${ask}`;
  }
  const done = doneList.length ? `Sudah solat hari ini: ${doneList.join(", ")}. ⭐ ${solat.stars} bintang terkumpul.` : "Belum ada solat ditanda hari ini.";
  const ask = due
    ? ` Sekarang waktu ${names[due]} (${formatTimeShort(times[due])}) — dah solat ${names[due]} ke belum? Lepas solat, tekan "Dah ✓" pada kad peringatan ya.`
    : ` Solat seterusnya: ${names[next.prayer]} pukul ${formatTimeShort(next.minutes)}${next.tomorrow ? " esok" : ""}.`;
  return `${done}${ask}`;
}
