// Ujian Dunia Jawi + Waktu Solat v1.6.0: fizik pemain (gerak, lompat,
// platform bergerak, checkpoint, gate), quest/syiling/kutipan, kedai,
// normalisasi progres, misi harian/had masa, ayat hari ini, dan kiraan
// waktu solat berbanding jadual JAKIM Kuala Terengganu 21 Dis 2026
// (Subuh 05:57, Zohor 13:07, Asar 16:29, Maghrib 19:01, Isyak 20:16).
// Jalankan: bun tests/v160-dunia.mjs
import {
  DAILY_GOAL,
  DUNIA_SHOP,
  LETTERS,
  LETTER_EXAMPLES,
  NPCS,
  OBBY,
  OBBY_CHECKPOINTS,
  QUESTS,
  STATIONS,
  WORLD_COINS,
  activeQuest,
  buildStationRound,
  buyItem,
  dailyLimitReached,
  gateBlocker,
  goalProgress,
  groundAt,
  itemOwned,
  letterReward,
  lookColors,
  nearPickup,
  normalizeDunia,
  platformPos,
  questComplete,
  questProgress,
  roundCoins,
  shopItem,
  spawnPlayer,
  stepPlayer,
  verseOfDay,
  freshDunia,
} from "../src/dunia-data.ts";
import { HURUF } from "../src/game-data.ts";
import {
  answerPrayer,
  cityById,
  dateKey,
  duePrayer,
  formatTimeShort,
  freshSolat,
  last7Days,
  nextPrayer,
  normalizeSolat,
  prayerTimesFor,
  solatChatAnswer,
} from "../src/solat-data.ts";

let pass = 0, fail = 0;
const check = (name, cond) => { console.log(`${cond ? "PASS" : "FAIL"} ${name}`); cond ? pass++ : fail++; };
const near = (a, b, tol) => Math.abs(a - b) <= tol;

// ── Dunia: struktur ─────────────────────────────────────────────────────────
check("dunia: 9 stesen subjek", STATIONS.length === 9);
check("dunia: 37 huruf = HURUF", LETTERS.length === 37 && HURUF.length === 37);
check("dunia: contoh perkataan 37 lengkap", LETTER_EXAMPLES.length === 37 && LETTER_EXAMPLES.every((e) => e.word && e.jawi));
check("dunia: id huruf huruf-0..36 unik", new Set(LETTERS.map((l) => l.id)).size === 37);
check("dunia: 6 NPC kampung", NPCS.length === 6);
check("dunia: rantai quest ada Adab + Sirah", QUESTS.some((q) => q.subject === "adab") && QUESTS.some((q) => q.subject === "sirah"));
check("dunia: obby ada 2 checkpoint + penamat", OBBY.filter((p) => p.checkpoint !== undefined).length === 2 && OBBY.some((p) => p.finish));
check("dunia: 4 titik checkpoint (mula,2,penamat)", OBBY_CHECKPOINTS.length === 4);
check("dunia: platform bergerak wujud", OBBY.some((p) => p.move));
check("dunia: syiling dunia >= 20", WORLD_COINS.length >= 20);
check("dunia: semua stesen dalam sempadan dunia", STATIONS.every((s) => Math.abs(s.x) <= 29 && Math.abs(s.z) <= 29));

