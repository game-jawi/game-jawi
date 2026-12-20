// Kandungan permainan: 20 lokasi (masjid terkenal dunia + tempat bersejarah Islam),
// bank soalan mengikut sukatan KAFA Jawi Tahun 1–5, dan item kedai avatar.
// Semua ejaan Jawi dan peraturan diambil daripada kajian silibus KAFA/UPKK
// (Pedoman Ejaan Jawi yang Disempurnakan, format UPKK 05 mulai 2024).

export type Question =
  | {
      kind: "mcq";
      prompt: string;
      jawi?: string;
      passage?: string;
      options: string[];
      jawiOptions?: boolean;
      answer: number;
      explain: string;
    }
  | { kind: "susun"; prompt: string; tiles: string[]; jawiTiles?: boolean; explain: string }
  | { kind: "type"; prompt: string; jawi?: string; answerText: string; explain: string };

export interface Location {
  id: string;
  name: string;
  place: string;
  year: number;
  fact: string;
  color: string;
}

export const LOCATIONS: Location[] = [
  // Tahun 1
  { id: "quba", name: "Masjid Quba", place: "Madinah, Arab Saudi", year: 1, fact: "Masjid pertama dibina dalam sejarah Islam, diasaskan semasa hijrah Nabi Muhammad SAW ke Madinah.", color: "#e8a91c" },
  { id: "negara", name: "Masjid Negara", place: "Kuala Lumpur, Malaysia", year: 1, fact: "Masjid kebangsaan Malaysia, dibuka pada 1965. Payung gergasinya melambangkan payung diraja.", color: "#2f9e44" },
  { id: "putra", name: "Masjid Putra", place: "Putrajaya, Malaysia", year: 1, fact: "Masjid berkubah merah jambu di tepi tasik Putrajaya, siap dibina pada 1999.", color: "#e0657a" },
  { id: "jamek", name: "Masjid Jamek", place: "Kuala Lumpur, Malaysia", year: 1, fact: "Antara masjid tertua di KL, terletak di pertemuan Sungai Klang dan Sungai Gombak — tempat bermulanya Kuala Lumpur.", color: "#c2255c" },
  // Tahun 2
  { id: "nabawi", name: "Masjid Nabawi", place: "Madinah, Arab Saudi", year: 2, fact: "Masjid kedua tersuci dalam Islam. Di dalamnya ada Raudhah dan makam Nabi Muhammad SAW.", color: "#0e7a4f" },
  { id: "aqsa", name: "Masjid al-Aqsa", place: "Baitulmaqdis, Palestin", year: 2, fact: "Kiblat pertama umat Islam dan tempat Nabi Muhammad SAW singgah dalam peristiwa Israk Mikraj.", color: "#868e96" },
  { id: "biru", name: "Masjid Sultan Ahmed", place: "Istanbul, Türkiye", year: 2, fact: "Dikenali sebagai Masjid Biru kerana jubin birunya. Ada enam menara dan dibina pada zaman Uthmaniyah.", color: "#1971c2" },
  { id: "zayed", name: "Masjid Sheikh Zayed", place: "Abu Dhabi, UAE", year: 2, fact: "Masjid terbesar di UAE, berkubah marmar putih dan boleh memuatkan lebih 50,000 jemaah.", color: "#e9ecef" },
  // Tahun 3
  { id: "haram", name: "Masjidil Haram", place: "Makkah, Arab Saudi", year: 3, fact: "Masjid paling suci dalam Islam — di tengahnya Kaabah, kiblat solat umat Islam seluruh dunia.", color: "#343a40" },
  { id: "hassan", name: "Masjid Hassan II", place: "Casablanca, Maghribi", year: 3, fact: "Menaranya setinggi 210 meter — antara yang tertinggi di dunia — dan masjidnya dibina di tepi Lautan Atlantik.", color: "#0b7285" },
  { id: "faisal", name: "Masjid Faisal", place: "Islamabad, Pakistan", year: 3, fact: "Bentuknya seperti khemah Badwi di kaki bukit Margalla, tanpa kubah bulat seperti masjid biasa.", color: "#5f3dc4" },
  { id: "zahir", name: "Masjid Zahir", place: "Alor Setar, Kedah", year: 3, fact: "Salah sebuah masjid tertua dan tercantik di Malaysia, dibina pada 1912 dengan lima kubah hitam.", color: "#212529" },
  // Tahun 4
  { id: "cordoba", name: "Masjid Cordoba", place: "Cordoba, Sepanyol", year: 4, fact: "Masjid agung zaman Islam di Andalusia, terkenal dengan ratusan gerbang merah putih bertingkat.", color: "#d9480f" },
  { id: "xian", name: "Masjid Besar Xi'an", place: "Xi'an, China", year: 4, fact: "Masjid bersejarah di Laluan Sutera — bangunannya bergaya taman Cina tetapi penuh ukiran ayat al-Quran.", color: "#a61e4d" },
  { id: "kristal", name: "Masjid Kristal", place: "Kuala Terengganu, Malaysia", year: 4, fact: "Masjid yang dibuat daripada keluli, kaca dan kristal di Pulau Wan Man, berkilau apabila kena cahaya.", color: "#1098ad" },
  { id: "ubudiah", name: "Masjid Ubudiah", place: "Kuala Kangsar, Perak", year: 4, fact: "Masjid diraja berkubah emas, diarah bina oleh Sultan Idris Shah I dan siap pada 1917.", color: "#f08c00" },
  // Tahun 5
  { id: "hira", name: "Gua Hira, Jabal Nur", place: "Makkah, Arab Saudi", year: 5, fact: "Di gua inilah Nabi Muhammad SAW menerima wahyu pertama, surah al-'Alaq ayat 1–5, melalui Malaikat Jibril.", color: "#97743d" },
  { id: "uhud", name: "Jabal Uhud", place: "Madinah, Arab Saudi", year: 5, fact: "Gunung tempat berlakunya Perang Uhud. Nabi SAW bersabda Uhud ialah gunung yang mencintai kami dan kami mencintainya.", color: "#8a5a2b" },
  { id: "arafah", name: "Padang Arafah & Jabal Rahmah", place: "Makkah, Arab Saudi", year: 5, fact: "Jemaah haji berwukuf di Arafah pada 9 Zulhijjah — kemuncak ibadah haji. Di sinilah juga Nabi SAW menyampaikan khutbah terakhir.", color: "#d6a419" },
  { id: "qiblatain", name: "Masjid Qiblatain", place: "Madinah, Arab Saudi", year: 5, fact: "Masjid 'dua kiblat' — di sini turun wahyu menukar arah kiblat daripada Masjid al-Aqsa ke Kaabah di Makkah.", color: "#2b8a3e" },
];

