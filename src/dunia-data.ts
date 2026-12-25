// Dunia Jawi (v1.6.0) — mod 3D ala blok: avatar berjalan dalam kampung
// plaza masjid, 9 stesen subjek UPKK, 37 huruf Jawi untuk dikumpul, laluan
// obby (parkour santai) dan NPC yang memberi misi kecil.
//
// Fail ini LOGIK TULEN sahaja (tiada THREE, tiada DOM): fizik pergerakan,
// quest, kedai, pusingan soalan dan normalisasi progres — semuanya boleh
// diuji dalam tests/v160-dunia.mjs tanpa pelayar. Paparan 3D hidup dalam
// dunia-views.tsx (chunk lazy).

import { HURUF } from "./game-data";
import { UPKK_SUBJECTS, upkkQuestionsFor, type UpkkQuestion, type UpkkSubjectId } from "./upkk-data";
import type { Lang } from "./i18n";
import { freshKampung, normalizeKampung, type KampungProgress } from "./kampung-data";
export type { KampungProgress } from "./kampung-data";

// ── Progres ─────────────────────────────────────────────────────────────────
export interface DuniaLook {
  kopiah: string; // id item kedai slot kopiah
  baju: string; // id item kedai slot baju
  aksesori: string; // id item kedai slot aksesori
}

export interface DuniaSettings {
  dailyLimitMin: number; // had masa main Dunia sehari (0 = tiada had); tetapan ibu bapa
  music: boolean; // muzik latar lembut (lalai mati; ibu bapa boleh hidupkan)
}

export interface DuniaToday {
  date: string; // yyyy-mm-dd tempatan
  letters: number; // huruf dikumpul hari ini
  questions: number; // soalan dijawab hari ini
  minutes: number; // minit bermain Dunia hari ini
}

export interface DuniaProgress {
  letters: string[]; // id huruf terkumpul "huruf-0".."huruf-36"
  worldCoins: string[]; // id syiling dunia terkumpul
  stations: Record<string, { rounds: number; best: number }>;
  questIndex: number; // quest semasa dalam rantai (QUESTS[questIndex])
  questsDone: string[];
  obbyCheckpoint: number; // indeks checkpoint tertinggi dicapai (0 = mula)
  obbyDone: boolean;
  gates: number[]; // checkpoint obby yang gate soalannya sudah dibuka [1,2]
  owned: string[]; // id item kedai Dunia dimiliki
  look: DuniaLook;
  pos: { x: number; z: number } | null; // kedudukan terakhir (sambung main)
  settings: DuniaSettings;
  today: DuniaToday;
  kampung: KampungProgress;
}

export const freshDunia = (): DuniaProgress => ({
  letters: [],
  worldCoins: [],
  stations: {},
  questIndex: 0,
  questsDone: [],
  obbyCheckpoint: 0,
  obbyDone: false,
  gates: [],
  owned: [],
  look: { kopiah: "kopiah-putih", baju: "baju-hijau", aksesori: "aksesori-tiada" },
  pos: null,
  settings: { dailyLimitMin: 0, music: false },
  today: { date: "", letters: 0, questions: 0, minutes: 0 },
  kampung: freshKampung(),
});

// Misi harian anti-leka: sasaran belajar yang jelas setiap sesi.
export const DAILY_GOAL = { letters: 5, questions: 10 };

export function goalProgress(d: DuniaProgress): { letters: number; questions: number; pct: number; done: boolean } {
  const letters = Math.min(DAILY_GOAL.letters, d.today.letters);
  const questions = Math.min(DAILY_GOAL.questions, d.today.questions);
  const pct = Math.round(((letters / DAILY_GOAL.letters + questions / DAILY_GOAL.questions) / 2) * 100);
  return { letters, questions, pct, done: letters >= DAILY_GOAL.letters && questions >= DAILY_GOAL.questions };
}

/** Had masa harian ibu bapa sudah dicapai? (0 = tiada had) */
export function dailyLimitReached(d: DuniaProgress): boolean {
  return d.settings.dailyLimitMin > 0 && d.today.minutes >= d.settings.dailyLimitMin;
}

const LETTER_IDS = new Set(HURUF.map((_, i) => `huruf-${i}`));

export function normalizeDunia(p: Partial<DuniaProgress> | undefined): DuniaProgress {
  const base = freshDunia();
  if (!p || typeof p !== "object") return base;
  const stations: DuniaProgress["stations"] = {};
  if (p.stations && typeof p.stations === "object") {
    for (const [k, v] of Object.entries(p.stations)) {
      if (v && typeof v === "object") {
        stations[k] = {
          rounds: Math.max(0, Math.floor(Number(v.rounds) || 0)),
          best: Math.max(0, Math.min(5, Math.floor(Number(v.best) || 0))),
        };
      }
    }
  }
  return {
    letters: Array.isArray(p.letters) ? [...new Set(p.letters.filter((x) => LETTER_IDS.has(x)))] : [],
    worldCoins: Array.isArray(p.worldCoins) ? [...new Set(p.worldCoins.filter((x) => typeof x === "string"))] : [],
    stations,
    questIndex: Math.max(0, Math.min(QUESTS.length, Math.floor(Number(p.questIndex) || 0))),
    questsDone: Array.isArray(p.questsDone) ? p.questsDone.filter((x) => typeof x === "string") : [],
    obbyCheckpoint: Math.max(0, Math.min(OBBY_CHECKPOINTS.length - 1, Math.floor(Number(p.obbyCheckpoint) || 0))),
    obbyDone: p.obbyDone === true,
    gates: Array.isArray(p.gates) ? [...new Set(p.gates.filter((x) => x === 1 || x === 2))] : [],
    owned: Array.isArray(p.owned) ? [...new Set(p.owned.filter((x) => typeof x === "string"))] : [],
    look: {
      kopiah: typeof p.look?.kopiah === "string" ? p.look.kopiah : base.look.kopiah,
      baju: typeof p.look?.baju === "string" ? p.look.baju : base.look.baju,
      aksesori: typeof p.look?.aksesori === "string" ? p.look.aksesori : base.look.aksesori,
    },
    pos:
      p.pos && typeof p.pos === "object" && Number.isFinite(p.pos.x) && Number.isFinite(p.pos.z)
        ? { x: clampWorld(Number(p.pos.x)), z: clampWorld(Number(p.pos.z)) }
        : null,
    settings: {
      dailyLimitMin: [0, 15, 30, 45, 60].includes(Number(p.settings?.dailyLimitMin)) ? Number(p.settings?.dailyLimitMin) : 0,
      music: p.settings?.music === true,
    },
    today: {
      date: typeof p.today?.date === "string" ? p.today.date : "",
      letters: Math.max(0, Math.floor(Number(p.today?.letters) || 0)),
      questions: Math.max(0, Math.floor(Number(p.today?.questions) || 0)),
      minutes: Math.max(0, Number(p.today?.minutes) || 0),
    },
    kampung: normalizeKampung(p.kampung),
  };
}

