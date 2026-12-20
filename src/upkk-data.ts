// Bank soalan Latih Tubi UPKK (Game Jawi v1.2.0) — gaya soalan UPKK
// tahun-tahun lepas, Bahasa Melayu sebagai bahasa utama.
// Dalil ditulis sebagai parafrasa makna dengan sumber dinamakan hanya
// apabila yakin. Teks Arab al-Quran hanya diambil daripada surah-surah
// pendek (Juz Amma) dan disemak ejaannya.

import { AKHLAK_SCENARIO_QUESTIONS, AKHLAK_TRAITS } from "./akhlak-data";

export type UpkkSubjectId = "quran" | "aqidah" | "ibadah" | "sirah" | "adab" | "jawi" | "arab" | "amali";

export interface UpkkSubject { id: UpkkSubjectId; label: string; labelEn: string; labelJw: string; color: string; topics: { id: string; label: string }[] }

export const UPKK_SUBJECTS: UpkkSubject[] = [
  { id: "quran", label: "Al-Quran", labelEn: "Quran", labelJw: "القرءان", color: "#0e7a4f", topics: [
    { id: "hafazan", label: "Hafazan Surah Pendek" },
    { id: "tajwid", label: "Tajwid" },
    { id: "adab-quran", label: "Adab Membaca Al-Quran" },
  ] },
  { id: "aqidah", label: "Aqidah", labelEn: "Creed", labelJw: "عقيدة", color: "#1971c2", topics: [
    { id: "rukun-iman", label: "Rukun Iman" },
    { id: "rukun-islam", label: "Rukun Islam" },
    { id: "sifat-allah", label: "Sifat Allah" },
    { id: "malaikat-rasul", label: "Malaikat & Rasul" },
  ] },
  { id: "ibadah", label: "Ibadah", labelEn: "Worship", labelJw: "عبادة", color: "#7048e8", topics: [
    { id: "wudhu", label: "Wudhu" },
    { id: "solat", label: "Solat" },
    { id: "puasa", label: "Puasa" },
    { id: "zakat", label: "Zakat" },
    { id: "haji", label: "Haji" },
  ] },
  { id: "sirah", label: "Sirah", labelEn: "Prophetic Biography", labelJw: "سيرة", color: "#d9480f", topics: [
    { id: "kelahiran", label: "Kelahiran Nabi SAW" },
    { id: "kenabian", label: "Kenabian" },
    { id: "hijrah", label: "Hijrah" },
    { id: "ghazwah", label: "Peperangan (Ghazwah)" },
    { id: "wafat", label: "Kewafatan Nabi SAW" },
  ] },
  { id: "adab", label: "Adab & Akhlak", labelEn: "Manners & Character", labelJw: "ادب دان اخلاق", color: "#e0657a", topics: [
    { id: "adab-allah", label: "Adab terhadap Allah" },
    { id: "adab-ibubapa", label: "Adab terhadap Ibu Bapa" },
    { id: "adab-guru", label: "Adab terhadap Guru" },
    { id: "adab-kawan", label: "Adab terhadap Kawan" },
    { id: "adab-alam", label: "Adab terhadap Alam" },
  ] },
  { id: "jawi", label: "Jawi", labelEn: "Jawi Script", labelJw: "جاوي", color: "#f08c00", topics: [
    { id: "huruf", label: "Huruf Jawi" },
    { id: "ejaan", label: "Ejaan Jawi" },
    { id: "baca-tulis", label: "Baca & Tulis Jawi" },
  ] },
  { id: "arab", label: "Bahasa Arab", labelEn: "Arabic", labelJw: "بهاس عرب", color: "#1098ad", topics: [
    { id: "vocab-badan", label: "Kosa Kata: Anggota Badan" },
    { id: "vocab-sekolah", label: "Kosa Kata: Sekolah" },
    { id: "vocab-keluarga", label: "Kosa Kata: Keluarga" },
    { id: "vocab-nombor", label: "Kosa Kata: Nombor" },
  ] },
  { id: "amali", label: "Amali Solat & Wudhu", labelEn: "Practical Prayer & Ablution", labelJw: "عملي صلاة دان وضوء", color: "#2b8a3e", topics: [
    { id: "wudhu", label: "Amali Wudhu" },
    { id: "rukun-solat", label: "Rukun Solat" },
    { id: "bacaan", label: "Bacaan dalam Solat" },
    { id: "batal-solat", label: "Perkara Membatalkan Solat" },
  ] },
];

export type UpkkKind = "mcq" | "fill" | "match" | "order";

export interface UpkkQuestion { id: string; subject: UpkkSubjectId; topic: string; kind: UpkkKind; prompt: string; options?: string[]; answer?: number; items?: string[]; explain: string }

// Tuple benih padat: [topic, kind, prompt, options/items, answer (-1 bagi order), explain]
type Seed = readonly [string, UpkkKind, string, readonly string[], number, string];

function expand(subject: UpkkSubjectId, seeds: readonly Seed[]): UpkkQuestion[] {
  return seeds.map(([topic, kind, prompt, opts, answer, explain], i) => {
    const base = { id: `${subject}-${i + 1}`, subject, topic, kind, prompt, explain };
    return kind === "order" ? { ...base, items: [...opts] } : { ...base, options: [...opts], answer };
  });
}

