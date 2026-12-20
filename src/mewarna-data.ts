// Mewarna & Lukis Islamik (Game Jawi v1.3.0) — 12 halaman mewarna
// sebagai garis lukisan SVG asal yang dilukis dalam kod (tiada imej
// luar). Setiap halaman terdiri daripada kawasan (region) besar yang
// mudah disentuh jari kanak-kanak: sentuh kawasan untuk mengisinya
// dengan warna atau corak pilihan.

import type { Lang } from "./i18n";
import { tri, type TriText } from "./cuti-data";

export interface ColourRegion {
  id: string;
  d: string;
  text?: { x: number; y: number; size: number; content: string };
}

export interface ColourPage {
  id: string;
  title: TriText;
  regions: ColourRegion[];
}

export const PAGE_W = 400;
export const PAGE_H = 300;

// ── Pembantu bentuk (lukisan asal dalam kod) ────────────────────────────────
function starPath(cx: number, cy: number, rOuter: number, rInner: number, points = 5, rotDeg = -90): string {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = ((rotDeg + (i * 180) / points) * Math.PI) / 180;
    pts.push(`${i === 0 ? "M" : "L"}${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ") + " Z";
}

function circlePath(cx: number, cy: number, r: number): string {
  return `M${cx - r},${cy} a${r},${r} 0 1,0 ${r * 2},0 a${r},${r} 0 1,0 ${-r * 2},0 Z`;
}

function ringPath(cx: number, cy: number, rOuter: number, rInner: number): string {
  return `${circlePath(cx, cy, rOuter)} ${circlePath(cx, cy, rInner)}`;
}

function crescentPath(cx: number, cy: number, r: number): string {
  // Bulan sabit: bulatan besar ditolak bulatan kecil yang beralih ke kanan.
  return `M${cx + r * 0.72},${cy - r * 0.7} A${r},${r} 0 1,0 ${cx + r * 0.72},${cy + r * 0.7} A${r * 0.78},${r * 0.78} 0 1,1 ${cx + r * 0.72},${cy - r * 0.7} Z`;
}

function cloudPath(cx: number, cy: number, w: number): string {
  const h = w * 0.32;
  return `M${cx - w / 2},${cy + h / 2} a${h * 0.7},${h * 0.7} 0 0,1 ${h * 0.4},${-h * 1.1} a${h * 0.85},${h * 0.85} 0 0,1 ${w * 0.42},${-h * 0.35} a${h * 0.65},${h * 0.65} 0 0,1 ${w * 0.38},${h * 0.5} a${h * 0.55},${h * 0.55} 0 0,1 ${-h * 0.25},${h * 0.95} Z`;
}

function frondPath(x: number, y: number, len: number, angleDeg: number): string {
  const a = (angleDeg * Math.PI) / 180;
  const tipX = x + len * Math.cos(a);
  const tipY = y + len * Math.sin(a);
  const midX = x + len * 0.55 * Math.cos(a);
  const midY = y + len * 0.55 * Math.sin(a) - 14;
  const wdt = 13;
  const px = Math.cos(a + Math.PI / 2) * wdt;
  const py = Math.sin(a + Math.PI / 2) * wdt;
  return `M${x},${y} Q${midX + px},${midY + py} ${tipX},${tipY} Q${midX - px},${midY - py} ${x},${y} Z`;
}

function bunchPath(cx: number, cy: number): string {
  const dots: [number, number, number][] = [
    [0, -16, 9], [-13, -6, 9], [13, -6, 9], [-7, 6, 9], [7, 6, 9], [0, 16, 9],
  ];
  return dots.map(([dx, dy, r]) => circlePath(cx + dx, cy + dy, r)).join(" ");
}

export const COLOUR_PAGES: ColourPage[] = [
  {
    id: "masjid",
    title: { ms: "Masjid Berkubah", en: "Domed Mosque", jw: "مسجد برقبة" },
    regions: [
      { id: "langit", d: `M0,0 H${PAGE_W} V${PAGE_H} H0 Z` },
      { id: "bulan", d: crescentPath(332, 52, 22) },
      { id: "kubah", d: "M200,38 C168,72 156,96 154,124 L246,124 C244,96 232,72 200,38 Z" },
      { id: "kubah-atas", d: circlePath(200, 30, 7) },
      { id: "drum", d: "M148,124 H252 V142 H148 Z" },
      { id: "menara-kiri", d: "M66,142 H88 V238 H66 Z" },
      { id: "menara-kiri-atas", d: "M60,142 L77,104 L94,142 Z" },
      { id: "menara-kanan", d: "M312,142 H334 V238 H312 Z" },
      { id: "menara-kanan-atas", d: "M306,142 L323,104 L340,142 Z" },
      { id: "badan", d: "M118,142 H282 V238 H118 Z" },
      { id: "pintu", d: "M182,238 L182,186 A18,20 0 0,1 218,186 L218,238 Z" },
      { id: "tingkap-kiri", d: "M132,238 L132,196 A11,13 0 0,1 154,196 L154,238 Z" },
      { id: "tingkap-kanan", d: "M246,238 L246,196 A11,13 0 0,1 268,196 L268,238 Z" },
      { id: "tanah", d: `M0,238 H${PAGE_W} V${PAGE_H} H0 Z` },
    ],
  },
  {
    id: "kaabah",
    title: { ms: "Kaabah", en: "The Kaaba", jw: "کعبة" },
    regions: [
      { id: "langit", d: `M0,0 H${PAGE_W} V${PAGE_H} H0 Z` },
      { id: "bintang-1", d: starPath(52, 48, 13, 5.5) },
      { id: "bintang-2", d: starPath(348, 40, 11, 4.5) },
      { id: "atas", d: "M110,92 L262,62 L330,92 L178,122 Z" },
      { id: "depan", d: "M110,92 L178,122 V238 L110,208 Z" },
      { id: "sisi", d: "M178,122 L330,92 V208 L178,238 Z" },
      { id: "kiswah-depan", d: "M110,116 L178,146 V166 L110,136 Z" },
      { id: "kiswah-sisi", d: "M178,146 L330,116 V136 L178,166 Z" },
      { id: "pintu", d: "M292,140 L316,134 V196 L292,202 Z" },
      { id: "tanah", d: `M0,238 H${PAGE_W} V${PAGE_H} H0 Z` },
    ],
  },
  {
    id: "fanous",
    title: { ms: "Tanglung Ramadan", en: "Ramadan Lantern", jw: "تڠلوڠ رمضان" },
    regions: [
      { id: "latar", d: `M0,0 H${PAGE_W} V${PAGE_H} H0 Z` },
      { id: "cahaya", d: circlePath(200, 158, 86) },
      { id: "gelang", d: ringPath(200, 34, 14, 7) },
      { id: "penutup", d: "M158,66 L200,44 L242,66 L232,80 H168 Z" },
      { id: "kaca-atas", d: "M168,80 H232 L240,112 H160 Z" },
      { id: "kaca-kiri", d: "M160,112 L196,112 V196 L150,196 Z" },
      { id: "kaca-kanan", d: "M204,112 L240,112 L250,196 L204,196 Z" },
      { id: "api", d: "M200,128 C188,146 186,158 200,172 C214,158 212,146 200,128 Z" },
      { id: "dasar", d: "M150,196 H250 L238,218 H162 Z" },
      { id: "jumbai", d: "M192,218 H208 L204,252 L200,240 L196,252 Z" },
      { id: "bintang-kiri", d: starPath(66, 90, 15, 6.5) },
      { id: "bintang-kanan", d: starPath(334, 90, 15, 6.5) },
    ],
  },
  {
    id: "bulan-bintang",
    title: { ms: "Bulan Sabit & Bintang", en: "Crescent & Stars", jw: "بولن سابيت دان بينتڠ" },
    regions: [
      { id: "langit", d: `M0,0 H${PAGE_W} V${PAGE_H} H0 Z` },
      { id: "bulan", d: crescentPath(168, 128, 84) },
      { id: "bintang-besar", d: starPath(282, 104, 38, 16) },
      { id: "bintang-1", d: starPath(64, 62, 14, 6) },
      { id: "bintang-2", d: starPath(344, 196, 16, 7) },
      { id: "bintang-3", d: starPath(96, 224, 12, 5) },
      { id: "awan-1", d: cloudPath(120, 252, 150) },
      { id: "awan-2", d: cloudPath(300, 262, 170) },
    ],
  },
  {
    id: "kurma",
    title: { ms: "Pokok Kurma", en: "Date Palm", jw: "ڤوکوق کورما" },
    regions: [
      { id: "langit", d: `M0,0 H${PAGE_W} V${PAGE_H} H0 Z` },
      { id: "matahari", d: circlePath(56, 52, 24) },
      { id: "pelepah-1", d: frondPath(200, 96, 118, -168) },
      { id: "pelepah-2", d: frondPath(200, 92, 124, -128) },
      { id: "pelepah-3", d: frondPath(200, 90, 118, -92) },
      { id: "pelepah-4", d: frondPath(200, 92, 124, -52) },
      { id: "pelepah-5", d: frondPath(200, 96, 118, -14) },
      { id: "buah-kiri", d: bunchPath(172, 122) },
      { id: "buah-kanan", d: bunchPath(230, 122) },
      { id: "batang-1", d: "M186,104 H214 L212,146 H188 Z" },
      { id: "batang-2", d: "M188,146 H212 L210,190 H190 Z" },
      { id: "batang-3", d: "M190,190 H210 L214,244 H186 Z" },
      { id: "tanah", d: `M0,244 H${PAGE_W} V${PAGE_H} H0 Z` },
    ],
  },
  {
    id: "sejadah",
    title: { ms: "Sejadah Bercorak", en: "Patterned Prayer Mat", jw: "سجادة برچورق" },
    regions: [
      { id: "latar", d: `M0,0 H${PAGE_W} V${PAGE_H} H0 Z` },
      { id: "sejadah", d: "M96,36 H304 V252 H96 Z" },
      { id: "bingkai", d: "M112,52 H288 V236 H112 Z" },
      { id: "mihrab", d: "M152,236 L152,130 A48,54 0 0,1 248,130 L248,236 Z" },
      { id: "mihrab-dalam", d: "M170,236 L170,140 A30,36 0 0,1 230,140 L230,236 Z" },
      { id: "lampu", d: "M200,96 L212,116 L200,134 L188,116 Z" },
      { id: "motif-kiri", d: starPath(132, 84, 13, 5.5, 8) },
      { id: "motif-kanan", d: starPath(268, 84, 13, 5.5, 8) },
      { id: "rumbai", d: "M96,252 H304 L300,272 L288,256 L276,272 L264,256 L252,272 L240,256 L228,272 L216,256 L204,272 L192,256 L180,272 L168,256 L156,272 L144,256 L132,272 L120,256 L108,272 L100,256 Z" },
    ],
  },
  {
    id: "ketupat",
    title: { ms: "Ketupat", en: "Ketupat", jw: "کتوڤت" },
    regions: [
      { id: "latar", d: `M0,0 H${PAGE_W} V${PAGE_H} H0 Z` },
      { id: "reben", d: "M186,18 H214 L208,58 H192 Z" },
      { id: "atas", d: "M200,58 L252,104 L200,132 L148,104 Z" },
      { id: "kiri", d: "M148,104 L200,132 L200,188 L128,150 Z" },
      { id: "kanan", d: "M252,104 L272,150 L200,188 L200,132 Z" },
      { id: "tengah", d: "M200,132 L228,160 L200,188 L172,160 Z" },
      { id: "bawah", d: "M128,150 L200,188 L272,150 L200,232 Z" },
      { id: "ekor-kiri", d: "M186,232 L172,282 L196,246 Z" },
      { id: "ekor-kanan", d: "M214,232 L228,282 L204,246 Z" },
      { id: "bintang-1", d: starPath(64, 70, 14, 6) },
      { id: "bintang-2", d: starPath(336, 70, 14, 6) },
    ],
  },
  {
    id: "sampul-raya",
    title: { ms: "Sampul Raya", en: "Raya Envelope", jw: "سمڤول راي" },
    regions: [
      { id: "latar", d: `M0,0 H${PAGE_W} V${PAGE_H} H0 Z` },
      { id: "sampul", d: "M72,84 H328 V244 H72 Z" },
      { id: "penutup", d: "M72,84 L200,164 L328,84 Z" },
      { id: "jalur", d: "M72,204 H328 V224 H72 Z" },
      { id: "bulan", d: crescentPath(182, 186, 22) },
      { id: "bintang", d: starPath(232, 182, 17, 7) },
      { id: "meterai", d: circlePath(200, 150, 15) },
      { id: "duit-1", d: circlePath(112, 62, 16) },
      { id: "duit-2", d: circlePath(292, 56, 13) },
    ],
  },
  {
    id: "wau-bulan",
    title: { ms: "Wau Bulan", en: "Wau Bulan Kite", jw: "واو بولن" },
    regions: [
      { id: "langit", d: `M0,0 H${PAGE_W} V${PAGE_H} H0 Z` },
      { id: "sayap-atas", d: "M200,30 C250,58 282,92 292,128 L200,104 L108,128 C118,92 150,58 200,30 Z" },
      { id: "badan", d: "M108,128 L200,104 L292,128 L262,196 L200,176 L138,196 Z" },
      { id: "motif", d: circlePath(200, 142, 24) },
      { id: "motif-bintang", d: starPath(200, 142, 15, 6.5, 8) },
      { id: "ekor-1", d: "M178,196 L222,196 L216,222 L184,222 Z" },
      { id: "ekor-2", d: "M184,222 L216,222 L210,248 L190,248 Z" },
      { id: "ekor-3", d: "M190,248 L210,248 L204,274 L196,274 Z" },
      { id: "awan", d: cloudPath(84, 248, 130) },
      { id: "bintang", d: starPath(328, 56, 14, 6) },
    ],
  },
  {
    id: "kompang",
    title: { ms: "Kompang", en: "Kompang Drum", jw: "کومڤڠ" },
    regions: [
      { id: "latar", d: `M0,0 H${PAGE_W} V${PAGE_H} H0 Z` },
      { id: "bingkai", d: ringPath(200, 150, 104, 84) },
      { id: "kulit", d: circlePath(200, 150, 84) },
      { id: "motif-tengah", d: starPath(200, 150, 34, 15, 8) },
      { id: "hiasan-atas", d: "M158,66 A104,104 0 0,1 242,66 L228,84 A84,84 0 0,0 172,84 Z" },
      { id: "hiasan-bawah", d: "M158,234 A104,104 0 0,0 242,234 L228,216 A84,84 0 0,1 172,216 Z" },
      { id: "hiasan-kiri", d: "M100,108 A104,104 0 0,0 100,192 L118,178 A84,84 0 0,1 118,122 Z" },
      { id: "hiasan-kanan", d: "M300,108 A104,104 0 0,1 300,192 L282,178 A84,84 0 0,0 282,122 Z" },
      { id: "bintang-1", d: starPath(52, 52, 13, 5.5) },
      { id: "bintang-2", d: starPath(348, 52, 13, 5.5) },
    ],
  },
  {
    id: "bismillah",
    title: { ms: "Bingkai Bismillah", en: "Bismillah Frame", jw: "بيڠکاي بسم الله" },
    regions: [
      { id: "latar", d: `M0,0 H${PAGE_W} V${PAGE_H} H0 Z` },
      { id: "bingkai-luar", d: "M36,30 H364 V270 H36 Z" },
      { id: "bingkai-dalam", d: "M56,50 H344 V250 H56 Z" },
      { id: "panel", d: "M76,70 H324 V230 H76 Z" },
      { id: "sudut-kiri-atas", d: starPath(66, 60, 12, 5, 8) },
      { id: "sudut-kanan-atas", d: starPath(334, 60, 12, 5, 8) },
      { id: "sudut-kiri-bawah", d: starPath(66, 240, 12, 5, 8) },
      { id: "sudut-kanan-bawah", d: starPath(334, 240, 12, 5, 8) },
      { id: "kaligrafi", d: "", text: { x: 200, y: 168, size: 44, content: "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ" } },
    ],
  },
  {
    id: "geometri",
    title: { ms: "Corak Bintang Geometri", en: "Geometric Star Pattern", jw: "چورق بينتڠ ݢيومتري" },
    regions: [
      { id: "latar", d: `M0,0 H${PAGE_W} V${PAGE_H} H0 Z` },
      { id: "bintang-tengah", d: starPath(200, 150, 52, 24, 8) },
      { id: "bulatan-tengah", d: circlePath(200, 150, 20) },
      { id: "kelopak-atas", d: "M200,52 C222,76 222,96 200,112 C178,96 178,76 200,52 Z" },
      { id: "kelopak-bawah", d: "M200,248 C222,224 222,204 200,188 C178,204 178,224 200,248 Z" },
      { id: "kelopak-kiri", d: "M102,150 C126,128 146,128 162,150 C146,172 126,172 102,150 Z" },
      { id: "kelopak-kanan", d: "M298,150 C274,128 254,128 238,150 C254,172 274,172 298,150 Z" },
      { id: "sudut-1", d: starPath(66, 58, 20, 9, 8) },
      { id: "sudut-2", d: starPath(334, 58, 20, 9, 8) },
      { id: "sudut-3", d: starPath(66, 242, 20, 9, 8) },
      { id: "sudut-4", d: starPath(334, 242, 20, 9, 8) },
    ],
  },
];

export function colourPageById(id: string): ColourPage | undefined {
  return COLOUR_PAGES.find((p) => p.id === id);
}

// ── Palet & corak ───────────────────────────────────────────────────────────
export interface NamedColour {
  hex: string;
  name: TriText;
  pattern?: FillPattern;
}

// Palet besar mesra kanak-kanak: 30 warna termasuk tona kulit dan
// isian kilau emas/perak. Nama warna ditunjuk (dan disebut) semasa dipilih.
export const PALETTE_NAMED: NamedColour[] = [
  { hex: "#e63946", name: { ms: "Merah", en: "Red", jw: "ميره" } },
  { hex: "#ff6b81", name: { ms: "Merah jambu", en: "Pink", jw: "ميره جمبو" } },
  { hex: "#f4845f", name: { ms: "Oren lembut", en: "Soft orange", jw: "اورين لمبوت" } },
  { hex: "#f76707", name: { ms: "Oren", en: "Orange", jw: "اورين" } },
  { hex: "#ffd60a", name: { ms: "Kuning", en: "Yellow", jw: "کونيڠ" } },
  { hex: "#f2c94c", name: { ms: "Kuning emas", en: "Golden yellow", jw: "کونيڠ امس" } },
  { hex: "#b8e986", name: { ms: "Hijau muda", en: "Light green", jw: "هيجاو مودا" } },
  { hex: "#51cf66", name: { ms: "Hijau", en: "Green", jw: "هيجاو" } },
  { hex: "#0e7a4f", name: { ms: "Hijau zamrud", en: "Emerald green", jw: "هيجاو زمرود" } },
  { hex: "#1098ad", name: { ms: "Toska", en: "Teal", jw: "توسکا" } },
  { hex: "#4dabf7", name: { ms: "Biru muda", en: "Light blue", jw: "بيرو مودا" } },
  { hex: "#1971c2", name: { ms: "Biru", en: "Blue", jw: "بيرو" } },
  { hex: "#1c3d8f", name: { ms: "Biru tua", en: "Dark blue", jw: "بيرو توا" } },
  { hex: "#7048e8", name: { ms: "Ungu", en: "Purple", jw: "اوڠو" } },
  { hex: "#b197fc", name: { ms: "Ungu muda", en: "Light purple", jw: "اوڠو مودا" } },
  { hex: "#e0657a", name: { ms: "Ros", en: "Rose", jw: "روس" } },
  { hex: "#f783ac", name: { ms: "Jambu", en: "Light pink", jw: "جمبو" } },
  { hex: "#d9a066", name: { ms: "Coklat muda", en: "Light brown", jw: "چوکلة مودا" } },
  { hex: "#8d6e63", name: { ms: "Coklat", en: "Brown", jw: "چوکلة" } },
  { hex: "#5d4037", name: { ms: "Coklat tua", en: "Dark brown", jw: "چوکلة توا" } },
  { hex: "#fff3d6", name: { ms: "Krim", en: "Cream", jw: "کريم" } },
  { hex: "#ffffff", name: { ms: "Putih", en: "White", jw: "ڤوتيه" } },
  { hex: "#495057", name: { ms: "Kelabu", en: "Grey", jw: "کلابو" } },
  { hex: "#212529", name: { ms: "Hitam", en: "Black", jw: "هيتم" } },
  { hex: "#ffe0bd", name: { ms: "Kulit cerah", en: "Fair skin", jw: "کوليت چره" } },
  { hex: "#f1c27d", name: { ms: "Kulit sawo matang", en: "Warm skin", jw: "کوليت ساوو ماتڠ" } },
  { hex: "#c68642", name: { ms: "Kulit perang", en: "Brown skin", jw: "کوليت ڤرڠ" } },
  { hex: "#8d5524", name: { ms: "Kulit gelap", en: "Deep skin", jw: "کوليت ݢلڤ" } },
  { hex: "#d4af37", name: { ms: "Emas berkilau", en: "Sparkling gold", jw: "امس برکيلاو" }, pattern: "sparkle" },
  { hex: "#c0c0c0", name: { ms: "Perak berkilau", en: "Sparkling silver", jw: "ڤيرق برکيلاو" }, pattern: "sparkle" },
];

export const PALETTE: string[] = PALETTE_NAMED.map((c) => c.hex);

export function colourNameFor(hex: string, lang: Lang): string {
  const found = PALETTE_NAMED.find((c) => c.hex === hex);
  return found ? tri(found.name, lang) : hex;
}

export type FillPattern = "none" | "dots" | "stars" | "geo" | "sparkle";

export const FILL_PATTERNS: FillPattern[] = ["none", "dots", "stars", "geo", "sparkle"];

// Nilai isian disimpan sebagai "#rrggbb" (penuh) atau
// "pattern:<corak>:#rrggbb" supaya boleh disimpan dalam kemajuan.
export function fillValue(pattern: FillPattern, colour: string): string {
  return pattern === "none" ? colour : `pattern:${pattern}:${colour}`;
}

export function parseFill(value: string | undefined): { pattern: FillPattern; colour: string } | null {
  if (!value) return null;
  if (value.startsWith("pattern:")) {
    const [, pattern, colour] = value.split(":");
    if (pattern && colour) return { pattern: pattern as FillPattern, colour };
    return null;
  }
  return { pattern: "none", colour: value };
}

export function patternId(pattern: FillPattern, colour: string): string {
  return `pat-${pattern}-${colour.replace("#", "")}`;
}

export function patternDefsNeeded(fills: Record<string, string>): { pattern: FillPattern; colour: string }[] {
  const seen = new Map<string, { pattern: FillPattern; colour: string }>();
  for (const v of Object.values(fills)) {
    const p = parseFill(v);
    if (p && p.pattern !== "none") seen.set(patternId(p.pattern, p.colour), p);
  }
  return [...seen.values()];
}

function patternDefSvg(pattern: FillPattern, colour: string): string {
  const id = patternId(pattern, colour);
  if (pattern === "dots") {
    return `<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#ffffff"/><circle cx="4" cy="4" r="3" fill="${colour}"/><circle cx="12" cy="12" r="3" fill="${colour}"/></pattern>`;
  }
  if (pattern === "stars") {
    return `<pattern id="${id}" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#ffffff"/><path d="M11 3 L13.2 8.6 L19 9 L14.6 12.4 L16 18 L11 15 L6 18 L7.4 12.4 L3 9 L8.8 8.6 Z" fill="${colour}"/></pattern>`;
  }
  if (pattern === "sparkle") {
    return `<pattern id="${id}" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="${colour}"/><path d="M6 2 L7.2 5.8 L11 7 L7.2 8.2 L6 12 L4.8 8.2 L1 7 L4.8 5.8 Z" fill="#ffffff" opacity="0.9"/><path d="M18 13 L18.9 15.9 L22 16.8 L18.9 17.7 L18 20.6 L17.1 17.7 L14 16.8 L17.1 15.9 Z" fill="#fff8d6" opacity="0.95"/><circle cx="17" cy="5" r="1.6" fill="#ffffff" opacity="0.85"/><circle cx="5" cy="19" r="1.3" fill="#ffffff" opacity="0.8"/></pattern>`;
  }
  return `<pattern id="${id}" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#ffffff"/><path d="M10 1 L19 10 L10 19 L1 10 Z" fill="none" stroke="${colour}" stroke-width="2.4"/></pattern>`;
}