// ── Dunia: susun atur ───────────────────────────────────────────────────────
export const WORLD_BOUND = 29; // avatar tidak boleh keluar dari ±29
export const SPAWN = { x: 0, z: 14 };

export function clampWorld(v: number): number {
  return Math.max(-WORLD_BOUND, Math.min(WORLD_BOUND, v));
}

export interface StationSpot {
  subject: UpkkSubjectId;
  x: number;
  z: number;
  yaw: number; // arah gerai menghadap plaza
}

// 9 stesen subjek mengelilingi plaza (arka selatan–barat–timur), masjid di utara.
export const STATIONS: StationSpot[] = UPKK_SUBJECTS.map((s, i) => {
  const ang = Math.PI * (0.12 + (i / (UPKK_SUBJECTS.length - 1)) * 0.76); // 0.12π .. 0.88π (selatan)
  const r = 20;
  return {
    subject: s.id,
    x: Math.round(Math.cos(ang) * r * 10) / 10,
    z: Math.round(Math.sin(ang) * r * 10) / 10,
    yaw: Math.atan2(-Math.cos(ang), -Math.sin(ang)),
  };
});

// Bangunan yang menghalang laluan (AABB): masjid utara, gerai stesen, rumah.
export interface Blocker {
  x: number;
  z: number;
  hw: number; // separuh lebar (x)
  hd: number; // separuh dalam (z)
}

export const BLOCKERS: Blocker[] = [
  { x: 0, z: -23.5, hw: 7.5, hd: 4.2 }, // masjid
  ...STATIONS.map((s) => ({ x: s.x, z: s.z, hw: 2.1, hd: 1.5 })),
  { x: -24, z: -12, hw: 2.6, hd: 2.2 }, // rumah barat
  { x: 24, z: -12, hw: 2.6, hd: 2.2 }, // rumah timur
  { x: -24, z: 6, hw: 2.6, hd: 2.2 },
  { x: 24, z: 16, hw: 2.6, hd: 2.2 },
];

// ── Obby (parkour santai di sebelah timur) ──────────────────────────────────
export interface Platform {
  x: number;
  y: number; // ketinggian permukaan atas
  z: number;
  w: number;
  d: number;
  move?: { axis: "x" | "z"; amp: number; speed: number; phase: number };
  checkpoint?: number; // indeks checkpoint bila mendarat di sini
  finish?: boolean;
}

function buildObby(): Platform[] {
  const plats: Platform[] = [];
  // Laluan menaik zigzag di kawasan timur laut (z <= 1) supaya tidak
  // bertindih dengan arka stesen subjek di selatan; jurang kecil supaya
  // kanak-kanak 7–11 tahun boleh lompat tanpa frustrasi.
  const steps: [number, number][] = [
    [13, -18], [15.5, -16.2], [13.8, -14], [16.3, -12.2], [14.6, -10.4],
    [17.1, -8.6], [15.4, -6.8], [17.9, -5], [16.2, -3.2], [18.7, -1.4],
    [20.6, -3], [22.2, -1.2], [21, 0.8], [23.2, 0.6],
  ];
  steps.forEach(([x, z], i) => {
    plats.push({
      x,
      z,
      y: 0.6 + i * 0.55,
      w: 2.4,
      d: 2.4,
      move:
        i === 5
          ? { axis: "x", amp: 1.4, speed: 0.9, phase: 0 }
          : i === 10
            ? { axis: "z", amp: 1.4, speed: 1.1, phase: 2 }
            : undefined,
      checkpoint: i === 4 ? 1 : i === 9 ? 2 : undefined,
      finish: i === steps.length - 1,
    });
  });
  return plats;
}

export const OBBY: Platform[] = buildObby();
// Checkpoint 0 = titik mula obby; 1 & 2 = platform bertanda; akhir = finish.
export const OBBY_CHECKPOINTS: { x: number; y: number; z: number }[] = [
  { x: 11.0, y: 0, z: -18 },
  ...OBBY.filter((p) => p.checkpoint !== undefined).map((p) => ({ x: p.x, y: p.y, z: p.z })),
  ...OBBY.filter((p) => p.finish).map((p) => ({ x: p.x, y: p.y, z: p.z })),
];

