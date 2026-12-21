// Klien API tempatan untuk versi statik Game Jawi (GitHub Pages / fail tempatan).
//
// Versi asal permainan ini menggunakan pelayan untuk akaun dan kemajuan.
// Versi statik ini menyimpan akaun dan kemajuan dalam localStorage pelayar
// pemain sendiri — tiada pelayan, tiada data dihantar ke mana-mana.
// Antara muka (register/login/getState/saveProgress/logout) dan mesej ralat
// dikekalkan sama seperti versi pelayan supaya kod permainan tidak berubah.

import { checkText } from "./filter-data";
import { freshDunia, normalizeDunia, type DuniaProgress } from "./dunia-data";
import { freshSolat, normalizeSolat, type SolatProgress } from "./solat-data";
import { freshRamadan, normalizeRamadan, type RamadanProgress } from "./ramadan-data";

export type { DuniaProgress, RamadanProgress, SolatProgress };

export interface AkhlakStat {
  correct: number;
  total: number;
  firstTry: number;
}

export interface AkhlakProgress {
  bestStars: Record<string, number>;
  bestScore: Record<string, number>;
  plays: number;
  categories: Record<string, AkhlakStat>;
  traits: Record<string, AkhlakStat>;
  cards: Record<string, { unlocked: boolean; traced?: boolean }>;
}

export interface TiruProgress {
  stars: number;
  dots: number;
  garisan: number;
}

export interface TopicStat {
  correct: number;
  total: number;
  last?: string;
}

export interface UpkkProgress {
  subjects: Record<string, TopicStat>;
  topics: Record<string, TopicStat>; // kunci: "<subject>/<topic>"
  latihanPlays: number;
  simBest: number | null;
  simPlays: number;
  simPass: number;
}

export type HafazanStatus = "belum" | "sedang" | "hafal";

export interface HafazanProgress {
  surah: Record<string, { status: HafazanStatus; repeats: number; best: number; lastAyat?: number }>;
  doa: Record<string, { status: HafazanStatus; repeats: number }>;
}

export interface SessionLog {
  date: string; // ISO yyyy-mm-dd
  mode: string;
  subject?: string;
  correct: number;
  total: number;
}

// Program Cuti Sekolah UPKK (v1.3.0): misi berpandu 4 minggu, misi
// harian dan sijil. Tarikh disimpan sebagai ISO yyyy-mm-dd tempatan.
export interface CutiMissionDone {
  date: string;
  stars: number; // 1–3 (santai: siap sahaja sudah dapat bintang)
  correct: number; // jawapan betul cubaan pertama
  total: number;
}

export interface CutiActiveMission {
  missionId: string;
  stepIdx: number;
  correct: number;
  total: number;
  results: { subject: string; topic: string; correct: boolean }[];
  baselineSimPlays: number;
  startedDate?: string;
}

export interface CutiProgress {
  doneMissions: Record<string, CutiMissionDone>;
  activeMission: CutiActiveMission | null;
  dailyDone: Record<string, string[]>; // tarikh -> id misi harian siap
  dailyBonusDates: string[]; // tarikh bonus bintang harian dituntut
  bonusStars: number; // jumlah bintang bonus misi harian
  activeDates: string[]; // tarikh ada aktiviti cuti (untuk streak lembut)
  certDate: string | null; // tarikh sijil pertama layak
}

// Mewarna & Lukis Islamik (v1.3.0): galeri "Hasil Saya".
export interface Artwork {
  id: string;
  kind: "mewarna" | "lukis";
  pageId?: string; // halaman mewarna (untuk sambung mewarna)
  title: string;
  date: string; // ISO yyyy-mm-dd
  dataUrl: string; // PNG/JPEG data URL (kecil, untuk galeri/muat turun)
  fills?: Record<string, string>; // isian mewarna: regionId -> warna/corak
}

export interface SeniProgress {
  artworks: Artwork[];
  colourDrafts: Record<string, { fills: Record<string, string>; date: string }>;
  drawDraft: { layers: Record<string, string>; strokes: number; date: string } | null;
}

export interface LatihDraft {
  subject: string;
  topic: string;
  answered: number;
  total: number;
  date: string;
}

export interface SimDraft {
  subject: string;
  seed: number;
  answers: (number | string[] | null)[];
  written: string[];
  selfMarks: (number | null)[];
  secondsLeft: number;
  date: string;
}

export const SENI_MAX_ARTWORKS = 20;