export const HURUF: { jawi: string; nama: string }[] = [
  { jawi: "ا", nama: "Alif" }, { jawi: "ب", nama: "Ba" }, { jawi: "ت", nama: "Ta" },
  { jawi: "ث", nama: "Sa" }, { jawi: "ج", nama: "Jim" }, { jawi: "چ", nama: "Ca" },
  { jawi: "ح", nama: "Ha" }, { jawi: "خ", nama: "Kha" }, { jawi: "د", nama: "Dal" },
  { jawi: "ذ", nama: "Zal" }, { jawi: "ر", nama: "Ra" }, { jawi: "ز", nama: "Za" },
  { jawi: "س", nama: "Sin" }, { jawi: "ش", nama: "Syin" }, { jawi: "ص", nama: "Sad" },
  { jawi: "ض", nama: "Dad" }, { jawi: "ط", nama: "Ta (tebal)" }, { jawi: "ظ", nama: "Za (tebal)" },
  { jawi: "ع", nama: "Ain" }, { jawi: "غ", nama: "Ghain" }, { jawi: "ڠ", nama: "Nga" },
  { jawi: "ف", nama: "Fa" }, { jawi: "ڤ", nama: "Pa" }, { jawi: "ق", nama: "Qaf" },
  { jawi: "ک", nama: "Kaf" }, { jawi: "ݢ", nama: "Ga" }, { jawi: "ل", nama: "Lam" },
  { jawi: "م", nama: "Mim" }, { jawi: "ن", nama: "Nun" }, { jawi: "ه", nama: "Ha" },
  { jawi: "و", nama: "Wau" }, { jawi: "ۏ", nama: "Va" }, { jawi: "ي", nama: "Ya" },
  { jawi: "ڽ", nama: "Nya" }, { jawi: "ة", nama: "Ta Marbutah" }, { jawi: "ى", nama: "Alif Maksurah" },
  { jawi: "ء", nama: "Hamzah" },
];