export function platformPos(p: Platform, t: number): { x: number; y: number; z: number } {
  if (!p.move) return { x: p.x, y: p.y, z: p.z };
  const off = Math.sin(t * p.move.speed + p.move.phase) * p.move.amp;
  return {
    x: p.x + (p.move.axis === "x" ? off : 0),
    y: p.y,
    z: p.z + (p.move.axis === "z" ? off : 0),
  };
}

// ── Huruf & syiling dunia ───────────────────────────────────────────────────
export interface Pickup {
  id: string;
  x: number;
  y: number;
  z: number;
}

function buildLetters(): Pickup[] {
  const out: Pickup[] = [];
  // 9 huruf di hadapan stesen subjek.
  STATIONS.forEach((s, i) => {
    const d = Math.hypot(s.x, s.z) || 1;
    out.push({ id: `huruf-${i}`, x: s.x - (s.x / d) * 3.4, y: 1.1, z: s.z - (s.z / d) * 3.4 });
  });
  // 20 huruf bertaburan di plaza & laluan (gelung deterministik).
  for (let i = 0; i < 20; i++) {
    const ang = i * 2.39996; // sudut emas — taburan sekata
    const r = 6 + (i % 5) * 4.4;
    out.push({
      id: `huruf-${9 + i}`,
      x: Math.round(Math.cos(ang) * r * 10) / 10,
      y: 1.1,
      z: Math.round(Math.sin(ang) * r * 10) / 10 - 2,
    });
  }
  // 8 huruf terakhir di atas platform obby.
  const obbyIdx = [1, 3, 5, 7, 9, 11, 12, 13];
  obbyIdx.forEach((pi, k) => {
    const p = OBBY[pi];
    if (p) out.push({ id: `huruf-${29 + k}`, x: p.x, y: p.y + 1.1, z: p.z });
  });
  return out;
}

export const LETTERS: Pickup[] = buildLetters();

function buildCoins(): Pickup[] {
  const out: Pickup[] = [];
  for (let i = 0; i < 24; i++) {
    const ang = i * 1.7 + 0.6;
    const r = 4 + (i % 6) * 3.6;
    out.push({
      id: `syiling-${i}`,
      x: Math.round(Math.cos(ang) * r * 10) / 10,
      y: 0.9,
      z: Math.round(Math.sin(ang) * r * 10) / 10 + 2,
    });
  }
  [2, 6, 8, 12].forEach((pi, k) => {
    const p = OBBY[pi];
    if (p) out.push({ id: `syiling-${24 + k}`, x: p.x, y: p.y + 0.9, z: p.z });
  });
  return out;
}

export const WORLD_COINS: Pickup[] = buildCoins();
// Dinar utama datang daripada jawapan betul (5/soalan + bonus pusingan);
// penerokaan hanya ganjaran kecil supaya anak tidak leka mengutip tanpa belajar.
export const COIN_VALUE = 1; // Dinar setiap syiling dunia
export const LETTER_VALUE = 2; // Dinar setiap huruf
export const LETTER_VALUE_TRACED = 3; // bonus jika huruf sudah ditiru di Tiru Tulisan

// Contoh perkataan untuk kad huruf: setiap huruf yang dikumpul menunjukkan
// nama huruf + perkataan contoh (pembelajaran Jawi, bukan sekadar kutipan).
export const LETTER_EXAMPLES: { word: string; jawi: string }[] = [
  { word: "Ayam", jawi: "ايم" }, // Alif
  { word: "Buku", jawi: "بوکو" }, // Ba
  { word: "Tiga", jawi: "تيݢ" }, // Ta
  { word: "Selasa", jawi: "ثلاث" }, // Sa
  { word: "Jauh", jawi: "جاوه" }, // Jim
  { word: "Cawan", jawi: "چاون" }, // Ca
  { word: "Haji", jawi: "حاجي" }, // Ha
  { word: "Khamis", jawi: "خميس" }, // Kha
  { word: "Dua", jawi: "دوا" }, // Dal
  { word: "Zikir", jawi: "ذيکر" }, // Zal
  { word: "Rumah", jawi: "روماه" }, // Ra
  { word: "Zakat", jawi: "زکاة" }, // Za
  { word: "Susu", jawi: "سوسو" }, // Sin
  { word: "Syukur", jawi: "شوکور" }, // Syin
  { word: "Sabar", jawi: "صبر" }, // Sad
  { word: "Dhuha", jawi: "ضحى" }, // Dad
  { word: "Taat", jawi: "طاعة" }, // Ta tebal
  { word: "Zohor", jawi: "ظهر" }, // Za tebal
  { word: "Ilmu", jawi: "علم" }, // Ain
  { word: "Ghaib", jawi: "غيب" }, // Ghain
  { word: "Bunga", jawi: "بوڠا" }, // Nga
  { word: "Faham", jawi: "فهم" }, // Fa
  { word: "Papa", jawi: "ڤاڤ" }, // Pa
  { word: "Quran", jawi: "قرآن" }, // Qaf
  { word: "Kaki", jawi: "کاکي" }, // Kaf
  { word: "Gula", jawi: "ݢولا" }, // Ga
  { word: "Lima", jawi: "ليما" }, // Lam
  { word: "Mata", jawi: "مات" }, // Mim
  { word: "Nasi", jawi: "ناسي" }, // Nun
  { word: "Hari", jawi: "هاري" }, // Ha
  { word: "Waktu", jawi: "وقتو" }, // Wau
  { word: "Van", jawi: "ۏن" }, // Va
  { word: "Yakin", jawi: "يقين" }, // Ya
  { word: "Nyanyi", jawi: "ڽاڽي" }, // Nya
  { word: "Solat", jawi: "صلاة" }, // Ta Marbutah
  { word: "Musa", jawi: "موسى" }, // Alif Maksurah
  { word: "Air", jawi: "اءير" }, // Hamzah
];