export function svgFillFor(value: string | undefined): string {
  const p = parseFill(value);
  if (!p) return "#ffffff";
  return p.pattern === "none" ? p.colour : `url(#${patternId(p.pattern, p.colour)})`;
}

// ── Logik isian (tulen, boleh diuji) ────────────────────────────────────────
export function applyFill(
  fills: Record<string, string>,
  regionId: string,
  value: string,
): Record<string, string> {
  if (fills[regionId] === value) return fills;
  return { ...fills, [regionId]: value };
}

export interface FillHistory {
  past: Record<string, string>[];
  present: Record<string, string>;
}

export function fillWithHistory(h: FillHistory, regionId: string, value: string): FillHistory {
  const next = applyFill(h.present, regionId, value);
  if (next === h.present) return h;
  return { past: [...h.past, h.present].slice(-30), present: next };
}

export function undoFill(h: FillHistory): FillHistory {
  const prev = h.past[h.past.length - 1];
  if (!prev) return h;
  return { past: h.past.slice(0, -1), present: prev };
}

export function resetFill(h: FillHistory): FillHistory {
  if (Object.keys(h.present).length === 0) return h;
  return { past: [...h.past, h.present].slice(-30), present: {} };
}

export function filledCount(fills: Record<string, string>): number {
  return Object.keys(fills).length;
}