export const QUESTIONS: Record<number, Question[]> = {
  // ── TAHUN 1: 37 huruf, suku kata terbuka/tertutup, perkataan 2 suku kata, huruf bersambung ──
  1: [
    { kind: "mcq", prompt: "Huruf ini namanya…", jawi: "ب", options: ["Ba", "Ta", "Sa", "Jim"], answer: 0, explain: "ب ialah huruf Ba." },
    { kind: "mcq", prompt: "Huruf ini namanya…", jawi: "ت", options: ["Ba", "Ta", "Nga", "Pa"], answer: 1, explain: "ت ialah huruf Ta — sama bentuk dengan Ba, beza titiknya." },
    { kind: "mcq", prompt: "Huruf ini namanya…", jawi: "ج", options: ["Ha", "Kha", "Jim", "Ca"], answer: 2, explain: "ج ialah huruf Jim, ada satu titik di tengah." },
    { kind: "mcq", prompt: "Yang manakah huruf Ca?", options: ["چ", "ج", "ح", "خ"], jawiOptions: true, answer: 0, explain: "چ ialah Ca — huruf tambahan Melayu yang tiada dalam abjad Arab." },
    { kind: "mcq", prompt: "Huruf saksi (huruf vokal) dalam Jawi ialah…", options: ["ا و ي", "ب ت ث", "س ش ص", "ل م ن"], jawiOptions: true, answer: 0, explain: "Huruf saksi ialah alif (ا), wau (و) dan ya (ي)." },
    { kind: "mcq", prompt: "Huruf tambahan Melayu yang tiada dalam abjad Arab ialah…", options: ["چ ڠ ڤ ݢ ۏ ڽ", "ا ب ت ث", "س ش ص ض", "ل م ن ه"], jawiOptions: true, answer: 0, explain: "Ca, Nga, Pa, Ga, Va dan Nya ialah huruf khas untuk bunyi Melayu." },
    { kind: "mcq", prompt: "Kumpulan huruf yang sama bentuk dan hanya berbeza titik ialah…", options: ["ب ت ث", "ا و ي", "م ن ه", "ک ݢ ل"], jawiOptions: true, answer: 0, explain: "Ba, Ta dan Sa berkongsi bentuk yang sama — bezanya bilangan dan tempat titik." },
    { kind: "mcq", prompt: "Huruf ini namanya…", jawi: "ڠ", options: ["Fa", "Pa", "Nga", "Ga"], answer: 2, explain: "ڠ ialah huruf Nga." },
    { kind: "mcq", prompt: "Suku kata terbuka berakhir dengan…", options: ["huruf vokal", "huruf konsonan", "hamzah", "tanda baca"], answer: 0, explain: "Suku kata terbuka (KV) berakhir dengan vokal — contohnya ba, bi, bu." },
    { kind: "mcq", prompt: "Yang manakah suku kata tertutup?", options: ["ba", "bi", "lan", "bu"], answer: 2, explain: "Lan ialah suku kata tertutup (KVK) kerana diakhiri konsonan n." },
    { kind: "mcq", prompt: "Suku kata ini dibaca…", jawi: "با", options: ["ba", "bi", "bu", "ab"], answer: 0, explain: "با dibaca 'ba' — suku kata terbuka." },
    { kind: "mcq", prompt: "Suku kata ini dibaca…", jawi: "تيک", options: ["tak", "tik", "kit", "tika"], answer: 1, explain: "تيک dibaca 'tik' — suku kata tertutup." },
    { kind: "susun", prompt: "Susun suku kata menjadi perkataan 'bapa'", tiles: ["با", "ڤ"], jawiTiles: true, explain: "با + ڤ = باڤ (bapa). Vokal a di suku kata akhir terbuka tidak ditulis." },
    { kind: "susun", prompt: "Susun suku kata menjadi perkataan 'mata'", tiles: ["ما", "ت"], jawiTiles: true, explain: "ما + ت = مات (mata)." },
    { kind: "mcq", prompt: "Perkataan ini bermaksud…", jawi: "مات", options: ["mata", "kaki", "buku", "susu"], answer: 0, explain: "مات dibaca 'mata'." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "سوک", options: ["saku", "suka", "soko", "kasu"], answer: 1, explain: "سوک dibaca 'suka'." },
    { kind: "mcq", prompt: "Bunyi 'k' di hujung perkataan ditulis dengan huruf…", jawi: "ق", options: ["Qaf (ق)", "Kaf (ک)", "Ga (ݢ)", "Fa (ف)"], answer: 0, explain: "Di hujung suku kata tertutup, bunyi k ditulis qaf — contohnya budak: بودق." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "بودق", options: ["budu", "badak", "budak", "bedak"], answer: 2, explain: "بودق dibaca 'budak'." },
    { kind: "mcq", prompt: "Perkataan yang bermula dengan bunyi vokal ditulis dengan huruf ini di depannya:", jawi: "ا", options: ["Alif", "Hamzah", "Wau", "Ya"], answer: 0, explain: "Perkataan bermula vokal didahului alif — contohnya ayam: ايم, itik: ايتيق." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "ايم", options: ["itik", "emas", "ayam", "ular"], answer: 2, explain: "ايم dibaca 'ayam'." },
    { kind: "susun", prompt: "Susun suku kata menjadi perkataan 'susu'", tiles: ["سو", "سو"], jawiTiles: true, explain: "سو + سو = سوسو (susu)." },
    { kind: "mcq", prompt: "Huruf yang TIDAK boleh disambung dengan huruf selepasnya (huruf ajnabi) ialah…", options: ["ا د ر ز و", "ب ت ث", "س ش ص", "ل م ن"], jawiOptions: true, answer: 0, explain: "Alif, dal, ra, za, wau (dan ة ذ ؤ ى) tidak bersambung dengan huruf selepasnya." },
    { kind: "mcq", prompt: "Huruf ini namanya…", jawi: "ء", options: ["Alif", "Wau", "Hamzah", "Ya"], answer: 2, explain: "ء ialah hamzah — huruf tunggal yang tidak bersambung sebelum dan selepasnya." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "کاکي", options: ["kaki", "kaka", "kuku", "kiki"], answer: 0, explain: "کاکي dibaca 'kaki'. Bunyi k di awal suku kata ditulis kaf." },
  ],

  // ── TAHUN 2: perkataan 3+ suku kata, rangkai kata, ayat & teks pendek ──
  2: [
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "سکوله", options: ["sekala", "sekolah", "sakolah", "sekula"], answer: 1, explain: "سکوله dibaca 'sekolah'. Bunyi h di akhir perkataan Melayu ditulis ه." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "روماه", options: ["rumah", "ramah", "ruma", "marah"], answer: 0, explain: "روماه dibaca 'rumah'." },
    { kind: "susun", prompt: "Susun suku kata menjadi perkataan 'sekolah'", tiles: ["سکو", "له"], jawiTiles: true, explain: "سکو + له = سکوله (sekolah) — tiga suku kata: se-ko-lah." },
    { kind: "susun", prompt: "Susun perkataan menjadi ayat 'Ali membaca buku'", tiles: ["علي", "ممباچ", "بوکو"], jawiTiles: true, explain: "علي ممباچ بوکو — ayat dibaca dari kanan ke kiri." },
    { kind: "mcq", prompt: "Rangkai kata ialah…", options: ["gabungan dua perkataan atau lebih", "satu suku kata sahaja", "huruf tunggal", "tanda baca"], answer: 0, explain: "Rangkai kata ialah gabungan perkataan, contohnya 'minum air'." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "بواه", options: ["buih", "buah", "dua", "bauh"], answer: 1, explain: "بواه dibaca 'buah' — vokal berganding ua tidak perlukan hamzah." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "دوا", options: ["dewa", "dua", "dawai", "dau"], answer: 1, explain: "دوا dibaca 'dua' — pengecualian: alif akhir ditulis." },
    { kind: "mcq", prompt: "Perkataan 'sekolah' mempunyai berapa suku kata?", options: ["2", "3", "4", "1"], answer: 1, explain: "Se-ko-lah = 3 suku kata." },
    { kind: "mcq", prompt: "Perkataan 'kereta' mempunyai berapa suku kata?", options: ["2", "4", "3", "5"], answer: 2, explain: "Ke-re-ta = 3 suku kata." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "جاوه", options: ["jauh", "juah", "jawa", "jah"], answer: 0, explain: "جاوه dibaca 'jauh'." },
    { kind: "susun", prompt: "Susun menjadi rangkai kata 'minum air'", tiles: ["مينوم", "اءير"], jawiTiles: true, explain: "مينوم اءير (minum air)." },
    { kind: "mcq", prompt: "Pilih ejaan Jawi yang BETUL bagi 'ikan'", options: ["ايکن", "ايکا", "يکن", "ايکنن"], jawiOptions: true, answer: 0, explain: "ايکن — vokal a dalam suku kata tertutup tidak ditulis." },
    { kind: "mcq", prompt: "Pilih ejaan Jawi yang BETUL bagi 'jalan'", options: ["جالان", "جلن", "جالن", "اجالن"], jawiOptions: true, answer: 2, explain: "جالن — 'jalan' dieja tanpa alif pada suku kata tertutup pertama." },
    { kind: "mcq", prompt: "Pilih ejaan Jawi yang BETUL bagi 'makan'", options: ["مکن", "ماکان", "ماکن", "ماکنن"], jawiOptions: true, answer: 2, explain: "ماکن — 'makan'." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "تيݢ", options: ["dua", "tiga", "lima", "satu"], answer: 1, explain: "تيݢ dibaca 'tiga'." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "بولا", options: ["bulu", "bola", "bala", "belon"], answer: 1, explain: "بولا dibaca 'bola' — antara pengecualian alif di akhir perkataan." },
    { kind: "susun", prompt: "Susun perkataan menjadi ayat 'Saya suka makan'", tiles: ["ساي", "سوک", "ماکن"], jawiTiles: true, explain: "ساي سوک ماکن (saya suka makan)." },
    { kind: "mcq", prompt: "Tulisan Jawi dibaca dari…", options: ["kanan ke kiri", "kiri ke kanan", "atas ke bawah", "tengah ke tepi"], answer: 0, explain: "Jawi ditulis dan dibaca dari kanan ke kiri, dan tiada huruf besar atau kecil." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "کودا", options: ["kuda", "kadi", "kudu", "kad"], answer: 0, explain: "کودا dibaca 'kuda'." },
    { kind: "mcq", prompt: "Pilih ejaan Jawi yang BETUL bagi 'emak'", options: ["اما", "امک", "ماق", "امق"], jawiOptions: true, answer: 3, explain: "امق — bunyi k di akhir ditulis qaf." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "اولر", options: ["ular", "awal", "alur", "ulur"], answer: 0, explain: "اولر dibaca 'ular'." },
    { kind: "susun", prompt: "Susun menjadi rangkai kata 'buku baru'", tiles: ["بوکو", "بارو"], jawiTiles: true, explain: "بوکو بارو (buku baru)." },
    { kind: "mcq", prompt: "Perkataan 'basikal' mempunyai berapa suku kata?", options: ["2", "3", "4", "5"], answer: 1, explain: "Ba-si-kal = 3 suku kata." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "باسيکل", options: ["basikal", "basikil", "besikal", "basika"], answer: 0, explain: "باسيکل dibaca 'basikal' — kata serapan Inggeris dieja ikut sebutan Melayu." },
  ],

  // ── TAHUN 3: imbuhan, diftong, vokal berganding, kata ganda, kata serapan ──
  3: [
    { kind: "mcq", prompt: "Imbuhan awalan diletakkan di…", options: ["awal kata dasar", "akhir kata dasar", "tengah kata dasar", "perkataan berasingan"], answer: 0, explain: "Awalan ditambah di hadapan kata dasar — contohnya ber-, ter-, per-, meng-." },
    { kind: "mcq", prompt: "Perkataan 'membaca' mempunyai imbuhan…", options: ["akhiran", "awalan", "apitan", "tiada imbuhan"], answer: 1, explain: "Mem- ialah awalan pada kata dasar 'baca'." },
    { kind: "mcq", prompt: "Perkataan 'makanan' mempunyai imbuhan…", options: ["awalan", "apitan", "akhiran -an", "tiada imbuhan"], answer: 2, explain: "-an ialah akhiran pada kata dasar 'makan'." },
    { kind: "mcq", prompt: "Perkataan 'perasaan' mempunyai imbuhan…", options: ["awalan", "akhiran", "apitan", "tiada imbuhan"], answer: 2, explain: "Per-…-an ialah apitan — awalan dan akhiran ditambah serentak pada kata dasar 'rasa'." },
    { kind: "mcq", prompt: "Diftong ialah dua huruf vokal yang bergabung dalam…", options: ["satu suku kata", "dua suku kata", "satu perkataan penuh", "satu ayat"], answer: 0, explain: "Diftong ai, au, oi berada dalam satu suku kata — contohnya pantai, pulau, ramai." },
    { kind: "mcq", prompt: "Yang manakah perkataan yang mengandungi DIFTONG?", options: ["main", "pantai", "daun", "kain"], answer: 1, explain: "Pan-tai: 'ai' dalam satu suku kata. Main, daun dan kain pula vokal berganding (dua suku kata)." },
    { kind: "mcq", prompt: "Yang manakah perkataan yang mengandungi VOKAL BERGANDING?", options: ["pantai", "pulau", "ramai", "main"], answer: 3, explain: "Ma-in: dua vokal dalam dua suku kata berasingan — ditulis ماءين dengan hamzah." },
    { kind: "mcq", prompt: "Vokal berganding ai, au dan ui dipisahkan dengan huruf…", jawi: "ء", options: ["Hamzah", "Alif", "Wau", "Ya"], answer: 0, explain: "Contohnya main ماءين, daun داءون, buih بوءيه — hamzah di antara dua vokal." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "ماءين", options: ["main", "maun", "min", "iman"], answer: 0, explain: "ماءين dibaca 'main' — ada hamzah pemisah dua vokal." },
    { kind: "mcq", prompt: "Vokal berganding yang TIDAK memerlukan hamzah ialah…", options: ["ai", "au", "ua", "ui"], answer: 2, explain: "Ua, ia dan iu ditulis tanpa hamzah — contohnya luas لواس, buah بواه, diam ديام." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "لواس", options: ["luas", "laus", "luis", "luasah"], answer: 0, explain: "لواس dibaca 'luas' — vokal berganding ua tanpa hamzah." },
    { kind: "mcq", prompt: "Kata ganda penuh ditulis dengan…", options: ["angka ٢", "huruf besar", "tanda seru", "hamzah"], answer: 0, explain: "Contohnya budak-budak ditulis بودق٢ dan sama-sama ditulis سام٢." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "بودق٢", options: ["budak", "budak-budak", "dua budak", "budak dua"], answer: 1, explain: "Angka ٢ menandakan kata digandakan: budak-budak." },
    { kind: "mcq", prompt: "Kata ganda berentak seperti 'sayur-mayur' ditulis…", options: ["dengan angka ٢", "penuh dengan sempang", "sekali sahaja", "dengan huruf besar"], answer: 1, explain: "Kata ganda berentak ditulis penuh dan disambung sempang: سايور-مايور." },
    { kind: "mcq", prompt: "Dalam perkataan 'kajian', imbuhan pada kata dasar 'kaji' ialah…", options: ["awalan", "apitan", "akhiran -an", "tiada imbuhan"], answer: 2, explain: "Kaji + an = kajian." },
    { kind: "mcq", prompt: "Yang manakah kata serapan Bahasa Arab?", options: ["komputer", "masjid", "basikal", "pensel"], answer: 1, explain: "Masjid ialah kata serapan Arab dan ejaan asalnya dikekalkan: مسجد." },
    { kind: "mcq", prompt: "Yang manakah kata serapan Bahasa Inggeris?", options: ["solat", "zikir", "telefon", "masjid"], answer: 2, explain: "Telefon ialah serapan Inggeris — dieja mengikut sebutan baku Melayu." },
    { kind: "mcq", prompt: "Kata serapan Bahasa Inggeris dieja mengikut…", options: ["ejaan asal Inggeris", "sebutan baku Melayu", "ejaan Arab", "ejaan lama"], answer: 1, explain: "Contohnya pensel (pencil), teksi (taxi), sains dan klinik — ikut sebutan Melayu." },
    { kind: "susun", prompt: "Susun suku kata menjadi perkataan 'membasuh'", tiles: ["مم", "با", "سوه"], jawiTiles: true, explain: "مم + با + سوه = ممباسوه (membasuh) — perkataan berimbuhan awalan." },
    { kind: "mcq", prompt: "Kata dasar bagi perkataan 'bergembira' ialah…", options: ["ber", "gembira", "gem", "bergem"], answer: 1, explain: "Ber- ialah awalan; kata dasarnya 'gembira'." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "ڤنتاي", options: ["pantai", "pantu", "panti", "pintai"], answer: 0, explain: "ڤنتاي dibaca 'pantai' — mengandungi diftong ai." },
    { kind: "mcq", prompt: "Akhiran -an selepas bunyi u atau o ditambah dengan…", options: ["ن sahaja", "ان", "ءن", "کن"], answer: 1, explain: "Contohnya laluan: اللوان dan keegoan — selepas u/o tambah ان." },
    { kind: "mcq", prompt: "Partikel -lah dalam 'makanlah' ditulis…", options: ["berasingan", "dengan sempang", "dicantumkan", "dengan huruf besar"], answer: 2, explain: "Partikel -lah dan -kah dicantumkan: makanlah ماکنله." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "راماي", options: ["ramai", "rami", "rama", "rumah"], answer: 0, explain: "راماي dibaca 'ramai' — diftong ai di akhir perkataan." },
  ],

  // ── TAHUN 4: hamzah, perkataan tradisi, akronim & singkatan, tanda baca, jenis ayat, Khat Nasakh ──
  4: [
    { kind: "mcq", prompt: "Hamzah di atas alif (أ) digunakan apabila awalan se-, ke- atau di- bertemu kata dasar yang bermula dengan…", options: ["wau", "ya", "alif", "ba"], answer: 2, explain: "Contohnya seikat سأيکت dan diarahkan دأره — hamzah mesti di atas alif." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "سأيکت", options: ["seikat", "saikat", "sekit", "sikat"], answer: 0, explain: "سأيکت dibaca 'seikat' — hamzah di atas alif." },
    { kind: "mcq", prompt: "Yang manakah contoh hamzah di BAWAH alif (إ)?", options: ["masalah", "doa", "Islam", "seikat"], answer: 2, explain: "Islam ditulis إسلم — hamzah di bawah alif untuk perkataan tertentu dan bunyi e-." },
    { kind: "mcq", prompt: "Perkataan ini mengandungi hamzah 'berumah'…", jawi: "مسئله", options: ["masalah", "masjid", "masak", "masih"], answer: 0, explain: "مسئله (masalah) — hamzah di tengah perkataan diberi 'rumah' ئ dan bersambung." },
    { kind: "mcq", prompt: "Tanda baca yang digunakan di akhir ayat tanya ialah…", options: [".", ",", "?", "!"], answer: 2, explain: "Ayat tanya diakhiri tanda soal (?)." },
    { kind: "mcq", prompt: "Ayat 'Jangan bising!' ialah ayat…", options: ["penyata", "perintah", "tanya", "nafi"], answer: 1, explain: "Ayat perintah memberi suruhan atau larangan — 'Jangan…' ialah larangan." },
    { kind: "mcq", prompt: "Ayat 'Ali tidak pergi ke sekolah' ialah ayat…", options: ["seru", "perintah", "penyata", "nafi"], answer: 3, explain: "Ayat nafi menafikan sesuatu — ditandai perkataan TIDAK atau BUKAN." },
    { kind: "mcq", prompt: "Ayat seru seperti 'Wah, cantiknya!' diakhiri dengan tanda…", options: ["?", ".", "!", ","], answer: 2, explain: "Ayat seru melahirkan perasaan dan diakhiri tanda seru (!)." },
    { kind: "mcq", prompt: "Akronim seperti JAKIM dan TADIKA disebut…", options: ["huruf demi huruf", "mengikut sebutan suku kata", "dalam Bahasa Arab", "separuh sahaja"], answer: 1, explain: "Akronim dibaca seperti perkataan biasa: JAKIM, IKIM, PETRONAS, TADIKA." },
    { kind: "mcq", prompt: "Yang manakah AKRONIM?", options: ["UPKK", "TADIKA", "KLIA", "A–Z"], answer: 1, explain: "TADIKA ialah akronim (dibaca ikut suku kata). UPKK pula kata singkatan — dieja huruf demi huruf." },
    { kind: "mcq", prompt: "Kata singkatan seperti UPKK disebut…", options: ["ikut suku kata", "sekali lalu", "huruf demi huruf", "dalam Jawi sahaja"], answer: 2, explain: "UPKK disebut yu-pi-ke-ke — setiap huruf dieja satu demi satu." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "جاکيم", options: ["JAKIM", "jakimun", "Jakimiah", "JKIM"], answer: 0, explain: "جاکيم ialah akronim JAKIM." },
    { kind: "mcq", prompt: "Tanda noktah bertindih ialah…", options: [";", ":", ".", ","], answer: 1, explain: "Noktah bertindih (:) — dua noktah bertindih menegak." },
    { kind: "mcq", prompt: "Pengikat kata menggunakan tanda…", options: ["?", "!", ":", "\"…\""], answer: 3, explain: "Pengikat kata ialah tanda petik \"…\" untuk kata yang dipetik." },
    { kind: "mcq", prompt: "Khat Nasakh terkenal kerana hurufnya…", options: ["paling berhias", "jelas dan mudah dibaca", "condong dan kecil", "tiada titik"], answer: 1, explain: "Nasakh paling praktikal — huruf jelas, bulat dan jaraknya dijaga." },
    { kind: "mcq", prompt: "Khat yang biasa digunakan untuk al-Quran, buku dan akhbar ialah…", options: ["Thuluth", "Riq'ah", "Nasakh", "Diwani"], answer: 2, explain: "Khat Nasakh digunakan untuk al-Quran dan bahan bacaan kerana mudah dibaca." },
    { kind: "mcq", prompt: "Kata sendi 'di' dan 'ke' ditulis…", options: ["berasingan", "dicantumkan dengan perkataan selepasnya", "dengan sempang", "dengan huruf besar"], answer: 1, explain: "Contohnya di rumah دروماه dan ke sekolah کسکوله — dicantumkan." },
    { kind: "mcq", prompt: "'Dari' dan 'daripada' pula ditulis…", options: ["dicantumkan", "dengan sempang", "berasingan", "dengan hamzah"], answer: 2, explain: "دري (dari) dan درڤد (daripada) ditulis berasingan daripada perkataan selepasnya." },
    { kind: "mcq", prompt: "Perkataan ini dibaca…", jawi: "دروماه", options: ["di rumah", "daripada rumah", "rumah dia", "ke rumah"], answer: 0, explain: "دروماه — kata sendi 'di' dicantumkan dengan 'rumah'." },
    { kind: "mcq", prompt: "Perkataan tradisi ialah perkataan yang…", options: ["baru dicipta", "dieja ikut Inggeris", "kekalkan ejaan lamanya", "berasal dari Arab"], answer: 2, explain: "Perkataan tradisi mengekalkan ejaan lama mengikut pedoman — diajar khusus pada Tahun 4." },
    { kind: "mcq", prompt: "Ayat penyata berfungsi untuk…", options: ["menyatakan sesuatu", "memberi perintah", "bertanya soalan", "melahirkan perasaan"], answer: 0, explain: "Ayat penyata menyatakan maklumat, contohnya 'Hari ini hari Isnin.'" },
    { kind: "mcq", prompt: "Ayat 'Siapakah nama kamu?' ialah ayat…", options: ["seru", "nafi", "perintah", "tanya"], answer: 3, explain: "Ayat tanya menggunakan kata tanya seperti Siapakah/Apakah/Bilakah dan diakhiri '?'." },
    { kind: "mcq", prompt: "Huruf Arab yang TIDAK boleh digunakan untuk mengeja kata Inggeris ialah…", options: ["ا ب ت", "ث ح خ ص ض ط ظ ع غ ة", "ک ݢ ل", "م ن ه و"], jawiOptions: true, answer: 1, explain: "Huruf-huruf itu khas untuk kata Arab — kata Inggeris dieja dengan huruf lain ikut sebutan." },
    { kind: "susun", prompt: "Susun perkataan menjadi ayat perintah 'Sila makan'", tiles: ["سيلا", "ماکن"], jawiTiles: true, explain: "سيلا ماکن — ayat perintah berbentuk jemputan." },
  ],

  // ── TAHUN 5: pelbagai teks, tukar Jawi↔Rumi, kefahaman, Khat Riq'ah & Thuluth ──
  5: [
    { kind: "mcq", prompt: "Jenis teks yang dipelajari pada Tahun 5 ialah…", options: ["cerita sahaja", "pantun sahaja", "cerita, berita, surat kiriman dan pantun", "berita sahaja"], answer: 2, explain: "Tahun 5 membaca teks Jawi dalam pelbagai bentuk: cerita, berita, surat kiriman dan pantun." },
    { kind: "mcq", prompt: "Rumikan perkataan ini:", jawi: "مسجد", options: ["masjid", "masjad", "mesjid", "masjidi"], answer: 0, explain: "مسجد dirumikan sebagai 'masjid'." },
    { kind: "mcq", prompt: "Jawikan perkataan 'solat':", options: ["سولت", "صلاة", "صولات", "سلات"], jawiOptions: true, answer: 1, explain: "Solat ialah kata serapan Arab — ejaan asalnya dikekalkan dengan ta marbutah: صلاة." },
    { kind: "mcq", prompt: "Khat Thuluth terkenal kerana…", options: ["huruf condong dan kecil", "tiada titik langsung", "hurufnya besar dan banyak hiasan", "paling ringkas"], answer: 2, explain: "Thuluth hurufnya lebih besar, berkepala (tarwis) dan banyak hiasan — sesuai untuk hiasan masjid." },
    { kind: "mcq", prompt: "Ciri Khat Riq'ah ialah…", options: ["huruf besar berhias", "huruf condong, ringkas dan kecil", "digunakan untuk al-Quran", "huruf tegak berjarak"], answer: 1, explain: "Riq'ah: huruf condong/membulat, ringkas, kecil dan pendek, tanpa hiasan." },
    { kind: "mcq", prompt: "Peralatan khat tradisional ialah…", options: ["pen marker sahaja", "berus cat", "batang resam dan buluh", "pensel warna"], answer: 2, explain: "Alat tradisional: batang resam, buluh, batang ijuk. Alat moden: pen kaligrafi dan pen khat." },
    { kind: "mcq", prompt: "Baca petikan dan jawab: Bilakah Ahmad pergi ke masjid?", passage: "Ahmad pergi ke masjid pada waktu subuh. Dia solat berjemaah bersama ayahnya.", options: ["Waktu Zuhur", "Waktu subuh", "Waktu Asar", "Waktu malam"], answer: 1, explain: "Petikan menyatakan Ahmad pergi pada waktu subuh." },
    { kind: "mcq", prompt: "Baca petikan Jawi dan jawab: Ke manakah Ahmad pergi?", passage: "احمد ڤرݢي ک مسجد", options: ["Sekolah", "Pasar", "Masjid", "Rumah"], answer: 2, explain: "Petikan: 'Ahmad pergi ke masjid'." },
    { kind: "mcq", prompt: "Rumikan perkataan ini:", jawi: "صلاة", options: ["salat", "solat", "selawat", "solati"], answer: 1, explain: "صلاة dirumikan sebagai 'solat'." },
    { kind: "mcq", prompt: "Jawikan perkataan 'zikir':", options: ["ذيکر", "زيكير", "ذکير", "زکر"], jawiOptions: true, answer: 0, explain: "Zikir ialah kata serapan Arab: ذيکر." },
    { kind: "mcq", prompt: "Seuntai pantun lazimnya mempunyai berapa baris (kerat)?", options: ["2", "6", "8", "4"], answer: 3, explain: "Pantun Melayu lazimnya empat kerat seuntai — dua baris pembayang, dua baris maksud." },
    { kind: "mcq", prompt: "Teks berita memberitahu kita tentang…", options: ["cerita rekaan", "peristiwa atau kejadian", "pantun", "surat peribadi"], answer: 1, explain: "Berita melaporkan peristiwa sebenar yang berlaku." },
    { kind: "mcq", prompt: "Rumikan perkataan ini:", jawi: "القرءان", options: ["al-Quran", "al-quraan", "alquran", "al-qurun"], answer: 0, explain: "القرءان — hamzah setara (ء) dikekalkan pada kata serapan Arab." },
    { kind: "mcq", prompt: "Hamzah setara (ء) dikekalkan pada kata serapan…", options: ["Inggeris", "Arab", "tradisi", "akronim"], answer: 1, explain: "Contohnya wuduk وضوء, doa دعاء dan al-Quran القرءان." },
    { kind: "mcq", prompt: "Jawikan perkataan 'sekolah':", options: ["سکولا", "سکوله", "اسکوله", "سكولاه"], jawiOptions: true, answer: 1, explain: "سکوله — bunyi h akhir perkataan Melayu ditulis ه." },
    { kind: "mcq", prompt: "Khat Nasakh diajar terlebih dahulu kerana ia…", options: ["paling susah", "paling berhias", "paling praktikal dan mudah dibaca", "paling laju ditulis"], answer: 2, explain: "Nasakh ialah asas khat — jelas dan mudah sebelum belajar Riq'ah dan Thuluth." },
    { kind: "mcq", prompt: "Baca petikan dan jawab: Apakah yang Siti buat SELEPAS membaca al-Quran?", passage: "Siti membaca al-Quran setiap pagi. Kemudian dia membantu ibu di dapur.", options: ["Pergi ke sekolah", "Tidur", "Membantu ibu di dapur", "Bermain di taman"], answer: 2, explain: "Petikan: 'Kemudian dia membantu ibu di dapur.'" },
    { kind: "mcq", prompt: "Rumikan perkataan ini:", jawi: "رحمة", options: ["rahmat", "rahma", "rahmatu", "rohmah"], answer: 0, explain: "رحمة dirumikan 'rahmat' — ta marbutah pada kata serapan Arab." },
    { kind: "mcq", prompt: "Menulis teks Jawi kepada tulisan Rumi dipanggil…", options: ["menjawikan", "merumikan", "mengkhat", "mengakronim"], answer: 1, explain: "Jawi → Rumi ialah merumikan; Rumi → Jawi ialah menjawikan." },
    { kind: "mcq", prompt: "Jawikan perkataan 'ikhlas':", options: ["ايخلاص", "اخلاص", "اخلاس", "ايکلاص"], jawiOptions: true, answer: 1, explain: "Ikhlas ialah kata serapan Arab, ejaan asalnya dikekalkan: اخلاص." },
    { kind: "susun", prompt: "Susun perkataan menjadi ayat 'Saya membaca al-Quran'", tiles: ["ساي", "ممباچ", "القرءان"], jawiTiles: true, explain: "ساي ممباچ القرءان (saya membaca al-Quran)." },
    { kind: "mcq", prompt: "Khat Riq'ah dan Thuluth pada Tahun 5 ditulis dalam bentuk…", options: ["angka sahaja", "huruf Rumi", "huruf tunggal dan bersambung", "gambar"], answer: 2, explain: "Murid menulis kedua-dua khat dalam bentuk huruf tunggal dan huruf bersambung." },
    { kind: "mcq", prompt: "Rumikan perkataan ini:", jawi: "سجود", options: ["sujud", "sujudi", "sajud", "sujudah"], answer: 0, explain: "سجود dirumikan sebagai 'sujud'." },
    { kind: "mcq", prompt: "Dalam pantun, dua baris pertama dipanggil…", options: ["maksud", "pembayang", "rima", "sajak"], answer: 1, explain: "Dua baris pertama ialah pembayang; dua baris terakhir ialah maksud pantun." },
  ],
};

