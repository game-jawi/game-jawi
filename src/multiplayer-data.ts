// Main Bersama (v1.7.0): bilik kawan multiplayer + papan pendahulu.
// Backend: my.upkk.cloud /api/mp/* (polling 2 saat, token Kod Pemain).
// Bilik ialah perlumbaan pembelajaran sahaja: kuiz subjek, perlumbaan
// huruf Jawi, dan obby berpintu soalan. Tiada ganjaran rawak — skor
// deterministik (100 + bonus kelajuan). Anti-leka: matlamat sesi,
// peringatan rehat 20 minit, had masa harian ibu bapa (backend).

import { BACKEND_BASE } from "./chat-data";
import type { Lang } from "./i18n";
import { upkkQuestionsFor, type UpkkQuestion, type UpkkSubjectId } from "./upkk-data";
import { HURUF } from "./game-data";

export type MpMode = "quiz" | "letter" | "obby";
export type MpGoal = "finish_round" | "correct_8" | "correct_10";
export type MpBoard = "score" | "streak" | "helper";

// Frontend subject id -> backend subject id.
export const MP_SUBJECT_MAP: Record<UpkkSubjectId, string> = {
  quran: "al_quran",
  aqidah: "akidah",
  ibadah: "ibadah",
  sirah: "sirah",
  adab: "adab",
  jawi: "jawi_khat",
  arab: "bahasa_arab",
  amali: "amali_solat",
  pchi: "pchi",
};

export interface MpPlayer {
  player_id: number;
  name: string;
  avatar: string;
  is_host: boolean;
  is_guest: boolean;
  score: number;
  correct: number;
  answered: number;
  finished: boolean;
  helper_count: number;
  goal_achieved: boolean;
  is_me: boolean;
}
export interface MpChatMsg { id: number; player_id: number; name: string; kind: string; body: string; at: string }
export interface MpState {
  room: {
    code: string; subject: string; mode: MpMode; status: string;
    goal: { type: MpGoal; target: number };
    round_started_at: string | null; question_refs: string[] | null;
  };
  players: MpPlayer[];
  chat: MpChatMsg[];
  me: {
    player_id: number; is_host: boolean; can_free_chat: boolean; muted: boolean;
    answers: { q_index: number; choice: number; correct: boolean; points: number }[];
    session_seconds: number; break_due: boolean;
    minutes_today: number; daily_limit_min: number; limit_reached: boolean;
  } | null;
  podium: MpPlayer[] | null;
  server_time: string;
}
export interface MpBoardRow { rank: number; name: string; avatar?: string; subject?: string; score?: number; correct?: number; streak_days?: number; helps?: number; at?: string }
export interface MpObbyRow { rank: number; name: string; is_guest: boolean; time_ms: number; questions_correct: number; at: string }

// ---- Local identity storage ----
const TOKEN_KEY = "gj-mp-token-v1";
const GUEST_KEY = "gj-mp-guest-v1";
export function loadPlayToken(): string {
  try { return localStorage.getItem(TOKEN_KEY) ?? ""; } catch { return ""; }
}
export function savePlayToken(token: string): void {
  try { token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY); } catch { /* abaikan */ }
}
export function loadGuest(): { name: string; token: string } {
  try {
    const raw = localStorage.getItem(GUEST_KEY);
    if (raw) { const g = JSON.parse(raw); if (g && typeof g.name === "string") return { name: g.name, token: String(g.token ?? "") }; }
  } catch { /* abaikan */ }
  return { name: "", token: "" };
}
export function saveGuest(name: string, token: string): void {
  try { localStorage.setItem(GUEST_KEY, JSON.stringify({ name, token })); } catch { /* abaikan */ }
}

// ---- API client ----
export class MpError extends Error {
  code: string;
  detail?: unknown;
  constructor(code: string, detail?: unknown) { super(code); this.code = code; this.detail = detail; }
}

