// Permainan Mini (v1.4.0): data + enjin tulen untuk empat permainan
// santai — Padan Pasangan, Susun Ayat Jawi, Teka Perkataan, Kira Cepat.
// Tiada import modul lain: fail ini mesti boleh dimuatkan terus oleh
// ujian logik node (tests/v140-logic.mjs). Semua fungsi enjin tulen dan
// menerima rng supaya ujian boleh deterministik.
//
// Prinsip santai: tiada nyawa, tiada masa yang menghukum (Kira Cepat
// 60 saat hanya mengira markah peribadi), bintang minimum 1 apabila
// permainan siap. Ganjaran ikut ekonomi sedia ada: dinar = unit betul
// × 5 + bintang × 10 (sama formula misi Cuti Sekolah).

export type MiniGameId = "padan" | "susun" | "teka" | "kira";
export type Rng = () => number;

/** RNG deterministik (mulberry32) untuk ujian dan susunan boleh ulang. */
export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(arr: readonly T[], rng: Rng): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i] as T;
    out[i] = out[j] as T;
    out[j] = tmp;
  }
  return out;
}

export function sample<T>(arr: readonly T[], n: number, rng: Rng): T[] {
  return shuffle(arr, rng).slice(0, Math.max(0, Math.min(n, arr.length)));
}

/** Ganjaran konsisten dengan modul lain: 5 dinar seunit betul + 10 sebintang. */
export function rewardFor(correctUnits: number, stars: number): { coins: number; stars: number } {
  const s = Math.max(1, Math.min(3, stars));
  return { coins: Math.max(0, correctUnits) * 5 + s * 10, stars: s };
}

// ── 1) Padan Pasangan (Memory Match) ────────────────────────────────────────

export interface MatchPair {
  id: string;
  arabic: string;
  ms: string;
  en: string;
  cat: string;
}

// 30 pasangan kosa kata Bahasa Arab UPKK: keluarga, sekolah, badan,
// nombor, warna, alam.
export const MATCH_PAIRS: MatchPair[] = [
  { id: "ab", arabic: "أب", ms: "Ayah", en: "Father", cat: "keluarga" },
  { id: "umm", arabic: "أم", ms: "Ibu", en: "Mother", cat: "keluarga" },
  { id: "akh", arabic: "أخ", ms: "Abang / adik lelaki", en: "Brother", cat: "keluarga" },
  { id: "ukht", arabic: "أخت", ms: "Kakak / adik perempuan", en: "Sister", cat: "keluarga" },
  { id: "jadd", arabic: "جد", ms: "Datuk", en: "Grandfather", cat: "keluarga" },
  { id: "jaddah", arabic: "جدة", ms: "Nenek", en: "Grandmother", cat: "keluarga" },
  { id: "kitab", arabic: "كتاب", ms: "Buku", en: "Book", cat: "sekolah" },
  { id: "qalam", arabic: "قلم", ms: "Pen", en: "Pen", cat: "sekolah" },
  { id: "bab", arabic: "باب", ms: "Pintu", en: "Door", cat: "sekolah" },
  { id: "madrasah", arabic: "مدرسة", ms: "Sekolah", en: "School", cat: "sekolah" },
  { id: "muallim", arabic: "معلم", ms: "Guru", en: "Teacher", cat: "sekolah" },
  { id: "maktab", arabic: "مكتب", ms: "Meja", en: "Desk", cat: "sekolah" },
  { id: "ras", arabic: "رأس", ms: "Kepala", en: "Head", cat: "badan" },
  { id: "yad", arabic: "يد", ms: "Tangan", en: "Hand", cat: "badan" },
  { id: "ayn", arabic: "عين", ms: "Mata", en: "Eye", cat: "badan" },
  { id: "udhun", arabic: "أذن", ms: "Telinga", en: "Ear", cat: "badan" },
  { id: "fam", arabic: "فم", ms: "Mulut", en: "Mouth", cat: "badan" },
  { id: "qadam", arabic: "قدم", ms: "Kaki", en: "Foot", cat: "badan" },
  { id: "wahid", arabic: "واحد", ms: "Satu", en: "One", cat: "nombor" },
  { id: "ithnan", arabic: "اثنان", ms: "Dua", en: "Two", cat: "nombor" },
  { id: "thalathah", arabic: "ثلاثة", ms: "Tiga", en: "Three", cat: "nombor" },
  { id: "arbah", arabic: "أربعة", ms: "Empat", en: "Four", cat: "nombor" },
  { id: "khamsah", arabic: "خمسة", ms: "Lima", en: "Five", cat: "nombor" },
  { id: "ahmar", arabic: "أحمر", ms: "Merah", en: "Red", cat: "warna" },
  { id: "azraq", arabic: "أزرق", ms: "Biru", en: "Blue", cat: "warna" },
  { id: "akhdar", arabic: "أخضر", ms: "Hijau", en: "Green", cat: "warna" },
  { id: "asfar", arabic: "أصفر", ms: "Kuning", en: "Yellow", cat: "warna" },
  { id: "shams", arabic: "شمس", ms: "Matahari", en: "Sun", cat: "alam" },
  { id: "qamar", arabic: "قمر", ms: "Bulan", en: "Moon", cat: "alam" },
  { id: "ma", arabic: "ماء", ms: "Air", en: "Water", cat: "alam" },
];

