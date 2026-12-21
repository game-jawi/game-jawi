// Bank 2 — Jawi dan Khat (40 soalan baharu, tidak bertindih dengan JAWI_FRESH
// dan KHAT dalam upkk-data.ts)
// Tuple: [topic, kind, prompt, optionsOrItems, answerIndex, explain]
// kind "order": optionsOrItems dalam susunan BETUL, answerIndex = -1.

type Seed = readonly [string, string, string, readonly string[], number, string];

export const JAWI_BANK2: Seed[] = [
  // ── Huruf ──
  ["huruf", "mcq", "Huruf ڽ namanya…", ["Va", "Ga", "Nya", "Pa"], 2, "ڽ ialah huruf Nya, huruf tambahan Melayu untuk bunyi 'ny'."],
  ["huruf", "mcq", "Huruf ݢ namanya…", ["Ga", "Nga", "Ca", "Va"], 0, "ݢ ialah huruf Ga, huruf tambahan Melayu untuk bunyi 'g'."],
  ["huruf", "fill", "Huruf ۏ namanya ____.", ["Pa", "Va", "Ga", "Nya"], 1, "ۏ ialah huruf Va, huruf tambahan Melayu untuk bunyi 'v'."],
  ["huruf", "mcq", "Kumpulan huruf yang TIDAK bersambung dengan huruf selepasnya ialah…", ["ا ب ت ث", "س ش ص ض", "ل م ن ه", "ا د ذ ر ز و ۏ"], 3, "Alif, dal, zal, ra, zai, wau dan va ialah huruf yang tidak bersambung dengan huruf selepasnya."],
  ["huruf", "mcq", "Dalam perkataan رومه, huruf yang tidak bersambung dengan huruf selepasnya ialah…", ["م dan ه", "ر dan و", "ر dan م", "و dan ه"], 1, "Ra dan wau tidak bersambung dengan huruf selepasnya, sebab itu رومه kelihatan terputus."],
  ["huruf", "mcq", "Huruf ب di tengah perkataan ditulis sebagai…", ["بـ", "ـب", "ـبـ", "ب"], 2, "Huruf ba di tengah perkataan bersambung di kedua-dua belah: ـبـ."],
  ["huruf", "mcq", "Bunyi 'i' dalam perkataan ايکن ditulis dengan huruf saksi…", ["ya (ي)", "alif (ا)", "wau (و)", "hamzah (ء)"], 0, "Bunyi 'i' ditulis dengan huruf saksi ya, seperti dalam ايکن (ikan)."],
  ["huruf", "fill", "Bunyi 'u' dalam perkataan بوکو ditulis dengan huruf saksi ____.", ["alif", "ya", "hamzah", "wau"], 3, "Bunyi 'u' ditulis dengan huruf saksi wau, seperti dalam بوکو (buku)."],
  ["huruf", "match", "Pilih padanan huruf tambahan Melayu dengan namanya yang betul:", ["ݢ — Pa", "ڽ — Nya", "ۏ — Ga", "ڠ — Va"], 1, "ڽ ialah huruf Nya."],
  ["huruf", "order", "Susun huruf-huruf berikut mengikut susunan abjad Jawi:", ["س", "ش", "ص", "ض", "ط", "ظ"], -1, "Susunan abjad: sin, syin, sod, dod, to, zo."],

  // ── Ejaan ──
  ["ejaan", "mcq", "Pilih ejaan Jawi yang BETUL bagi perkataan 'rumah'.", ["روماه", "رومه", "رومحة", "رومهه"], 1, "رومه dibaca 'rumah'."],
  ["ejaan", "mcq", "Pilih ejaan Jawi yang BETUL bagi perkataan 'buku'.", ["بوکاو", "بکو", "بوکوو", "بوکو"], 3, "بوکو dibaca 'buku'; bunyi 'u' ditulis dengan huruf saksi wau."],
  ["ejaan", "mcq", "Pilih ejaan Jawi yang BETUL bagi perkataan 'pasar'.", ["ڤاسر", "ڤاسار", "ڤسر", "فاسر"], 0, "ڤاسر dibaca 'pasar'; bunyi 'p' ditulis dengan huruf pa."],
  ["ejaan", "mcq", "Pilih ejaan Jawi yang BETUL bagi perkataan 'guru'.", ["ڬوراو", "ڬرو", "ڬورو", "ڬوروو"], 2, "ڬورو dibaca 'guru'; bunyi 'g' ditulis dengan huruf ga."],
  ["ejaan", "mcq", "Pilih ejaan Jawi yang BETUL bagi perkataan 'kucing'.", ["کوچين", "کوچيڠ", "کوچيڠا", "کوچيغ"], 1, "کوچيڠ dibaca 'kucing'; bunyi 'ng' di akhir ditulis dengan huruf nga."],
  ["ejaan", "mcq", "Pilih ejaan Jawi yang BETUL bagi perkataan 'kampung'.", ["کامڤون", "کامڤوڠا", "کامڤوغ", "کامڤوڠ"], 3, "کامڤوڠ dibaca 'kampung'."],
  ["ejaan", "fill", "Ejaan Jawi bagi perkataan 'ayah' ialah ____.", ["ايه", "اياه", "ايح", "ايهه"], 0, "ايه dibaca 'ayah'."],
  ["ejaan", "mcq", "Kata ganda 'kawan-kawan' ditulis dalam Jawi sebagai…", ["کاون", "٢کاون", "کاون٢", "کاونکاون"], 2, "Kata ganda penuh ditulis dengan angka ٢: کاون٢."],
  ["ejaan", "mcq", "Perkataan 'dibaca' ditulis dalam Jawi sebagai…", ["دباچا", "دباچ", "دباج", "ديباچ"], 1, "دباچ dibaca 'dibaca'; imbuhan di- ditulis د."],
  ["ejaan", "match", "Pilih padanan ejaan Jawi dengan bacaan Ruminya yang betul:", ["بوڠا — pokok", "ايم — bunga", "تلور — ayam", "ڤوکوق — pokok"], 3, "ڤوکوق dibaca 'pokok'."],
  ["ejaan", "order", "Susun huruf-huruf berikut mengikut urutan bacaan membentuk perkataan 'rumah':", ["ر", "و", "م", "ه"], -1, "Jawi dibaca dari kanan ke kiri: ر، و، م، ه membentuk رومه (rumah)."],

  // ── Baca & tulis ──
  ["baca-tulis", "mcq", "Ayat ايبو مماسق ناسي bermaksud…", ["Ibu membeli nasi", "Ibu makan nasi", "Ibu memasak nasi", "Ibu menjual nasi"], 2, "مماسق bermaksud memasak, jadi ayat itu bermaksud Ibu memasak nasi."],
  ["baca-tulis", "mcq", "Ayat ساي ڤرݢي سکوله bermaksud…", ["Saya pergi sekolah", "Saya pulang dari sekolah", "Saya suka sekolah", "Saya duduk di sekolah"], 0, "ڤرݢي bermaksud pergi dan سکوله bermaksud sekolah."],
  ["baca-tulis", "fill", "Ayat اديق برماءين ____ bermaksud: Adik bermain bola.", ["بوکو", "بولا", "ناسي", "ايکن"], 1, "بولا dibaca 'bola'."],
  ["baca-tulis", "mcq", "Ayat 'Kami membaca buku' ditulis dalam Jawi sebagai…", ["ساي ممباچ بوکو", "کامي منوليس بوکو", "کامي ممبلي بوکو", "کامي ممباچ بوکو"], 3, "Kami membaca buku ditulis کامي ممباچ بوکو."],
  ["baca-tulis", "mcq", "Ayat ڬورو مڠاجر کلس bermaksud…", ["Guru masuk kelas", "Guru mengajar kelas", "Guru duduk di kelas", "Guru menyapu kelas"], 1, "مڠاجر bermaksud mengajar."],
  ["baca-tulis", "mcq", "Perkataan ڤينسيل dibaca…", ["pensel", "kertas", "pembaris", "pemadam"], 0, "ڤينسيل dibaca 'pensel'."],
  ["baca-tulis", "fill", "Ayat ايه ڤرݢي ____ bermaksud: Ayah pergi pasar.", ["ڤاسر", "سکوله", "رومه", "مسجد"], 0, "ڤاسر dibaca 'pasar'."],
  ["baca-tulis", "match", "Padankan ayat Jawi dengan maksudnya yang betul:", ["ساي باڠون — Saya tidur", "ڬورو مڠاجر — Guru bermain", "اديق تيدور — Adik tidur", "کامي ڤولڠ — Kami pergi"], 2, "اديق تيدور bermaksud Adik tidur."],
  ["baca-tulis", "order", "Susun perkataan menjadi ayat 'Ibu membeli ikan di pasar':", ["ايبو", "ممبلي", "ايکن", "دي", "ڤاسر"], -1, "Ayat Jawi dibaca dari kanan ke kiri: ايبو ممبلي ايکن دي ڤاسر."],
  ["baca-tulis", "order", "Susun perkataan menjadi ayat 'Ayah membaca surat khabar':", ["ايه", "ممباچ", "سورت", "خبر"], -1, "Ayat Jawi dibaca dari kanan ke kiri: ايه ممباچ سورت خبر."],
  ["baca-tulis", "mcq", "Perkataan ماتهاري bermaksud…", ["bulan", "bintang", "awan", "matahari"], 3, "ماتهاري dibaca 'matahari'."],

  // ── Khat ──
  ["khat", "mcq", "Alat utama yang digunakan untuk menulis khat ialah…", ["pensel warna", "qalam (pen buluh)", "berus cat air", "kapur"], 1, "Khat ditulis dengan qalam, iaitu pen yang dibuat daripada buluh atau batang resam."],
  ["khat", "mcq", "Tokoh yang menyusun kaedah nisbah huruf khat supaya tulisan menjadi seimbang ialah…", ["Ibn Sina", "Al-Khawarizmi", "Ibn Muqlah", "Imam al-Ghazali"], 2, "Ibn Muqlah menyusun kaedah nisbah huruf khat yang menjadi asas penulisan khat hingga kini."],
  ["khat", "mcq", "Nama khat Kufi diambil daripada…", ["kota Kufah di Iraq", "nama seorang raja", "jenis dakwat", "bentuk hurufnya yang melengkung"], 0, "Khat Kufi dinamakan sempena kota Kufah, tempat khat ini berkembang."],
  ["khat", "mcq", "Khat Diwani digunakan terutamanya untuk…", ["catatan harian murid", "menyalin mushaf al-Quran", "tulisan pada batu nisan", "surat dan dokumen rasmi istana"], 3, "Khat Diwani ialah tulisan rasmi istana untuk surat dan dokumen diraja."],
  ["khat", "mcq", "Khat sering digunakan untuk menghiasi…", ["pakaian harian", "dinding masjid dan sijil", "pinggan makan", "kasut"], 1, "Khat menghiasi dinding dan kubah masjid serta sijil sebagai seni Islam yang indah."],
  ["khat", "fill", "Khat Nasta'liq berasal dari negeri ____.", ["Turki", "Mesir", "Parsi", "Andalusia"], 2, "Khat Nasta'liq berkembang di Parsi dan digunakan untuk tulisan bahasa Parsi dan Urdu."],
  ["khat", "match", "Padankan istilah khat dengan penerangannya yang betul:", ["Ibn Muqlah — menyusun kaedah nisbah huruf khat", "Qalam — dakwat berwarna", "Khat Diwani — huruf bersegi dan geometri", "Khat Kufi — catatan harian yang pantas"], 0, "Ibn Muqlah ialah tokoh yang menyusun kaedah nisbah huruf khat."],
  ["khat", "order", "Susun langkah menulis khat mengikut tertib:", ["Sediakan qalam dan dakwat", "Potong hujung qalam dengan kemas", "Celup qalam ke dalam dakwat", "Tulis huruf mengikut kaedah khat", "Keringkan tulisan"], -1, "Menulis khat bermula dengan menyediakan dan memotong qalam, mencelup dakwat, menulis mengikut kaedah, kemudian mengeringkan tulisan."],
];