// ── Warna Ajaib: cadangan warna harmoni setiap kawasan ─────────────────────
// Untuk kanak-kanak kecil: satu sentuhan mengisi seluruh gambar dengan
// warna yang serasi; selepas itu mana-mana kawasan boleh ditukar.
const SPARKLE_GOLD = fillValue("sparkle", "#d4af37");
const SPARKLE_SILVER = fillValue("sparkle", "#c0c0c0");

export const MAGIC_FILLS: Record<string, Record<string, string>> = {
  masjid: {
    langit: "#4dabf7", bulan: SPARKLE_GOLD, kubah: SPARKLE_GOLD, "kubah-atas": "#d4af37",
    drum: "#0e7a4f", "menara-kiri": "#fff3d6", "menara-kiri-atas": "#0e7a4f",
    "menara-kanan": "#fff3d6", "menara-kanan-atas": "#0e7a4f", badan: "#fff3d6",
    pintu: "#8d6e63", "tingkap-kiri": "#f2c94c", "tingkap-kanan": "#f2c94c", tanah: "#51cf66",
  },
  kaabah: {
    langit: "#1c3d8f", "bintang-1": SPARKLE_GOLD, "bintang-2": SPARKLE_GOLD, atas: "#495057",
    depan: "#212529", sisi: "#495057", "kiswah-depan": SPARKLE_GOLD, "kiswah-sisi": SPARKLE_GOLD,
    pintu: "#d4af37", tanah: "#f1c27d",
  },
  fanous: {
    latar: "#1c3d8f", cahaya: "#ffd60a", gelang: "#d4af37", penutup: "#d4af37",
    "kaca-atas": "#f76707", "kaca-kiri": "#e63946", "kaca-kanan": "#7048e8", api: "#ffd60a",
    dasar: "#d4af37", jumbai: "#e63946", "bintang-kiri": SPARKLE_GOLD, "bintang-kanan": SPARKLE_GOLD,
  },
  "bulan-bintang": {
    langit: "#1c3d8f", bulan: SPARKLE_GOLD, "bintang-besar": "#ffd60a", "bintang-1": "#fff3d6",
    "bintang-2": "#fff3d6", "bintang-3": "#fff3d6", "awan-1": "#ffffff", "awan-2": "#ffffff",
  },
  kurma: {
    langit: "#4dabf7", matahari: "#ffd60a", "pelepah-1": "#51cf66", "pelepah-2": "#0e7a4f",
    "pelepah-3": "#51cf66", "pelepah-4": "#0e7a4f", "pelepah-5": "#51cf66", "buah-kiri": "#f76707",
    "buah-kanan": "#e63946", "batang-1": "#8d6e63", "batang-2": "#d9a066", "batang-3": "#8d6e63",
    tanah: "#f1c27d",
  },
  sejadah: {
    latar: "#f1c27d", sejadah: "#0e7a4f", bingkai: "#d4af37", mihrab: "#1098ad",
    "mihrab-dalam": "#fff3d6", lampu: SPARKLE_GOLD, "motif-kiri": "#e63946", "motif-kanan": "#e63946",
    rumbai: "#d4af37",
  },
  ketupat: {
    latar: "#fff3d6", reben: "#e63946", atas: "#51cf66", kiri: "#0e7a4f", kanan: "#51cf66",
    tengah: "#ffd60a", bawah: "#0e7a4f", "ekor-kiri": "#51cf66", "ekor-kanan": "#51cf66",
    "bintang-1": SPARKLE_GOLD, "bintang-2": SPARKLE_GOLD,
  },
  "sampul-raya": {
    latar: "#b8e986", sampul: "#0e7a4f", penutup: "#0e7a4f", jalur: SPARKLE_GOLD,
    bulan: "#ffd60a", bintang: "#ffd60a", meterai: SPARKLE_GOLD, "duit-1": "#f2c94c", "duit-2": "#f2c94c",
  },
  "wau-bulan": {
    langit: "#4dabf7", "sayap-atas": "#e63946", badan: "#ffd60a", motif: "#7048e8",
    "motif-bintang": SPARKLE_GOLD, "ekor-1": "#e63946", "ekor-2": "#f76707", "ekor-3": "#ffd60a",
    awan: "#ffffff", bintang: "#ffd60a",
  },
  kompang: {
    latar: "#fff3d6", bingkai: "#8d6e63", kulit: "#f1c27d", "motif-tengah": "#e63946",
    "hiasan-atas": "#0e7a4f", "hiasan-bawah": "#d4af37", "hiasan-kiri": "#d4af37",
    "hiasan-kanan": "#0e7a4f", "bintang-1": SPARKLE_GOLD, "bintang-2": SPARKLE_GOLD,
  },
  bismillah: {
    latar: "#1c3d8f", "bingkai-luar": "#d4af37", "bingkai-dalam": "#0e7a4f", panel: "#fff3d6",
    "sudut-kiri-atas": SPARKLE_GOLD, "sudut-kanan-atas": SPARKLE_GOLD,
    "sudut-kiri-bawah": SPARKLE_GOLD, "sudut-kanan-bawah": SPARKLE_GOLD, kaligrafi: "#0e7a4f",
  },
  geometri: {
    latar: "#1c3d8f", "bintang-tengah": SPARKLE_GOLD, "bulatan-tengah": "#e63946",
    "kelopak-atas": "#1098ad", "kelopak-bawah": "#1098ad", "kelopak-kiri": "#7048e8",
    "kelopak-kanan": "#7048e8", "sudut-1": "#ffd60a", "sudut-2": "#ffd60a",
    "sudut-3": "#ffd60a", "sudut-4": "#ffd60a",
  },
};

