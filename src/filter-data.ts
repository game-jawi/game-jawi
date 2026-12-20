// Penapis perkataan tidak baik (Game Jawi v1.3.0) — tapisan awal di
// peranti yang mencerminkan peraturan backend akaun.upkk.cloud:
// senarai BM/EN + penormalan leetspeak. Input yang disekat tidak
// dihantar; kanak-kanak ditunjukkan mesej lembut "Jom guna perkataan
// yang baik". Senarai ini dikongsi semangatnya dengan senarai backend
// — kemas kini kedua-duanya bersama.

// Perkataan tunggal (BM + EN). Bentuk dinormalkan semasa semakan:
// huruf kecil, leetspeak ditukar, huruf berulang dimampatkan.
export const BLOCKED_WORDS: string[] = [
  // BM
  "bodoh", "tolol", "bangang", "bebal", "babi", "anjing", "sial",
  "celaka", "jahanam", "bangsat", "keparat", "lahanat", "laknat",
  "pukimak", "kimak", "puki", "lancau", "butoh", "kontol", "memek",
  "cibai", "pondan", "pelacur", "sundal", "mampus", "mampos",
  "haramjadah", "ngentot", "jancok", "asu", "kirik", "setan",
  "knn", "pkn", "gampang", "bedebah", "terkutuk",
  // EN
  "fuck", "fucking", "motherfucker", "shit", "bullshit", "bitch",
  "bastard", "asshole", "dickhead", "pussy", "cunt", "whore",
  "slut", "nigger", "faggot", "retard", "idiot", "moron", "dumbass",
];

// Frasa (disemak pada teks ternormal tanpa ruang supaya "m a k kau"
// dan "makkau" turut dikesan).
export const BLOCKED_PHRASES: string[] = [
  "makkau", "pukimak", "anakharam", "makhang", "pukimakkau",
  "fuckyou", "fuckoff", "sonofabitch", "shutup",
];

const LEET_MAP: Record<string, string> = {
  "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b",
  "@": "a", "$": "s", "!": "i", "+": "t",
};

// Normalisasi: huruf kecil, leetspeak -> huruf, buang bukan huruf,
// mampatkan huruf berulang (bodooh -> bodoh).
export function normalizeForFilter(text: string): string {
  const lower = text.toLowerCase();
  let out = "";
  for (const ch of lower) {
    const mapped = LEET_MAP[ch] ?? ch;
    if (/[a-z ]/.test(mapped)) out += mapped;
    else if (ch === " " || ch === "\t" || ch === "\n") out += " ";
  }
  return out.replace(/(.)\1+/g, "$1").replace(/\s+/g, " ").trim();
}

const NORMALIZED_WORDS = BLOCKED_WORDS.map((w) => normalizeForFilter(w));
const NORMALIZED_PHRASES = BLOCKED_PHRASES.map((p) => normalizeForFilter(p).replace(/ /g, ""));

export interface FilterResult {
  ok: boolean;
  matched?: string;
}

// Semak teks bebas (mesej sembang, nama anak, jawapan AI luar talian).
// Peraturan: padanan token tepat; token yang bermula dengan perkataan
// tersekat (imbuhan seperti "bodohnya", "sialan") untuk perkataan
// 4+ huruf; frasa disemak pada teks tanpa ruang.
export function checkText(text: string): FilterResult {
  if (!text || !text.trim()) return { ok: true };
  const normalized = normalizeForFilter(text);
  const tokens = normalized.split(" ").filter(Boolean);
  for (const token of tokens) {
    for (const word of NORMALIZED_WORDS) {
      if (token === word) return { ok: false, matched: word };
      if (word.length >= 4 && token.startsWith(word)) return { ok: false, matched: word };
    }
  }
  const joined = tokens.join("").replace(/(.)\1+/g, "$1");
  for (const phrase of NORMALIZED_PHRASES) {
    if (phrase.length >= 5 && joined.includes(phrase)) return { ok: false, matched: phrase };
  }
  // Ejaan berjarak satu huruf: "b o d o h" -> token tunggal huruf digabung.
  const singleLetters = tokens.filter((t) => t.length === 1).join("");
  if (singleLetters.length >= 4) {
    for (const word of NORMALIZED_WORDS) {
      if (singleLetters.includes(word)) return { ok: false, matched: word };
    }
  }
  return { ok: true };
}

export function isCleanText(text: string): boolean {
  return checkText(text).ok;
}