// e-UPKK AI (v1.3.0): topik sembang terkini untuk Laporan Ibu Bapa
// (senarai tempatan; backend menyediakan senarai akaun apabila disambung).
export interface ChatTopicLog {
  topic: string;
  date: string;
}

export interface Progress {
  coins: number;
  stars: Record<string, number>;
  owned: string[];
  avatar: { skin: number; baju: string; kepala: string };
  bestExam: number | null;
  masjid: Record<string, number>;
  lang: "ms" | "en" | "jw";
  akhlak: AkhlakProgress;
  tiru: Record<string, TiruProgress>;
  upkk: UpkkProgress;
  hafazan: HafazanProgress;
  sessions: SessionLog[];
  cuti: CutiProgress;
  seni: SeniProgress;
  chatTopics: ChatTopicLog[];
  latihDraft: LatihDraft | null;
  simDraft: SimDraft | null;
  dunia: DuniaProgress;
  solat: SolatProgress;
  ramadan: RamadanProgress;
}

export interface Session {
  token: string;
  username: string;
  displayName: string;
  progress: Progress;
}

interface AccountRecord {
  username: string;
  displayName: string;
  salt: string;
  passHash: string;
  progress: Progress;
}

const ACCOUNTS_KEY = "game-jawi-accounts-v1";
const SESSIONS_KEY = "game-jawi-sessions-v1";

const freshAkhlak = (): AkhlakProgress => ({
  bestStars: {},
  bestScore: {},
  plays: 0,
  categories: {},
  traits: {},
  cards: {},
});

const freshCuti = (): CutiProgress => ({
  doneMissions: {},
  activeMission: null,
  dailyDone: {},
  dailyBonusDates: [],
  bonusStars: 0,
  activeDates: [],
  certDate: null,
});

const freshProgress = (): Progress => ({
  coins: 0,
  stars: {},
  owned: [],
  avatar: { skin: 1, baju: "hijau", kepala: "tiada" },
  bestExam: null,
  masjid: {},
  lang: "ms",
  akhlak: freshAkhlak(),
  tiru: {},
  upkk: { subjects: {}, topics: {}, latihanPlays: 0, simBest: null, simPlays: 0, simPass: 0 },
  hafazan: { surah: {}, doa: {} },
  sessions: [],
  cuti: freshCuti(),
  seni: { artworks: [], colourDrafts: {}, drawDraft: null },
  chatTopics: [],
  latihDraft: null,
  simDraft: null,
  dunia: freshDunia(),
  solat: freshSolat(),
  ramadan: freshRamadan(),
});

// Akaun lama (sebelum v1.1.0) tiada medan akhlak/tiru — lengkapkan
// dengan nilai lalai supaya permainan tidak rosak.
function normalizeProgress(p: Partial<Progress> | undefined): Progress {
  const base = freshProgress();
  if (!p || typeof p !== "object") return base;
  return {
    ...base,
    ...p,
    avatar: { ...base.avatar, ...(p.avatar ?? {}) },
    akhlak: { ...freshAkhlak(), ...(p.akhlak ?? {}) },
    tiru: p.tiru ?? {},
    upkk: { ...base.upkk, ...(p.upkk ?? {}) },
    hafazan: {
      surah: p.hafazan?.surah ?? {},
      doa: p.hafazan?.doa ?? {},
    },
    sessions: Array.isArray(p.sessions) ? p.sessions.slice(-200) : [],
    cuti: {
      ...freshCuti(),
      ...(p.cuti ?? {}),
      doneMissions: p.cuti?.doneMissions ?? {},
      dailyDone: p.cuti?.dailyDone ?? {},
      dailyBonusDates: Array.isArray(p.cuti?.dailyBonusDates) ? p.cuti.dailyBonusDates : [],
      activeDates: Array.isArray(p.cuti?.activeDates) ? p.cuti.activeDates.slice(-400) : [],
    },
    seni: {
      artworks: Array.isArray(p.seni?.artworks)
        ? p.seni.artworks.filter((a) => a && typeof a.dataUrl === "string").slice(0, SENI_MAX_ARTWORKS)
        : [],
      colourDrafts: p.seni?.colourDrafts && typeof p.seni.colourDrafts === "object" ? p.seni.colourDrafts : {},
      drawDraft: p.seni?.drawDraft && typeof p.seni.drawDraft === "object" ? p.seni.drawDraft : null,
    },
    chatTopics: Array.isArray(p.chatTopics) ? p.chatTopics.slice(-30) : [],
    latihDraft: p.latihDraft && typeof p.latihDraft === "object" ? p.latihDraft : null,
    simDraft: p.simDraft && typeof p.simDraft === "object" ? p.simDraft : null,
    dunia: normalizeDunia(p.dunia),
    solat: normalizeSolat(p.solat),
    ramadan: normalizeRamadan(p.ramadan),
  };
}