export const PADAN_DIFFICULTIES = [6, 8, 12] as const;

export interface MatchCard {
  key: string;
  pairId: string;
  kind: "ar" | "ms";
  text: string;
}

export function pickPairs(count: number, rng: Rng): MatchPair[] {
  return sample(MATCH_PAIRS, count, rng);
}

/** Bina dek: satu kad Arab + satu kad makna bagi setiap pasangan, dikocok. */
export function shuffleDeck(pairs: readonly MatchPair[], rng: Rng): MatchCard[] {
  const cards: MatchCard[] = [];
  for (const p of pairs) {
    cards.push({ key: `${p.id}-ar`, pairId: p.id, kind: "ar", text: p.arabic });
    cards.push({ key: `${p.id}-ms`, pairId: p.id, kind: "ms", text: p.ms });
  }
  return shuffle(cards, rng);
}

export function isMatchWin(matchedPairs: number, totalPairs: number): boolean {
  return totalPairs > 0 && matchedPairs >= totalPairs;
}

/** Bintang ikut bilangan percubaan (moves): santai, siap sahaja ≥ 1 bintang. */
export function matchStars(moves: number, pairs: number): number {
  if (pairs <= 0) return 1;
  if (moves <= pairs + Math.ceil(pairs / 2)) return 3;
  if (moves <= pairs * 2 + Math.ceil(pairs / 2)) return 2;
  return 1;
}

// ── 2) Susun Ayat Jawi ──────────────────────────────────────────────────────

export interface JawiSentence {
  id: string;
  /** Perkataan Jawi dalam susunan betul (tertib ayat Melayu). */
  words: string[];
  ms: string;
  en: string;
  topic: string;
}

// 12 ayat Jawi daripada topik UPKK. Perkataan dalam satu ayat unik
// supaya jubin boleh dipadankan semula apabila permainan disambung.
export const SENTENCES: JawiSentence[] = [
  { id: "s1", words: ["الله", "ايت", "ساتو"], ms: "Allah itu satu", en: "Allah is One", topic: "Akidah" },
  { id: "s2", words: ["ساي", "سولت", "ليم", "وقتو"], ms: "Saya solat lima waktu", en: "I pray five times a day", topic: "Ibadah" },
  { id: "s3", words: ["نبي", "محمد", "رسول", "الله"], ms: "Nabi Muhammad ialah pesuruh Allah", en: "Prophet Muhammad is the Messenger of Allah", topic: "Sirah" },
  { id: "s4", words: ["ساي", "سايڠ", "ايبو", "باڤ"], ms: "Saya sayang ibu bapa", en: "I love my parents", topic: "Akhlak" },
  { id: "s5", words: ["کامي", "مڠاجي", "القرءان"], ms: "Kami mengaji al-Quran", en: "We recite the Quran", topic: "Quran" },
  { id: "s6", words: ["ساي", "بروضوء", "دهولو"], ms: "Saya berwuduk dahulu", en: "I take wudu first", topic: "Ibadah" },
  { id: "s7", words: ["اسلام", "ايت", "اݢام", "ساي"], ms: "Islam itu agama saya", en: "Islam is my religion", topic: "Akidah" },
  { id: "s8", words: ["کامي", "ڤواسا", "دبولن", "رمضان"], ms: "Kami puasa di bulan Ramadan", en: "We fast in the month of Ramadan", topic: "Ibadah" },
  { id: "s9", words: ["ساي", "برکات", "بنر"], ms: "Saya berkata benar", en: "I speak the truth", topic: "Akhlak" },
  { id: "s10", words: ["الله", "مڽايڠي", "همباڽ"], ms: "Allah menyayangi hamba-Nya", en: "Allah loves His servants", topic: "Akidah" },
  { id: "s11", words: ["ساي", "بلاجر", "جاوي"], ms: "Saya belajar Jawi", en: "I learn Jawi", topic: "Jawi" },
  { id: "s12", words: ["کامي", "بردواء", "کڤد", "الله"], ms: "Kami berdoa kepada Allah", en: "We pray to Allah", topic: "Ibadah" },
];

