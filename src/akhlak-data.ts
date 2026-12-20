// Kandungan mod Akhlak Terpuji — disusun mengikut rangka akhlak mahmudah
// sukatan KAFA/UPKK: akhlak terhadap Allah, Rasulullah, ibu bapa, diri
// sendiri, orang lain, serta alam sekitar & haiwan.
//
// Dalil ditulis sebagai parafrasa makna (bukan petikan teks) dan hanya
// dinisbahkan kepada sumber apabila sumbernya yakin (ayat al-Quran dengan
// nama surah/ayat, atau hadis dengan perawi). Tiada teks hadis direka.

export type AkhlakCategoryId = "allah" | "rasul" | "ibubapa" | "diri" | "orang" | "alam";
export type AkhlakLevel = "mudah" | "cabaran";
export type AkhlakBand = "mudah" | "cabaran" | "campuran";
export type AkhlakKind = "scenario" | "baca" | "padan" | "ejaan";

export interface AkhlakCategory {
  id: AkhlakCategoryId;
  label: string;
  labelEn: string;
  labelJw: string;
  color: string;
}

export const AKHLAK_CATEGORIES: AkhlakCategory[] = [
  { id: "allah", label: "Akhlak terhadap Allah", labelEn: "Character towards Allah", labelJw: "اخلاق ترهادڤ الله", color: "#0e7a4f" },
  { id: "rasul", label: "Akhlak terhadap Rasulullah", labelEn: "Character towards the Prophet", labelJw: "اخلاق ترهادڤ رسول الله", color: "#1971c2" },
  { id: "ibubapa", label: "Akhlak terhadap Ibu Bapa", labelEn: "Character towards Parents", labelJw: "اخلاق ترهادڤ ايبو باڤ", color: "#e0657a" },
  { id: "diri", label: "Akhlak terhadap Diri Sendiri", labelEn: "Character towards Oneself", labelJw: "اخلاق ترهادڤ ديري سنديري", color: "#f08c00" },
  { id: "orang", label: "Akhlak terhadap Orang Lain", labelEn: "Character towards Others", labelJw: "اخلاق ترهادڤ اورڠ لاين", color: "#5f3dc4" },
  { id: "alam", label: "Akhlak terhadap Alam & Haiwan", labelEn: "Character towards Nature & Animals", labelJw: "اخلاق ترهادڤ عالم & حيوان", color: "#2b8a3e" },
];

export interface AkhlakTrait {
  id: string;
  category: AkhlakCategoryId;
  name: string; // Rumi
  jawi: string; // ejaan Jawi yang betul
  wrongJawi: [string, string]; // ejaan salah yang munasabah untuk soalan ejaan
  meaning: string; // maksud satu baris (BM)
  dalil: string; // parafrasa makna dalil + sumber
}