async function mpFetch<T>(path: string, opts: { method?: string; body?: unknown; guestToken?: string } = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = loadPlayToken();
  if (token) headers["X-MP-Token"] = token;
  const guest = opts.guestToken ?? loadGuest().token;
  if (guest) headers["X-MP-Guest-Token"] = guest;
  let res: Response;
  try {
    res = await fetch(`${BACKEND_BASE}${path}`, {
      method: opts.method ?? "GET",
      headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    });
  } catch {
    throw new MpError("network");
  }
  const data = (await res.json().catch(() => ({}))) as { error?: string; detail?: unknown };
  if (!res.ok) throw new MpError(data.error ?? `http_${res.status}`, data.detail);
  return data as T;
}

export const mpApi = {
  phrases: () => mpFetch<{ phrases: { id: number; ms: string; en: string }[] }>("/api/mp/phrases"),
  createRoom: (subject: UpkkSubjectId, mode: MpMode, goal: MpGoal) =>
    mpFetch<{ code: string; state: MpState }>("/api/mp/room/create", {
      method: "POST",
      body: { subject: MP_SUBJECT_MAP[subject], mode, goal },
    }),
  joinRoom: (code: string, guestName: string, consent: boolean) =>
    mpFetch<{ code: string; guest_token: string | null; state: MpState }>("/api/mp/room/join", {
      method: "POST",
      body: { code, guest_name: guestName, consent },
    }),
  state: (code: string) => mpFetch<{ state: MpState }>(`/api/mp/room/state?code=${encodeURIComponent(code)}`),
  start: (code: string, refs: string[], key: number[]) =>
    mpFetch<{ state: MpState }>("/api/mp/room/start", { method: "POST", body: { code, question_refs: refs, answer_key: key } }),
  answer: (code: string, qIndex: number, choice: number) =>
    mpFetch<{ result: { correct: boolean; points: number }; state: MpState }>("/api/mp/room/answer", {
      method: "POST", body: { code, q_index: qIndex, choice },
    }),
  finish: (code: string) => mpFetch<{ state: MpState }>("/api/mp/room/finish", { method: "POST", body: { code } }),
  chat: (code: string, kind: "quick" | "free", phraseId: number, body: string) =>
    mpFetch<{ state: MpState }>("/api/mp/room/chat", { method: "POST", body: { code, kind, phrase_id: phraseId, body } }),
  report: (code: string, reportedId: number, block: boolean) =>
    mpFetch<{ ok: boolean; state: MpState }>("/api/mp/room/report", {
      method: "POST", body: { code, reported_player_id: reportedId, reason: "", block },
    }),
  breakAck: (code: string) => mpFetch<{ state: MpState }>("/api/mp/room/break-ack", { method: "POST", body: { code } }),
  leave: (code: string) => mpFetch<{ ok: boolean }>("/api/mp/room/leave", { method: "POST", body: { code } }),
  leaderboard: (subject: string, period: "week" | "all", board: MpBoard) =>
    mpFetch<{ board: MpBoardRow[] }>(`/api/mp/leaderboard?subject=${encodeURIComponent(subject)}&period=${period}&board=${board}`),
  obbyBoard: (period: "week" | "all") => mpFetch<{ board: MpObbyRow[] }>(`/api/mp/obby/board?course=dunia-jawi-1&period=${period}`),
  obbyTime: (timeMs: number, questionsCorrect: number, guestName: string, consent: boolean) =>
    mpFetch<{ ok: boolean; board: MpObbyRow[] }>("/api/mp/obby/time", {
      method: "POST",
      body: { course: "dunia-jawi-1", time_ms: timeMs, questions_correct: questionsCorrect, guest_name: guestName, consent },
    }),
};

// ---- Race questions (deterministic from room code seed) ----
// Raceable kinds: single-answer questions only (order excluded).
export function raceableQuestions(subject: UpkkSubjectId): UpkkQuestion[] {
  return upkkQuestionsFor(subject).filter((q) => q.kind !== "order" && Array.isArray(q.options) && typeof q.answer === "number");
}

function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function seededPick<T>(arr: readonly T[], seed: number, count: number): T[] {
  const a = [...arr];
  let s = seed || 1;
  const rand = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, count);
}