export const SUSUN_ROUND = 5;

export interface WordTile {
  id: string;
  word: string;
}

/** Jubin perkataan dikocok; elak susunan asal yang sudah betul. */
export function sentenceTiles(s: JawiSentence, rng: Rng): WordTile[] {
  const tiles: WordTile[] = s.words.map((word, i) => ({ id: `${s.id}-w${i}`, word }));
  let out = shuffle(tiles, rng);
  if (out.length > 1 && out.every((t, i) => t.word === s.words[i])) {
    out = shuffle(out, rng);
    if (out.every((t, i) => t.word === s.words[i])) out = [...out.slice(1), out[0] as WordTile];
  }
  return out;
}

/** Semak susunan perkataan yang diletak pemain berbanding ayat betul. */
export function checkSentence(placed: readonly string[], s: JawiSentence): boolean {
  if (placed.length !== s.words.length) return false;
  return placed.every((w, i) => w === s.words[i]);
}

/** Bilangan kedudukan yang betul (untuk maklum balas lembut & peratus). */
export function sentenceCorrectPositions(placed: readonly string[], s: JawiSentence): number {
  let n = 0;
  for (let i = 0; i < Math.min(placed.length, s.words.length); i++) {
    if (placed[i] === s.words[i]) n++;
  }
  return n;
}

/** Bintang Susun ikut bilangan semakan belum tepat sepanjang pusingan. */
export function susunStars(wrongChecks: number): number {
  if (wrongChecks <= 1) return 3;
  if (wrongChecks <= 4) return 2;
  return 1;
}

// ── 3) Teka Perkataan ───────────────────────────────────────────────────────

// 37 huruf Jawi — susunan sama seperti carta HURUF dalam game-data.ts.
export const JAWI_ALPHABET: string[] = [
  "ا", "ب", "ت", "ث", "ج", "چ", "ح", "خ", "د", "ذ", "ر", "ز", "س", "ش", "ص", "ض",
  "ط", "ظ", "ع", "غ", "ڠ", "ف", "ڤ", "ق", "ک", "ݢ", "ل", "م", "ن", "ه", "و", "ۏ",
  "ي", "ڽ", "ة", "ى", "ء",
];

export interface GuessWord {
  id: string;
  jawi: string;
  clueMs: string;
  clueEn: string;
  cat: string;
}

