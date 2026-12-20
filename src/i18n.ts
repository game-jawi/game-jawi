// UI language support: Melayu (Rumi), English, Jawi script.
// Only UI labels and instructions are translated here. Learning content —
// Jawi question prompts, options, passages, explanations, location names and
// facts, letter names, shop item names — stays as authored in game-data.ts.

export type Lang = "ms" | "en" | "jw";

export const LANGS: { id: Lang; label: string }[] = [
  { id: "ms", label: "Melayu" },
  { id: "en", label: "English" },
  { id: "jw", label: "جاوي" },
];

export interface Dict {
  language: string;
  loading: string;
  introGreeting: string;
  introTap: string;
  // Auth
  tagline: string;
  loginTab: string;
  registerTab: string;
  displayName: string;
  displayNamePh: string;
  username: string;
  usernamePh: string;
  password: string;
  passwordPh: string;
  rememberMe: string;
  wait: string;
  loginBtn: string;
  registerBtn: string;
  authNote: string;
  errNoUsername: string;
  errNoPassword: string;
  errNoDisplay: string;
  loginFailed: string;
  registerFailed: string;
  // HUD / nav
  coinsAria: (n: number) => string;
  starsAria: (n: number) => string;
  logout: string;
  logoutAria: string;
  soundMuteAria: string;
  soundUnmuteAria: string;
  navAria: string;
  navPeta: string;
  navKedai: string;
  navHuruf: string;
  navSilibus: string;
  navMasjid: string;
  navAkhlak: string;
  navTiru: string;
  navLatih: string;
  navHafazan: string;
  navAmali: string;
  navTajwid: string;
  navLaporan: string;
  saveError: string;
  avatarAria: string;
  // Quiz
  quit: string;
  quitAria: string;
  timeLeftAria: string;
  progressAria: string;
  marksWord: string;
  susunPlaceholder: string;
  yourAnswerAria: string;
  tileChoicesAria: string;
  removeTileAria: (tile: string) => string;
  pickTileAria: (tile: string) => string;
  typeLabel: string;
  typePlaceholder: string;
  correctMsg: string;
  wrongMsg: string;
  correctAnswerLabel: string;
  checkAnswer: string;
  finishBtn: string;
  nextBtn: string;
  starsOfAria: (n: number) => string;
  // Level / exam chrome
  levelSubtitle: (year: number, title: string) => string;
  examTitle: string;
  examSubtitle: string;
  secA: string;
  secB: string;
  secC: string;
  secD: string;
  secE: string;
  yearTitles: Record<number, string>;
  // Results
  correctOf: (c: number, t: number) => string;
  coinsPlus: (n: number) => string;
  needStar: string;
  playAgain: string;
  backToMap: string;
  examResultTitle: string;
  grade1: string;
  grade2: string;
  grade3: string;
  grade4: string;
  examCorrectLine: (c: number, t: number, m: number) => string;
  bestScore: (m: number) => string;
  examNote: string;
  tryAgain: string;
  // Map
  mapTagline: string;
  yearLabel: (y: number) => string;
  playAtAria: (name: string, y: number) => string;
  lockedAria: (name: string) => string;
  playBtn: string;
  lockedBadge: string;
  upkkCardTitle: string;
  upkkDesc: (best: number | null) => string;
  startExam: string;
  upkkLocked: (n: number) => string;
  // Shop
  yourAvatar: string;
  coinsWord: string;
  skinLabel: string;
  skinGroupAria: string;
  skinAria: (i: number) => string;
  headLabel: string;
  headGroupAria: string;
  bajuLabel: string;
  bajuGroupAria: string;
  noneOpt: string;
  defaultBaju: string;
  shopTitle: string;
  notEnough: string;
  boughtMsg: string;
  ownedBtn: string;
  ownedAria: (name: string) => string;
  buyAria: (name: string, price: number) => string;
  // Huruf
  hurufTitle: string;
  sayIt: string;
  letterAria: (nama: string) => string;
  saksiTitle: string;
  saksiDesc: string;
  ajnabiTitle: string;
  ajnabiDesc: string;
  tambahanTitle: string;
  tambahanDesc: string;
  // Silibus
  silibusTitle: string;
  silibusTopics: Record<number, string>;
  khatNote: string;
  upkkFormatTitle: string;
  upkkFormatSub: string;
  upkkRows: [string, string][];
  sourceNote: string;
  // Jalan-Jalan Masjid
  masjidTitle: string;
  masjidIntro: string;
  masjidStepOf: (i: number, n: number) => string;
  masjidNext: string;
  masjidTryAgain: string;
  masjidDoneTitle: string;
  masjidDoneBody: (coins: number) => string;
  masjidCollect: string;
  masjidDoneCount: (done: number, total: number) => string;
  masjidGoAria: (name: string) => string;
  masjidDoneBadge: string;
  masjidWalkHint: string;
  masjidCamHint: string;
  masjidLoadError: string;
  // Akhlak Terpuji
  akhlakTitle: string;
  akhlakIntro: string;
  akhlakTabMain: string;
  akhlakTabBelajar: string;
  akhlakTabKoleksi: string;
  akhlakBandMudah: string;
  akhlakBandMudahDesc: string;
  akhlakBandCabaran: string;
  akhlakBandCabaranDesc: string;
  akhlakBandCampuran: string;
  akhlakBandCampuranDesc: string;
  akhlakStart: string;
  akhlakQuestionOf: (i: number, n: number) => string;
  akhlakLevelMudah: string;
  akhlakLevelCabaran: string;
  akhlakTryAgain: string;
  akhlakPraise: string[];
  akhlakDalil: string;
  akhlakSummaryTitle: string;
  akhlakGoodThemes: string;
  akhlakPracticeThemes: string;
  akhlakAllGood: string;
  akhlakKeepGoing: string;
  akhlakNewCards: string;
  akhlakBestLine: (stars: number, score: number) => string;
  akhlakPlaysLine: (n: number) => string;
  akhlakBack: string;
  akhlakBelajarIntro: string;
  akhlakKoleksiIntro: string;
  akhlakCardLocked: string;
  akhlakCardTraced: string;
  akhlakCardHint: string;
  akhlakCardsCount: (n: number, total: number) => string;
  akhlakMascotIntro: string;
  akhlakMascotSummary: string;
  // Tiru Tulisan Jawi
  tiruTitle: string;
  tiruIntro: string;
  tiruModeDots: string;
  tiruModeGarisan: string;
  tiruDotsHint: string;
  tiruGarisanHint: string;
  tiruClear: string;
  tiruCheck: string;
  tiruRetry: string;
  tiruNext: string;
  tiruBack: string;
  tiruLocked: string;
  tiruProgressLine: (done: number, total: number) => string;
  tiruScoreLine: (pct: number) => string;
  tiruPraise3: string;
  tiruPraise2: string;
  tiruPraise1: string;
  tiruPraise0: string;
  tiruMascotIntro: string;
  tiruCanvasAria: (label: string) => string;
  // v1.2.0 — Latih Tubi, Hafazan, Amali, Tajwid, Laporan
  latihTitle: string;
  latihIntro: string;
  latihPickSubject: string;
  latihModeLatihan: string;
  latihModeLatihanDesc: string;
  latihModeSim: string;
  latihModeSimDesc: string;
  latihAllTopics: string;
  latihQuestions: (n: number) => string;
  latihStart: string;
  latihDone: string;
  latihScore: (c: number, t: number, pct: number) => string;
  simPass: string;
  simFail: string;
  simBest: (n: number) => string;
  simTimeUp: string;
  orderHint: string;
  orderCheck: string;
  orderClear: string;
  hafazanTitle: string;
  hafazanIntro: string;
  hafazanSurah: string;
  hafazanDoa: string;
  hafazanDengar: string;
  hafazanLengkap: string;
  hafazanSusun: string;
  hafazanSemak: string;
  hafazanListen: string;
  hafazanRepeat: (n: number) => string;
  hafazanRepeatBtn: string;
  hafazanHideWord: string;
  hafazanHideHalf: string;
  hafazanHideFull: string;
  hafazanNextAyat: string;
  hafazanReveal: string;
  hafazanMarkHafal: string;
  hafazanMarkSedang: string;
  statusBelum: string;
  statusSedang: string;
  statusHafal: string;
  hafazanAyatOf: (i: number, n: number) => string;
  hafazanDoneLine: (h: number, t: number) => string;
  amaliTitle: string;
  amaliIntro: string;
  amaliWudhu: string;
  amaliRukun: string;
  amaliBacaan: string;
  amaliBetul: string;
  amaliSort: string;
  amaliRukunWudhu: string;
  amaliSunatWudhu: string;
  amaliBatalWudhu: string;
  amaliSyaratSah: string;
  amaliBatalSolat: string;
  tajwidTitle: string;
  tajwidIntro: string;
  tajwidMakhraj: string;
  tajwidNun: string;
  tajwidMad: string;
  tajwidQalqalah: string;
  tajwidLetters: string;
  tajwidHow: string;
  laporanTitle: string;
  laporanIntro: string;
  laporanMastery: string;
  laporanWeak: string;
  laporanNoWeak: string;
  laporanRepeatTopic: string;
  laporanSessions: string;
  laporanWeek: (n: number) => string;
  laporanStars: string;
  laporanPrint: string;
  laporanCopy: string;
  laporanCopied: string;
  laporanNoData: string;
  laporanHafazan: string;
  laporanSim: string;
  backBtn: string;
  simPaperPick: string;
  simPaperDesc: string;
  simSection: (s: string) => string;
  simMarks: (m: number, t: number) => string;
  simGrade: (g: string) => string;
  simWriteAnswer: string;
  simShowSkema: string;
  simSkema: string;
  simSelfMark: string;
  simMark0: string;
  simMark1: string;
  simMark2: string;
  simSubmit: string;
  simAnswered: (a: number, t: number) => string;
  jawiMode: string;
  jawiModeDesc: string;
  laporanCountdown: string;
  laporanCountdownDays: (d: number) => string;
  laporanCalendar: string;
  calPchi: string;
  calQuran: string;
  calWritten: string;
  calNote: string;
}