export interface RaceQuestion { ref: string; prompt: string; options: string[]; answer: number; explain: string }

export function buildQuizRace(subject: UpkkSubjectId, roomCode: string): RaceQuestion[] {
  const pool = raceableQuestions(subject);
  return seededPick(pool, hashSeed(roomCode + subject), 10).map((q) => ({
    ref: q.id, prompt: q.prompt, options: q.options ?? [], answer: q.answer ?? 0, explain: q.explain,
  }));
}

// Letter race: "Huruf apakah ini?" from the 37-letter chart (deterministic).
export function buildLetterRace(roomCode: string): RaceQuestion[] {
  const seed = hashSeed(roomCode + "letter");
  const picked = seededPick(HURUF.map((h, i) => ({ ...h, idx: i })), seed, 10);
  return picked.map((h, qi) => {
    const distractors = seededPick(HURUF.filter((x) => x.nama !== h.nama), seed + qi * 97, 3).map((x) => x.nama);
    const options = seededPick([h.nama, ...distractors], seed + qi * 131, 4);
    return {
      ref: `huruf-${h.idx}`,
      prompt: `Huruf apakah ini? ${h.jawi}`,
      options,
      answer: options.indexOf(h.nama),
      explain: `Huruf ${h.jawi} ialah huruf ${h.nama}.`,
    };
  });
}

export function raceQuestionsFor(state: MpState): RaceQuestion[] {
  if (!state.room.question_refs) return [];
  if (state.room.mode === "letter") {
    const all = buildLetterRace(state.room.code);
    const byRef = new Map(all.map((q) => [q.ref, q]));
    return state.room.question_refs.map((r) => byRef.get(r)).filter((q): q is RaceQuestion => !!q);
  }
  const subject = (Object.entries(MP_SUBJECT_MAP).find(([, v]) => v === state.room.subject)?.[0] ?? "aqidah") as UpkkSubjectId;
  const byId = new Map(raceableQuestions(subject).map((q) => [q.id, q]));
  return state.room.question_refs
    .map((r) => byId.get(r))
    .filter((q): q is UpkkQuestion => !!q)
    .map((q) => ({ ref: q.id, prompt: q.prompt, options: q.options ?? [], answer: q.answer ?? 0, explain: q.explain }));
}

// Obby checkpoint questions: one short question per checkpoint (5 gates).
export function obbyGateQuestions(seedText: string): RaceQuestion[] {
  const subjects: UpkkSubjectId[] = ["aqidah", "ibadah", "sirah", "adab", "jawi"];
  return subjects.map((s, i) => {
    const pool = raceableQuestions(s);
    const q = seededPick(pool, hashSeed(seedText + s + i), 1)[0];
    return { ref: q.id, prompt: q.prompt, options: q.options ?? [], answer: q.answer ?? 0, explain: q.explain };
  });
}