// 48 perkataan Jawi: Akidah, Ibadah, Sirah, Akhlak & Quran, umum.
export const GUESS_WORDS: GuessWord[] = [
  { id: "allah", jawi: "الله", clueMs: "Tuhan yang satu, Pencipta segala-galanya", clueEn: "The One God, Creator of everything", cat: "Akidah" },
  { id: "iman", jawi: "ايمان", clueMs: "Percaya dalam hati", clueEn: "Belief in the heart", cat: "Akidah" },
  { id: "islam", jawi: "اسلام", clueMs: "Agama kita", clueEn: "Our religion", cat: "Akidah" },
  { id: "nabi", jawi: "نبي", clueMs: "Pesuruh Allah", clueEn: "Messenger of Allah", cat: "Akidah" },
  { id: "rasul", jawi: "رسول", clueMs: "Utusan Allah yang membawa wahyu", clueEn: "Allah's messenger who brings revelation", cat: "Akidah" },
  { id: "tauhid", jawi: "توحيد", clueMs: "Mengesakan Allah", clueEn: "Believing Allah is One", cat: "Akidah" },
  { id: "solat", jawi: "سولت", clueMs: "Ibadah lima waktu sehari", clueEn: "Worship five times a day", cat: "Ibadah" },
  { id: "wuduk", jawi: "وضوء", clueMs: "Bersuci sebelum solat", clueEn: "Washing before prayer", cat: "Ibadah" },
  { id: "puasa", jawi: "ڤواسا", clueMs: "Menahan lapar di bulan Ramadan", clueEn: "Fasting in Ramadan", cat: "Ibadah" },
  { id: "zakat", jawi: "زکاة", clueMs: "Memberi sebahagian harta kepada yang memerlukan", clueEn: "Giving part of your wealth to those in need", cat: "Ibadah" },
  { id: "haji", jawi: "حج", clueMs: "Ibadah di Makkah sekali seumur hidup", clueEn: "Worship in Makkah once in a lifetime", cat: "Ibadah" },
  { id: "masjid", jawi: "مسجد", clueMs: "Tempat kita solat berjemaah", clueEn: "Where we pray together", cat: "Ibadah" },
  { id: "azan", jawi: "اذان", clueMs: "Panggilan untuk solat", clueEn: "The call to prayer", cat: "Ibadah" },
  { id: "doa", jawi: "دعاء", clueMs: "Memohon kepada Allah", clueEn: "Asking Allah", cat: "Ibadah" },
  { id: "sedekah", jawi: "صدقة", clueMs: "Memberi dengan ikhlas", clueEn: "Giving sincerely", cat: "Ibadah" },
  { id: "sujud", jawi: "سجود", clueMs: "Meletakkan dahi ke lantai dalam solat", clueEn: "Placing the forehead on the floor in prayer", cat: "Ibadah" },
  { id: "rukuk", jawi: "رکوع", clueMs: "Membongkok dalam solat", clueEn: "Bowing in prayer", cat: "Ibadah" },
  { id: "takbir", jawi: "تکبير", clueMs: "Ucapan Allahu Akbar", clueEn: "Saying Allahu Akbar", cat: "Ibadah" },
  { id: "muhammad", jawi: "محمد", clueMs: "Nabi terakhir", clueEn: "The last prophet", cat: "Sirah" },
  { id: "makkah", jawi: "مکة", clueMs: "Kota kelahiran Nabi", clueEn: "City where the Prophet was born", cat: "Sirah" },
  { id: "madinah", jawi: "مدينة", clueMs: "Kota tempat Nabi berhijrah", clueEn: "City the Prophet migrated to", cat: "Sirah" },
  { id: "hijrah", jawi: "هجرة", clueMs: "Perpindahan Nabi dari Makkah ke Madinah", clueEn: "The Prophet's move from Makkah to Madinah", cat: "Sirah" },
  { id: "sahabat", jawi: "صحابت", clueMs: "Kawan-kawan Nabi", clueEn: "Companions of the Prophet", cat: "Sirah" },
  { id: "khadijah", jawi: "خديجة", clueMs: "Isteri Nabi Muhammad", clueEn: "Wife of Prophet Muhammad", cat: "Sirah" },
  { id: "bilal", jawi: "بلال", clueMs: "Tukang azan pertama", clueEn: "The first muezzin", cat: "Sirah" },
  { id: "sabar", jawi: "صبر", clueMs: "Tenang dan tidak mudah marah", clueEn: "Calm and patient", cat: "Akhlak" },
  { id: "syukur", jawi: "شکور", clueMs: "Berterima kasih atas nikmat Allah", clueEn: "Thankful for Allah's blessings", cat: "Akhlak" },
  { id: "jujur", jawi: "جوجور", clueMs: "Berkata benar", clueEn: "Speaking the truth", cat: "Akhlak" },
  { id: "amanah", jawi: "امانه", clueMs: "Boleh dipercayai", clueEn: "Trustworthy", cat: "Akhlak" },
  { id: "rahmat", jawi: "رحمت", clueMs: "Kasih sayang Allah", clueEn: "Allah's mercy", cat: "Akhlak" },
  { id: "quran", jawi: "قرءان", clueMs: "Kitab Allah", clueEn: "Allah's book", cat: "Quran" },
  { id: "ayat", jawi: "اية", clueMs: "Baris dalam al-Quran", clueEn: "A verse in the Quran", cat: "Quran" },
  { id: "surah", jawi: "سورة", clueMs: "Bab dalam al-Quran", clueEn: "A chapter in the Quran", cat: "Quran" },
  { id: "jawi", jawi: "جاوي", clueMs: "Tulisan yang kita belajar", clueEn: "The script we are learning", cat: "Umum" },
  { id: "huruf", jawi: "حروف", clueMs: "ا ب ت adalah contohnya", clueEn: "ا ب ت are examples of these", cat: "Umum" },
  { id: "kitab", jawi: "کتاب", clueMs: "Buku dalam bahasa Arab", clueEn: "Book in Arabic", cat: "Umum" },
  { id: "ilmu", jawi: "علمو", clueMs: "Pengetahuan yang kita cari", clueEn: "Knowledge we seek", cat: "Umum" },
  { id: "guru", jawi: "ݢورو", clueMs: "Orang yang mengajar kita", clueEn: "The person who teaches us", cat: "Umum" },
  { id: "sekolah", jawi: "سکوله", clueMs: "Tempat kita belajar", clueEn: "Where we learn", cat: "Umum" },
  { id: "kawan", jawi: "کاون", clueMs: "Sahabat yang baik", clueEn: "A good friend", cat: "Umum" },
  { id: "ibu", jawi: "ايبو", clueMs: "Orang yang melahirkan kita", clueEn: "The person who gave birth to us", cat: "Umum" },
  { id: "bapa", jawi: "باڤ", clueMs: "Ketua keluarga", clueEn: "Head of the family", cat: "Umum" },
  { id: "anak", jawi: "انق", clueMs: "Buah hati ibu bapa", clueEn: "Parents' beloved child", cat: "Umum" },
  { id: "rumah", jawi: "رومه", clueMs: "Tempat kita tinggal", clueEn: "Where we live", cat: "Umum" },
  { id: "air", jawi: "اير", clueMs: "Kita minum setiap hari", clueEn: "We drink it every day", cat: "Umum" },
  { id: "bulan", jawi: "بولن", clueMs: "Bersinar pada waktu malam", clueEn: "Shines at night", cat: "Umum" },
  { id: "bintang", jawi: "بنتڠ", clueMs: "Berkelip di langit malam", clueEn: "Twinkles in the night sky", cat: "Umum" },
  { id: "matahari", jawi: "متهاري", clueMs: "Terbit pada waktu pagi", clueEn: "Rises in the morning", cat: "Umum" },
];