const QURAN: Seed[] = [
  ["hafazan", "mcq", "Ayat pertama Surah Al-Ikhlas ialah…", ["قُلْ هُوَ اللَّهُ أَحَدٌ", "قُلْ أَعُوذُ بِرَبِّ النَّاسِ", "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ", "تَبَّتْ يَدَا أَبِي لَهَبٍ"], 0, "Surah Al-Ikhlas bermula dengan ayat yang menegaskan Allah itu Maha Esa."],
  ["hafazan", "mcq", "Surah Al-Fatihah juga digelar…", ["Ummul Kitab", "Qalbul Quran", "Surah Gajah", "Surah Masa"], 0, "Al-Fatihah digelar Ummul Kitab (ibu segala kitab) dan dibaca pada setiap rakaat solat."],
  ["hafazan", "fill", "Surah ____ bermula dengan bacaan 'Qul a'udhu bi rabbin-nas'.", ["An-Nas", "Al-Falaq", "Al-Ikhlas", "An-Nasr"], 0, "قُلْ أَعُوذُ بِرَبِّ النَّاسِ ialah ayat pertama Surah An-Nas."],
  ["hafazan", "mcq", "Berapakah bilangan ayat Surah Al-Ikhlas?", ["3 ayat", "4 ayat", "5 ayat", "6 ayat"], 1, "Surah Al-Ikhlas mempunyai 4 ayat."],
  ["hafazan", "mcq", "Berapakah bilangan ayat Surah Al-Kawthar?", ["3 ayat", "4 ayat", "5 ayat", "7 ayat"], 0, "Surah Al-Kawthar mempunyai 3 ayat dan ialah surah terpendek dalam al-Quran."],
  ["hafazan", "match", "Padankan nama surah dengan maksudnya yang betul:", ["Al-Fil — Gajah", "Al-Asr — Gajah", "Al-Kawthar — Masa", "An-Nasr — Gajah"], 0, "Al-Fil bermaksud gajah; surah ini menceritakan tentera bergajah."],
  ["hafazan", "order", "Susun ayat-ayat Surah Al-Ikhlas mengikut urutan yang betul:", ["قُلْ هُوَ اللَّهُ أَحَدٌ", "اللَّهُ الصَّمَدُ", "لَمْ يَلِدْ وَلَمْ يُولَدْ", "وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ"], -1, "Urutan ayat Al-Ikhlas: Allah Maha Esa, Allah tempat meminta, Dia tidak beranak dan tidak diperanakkan, dan tiada yang setara dengan-Nya."],
  ["hafazan", "mcq", "Surah yang menceritakan tentera bergajah yang hendak merobohkan Kaabah ialah…", ["Surah Al-Fil", "Surah Quraysh", "Surah Al-Ma'un", "Surah Al-Asr"], 0, "Surah Al-Fil menceritakan tentera bergajah Abrahah yang digagalkan Allah."],
  ["hafazan", "mcq", "Ayat إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ ialah ayat pertama Surah…", ["An-Nasr", "Al-Kafirun", "Al-Masad", "Al-Humazah"], 0, "Ayat itu ialah ayat pertama Surah An-Nasr yang bermaksud pertolongan Allah dan kemenangan."],
  ["hafazan", "mcq", "Surah Al-Asr mengingatkan manusia supaya…", ["beriman, beramal soleh dan berpesan-pesan dengan kebenaran serta kesabaran", "mengumpul harta sebanyak-banyaknya", "bermain sepanjang masa", "tidak perlu solat"], 0, "Surah Al-Asr menyatakan manusia dalam kerugian kecuali yang beriman, beramal soleh dan berpesan dengan kebenaran serta kesabaran."],
  ["tajwid", "mcq", "Nun sakinah atau tanwin bertemu huruf Ba (ب) hukumnya…", ["Iqlab", "Izhar", "Idgham", "Ikhfa"], 0, "Iqlab berlaku apabila nun sakinah atau tanwin bertemu Ba; bunyinya ditukar menjadi mim yang samar."],
  ["tajwid", "mcq", "Huruf-huruf Izhar Halqi ialah…", ["ء ه ع ح غ خ", "ي ن م و", "قطب جد", "ا و ي"], 0, "Enam huruf Izhar Halqi ialah hamzah, ha, ain, ha (besar), ghain dan kha."],
  ["tajwid", "fill", "Mad Asli dibaca sepanjang ____ harakat.", ["Dua", "Empat", "Lima", "Enam"], 0, "Mad Asli (mad tabii) dibaca dua harakat."],
  ["tajwid", "mcq", "Huruf-huruf Qalqalah ialah…", ["قطب جد", "ء ه ع ح غ خ", "ي ن م و", "ل ر"], 0, "Huruf Qalqalah ada lima: qaf, ta (tebal), ba, jim dan dal."],
  ["tajwid", "mcq", "Idgham Bighunnah berlaku apabila nun sakinah atau tanwin bertemu huruf…", ["ي ن م و", "ل ر", "ب", "ء ه ع ح غ خ"], 0, "Huruf Idgham Bighunnah ialah ya, nun, mim dan wau; dibaca dengan dengung."],
  ["tajwid", "match", "Padankan hukum tajwid dengan penerangannya yang betul:", ["Iqlab — bunyi nun ditukar menjadi mim apabila bertemu Ba", "Izhar — bunyi nun ditukar menjadi mim", "Qalqalah — bunyi nun dibaca jelas tanpa dengung", "Mad Asli — bacaan dilantunkan"], 0, "Iqlab bermaksud menukar bunyi nun sakinah atau tanwin menjadi mim apabila bertemu Ba."],
  ["tajwid", "mcq", "Hukum Ikhfa Hakiki dibaca dengan cara…", ["bunyi nun disamarkan dan didengungkan", "bunyi nun dibaca jelas", "bunyi nun ditukar menjadi mim", "bacaan dipanjangkan enam harakat"], 0, "Ikhfa bermaksud menyembunyikan bunyi nun dengan dengung apabila bertemu huruf-huruf ikhfa."],
  ["tajwid", "mcq", "Mad Wajib Muttasil berlaku apabila mad bertemu hamzah…", ["dalam satu perkataan yang sama", "dalam dua perkataan berlainan", "di akhir ayat sahaja", "tanpa sebarang hamzah"], 0, "Mad Wajib Muttasil ialah mad dan hamzah berada dalam satu perkataan, dibaca empat atau lima harakat."],
  ["tajwid", "fill", "Mim sakinah bertemu huruf Ba (ب) hukumnya ____.", ["Ikhfa Syafawi", "Izhar Syafawi", "Idgham Mimi", "Iqlab"], 0, "Mim sakinah bertemu Ba ialah Ikhfa Syafawi, dibaca samar dengan dengung di bibir."],
  ["adab-quran", "mcq", "Sebelum membaca al-Quran, amalan yang paling utama ialah…", ["berwuduk dan membaca taawuz serta basmalah", "bermain dahulu", "membaca sambil berbaring dan makan", "membuka mushaf dengan tangan kiri"], 0, "Kita digalakkan berwuduk, duduk tertib, membaca taawuz dan basmalah sebelum membaca al-Quran."],
  ["adab-quran", "mcq", "Cara memegang mushaf al-Quran yang beradab ialah…", ["pegang dengan hormat menggunakan tangan kanan dan tidak meletakkannya di lantai", "campak di atas meja", "letak di bawah buku lain", "pegang sambil makan"], 0, "Mushaf dimuliakan: dipegang dengan tangan kanan dan diletakkan di tempat yang tinggi dan bersih."],
  ["adab-quran", "match", "Padankan adab membaca al-Quran dengan perbuatan yang betul:", ["Mendengar bacaan — diam dan beri perhatian", "Mendengar bacaan — berbual dengan kuat", "Memegang mushaf — letak di lantai", "Menyimpan mushaf — campak di rak"], 0, "Apabila ayat al-Quran dibacakan, kita hendaklah mendengar dengan diam dan penuh perhatian. (Surah Al-A'raf, ayat 204)"],
  ["adab-quran", "order", "Susun langkah sebelum membaca al-Quran mengikut tertib:", ["Berwuduk", "Duduk dengan tertib", "Membaca taawuz", "Membaca basmalah", "Mula membaca al-Quran"], -1, "Tertibnya: berwuduk, duduk tertib, membaca taawuz, membaca basmalah, kemudian mula membaca."],
  ["adab-quran", "mcq", "Mushaf al-Quran hendaklah disimpan…", ["di tempat yang tinggi, bersih dan selamat", "di lantai bilik", "di bawah bantal", "di dalam bakul sampah"], 0, "Mushaf disimpan di tempat yang tinggi dan bersih sebagai tanda memuliakan kalam Allah."],
  ["adab-quran", "fill", "Kita membaca taawuz untuk berlindung dengan Allah daripada ____.", ["syaitan yang direjam", "kawan yang baik", "guru", "hujan"], 0, "Taawuz bermaksud kita memohon perlindungan Allah daripada syaitan sebelum membaca al-Quran."],
  ["adab-quran", "mcq", "Apabila mendengar ayat al-Quran dibacakan, kita hendaklah…", ["dengar dengan diam dan penuh perhatian", "terus berbual", "main telefon", "ketawa dengan kuat"], 0, "Allah menyuruh kita mendengar dan diam apabila al-Quran dibacakan supaya kita mendapat rahmat. (Surah Al-A'raf, ayat 204)"],
];