function loadAccounts(): Record<string, AccountRecord> {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, AccountRecord>;
    }
  } catch {
    // storan tidak tersedia — permainan berjalan tanpa simpanan kekal
  }
  return {};
}

function saveAccounts(accounts: Record<string, AccountRecord>): void {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // abaikan: sesi semasa tetap berjalan dalam memori
  }
}

function loadSessions(): Record<string, string> {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, string>;
    }
  } catch {
    // abaikan
  }
  return {};
}

function saveSessions(sessions: Record<string, string>): void {
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    // abaikan
  }
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (globalThis.crypto?.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Sandaran mudah jika WebCrypto tidak tersedia (konteks tidak selamat).
  let h = 5381;
  for (let i = 0; i < input.length; i++) h = ((h << 5) + h + input.charCodeAt(i)) >>> 0;
  return `fallback-${h.toString(16)}`;
}

function newToken(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") return crypto.randomUUID();
  return `tok-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function startSession(account: AccountRecord): Session {
  const token = newToken();
  const sessions = loadSessions();
  sessions[token] = account.username;
  saveSessions(sessions);
  return {
    token,
    username: account.username,
    displayName: account.displayName,
    progress: normalizeProgress(account.progress),
  };
}

function accountForToken(token: string): AccountRecord | null {
  if (!token) return null;
  const username = loadSessions()[token];
  if (!username) return null;
  return loadAccounts()[username] ?? null;
}

export const api = {
  async register(args: {
    username: string;
    password: string;
    displayName: string;
  }): Promise<Session> {
    const username = args.username.trim().toLowerCase();
    const displayName = args.displayName.trim();
    if (username.length < 3) throw new Error("Nama pengguna perlu sekurang-kurangnya 3 huruf");
    if (username.length > 20 || !/^[a-zA-Z0-9_]+$/.test(username)) {
      throw new Error("Nama pengguna hanya huruf, nombor dan _");
    }
    if (args.password.length < 4) throw new Error("Kata laluan perlu sekurang-kurangnya 4 aksara");
    if (!displayName) throw new Error("Nama panggilan diperlukan");
    if (!checkText(displayName).ok || !checkText(username).ok) {
      throw new Error("Nama itu mengandungi perkataan yang tidak sesuai. Jom guna nama yang baik.");
    }
    const accounts = loadAccounts();
    if (accounts[username]) {
      throw new Error("Nama pengguna ini sudah digunakan. Cuba nama lain.");
    }
    const salt = newToken();
    const account: AccountRecord = {
      username,
      displayName,
      salt,
      passHash: await hashPassword(args.password, salt),
      progress: freshProgress(),
    };
    accounts[username] = account;
    saveAccounts(accounts);
    return startSession(account);
  },

  async login(args: { username: string; password: string }): Promise<Session> {
    const account = loadAccounts()[args.username.trim().toLowerCase()];
    if (!account) {
      throw new Error("Akaun tidak dijumpai. Semak nama pengguna atau daftar akaun baru.");
    }
    const hash = await hashPassword(args.password, account.salt);
    if (hash !== account.passHash) {
      throw new Error("Kata laluan salah. Cuba lagi.");
    }
    return startSession(account);
  },

  async getState(args: { token: string }): Promise<Session> {
    const account = accountForToken(args.token);
    if (!account) throw new Error("Sesi tamat. Sila log masuk semula.");
    return {
      token: args.token,
      username: account.username,
      displayName: account.displayName,
      progress: normalizeProgress(account.progress),
    };
  },

  async saveProgress(args: { token: string; progress: Progress }): Promise<{ ok: true }> {
    const account = accountForToken(args.token);
    if (!account) throw new Error("Sesi tamat. Sila log masuk semula.");
    const accounts = loadAccounts();
    const stored = accounts[account.username];
    if (stored) {
      stored.progress = args.progress;
      saveAccounts(accounts);
    }
    return { ok: true as const };
  },

  async logout(args: { token: string }): Promise<{ ok: true }> {
    const sessions = loadSessions();
    delete sessions[args.token];
    saveSessions(sessions);
    return { ok: true as const };
  },
};

export type ApiResponse<T, K extends keyof T> = T[K] extends (
  ...args: never[]
) => Promise<infer R>
  ? R
  : never;
