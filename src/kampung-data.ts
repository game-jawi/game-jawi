// Kampung Jawi — permainan kampung Islamik dalam Dunia Jawi.
// Logik tulen (tiada DOM/THREE) supaya boleh diuji. Semua watak dalam
// paparan memakai kopiah/tudung, lengan panjang dan pakaian labuh/seluar
// panjang. Chat hanya frasa siap; tiada DM dan tiada teks bebas.

export type KampungGameId =
  | "congkak" | "dam" | "karom" | "pancing" | "wau" | "nasi" | "pasar" | "adab";

export interface KampungSpot {
  id: KampungGameId;
  x: number;
  z: number;
  icon: string;
  title: string;
  desc: string;
  color: string;
}

export const KAMPUNG_SPOTS: KampungSpot[] = [
  { id: "congkak", x: -18, z: -5, icon: "🫘", title: "Congkak Pondok", desc: "Pilih lubang dan tabur buah congkak.", color: "#b45309" },
  { id: "dam", x: -15.5, z: -9, icon: "♟️", title: "Dam Haji", desc: "Gerak buah dam dan makan buah lawan.", color: "#7c2d12" },
  { id: "karom", x: -20.5, z: -9.5, icon: "🎯", title: "Karom Kampung", desc: "Jentik buah karom masuk poket.", color: "#0f766e" },
  { id: "pancing", x: -25, z: 18, icon: "🎣", title: "Pancing Sungai", desc: "Tunggu ikan lalu tarik pada masa tepat.", color: "#0284c7" },
  { id: "wau", x: -13, z: -19, icon: "🪁", title: "Wau Padang", desc: "Kekalkan wau terbang dan kumpul huruf.", color: "#db2777" },
  { id: "nasi", x: 24, z: 1, icon: "🍌", title: "Bungkus Nasi Lemak", desc: "Susun bahan ikut urutan yang betul.", color: "#16a34a" },
  { id: "pasar", x: 20.5, z: 4.5, icon: "🧺", title: "Pasar Pagi", desc: "Beli barang dan kira baki duit.", color: "#ea580c" },
  { id: "adab", x: 0, z: -16, icon: "🕌", title: "Depan Masjid", desc: "Solat, mengaji dan adab harian.", color: "#047857" },
];

export const PRESET_CHAT = [
  "Assalamualaikum!",
  "Jom main sama-sama",
  "Alhamdulillah, seronok!",
  "Tolong ajar saya",
  "Jumpa di masjid ya",
  "Terima kasih, kawan",
] as const;

export const NPC_REPLIES: Record<string, string> = {
  "Assalamualaikum!": "Waalaikumussalam! Selamat datang ke kampung kami.",
  "Jom main sama-sama": "Jom! Pilih permainan di pondok, sungai, padang atau pasar.",
  "Alhamdulillah, seronok!": "Alhamdulillah. Main elok-elok dan jaga adab ya.",
  "Tolong ajar saya": "Boleh. Baca arahan, kemudian cuba perlahan-lahan.",
  "Jumpa di masjid ya": "Insya-Allah. Jangan lupa solat dan mengaji.",
  "Terima kasih, kawan": "Sama-sama. Semoga Allah memberkati kamu.",
};

// Congkak ringkas: 7 lubang pemain, 7 lubang lawan, 2 rumah.
// Indeks 0-6 pemain, 7 rumah pemain, 8-14 lawan, 15 rumah lawan.
export const freshCongkak = (): number[] => [7,7,7,7,7,7,7,0,7,7,7,7,7,7,7,0];

export function sowCongkak(board: number[], pit: number): { board: number[]; last: number; captured: number } {
  const b = [...board];
  let seeds = b[pit] ?? 0;
  if (seeds <= 0 || pit < 0 || pit > 14 || pit === 7) return { board: b, last: pit, captured: 0 };
  b[pit] = 0;
  let i = pit;
  const ownStore = pit < 7 ? 7 : 15;
  const skipStore = pit < 7 ? 15 : 7;
  while (seeds > 0) {
    i = (i + 1) % 16;
    if (i === skipStore) continue;
    b[i] = (b[i] ?? 0) + 1;
    seeds--;
  }
  let captured = 0;
  const ownSide = pit < 7 ? i >= 0 && i < 7 : i >= 8 && i < 15;
  if (ownSide && b[i] === 1) {
    const opposite = 14 - i;
    captured = (b[opposite] ?? 0) + 1;
    b[ownStore] = (b[ownStore] ?? 0) + captured;
    b[i] = 0;
    b[opposite] = 0;
  }
  return { board: b, last: i, captured };
}

export function congkakWinner(board: number[]): "player" | "npc" | "draw" | null {
  const p = board.slice(0, 7).reduce((a, b) => a + b, 0);
  const n = board.slice(8, 15).reduce((a, b) => a + b, 0);
  if (p > 0 && n > 0) return null;
  const ps = (board[7] ?? 0) + p;
  const ns = (board[15] ?? 0) + n;
  return ps === ns ? "draw" : ps > ns ? "player" : "npc";
}