const AQIDAH: Seed[] = [
  ["rukun-iman", "mcq", "Berapakah bilangan Rukun Iman?", ["5", "6", "7", "4"], 1, "Rukun Iman ada enam perkara."],
  ["rukun-iman", "order", "Susun Rukun Iman mengikut urutan:", ["Beriman kepada Allah", "Beriman kepada malaikat", "Beriman kepada kitab", "Beriman kepada rasul", "Beriman kepada hari kiamat", "Beriman kepada qada dan qadar"], -1, "Enam Rukun Iman: Allah, malaikat, kitab, rasul, hari kiamat, serta qada dan qadar."],
  ["rukun-iman", "fill", "Rukun Iman yang pertama ialah beriman kepada ____.", ["Allah", "malaikat", "kitab", "rasul"], 0, "Rukun Iman pertama ialah beriman kepada Allah."],
  ["rukun-iman", "mcq", "Beriman kepada qada dan qadar bermaksud…", ["yakin bahawa ketentuan Allah sama ada baik atau buruk adalah daripada Allah", "tidak perlu berusaha", "menyalahkan orang lain atas kesilapan sendiri", "tidak perlu berdoa"], 0, "Kita berusaha dan berdoa, kemudian yakin ketentuan Allah adalah yang terbaik."],
  ["rukun-islam", "mcq", "Berapakah bilangan Rukun Islam?", ["4", "5", "6", "7"], 1, "Rukun Islam ada lima perkara."],
  ["rukun-islam", "order", "Susun Rukun Islam mengikut urutan:", ["Mengucap dua kalimah syahadah", "Mendirikan solat", "Mengeluarkan zakat", "Berpuasa di bulan Ramadan", "Menunaikan haji bagi yang mampu"], -1, "Lima Rukun Islam bermula dengan syahadah dan diakhiri haji bagi yang berkemampuan."],
  ["rukun-islam", "mcq", "Rukun Islam yang kedua ialah…", ["mendirikan solat", "mengeluarkan zakat", "berpuasa", "menunaikan haji"], 0, "Rukun Islam kedua ialah mendirikan solat lima waktu."],
  ["rukun-islam", "fill", "Umat Islam wajib berpuasa pada bulan ____.", ["Ramadan", "Syawal", "Zulhijjah", "Rejab"], 0, "Puasa wajib dilaksanakan pada bulan Ramadan."],
  ["sifat-allah", "mcq", "Berapakah bilangan sifat wajib bagi Allah yang dipelajari dalam aqidah (Sifat 20)?", ["13", "20", "40", "99"], 1, "Sifat wajib Allah yang dipelajari ialah 20 sifat."],
  ["sifat-allah", "mcq", "Allah bersifat Wujud bermaksud…", ["Allah itu ada", "Allah itu tiada", "Allah itu sama dengan makhluk", "Allah itu lemah"], 0, "Wujud bermaksud Allah itu ada dan kewujudan-Nya nyata melalui ciptaan-Nya."],
  ["sifat-allah", "mcq", "Allah bersifat Qidam bermaksud…", ["sedia ada dan tiada permulaan", "baru dicipta", "akan berakhir", "berubah-ubah"], 0, "Qidam bermaksud Allah sedia ada sejak azali, tiada permulaan bagi-Nya."],
  ["sifat-allah", "mcq", "Allah bersifat Baqa bermaksud…", ["kekal selama-lamanya", "akan binasa", "bermula dan berakhir", "sama seperti makhluk"], 0, "Baqa bermaksud Allah kekal selama-lamanya dan tidak akan binasa."],
  ["sifat-allah", "match", "Padankan sifat Allah dengan maksudnya yang betul:", ["Wahdaniyah — Allah Maha Esa", "Wujud — Allah Maha Mengetahui", "Baqa — Allah Maha Berkuasa", "Qidam — Allah kekal"], 0, "Wahdaniyah bermaksud Allah Maha Esa, tiada sekutu bagi-Nya."],
  ["sifat-allah", "mcq", "Sifat Mukhalafatuhu lil Hawadith bermaksud Allah…", ["berbeza daripada makhluk-Nya", "sama dengan makhluk", "memerlukan bantuan makhluk", "berubah mengikut masa"], 0, "Allah berbeza daripada semua makhluk ciptaan-Nya dan tiada sesuatu pun yang menyamai-Nya."],
  ["sifat-allah", "fill", "Sifat Allah yang bermaksud Maha Berkuasa ialah ____.", ["Qudrat", "Iradat", "Ilmu", "Hayat"], 0, "Qudrat bermaksud Allah Maha Berkuasa atas segala sesuatu."],
  ["malaikat-rasul", "mcq", "Malaikat yang menyampaikan wahyu kepada para nabi ialah…", ["Jibril", "Mikail", "Israfil", "Izrail"], 0, "Malaikat Jibril menyampaikan wahyu Allah kepada para nabi dan rasul."],
  ["malaikat-rasul", "mcq", "Malaikat yang meniup sangkakala pada hari kiamat ialah…", ["Israfil", "Jibril", "Mikail", "Ridwan"], 0, "Malaikat Israfil ditugaskan meniup sangkakala."],
  ["malaikat-rasul", "mcq", "Malaikat yang mencabut nyawa manusia ialah…", ["Izrail", "Munkar", "Nakir", "Malik"], 0, "Malaikat Izrail ditugaskan mencabut nyawa makhluk dengan izin Allah."],
  ["malaikat-rasul", "match", "Padankan malaikat dengan tugasnya yang betul:", ["Mikail — menurunkan rezeki dan hujan", "Jibril — meniup sangkakala", "Israfil — mencabut nyawa", "Izrail — menyampaikan wahyu"], 0, "Malaikat Mikail ditugaskan mengurus rezeki termasuk menurunkan hujan."],
  ["malaikat-rasul", "mcq", "Rasul-rasul Ulul Azmi ialah…", ["Nuh, Ibrahim, Musa, Isa dan Muhammad", "Adam, Idris, Hud, Soleh dan Lut", "Yusuf, Ayub, Syuaib, Yunus dan Zakaria", "Ismail, Ishak, Yaakub, Harun dan Daud"], 0, "Lima rasul Ulul Azmi ialah Nabi Nuh, Ibrahim, Musa, Isa dan Muhammad SAW."],
  ["malaikat-rasul", "mcq", "Rasul yang pertama diutus kepada manusia ialah…", ["Nabi Nuh AS", "Nabi Adam AS", "Nabi Ibrahim AS", "Nabi Musa AS"], 0, "Nabi Adam AS ialah nabi pertama, manakala rasul pertama ialah Nabi Nuh AS."],
  ["malaikat-rasul", "fill", "Kitab Taurat diturunkan kepada Nabi ____.", ["Musa", "Isa", "Daud", "Muhammad"], 0, "Kitab Taurat diturunkan kepada Nabi Musa AS."],
  ["malaikat-rasul", "match", "Padankan kitab dengan rasul yang menerimanya:", ["Injil — Nabi Isa AS", "Taurat — Nabi Isa AS", "Zabur — Nabi Musa AS", "Al-Quran — Nabi Daud AS"], 0, "Kitab Injil diturunkan kepada Nabi Isa AS."],
  ["malaikat-rasul", "mcq", "Sifat wajib bagi rasul yang bermaksud benar ialah…", ["Siddiq", "Amanah", "Tabligh", "Fatanah"], 0, "Siddiq bermaksud rasul itu benar dalam perkataan dan perbuatan."],
  ["rukun-iman", "mcq", "Kitab terakhir yang diturunkan Allah ialah…", ["Al-Quran", "Taurat", "Injil", "Zabur"], 0, "Al-Quran ialah kitab terakhir, diturunkan kepada Nabi Muhammad SAW."],
  ["sifat-allah", "mcq", "Allah bersifat Ilmu bermaksud…", ["Allah Maha Mengetahui segala sesuatu", "Allah Maha Berkuasa", "Allah Maha Mendengar", "Allah Maha Melihat"], 0, "Ilmu bermaksud Allah Maha Mengetahui segala yang nyata dan tersembunyi."],
];