const ms: Dict = {
  language: "Bahasa",
  loading: "Memuatkan Game Jawi…",
  introGreeting: "Assalamualaikum",
  introTap: "Tekan di mana-mana untuk mula",
  tagline:
    "Jelajah taman 20 masjid terkenal dunia, jawab kuiz Jawi KAFA Tahun 1–5, kumpul dinar dan bersedia untuk UPKK!",
  loginTab: "Log Masuk",
  registerTab: "Daftar Baru",
  displayName: "Nama panggilan",
  displayNamePh: "Contoh: Ahmad",
  username: "Nama pengguna",
  usernamePh: "Contoh: ahmad2026",
  password: "Kata laluan",
  passwordPh: "Sekurang-kurangnya 4 huruf",
  rememberMe: "Ingat nama pengguna & kata laluan saya",
  wait: "Sila tunggu…",
  loginBtn: "Masuk & Main",
  registerBtn: "Daftar & Main",
  authNote:
    "Progress, dinar dan avatar disimpan dalam akaun kamu — log masuk di telefon mana pun, progress ikut sama.",
  errNoUsername: "Isi nama pengguna dahulu.",
  errNoPassword: "Isi kata laluan dahulu.",
  errNoDisplay: "Isi nama panggilan dahulu.",
  loginFailed: "Log masuk gagal. Cuba lagi.",
  registerFailed: "Pendaftaran gagal. Cuba lagi.",
  coinsAria: (n) => `${n} dinar`,
  starsAria: (n) => `${n} bintang`,
  logout: "Keluar",
  logoutAria: "Log keluar",
  soundMuteAria: "Matikan bunyi",
  soundUnmuteAria: "Hidupkan bunyi",
  navAria: "Menu utama",
  navPeta: "Peta Masjid",
  navKedai: "Kedai & Avatar",
  navHuruf: "Huruf Jawi",
  navSilibus: "Silibus & UPKK",
  navMasjid: "Masjid",
  navAkhlak: "Akhlak",
  navTiru: "Tiru Jawi",
  navLatih: "Latih Tubi",
  navHafazan: "Hafazan",
  navAmali: "Amali Solat",
  navTajwid: "Tajwid",
  navLaporan: "Laporan",
  saveError: "Progress gagal disimpan ke akaun. Semak internet dan cuba main semula.",
  avatarAria: "Avatar pemain",
  quit: "✕ Keluar",
  quitAria: "Keluar kuiz",
  timeLeftAria: "Masa berbaki",
  progressAria: "Kemajuan kuiz",
  marksWord: "markah",
  susunPlaceholder: "Tekan kepingan di bawah ikut urutan…",
  yourAnswerAria: "Jawapan kamu",
  tileChoicesAria: "Kepingan pilihan",
  removeTileAria: (tile) => `Buang kepingan ${tile}`,
  pickTileAria: (tile) => `Pilih kepingan ${tile}`,
  typeLabel: "Taip jawapan kamu (Rumi)",
  typePlaceholder: "Taip di sini…",
  correctMsg: "Betul! Bagus!",
  wrongMsg: "Belum tepat — cuba ingat ni:",
  correctAnswerLabel: "Jawapan yang betul:",
  checkAnswer: "Semak Jawapan",
  finishBtn: "Siap — Hantar",
  nextBtn: "Soalan Seterusnya",
  starsOfAria: (n) => `${n} daripada 3 bintang`,
  levelSubtitle: (year, title) => `Taman masjid · Tahun ${year} — ${title}`,
  examTitle: "Simulasi UPKK — Jawi & Khat (UPKK 05)",
  examSubtitle: "70 markah · 1 jam 15 minit · Bahagian A–E",
  secA: "Bahagian A — Perkara Asas",
  secB: "Bahagian B — Aneka Pilihan",
  secC: "Bahagian C — Pelbagai Bentuk",
  secD: "Bahagian D — Subjektif",
  secE: "Bahagian E — Khat",
  yearTitles: {
    1: "Asas Huruf & Suku Kata",
    2: "Perkataan Panjang & Ayat Pendek",
    3: "Imbuhan, Diftong & Kata Ganda",
    4: "Hamzah, Akronim & Jenis Ayat",
    5: "Teks, Rumikan & Khat Lanjutan",
  },
  correctOf: (c, t) => `${c} daripada ${t} soalan betul`,
  coinsPlus: (n) => `+${n} dinar`,
  needStar:
    "Dapat sekurang-kurangnya 1 bintang (3 soalan betul) untuk buka lokasi seterusnya. Cuba lagi!",
  playAgain: "Main Semula",
  backToMap: "Kembali ke Peta",
  examResultTitle: "Keputusan Simulasi UPKK 05",
  grade1: "Cemerlang!",
  grade2: "Baik!",
  grade3: "Sederhana — teruskan latihan",
  grade4: "Teruskan usaha — latih lagi di peta",
  examCorrectLine: (c, t, m) => `${c} daripada ${t} soalan betul · +${m} dinar`,
  bestScore: (m) => `Markah terbaik kamu: ${m}/70`,
  examNote:
    "Ini simulasi latihan ikut format UPKK 05 mulai 2024 (Bahagian A–E, 70 markah, 75 minit). Dalam peperiksaan sebenar, Bahagian D dan E dijawab bertulis tangan dalam Jawi — teruskan berlatih menulis di atas kertas juga!",
  tryAgain: "Cuba Lagi",
  mapTagline: "Taman Masjid Dunia — ikut laluan, jawab kuiz, kumpul bintang!",
  yearLabel: (y) => `Tahun ${y}`,
  playAtAria: (name, y) => `Main di ${name}, Tahun ${y}`,
  lockedAria: (name) => `${name} masih terkunci`,
  playBtn: "Main",
  lockedBadge: "Terkunci",
  upkkCardTitle: "Simulasi UPKK — Jawi & Khat",
  upkkDesc: (best) =>
    `Format sebenar UPKK 05 mulai 2024: Bahagian A–E, 70 markah, 1 jam 15 minit.${best !== null ? ` Markah terbaik kamu: ${best}/70.` : ""}`,
  startExam: "Mula Simulasi UPKK",
  upkkLocked: (n) =>
    `Kumpul 12 bintang di peta untuk buka mod UPKK. Kamu sekarang ada ${n} bintang.`,
  yourAvatar: "Avatar Kamu",
  coinsWord: "Dinar",
  skinLabel: "WARNA KULIT",
  skinGroupAria: "Pilih warna kulit",
  skinAria: (i) => `Warna kulit ${i}`,
  headLabel: "KEPALA / TOPI",
  headGroupAria: "Pilih gaya kepala",
  bajuLabel: "BAJU",
  bajuGroupAria: "Pilih baju",
  noneOpt: "Tiada",
  defaultBaju: "Baju Hijau",
  shopTitle: "Kedai — beli dengan dinar",
  notEnough: "Dinar tak cukup — main lagi di peta untuk kumpul dinar!",
  boughtMsg: "Berjaya dibeli! Pakai dari pilihan avatar di atas.",
  ownedBtn: "Dimiliki ✓",
  ownedAria: (name) => `${name} sudah dimiliki`,
  buyAria: (name, price) => `Beli ${name} dengan ${price} dinar`,
  hurufTitle: "37 Huruf Jawi — tekan untuk tengok",
  sayIt: "Sebut nama huruf ini kuat-kuat!",
  letterAria: (nama) => `Huruf ${nama}`,
  saksiTitle: "Huruf Saksi (vokal)",
  saksiDesc: "Alif, wau dan ya membawa bunyi vokal.",
  ajnabiTitle: "Huruf Ajnabi",
  ajnabiDesc: "Tidak boleh disambung dengan huruf selepasnya.",
  tambahanTitle: "Huruf Tambahan Melayu",
  tambahanDesc: "Ca, Nga, Pa, Ga, Va, Nya — tiada dalam abjad Arab.",
  silibusTitle: "Silibus KAFA Jawi ikut Tahun",
  silibusTopics: {
    1: "37 huruf Jawi tunggal, huruf bersambung (awal/tengah/akhir), suku kata terbuka (ba, bi, bu) & tertutup (lan, tik), perkataan dua suku kata.",
    2: "Perkataan tiga suku kata atau lebih, rangkai kata, ayat dan teks pendek.",
    3: "Imbuhan awalan, akhiran & apitan; diftong; vokal berganding; kata ganda; kata serapan Bahasa Arab & Inggeris.",
    4: "Hamzah, perkataan tradisi, kata pinjaman, akronim & singkatan (JAKIM, TADIKA), tanda baca, lima jenis ayat, Khat Nasakh.",
    5: "Pelbagai teks (cerita, berita, surat kiriman, pantun), tukar teks Jawi ↔ Rumi, Khat Riq'ah & Thuluth.",
  },
  khatNote:
    "Nota: penempatan Khat berbeza sedikit antara sumber — DSKP meletakkan Khat Nasakh di Tahun 5, manakala objektif peperiksaan JAKIM (UPKK mulai 2024) meletakkannya di Tahun 4 dan Riq'ah & Thuluth di Tahun 5. Permainan ini mengikut objektif peperiksaan JAKIM; sahkan dengan guru KAFA dan buku teks JAKIM terkini.",
  upkkFormatTitle: "Format UPKK 05 — Jawi & Khat (mulai 2024)",
  upkkFormatSub:
    "70 markah · 1 jam 15 minit · cakupan Tahun 3–5 + Perkara Asas · semua jawapan bertulis dalam Jawi.",
  upkkRows: [
    ["A — Perkara Asas", "Huruf tunggal, huruf bersambung, suku kata, perkataan mudah"],
    ["B — Aneka Pilihan", "10 soalan aneka pilihan / gabungan"],
    ["C — Pelbagai Bentuk", "Isi tempat kosong, padanan, Betul/Salah, kelaskan"],
    ["D — Subjektif", "Rumikan / Jawikan, bina ayat, kefahaman petikan"],
    ["E — Khat", "Menulis khat dengan tangan"],
  ],
  sourceNote:
    "Sumber: Format Instrumen UPKK Mulai 2024 (JAKIM, salinan semula) dan slaid Format UPKK 05 Jawi dan Khat, Unit Peperiksaan Bahagian Pendidikan JAKIM. Tiada PDF rasmi ditemui untuk muat turun awam — untuk pengesahan muktamad rujuk SIMPENI JAKIM atau guru KAFA.",
  masjidTitle: "Jalan-Jalan Masjid",
  masjidIntro:
    "Tekan mana-mana tempat dalam masjid untuk berjalan ke sana. Pergi ke stesen berwarna dan buat aktiviti — setiap aktiviti yang siap beri dinar!",
  masjidStepOf: (i, n) => `Langkah ${i} daripada ${n}`,
  masjidNext: "Seterusnya",
  masjidTryAgain: "Belum betul — cuba lagi ya!",
  masjidDoneTitle: "Tahniah, aktiviti siap!",
  masjidDoneBody: (coins) => `Kamu dapat ${coins} dinar. Dinar disimpan dalam akaun kamu.`,
  masjidCollect: "Kutip & Sambung Main",
  masjidDoneCount: (done, total) => `Aktiviti siap: ${done}/${total}`,
  masjidGoAria: (name) => `Berjalan ke ${name}`,
  masjidDoneBadge: "Siap",
  masjidWalkHint: "Tekan lantai untuk berjalan",
  masjidCamHint: "Seret untuk pusing kamera · WASD / kekunci anak panah untuk berjalan",
  masjidLoadError: "Paparan 3D tidak dapat dimuatkan. Tekan stesen untuk buat aktiviti:",
  akhlakTitle: "Akhlak Terpuji",
  akhlakIntro:
    "Belajar akhlak mulia sambil membaca Jawi. Pilih perbuatan yang paling terpuji, baca perkataan Jawi, dan kumpul kad akhlak kamu. Main dengan tenang — tiada masa, tiada kalah!",
  akhlakTabMain: "Main",
  akhlakTabBelajar: "Belajar Akhlak",
  akhlakTabKoleksi: "Koleksi Akhlak",
  akhlakBandMudah: "Tahun 1–2 · Mudah",
  akhlakBandMudahDesc: "Situasi ringkas dan baca perkataan Jawi akhlak.",
  akhlakBandCabaran: "Tahun 3–5 · Cabaran",
  akhlakBandCabaranDesc: "Situasi lebih mencabar, padankan maksud dan ejaan Jawi.",
  akhlakBandCampuran: "Campuran Semua",
  akhlakBandCampuranDesc: "Campuran situasi dan soalan Jawi semua tahap.",
  akhlakStart: "Mula Main",
  akhlakQuestionOf: (i, n) => `Soalan ${i} daripada ${n}`,
  akhlakLevelMudah: "Tahun 1–2",
  akhlakLevelCabaran: "Tahun 3–5",
  akhlakTryAgain: "Cuba lagi, kamu boleh!",
  akhlakPraise: ["Bagus sekali!", "Hebat, akhlak terpuji!", "Pandai! Teruskan!", "Masya-Allah, betul!", "Kamu anak yang baik!"],
  akhlakDalil: "Dalil:",
  akhlakSummaryTitle: "Tahniah, kamu selesai!",
  akhlakGoodThemes: "Tema yang kamu kuasai",
  akhlakPracticeThemes: "Tema untuk dilatih lagi",
  akhlakAllGood: "Semua tema dalam sesi ini kamu jawab dengan baik. Hebat!",
  akhlakKeepGoing: "Tidak mengapa — latihan menjadikan kita lebih baik. Cuba lagi ya!",
  akhlakNewCards: "Kad akhlak baharu dalam koleksi kamu:",
  akhlakBestLine: (stars, score) => `Terbaik: ${stars} bintang · ${score}/10 betul kali pertama`,
  akhlakPlaysLine: (n) => `Kamu sudah bermain ${n} kali.`,
  akhlakBack: "Kembali",
  akhlakBelajarIntro: "Baca setiap sifat akhlak terpuji: nama Jawi, maksudnya dan dalilnya. Tekan kad untuk baca dengan kuat!",
  akhlakKoleksiIntro: "Kad akhlak terkumpul apabila kamu menjawab soalan sifat itu dengan betul. Tiru tulisannya dalam mod Tiru Tulisan Jawi untuk tanda \"ditiru\".",
  akhlakCardLocked: "Belum terkumpul",
  akhlakCardTraced: "Ditiru ✓",
  akhlakCardHint: "Jawab soalan sifat ini untuk kumpul kadnya.",
  akhlakCardsCount: (n, total) => `Kad terkumpul: ${n}/${total}`,
  akhlakMascotIntro: "Assalamualaikum! Jom belajar akhlak mulia sambil membaca Jawi. Pilih tahap kamu.",
  akhlakMascotSummary: "Alhamdulillah! Kamu sudah belajar akhlak hari ini. Lihat tema yang kamu kuasai di bawah.",
  tiruTitle: "Tiru Tulisan Jawi",
  tiruIntro:
    "Sambung titik-titik bernombor untuk menulis huruf dan perkataan Jawi. Ikut nombor 1, 2, 3 perlahan-lahan dengan jari kamu. Tiada markah tolak — cuba sampai berjaya!",
  tiruModeDots: "Sambung Titik",
  tiruModeGarisan: "Ikut Garisan",
  tiruDotsHint: "Seret jari dari titik bernombor yang berkelip ke titik seterusnya.",
  tiruGarisanHint: "Ikut garisan putus-putus dengan jari kamu untuk menulis huruf ini.",
  tiruClear: "Padam",
  tiruCheck: "Semak",
  tiruRetry: "Cuba Lagi",
  tiruNext: "Seterusnya",
  tiruBack: "Kembali",
  tiruLocked: "Terkunci",
  tiruProgressLine: (done, total) => `Siap: ${done}/${total}`,
  tiruScoreLine: (pct) => `Tulisan kamu meliputi ${pct}% garisan panduan.`,
  tiruPraise3: "Masya-Allah, tulisan kamu sangat kemas!",
  tiruPraise2: "Bagus! Tulisan kamu semakin cantik.",
  tiruPraise1: "Baik! Terus berlatih, kamu semakin pandai.",
  tiruPraise0: "Tidak mengapa — cuba lagi perlahan-lahan, kamu boleh!",
  tiruMascotIntro: "Jom menulis Jawi! Sambung titik 1, 2, 3 dengan jari kamu. Perlahan-lahan ya.",
  tiruCanvasAria: (label) => `Kanvas menulis ${label}`,
  latihTitle: "Latih Tubi UPKK",
  latihIntro: "Berlatih ikut subjek UPKK. Mod Latihan santai tanpa masa — baca penerangan setiap soalan. Mod Simulasi macam peperiksaan sebenar: 60 minit, semua subjek bercampur, lulus 70%.",
  latihPickSubject: "Pilih subjek",
  latihModeLatihan: "Latihan",
  latihModeLatihanDesc: "Tanpa masa · penerangan terus · boleh cuba lagi",
  latihModeSim: "Simulasi UPKK",
  latihModeSimDesc: "Kertas bertulis sebenar: 75 minit · 70 markah · Bahagian A–D",
  latihAllTopics: "Semua topik",
  latihQuestions: (n) => `${n} soalan`,
  latihStart: "Mula",
  latihDone: "Latihan siap!",
  latihScore: (c, t, pct) => `${c} daripada ${t} betul (${pct}%)`,
  simPass: "Tahniah — LULUS! Kamu bersedia untuk UPKK.",
  simFail: "Belum lulus — semak topik lemah di Laporan dan berlatih lagi. Kamu boleh!",
  simBest: (n) => `Markah simulasi terbaik: ${n}%`,
  simTimeUp: "Masa tamat!",
  orderHint: "Tekan kad mengikut urutan yang betul.",
  orderCheck: "Semak Urutan",
  orderClear: "Padam",
  hafazanTitle: "Hafazan Surah & Doa",
  hafazanIntro: "Hafal surah lazim dan doa harian sedikit demi sedikit. Dengar, ikut, lengkapkan ayat, susun ayat, kemudian semak hafazan kamu.",
  hafazanSurah: "Surah Lazim",
  hafazanDoa: "Doa Harian",
  hafazanDengar: "Dengar & Ikut",
  hafazanLengkap: "Lengkapkan Ayat",
  hafazanSusun: "Susun Ayat",
  hafazanSemak: "Semak Hafazan",
  hafazanListen: "Dengar",
  hafazanRepeat: (n) => `Ulang: ${n} kali`,
  hafazanRepeatBtn: "Saya dah ulang",
  hafazanHideWord: "Sembunyi perkataan akhir",
  hafazanHideHalf: "Sembunyi separuh ayat",
  hafazanHideFull: "Sembunyi ayat penuh",
  hafazanNextAyat: "Ayat seterusnya ialah?",
  hafazanReveal: "Tunjuk jawapan",
  hafazanMarkHafal: "Saya dah hafal ✓",
  hafazanMarkSedang: "Sedang menghafal",
  statusBelum: "Belum mula",
  statusSedang: "Sedang hafal",
  statusHafal: "Hafal ✓",
  hafazanAyatOf: (i, n) => `Ayat ${i} daripada ${n}`,
  hafazanDoneLine: (h, t) => `${h} daripada ${t} surah telah hafal`,
  amaliTitle: "Amali Solat",
  amaliIntro: "Belajar wudhu dan solat langkah demi langkah: susun tertib, kenal rukun dan sunat, baca bacaan solat, dan betulkan kesilapan.",
  amaliWudhu: "Tertib Wudhu",
  amaliRukun: "Rukun Solat 13",
  amaliBacaan: "Bacaan Solat",
  amaliBetul: "Betulkan Kesilapan",
  amaliSort: "Rukun, Sunat & Batal",
  amaliRukunWudhu: "Rukun Wudhu (6)",
  amaliSunatWudhu: "Sunat Wudhu",
  amaliBatalWudhu: "Perkara Membatalkan Wudhu",
  amaliSyaratSah: "Syarat Sah Solat",
  amaliBatalSolat: "Perkara Membatalkan Solat",
  tajwidTitle: "Tajwid",
  tajwidIntro: "Belajar menyebut huruf al-Quran dengan betul: tempat keluar huruf (makhraj), hukum nun sakinah, mad, qalqalah dan tanda waqaf.",
  tajwidMakhraj: "Makhraj Huruf",
  tajwidNun: "Nun Sakinah & Tanwin",
  tajwidMad: "Mad",
  tajwidQalqalah: "Qalqalah & Waqaf",
  tajwidLetters: "Huruf",
  tajwidHow: "Cara baca",
  laporanTitle: "Laporan Ibu Bapa",
  laporanIntro: "Ringkasan kemajuan anak dalam semua mod permainan. Topik di bawah 60% disenaraikan supaya ulangkaji boleh tertumpu.",
  laporanMastery: "Penguasaan Mengikut Subjek",
  laporanWeak: "Topik Perlu Ulangkaji (bawah 60%)",
  laporanNoWeak: "Tiada topik lemah setakat ini — tahniah!",
  laporanRepeatTopic: "Ulang topik ini",
  laporanSessions: "Sesi Latihan",
  laporanWeek: (n) => `${n} sesi minggu ini`,
  laporanStars: "Bintang & Dinar",
  laporanPrint: "Cetak Laporan",
  laporanCopy: "Salin Ringkasan (WhatsApp)",
  laporanCopied: "Ringkasan disalin ✓",
  laporanNoData: "Belum ada data — main Latih Tubi, Hafazan, Amali atau Tajwid dahulu.",
  laporanHafazan: "Hafazan",
  laporanSim: "Simulasi UPKK",
  backBtn: "Kembali",
  simPaperPick: "Pilih kertas bertulis",
  simPaperDesc: "Format JAKIM: 75 minit · 70 markah · Bahagian A (10) · B (10) · C (30) · D (20). Gred: A ≥80% · B ≥65% · C ≥50% · D ≥40% · E <40%. Lulus = C ke atas.",
  simSection: (s) => `Bahagian ${s}`,
  simMarks: (m, t) => `${m} / ${t} markah`,
  simGrade: (g) => `Gred ${g}`,
  simWriteAnswer: "Tulis jawapan kamu di sini (dalam Jawi seperti peperiksaan sebenar, atau Rumi untuk latihan)",
  simShowSkema: "Tunjuk Skema Jawapan",
  simSkema: "Skema jawapan",
  simSelfMark: "Tanda markah kamu sendiri dengan jujur:",
  simMark0: "0 — salah / tiada jawapan",
  simMark1: "1 — sebahagian betul",
  simMark2: "2 — betul dan lengkap",
  simSubmit: "Hantar Kertas",
  simAnswered: (a, t) => `${a} / ${t} dijawab`,
  jawiMode: "Mod Jawab Jawi",
  jawiModeDesc: "Soalan dan pilihan dipaparkan dalam tulisan Jawi — seperti kertas UPKK sebenar.",
  laporanCountdown: "Kiraan Detik UPKK",
  laporanCountdownDays: (d) => `${d} hari lagi ke kertas bertulis UPKK (anggaran)`,
  laporanCalendar: "Kalendar Komponen UPKK",
  calPchi: "PCHI & Amali Solat (berterusan): Jun – Sep",
  calQuran: "Al-Quran — bacaan (UPKK 01): Sep – Okt",
  calWritten: "Kertas bertulis (Akidah, Sirah, Adab, Jawi & Khat, Bahasa Arab, Ibadah): awal Nov",
  calNote: "Tarikh anggaran mengikut corak jadual JAKIM (kertas bertulis 2026: 2–5 Nov 2026). Semak jadual rasmi JAKIM untuk tarikh tepat.",
};

