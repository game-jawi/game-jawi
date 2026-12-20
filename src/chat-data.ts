// e-UPKK AI (Game Jawi v1.3.0) — tutor sembang mesra kanak-kanak.
//
// Dua laluan jawapan:
// 1. Akaun disambung: POST {BACKEND_BASE}/api/ai-chat (sesi akaun
//    akaun.upkk.cloud) — AI penuh.
// 2. Luar talian / belum log masuk: jawapan daripada bank tempatan
//    (penerangan topik + soalan latihan daripada bank UPKK, hafazan,
//    tajwid dan ejaan Jawi sedia ada) + nota bahawa sembang AI penuh
//    aktif dengan akaun percuma.
//
// Semua jawapan luar talian melalui penapis perkataan (filter-data)
// sebelum ditunjukkan. Nada santai, tiada tekanan.

import type { Lang } from "./i18n";
import { tri, type TriText } from "./cuti-data";
import { UPKK_SUBJECTS, upkkQuestionsFor, type UpkkSubjectId } from "./upkk-data";
import { SURAHS } from "./hafazan-data";
import { checkText } from "./filter-data";

export const BACKEND_BASE = "https://akaun.upkk.cloud";
export const CHAT_API_PATH = "/api/ai-chat";

export const STARTER_CHIPS: TriText[] = [
  { ms: "Terangkan hukum nun sakinah", en: "Explain the nun sakinah rules", jw: "ترڠکن حکوم نون ساکينة" },
  { ms: "Kuiz aku Sirah", en: "Quiz me on Sirah", jw: "کويز اکو سيرة" },
  { ms: "Semak hafazan Al-Fil", en: "Check my Al-Fil memorisation", jw: "سيمق حفظن الفيل" },
  { ms: "Tolong eja dalam Jawi", en: "Help me spell in Jawi", jw: "تولوڠ ايجا دالم جاوي" },
];