// Soalan tambahan khas untuk Bahagian D & E simulasi UPKK
export const EXAM_EXTRA: Question[] = [
  { kind: "type", prompt: "Rumikan perkataan Jawi ini (taip jawapan dalam Rumi):", jawi: "مسجد", answerText: "masjid", explain: "مسجد = masjid." },
  { kind: "type", prompt: "Rumikan perkataan Jawi ini (taip jawapan dalam Rumi):", jawi: "سکوله", answerText: "sekolah", explain: "سکوله = sekolah." },
  { kind: "type", prompt: "Rumikan perkataan Jawi ini (taip jawapan dalam Rumi):", jawi: "صلاة", answerText: "solat", explain: "صلاة = solat." },
  { kind: "mcq", prompt: "Pilih ayat yang BETUL menggunakan perkataan 'masjid':", options: ["Saya pergi ke masjid untuk solat Jumaat.", "Masjid saya pergi solat untuk.", "Pergi masjid solat saya ke.", "Ke saya masjid pergi solat."], answer: 0, explain: "Ayat yang gramatis: subjek + perbuatan + keterangan tempat." },
  { kind: "mcq", prompt: "Khat yang hurufnya besar, berkepala (tarwis) dan banyak hiasan ialah…", options: ["Nasakh", "Riq'ah", "Thuluth", "Kufi"], answer: 2, explain: "Itu ciri Khat Thuluth." },
  { kind: "mcq", prompt: "Khat yang hurufnya condong, ringkas, kecil dan tanpa hiasan ialah…", options: ["Thuluth", "Riq'ah", "Nasakh", "Diwani"], answer: 1, explain: "Itu ciri Khat Riq'ah." },
  { kind: "mcq", prompt: "Khat yang hurufnya jelas, bulat dan berjarak kemas — digunakan untuk al-Quran — ialah…", options: ["Riq'ah", "Thuluth", "Nasakh", "Kufi"], answer: 2, explain: "Itu ciri Khat Nasakh." },
];