export const AKHLAK_TRAITS: AkhlakTrait[] = [
  // ── Terhadap Allah ──
  { id: "syukur", category: "allah", name: "Syukur", jawi: "شكور", wrongJawi: ["سكور", "شوكور"], meaning: "Berterima kasih kepada Allah atas segala nikmat-Nya.", dalil: "Allah berjanji menambah nikmat bagi orang yang bersyukur. (Surah Ibrahim, ayat 7)" },
  { id: "sabar", category: "allah", name: "Sabar", jawi: "صبر", wrongJawi: ["سبر", "صابر"], meaning: "Tenang dan tidak mudah marah atau putus asa apabila susah.", dalil: "Allah menyuruh kita meminta pertolongan dengan sabar dan solat, dan Allah bersama orang yang sabar. (Surah Al-Baqarah, ayat 153)" },
  { id: "tawakal", category: "allah", name: "Tawakal", jawi: "توکل", wrongJawi: ["توكال", "طوكل"], meaning: "Berusaha bersungguh-sungguh, berdoa, kemudian berserah kepada Allah.", dalil: "Sesiapa yang bertawakal kepada Allah, Allah akan mencukupkan keperluannya. (Surah At-Talaq, ayat 3)" },
  { id: "ikhlas", category: "allah", name: "Ikhlas", jawi: "اخلاص", wrongJawi: ["اخلاس", "اکلاص"], meaning: "Berbuat baik kerana Allah, bukan kerana mahu dipuji orang.", dalil: "Kita disuruh beribadah kepada Allah dengan ikhlas. (Surah Al-Bayyinah, ayat 5)" },
  { id: "taubat", category: "allah", name: "Taubat", jawi: "توبة", wrongJawi: ["توبه", "توبت"], meaning: "Menyesali dosa, meminta ampun kepada Allah dan berjanji tidak mengulanginya.", dalil: "Allah mengampuni semua dosa bagi orang yang bertaubat dengan sungguh-sungguh. (Surah Az-Zumar, ayat 53)" },
  { id: "redha", category: "allah", name: "Redha", jawi: "رضا", wrongJawi: ["ردا", "رضه"], meaning: "Menerima ketentuan Allah dengan hati yang tenang selepas berusaha.", dalil: "Allah reda kepada orang beriman yang beramal soleh, dan mereka reda kepada Allah. (Surah Al-Bayyinah, ayat 8)" },
  { id: "khaufraja", category: "allah", name: "Takut & Harap", jawi: "تاکوت دان هارڤ", wrongJawi: ["تاکوت دان هارف", "تاكوت دان هارڤ"], meaning: "Takut berbuat dosa dan berharap rahmat serta pahala Allah.", dalil: "Orang beriman berdoa kepada Allah dengan perasaan takut dan penuh harap. (Surah As-Sajdah, ayat 16)" },
  // ── Terhadap Rasulullah ──
  { id: "sunnah", category: "rasul", name: "Ikut Sunnah", jawi: "ايکوت سنة", wrongJawi: ["ايکوت سنه", "ايكوت سنة"], meaning: "Mengikut cara dan ajaran Nabi Muhammad SAW dalam kehidupan.", dalil: "Sesiapa yang mengikut Nabi SAW akan dikasihi Allah. (Surah Ali Imran, ayat 31)" },
  { id: "selawat", category: "rasul", name: "Selawat", jawi: "صلوات", wrongJawi: ["سلوات", "صلواة"], meaning: "Mengucapkan selawat ke atas Nabi SAW dengan penuh kasih.", dalil: "Allah dan para malaikat berselawat ke atas Nabi, dan orang beriman disuruh berselawat ke atas Baginda. (Surah Al-Ahzab, ayat 56)" },
  { id: "cintanabi", category: "rasul", name: "Cinta Nabi", jawi: "چينتا نبي", wrongJawi: ["چنتا نبي", "جينتا نبي"], meaning: "Mencintai Nabi SAW dan menjaga adab apabila menyebut Baginda.", dalil: "Iman seseorang belum sempurna sehingga Nabi SAW lebih dicintainya daripada sesiapa pun. (Riwayat Bukhari & Muslim)" },
  // ── Terhadap ibu bapa ──
  { id: "taat", category: "ibubapa", name: "Taat Ibu Bapa", jawi: "طاعة", wrongJawi: ["طاعه", "تاعة"], meaning: "Mendengar dan mengikut suruhan ibu bapa dengan baik.", dalil: "Allah menyuruh kita berbuat baik kepada ibu bapa dan bercakap dengan mereka dengan perkataan yang mulia. (Surah Al-Isra, ayat 23)" },
  { id: "tolongibubapa", category: "ibubapa", name: "Tolong Ibu Bapa", jawi: "تولوڠ ايبو باڤ", wrongJawi: ["تولوڠ ايبو بابا", "تولون ايبو باڤ"], meaning: "Membantu ibu bapa di rumah dengan gembira dan ringan tangan.", dalil: "Allah menyuruh kita berbuat baik kepada ibu bapa. (Surah Luqman, ayat 14)" },
  { id: "cakaplembut", category: "ibubapa", name: "Cakap Lembut", jawi: "چاکڤ لمبوت", wrongJawi: ["چاکڤ لمبو", "چاكڤ لمبوت"], meaning: "Bercakap dengan ibu bapa dan orang tua dengan suara yang sopan.", dalil: "Allah melarang kita berkata kasar kepada ibu bapa dan menyuruh bercakap dengan perkataan yang mulia. (Surah Al-Isra, ayat 23)" },
  { id: "doaibubapa", category: "ibubapa", name: "Doa Ibu Bapa", jawi: "دعا ايبو باڤ", wrongJawi: ["دعا ايبو بابا", "دعا ايبو باڤا"], meaning: "Mendoakan ibu bapa supaya Allah merahmati mereka.", dalil: "Kita diajar mendoakan ibu bapa agar Allah merahmati mereka sebagaimana mereka membesarkan kita. (Surah Al-Isra, ayat 24)" },
  // ── Terhadap diri sendiri ──
  { id: "jujur", category: "diri", name: "Jujur", jawi: "جوجور", wrongJawi: ["ججور", "جوجورا"], meaning: "Bercakap benar dan tidak menipu dalam apa jua keadaan.", dalil: "Kebenaran membawa kepada kebaikan, dan kebaikan membawa ke syurga. (Riwayat Bukhari & Muslim)" },
  { id: "amanah", category: "diri", name: "Amanah", jawi: "امانه", wrongJawi: ["امناه", "اماناه"], meaning: "Menjaga barang dan tanggungjawab yang dipercayakan kepada kita.", dalil: "Allah menyuruh kita menyampaikan amanah kepada yang berhak menerimanya. (Surah An-Nisa, ayat 58)" },
  { id: "disiplin", category: "diri", name: "Disiplin", jawi: "ديسيڤلين", wrongJawi: ["دسيڤلين", "ديسيپلين"], meaning: "Mengurus masa dan mematuhi peraturan dengan teratur.", dalil: "Nabi SAW mengingatkan bahawa kesihatan dan masa lapang ialah nikmat yang sering dilupakan manusia. (Riwayat Bukhari)" },
  { id: "bersih", category: "diri", name: "Bersih", jawi: "برسيه", wrongJawi: ["برسيح", "برسي"], meaning: "Menjaga kebersihan diri, pakaian dan tempat tinggal.", dalil: "Kebersihan ialah sebahagian daripada iman. (Riwayat Muslim)" },
  { id: "rajin", category: "diri", name: "Rajin", jawi: "راجين", wrongJawi: ["راجن", "راجينن"], meaning: "Bersungguh-sungguh belajar dan bekerja tanpa malas.", dalil: "Apabila selesai satu pekerjaan, kerjakanlah pekerjaan yang lain dengan bersungguh-sungguh. (Surah Al-Insyirah, ayat 7–8)" },
  { id: "beranibenar", category: "diri", name: "Berani Benar", jawi: "براني بنر", wrongJawi: ["براني بنار", "براني بنرن"], meaning: "Berani menyatakan kebenaran dan membela yang teraniaya.", dalil: "Allah menyuruh kita berdiri tegak menegakkan keadilan dan kebenaran. (Surah An-Nisa, ayat 135)" },
  { id: "kawalmarah", category: "diri", name: "Kawal Marah", jawi: "کاول ماره", wrongJawi: ["كاول ماره", "کاول مارح"], meaning: "Menahan marah dan bercakap dengan tenang apabila geram.", dalil: "Nabi SAW berpesan supaya kita tidak marah. (Riwayat Bukhari)" },
  { id: "malu", category: "diri", name: "Malu", jawi: "مالو", wrongJawi: ["مالوو", "ملو"], meaning: "Malu berbuat dosa dan menjaga adab pergaulan.", dalil: "Malu ialah sebahagian daripada iman. (Riwayat Bukhari & Muslim)" },
  // ── Terhadap orang lain ──
  { id: "tolongmenolong", category: "orang", name: "Tolong-Menolong", jawi: "تولوڠ منولوڠ", wrongJawi: ["تولوڠ منولون", "تولون منولوڠ"], meaning: "Membantu orang lain yang memerlukan pertolongan.", dalil: "Allah menyuruh kita tolong-menolong dalam kebaikan dan takwa. (Surah Al-Ma'idah, ayat 2)" },
  { id: "pemurah", category: "orang", name: "Pemurah", jawi: "ڤموره", wrongJawi: ["ڤمورح", "ڤمورا"], meaning: "Suka memberi dan berkongsi rezeki dengan orang lain.", dalil: "Sedekah yang ikhlas akan dilipatgandakan pahalanya oleh Allah. (Surah Al-Baqarah, ayat 261)" },
  { id: "pemaaf", category: "orang", name: "Pemaaf", jawi: "ڤماءف", wrongJawi: ["ڤماف", "ڤمعاف"], meaning: "Memaafkan kesalahan orang lain dan tidak berdendam.", dalil: "Allah memuji orang yang menahan marah dan memaafkan manusia. (Surah Ali Imran, ayat 134)" },
  { id: "adil", category: "orang", name: "Adil", jawi: "عادل", wrongJawi: ["عاديل", "ادل"], meaning: "Memberi hak kepada yang berhak dan tidak berat sebelah.", dalil: "Allah menyuruh kita berlaku adil walaupun terhadap orang yang kita tidak sukai. (Surah Al-Ma'idah, ayat 8)" },
  { id: "hormat", category: "orang", name: "Hormat", jawi: "حورمت", wrongJawi: ["حورمة", "هورمت"], meaning: "Menghormati guru, ibu bapa dan orang yang lebih tua.", dalil: "Nabi SAW mengajar kita menghormati orang yang lebih tua dan menyayangi yang lebih muda. (Riwayat Tirmizi)" },
  { id: "jagalisan", category: "orang", name: "Jaga Lisan", jawi: "جاݢ ليسن", wrongJawi: ["جاݢ ليسان", "جاكا ليسن"], meaning: "Bercakap perkataan yang baik dan tidak menyakiti hati orang.", dalil: "Orang beriman hendaklah berkata yang baik atau diam. (Riwayat Bukhari & Muslim)" },
  { id: "tepatijanji", category: "orang", name: "Tepati Janji", jawi: "تڤتي جنجي", wrongJawi: ["تڤتي جنجيي", "تفتي جنجي"], meaning: "Menunaikan janji yang telah dibuat kepada orang lain.", dalil: "Allah menyuruh kita menyempurnakan janji kerana janji akan ditanya. (Surah Al-Isra, ayat 34)" },
  { id: "kasihsayang", category: "orang", name: "Kasih Sayang", jawi: "کاسيه سايڠ", wrongJawi: ["کاسيه ساين", "كاسيه سايڠ"], meaning: "Menyayangi keluarga, kawan dan semua makhluk Allah.", dalil: "Orang yang penyayang akan disayangi oleh Allah Yang Maha Penyayang. (Riwayat Tirmizi)" },
  { id: "salamadab", category: "orang", name: "Salam & Adab", jawi: "سلام دان ادب", wrongJawi: ["سلام دان اداب", "سلم دان ادب"], meaning: "Memberi salam, senyum dan beradab apabila bertemu orang.", dalil: "Senyuman kepada saudara kita ialah sedekah. (Riwayat Tirmizi)" },
  // ── Terhadap alam & haiwan ──
  { id: "jagaalam", category: "alam", name: "Jaga Alam", jawi: "جاݢ عالم", wrongJawi: ["جاݢ علم", "جاكا عالم"], meaning: "Menjaga kebersihan dan keindahan alam sekitar.", dalil: "Allah melarang kita membuat kerosakan di muka bumi. (Surah Al-A'raf, ayat 56)" },
  { id: "sayanghaiwan", category: "alam", name: "Sayang Haiwan", jawi: "سايڠ حيوان", wrongJawi: ["ساين حيوان", "سايڠ حايوان"], meaning: "Berbuat baik kepada haiwan dan tidak menyakitinya.", dalil: "Berbuat baik kepada haiwan yang dahaga pun diberi pahala oleh Allah. (Riwayat Bukhari & Muslim)" },
  { id: "tidakmembazir", category: "alam", name: "Tidak Membazir", jawi: "تيدق ممبذير", wrongJawi: ["تيدق ممبزير", "تيدك ممبذير"], meaning: "Menggunakan air, makanan dan barang dengan cermat.", dalil: "Allah melarang pembaziran dan menyifatkan pembazir sebagai saudara syaitan. (Surah Al-Isra, ayat 27)" },
];