export interface ChatPractice {
  prompt: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface ChatReply {
  reply: string;
  topic: string;
  practice?: ChatPractice;
}

// ── Transliterasi Rumi -> Jawi (latihan membaca; ejaan rasmi Jawi
//    mungkin berbeza sedikit — sama nota seperti Mod Jawab Jawi) ────────────
const DIGRAPHS: [string, string][] = [
  ["ng", "ڠ"], ["ny", "ڽ"], ["sy", "ش"], ["kh", "خ"], ["gh", "غ"], ["ch", "چ"],
];
const LETTERS: Record<string, string> = {
  a: "ا", b: "ب", c: "چ", d: "د", e: "ي", f: "ف", g: "ݢ", h: "ه",
  i: "ي", j: "ج", k: "ک", l: "ل", m: "م", n: "ن", o: "و", p: "ڤ",
  q: "ق", r: "ر", s: "س", t: "ت", u: "و", v: "ۏ", w: "و", x: "کس",
  y: "ي", z: "ز",
};

export function rumiToJawi(text: string): string {
  const lower = text.toLowerCase();
  let out = "";
  let i = 0;
  while (i < lower.length) {
    const two = lower.slice(i, i + 2);
    const digraph = DIGRAPHS.find(([d]) => d === two);
    if (digraph) {
      out += digraph[1];
      i += 2;
      continue;
    }
    const ch = lower[i]!;
    out += LETTERS[ch] ?? ch;
    i += 1;
  }
  return out;
}

// ── Penerangan tajwid (fakta asas, bahasa kanak-kanak) ──────────────────────
interface TajwidExplain {
  id: string;
  keywords: string[];
  label: TriText;
  ms: string;
  en: string;
}

export const TAJWID_EXPLAINS: TajwidExplain[] = [
  {
    id: "nun-sakinah",
    keywords: ["nun sakinah", "tanwin", "izhar", "idgham", "iqlab", "ikhfa"],
    label: { ms: "Tajwid: Nun Sakinah", en: "Tajwid: Nun Sakinah", jw: "تجوید: نون ساکينة" },
    ms: "Nun sakinah (نْ) dan tanwin ada 4 hukum:\n1. Izhar — bunyi nun jelas, apabila bertemu huruf halqi (ء ه ع ح غ خ).\n2. Idgham — nun dimasukkan ke huruf selepasnya (ي ر م ل و ن); ada dengung kecuali pada ل dan ر.\n3. Iqlab — nun bertukar bunyi mim dengan dengung apabila bertemu ب.\n4. Ikhfa — bunyi nun disembunyikan dengan dengung apabila bertemu 15 huruf yang lain.\nIngat: dengung (ghunnah) ialah bunyi dari hidung, ditahan 2 harakat.",
    en: "Nun sakinah (نْ) and tanwin have 4 rules:\n1. Izhar — the nun is pronounced clearly before throat letters (ء ه ع ح غ خ).\n2. Idgham — the nun merges into the next letter (ي ر م ل و ن), with nasal sound except for ل and ر.\n3. Iqlab — the nun changes to a mim sound before ب.\n4. Ikhfa — the nun is hidden with a nasal sound before the other 15 letters.\nRemember: ghunnah is the nasal sound held for 2 counts.",
  },
  {
    id: "mad",
    keywords: ["mad", "panjang", "harakat"],
    label: { ms: "Tajwid: Mad", en: "Tajwid: Mad", jw: "تجوید: مد" },
    ms: "Mad bermaksud memanjangkan bunyi huruf mad: alif (ا), wau (و) dan ya (ي).\n• Mad thabi'i (asli) dibaca 2 harakat — contohnya بَا، بُو، بِي.\n• Mad wajib muttasil: huruf mad bertemu hamzah dalam perkataan yang sama — 4 atau 5 harakat.\n• Mad jaiz munfasil: huruf mad di hujung perkataan bertemu hamzah di perkataan seterusnya — 2, 4 atau 5 harakat.\n• Mad lazim: 6 harakat.\nSatu harakat ialah tempoh satu ketukan jari.",
    en: "Mad means lengthening the sound of the mad letters: alif (ا), wau (و) and ya (ي).\n• Mad thabi'i (natural) is read for 2 counts — for example بَا، بُو، بِي.\n• Mad wajib muttasil: a mad letter meets a hamzah in the same word — 4 or 5 counts.\n• Mad jaiz munfasil: a mad letter at the end of a word meets a hamzah in the next word — 2, 4 or 5 counts.\n• Mad lazim: 6 counts.\nOne count is about one finger tap.",
  },
  {
    id: "makhraj",
    keywords: ["makhraj", "sebutan huruf", "tempat keluar"],
    label: { ms: "Tajwid: Makhraj", en: "Tajwid: Makhraj", jw: "تجوید: مخرج" },
    ms: "Makhraj ialah tempat keluar bunyi huruf. Ada 5 tempat utama:\n1. Al-Jauf — rongga mulut dan tekak (huruf mad).\n2. Al-Halq — kerongkong (ء ه ع ح غ خ).\n3. Al-Lisan — lidah (kebanyakan huruf, contohnya ت د ن ل ر س ز).\n4. Asy-Syafatain — dua bibir (ب م و ف).\n5. Al-Khaisyum — rongga hidung (bunyi dengung nun dan mim).\nSebut huruf dari makhrajnya yang betul supaya bacaan jelas dan tepat.",
    en: "Makhraj is where each letter's sound comes from. There are 5 main places:\n1. Al-Jauf — the mouth and throat cavity (mad letters).\n2. Al-Halq — the throat (ء ه ع ح غ خ).\n3. Al-Lisan — the tongue (most letters, such as ت د ن ل ر س ز).\n4. Asy-Syafatain — the two lips (ب م و ف).\n5. Al-Khaisyum — the nasal cavity (the nasal sound of nun and mim).\nPronouncing letters from the correct makhraj keeps recitation clear and accurate.",
  },
  {
    id: "qalqalah-waqaf",
    keywords: ["qalqalah", "waqaf", "berhenti", "pantul"],
    label: { ms: "Tajwid: Qalqalah & Waqaf", en: "Tajwid: Qalqalah & Waqaf", jw: "تجوید: قلقلة دان وقف" },
    ms: "Qalqalah ialah bunyi pantulan apabila huruf ق ط ب ج د (ingat: قُطْبُ جَدٍّ) bersukun atau diwaqafkan. Pantulannya jelas tetapi lembut — jangan tambah bunyi 'e' yang kuat.\nWaqaf bermaksud berhenti membaca di hujung ayat atau pada tanda waqaf. Apabila berhenti, huruf akhir dimatikan (sukun). Teruskan bacaan (ibtida') dari perkataan yang sesuai supaya maksud tidak rosak.",
    en: "Qalqalah is the echoing bounce when the letters ق ط ب ج د (remember: قُطْبُ جَدٍّ) carry a sukun or are stopped upon. The bounce is clear but gentle — do not add a strong 'e' sound.\nWaqaf means stopping at the end of a verse or at a waqaf sign. When stopping, the final letter is made silent (sukun). Restart from a suitable word so the meaning stays sound.",
  },
];

// ── Padanan subjek & topik daripada bank ────────────────────────────────────
const SUBJECT_KEYWORDS: { subject: UpkkSubjectId; keywords: string[] }[] = [
  { subject: "quran", keywords: ["al-quran", "quran", "hafazan", "hafal", "surah", "ayat", "tajwid"] },
  { subject: "aqidah", keywords: ["akidah", "aqidah", "rukun iman", "iman", "sifat allah", "malaikat", "rasul", "nabi"] },
  { subject: "ibadah", keywords: ["ibadah", "solat", "wudhu", "puasa", "zakat", "haji", "rukun islam"] },
  { subject: "sirah", keywords: ["sirah", "hijrah", "badar", "uhud", "khandak", "fathu", "makkah", "madinah", "kelahiran", "wahyu"] },
  { subject: "adab", keywords: ["adab", "akhlak", "ibu bapa", "guru", "kawan", "jiran"] },
  { subject: "jawi", keywords: ["jawi", "khat", "eja", "huruf"] },
  { subject: "arab", keywords: ["arab", "bahasa arab", "nombor", "vocab", "kosa kata"] },
  { subject: "amali", keywords: ["amali", "rukun solat", "bacaan solat", "batal solat"] },
  { subject: "pchi", keywords: ["pchi", "penghayatan", "cara hidup", "berjemaah", "kebersihan"] },
];

function norm(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff ]/g, " ").replace(/\s+/g, " ").trim();
}