export interface ShopItem {
  id: string;
  name: string;
  price: number;
  slot: "kepala" | "baju";
  color: string;
  desc: string;
}

export const SHOP_ITEMS: ShopItem[] = [
  { id: "kopiah-putih", name: "Kopiah Putih", price: 40, slot: "kepala", color: "#f8f9fa", desc: "Kopiah klasik untuk ke masjid" },
  { id: "songkok-hitam", name: "Songkok Hitam", price: 60, slot: "kepala", color: "#212529", desc: "Songkok kemas gaya rasmi" },
  { id: "songkok-emas", name: "Songkok Emas", price: 150, slot: "kepala", color: "#e8a91c", desc: "Songkok berkilau untuk juara Jawi" },
  { id: "tudung-merah", name: "Tudung Merah Jambu", price: 60, slot: "kepala", color: "#e0657a", desc: "Tudung lembut merah jambu" },
  { id: "tudung-biru", name: "Tudung Biru", price: 60, slot: "kepala", color: "#4dabf7", desc: "Tudung biru langit" },
  { id: "tudung-hijau", name: "Tudung Hijau", price: 80, slot: "kepala", color: "#2f9e44", desc: "Tudung hijau zamrud" },
  { id: "baju-biru", name: "Baju Melayu Biru", price: 90, slot: "baju", color: "#1971c2", desc: "Baju warna biru laut" },
  { id: "baju-merah", name: "Baju Kurung Merah", price: 90, slot: "baju", color: "#d9480f", desc: "Baju warna merah bata" },
  { id: "baju-kuning", name: "Baju Emas", price: 120, slot: "baju", color: "#f08c00", desc: "Baju kuning keemasan" },
  { id: "baju-ungu", name: "Jubah Ungu", price: 140, slot: "baju", color: "#7048e8", desc: "Jubah ungu diraja" },
];