export const TEKA_ROUND = 5;

/** Huruf-huruf perkataan (setiap huruf satu titik kod — tiada tanda gabungan). */
export function wordLetters(w: GuessWord): string[] {
  return [...w.jawi];
}

export interface GuessState {
  /** Huruf terdedah mengikut kedudukan, null = masih tersembunyi. */
  display: (string | null)[];
  won: boolean;
  /** Huruf diteka yang tiada dalam perkataan. */
  wrong: string[];
  revealedCount: number;
}

/**
 * Keadaan tekaan: huruf terdedah apabila diteka betul atau diberi
 * petunjuk (hint). Meneka satu huruf mendedahkan semua kedudukannya.
 */
export function guessState(w: GuessWord, guessed: readonly string[], hinted: readonly string[]): GuessState {
  const letters = wordLetters(w);
  const open = new Set<string>([...guessed, ...hinted]);
  const display = letters.map((l) => (open.has(l) ? l : null));
  const wrong = [...new Set(guessed.filter((g) => !letters.includes(g)))];
  return {
    display,
    won: display.every((d) => d !== null),
    wrong,
    revealedCount: display.filter((d) => d !== null).length,
  };
}

/** Petunjuk: huruf tersembunyi pertama (tertib perkataan) — percuma, tiada penalti. */
export function hintLetter(w: GuessWord, guessed: readonly string[], hinted: readonly string[]): string | null {
  const open = new Set<string>([...guessed, ...hinted]);
  for (const l of wordLetters(w)) {
    if (!open.has(l)) return l;
  }
  return null;
}

/** Bintang Teka ikut jumlah huruf salah + petunjuk sepanjang pusingan. */
export function tekaStars(wrongLetters: number, hintsUsed: number): number {
  const cost = wrongLetters + hintsUsed;
  if (cost <= 3) return 3;
  if (cost <= 8) return 2;
  return 1;
}

// ── 4) Kira Cepat ───────────────────────────────────────────────────────────

export const KIRA_SECONDS = 60;

export type KiraKind = "math" | "rakaat" | "islam";

export interface KiraQuestion {
  kind: KiraKind;
  qMs: string;
  qEn: string;
  answer: number;
  choices: number[];
  explainMs: string;
  explainEn: string;
}

export const RAKAAT: { nameMs: string; nameEn: string; rakaat: number }[] = [
  { nameMs: "Subuh", nameEn: "Fajr", rakaat: 2 },
  { nameMs: "Zohor", nameEn: "Dhuhr", rakaat: 4 },
  { nameMs: "Asar", nameEn: "Asr", rakaat: 4 },
  { nameMs: "Maghrib", nameEn: "Maghrib", rakaat: 3 },
  { nameMs: "Isyak", nameEn: "Isha", rakaat: 4 },
];

export const RAKAAT_TOTAL = RAKAAT.reduce((a, r) => a + r.rakaat, 0); // 17