const IBADAH: Seed[] = [
  ["wudhu", "mcq", "Perkara yang membatalkan wudhu ialah…", ["keluar sesuatu daripada qubul atau dubur", "makan nasi", "bercakap dengan kawan", "tersenyum"], 0, "Wudhu batal apabila keluar sesuatu daripada qubul atau dubur, hilang akal, atau menyentuh kemaluan dengan tapak tangan."],
  ["wudhu", "order", "Susun rukun wudhu mengikut tertib:", ["Niat", "Basuh muka", "Basuh kedua-dua tangan hingga ke siku", "Sapu sebahagian kepala", "Basuh kedua-dua kaki hingga ke buku lali"], -1, "Rukun wudhu mesti dilakukan dengan tertib: niat, muka, tangan, kepala, kaki, dan tertib itu sendiri."],
  ["wudhu", "mcq", "Berapakah bilangan rukun wudhu?", ["5", "6", "7", "4"], 1, "Rukun wudhu ada enam termasuk tertib."],
  ["wudhu", "fill", "Wudhu dimulakan dengan ____ kerana Allah.", ["niat", "basuh kaki", "doa tidur", "makan"], 0, "Wudhu dimulakan dengan niat kerana Allah dan membaca basmalah."],
  ["solat", "mcq", "Berapakah bilangan solat fardu dalam sehari semalam?", ["3 waktu", "4 waktu", "5 waktu", "6 waktu"], 2, "Solat fardu ada lima waktu: Subuh, Zuhur, Asar, Maghrib dan Isyak."],
  ["solat", "mcq", "Solat Maghrib mempunyai berapa rakaat?", ["2 rakaat", "3 rakaat", "4 rakaat", "5 rakaat"], 1, "Solat Maghrib ialah tiga rakaat."],
  ["solat", "order", "Susun waktu solat fardu dalam sehari:", ["Subuh", "Zuhur", "Asar", "Maghrib", "Isyak"], -1, "Urutan solat fardu: Subuh, Zuhur, Asar, Maghrib dan Isyak."],
  ["solat", "mcq", "Yang manakah BUKAN syarat sah solat?", ["Memakai pakaian baru", "Suci daripada hadas", "Menghadap kiblat", "Menutup aurat"], 0, "Syarat sah solat termasuk suci daripada hadas, masuk waktu, menghadap kiblat dan menutup aurat; pakaian baharu bukan syaratnya."],
  ["solat", "fill", "Solat berjemaah pahalanya ____ kali ganda berbanding solat bersendirian.", ["27", "2", "5", "10"], 0, "Nabi SAW menyatakan solat berjemaah lebih utama 27 darjat berbanding solat bersendirian. (Riwayat Bukhari & Muslim)"],
  ["solat", "mcq", "Rukun solat yang pertama ialah…", ["niat", "rukuk", "sujud", "salam"], 0, "Solat dimulakan dengan niat, diikuti takbiratulihram."],
  ["solat", "match", "Padankan solat dengan bilangan rakaatnya yang betul:", ["Isyak — 4 rakaat", "Subuh — 4 rakaat", "Maghrib — 2 rakaat", "Zuhur — 3 rakaat"], 0, "Solat Isyak ialah empat rakaat."],
  ["puasa", "mcq", "Puasa yang wajib bagi umat Islam dilaksanakan pada bulan…", ["Ramadan", "Syawal", "Muharam", "Zulhijjah"], 0, "Puasa wajib ialah puasa bulan Ramadan."],
  ["puasa", "mcq", "Perkara yang membatalkan puasa ialah…", ["makan dan minum dengan sengaja", "tidur pada waktu siang", "bercakap dengan kawan", "membaca al-Quran"], 0, "Makan atau minum dengan sengaja pada waktu siang membatalkan puasa."],
  ["puasa", "fill", "Makan sebelum waktu Subuh bagi orang yang berpuasa dipanggil ____.", ["sahur", "berbuka", "moreh", "jamuan"], 0, "Sahur ialah makan sebelum terbit fajar dan disunatkan melambatkannya."],
  ["puasa", "mcq", "Adab berbuka puasa yang disunatkan ialah…", ["menyegerakan berbuka apabila masuk waktu Maghrib", "melambatkan berbuka hingga Isyak", "tidak membaca doa", "makan berlebihan hingga sakit"], 0, "Disunatkan menyegerakan berbuka dan memulakannya dengan kurma atau air."],
  ["puasa", "mcq", "Puasa bermaksud menahan diri daripada makan, minum dan perkara yang membatalkan puasa dari…", ["terbit fajar hingga terbenam matahari", "tengah hari hingga malam", "Subuh hingga Zuhur", "Maghrib hingga Subuh"], 0, "Puasa ialah menahan diri dari terbit fajar (Subuh) hingga terbenam matahari (Maghrib)."],
  ["zakat", "mcq", "Zakat fitrah dikeluarkan…", ["pada bulan Ramadan sebelum solat sunat Aidilfitri", "pada bulan Zulhijjah", "setiap hari Jumaat", "selepas solat Aidiladha"], 0, "Zakat fitrah dikeluarkan pada bulan Ramadan, sebelum solat sunat Aidilfitri."],
  ["zakat", "mcq", "Nisab zakat emas ialah seberat…", ["85 gram", "50 gram", "100 gram", "200 gram"], 0, "Nisab zakat emas ialah 85 gram (20 mithqal) dan kadar zakatnya 2.5 peratus."],
  ["zakat", "match", "Padankan jenis zakat dengan penerangannya yang betul:", ["Zakat fitrah — zakat diri yang dikeluarkan dengan makanan asasi pada bulan Ramadan", "Zakat emas — dikeluarkan setiap minggu", "Zakat fitrah — hanya untuk orang kaya yang mempunyai emas", "Zakat perniagaan — dikeluarkan sebelum solat Aidilfitri sahaja"], 0, "Zakat fitrah ialah zakat diri berupa makanan asasi yang dikeluarkan pada bulan Ramadan."],
  ["zakat", "mcq", "Berapakah bilangan golongan asnaf penerima zakat?", ["7 golongan", "8 golongan", "9 golongan", "6 golongan"], 1, "Asnaf zakat ada lapan golongan, termasuk fakir, miskin dan amil."],
  ["zakat", "fill", "Zakat membersihkan ____ dan menyucikan jiwa orang yang mengeluarkannya.", ["harta", "pakaian", "rumah", "kenderaan"], 0, "Zakat membersihkan harta dan menyuburkannya dengan keberkatan Allah."],
  ["haji", "mcq", "Ibadah haji dilaksanakan pada bulan…", ["Zulhijjah", "Ramadan", "Syawal", "Muharam"], 0, "Kemuncak ibadah haji berlaku pada bulan Zulhijjah."],
  ["haji", "mcq", "Wukuf di Padang Arafah dilaksanakan pada…", ["9 Zulhijjah", "1 Zulhijjah", "10 Muharam", "27 Ramadan"], 0, "Wukuf di Arafah pada 9 Zulhijjah ialah rukun haji yang paling utama."],
  ["haji", "mcq", "Yang manakah rukun haji?", ["Wukuf di Arafah", "Melontar jamrah sahaja tanpa wukuf", "Membeli cenderamata", "Ziarah kubur"], 0, "Rukun haji termasuk niat ihram, wukuf di Arafah, tawaf, saie, bercukur atau bergunting, dan tertib."],
  ["haji", "match", "Padankan istilah haji dengan maksudnya yang betul:", ["Tawaf — mengelilingi Kaabah sebanyak tujuh kali", "Saie — mengelilingi Kaabah", "Wukuf — berlari antara Safa dan Marwah", "Ihram — melontar batu"], 0, "Tawaf ialah mengelilingi Kaabah sebanyak tujuh pusingan."],
  ["haji", "mcq", "Saie ialah berjalan dan berlari-lari anak di antara…", ["Bukit Safa dan Bukit Marwah", "Makkah dan Madinah", "Arafah dan Mina", "Kaabah dan Masjid Nabawi"], 0, "Saie dilakukan di antara Safa dan Marwah sebanyak tujuh kali."],
];

