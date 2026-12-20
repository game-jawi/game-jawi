// Program Cuti Sekolah UPKK (Game Jawi v1.3.0) — hab 4 minggu,
// pelari misi, kad Misi Hari Ini dan Sijil Cuti Sekolah.
// Peraturan santai: semua minggu boleh dibuka awal, tiada kunci keras,
// hari tertinggal tidak dihukum ("sambung bila-bila").

import { useMemo, useState, type CSSProperties } from "react";
import type { Progress } from "./api";
import { STR, type Lang } from "./i18n";
import {
  CUTI_MISSIONS,
  CUTI_WEEKS,
  DAILY_BONUS_COINS,
  DAILY_BONUS_STARS,
  allMissionsDone,
  buildStepQuestions,
  currentStreak,
  dailyQuestsFor,
  missionById,
  missionStarsTotal,
  missionsOfWeek,
  nextMission,
  starsForScore,
  todayISO,
  totalMissionsDone,
  tri,
  weekProgress,
  withActiveDate,
  type CutiMission,
  type CutiStep,
  type MissionQ,
} from "./cuti-data";
import { recordDrill } from "./upkk-views";
import { surahById } from "./hafazan-data";
import { TIRU_ITEMS } from "./tiru-data";

type Persist = (p: Progress) => void;
export type NavigateFn = (view: string) => void;

function stepKindLabel(step: CutiStep, lang: Lang): string {
  const t = STR[lang];
  switch (step.kind) {
    case "latih": return t.cutiStepLatih;
    case "hafazan": return t.cutiStepHafazan;
    case "doa": return t.cutiStepDoa;
    case "amali": return t.cutiStepAmali;
    case "tajwid": return t.cutiStepTajwid;
    case "akhlak": return t.cutiStepAkhlak;
    case "tiru": return t.cutiStepTiru;
    case "simulasi": return t.cutiStepSimulasi;
    case "semak": return t.cutiStepSemak;
  }
}

function stepDetail(step: CutiStep, lang: Lang): string {
  if (step.kind === "hafazan" || step.kind === "semak") {
    const s = step.surahId ? surahById(step.surahId) : undefined;
    return s ? `Surah ${s.name}` : "";
  }
  if (step.kind === "tiru") {
    const item = TIRU_ITEMS.find((i) => i.id === step.tiruItemId);
    return item ? item.label : "";
  }
  return "";
}

interface QResult {
  subject: string;
  topic: string;
  correct: boolean;
}