/** Ganjaran huruf: lebih jika huruf itu sudah dikuasai di Tiru Tulisan. */
export function letterReward(tiruStars: number): number {
  return tiruStars >= 1 ? LETTER_VALUE_TRACED : LETTER_VALUE;
}

// ── NPC & quest ─────────────────────────────────────────────────────────────
export interface Npc {
  id: string;
  name: string;
  x: number;
  z: number;
  baju: string;
  kopiah: string;
  lines: Record<Lang, string[]>;
}

export const NPCS: Npc[] = [
  {
    id: "ustaz",
    name: "Ustaz Ahmad",
    x: -3,
    z: -8,
    baju: "#0e7a4f",
    kopiah: "#ffffff",
    lines: {
      ms: [
        "Assalamualaikum! Selamat datang ke Dunia Jawi.",
        "Ada 37 huruf Jawi bertaburan di kampung ini. Kumpul semuanya ke dalam album huruf kamu!",
        "Stesen subjek di sekeliling plaza ada soalan UPKK. Jawab betul dapat Dinar.",
      ],
      en: [
        "Assalamualaikum! Welcome to Dunia Jawi.",
        "There are 37 Jawi letters scattered around this village. Collect them all into your letter album!",
        "The subject stations around the plaza have UPKK questions. Correct answers earn Dinar.",
      ],
      jw: [
        "السلام عليکم! سلامت داتڠ کدنيا جاوي.",
        "اد 37 حروف جاوي برتابورن دکمڤوڠ اين. کومڤول سمواڽ کدالم البوم حروف کامو!",
        "ستيسين سوبجيک دسکليليڠ ڤلازا اد سوءالن UPKK. جواب بتول داڤت دينار.",
      ],
    },
  },
  {
    id: "ustazah",
    name: "Ustazah Fatimah",
    x: 5,
    z: -6,
    baju: "#e0657a",
    kopiah: "#f1c27d",
    lines: {
      ms: [
        "Wah, rajinnya kamu! Teruskan kumpul huruf ya.",
        "Huruf yang sudah kamu tiru di Tiru Tulisan memberi Dinar bonus bila dikumpul di sini.",
        "Laluan Obby di sebelah timur ada bintang besar di puncak. Jatuh tidak mengapa — kamu lahir semula di checkpoint.",
      ],
      en: [
        "You are doing great! Keep collecting those letters.",
        "Letters you have already traced in Tiru Tulisan give bonus Dinar when collected here.",
        "The Obby course on the east side has a big star at the top. Falling is fine — you respawn at the checkpoint.",
      ],
      jw: [
        "واه، راجينڽ کامو! تروسکن کومڤول حروف يا.",
        "حروف يڠ سوده کامو تيرو دتيرو توليسن ممبري دينار بونوس بيلا دکومڤول دسيني.",
        "لالوان اوبي دسبله تيمور اد بينتڠ بسر دڤونچق. جاتوه تيدق مڠاڤ — کامو لاهير سمولا دچيکڤوءينت.",
      ],
    },
  },
  {
    id: "ali",
    name: "Ali",
    x: -7,
    z: 4,
    baju: "#1971c2",
    kopiah: "#212529",
    lines: {
      ms: [
        "Hai! Aku Ali. Jom main Obby sama-sama!",
        "Tekan butang lompat bila sampai di tepi platform. Platform yang bergerak kena tunggu masa yang betul.",
        "Syiling emas di tanah boleh dikutip — 2 Dinar satu!",
      ],
      en: [
        "Hi! I am Ali. Let us play the Obby together!",
        "Tap the jump button at the edge of a platform. For moving platforms, wait for the right moment.",
        "Gold coins on the ground can be picked up — 2 Dinar each!",
      ],
      jw: [
        "هاي! اکو علي. جوم ماين اوبي سام-سام!",
        "تکن بوتڠ لومڤت بيلا سمڤاي دتيڤي ڤلاتفورم. ڤلاتفورم يڠ برݢرق کنا توڠݢو ماس يڠ بتول.",
        "سيليڠ امس دتانه بوله دکوتيڤ — 2 دينار ساتو!",
      ],
    },
  },
  {
    id: "siti",
    name: "Siti",
    x: 8,
    z: 6,
    baju: "#7048e8",
    kopiah: "#e8a91c",
    lines: {
      ms: [
        "Assalamualaikum! Aku Siti. Kedai Dunia ada kopiah dan baju warna-warni.",
        "Kumpul Dinar dari soalan dan misi, kemudian tukar gaya avatar kamu di kedai.",
        "Stesen Bahasa Arab kegemaran aku. Kamu suka subjek apa?",
      ],
      en: [
        "Assalamualaikum! I am Siti. The Dunia Shop has colourful kopiah and outfits.",
        "Earn Dinar from questions and quests, then change your avatar style at the shop.",
        "The Arabic station is my favourite. Which subject do you like?",
      ],
      jw: [
        "السلام عليکم! اکو سيتي. کداي دنيا اد کوڤيه دان باجو ورنا-ورني.",
        "کومڤول دينار دري سوءالن دان ميسي، کمودين توکر ݢاي اۏاتار کامو دکداي.",
        "ستيسين بهاس عرب کݢمرن اکو. کامو سوک سوبجيک اڤ؟",
      ],
    },
  },
  {
    id: "paklong", name: "Pak Long", x: -17, z: -2.5, baju: "#92400e", kopiah: "#ffffff",
    lines: { ms: ["Assalamualaikum! Pondok ini tempat congkak, dam haji dan karom.", "Main bergilir-gilir, jangan marah bila kalah."],
      en: ["Assalamualaikum! This hut is for congkak, dam haji and carrom.", "Take turns and stay kind if you lose."],
      jw: ["السلام عليکم! ڤوندوق اين تمڤت چوڠکق، دم حاجي دان کاروم.", "ماين برݢيلير-ݢيلير، جاڠن ماره بيلا کاله."] },
  },
  {
    id: "makcik", name: "Mak Cik Timah", x: 22.5, z: 3, baju: "#be185d", kopiah: "#fbcfe8",
    lines: { ms: ["Assalamualaikum! Pasar pagi sudah buka.", "Bungkus nasi lemak kemas-kemas, kira baki betul-betul."],
      en: ["Assalamualaikum! The morning market is open.", "Wrap the nasi lemak neatly and count your change carefully."],
      jw: ["السلام عليکم! ڤاسر ڤاݢي سوده بوک.", "بوڠکوس ناسي لمق کمس-کمس، کيرا باکي بتول-بتول."] },
  },
];

