// Data modul Tajwid — Game Jawi v1.2.0.
// Contoh ayat hanya daripada surah lazim modul Hafazan. Perkataan contoh
// ditulis dengan tanda kurung siku [ ] pada bahagian hukum yang diuji.

export interface MakhrajGroup {
  id: string;
  name: string;
  nameEn: string;
  place: string;
  letters: string[];
  note: string;
}

export const MAKHRAJ: MakhrajGroup[] = [
  { id: "jauf", name: "Al-Jauf (Rongga Mulut)", nameEn: "Al-Jauf (oral cavity)", place: "Rongga mulut dan tekak", letters: ["ا", "و", "ي"], note: "Huruf mad: alif, wau dan ya yang memanjangkan bunyi." },
  { id: "halq", name: "Al-Halq (Tekak)", nameEn: "Al-Halq (throat)", place: "Tekak — pangkal, tengah dan hujung tekak", letters: ["ء", "ه", "ع", "ح", "غ", "خ"], note: "Enam huruf tekak: hamzah, ha, 'ain, ha (ح), ghain dan kha." },
  { id: "lisan", name: "Al-Lisan (Lidah)", nameEn: "Al-Lisan (tongue)", place: "Lidah — pangkal, tengah, tepi dan hujung lidah", letters: ["ق", "ك", "ج", "ش", "ي", "ض", "ل", "ن", "ر", "ط", "د", "ت", "ص", "ز", "س", "ظ", "ذ", "ث"], note: "Kebanyakan huruf Arab keluar dari lidah dengan pelbagai tempat." },
  { id: "syafatain", name: "Asy-Syafatain (Dua Bibir)", nameEn: "Asy-Syafatain (two lips)", place: "Dua bibir", letters: ["ب", "م", "و", "ف"], note: "Ba, mim dan wau dari dua bibir; fa dari bibir bawah dan gigi atas." },
  { id: "khaisyum", name: "Al-Khaisyum (Rongga Hidung)", nameEn: "Al-Khaisyum (nasal cavity)", place: "Rongga hidung", letters: ["ن", "م"], note: "Bunyi dengung (ghunnah) nun dan mim keluar dari rongga hidung." },
];

export interface TajwidRule {
  id: string;
  name: string;
  when: string;
  letters: string;
  how: string;
  example: string;
  exampleFrom: string;
}

export const NUN_RULES: TajwidRule[] = [
  { id: "izhar", name: "Izhar Halqi", when: "Nun sakinah atau tanwin bertemu huruf tekak", letters: "ء ه ع ح غ خ", how: "Nun dibaca jelas tanpa dengung.", example: "مِنْ [هُمْ]", exampleFrom: "Surah Al-Fil, ayat 4 (min sijjil — contoh nun bertemu huruf tekak pada 'min hum' dalam bacaan lain; contoh utama: مِنْ حِجَارَةٍ)" },
  { id: "idgham", name: "Idgham", when: "Nun sakinah atau tanwin bertemu huruf ي ر م ل و ن", letters: "ي ر م ل و ن (يرملون)", how: "Nun dimasukkan ke dalam huruf selepasnya. Ada dengung bagi ي ن م و, tiada dengung bagi ل ر.", example: "مِنْ [رَبِّهِمْ]", exampleFrom: "Surah Al-Fil, ayat 4 (min rabbihim)" },
  { id: "iqlab", name: "Iqlab", when: "Nun sakinah atau tanwin bertemu huruf ba", letters: "ب", how: "Nun ditukar menjadi bunyi mim dengan dengung.", example: "سَمِيعٌ [بَصِيرٌ] — contoh umum", exampleFrom: "Nun/tanwin bertemu ba ditukar kepada mim" },
  { id: "ikhfa", name: "Ikhfa Hakiki", when: "Nun sakinah atau tanwin bertemu 15 huruf ikhfa", letters: "ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك", how: "Nun dibaca samar-samar dengan dengung, lidah tidak menyentuh tempat nun.", example: "مِنْ [قَبْلِ]", exampleFrom: "Contoh nun bertemu qaf" },
];

