// Bismillah + zikir bersuara (v1.7.1) — permintaan pemilik 21 Dis 2026:
// "ada Bismillah masa baru main, zikir subhanallah, Alhamdulillah,
// Allahuakbar masa dpt point", "masa lompat ikut sesuai", "suara
// kanak2 lelaki". Zikir ikut konteks:
//   • lompat                → Allahuakbar
//   • mendarat selamat / gate dibuka / misi selesai / solat "Dah"
//                           → Alhamdulillah
//   • dapat point/Dinar     → pusingan Subhanallah → Alhamdulillah →
//                             Allahuakbar
// Suara: speechSynthesis ms-MY dengan pitch kanak-kanak (lelaki 1.35
// lalai, perempuan 1.6, dewasa 1.0) — tiada fail audio, sebutan huruf
// kekal suara sedia ada. Throttle 2 saat: satu zikir bersuara pada satu
// masa, yang terbaharu sahaja dalam giliran. Tetapan ibu bapa dalam
// gj-settings (zikir on/off lalai ON, zikirVoice lalai "boy"); senyap
// global (isSoundMuted) sentiasa dihormati untuk suara.

import { isSoundMuted } from "./sound";
import { playBismillahClip, playPhraseClip } from "./voice-clips";

export interface ZikirPhrase {
  id: "subhanallah" | "alhamdulillah" | "allahuakbar";
  arab: string;
  rumi: string;
  meaning: { ms: string; en: string; jw: string };
}

// Teks Arab tepat berbaris penuh (pemilik 21 Dis 2026: "make sure bacaan
// betul") — jangan ubah ejaan/baris tanpa semakan.
export const ZIKIR_CYCLE: ZikirPhrase[] = [
  {
    id: "subhanallah",
    arab: "سُبْحَانَ اللَّهِ",
    rumi: "Subhanallah",
    meaning: { ms: "Maha Suci Allah", en: "Glory be to Allah", jw: "مها سوچي الله" },
  },
  {
    id: "alhamdulillah",
    arab: "الْحَمْدُ لِلَّهِ",
    rumi: "Alhamdulillah",
    meaning: { ms: "Segala puji bagi Allah", en: "All praise is due to Allah", jw: "سݢالا ڤوجي باݢي الله" },
  },
  {
    id: "allahuakbar",
    arab: "اللَّهُ أَكْبَرُ",
    rumi: "Allahuakbar",
    meaning: { ms: "Allah Maha Besar", en: "Allah is the Greatest", jw: "الله مها بسر" },
  },
];

export const BISMILLAH = {
  arab: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
  rumi: "Bismillahirrahmanirrahim",
};

export type ZikirContext = "jump" | "land" | "gate" | "mission" | "solat" | "point";

/** Frasa zikir untuk konteks; "point" ikut pusingan (indeks kitaran). */
export function zikirForContext(ctx: ZikirContext, cycleIndex: number): ZikirPhrase {
  if (ctx === "jump") return ZIKIR_CYCLE[2]!; // Allahuakbar
  if (ctx === "point") return ZIKIR_CYCLE[((cycleIndex % 3) + 3) % 3]!;
  return ZIKIR_CYCLE[1]!; // land / gate / mission / solat → Alhamdulillah
}

export const ZIKIR_MIN_INTERVAL_MS = 2000;

/**
 * Pintu throttle zikir: paling kerap satu frasa bersuara setiap 2 saat.
 * Permintaan semasa selang disimpan sebagai "terbaharu sahaja" — poll()
 * mengembalikan frasa giliran apabila selang tamat. Kitaran point hanya
 * mara apabila frasa point benar-benar bersuara.
 */
export class ZikirGate {
  private lastSpokenAt = -Infinity;
  private pending: ZikirContext | null = null;
  private cycle = 0;

  /** Minta zikir; pulangkan frasa untuk disuarakan sekarang atau null (digilir). */
  request(ctx: ZikirContext, nowMs: number): ZikirPhrase | null {
    if (nowMs - this.lastSpokenAt >= ZIKIR_MIN_INTERVAL_MS) {
      return this.speak(ctx, nowMs);
    }
    this.pending = ctx; // giliran terbaharu sahaja
    return null;
  }

  /** Keluarkan frasa giliran jika selang sudah tamat. */
  poll(nowMs: number): ZikirPhrase | null {
    if (this.pending === null) return null;
    if (nowMs - this.lastSpokenAt < ZIKIR_MIN_INTERVAL_MS) return null;
    const ctx = this.pending;
    this.pending = null;
    return this.speak(ctx, nowMs);
  }

  msUntilReady(nowMs: number): number {
    return Math.max(0, ZIKIR_MIN_INTERVAL_MS - (nowMs - this.lastSpokenAt));
  }

  get cycleIndex(): number {
    return this.cycle;
  }

  get hasPending(): boolean {
    return this.pending !== null;
  }