export type QuestKind = "letters" | "station" | "worldCoins" | "obby";

export interface Quest {
  id: string;
  npcId: string;
  kind: QuestKind;
  target: number;
  subject?: UpkkSubjectId;
  reward: number;
  title: Record<Lang, string>;
  desc: Record<Lang, string>;
}

export const QUESTS: Quest[] = [
  {
    id: "q-huruf5",
    npcId: "ustaz",
    kind: "letters",
    target: 5,
    reward: 30,
    title: { ms: "Kumpul 5 Huruf", en: "Collect 5 Letters", jw: "کومڤول 5 حروف" },
    desc: {
      ms: "Kumpul 5 huruf Jawi di Dunia Jawi.",
      en: "Collect 5 Jawi letters in Dunia Jawi.",
      jw: "کومڤول 5 حروف جاوي ددنيا جاوي.",
    },
  },
  {
    id: "q-adab",
    npcId: "ustazah",
    kind: "station",
    target: 1,
    subject: "adab",
    reward: 30,
    title: { ms: "Stesen Adab", en: "Adab Station", jw: "ستيسين ادب" },
    desc: {
      ms: "Selesaikan 1 pusingan soalan di Stesen Adab & Akhlak.",
      en: "Finish 1 question round at the Adab & Akhlak Station.",
      jw: "سلسايکن 1 ڤوسيڠن سوءالن دستيسين ادب دان اخلاق.",
    },
  },
  {
    id: "q-sirah",
    npcId: "ustaz",
    kind: "station",
    target: 1,
    subject: "sirah",
    reward: 30,
    title: { ms: "Stesen Sirah", en: "Sirah Station", jw: "ستيسين سيرة" },
    desc: {
      ms: "Selesaikan 1 pusingan soalan di Stesen Sirah — kisah Nabi Muhammad SAW.",
      en: "Finish 1 question round at the Sirah Station — the story of Prophet Muhammad SAW.",
      jw: "سلسايکن 1 ڤوسيڠن سوءالن دستيسين سيرة — کيسه نبي محمد ﷺ.",
    },
  },
  {
    id: "q-syiling",
    npcId: "ali",
    kind: "worldCoins",
    target: 10,
    reward: 20,
    title: { ms: "Pemburu Syiling", en: "Coin Hunter", jw: "ڤمبورو سيليڠ" },
    desc: {
      ms: "Kutip 10 syiling emas di Dunia Jawi.",
      en: "Pick up 10 gold coins in Dunia Jawi.",
      jw: "کوتيڤ 10 سيليڠ امس ددنيا جاوي.",
    },
  },
  {
    id: "q-obby",
    npcId: "ali",
    kind: "obby",
    target: 1,
    reward: 50,
    title: { ms: "Puncak Obby", en: "Obby Summit", jw: "ڤونچق اوبي" },
    desc: {
      ms: "Sampai ke platform terakhir laluan Obby di sebelah timur.",
      en: "Reach the final platform of the Obby course on the east side.",
      jw: "سمڤاي کڤلاتفورم تراخير لالوان اوبي دسبله تيمور.",
    },
  },
  {
    id: "q-huruf15",
    npcId: "ustazah",
    kind: "letters",
    target: 15,
    reward: 60,
    title: { ms: "Pengumpul Huruf", en: "Letter Collector", jw: "ڤڠومڤول حروف" },
    desc: {
      ms: "Kumpul 15 huruf Jawi ke dalam album kamu.",
      en: "Collect 15 Jawi letters into your album.",
      jw: "کومڤول 15 حروف جاوي کدالم البوم کامو.",
    },
  },
  {
    id: "q-stesen3",
    npcId: "siti",
    kind: "station",
    target: 3,
    reward: 60,
    title: { ms: "Jelajah Stesen", en: "Station Explorer", jw: "جلاجه ستيسين" },
    desc: {
      ms: "Selesaikan pusingan soalan di 3 stesen subjek berbeza.",
      en: "Finish question rounds at 3 different subject stations.",
      jw: "سلسايکن ڤوسيڠن سوءالن د 3 ستيسين سوبجيک بربيذا.",
    },
  },
];

/** Kemajuan semasa quest (0..target). */
export function questProgress(d: DuniaProgress, q: Quest): number {
  switch (q.kind) {
    case "letters":
      return Math.min(q.target, d.letters.length);
    case "worldCoins":
      return Math.min(q.target, d.worldCoins.length);
    case "obby":
      return d.obbyDone ? 1 : 0;
    case "station":
      if (q.subject) return Math.min(q.target, d.stations[q.subject]?.rounds ?? 0);
      return Math.min(q.target, Object.values(d.stations).filter((s) => s.rounds > 0).length);
  }
}