export const MAD_RULES: TajwidRule[] = [
  { id: "mad-asli", name: "Mad Asli (Tabi'i)", when: "Huruf mad (ا و ي) tanpa hamzah atau sukun selepasnya", letters: "ا و ي", how: "Dibaca panjang 2 harakat.", example: "قُلْ هُوَ اللَّهُ [أَحَدٌ]", exampleFrom: "Surah Al-Ikhlas, ayat 1" },
  { id: "mad-wajib", name: "Mad Wajib Muttasil", when: "Huruf mad bertemu hamzah dalam satu perkataan", letters: "Mad + hamzah (satu kalimah)", how: "Dibaca panjang 4 atau 5 harakat.", example: "جَآءَ", exampleFrom: "Surah An-Nasr, ayat 1 (jaa-a)" },
  { id: "mad-jaiz", name: "Mad Jaiz Munfasil", when: "Huruf mad di hujung perkataan bertemu hamzah pada perkataan berikutnya", letters: "Mad + hamzah (dua kalimah)", how: "Dibaca panjang 4 atau 5 harakat.", example: "إِنَّآ أَعْطَيْنَاكَ", exampleFrom: "Surah Al-Kawthar, ayat 1 (innaa a'tainaka)" },
  { id: "mad-lazim", name: "Mad Lazim", when: "Huruf mad bertemu huruf bersukun asli selepasnya", letters: "Mad + sukun", how: "Dibaca panjang 6 harakat.", example: "الضَّآلِّينَ", exampleFrom: "Surah Al-Fatihah, ayat 7" },
];

export const QALQALAH = {
  letters: "ق ط ب ج د (قطب جد)",
  how: "Huruf qalqalah dibaca dengan bunyi melantun (bergetar) apabila bersukun, sama ada sukun asli atau kerana waqaf.",
  examples: [
    { word: "أَحَدْ", from: "Surah Al-Ikhlas, ayat 1 (waqaf pada dal)" },
    { word: "الْفَلَقْ", from: "Surah Al-Falaq, ayat 1 (waqaf pada qaf)" },
    { word: "لَمْ يَلِدْ", from: "Surah Al-Ikhlas, ayat 3 (dal bersukun)" },
  ],
};

export const WAQAF_SIGNS: { sign: string; name: string; meaning: string }[] = [
  { sign: "م", name: "Waqaf Lazim", meaning: "Mesti berhenti." },
  { sign: "لا", name: "Waqaf Mamnu'", meaning: "Tidak boleh berhenti." },
  { sign: "ج", name: "Waqaf Jaiz", meaning: "Boleh berhenti, boleh sambung." },
  { sign: "صلى", name: "Al-Waslu Aula", meaning: "Sambung lebih baik daripada berhenti." },
  { sign: "قلى", name: "Al-Waqfu Aula", meaning: "Berhenti lebih baik daripada sambung." },
  { sign: "∴ ∴", name: "Mu'anaqah", meaning: "Berhenti pada salah satu tanda sahaja." },
];

export interface TajwidQuestion {
  id: string;
  topic: "makhraj" | "nun-sakinah" | "mad" | "qalqalah-waqaf";
  kind: "identify" | "match" | "reading";
  prompt: string;
  options: string[];
  answer: number;
  explain: string;
}

