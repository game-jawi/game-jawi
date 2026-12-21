// Nota Pantas UPKK — kandungan dikongsi antara modul dalam game dan
// halaman SEO statik landing/nota-*.html (dijana oleh scripts/gen-nota.mjs).
import raw from "./nota-content.json";
import type { UpkkSubjectId } from "./upkk-data";

export interface NotaSection { h: string; points: string[] }
export interface NotaSubject {
  slug: string;
  code: string;
  label: string;
  labelEn: string;
  intro: string;
  introEn: string;
  sections: NotaSection[];
  table?: { head: string[]; rows: string[][] };
  en: NotaSection[];
}

export const NOTA = raw as unknown as Record<UpkkSubjectId, NotaSubject>;

export function notaFor(subject: UpkkSubjectId): NotaSubject {
  return NOTA[subject];
}
