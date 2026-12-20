// Ujian logik Permainan Mini v1.4.0 — enjin tulen dalam src/mini-data.ts:
// Padan Pasangan (dek + menang + bintang), Susun Ayat (jubin + semakan),
// Teka Perkataan (keadaan tekaan + petunjuk), Kira Cepat (penjanaan
// soalan + markah), ganjaran dan entri Belum Siap.
// Jalankan: node tests/v140-logic.mjs
import {
  GUESS_WORDS,
  ISLAM_COUNTS,
  JAWI_ALPHABET,
  MATCH_PAIRS,
  RAKAAT,
  RAKAAT_TOTAL,
  SENTENCES,
  checkSentence,
  freshMiniProgress,
  genQuestion,
  guessState,
  hintLetter,
  isMatchWin,
  kiraStars,
  makeRng,
  matchStars,
  miniBelumSiap,
  pickPairs,
  rewardFor,
  sentenceCorrectPositions,
  sentenceTiles,
  shuffleDeck,
  susunStars,
  tekaStars,
  wordLetters,
} from "../src/mini-data.ts";

let pass = 0, fail = 0;
const check = (name, cond) => { console.log(`${cond ? "PASS" : "FAIL"} ${name}`); cond ? pass++ : fail++; };

// ── Padan Pasangan: data & dek ──────────────────────────────────────────────
check("padan: 30 pasangan dalam kolam", MATCH_PAIRS.length === 30);
check("padan: id pasangan unik", new Set(MATCH_PAIRS.map((p) => p.id)).size === 30);
check("padan: semua pasangan ada Arab/BM/EN", MATCH_PAIRS.every((p) => p.arabic && p.ms && p.en && p.cat));
check("padan: kategori keluarga/sekolah/badan/nombor/warna/alam", ["keluarga", "sekolah", "badan", "nombor", "warna", "alam"].every((c) => MATCH_PAIRS.some((p) => p.cat === c)));

for (const n of [6, 8, 12]) {
  const pairs = pickPairs(n, makeRng(42 + n));
  check(`padan: pickPairs(${n}) beri ${n} pasangan unik`, pairs.length === n && new Set(pairs.map((p) => p.id)).size === n);
  const deck = shuffleDeck(pairs, makeRng(7));
  check(`padan: dek ${n} pasangan = ${2 * n} kad`, deck.length === 2 * n);
  const byPair = {};
  for (const c of deck) (byPair[c.pairId] ??= []).push(c.kind);
  check(`padan: setiap pasangan ada 1 kad Arab + 1 kad makna (${n})`, Object.values(byPair).every((k) => k.length === 2 && k.includes("ar") && k.includes("ms")));
  check(`padan: kunci kad unik (${n})`, new Set(deck.map((c) => c.key)).size === deck.length);
}
{
  const a = shuffleDeck(pickPairs(8, makeRng(1)), makeRng(2)).map((c) => c.key).join(",");
  const b = shuffleDeck(pickPairs(8, makeRng(1)), makeRng(2)).map((c) => c.key).join(",");
  check("padan: dek deterministik dengan rng berbenih sama", a === b);
}

// ── Padan: menang & bintang ─────────────────────────────────────────────────
check("padan: menang apabila semua pasangan berpadan", isMatchWin(6, 6) && isMatchWin(12, 12));
check("padan: belum menang jika ada pasangan tinggal", !isMatchWin(5, 6) && !isMatchWin(0, 8));
check("padan: gerakan sempurna (6 gerakan/6 pasangan) = 3 bintang", matchStars(6, 6) === 3);
check("padan: gerakan sederhana = 2 bintang", matchStars(12, 6) === 2);
check("padan: gerakan banyak tetap 1 bintang (santai)", matchStars(40, 6) === 1 && matchStars(999, 12) === 1);
check("padan: bintang tidak pernah 0", [6, 8, 12].every((p) => matchStars(1000, p) >= 1));