function findSubject(text: string): UpkkSubjectId | null {
  const n = ` ${norm(text)} `;
  for (const entry of SUBJECT_KEYWORDS) {
    if (entry.keywords.some((k) => n.includes(` ${k} `) || n.includes(k))) return entry.subject;
  }
  return null;
}

function findTopic(subject: UpkkSubjectId, text: string): string | null {
  const subj = UPKK_SUBJECTS.find((s) => s.id === subject);
  if (!subj) return null;
  const n = norm(text);
  for (const topic of subj.topics) {
    const labelWords = norm(topic.label).split(" ").filter((w) => w.length >= 4);
    if (labelWords.some((w) => n.includes(w))) return topic.id;
    if (n.includes(topic.id.replace(/-/g, " "))) return topic.id;
  }
  return null;
}

function findSurah(text: string) {
  const n = norm(text).replace(/\bsurah\b/g, " ").replace(/\s+/g, " ");
  for (const s of SURAHS) {
    const name = norm(s.name).replace(/^al /, "").replace(/^an /, "").replace(/^as /, "");
    const full = norm(s.name);
    if (n.includes(full) || n.includes(name) || n.includes(s.id.replace("al-", "").replace("an-", ""))) return s;
  }
  return null;
}

function seededPick<T>(arr: readonly T[], seedText: string): T | undefined {
  if (arr.length === 0) return undefined;
  let h = 0;
  for (let i = 0; i < seedText.length; i++) h = (h * 31 + seedText.charCodeAt(i)) >>> 0;
  return arr[h % arr.length];
}

function practiceFrom(subject: UpkkSubjectId, topic: string | null, seedText: string): ChatPractice | undefined {
  const pool = upkkQuestionsFor(subject, topic ?? undefined).filter((q) => q.options && q.answer !== undefined);
  const q = seededPick(pool, seedText + subject + (topic ?? ""));
  if (!q || !q.options || q.answer === undefined) return undefined;
  return { prompt: q.prompt, options: q.options, answer: q.answer, explain: q.explain };
}

function subjectLabel(subject: UpkkSubjectId, lang: Lang): string {
  const s = UPKK_SUBJECTS.find((x) => x.id === subject);
  if (!s) return subject;
  return lang === "en" ? s.labelEn : lang === "jw" ? s.labelJw : s.label;
}