// ── Fizik ───────────────────────────────────────────────────────────────────
const dt = 1 / 60;
let p = spawnPlayer(0);
check("fizik: spawn di plaza (0,14)", p.x === 0 && p.z === 14 && p.grounded);
for (let i = 0; i < 60; i++) p = stepPlayer(p, { mx: 0, mz: -1, jump: false, run: false }, dt, i * dt);
check("fizik: bergerak ke utara ~5.4 unit/s", near(p.z, 14 - 5.4, 0.6) && p.grounded);
p = spawnPlayer(0);
p = stepPlayer(p, { mx: 0, mz: 0, jump: true, run: false }, dt, 0);
check("fizik: lompat memberi halaju menegak", p.vy > 5 && !p.grounded);
let maxY = 0;
for (let i = 0; i < 120; i++) { p = stepPlayer(p, { mx: 0, mz: 0, jump: false, run: false }, dt, i * dt); maxY = Math.max(maxY, p.y); }
check("fizik: lompat naik ~1.6m dan mendarat semula", maxY > 1.2 && maxY < 2.2 && p.grounded && p.y === 0);
// Jatuh dari obby → lahir semula di checkpoint
p = { ...spawnPlayer(0), x: 20, z: 0, y: -4, vy: -5, grounded: false, checkpoint: 1 };
p = stepPlayer(p, { mx: 0, mz: 0, jump: false, run: false }, dt, 0);
check("fizik: jatuh -> respawn checkpoint 1", p.x === OBBY_CHECKPOINTS[1].x && p.z === OBBY_CHECKPOINTS[1].z && p.grounded);
// Mendarat platform obby pertama
const p0 = OBBY[0];
p = { ...spawnPlayer(0), x: p0.x, z: p0.z, y: p0.y + 0.4, vy: -2, grounded: false };
for (let i = 0; i < 30; i++) p = stepPlayer(p, { mx: 0, mz: 0, jump: false, run: false }, dt, i * dt);
check("fizik: mendarat di platform obby 0", p.grounded && p.groundPlat === 0 && near(p.y, p0.y, 0.05));
// Platform bergerak membawa pemain
const mv = OBBY.findIndex((x) => x.move);
const mvPlat = OBBY[mv];
const posA = platformPos(mvPlat, 0);
const posB = platformPos(mvPlat, 2);
check("fizik: platform bergerak berubah kedudukan", Math.abs(posA.x - posB.x) + Math.abs(posA.z - posB.z) > 0.5);
p = { ...spawnPlayer(0), x: posA.x, z: posA.z, y: mvPlat.y, vy: 0, grounded: true, groundPlat: mv };
for (let i = 0; i < 120; i++) p = stepPlayer(p, { mx: 0, mz: 0, jump: false, run: false }, dt, i * dt);
check("fizik: pemain dibawa platform bergerak", p.grounded && p.groundPlat === mv && Math.abs(p.x - platformPos(mvPlat, 2).x) < 1.2);
// Gate checkpoint menghalang
const cp1 = OBBY.find((x) => x.checkpoint === 1);
const gate = gateBlocker(1);
check("gate: blocker wujud untuk checkpoint 1", !!gate && gate.z > cp1.z);
p = { ...spawnPlayer(0), x: cp1.x, z: cp1.z, y: cp1.y, vy: 0, grounded: true, groundPlat: OBBY.indexOf(cp1) };
for (let i = 0; i < 180; i++) p = stepPlayer(p, { mx: 0, mz: 1, jump: false, run: false }, dt, i * dt, [gate]);
check("gate: pemain tidak melepasi gate berkunci", p.z < gate.z);
p = { ...spawnPlayer(0), x: cp1.x, z: cp1.z, y: cp1.y, vy: 0, grounded: true, groundPlat: OBBY.indexOf(cp1) };
for (let i = 0; i < 60; i++) p = stepPlayer(p, { mx: 0, mz: 1, jump: false, run: false }, dt, i * dt, []);
check("gate: tanpa blocker pemain mara", p.z > cp1.z + 1);
// groundAt
check("fizik: groundAt tanah 0", groundAt(0, 0, 5).y === 0);
check("fizik: semua stesen di darat (bukan air)", STATIONS.every((s) => groundAt(s.x, s.z, 0).y === 0));
check("fizik: bawah platform obby ialah air", groundAt(OBBY[2].x + 2.6, OBBY[2].z, 0).y === -4);
check("fizik: titik mula obby di darat (boleh langkah naik)", groundAt(OBBY_CHECKPOINTS[0].x, OBBY_CHECKPOINTS[0].z, 0).y === 0);
let maxGap = 0;
for (let i = 1; i < OBBY.length; i++) {
  const a = OBBY[i - 1], b = OBBY[i];
  const gap = Math.hypot(b.x - a.x, b.z - a.z) - (a.w + b.w) / 2;
  maxGap = Math.max(maxGap, gap);
}
check(`obby: jurang maksimum ${maxGap.toFixed(2)} boleh dilompat (<=2.2)`, maxGap <= 2.2);
check("fizik: nearPickup dalam radius", nearPickup({ ...spawnPlayer(0), x: LETTERS[0].x, z: LETTERS[0].z, y: 0 }, LETTERS[0]));