export function questComplete(d: DuniaProgress, q: Quest): boolean {
  return questProgress(d, q) >= q.target;
}

/** Quest aktif semasa, atau null jika semua selesai. */
export function activeQuest(d: DuniaProgress): Quest | null {
  return QUESTS[d.questIndex] ?? null;
}

// ── Kedai Dunia ─────────────────────────────────────────────────────────────
export type ShopSlot = "kopiah" | "baju" | "aksesori";

export interface DuniaShopItem {
  id: string;
  slot: ShopSlot;
  name: Record<Lang, string>;
  color: string;
  price: number;
}

// Kedai Dunia: pakaian sopan Islamik sahaja — kopiah & tudung, baju
// Melayu/kurung berwarna, tasbih dan sejadah kecil.
export const DUNIA_SHOP: DuniaShopItem[] = [
  { id: "kopiah-putih", slot: "kopiah", name: { ms: "Kopiah Putih", en: "White Kopiah", jw: "کوڤيه ڤوتيه" }, color: "#ffffff", price: 0 },
  { id: "kopiah-hitam", slot: "kopiah", name: { ms: "Songkok Hitam", en: "Black Songkok", jw: "سوڠکوق هيتم" }, color: "#212529", price: 20 },
  { id: "kopiah-biru", slot: "kopiah", name: { ms: "Kopiah Biru", en: "Blue Kopiah", jw: "کوڤيه بيرو" }, color: "#1971c2", price: 30 },
  { id: "kopiah-emas", slot: "kopiah", name: { ms: "Kopiah Emas", en: "Gold Kopiah", jw: "کوڤيه امس" }, color: "#e8a91c", price: 50 },
  { id: "tudung-putih", slot: "kopiah", name: { ms: "Tudung Putih", en: "White Tudung", jw: "تودوڠ ڤوتيه" }, color: "#f8f9fa", price: 0 },
  { id: "tudung-biru", slot: "kopiah", name: { ms: "Tudung Biru Lembut", en: "Soft Blue Tudung", jw: "تودوڠ بيرو لمبوت" }, color: "#74c0fc", price: 30 },
  { id: "tudung-merahjambu", slot: "kopiah", name: { ms: "Tudung Merah Jambu", en: "Pink Tudung", jw: "تودوڠ ميره جمبو" }, color: "#faa2c1", price: 30 },
  { id: "tudung-emas", slot: "kopiah", name: { ms: "Tudung Emas", en: "Gold Tudung", jw: "تودوڠ امس" }, color: "#e8a91c", price: 50 },
  { id: "baju-hijau", slot: "baju", name: { ms: "Baju Melayu Hijau", en: "Green Baju Melayu", jw: "باجو ملايو هيجاو" }, color: "#2f9e44", price: 0 },
  { id: "baju-biru", slot: "baju", name: { ms: "Baju Melayu Biru", en: "Blue Baju Melayu", jw: "باجو ملايو بيرو" }, color: "#1971c2", price: 20 },
  { id: "baju-merah", slot: "baju", name: { ms: "Baju Kurung Merah", en: "Red Baju Kurung", jw: "باجو کوروڠ ميره" }, color: "#e03131", price: 20 },
  { id: "baju-ungu", slot: "baju", name: { ms: "Baju Kurung Ungu", en: "Purple Baju Kurung", jw: "باجو کوروڠ اوڠو" }, color: "#7048e8", price: 40 },
  { id: "baju-emas", slot: "baju", name: { ms: "Baju Melayu Emas", en: "Gold Baju Melayu", jw: "باجو ملايو امس" }, color: "#e8a91c", price: 80 },
  { id: "aksesori-tiada", slot: "aksesori", name: { ms: "Tiada Aksesori", en: "No Accessory", jw: "تيادا اکسيسوري" }, color: "#00000000", price: 0 },
  { id: "aksesori-tasbih", slot: "aksesori", name: { ms: "Tasbih Kayu", en: "Wooden Tasbih", jw: "تسبيح کايو" }, color: "#a0612c", price: 25 },
  { id: "aksesori-sejadah", slot: "aksesori", name: { ms: "Sejadah Kecil", en: "Small Prayer Mat", jw: "سجاده کچيل" }, color: "#0e7a4f", price: 35 },
  { id: "aksesori-beg", slot: "aksesori", name: { ms: "Beg Galas", en: "Backpack", jw: "بيݢ ݢالس" }, color: "#d9480f", price: 30 },
  { id: "aksesori-lencana", slot: "aksesori", name: { ms: "Lencana Bintang", en: "Star Badge", jw: "لنچان بينتڠ" }, color: "#ffd43b", price: 40 },
];

export function shopItem(id: string): DuniaShopItem | undefined {
  return DUNIA_SHOP.find((i) => i.id === id);
}

export function itemOwned(d: DuniaProgress, item: DuniaShopItem): boolean {
  return item.price === 0 || d.owned.includes(item.id);
}

export interface BuyResult {
  ok: boolean;
  reason?: "owned" | "coins" | "unknown";
  dunia: DuniaProgress;
  coins: number;
}

/** Beli + pakai item. Dinar tidak cukup = gagal tanpa perubahan. */
export function buyItem(d: DuniaProgress, coins: number, itemId: string): BuyResult {
  const item = shopItem(itemId);
  if (!item) return { ok: false, reason: "unknown", dunia: d, coins };
  if (itemOwned(d, item)) {
    return { ok: true, dunia: { ...d, look: { ...d.look, [item.slot]: item.id } }, coins };
  }
  if (coins < item.price) return { ok: false, reason: "coins", dunia: d, coins };
  return {
    ok: true,
    dunia: { ...d, owned: [...d.owned, item.id], look: { ...d.look, [item.slot]: item.id } },
    coins: coins - item.price,
  };
}