// Dam Haji ringkas 8x8. 1=pemain, 2=lawan, 3/4=raja.
export type DamBoard = number[];
export function freshDam(): DamBoard {
  const b = Array(64).fill(0);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2 === 1) b[r * 8 + c] = 2;
  for (let r = 5; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2 === 1) b[r * 8 + c] = 1;
  return b;
}
const owner = (v: number) => (v === 1 || v === 3 ? 1 : v === 2 || v === 4 ? 2 : 0);
export interface DamMove { from: number; to: number; capture?: number }
export function damMoves(board: DamBoard, side: 1 | 2): DamMove[] {
  const captures: DamMove[] = [];
  const moves: DamMove[] = [];
  for (let i = 0; i < 64; i++) {
    const v = board[i] ?? 0;
    if (owner(v) !== side) continue;
    const r = Math.floor(i / 8), c = i % 8;
    const dirs = v >= 3 ? [[-1,-1],[-1,1],[1,-1],[1,1]] : side === 1 ? [[-1,-1],[-1,1]] : [[1,-1],[1,1]];
    for (const [dr, dc] of dirs) {
      const r1 = r + dr!, c1 = c + dc!;
      if (r1 < 0 || r1 > 7 || c1 < 0 || c1 > 7) continue;
      const j = r1 * 8 + c1;
      if (!board[j]) moves.push({ from: i, to: j });
      else if (owner(board[j]!) !== side) {
        const r2 = r + dr! * 2, c2 = c + dc! * 2;
        if (r2 >= 0 && r2 <= 7 && c2 >= 0 && c2 <= 7 && !board[r2 * 8 + c2]) {
          captures.push({ from: i, to: r2 * 8 + c2, capture: j });
        }
      }
    }
  }
  return captures.length ? captures : moves;
}
export function applyDam(board: DamBoard, move: DamMove): DamBoard {
  const b = [...board];
  let v = b[move.from] ?? 0;
  b[move.from] = 0;
  if (move.capture !== undefined) b[move.capture] = 0;
  const row = Math.floor(move.to / 8);
  if (v === 1 && row === 0) v = 3;
  if (v === 2 && row === 7) v = 4;
  b[move.to] = v;
  return b;
}

export const karomScore = (power: number, aim: number): number => {
  const error = Math.abs(power - 72) + Math.abs(aim - 50) * 1.4;
  return error <= 8 ? 30 : error <= 18 ? 20 : error <= 32 ? 10 : 0;
};
export const fishingScore = (pos: number): number =>
  pos >= 44 && pos <= 56 ? 30 : pos >= 34 && pos <= 66 ? 20 : pos >= 24 && pos <= 76 ? 10 : 0;

export const NASI_ORDER = ["Daun pisang", "Nasi santan", "Sambal", "Telur", "Ikan bilis", "Kacang", "Timun", "Bungkus kemas"] as const;
export const PASAR_ITEMS = [
  { name: "Pisang", jawi: "ڤيسڠ", price: 4 },
  { name: "Ikan", jawi: "ايکن", price: 7 },
  { name: "Sayur", jawi: "سايور", price: 3 },
  { name: "Telur", jawi: "تلور", price: 6 },
] as const;

export const ADAB_STEPS = [
  { icon: "🧼", title: "Ambil wuduk", desc: "Bersih dan tertib sebelum solat." },
  { icon: "🕌", title: "Solat berjemaah", desc: "Datang awal, saf lurus, tidak bising." },
  { icon: "📖", title: "Mengaji", desc: "Baca perlahan-lahan dengan tajwid." },
  { icon: "🤲", title: "Doa dan salam", desc: "Doa untuk ibu bapa, guru dan kawan." },
  { icon: "🧹", title: "Tolong kemas", desc: "Susun sejadah dan jaga kebersihan masjid." },
] as const;

export interface KampungProgress {
  plays: Record<string, number>;
  wins: Record<string, number>;
  best: Record<string, number>;
  adabDone: string[];
  rewardDate: string;
  rewardsToday: number;
}
export const freshKampung = (): KampungProgress => ({
  plays: {}, wins: {}, best: {}, adabDone: [], rewardDate: "", rewardsToday: 0,
});
export function normalizeKampung(p: Partial<KampungProgress> | undefined): KampungProgress {
  const clean = (v: unknown): Record<string, number> => {
    if (!v || typeof v !== "object") return {};
    return Object.fromEntries(Object.entries(v as Record<string, unknown>)
      .filter(([k]) => KAMPUNG_SPOTS.some((s) => s.id === k))
      .map(([k, n]) => [k, Math.max(0, Math.floor(Number(n) || 0))]));
  };
  return {
    plays: clean(p?.plays), wins: clean(p?.wins), best: clean(p?.best),
    adabDone: Array.isArray(p?.adabDone) ? [...new Set(p.adabDone.filter((x) => typeof x === "string"))] : [],
    rewardDate: typeof p?.rewardDate === "string" ? p.rewardDate : "",
    rewardsToday: Math.max(0, Math.floor(Number(p?.rewardsToday) || 0)),
  };
}
/** Anti-leka: ganjaran Dinar permainan kampung maksimum 3 kali sehari. */
export function kampungReward(k: KampungProgress, today: string, score: number): { coins: number; next: KampungProgress } {
  const rewardsToday = k.rewardDate === today ? k.rewardsToday : 0;
  const coins = rewardsToday >= 3 || score <= 0 ? 0 : Math.min(15, Math.max(5, Math.round(score / 2)));
  return { coins, next: { ...k, rewardDate: today, rewardsToday: rewardsToday + (coins > 0 ? 1 : 0) } };
}