export function akhlakTrait(id: string): AkhlakTrait | undefined {
  return AKHLAK_TRAITS.find((t) => t.id === id);
}

export function akhlakCategoryLabel(id: AkhlakCategoryId, lang: "ms" | "en" | "jw"): string {
  const c = AKHLAK_CATEGORIES.find((x) => x.id === id);
  if (!c) return id;
  return lang === "en" ? c.labelEn : lang === "jw" ? c.labelJw : c.label;
}

export interface AkhlakQuestion {
  id: string;
  kind: AkhlakKind;
  category: AkhlakCategoryId;
  traitId: string;
  level: AkhlakLevel;
  scenario?: string;
  prompt: string;
  jawi?: string;
  jawiOptions?: boolean;
  options: string[];
  answer: number;
  explain: string;
}

type ScenarioSeed = [string, string, AkhlakLevel, string, string[], number, string];
// [id, traitId, level, scenario+prompt, options, answer, explain]
const SCENARIOS: ScenarioSeed[] = [
  // Allah
  ["a1", "syukur", "mudah", "Ibu menyediakan nasi dan lauk kegemaran kamu. Apakah yang patut kamu buat?", ["Makan tanpa berkata apa-apa", "Ucap alhamdulillah dan terima kasih kepada ibu", "Minta lauk lain", "Buang makanan yang tidak habis"], 1, "Bersyukur bermula dengan mengucapkan alhamdulillah dan berterima kasih atas nikmat Allah."],
  ["a2", "syukur", "cabaran", "Kawan kamu ada basikal baru yang cantik. Basikal kamu sudah lama. Apakah sikap yang terpuji?", ["Iri hati dan merosakkan basikalnya", "Memaksa ibu membeli basikal baru sekarang juga", "Bersyukur dengan basikal sendiri dan menjaganya elok-elok", "Tidak mahu berkawan lagi"], 2, "Orang yang bersyukur menghargai nikmat yang ada dan tidak iri hati kepada orang lain."],
  ["a3", "sabar", "mudah", "Kamu beratur lama untuk membeli makanan di kantin sekolah. Apakah yang patut kamu buat?", ["Potong barisan", "Tolak kawan di hadapan", "Mengeluh dengan kuat", "Sabar menunggu giliran kamu"], 3, "Sabar menunggu giliran ialah akhlak yang baik dan tidak menyusahkan orang lain."],
  ["a4", "sabar", "cabaran", "Kamu menghafal surah pendek tetapi masih tersilap banyak kali. Apakah sikap yang terpuji?", ["Berhenti terus kerana susah", "Sabar mengulang perlahan-lahan dan meminta guru mendengar bacaan", "Marah pada diri sendiri", "Meniru bacaan kawan tanpa faham"], 1, "Sabar dalam belajar membuatkan kita semakin pandai sedikit demi sedikit."],
  ["a5", "tawakal", "cabaran", "Kamu sudah belajar bersungguh-sungguh dan berdoa sebelum ujian, tetapi masih rasa risau. Apakah yang patut kamu buat?", ["Tidak mahu masuk ujian", "Meniru jawapan kawan", "Tenang, buat ujian dengan yakin dan bertawakal kepada Allah", "Menangis sepanjang ujian"], 2, "Tawakal ialah berusaha dan berdoa, kemudian menyerahkan hasilnya kepada Allah."],
  ["a6", "ikhlas", "cabaran", "Kamu menolong kawan mengangkat buku, tetapi guru memuji kawan lain yang tidak menolong. Apakah sikap yang terpuji?", ["Marah kerana tidak dipuji", "Tetap gembira kerana menolong kerana Allah", "Tidak mahu menolong lagi", "Mengungkit pertolongan kamu"], 1, "Ikhlas bermaksud berbuat baik kerana Allah, bukan kerana pujian manusia."],
  ["a7", "taubat", "mudah", "Kamu terkasar bercakap dengan ibu kerana letih. Apakah yang patut kamu buat?", ["Buat tidak tahu", "Salahkan adik", "Minta maaf, beristighfar dan berjanji bercakap lembut", "Merajuk lama-lama"], 2, "Taubat ialah menyesal, meminta maaf dan berjanji tidak mengulangi kesalahan."],
  ["a8", "redha", "cabaran", "Hujan lebat membatalkan perlawanan bola yang kamu tunggu-tunggu. Apakah sikap yang terpuji?", ["Marah dan menyalahkan kawan", "Keluar bermain dalam hujan lebat", "Redha dengan ketentuan Allah dan mencari aktiviti baik lain di rumah", "Tidak bercakap dengan sesiapa"], 2, "Redha membuatkan hati tenang menerima ketentuan Allah selepas kita berusaha."],
  ["a9", "khaufraja", "cabaran", "Kamu terjumpa duit kawan yang tertinggal di atas meja. Tiada siapa nampak. Apakah yang patut kamu buat?", ["Ambil duit itu diam-diam", "Pulangkan kepada kawan kerana Allah melihat perbuatan kita", "Sembunyikan duit itu", "Berikan kepada orang lain"], 1, "Takut kepada Allah dan berharap pahala-Nya membuatkan kita jujur walaupun tiada orang melihat."],
  // Rasulullah
  ["r1", "selawat", "mudah", "Guru menyebut nama Nabi Muhammad SAW semasa mengajar. Apakah yang patut kamu buat?", ["Terus berbual", "Berselawat ke atas Nabi SAW dengan perlahan", "Buat tidak dengar", "Ketawa"], 1, "Berselawat ke atas Nabi SAW ialah tanda cinta kita kepada Baginda."],
  ["r2", "sunnah", "mudah", "Kamu hendak mula makan tengah hari. Apakah adab sunnah yang patut kamu buat?", ["Terus makan sambil berdiri", "Baca bismillah dan makan dengan tangan kanan", "Makan sambil bermain telefon", "Ambil makanan kawan dahulu"], 1, "Membaca bismillah dan menggunakan tangan kanan ialah sunnah Nabi SAW ketika makan."],
  ["r3", "cintanabi", "cabaran", "Seorang kawan mengejek kisah Nabi SAW yang diceritakan guru. Apakah sikap yang terpuji?", ["Ikut mengejek", "Tegur dengan sopan dan ceritakan kebaikan Nabi SAW", "Pukul kawan itu", "Buat tidak tahu"], 1, "Cinta kepada Nabi SAW ditunjukkan dengan menjaga adab dan menceritakan kebaikan Baginda."],
  ["r4", "sunnah", "cabaran", "Kamu masuk ke masjid untuk solat berjemaah. Apakah adab yang mengikut sunnah?", ["Berlari masuk dan bising", "Melangkah dengan kaki kanan, membaca doa masuk masjid dan duduk dengan tenang", "Duduk sambil bermain telefon dengan kuat", "Melangkah atas orang yang sedang solat"], 1, "Adab masuk masjid mengikut sunnah Nabi SAW menunjukkan hormat kita kepada rumah Allah."],
  // Ibu bapa
  ["i1", "tolongibubapa", "mudah", "Ibu pulang dari pasar membawa banyak beg barang. Apakah yang patut kamu buat?", ["Terus bermain", "Tolong angkat beg barang ke dapur", "Minta jajan dahulu", "Sembunyi di bilik"], 1, "Membantu ibu membawa barang ialah berbakti kepada ibu bapa."],
  ["i2", "tolongibubapa", "mudah", "Ibu sedang memasak dan meminta kamu membasuh sayur. Apakah sikap yang terpuji?", ["Membasuh sayur dengan gembira", "Cakap penat lalu pergi bermain", "Basuh sambil marah-marah", "Buang sayur itu"], 0, "Tolong ibu di dapur dengan gembira ialah akhlak anak yang soleh."],
  ["i3", "tolongibubapa", "mudah", "Ayah sedang membasuh kereta pada hujung minggu. Apakah yang patut kamu buat?", ["Duduk tengok telefon", "Sembunyi supaya tidak disuruh", "Tanya ayah apa yang boleh ditolong dan bantu lap kereta", "Main air sampai semua basah"], 2, "Membantu ayah ialah berbakti kepada ibu bapa dan menggembirakan hati mereka."],
  ["i4", "tolongibubapa", "cabaran", "Bilik kamu bersepah, tetapi ibu belum menegur kamu. Apakah sikap yang terpuji?", ["Tunggu sehingga disuruh", "Sembunyikan barang di bawah katil", "Suruh adik kemaskan", "Kemas bilik sendiri tanpa disuruh"], 3, "Anak yang baik meringankan kerja ibu bapa tanpa perlu disuruh."],
  ["i5", "taat", "cabaran", "Ayah meminta kamu tolong menyiram pokok, tetapi kamu sedang seronok bermain. Apakah yang patut kamu buat?", ["Buat tidak dengar", "Jawab dengan sopan dan pergi menolong ayah dahulu", "Marah kerana diganggu", "Suruh ayah buat sendiri"], 1, "Taat kepada ibu bapa bermaksud mendengar suruhan mereka dengan sopan dan segera."],
  ["i6", "cakaplembut", "cabaran", "Ibu menegur kamu kerana terlupa solat pada waktunya. Kamu rasa sedih. Apakah sikap yang terpuji?", ["Jawab dengan suara kasar", "Merajuk dan tidak bercakap lama", "Dengar dengan hormat, bercakap lembut dan meminta maaf", "Salahkan adik"], 2, "Bercakap lembut kepada ibu bapa ialah perintah Allah dalam Surah Al-Isra."],
  ["i7", "doaibubapa", "cabaran", "Kamu baru selesai solat. Apakah amalan baik yang boleh kamu buat untuk ibu bapa?", ["Terus berlari bermain", "Mendoakan ibu bapa supaya Allah merahmati mereka", "Minta duit belanja", "Tidur tanpa berdoa"], 1, "Mendoakan ibu bapa selepas solat ialah tanda kasih dan bakti kita kepada mereka."],
  // Diri sendiri
  ["d1", "jujur", "mudah", "Kamu terpecahkan pasu di rumah semasa bermain. Tiada siapa nampak. Apakah yang patut kamu buat?", ["Sembunyikan serpihan pasu", "Cakap kucing yang buat", "Beritahu ibu dengan jujur dan meminta maaf", "Lari keluar rumah"], 2, "Jujur bermaksud bercakap benar walaupun tiada orang melihat."],
  ["d2", "jujur", "cabaran", "Semasa ujian, kawan di sebelah meminta jawapan daripada kamu. Apakah sikap yang terpuji?", ["Berikan jawapan kepadanya", "Tolak dengan baik dan buat kerja sendiri dengan jujur", "Tukar kertas ujian", "Jerit memanggil guru"], 1, "Meniru dalam ujian ialah tidak jujur dan tidak adil kepada kawan lain."],
  ["d3", "amanah", "mudah", "Kamu terjumpa pensel kawan di lantai kelas. Apakah yang patut kamu buat?", ["Ambil jadi milik kamu", "Sembunyikan pensel itu", "Buang ke tong sampah", "Berikan kepada guru atau cari pemiliknya"], 3, "Amanah bermaksud menjaga dan memulangkan barang orang lain."],
  ["d4", "amanah", "cabaran", "Guru mengamanahkan kunci kelas kepada kamu untuk seminggu. Apakah sikap yang terpuji?", ["Berikan kunci kepada sesiapa sahaja", "Jaga kunci elok-elok dan pulangkan kepada guru seperti dijanjikan", "Hilangkan kunci itu", "Gunakan kunci untuk masuk kelas sesuka hati"], 1, "Orang yang amanah menjaga tanggungjawab yang dipercayakan kepadanya."],
  ["d5", "disiplin", "mudah", "Esok hari persekolahan. Apakah amalan disiplin yang baik pada malam ini?", ["Tidur lewat bermain permainan", "Siapkan beg sekolah dan tidur awal", "Tunggu pagi baru cari buku", "Tidak siapkan kerja rumah"], 1, "Disiplin bermaksud mengurus masa dan bersedia awal."],
  ["d6", "bersih", "mudah", "Kamu selesai makan dan ada sampah di atas meja. Apakah yang patut kamu buat?", ["Tinggalkan sampah di meja", "Campak ke lantai", "Buang sampah ke dalam tong sampah", "Sembunyikan bawah meja"], 2, "Kebersihan ialah sebahagian daripada iman."],
  ["d7", "rajin", "cabaran", "Kerja rumah matematik terasa susah. Apakah sikap yang terpuji?", ["Tinggalkan kerja itu", "Salin jawapan kawan", "Cuba langkah demi langkah dan tanya guru jika tidak faham", "Cakap sudah siap walaupun belum"], 2, "Rajin bermaksud bersungguh-sungguh mencuba sehingga faham."],
  ["d8", "beranibenar", "cabaran", "Kamu nampak kawan kamu dibuli oleh murid yang lebih besar. Apakah yang patut kamu buat?", ["Buat tidak nampak", "Ikut ketawakan kawan", "Beritahu guru dan sokong kawan kamu", "Ambil gambar untuk dikongsi"], 2, "Berani berkata benar dan membela yang teraniaya ialah akhlak terpuji."],
  ["d9", "kawalmarah", "mudah", "Adik mengambil mainan kamu tanpa izin. Kamu rasa marah. Apakah sikap yang terpuji?", ["Rampas dan pukul adik", "Tarik nafas, bercakap baik-baik dan minta mainan semula", "Menjerit dengan kuat", "Balas mengambil mainannya"], 1, "Orang yang kuat ialah orang yang dapat mengawal marahnya."],
  ["d10", "malu", "cabaran", "Kawan mengajak kamu menonton gambar yang tidak elok di telefon. Apakah sikap yang terpuji?", ["Ikut menonton", "Tolak dengan baik kerana malu berbuat dosa", "Minta kawan hantar gambar itu", "Tonton diam-diam"], 1, "Malu berbuat dosa menjaga kita daripada perkara yang dilarang Allah."],
  // Orang lain
  ["o1", "tolongmenolong", "mudah", "Kawan kamu terjatuh di taman dan lututnya luka sedikit. Apakah yang patut kamu buat?", ["Ketawakan dia", "Lari tinggalkan dia", "Tolong dia bangun dan panggil orang dewasa", "Ambil gambar dia menangis"], 2, "Tolong-menolong dalam kebaikan ialah perintah Allah."],
  ["o2", "tolongmenolong", "mudah", "Seorang nenek berdiri di tepi jalan yang sibuk dan nampak takut untuk melintas. Apakah yang patut kamu buat?", ["Jalan terus tanpa peduli", "Berlari melintas dahulu", "Suruh nenek cepat-cepat melintas", "Tanya nenek dengan sopan, pimpin tangannya dan melintas di lintasan zebra selepas tengok kiri dan kanan"], 3, "Menolong orang tua melintas ialah akhlak terpuji. Ingat keselamatan: tengok kiri dan kanan, guna lintasan zebra, dan minta bantuan orang dewasa jika kenderaan banyak."],
  ["o3", "tolongmenolong", "cabaran", "Jiran yang sudah tua membawa beg barang yang berat menaiki tangga. Apakah sikap yang terpuji?", ["Tengok sahaja", "Tawarkan bantuan membawa sebahagian beg dengan izinnya", "Ambil beg tanpa bertanya", "Tolak begnya"], 1, "Menolong orang tua dengan sopan menunjukkan hormat dan kasih sayang."],
  ["o4", "pemurah", "mudah", "Kawan kamu tidak membawa pensel warna. Kamu ada banyak pensel warna. Apakah yang patut kamu buat?", ["Sembunyikan pensel kamu", "Minta bayaran daripadanya", "Pinjamkan pensel warna kepadanya", "Ejek dia"], 2, "Pemurah bermaksud suka berkongsi rezeki dengan orang lain."],
  ["o5", "pemaaf", "mudah", "Adik meminta maaf selepas merosakkan lukisan kamu. Apakah sikap yang terpuji?", ["Marah lama-lama", "Maafkan adik dan ajak lukis semula bersama", "Balas merosakkan barangnya", "Tidak bercakap seminggu"], 1, "Pemaaf ialah akhlak yang dipuji Allah dalam al-Quran."],
  ["o6", "adil", "cabaran", "Dua orang kawan berebut giliran bermain buaian. Kamu diminta menolong menyelesaikan. Apakah sikap yang adil?", ["Beri giliran kepada kawan rapat sahaja", "Suruh mereka berhenti bermain", "Tetapkan giliran yang sama rata mengikut peraturan", "Ambil buaian untuk diri sendiri"], 2, "Adil bermaksud memberi hak kepada yang berhak tanpa berat sebelah."],
  ["o7", "hormat", "mudah", "Guru masuk ke kelas untuk mengajar. Apakah yang patut kamu buat?", ["Terus berbual dengan kuat", "Berdiri, beri salam dan dengar dengan sopan", "Main di bawah meja", "Buat muka tidak suka"], 1, "Menghormati guru ialah adab murid yang baik."],
  ["o8", "hormat", "cabaran", "Di dalam bas, seorang datuk berdiri kerana tiada tempat duduk kosong. Apakah sikap yang terpuji?", ["Buat-buat tidur", "Duduk sambil bermain telefon", "Beri tempat duduk kamu kepadanya", "Suruh dia berdiri jauh"], 2, "Menghormati orang tua termasuk memberi tempat duduk kepada mereka."],
  ["o9", "jagalisan", "cabaran", "Kawan mengajak kamu mengumpat tentang murid lain. Apakah sikap yang terpuji?", ["Ikut mengumpat", "Tolak dengan baik dan bercakap perkara yang baik sahaja", "Sebarkan cerita itu", "Dengar dan ketawa"], 1, "Menjaga lisan bermaksud berkata yang baik atau diam."],
  ["o10", "tepatijanji", "mudah", "Kamu berjanji memulangkan buku kawan esok. Apakah yang patut kamu buat?", ["Lupa sahaja", "Berikan buku kepada orang lain", "Pulangkan buku esok seperti yang dijanjikan", "Sorok buku itu"], 2, "Menepati janji ialah tanda orang yang amanah dan dipercayai."],
  ["o11", "salamadab", "mudah", "Murid baru masuk kelas dan nampak malu. Apakah yang patut kamu buat?", ["Ketawakan dia", "Buat tidak nampak", "Senyum, beri salam dan ajak dia duduk bersama", "Suruh dia berdiri di hadapan"], 2, "Senyuman dan salam membuatkan kawan baru rasa disambut dan gembira."],
  // Alam & haiwan
  ["n1", "jagaalam", "mudah", "Di taman, kamu nampak botol kosong di atas rumput. Apakah yang patut kamu buat?", ["Sepak botol itu", "Kutip dan buang ke dalam tong sampah", "Biarkan sahaja", "Pijak sampai pecah"], 1, "Menjaga kebersihan alam ialah tanggungjawab kita sebagai khalifah Allah."],
  ["n2", "sayanghaiwan", "mudah", "Seekor kucing kecil kelihatan lapar di luar rumah. Apakah sikap yang terpuji?", ["Halau dengan batu", "Tarik ekornya", "Beri makanan dan air dengan izin orang dewasa", "Kurung dalam kotak gelap"], 2, "Berbuat baik kepada haiwan diberi pahala oleh Allah."],
  ["n3", "sayanghaiwan", "cabaran", "Kawan mahu membaling batu ke arah anjing yang tidak mengganggu sesiapa. Apakah yang patut kamu buat?", ["Ikut membaling batu", "Tegur dengan baik dan ajak kawan menjauhkan diri", "Sorak kawan itu", "Ambil batu yang lebih besar"], 1, "Menyayangi haiwan bermaksud tidak menyakitinya tanpa sebab."],
  ["n4", "tidakmembazir", "mudah", "Kamu memberus gigi dan air paip masih terbuka. Apakah yang patut kamu buat?", ["Biarkan air mengalir", "Tutup paip semasa memberus gigi", "Buka paip lebih kuat", "Main air di sinki"], 1, "Tidak membazir air ialah akhlak yang disukai Allah."],
  ["n5", "jagaalam", "cabaran", "Kelas kamu menanam pokok di kawasan sekolah. Apakah tanggungjawab kamu selepas itu?", ["Biarkan pokok itu", "Cabut pokok itu", "Siram dan jaga pokok itu mengikut jadual", "Pijak anak pokok itu"], 2, "Menjaga pokok yang ditanam ialah amanah dan sedekah yang berpanjangan."],
];