// ── Quest, syiling, kedai ───────────────────────────────────────────────────
check("syiling: pusingan 5 betul = 35 Dinar", roundCoins(5) === 35);
check("syiling: pusingan 3 betul = 15 Dinar", roundCoins(3) === 15);
check("huruf: ganjaran asas 2, ditiru 3", letterReward(0) === 2 && letterReward(1) === 3);
let d = freshDunia();
check("quest: quest aktif pertama q-huruf5", activeQuest(d)?.id === "q-huruf5");
check("quest: kemajuan huruf 0", questProgress(d, QUESTS[0]) === 0);
d = { ...d, letters: LETTERS.slice(0, 5).map((l) => l.id) };
check("quest: 5 huruf -> q-huruf5 lengkap", questComplete(d, QUESTS[0]) && questProgress(d, QUESTS[0]) === 5);
d = { ...d, questIndex: 1, stations: { adab: { rounds: 1, best: 4 } } };
check("quest: stesen Adab 1 pusingan -> lengkap", questComplete(d, QUESTS[1]));
d = { ...d, obbyDone: true };
check("quest: obby siap -> quest obby lengkap", questComplete(d, QUESTS.find((q) => q.kind === "obby")));
check("kedai: item Islamik wujud (tudung, tasbih, sejadah)", !!shopItem("tudung-biru") && !!shopItem("aksesori-tasbih") && !!shopItem("aksesori-sejadah"));
check("kedai: semua item ada harga >= 0", DUNIA_SHOP.every((i) => i.price >= 0));
const buy = buyItem(freshDunia(), 100, "kopiah-emas");
check("kedai: beli kopiah emas 50 -> baki 50 + dipakai", buy.ok && buy.coins === 50 && buy.dunia.look.kopiah === "kopiah-emas" && buy.dunia.owned.includes("kopiah-emas"));
const poor = buyItem(freshDunia(), 10, "kopiah-emas");
check("kedai: Dinar tidak cukup -> gagal", !poor.ok && poor.reason === "coins");
check("kedai: item percuma dimiliki", itemOwned(freshDunia(), shopItem("kopiah-putih")));
check("kedai: warna look lalai hijau/putih", lookColors(freshDunia()).baju === "#2f9e44" && lookColors(freshDunia()).kopiah === "#ffffff");

// ── Pusingan stesen ─────────────────────────────────────────────────────────
for (const s of STATIONS) {
  const round = buildStationRound(s.subject, 42);
  check(`stesen ${s.subject}: 5 soalan sah (bukan order)`, round.length === 5 && round.every((q) => q.kind !== "order" && q.options?.length === 4 && q.answer !== undefined));
}
check("stesen: seed sama -> pusingan sama", JSON.stringify(buildStationRound("jawi", 7).map((q) => q.id)) === JSON.stringify(buildStationRound("jawi", 7).map((q) => q.id)));
check("gate: soalan pantas 1 soalan Jawi", buildStationRound("jawi", 99, 1).length === 1);

// ── Misi harian + had masa + normalisasi ────────────────────────────────────
d = freshDunia();
d = { ...d, today: { date: "2026-12-21", letters: 5, questions: 10, minutes: 0 } };
check("misi: sasaran 5 huruf + 10 soalan -> 100%", goalProgress(d).pct === 100 && goalProgress(d).done);
d = { ...d, today: { date: "2026-12-21", letters: 0, questions: 0, minutes: 30 }, settings: { dailyLimitMin: 30, music: false } };
check("had: 30/30 minit -> had dicapai", dailyLimitReached(d));
check("had: tiada had (0) -> tidak dicapai", !dailyLimitReached({ ...d, settings: { dailyLimitMin: 0, music: false } }));
const norm = normalizeDunia({ letters: ["huruf-0", "huruf-0", "x"], gates: [1, 3], settings: { dailyLimitMin: 999, music: true }, today: { date: "2026-12-21", letters: 2, questions: 3, minutes: 5 } });
check("normalize: huruf pendua + tidak sah dibuang, gate sah sahaja", norm.letters.length === 1 && norm.gates.length === 1 && norm.gates[0] === 1);
check("normalize: had tidak sah -> 0, muzik kekal", norm.settings.dailyLimitMin === 0 && norm.settings.music === true);
check("normalize: undefined -> segar", normalizeDunia(undefined).letters.length === 0);
const verse = verseOfDay(new Date(2026, 11, 21));
check("ayat: ayat hari ini ada teks + makna", verse.arab.length > 0 && verse.meaning.length > 0 && verse.surahName.length > 0);