export const ISLAM_COUNTS: { qMs: string; qEn: string; answer: number; explainMs: string; explainEn: string }[] = [
  { qMs: "Berapa bilangan Rukun Islam?", qEn: "How many pillars of Islam are there?", answer: 5, explainMs: "Rukun Islam ada lima: syahadah, solat, puasa, zakat dan haji.", explainEn: "There are five pillars: shahadah, prayer, fasting, zakat and hajj." },
  { qMs: "Berapa bilangan Rukun Iman?", qEn: "How many pillars of Iman are there?", answer: 6, explainMs: "Rukun Iman ada enam, bermula dengan beriman kepada Allah.", explainEn: "There are six pillars of Iman, starting with belief in Allah." },
  { qMs: "Berapa bulan dalam setahun Hijrah?", qEn: "How many months are in a Hijri year?", answer: 12, explainMs: "Setahun Hijrah ada 12 bulan, dari Muharam hingga Zulhijah.", explainEn: "A Hijri year has 12 months, from Muharram to Dhulhijjah." },
  { qMs: "Berapa waktu solat fardu sehari?", qEn: "How many obligatory prayers are there each day?", answer: 5, explainMs: "Solat fardu lima waktu: Subuh, Zohor, Asar, Maghrib dan Isyak.", explainEn: "Five daily prayers: Fajr, Dhuhr, Asr, Maghrib and Isha." },
  { qMs: "Berapa juzuk dalam al-Quran?", qEn: "How many juz are in the Quran?", answer: 30, explainMs: "Al-Quran dibahagi kepada 30 juzuk.", explainEn: "The Quran is divided into 30 juz." },
  { qMs: "Berapa surah dalam al-Quran?", qEn: "How many surahs are in the Quran?", answer: 114, explainMs: "Al-Quran mempunyai 114 surah, dari al-Fatihah hingga an-Nas.", explainEn: "The Quran has 114 surahs, from al-Fatihah to an-Nas." },
  { qMs: "Berapa nama Allah dalam Asmaul Husna?", qEn: "How many names of Allah are in Asmaul Husna?", answer: 99, explainMs: "Asmaul Husna ada 99 nama yang indah.", explainEn: "Asmaul Husna has 99 beautiful names." },
  { qMs: "Berapa orang Khulafa ar-Rasyidin?", qEn: "How many Rightly Guided Caliphs were there?", answer: 4, explainMs: "Empat orang: Abu Bakar, Umar, Uthman dan Ali.", explainEn: "Four: Abu Bakr, Umar, Uthman and Ali." },
  { qMs: "Ramadan bulan ke berapa dalam tahun Hijrah?", qEn: "Ramadan is which month of the Hijri year?", answer: 9, explainMs: "Ramadan ialah bulan kesembilan dalam kalendar Hijrah.", explainEn: "Ramadan is the ninth month of the Hijri calendar." },
  { qMs: "Berapa hari dalam seminggu?", qEn: "How many days are in a week?", answer: 7, explainMs: "Seminggu ada tujuh hari.", explainEn: "A week has seven days." },
  { qMs: "Berapa orang Nabi Ulul Azmi?", qEn: "How many Ulul Azmi prophets are there?", answer: 5, explainMs: "Lima orang: Nuh, Ibrahim, Musa, Isa dan Muhammad.", explainEn: "Five: Nuh, Ibrahim, Musa, Isa and Muhammad." },
];

function intIn(rng: Rng, lo: number, hi: number): number {
  return lo + Math.floor(rng() * (hi - lo + 1));
}

function buildChoices(answer: number, rng: Rng, pool?: readonly number[]): number[] {
  const opts = new Set<number>([answer]);
  if (pool) {
    for (const p of shuffle(pool, rng)) {
      if (opts.size >= 4) break;
      if (p !== answer) opts.add(p);
    }
  }
  const offsets = shuffle([-2, -1, 1, 2, 3, -3, 10, -10, 5, -5], rng);
  for (const o of offsets) {
    if (opts.size >= 4) break;
    const v = answer + o;
    if (v >= 0 && !opts.has(v)) opts.add(v);
  }
  let guard = 1;
  while (opts.size < 4) {
    opts.add(answer + guard * 7);
    guard++;
  }
  return shuffle([...opts], rng);
}

function mathQuestion(rng: Rng): KiraQuestion {
  const op = intIn(rng, 0, 2);
  if (op === 0) {
    const a = intIn(rng, 3, 19);
    const b = intIn(rng, 2, 15);
    return {
      kind: "math",
      qMs: `${a} + ${b} = ?`,
      qEn: `${a} + ${b} = ?`,
      answer: a + b,
      choices: buildChoices(a + b, rng),
      explainMs: `${a} + ${b} = ${a + b}.`,
      explainEn: `${a} + ${b} = ${a + b}.`,
    };
  }
  if (op === 1) {
    const a = intIn(rng, 5, 25);
    const b = intIn(rng, 1, a);
    return {
      kind: "math",
      qMs: `${a} − ${b} = ?`,
      qEn: `${a} − ${b} = ?`,
      answer: a - b,
      choices: buildChoices(a - b, rng),
      explainMs: `${a} − ${b} = ${a - b}.`,
      explainEn: `${a} − ${b} = ${a - b}.`,
    };
  }
  const a = intIn(rng, 2, 9);
  const b = intIn(rng, 2, 6);
  return {
    kind: "math",
    qMs: `${a} × ${b} = ?`,
    qEn: `${a} × ${b} = ?`,
    answer: a * b,
    choices: buildChoices(a * b, rng),
    explainMs: `${a} × ${b} = ${a * b}.`,
    explainEn: `${a} × ${b} = ${a * b}.`,
  };
}