export const SKIN_COLORS = ["#ffe0bd", "#f1c27d", "#e0ac69", "#c68642", "#8d5524", "#ffdbac"];
export const FREE_BAJU: Record<string, string> = { hijau: "#2f9e44" };

export function bajuColor(id: string, owned: string[]): string {
  if (id === "hijau") return "#2f9e44";
  const item = SHOP_ITEMS.find((i) => i.id === id);
  if (item && owned.includes(id)) return item.color;
  return "#2f9e44";
}

export function kepalaItem(id: string): ShopItem | undefined {
  return SHOP_ITEMS.find((i) => i.id === id && i.slot === "kepala");
}

// ── Jalan-Jalan Masjid: aktiviti dalam dewan masjid 2D ─────────────────────
// Learning content (Malay, as authored): each activity teaches the correct
// order/etiquette step by step. "pick" steps ask for the NEXT correct step
// (tertib); "read" steps show a doa/Quran text the child reads along with.
// Arabic texts use the kid-readable Nasakh class (.jawi-baca) in the UI.
// x/y are the station position in the hall, in percent.
export type MasjidStep =
  | { kind: "read"; title: string; arab?: string; body: string }
  | { kind: "pick"; q: string; options: string[]; answer: number; explain: string };

export interface MasjidActivity {
  id: string;
  name: string;
  desc: string;
  color: string;
  x: number;
  y: number;
  coins: number; // reward for the first completion; repeats give 5
  steps: MasjidStep[];
}