// ── Waktu solat ─────────────────────────────────────────────────────────────
const kt = cityById("kuala-terengganu");
const times = prayerTimesFor(new Date(2026, 11, 21), kt.lat, kt.lng, 8);
const expected = { subuh: 5 * 60 + 57, zohor: 13 * 60 + 7, asar: 16 * 60 + 29, maghrib: 19 * 60 + 1, isyak: 20 * 60 + 16 };
for (const k of Object.keys(expected)) {
  check(`solat KT 21 Dis: ${k} ${formatTimeShort(times[k])} ≈ ${formatTimeShort(expected[k])} (±3m)`, near(times[k], expected[k], 3));
}
check("solat: susunan waktu menaik", times.subuh < times.zohor && times.zohor < times.asar && times.asar < times.maghrib && times.maghrib < times.isyak);
const kl = prayerTimesFor(new Date(2026, 11, 21), cityById("kuala-lumpur").lat, cityById("kuala-lumpur").lng, 8);
check("solat: KL Maghrib lebih lewat dari KT", kl.maghrib > times.maghrib);

// duePrayer: pada 13:20 (Zohor 13:07) -> zohor; 23:00 -> null (senyap); 04:30 -> null
let solat = freshSolat();
const at = (h, m) => new Date(2026, 11, 21, h, m, 0);
check("tanya: 13:20 -> Zohor", duePrayer(solat, at(13, 20)) === "zohor");
check("tanya: 23:00 senyap", duePrayer(solat, at(23, 0)) === null);
check("tanya: 04:30 senyap", duePrayer(solat, at(4, 30)) === null);
check("tanya: 06:30 pagi -> Subuh (kad pagi)", duePrayer(solat, at(6, 30)) === "subuh");
check("tanya: 10:00 Subuh sudah >150m -> null", duePrayer(solat, at(10, 0)) === null);
solat = answerPrayer(solat, "zohor", "dah", at(13, 20));
check("jawab: Dah -> bintang +1 + log", solat.stars === 1 && solat.log[dateKey(at(13, 20))]?.zohor === "dah");
check("tanya: selepas Dah tidak ditanya lagi", duePrayer(solat, at(13, 25)) === null);
solat = answerPrayer(solat, "asar", "nanti", at(16, 35));
check("tanya: Nanti tangguh 15 minit", duePrayer(solat, at(16, 40)) === null && duePrayer(solat, at(16, 55)) === "asar");
solat = answerPrayer(solat, "asar", "belum", at(16, 55));
check("tanya: Belum tanya semula selepas 20 minit", duePrayer(solat, at(17, 0)) === null && duePrayer(solat, at(17, 20)) === "asar");
check("tanya: peringatan dimatikan -> null", duePrayer({ ...solat, reminders: false }, at(17, 20)) === null);
const next = nextPrayer(freshSolat(), at(10, 0));
check("solat: seterusnya selepas 10:00 ialah Zohor", next.prayer === "zohor" && !next.tomorrow);
check("solat: selepas Isyak -> Subuh esok", nextPrayer(freshSolat(), at(21, 30)).tomorrow === true);
check("laporan: 7 hari termasuk hari ini", last7Days(solat, at(17, 0)).length === 7 && last7Days(solat, at(17, 0))[6].date === "2026-12-21");
check("normalize solat: bandar tidak sah -> KT", normalizeSolat({ city: "xxx" }).city === "kuala-terengganu");
const chat = solatChatAnswer("dah solat ke belum?", "ms", solat, at(17, 20));
check("chat: jawab status solat dari log", typeof chat === "string" && chat.includes("Zohor"));
check("chat: soalan bukan solat -> null", solatChatAnswer("apa itu akidah?", "ms", solat, at(17, 20)) === null);

console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