export const TAJWID_QUESTIONS: TajwidQuestion[] = [
  { id: "tj1", topic: "makhraj", kind: "match", prompt: "Huruf ح keluar dari makhraj mana?", options: ["Dua bibir", "Tekak (al-halq)", "Rongga hidung", "Hujung lidah sahaja"], answer: 1, explain: "Huruf ح ialah salah satu huruf tekak (al-halq), bersama ء ه ع غ خ." },
  { id: "tj2", topic: "makhraj", kind: "match", prompt: "Huruf ب dan م keluar dari makhraj mana?", options: ["Tekak", "Rongga mulut", "Dua bibir (asy-syafatain)", "Pangkal lidah"], answer: 2, explain: "Ba dan mim keluar dari dua bibir (asy-syafatain)." },
  { id: "tj3", topic: "makhraj", kind: "match", prompt: "Bunyi dengung (ghunnah) nun dan mim keluar dari mana?", options: ["Rongga hidung (al-khaisyum)", "Tekak", "Dua bibir", "Rongga mulut"], answer: 0, explain: "Ghunnah keluar dari rongga hidung yang dipanggil al-khaisyum." },
  { id: "tj4", topic: "makhraj", kind: "match", prompt: "Huruf mad ا و ي keluar dari makhraj mana?", options: ["Tekak", "Lidah", "Rongga mulut (al-jauf)", "Dua bibir"], answer: 2, explain: "Huruf mad keluar dari rongga mulut (al-jauf) dan memanjangkan bunyi." },
  { id: "tj5", topic: "makhraj", kind: "match", prompt: "Yang manakah huruf tekak (al-halq)?", options: ["ب", "ق", "ع", "س"], answer: 2, explain: "Huruf tekak ialah ء ه ع ح غ خ. 'Ain (ع) termasuk dalam kumpulan ini." },
  { id: "tj6", topic: "nun-sakinah", kind: "identify", prompt: "Dalam ayat 'تَرْمِيهِمْ بِحِجَارَةٍ مِنْ سِجِّيلٍ' (Al-Fil:4), nun pada 'مِنْ سِجِّيلٍ' bertemu huruf sin. Apakah hukumnya?", options: ["Izhar", "Idgham", "Ikhfa", "Iqlab"], answer: 2, explain: "Nun sakinah bertemu sin ialah ikhfa hakiki — dibaca samar dengan dengung." },
  { id: "tj7", topic: "nun-sakinah", kind: "identify", prompt: "Dalam 'مِنْ رَبِّهِمْ' nun bertemu huruf ra. Apakah hukumnya?", options: ["Idgham tanpa dengung", "Izhar", "Iqlab", "Ikhfa"], answer: 0, explain: "Nun bertemu ra ialah idgham tanpa dengung (idgham bilaghunnah)." },
  { id: "tj8", topic: "nun-sakinah", kind: "identify", prompt: "Dalam 'مِنْ حِجَارَةٍ' nun bertemu huruf ha (ح). Apakah hukumnya?", options: ["Ikhfa", "Izhar halqi", "Idgham", "Iqlab"], answer: 1, explain: "Nun bertemu huruf tekak seperti ح ialah izhar — nun dibaca jelas tanpa dengung." },
  { id: "tj9", topic: "nun-sakinah", kind: "identify", prompt: "Nun sakinah bertemu huruf ba. Apakah hukumnya?", options: ["Izhar", "Ikhfa", "Iqlab", "Idgham"], answer: 2, explain: "Nun bertemu ba ialah iqlab — nun ditukar menjadi bunyi mim dengan dengung." },
  { id: "tj10", topic: "nun-sakinah", kind: "identify", prompt: "Dalam 'أَنْعَمْتَ' (Al-Fatihah:7) nun sakinah bertemu 'ain. Apakah hukumnya?", options: ["Idgham", "Izhar halqi", "Iqlab", "Ikhfa"], answer: 1, explain: "'Ain ialah huruf tekak, jadi nun dibaca jelas (izhar halqi)." },
  { id: "tj11", topic: "nun-sakinah", kind: "identify", prompt: "Dalam 'مِنْ شَرِّ' (Al-Falaq:2) nun bertemu syin. Apakah hukumnya?", options: ["Izhar", "Idgham", "Iqlab", "Ikhfa"], answer: 3, explain: "Syin ialah huruf ikhfa, jadi nun dibaca samar dengan dengung." },
  { id: "tj12", topic: "mad", kind: "identify", prompt: "Dalam 'جَآءَ نَصْرُ اللَّهِ' (An-Nasr:1), mad pada 'جَآءَ' bertemu hamzah dalam satu perkataan. Apakah hukumnya?", options: ["Mad asli", "Mad wajib muttasil", "Mad jaiz munfasil", "Mad lazim"], answer: 1, explain: "Mad bertemu hamzah dalam satu perkataan ialah mad wajib muttasil, dibaca 4–5 harakat." },
  { id: "tj13", topic: "mad", kind: "identify", prompt: "Dalam 'إِنَّآ أَعْطَيْنَاكَ' (Al-Kawthar:1), mad di hujung 'إِنَّآ' bertemu hamzah pada perkataan berikutnya. Apakah hukumnya?", options: ["Mad wajib muttasil", "Mad asli", "Mad jaiz munfasil", "Mad lazim"], answer: 2, explain: "Mad bertemu hamzah pada perkataan berikutnya ialah mad jaiz munfasil, dibaca 4–5 harakat." },
  { id: "tj14", topic: "mad", kind: "identify", prompt: "Dalam 'الضَّآلِّينَ' (Al-Fatihah:7), mad bertemu huruf bersukun selepasnya. Apakah hukumnya?", options: ["Mad lazim", "Mad asli", "Mad jaiz", "Mad wajib"], answer: 0, explain: "Mad bertemu sukun asli ialah mad lazim, dibaca 6 harakat." },
  { id: "tj15", topic: "mad", kind: "reading", prompt: "Berapa harakat mad asli (tabi'i) dibaca?", options: ["1 harakat", "2 harakat", "4 harakat", "6 harakat"], answer: 1, explain: "Mad asli dibaca panjang 2 harakat." },
  { id: "tj16", topic: "mad", kind: "reading", prompt: "Dalam 'قُلْ هُوَ اللَّهُ أَحَدٌ' (Al-Ikhlas:1), bunyi panjang pada 'اللَّهُ' ialah mad apa?", options: ["Mad asli", "Mad wajib", "Mad lazim", "Mad jaiz"], answer: 0, explain: "Mad pada lafaz Allah di sini ialah mad asli, dibaca 2 harakat." },
  { id: "tj17", topic: "qalqalah-waqaf", kind: "identify", prompt: "Yang manakah huruf qalqalah?", options: ["س", "ق", "ن", "ع"], answer: 1, explain: "Huruf qalqalah ialah ق ط ب ج د (قطب جد)." },
  { id: "tj18", topic: "qalqalah-waqaf", kind: "identify", prompt: "Apabila berhenti (waqaf) pada 'أَحَدْ' (Al-Ikhlas:1), huruf dal dibaca bagaimana?", options: ["Panjang 2 harakat", "Dengan lantunan qalqalah", "Dengan dengung", "Senyap"], answer: 1, explain: "Dal ialah huruf qalqalah. Apabila bersukun kerana waqaf, ia dibaca dengan lantunan." },
  { id: "tj19", topic: "qalqalah-waqaf", kind: "identify", prompt: "Tanda waqaf 'م' bermaksud apa?", options: ["Tidak boleh berhenti", "Boleh berhenti atau sambung", "Mesti berhenti", "Sambung lebih baik"], answer: 2, explain: "Tanda م ialah waqaf lazim — mesti berhenti." },
  { id: "tj20", topic: "qalqalah-waqaf", kind: "identify", prompt: "Tanda waqaf 'لا' bermaksud apa?", options: ["Mesti berhenti", "Tidak boleh berhenti", "Berhenti lebih baik", "Boleh berhenti"], answer: 1, explain: "Tanda لا ialah waqaf mamnu' — tidak boleh berhenti di situ." },
  { id: "tj21", topic: "qalqalah-waqaf", kind: "reading", prompt: "Dalam 'الْفَلَقْ' (Al-Falaq:1) apabila waqaf, huruf qaf dibaca dengan apa?", options: ["Dengung", "Lantunan qalqalah", "Mad 6 harakat", "Izhar"], answer: 1, explain: "Qaf ialah huruf qalqalah; apabila bersukun kerana waqaf ia dilantunkan." },
  { id: "tj22", topic: "nun-sakinah", kind: "reading", prompt: "Bagaimanakah ikhfa dibaca?", options: ["Nun dibaca jelas", "Nun dibaca samar dengan dengung", "Nun ditukar menjadi mim", "Nun dimasukkan penuh"], answer: 1, explain: "Ikhfa dibaca samar-samar dengan dengung, lidah tidak menyentuh tempat nun." },
];