export const AKHLAK_SCENARIO_QUESTIONS: AkhlakQuestion[] = SCENARIOS.map(([id, traitId, level, scenario, options, answer, explain]) => {
  const trait = akhlakTrait(traitId);
  return {
    id: `akhlak-${id}`,
    kind: "scenario" as const,
    category: trait?.category ?? "diri",
    traitId,
    level,
    scenario,
    prompt: "Pilih perbuatan yang paling terpuji:",
    options,
    answer,
    explain,
  };
});

function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function rotateOptions(options: string[], answerIdx: number, seedKey: string): { options: string[]; answer: number } {
  const shift = hashSeed(seedKey) % options.length;
  const out = options.map((_, i) => options[(i + shift) % options.length] as string);
  return { options: out, answer: (answerIdx - shift + options.length) % options.length };
}

function distractors(trait: AkhlakTrait, pick: (t: AkhlakTrait) => string): string[] {
  const sameCat = AKHLAK_TRAITS.filter((t) => t.category === trait.category && t.id !== trait.id);
  const others = AKHLAK_TRAITS.filter((t) => t.category !== trait.category);
  const pool = [...sameCat, ...others];
  const start = hashSeed(trait.id) % pool.length;
  const chosen: string[] = [];
  for (let i = 0; i < pool.length && chosen.length < 3; i++) {
    const t = pool[(start + i * 3) % pool.length];
    if (t && !chosen.includes(pick(t))) chosen.push(pick(t));
  }
  return chosen;
}