export function lookColors(d: DuniaProgress): { kopiah: string; baju: string; aksesori: string } {
  return {
    kopiah: shopItem(d.look.kopiah)?.color ?? "#ffffff",
    baju: shopItem(d.look.baju)?.color ?? "#2f9e44",
    aksesori: shopItem(d.look.aksesori)?.color ?? "#00000000",
  };
}

// ── Pusingan soalan stesen ──────────────────────────────────────────────────
function seededShuffle<T>(arr: readonly T[], seed: number): T[] {
  const out = [...arr];
  let s = (seed * 9301 + 49297) % 233280;
  const rnd = () => {
    s = (s * 233280 + 9301) % 233280;
    return (s % 1000) / 1000;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const tmp = out[i] as T;
    out[i] = out[j] as T;
    out[j] = tmp;
  }
  return out;
}

/**
 * Pusingan 5 soalan untuk stesen subjek — guna bank soalan UPKK sedia ada.
 * Soalan "order" (susun) diketepikan kerana UI stesen berbentuk pilihan;
 * mcq/fill/match semuanya ada options + answer.
 */
export function buildStationRound(subject: UpkkSubjectId, seed: number, count = 5): UpkkQuestion[] {
  const pool = upkkQuestionsFor(subject).filter((q) => q.kind !== "order" && q.options && q.answer !== undefined);
  return seededShuffle(pool, seed).slice(0, count);
}

/** Dinar pusingan: 5 setiap betul, bonus 10 jika 4+ betul. */
export function roundCoins(correct: number): number {
  return correct * 5 + (correct >= 4 ? 10 : 0);
}

// ── Fizik pemain ────────────────────────────────────────────────────────────
export interface PlayerState {
  x: number;
  y: number; // ketinggian tapak kaki
  z: number;
  vy: number;
  grounded: boolean;
  yaw: number; // arah muka (radian)
  groundPlat: number; // indeks platform OBBY di bawah kaki, -1 = tanah
  checkpoint: number; // indeks OBBY_CHECKPOINTS
}

export const GRAVITY = -22;
export const JUMP_VEL = 8.6;
export const WALK_SPEED = 5.4;
export const RUN_SPEED = 8.6;
export const PLAYER_R = 0.45;

export function spawnPlayer(checkpoint = 0): PlayerState {
  const c = OBBY_CHECKPOINTS[checkpoint] ?? OBBY_CHECKPOINTS[0];
  const atSpawn = checkpoint === 0;
  return {
    x: atSpawn ? SPAWN.x : (c?.x ?? SPAWN.x),
    y: atSpawn ? 0 : (c?.y ?? 0),
    z: atSpawn ? SPAWN.z : (c?.z ?? SPAWN.z),
    vy: 0,
    grounded: true,
    yaw: Math.PI, // menghadap masjid (utara, -z)
    groundPlat: -1,
    checkpoint,
  };
}

/** Ketinggian permukaan tertinggi di bawah titik (x,z) pada masa t. */
export function groundAt(x: number, z: number, t: number): { y: number; plat: number } {
  let best = 0;
  let plat = -1;
  OBBY.forEach((p, i) => {
    const pp = platformPos(p, t);
    if (Math.abs(x - pp.x) <= p.w / 2 + 0.25 && Math.abs(z - pp.z) <= p.d / 2 + 0.25 && pp.y > best) {
      best = pp.y;
      plat = i;
    }
  });
  // Kawasan bawah obby ialah kolam air: jatuh dari platform = terjun ke air
  // dan lahir semula di checkpoint (tiada hukuman). Air hanya di sekitar
  // platform; stesen dan kutipan tanah kekal di darat.
  if (plat === -1) {
    // Platform pertama dikecualikan daripada air supaya kanak-kanak boleh
    // melangkah naik dari darat tanpa lompatan pertama yang sukar.
    const nearPlatform = OBBY.slice(1).some((p) => {
      const pp = platformPos(p, t);
      return Math.abs(x - pp.x) <= p.w / 2 + 2.0 && Math.abs(z - pp.z) <= p.d / 2 + 2.0;
    });
    if (nearPlatform) {
      const nearStation = STATIONS.some((s) => Math.hypot(x - s.x, z - s.z) < 3.6);
      const nearGroundPickup = [...LETTERS, ...WORLD_COINS].some(
        (pk) => pk.y < 2 && Math.hypot(x - pk.x, z - pk.z) < 1.5,
      );
      if (!nearStation && !nearGroundPickup) return { y: -4, plat: -1 };
    }
  }
  return { y: best, plat };
}

export interface MoveInput {
  mx: number; // arah dunia x (-1..1)
  mz: number; // arah dunia z (-1..1)
  jump: boolean;
  run: boolean;
}

/**
 * Satu langkah fizik. Input ialah arah dunia (sudah diputar ikut kamera oleh
 * pemanggil). Platform bergerak membawa pemain yang berdiri di atasnya.
 * Jatuh di bawah y=-3 (keluar obby) = lahir semula di checkpoint.
 */