const SIRAH: Seed[] = [
  ["kelahiran", "mcq", "Nabi Muhammad SAW dilahirkan pada tahun yang dikenali sebagai…", ["Tahun Gajah", "Tahun Hijrah", "Tahun Kemenangan", "Tahun Dukacita"], 0, "Nabi SAW dilahirkan pada Tahun Gajah, tahun tentera bergajah Abrahah datang ke Makkah."],
  ["kelahiran", "mcq", "Ibu Nabi Muhammad SAW bernama…", ["Aminah binti Wahab", "Khadijah binti Khuwailid", "Halimah as-Sa'diyah", "Fatimah binti Asad"], 0, "Ibu Nabi SAW ialah Aminah binti Wahab."],
  ["kelahiran", "mcq", "Bapa Nabi Muhammad SAW bernama…", ["Abdullah bin Abdul Muttalib", "Abu Talib", "Abdul Muttalib", "Hamzah bin Abdul Muttalib"], 0, "Bapa Nabi SAW ialah Abdullah bin Abdul Muttalib, yang wafat sebelum Baginda dilahirkan."],
  ["kelahiran", "mcq", "Wanita yang menyusukan Nabi Muhammad SAW semasa kecil ialah…", ["Halimah as-Sa'diyah", "Aminah binti Wahab", "Khadijah binti Khuwailid", "Aisyah binti Abu Bakar"], 0, "Halimah as-Sa'diyah ialah ibu susuan Nabi SAW di perkampungan Bani Saad."],
  ["kelahiran", "fill", "Nabi Muhammad SAW dilahirkan di kota ____.", ["Makkah", "Madinah", "Taif", "Yaman"], 0, "Nabi SAW dilahirkan di Makkah."],
  ["kelahiran", "mcq", "Selepas datuk Nabi SAW, Abdul Muttalib, wafat, Baginda dijaga oleh…", ["bapa saudaranya, Abu Talib", "Abu Bakar", "Umar bin al-Khattab", "Bilal bin Rabah"], 0, "Abu Talib, bapa saudara Nabi SAW, menjaga Baginda selepas Abdul Muttalib wafat."],
  ["kenabian", "mcq", "Wahyu pertama diturunkan kepada Nabi Muhammad SAW di…", ["Gua Hira", "Gua Thur", "Masjid Quba", "Padang Arafah"], 0, "Wahyu pertama turun di Gua Hira di Jabal Nur."],
  ["kenabian", "mcq", "Ayat yang pertama diturunkan kepada Nabi Muhammad SAW ialah…", ["Surah Al-Alaq ayat 1 hingga 5", "Surah Al-Fatihah", "Surah Al-Ikhlas", "Surah Al-Baqarah ayat 1"], 0, "Wahyu pertama ialah Surah Al-Alaq ayat 1 hingga 5 yang bermula dengan perintah membaca."],
  ["kenabian", "mcq", "Nabi Muhammad SAW menerima wahyu pertama ketika berumur…", ["40 tahun", "25 tahun", "30 tahun", "50 tahun"], 0, "Baginda dilantik menjadi nabi dan rasul pada usia 40 tahun."],
  ["kenabian", "match", "Padankan peristiwa dengan penerangannya yang betul:", ["Israk dan Mikraj — perjalanan malam Nabi SAW dan kewajipan solat lima waktu", "Israk dan Mikraj — peperangan pertama Islam", "Hijrah — peristiwa turunnya wahyu pertama", "Fathu Makkah — peristiwa Nabi SAW menyusu"], 0, "Dalam peristiwa Israk dan Mikraj, solat lima waktu difardukan ke atas umat Islam."],
  ["kenabian", "mcq", "Wanita pertama yang beriman kepada Nabi Muhammad SAW ialah…", ["Khadijah binti Khuwailid", "Aisyah binti Abu Bakar", "Fatimah binti Muhammad", "Halimah as-Sa'diyah"], 0, "Khadijah binti Khuwailid ialah orang pertama yang beriman dan menyokong dakwah Baginda."],
  ["kenabian", "fill", "Malaikat yang menyampaikan wahyu kepada Nabi Muhammad SAW ialah Malaikat ____.", ["Jibril", "Mikail", "Israfil", "Izrail"], 0, "Malaikat Jibril menyampaikan wahyu kepada Nabi SAW."],
  ["hijrah", "mcq", "Peristiwa hijrah Nabi Muhammad SAW ke Madinah berlaku pada tahun…", ["1 Hijrah (622 Masihi)", "5 Hijrah", "10 Hijrah", "40 Hijrah"], 0, "Hijrah berlaku pada tahun 1 Hijrah, bersamaan 622 Masihi, dan menjadi permulaan kalendar Islam."],
  ["hijrah", "mcq", "Sahabat yang menemani Nabi Muhammad SAW berhijrah ialah…", ["Abu Bakar as-Siddiq", "Umar bin al-Khattab", "Ali bin Abi Talib", "Uthman bin Affan"], 0, "Abu Bakar as-Siddiq menemani Nabi SAW dalam perjalanan hijrah."],
  ["hijrah", "mcq", "Semasa berhijrah, Nabi Muhammad SAW dan Abu Bakar bersembunyi di…", ["Gua Thur", "Gua Hira", "Masjid Nabawi", "Bukit Uhud"], 0, "Baginda berdua bersembunyi di Gua Thur selama tiga malam."],
  ["hijrah", "order", "Susun peristiwa hijrah mengikut urutan:", ["Nabi SAW dan Abu Bakar keluar dari Makkah", "Bersembunyi di Gua Thur", "Tiba di Quba", "Membina Masjid Quba", "Tiba di Madinah"], -1, "Perjalanan hijrah melalui Gua Thur dan Quba sebelum Baginda tiba di Madinah."],
  ["hijrah", "mcq", "Masjid pertama yang dibina dalam sejarah Islam ialah…", ["Masjid Quba", "Masjid Nabawi", "Masjidil Haram", "Masjid al-Aqsa"], 0, "Masjid Quba diasaskan semasa hijrah dan ialah masjid pertama dibina dalam Islam."],
  ["hijrah", "match", "Padankan gelaran dengan maksudnya yang betul:", ["Muhajirin — orang Islam yang berhijrah dari Makkah ke Madinah", "Ansar — orang Islam yang berhijrah dari Makkah", "Muhajirin — penduduk asal Madinah", "Ansar — tentera bergajah"], 0, "Muhajirin berhijrah dari Makkah, manakala Ansar ialah penduduk Madinah yang membantu mereka."],
  ["ghazwah", "mcq", "Peperangan pertama dalam Islam ialah Perang…", ["Badar", "Uhud", "Khandak", "Tabuk"], 0, "Perang Badar berlaku pada tahun 2 Hijrah dan dimenangi umat Islam."],
  ["ghazwah", "mcq", "Dalam Perang Uhud, pasukan pemanah Islam meninggalkan tempat mereka kerana…", ["menyangka peperangan telah tamat dan turun mengambil harta rampasan", "disuruh oleh Nabi SAW", "kehabisan anak panah", "hujan lebat"], 0, "Pasukan pemanah turun dari bukit sebelum arahan, menyebabkan keadaan peperangan berubah."],
  ["ghazwah", "mcq", "Cadangan menggali parit dalam Perang Khandak dikemukakan oleh…", ["Salman al-Farisi", "Abu Bakar as-Siddiq", "Khalid al-Walid", "Hamzah bin Abdul Muttalib"], 0, "Salman al-Farisi mencadangkan strategi parit yang digunakan di Parsi."],
  ["ghazwah", "fill", "Perang ____ dikenali juga sebagai Perang Ahzab kerana parit digali mengelilingi Madinah.", ["Khandak", "Badar", "Uhud", "Hunayn"], 0, "Perang Khandak (Ahzab) berlaku pada tahun 5 Hijrah."],
  ["ghazwah", "mcq", "Pembukaan Kota Makkah (Fathu Makkah) berlaku pada tahun…", ["8 Hijrah", "2 Hijrah", "5 Hijrah", "11 Hijrah"], 0, "Fathu Makkah pada tahun 8 Hijrah berlaku hampir tanpa pertumpahan darah dan Nabi SAW memberi kemaafan umum."],
  ["wafat", "mcq", "Nabi Muhammad SAW wafat di kota…", ["Madinah", "Makkah", "Taif", "Tabuk"], 0, "Nabi SAW wafat di Madinah pada tahun 11 Hijrah."],
  ["wafat", "order", "Susun peristiwa akhir hayat Nabi Muhammad SAW mengikut urutan:", ["Nabi SAW menunaikan Haji Wada", "Nabi SAW menyampaikan khutbah terakhir di Arafah", "Nabi SAW kembali ke Madinah", "Nabi SAW wafat di Madinah"], -1, "Haji Wada dan khutbah terakhir berlaku sebelum Baginda kembali ke Madinah dan wafat di sana."],
  ["wafat", "match", "Padankan peristiwa dengan penerangannya yang betul:", ["Haji Wada — haji terakhir Nabi Muhammad SAW", "Haji Wada — peperangan terakhir Nabi SAW", "Fathu Makkah — haji terakhir Nabi SAW", "Hijrah — kewafatan Nabi SAW"], 0, "Haji Wada ialah haji terakhir Nabi SAW pada tahun 10 Hijrah."],
];

const ADAB_FRESH: Seed[] = [
  ["adab-allah", "fill", "Apabila menerima nikmat, kita mengucapkan ____ sebagai tanda syukur kepada Allah.", ["alhamdulillah", "astaghfirullah sahaja tanpa syukur", "tidak perlu berkata apa-apa", "subhanallah sahaja"], 0, "Bersyukur bermula dengan mengucapkan alhamdulillah atas nikmat Allah. (Surah Ibrahim, ayat 7)"],
  ["adab-allah", "match", "Padankan akhlak terpuji dengan maksudnya yang betul:", ["Sabar — tenang dan tidak putus asa apabila menghadapi kesusahan", "Syukur — marah apabila susah", "Ikhlas — berbuat baik kerana mahu dipuji", "Tawakal — tidak perlu berusaha"], 0, "Sabar ialah tenang menghadapi ujian dan terus berusaha."],
  ["adab-allah", "order", "Susun adab berdoa mengikut tertib:", ["Memuji Allah dan berselawat ke atas Nabi SAW", "Mengangkat kedua-dua tangan", "Memohon hajat dengan rendah hati", "Menutup doa dengan selawat dan amin"], -1, "Doa dimulakan dengan pujian kepada Allah dan selawat, kemudian memohon hajat dan ditutup dengan selawat."],
  ["adab-ibubapa", "mcq", "Apabila ibu atau bapa memanggil kita, sikap yang terpuji ialah…", ["menyahut dengan sopan dan segera datang", "buat tidak dengar", "menjawab dengan suara kasar", "berlari bersembunyi"], 0, "Menyahut panggilan ibu bapa dengan sopan ialah tanda taat dan hormat."],
  ["adab-ibubapa", "fill", "Allah menyuruh kita bercakap dengan ibu bapa menggunakan perkataan yang ____.", ["mulia", "kasar", "kuat", "sindir"], 0, "Allah melarang berkata kasar kepada ibu bapa dan menyuruh bercakap dengan perkataan yang mulia. (Surah Al-Isra, ayat 23)"],
  ["adab-guru", "mcq", "Adab semasa guru sedang mengajar ialah…", ["dengar dengan perhatian, catat isi penting dan bertanya dengan sopan", "berbual dengan kawan", "main telefon", "tidur di kelas"], 0, "Mendengar dan mencatat semasa guru mengajar ialah adab menuntut ilmu."],
  ["adab-guru", "match", "Padankan adab terhadap guru dengan perbuatan yang betul:", ["Bertemu guru — beri salam dan senyum", "Bertemu guru — buat tidak nampak", "Guru bertanya — jawab dengan kasar", "Guru mengajar — buat bising"], 0, "Memberi salam dan senyum apabila bertemu guru ialah adab murid yang baik."],
  ["adab-guru", "order", "Susun adab bertanya kepada guru mengikut tertib:", ["Angkat tangan", "Tunggu giliran", "Tanya soalan dengan sopan", "Ucap terima kasih"], -1, "Adab bertanya: angkat tangan, tunggu giliran, tanya dengan sopan, kemudian ucap terima kasih."],
  ["adab-guru", "mcq", "Apabila guru masuk ke kelas, murid hendaklah…", ["berdiri, memberi salam dan duduk dengan tertib", "terus bermain", "bercakap dengan kuat", "keluar kelas"], 0, "Menghormati guru ialah adab yang dituntut dalam Islam."],
  ["adab-kawan", "mcq", "Kawan kamu terjatuh dan lututnya luka. Apakah yang patut kamu buat?", ["Tolong dia bangun dan panggil guru atau orang dewasa", "Ketawakan dia", "Ambil gambar dia menangis", "Lari tinggalkan dia"], 0, "Tolong-menolong dalam kebaikan ialah perintah Allah. (Surah Al-Ma'idah, ayat 2)"],
  ["adab-kawan", "fill", "Orang beriman hendaklah berkata perkataan yang ____ atau diam.", ["baik", "kasar", "sindir", "bohong"], 0, "Nabi SAW mengajar orang beriman berkata yang baik atau diam. (Riwayat Bukhari & Muslim)"],
  ["adab-kawan", "match", "Padankan akhlak terhadap kawan dengan maksudnya yang betul:", ["Pemaaf — memaafkan kesalahan kawan dan tidak berdendam", "Pemurah — suka mengambil barang kawan", "Jujur — suka menipu kawan", "Amanah — menyebarkan rahsia kawan"], 0, "Pemaaf ialah akhlak yang dipuji Allah. (Surah Ali Imran, ayat 134)"],
  ["adab-alam", "mcq", "Apabila nampak sampah di kawasan sekolah, sikap yang terpuji ialah…", ["kutip dan buang ke dalam tong sampah", "sepak sampah itu", "biarkan sahaja", "pijak sampah itu"], 0, "Menjaga kebersihan alam ialah tanggungjawab kita dan Allah melarang membuat kerosakan di bumi. (Surah Al-A'raf, ayat 56)"],
  ["adab-alam", "mcq", "Sikap yang terpuji terhadap haiwan ialah…", ["beri makan dan air serta tidak menyakitinya", "balik batu ke arahnya", "tarik ekornya", "kurung dalam tempat gelap"], 0, "Berbuat baik kepada haiwan diberi pahala oleh Allah. (Riwayat Bukhari & Muslim)"],
];