export function akhlakBacaQuestion(trait: AkhlakTrait): AkhlakQuestion {
  const opts = rotateOptions([trait.name, ...distractors(trait, (t) => t.name)], 0, `baca-${trait.id}`);
  return {
    id: `akhlak-baca-${trait.id}`,
    kind: "baca",
    category: trait.category,
    traitId: trait.id,
    level: "mudah",
    prompt: "Baca perkataan Jawi ini. Apakah maksudnya?",
    jawi: trait.jawi,
    options: opts.options,
    answer: opts.answer,
    explain: `${trait.jawi} dibaca "${trait.name}" — ${trait.meaning}`,
  };
}

export function akhlakPadanQuestion(trait: AkhlakTrait): AkhlakQuestion {
  const opts = rotateOptions([trait.meaning, ...distractors(trait, (t) => t.meaning)], 0, `padan-${trait.id}`);
  return {
    id: `akhlak-padan-${trait.id}`,
    kind: "padan",
    category: trait.category,
    traitId: trait.id,
    level: "cabaran",
    prompt: "Perkataan Jawi ini bermaksud…",
    jawi: trait.jawi,
    options: opts.options,
    answer: opts.answer,
    explain: `${trait.jawi} (${trait.name}) bermaksud: ${trait.meaning}`,
  };
}

