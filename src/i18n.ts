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
  authWelcome: string;
  authRegisterTitle: string;
  showPassword: string;
  hidePassword: string;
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
  navCuti: string;
  navSeni: string;
  navAi: string;
  // Navigasi mobile (v1.3.4): tab bar bawah + sheet "Lagi"
  navMore: string;
  navGroupBelajar: string;
  navGroupKreatif: string;
  navSheetClose: string;
  tabShortPeta: string;
  tabShortLatih: string;
  tabShortCuti: string;
  tabShortAi: string;
  tabShortLaporan: string;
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
  notaTitle: string;
  notaIntro: string;
  notaRead: string;
  notaClose: string;
  notaThenLatih: string;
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
  // v1.3.0 — Program Cuti Sekolah UPKK
  cutiTitle: string;
  cutiIntro: string;
  cutiBannerTitle: string;
  cutiBannerDesc: string;
  cutiOpen: string;
  cutiProgressLine: (done: number, total: number) => string;
  cutiStreak: (n: number) => string;
  cutiStreakNone: string;
  cutiStreakGentle: string;
  cutiWeekOf: (done: number, total: number) => string;
  cutiDayLabel: (d: number) => string;
  cutiMinutes: (m: number) => string;
  cutiStart: string;
  cutiResume: string;
  cutiReplay: string;
  cutiDoneBadge: string;
  cutiPeekHint: string;
  cutiStepOf: (i: number, n: number) => string;
  cutiStepLatih: string;
  cutiStepHafazan: string;
  cutiStepDoa: string;
  cutiStepAmali: string;
  cutiStepTajwid: string;
  cutiStepAkhlak: string;
  cutiStepTiru: string;
  cutiStepSimulasi: string;
  cutiStepSemak: string;
  cutiGotoTiru: string;
  cutiGotoSimulasi: string;
  cutiGotoSemak: string;
  cutiGotoBtn: string;
  cutiGotoDone: string;
  cutiGotoVerified: string;
  cutiTryAgain: string;
  cutiCorrectFirst: string;
  cutiMissionDoneTitle: string;
  cutiMissionDoneBody: (stars: number, coins: number) => string;
  cutiBackHub: string;
  cutiNextMission: string;
  cutiQuitMission: string;
  cutiAllDoneTitle: string;
  cutiAllDoneBody: string;
  certTitle: string;
  certSubtitle: string;
  certAwardedTo: string;
  certBody: string;
  certStarsLine: (n: number) => string;
  certHafalLine: (h: number, t: number) => string;
  certDateLine: (d: string) => string;
  certPrint: string;
  certView: string;
  certLocked: string;
  dailyTitle: string;
  dailyIntro: string;
  dailyDoneLine: (done: number, total: number) => string;
  dailyBonusReady: string;
  dailyBonusClaim: string;
  dailyBonusClaimed: (stars: number, coins: number) => string;
  dailyStart: string;
  dailyFinished: string;
  laporanCuti: string;
  laporanCutiLine: (done: number, total: number) => string;
  laporanCutiStreak: (n: number) => string;
  laporanCutiCert: string;
  // v1.3.0 — Mewarna & Lukis Islamik
  seniTitle: string;
  seniIntro: string;
  seniTabMewarna: string;
  seniTabLukis: string;
  seniTabGaleri: string;
  seniPickPage: string;
  seniPickColour: string;
  seniPattern: string;
  seniPatternNone: string;
  seniPatternDots: string;
  seniPatternStars: string;
  seniPatternGeo: string;
  seniPatternSparkle: string;
  seniMagic: string;
  seniMagicHint: string;
  seniPraise: string;
  seniColourPicked: (name: string) => string;
  seniToolPen: string;
  seniToolMarker: string;
  seniToolWater: string;
  seniToolCrayon: string;
  seniToolAirbrush: string;
  seniToolBucket: string;
  seniToolEyedropper: string;
  seniToolPan: string;
  seniOpacity: string;
  seniStabilizer: string;
  seniSymmetry: string;
  seniLayers: string;
  seniLayerLatar: string;
  seniLayerLukisan: string;
  seniLayerCap: string;
  seniZoomIn: string;
  seniZoomOut: string;
  seniZoomReset: string;
  seniRedo: string;
  seniShow: string;
  seniHide: string;
  seniUndo: string;
  seniReset: string;
  seniResetConfirm: string;
  seniSave: string;
  seniSaved: string;
  seniDownload: string;
  seniPrint: string;
  seniBrush: string;
  seniEraser: string;
  seniStamp: string;
  seniStampStar: string;
  seniStampMoon: string;
  seniStampDome: string;
  seniStampHeart: string;
  seniStampFlower: string;
  seniBg: string;
  seniBgBlank: string;
  seniBgLines: string;
  seniBgDots: string;
  seniClear: string;
  seniGalleryEmpty: string;
  seniGalleryCount: (n: number) => string;
  seniDelete: string;
  seniDeleteConfirm: string;
  seniEditAgain: string;
  seniGalleryFull: string;
  seniKindMewarna: string;
  seniKindLukis: string;
  seniEncourage: string;
  laporanSeni: string;
  laporanSeniLine: (n: number, m: number, l: number) => string;
  // v1.3.0 — e-UPKK AI + penapis perkataan
  chatTitle: string;
  chatSubtitle: string;
  chatPlaceholder: string;
  chatSend: string;
  chatTyping: string;
  chatWelcome: string;
  chatBlocked: string;
  chatPracticeCorrect: string;
  chatPracticeRetry: string;
  chatOfflineChip: string;
  chatOnlineChip: string;
  chatStarters: string;
  laporanChat: string;
  laporanChatEmpty: string;
  laporanChatNote: string;
  laporanBelumSiap: string;
  laporanContact: string;
  belumSiapIntro: string;
  belumSiapEmpty: string;
  sambungBtn: string;
  belumSiapMission: (w: number, d: number) => string;
  belumSiapAyat: (a: number, total: number) => string;
  belumSiapLastActive: (date: string) => string;
  belumSiapSimulasi: (name: string) => string;
  belumSiapLukisan: string;
  belumSiapMewarna: (name: string) => string;
  belumSiapPct: (pct: number) => string;
  nameBlocked: string;
  // v1.4.0 — maskot e-UPKK AI (mascot.*)
  mascotAria: string;
  mascotHide: string;
  mascotIdle: string[];
  mascotThinking: string[];
  mascotCelebrating: string[];
  mascotEncouraging: string[];
  // v1.4.0 — tetapan fx (bunyi latar / getaran)
  ambientLabel: string;
  hapticsLabel: string;
  // v1.4.0 — Permainan Mini (mini.*)
  navMini: string;
  miniTitle: string;
  miniIntro: string;
  miniBack: string;
  miniPlay: string;
  miniPlayAgain: string;
  miniDoneTitle: string;
  miniEarned: (coins: number, stars: number) => string;
  miniBestStars: (n: number) => string;
  miniNotPlayed: string;
  miniKeepGoing: string;
  miniPadanName: string;
  miniPadanDesc: string;
  miniPadanHow: string;
  miniPairs: (n: number) => string;
  miniMoves: (n: number) => string;
  miniMatched: (a: number, b: number) => string;
  miniPadanBestMoves: (n: number) => string;
  miniSusunName: string;
  miniSusunDesc: string;
  miniSusunHow: string;
  miniSusunCheck: string;
  miniSusunCorrect: string;
  miniSusunTryAgain: string;
  miniSusunNext: string;
  miniSusunRound: (a: number, b: number) => string;
  miniSusunClear: string;
  miniSusunPlacedHint: string;
  miniTekaName: string;
  miniTekaDesc: string;
  miniTekaHow: string;
  miniTekaHint: string;
  miniTekaClue: string;
  miniTekaWin: string;
  miniTekaNext: string;
  miniTekaRound: (a: number, b: number) => string;
  miniTekaWrongLetter: string;
  miniKiraName: string;
  miniKiraDesc: string;
  miniKiraHow: string;
  miniKiraStart: string;
  miniKiraTimeLeft: (n: number) => string;
  miniKiraScore: (n: number) => string;
  miniKiraBest: (n: number) => string;
  miniKiraNewBest: string;
  miniKiraCorrect: string;
  miniKiraWrong: (a: number) => string;
  miniKiraDone: string;
  miniKiraAnswered: (a: number, b: number) => string;
  laporanMini: string;
  laporanMiniLine: (plays: number, done: number) => string;
  laporanMiniBest: (kiraBest: number, stars: number) => string;
  belumSiapMini: (name: string) => string;
  // v1.6.0 — Dunia Jawi 3D (dunia.*)
  navDunia: string;
  // v1.7.0 — Main Bersama multiplayer (mp.*)
  navMp: string;
  mpBannerTitle: string;
  mpBannerDesc: string;
  // v1.8.0 — Ramadan: Diari Puasa + Doa Harian (ramadan.*)
  navRamadan: string;
  ramadanBannerTitle: string;
  ramadanBannerDesc: string;
  ramadanTitle: string;
  ramadanIntro: string;
  ramadanDayLine: (day: number, total: number) => string;
  ramadanHijriDate: (day: number, month: string, year: number) => string;
  ramadanImsak: string;
  ramadanSubuh: string;
  ramadanBerbuka: string;
  ramadanCountdown: (h: number, m: number) => string;
  ramadanCountdownMin: (m: number) => string;
  ramadanAfterIftar: string;
  ramadanBeforeSahur: string;
  ramadanTodayDoa: string;
  ramadanHomeDoaLine: (title: string) => string;
  ramadanDiaryTitle: string;
  ramadanQuickTitle: string;
  ramadanMarkPenuh: string;
  ramadanMarkSeparuh: string;
  ramadanMarkTidak: string;
  ramadanMarkClear: string;
  ramadanStars: (n: number) => string;
  ramadanStreak: (n: number) => string;
  ramadanCountsLine: (penuh: number, separuh: number) => string;
  ramadanCalendarTitle: string;
  ramadanDayLabel: (n: number) => string;
  ramadanFutureDay: string;
  ramadanEditDay: (n: number) => string;
  ramadanDoaTitle: string;
  ramadanDoaDay: (n: number) => string;
  ramadanDoaTodayBadge: string;
  ramadanDoaRead: string;
  ramadanDoaDone: string;
  ramadanDoaArchive: string;
  ramadanDoaMeaning: string;
  ramadanDoaSource: string;
  ramadanDoaProgress: (n: number, total: number) => string;
  ramadanCertTitle: string;
  ramadanCertButton: string;
  ramadanCertIntro: string;
  ramadanCertLine: (penuh: number, separuh: number) => string;
  ramadanCertDoa: (n: number) => string;
  ramadanPrint: string;
  ramadanClose: string;
  ramadanPersediaanTitle: string;
  ramadanPersediaanDesc: string;
  ramadanDaysToGo: (n: number) => string;
  ramadanSunatTitle: string;
  ramadanSunatDesc: string;
  ramadanSunatMark: string;
  ramadanSunatDone: string;
  ramadanOpenDiary: string;
  ramadanDisabled: string;
  ramadanParentTitle: string;
  ramadanEnableLabel: string;
  ramadanOffsetLabel: string;
  ramadanOffsetHelp: string;
  ramadanOffsetMinus: string;
  ramadanOffsetZero: string;
  ramadanOffsetPlus: string;
  ramadanFirstDay: (dateStr: string) => string;
  ramadanCertNameLabel: string;
  ramadanWeekTitle: string;
  ramadanWeekLine: (penuh: number, separuh: number, tidak: number) => string;
  ramadanParentNote: string;
  duniaTitle: string;
  duniaIntro: string;
  duniaPlay: string;
  duniaLoading: string;
  duniaLoadError: string;
  duniaFallbackNote: string;
  duniaBannerTitle: string;
  duniaBannerDesc: string;
  duniaLettersHud: (n: number, total: number) => string;
  duniaQuestHud: (a: number, b: number) => string;
  duniaQuestDoneHud: string;
  duniaQuestReward: (n: number) => string;
  duniaQuestFrom: (name: string) => string;
  duniaAllQuestsDone: string;
  duniaInteractStation: (name: string) => string;
  duniaInteractNpc: (name: string) => string;
  duniaTalk: string;
  duniaJump: string;
  duniaMoveHint: string;
  duniaCamHint: string;
  duniaAlbum: string;
  duniaAlbumTitle: string;
  duniaAlbumTraced: string;
  duniaAlbumLocked: string;
  duniaShop: string;
  duniaShopTitle: string;
  duniaBuy: string;
  duniaEquip: string;
  duniaEquipped: string;
  duniaNotEnough: string;
  duniaPrice: (n: number) => string;
  duniaFree: string;
  duniaQuizQ: (a: number, b: number) => string;
  duniaQuizCorrect: string;
  duniaQuizWrong: string;
  duniaQuizNext: string;
  duniaQuizFinish: string;
  duniaQuizResult: (correct: number, total: number, coins: number) => string;
  duniaQuizClose: string;
  duniaNpcClose: string;
  duniaCheckpoint: string;
  duniaObbyDone: string;
  duniaLetterGot: (name: string, coins: number) => string;
  duniaCoinGot: string;
  duniaExit: string;
  duniaStationRounds: (n: number) => string;
  duniaStationBest: (n: number) => string;
  duniaQuestComplete: (title: string, coins: number) => string;
  duniaLetterCard: (name: string) => string;
  duniaLetterExample: (word: string) => string;
  duniaLetterListen: string;
  duniaGateTitle: string;
  duniaGateDesc: string;
  duniaGateWrong: string;
  duniaGateShow: string;
  duniaGateOpen: string;
  duniaGoalTitle: string;
  duniaGoalDesc: (letters: number, questions: number) => string;
  duniaGoalDone: string;
  duniaBreakTitle: string;
  duniaBreakDesc: string;
  duniaBreakRest: string;
  duniaBreakMore: string;
  duniaParentSettings: string;
  duniaLimitLabel: string;
  duniaLimitNone: string;
  duniaLimitMin: (n: number) => string;
  duniaLimitReached: string;
  duniaLimitGoLatih: string;
  duniaMusicLabel: string;
  duniaMusicOn: string;
  duniaMusicOff: string;
  duniaVerseTitle: string;
  duniaVerseFrom: (surah: string) => string;
  duniaSlotKepala: string;
  duniaSlotBaju: string;
  duniaSlotAksesori: string;
  duniaBought: (name: string) => string;
  // v1.6.0 — peringatan solat (solat.*)
  solatAsk: (waktu: string) => string;
  solatAskTime: (time: string) => string;
  solatDah: string;
  solatBelum: string;
  solatNanti: string;
  solatPraise: (waktu: string) => string;
  solatStar: (n: number) => string;
  solatNext: (waktu: string, time: string) => string;
  solatTodayTitle: string;
  solatWeekTitle: string;
  solatReminderLabel: string;
  solatCityLabel: string;
  solatParentNote: string;
  solatTimesTitle: string;
  bismillahMeaning: string;
  bismillahContinue: string;
  bismillahTapHint: string;
  zikirSettingLabel: string;
  zikirVoiceLabel: string;
  zikirVoiceBoy: string;
  zikirVoiceGirl: string;
  zikirVoiceAdult: string;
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
  authWelcome: "Selamat kembali!",
  authRegisterTitle: "Daftar akaun anak",
  showPassword: "Tunjuk kata laluan",
  hidePassword: "Sembunyi kata laluan",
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
  navCuti: "Cuti Sekolah",
  navSeni: "Mewarna & Lukis",
  navAi: "e-UPKK AI",
  navMore: "Lagi",
  navGroupBelajar: "Belajar",
  navGroupKreatif: "Kreatif",
  navSheetClose: "Tutup menu",
  tabShortPeta: "Peta",
  tabShortLatih: "Latih",
  tabShortCuti: "Cuti",
  tabShortAi: "AI",
  tabShortLaporan: "Laporan",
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
  notaTitle: "Nota Pantas",
  notaIntro: "Baca nota 5 minit subjek ini dahulu, kemudian jawab soalan latih tubi.",
  notaRead: "Baca Nota Pantas",
  notaClose: "Tutup nota",
  notaThenLatih: "Sudah baca? Mula latihan di bawah.",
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
  cutiTitle: "Program Cuti Sekolah UPKK",
  cutiIntro: "Empat minggu berpandu, lima misi sehari. Setiap misi lebih kurang 15 minit — hafazan, latih tubi, amali dan tiru tulisan. Buat ikut rentak kamu; hari yang tertinggal tidak mengapa, sambung sahaja bila-bila masa.",
  cutiBannerTitle: "Program Cuti Sekolah — 4 minggu berpandu UPKK",
  cutiBannerDesc: "Misi harian 15 minit sepanjang cuti: hafazan, akidah, ibadah, sirah, Jawi dan simulasi penuh. Siapkan semua untuk Sijil Cuti Sekolah.",
  cutiOpen: "Buka Program Cuti Sekolah",
  cutiProgressLine: (done, total) => `${done} daripada ${total} misi siap`,
  cutiStreak: (n) => `Rentetan ${n} hari berturut-turut`,
  cutiStreakNone: "Mulakan misi hari ini untuk rentetan pertama kamu",
  cutiStreakGentle: "Tertinggal sehari? Tidak mengapa — sambung bila-bila, tiada hukuman.",
  cutiWeekOf: (done, total) => `${done}/${total} misi minggu ini`,
  cutiDayLabel: (d) => `Hari ${d}`,
  cutiMinutes: (m) => `±${m} minit`,
  cutiStart: "Mula misi",
  cutiResume: "Sambung misi",
  cutiReplay: "Main semula",
  cutiDoneBadge: "Siap",
  cutiPeekHint: "Boleh intai dan buat awal — cadangan kami, siapkan minggu sebelumnya dahulu.",
  cutiStepOf: (i, n) => `Langkah ${i} daripada ${n}`,
  cutiStepLatih: "Latih tubi",
  cutiStepHafazan: "Hafazan",
  cutiStepDoa: "Doa harian",
  cutiStepAmali: "Amali solat",
  cutiStepTajwid: "Tajwid",
  cutiStepAkhlak: "Akhlak terpuji",
  cutiStepTiru: "Tiru tulisan Jawi",
  cutiStepSimulasi: "Simulasi UPKK",
  cutiStepSemak: "Semak hafazan",
  cutiGotoTiru: "Pergi ke Tiru Tulisan dan siapkan tulisan yang ditanda. Kemudian kembali ke sini.",
  cutiGotoSimulasi: "Pergi ke Latih Tubi dan buat satu kertas Simulasi format JAKIM hingga siap. Kemudian kembali ke sini.",
  cutiGotoSemak: "Pergi ke Hafazan dan semak surah ini — tandakan Sedang atau Hafal selepas kamu menyemaknya. Kemudian kembali ke sini.",
  cutiGotoBtn: "Pergi buat sekarang",
  cutiGotoDone: "Saya dah buat — teruskan",
  cutiGotoVerified: "Kami nampak langkah ini sudah siap. Bagus!",
  cutiTryAgain: "Belum tepat — cuba lagi, kamu boleh!",
  cutiCorrectFirst: "Betul pada cubaan pertama!",
  cutiMissionDoneTitle: "Misi siap!",
  cutiMissionDoneBody: (stars, coins) => `Kamu dapat ${stars} bintang misi dan ${coins} dinar. Rehat dahulu, atau teruskan misi seterusnya.`,
  cutiBackHub: "Kembali ke Program Cuti Sekolah",
  cutiNextMission: "Misi seterusnya",
  cutiQuitMission: "Berhenti dahulu (kemajuan disimpan)",
  cutiAllDoneTitle: "Tahniah! Semua 20 misi siap!",
  cutiAllDoneBody: "Kamu telah menyiapkan Program Cuti Sekolah UPKK. Sijil Cuti Sekolah kamu sedia untuk dicetak dan ditunjukkan kepada ibu bapa.",
  certTitle: "Sijil Cuti Sekolah",
  certSubtitle: "Program Cuti Sekolah UPKK — Game Jawi",
  certAwardedTo: "Dianugerahkan kepada",
  certBody: "kerana berjaya menyiapkan 20 misi Program Cuti Sekolah UPKK: hafazan, akidah, ibadah, sirah, adab, Jawi dan khat, bahasa Arab serta simulasi penuh format JAKIM.",
  certStarsLine: (n) => `Bintang misi terkumpul: ${n}`,
  certHafalLine: (h, t) => `Surah hafal: ${h} daripada ${t}`,
  certDateLine: (d) => `Tarikh: ${d}`,
  certPrint: "Cetak sijil",
  certView: "Lihat sijil saya",
  certLocked: "Siapkan semua 20 misi untuk membuka Sijil Cuti Sekolah.",
  dailyTitle: "Misi hari ini",
  dailyIntro: "Tiga tugasan kecil untuk hari ini. Siapkan ketiga-tiganya untuk bintang bonus.",
  dailyDoneLine: (done, total) => `${done}/${total} siap hari ini`,
  dailyBonusReady: "Ketiga-tiga misi siap! Tuntut bintang bonus kamu.",
  dailyBonusClaim: "Tuntut bintang bonus",
  dailyBonusClaimed: (stars, coins) => `Bonus hari ini dituntut: +${stars} bintang dan +${coins} dinar. Jumpa lagi esok!`,
  dailyStart: "Mula",
  dailyFinished: "Siap",
  laporanCuti: "Program Cuti Sekolah",
  laporanCutiLine: (done, total) => `${done} daripada ${total} misi siap`,
  laporanCutiStreak: (n) => `Rentetan semasa: ${n} hari`,
  laporanCutiCert: "Sijil Cuti Sekolah telah layak — cetak dari halaman Program Cuti Sekolah.",
  seniTitle: "Mewarna & Lukis Islamik",
  seniIntro: "Warna gambar masjid, Kaabah, tanglung dan corak Islamik, atau lukis bebas dengan cap bintang dan bulan. Tiada markah, tiada tekanan — seronok sahaja.",
  seniTabMewarna: "Mewarna",
  seniTabLukis: "Lukis Bebas",
  seniTabGaleri: "Hasil Saya",
  seniPickPage: "Pilih gambar untuk diwarna",
  seniPickColour: "Pilih warna, kemudian sentuh bahagian gambar",
  seniPattern: "Corak isian",
  seniPatternNone: "Warna penuh",
  seniPatternDots: "Titik",
  seniPatternStars: "Bintang",
  seniPatternGeo: "Geometri",
  seniPatternSparkle: "Kilau",
  seniMagic: "Warna Ajaib",
  seniMagicHint: "Satu sentuhan mengisi seluruh gambar dengan warna yang serasi. Selepas itu, tukar mana-mana bahagian yang kamu suka.",
  seniPraise: "Cantiknya! Hasil kamu sungguh indah. Tiada warna yang salah — semuanya pilihan kamu.",
  seniColourPicked: (name) => `Warna dipilih: ${name}`,
  seniToolPen: "Pen",
  seniToolMarker: "Penanda",
  seniToolWater: "Warna Air",
  seniToolCrayon: "Krayon",
  seniToolAirbrush: "Sembur",
  seniToolBucket: "Baldi Isi",
  seniToolEyedropper: "Penitis Warna",
  seniToolPan: "Gerak",
  seniOpacity: "Kelegapan",
  seniStabilizer: "Penstabil garisan",
  seniSymmetry: "Cermin kiri-kanan",
  seniLayers: "Lapisan",
  seniLayerLatar: "Latar",
  seniLayerLukisan: "Lukisan",
  seniLayerCap: "Cap",
  seniZoomIn: "Besarkan",
  seniZoomOut: "Kecilkan",
  seniZoomReset: "Saiz asal",
  seniRedo: "Buat semula",
  seniShow: "Papar",
  seniHide: "Sembunyi",
  seniUndo: "Undur",
  seniReset: "Mula semula",
  seniResetConfirm: "Tekan sekali lagi untuk padam semua warna",
  seniSave: "Simpan dalam Hasil Saya",
  seniSaved: "Disimpan dalam Hasil Saya!",
  seniDownload: "Muat turun PNG",
  seniPrint: "Cetak",
  seniBrush: "Saiz berus",
  seniEraser: "Pemadam",
  seniStamp: "Cap",
  seniStampStar: "Bintang",
  seniStampMoon: "Bulan sabit",
  seniStampDome: "Kubah",
  seniStampHeart: "Hati",
  seniStampFlower: "Bunga",
  seniBg: "Latar",
  seniBgBlank: "Kosong",
  seniBgLines: "Garisan Jawi",
  seniBgDots: "Titik-titik",
  seniClear: "Padam semua",
  seniGalleryEmpty: "Belum ada hasil lagi. Warna atau lukis gambar pertama kamu!",
  seniGalleryCount: (n) => `${n} hasil tersimpan`,
  seniDelete: "Padam",
  seniDeleteConfirm: "Tekan sekali lagi untuk padam hasil ini",
  seniEditAgain: "Sambung mewarna",
  seniGalleryFull: "Hasil Saya sudah penuh. Padam satu hasil lama dahulu untuk menyimpan yang baharu.",
  seniKindMewarna: "Mewarna",
  seniKindLukis: "Lukisan bebas",
  seniEncourage: "Cantik! Setiap warna yang kamu pilih membuat gambar ini istimewa.",
  laporanSeni: "Hasil seni",
  laporanSeniLine: (n, m, l) => `${n} karya tersimpan (${m} mewarna, ${l} lukisan bebas)`,
  chatTitle: "e-UPKK AI",
  chatSubtitle: "Kawan belajar UPKK kamu — tanya apa sahaja, santai sahaja.",
  chatPlaceholder: "Tulis soalan kamu di sini…",
  chatSend: "Hantar",
  chatTyping: "e-UPKK AI sedang menulis",
  chatWelcome: "Assalamualaikum! Saya e-UPKK AI. Saya boleh terangkan topik UPKK, beri kuiz, semak hafazan dan eja perkataan dalam Jawi. Cuba salah satu cadangan di bawah, atau tulis soalan kamu.",
  chatBlocked: "Jom guna perkataan yang baik. Cuba tulis semula soalan kamu dengan perkataan yang sopan — saya sedia membantu belajar.",
  chatPracticeCorrect: "Betul! Pandai kamu. Cuba tanya topik lain pula.",
  chatPracticeRetry: "Belum tepat — cuba lagi, kamu boleh! Baca penerangannya dahulu.",
  chatOfflineChip: "Mod luar talian (bank tempatan)",
  chatOnlineChip: "Akaun disambung — AI penuh",
  chatStarters: "Cadangan soalan",
  laporanChat: "Topik sembang e-UPKK AI terkini",
  laporanChatEmpty: "Belum ada sembang lagi. Anak boleh bertanya topik UPKK kepada e-UPKK AI pada bila-bila masa.",
  laporanChatNote: "Senarai tempatan pada peranti ini; apabila akaun disambung, topik daripada akaun ditunjukkan.",
  laporanBelumSiap: "Latihan Belum Siap",
  laporanContact: "Hubungi kami di WhatsApp",
  belumSiapIntro: "Kerja yang sedang diusahakan — sambung bila-bila masa, tiada tekanan.",
  belumSiapEmpty: "Semua latihan sudah siap. Tahniah!",
  sambungBtn: "Sambung",
  belumSiapMission: (w, d) => `Misi Minggu ${w} Hari ${d}`,
  belumSiapAyat: (a, total) => `ayat ${a}/${total}`,
  belumSiapLastActive: (date) => `Aktif terakhir: ${date}`,
  belumSiapSimulasi: (name) => `Simulasi ${name}`,
  belumSiapLukisan: "Lukisan bebas (draf tersimpan)",
  belumSiapMewarna: (name) => `Mewarna: ${name}`,
  belumSiapPct: (pct) => `${pct}% siap`,
  nameBlocked: "Nama itu mengandungi perkataan yang tidak sesuai. Jom guna nama yang baik.",
  mascotAria: "Maskot e-UPKK AI",
  mascotHide: "Sembunyikan maskot",
  mascotIdle: ["Assalamualaikum! Jom belajar Jawi.", "Sedikit demi sedikit, lama-lama jadi bukit.", "Kamu boleh! Teruskan usaha.", "Baca dengan tenang, sebut dengan yakin."],
  mascotThinking: ["Fikir perlahan-lahan…", "Ingat hurufnya, kamu pernah belajar ni.", "Hmm, yang mana satu ya?"],
  mascotCelebrating: ["Masya-Allah, betul!", "Hebat! Kamu pandai!", "Alhamdulillah, tepat sekali!", "Teruskan, bintang menanti!"],
  mascotEncouraging: ["Tidak mengapa, cuba lagi ya.", "Hampir! Baca penerangannya dahulu.", "Kesilapan itu guru yang baik.", "Perlahan-lahan, kamu boleh!"],
  ambientLabel: "Bunyi latar lembut",
  hapticsLabel: "Getaran",
  navMini: "Permainan Mini",
  miniTitle: "Permainan Mini",
  miniIntro: "Empat permainan santai untuk belajar Jawi, Bahasa Arab dan kira. Tiada kalah — cuba sampai berjaya!",
  miniBack: "Kembali",
  miniPlay: "Main",
  miniPlayAgain: "Main Lagi",
  miniDoneTitle: "Tahniah! Siap!",
  miniEarned: (coins, stars) => `Kamu dapat ${stars} bintang dan ${coins} dinar.`,
  miniBestStars: (n) => `Bintang terbaik: ${n}`,
  miniNotPlayed: "Belum main lagi",
  miniKeepGoing: "Teruskan, kamu boleh!",
  miniPadanName: "Padan Pasangan",
  miniPadanDesc: "Balikkan kad dan cari pasangan perkataan Arab dengan maknanya.",
  miniPadanHow: "Tekan kad untuk membalikkannya. Cari pasangan perkataan Arab dan maknanya dalam Bahasa Melayu. Tiada had balikan — santai sahaja!",
  miniPairs: (n) => `${n} pasangan`,
  miniMoves: (n) => `Gerakan: ${n}`,
  miniMatched: (a, b) => `Berpadan: ${a}/${b}`,
  miniPadanBestMoves: (n) => `Gerakan terbaik: ${n}`,
  miniSusunName: "Susun Ayat Jawi",
  miniSusunDesc: "Susun perkataan Jawi menjadi ayat yang betul.",
  miniSusunHow: "Tekan perkataan untuk menyusun ayat. Tekan perkataan yang sudah diletak untuk membuangnya. Bila siap, tekan Semak.",
  miniSusunCheck: "Semak",
  miniSusunCorrect: "Betul! Ayatnya sudah siap.",
  miniSusunTryAgain: "Hampir! Cuba susun semula perlahan-lahan.",
  miniSusunNext: "Ayat Seterusnya",
  miniSusunRound: (a, b) => `Ayat ${a} daripada ${b}`,
  miniSusunClear: "Kosongkan",
  miniSusunPlacedHint: "Ayat kamu akan muncul di sini",
  miniTekaName: "Teka Perkataan",
  miniTekaDesc: "Teka perkataan Jawi daripada petunjuk.",
  miniTekaHow: "Baca petunjuk, kemudian tekan huruf untuk mendedahkan perkataan. Huruf salah hanya bergoyang perlahan — tiada kalah. Butang petunjuk percuma!",
  miniTekaHint: "Petunjuk Huruf",
  miniTekaClue: "Petunjuk",
  miniTekaWin: "Betul! Perkataan sudah diteka.",
  miniTekaNext: "Perkataan Seterusnya",
  miniTekaRound: (a, b) => `Perkataan ${a} daripada ${b}`,
  miniTekaWrongLetter: "Huruf itu tiada dalam perkataan ini. Cuba huruf lain!",
  miniKiraName: "Kira Cepat",
  miniKiraDesc: "Kira, rakaat dan soalan Islam dalam 60 saat.",
  miniKiraHow: "Jawab seberapa banyak yang kamu boleh dalam 60 saat. Tiada kalah — markah terbaik kamu disimpan!",
  miniKiraStart: "Mula Kira",
  miniKiraTimeLeft: (n) => `Masa: ${n} saat`,
  miniKiraScore: (n) => `Markah: ${n}`,
  miniKiraBest: (n) => `Markah terbaik: ${n}`,
  miniKiraNewBest: "Rekod baharu! Markah terbaik kamu.",
  miniKiraCorrect: "Betul!",
  miniKiraWrong: (a) => `Belum tepat. Jawapannya ialah ${a}.`,
  miniKiraDone: "Masa tamat! Kira siap.",
  miniKiraAnswered: (a, b) => `Betul ${a} daripada ${b} soalan`,
  laporanMini: "Permainan Mini",
  laporanMiniLine: (plays, done) => `Dimain ${plays} kali · Siap ${done} kali`,
  laporanMiniBest: (kiraBest, stars) => `Markah terbaik Kira Cepat: ${kiraBest} · Jumlah bintang permainan: ${stars}`,
  belumSiapMini: (name) => `Permainan Mini: ${name}`,
  navDunia: "Dunia Jawi 3D",
  navMp: "Main Bersama",
  navRamadan: "Ramadan",
  ramadanBannerTitle: "Ramadan — Diari Puasa & Doa Harian",
  ramadanBannerDesc: "Tanda puasa setiap hari, kumpul bintang, dan baca doa harian Ramadan bersama maskot.",
  ramadanTitle: "Ramadan — Diari Puasa & Doa Harian",
  ramadanIntro: "Tanda puasa kamu setiap hari dengan lembut, kumpul bintang galakan, dan baca satu doa Ramadan setiap hari.",
  ramadanDayLine: (day, total) => `Ramadan hari ke-${day} daripada ${total}`,
  ramadanHijriDate: (day, month, year) => `${day} ${month} ${year}H`,
  ramadanImsak: "Imsak",
  ramadanSubuh: "Subuh",
  ramadanBerbuka: "Berbuka (Maghrib)",
  ramadanCountdown: (h, m) => `Berbuka dalam ${h} jam ${m} minit lagi`,
  ramadanCountdownMin: (m) => `Berbuka dalam ${m} minit lagi`,
  ramadanAfterIftar: "Sudah waktu berbuka. Selamat berbuka puasa!",
  ramadanBeforeSahur: "Masih sempat bersahur — jangan lupa niat puasa.",
  ramadanTodayDoa: "Doa Hari Ini",
  ramadanHomeDoaLine: (title) => `Doa hari ini: ${title}. Jom baca sama-sama!`,
  ramadanDiaryTitle: "Diari Puasa Saya",
  ramadanQuickTitle: "Puasa hari ini macam mana?",
  ramadanMarkPenuh: "Puasa penuh",
  ramadanMarkSeparuh: "Separuh hari",
  ramadanMarkTidak: "Tidak puasa",
  ramadanMarkClear: "Buang tanda",
  ramadanStars: (n) => `⭐ ${n} bintang puasa`,
  ramadanStreak: (n) => `Rentetan ${n} hari berpuasa`,
  ramadanCountsLine: (penuh, separuh) => `Puasa penuh ${penuh} hari · Separuh hari ${separuh} hari`,
  ramadanCalendarTitle: "Kalendar 30 Hari Ramadan",
  ramadanDayLabel: (n) => `Hari ${n}`,
  ramadanFutureDay: "Hari ini belum tiba — kita tanda apabila harinya sampai.",
  ramadanEditDay: (n) => `Tanda puasa hari ke-${n}`,
  ramadanDoaTitle: "Doa Harian Ramadan",
  ramadanDoaDay: (n) => `Hari ke-${n}`,
  ramadanDoaTodayBadge: "Hari ini",
  ramadanDoaRead: "Saya sudah baca doa ini",
  ramadanDoaDone: "Sudah dibaca ✓",
  ramadanDoaArchive: "Semua 30 Doa Ramadan",
  ramadanDoaMeaning: "Maksudnya",
  ramadanDoaSource: "Sumber",
  ramadanDoaProgress: (n, total) => `Doa dibaca: ${n} daripada ${total}`,
  ramadanCertTitle: "Sijil Ramadan",
  ramadanCertButton: "Lihat Sijil Ramadan",
  ramadanCertIntro: "Sijil ini dianugerahkan kepada",
  ramadanCertLine: (penuh, separuh) => `kerana berjaya berpuasa penuh ${penuh} hari dan separuh hari ${separuh} hari sepanjang Ramadan.`,
  ramadanCertDoa: (n) => `Doa Ramadan dibaca: ${n} daripada 30`,
  ramadanPrint: "Cetak / Simpan Sijil",
  ramadanClose: "Tutup",
  ramadanPersediaanTitle: "Persediaan Ramadan",
  ramadanPersediaanDesc: "Ramadan belum tiba. Jom berlatih puasa sunat Isnin dan Khamis, dan baca doa harian sebagai persediaan.",
  ramadanDaysToGo: (n) => `Ramadan bermula dalam ${n} hari lagi (anggaran — ikut pengumuman JAKIM)`,
  ramadanSunatTitle: "Latihan Puasa Sunat Isnin & Khamis",
  ramadanSunatDesc: "Tanda hari Isnin atau Khamis yang kamu berpuasa sunat sebagai latihan sebelum Ramadan.",
  ramadanSunatMark: "Saya puasa sunat hari ini",
  ramadanSunatDone: "Puasa sunat ditanda ✓",
  ramadanOpenDiary: "Buka Diari Ramadan",
  ramadanDisabled: "Modul Ramadan dimatikan oleh ibu bapa. Ibu bapa boleh hidupkannya semula dalam Laporan Ibu Bapa.",
  ramadanParentTitle: "Ramadan — Diari Puasa Anak",
  ramadanEnableLabel: "Hidupkan modul Ramadan",
  ramadanOffsetLabel: "Larasan 1 Ramadan (pengumuman JAKIM)",
  ramadanOffsetHelp: "Kalendar dalam permainan menggunakan kiraan Hijri tabular. Apabila JAKIM mengumumkan tarikh rasmi 1 Ramadan, laraskan di sini jika berbeza satu hari.",
  ramadanOffsetMinus: "Sehari awal (−1)",
  ramadanOffsetZero: "Ikut kiraan (0)",
  ramadanOffsetPlus: "Sehari lewat (+1)",
  ramadanFirstDay: (dateStr) => `1 Ramadan: ${dateStr}`,
  ramadanCertNameLabel: "Nama pada sijil Ramadan",
  ramadanWeekTitle: "Ringkasan Puasa 7 Hari Terakhir",
  ramadanWeekLine: (penuh, separuh, tidak) => `Penuh ${penuh} · Separuh ${separuh} · Tidak puasa ${tidak}`,
  ramadanParentNote: "Diari puasa bersifat galakan lembut — tiada hukuman atau rasa bersalah. Waktu imsak (Subuh − 10 minit) dan berbuka (Maghrib) dikira daripada enjin waktu solat yang sama, mengikut bandar yang dipilih di atas.",
  mpBannerTitle: "Main Bersama — Baharu!",
  mpBannerDesc: "Buat bilik kawan, berlumba jawab soalan UPKK dan huruf Jawi, dan lihat papan pendahulu mingguan.",
  duniaTitle: "Dunia Jawi",
  duniaIntro: "Teroka kampung plaza masjid, kumpul 37 huruf Jawi, jawab soalan di 9 stesen subjek dan panjat laluan Obby!",
  duniaPlay: "Masuk Dunia Jawi",
  duniaLoading: "Sedang membina Dunia Jawi…",
  duniaLoadError: "Paparan 3D tidak dapat dimulakan pada peranti ini. Kamu masih boleh bermain melalui senarai stesen di bawah.",
  duniaFallbackNote: "Pilih stesen untuk menjawab soalan dan mengumpul Dinar:",
  duniaBannerTitle: "Dunia Jawi 3D — Baharu!",
  duniaBannerDesc: "Berjalan dalam kampung 3D, kumpul 37 huruf Jawi, jawab soalan UPKK dan panjat Obby.",
  duniaLettersHud: (n, total) => `Huruf ${n}/${total}`,
  duniaQuestHud: (a, b) => `Misi: ${a}/${b}`,
  duniaQuestDoneHud: "Semua misi selesai!",
  duniaQuestReward: (n) => `Ganjaran: ${n} Dinar`,
  duniaQuestFrom: (name) => `Misi daripada ${name}`,
  duniaAllQuestsDone: "Tahniah! Semua misi Dunia Jawi selesai. Teruskan mengumpul huruf dan bermain Obby!",
  duniaInteractStation: (name) => `Stesen ${name} — tekan untuk soalan`,
  duniaInteractNpc: (name) => `Bercakap dengan ${name}`,
  duniaTalk: "Bercakap",
  duniaJump: "Lompat",
  duniaMoveHint: "Gerak: joystick / WASD · Lompat: butang / Space · Lari: tolak joystick jauh / Shift",
  duniaCamHint: "Seret skrin untuk pusing kamera",
  duniaAlbum: "Album Huruf",
  duniaAlbumTitle: "Album Huruf Jawi",
  duniaAlbumTraced: "Sudah ditiru ✓",
  duniaAlbumLocked: "Belum dikumpul",
  duniaShop: "Kedai",
  duniaShopTitle: "Kedai Dunia — Gaya Avatar",
  duniaBuy: "Beli & Pakai",
  duniaEquip: "Pakai",
  duniaEquipped: "Sedang dipakai",
  duniaNotEnough: "Dinar tidak cukup. Jawab soalan di stesen untuk dapat Dinar!",
  duniaPrice: (n) => `${n} Dinar`,
  duniaFree: "Percuma",
  duniaQuizQ: (a, b) => `Soalan ${a}/${b}`,
  duniaQuizCorrect: "Betul! Pandai!",
  duniaQuizWrong: "Tidak mengapa, cuba ingat jawapan ini ya.",
  duniaQuizNext: "Soalan Seterusnya",
  duniaQuizFinish: "Siap!",
  duniaQuizResult: (correct, total, coins) => `Kamu jawab ${correct}/${total} betul. Dapat ${coins} Dinar!`,
  duniaQuizClose: "Tutup",
  duniaNpcClose: "Tutup",
  duniaCheckpoint: "Checkpoint! Kalau jatuh, kamu lahir semula di sini.",
  duniaObbyDone: "Hebat! Kamu sampai ke puncak Obby!",
  duniaLetterGot: (name, coins) => `Huruf ${name} dikumpul! +${coins} Dinar`,
  duniaCoinGot: "+1 Dinar",
  duniaExit: "Keluar",
  duniaStationRounds: (n) => `${n} pusingan selesai`,
  duniaStationBest: (n) => `Terbaik: ${n}/5`,
  duniaQuestComplete: (title, coins) => `Misi selesai: ${title}! +${coins} Dinar`,
  duniaLetterCard: (name) => `Huruf ${name}`,
  duniaLetterExample: (word) => `Contoh: ${word}`,
  duniaLetterListen: "Dengar Sebutan",
  duniaGateTitle: "Pintu Checkpoint",
  duniaGateDesc: "Jawab 1 soalan pantas untuk membuka laluan seterusnya!",
  duniaGateWrong: "Hampir betul! Cuba sekali lagi ya.",
  duniaGateShow: "Tunjuk Jawapan & Teruskan",
  duniaGateOpen: "Pintu terbuka! Checkpoint disimpan.",
  duniaGoalTitle: "Misi Hari Ini",
  duniaGoalDesc: (letters, questions) => `Kumpul ${letters} huruf + jawab ${questions} soalan`,
  duniaGoalDone: "Misi hari ini selesai! Hebat!",
  duniaBreakTitle: "Rehat Dulu",
  duniaBreakDesc: "Kamu sudah bermain 20 minit. Rehat dulu, minum air dan regangkan badan ya.",
  duniaBreakRest: "Rehat Sekejap",
  duniaBreakMore: "Sambung 5 Minit Lagi",
  duniaParentSettings: "Tetapan Ibu Bapa",
  duniaLimitLabel: "Had masa Dunia Jawi sehari",
  duniaLimitNone: "Tiada had",
  duniaLimitMin: (n) => `${n} minit`,
  duniaLimitReached: "Masa Dunia Jawi hari ini sudah cukup. Jom buat Nota Pantas atau Latih Tubi pula!",
  duniaLimitGoLatih: "Pergi Latih Tubi",
  duniaMusicLabel: "Muzik latar lembut (instrumental)",
  duniaMusicOn: "Hidup",
  duniaMusicOff: "Mati",
  duniaVerseTitle: "Ayat Hari Ini",
  duniaVerseFrom: (surah) => `Surah ${surah}`,
  duniaSlotKepala: "Kopiah & Tudung",
  duniaSlotBaju: "Baju Melayu & Kurung",
  duniaSlotAksesori: "Aksesori",
  duniaBought: (name) => `${name} dibeli & dipakai!`,
  solatAsk: (waktu) => `Dah solat ${waktu} ke belum?`,
  solatAskTime: (time) => `Waktu ${time}`,
  solatDah: "Dah ✓",
  solatBelum: "Belum",
  solatNanti: "Nanti",
  solatPraise: (waktu) => `Alhamdulillah! Hebat, kamu sudah solat ${waktu}.`,
  solatStar: (n) => `⭐ Bintang solat: ${n}`,
  solatNext: (waktu, time) => `Solat seterusnya: ${waktu} · ${time}`,
  solatTodayTitle: "Solat Hari Ini",
  solatWeekTitle: "Rekod Solat 7 Hari",
  solatReminderLabel: "Peringatan solat oleh AI",
  solatCityLabel: "Bandar (waktu solat)",
  solatParentNote: "Rekod ini untuk ibu bapa memantau amalan solat anak. Tiada hukuman — hanya galakan lembut.",
  solatTimesTitle: "Waktu Solat Hari Ini",
  bismillahMeaning: "Dengan nama Allah Yang Maha Pemurah lagi Maha Mengasihani.",
  bismillahContinue: "Mula Bermain",
  bismillahTapHint: "Sentuh di mana-mana untuk teruskan",
  zikirSettingLabel: "Suara zikir (Bismillah & zikir masa dapat point)",
  zikirVoiceLabel: "Suara zikir",
  zikirVoiceBoy: "Kanak-kanak lelaki",
  zikirVoiceGirl: "Kanak-kanak perempuan",
  zikirVoiceAdult: "Dewasa",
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
  authWelcome: "Welcome back!",
  authRegisterTitle: "Register a child account",
  showPassword: "Show password",
  hidePassword: "Hide password",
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
  navCuti: "School Holidays",
  navSeni: "Colour & Draw",
  navAi: "e-UPKK AI",
  navMore: "More",
  navGroupBelajar: "Learn",
  navGroupKreatif: "Creative",
  navSheetClose: "Close menu",
  tabShortPeta: "Map",
  tabShortLatih: "Drills",
  tabShortCuti: "Break",
  tabShortAi: "AI",
  tabShortLaporan: "Report",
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
  notaTitle: "Quick Notes",
  notaIntro: "Read this subject's 5-minute notes first, then answer practice questions.",
  notaRead: "Read Quick Notes",
  notaClose: "Close notes",
  notaThenLatih: "Done reading? Start practice below.",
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
  cutiTitle: "UPKK School Holiday Programme",
  cutiIntro: "Four guided weeks, five missions a day. Each mission takes about 15 minutes — memorisation, drills, practical prayer and Jawi tracing. Go at your own pace; a missed day is fine, just carry on whenever you are ready.",
  cutiBannerTitle: "School Holiday Programme — 4 guided UPKK weeks",
  cutiBannerDesc: "15-minute daily missions all holiday: memorisation, creed, worship, sirah, Jawi and a full simulation. Finish them all for the School Holiday Certificate.",
  cutiOpen: "Open the School Holiday Programme",
  cutiProgressLine: (done, total) => `${done} of ${total} missions done`,
  cutiStreak: (n) => `${n}-day streak`,
  cutiStreakNone: "Start today's mission for your first streak",
  cutiStreakGentle: "Missed a day? No problem — just carry on, there is no penalty.",
  cutiWeekOf: (done, total) => `${done}/${total} missions this week`,
  cutiDayLabel: (d) => `Day ${d}`,
  cutiMinutes: (m) => `±${m} min`,
  cutiStart: "Start mission",
  cutiResume: "Continue mission",
  cutiReplay: "Play again",
  cutiDoneBadge: "Done",
  cutiPeekHint: "You may peek and play ahead — we suggest finishing the earlier week first.",
  cutiStepOf: (i, n) => `Step ${i} of ${n}`,
  cutiStepLatih: "Drills",
  cutiStepHafazan: "Memorisation",
  cutiStepDoa: "Daily dua",
  cutiStepAmali: "Practical prayer",
  cutiStepTajwid: "Tajwid",
  cutiStepAkhlak: "Good character",
  cutiStepTiru: "Trace Jawi writing",
  cutiStepSimulasi: "UPKK simulation",
  cutiStepSemak: "Memorisation check",
  cutiGotoTiru: "Go to Trace Jawi Writing and finish the marked writing. Then come back here.",
  cutiGotoSimulasi: "Go to UPKK Drills and complete one JAKIM-format simulation paper. Then come back here.",
  cutiGotoSemak: "Go to Memorisation and check this surah — mark it In Progress or Memorised after checking. Then come back here.",
  cutiGotoBtn: "Go and do it now",
  cutiGotoDone: "I have done it — continue",
  cutiGotoVerified: "We can see this step is done. Well done!",
  cutiTryAgain: "Not quite — try again, you can do it!",
  cutiCorrectFirst: "Correct on the first try!",
  cutiMissionDoneTitle: "Mission complete!",
  cutiMissionDoneBody: (stars, coins) => `You earned ${stars} mission stars and ${coins} dinars. Rest a while, or continue to the next mission.`,
  cutiBackHub: "Back to the Holiday Programme",
  cutiNextMission: "Next mission",
  cutiQuitMission: "Stop for now (progress saved)",
  cutiAllDoneTitle: "Congratulations! All 20 missions done!",
  cutiAllDoneBody: "You have completed the UPKK School Holiday Programme. Your School Holiday Certificate is ready to print and show your parents.",
  certTitle: "School Holiday Certificate",
  certSubtitle: "UPKK School Holiday Programme — Game Jawi",
  certAwardedTo: "Awarded to",
  certBody: "for completing all 20 missions of the UPKK School Holiday Programme: memorisation, creed, worship, sirah, manners, Jawi and calligraphy, Arabic and a full JAKIM-format simulation.",
  certStarsLine: (n) => `Mission stars collected: ${n}`,
  certHafalLine: (h, t) => `Surahs memorised: ${h} of ${t}`,
  certDateLine: (d) => `Date: ${d}`,
  certPrint: "Print certificate",
  certView: "View my certificate",
  certLocked: "Complete all 20 missions to unlock the School Holiday Certificate.",
  dailyTitle: "Today's missions",
  dailyIntro: "Three small tasks for today. Finish all three for bonus stars.",
  dailyDoneLine: (done, total) => `${done}/${total} done today`,
  dailyBonusReady: "All three missions done! Claim your bonus stars.",
  dailyBonusClaim: "Claim bonus stars",
  dailyBonusClaimed: (stars, coins) => `Today's bonus claimed: +${stars} stars and +${coins} dinars. See you tomorrow!`,
  dailyStart: "Start",
  dailyFinished: "Done",
  laporanCuti: "School Holiday Programme",
  laporanCutiLine: (done, total) => `${done} of ${total} missions done`,
  laporanCutiStreak: (n) => `Current streak: ${n} days`,
  laporanCutiCert: "The School Holiday Certificate is earned — print it from the Holiday Programme page.",
  seniTitle: "Islamic Colouring & Drawing",
  seniIntro: "Colour mosques, the Kaaba, lanterns and Islamic patterns, or draw freely with star and moon stamps. No marks, no pressure — just fun.",
  seniTabMewarna: "Colouring",
  seniTabLukis: "Free Drawing",
  seniTabGaleri: "My Artworks",
  seniPickPage: "Choose a picture to colour",
  seniPickColour: "Pick a colour, then tap part of the picture",
  seniPattern: "Fill pattern",
  seniPatternNone: "Solid colour",
  seniPatternDots: "Dots",
  seniPatternStars: "Stars",
  seniPatternGeo: "Geometric",
  seniPatternSparkle: "Sparkle",
  seniMagic: "Magic Colours",
  seniMagicHint: "One tap fills the whole picture with harmonious colours. After that, change any part you like.",
  seniPraise: "Beautiful! Your artwork is lovely. There are no wrong colours — every choice is yours.",
  seniColourPicked: (name) => `Colour picked: ${name}`,
  seniToolPen: "Pen",
  seniToolMarker: "Marker",
  seniToolWater: "Watercolour",
  seniToolCrayon: "Crayon",
  seniToolAirbrush: "Airbrush",
  seniToolBucket: "Fill Bucket",
  seniToolEyedropper: "Eyedropper",
  seniToolPan: "Move",
  seniOpacity: "Opacity",
  seniStabilizer: "Line stabilizer",
  seniSymmetry: "Mirror left-right",
  seniLayers: "Layers",
  seniLayerLatar: "Background",
  seniLayerLukisan: "Drawing",
  seniLayerCap: "Stamps",
  seniZoomIn: "Zoom in",
  seniZoomOut: "Zoom out",
  seniZoomReset: "Reset size",
  seniRedo: "Redo",
  seniShow: "Show",
  seniHide: "Hide",
  seniUndo: "Undo",
  seniReset: "Start again",
  seniResetConfirm: "Tap again to clear all colours",
  seniSave: "Save to My Artworks",
  seniSaved: "Saved to My Artworks!",
  seniDownload: "Download PNG",
  seniPrint: "Print",
  seniBrush: "Brush size",
  seniEraser: "Eraser",
  seniStamp: "Stamps",
  seniStampStar: "Star",
  seniStampMoon: "Crescent",
  seniStampDome: "Dome",
  seniStampHeart: "Heart",
  seniStampFlower: "Flower",
  seniBg: "Background",
  seniBgBlank: "Blank",
  seniBgLines: "Jawi lines",
  seniBgDots: "Dots",
  seniClear: "Clear all",
  seniGalleryEmpty: "No artworks yet. Colour or draw your first picture!",
  seniGalleryCount: (n) => `${n} saved artworks`,
  seniDelete: "Delete",
  seniDeleteConfirm: "Tap again to delete this artwork",
  seniEditAgain: "Keep colouring",
  seniGalleryFull: "My Artworks is full. Delete an old artwork first to save a new one.",
  seniKindMewarna: "Colouring",
  seniKindLukis: "Free drawing",
  seniEncourage: "Beautiful! Every colour you choose makes this picture special.",
  laporanSeni: "Artworks",
  laporanSeniLine: (n, m, l) => `${n} saved artworks (${m} colouring, ${l} free drawing)`,
  chatTitle: "e-UPKK AI",
  chatSubtitle: "Your UPKK study friend — ask anything, no pressure.",
  chatPlaceholder: "Write your question here…",
  chatSend: "Send",
  chatTyping: "e-UPKK AI is writing",
  chatWelcome: "Assalamualaikum! I am e-UPKK AI. I can explain UPKK topics, give quizzes, check memorisation and spell words in Jawi. Try a suggestion below, or write your own question.",
  chatBlocked: "Let us use kind words. Try writing your question again politely — I am happy to help you learn.",
  chatPracticeCorrect: "Correct! Well done. Ask me another topic.",
  chatPracticeRetry: "Not quite — try again, you can do it! Read the explanation first.",
  chatOfflineChip: "Offline mode (local bank)",
  chatOnlineChip: "Account connected — full AI",
  chatStarters: "Suggested questions",
  laporanChat: "Recent e-UPKK AI chat topics",
  laporanChatEmpty: "No chats yet. Your child can ask e-UPKK AI about UPKK topics at any time.",
  laporanChatNote: "Local list on this device; when an account is connected, account topics are shown.",
  laporanBelumSiap: "Unfinished Work",
  laporanContact: "Contact us on WhatsApp",
  belumSiapIntro: "Work in progress — continue anytime, no pressure.",
  belumSiapEmpty: "All work is finished. Well done!",
  sambungBtn: "Continue",
  belumSiapMission: (w, d) => `Mission Week ${w} Day ${d}`,
  belumSiapAyat: (a, total) => `ayah ${a}/${total}`,
  belumSiapLastActive: (date) => `Last active: ${date}`,
  belumSiapSimulasi: (name) => `Simulation ${name}`,
  belumSiapLukisan: "Free drawing (saved draft)",
  belumSiapMewarna: (name) => `Colouring: ${name}`,
  belumSiapPct: (pct) => `${pct}% done`,
  nameBlocked: "That name contains unsuitable words. Let us use a kind name.",
  mascotAria: "e-UPKK AI mascot",
  mascotHide: "Hide mascot",
  mascotIdle: ["Assalamualaikum! Let us learn Jawi.", "Little by little, you will get there.", "You can do it! Keep going.", "Read calmly, say it with confidence."],
  mascotThinking: ["Think slowly…", "Remember the letters, you learned this.", "Hmm, which one is it?"],
  mascotCelebrating: ["Masha-Allah, correct!", "Great job! You are clever!", "Alhamdulillah, exactly right!", "Keep going, stars are waiting!"],
  mascotEncouraging: ["That is okay, try again.", "So close! Read the explanation first.", "Mistakes are good teachers.", "Slowly now, you can do it!"],
  ambientLabel: "Soft background sound",
  hapticsLabel: "Vibration",
  navMini: "Mini Games",
  miniTitle: "Mini Games",
  miniIntro: "Four relaxed games to learn Jawi, Arabic and counting. No losing — keep trying until you succeed!",
  miniBack: "Back",
  miniPlay: "Play",
  miniPlayAgain: "Play Again",
  miniDoneTitle: "Well done! Finished!",
  miniEarned: (coins, stars) => `You earned ${stars} stars and ${coins} dinar.`,
  miniBestStars: (n) => `Best stars: ${n}`,
  miniNotPlayed: "Not played yet",
  miniKeepGoing: "Keep going, you can do it!",
  miniPadanName: "Match the Pairs",
  miniPadanDesc: "Flip the cards and find Arabic words with their meanings.",
  miniPadanHow: "Tap a card to flip it. Find each Arabic word and its Malay meaning. Unlimited flips — take your time!",
  miniPairs: (n) => `${n} pairs`,
  miniMoves: (n) => `Moves: ${n}`,
  miniMatched: (a, b) => `Matched: ${a}/${b}`,
  miniPadanBestMoves: (n) => `Best moves: ${n}`,
  miniSusunName: "Build the Jawi Sentence",
  miniSusunDesc: "Arrange Jawi words into the correct sentence.",
  miniSusunHow: "Tap words to build the sentence. Tap a placed word to remove it. When ready, tap Check.",
  miniSusunCheck: "Check",
  miniSusunCorrect: "Correct! The sentence is complete.",
  miniSusunTryAgain: "Almost! Try arranging it again slowly.",
  miniSusunNext: "Next Sentence",
  miniSusunRound: (a, b) => `Sentence ${a} of ${b}`,
  miniSusunClear: "Clear",
  miniSusunPlacedHint: "Your sentence will appear here",
  miniTekaName: "Guess the Word",
  miniTekaDesc: "Guess the Jawi word from the clue.",
  miniTekaHow: "Read the clue, then tap letters to reveal the word. A wrong letter only wobbles gently — no losing. The hint button is free!",
  miniTekaHint: "Letter Hint",
  miniTekaClue: "Clue",
  miniTekaWin: "Correct! You guessed the word.",
  miniTekaNext: "Next Word",
  miniTekaRound: (a, b) => `Word ${a} of ${b}`,
  miniTekaWrongLetter: "That letter is not in this word. Try another letter!",
  miniKiraName: "Quick Count",
  miniKiraDesc: "Counting, rak'ahs and Islam questions in 60 seconds.",
  miniKiraHow: "Answer as many as you can in 60 seconds. No losing — your best score is saved!",
  miniKiraStart: "Start Counting",
  miniKiraTimeLeft: (n) => `Time: ${n}s`,
  miniKiraScore: (n) => `Score: ${n}`,
  miniKiraBest: (n) => `Best score: ${n}`,
  miniKiraNewBest: "New record! Your best score yet.",
  miniKiraCorrect: "Correct!",
  miniKiraWrong: (a) => `Not quite. The answer is ${a}.`,
  miniKiraDone: "Time's up! Counting finished.",
  miniKiraAnswered: (a, b) => `${a} correct out of ${b} questions`,
  laporanMini: "Mini Games",
  laporanMiniLine: (plays, done) => `Played ${plays} times · Finished ${done} times`,
  laporanMiniBest: (kiraBest, stars) => `Quick Count best score: ${kiraBest} · Total game stars: ${stars}`,
  belumSiapMini: (name) => `Mini Games: ${name}`,
  navDunia: "Dunia Jawi 3D",
  navMp: "Play Together",
  navRamadan: "Ramadan",
  ramadanBannerTitle: "Ramadan — Fasting Diary & Daily Duas",
  ramadanBannerDesc: "Mark your fast every day, collect stars, and read a daily Ramadan dua with the mascot.",
  ramadanTitle: "Ramadan — Fasting Diary & Daily Duas",
  ramadanIntro: "Gently mark your fast each day, collect encouragement stars, and read one Ramadan dua every day.",
  ramadanDayLine: (day, total) => `Ramadan day ${day} of ${total}`,
  ramadanHijriDate: (day, month, year) => `${day} ${month} ${year} AH`,
  ramadanImsak: "Imsak",
  ramadanSubuh: "Fajr",
  ramadanBerbuka: "Iftar (Maghrib)",
  ramadanCountdown: (h, m) => `Iftar in ${h} hours ${m} minutes`,
  ramadanCountdownMin: (m) => `Iftar in ${m} minutes`,
  ramadanAfterIftar: "It is iftar time. Happy breaking of the fast!",
  ramadanBeforeSahur: "There is still time for sahur — remember your fasting intention.",
  ramadanTodayDoa: "Today's Dua",
  ramadanHomeDoaLine: (title) => `Today's dua: ${title}. Let us read it together!`,
  ramadanDiaryTitle: "My Fasting Diary",
  ramadanQuickTitle: "How is your fast today?",
  ramadanMarkPenuh: "Full fast",
  ramadanMarkSeparuh: "Half day",
  ramadanMarkTidak: "Not fasting",
  ramadanMarkClear: "Clear mark",
  ramadanStars: (n) => `⭐ ${n} fasting stars`,
  ramadanStreak: (n) => `${n}-day fasting streak`,
  ramadanCountsLine: (penuh, separuh) => `Full fast ${penuh} days · Half day ${separuh} days`,
  ramadanCalendarTitle: "30-Day Ramadan Calendar",
  ramadanDayLabel: (n) => `Day ${n}`,
  ramadanFutureDay: "This day has not arrived yet — we will mark it when the day comes.",
  ramadanEditDay: (n) => `Mark fasting for day ${n}`,
  ramadanDoaTitle: "Daily Ramadan Duas",
  ramadanDoaDay: (n) => `Day ${n}`,
  ramadanDoaTodayBadge: "Today",
  ramadanDoaRead: "I have read this dua",
  ramadanDoaDone: "Read ✓",
  ramadanDoaArchive: "All 30 Ramadan Duas",
  ramadanDoaMeaning: "Meaning",
  ramadanDoaSource: "Source",
  ramadanDoaProgress: (n, total) => `Duas read: ${n} of ${total}`,
  ramadanCertTitle: "Ramadan Certificate",
  ramadanCertButton: "View Ramadan Certificate",
  ramadanCertIntro: "This certificate is awarded to",
  ramadanCertLine: (penuh, separuh) => `for fasting ${penuh} full days and ${separuh} half days throughout Ramadan.`,
  ramadanCertDoa: (n) => `Ramadan duas read: ${n} of 30`,
  ramadanPrint: "Print / Save Certificate",
  ramadanClose: "Close",
  ramadanPersediaanTitle: "Preparing for Ramadan",
  ramadanPersediaanDesc: "Ramadan has not arrived yet. Practise voluntary fasting on Mondays and Thursdays, and read the daily duas to prepare.",
  ramadanDaysToGo: (n) => `Ramadan begins in ${n} days (estimate — follow the JAKIM announcement)`,
  ramadanSunatTitle: "Monday & Thursday Voluntary Fast Practice",
  ramadanSunatDesc: "Mark the Mondays or Thursdays you fast voluntarily as practice before Ramadan.",
  ramadanSunatMark: "I fasted voluntarily today",
  ramadanSunatDone: "Voluntary fast marked ✓",
  ramadanOpenDiary: "Open Ramadan Diary",
  ramadanDisabled: "The Ramadan module is turned off by parents. Parents can turn it back on in the Parent Report.",
  ramadanParentTitle: "Ramadan — Child's Fasting Diary",
  ramadanEnableLabel: "Enable the Ramadan module",
  ramadanOffsetLabel: "1 Ramadan adjustment (JAKIM announcement)",
  ramadanOffsetHelp: "The in-game calendar uses tabular Hijri calculation. When JAKIM announces the official 1 Ramadan date, adjust here if it differs by one day.",
  ramadanOffsetMinus: "One day earlier (−1)",
  ramadanOffsetZero: "As calculated (0)",
  ramadanOffsetPlus: "One day later (+1)",
  ramadanFirstDay: (dateStr) => `1 Ramadan: ${dateStr}`,
  ramadanCertNameLabel: "Name on the Ramadan certificate",
  ramadanWeekTitle: "Last 7 Days Fasting Summary",
  ramadanWeekLine: (penuh, separuh, tidak) => `Full ${penuh} · Half ${separuh} · Not fasting ${tidak}`,
  ramadanParentNote: "The fasting diary is gentle encouragement — no punishment or guilt. Imsak (Fajr − 10 minutes) and iftar (Maghrib) times come from the same prayer-time engine, using the city selected above.",
  mpBannerTitle: "Play Together — New!",
  mpBannerDesc: "Create a friend room, race through UPKK questions and Jawi letters, and see the weekly leaderboard.",
  duniaTitle: "Dunia Jawi",
  duniaIntro: "Explore the mosque plaza village, collect 37 Jawi letters, answer questions at 9 subject stations and climb the Obby course!",
  duniaPlay: "Enter Dunia Jawi",
  duniaLoading: "Building Dunia Jawi…",
  duniaLoadError: "3D view could not start on this device. You can still play using the station list below.",
  duniaFallbackNote: "Pick a station to answer questions and earn Dinar:",
  duniaBannerTitle: "Dunia Jawi 3D — New!",
  duniaBannerDesc: "Walk around a 3D village, collect 37 Jawi letters, answer UPKK questions and climb the Obby.",
  duniaLettersHud: (n, total) => `Letters ${n}/${total}`,
  duniaQuestHud: (a, b) => `Quest: ${a}/${b}`,
  duniaQuestDoneHud: "All quests complete!",
  duniaQuestReward: (n) => `Reward: ${n} Dinar`,
  duniaQuestFrom: (name) => `Quest from ${name}`,
  duniaAllQuestsDone: "Well done! All Dunia Jawi quests are complete. Keep collecting letters and playing the Obby!",
  duniaInteractStation: (name) => `${name} Station — tap for questions`,
  duniaInteractNpc: (name) => `Talk to ${name}`,
  duniaTalk: "Talk",
  duniaJump: "Jump",
  duniaMoveHint: "Move: joystick / WASD · Jump: button / Space · Run: push joystick far / Shift",
  duniaCamHint: "Drag the screen to turn the camera",
  duniaAlbum: "Letter Album",
  duniaAlbumTitle: "Jawi Letter Album",
  duniaAlbumTraced: "Traced ✓",
  duniaAlbumLocked: "Not collected yet",
  duniaShop: "Shop",
  duniaShopTitle: "Dunia Shop — Avatar Style",
  duniaBuy: "Buy & Wear",
  duniaEquip: "Wear",
  duniaEquipped: "Wearing now",
  duniaNotEnough: "Not enough Dinar. Answer station questions to earn Dinar!",
  duniaPrice: (n) => `${n} Dinar`,
  duniaFree: "Free",
  duniaQuizQ: (a, b) => `Question ${a}/${b}`,
  duniaQuizCorrect: "Correct! Well done!",
  duniaQuizWrong: "Never mind, try to remember this answer.",
  duniaQuizNext: "Next Question",
  duniaQuizFinish: "Done!",
  duniaQuizResult: (correct, total, coins) => `You got ${correct}/${total} correct. Earned ${coins} Dinar!`,
  duniaQuizClose: "Close",
  duniaNpcClose: "Close",
  duniaCheckpoint: "Checkpoint! If you fall, you respawn here.",
  duniaObbyDone: "Amazing! You reached the top of the Obby!",
  duniaLetterGot: (name, coins) => `Letter ${name} collected! +${coins} Dinar`,
  duniaCoinGot: "+1 Dinar",
  duniaExit: "Exit",
  duniaStationRounds: (n) => `${n} rounds finished`,
  duniaStationBest: (n) => `Best: ${n}/5`,
  duniaQuestComplete: (title, coins) => `Quest complete: ${title}! +${coins} Dinar`,
  duniaLetterCard: (name) => `Letter ${name}`,
  duniaLetterExample: (word) => `Example: ${word}`,
  duniaLetterListen: "Hear It",
  duniaGateTitle: "Checkpoint Gate",
  duniaGateDesc: "Answer 1 quick question to open the next part of the course!",
  duniaGateWrong: "Almost! Try once more.",
  duniaGateShow: "Show Answer & Continue",
  duniaGateOpen: "Gate open! Checkpoint saved.",
  duniaGoalTitle: "Today's Mission",
  duniaGoalDesc: (letters, questions) => `Collect ${letters} letters + answer ${questions} questions`,
  duniaGoalDone: "Today's mission complete! Great job!",
  duniaBreakTitle: "Take a Break",
  duniaBreakDesc: "You have played for 20 minutes. Rest a little, drink some water and stretch.",
  duniaBreakRest: "Rest Now",
  duniaBreakMore: "5 More Minutes",
  duniaParentSettings: "Parent Settings",
  duniaLimitLabel: "Daily Dunia Jawi time limit",
  duniaLimitNone: "No limit",
  duniaLimitMin: (n) => `${n} minutes`,
  duniaLimitReached: "That is enough Dunia Jawi for today. Let us do Quick Notes or Latih Tubi instead!",
  duniaLimitGoLatih: "Go to Latih Tubi",
  duniaMusicLabel: "Soft background music (instrumental)",
  duniaMusicOn: "On",
  duniaMusicOff: "Off",
  duniaVerseTitle: "Verse of the Day",
  duniaVerseFrom: (surah) => `Surah ${surah}`,
  duniaSlotKepala: "Kopiah & Tudung",
  duniaSlotBaju: "Baju Melayu & Kurung",
  duniaSlotAksesori: "Accessories",
  duniaBought: (name) => `${name} bought & worn!`,
  solatAsk: (waktu) => `Have you prayed ${waktu} yet?`,
  solatAskTime: (time) => `Time ${time}`,
  solatDah: "Done ✓",
  solatBelum: "Not yet",
  solatNanti: "Later",
  solatPraise: (waktu) => `Alhamdulillah! Well done, you have prayed ${waktu}.`,
  solatStar: (n) => `⭐ Prayer stars: ${n}`,
  solatNext: (waktu, time) => `Next prayer: ${waktu} · ${time}`,
  solatTodayTitle: "Today's Prayers",
  solatWeekTitle: "7-Day Prayer Record",
  solatReminderLabel: "AI prayer reminders",
  solatCityLabel: "City (prayer times)",
  solatParentNote: "This record helps parents follow their child's prayer practice. No punishment — only gentle encouragement.",
  solatTimesTitle: "Today's Prayer Times",
  bismillahMeaning: "In the name of Allah, the Most Gracious, the Most Merciful.",
  bismillahContinue: "Start Playing",
  bismillahTapHint: "Tap anywhere to continue",
  zikirSettingLabel: "Zikir voice (Bismillah & zikir when earning points)",
  zikirVoiceLabel: "Zikir voice",
  zikirVoiceBoy: "Young boy",
  zikirVoiceGirl: "Young girl",
  zikirVoiceAdult: "Adult",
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
  authWelcome: "سلامت كمبالي!",
  authRegisterTitle: "دفتر اكاون انق",
  showPassword: "تونجوق كات لالوان",
  hidePassword: "سمبوڽي كات لالوان",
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
  navCuti: "چوتي سکوله",
  navSeni: "ميورنا دان لوکيس",
  navAi: "e-UPKK AI",
  navMore: "لاݢي",
  navGroupBelajar: "بلاجر",
  navGroupKreatif: "کرياتيف",
  navSheetClose: "توتوڤ مينو",
  tabShortPeta: "ڤتا",
  tabShortLatih: "لاتيه",
  tabShortCuti: "چوتي",
  tabShortAi: "AI",
  tabShortLaporan: "لافورن",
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
  notaTitle: "نوتا ڤنتس",
  notaIntro: "باچ نوتا 5 مينيت سوبجيک اين دهولو، کمودين جواب سوءالن لاتيه توبي.",
  notaRead: "باچ نوتا ڤنتس",
  notaClose: "توتوڤ نوتا",
  notaThenLatih: "سوده باچ؟ مولا لاتيهن دباوه.",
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
  cutiTitle: "ڤروݢرم چوتي سکوله UPKK",
  cutiIntro: "امڤت ميڠݢو برڤندو، ليم ميسي سهاري. ستياڤ ميسي لبيه کورڠ ١٥ مينيت — حفظن، لاتيه توبي، عملي دان تيرو توليسن. بوات ايکوت رنتق کامو؛ هاري يڠ ترتيڠݢل تيدق مڠاڤ، سمبوڠ سهاج بيلا٢ ماس.",
  cutiBannerTitle: "ڤروݢرم چوتي سکوله — ٤ ميڠݢو برڤندو UPKK",
  cutiBannerDesc: "ميسي هارين ١٥ مينيت سڤنجڠ چوتي: حفظن، عقيدة، عبادة، سيرة، جاوي دان سيمولاسي ڤنوه. سياڤکن سموا اونتوق سيجيل چوتي سکوله.",
  cutiOpen: "بوک ڤروݢرم چوتي سکوله",
  cutiProgressLine: (done, total) => `${done} درڤد ${total} ميسي سياڤ`,
  cutiStreak: (n) => `رنتاين ${n} هاري برتوروت٢`,
  cutiStreakNone: "مولاکن ميسي هاري اين اونتوق رنتاين ڤرتام کامو",
  cutiStreakGentle: "ترتيڠݢل سهاري؟ تيدق مڠاڤ — سمبوڠ بيلا٢، تياد حکومن.",
  cutiWeekOf: (done, total) => `${done}/${total} ميسي ميڠݢو اين`,
  cutiDayLabel: (d) => `هاري ${d}`,
  cutiMinutes: (m) => `±${m} مينيت`,
  cutiStart: "مولا ميسي",
  cutiResume: "سمبوڠ ميسي",
  cutiReplay: "ماءين سمولا",
  cutiDoneBadge: "سياڤ",
  cutiPeekHint: "بوله اينتاي دان بوات اول — چادڠن کامي، سياڤکن ميڠݢو سبلومڽ دهولو.",
  cutiStepOf: (i, n) => `لڠکه ${i} درڤد ${n}`,
  cutiStepLatih: "لاتيه توبي",
  cutiStepHafazan: "حفظن",
  cutiStepDoa: "دعا هارين",
  cutiStepAmali: "عملي صلاة",
  cutiStepTajwid: "تجوید",
  cutiStepAkhlak: "اخلاق ترڤوجي",
  cutiStepTiru: "تيرو توليسن جاوي",
  cutiStepSimulasi: "سيمولاسي UPKK",
  cutiStepSemak: "سيمق حفظن",
  cutiGotoTiru: "ڤرݢي ک تيرو توليسن دان سياڤکن توليسن يڠ دتندا. کمودين کمبالي ک سيني.",
  cutiGotoSimulasi: "ڤرݢي ک لاتيه توبي دان بوات ساتو کرتس سيمولاسي فورمت JAKIM هيڠݢ سياڤ. کمودين کمبالي ک سيني.",
  cutiGotoSemak: "ڤرݢي ک حفظن دان سيمق سورة اين — تنداکن سداڠ اتاو حفظ سلڤس کامو مڽيمقڽ. کمودين کمبالي ک سيني.",
  cutiGotoBtn: "ڤرݢي بوات سکاڠ",
  cutiGotoDone: "ساي ده بوات — تروسکن",
  cutiGotoVerified: "کامي نمڤق لڠکه اين سوده سياڤ. باݢوس!",
  cutiTryAgain: "بلوم تڤت — چوبا لاݢي، کامو بوله!",
  cutiCorrectFirst: "بتول ڤد چوباءن ڤرتام!",
  cutiMissionDoneTitle: "ميسي سياڤ!",
  cutiMissionDoneBody: (stars, coins) => `کامو داڤت ${stars} بينتڠ ميسي دان ${coins} دينار. رحات دهولو، اتاو تروسکن ميسي ستروسڽ.`,
  cutiBackHub: "کمبالي ک ڤروݢرم چوتي سکوله",
  cutiNextMission: "ميسي ستروسڽ",
  cutiQuitMission: "برهنتي دهولو (کمواجوان دسيمڤن)",
  cutiAllDoneTitle: "تهنيه! سموا ٢٠ ميسي سياڤ!",
  cutiAllDoneBody: "کامو تله مڽياڤکن ڤروݢرم چوتي سکوله UPKK. سيجيل چوتي سکوله کامو سديا اونتوق دچيتق دان دتونجوقکن کڤد ايبو باڤ.",
  certTitle: "سيجيل چوتي سکوله",
  certSubtitle: "ڤروݢرم چوتي سکوله UPKK — Game Jawi",
  certAwardedTo: "ديانوݢرهکن کڤد",
  certBody: "کران برجاي مڽياڤکن ٢٠ ميسي ڤروݢرم چوتي سکوله UPKK: حفظن، عقيدة، عبادة، سيرة، ادب، جاوي دان خط، بهاس عرب سرتا سيمولاسي ڤنوه فورمت JAKIM.",
  certStarsLine: (n) => `بينتڠ ميسي ترکومڤول: ${n}`,
  certHafalLine: (h, t) => `سورة حفظ: ${h} درڤد ${t}`,
  certDateLine: (d) => `تاريخ: ${d}`,
  certPrint: "چيتق سيجيل",
  certView: "ليهت سيجيل ساي",
  certLocked: "سياڤکن سموا ٢٠ ميسي اونتوق ممبوک سيجيل چوتي سکوله.",
  dailyTitle: "ميسي هاري اين",
  dailyIntro: "تيݢ توݢسن کچيل اونتوق هاري اين. سياڤکن کتيݢ٢ڽ اونتوق بينتڠ بونوس.",
  dailyDoneLine: (done, total) => `${done}/${total} سياڤ هاري اين`,
  dailyBonusReady: "کتيݢ٢ ميسي سياڤ! تونتوت بينتڠ بونوس کامو.",
  dailyBonusClaim: "تونتوت بينتڠ بونوس",
  dailyBonusClaimed: (stars, coins) => `بونوس هاري اين دتونتوت: +${stars} بينتڠ دان +${coins} دينار. جمڤا لاݢي ايسوق!`,
  dailyStart: "مولا",
  dailyFinished: "سياڤ",
  laporanCuti: "ڤروݢرم چوتي سکوله",
  laporanCutiLine: (done, total) => `${done} درڤد ${total} ميسي سياڤ`,
  laporanCutiStreak: (n) => `رنتاين سماس: ${n} هاري`,
  laporanCutiCert: "سيجيل چوتي سکوله تله لايق — چيتق دري هلامن ڤروݢرم چوتي سکوله.",
  seniTitle: "ميورنا دان لوکيس اسلاميک",
  seniIntro: "ورنا ݢمبر مسجد، کعبة، تڠلوڠ دان چورق اسلاميک، اتاو لوکيس بيبس دڠن چڤ بينتڠ دان بولن. تياد مرکه، تياد تکنن — سرونوق سهاج.",
  seniTabMewarna: "ميورنا",
  seniTabLukis: "لوکيس بيبس",
  seniTabGaleri: "حاصل ساي",
  seniPickPage: "ڤيليه ݢمبر اونتوق ديورنا",
  seniPickColour: "ڤيليه ورنا، کمودين سنتوه بهاݢين ݢمبر",
  seniPattern: "چورق ايسين",
  seniPatternNone: "ورنا ڤنوه",
  seniPatternDots: "تيتيق",
  seniPatternStars: "بينتڠ",
  seniPatternGeo: "ݢيومتري",
  seniPatternSparkle: "کيلاو",
  seniMagic: "ورنا اجاءيب",
  seniMagicHint: "ساتو سنتوهن مڠيسي سلوروه ݢمبر دڠن ورنا يڠ سراسي. سلڤس ايت، توکر مان٢ بهاݢين يڠ کامو سوک.",
  seniPraise: "چنتيقڽ! حاصل کامو سوڠݢوه اينده. تياد ورنا يڠ ساله — سمواڽ ڤيليهن کامو.",
  seniColourPicked: (name) => `ورنا دڤيليه: ${name}`,
  seniToolPen: "ڤين",
  seniToolMarker: "ڤنندا",
  seniToolWater: "ورنا اءير",
  seniToolCrayon: "کرايون",
  seniToolAirbrush: "سمبور",
  seniToolBucket: "بلدي ايسي",
  seniToolEyedropper: "ڤنيتيس ورنا",
  seniToolPan: "ݢرق",
  seniOpacity: "کلݢاڤن",
  seniStabilizer: "ڤنستابيل ݢاريسن",
  seniSymmetry: "چرمين کيري کانن",
  seniLayers: "لاڤيسن",
  seniLayerLatar: "لاتر",
  seniLayerLukisan: "لوکيسن",
  seniLayerCap: "چڤ",
  seniZoomIn: "بسرکن",
  seniZoomOut: "کچيلکن",
  seniZoomReset: "ساءيز اصل",
  seniRedo: "بوات سمولا",
  seniShow: "ڤاڤر",
  seniHide: "سمبوڽي",
  seniUndo: "اوندور",
  seniReset: "مولا سمولا",
  seniResetConfirm: "تکن سکالي لاݢي اونتوق ڤادم سموا ورنا",
  seniSave: "سيمڤن دالم حاصل ساي",
  seniSaved: "دسيمڤن دالم حاصل ساي!",
  seniDownload: "موت تورون PNG",
  seniPrint: "چيتق",
  seniBrush: "ساءيز بروس",
  seniEraser: "ڤمادم",
  seniStamp: "چڤ",
  seniStampStar: "بينتڠ",
  seniStampMoon: "بولن سابيت",
  seniStampDome: "قبة",
  seniStampHeart: "هاتي",
  seniStampFlower: "بوڠا",
  seniBg: "لاتر",
  seniBgBlank: "کوسوڠ",
  seniBgLines: "ݢاريسن جاوي",
  seniBgDots: "تيتيق٢",
  seniClear: "ڤادم سموا",
  seniGalleryEmpty: "بلوم اد حاصل لاݢي. ورنا اتاو لوکيس ݢمبر ڤرتام کامو!",
  seniGalleryCount: (n) => `${n} حاصل ترسيمڤن`,
  seniDelete: "ڤادم",
  seniDeleteConfirm: "تکن سکالي لاݢي اونتوق ڤادم حاصل اين",
  seniEditAgain: "سمبوڠ ميورنا",
  seniGalleryFull: "حاصل ساي سوده ڤنوه. ڤادم ساتو حاصل لاما دهولو اونتوق مڽيمڤن يڠ بهارو.",
  seniKindMewarna: "ميورنا",
  seniKindLukis: "لوکيسن بيبس",
  seniEncourage: "چنتيق! ستياڤ ورنا يڠ کامو ڤيليه ممبوات ݢمبر اين ايستيميوا.",
  laporanSeni: "حاصل سني",
  laporanSeniLine: (n, m, l) => `${n} کاريا ترسيمڤن (${m} ميورنا، ${l} لوکيسن بيبس)`,
  chatTitle: "e-UPKK AI",
  chatSubtitle: "کاون بلاجر UPKK کامو — تاڽ اڤ سهاج، سانتاي سهاج.",
  chatPlaceholder: "توليس سوءالن کامو د سيني…",
  chatSend: "هنتر",
  chatTyping: "e-UPKK AI سداڠ منوليس",
  chatWelcome: "السلام عليکم! ساي e-UPKK AI. ساي بوله ترڠکن توڤيق UPKK، بري کوييز، سيمق حفظن دان ايجا ڤرکاتاان دالم جاوي. چوبا ساله ساتو چادڠن د باوه، اتاو توليس سوءالن کامو.",
  chatBlocked: "جوم ݢونا ڤرکاتاان يڠ بااءيق. چوبا توليس سمولا سوءالن کامو دڠن ڤرکاتاان يڠ سوڤن — ساي سديا ممبنتو بلاجر.",
  chatPracticeCorrect: "بتول! ڤنداي کامو. چوبا تاڽ توڤيق لا ءين ڤولا.",
  chatPracticeRetry: "بلوم تڤت — چوبا لاݢي، کامو بوله! باچ ڤنرڠنڽ دهولو.",
  chatOfflineChip: "مود لوار تاليان (بڠک تمڤتن)",
  chatOnlineChip: "اکاون دسمبوڠ — AI ڤنوه",
  chatStarters: "چادڠن سوءالن",
  laporanChat: "توڤيق سمبڠ e-UPKK AI ترکيني",
  laporanChatEmpty: "بلوم اد سمبڠ لاݢي. انق بوله برتاڽ توڤيق UPKK کڤد e-UPKK AI ڤد بيلا٢ ماس.",
  laporanChatNote: "سناراي تمڤتن ڤد ڤرنتي اين؛ اڤبيلا اکاون دسمبوڠ، توڤيق درڤد اکاون دتونجوقکن.",
  laporanBelumSiap: "لاتيهن بلوم سياڤ",
  laporanContact: "هوبوڠي كامي د WhatsApp",
  belumSiapIntro: "كرجا يڠ سدڠ دأوسهاكن — سمبوڠ بيلا٢ ماس، تيادا تكنن.",
  belumSiapEmpty: "سموا لاتيهن سوده سياڤ. تهنيه!",
  sambungBtn: "سمبوڠ",
  belumSiapMission: (w, d) => `ميسي ميڠݢو ${w} هاري ${d}`,
  belumSiapAyat: (a, total) => `اية ${a}/${total}`,
  belumSiapLastActive: (date) => `اكتيف تراخير: ${date}`,
  belumSiapSimulasi: (name) => `سيمولاسي ${name}`,
  belumSiapLukisan: "لوكيسن بيبس (دراف ترسيمڤن)",
  belumSiapMewarna: (name) => `موارنا: ${name}`,
  belumSiapPct: (pct) => `${pct}% سياڤ`,
  nameBlocked: "نام ايت مڠندوڠي ڤرکاتاان يڠ تيدق سسواي. جوم ݢونا نام يڠ بااءيق.",
  mascotAria: "مسکوت e-UPKK AI",
  mascotHide: "سمبوڽيکن مسکوت",
  mascotIdle: ["السلام عليکم! جوم بلاجر جاوي.", "سديکيت دمي سديکيت، لاما٢ جادي بوکيت.", "کامو بوله! تروسکن اوسها.", "باچ دڠن تنڠ، سبوت دڠن يقين."],
  mascotThinking: ["فيکير ڤرلاهن٢…", "ايڠت حروفڽ، کامو ڤرنه بلاجر ني.", "همم، يڠ مان ساتو يا؟"],
  mascotCelebrating: ["ماشاء الله، بتول!", "هيبت! کامو ڤنداي!", "الحمد لله، تڤت سکالي!", "تروسکن، بينتڠ مننتي!"],
  mascotEncouraging: ["تيدق مڠاڤ، چوبا لاݢي يا.", "همڤير! باچ ڤنرڠنڽ دهولو.", "کسيلاڤن ايت ݢورو يڠ بااءيق.", "ڤرلاهن٢، کامو بوله!"],
  ambientLabel: "بوڽي لاتر لمبوت",
  hapticsLabel: "ݢترن",
  navMini: "ڤرماءينن ميني",
  miniTitle: "ڤرماءينن ميني",
  miniIntro: "امڤت ڤرماءينن سانتاي اونتوق بلاجر جاوي، بهاس عرب دان کيرا. تيادا کاله — چوبا سمڤاي برجاي!",
  miniBack: "کمبالي",
  miniPlay: "ماءين",
  miniPlayAgain: "ماءين لاݢي",
  miniDoneTitle: "تهنيه! سياڤ!",
  miniEarned: (coins, stars) => `کامو داڤت ${stars} بينتڠ دان ${coins} دينر.`,
  miniBestStars: (n) => `بينتڠ ترباءيق: ${n}`,
  miniNotPlayed: "بلوم ماءين لاݢي",
  miniKeepGoing: "تروسکن، کامو بوله!",
  miniPadanName: "ڤادن ڤاسڠن",
  miniPadanDesc: "باليقکن کاد دان چاري ڤاسڠن ڤرکاتاان عرب دڠن معناڽ.",
  miniPadanHow: "تکن کاد اونتوق ممباليقکنڽ. چاري ڤاسڠن ڤرکاتاان عرب دان معناڽ دالم بهاس ملايو. تيادا حد باليقن — سانتاي سهاج!",
  miniPairs: (n) => `${n} ڤاسڠن`,
  miniMoves: (n) => `ݢرقن: ${n}`,
  miniMatched: (a, b) => `برڤادن: ${a}/${b}`,
  miniPadanBestMoves: (n) => `ݢرقن ترباءيق: ${n}`,
  miniSusunName: "سوسون ايات جاوي",
  miniSusunDesc: "سوسون ڤرکاتاان جاوي منجادي ايات يڠ بتول.",
  miniSusunHow: "تکن ڤرکاتاان اونتوق مڽوسون ايات. تکن ڤرکاتاان يڠ سوده دلتق اونتوق ممبواڠڽ. بيلا سياڤ، تکن سيمق.",
  miniSusunCheck: "سيمق",
  miniSusunCorrect: "بتول! اياتڽ سوده سياڤ.",
  miniSusunTryAgain: "همڤير! چوبا سوسون سمولا ڤرلاهن٢.",
  miniSusunNext: "ايات سترسڽ",
  miniSusunRound: (a, b) => `ايات ${a} درڤد ${b}`,
  miniSusunClear: "کوسوڠکن",
  miniSusunPlacedHint: "ايات کامو اکن مونچول د سيني",
  miniTekaName: "تيکا ڤرکاتاان",
  miniTekaDesc: "تيکا ڤرکاتاان جاوي درڤد ڤتونجوق.",
  miniTekaHow: "باچ ڤتونجوق، کمودين تکن حروف اونتوق منددهکن ڤرکاتاان. حروف ساله هاڽ برݢوياڠ ڤرلاهن — تيادا کاله. بوتڠ ڤتونجوق ڤرچوما!",
  miniTekaHint: "ڤتونجوق حروف",
  miniTekaClue: "ڤتونجوق",
  miniTekaWin: "بتول! ڤرکاتاانڽ سوده دتيکا.",
  miniTekaNext: "ڤرکاتاان سترسڽ",
  miniTekaRound: (a, b) => `ڤرکاتاان ${a} درڤد ${b}`,
  miniTekaWrongLetter: "حروف ايت تيادا دالم ڤرکاتاان اين. چوبا حروف لاءين!",
  miniKiraName: "کيرا چڤت",
  miniKiraDesc: "کيرا، رکعة دان سوءالن اسلام دالم 60 ساعت.",
  miniKiraHow: "جواب سبراڤ باڽق يڠ کامو بوله دالم 60 ساعت. تيادا کاله — مارکه ترباءيق کامو دسيمڤن!",
  miniKiraStart: "مولا کيرا",
  miniKiraTimeLeft: (n) => `ماس: ${n} ساعت`,
  miniKiraScore: (n) => `مارکه: ${n}`,
  miniKiraBest: (n) => `مارکه ترباءيق: ${n}`,
  miniKiraNewBest: "ريکود بهارو! مارکه ترباءيق کامو.",
  miniKiraCorrect: "بتول!",
  miniKiraWrong: (a) => `بلوم تڤت. جواڤنڽ اياله ${a}.`,
  miniKiraDone: "ماس تامت! کيرا سياڤ.",
  miniKiraAnswered: (a, b) => `بتول ${a} درڤد ${b} سوءالن`,
  laporanMini: "ڤرماءينن ميني",
  laporanMiniLine: (plays, done) => `دماءين ${plays} کالي · سياڤ ${done} کالي`,
  laporanMiniBest: (kiraBest, stars) => `مارکه ترباءيق کيرا چڤت: ${kiraBest} · جومله بينتڠ ڤرماءينن: ${stars}`,
  belumSiapMini: (name) => `ڤرماءينن ميني: ${name}`,
  navDunia: "دنيا جاوي 3D",
  navMp: "ماءين برسام",
  navRamadan: "رمضان",
  ramadanBannerTitle: "رمضان — دياري ڤواس & دعاء هارين",
  ramadanBannerDesc: "تندا ڤواس ستيڤ هاري، کومڤول بينتڠ، دان باچ دعاء هارين رمضان برسام مسکوت.",
  ramadanTitle: "رمضان — دياري ڤواس & دعاء هارين",
  ramadanIntro: "تندا ڤواس کامو ستيڤ هاري دڠن لمبوت، کومڤول بينتڠ ݢلاکن، دان باچ ساتو دعاء رمضان ستيڤ هاري.",
  ramadanDayLine: (day, total) => `رمضان هاري ک-${day} درڤد ${total}`,
  ramadanHijriDate: (day, month, year) => `${day} ${month} ${year}هـ`,
  ramadanImsak: "إمساك",
  ramadanSubuh: "صبح",
  ramadanBerbuka: "بربوک (مغرب)",
  ramadanCountdown: (h, m) => `بربوک دالم ${h} جم ${m} مينيت لاݢي`,
  ramadanCountdownMin: (m) => `بربوک دالم ${m} مينيت لاݢي`,
  ramadanAfterIftar: "سوده وقتو بربوک. سلامت بربوک ڤواس!",
  ramadanBeforeSahur: "ماسيه سمڤت برسحور — جاڠن لوڤا نية ڤواس.",
  ramadanTodayDoa: "دعاء هاري اين",
  ramadanHomeDoaLine: (title) => `دعاء هاري اين: ${title}. جوم باچ سام-سام!`,
  ramadanDiaryTitle: "دياري ڤواس ساي",
  ramadanQuickTitle: "ڤواس هاري اين ماچم مان؟",
  ramadanMarkPenuh: "ڤواس ڤنوه",
  ramadanMarkSeparuh: "سڤاروه هاري",
  ramadanMarkTidak: "تيدق ڤواس",
  ramadanMarkClear: "بواڠ تندا",
  ramadanStars: (n) => `⭐ ${n} بينتڠ ڤواس`,
  ramadanStreak: (n) => `رنتيتن ${n} هاري برڤواس`,
  ramadanCountsLine: (penuh, separuh) => `ڤواس ڤنوه ${penuh} هاري · سڤاروه هاري ${separuh} هاري`,
  ramadanCalendarTitle: "کاليندر 30 هاري رمضان",
  ramadanDayLabel: (n) => `هاري ${n}`,
  ramadanFutureDay: "هاري اين بلوم تيبا — کيت تندا اڤابيلا هاريڽ سمڤاي.",
  ramadanEditDay: (n) => `تندا ڤواس هاري ک-${n}`,
  ramadanDoaTitle: "دعاء هارين رمضان",
  ramadanDoaDay: (n) => `هاري ک-${n}`,
  ramadanDoaTodayBadge: "هاري اين",
  ramadanDoaRead: "ساي سوده باچ دعاء اين",
  ramadanDoaDone: "سوده دباچ ✓",
  ramadanDoaArchive: "سموا 30 دعاء رمضان",
  ramadanDoaMeaning: "مقصودڽ",
  ramadanDoaSource: "سومبر",
  ramadanDoaProgress: (n, total) => `دعاء دباچ: ${n} درڤد ${total}`,
  ramadanCertTitle: "سيجيل رمضان",
  ramadanCertButton: "ليهت سيجيل رمضان",
  ramadanCertIntro: "سيجيل اين ديانوݢرهکن کڤد",
  ramadanCertLine: (penuh, separuh) => `کران برجاي برڤواس ڤنوه ${penuh} هاري دان سڤاروه هاري ${separuh} هاري سڤنجڠ رمضان.`,
  ramadanCertDoa: (n) => `دعاء رمضان دباچ: ${n} درڤد 30`,
  ramadanPrint: "چيتق / سيمڤن سيجيل",
  ramadanClose: "توتوڤ",
  ramadanPersediaanTitle: "ڤرسديان رمضان",
  ramadanPersediaanDesc: "رمضان بلوم تيبا. جوم برلاتيه ڤواس سنة اثنين دان خميس، دان باچ دعاء هارين سباݢاي ڤرسديان.",
  ramadanDaysToGo: (n) => `رمضان برمولا دالم ${n} هاري لاݢي (اڠݢرن — ايکوت ڤڠومومن JAKIM)`,
  ramadanSunatTitle: "لاتيهن ڤواس سنة اثنين & خميس",
  ramadanSunatDesc: "تندا هاري اثنين اتاو خميس يڠ کامو برڤواس سنة سباݢاي لاتيهن سبلوم رمضان.",
  ramadanSunatMark: "ساي ڤواس سنة هاري اين",
  ramadanSunatDone: "ڤواس سنة دتندا ✓",
  ramadanOpenDiary: "بوک دياري رمضان",
  ramadanDisabled: "مودول رمضان دماتيکن اوليه ايبو باڤ. ايبو باڤ بوله هيدوڤکن سمولا دالم لاڤورن ايبو باڤ.",
  ramadanParentTitle: "رمضان — دياري ڤواس انق",
  ramadanEnableLabel: "هيدوڤکن مودول رمضان",
  ramadanOffsetLabel: "لاراسن 1 رمضان (ڤڠومومن JAKIM)",
  ramadanOffsetHelp: "کاليندر دالم ڤرماءينن مڠݢوناکن کيراان هجري تابولر. اڤابيلا JAKIM مڠومومکن تاريخ رسمي 1 رمضان، لاراسکن دسيني جک بربيذا ساتو هاري.",
  ramadanOffsetMinus: "سهاري اول (−1)",
  ramadanOffsetZero: "ايکوت کيراان (0)",
  ramadanOffsetPlus: "سهاري ليوات (+1)",
  ramadanFirstDay: (dateStr) => `1 رمضان: ${dateStr}`,
  ramadanCertNameLabel: "نام ڤد سيجيل رمضان",
  ramadanWeekTitle: "ريڠکسن ڤواس 7 هاري تراخير",
  ramadanWeekLine: (penuh, separuh, tidak) => `ڤنوه ${penuh} · سڤاروه ${separuh} · تيدق ڤواس ${tidak}`,
  ramadanParentNote: "دياري ڤواس برصفة ݢلاکن لمبوت — تياد هوکومن اتاو راس برساله. وقتو إمساك (صبح − 10 مينيت) دان بربوک (مغرب) دکيرا درڤد انجين وقتو صلاة يڠ سام، مڠيکوت بندر يڠ دڤيليه داتس.",
  mpBannerTitle: "ماءين برسام — بهارو!",
  mpBannerDesc: "بوات بيليق کاون، برلومبا جواب سوءالن UPKK دان حروف جاوي، دان ليهت ڤاڤن ڤندهولو ميڠݢوان.",
  duniaTitle: "دنيا جاوي",
  duniaIntro: "تروکا کمڤوڠ ڤلازا مسجد، کومڤول 37 حروف جاوي، جواب سوءالن د 9 ستيسين سوبجيک دان ڤنجت لالوان اوبي!",
  duniaPlay: "ماسوک دنيا جاوي",
  duniaLoading: "سداڠ ممبينا دنيا جاوي…",
  duniaLoadError: "ڤاڤرن 3D تيدق داڤت دمولاکن ڤد ڤرانتي اين. کامو ماسيه بوله برماءين ملالوءي سناراي ستيسين دباوه.",
  duniaFallbackNote: "ڤيليه ستيسين اونتوق منجواب سوءالن دان مڠومڤول دينار:",
  duniaBannerTitle: "دنيا جاوي 3D — بهارو!",
  duniaBannerDesc: "برجالن دالم کمڤوڠ 3D، کومڤول 37 حروف جاوي، جواب سوءالن UPKK دان ڤنجت اوبي.",
  duniaLettersHud: (n, total) => `حروف ${n}/${total}`,
  duniaQuestHud: (a, b) => `ميسي: ${a}/${b}`,
  duniaQuestDoneHud: "سموا ميسي سلساي!",
  duniaQuestReward: (n) => `ݢنجرن: ${n} دينار`,
  duniaQuestFrom: (name) => `ميسي درڤد ${name}`,
  duniaAllQuestsDone: "تهنيه! سموا ميسي دنيا جاوي سلساي. تروسکن مڠومڤول حروف دان برماءين اوبي!",
  duniaInteractStation: (name) => `ستيسين ${name} — تکن اونتوق سوءالن`,
  duniaInteractNpc: (name) => `برچاکڤ دڠن ${name}`,
  duniaTalk: "برچاکڤ",
  duniaJump: "لومڤت",
  duniaMoveHint: "ݢرق: جويستيک / WASD · لومڤت: بوتڠ / Space · لاري: تولق جويستيک جاوه / Shift",
  duniaCamHint: "سيريت سکرين اونتوق ڤوسيڠ کاميرا",
  duniaAlbum: "البوم حروف",
  duniaAlbumTitle: "البوم حروف جاوي",
  duniaAlbumTraced: "سوده دتيرو ✓",
  duniaAlbumLocked: "بلوم دکومڤول",
  duniaShop: "کداي",
  duniaShopTitle: "کداي دنيا — ݢاي اۏاتار",
  duniaBuy: "بلي دان ڤاکاي",
  duniaEquip: "ڤاکاي",
  duniaEquipped: "سداڠ دڤاکاي",
  duniaNotEnough: "دينار تيدق چوکوڤ. جواب سوءالن دستيسين اونتوق داڤت دينار!",
  duniaPrice: (n) => `${n} دينار`,
  duniaFree: "ڤرچوما",
  duniaQuizQ: (a, b) => `سوءالن ${a}/${b}`,
  duniaQuizCorrect: "بتول! ڤنداي!",
  duniaQuizWrong: "تيدق مڠاڤ، چوبا ايڠت جوابن اين يا.",
  duniaQuizNext: "سوءالن سترسڽ",
  duniaQuizFinish: "سياڤ!",
  duniaQuizResult: (correct, total, coins) => `کامو جواب ${correct}/${total} بتول. داڤت ${coins} دينار!`,
  duniaQuizClose: "توتوڤ",
  duniaNpcClose: "توتوڤ",
  duniaCheckpoint: "چيکڤوءينت! کالاو جاتوه، کامو لاهير سمولا دسيني.",
  duniaObbyDone: "هيبت! کامو سمڤاي کڤونچق اوبي!",
  duniaLetterGot: (name, coins) => `حروف ${name} دکومڤول! +${coins} دينار`,
  duniaCoinGot: "+2 دينار",
  duniaExit: "کلوار",
  duniaStationRounds: (n) => `${n} ڤوسيڠن سلساي`,
  duniaStationBest: (n) => `ترباءيق: ${n}/5`,
  duniaQuestComplete: (title, coins) => `ميسي سلساي: ${title}! +${coins} دينار`,
  duniaLetterCard: (name) => `حروف ${name}`,
  duniaLetterExample: (word) => `چونتوه: ${word}`,
  duniaLetterListen: "دڠر سبوتن",
  duniaGateTitle: "ڤينتو چيکڤوءينت",
  duniaGateDesc: "جواب 1 سوءالن ڤنتس اونتوق ممبوک لالوان سترسڽ!",
  duniaGateWrong: "همڤير بتول! چوبا سکالي لاݢي يا.",
  duniaGateShow: "تونجوق جوابن دان تروسکن",
  duniaGateOpen: "ڤينتو تربوک! چيکڤوءينت دسيمڤن.",
  duniaGoalTitle: "ميسي هاري اين",
  duniaGoalDesc: (letters, questions) => `کومڤول ${letters} حروف + جواب ${questions} سوءالن`,
  duniaGoalDone: "ميسي هاري اين سلساي! هيبت!",
  duniaBreakTitle: "ريهت دولو",
  duniaBreakDesc: "کامو سوده برماءين 20 مينيت. ريهت دولو، مينوم اءير دان رݢڠکن بادن يا.",
  duniaBreakRest: "ريهت سکجڤ",
  duniaBreakMore: "سمبوڠ 5 مينيت لاݢي",
  duniaParentSettings: "تتاڤن ايبو باڤ",
  duniaLimitLabel: "حد ماس دنيا جاوي سهاري",
  duniaLimitNone: "تيادا حد",
  duniaLimitMin: (n) => `${n} مينيت`,
  duniaLimitReached: "ماس دنيا جاوي هاري اين سوده چوکوڤ. جوم بوات نوتا ڤنتس اتاو لاتيه توبي ڤولا!",
  duniaLimitGoLatih: "ڤرݢي لاتيه توبي",
  duniaMusicLabel: "موزيک لاتر لمبوت (اينسترومينتل)",
  duniaMusicOn: "هيدوڤ",
  duniaMusicOff: "ماتي",
  duniaVerseTitle: "اية هاري اين",
  duniaVerseFrom: (surah) => `سورة ${surah}`,
  duniaSlotKepala: "کوڤيه دان تودوڠ",
  duniaSlotBaju: "باجو ملايو دان کوروڠ",
  duniaSlotAksesori: "اکسيسوري",
  duniaBought: (name) => `${name} دبلي دان دڤاکاي!`,
  solatAsk: (waktu) => `سوده صلاة ${waktu} ک بلوم؟`,
  solatAskTime: (time) => `وقتو ${time}`,
  solatDah: "سوده ✓",
  solatBelum: "بلوم",
  solatNanti: "ننتي",
  solatPraise: (waktu) => `الحمد لله! هيبت، کامو سوده صلاة ${waktu}.`,
  solatStar: (n) => `⭐ بينتڠ صلاة: ${n}`,
  solatNext: (waktu, time) => `صلاة سترسڽ: ${waktu} · ${time}`,
  solatTodayTitle: "صلاة هاري اين",
  solatWeekTitle: "ريکود صلاة 7 هاري",
  solatReminderLabel: "ڤريڠتن صلاة اوليه AI",
  solatCityLabel: "بندر (وقتو صلاة)",
  solatParentNote: "ريکود اين اونتوق ايبو باڤ ممنتاو عملن صلاة انق. تيادا هوکومن — هاڽ ݢلاقن لمبوت.",
  solatTimesTitle: "وقتو صلاة هاري اين",
  bismillahMeaning: "دڠن نام الله يڠ مها ڤموره لاݢي مها مڠاسيهاني.",
  bismillahContinue: "مولا برماءين",
  bismillahTapHint: "سنتوه د مانا-مانا اونتوق تروسکن",
  zikirSettingLabel: "سوارا ذکر (بسم الله دان ذکر ماسا داڤت ڤوءين)",
  zikirVoiceLabel: "سوارا ذکر",
  zikirVoiceBoy: "کانق-کانق للاکي",
  zikirVoiceGirl: "کانق-کانق ڤرمڤوان",
  zikirVoiceAdult: "ديواسا",
};

export const STR: Record<Lang, Dict> = { ms, en, jw };