export const MASJID_ACTIVITIES: MasjidActivity[] = [
  {
    id: "masuk",
    name: "Masuk Masjid",
    desc: "Kaki kanan & doa masuk",
    color: "#e8a91c",
    x: 50,
    y: 88,
    coins: 20,
    steps: [
      {
        kind: "pick",
        q: "Kita nak masuk masjid. Kaki mana yang melangkah masuk dahulu?",
        options: ["Kaki kanan", "Kaki kiri", "Melompat dua-dua kaki"],
        answer: 0,
        explain: "Betul! Masuk masjid dengan kaki kanan — itu sunnah Nabi Muhammad SAW.",
      },
      {
        kind: "read",
        title: "Baca doa masuk masjid",
        arab: "اللَّهُمَّ افْتَحْ لِيْ أَبْوَابَ رَحْمَتِكَ",
        body: "Allahummaftah li abwaba rahmatik — 'Ya Allah, bukakanlah untukku pintu-pintu rahmat-Mu.' Baca perlahan-lahan, kemudian tekan Seterusnya.",
      },
      {
        kind: "pick",
        q: "Sudah masuk masjid. Apa yang patut kita buat?",
        options: ["Duduk dengan tertib", "Berlari keliling dewan", "Bermain dan bising"],
        answer: 0,
        explain: "Betul! Dalam masjid kita duduk dengan tertib dan senyap, hormati orang yang sedang solat.",
      },
    ],
  },
  {
    id: "wuduk",
    name: "Ambil Wuduk",
    desc: "Ikut tertib wuduk",
    color: "#3d9bdc",
    x: 13,
    y: 34,
    coins: 30,
    steps: [
      {
        kind: "pick",
        q: "Langkah wuduk yang PERTAMA ialah…",
        options: ["Basuh kaki", "Niat dan baca Basmalah", "Sapu kepala"],
        answer: 1,
        explain: "Betul! Wuduk dimulakan dengan niat kerana Allah dan membaca Basmalah.",
      },
      {
        kind: "pick",
        q: "Selepas niat, langkah seterusnya…",
        options: ["Basuh muka terus", "Basuh tangan dan berkumur-kumur", "Basuh telinga"],
        answer: 1,
        explain: "Betul! Basuh kedua-dua tangan tiga kali, kemudian berkumur-kumur tiga kali.",
      },
      {
        kind: "pick",
        q: "Kemudian kita…",
        options: ["Basuh hidung, kemudian basuh muka", "Basuh kaki dahulu", "Sapu kepala dahulu"],
        answer: 0,
        explain: "Betul! Basuh hidung tiga kali, kemudian basuh seluruh muka tiga kali.",
      },
      {
        kind: "pick",
        q: "Selepas basuh muka…",
        options: ["Basuh tangan hingga ke siku", "Basuh kaki hingga buku lali", "Baca doa"],
        answer: 0,
        explain: "Betul! Basuh tangan kanan hingga ke siku tiga kali, kemudian tangan kiri.",
      },
      {
        kind: "pick",
        q: "Langkah seterusnya ialah…",
        options: ["Basuh muka sekali lagi", "Sapu kepala dan basuh telinga", "Berkumur lagi"],
        answer: 1,
        explain: "Betul! Sapu sebahagian kepala dengan air, kemudian basuh kedua-dua telinga.",
      },
      {
        kind: "pick",
        q: "Langkah wuduk yang TERAKHIR sebelum doa…",
        options: ["Basuh kaki hingga ke buku lali", "Basuh tangan semula", "Sapu muka"],
        answer: 0,
        explain: "Betul! Basuh kaki kanan hingga ke buku lali tiga kali, kemudian kaki kiri. Tertib wuduk mesti dijaga dari awal sampai akhir.",
      },
      {
        kind: "read",
        title: "Baca doa selepas wuduk",
        arab: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ",
        body: "Asyhadu alla ilaha illallah wahdahu la syarika lah — 'Aku bersaksi tiada Tuhan melainkan Allah, Yang Maha Esa, tiada sekutu bagi-Nya.' Alhamdulillah, wuduk kamu sempurna!",
      },
    ],
  },
  {
    id: "quran",
    name: "Baca Quran",
    desc: "Ambil Quran & baca",
    color: "#2f9e44",
    x: 86,
    y: 26,
    coins: 30,
    steps: [
      {
        kind: "pick",
        q: "Kamu nak ambil Quran dari rak. Macam mana cara yang betul?",
        options: ["Ambil dengan tangan kanan dan pegang dengan hormat", "Ambil dengan tangan kiri", "Tarik laju-laju"],
        answer: 0,
        explain: "Betul! Quran dimuliakan — ambil dengan tangan kanan dan pegang di paras dada, jangan letak di lantai.",
      },
      {
        kind: "read",
        title: "Sebelum baca: Taawuz & Basmalah",
        arab: "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ ۝ بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
        body: "A'uzu billahi minasy-syaitanir-rajim, Bismillahir-rahmanir-rahim. Kita berlindung dengan Allah sebelum membaca ayat-ayat-Nya.",
      },
      {
        kind: "read",
        title: "Jom baca Surah Al-Ikhlas",
        arab: "قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ",
        body: "Maksudnya: 'Katakanlah: Dialah Allah Yang Maha Esa. Allah tempat meminta segala sesuatu. Dia tidak beranak dan tidak diperanakkan. Dan tiada siapa pun yang setara dengan-Nya.'",
      },
      {
        kind: "pick",
        q: "Selesai membaca. Apa kita buat dengan Quran?",
        options: ["Letak atas lantai", "Tutup dengan kemas dan simpan semula di rak", "Bawa balik tanpa beritahu sesiapa"],
        answer: 1,
        explain: "Betul! Tutup Quran dengan kemas dan letakkan semula di rak supaya terjaga dan kemas.",
      },
    ],
  },
  {
    id: "solat",
    name: "Solat",
    desc: "Ikut rukun solat 2 rakaat",
    color: "#7048e8",
    x: 50,
    y: 16,
    coins: 40,
    steps: [
      {
        kind: "pick",
        q: "Kita nak solat dua rakaat. Langkah pertama…",
        options: ["Rukuk", "Berdiri tegak menghadap kiblat dan berniat", "Beri salam"],
        answer: 1,
        explain: "Betul! Berdiri tegak menghadap kiblat dan berniat solat kerana Allah.",
      },
      {
        kind: "pick",
        q: "Selepas berniat, kita…",
        options: ["Takbiratulihram — angkat tangan dan sebut 'Allahu Akbar'", "Terus sujud", "Baca tahiyat"],
        answer: 0,
        explain: "Betul! Angkat kedua-dua tangan separas telinga dan sebut 'Allahu Akbar' — solat pun bermula.",
      },
      {
        kind: "pick",
        q: "Berdiri dalam solat, kita baca…",
        options: ["Surah Al-Fatihah", "Doa qunut sahaja", "Tidak baca apa-apa"],
        answer: 0,
        explain: "Betul! Membaca Al-Fatihah ialah rukun solat — dibaca pada setiap rakaat.",
      },
      {
        kind: "pick",
        q: "Selesai membaca, pergerakan seterusnya…",
        options: ["Sujud terus", "Rukuk — tunduk dengan tangan di lutut", "Duduk"],
        answer: 1,
        explain: "Betul! Rukuk dengan tenang (tuma'ninah), belakang rata, sambil bertasbih.",
      },
      {
        kind: "pick",
        q: "Selepas rukuk, kita…",
        options: ["Iktidal — berdiri tegak semula", "Beri salam", "Sujud kedua"],
        answer: 0,
        explain: "Betul! Iktidal — bangun dari rukuk dan berdiri tegak sebentar dengan tenang.",
      },
      {
        kind: "pick",
        q: "Selepas iktidal…",
        options: ["Duduk antara dua sujud", "Sujud — dahi dan hidung di lantai", "Tahiyat akhir"],
        answer: 1,
        explain: "Betul! Sujud dengan tujuh anggota: dahi dan hidung, dua tangan, dua lutut dan dua kaki.",
      },
      {
        kind: "pick",
        q: "Bangun dari sujud pertama, kita…",
        options: ["Duduk antara dua sujud", "Terus berdiri", "Beri salam"],
        answer: 0,
        explain: "Betul! Duduk antara dua sujud dengan tenang, kemudian sujud kali kedua — begitu juga rakaat kedua.",
      },
      {
        kind: "pick",
        q: "Di akhir rakaat kedua, langkah terakhir solat…",
        options: ["Rukuk sekali lagi", "Tahiyat akhir, kemudian beri salam ke kanan dan ke kiri", "Terus bangun dan berjalan"],
        answer: 1,
        explain: "Betul! Baca tahiyat akhir dan selawat, kemudian beri salam: 'Assalamualaikum warahmatullah' ke kanan dan ke kiri.",
      },
      {
        kind: "read",
        title: "Alhamdulillah, selesai solat!",
        body: "Kamu sudah ikut tertib rukun solat dua rakaat dengan betul: niat, takbir, Al-Fatihah, rukuk, iktidal, dua sujud, tahiyat dan salam. Solat ialah tiang agama — jangan tinggal solat lima waktu ya!",
      },
    ],
  },
  {
    id: "kuliah",
    name: "Dengar Kuliah",
    desc: "Duduk & dengar ustaz",
    color: "#e8590c",
    x: 85,
    y: 76,
    coins: 20,
    steps: [
      {
        kind: "pick",
        q: "Ustaz nak mula kuliah. Kamu duduk macam mana?",
        options: ["Bising bermain dengan kawan", "Duduk dengan tertib dan senyap", "Baring tidur"],
        answer: 1,
        explain: "Betul! Duduk tertib dan dengar dengan telinga dan hati — itu adab menuntut ilmu.",
      },
      {
        kind: "read",
        title: "Ustaz bercerita…",
        body: "Ustaz berkata: 'Tahukah kamu, solat berjemaah di masjid pahalanya 27 kali ganda berbanding solat seorang diri di rumah. Sebab itu Nabi Muhammad SAW sangat suka solat berjemaah, dan Baginda juga sayang kanak-kanak yang datang ke masjid.'",
      },
      {
        kind: "pick",
        q: "Soalan ustaz: berapa kali ganda pahala solat berjemaah berbanding solat seorang diri?",
        options: ["2 kali ganda", "27 kali ganda", "5 kali ganda"],
        answer: 1,
        explain: "Betul, 27 kali ganda! Pandai — kamu dengar kuliah dengan baik.",
      },
      {
        kind: "read",
        title: "Selesai kuliah",
        body: "Ucapkan 'Terima kasih, ustaz' dan bersurai dengan tertib. Ilmu yang didengar, elok diamalkan — ajak ibu dan ayah solat berjemaah di masjid!",
      },
    ],
  },
];