export function akhlakEjaanQuestion(trait: AkhlakTrait): AkhlakQuestion {
  const opts = rotateOptions([trait.jawi, trait.wrongJawi[0], trait.wrongJawi[1]], 0, `ejaan-${trait.id}`);
  return {
    id: `akhlak-ejaan-${trait.id}`,
    kind: "ejaan",
    category: trait.category,
    traitId: trait.id,
    level: "cabaran",
    prompt: `Pilih ejaan Jawi yang betul bagi perkataan "${trait.name}".`,
    jawiOptions: true,
    options: opts.options,
    answer: opts.answer,
    explain: `Ejaan yang betul ialah ${trait.jawi} (${trait.name}).`,
  };
}

export const AKHLAK_JAWI_QUESTIONS: AkhlakQuestion[] = AKHLAK_TRAITS.flatMap((t) => [
  akhlakBacaQuestion(t),
  akhlakPadanQuestion(t),
  akhlakEjaanQuestion(t),
]);

export const AKHLAK_QUESTION_TOTAL = AKHLAK_SCENARIO_QUESTIONS.length + AKHLAK_JAWI_QUESTIONS.length;

function shuffledWith<T>(arr: T[], seed: number): T[] {
  const out = [...arr];
  let s = (seed % 2147483646) + 1;
  const rnd = () => {
    s = (s * 48271) % 2147483647;
    return s / 2147483647;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const tmp = out[i] as T;
    out[i] = out[j] as T;
    out[j] = tmp;
  }
  return out;
}

