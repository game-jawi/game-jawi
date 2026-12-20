// Data modul Amali Solat & Tajwid — Game Jawi v1.2.0.
// Bacaan solat: teks Arab piawai yang masyhur (Al-Fatihah dan bacaan rukun
// yang umum diajar di KAFA), Rumi dan maksud BM. Tajwid: contoh ayat hanya
// daripada surah lazim dalam modul Hafazan.

export interface Bacaan {
  id: string;
  title: string;
  arab: string;
  rumi: string;
  meaning: string;
}

export const BACAAN_SOLAT: Bacaan[] = [
  {
    id: "fatihah",
    title: "Surah Al-Fatihah",
    arab: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمَٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ",
    rumi: "Bismillahir rahmanir rahim. Alhamdu lillahi rabbil 'alamin. Ar-rahmanir rahim. Maliki yaumid-din. Iyyaka na'budu wa iyyaka nasta'in. Ihdinas siratal mustaqim. Siratal lazina an'amta 'alaihim, ghairil maghdubi 'alaihim wa lad-dallin.",
    meaning: "Dengan nama Allah Yang Maha Pemurah lagi Maha Penyayang. Segala puji bagi Allah, Tuhan sekalian alam. Yang Maha Pemurah lagi Maha Penyayang. Yang menguasai hari pembalasan. Hanya Engkau yang kami sembah dan hanya Engkau tempat kami memohon pertolongan. Tunjukilah kami jalan yang lurus. Jalan orang yang Engkau beri nikmat, bukan jalan orang yang dimurkai dan bukan jalan orang yang sesat.",
  },
  {
    id: "rukuk",
    title: "Bacaan Rukuk",
    arab: "سُبْحَانَ رَبِّيَ الْعَظِيمِ وَبِحَمْدِهِ",
    rumi: "Subhana rabbiyal 'azimi wa bihamdih.",
    meaning: "Maha Suci Tuhanku Yang Maha Agung, dan aku memuji-Nya.",
  },
  {
    id: "iktidal",
    title: "Bacaan Iktidal",
    arab: "سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ ۝ رَبَّنَا لَكَ الْحَمْدُ",
    rumi: "Sami'allahu liman hamidah. Rabbana lakal hamd.",
    meaning: "Allah mendengar orang yang memuji-Nya. Wahai Tuhan kami, bagi-Mu segala pujian.",
  },
  {
    id: "sujud",
    title: "Bacaan Sujud",
    arab: "سُبْحَانَ رَبِّيَ الْأَعْلَىٰ وَبِحَمْدِهِ",
    rumi: "Subhana rabbiyal a'la wa bihamdih.",
    meaning: "Maha Suci Tuhanku Yang Maha Tinggi, dan aku memuji-Nya.",
  },
  {
    id: "duduk",
    title: "Bacaan Duduk Antara Dua Sujud",
    arab: "رَبِّ اغْفِرْ لِي وَارْحَمْنِي وَاجْبُرْنِي وَارْفَعْنِي وَارْزُقْنِي وَاهْدِنِي وَعَافِنِي وَاعْفُ عَنِّي",
    rumi: "Rabbighfir li warhamni wajburni warfa'ni warzuqni wahdini wa 'afini wa'fu 'anni.",
    meaning: "Wahai Tuhanku, ampunilah aku, rahmatilah aku, cukupkanlah kekuranganku, angkatlah darjatku, rezekikanlah aku, tunjukilah aku, sihatkanlah aku dan maafkanlah aku.",
  },
  {
    id: "tahiyat",
    title: "Tahiyat Awal & Akhir (ringkas)",
    arab: "التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ ۝ السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ ۝ السَّلَامُ عَلَيْنَا وَعَلَىٰ عِبَادِ اللَّهِ الصَّالِحِينَ ۝ أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ",
    rumi: "At-tahiyyatul mubarakatus salawatut tayyibatu lillah. As-salamu 'alaika ayyuhan nabiyyu wa rahmatullahi wa barakatuh. As-salamu 'alaina wa 'ala 'ibadillahis salihin. Ash-hadu an la ilaha illallah, wa ash-hadu anna Muhammadan rasulullah.",
    meaning: "Segala penghormatan, keberkatan, rahmat dan kebaikan hanyalah milik Allah. Salam sejahtera ke atasmu wahai Nabi, dan rahmat Allah serta keberkatan-Nya. Salam sejahtera ke atas kami dan hamba-hamba Allah yang soleh. Aku bersaksi tiada Tuhan melainkan Allah, dan aku bersaksi Nabi Muhammad ialah Rasul Allah.",
  },
  {
    id: "selawat",
    title: "Selawat dalam Tahiyat Akhir",
    arab: "اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ ۝ كَمَا صَلَّيْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ ۝ وَبَارِكْ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ ۝ كَمَا بَارَكْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ ۝ فِي الْعَالَمِينَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
    rumi: "Allahumma salli 'ala Muhammad wa 'ala ali Muhammad, kama sallaita 'ala Ibrahim wa 'ala ali Ibrahim, wa barik 'ala Muhammad wa 'ala ali Muhammad, kama barakta 'ala Ibrahim wa 'ala ali Ibrahim, fil 'alamin innaka hamidum majid.",
    meaning: "Ya Allah, limpahkanlah selawat ke atas Nabi Muhammad dan keluarga Baginda, sebagaimana Engkau limpahkan selawat ke atas Nabi Ibrahim dan keluarganya. Dan limpahkanlah keberkatan ke atas Nabi Muhammad dan keluarganya, sebagaimana Engkau limpahkan keberkatan ke atas Nabi Ibrahim dan keluarganya. Di seluruh alam, sesungguhnya Engkau Maha Terpuji lagi Maha Mulia.",
  },
  {
    id: "salam",
    title: "Salam",
    arab: "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ",
    rumi: "As-salamu 'alaikum wa rahmatullah.",
    meaning: "Salam sejahtera dan rahmat Allah ke atas kamu semua.",
  },
];