// ── Susun Ayat: data, jubin, semakan ────────────────────────────────────────
check("susun: 12 ayat", SENTENCES.length === 12);
check("susun: setiap ayat ≥3 perkataan unik + makna BM/EN", SENTENCES.every((s) => s.words.length >= 3 && new Set(s.words).size === s.words.length && s.ms && s.en));
check("susun: topik UPKK diliputi", ["Akidah", "Ibadah", "Sirah", "Akhlak"].every((t) => SENTENCES.some((s) => s.topic === t)));
let tilesOk = true;
for (const s of SENTENCES) {
  for (const seed of [1, 5, 99]) {
    const tiles = sentenceTiles(s, makeRng(seed));
    const sameMultiset = [...tiles.map((t) => t.word)].sort().join("|") === [...s.words].sort().join("|");
    const notSolved = !tiles.every((t, i) => t.word === s.words[i]);
    if (!sameMultiset || !notSolved) tilesOk = false;
  }
}
check("susun: jubin semua ayat lengkap & tidak bermula dalam susunan betul", tilesOk);
{
  const s = SENTENCES[1]; // ساي سولت ليم وقتو
  check("susun: susunan betul diterima", checkSentence([...s.words], s));
  check("susun: susunan terbalik ditolak", !checkSentence([...s.words].reverse(), s));
  check("susun: susunan separa ditolak", !checkSentence(s.words.slice(0, 2), s));
  const swapped = [...s.words]; [swapped[0], swapped[1]] = [swapped[1], swapped[0]];
  check("susun: dua perkataan tertukar ditolak", !checkSentence(swapped, s));
  check("susun: kedudukan betul dikira", sentenceCorrectPositions(swapped, s) === s.words.length - 2);
}
check("susun: bintang ikut semakan salah (0→3, 3→2, 9→1)", susunStars(0) === 3 && susunStars(3) === 2 && susunStars(9) === 1);

// ── Teka Perkataan: data, keadaan, petunjuk ─────────────────────────────────
check("teka: sekurang-kurangnya 40 perkataan", GUESS_WORDS.length >= 40);
check("teka: id perkataan unik", new Set(GUESS_WORDS.map((w) => w.id)).size === GUESS_WORDS.length);
check("teka: abjad Jawi 37 huruf unik", JAWI_ALPHABET.length === 37 && new Set(JAWI_ALPHABET).size === 37);
check("teka: semua huruf perkataan ada dalam abjad", GUESS_WORDS.every((w) => wordLetters(w).every((l) => JAWI_ALPHABET.includes(l))));
check("teka: kategori Akidah/Ibadah/Sirah diliputi", ["Akidah", "Ibadah", "Sirah"].every((c) => GUESS_WORDS.some((w) => w.cat === c)));
check("teka: semua perkataan ada petunjuk BM + EN", GUESS_WORDS.every((w) => w.clueMs && w.clueEn));
{
  const w = GUESS_WORDS.find((x) => x.id === "solat"); // سولت
  const s0 = guessState(w, [], []);
  check("teka: mula — tiada huruf terdedah, belum menang", s0.revealedCount === 0 && !s0.won && s0.wrong.length === 0);
  const s1 = guessState(w, ["س"], []);
  check("teka: huruf betul mendedahkan kedudukannya", s1.display[0] === "س" && s1.revealedCount === 1 && !s1.won);
  const s2 = guessState(w, ["ب"], []);
  check("teka: huruf salah direkod, tiada dedahan", s2.wrong.includes("ب") && s2.revealedCount === 0);
  const all = [...new Set(wordLetters(w))];
  const s3 = guessState(w, all, []);
  check("teka: semua huruf diteka = menang", s3.won && s3.revealedCount === wordLetters(w).length);
  const h1 = hintLetter(w, [], []);
  check("teka: petunjuk beri huruf pertama yang tersembunyi", h1 === "س");
  const s4 = guessState(w, [], [h1]);
  check("teka: huruf petunjuk terdedah tanpa dikira salah", s4.display[0] === "س" && s4.wrong.length === 0);
  check("teka: petunjuk selepas semua terdedah = null", hintLetter(w, all, []) === null);
  const w2 = GUESS_WORDS.find((x) => x.id === "bilal"); // بلال — ل berulang
  const s5 = guessState(w2, ["ل"], []);
  check("teka: satu tekaan mendedahkan semua kedudukan huruf sama", s5.revealedCount === 2);
}
check("teka: bintang ikut salah+petunjuk (0→3, 5→2, 20→1)", tekaStars(0, 0) === 3 && tekaStars(3, 2) === 2 && tekaStars(15, 5) === 1);