// Bina satu sesi 10 soalan: campuran soalan situasi dan soalan Jawi,
// tersebar merentas kategori supaya ringkasan tema bermakna.
export function buildAkhlakSession(band: AkhlakBand, seed: number): AkhlakQuestion[] {
  const scenarios = AKHLAK_SCENARIO_QUESTIONS.filter((q) => band === "campuran" || q.level === band);
  const pickStratified = (pool: AkhlakQuestion[], n: number, seedOff: number): AkhlakQuestion[] => {
    const byCat = new Map<AkhlakCategoryId, AkhlakQuestion[]>();
    shuffledWith(pool, seed + seedOff).forEach((q) => {
      const list = byCat.get(q.category) ?? [];
      list.push(q);
      byCat.set(q.category, list);
    });
    const cats = shuffledWith([...byCat.keys()], seed + seedOff + 1);
    const out: AkhlakQuestion[] = [];
    let round = 0;
    while (out.length < n) {
      let added = false;
      for (const c of cats) {
        const list = byCat.get(c) ?? [];
        const q = list[round];
        if (q && out.length < n) {
          out.push(q);
          added = true;
        }
      }
      if (!added) break;
      round++;
    }
    return out;
  };

  const traitsShuffled = shuffledWith(AKHLAK_TRAITS, seed + 77);
  let session: AkhlakQuestion[] = [];
  if (band === "mudah") {
    session = [
      ...pickStratified(scenarios, 6, 3),
      ...traitsShuffled.slice(0, 4).map((t) => akhlakBacaQuestion(t)),
    ];
  } else if (band === "cabaran") {
    session = [
      ...pickStratified(scenarios, 6, 5),
      ...traitsShuffled.slice(0, 2).map((t) => akhlakPadanQuestion(t)),
      ...traitsShuffled.slice(2, 4).map((t) => akhlakEjaanQuestion(t)),
    ];
  } else {
    session = [
      ...pickStratified(scenarios, 5, 7),
      ...traitsShuffled.slice(0, 2).map((t) => akhlakBacaQuestion(t)),
      ...traitsShuffled.slice(2, 4).map((t) => akhlakPadanQuestion(t)),
      akhlakEjaanQuestion(traitsShuffled[4] as AkhlakTrait),
    ];
  }
  return shuffledWith(session, seed + 101).slice(0, 10);
}
