// Data mod "Tiru Tulisan Jawi" — sambung titik-titik dan ikut garisan.
// Item tersusun ikut urutan buka: huruf Jawi (set carta huruf permainan),
// perkataan mudah Tahun 1–2, kemudian perkataan akhlak.

import { HURUF } from "./game-data";
import { AKHLAK_TRAITS } from "./akhlak-data";

export type TiruGroup = "huruf" | "perkataan" | "akhlak";

export interface TiruItem {
  id: string;
  group: TiruGroup;
  glyph: string; // teks Jawi yang ditiru
  label: string; // nama Rumi
  traitId?: string; // untuk perkataan akhlak — kaitan Koleksi Akhlak
}

const SIMPLE_WORDS: { glyph: string; label: string }[] = [
  { glyph: "باڤ", label: "Bapa" },
  { glyph: "مات", label: "Mata" },
  { glyph: "بوکو", label: "Buku" },
  { glyph: "سوسو", label: "Susu" },
  { glyph: "ايم", label: "Ayam" },
  { glyph: "کاکي", label: "Kaki" },
  { glyph: "بولا", label: "Bola" },
  { glyph: "ماکن", label: "Makan" },
  { glyph: "مينوم", label: "Minum" },
  { glyph: "روماه", label: "Rumah" },
  { glyph: "سکوله", label: "Sekolah" },
  { glyph: "مسجد", label: "Masjid" },
];

export const TIRU_ITEMS: TiruItem[] = [
  ...HURUF.map((h, i) => ({
    id: `huruf-${i}`,
    group: "huruf" as const,
    glyph: h.jawi,
    label: `Huruf ${h.nama}`,
  })),
  ...SIMPLE_WORDS.map((w, i) => ({
    id: `perkataan-${i}`,
    group: "perkataan" as const,
    glyph: w.glyph,
    label: w.label,
  })),
  ...AKHLAK_TRAITS.map((t) => ({
    id: `akhlak-${t.id}`,
    group: "akhlak" as const,
    glyph: t.jawi,
    label: t.name,
    traitId: t.id,
  })),
];

export const TIRU_GROUPS: { id: TiruGroup; label: string; labelEn: string; labelJw: string }[] = [
  { id: "huruf", label: "Huruf Jawi", labelEn: "Jawi Letters", labelJw: "حروف جاوي" },
  { id: "perkataan", label: "Perkataan Mudah", labelEn: "Easy Words", labelJw: "ڤرکاتاان موده" },
  { id: "akhlak", label: "Perkataan Akhlak", labelEn: "Akhlak Words", labelJw: "ڤرکاتاان اخلاق" },
];