// Soalan situasi akhlak yang dipetakan ke subjek Adab (topik mengikut kategori sifat)
const ADAB_MAP_IDS = ["akhlak-a1", "akhlak-a3", "akhlak-a6", "akhlak-i1", "akhlak-i6", "akhlak-i7", "akhlak-o7", "akhlak-o8", "akhlak-o1", "akhlak-o5", "akhlak-d1", "akhlak-d9", "akhlak-n1", "akhlak-n2"];

function adabTopicFor(id: string, category: string): string {
  if (id === "akhlak-o7") return "adab-guru";
  switch (category) {
    case "allah": return "adab-allah";
    case "rasul": return "adab-allah";
    case "ibubapa": return "adab-ibubapa";
    case "alam": return "adab-alam";
    default: return "adab-kawan";
  }
}

const ADAB_MAPPED: UpkkQuestion[] = AKHLAK_SCENARIO_QUESTIONS
  .filter((q) => ADAB_MAP_IDS.includes(q.id))
  .map((q) => ({
    id: `upkk-${q.id}`,
    subject: "adab" as const,
    topic: adabTopicFor(q.id, q.category),
    kind: "mcq" as const,
    prompt: q.scenario ?? q.prompt,
    options: [...q.options],
    answer: q.answer,
    explain: q.explain,
  }));

const JAWI_FRESH: Seed[] = [
  ["huruf", "mcq", "Huruf چ namanya…", ["Ca", "Jim", "Ha", "Kha"], 0, "چ ialah huruf Ca, huruf tambahan Melayu yang tiada dalam abjad Arab."],
  ["huruf", "mcq", "Huruf ڠ namanya…", ["Nga", "Fa", "Pa", "Ga"], 0, "ڠ ialah huruf Nga."],
  ["huruf", "fill", "Huruf saksi dalam tulisan Jawi ialah alif, wau dan ____.", ["ya", "ba", "mim", "lam"], 0, "Huruf saksi ialah alif (ا), wau (و) dan ya (ي)."],
  ["huruf", "mcq", "Kumpulan huruf tambahan Melayu yang tiada dalam abjad Arab ialah…", ["چ ڠ ڤ ݢ ۏ ڽ", "ا ب ت ث", "س ش ص ض", "ل م ن ه"], 0, "Ca, Nga, Pa, Ga, Va dan Nya ialah huruf khas untuk bunyi Melayu."],
  ["huruf", "match", "Padankan huruf Jawi dengan namanya yang betul:", ["ڤ — Pa", "چ — Nga", "ڠ — Ca", "ݢ — Pa"], 0, "ڤ ialah huruf Pa."],
  ["huruf", "order", "Susun huruf Jawi mengikut susunan abjad:", ["ا", "ب", "ت", "ث", "ج"], -1, "Susunan abjad bermula alif, ba, ta, sa, jim."],
  ["ejaan", "mcq", "Pilih ejaan Jawi yang BETUL bagi perkataan 'sekolah'.", ["سکوله", "سکولا", "اسکوله", "سكولاه"], 0, "سکوله dibaca 'sekolah'; bunyi h di akhir perkataan Melayu ditulis ه."],
  ["ejaan", "mcq", "Pilih ejaan Jawi yang BETUL bagi perkataan 'makan'.", ["ماکن", "مکن", "ماکان", "ماکنن"], 0, "ماکن ialah ejaan bagi 'makan'."],
  ["ejaan", "fill", "Perkataan بودق dibaca ____.", ["budak", "badak", "bedak", "budu"], 0, "بودق dibaca 'budak'; bunyi k di akhir ditulis qaf."],
  ["ejaan", "mcq", "Bunyi 'k' di akhir perkataan 'emak' ditulis dengan huruf…", ["Qaf (ق)", "Kaf (ک)", "Ga (ݢ)", "Fa (ف)"], 0, "Di hujung suku kata tertutup, bunyi k ditulis qaf: امق."],
  ["ejaan", "match", "Padankan ejaan Jawi dengan perkataan Ruminya yang betul:", ["ايکن — ikan", "جالن — makan", "ماکن — jalan", "روماه — ikan"], 0, "ايکن dibaca 'ikan'."],
  ["ejaan", "mcq", "Kata ganda 'budak-budak' ditulis dalam Jawi sebagai…", ["بودق٢", "بودق", "بودق بودق", "٢بودق"], 0, "Kata ganda penuh ditulis dengan angka ٢: بودق٢."],
  ["baca-tulis", "mcq", "Perkataan مات bermaksud…", ["mata", "kaki", "buku", "susu"], 0, "مات dibaca 'mata'."],
  ["baca-tulis", "mcq", "Perkataan سوک dibaca…", ["suka", "saku", "soko", "kasu"], 0, "سوک dibaca 'suka'."],
  ["baca-tulis", "fill", "Ayat علي ممباچ بوکو bermaksud: Ali ____ buku.", ["membaca", "menulis", "membeli", "meminjam"], 0, "ممباچ bermaksud membaca."],
  ["baca-tulis", "order", "Susun perkataan menjadi ayat 'Saya suka makan nasi':", ["ساي", "سوک", "ماکن", "ناسي"], -1, "Ayat Jawi dibaca dari kanan ke kiri: ساي سوک ماکن ناسي."],
  ["baca-tulis", "mcq", "Tulisan Jawi dibaca dari…", ["kanan ke kiri", "kiri ke kanan", "atas ke bawah", "tengah ke tepi"], 0, "Jawi ditulis dan dibaca dari kanan ke kiri."],
  ["baca-tulis", "mcq", "Perkataan مسجد dirumikan sebagai…", ["masjid", "masjad", "mesjid", "masjidi"], 0, "مسجد dirumikan sebagai 'masjid'."],
];

// Soalan ejaan/baca Jawi yang dibina daripada sifat akhlak terpuji
function rotate4(correct: string, distractors: readonly string[], pos: number): { options: string[]; answer: number } {
  const all = [correct, ...distractors];
  const shift = ((pos % 4) + 4) % 4;
  const options = all.map((_, i) => all[(i - shift + 4) % 4] as string);
  return { options, answer: shift };
}

function traitById(id: string) {
  return AKHLAK_TRAITS.find((t) => t.id === id);
}

const JAWI_TRAIT_QS: UpkkQuestion[] = (() => {
  const out: UpkkQuestion[] = [];
  const ejaanIds = ["syukur", "sabar", "jujur", "amanah"];
  ejaanIds.forEach((id, i) => {
    const t = traitById(id);
    if (!t) return;
    const extraTrait = AKHLAK_TRAITS[(AKHLAK_TRAITS.indexOf(t) + 7) % AKHLAK_TRAITS.length];
    const extra = extraTrait && extraTrait.jawi !== t.jawi ? extraTrait.jawi : "برسيه";
    const r = rotate4(t.jawi, [t.wrongJawi[0], t.wrongJawi[1], extra], i);
    out.push({
      id: `jawi-trait-ejaan-${t.id}`, subject: "jawi", topic: "ejaan", kind: "mcq",
      prompt: `Pilih ejaan Jawi yang BETUL bagi perkataan '${t.name}'.`,
      options: r.options, answer: r.answer,
      explain: `Ejaan yang betul ialah ${t.jawi} (${t.name}).`,
    });
  });
  const matchIds = ["rajin", "bersih"];
  matchIds.forEach((id, i) => {
    const t = traitById(id);
    if (!t) return;
    const others = AKHLAK_TRAITS.filter((x) => x.id !== t.id).slice(i * 3, i * 3 + 3).map((x) => x.name);
    const r = rotate4(t.name, others, i + 1);
    out.push({
      id: `jawi-trait-padan-${t.id}`, subject: "jawi", topic: "baca-tulis", kind: "match",
      prompt: `Padankan perkataan Jawi ${t.jawi} dengan bacaan Ruminya yang betul:`,
      options: r.options, answer: r.answer,
      explain: `${t.jawi} dibaca '${t.name}' — ${t.meaning}`,
    });
  });
  const bacaIds = ["pemurah", "adil"];
  bacaIds.forEach((id, i) => {
    const t = traitById(id);
    if (!t) return;
    const others = AKHLAK_TRAITS.filter((x) => x.id !== t.id).slice(i * 4 + 5, i * 4 + 8).map((x) => x.meaning);
    const r = rotate4(t.meaning, others, i + 2);
    out.push({
      id: `jawi-trait-baca-${t.id}`, subject: "jawi", topic: "baca-tulis", kind: "mcq",
      prompt: `Perkataan Jawi ${t.jawi} bermaksud…`,
      options: r.options, answer: r.answer,
      explain: `${t.jawi} (${t.name}) bermaksud: ${t.meaning}`,
    });
  });
  return out;
})();