function rakaatQuestion(rng: Rng): KiraQuestion {
  const mode = intIn(rng, 0, 3);
  const pool = [2, 3, 4, 5, 8, 17];
  if (mode === 0) {
    const p = RAKAAT[intIn(rng, 0, RAKAAT.length - 1)] as (typeof RAKAAT)[number];
    return {
      kind: "rakaat",
      qMs: `Berapa rakaat solat ${p.nameMs}?`,
      qEn: `How many rak'ahs is ${p.nameEn} prayer?`,
      answer: p.rakaat,
      choices: buildChoices(p.rakaat, rng, pool),
      explainMs: `Solat ${p.nameMs} ada ${p.rakaat} rakaat.`,
      explainEn: `${p.nameEn} prayer has ${p.rakaat} rak'ahs.`,
    };
  }
  if (mode === 1) {
    const [p, q] = sample(RAKAAT, 2, rng) as [(typeof RAKAAT)[number], (typeof RAKAAT)[number]];
    return {
      kind: "rakaat",
      qMs: `Solat ${p.nameMs} (${p.rakaat}) + solat ${q.nameMs} (${q.rakaat}) = berapa rakaat?`,
      qEn: `${p.nameEn} (${p.rakaat}) + ${q.nameEn} (${q.rakaat}) = how many rak'ahs?`,
      answer: p.rakaat + q.rakaat,
      choices: buildChoices(p.rakaat + q.rakaat, rng, pool),
      explainMs: `${p.rakaat} + ${q.rakaat} = ${p.rakaat + q.rakaat} rakaat.`,
      explainEn: `${p.rakaat} + ${q.rakaat} = ${p.rakaat + q.rakaat} rak'ahs.`,
    };
  }
  if (mode === 2) {
    return {
      kind: "rakaat",
      qMs: "Berapa jumlah rakaat solat fardu sehari?",
      qEn: "How many rak'ahs of obligatory prayer are there in a day?",
      answer: RAKAAT_TOTAL,
      choices: buildChoices(RAKAAT_TOTAL, rng, pool),
      explainMs: "2 + 4 + 4 + 3 + 4 = 17 rakaat sehari.",
      explainEn: "2 + 4 + 4 + 3 + 4 = 17 rak'ahs a day.",
    };
  }
  const [p, q] = sample(RAKAAT, 2, rng) as [(typeof RAKAAT)[number], (typeof RAKAAT)[number]];
  const hi = p.rakaat >= q.rakaat ? p : q;
  const lo = p.rakaat >= q.rakaat ? q : p;
  return {
    kind: "rakaat",
    qMs: `Solat ${hi.nameMs} (${hi.rakaat}) − solat ${lo.nameMs} (${lo.rakaat}) = berapa rakaat?`,
    qEn: `${hi.nameEn} (${hi.rakaat}) − ${lo.nameEn} (${lo.rakaat}) = how many rak'ahs?`,
    answer: hi.rakaat - lo.rakaat,
    choices: buildChoices(hi.rakaat - lo.rakaat, rng, pool),
    explainMs: `${hi.rakaat} − ${lo.rakaat} = ${hi.rakaat - lo.rakaat} rakaat.`,
    explainEn: `${hi.rakaat} − ${lo.rakaat} = ${hi.rakaat - lo.rakaat} rak'ahs.`,
  };
}

function islamQuestion(rng: Rng): KiraQuestion {
  const c = ISLAM_COUNTS[intIn(rng, 0, ISLAM_COUNTS.length - 1)] as (typeof ISLAM_COUNTS)[number];
  return {
    kind: "islam",
    qMs: c.qMs,
    qEn: c.qEn,
    answer: c.answer,
    choices: buildChoices(c.answer, rng),
    explainMs: c.explainMs,
    explainEn: c.explainEn,
  };
}

/** Satu soalan Kira Cepat: campuran kiraan mental, rakaat dan kiraan Islam. */
export function genQuestion(rng: Rng, kind?: KiraKind): KiraQuestion {
  const k = kind ?? (rng() < 0.5 ? "math" : rng() < 0.5 ? "rakaat" : "islam");
  if (k === "rakaat") return rakaatQuestion(rng);
  if (k === "islam") return islamQuestion(rng);
  return mathQuestion(rng);
}

