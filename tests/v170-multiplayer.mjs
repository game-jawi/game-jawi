// Ujian logik Main Bersama v1.7.0: perlumbaan kuiz/huruf deterministik,
// pemetaan subjek backend, pautan jemputan WhatsApp, teks ralat 3 bahasa.
// Jalankan: bun tests/v170-multiplayer.mjs
import {
  MP_STR, MP_SUBJECT_MAP, buildLetterRace, buildQuizRace, errorText, formatMs,
  goalLabel, obbyGateQuestions, raceQuestionsFor, raceableQuestions, seededPick,
  whatsappInviteUrl,
} from "../src/multiplayer-data.ts";
import { UPKK_SUBJECTS } from "../src/upkk-data.ts";

let pass = 0, fail = 0;
const check = (name, cond) => { console.log(`${cond ? "PASS" : "FAIL"} ${name}`); cond ? pass++ : fail++; };

// ── Pemetaan subjek ──
check("map: 9 subjek dipetakan", Object.keys(MP_SUBJECT_MAP).length === 9);
check("map: jawi -> jawi_khat, quran -> al_quran", MP_SUBJECT_MAP.jawi === "jawi_khat" && MP_SUBJECT_MAP.quran === "al_quran");
check("map: semua subjek frontend ada", UPKK_SUBJECTS.every((s) => MP_SUBJECT_MAP[s.id]));

// ── Soalan perlumbaan ──
for (const s of UPKK_SUBJECTS) {
  const pool = raceableQuestions(s.id);
  check(`race: ${s.id} pool >= 10 soalan satu-jawapan`, pool.length >= 10 && pool.every((q) => q.kind !== "order"));
}
const race1 = buildQuizRace("aqidah", "AB3X9Z");
const race2 = buildQuizRace("aqidah", "AB3X9Z");
check("race: 10 soalan", race1.length === 10);
check("race: deterministik ikut kod bilik", JSON.stringify(race1.map((q) => q.ref)) === JSON.stringify(race2.map((q) => q.ref)));
check("race: jawapan dalam julat pilihan", race1.every((q) => q.answer >= 0 && q.answer < q.options.length && q.options.length >= 2));
check("race: ref unik", new Set(race1.map((q) => q.ref)).size === 10);
const race3 = buildQuizRace("aqidah", "ZZZZ22");
check("race: kod berbeza soalan berbeza", JSON.stringify(race3.map((q) => q.ref)) !== JSON.stringify(race1.map((q) => q.ref)));

// ── Perlumbaan huruf ──
const letters = buildLetterRace("AB3X9Z");
check("huruf: 10 soalan huruf", letters.length === 10 && letters.every((q) => q.ref.startsWith("huruf-")));
check("huruf: 4 pilihan unik + jawapan betul", letters.every((q) => q.options.length === 4 && new Set(q.options).size === 4 && q.options[q.answer]));
check("huruf: deterministik", JSON.stringify(buildLetterRace("AB3X9Z").map((q) => q.ref)) === JSON.stringify(letters.map((q) => q.ref)));
check("huruf: prompt ada glif Jawi", letters.every((q) => /[\u0600-\u06FF]/.test(q.prompt)));

// ── raceQuestionsFor dari state backend ──
const fakeState = {
  room: { code: "AB3X9Z", subject: "akidah", mode: "quiz", status: "playing", goal: { type: "finish_round", target: 10 }, round_started_at: null, question_refs: race1.map((q) => q.ref) },
  players: [], chat: [], me: null, podium: null, server_time: "",
};
const mapped = raceQuestionsFor(fakeState);
check("state: refs dipetakan semula ke soalan sama", mapped.length === 10 && mapped[0].ref === race1[0].ref && mapped[0].answer === race1[0].answer);
const fakeLetter = { ...fakeState, room: { ...fakeState.room, mode: "letter", subject: "jawi_khat", question_refs: letters.map((q) => q.ref) } };
check("state: refs huruf dipetakan", raceQuestionsFor(fakeLetter).length === 10);

// ── Pintu soalan obby ──
const gates = obbyGateQuestions("dunia-jawi-1:AB3X9Z");
check("obby: 5 pintu soalan", gates.length === 5 && gates.every((q) => q.options.length >= 2 && q.answer >= 0));
check("obby: deterministik", JSON.stringify(obbyGateQuestions("dunia-jawi-1:AB3X9Z").map((q) => q.ref)) === JSON.stringify(gates.map((q) => q.ref)));

// ── seededPick ──
check("pick: kiraan + subset", seededPick([1, 2, 3, 4, 5], 42, 3).length === 3);
check("pick: deterministik", JSON.stringify(seededPick([1, 2, 3, 4, 5, 6, 7, 8], 7, 4)) === JSON.stringify(seededPick([1, 2, 3, 4, 5, 6, 7, 8], 7, 4)));

// ── Jemputan + format ──
const wa = whatsappInviteUrl("AB3X9Z", "ms");
check("wa: pautan wa.me berkod bilik, tiada nombor terdedah", wa.startsWith("https://wa.me/?text=") && decodeURIComponent(wa).includes("AB3X9Z") && !/wa\.me\/\d/.test(wa));
check("formatMs", formatMs(45000) === "0:45" && formatMs(125000) === "2:05");
check("goalLabel 3 bahasa", goalLabel("correct_8", "ms").includes("8") && goalLabel("finish_round", "en").includes("10") && goalLabel("correct_10", "jw").length > 0);

// ── Teks ralat + string UI ──
for (const code of ["mp_room_not_found", "mp_daily_limit", "mp_filtered", "mp_muted_strikes", "mp_consent_needed", "network"]) {
  check(`ralat ${code}: 3 bahasa`, ["ms", "en", "jw"].every((l) => errorText(code, l).length > 3));
}
check("ralat tidak dikenali -> mesej rangkaian", errorText("xyz", "ms") === errorText("network", "ms"));
const msKeys = Object.keys(MP_STR.ms);
check("str: pariti kunci ms/en/jw", ["en", "jw"].every((l) => JSON.stringify(Object.keys(MP_STR[l]).sort()) === JSON.stringify([...msKeys].sort())));
check("str: tiada string kosong", ["ms", "en", "jw"].every((l) => Object.values(MP_STR[l]).every((v) => typeof v === "string" && v.trim().length > 0)));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