  private speak(ctx: ZikirContext, nowMs: number): ZikirPhrase {
    const phrase = zikirForContext(ctx, this.cycle);
    if (ctx === "point") this.cycle += 1;
    this.lastSpokenAt = nowMs;
    this.pending = null;
    return phrase;
  }
}

// ── Tetapan suara zikir (gj-settings) ───────────────────────────────────────
// Satu set klip suara lelaki muda sahaja (klip prajana) — pilihan
// pitch boy/girl/adult speechSynthesis lama digugurkan; ibu bapa kawal
// hidup/mati sahaja.

export interface ZikirSettings {
  enabled: boolean;
}

export const DEFAULT_ZIKIR_SETTINGS: ZikirSettings = { enabled: true };

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function parseZikirSettings(raw: string | null): ZikirSettings {
  if (!raw) return { ...DEFAULT_ZIKIR_SETTINGS };
  try {
    const p = JSON.parse(raw) as { zikir?: unknown };
    return { enabled: p.zikir !== false };
  } catch {
    return { ...DEFAULT_ZIKIR_SETTINGS };
  }
}

export function readZikirSettings(storage?: StorageLike): ZikirSettings {
  try {
    const s = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
    if (!s) return { ...DEFAULT_ZIKIR_SETTINGS };
    return parseZikirSettings(s.getItem("gj-settings"));
  } catch {
    return { ...DEFAULT_ZIKIR_SETTINGS };
  }
}

export function writeZikirSettings(next: ZikirSettings, storage?: StorageLike): void {
  try {
    const s = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
    if (!s) return;
    const raw = s.getItem("gj-settings");
    const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    parsed.zikir = next.enabled;
    s.setItem("gj-settings", JSON.stringify(parsed));
  } catch {
    // storan tidak tersedia — tetapan sesi ini sahaja
  }
}

/** Suara zikir patut berbunyi? (tetapan ibu bapa + senyap global) */
export function shouldSpeakZikir(settings: ZikirSettings, muted: boolean): boolean {
  return settings.enabled && !muted;
}

// ── Bismillah sekali setiap sesi ────────────────────────────────────────────

const BISMILLAH_SESSION_KEY = "gj-bismillah-shown";

export function shouldShowBismillah(storage?: StorageLike): boolean {
  try {
    const s = storage ?? (typeof window !== "undefined" ? window.sessionStorage : undefined);
    if (!s) return true;
    return s.getItem(BISMILLAH_SESSION_KEY) !== "1";
  } catch {
    return true;
  }
}

export function markBismillahShown(storage?: StorageLike): void {
  try {
    const s = storage ?? (typeof window !== "undefined" ? window.sessionStorage : undefined);
    s?.setItem(BISMILLAH_SESSION_KEY, "1");
  } catch {
    // abaikan — kad mungkin muncul semula, tidak membahayakan
  }
}

// ── Sebutan: klip prajana (voice-clips.ts), bukan speechSynthesis ──────────
// speechSynthesis dibuang: Chrome macOS tiada suara ms-MY (sebutan pelik,
// tidak faham) dan Safari tidak menyokongnya dengan boleh dipercayai.
// Klip MP3 prajana bermain sama dalam semua pelayar.

export function speakZikirPhrase(phrase: ZikirPhrase): void {
  playPhraseClip(phrase.id);
}

export function speakBismillah(): void {
  playBismillahClip();
}

// ── Runtime bersama: satu pintu throttle untuk Dunia + kad solat ───────────

const gate = new ZikirGate();
let flushTimer: number | null = null;
let chipListener: ((phrase: ZikirPhrase) => void) | null = null;

/** Daftar pendengar cip zikir terapung (DuniaView). Pulangkan fungsi nyahdaftar. */
export function onZikirSpoken(fn: (phrase: ZikirPhrase) => void): () => void {
  chipListener = fn;
  return () => {
    if (chipListener === fn) chipListener = null;
  };
}

function emit(phrase: ZikirPhrase): void {
  speakZikirPhrase(phrase);
  chipListener?.(phrase);
}

function scheduleFlush(): void {
  if (flushTimer !== null || typeof window === "undefined") return;
  flushTimer = window.setTimeout(() => {
    flushTimer = null;
    const phrase = gate.poll(Date.now());
    if (phrase) emit(phrase);
  }, gate.msUntilReady(Date.now()) + 20);
}

/**
 * Picu zikir ikut konteks. Cip terapung muncul apabila frasa bersuara;
 * suara dihormati tetapan ibu bapa + senyap global. Jika zikir dimatikan
 * ibu bapa, tiada cip dan tiada suara.
 */
export function fireZikir(ctx: ZikirContext): void {
  if (!readZikirSettings().enabled) return;
  const phrase = gate.request(ctx, Date.now());
  if (phrase) emit(phrase);
  else scheduleFlush();
}