// ---- Invite + formatting helpers ----
export function whatsappInviteUrl(code: string, lang: Lang): string {
  const text = lang === "en"
    ? `Assalamualaikum! Join my Game Jawi friend room. Room code: ${code}. Play at upkk.cloud/game.html`
    : `Assalamualaikum! Jom main Game Jawi sama-sama. Kod bilik: ${code}. Main di upkk.cloud/game.html`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
export function formatMs(ms: number): string {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
export function goalLabel(goal: MpGoal, lang: Lang): string {
  const m: Record<MpGoal, Record<Lang, string>> = {
    finish_round: { ms: "Siapkan 10 soalan", en: "Finish 10 questions", jw: "سيڤكن 10 سؤالن" },
    correct_8: { ms: "Betul sekurang-kurangnya 8", en: "At least 8 correct", jw: "بتول سكورڠ-كورڠڽ 8" },
    correct_10: { ms: "Betul semua 10", en: "All 10 correct", jw: "بتول سموا 10" },
  };
  return m[goal][lang];
}
export function errorText(code: string, lang: Lang): string {
  const E: Record<string, Record<Lang, string>> = {
    network: { ms: "Tiada sambungan. Semak internet dan cuba lagi.", en: "No connection. Check the internet and try again.", jw: "تياد سمبوڠن. سيمق اينترنيت دان چوبا لاݢي." },
    mp_room_not_found: { ms: "Bilik tidak dijumpai. Semak kod bilik.", en: "Room not found. Check the room code.", jw: "بيليق تيدق دجومڤاءي. سيمق كود بيليق." },
    mp_room_closed: { ms: "Bilik ini sudah ditutup.", en: "This room is closed.", jw: "بيليق اين سوده دتوتوڤ." },
    mp_room_playing: { ms: "Perlumbaan sudah bermula. Tunggu pusingan seterusnya.", en: "The race already started. Wait for the next round.", jw: "ڤرلومباءن سوده برمولا. توڠݢو ڤوسيڠن سترسڽ." },
    mp_room_full: { ms: "Bilik sudah penuh.", en: "The room is full.", jw: "بيليق سوده ڤنوه." },
    mp_consent_needed: { ms: "Ibu bapa perlu bersetuju dahulu untuk main sebagai tetamu.", en: "A parent must agree first to play as a guest.", jw: "ايبو باڤ ڤرلو برستوجو دهولو اونتوق ماءين سباݢاي تتامو." },
    mp_bad_name: { ms: "Guna nama pertama yang baik (huruf sahaja).", en: "Use a kind first name (letters only).", jw: "ݢونا نام ڤرتام يڠ باءيق (حروف سهاج)." },
    mp_child_token_needed: { ms: "Masukkan Kod Pemain dari ibu bapa untuk buat bilik.", en: "Enter the play code from your parent to create a room.", jw: "ماسوقكن كود ڤماءين دري ايبو باڤ اونتوق بوات بيليق." },
    mp_daily_limit: { ms: "Had masa hari ini sudah cukup. Rehat dahulu, sambung esok ya.", en: "Today's time limit is reached. Rest first, continue tomorrow.", jw: "حد ماس هاري اين سوده چوكوڤ. ريحت دهولو، سمبوڠ ايسوق يا." },
    mp_filtered: { ms: "Jom guna perkataan yang baik.", en: "Let us use kind words.", jw: "جوم ݢونا ڤركاتاءن يڠ باءيق." },
    mp_muted: { ms: "Chat direhatkan sekejap. Teruskan berlumba ya.", en: "Chat is resting for a while. Keep racing.", jw: "چات دريحتكن سكجڤ. تروسكن برلومبا يا." },
    mp_muted_strikes: { ms: "Chat direhatkan hingga esok kerana perkataan tidak sesuai. Jom guna perkataan yang baik.", en: "Chat is paused until tomorrow for unkind words. Let us use kind words.", jw: "چات دريحتكن هيڠݢ ايسوق كران ڤركاتاءن تيدق سسواي. جوم ݢونا ڤركاتاءن يڠ باءيق." },
    mp_free_chat_off: { ms: "Chat teks bebas belum dibenarkan ibu bapa. Guna frasa siap ya.", en: "Free-text chat is not allowed by your parent yet. Use the ready phrases.", jw: "چات تيكس بيبس بلوم دبنركن ايبو باڤ. ݢونا فراسا سياڤ يا." },
    mp_blocked_join: { ms: "Tidak dapat menyertai bilik ini.", en: "Cannot join this room.", jw: "تيدق داڤت مڽرتاءي بيليق اين." },
    rate_limited: { ms: "Terlalu laju. Tunggu sekejap.", en: "Too fast. Wait a moment.", jw: "تراللو لاجو. توڠݢو سكجڤ." },
    mp_disabled: { ms: "Main Bersama sedang berehat. Cuba lagi kemudian.", en: "Play Together is resting. Try again later.", jw: "ماءين برسام سدڠ بريحت. چوبا لاݢي كمودين." },
  };
  return (E[code] ?? E.network)[lang];
}

// ---- UI strings (self-contained trilingual table) ----
export const MP_STR = {
  ms: {
    title: "Main Bersama", subtitle: "Bilik kawan: berlumba belajar, bukan berlumba leka",
    createRoom: "Buat Bilik", joinRoom: "Sertai Bilik", roomCode: "Kod Bilik",
    enterCode: "Masukkan kod bilik", subject: "Subjek", mode: "Mod", goal: "Matlamat sesi",
    modeQuiz: "Perlumbaan Kuiz", modeLetter: "Perlumbaan Huruf Jawi", modeObby: "Obby + Soalan",
    playCode: "Kod Pemain", playCodeHint: "Kod dari ibu bapa (di my.upkk.cloud). Kod ini menyambungkan markah ke papan pendahulu.",
    saveCode: "Simpan Kod", guestName: "Nama pertama (tetamu)", consent: "Ibu bapa saya bersetuju saya main sebagai tetamu",
    waiting: "Menunggu kawan…", start: "Mula Perlumbaan", invite: "Jemput via WhatsApp",
    players: "Pemain", host: "Ketua bilik", guest: "Tetamu", you: "Anda",
    question: "Soalan", correct: "Betul! MasyaAllah", wrong: "Belum tepat. Baca penerangan ya", nextQuestion: "Soalan Seterusnya",
    podium: "Keputusan", goalDone: "Matlamat tercapai", helper: "Penolong Kawan",
    chat: "Chat bilik", send: "Hantar", report: "Lapor", block: "Sekat", reported: "Laporan dihantar. Terima kasih kerana menjaga kawan.",
    leaderboard: "Papan Pendahulu", boardScore: "Skor", boardStreak: "Streak Belajar", boardHelper: "Penolong Kawan",
    week: "Minggu Ini", allTime: "Sepanjang Masa", obbyBoard: "Obby Dunia Jawi",
    breakTitle: "Rehat sekejap", breakText: "Sudah 20 minit berlumba. Regangkan badan, minum air, lihat jauh sekejap. Sambung lagi selepas rehat ya.",
    breakContinue: "Sudah rehat, sambung", leaveRoom: "Keluar Bilik",
    limitText: "Masa Main Bersama hari ini", minutes: "minit",
    lobbyGoal: "Matlamat kita", finishEarly: "Tamatkan Pusingan", waitingHost: "Menunggu ketua bilik mulakan…",
    answeredOf: "dijawab", points: "mata", freeChatPh: "Tulis mesej yang baik…",
    obbyGate: "Pintu soalan", obbyGateText: "Jawab betul untuk teruskan obby",
    offlineNote: "Main Bersama perlukan internet dan akaun ibu bapa di my.upkk.cloud untuk Kod Pemain.",
    noBoard: "Belum ada rekod. Jadilah yang pertama, insyaAllah!",
    streakDays: "hari berturut-turut", helps: "kali membantu",
  },
  en: {
    title: "Play Together", subtitle: "Friend rooms: race to learn, not to idle",
    createRoom: "Create Room", joinRoom: "Join Room", roomCode: "Room Code",
    enterCode: "Enter room code", subject: "Subject", mode: "Mode", goal: "Session goal",
    modeQuiz: "Quiz Race", modeLetter: "Jawi Letter Race", modeObby: "Obby + Questions",
    playCode: "Play Code", playCodeHint: "Code from your parent (at my.upkk.cloud). It links your score to the leaderboard.",
    saveCode: "Save Code", guestName: "First name (guest)", consent: "My parent agrees I play as a guest",
    waiting: "Waiting for friends…", start: "Start Race", invite: "Invite via WhatsApp",
    players: "Players", host: "Room leader", guest: "Guest", you: "You",
    question: "Question", correct: "Correct! MashaAllah", wrong: "Not quite. Read the explanation", nextQuestion: "Next Question",
    podium: "Results", goalDone: "Goal achieved", helper: "Friend Helper",
    chat: "Room chat", send: "Send", report: "Report", block: "Block", reported: "Report sent. Thank you for looking after friends.",
    leaderboard: "Leaderboard", boardScore: "Score", boardStreak: "Learning Streak", boardHelper: "Friend Helper",
    week: "This Week", allTime: "All Time", obbyBoard: "Dunia Jawi Obby",
    breakTitle: "Take a break", breakText: "You have raced for 20 minutes. Stretch, drink water, look far away for a moment. Continue after resting.",
    breakContinue: "Rested, continue", leaveRoom: "Leave Room",
    limitText: "Play Together time today", minutes: "minutes",
    lobbyGoal: "Our goal", finishEarly: "End Round", waitingHost: "Waiting for the room leader to start…",
    answeredOf: "answered", points: "points", freeChatPh: "Write a kind message…",
    obbyGate: "Question gate", obbyGateText: "Answer correctly to continue the obby",
    offlineNote: "Play Together needs internet and a parent account at my.upkk.cloud for the play code.",
    noBoard: "No records yet. Be the first, inshaAllah!",
    streakDays: "days in a row", helps: "times helping",
  },
  jw: {
    title: "ماءين برسام", subtitle: "بيليق كاون: برلومبا بلاجر، بوكن برلومبا ليكا",
    createRoom: "بوات بيليق", joinRoom: "سرتاءي بيليق", roomCode: "كود بيليق",
    enterCode: "ماسوقكن كود بيليق", subject: "سوبجيك", mode: "مود", goal: "ماتلامت سيسي",
    modeQuiz: "ڤرلومباءن كوءيز", modeLetter: "ڤرلومباءن حروف جاوي", modeObby: "اوبي + سؤالن",
    playCode: "كود ڤماءين", playCodeHint: "كود دري ايبو باڤ (د my.upkk.cloud). كود اين مڽمبوڠكن مركه ك ڤاڤن ڤندهولو.",
    saveCode: "سيمڤن كود", guestName: "نام ڤرتام (تتامو)", consent: "ايبو باڤ ساي برستوجو ساي ماءين سباݢاي تتامو",
    waiting: "منوڠݢو كاون…", start: "مولا ڤرلومباءن", invite: "جمڤوت via WhatsApp",
    players: "ڤماءين", host: "كتوا بيليق", guest: "تتامو", you: "اندا",
    question: "سؤالن", correct: "بتول! ماشاء الله", wrong: "بلوم تڤت. باچ ڤنرڠن يا", nextQuestion: "سؤالن سترسڽ",
    podium: "كڤوتوسن", goalDone: "ماتلامت ترچاڤاي", helper: "ڤنولوڠ كاون",
    chat: "چات بيليق", send: "هنتر", report: "لاڤور", block: "سكت", reported: "لاڤورن دهنتر. تريما كاسيه كران منجاݢ كاون.",
    leaderboard: "ڤاڤن ڤندهولو", boardScore: "سكور", boardStreak: "ستريك بلاجر", boardHelper: "ڤنولوڠ كاون",
    week: "ميڠݢو اين", allTime: "سڤنجڠ ماس", obbyBoard: "اوبي دنيا جاوي",
    breakTitle: "ريحت سكجڤ", breakText: "سوده 20 مينيت برلومبا. رݢڠكن بادن، مينوم اءير، ليهت جاوه سكجڤ. سمبوڠ لاݢي سلڤس ريحت يا.",
    breakContinue: "سوده ريحت، سمبوڠ", leaveRoom: "كلور بيليق",
    limitText: "ماس ماءين برسام هاري اين", minutes: "مينيت",
    lobbyGoal: "ماتلامت كيت", finishEarly: "تمتكن ڤوسيڠن", waitingHost: "منوڠݢو كتوا بيليق مولاكن…",
    answeredOf: "دجواب", points: "مات", freeChatPh: "توليس ميسيج يڠ باءيق…",
    obbyGate: "ڤينتو سؤالن", obbyGateText: "جواب بتول اونتوق تروسكن اوبي",
    offlineNote: "ماءين برسام ڤرلو اينترنيت دان اكاون ايبو باڤ د my.upkk.cloud اونتوق كود ڤماءين.",
    noBoard: "بلوم اد ريكود. جاديله يڠ ڤرتام، ان شاء الله!",
    streakDays: "هاري برتوروت-توروت", helps: "كالي ممبنتو",
  },
} as const;
export type MpStr = (typeof MP_STR)["ms"];