export const WUDHU_STEPS: string[] = [
  "Niat berwudhu kerana Allah",
  "Basuh kedua-dua tapak tangan hingga pergelangan",
  "Kumur-kumur dan masukkan air ke hidung",
  "Basuh muka (dari dahi hingga dagu, telinga ke telinga)",
  "Basuh tangan hingga ke siku (kanan dahulu)",
  "Sapu sebahagian kepala",
  "Sapu kedua-dua telinga",
  "Basuh kaki hingga ke buku lali (kanan dahulu)",
  "Baca doa selepas wudhu",
];

export const WUDHU_RUKUN: string[] = [
  "Niat",
  "Basuh muka",
  "Basuh tangan hingga siku",
  "Sapu sebahagian kepala",
  "Basuh kaki hingga buku lali",
  "Tertib (mengikut urutan)",
];

export const WUDHU_SUNAT: string[] = [
  "Baca Bismillah pada awal wudhu",
  "Basuh tapak tangan",
  "Kumur-kumur",
  "Masukkan air ke hidung",
  "Sapu telinga",
  "Basuh anggota tiga kali",
  "Dahulukan anggota kanan",
  "Baca doa selepas wudhu",
];

export const BATAL_WUDHU: string[] = [
  "Keluar sesuatu dari qubul atau dubur (kencing, berak, kentut)",
  "Hilang akal (tidur nyenyak, pengsan, gila)",
  "Bersentuh kulit lelaki dan perempuan bukan mahram tanpa lapik",
  "Menyentuh kemaluan dengan tapak tangan tanpa lapik",
];

export const RUKUN_SOLAT: { name: string; bacaanId?: string; note: string }[] = [
  { name: "Niat", note: "Niat dalam hati ketika takbiratul ihram." },
  { name: "Berdiri bagi yang mampu", note: "Berdiri tegak menghadap kiblat." },
  { name: "Takbiratul Ihram", note: "Mengucap Allahu Akbar untuk memulakan solat." },
  { name: "Membaca Surah Al-Fatihah", bacaanId: "fatihah", note: "Dibaca pada setiap rakaat." },
  { name: "Rukuk dengan tomakninah", bacaanId: "rukuk", note: "Bongkok dengan belakang rata dan tenang seketika." },
  { name: "Iktidal dengan tomakninah", bacaanId: "iktidal", note: "Bangkit dari rukuk dan berdiri tegak seketika." },
  { name: "Sujud dua kali dengan tomakninah", bacaanId: "sujud", note: "Dahi, hidung, dua tapak tangan, dua lutut dan hujung jari kaki menyentuh tempat sujud." },
  { name: "Duduk antara dua sujud", bacaanId: "duduk", note: "Duduk dengan tenang antara sujud pertama dan kedua." },
  { name: "Duduk tahiyat akhir", note: "Duduk untuk membaca tahiyat akhir." },
  { name: "Membaca tahiyat akhir", bacaanId: "tahiyat", note: "Membaca tahiyat sehingga dua kalimah syahadah." },
  { name: "Selawat ke atas Nabi SAW", bacaanId: "selawat", note: "Membaca selawat dalam tahiyat akhir." },
  { name: "Salam pertama", bacaanId: "salam", note: "Mengucap salam ke kanan untuk menamatkan solat." },
  { name: "Tertib", note: "Melakukan rukun mengikut urutan yang betul." },
];

