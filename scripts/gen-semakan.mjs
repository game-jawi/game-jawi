// Jana senarai semakan penasihat untuk Bank 2 (dalaman — docs/semakan-bank2.md).
// Setiap soalan baharu ditanda "belum disemak penasihat" sehingga ustaz/ustazah
// penasihat menandakan semakan selesai. Fail ini TIDAK dipapar kepada murid.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { UPKK_QUESTIONS, UPKK_SUBJECTS } = await import(join(root, "src/upkk-data.ts"));

const bank2 = UPKK_QUESTIONS.filter((q) => /-x\d+$/.test(q.id));
const today = new Date().toISOString().slice(0, 10);
let md = `# Senarai Semakan Penasihat — Bank Soalan 2 (v1.5.0)

Dijana ${today}. ${bank2.length} soalan baharu (40 setiap subjek × 9 subjek).
Status semua soalan di bawah: **belum disemak penasihat** sehingga ditanda [x]
oleh ustaz/ustazah penasihat. Soalan yang ditanda perlu dibetulkan mesti
dibawa keluar atau dibetulkan sebelum musim peperiksaan.

Cara semak: baca soalan + jawapan + penerangan. Tandakan [x] jika tepat.
Jika ada kesilapan fakta/ejaan Jawi/dalil, tulis nota pada baris soalan itu.

`;
for (const s of UPKK_SUBJECTS) {
  const qs = bank2.filter((q) => q.subject === s.id);
  md += `## ${s.label} (${qs.length} soalan)\n\n`;
  for (const q of qs) {
    const ans = q.kind === "order" ? (q.items ?? []).join(" → ") : (q.options ?? [])[q.answer ?? 0] ?? "";
    md += `- [ ] **${q.id}** [${q.topic}/${q.kind}] ${q.prompt}\n  - Jawapan: ${ans}\n  - Penerangan: ${q.explain}\n`;
  }
  md += "\n";
}
writeFileSync(join(root, "docs/semakan-bank2.md"), md);
console.log("wrote docs/semakan-bank2.md with", bank2.length, "questions");