function explainFromBank(subject: UpkkSubjectId, topic: string | null, lang: Lang): string {
  const subj = UPKK_SUBJECTS.find((s) => s.id === subject);
  const topicLabel = topic ? subj?.topics.find((tp) => tp.id === topic)?.label : null;
  const pool = upkkQuestionsFor(subject, topic ?? undefined);
  const explains: string[] = [];
  for (const q of pool) {
    if (q.explain && !explains.includes(q.explain)) explains.push(q.explain);
    if (explains.length >= 3) break;
  }
  const head =
    lang === "en"
      ? `Let us learn ${subjectLabel(subject, lang)}${topicLabel ? ` — ${topicLabel}` : ""}. Key points from the UPKK bank (in Malay, as in the exam):`
      : `Jom belajar ${subjectLabel(subject, "ms")}${topicLabel ? ` — topik ${topicLabel}` : ""}. Ini isi penting daripada bank UPKK:`;
  const bullets = explains.map((e) => `• ${e}`).join("\n");
  const tail =
    lang === "en"
      ? "\nTry the practice question below. Take your time — no rush."
      : "\nCuba soalan latihan di bawah. Buat perlahan-lahan, tiada apa yang perlu dikejar.";
  return `${head}\n${bullets}${tail}`;
}

const GREETINGS = ["assalamualaikum", "hai", "hello", "hi", "salam", "selamat"];

function finalize(reply: string, topic: string, lang: Lang, practice?: ChatPractice): ChatReply {
  // Jawapan luar talian turut ditapis sebelum ditunjukkan.
  const safe = checkText(reply).ok ? reply : "Jom kita belajar topik UPKK yang lain. Cuba tanya tentang solat, sirah atau hafazan.";
  return { reply: lang === "jw" ? rumiToJawi(safe) : safe, topic, practice };
}