export const SYARAT_SAH_SOLAT: string[] = [
  "Beragama Islam",
  "Baligh dan berakal",
  "Suci daripada hadas kecil dan besar (berwudhu)",
  "Suci badan, pakaian dan tempat solat daripada najis",
  "Menutup aurat",
  "Menghadap kiblat",
  "Masuk waktu solat",
];

export const BATAL_SOLAT: string[] = [
  "Batal wudhu (contoh: kentut)",
  "Bercakap dengan sengaja selain bacaan solat",
  "Bergerak-gerak dengan banyak (tiga gerakan besar berturut-turut)",
  "Makan atau minum dengan sengaja",
  "Terbuka aurat dan tidak segera ditutup",
  "Tertawa terbahak-bahak",
  "Meninggalkan satu rukun solat dengan sengaja",
  "Berpaling dada daripada kiblat",
];

export interface AmaliScenario {
  id: string;
  situation: string;
  wrong: string;
  options: string[];
  answer: number;
  explain: string;
}

export const AMALI_SCENARIOS: AmaliScenario[] = [
  { id: "s1", situation: "Ahmad terus solat Zohor selepas bermain bola tanpa berwudhu.", wrong: "Solat tanpa wudhu", options: ["Teruskan solat, wudhu tidak penting", "Berwudhu dahulu, kemudian solat semula", "Lap muka sahaja dan teruskan", "Solat sambil duduk"], answer: 1, explain: "Suci daripada hadas ialah syarat sah solat. Solat tanpa wudhu tidak sah, jadi berwudhu dahulu dan solat semula." },
  { id: "s2", situation: "Fatimah rukuk dengan cepat seperti mematuk, tanpa berhenti seketika.", wrong: "Rukuk tanpa tomakninah", options: ["Tidak mengapa, yang penting rukuk", "Rukuk dengan tenang seketika (tomakninah) sebelum bangkit", "Rukuk dua kali", "Baca Fatihah semasa rukuk"], answer: 1, explain: "Tomakninah — tenang seketika dalam rukuk — ialah sebahagian rukun. Rukuk yang terlalu cepat tanpa tomakninah tidak sempurna." },
  { id: "s3", situation: "Semasa sujud, dahi Ali tidak menyentuh sejadah kerana dia sujud di atas bantal tebal.", wrong: "Dahi tidak kena tempat sujud", options: ["Teruskan, bantal lebih selesa", "Sujud di tempat yang rata supaya dahi dan hidung menyentuh tempat sujud", "Angkat kepala lebih tinggi", "Sujud sekali sahaja"], answer: 1, explain: "Sujud yang sah memerlukan dahi (dan anggota sujud lain) menyentuh tempat sujud. Bantal tebal menghalang dahi daripada menyentuh tempat sujud." },
  { id: "s4", situation: "Ketika solat, Aisyah bercakap dengan adiknya tentang kerja sekolah.", wrong: "Bercakap semasa solat", options: ["Tidak mengapa jika perlahan", "Solat batal — Aisyah perlu solat semula", "Teruskan solat dari tempat bercakap", "Cukup dengan sujud sahwi sahaja"], answer: 1, explain: "Bercakap dengan sengaja selain bacaan solat membatalkan solat. Aisyah perlu memulakan solat semula." },
  { id: "s5", situation: "Hasan terlupa membaca Al-Fatihah pada rakaat pertama dan terus rukuk.", wrong: "Tertinggal rukun Al-Fatihah", options: ["Tidak mengapa, Fatihah sunat sahaja", "Al-Fatihah ialah rukun — solat perlu diulang jika tertinggal dengan sengaja; jika terlupa, rakaat itu tidak dikira", "Baca Fatihah semasa sujud", "Ganti dengan surah lain"], answer: 1, explain: "Membaca Al-Fatihah ialah rukun solat pada setiap rakaat. Rukun yang tertinggal menjadikan rakaat itu tidak sah." },
  { id: "s6", situation: "Semasa solat, Omar bergerak ke kiri dan kanan berkali-kali membetulkan bajunya.", wrong: "Bergerak-gerak dengan banyak", options: ["Bergerak tiga gerakan besar berturut-turut membatalkan solat — Omar perlu solat semula", "Tidak mengapa, baju mesti kemas", "Cukup rukuk sekali lagi", "Baca doa dan teruskan"], answer: 0, explain: "Tiga gerakan besar yang berturut-turut membatalkan solat. Kita perlu khusyuk dan mengurangkan gerakan." },
  { id: "s7", situation: "Zahra solat Maghrib sebelum azan Maghrib berkumandang kerana mahu keluar bermain.", wrong: "Solat sebelum masuk waktu", options: ["Boleh, awal itu baik", "Solat tidak sah kerana belum masuk waktu — tunggu azan dahulu", "Cukup niat sahaja", "Solat dua rakaat sahaja"], answer: 1, explain: "Masuk waktu ialah syarat sah solat. Solat fardu sebelum waktunya tidak sah." },
  { id: "s8", situation: "Semasa wudhu, Bilal membasuh kaki dahulu, kemudian muka, kerana tergesa-gesa.", wrong: "Wudhu tidak tertib", options: ["Tidak mengapa, semua anggota basah", "Wudhu tidak sah kerana tertib ialah rukun — ulang mengikut urutan", "Basuh muka sekali lagi sahaja", "Cukup sapu kepala"], answer: 1, explain: "Tertib ialah rukun wudhu. Anggota mesti dibasuh mengikut urutan yang betul." },
  { id: "s9", situation: "Khadijah bersolat dengan telekung yang terdedah rambutnya dan dia tidak membetulkannya.", wrong: "Aurat terdedah", options: ["Teruskan solat", "Segera tutup aurat; jika dibiarkan, solat batal", "Tutup selepas solat", "Cukup dengan niat menutup"], answer: 1, explain: "Menutup aurat ialah syarat sah solat. Jika aurat terbuka, segera ditutup; membiarkannya membatalkan solat." },
  { id: "s10", situation: "Semasa iktidal, Yusuf terus sujud tanpa berdiri tegak seketika.", wrong: "Iktidal tanpa tomakninah", options: ["Tidak mengapa", "Berdiri tegak dengan tenang seketika (tomakninah) sebelum sujud", "Rukuk semula", "Baca Fatihah semasa iktidal"], answer: 1, explain: "Iktidal dengan tomakninah ialah rukun. Bangkit dan berdiri tegak seketika sebelum sujud." },
  { id: "s11", situation: "Maryam solat di atas lantai yang ada najis kucing tanpa membersihkannya.", wrong: "Tempat solat bernajis", options: ["Bersihkan najis dahulu atau solat di tempat yang suci", "Teruskan, najis sedikit sahaja", "Tutup najis dengan kaki", "Solat sambil berdiri atas kerusi"], answer: 0, explain: "Suci tempat solat daripada najis ialah syarat sah solat. Bersihkan dahulu atau berpindah ke tempat suci." },
  { id: "s12", situation: "Semasa tahiyat akhir, Ibrahim terus memberi salam tanpa membaca selawat.", wrong: "Tertinggal selawat dalam tahiyat akhir", options: ["Tidak mengapa, selawat sunat", "Selawat dalam tahiyat akhir ialah rukun — perlu dibaca sebelum salam", "Baca selawat selepas salam", "Ganti dengan doa lain"], answer: 1, explain: "Selawat ke atas Nabi SAW dalam tahiyat akhir ialah rukun solat menurut mazhab Syafie yang diamalkan di Malaysia." },
];