// ── Kira Cepat: penjanaan soalan & markah ───────────────────────────────────
check("kira: jumlah rakaat sehari = 17", RAKAAT_TOTAL === 17 && RAKAAT.map((r) => r.rakaat).join("+") === "2+4+4+3+4");
check("kira: kiraan Islam asas betul", ISLAM_COUNTS.some((c) => c.answer === 5) && ISLAM_COUNTS.some((c) => c.answer === 6) && ISLAM_COUNTS.some((c) => c.answer === 12) && ISLAM_COUNTS.some((c) => c.answer === 30) && ISLAM_COUNTS.some((c) => c.answer === 114));
let kiraShapeOk = true, mathOk = true, sawTotal17 = false;
for (let seed = 1; seed <= 300; seed++) {
  const q = genQuestion(makeRng(seed));
  if (!(q.choices.length === 4 && new Set(q.choices).size === 4 && q.choices.includes(q.answer) && q.answer >= 0 && q.qMs && q.qEn && q.explainMs)) kiraShapeOk = false;
  if (q.kind === "rakaat" && q.answer === 17) sawTotal17 = true;
  if (q.kind === "math") {
    const m = /^(\d+) ([+−×]) (\d+) = \?$/.exec(q.qMs);
    if (!m) { mathOk = false; continue; }
    const a = Number(m[1]), b = Number(m[3]);
    const expect = m[2] === "+" ? a + b : m[2] === "−" ? a - b : a * b;
    if (expect !== q.answer) mathOk = false;
  }
}
check("kira: 300 soalan — 4 pilihan unik, jawapan termasuk, tiada negatif", kiraShapeOk);
check("kira: jawapan matematik tepat (+/−/×)", mathOk);
check("kira: soalan jumlah rakaat 17 muncul", sawTotal17);
for (const kind of ["math", "rakaat", "islam"]) {
  const q = genQuestion(makeRng(11), kind);
  check(`kira: genQuestion jenis ${kind} kekal jenisnya`, q.kind === kind && q.choices.includes(q.answer));
}
check("kira: bintang ikut markah (14→3, 9→2, 0→1)", kiraStars(14) === 3 && kiraStars(9) === 2 && kiraStars(0) === 1);

// ── Ganjaran & Belum Siap ───────────────────────────────────────────────────
check("ganjaran: 5 unit + 3 bintang = 55 dinar", rewardFor(5, 3).coins === 55);
check("ganjaran: 0 unit + 1 bintang = 10 dinar", rewardFor(0, 1).coins === 10);
check("ganjaran: bintang dihadkan 1–3", rewardFor(3, 9).stars === 3 && rewardFor(3, 0).stars === 1);
{
  check("belum siap: kemajuan baharu tiada entri", miniBelumSiap(freshMiniProgress()).length === 0);
  const p = freshMiniProgress();
  p.susun = { sentenceIds: ["s1", "s2", "s3", "s4", "s5"], idx: 2, placedWords: ["ساي"], wrongChecks: 1, date: "2026-12-21" };
  const items = miniBelumSiap(p);
  check("belum siap: susun separuh jalan beri 1 entri", items.length === 1 && items[0].game === "susun");
  check("belum siap: peratus susun dalam 5–95", items[0].pct >= 5 && items[0].pct <= 95);
  p.teka = { wordIds: ["solat", "doa"], idx: 0, guessed: ["س"], hinted: [], wrongTotal: 0, hintsTotal: 0, date: "2026-12-21" };
  check("belum siap: teka separuh jalan turut disenaraikan", miniBelumSiap(p).length === 2);
  p.susun.idx = 5; p.teka.idx = 2;
  check("belum siap: pusingan siap keluar senarai", miniBelumSiap(p).length === 0);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