const en: Dict = {
  language: "Language",
  loading: "Loading Jawi Game…",
  introGreeting: "Assalamualaikum",
  introTap: "Tap anywhere to start",
  tagline:
    "Explore the gardens of 20 famous mosques around the world, answer KAFA Jawi quizzes for Years 1–5, collect dinars and get ready for UPKK!",
  loginTab: "Log In",
  registerTab: "Register",
  displayName: "Nickname",
  displayNamePh: "Example: Ahmad",
  username: "Username",
  usernamePh: "Example: ahmad2026",
  password: "Password",
  passwordPh: "At least 4 characters",
  rememberMe: "Remember my username & password",
  wait: "Please wait…",
  loginBtn: "Log In & Play",
  registerBtn: "Register & Play",
  authNote:
    "Your progress, dinars and avatar are saved in your account — log in on any phone and your progress follows you.",
  errNoUsername: "Enter your username first.",
  errNoPassword: "Enter your password first.",
  errNoDisplay: "Enter your nickname first.",
  loginFailed: "Login failed. Try again.",
  registerFailed: "Registration failed. Try again.",
  coinsAria: (n) => `${n} dinars`,
  starsAria: (n) => `${n} stars`,
  logout: "Log out",
  logoutAria: "Log out",
  soundMuteAria: "Mute sounds",
  soundUnmuteAria: "Turn sounds on",
  navAria: "Main menu",
  navPeta: "Mosque Map",
  navKedai: "Shop & Avatar",
  navHuruf: "Jawi Letters",
  navSilibus: "Syllabus & UPKK",
  navMasjid: "Mosque",
  navAkhlak: "Akhlak",
  navTiru: "Trace Jawi",
  navLatih: "UPKK Drills",
  navHafazan: "Memorisation",
  navAmali: "Prayer Practice",
  navTajwid: "Tajwid",
  navLaporan: "Report",
  saveError: "Progress could not be saved to your account. Check your internet and play again.",
  avatarAria: "Player avatar",
  quit: "✕ Quit",
  quitAria: "Quit quiz",
  timeLeftAria: "Time remaining",
  progressAria: "Quiz progress",
  marksWord: "marks",
  susunPlaceholder: "Tap the tiles below in order…",
  yourAnswerAria: "Your answer",
  tileChoicesAria: "Tile choices",
  removeTileAria: (tile) => `Remove tile ${tile}`,
  pickTileAria: (tile) => `Pick tile ${tile}`,
  typeLabel: "Type your answer (Rumi)",
  typePlaceholder: "Type here…",
  correctMsg: "Correct! Well done!",
  wrongMsg: "Not quite — remember this:",
  correctAnswerLabel: "The correct answer:",
  checkAnswer: "Check Answer",
  finishBtn: "Done — Submit",
  nextBtn: "Next Question",
  starsOfAria: (n) => `${n} of 3 stars`,
  levelSubtitle: (year, title) => `Mosque garden · Year ${year} — ${title}`,
  examTitle: "UPKK Simulation — Jawi & Khat (UPKK 05)",
  examSubtitle: "70 marks · 1 hour 15 minutes · Sections A–E",
  secA: "Section A — Basics",
  secB: "Section B — Multiple Choice",
  secC: "Section C — Various Forms",
  secD: "Section D — Subjective",
  secE: "Section E — Khat",
  yearTitles: {
    1: "Letter Basics & Syllables",
    2: "Long Words & Short Sentences",
    3: "Affixes, Diphthongs & Reduplication",
    4: "Hamzah, Acronyms & Sentence Types",
    5: "Texts, Romanising & Advanced Khat",
  },
  correctOf: (c, t) => `${c} of ${t} questions correct`,
  coinsPlus: (n) => `+${n} dinars`,
  needStar: "Get at least 1 star (3 correct answers) to unlock the next location. Try again!",
  playAgain: "Play Again",
  backToMap: "Back to Map",
  examResultTitle: "UPKK 05 Simulation Result",
  grade1: "Excellent!",
  grade2: "Good!",
  grade3: "Fair — keep practising",
  grade4: "Keep going — practise more on the map",
  examCorrectLine: (c, t, m) => `${c} of ${t} questions correct · +${m} dinars`,
  bestScore: (m) => `Your best score: ${m}/70`,
  examNote:
    "This is a practice simulation following the UPKK 05 format from 2024 (Sections A–E, 70 marks, 75 minutes). In the real exam, Sections D and E are answered handwritten in Jawi — keep practising writing on paper too!",
  tryAgain: "Try Again",
  mapTagline: "World Mosque Gardens — follow the path, answer quizzes, collect stars!",
  yearLabel: (y) => `Year ${y}`,
  playAtAria: (name, y) => `Play at ${name}, Year ${y}`,
  lockedAria: (name) => `${name} is still locked`,
  playBtn: "Play",
  lockedBadge: "Locked",
  upkkCardTitle: "UPKK Simulation — Jawi & Khat",
  upkkDesc: (best) =>
    `The real UPKK 05 format from 2024: Sections A–E, 70 marks, 1 hour 15 minutes.${best !== null ? ` Your best score: ${best}/70.` : ""}`,
  startExam: "Start UPKK Simulation",
  upkkLocked: (n) => `Collect 12 stars on the map to unlock UPKK mode. You now have ${n} stars.`,
  yourAvatar: "Your Avatar",
  coinsWord: "Dinars",
  skinLabel: "SKIN COLOUR",
  skinGroupAria: "Choose skin colour",
  skinAria: (i) => `Skin colour ${i}`,
  headLabel: "HEAD / HAT",
  headGroupAria: "Choose head style",
  bajuLabel: "SHIRT",
  bajuGroupAria: "Choose shirt",
  noneOpt: "None",
  defaultBaju: "Green Shirt",
  shopTitle: "Shop — buy with dinars",
  notEnough: "Not enough dinars — play more on the map to collect dinars!",
  boughtMsg: "Bought! Wear it from the avatar choices above.",
  ownedBtn: "Owned ✓",
  ownedAria: (name) => `${name} already owned`,
  buyAria: (name, price) => `Buy ${name} for ${price} dinars`,
  hurufTitle: "37 Jawi Letters — tap to view",
  sayIt: "Say this letter's name out loud!",
  letterAria: (nama) => `Letter ${nama}`,
  saksiTitle: "Witness Letters (vowels)",
  saksiDesc: "Alif, wau and ya carry the vowel sounds.",
  ajnabiTitle: "Ajnabi Letters",
  ajnabiDesc: "Cannot be joined to the letter after them.",
  tambahanTitle: "Extra Malay Letters",
  tambahanDesc: "Ca, Nga, Pa, Ga, Va, Nya — not in the Arabic alphabet.",
  silibusTitle: "KAFA Jawi Syllabus by Year",
  silibusTopics: {
    1: "37 single Jawi letters, joined letters (start/middle/end), open syllables (ba, bi, bu) & closed syllables (lan, tik), two-syllable words.",
    2: "Words of three syllables or more, word phrases, short sentences and texts.",
    3: "Prefixes, suffixes & circumfixes; diphthongs; vowel clusters; reduplication; loanwords from Arabic & English.",
    4: "Hamzah, traditional words, loanwords, acronyms & abbreviations (JAKIM, TADIKA), punctuation, five sentence types, Khat Nasakh.",
    5: "Various texts (stories, news, letters, pantun), converting text Jawi ↔ Rumi, Khat Riq'ah & Thuluth.",
  },
  khatNote:
    "Note: Khat placement differs slightly between sources — the DSKP places Khat Nasakh in Year 5, while the JAKIM exam objectives (UPKK from 2024) place it in Year 4 and Riq'ah & Thuluth in Year 5. This game follows the JAKIM exam objectives; please confirm with your KAFA teacher and the latest JAKIM textbook.",
  upkkFormatTitle: "UPKK 05 Format — Jawi & Khat (from 2024)",
  upkkFormatSub:
    "70 marks · 1 hour 15 minutes · covers Years 3–5 + Basics · all answers written in Jawi.",
  upkkRows: [
    ["A — Basics", "Single letters, joined letters, syllables, simple words"],
    ["B — Multiple Choice", "10 multiple-choice / combined questions"],
    ["C — Various Forms", "Fill in the blanks, matching, True/False, classify"],
    ["D — Subjective", "Romanise / Jawi-ise, build sentences, passage comprehension"],
    ["E — Khat", "Writing khat by hand"],
  ],
  sourceNote:
    "Sources: UPKK Instrument Format from 2024 (JAKIM, republished copy) and the UPKK 05 Jawi and Khat Format slides, Examination Unit, JAKIM Education Division. No official PDF was found for public download — for final confirmation refer to SIMPENI JAKIM or your KAFA teacher.",
  masjidTitle: "Mosque Walkabout",
  masjidIntro:
    "Tap anywhere inside the mosque to walk there. Visit a coloured station and do its activity — every finished activity earns dinars!",
  masjidStepOf: (i, n) => `Step ${i} of ${n}`,
  masjidNext: "Next",
  masjidTryAgain: "Not quite — try again!",
  masjidDoneTitle: "Well done, activity complete!",
  masjidDoneBody: (coins) => `You earned ${coins} dinars. They are saved in your account.`,
  masjidCollect: "Collect & Keep Playing",
  masjidDoneCount: (done, total) => `Activities done: ${done}/${total}`,
  masjidGoAria: (name) => `Walk to ${name}`,
  masjidDoneBadge: "Done",
  masjidWalkHint: "Tap the floor to walk",
  masjidCamHint: "Drag to spin the camera · WASD / arrow keys to walk",
  masjidLoadError: "The 3D view could not load. Tap a station to do its activity:",
  akhlakTitle: "Praiseworthy Character",
  akhlakIntro:
    "Learn noble character while reading Jawi. Choose the most praiseworthy action, read Jawi akhlak words, and collect your akhlak cards. Play calmly — no timer, no losing!",
  akhlakTabMain: "Play",
  akhlakTabBelajar: "Learn Akhlak",
  akhlakTabKoleksi: "Akhlak Collection",
  akhlakBandMudah: "Years 1–2 · Easy",
  akhlakBandMudahDesc: "Simple situations and reading Jawi akhlak words.",
  akhlakBandCabaran: "Years 3–5 · Challenge",
  akhlakBandCabaranDesc: "Harder situations, matching meanings and Jawi spelling.",
  akhlakBandCampuran: "Mixed All",
  akhlakBandCampuranDesc: "A mix of situations and Jawi questions at every level.",
  akhlakStart: "Start Playing",
  akhlakQuestionOf: (i, n) => `Question ${i} of ${n}`,
  akhlakLevelMudah: "Years 1–2",
  akhlakLevelCabaran: "Years 3–5",
  akhlakTryAgain: "Try again, you can do it!",
  akhlakPraise: ["Well done!", "Great, praiseworthy character!", "Clever! Keep going!", "Masha-Allah, correct!", "You are a good child!"],
  akhlakDalil: "Evidence:",
  akhlakSummaryTitle: "Well done, you finished!",
  akhlakGoodThemes: "Themes you mastered",
  akhlakPracticeThemes: "Themes to practise more",
  akhlakAllGood: "You answered every theme in this session well. Amazing!",
  akhlakKeepGoing: "That is okay — practice makes us better. Try again!",
  akhlakNewCards: "New akhlak cards in your collection:",
  akhlakBestLine: (stars, score) => `Best: ${stars} stars · ${score}/10 first-try correct`,
  akhlakPlaysLine: (n) => `You have played ${n} times.`,
  akhlakBack: "Back",
  akhlakBelajarIntro: "Read each praiseworthy trait: its Jawi name, meaning and evidence. Tap a card to read it out loud!",
  akhlakKoleksiIntro: "Akhlak cards are collected when you answer that trait's question correctly. Trace its writing in Trace Jawi mode for the \"traced\" mark.",
  akhlakCardLocked: "Not collected yet",
  akhlakCardTraced: "Traced ✓",
  akhlakCardHint: "Answer this trait's question to collect its card.",
  akhlakCardsCount: (n, total) => `Cards collected: ${n}/${total}`,
  akhlakMascotIntro: "Assalamualaikum! Let us learn noble character while reading Jawi. Choose your level.",
  akhlakMascotSummary: "Alhamdulillah! You learned akhlak today. See the themes you mastered below.",
  tiruTitle: "Trace Jawi Writing",
  tiruIntro:
    "Connect the numbered dots to write Jawi letters and words. Follow 1, 2, 3 slowly with your finger. No marks deducted — keep trying until you succeed!",
  tiruModeDots: "Connect the Dots",
  tiruModeGarisan: "Follow the Line",
  tiruDotsHint: "Drag your finger from the pulsing numbered dot to the next dot.",
  tiruGarisanHint: "Follow the dashed line with your finger to write this letter.",
  tiruClear: "Clear",
  tiruCheck: "Check",
  tiruRetry: "Try Again",
  tiruNext: "Next",
  tiruBack: "Back",
  tiruLocked: "Locked",
  tiruProgressLine: (done, total) => `Done: ${done}/${total}`,
  tiruScoreLine: (pct) => `Your writing covers ${pct}% of the guide line.`,
  tiruPraise3: "Masha-Allah, your writing is very neat!",
  tiruPraise2: "Good! Your writing is getting prettier.",
  tiruPraise1: "Nice! Keep practising, you are improving.",
  tiruPraise0: "That is okay — try again slowly, you can do it!",
  tiruMascotIntro: "Let us write Jawi! Connect dots 1, 2, 3 with your finger. Slowly now.",
  tiruCanvasAria: (label) => `Writing canvas for ${label}`,
  latihTitle: "UPKK Drills",
  latihIntro: "Practise by UPKK subject. Practice mode is relaxed with no timer — read the explanation for every question. Simulation mode is like the real exam: 60 minutes, all subjects mixed, pass at 70%.",
  latihPickSubject: "Choose a subject",
  latihModeLatihan: "Practice",
  latihModeLatihanDesc: "No timer · instant explanations · retry gently",
  latihModeSim: "UPKK Simulation",
  latihModeSimDesc: "Real written paper: 75 minutes · 70 marks · Sections A–D",
  latihAllTopics: "All topics",
  latihQuestions: (n) => `${n} questions`,
  latihStart: "Start",
  latihDone: "Practice complete!",
  latihScore: (c, t, pct) => `${c} of ${t} correct (${pct}%)`,
  simPass: "Well done — PASS! You are ready for UPKK.",
  simFail: "Not yet — check weak topics in the Report and practise again. You can do it!",
  simBest: (n) => `Best simulation score: ${n}%`,
  simTimeUp: "Time is up!",
  orderHint: "Tap the cards in the correct order.",
  orderCheck: "Check Order",
  orderClear: "Clear",
  hafazanTitle: "Memorise Surahs & Duas",
  hafazanIntro: "Memorise the short surahs and daily duas little by little. Listen, repeat, complete the verses, arrange them, then check your memorisation.",
  hafazanSurah: "Short Surahs",
  hafazanDoa: "Daily Duas",
  hafazanDengar: "Listen & Repeat",
  hafazanLengkap: "Complete the Verse",
  hafazanSusun: "Arrange the Verses",
  hafazanSemak: "Check Memorisation",
  hafazanListen: "Listen",
  hafazanRepeat: (n) => `Repeated: ${n} times`,
  hafazanRepeatBtn: "I repeated it",
  hafazanHideWord: "Hide the last word",
  hafazanHideHalf: "Hide half the verse",
  hafazanHideFull: "Hide the whole verse",
  hafazanNextAyat: "What is the next verse?",
  hafazanReveal: "Show answer",
  hafazanMarkHafal: "I have memorised it ✓",
  hafazanMarkSedang: "Still memorising",
  statusBelum: "Not started",
  statusSedang: "Memorising",
  statusHafal: "Memorised ✓",
  hafazanAyatOf: (i, n) => `Verse ${i} of ${n}`,
  hafazanDoneLine: (h, t) => `${h} of ${t} surahs memorised`,
  amaliTitle: "Prayer Practice",
  amaliIntro: "Learn wudhu and prayer step by step: arrange the order, know the pillars and sunnah acts, read the prayer recitations, and fix mistakes.",
  amaliWudhu: "Wudhu Steps",
  amaliRukun: "13 Pillars of Prayer",
  amaliBacaan: "Prayer Recitations",
  amaliBetul: "Fix the Mistake",
  amaliSort: "Pillars, Sunnah & Invalidators",
  amaliRukunWudhu: "Pillars of Wudhu (6)",
  amaliSunatWudhu: "Sunnah Acts of Wudhu",
  amaliBatalWudhu: "What Breaks Wudhu",
  amaliSyaratSah: "Conditions of Valid Prayer",
  amaliBatalSolat: "What Breaks Prayer",
  tajwidTitle: "Tajwid",
  tajwidIntro: "Learn to pronounce Quranic letters correctly: articulation points (makhraj), nun sakinah rules, mad, qalqalah and stop signs.",
  tajwidMakhraj: "Letter Articulation",
  tajwidNun: "Nun Sakinah & Tanwin",
  tajwidMad: "Mad (Elongation)",
  tajwidQalqalah: "Qalqalah & Stops",
  tajwidLetters: "Letters",
  tajwidHow: "How to read",
  laporanTitle: "Parent Report",
  laporanIntro: "A summary of your child's progress across all game modes. Topics below 60% are listed so revision can focus.",
  laporanMastery: "Mastery by Subject",
  laporanWeak: "Topics to Revise (below 60%)",
  laporanNoWeak: "No weak topics so far — well done!",
  laporanRepeatTopic: "Practise this topic",
  laporanSessions: "Practice Sessions",
  laporanWeek: (n) => `${n} sessions this week`,
  laporanStars: "Stars & Coins",
  laporanPrint: "Print Report",
  laporanCopy: "Copy Summary (WhatsApp)",
  laporanCopied: "Summary copied ✓",
  laporanNoData: "No data yet — play Drills, Memorisation, Prayer Practice or Tajwid first.",
  laporanHafazan: "Memorisation",
  laporanSim: "UPKK Simulation",
  backBtn: "Back",
  simPaperPick: "Choose a written paper",
  simPaperDesc: "JAKIM format: 75 minutes · 70 marks · Section A (10) · B (10) · C (30) · D (20). Grades: A ≥80% · B ≥65% · C ≥50% · D ≥40% · E <40%. Pass = C and above.",
  simSection: (s) => `Section ${s}`,
  simMarks: (m, t) => `${m} / ${t} marks`,
  simGrade: (g) => `Grade ${g}`,
  simWriteAnswer: "Write your answer here (in Jawi like the real exam, or Rumi for practice)",
  simShowSkema: "Show Marking Scheme",
  simSkema: "Marking scheme",
  simSelfMark: "Mark yourself honestly:",
  simMark0: "0 — wrong / no answer",
  simMark1: "1 — partly correct",
  simMark2: "2 — correct and complete",
  simSubmit: "Submit Paper",
  simAnswered: (a, t) => `${a} / ${t} answered`,
  jawiMode: "Answer in Jawi Mode",
  jawiModeDesc: "Questions and options shown in Jawi script — like the real UPKK paper.",
  laporanCountdown: "UPKK Countdown",
  laporanCountdownDays: (d) => `${d} days to the UPKK written papers (estimated)`,
  laporanCalendar: "UPKK Component Calendar",
  calPchi: "PCHI & Practical Prayer (continuous): Jun – Sep",
  calQuran: "Quran — recitation (UPKK 01): Sep – Oct",
  calWritten: "Written papers (Creed, Biography, Manners, Jawi & Khat, Arabic, Worship): early Nov",
  calNote: "Estimated dates following the JAKIM schedule pattern (2026 written papers: 2–5 Nov 2026). Check the official JAKIM schedule for exact dates.",
};