export type AmaliKind = "order" | "sort" | "scenario" | "bacaan";

export interface AmaliQuestion {
  id: string;
  kind: AmaliKind;
  topic: "wudhu" | "rukun-solat" | "bacaan" | "batal-solat";
  prompt: string;
  options?: string[];
  answer?: number;
  items?: string[];
  explain: string;
}

const RUKUN_NAMES = RUKUN_SOLAT.map((r) => r.name);

export const AMALI_QUESTIONS: AmaliQuestion[] = [
  { id: "am1", kind: "order", topic: "wudhu", prompt: "Susun langkah wudhu mengikut tertib yang betul.", items: ["Niat berwudhu", "Basuh muka", "Basuh tangan hingga siku", "Sapu sebahagian kepala", "Basuh kaki hingga buku lali"], explain: "Tertib wudhu: niat, muka, tangan hingga siku, sapu kepala, kemudian kaki hingga buku lali." },
  { id: "am2", kind: "order", topic: "rukun-solat", prompt: "Susun rukun solat ini mengikut urutan.", items: ["Niat", "Takbiratul Ihram", "Membaca Al-Fatihah", "Rukuk", "Sujud"], explain: "Solat bermula dengan niat dan takbiratul ihram, kemudian Al-Fatihah, rukuk dan sujud." },
  { id: "am3", kind: "order", topic: "rukun-solat", prompt: "Susun bahagian akhir solat mengikut urutan.", items: ["Duduk antara dua sujud", "Duduk tahiyat akhir", "Membaca tahiyat akhir", "Selawat ke atas Nabi SAW", "Salam pertama"], explain: "Selepas sujud kedua rakaat akhir: duduk tahiyat akhir, baca tahiyat, selawat, kemudian salam." },
  { id: "am4", kind: "sort", topic: "wudhu", prompt: "Yang manakah RUKUN wudhu?", options: ["Kumur-kumur", "Basuh muka", "Sapu telinga", "Basuh tapak tangan"], answer: 1, explain: "Basuh muka ialah rukun wudhu. Kumur, sapu telinga dan basuh tapak tangan ialah sunat." },
  { id: "am5", kind: "sort", topic: "wudhu", prompt: "Yang manakah SUNAT wudhu?", options: ["Niat", "Basuh kaki hingga buku lali", "Kumur-kumur", "Tertib"], answer: 2, explain: "Kumur-kumur ialah sunat wudhu. Niat, basuh kaki dan tertib ialah rukun." },
  { id: "am6", kind: "sort", topic: "batal-solat", prompt: "Yang manakah membatalkan wudhu?", options: ["Makan nasi", "Kentut", "Bercakap", "Berjalan"], answer: 1, explain: "Keluar sesuatu dari qubul atau dubur seperti kentut membatalkan wudhu." },
  { id: "am7", kind: "sort", topic: "batal-solat", prompt: "Yang manakah SYARAT SAH solat?", options: ["Membaca surah panjang", "Menghadap kiblat", "Solat berjemaah", "Memakai pakaian baru"], answer: 1, explain: "Menghadap kiblat ialah syarat sah solat." },
  { id: "am8", kind: "sort", topic: "batal-solat", prompt: "Yang manakah membatalkan solat?", options: ["Membaca Al-Fatihah", "Rukuk dengan tomakninah", "Makan dengan sengaja semasa solat", "Duduk antara dua sujud"], answer: 2, explain: "Makan atau minum dengan sengaja semasa solat membatalkan solat." },
  { id: "am9", kind: "bacaan", topic: "bacaan", prompt: "Apakah bacaan semasa rukuk?", options: ["Subhana rabbiyal a'la", "Subhana rabbiyal 'azimi wa bihamdih", "Sami'allahu liman hamidah", "Rabbighfir li"], answer: 1, explain: "Bacaan rukuk ialah 'Subhana rabbiyal 'azimi wa bihamdih' — Maha Suci Tuhanku Yang Maha Agung." },
  { id: "am10", kind: "bacaan", topic: "bacaan", prompt: "Apakah bacaan semasa sujud?", options: ["Subhana rabbiyal a'la wa bihamdih", "Subhana rabbiyal 'azim", "Allahu Akbar", "As-salamu 'alaikum"], answer: 0, explain: "Bacaan sujud ialah 'Subhana rabbiyal a'la wa bihamdih' — Maha Suci Tuhanku Yang Maha Tinggi." },
  { id: "am11", kind: "bacaan", topic: "bacaan", prompt: "Apakah maksud 'Sami'allahu liman hamidah'?", options: ["Allah Maha Besar", "Allah mendengar orang yang memuji-Nya", "Segala puji bagi Allah", "Ampunilah aku"], answer: 1, explain: "'Sami'allahu liman hamidah' bermaksud Allah mendengar orang yang memuji-Nya. Dibaca semasa bangkit dari rukuk." },
  { id: "am12", kind: "bacaan", topic: "bacaan", prompt: "Surah apakah yang wajib dibaca pada setiap rakaat?", options: ["Surah Al-Ikhlas", "Surah Al-Fatihah", "Surah An-Nas", "Surah Al-Kawthar"], answer: 1, explain: "Membaca Surah Al-Fatihah ialah rukun pada setiap rakaat." },
  ...AMALI_SCENARIOS.map((s): AmaliQuestion => ({
    id: `am-${s.id}`,
    kind: "scenario",
    topic: s.id === "s8" ? "wudhu" : s.id === "s1" || s.id === "s7" || s.id === "s9" || s.id === "s11" ? "batal-solat" : "rukun-solat",
    prompt: `${s.situation} Apakah tindakan yang betul?`,
    options: s.options,
    answer: s.answer,
    explain: s.explain,
  })),
];

export { RUKUN_NAMES };