export function magicFillFor(pageId: string): Record<string, string> {
  const page = colourPageById(pageId);
  if (!page) return {};
  const curated = MAGIC_FILLS[pageId] ?? {};
  const out: Record<string, string> = {};
  for (const region of page.regions) {
    out[region.id] = curated[region.id] ?? "#ffd60a";
  }
  return out;
}

export function isPageComplete(pageId: string, fills: Record<string, string>): boolean {
  const page = colourPageById(pageId);
  if (!page) return false;
  return page.regions.every((r) => fills[r.id] !== undefined);
}

// ── Siri SVG untuk eksport PNG / cetak ──────────────────────────────────────
export function serializePageSvg(page: ColourPage, fills: Record<string, string>, width = 1200): string {
  const height = Math.round((width * PAGE_H) / PAGE_W);
  const defs = patternDefsNeeded(fills).map((p) => patternDefSvg(p.pattern, p.colour)).join("");
  const body = page.regions
    .map((r) => {
      const fill = svgFillFor(fills[r.id]);
      if (r.text) {
        return `<text x="${r.text.x}" y="${r.text.y}" font-size="${r.text.size}" text-anchor="middle" fill="${fill}" stroke="#14342a" stroke-width="1.2" font-family="'Scheherazade New','Noto Naskh Arabic',serif">${r.text.content}</text>`;
      }
      return `<path d="${r.d}" fill="${fill}" stroke="#14342a" stroke-width="2.4" stroke-linejoin="round" fill-rule="evenodd"/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${PAGE_W} ${PAGE_H}"><defs>${defs}</defs><rect width="${PAGE_W}" height="${PAGE_H}" fill="#ffffff"/>${body}</svg>`;
}

// ── Cap lukisan bebas ───────────────────────────────────────────────────────
export type StampKind = "star" | "moon" | "dome" | "heart" | "flower";

export const STAMPS: StampKind[] = ["star", "moon", "dome", "heart", "flower"];

// Titik poligon cap (koordinat relatif -1..1) untuk bintang, hati dan bunga.
export function stampPoints(kind: StampKind): [number, number][] {
  if (kind === "star") {
    const pts: [number, number][] = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 1 : 0.45;
      const a = ((-90 + i * 36) * Math.PI) / 180;
      pts.push([r * Math.cos(a), r * Math.sin(a)]);
    }
    return pts;
  }
  if (kind === "heart") {
    return [
      [0, 0.85], [-0.95, 0.1], [-0.7, -0.55], [-0.3, -0.85], [0, -0.45],
      [0.3, -0.85], [0.7, -0.55], [0.95, 0.1],
    ];
  }
  if (kind === "flower") {
    const pts: [number, number][] = [];
    for (let i = 0; i < 12; i++) {
      const r = i % 2 === 0 ? 1 : 0.55;
      const a = ((i * 30) * Math.PI) / 180;
      pts.push([r * Math.cos(a), r * Math.sin(a)]);
    }
    return pts;
  }
  return [];
}

export function pageTitle(page: ColourPage, lang: Lang): string {
  return tri(page.title, lang);
}