/** Bintang Kira ikut jawapan betul dalam 60 saat — tamat pusingan ≥ 1 bintang. */
export function kiraStars(correct: number): number {
  if (correct >= 14) return 3;
  if (correct >= 9) return 2;
  return 1;
}

// ── Kemajuan Permainan Mini (localStorage gj-mini-v1) ───────────────────────

export const MINI_STORAGE_KEY = "gj-mini-v1";

export interface SusunInProgress {
  sentenceIds: string[];
  idx: number;
  /** Perkataan yang sudah diletak pada ayat semasa (tertib letakan). */
  placedWords: string[];
  wrongChecks: number;
  date: string;
}

export interface TekaInProgress {
  wordIds: string[];
  idx: number;
  guessed: string[];
  hinted: string[];
  wrongTotal: number;
  hintsTotal: number;
  date: string;
}

export interface MiniProgress {
  plays: Record<MiniGameId, number>;
  completions: Record<MiniGameId, number>;
  bestStars: Record<MiniGameId, number>;
  /** Gerakan terbaik Padan mengikut bilangan pasangan ("6" | "8" | "12"). */
  padanBestMoves: Record<string, number>;
  kiraBest: number;
  susun: SusunInProgress | null;
  teka: TekaInProgress | null;
  lastPlayed: Record<MiniGameId, string | null>;
}

export function miniTodayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function freshMiniProgress(): MiniProgress {
  return {
    plays: { padan: 0, susun: 0, teka: 0, kira: 0 },
    completions: { padan: 0, susun: 0, teka: 0, kira: 0 },
    bestStars: { padan: 0, susun: 0, teka: 0, kira: 0 },
    padanBestMoves: {},
    kiraBest: 0,
    susun: null,
    teka: null,
    lastPlayed: { padan: null, susun: null, teka: null, kira: null },
  };
}

export function loadMiniProgress(): MiniProgress {
  const fresh = freshMiniProgress();
  try {
    const raw = localStorage.getItem(MINI_STORAGE_KEY);
    if (!raw) return fresh;
    const parsed = JSON.parse(raw) as Partial<MiniProgress>;
    return {
      ...fresh,
      ...parsed,
      plays: { ...fresh.plays, ...(parsed.plays ?? {}) },
      completions: { ...fresh.completions, ...(parsed.completions ?? {}) },
      bestStars: { ...fresh.bestStars, ...(parsed.bestStars ?? {}) },
      padanBestMoves: { ...(parsed.padanBestMoves ?? {}) },
      lastPlayed: { ...fresh.lastPlayed, ...(parsed.lastPlayed ?? {}) },
    };
  } catch {
    return fresh;
  }
}

export function saveMiniProgress(p: MiniProgress): void {
  try {
    localStorage.setItem(MINI_STORAGE_KEY, JSON.stringify(p));
  } catch {
    // storan tidak tersedia — kemajuan sesi ini sahaja
  }
}

export function totalMiniPlays(p: MiniProgress): number {
  return p.plays.padan + p.plays.susun + p.plays.teka + p.plays.kira;
}

export function totalMiniCompletions(p: MiniProgress): number {
  return p.completions.padan + p.completions.susun + p.completions.teka + p.completions.kira;
}

export interface MiniBelumSiap {
  game: "susun" | "teka";
  pct: number;
  date: string;
}

/** Permainan yang dimulakan tetapi belum siap (untuk Latihan Belum Siap). */
export function miniBelumSiap(p: MiniProgress): MiniBelumSiap[] {
  const out: MiniBelumSiap[] = [];
  const clamp = (v: number) => Math.min(95, Math.max(5, Math.round(v)));
  const susun = p.susun;
  if (susun && susun.sentenceIds.length > 0 && susun.idx < susun.sentenceIds.length) {
    const s = SENTENCES.find((x) => x.id === susun.sentenceIds[susun.idx]);
    const within = s && s.words.length ? susun.placedWords.length / s.words.length : 0;
    out.push({
      game: "susun",
      pct: clamp(((susun.idx + within) / susun.sentenceIds.length) * 100),
      date: susun.date,
    });
  }
  const teka = p.teka;
  if (teka && teka.wordIds.length > 0 && teka.idx < teka.wordIds.length) {
    const w = GUESS_WORDS.find((x) => x.id === teka.wordIds[teka.idx]);
    const within = w ? guessState(w, teka.guessed, teka.hinted).revealedCount / Math.max(1, wordLetters(w).length) : 0;
    out.push({
      game: "teka",
      pct: clamp(((teka.idx + within) / teka.wordIds.length) * 100),
      date: teka.date,
    });
  }
  return out;
}