export function stepPlayer(
  s: PlayerState,
  input: MoveInput,
  dt: number,
  t: number,
  extraBlockers: Blocker[] = [],
): PlayerState {
  const step = Math.min(dt, 0.05);
  let { x, y, z, vy } = s;

  // Platform bergerak membawa pemain.
  if (s.grounded && s.groundPlat >= 0) {
    const p = OBBY[s.groundPlat];
    if (p?.move) {
      const before = platformPos(p, t - step);
      const now = platformPos(p, t);
      x += now.x - before.x;
      z += now.z - before.z;
    }
  }

  const mag = Math.hypot(input.mx, input.mz);
  let yaw = s.yaw;
  if (mag > 0.08) {
    const speed = (input.run ? RUN_SPEED : WALK_SPEED) * Math.min(1, mag);
    x += (input.mx / (mag || 1)) * speed * step;
    z += (input.mz / (mag || 1)) * speed * step;
    yaw = Math.atan2(input.mx, input.mz);
  }

  // Tolak keluar dari bangunan (bulatan lawan AABB).
  for (const b of [...BLOCKERS, ...extraBlockers]) {
    const dx = x - b.x;
    const dz = z - b.z;
    const px = b.hw + PLAYER_R - Math.abs(dx);
    const pz = b.hd + PLAYER_R - Math.abs(dz);
    if (px > 0 && pz > 0) {
      if (px < pz) x = b.x + Math.sign(dx || 1) * (b.hw + PLAYER_R);
      else z = b.z + Math.sign(dz || 1) * (b.hd + PLAYER_R);
    }
  }
  x = clampWorld(x);
  z = clampWorld(z);

  // Graviti + lompat + mendarat.
  const g = groundAt(x, z, t);
  let grounded = s.grounded;
  let groundPlat = s.groundPlat;
  if (s.grounded && input.jump) {
    vy = JUMP_VEL;
    grounded = false;
    groundPlat = -1;
  }
  if (!grounded) {
    vy += GRAVITY * step;
    y += vy * step;
    // Mendarat hanya jika kaki memang di atas permukaan (elak tersangkut
    // naik ke platform dari bawah semasa jatuh di sisinya).
    if (vy <= 0 && y <= g.y + 0.02 && s.y >= g.y - 0.6) {
      y = g.y;
      vy = 0;
      grounded = true;
      groundPlat = g.plat;
    }
  } else {
    // Berdiri: ikut permukaan (turun tangga kecil / platform bergerak),
    // atau mula jatuh jika permukaan hilang (tepi platform).
    if (g.y >= y - 0.35) {
      y = g.y;
      groundPlat = g.plat;
    } else {
      grounded = false;
      groundPlat = -1;
      vy = 0;
    }
  }

  // Checkpoint obby.
  let checkpoint = s.checkpoint;
  if (grounded && groundPlat >= 0) {
    const p = OBBY[groundPlat];
    if (p?.checkpoint !== undefined && p.checkpoint > checkpoint) checkpoint = p.checkpoint;
    if (p?.finish) checkpoint = OBBY_CHECKPOINTS.length - 1;
  }

  // Jatuh keluar dunia → lahir semula di checkpoint (tiada hukuman).
  if (y < -3) {
    const c = OBBY_CHECKPOINTS[checkpoint] ?? OBBY_CHECKPOINTS[0];
    return {
      x: c?.x ?? SPAWN.x,
      y: c?.y ?? 0,
      z: c?.z ?? SPAWN.z,
      vy: 0,
      grounded: true,
      yaw,
      groundPlat: -1,
      checkpoint,
    };
  }

  return { x, y, z, vy, grounded, yaw, groundPlat, checkpoint };
}

/** Adakah pemain cukup dekat dengan pickup (3D)? */
export function nearPickup(s: PlayerState, p: Pickup, radius = 1.5): boolean {
  const dx = s.x - p.x;
  const dz = s.z - p.z;
  const dy = s.y + 0.9 - p.y;
  return dx * dx + dz * dz <= radius * radius && Math.abs(dy) <= 1.6;
}

/** Jarak mendatar pemain ke titik (untuk prompt interaksi). */
export function dist2D(s: PlayerState, x: number, z: number): number {
  return Math.hypot(s.x - x, s.z - z);
}

// Gate checkpoint obby: dinding penghalang di tepi hadapan platform
// checkpoint sehingga soalan pantas dijawab (pembelajaran membuka laluan).
export function gateBlocker(checkpoint: number): Blocker | null {
  const p = OBBY.find((pl) => pl.checkpoint === checkpoint);
  if (!p) return null;
  return { x: p.x, z: p.z + p.d / 2 + 0.35, hw: 3.4, hd: 0.35 };
}

// ── Ayat hari ini ───────────────────────────────────────────────────────────
// Hanya ayat pendek yang SUDAH ada dalam modul Hafazan permainan
// (teks Madani disemak + makna parafrasa sedia ada).
import { SURAHS } from "./hafazan-data";

const VERSE_POOL: { surah: string; ayat: number }[] = [
  { surah: "al-fatihah", ayat: 1 },
  { surah: "al-fatihah", ayat: 5 },
  { surah: "al-ikhlas", ayat: 0 },
  { surah: "al-asr", ayat: 2 },
  { surah: "an-nas", ayat: 0 },
  { surah: "al-falaq", ayat: 0 },
  { surah: "al-fatihah", ayat: 4 },
  { surah: "al-kawthar", ayat: 1 },
];

export interface VerseOfDay {
  surahName: string;
  arab: string;
  rumi: string;
  meaning: string;
}

export function verseOfDay(date: Date): VerseOfDay {
  const start = new Date(date.getFullYear(), 0, 0);
  const day = Math.floor((date.getTime() - start.getTime()) / 86400000);
  const pick = VERSE_POOL[day % VERSE_POOL.length] ?? VERSE_POOL[0];
  const surah = SURAHS.find((s) => s.id === pick?.surah) ?? SURAHS[0];
  const ayat = surah?.ayat[pick?.ayat ?? 0] ?? surah?.ayat[0];
  return {
    surahName: surah?.name ?? "Al-Fatihah",
    arab: ayat?.arab ?? "",
    rumi: ayat?.rumi ?? "",
    meaning: ayat?.meaning ?? "",
  };
}