const jw: Dict = {
  language: "بهاس",
  loading: "ممواتکن ݢيم جاوي…",
  introGreeting: "السلام عليكم",
  introTap: "تکن دمان٢ اونتوق مولا",
  tagline:
    "جلاجه تامن 20 مسجد ترکنل دنيا، جواب کوءيز جاوي کافا تاهون 1–5، کومڤول دينر دان برسديا اونتوق اوڤکک!",
  loginTab: "لوݢ ماسوق",
  registerTab: "دفتر بارو",
  displayName: "نام ڤڠݢيلن",
  displayNamePh: "چونتوه: احمد",
  username: "نام ڤڠݢونا",
  usernamePh: "ahmad2026 :چونتوه",
  password: "کات لالوان",
  passwordPh: "سکورڠ-کورڠڽ 4 حروف",
  rememberMe: "ايڠت نام ڤڠݢونا & کات لالوان ساي",
  wait: "سيلا توڠݢو…",
  loginBtn: "ماسوق & ماءين",
  registerBtn: "دفتر & ماءين",
  authNote:
    "ڤروݢريس، دينر دان اۏاتر دسيمڤن دالم اکاءون کامو — لوݢ ماسوق د تيليفون مان ڤون، ڤروݢريس ايکوت سام.",
  errNoUsername: "ايسي نام ڤڠݢونا دهولو.",
  errNoPassword: "ايسي کات لالوان دهولو.",
  errNoDisplay: "ايسي نام ڤڠݢيلن دهولو.",
  loginFailed: "لوݢ ماسوق ݢاݢل. چوبا لاݢي.",
  registerFailed: "ڤندفترن ݢاݢل. چوبا لاݢي.",
  coinsAria: (n) => `${n} دينر`,
  starsAria: (n) => `${n} بينتڠ`,
  logout: "کلوار",
  logoutAria: "لوݢ کلوار",
  soundMuteAria: "ماتيکن بوني",
  soundUnmuteAria: "هيدوڤکن بوني",
  navAria: "مينو اوتام",
  navPeta: "ڤتا مسجد",
  navKedai: "کداي & اۏاتر",
  navHuruf: "حروف جاوي",
  navSilibus: "سيليبوس & اوڤکک",
  navMasjid: "مسجد",
  navAkhlak: "اخلاق",
  navTiru: "تيرو جاوي",
  navLatih: "لاتيه توبي",
  navHafazan: "حفظن",
  navAmali: "عملي صلاة",
  navTajwid: "تجوید",
  navLaporan: "لافورن",
  saveError: "ڤروݢريس ݢاݢل دسيمڤن ک اکاءون. سيمق اينترنيت دان چوبا ماءين سمولا.",
  avatarAria: "اۏاتر ڤماءين",
  quit: "کلوار ✕",
  quitAria: "کلوار کوءيز",
  timeLeftAria: "ماس برباقي",
  progressAria: "کماجوان کوءيز",
  marksWord: "مرکه",
  susunPlaceholder: "تکن کڤيڠن د باوه ايکوت اوروتن…",
  yourAnswerAria: "جوابن کامو",
  tileChoicesAria: "کڤيڠن ڤيليهن",
  removeTileAria: (tile) => `بواڠ کڤيڠن ${tile}`,
  pickTileAria: (tile) => `ڤيليه کڤيڠن ${tile}`,
  typeLabel: "تاءيڤ جوابن کامو (رومي)",
  typePlaceholder: "تاءيڤ د سيني…",
  correctMsg: "بتول! باݢوس!",
  wrongMsg: "بلوم تڤت — چوبا ايڠت اين:",
  correctAnswerLabel: "جوابن يڠ بتول:",
  checkAnswer: "سيمق جوابن",
  finishBtn: "سياڤ — هنتر",
  nextBtn: "سوءالن ستروسڽ",
  starsOfAria: (n) => `${n} درڤد 3 بينتڠ`,
  levelSubtitle: (year, title) => `تامن مسجد · تاهون ${year} — ${title}`,
  examTitle: "سيمولاسي اوڤکک — جاوي & خط (اوڤکک 05)",
  examSubtitle: "70 مرکه · 1 جم 15 مينيت · بهاݢين A–E",
  secA: "بهاݢين A — ڤرکارا اساس",
  secB: "بهاݢين B — انيکا ڤيليهن",
  secC: "بهاݢين C — ڤلباݢاي بنتوق",
  secD: "بهاݢين D — سوبجيکتيف",
  secE: "بهاݢين E — خط",
  yearTitles: {
    1: "اساس حروف & سوکو کات",
    2: "ڤرکاتاان ڤنجڠ & ايات ڤينديق",
    3: "ايمبوهن، ديفتوڠ & کات ݢندا",
    4: "همزة، اکرونيم & جنيس ايات",
    5: "تيکس، روميکن & خط لنجوتن",
  },
  correctOf: (c, t) => `${c} درڤد ${t} سوءالن بتول`,
  coinsPlus: (n) => `+${n} دينر`,
  needStar: "داڤت سکورڠ-کورڠڽ 1 بينتڠ (3 سوءالن بتول) اونتوق بوکا لوکاسي ستروسڽ. چوبا لاݢي!",
  playAgain: "ماءين سمولا",
  backToMap: "کمبالي ک ڤتا",
  examResultTitle: "کڤوتوسن سيمولاسي اوڤکک 05",
  grade1: "چمرلڠ!",
  grade2: "باءيق!",
  grade3: "سدرهان — تروسکن لاتيهن",
  grade4: "تروسکن اوسها — لاتيه لاݢي د ڤتا",
  examCorrectLine: (c, t, m) => `${c} درڤد ${t} سوءالن بتول · +${m} دينر`,
  bestScore: (m) => `مرکه ترباءيق کامو: ${m}/70`,
  examNote:
    "اين سيمولاسي لاتيهن ايکوت فورمت اوڤکک 05 مولاءي 2024 (بهاݢين A–E، 70 مرکه، 75 مينيت). دالم ڤڤريقساءن سبنر، بهاݢين D دان E دجواب برتوليس تاڠن دالم جاوي — تروسکن برلاتيه منوليس د اتس کرتس جوݢ!",
  tryAgain: "چوبا لاݢي",
  mapTagline: "تامن مسجد دنيا — ايکوت لالوان، جواب کوءيز، کومڤول بينتڠ!",
  yearLabel: (y) => `تاهون ${y}`,
  playAtAria: (name, y) => `ماءين د ${name}، تاهون ${y}`,
  lockedAria: (name) => `${name} ماسيه ترکونچي`,
  playBtn: "ماءين",
  lockedBadge: "ترکونچي",
  upkkCardTitle: "سيمولاسي اوڤکک — جاوي & خط",
  upkkDesc: (best) =>
    `فورمت سبنر اوڤکک 05 مولاءي 2024: بهاݢين A–E، 70 مرکه، 1 جم 15 مينيت.${best !== null ? ` مرکه ترباءيق کامو: ${best}/70.` : ""}`,
  startExam: "مولا سيمولاسي اوڤکک",
  upkkLocked: (n) => `کومڤول 12 بينتڠ د ڤتا اونتوق بوکا مود اوڤکک. کامو سکارڠ اد ${n} بينتڠ.`,
  yourAvatar: "اۏاتر کامو",
  coinsWord: "دينر",
  skinLabel: "ورنا کوليت",
  skinGroupAria: "ڤيليه ورنا کوليت",
  skinAria: (i) => `ورنا کوليت ${i}`,
  headLabel: "کڤالا / توڤي",
  headGroupAria: "ڤيليه ݢاي کڤالا",
  bajuLabel: "باجو",
  bajuGroupAria: "ڤيليه باجو",
  noneOpt: "تياد",
  defaultBaju: "باجو هيجاو",
  shopTitle: "کداي — بلي دڠن دينر",
  notEnough: "دينر تق چوکوڤ — ماءين لاݢي د ڤتا اونتوق کومڤول دينر!",
  boughtMsg: "برجاي دبلي! ڤاکاي دري ڤيليهن اۏاتر د اتس.",
  ownedBtn: "دميليقي ✓",
  ownedAria: (name) => `${name} سوده دميليقي`,
  buyAria: (name, price) => `بلي ${name} دڠن ${price} دينر`,
  hurufTitle: "37 حروف جاوي — تکن اونتوق تيڠوق",
  sayIt: "سبوت نام حروف اين کوات-کوات!",
  letterAria: (nama) => `حروف ${nama}`,
  saksiTitle: "حروف سقسي (ۏوکل)",
  saksiDesc: "اليف، واو دان يا ممباوا بوڽي ۏوکل.",
  ajnabiTitle: "حروف اجنابي",
  ajnabiDesc: "تيدق بوليه دسمبوڠ دڠن حروف سلڤسڽ.",
  tambahanTitle: "حروف تمبهن ملايو",
  tambahanDesc: "چا، ڠا، ڤا، ݢا، ۏا، ڽا — تياد دالم ابجد عرب.",
  silibusTitle: "سيليبوس کافا جاوي ايکوت تاهون",
  silibusTopics: {
    1: "37 حروف جاوي توڠݢل، حروف برسمبوڠ (اول/تڠه/اخير)، سوکو کات تربوکا (با، بي، بو) & ترتوتوڤ (لن، تيق)، ڤرکاتاان دوا سوکو کات.",
    2: "ڤرکاتاان تيݢ سوکو کات اتاو لبيه، رڠکاي کات، ايات دان تيکس ڤينديق.",
    3: "ايمبوهن اولن، اخيرن & اڤيتن; ديفتوڠ; ۏوکل برݢنديڠ; کات ݢندا; کات سراڤن بهاس عرب & ايڠݢريس.",
    4: "همزة، ڤرکاتاان تراديسي، کات ڤينجمن، اکرونيم & سيڠکتن (جاکيم، تاديکا)، تندا باچ، ليم جنيس ايات، خط نسخ.",
    5: "ڤلباݢاي تيکس (چريتا، بريتا، سورت کيريمن، ڤنتون)، توکر تيکس جاوي ↔ رومي، خط رقعة & ثلث.",
  },
  khatNote:
    "نوتا: ڤنمڤتن خط بربيذا سديکيت انتارا سومبر — دسکڤ منمڤتکن خط نسخ د تاهون 5، مناکالا اوبجيکتيف ڤڤريقساءن جاکيم (اوڤکک مولاءي 2024) منمڤتکنڽ د تاهون 4 دان رقعة & ثلث د تاهون 5. ڤرماءينن اين مڠيکوت اوبجيکتيف ڤڤريقساءن جاکيم; ساهکن دڠن ݢورو کافا دان بوکو تيکس جاکيم ترکيني.",
  upkkFormatTitle: "فورمت اوڤکک 05 — جاوي & خط (مولاءي 2024)",
  upkkFormatSub: "70 مرکه · 1 جم 15 مينيت · چاکوڤن تاهون 3–5 + ڤرکارا اساس · سموا جوابن برتوليس دالم جاوي.",
  upkkRows: [
    ["A — ڤرکارا اساس", "حروف توڠݢل، حروف برسمبوڠ، سوکو کات، ڤرکاتاان موده"],
    ["B — انيکا ڤيليهن", "10 سوءالن انيکا ڤيليهن / ݢابوڠن"],
    ["C — ڤلباݢاي بنتوق", "ايسي تمڤت کوسوڠ، ڤادانن، بتول/ساله، کلسکن"],
    ["D — سوبجيکتيف", "روميکن / جاويکن، بينا ايات، کفاهمن ڤتيقن"],
    ["E — خط", "منوليس خط دڠن تاڠن"],
  ],
  sourceNote:
    "سومبر: فورمت اينسترومن اوڤکک مولاءي 2024 (جاکيم، سالينن سمولا) دان سلاءيد فورمت اوڤکک 05 جاوي دان خط، اونيت ڤڤريقساءن بهاݢين ڤنديديقن جاکيم. تياد PDF رسمي دتموءي اونتوق موات تورون عوام — اونتوق ڤڠساهن مکتامد روجوع سيمڤني جاکيم اتاو ݢورو کافا.",
  masjidTitle: "جالن-جالن مسجد",
  masjidIntro:
    "تکن مان-مان تمڤت دالم مسجد اونتوق برجالن ک سان. ڤرݢي ک ستيسن برورنا دان بوات اکتيۏيتي — ستياڤ اکتيۏيتي يڠ سياف بري دينر!",
  masjidStepOf: (i, n) => `لڠکه ${i} درڤد ${n}`,
  masjidNext: "ستروسڽ",
  masjidTryAgain: "بلوم بتول — چوبا لاݢي يا!",
  masjidDoneTitle: "تهنيئه، اکتيۏيتي سياف!",
  masjidDoneBody: (coins) => `کامو داڤت ${coins} دينر. دينر دسيمڤن دالم اکاءون کامو.`,
  masjidCollect: "کوتيڤ & سمبوڠ ماءين",
  masjidDoneCount: (done, total) => `اکتيۏيتي سياف: ${done}/${total}`,
  masjidGoAria: (name) => `برجالن ک ${name}`,
  masjidDoneBadge: "سياف",
  masjidWalkHint: "تکن لنتاي اونتوق برجالن",
  masjidCamHint: "سيريت اونتوق ڤوسيڠ کاميرا",
  masjidLoadError: "ڤاڤرن 3D تيدق داڤت دمواتکن. تکن ستيسين اونتوق بوات اکتيۏيتي:",
  akhlakTitle: "اخلاق ترڤوجي",
  akhlakIntro:
    "بلاجر اخلاق موليا سمبيل ممباچ جاوي. ڤيليه ڤربواتن يڠ ڤاليڠ ترڤوجي، باچ ڤرکاتاان جاوي، دان کومڤول کد اخلاق کامو. ماءين دڠن تنڠ — تياد ماس، تياد کاله!",
  akhlakTabMain: "ماءين",
  akhlakTabBelajar: "بلاجر اخلاق",
  akhlakTabKoleksi: "کوليکسي اخلاق",
  akhlakBandMudah: "تاهون 1–2 · موده",
  akhlakBandMudahDesc: "سيتواسي ريڠکس دان باچ ڤرکاتاان جاوي اخلاق.",
  akhlakBandCabaran: "تاهون 3–5 · چابارن",
  akhlakBandCabaranDesc: "سيتواسي لبيه منچابر، ڤادنکن معنا دان ايجاان جاوي.",
  akhlakBandCampuran: "چمڤورن سموا",
  akhlakBandCampuranDesc: "چمڤورن سيتواسي دان سوءالن جاوي سموا تاهڤ.",
  akhlakStart: "مولا ماءين",
  akhlakQuestionOf: (i, n) => `سوءالن ${i} درڤد ${n}`,
  akhlakLevelMudah: "تاهون 1–2",
  akhlakLevelCabaran: "تاهون 3–5",
  akhlakTryAgain: "چوبا لاݢي، کامو بوليه!",
  akhlakPraise: ["باݢوس سکالي!", "هيبت، اخلاق ترڤوجي!", "ڤنداي! تروسکن!", "ماشاءالله، بتول!", "کامو انق يڠ باءيق!"],
  akhlakDalil: "دليل:",
  akhlakSummaryTitle: "تهنيئه، کامو سليساي!",
  akhlakGoodThemes: "تيما يڠ کامو کواساءي",
  akhlakPracticeThemes: "تيما اونتوق دلاتيه لاݢي",
  akhlakAllGood: "سموا تيما دالم سيسي اين کامو جواب دڠن باءيق. هيبت!",
  akhlakKeepGoing: "تيدق مڠاڤ — لاتيهن منجاديکن کيت لبيه باءيق. چوبا لاݢي يا!",
  akhlakNewCards: "کد اخلاق بهارو دالم کوليکسي کامو:",
  akhlakBestLine: (stars, score) => `ترباءيق: ${stars} بينتڠ · ${score}/10 بتول کالي ڤرتام`,
  akhlakPlaysLine: (n) => `کامو سوده برماءين ${n} کالي.`,
  akhlakBack: "کمبالي",
  akhlakBelajarIntro: "باچ ستياڤ صيفت اخلاق ترڤوجي: نام جاوي، معناڽ دان دليلڽ. تکن کد اونتوق باچ دڠن کوات!",
  akhlakKoleksiIntro: "کد اخلاق ترکومڤول اڤابيلا کامو منجواب سوءالن صيفت ايت دڠن بتول. تيرو توليسنڽ دالم مود تيرو توليسن جاوي اونتوق تندا \"دتيرو\".",
  akhlakCardLocked: "بلوم ترکومڤول",
  akhlakCardTraced: "دتيرو ✓",
  akhlakCardHint: "جواب سوءالن صيفت اين اونتوق کومڤول کدڽ.",
  akhlakCardsCount: (n, total) => `کد ترکومڤول: ${n}/${total}`,
  akhlakMascotIntro: "السلام عليكم! جوم بلاجر اخلاق موليا سمبيل ممباچ جاوي. ڤيليه تاهڤ کامو.",
  akhlakMascotSummary: "الحمدلله! کامو سوده بلاجر اخلاق هاري اين. ليهت تيما يڠ کامو کواساءي د باوه.",
  tiruTitle: "تيرو توليسن جاوي",
  tiruIntro:
    "سمبوڠ تيتيق-تيتيق برنومبور اونتوق منوليس حروف دان ڤرکاتاان جاوي. ايکوت نومبور 1، 2، 3 ڤرلاهن-لاهن دڠن جاري کامو. تياد مرکه تولق — چوبا سمڤاي برجاي!",
  tiruModeDots: "سمبوڠ تيتيق",
  tiruModeGarisan: "ايکوت ݢاريسن",
  tiruDotsHint: "سيريت جاري دري تيتيق برنومبور يڠ برکليڤ ک تيتيق ستروسڽ.",
  tiruGarisanHint: "ايکوت ݢاريسن ڤوتوس-ڤوتوس دڠن جاري کامو اونتوق منوليس حروف اين.",
  tiruClear: "ڤادم",
  tiruCheck: "سيمق",
  tiruRetry: "چوبا لاݢي",
  tiruNext: "ستروسڽ",
  tiruBack: "کمبالي",
  tiruLocked: "ترکونچي",
  tiruProgressLine: (done, total) => `سياڤ: ${done}/${total}`,
  tiruScoreLine: (pct) => `توليسن کامو مليڤوتي ${pct}% ݢاريسن ڤندوان.`,
  tiruPraise3: "ماشاءالله، توليسن کامو ساڠت کمس!",
  tiruPraise2: "باݢوس! توليسن کامو سمکين چنتيق.",
  tiruPraise1: "باءيق! تروس برلاتيه، کامو سمکين ڤنداي.",
  tiruPraise0: "تيدق مڠاڤ — چوبا لاݢي ڤرلاهن-لاهن، کامو بوليه!",
  tiruMascotIntro: "جوم منوليس جاوي! سمبوڠ تيتيق 1، 2، 3 دڠن جاري کامو. ڤرلاهن-لاهن يا.",
  tiruCanvasAria: (label) => `کنۏس منوليس ${label}`,
  latihTitle: "لاتيه توبي UPKK",
  latihIntro: "برلاتيه ايکوت سوبجيک UPKK. مود لاتيهن سنتاي تنڤا ماسا. مود سيمولاسي سڤرتي ڤڤريقسأن سبنر: 60 مينيت، سموا سوبجيک برچمڤور، لولوس 70%.",
  latihPickSubject: "ڤيليه سوبجيک",
  latihModeLatihan: "لاتيهن",
  latihModeLatihanDesc: "تنڤا ماسا · ڤنرڠن تروس · بوليه چوبا لاݢي",
  latihModeSim: "سيمولاسي UPKK",
  latihModeSimDesc: "کرتس برتوليس سبنر: 75 مينيت · 70 مرکه · بهاݢين A–D",
  latihAllTopics: "سموا توڤيق",
  latihQuestions: (n) => `${n} سوءالن`,
  latihStart: "مولا",
  latihDone: "لاتيهن سياڤ!",
  latihScore: (c, t, pct) => `${c} درڤد ${t} بتول (${pct}%)`,
  simPass: "تهنيه — لولوس! کامو برسديا اونتوق UPKK.",
  simFail: "بلوم لولوس — سمق توڤيق لمه دالم لاڤورن دان برلاتيه لاݢي.",
  simBest: (n) => `مرکه سيمولاسي ترباءيق: ${n}%`,
  simTimeUp: "ماسا تمت!",
  orderHint: "تکن کاد مڠيکوت اوروتن يڠ بتول.",
  orderCheck: "سمق اوروتن",
  orderClear: "ڤادم",
  hafazanTitle: "حفظن سورة & دعا",
  hafazanIntro: "حفظ سورة لزيم دان دعا هارين سديکيت دمي سديکيت. دڠر، ايکوت، لڠکڤکن ايات، سوسون ايات، کمودين سمق حفظن کامو.",
  hafazanSurah: "سورة لزيم",
  hafazanDoa: "دعا هارين",
  hafazanDengar: "دڠر & ايکوت",
  hafazanLengkap: "لڠکڤکن ايات",
  hafazanSusun: "سوسون ايات",
  hafazanSemak: "سمق حفظن",
  hafazanListen: "دڠر",
  hafazanRepeat: (n) => `اولڠ: ${n} کالي`,
  hafazanRepeatBtn: "ساي ده اولڠ",
  hafazanHideWord: "سمبوني ڤرکاتأن اخير",
  hafazanHideHalf: "سمبوني سڤاروه ايات",
  hafazanHideFull: "سمبوني ايات ڤنوه",
  hafazanNextAyat: "ايات سترسڽ اياله؟",
  hafazanReveal: "تونجوق جاوڤن",
  hafazanMarkHafal: "ساي ده حفظ ✓",
  hafazanMarkSedang: "سدڠ مڠحفظ",
  statusBelum: "بلوم مولا",
  statusSedang: "سدڠ حفظ",
  statusHafal: "حفظ ✓",
  hafazanAyatOf: (i, n) => `ايات ${i} درڤد ${n}`,
  hafazanDoneLine: (h, t) => `${h} درڤد ${t} سورة تله حفظ`,
  amaliTitle: "عملي صلاة",
  amaliIntro: "بلاجر وضوء دان صلاة لڠکه دمي لڠکه: سوسون ترتيب، کنل روکون دان سنة، باچ باچأن صلاة، دان بتولکن کسلافن.",
  amaliWudhu: "ترتيب وضوء",
  amaliRukun: "روکون صلاة 13",
  amaliBacaan: "باچأن صلاة",
  amaliBetul: "بتولکن کسلافن",
  amaliSort: "روکون، سنة & بطل",
  amaliRukunWudhu: "روکون وضوء (6)",
  amaliSunatWudhu: "سنة وضوء",
  amaliBatalWudhu: "ڤرکارا ممبطلکن وضوء",
  amaliSyaratSah: "شرط صح صلاة",
  amaliBatalSolat: "ڤرکارا ممبطلکن صلاة",
  tajwidTitle: "تجوید",
  tajwidIntro: "بلاجر مڽبوت حروف القرءان دڠن بتول: تمڤت کلوار حروف، حکوم نون ساکنه، مد، قلقله دان تندا وقف.",
  tajwidMakhraj: "مخرج حروف",
  tajwidNun: "نون ساکنه & تنوين",
  tajwidMad: "مد",
  tajwidQalqalah: "قلقله & وقف",
  tajwidLetters: "حروف",
  tajwidHow: "چارا باچ",
  laporanTitle: "لاڤورن ايبو باڤ",
  laporanIntro: "ريڠکاسن کماجوان انق دالم سموا مود ڤرماءينن. توڤيق دباوه 60% دسنارايکن سوڤاي اولڠکاجي ترتومڤو.",
  laporanMastery: "ڤڠواسأن مڠيکوت سوبجيک",
  laporanWeak: "توڤيق ڤرلو اولڠکاجي (باوه 60%)",
  laporanNoWeak: "تياد توڤيق لمه ستاکت اين — تهنيه!",
  laporanRepeatTopic: "اولڠ توڤيق اين",
  laporanSessions: "سيسي لاتيهن",
  laporanWeek: (n) => `${n} سيسي ميڠݢو اين`,
  laporanStars: "بينتڠ & دينار",
  laporanPrint: "چيتق لاڤورن",
  laporanCopy: "سالين ريڠکاسن (WhatsApp)",
  laporanCopied: "ريڠکاسن دسالين ✓",
  laporanNoData: "بلوم ادا داتا — ماءين لاتيه توبي، حفظن، عملي اتاو تجوید دهولو.",
  laporanHafazan: "حفظن",
  laporanSim: "سيمولاسي UPKK",
  backBtn: "کمبالي",
  simPaperPick: "ڤيليه کرتس برتوليس",
  simPaperDesc: "فورمت JAKIM: 75 مينيت · 70 مرکه · بهاݢين A (10) · B (10) · C (30) · D (20). ݢريد: A ≥80% · B ≥65% · C ≥50% · D ≥40% · E <40%.",
  simSection: (s) => `بهاݢين ${s}`,
  simMarks: (m, t) => `${m} / ${t} مرکه`,
  simGrade: (g) => `ݢريد ${g}`,
  simWriteAnswer: "توليس جاوڤن کامو دسيني",
  simShowSkema: "تونجوق سکيما جاوڤن",
  simSkema: "سکيما جاوڤن",
  simSelfMark: "تندا مرکه کامو سنديري دڠن جوجور:",
  simMark0: "0 — ساله",
  simMark1: "1 — سبهاݢين بتول",
  simMark2: "2 — بتول دان لڠکڤ",
  simSubmit: "هنتر کرتس",
  simAnswered: (a, t) => `${a} / ${t} دجاوب`,
  jawiMode: "مود جاوب جاوي",
  jawiModeDesc: "سوءالن دان ڤيليهن دڤاڤرکن دالم توليسن جاوي.",
  laporanCountdown: "کيرأن دتيق UPKK",
  laporanCountdownDays: (d) => `${d} هاري لاݢي ک کرتس برتوليس UPKK (اڠݢرن)`,
  laporanCalendar: "کاليندر کومڤونن UPKK",
  calPchi: "PCHI & عملي صلاة: جون – سيڤتيمبر",
  calQuran: "القرءان — باچأن: سيڤتيمبر – اوکتوبر",
  calWritten: "کرتس برتوليس: اول نوۏيمبر",
  calNote: "تاريخ اڠݢرن مڠيکوت چورق جدوال JAKIM (2026: 2–5 نوۏيمبر 2026).",
};

export const STR: Record<Lang, Dict> = { ms, en, jw };