// Pemain kuiz lembut: jawapan salah menunjukkan penerangan dan boleh
// cuba lagi; skor dikira daripada cubaan pertama.
export function MissionQuizPlayer({
  questions,
  lang,
  onDone,
}: {
  questions: MissionQ[];
  lang: Lang;
  onDone: (results: QResult[]) => void;
}) {
  const t = STR[lang];
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<QResult[]>([]);
  const [feedback, setFeedback] = useState<null | { ok: boolean; firstTry: boolean }>(null);
  const [tried, setTried] = useState(false);
  const [orderPick, setOrderPick] = useState<number[]>([]);
  const q = questions[idx];

  if (!q) return null;

  const finishQuestion = (firstTryCorrect: boolean) => {
    const next = [...results, { subject: q.subject, topic: q.topic, correct: firstTryCorrect }];
    setResults(next);
    setFeedback(null);
    setTried(false);
    setOrderPick([]);
    if (idx + 1 >= questions.length) onDone(next);
    else setIdx(idx + 1);
  };

  const answerMcq = (choice: number) => {
    if (feedback?.ok) return;
    if (choice === q.answer) {
      setFeedback({ ok: true, firstTry: !tried });
    } else {
      setTried(true);
      setFeedback({ ok: false, firstTry: false });
    }
  };

  const answerOrder = () => {
    if (!q.items || feedback?.ok) return;
    const correct = orderPick.every((v, i) => v === i) && orderPick.length === q.items.length;
    if (correct) setFeedback({ ok: true, firstTry: !tried });
    else {
      setTried(true);
      setFeedback({ ok: false, firstTry: false });
      setOrderPick([]);
    }
  };

  const shuffledItems = useMemo(() => {
    if (!q.items) return [];
    const arr = q.items.map((text, i) => ({ text, orig: i }));
    let s = (idx + 3) * 7919;
    for (let i = arr.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = Math.floor((s / 233280) * (i + 1));
      [arr[i], arr[j]] = [arr[j]!, arr[i]!];
    }
    return arr;
  }, [q, idx]);

  return (
    <div className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm">
      <p className="text-sm font-semibold text-emerald-900/60">
        {idx + 1}/{questions.length}
      </p>
      <p className="mt-1 text-lg font-bold text-emerald-950">{q.prompt}</p>
      {q.options && (
        <div className="mt-3 grid gap-2">
          {q.options.map((opt, i) => (
            <button
              key={i}
              onClick={() => answerMcq(i)}
              className={`min-h-12 rounded-xl border px-4 py-3 text-left text-base font-semibold transition ${
                feedback?.ok && i === q.answer
                  ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                  : "border-emerald-900/15 bg-emerald-50/40 text-emerald-950 hover:bg-emerald-50"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
      {q.items && (
        <div className="mt-3">
          <div className="flex flex-wrap gap-2" dir="rtl">
            {shuffledItems.map((item) => {
              const pickedAt = orderPick.indexOf(item.orig);
              return (
                <button
                  key={item.orig}
                  onClick={() => {
                    if (feedback?.ok) return;
                    setOrderPick((prev) =>
                      prev.includes(item.orig) ? prev.filter((x) => x !== item.orig) : [...prev, item.orig],
                    );
                  }}
                  className={`min-h-12 rounded-xl border px-4 py-2 text-lg font-bold ${
                    pickedAt >= 0
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-emerald-900/15 bg-emerald-50/40 text-emerald-950"
                  }`}
                >
                  {pickedAt >= 0 ? `${pickedAt + 1}. ` : ""}
                  {item.text}
                </button>
              );
            })}
          </div>
          <button
            onClick={answerOrder}
            disabled={orderPick.length !== q.items.length}
            className="mt-3 min-h-12 rounded-xl bg-emerald-700 px-5 py-2 font-bold text-white disabled:opacity-40"
          >
            {t.checkAnswer}
          </button>
        </div>
      )}
      {feedback && (
        <div
          className={`mt-3 rounded-xl px-4 py-3 text-base font-semibold ${
            feedback.ok ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"
          }`}
          role="status"
        >
          <p>{feedback.ok ? (feedback.firstTry ? t.cutiCorrectFirst : t.chatPracticeCorrect) : t.cutiTryAgain}</p>
          <p className="mt-1 font-normal">{q.explain}</p>
          {feedback.ok && (
            <button
              onClick={() => finishQuestion(feedback.firstTry)}
              className="mt-3 min-h-11 rounded-xl bg-emerald-700 px-5 py-2 font-bold text-white"
            >
              {idx + 1 >= questions.length ? t.finishBtn : t.nextBtn}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ── Kad Misi Hari Ini (laman utama) ─────────────────────────────────────────
export function DailyQuestCard({
  progress,
  persist,
  lang,
  onOpenCuti,
}: {
  progress: Progress;
  persist: Persist;
  lang: Lang;
  onOpenCuti: () => void;
}) {
  const t = STR[lang];
  const today = todayISO();
  const quests = useMemo(() => dailyQuestsFor(today), [today]);
  const doneToday = progress.cuti.dailyDone[today] ?? [];
  const [openId, setOpenId] = useState<string | null>(null);
  const bonusClaimed = progress.cuti.dailyBonusDates.includes(today);
  const streak = currentStreak(progress.cuti.activeDates, today);

  const completeQuest = (questId: string, results: QResult[]) => {
    const cuti = withActiveDate(
      {
        ...progress.cuti,
        dailyDone: {
          ...progress.cuti.dailyDone,
          [today]: [...new Set([...doneToday, questId])],
        },
      },
      today,
    );
    const coins = results.filter((r) => r.correct).length * 5;
    persist({ ...recordDrill(progress, results, "cuti-harian", coins), cuti });
    setOpenId(null);
  };

  const claimBonus = () => {
    const cuti = {
      ...progress.cuti,
      dailyBonusDates: [...progress.cuti.dailyBonusDates, today],
      bonusStars: progress.cuti.bonusStars + DAILY_BONUS_STARS,
    };
    persist({ ...progress, coins: progress.coins + DAILY_BONUS_COINS, cuti });
  };

  return (
    <section className="rounded-3xl border border-amber-200 bg-amber-50 p-4 shadow-sm" aria-label={t.dailyTitle}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-black text-amber-950">{t.dailyTitle}</h2>
        <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-amber-900">
          {t.dailyDoneLine(doneToday.length, quests.length)}
        </span>
      </div>
      <div className="mt-2 flex items-center gap-3">
        {/* Animated progress ring: stroke-dashoffset transitions in theme.css */}
        <svg className="gj-quest-ring shrink-0" width="56" height="56" viewBox="0 0 56 56" role="img" aria-label={t.dailyDoneLine(doneToday.length, quests.length)}>
          <circle className="gj-quest-ring-track" cx="28" cy="28" r="24" fill="none" strokeWidth="7" />
          <circle
            className="gj-quest-ring-fill"
            cx="28"
            cy="28"
            r="24"
            fill="none"
            strokeWidth="7"
            strokeDasharray={2 * Math.PI * 24}
            strokeDashoffset={2 * Math.PI * 24 * (1 - (quests.length ? doneToday.length / quests.length : 0))}
          />
        </svg>
        <div className="min-w-0">
          <p className="text-sm text-amber-900/80">{t.dailyIntro}</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-amber-900">
            {/* Streak flame grows + glows with streak days (CSS vars in theme.css) */}
            <span
              className={`gj-streak-flame ${streak > 0 ? "" : "gj-streak-flame-off"}`}
              style={{ "--flame-scale": streak >= 7 ? 1.5 : streak >= 3 ? 1.25 : 1, "--flame-glow": streak >= 7 ? "10px" : streak >= 3 ? "6px" : "2px" } as CSSProperties}
              aria-hidden="true"
            >
              <svg width="18" height="22" viewBox="0 0 24 30" fill="none" aria-hidden="true">
                <path d="M12 1c1 5-4 7-4 12a5 5 0 0 0 10 0c0-2-1-3.5-2-5 2.5 1.2 4.5 4 4.5 7.5A8.5 8.5 0 0 1 3.5 15C3.5 8 10 5.5 12 1z" fill="#f2994a" />
                <path d="M12 12c.6 2.4-2 3.4-2 5.8a3.2 3.2 0 0 0 6.4 0c0-2.4-2.6-3.4-4.4-5.8z" fill="#ffd43b" />
              </svg>
            </span>
            {streak > 0 ? t.cutiStreak(streak) : t.cutiStreakNone}
          </p>
        </div>
      </div>
      <div className="mt-3 grid gap-2">
        {quests.map((quest) => {
          const done = doneToday.includes(quest.id);
          const open = openId === quest.id;
          return (
            <div key={quest.id} className="rounded-2xl bg-white p-3 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-emerald-950">{tri(quest.label, lang)}</p>
                {done ? (
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-800">{t.dailyFinished}</span>
                ) : (
                  <button
                    onClick={() => setOpenId(open ? null : quest.id)}
                    className="min-h-11 rounded-xl bg-emerald-700 px-4 py-2 font-bold text-white"
                  >
                    {t.dailyStart}
                  </button>
                )}
              </div>
              {open && !done && (
                <div className="mt-3">
                  <MissionQuizPlayer
                    questions={buildStepQuestions(quest.step, 1000 + quest.id.length)}
                    lang={lang}
                    onDone={(results) => completeQuest(quest.id, results)}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
      {doneToday.length >= quests.length && !bonusClaimed && (
        <div className="mt-3 rounded-2xl bg-white p-3 text-center shadow-sm">
          <p className="font-bold text-amber-900">{t.dailyBonusReady}</p>
          <button onClick={claimBonus} className="mt-2 min-h-12 rounded-xl bg-amber-500 px-5 py-2 font-black text-white">
            {t.dailyBonusClaim} (+{DAILY_BONUS_STARS}★ +{DAILY_BONUS_COINS})
          </button>
        </div>
      )}
      {bonusClaimed && (
        <p className="mt-3 rounded-2xl bg-white p-3 text-center font-semibold text-emerald-900 shadow-sm">
          {t.dailyBonusClaimed(DAILY_BONUS_STARS, DAILY_BONUS_COINS)}
        </p>
      )}
      <button onClick={onOpenCuti} className="mt-3 min-h-11 w-full rounded-xl border border-amber-300 bg-white px-4 py-2 font-bold text-amber-900">
        {t.cutiOpen}
      </button>
    </section>
  );
}

// ── Sijil Cuti Sekolah ──────────────────────────────────────────────────────
export function CertificateView({
  progress,
  lang,
  accountName,
}: {
  progress: Progress;
  lang: Lang;
  accountName: string;
}) {
  const t = STR[lang];
  const stars = missionStarsTotal(progress.cuti) + progress.cuti.bonusStars;
  const hafal = Object.values(progress.hafazan.surah).filter((s) => s.status === "hafal").length;
  const date = progress.cuti.certDate ?? todayISO();
  const dateText = new Date(`${date}T00:00:00`).toLocaleDateString(lang === "en" ? "en-GB" : "ms-MY", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return (
    <div>
      <div className="print-area cert-sheet mx-auto max-w-2xl rounded-3xl bg-white p-6 text-center shadow-md sm:p-10">
        <div className="cert-border rounded-2xl px-4 py-8 sm:px-10">
          <p className="text-4xl" aria-hidden="true">☪</p>
          <h2 className="mt-2 text-3xl font-black text-emerald-900">{t.certTitle}</h2>
          <p className="mt-1 text-sm font-semibold tracking-wide text-emerald-900/70">{t.certSubtitle}</p>
          <p className="mt-6 text-base text-emerald-950/70">{t.certAwardedTo}</p>
          <p className="mt-1 text-3xl font-black text-emerald-950">{accountName}</p>
          <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-emerald-950/80">{t.certBody}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm font-bold text-emerald-900">
            <span className="rounded-full bg-amber-100 px-4 py-2">{t.certStarsLine(stars)}</span>
            <span className="rounded-full bg-emerald-100 px-4 py-2">{t.certHafalLine(hafal, 14)}</span>
          </div>
          <p className="mt-6 text-sm font-semibold text-emerald-950/60">{t.certDateLine(dateText)}</p>
          <p className="mt-1 text-xs text-emerald-950/50">upkk.cloud · Game Jawi</p>
        </div>
      </div>
      <div className="mt-4 text-center print:hidden">
        <button onClick={() => window.print()} className="min-h-12 rounded-xl bg-emerald-700 px-6 py-2 font-bold text-white">
          {t.certPrint}
        </button>
      </div>
    </div>
  );
}

// ── Hab Program Cuti Sekolah + pelari misi ──────────────────────────────────
export function CutiView({
  progress,
  persist,
  lang,
  accountName,
  onNavigate,
}: {
  progress: Progress;
  persist: Persist;
  lang: Lang;
  accountName: string;
  onNavigate: NavigateFn;
}) {
  const t = STR[lang];
  const [showCert, setShowCert] = useState(false);
  const [justDone, setJustDone] = useState<{ mission: CutiMission; stars: number; coins: number } | null>(null);
  const today = todayISO();
  const streak = currentStreak(progress.cuti.activeDates, today);
  const doneCount = totalMissionsDone(progress.cuti);
  const allDone = allMissionsDone(progress.cuti);
  const active = progress.cuti.activeMission;
  const activeMission = active ? missionById(active.missionId) : undefined;
  const upcoming = nextMission(progress.cuti);

  const startMission = (mission: CutiMission) => {
    setJustDone(null);
    persist({
      ...progress,
      cuti: {
        ...progress.cuti,
        activeMission: {
          missionId: mission.id,
          stepIdx: 0,
          correct: 0,
          total: 0,
          results: [],
          baselineSimPlays: progress.upkk.simPlays,
          startedDate: todayISO(),
        },
      },
    });
  };

  const quitMission = () => {
    persist({ ...progress, cuti: { ...progress.cuti, activeMission: null } });
  };

  const advanceStep = (added: QResult[]) => {
    if (!active || !activeMission) return;
    const results = [...active.results, ...added];
    const correct = results.filter((r) => r.correct).length;
    const total = results.length;
    const nextStep = active.stepIdx + 1;
    if (nextStep < activeMission.steps.length) {
      persist({
        ...progress,
        cuti: { ...progress.cuti, activeMission: { ...active, stepIdx: nextStep, correct, total, results } },
      });
      return;
    }
    // Misi siap.
    const stars = starsForScore(correct, total);
    const coins = correct * 5 + stars * 10;
    const doneMissions = {
      ...progress.cuti.doneMissions,
      [activeMission.id]: { date: today, stars, correct, total },
    };
    let cuti = withActiveDate({ ...progress.cuti, doneMissions, activeMission: null }, today);
    const nowAllDone = CUTI_MISSIONS.every((m) => doneMissions[m.id]);
    if (nowAllDone && !cuti.certDate) cuti = { ...cuti, certDate: today };
    const withDrill = recordDrill(progress, results, "cuti", coins);
    persist({ ...withDrill, cuti });
    setJustDone({ mission: activeMission, stars, coins });
  };

  if (showCert && allDone) {
    return (
      <div className="mx-auto max-w-3xl">
        <button onClick={() => setShowCert(false)} className="mb-3 min-h-11 rounded-xl border border-emerald-900/15 bg-white px-4 py-2 font-bold text-emerald-900 print:hidden">
          {t.cutiBackHub}
        </button>
        <CertificateView progress={progress} lang={lang} accountName={accountName} />
      </div>
    );
  }

  if (justDone) {
    const next = nextMission(progress.cuti);
    return (
      <div className="mx-auto max-w-2xl rounded-3xl bg-white p-6 text-center shadow-sm">
        <p className="text-5xl" aria-hidden="true">{"★".repeat(justDone.stars)}</p>
        <h2 className="mt-2 text-2xl font-black text-emerald-950">{t.cutiMissionDoneTitle}</h2>
        <p className="mt-1 font-bold text-emerald-900">{tri(justDone.mission.title, lang)}</p>
        <p className="mt-2 text-emerald-950/80">{t.cutiMissionDoneBody(justDone.stars, justDone.coins)}</p>
        {allDone && (
          <div className="mt-4 rounded-2xl bg-amber-50 p-4">
            <p className="text-xl font-black text-amber-950">{t.cutiAllDoneTitle}</p>
            <p className="mt-1 text-amber-900/80">{t.cutiAllDoneBody}</p>
            <button onClick={() => setShowCert(true)} className="mt-3 min-h-12 rounded-xl bg-amber-500 px-6 py-2 font-black text-white">
              {t.certView}
            </button>
          </div>
        )}
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {next && (
            <button onClick={() => startMission(next)} className="min-h-12 rounded-xl bg-emerald-700 px-6 py-2 font-bold text-white">
              {t.cutiNextMission}: {tri(next.title, lang)}
            </button>
          )}
          <button onClick={() => setJustDone(null)} className="min-h-12 rounded-xl border border-emerald-900/15 bg-white px-6 py-2 font-bold text-emerald-900">
            {t.cutiBackHub}
          </button>
        </div>
      </div>
    );
  }

  if (active && activeMission) {
    const step = activeMission.steps[active.stepIdx]!;
    const seed = activeMission.week * 1000 + activeMission.day * 100 + active.stepIdx;
    const gotoVerified =
      step.kind === "tiru"
        ? (progress.tiru[step.tiruItemId ?? ""]?.stars ?? 0) > 0
        : step.kind === "simulasi"
          ? progress.upkk.simPlays > active.baselineSimPlays
          : step.kind === "semak"
            ? progress.hafazan.surah[step.surahId ?? ""]?.status === "sedang" || progress.hafazan.surah[step.surahId ?? ""]?.status === "hafal"
            : false;
    const gotoTarget = step.kind === "tiru" ? "tiru" : step.kind === "simulasi" ? "latih" : "hafazan";
    const gotoText = step.kind === "tiru" ? t.cutiGotoTiru : step.kind === "simulasi" ? t.cutiGotoSimulasi : t.cutiGotoSemak;
    const isGoto = step.kind === "tiru" || step.kind === "simulasi" || step.kind === "semak";
    return (
      <div className="mx-auto max-w-2xl">
        <div className="rounded-3xl bg-white p-4 shadow-sm">
          <p className="text-sm font-bold text-emerald-900/60">
            {tri(CUTI_WEEKS[activeMission.week - 1]!.title, lang)} · {t.cutiDayLabel(activeMission.day)} · {t.cutiStepOf(active.stepIdx + 1, activeMission.steps.length)}
          </p>
          <h2 className="mt-1 text-2xl font-black text-emerald-950">{tri(activeMission.title, lang)}</h2>
          <div className="mt-3 flex gap-1.5" aria-hidden="true">
            {activeMission.steps.map((s, i) => (
              <span
                key={s.id}
                className={`h-2.5 flex-1 rounded-full ${i < active.stepIdx ? "bg-emerald-600" : i === active.stepIdx ? "bg-amber-400" : "bg-emerald-900/10"}`}
              />
            ))}
          </div>
          <p className="mt-3 text-lg font-bold text-emerald-900">
            {stepKindLabel(step, lang)}
            {stepDetail(step, lang) ? ` — ${stepDetail(step, lang)}` : ""}
          </p>
        </div>
        <div className="mt-3">
          {isGoto ? (
            <div className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm">
              <p className="text-base text-emerald-950/80">{gotoText}</p>
              {gotoVerified && (
                <p className="mt-2 rounded-xl bg-emerald-50 px-4 py-3 font-semibold text-emerald-900">{t.cutiGotoVerified}</p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => onNavigate(gotoTarget)} className="min-h-12 rounded-xl bg-emerald-700 px-5 py-2 font-bold text-white">
                  {t.cutiGotoBtn}
                </button>
                <button onClick={() => advanceStep([])} className="min-h-12 rounded-xl border border-emerald-900/15 bg-white px-5 py-2 font-bold text-emerald-900">
                  {t.cutiGotoDone}
                </button>
              </div>
            </div>
          ) : (
            <MissionQuizPlayer
              key={`${activeMission.id}-${active.stepIdx}`}
              questions={buildStepQuestions(step, seed)}
              lang={lang}
              onDone={(results) => advanceStep(results)}
            />
          )}
        </div>
        <button onClick={quitMission} className="mt-3 min-h-11 rounded-xl border border-emerald-900/15 bg-white px-4 py-2 font-bold text-emerald-900">
          {t.cutiQuitMission}
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-3xl bg-emerald-800 p-5 text-white shadow-sm">
        <h2 className="text-2xl font-black">{t.cutiTitle}</h2>
        <p className="mt-2 text-emerald-50/90">{t.cutiIntro}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-sm font-bold">
          <span className="rounded-full bg-white/15 px-3 py-1.5">{t.cutiProgressLine(doneCount, CUTI_MISSIONS.length)}</span>
          <span className="rounded-full bg-white/15 px-3 py-1.5">{streak > 0 ? t.cutiStreak(streak) : t.cutiStreakNone}</span>
          <span className="rounded-full bg-white/15 px-3 py-1.5">★ {missionStarsTotal(progress.cuti) + progress.cuti.bonusStars}</span>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/20">
          <div className="h-full rounded-full bg-amber-400" style={{ width: `${(doneCount / CUTI_MISSIONS.length) * 100}%` }} />
        </div>
        <p className="mt-2 text-sm text-emerald-50/80">{t.cutiStreakGentle}</p>
        {upcoming && (
          <button onClick={() => startMission(upcoming)} className="mt-4 min-h-12 rounded-xl bg-amber-400 px-6 py-2 font-black text-emerald-950">
            {t.cutiStart}: {tri(upcoming.title, lang)}
          </button>
        )}
      </div>

      <div className="mt-4 rounded-3xl bg-white p-4 shadow-sm">
        {allDone ? (
          <div className="text-center">
            <p className="text-xl font-black text-emerald-950">{t.cutiAllDoneTitle}</p>
            <p className="mt-1 text-emerald-950/70">{t.cutiAllDoneBody}</p>
            <button onClick={() => setShowCert(true)} className="mt-3 min-h-12 rounded-xl bg-amber-500 px-6 py-2 font-black text-white">
              {t.certView}
            </button>
          </div>
        ) : (
          <p className="text-center font-semibold text-emerald-950/70">{t.certLocked}</p>
        )}
      </div>

      {CUTI_WEEKS.map((week) => {
        const wp = weekProgress(progress.cuti, week.week);
        const prevDone = week.week === 1 || weekProgress(progress.cuti, week.week - 1).done >= 5;
        return (
          <section key={week.week} className="mt-4 rounded-3xl bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xl font-black" style={{ color: week.color }}>
                {tri(week.title, lang)} — {tri(week.theme, lang)}
              </h3>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-900">{t.cutiWeekOf(wp.done, wp.total)}</span>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-emerald-900/10">
              <div className="h-full rounded-full" style={{ width: `${wp.pct}%`, background: week.color }} />
            </div>
            {!prevDone && <p className="mt-2 text-sm text-emerald-950/60">{t.cutiPeekHint}</p>}
            <div className="mt-3 grid gap-2">
              {missionsOfWeek(week.week).map((mission) => {
                const done = progress.cuti.doneMissions[mission.id];
                const isActive = active?.missionId === mission.id;
                return (
                  <div key={mission.id} className="rounded-2xl border border-emerald-900/10 bg-emerald-50/40 p-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-black text-emerald-950">
                          {t.cutiDayLabel(mission.day)}: {tri(mission.title, lang)}
                          {done && <span className="ml-2 text-amber-500">{"★".repeat(done.stars)}</span>}
                        </p>
                        <p className="mt-0.5 text-sm text-emerald-950/70">{tri(mission.focus, lang)}</p>
                        <p className="mt-1 text-xs font-semibold text-emerald-950/50">
                          {t.cutiMinutes(mission.minutes)} · {mission.steps.map((s) => stepKindLabel(s, lang)).join(" · ")}
                        </p>
                      </div>
                      <button
                        onClick={() => (isActive ? undefined : startMission(mission))}
                        className="min-h-11 shrink-0 rounded-xl bg-emerald-700 px-4 py-2 font-bold text-white"
                      >
                        {done ? t.cutiReplay : isActive ? t.cutiResume : t.cutiStart}
                      </button>
                    </div>
                    {done && (
                      <span className="mt-2 inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">{t.cutiDoneBadge}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