const ARAB: Seed[] = [
  ["vocab-badan", "mcq", "Perkataan رأس bermaksud…", ["kepala", "mata", "tangan", "kaki"], 0, "رأس (ra's) bermaksud kepala."],
  ["vocab-badan", "mcq", "Perkataan عين bermaksud…", ["mata", "telinga", "hidung", "mulut"], 0, "عين ('ain) bermaksud mata."],
  ["vocab-badan", "fill", "Perkataan Arab bagi 'hidung' ialah ____.", ["أنف", "فم", "يد", "شعر"], 0, "أنف (anf) bermaksud hidung."],
  ["vocab-badan", "mcq", "Perkataan يد bermaksud…", ["tangan", "kaki", "rambut", "muka"], 0, "يد (yad) bermaksud tangan."],
  ["vocab-badan", "match", "Padankan perkataan Arab dengan maksudnya yang betul:", ["أذن — telinga", "عين — hidung", "فم — mata", "رجل — tangan"], 0, "أذن (udhun) bermaksud telinga."],
  ["vocab-badan", "mcq", "Perkataan شعر bermaksud…", ["rambut", "kepala", "hati", "muka"], 0, "شعر (sha'r) bermaksud rambut."],
  ["vocab-badan", "mcq", "Perkataan وجه bermaksud…", ["muka", "telinga", "kaki", "tangan"], 0, "وجه (wajh) bermaksud muka."],
  ["vocab-sekolah", "mcq", "Perkataan مدرسة bermaksud…", ["sekolah", "perpustakaan", "kelas", "pasar"], 0, "مدرسة (madrasah) bermaksud sekolah."],
  ["vocab-sekolah", "mcq", "Perkataan كتاب bermaksud…", ["buku", "pen", "beg", "kerusi"], 0, "كتاب (kitab) bermaksud buku."],
  ["vocab-sekolah", "fill", "Perkataan Arab bagi 'pen' ialah ____.", ["قلم", "كتاب", "كرسي", "فصل"], 0, "قلم (qalam) bermaksud pen."],
  ["vocab-sekolah", "mcq", "Perkataan معلم bermaksud…", ["guru", "murid", "pengetua", "pengawas"], 0, "معلم (mu'allim) bermaksud guru."],
  ["vocab-sekolah", "match", "Padankan perkataan Arab dengan maksudnya yang betul:", ["حقيبة — beg", "كتاب — pen", "سبورة — murid", "فصل — buku"], 0, "حقيبة (haqibah) bermaksud beg."],
  ["vocab-sekolah", "mcq", "Perkataan مكتبة bermaksud…", ["perpustakaan", "sekolah", "kantin", "padang"], 0, "مكتبة (maktabah) bermaksud perpustakaan."],
  ["vocab-sekolah", "mcq", "Perkataan طالب bermaksud…", ["murid", "guru", "kerani", "tukang kebun"], 0, "طالب (talib) bermaksud murid atau pelajar."],
  ["vocab-keluarga", "mcq", "Perkataan أب bermaksud…", ["bapa", "ibu", "datuk", "abang"], 0, "أب (ab) bermaksud bapa."],
  ["vocab-keluarga", "mcq", "Perkataan أم bermaksud…", ["ibu", "nenek", "kakak", "emak saudara"], 0, "أم (umm) bermaksud ibu."],
  ["vocab-keluarga", "fill", "Perkataan Arab bagi 'datuk' ialah ____.", ["جد", "أخ", "ابن", "عم"], 0, "جد (jadd) bermaksud datuk."],
  ["vocab-keluarga", "mcq", "Perkataan أخ bermaksud…", ["saudara lelaki", "saudara perempuan", "anak lelaki", "bapa saudara"], 0, "أخ (akh) bermaksud saudara lelaki."],
  ["vocab-keluarga", "match", "Padankan perkataan Arab dengan maksudnya yang betul:", ["بنت — anak perempuan", "ابن — anak perempuan", "أخت — bapa", "جدة — datuk"], 0, "بنت (bint) bermaksud anak perempuan."],
  ["vocab-keluarga", "mcq", "Perkataan جدة bermaksud…", ["nenek", "ibu", "datuk", "kakak"], 0, "جدة (jaddah) bermaksud nenek."],
  ["vocab-nombor", "mcq", "Perkataan واحد bermaksud nombor…", ["1", "2", "3", "10"], 0, "واحد (wahid) bermaksud satu."],
  ["vocab-nombor", "mcq", "Perkataan خمسة bermaksud nombor…", ["5", "6", "4", "7"], 0, "خمسة (khamsah) bermaksud lima."],
  ["vocab-nombor", "order", "Susun nombor Arab dari 1 hingga 5:", ["واحد", "اثنان", "ثلاثة", "أربعة", "خمسة"], -1, "Nombor 1 hingga 5: wahid, ithnan, thalathah, arba'ah, khamsah."],
  ["vocab-nombor", "order", "Susun nombor Arab dari 6 hingga 10:", ["ستة", "سبعة", "ثمانية", "تسعة", "عشرة"], -1, "Nombor 6 hingga 10: sittah, sab'ah, thamaniyah, tis'ah, 'asharah."],
  ["vocab-nombor", "mcq", "Perkataan عشرة bermaksud nombor…", ["10", "9", "8", "7"], 0, "عشرة ('asharah) bermaksud sepuluh."],
  ["vocab-nombor", "mcq", "Perkataan ثلاثة bermaksud nombor…", ["3", "2", "4", "5"], 0, "ثلاثة (thalathah) bermaksud tiga."],
];