// Jawapan luar talian daripada bank tempatan (tulen, boleh diuji).
export function offlineAnswer(text: string, lang: Lang): ChatReply {
  const n = norm(text);

  // Salam
  if (GREETINGS.some((g) => n === g || n.startsWith(`${g} `))) {
    const reply =
      lang === "en"
        ? "Waalaikumussalam! I am e-UPKK AI, your study friend. Ask me about any UPKK topic, ask for a quiz, check a surah, or ask me to spell a word in Jawi."
        : "Waalaikumussalam! Saya e-UPKK AI, kawan belajar kamu. Tanya saya apa-apa topik UPKK, minta kuiz, semak surah hafazan, atau minta saya eja perkataan dalam Jawi.";
    return finalize(reply, lang === "en" ? "Greeting" : "Salam", lang);
  }

  // Eja dalam Jawi
  if (n.includes("eja") || n.includes("jawi")) {
    const cleaned = text.replace(/\bdalam\s+jawi\b/gi, " ").replace(/\bke\s+jawi\b/gi, " ");
    const wordMatch = cleaned.match(/["“]([^"”]+)["”]/) ?? cleaned.match(/eja(?:kan)?\s+(?:perkataan\s+)?([a-zA-Z ]+?)(?:\?|$)/i);
    const rawWord = (wordMatch?.[1] ?? "").trim();
    if (rawWord && !/^(dalam|jawi|perkataan)$/i.test(rawWord)) {
      const jawi = rumiToJawi(rawWord);
      const reply =
        lang === "en"
          ? `"${rawWord}" in Jawi is written: ${jawi}\nJawi is read from right to left. This is reading practice — official Jawi spelling can differ slightly. Try tracing it in Trace Jawi Writing too!`
          : `"${rawWord}" dalam Jawi ditulis: ${jawi}\nTulisan Jawi dibaca dari kanan ke kiri. Ini latihan membaca — ejaan rasmi Jawi mungkin berbeza sedikit. Cuba juga tiru tulisan ini dalam Tiru Tulisan Jawi!`;
      return finalize(reply, lang === "en" ? "Jawi spelling" : "Ejaan Jawi", lang);
    }
    const reply =
      lang === "en"
        ? "Of course! Which word shall I spell? For example, type: eja sekolah"
        : "Boleh! Perkataan apa yang kamu mahu saya eja? Contohnya, tulis: eja sekolah";
    return finalize(reply, lang === "en" ? "Jawi spelling" : "Ejaan Jawi", lang);
  }

  // Semak hafazan surah
  const surah = findSurah(text);
  if (surah && (n.includes("semak") || n.includes("hafal") || n.includes("hafazan") || n.includes("surah") || n.includes("check") || n.includes("memoris"))) {
    const ayatLines = surah.ayat.map((a, i) => `${i + 1}. ${a.arab}\n   ${a.rumi}`).join("\n");
    const reply =
      lang === "en"
        ? `Let us check Surah ${surah.name} (${surah.ayatCount} verses). Read each verse aloud slowly:\n${ayatLines}\nMeaning of the first verse: ${surah.ayat[0]?.meaning ?? ""}\nWhen you can read it smoothly, mark it in the Memorisation page. You are doing well!`
        : `Jom semak Surah ${surah.name} (${surah.ayatCount} ayat). Baca setiap ayat dengan kuat dan perlahan:\n${ayatLines}\nMaksud ayat pertama: ${surah.ayat[0]?.meaning ?? ""}\nApabila bacaan lancar, tandakan dalam halaman Hafazan. Kamu memang boleh!`;
    return finalize(reply, `Hafazan ${surah.name}`, lang);
  }

  // Tajwid khusus
  const tajwid = TAJWID_EXPLAINS.find((t) => t.keywords.some((k) => n.includes(k)));
  if (tajwid) {
    const practice = practiceFrom("quran", "tajwid", text);
    return finalize(lang === "en" ? tajwid.en : tajwid.ms, tri(tajwid.label, lang), lang, practice);
  }

  // Kuiz
  const subject = findSubject(text) ?? "sirah";
  const topic = findTopic(subject, text);
  if (n.includes("kuiz") || n.includes("quiz") || n.includes("soalan")) {
    const practice = practiceFrom(subject, topic, text + Date.now().toString().slice(-4));
    const reply =
      lang === "en"
        ? `Here is a ${subjectLabel(subject, lang)} question for you. Choose the best answer:`
        : `Ini soalan ${subjectLabel(subject, "ms")} untuk kamu. Pilih jawapan yang paling tepat:`;
    return finalize(reply, `Kuiz ${subjectLabel(subject, lang)}`, lang, practice);
  }

  // Penerangan subjek/topik
  const found = findSubject(text);
  if (found) {
    const practice = practiceFrom(found, topic, text);
    return finalize(explainFromBank(found, topic, lang), subjectLabel(found, lang), lang, practice);
  }

  // Fallback mesra
  const reply =
    lang === "en"
      ? "I can help with UPKK topics: Al-Quran and memorisation, creed, worship, sirah, manners, Jawi, Arabic, practical prayer and PCHI. Try asking, for example: \"Explain the nun sakinah rules\" or \"Quiz me on Sirah\"."
      : "Saya boleh bantu topik UPKK: Al-Quran dan hafazan, akidah, ibadah, sirah, adab, Jawi, bahasa Arab, amali solat dan PCHI. Cuba tanya contohnya: \"Terangkan hukum nun sakinah\" atau \"Kuiz aku Sirah\".";
  return finalize(reply, lang === "en" ? "General" : "Umum", lang);
}

// Nota mod luar talian (ditunjuk sekali dalam UI apabila tiada akaun).
export const OFFLINE_NOTE: TriText = {
  ms: "Mod luar talian: jawapan daripada bank tempatan Game Jawi. Sembang AI penuh aktif dengan akaun percuma di akaun.upkk.cloud.",
  en: "Offline mode: answers come from the local Game Jawi bank. Full AI chat activates with a free account at akaun.upkk.cloud.",
  jw: "مود لوار تاليان: جاواڤن درڤد بڠک تمڤتن Game Jawi. سمبڠ AI ڤنوه اکتيف دڠن اکاون ڤرچوما د akaun.upkk.cloud.",
};

export const SIM_LOCK_TEXT: TriText = {
  ms: "Simulasi sedang berjalan — AI berehat dahulu. Siapkan kertas simulasi kamu, kemudian kita sambung belajar.",
  en: "A simulation is running — the AI is resting for now. Finish your simulation paper, then we will continue learning.",
  jw: "سيمولاسي سداڠ برجالن — AI بريحات دهولو. سياڤکن کرتس سيمولاسي کامو، کمودين کيت سمبوڠ بلاجر.",
};