const AMALI: Seed[] = [
  ["wudhu", "order", "Susun langkah mengambil wudhu mengikut tertib:", ["Niat dan membaca basmalah", "Basuh tangan, berkumur dan basuh hidung", "Basuh muka", "Basuh tangan hingga ke siku", "Sapu kepala dan basuh telinga", "Basuh kaki hingga ke buku lali"], -1, "Tertib wudhu mesti dijaga dari niat hingga membasuh kaki."],
  ["wudhu", "mcq", "Semasa membasuh muka dalam wudhu, kita hendaklah…", ["meratakan air ke seluruh muka", "membasuh dahi sahaja", "membasuh pipi sahaja", "tidak perlu meratakan air"], 0, "Seluruh muka mesti diratakan dengan air semasa berwudhu."],
  ["wudhu", "mcq", "Rukun menyapu kepala dalam wudhu ialah menyapu…", ["sebahagian kepala dengan air", "seluruh badan", "kaki", "tangan"], 0, "Rukunnya ialah menyapu sebahagian kepala dengan air."],
  ["wudhu", "fill", "Anggota wudhu disunatkan dibasuh sebanyak ____ kali.", ["tiga", "satu sahaja tanpa pengecualian", "lima", "tujuh"], 0, "Membasuh anggota wudhu tiga kali ialah sunnah; sekali yang rata sudah memadai rukun."],
  ["wudhu", "match", "Padankan anggota wudhu dengan cara membasuhnya yang betul:", ["Kaki — basuh hingga ke buku lali", "Tangan — basuh hingga ke bahu sahaja", "Muka — sapu sebahagian sahaja", "Kepala — basuh hingga ke siku"], 0, "Kaki dibasuh hingga ke buku lali."],
  ["rukun-solat", "order", "Susun rukun solat pada permulaan solat mengikut tertib:", ["Niat", "Takbiratulihram", "Membaca Surah Al-Fatihah", "Rukuk", "Iktidal", "Sujud"], -1, "Permulaan solat: niat, takbiratulihram, Al-Fatihah, rukuk, iktidal, kemudian sujud."],
  ["rukun-solat", "mcq", "Lafaz takbiratulihram ialah…", ["Allahu Akbar", "Assalamualaikum", "Subhanallah", "Alhamdulillah"], 0, "Takbiratulihram dilafazkan 'Allahu Akbar' sambil mengangkat kedua-dua tangan."],
  ["rukun-solat", "mcq", "Perbuatan rukuk yang betul ialah…", ["tunduk dengan tangan di lutut dan bertuma'ninah", "tunduk sambil berlari", "duduk di lantai", "berdiri tegak"], 0, "Rukuk dilakukan dengan tunduk, tangan di lutut, dan tenang seketika (tuma'ninah)."],
  ["rukun-solat", "mcq", "Sujud dilakukan dengan…", ["tujuh anggota menyentuh tempat sujud", "berdiri tegak", "duduk bersila", "tunduk separuh"], 0, "Sujud dengan dahi dan hidung, dua tangan, dua lutut dan dua kaki."],
  ["rukun-solat", "fill", "Bangun dari rukuk dan berdiri tegak semula dipanggil ____.", ["iktidal", "sujud", "tahiyat", "salam"], 0, "Iktidal ialah bangun dari rukuk dan berdiri tegak dengan tenang."],
  ["rukun-solat", "mcq", "Selepas sujud pertama, kita…", ["duduk antara dua sujud", "terus berdiri", "memberi salam", "rukuk semula"], 0, "Kita duduk antara dua sujud dengan tenang sebelum sujud kali kedua."],
  ["rukun-solat", "mcq", "Solat diakhiri dengan…", ["memberi salam ke kanan dan ke kiri", "rukuk sekali lagi", "terus bangun berjalan", "takbiratulihram"], 0, "Solat diakhiri dengan salam: Assalamualaikum warahmatullah ke kanan dan ke kiri."],
  ["bacaan", "mcq", "Bacaan semasa rukuk ialah…", ["Subhana rabbiyal 'azim", "Subhana rabbiyal a'la", "Sami'allahu liman hamidah", "Rabbighfirli"], 0, "Tasbih rukuk ialah 'Subhana rabbiyal 'azim' (Maha Suci Tuhanku Yang Maha Agung)."],
  ["bacaan", "mcq", "Bacaan semasa sujud ialah…", ["Subhana rabbiyal a'la", "Subhana rabbiyal 'azim", "Allahu Akbar sahaja", "Assalamualaikum"], 0, "Tasbih sujud ialah 'Subhana rabbiyal a'la' (Maha Suci Tuhanku Yang Maha Tinggi)."],
  ["bacaan", "fill", "Bacaan semasa iktidal: Sami'allahu liman ____.", ["hamidah", "akbar", "a'la", "azim"], 0, "Bacaan iktidal ialah 'Sami'allahu liman hamidah', diikuti 'Rabbana lakal hamd'."],
  ["bacaan", "mcq", "Bacaan semasa duduk antara dua sujud ialah…", ["Rabbighfirli warhamni", "Subhana rabbiyal 'azim", "Sami'allahu liman hamidah", "Allahu Akbar"], 0, "Bacaan duduk antara dua sujud bermula dengan 'Rabbighfirli' (Ya Tuhanku, ampunilah aku)."],
  ["bacaan", "match", "Padankan bacaan dengan tempatnya yang betul:", ["Tasbih rukuk — Subhana rabbiyal 'azim", "Tasbih sujud — Subhana rabbiyal 'azim", "Bacaan iktidal — Rabbighfirli", "Bacaan sujud — Sami'allahu liman hamidah"], 0, "Tasbih rukuk ialah Subhana rabbiyal 'azim."],
  ["bacaan", "mcq", "Surah yang wajib dibaca pada setiap rakaat solat ialah…", ["Surah Al-Fatihah", "Surah Al-Ikhlas", "Surah An-Nas", "Surah Al-Kawthar"], 0, "Membaca Surah Al-Fatihah ialah rukun solat pada setiap rakaat."],
  ["batal-solat", "mcq", "Perkara yang membatalkan solat ialah…", ["bercakap dengan sengaja selain bacaan solat", "batuk sekali", "bergerak sedikit untuk membetulkan saf", "menangis kerana takutkan Allah"], 0, "Bercakap dengan sengaja di luar bacaan solat membatalkan solat."],
  ["batal-solat", "mcq", "Solat terbatal apabila wudhu terbatal, contohnya…", ["keluar angin", "tersenyum", "mendengar azan", "melihat jam"], 0, "Apabila wudhu batal semasa solat, solat juga terbatal."],
  ["batal-solat", "fill", "Makan atau minum semasa solat ____ solat tersebut.", ["membatalkan", "menyempurnakan", "mempercepatkan", "tidak menjejaskan"], 0, "Makan atau minum dengan sengaja semasa solat membatalkan solat."],
  ["batal-solat", "mcq", "Meninggalkan satu rukun solat dengan sengaja menyebabkan solat…", ["tidak sah dan terbatal", "tetap sempurna", "bertambah pahalanya", "menjadi solat sunat"], 0, "Rukun solat mesti dilakukan semuanya; meninggalkannya dengan sengaja membatalkan solat."],
  ["batal-solat", "match", "Padankan perbuatan dengan hukumnya yang betul:", ["Ketawa terbahak-bahak semasa solat — membatalkan solat", "Senyum semasa solat — membatalkan solat", "Menangis kerana Allah — membatalkan solat", "Membetulkan saf dengan bergerak sedikit — membatalkan solat"], 0, "Ketawa terbahak-bahak membatalkan solat; senyum tidak membatalkannya."],
  ["batal-solat", "mcq", "Perbuatan yang membatalkan solat ialah…", ["memusingkan dada daripada arah kiblat", "mengangkat tangan semasa takbir", "membaca surah selepas Al-Fatihah", "duduk tahiyat"], 0, "Memusingkan dada dari kiblat membatalkan solat kerana menghadap kiblat ialah syarat sah solat."],
  ["wudhu", "mcq", "Selepas selesai berwudhu, disunatkan…", ["membaca doa selepas wudhu yang mengandungi kalimah syahadah", "terus makan", "berlari ke masjid", "tidur"], 0, "Doa selepas wudhu mengandungi syahadah dan permohonan supaya dijadikan dalam kalangan orang yang bertaubat dan bersuci. (Riwayat Muslim)"],
  ["rukun-solat", "mcq", "Tuma'ninah dalam solat bermaksud…", ["tenang seketika pada setiap rukun solat", "bergerak dengan cepat", "membaca dengan kuat", "solat tanpa bacaan"], 0, "Tuma'ninah ialah berhenti tenang seketika pada setiap rukun supaya solat sempurna."],
];

export const UPKK_QUESTIONS: UpkkQuestion[] = [
  ...expand("quran", QURAN),
  ...expand("aqidah", AQIDAH),
  ...expand("ibadah", IBADAH),
  ...expand("sirah", SIRAH),
  ...expand("adab", ADAB_FRESH),
  ...ADAB_MAPPED,
  ...expand("jawi", JAWI_FRESH),
  ...JAWI_TRAIT_QS,
  ...expand("arab", ARAB),
  ...expand("amali", AMALI),
];

export function upkkQuestionsFor(subject: UpkkSubjectId, topic?: string): UpkkQuestion[] {
  return UPKK_QUESTIONS.filter((q) => q.subject === subject && (topic === undefined || q.topic === topic));
}

function seededShuffle<T>(arr: readonly T[], seed: number): T[] {
  const out = [...arr];
  let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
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

export function buildUpkkSimulation(seed: number): UpkkQuestion[] {
  const subjects = UPKK_SUBJECTS.map((s) => s.id);
  const perSubject = subjects.map((id, i) => seededShuffle(upkkQuestionsFor(id), seed + i * 131));
  const picked: UpkkQuestion[] = [];
  let round = 0;
  while (picked.length < 40) {
    let added = false;
    for (const pool of perSubject) {
      const q = pool[round];
      if (q && picked.length < 40) {
        picked.push(q);
        added = true;
      }
    }
    if (!added) break;
    round++;
  }
  return seededShuffle(picked, seed + 7919);
}

export const UPKK_COUNTS: Record<UpkkSubjectId, number> = {
  quran: UPKK_QUESTIONS.filter((q) => q.subject === "quran").length,
  aqidah: UPKK_QUESTIONS.filter((q) => q.subject === "aqidah").length,
  ibadah: UPKK_QUESTIONS.filter((q) => q.subject === "ibadah").length,
  sirah: UPKK_QUESTIONS.filter((q) => q.subject === "sirah").length,
  adab: UPKK_QUESTIONS.filter((q) => q.subject === "adab").length,
  jawi: UPKK_QUESTIONS.filter((q) => q.subject === "jawi").length,
  arab: UPKK_QUESTIONS.filter((q) => q.subject === "arab").length,
  amali: UPKK_QUESTIONS.filter((q) => q.subject === "amali").length,
};
