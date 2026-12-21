// Paparan v1.2.0: Latih Tubi UPKK, Hafazan, Amali Solat, Tajwid, Laporan Ibu Bapa.
import { useEffect, useMemo, useRef, useState } from "react";
import type { Progress, SessionLog } from "./api";
import { STR, type Lang } from "./i18n";
import { sfxComplete, sfxCorrect, sfxTap, sfxWrong } from "./sound";
import { mascotForAnswer } from "./mascot";
import { SolatLogSection } from "./solat-ui";
import { RamadanLaporanSection } from "./ramadan-views";
import { confettiBurst, flyReward, haptic } from "./fx";
import {
  UPKK_SUBJECTS,
  UPKK_QUESTIONS,
  WRITTEN_SUBJECTS,
  buildUpkkPaper,
  gradeBand,
  upkkQuestionsFor,
  type PaperItem,
  type UpkkQuestion,
  type UpkkSubjectId,
} from "./upkk-data";
import { SURAHS, DOA_HARIAN, surahById, type Surah } from "./hafazan-data";
import {
  AMALI_QUESTIONS,
  BACAAN_SOLAT,
  RUKUN_SOLAT,
  WUDHU_STEPS,
  WUDHU_RUKUN,
  WUDHU_SUNAT,
  BATAL_WUDHU,
  SYARAT_SAH_SOLAT,
  BATAL_SOLAT,
} from "./amali-data";
import { MAKHRAJ, NUN_RULES, MAD_RULES, QALQALAH, WAQAF_SIGNS, TAJWID_QUESTIONS } from "./tajwid-data";
import {
  CUTI_MISSIONS,
  CUTI_WEEKS,
  allMissionsDone,
  currentStreak,
  totalMissionsDone,
  tri,
  weekProgress,
} from "./cuti-data";
import { belumSiapSummaryLine, buildBelumSiap, type BelumSiapItem } from "./belum-siap";
import { loadMiniProgress, totalMiniCompletions, totalMiniPlays, type MiniGameId } from "./mini-data";
import { notaFor } from "./nota-data";
import { BACKEND_BASE } from "./chat-data";

type Persist = (p: Progress) => void;

interface DrillQ {
  id: string;
  subject: string;
  topic: string;
  prompt: string;
  options?: string[];
  answer?: number;
  items?: string[];
  explain: string;
}

function shuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr];
  let s = seed * 9301 + 49297;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function recordDrill(
  progress: Progress,
  results: { subject: string; topic: string; correct: boolean }[],
  mode: string,
  coins: number,
): Progress {
  const subjects = { ...progress.upkk.subjects };
  const topics = { ...progress.upkk.topics };
  for (const r of results) {
    const s = subjects[r.subject] ?? { correct: 0, total: 0 };
    subjects[r.subject] = { correct: s.correct + (r.correct ? 1 : 0), total: s.total + 1 };
    const key = `${r.subject}/${r.topic}`;
    const tp = topics[key] ?? { correct: 0, total: 0 };
    topics[key] = { correct: tp.correct + (r.correct ? 1 : 0), total: tp.total + 1, last: todayISO() };
  }
  const log: SessionLog = {
    date: todayISO(),
    mode,
    correct: results.filter((r) => r.correct).length,
    total: results.length,
  };
  return {
    ...progress,
    coins: progress.coins + coins,
    upkk: { ...progress.upkk, subjects, topics },
    sessions: [...progress.sessions, log].slice(-200),
  };
}

// Transliterasi Rumi → Jawi anggaran (untuk Mod Jawab Jawi). Perkataan yang
// sudah dalam skrip Arab/Jawi dikekalkan. Ejaan anggaran — tujuan latihan
// membaca Jawi, bukan ejaan rasmi.
const JAWI_DIGRAPH: [string, string][] = [
  ["ng", "ڠ"], ["ny", "ڽ"], ["sy", "ش"], ["kh", "خ"], ["gh", "غ"], ["dz", "ذ"], ["ts", "ث"],
];
const JAWI_LETTER: Record<string, string> = {
  a: "ا", b: "ب", c: "چ", d: "د", e: "ي", f: "ف", g: "ݢ", h: "ه", i: "ي", j: "ج", k: "ک",
  l: "ل", m: "م", n: "ن", o: "و", p: "ڤ", q: "ق", r: "ر", s: "س", t: "ت", u: "و", v: "ۏ",
  w: "و", x: "کس", y: "ي", z: "ز",
};
export function rumiToJawi(text: string): string {
  return text
    .split(/(\s+)/)
    .map((word) => {
      if (!word.trim() || /[\u0600-\u06FF]/.test(word)) return word;
      let w = word.toLowerCase();
      let suffix = "";
      const m = w.match(/^(.*?)([.,!?;:…()«»"']*)$/);
      if (m) { w = m[1] ?? w; suffix = m[2] ?? ""; }
      let out = "";
      let i = 0;
      while (i < w.length) {
        const two = w.slice(i, i + 2);
        const dg = JAWI_DIGRAPH.find(([d]) => d === two);
        if (dg) { out += dg[1]; i += 2; continue; }
        const ch = w[i] ?? "";
        // 'a' di tengah perkataan sering digugurkan dalam Jawi
        if (ch === "a" && i > 0 && i < w.length - 1 && !/[aeiou]/.test(w[i - 1] ?? "")) { i++; continue; }
        out += JAWI_LETTER[ch] ?? ch;
        i++;
      }
      return out + suffix;
    })
    .join("");
}

function speakArabic(text: string) {  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ar-SA";
    u.rate = 0.8;
    const v = synth.getVoices().find((x) => x.lang?.startsWith("ar"));
    if (v) u.voice = v;
    synth.speak(u);
  } catch {
    // TTS tidak tersedia — senyap sahaja
  }
}

// ── Pemain latih tubi generik ───────────────────────────────────────────────
function DrillPlayer({
  title,
  questions,
  mode,
  lang,
  jawiMode = false,
  onDone,
  onQuit,
  onProgress,
}: {
  title: string;
  questions: DrillQ[];
  mode: "latihan" | "simulasi";
  lang: Lang;
  jawiMode?: boolean;
  onDone: (results: { subject: string; topic: string; correct: boolean }[]) => void;
  onQuit: () => void;
  onProgress?: (answeredCount: number, total: number) => void;
}) {
  const t = STR[lang];
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [order, setOrder] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [firstTry, setFirstTry] = useState<boolean[]>(() => questions.map(() => false));
  const [answered, setAnswered] = useState<boolean[]>(() => questions.map(() => false));
  const [simAnswers, setSimAnswers] = useState<(number | string[] | null)[]>(() => questions.map(() => null));
  const [secondsLeft, setSecondsLeft] = useState(mode === "simulasi" ? 3600 : null);
  const doneRef = useRef(false);

  const q = questions[idx];
  const shuffledItems = useMemo(() => (q?.items ? shuffle(q.items, idx + 11) : []), [q, idx]);

  useEffect(() => {
    onProgress?.(answered.filter(Boolean).length, questions.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answered]);

  const finishSim = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    const results = questions.map((qq, i) => {
      const a = simAnswers[i];
      const correct = qq.items
        ? Array.isArray(a) && a.length === qq.items.length && a.every((v, j) => v === qq.items![j])
        : a === qq.answer;
      return { subject: qq.subject, topic: qq.topic, correct };
    });
    onDone(results);
  };

  useEffect(() => {
    if (secondsLeft === null) return;
    if (secondsLeft <= 0) {
      finishSim();
      return;
    }
    const id = setTimeout(() => setSecondsLeft((s) => (s === null ? s : s - 1)), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft]);

  if (!q) return null;
  const isLast = idx === questions.length - 1;
  const orderCorrect = q.items ? order.length === q.items.length && order.every((v, i) => v === q.items![i]) : false;
  const correctNow = q.items ? orderCorrect : picked === q.answer;

  const check = () => {
    if (!answered[idx]) {
      const ft = [...firstTry];
      ft[idx] = correctNow;
      setFirstTry(ft);
      const an = [...answered];
      an[idx] = true;
      setAnswered(an);
    }
    setChecked(true);
    if (correctNow) sfxCorrect();
    else sfxWrong();
    // v1.4.0: mascot + fx react to the answer moment (first check only)
    if (!checked) {
      mascotForAnswer(correctNow);
      haptic(correctNow ? "correct" : "wrong");
      if (correctNow) {
        const el = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        confettiBurst(el, { count: 45 });
        flyReward(el, "dinar");
      }
    }
  };

  const next = () => {
    if (isLast) {
      if (doneRef.current) return;
      doneRef.current = true;
      onDone(questions.map((qq, i) => ({ subject: qq.subject, topic: qq.topic, correct: firstTry[i] ?? false })));
      return;
    }
    setIdx(idx + 1);
    setPicked(null);
    setOrder([]);
    setChecked(false);
  };

  const simPick = (v: number | string[]) => {
    const nextAnswers = [...simAnswers];
    nextAnswers[idx] = v;
    setSimAnswers(nextAnswers);
    sfxTap();
  };

  const mm = secondsLeft !== null ? String(Math.floor(secondsLeft / 60)).padStart(2, "0") : "";
  const ss = secondsLeft !== null ? String(secondsLeft % 60).padStart(2, "0") : "";

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-xl font-bold">{title}</h2>
        {secondsLeft !== null && (
          <span className="rounded-full bg-[var(--sand)] px-3 py-1 text-sm font-bold" aria-label={t.timeLeftAria}>
            ⏱ {mm}:{ss}
          </span>
        )}
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--sand)]" role="progressbar" aria-label={t.progressAria} aria-valuenow={idx + 1} aria-valuemax={questions.length}>
        <div className="h-full bg-[var(--accent)] transition-all" style={{ width: `${((idx + 1) / questions.length) * 100}%` }} />
      </div>
      <p className="mt-1 text-xs font-semibold text-[var(--dim)]">
        {idx + 1} / {questions.length}
      </p>

      <div className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
        <p className="text-base leading-relaxed font-semibold whitespace-pre-line" dir={jawiMode ? "rtl" : undefined} lang={jawiMode ? "ms-Arab" : undefined}>
          {jawiMode ? rumiToJawi(q.prompt) : q.prompt}
        </p>

        {q.items ? (
          <div className="mt-4">
            <p className="text-sm text-[var(--dim)]">{t.orderHint}</p>
            <div className="mt-2 flex flex-wrap gap-2" aria-label={t.tileChoicesAria}>
              {shuffledItems.map((item) => {
                const used = order.includes(item);
                return (
                  <button
                    key={item}
                    disabled={used || checked}
                    onClick={() => {
                      if (mode === "simulasi") {
                        const cur = (simAnswers[idx] as string[] | null) ?? [];
                        simPick([...cur, item]);
                      } else {
                        setOrder([...order, item]);
                      }
                    }}
                    className={`rounded-2xl border px-3 py-2 text-sm font-semibold ${used || (mode === "simulasi" && ((simAnswers[idx] as string[] | null) ?? []).includes(item)) ? "border-[var(--border)] bg-[var(--sand)] opacity-40" : "border-[var(--border)] bg-white"}`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 min-h-10 rounded-2xl bg-[var(--sand)] px-3 py-2 text-sm" aria-label={t.yourAnswerAria}>
              {(mode === "simulasi" ? ((simAnswers[idx] as string[] | null) ?? []) : order).map((o, i) => (
                <span key={i} className="mr-2 inline-block rounded-full bg-white px-2 py-0.5 font-semibold">
                  {i + 1}. {o}
                </span>
              ))}
            </div>
            {mode === "latihan" && !checked && (
              <button onClick={() => setOrder([])} className="mt-2 text-sm font-bold text-[var(--coral)]">
                {t.orderClear}
              </button>
            )}
          </div>
        ) : (
          <div className="mt-4 grid gap-2">
            {(q.options ?? []).map((opt, i) => {
              const isPicked = mode === "simulasi" ? simAnswers[idx] === i : picked === i;
              const showState = mode === "latihan" && checked;
              return (
                <button
                  key={i}
                  disabled={checked}
                  onClick={() => (mode === "simulasi" ? simPick(i) : setPicked(i))}
                  aria-pressed={isPicked}
                  className={`rounded-2xl border-2 px-4 py-3 text-left text-base font-semibold ${
                    showState && i === q.answer
                      ? "border-[var(--accent)] bg-emerald-50"
                      : showState && isPicked
                        ? "border-[var(--coral)] bg-red-50"
                        : isPicked
                          ? "border-[var(--accent)] bg-emerald-50"
                          : "border-[var(--border)] bg-white"
                  }`}
                >
                  <span className="mr-2 font-bold text-[var(--dim)]">{"ABCD"[i]}.</span>
                  <span dir={jawiMode ? "rtl" : undefined} lang={jawiMode ? "ms-Arab" : undefined}>{jawiMode ? rumiToJawi(opt) : opt}</span>
                </button>
              );
            })}
          </div>
        )}

        {mode === "latihan" && checked && (
          <div className={`mt-4 rounded-2xl px-4 py-3 text-sm leading-relaxed ${correctNow ? "bg-emerald-50" : "bg-amber-50"}`} role="status">
            <p className="font-bold">{correctNow ? t.correctMsg : t.wrongMsg}</p>
            <p className="mt-1">{q.explain}</p>
          </div>
        )}
      </div>

      <div className="mt-4 grid gap-2">
        {mode === "latihan" ? (
          !checked ? (
            <button
              onClick={check}
              disabled={q.items ? order.length !== q.items.length : picked === null}
              className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white disabled:opacity-40"
            >
              {q.items ? t.orderCheck : t.checkAnswer}
            </button>
          ) : (
            <>
              {!correctNow && (
                <button
                  onClick={() => {
                    setChecked(false);
                    setPicked(null);
                    setOrder([]);
                  }}
                  className="font-display rounded-2xl bg-[var(--gold)] px-4 py-3 text-lg font-bold text-[#4a3200]"
                >
                  {t.tryAgain}
                </button>
              )}
              <button onClick={next} className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white">
                {isLast ? t.finishBtn : t.nextBtn}
              </button>
            </>
          )
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setIdx(Math.max(0, idx - 1))}
              disabled={idx === 0}
              className="font-display rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-base font-bold disabled:opacity-40"
            >
              ←
            </button>
            {isLast ? (
              <button onClick={finishSim} className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3 text-base font-bold text-white">
                {t.finishBtn}
              </button>
            ) : (
              <button onClick={() => setIdx(idx + 1)} className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3 text-base font-bold text-white">
                {t.nextBtn}
              </button>
            )}
          </div>
        )}
        <button onClick={onQuit} className="text-sm font-bold text-[var(--dim)]" aria-label={t.quitAria}>
          {t.quit}
        </button>
      </div>
    </div>
  );
}

function ResultCard({
  title,
  results,
  lang,
  extra,
  pctOverride,
  onBack,
}: {
  title: string;
  results: { subject: string; topic: string; correct: boolean }[];
  lang: Lang;
  extra?: string;
  pctOverride?: number;
  onBack: () => void;
}) {
  const t = STR[lang];
  const c = results.filter((r) => r.correct).length;
  const pct = pctOverride ?? (results.length ? Math.round((c / results.length) * 100) : 0);
  return (
    <div className="pop-in mt-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-sm">
      <p className="font-display text-lg font-bold text-[var(--dim)]">{title}</p>
      <p className="font-display mt-2 text-6xl font-bold text-[var(--accent)]">{pct}%</p>
      <p className="mt-1 text-base font-semibold">{t.latihScore(c, results.length, pct)}</p>
      {extra && <p className="mt-3 rounded-2xl bg-[var(--sand)] px-4 py-3 text-sm leading-relaxed">{extra}</p>}
      <button onClick={onBack} className="font-display mt-5 w-full rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white">
        {t.backBtn}
      </button>
    </div>
  );
}

// ── Pemain kertas bertulis UPKK (75 minit, 70 markah, Bahagian A–D) ────────
function ExamPlayer({
  subject,
  paper,
  lang,
  jawiMode,
  onDone,
  onQuit,
  initial,
  onProgress,
}: {
  subject: UpkkSubjectId;
  paper: PaperItem[];
  lang: Lang;
  jawiMode: boolean;
  onDone: (marks: number, results: { subject: string; topic: string; correct: boolean }[]) => void;
  onQuit: () => void;
  initial?: { answers: (number | string[] | null)[]; written: string[]; selfMarks: (number | null)[]; secondsLeft: number };
  onProgress?: (d: { answers: (number | string[] | null)[]; written: string[]; selfMarks: (number | null)[]; secondsLeft: number }) => void;
}) {
  const t = STR[lang];
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | string[] | null)[]>(() => initial?.answers ?? paper.map(() => null));
  const [written, setWritten] = useState<string[]>(() => initial?.written ?? paper.map(() => ""));
  const [revealed, setRevealed] = useState<boolean[]>(() => paper.map(() => false));
  const [selfMarks, setSelfMarks] = useState<(number | null)[]>(() => initial?.selfMarks ?? paper.map(() => null));
  const [secondsLeft, setSecondsLeft] = useState(initial?.secondsLeft ?? 75 * 60);
  const doneRef = useRef(false);

  useEffect(() => {
    onProgress?.({ answers, written, selfMarks, secondsLeft });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, written, selfMarks]);

  const item = paper[idx];
  const shuffledItems = useMemo(() => (item?.items ? shuffle(item.items, idx + 11) : []), [item, idx]);
  const totalMarks = paper.reduce((a, i) => a + i.marks, 0);
  const answeredCount = paper.filter((it, i) => (it.kind === "short" ? selfMarks[i] !== null : answers[i] !== null && answers[i] !== undefined)).length;

  const submit = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    let marks = 0;
    const results = paper.map((it, i) => {
      if (it.kind === "short") {
        const m = selfMarks[i] ?? 0;
        marks += m;
        return { subject, topic: it.topic, correct: m === 2 };
      }
      const a = answers[i];
      const correct = it.items
        ? Array.isArray(a) && a.length === it.items.length && a.every((v, j) => v === it.items![j])
        : a === it.answer;
      if (correct) marks += it.marks;
      return { subject, topic: it.topic, correct };
    });
    onDone(marks, results);
  };

  useEffect(() => {
    if (secondsLeft <= 0) {
      submit();
      return;
    }
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft]);

  if (!item) return null;
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const sectionMarks = paper.filter((i) => i.section === item.section).reduce((a, i) => a + i.marks, 0);
  const sectionIdx = paper.filter((i, j) => i.section === item.section && j <= idx).length;
  const sectionTotal = paper.filter((i) => i.section === item.section).length;
  const txt = (s: string) => (jawiMode ? rumiToJawi(s) : s);

  const setAns = (v: number | string[]) => {
    const next = [...answers];
    next[idx] = v;
    setAnswers(next);
    sfxTap();
  };

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-xl font-bold">
          {t.simSection(item.section)} · {sectionIdx}/{sectionTotal}
        </h2>
        <span className="rounded-full bg-[var(--sand)] px-3 py-1 text-sm font-bold" aria-label={t.timeLeftAria}>
          ⏱ {mm}:{ss}
        </span>
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--sand)]" role="progressbar" aria-label={t.progressAria} aria-valuenow={idx + 1} aria-valuemax={paper.length}>
        <div className="h-full bg-[var(--accent)] transition-all" style={{ width: `${((idx + 1) / paper.length) * 100}%` }} />
      </div>
      <p className="mt-1 text-xs font-semibold text-[var(--dim)]">
        {idx + 1} / {paper.length} · {t.simMarks(item.marks, sectionMarks)} · {t.simAnswered(answeredCount, paper.length)}
      </p>

      <div className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
        <p className="text-base leading-relaxed font-semibold whitespace-pre-line" dir={jawiMode ? "rtl" : undefined} lang={jawiMode ? "ms-Arab" : undefined}>
          {txt(item.prompt)}
        </p>

        {item.kind === "short" ? (
          <div className="mt-4">
            <textarea
              value={written[idx] ?? ""}
              onChange={(e) => {
                const next = [...written];
                next[idx] = e.target.value;
                setWritten(next);
              }}
              placeholder={t.simWriteAnswer}
              rows={3}
              className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-base"
              aria-label={t.simWriteAnswer}
            />
            {!revealed[idx] ? (
              <button
                onClick={() => {
                  const next = [...revealed];
                  next[idx] = true;
                  setRevealed(next);
                }}
                className="font-display mt-3 w-full rounded-2xl bg-[var(--gold)] px-4 py-3 text-base font-bold text-[#4a3200]"
              >
                {t.simShowSkema}
              </button>
            ) : (
              <div className="mt-3 rounded-2xl bg-[var(--sand)] px-4 py-3 text-sm leading-relaxed">
                <p className="font-bold">{t.simSkema}</p>
                <p className="mt-1">{item.skema}</p>
                <p className="mt-3 font-bold">{t.simSelfMark}</p>
                <div className="mt-2 grid gap-2">
                  {[t.simMark0, t.simMark1, t.simMark2].map((label, m) => (
                    <button
                      key={m}
                      onClick={() => {
                        const next = [...selfMarks];
                        next[idx] = m;
                        setSelfMarks(next);
                        sfxTap();
                      }}
                      aria-pressed={selfMarks[idx] === m}
                      className={`rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-semibold ${selfMarks[idx] === m ? "border-[var(--accent)] bg-emerald-50" : "border-[var(--border)] bg-white"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : item.items ? (
          <div className="mt-4">
            <p className="text-sm text-[var(--dim)]">{t.orderHint}</p>
            <div className="mt-2 flex flex-wrap gap-2" aria-label={t.tileChoicesAria}>
              {shuffledItems.map((it2) => {
                const cur = (answers[idx] as string[] | null) ?? [];
                const used = cur.includes(it2);
                return (
                  <button
                    key={it2}
                    disabled={used}
                    onClick={() => setAns([...cur, it2])}
                    className={`rounded-2xl border px-3 py-2 text-sm font-semibold ${used ? "border-[var(--border)] bg-[var(--sand)] opacity-40" : "border-[var(--border)] bg-white"}`}
                  >
                    <span dir={jawiMode ? "rtl" : undefined} lang={jawiMode ? "ms-Arab" : undefined}>{txt(it2)}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-3 min-h-10 rounded-2xl bg-[var(--sand)] px-3 py-2 text-sm" aria-label={t.yourAnswerAria}>
              {((answers[idx] as string[] | null) ?? []).map((o, i) => (
                <span key={i} className="mr-2 inline-block rounded-full bg-white px-2 py-0.5 font-semibold">
                  {i + 1}. {txt(o)}
                </span>
              ))}
            </div>
            <button onClick={() => setAns([])} className="mt-2 text-sm font-bold text-[var(--coral)]">
              {t.orderClear}
            </button>
          </div>
        ) : (
          <div className="mt-4 grid gap-2">
            {(item.options ?? []).map((opt, i) => (
              <button
                key={i}
                onClick={() => setAns(i)}
                aria-pressed={answers[idx] === i}
                className={`rounded-2xl border-2 px-4 py-3 text-left text-base font-semibold ${answers[idx] === i ? "border-[var(--accent)] bg-emerald-50" : "border-[var(--border)] bg-white"}`}
              >
                <span className="mr-2 font-bold text-[var(--dim)]">{"ABCD"[i]}.</span>
                <span dir={jawiMode ? "rtl" : undefined} lang={jawiMode ? "ms-Arab" : undefined}>{txt(opt)}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button onClick={() => setIdx(Math.max(0, idx - 1))} disabled={idx === 0} className="font-display rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-base font-bold disabled:opacity-40">
          ←
        </button>
        {idx === paper.length - 1 ? (
          <button onClick={submit} className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3 text-base font-bold text-white">
            {t.simSubmit}
          </button>
        ) : (
          <button onClick={() => setIdx(idx + 1)} className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3 text-base font-bold text-white">
            {t.nextBtn}
          </button>
        )}
      </div>
      {idx < paper.length - 1 && (
        <button onClick={submit} className="font-display mt-2 w-full rounded-2xl bg-[var(--gold)] px-4 py-3 text-base font-bold text-[#4a3200]">
          {t.simSubmit} ({t.simAnswered(answeredCount, paper.length)})
        </button>
      )}
      <p className="mt-2 text-center text-xs text-[var(--dim)]">{t.simMarks(totalMarks, totalMarks)}</p>
      <button onClick={onQuit} className="mt-1 w-full text-sm font-bold text-[var(--dim)]" aria-label={t.quitAria}>
        {t.quit}
      </button>
    </div>
  );
}

// ── Nota Pantas ─────────────────────────────────────────────────────────────
export function NotaView({ subject, lang, onClose }: { subject: UpkkSubjectId; lang: Lang; onClose: () => void }) {
  const t = STR[lang];
  const nota = notaFor(subject);
  const subj = UPKK_SUBJECTS.find((s) => s.id === subject);
  const sections = lang === "en" ? nota.en : nota.sections;
  return (
    <div className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm" data-nota={subject}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-wide text-[var(--dim)]">{t.notaTitle} · {nota.code}</p>
          <h3 className="font-display text-xl font-bold" style={{ color: subj?.color }}>{subj ? subjLabel(subj, lang) : nota.label}</h3>
        </div>
        <button onClick={onClose} className="shrink-0 rounded-full bg-[var(--sand)] px-3 py-1.5 text-sm font-bold" aria-label={t.notaClose}>
          {t.notaClose}
        </button>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{lang === "en" ? nota.introEn : nota.intro}</p>
      {sections.map((sec) => (
        <div key={sec.h} className="mt-4">
          <h4 className="font-display text-base font-bold">{sec.h}</h4>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm leading-relaxed">
            {sec.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </div>
      ))}
      {nota.table && lang !== "en" && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                {nota.table.head.map((h) => (
                  <th key={h} className="border border-[var(--border)] bg-[var(--accent)] px-2 py-1.5 text-left font-bold text-white">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {nota.table.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j} className="border border-[var(--border)] px-2 py-1.5">{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-4 text-center text-sm font-bold text-[var(--accent)]">{t.notaThenLatih}</p>
    </div>
  );
}

// ── Latih Tubi ──────────────────────────────────────────────────────────────
export function LatihView({
  progress,
  persist,
  lang,
  initialSubject,
  initialTopic,
  onSimStateChange,
  resumeSim,
}: {
  progress: Progress;
  persist: Persist;
  lang: Lang;
  initialSubject?: string;
  initialTopic?: string;
  onSimStateChange?: (active: boolean) => void;
  resumeSim?: boolean;
}) {
  const t = STR[lang];
  const [subject, setSubject] = useState<UpkkSubjectId | null>((initialSubject as UpkkSubjectId) ?? null);
  const [topic, setTopic] = useState<string>(initialTopic ?? "all");
  const [playing, setPlaying] = useState<{ mode: "latihan" | "simulasi"; questions: DrillQ[]; title: string } | null>(null);
  const [exam, setExam] = useState<{ subject: UpkkSubjectId; paper: PaperItem[]; seed: number; initial?: { answers: (number | string[] | null)[]; written: string[]; selfMarks: (number | null)[]; secondsLeft: number } } | null>(null);
  const [jawiMode, setJawiMode] = useState(false);
  const [showNota, setShowNota] = useState(false);
  const [result, setResult] = useState<{ results: { subject: string; topic: string; correct: boolean }[]; sim: boolean; marks?: number } | null>(null);

  useEffect(() => {
    if (initialSubject) setSubject(initialSubject as UpkkSubjectId);
    if (initialTopic) setTopic(initialTopic);
  }, [initialSubject, initialTopic]);

  // Kunci e-UPKK AI semasa kertas simulasi sedang berjalan. Tiada
  // pembersihan "false" semasa nyahpasang: jika pemain berpindah ke
  // sembang, kunci kekal sehingga mereka kembali ke Latih Tubi
  // (kesan ini melaporkan false semula apabila exam kosong).
  useEffect(() => {
    onSimStateChange?.(!!exam);
  }, [exam, onSimStateChange]);

  const startLatihan = () => {
    if (!subject) return;
    const pool = upkkQuestionsFor(subject, topic === "all" ? undefined : topic);
    const qs = shuffle(pool, Date.now() % 100000).slice(0, 10).map(toDrill);
    const subj = UPKK_SUBJECTS.find((s) => s.id === subject);
    persist({ ...progress, latihDraft: { subject, topic, answered: 0, total: qs.length, date: todayISO() } });
    setPlaying({ mode: "latihan", questions: qs, title: subj ? subjLabel(subj, lang) : "" });
  };

  const startSim = (subj: UpkkSubjectId, resume?: boolean) => {
    const draft = resume ? progress.simDraft : null;
    const seed = draft && draft.subject === subj ? draft.seed : Date.now() % 100000;
    const paper = buildUpkkPaper(subj, seed);
    persist({
      ...progress,
      simDraft: {
        subject: subj,
        seed,
        answers: draft?.answers ?? paper.map(() => null),
        written: draft?.written ?? paper.map(() => ""),
        selfMarks: draft?.selfMarks ?? paper.map(() => null),
        secondsLeft: draft?.secondsLeft ?? 75 * 60,
        date: todayISO(),
      },
    });
    setExam({
      subject: subj,
      paper,
      seed,
      initial: draft
        ? { answers: draft.answers, written: draft.written, selfMarks: draft.selfMarks, secondsLeft: draft.secondsLeft }
        : undefined,
    });
  };

  useEffect(() => {
    if (resumeSim && progress.simDraft && !exam) {
      startSim(progress.simDraft.subject as UpkkSubjectId, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeSim]);

  const doneExam = (marks: number, results: { subject: string; topic: string; correct: boolean }[]) => {
    const total = exam?.paper.reduce((a, i) => a + i.marks, 0) ?? 70;
    const pct = total ? Math.round((marks / total) * 100) : 0;
    const band = gradeBand(pct);
    let next = recordDrill(progress, results, "simulasi", marks);
    next = {
      ...next,
      upkk: {
        ...next.upkk,
        simPlays: next.upkk.simPlays + 1,
        simPass: next.upkk.simPass + (band.pass ? 1 : 0),
        simBest: Math.max(next.upkk.simBest ?? 0, pct),
      },
    };
    next = { ...next, simDraft: null };
    persist(next);
    sfxComplete();
    setExam(null);
    setResult({ results, sim: true, marks });
  };

  const done = (results: { subject: string; topic: string; correct: boolean }[]) => {
    const c = results.filter((r) => r.correct).length;
    let next = recordDrill(progress, results, "latihan", c * 5);
    next = { ...next, latihDraft: null, upkk: { ...next.upkk, latihanPlays: next.upkk.latihanPlays + 1 } };
    persist(next);
    sfxComplete();
    setPlaying(null);
    setResult({ results, sim: false });
  };

  if (exam) {
    return (
      <ExamPlayer
        subject={exam.subject}
        paper={exam.paper}
        lang={lang}
        jawiMode={jawiMode || exam.subject === "jawi"}
        onDone={doneExam}
        onQuit={() => setExam(null)}
        initial={exam.initial}
        onProgress={(d) =>
          persist({
            ...progress,
            simDraft: { subject: exam.subject, seed: exam.seed, answers: d.answers, written: d.written, selfMarks: d.selfMarks, secondsLeft: d.secondsLeft, date: todayISO() },
          })
        }
      />
    );
  }
  if (playing) {
    return (
      <DrillPlayer
        title={playing.title}
        questions={playing.questions}
        mode={playing.mode}
        lang={lang}
        jawiMode={jawiMode}
        onDone={done}
        onQuit={() => setPlaying(null)}
        onProgress={(answeredCount, total) => {
          if (subject) persist({ ...progress, latihDraft: { subject, topic, answered: answeredCount, total, date: todayISO() } });
        }}
      />
    );
  }
  if (result) {
    const c = result.results.filter((r) => r.correct).length;
    const pct = result.sim && result.marks !== undefined ? Math.round((result.marks / 70) * 100) : result.results.length ? Math.round((c / result.results.length) * 100) : 0;
    const band = gradeBand(pct);
    return (
      <ResultCard
        title={result.sim ? t.latihModeSim : t.latihDone}
        results={result.results}
        lang={lang}
        pctOverride={result.sim ? pct : undefined}
        extra={
          result.sim
            ? `${t.simMarks(result.marks ?? 0, 70)} · ${t.simGrade(band.grade)} — ${band.pass ? t.simPass : t.simFail}`
            : undefined
        }
        onBack={() => setResult(null)}
      />
    );
  }

  const subj = UPKK_SUBJECTS.find((s) => s.id === subject);
  return (
    <div className="mt-4">
      <h2 className="font-display text-2xl font-bold">{t.latihTitle}</h2>
      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{t.latihIntro}</p>
      {progress.upkk.simBest !== null && <p className="mt-2 text-sm font-bold">{t.simBest(progress.upkk.simBest)}</p>}

      <h3 className="font-display mt-5 text-lg font-bold">{t.latihPickSubject}</h3>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {UPKK_SUBJECTS.map((s) => {
          const stat = progress.upkk.subjects[s.id];
          const pct = stat && stat.total ? Math.round((stat.correct / stat.total) * 100) : null;
          return (
            <button
              key={s.id}
              onClick={() => {
                setSubject(s.id);
                setTopic("all");
                setShowNota(false);
                sfxTap();
              }}
              aria-pressed={subject === s.id}
              className={`rounded-3xl border-2 p-3 text-left ${subject === s.id ? "border-[var(--accent)] bg-emerald-50" : "border-[var(--border)] bg-white"}`}
            >
              <span className="font-display block text-base font-bold" style={{ color: s.color }}>
                {subjLabel(s, lang)}
              </span>
              <span className="text-xs text-[var(--dim)]">{t.latihQuestions(UPKK_QUESTIONS.filter((q) => q.subject === s.id).length)}</span>
              {pct !== null && <span className="mt-1 block text-xs font-bold">{pct}%</span>}
            </button>
          );
        })}
      </div>

      {subj && (
        <div className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setTopic("all")}
              aria-pressed={topic === "all"}
              className={`rounded-full px-3 py-1.5 text-sm font-bold ${topic === "all" ? "bg-[var(--accent)] text-white" : "bg-[var(--sand)]"}`}
            >
              {t.latihAllTopics}
            </button>
            {subj.topics.map((tp) => (
              <button
                key={tp.id}
                onClick={() => setTopic(tp.id)}
                aria-pressed={topic === tp.id}
                className={`rounded-full px-3 py-1.5 text-sm font-bold ${topic === tp.id ? "bg-[var(--accent)] text-white" : "bg-[var(--sand)]"}`}
              >
                {tp.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              setShowNota(!showNota);
              sfxTap();
            }}
            aria-expanded={showNota}
            className="font-display mt-4 w-full rounded-2xl border-2 border-[var(--accent)] bg-white px-4 py-3 text-base font-bold text-[var(--accent)]"
          >
            {t.notaRead} — {subjLabel(subj, lang)}
          </button>
          <p className="mt-1 text-center text-xs text-[var(--dim)]">{t.notaIntro}</p>
          <button onClick={startLatihan} className="font-display mt-3 w-full rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white">
            {t.latihModeLatihan} — {t.latihStart}
          </button>
          <p className="mt-1 text-center text-xs text-[var(--dim)]">{t.latihModeLatihanDesc}</p>
        </div>
      )}

      {subj && showNota && <NotaView subject={subj.id} lang={lang} onClose={() => setShowNota(false)} />}

      <div className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-display text-base font-bold">{t.jawiMode}</p>
            <p className="text-xs text-[var(--dim)]">{t.jawiModeDesc}</p>
          </div>
          <button
            onClick={() => setJawiMode(!jawiMode)}
            aria-pressed={jawiMode}
            className={`font-display shrink-0 rounded-full px-4 py-2 text-sm font-bold ${jawiMode ? "bg-[var(--accent)] text-white" : "bg-[var(--sand)]"}`}
          >
            {jawiMode ? "جاوي ✓" : "Rumi"}
          </button>
        </div>
      </div>

      <div className="mt-4 rounded-3xl bg-[var(--accent-dark)] p-5 text-white shadow">
        <p className="font-display text-xl font-bold">{t.latihModeSim}</p>
        <p className="mt-1 text-sm text-emerald-100">{t.latihModeSimDesc}</p>
        <p className="mt-3 text-sm font-bold">{t.simPaperPick}</p>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {WRITTEN_SUBJECTS.map((sid) => {
            const s = UPKK_SUBJECTS.find((x) => x.id === sid);
            return (
              <button key={sid} onClick={() => startSim(sid)} className="font-display rounded-2xl bg-[var(--gold)] px-3 py-2.5 text-sm font-bold text-[#4a3200]">
                {s ? subjLabel(s, lang) : sid}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-emerald-100">{t.simPaperDesc}</p>
      </div>
    </div>
  );
}

function subjLabel(s: { label: string; labelEn: string; labelJw: string }, lang: Lang): string {
  return lang === "en" ? s.labelEn : lang === "jw" ? s.labelJw : s.label;
}

function toDrill(q: UpkkQuestion): DrillQ {
  return { id: q.id, subject: q.subject, topic: q.topic, prompt: q.prompt, options: q.options, answer: q.answer, items: q.items, explain: q.explain };
}

// ── Hafazan ─────────────────────────────────────────────────────────────────
export function HafazanView({ progress, persist, lang, initialSurah }: { progress: Progress; persist: Persist; lang: Lang; initialSurah?: string }) {
  const t = STR[lang];
  const [tab, setTab] = useState<"surah" | "doa">("surah");
  const [openId, setOpenId] = useState<string | null>(initialSurah ?? null);
  const [mode, setMode] = useState<"dengar" | "lengkap" | "susun" | "semak">("dengar");

  useEffect(() => {
    if (initialSurah) {
      setTab("surah");
      setOpenId(initialSurah);
    }
  }, [initialSurah]);

  const onAyatReached = (id: string, n: number) => {
    const cur = progress.hafazan.surah[id] ?? { status: "belum" as const, repeats: 0, best: 0 };
    const reached = Math.max(cur.lastAyat ?? 0, n);
    if (reached === (cur.lastAyat ?? 0) && cur.status !== "belum") return;
    persist({
      ...progress,
      hafazan: {
        ...progress.hafazan,
        surah: { ...progress.hafazan.surah, [id]: { ...cur, status: cur.status === "hafal" ? "hafal" : "sedang", lastAyat: reached } },
      },
    });
  };

  const surah = openId ? surahById(openId) : undefined;
  const hafalCount = SURAHS.filter((s) => progress.hafazan.surah[s.id]?.status === "hafal").length;

  const setStatus = (id: string, status: "sedang" | "hafal", isDoa = false) => {
    const bucket = isDoa ? "doa" : "surah";
    const cur = progress.hafazan[bucket][id] ?? { status: "belum" as const, repeats: 0, best: 0 };
    persist({
      ...progress,
      hafazan: {
        ...progress.hafazan,
        [bucket]: { ...progress.hafazan[bucket], [id]: { ...cur, status } },
      },
      sessions: [...progress.sessions, { date: todayISO(), mode: "hafazan", correct: status === "hafal" ? 1 : 0, total: 1 }].slice(-200),
    });
    sfxTap();
  };

  const addRepeat = (id: string, isDoa = false) => {
    const bucket = isDoa ? "doa" : "surah";
    const cur = progress.hafazan[bucket][id] ?? { status: "belum" as const, repeats: 0, best: 0 };
    persist({
      ...progress,
      hafazan: {
        ...progress.hafazan,
        [bucket]: {
          ...progress.hafazan[bucket],
          [id]: { ...cur, repeats: cur.repeats + 1, status: cur.status === "hafal" ? "hafal" : "sedang" },
        },
      },
    });
  };

  if (surah) {
    return (
      <div className="mt-4">
        <button onClick={() => setOpenId(null)} className="text-sm font-bold text-[var(--dim)]">
          ← {t.backBtn}
        </button>
        <h2 className="font-display mt-2 text-2xl font-bold">
          {surah.name} <span className="text-lg text-[var(--dim)]">({surah.nameJw})</span>
        </h2>
        <p className="text-sm text-[var(--dim)]">{surah.note}</p>
        <div className="mt-3 grid grid-cols-4 gap-1.5">
          {(
            [
              ["dengar", t.hafazanDengar],
              ["lengkap", t.hafazanLengkap],
              ["susun", t.hafazanSusun],
              ["semak", t.hafazanSemak],
            ] as const
          ).map(([m, label]) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              className={`font-display rounded-xl px-2 py-2 text-sm font-bold ${mode === m ? "bg-[var(--accent)] text-white" : "border border-[var(--border)] bg-white text-[var(--dim)]"}`}
            >
              {label}
            </button>
          ))}
        </div>
        {mode === "dengar" && <HafazanDengar surah={surah} progress={progress} addRepeat={addRepeat} lang={lang} onAyatReached={onAyatReached} />}
        {mode === "lengkap" && <HafazanLengkap surah={surah} progress={progress} persist={persist} lang={lang} onAyatReached={onAyatReached} />}
        {mode === "susun" && <HafazanSusun surah={surah} progress={progress} persist={persist} lang={lang} onAyatReached={onAyatReached} />}
        {mode === "semak" && <HafazanSemak surah={surah} setStatus={setStatus} lang={lang} onAyatReached={onAyatReached} />}
      </div>
    );
  }

  return (
    <div className="mt-4">
      <h2 className="font-display text-2xl font-bold">{t.hafazanTitle}</h2>
      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{t.hafazanIntro}</p>
      <p className="mt-2 text-sm font-bold">{t.hafazanDoneLine(hafalCount, SURAHS.length)}</p>
      <div className="mt-3 grid grid-cols-2 gap-1.5">
        <button onClick={() => setTab("surah")} aria-pressed={tab === "surah"} className={`font-display rounded-xl px-2 py-2 text-sm font-bold ${tab === "surah" ? "bg-[var(--accent)] text-white" : "border border-[var(--border)] bg-white text-[var(--dim)]"}`}>
          {t.hafazanSurah}
        </button>
        <button onClick={() => setTab("doa")} aria-pressed={tab === "doa"} className={`font-display rounded-xl px-2 py-2 text-sm font-bold ${tab === "doa" ? "bg-[var(--accent)] text-white" : "border border-[var(--border)] bg-white text-[var(--dim)]"}`}>
          {t.hafazanDoa}
        </button>
      </div>
      {tab === "surah" ? (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {SURAHS.map((s) => {
            const st = progress.hafazan.surah[s.id]?.status ?? "belum";
            return (
              <button key={s.id} onClick={() => setOpenId(s.id)} className="rounded-3xl border border-[var(--border)] bg-white p-4 text-left shadow-sm">
                <span className="font-display block text-lg font-bold">{s.name}</span>
                <span className="text-sm text-[var(--dim)]">
                  {s.ayatCount} ayat · {st === "hafal" ? t.statusHafal : st === "sedang" ? t.statusSedang : t.statusBelum}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="mt-3 grid gap-3">
          {DOA_HARIAN.map((d) => {
            const st = progress.hafazan.doa[d.id]?.status ?? "belum";
            const reps = progress.hafazan.doa[d.id]?.repeats ?? 0;
            return (
              <div key={d.id} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
                <p className="font-display text-lg font-bold">{d.title}</p>
                <p className="text-xs font-semibold text-[var(--dim)]">{d.when}</p>
                <p dir="rtl" lang="ar" className="mt-2 text-right text-2xl leading-loose">
                  {d.arab}
                </p>
                <p className="mt-1 text-sm italic">{d.rumi}</p>
                <p className="mt-1 text-sm text-[var(--dim)]">{d.meaning}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button onClick={() => speakArabic(d.arab)} className="rounded-full bg-[var(--accent)] px-3 py-1.5 text-sm font-bold text-white">
                    🔊 {t.hafazanListen}
                  </button>
                  <button onClick={() => addRepeat(d.id, true)} className="rounded-full bg-[var(--sand)] px-3 py-1.5 text-sm font-bold">
                    {t.hafazanRepeatBtn} · {t.hafazanRepeat(reps)}
                  </button>
                  <button onClick={() => setStatus(d.id, "hafal", true)} className="rounded-full bg-[var(--gold)] px-3 py-1.5 text-sm font-bold text-[#4a3200]">
                    {st === "hafal" ? t.statusHafal : t.hafazanMarkHafal}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function HafazanDengar({ surah, progress, addRepeat, lang, onAyatReached }: { surah: Surah; progress: Progress; addRepeat: (id: string) => void; lang: Lang; onAyatReached?: (id: string, n: number) => void }) {
  const t = STR[lang];
  const reps = progress.hafazan.surah[surah.id]?.repeats ?? 0;
  useEffect(() => {
    onAyatReached?.(surah.id, surah.ayatCount);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [surah.id]);
  return (
    <div className="mt-3 grid gap-3">
      {surah.ayat.map((a, i) => (
        <div key={i} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
          <p className="text-xs font-bold text-[var(--dim)]">{t.hafazanAyatOf(i + 1, surah.ayatCount)}</p>
          <p dir="rtl" lang="ar" className="mt-1 text-right text-3xl leading-loose">
            {a.arab}
          </p>
          <p className="mt-1 text-sm italic">{a.rumi}</p>
          <p className="mt-1 text-sm text-[var(--dim)]">{a.meaning}</p>
          <button onClick={() => speakArabic(a.arab)} className="mt-2 rounded-full bg-[var(--accent)] px-3 py-1.5 text-sm font-bold text-white">
            🔊 {t.hafazanListen}
          </button>
        </div>
      ))}
      <button onClick={() => addRepeat(surah.id)} className="font-display rounded-2xl bg-[var(--gold)] px-4 py-3 text-lg font-bold text-[#4a3200]">
        {t.hafazanRepeatBtn} · {t.hafazanRepeat(reps)}
      </button>
    </div>
  );
}

function HafazanLengkap({ surah, progress, persist, lang, onAyatReached }: { surah: Surah; progress: Progress; persist: Persist; lang: Lang; onAyatReached?: (id: string, n: number) => void }) {
  const t = STR[lang];
  const [hide, setHide] = useState<"word" | "half" | "full">("word");
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    onAyatReached?.(surah.id, idx + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const ayat = surah.ayat[idx];
  const nextAyat = surah.ayat[idx + 1];
  const options = useMemo(() => {
    if (!nextAyat) return [];
    const others = shuffle(surah.ayat.filter((a) => a.arab !== nextAyat.arab), idx + 3).slice(0, 3);
    return shuffle([nextAyat, ...others], idx + 7);
  }, [surah, idx, nextAyat]);

  if (done || !ayat) {
    const total = surah.ayatCount - 1;
    return (
      <div className="pop-in mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-sm">
        <p className="font-display text-4xl font-bold text-[var(--accent)]">
          {score}/{total}
        </p>
        <p className="mt-1 font-semibold">{t.latihScore(score, total, total ? Math.round((score / total) * 100) : 0)}</p>
        <button
          onClick={() => {
            setIdx(0);
            setScore(0);
            setDone(false);
            setPicked(null);
          }}
          className="font-display mt-4 w-full rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white"
        >
          {t.playAgain}
        </button>
      </div>
    );
  }

  const words = ayat.arab.split(/\s+/);
  const shown =
    hide === "word" ? [...words.slice(0, -1), "……"].join(" ") : hide === "half" ? [...words.slice(0, Math.ceil(words.length / 2)), "……"].join(" ") : "……";

  const pick = (arab: string) => {
    if (picked) return;
    setPicked(arab);
    const ok = arab === nextAyat?.arab;
    if (ok) {
      setScore(score + 1);
      sfxCorrect();
    } else sfxWrong();
    mascotForAnswer(ok);
    haptic(ok ? "correct" : "wrong");
    const cur = progress.hafazan.surah[surah.id] ?? { status: "belum" as const, repeats: 0, best: 0 };
    persist({
      ...recordDrill(progress, [{ subject: "quran", topic: "hafazan", correct: ok }], "hafazan", ok ? 5 : 0),
      hafazan: {
        ...progress.hafazan,
        surah: { ...progress.hafazan.surah, [surah.id]: { ...cur, status: cur.status === "hafal" ? "hafal" : "sedang" } },
      },
    });
  };

  return (
    <div className="mt-3">
      <div className="grid grid-cols-3 gap-1.5">
        {(
          [
            ["word", t.hafazanHideWord],
            ["half", t.hafazanHideHalf],
            ["full", t.hafazanHideFull],
          ] as const
        ).map(([h, label]) => (
          <button key={h} onClick={() => setHide(h)} aria-pressed={hide === h} className={`rounded-xl px-2 py-2 text-xs font-bold ${hide === h ? "bg-[var(--accent)] text-white" : "border border-[var(--border)] bg-white text-[var(--dim)]"}`}>
            {label}
          </button>
        ))}
      </div>
      <div className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
        <p className="text-xs font-bold text-[var(--dim)]">{t.hafazanAyatOf(idx + 1, surah.ayatCount)}</p>
        <p dir="rtl" lang="ar" className="mt-1 text-right text-3xl leading-loose">
          {shown}
        </p>
        <p className="mt-2 font-semibold">{t.hafazanNextAyat}</p>
        <div className="mt-3 grid gap-2">
          {options.map((o) => (
            <button
              key={o.arab}
              disabled={!!picked}
              onClick={() => pick(o.arab)}
              className={`rounded-2xl border-2 px-4 py-3 text-right ${picked && o.arab === nextAyat?.arab ? "border-[var(--accent)] bg-emerald-50" : picked === o.arab ? "border-[var(--coral)] bg-red-50" : "border-[var(--border)] bg-white"}`}
            >
              <span dir="rtl" lang="ar" className="block text-xl leading-relaxed">
                {o.arab}
              </span>
              <span className="block text-left text-xs text-[var(--dim)]">{o.rumi}</span>
            </button>
          ))}
        </div>
        {picked && (
          <button
            onClick={() => {
              if (idx + 1 >= surah.ayatCount - 1) setDone(true);
              else {
                setIdx(idx + 1);
                setPicked(null);
              }
            }}
            className="font-display mt-4 w-full rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white"
          >
            {t.nextBtn}
          </button>
        )}
      </div>
    </div>
  );
}

function HafazanSusun({ surah, progress, persist, lang, onAyatReached }: { surah: Surah; progress: Progress; persist: Persist; lang: Lang; onAyatReached?: (id: string, n: number) => void }) {
  const t = STR[lang];
  const [order, setOrder] = useState<number[]>([]);
  useEffect(() => {
    if (order.length > 0) onAyatReached?.(surah.id, order.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order]);
  const [checked, setChecked] = useState(false);
  const shuffledIdx = useMemo(() => shuffle(surah.ayat.map((_, i) => i), surah.id.length * 13 + 5), [surah]);
  const correct = order.length === surah.ayatCount && order.every((v, i) => v === i);

  const check = () => {
    setChecked(true);
    if (correct) sfxCorrect();
    else sfxWrong();
    mascotForAnswer(correct);
    haptic(correct ? "win" : "wrong");
    if (correct) confettiBurst(document.activeElement instanceof HTMLElement ? document.activeElement : null);
    const cur = progress.hafazan.surah[surah.id] ?? { status: "belum" as const, repeats: 0, best: 0 };
    persist({
      ...recordDrill(progress, [{ subject: "quran", topic: "hafazan", correct }], "hafazan", correct ? 15 : 0),
      hafazan: {
        ...progress.hafazan,
        surah: { ...progress.hafazan.surah, [surah.id]: { ...cur, status: correct ? "hafal" : cur.status === "hafal" ? "hafal" : "sedang", best: Math.max(cur.best, correct ? 100 : 0) } },
      },
    });
  };

  return (
    <div className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
      <p className="text-sm text-[var(--dim)]">{t.orderHint}</p>
      <div className="mt-3 grid gap-2">
        {shuffledIdx.map((ai) => {
          const used = order.includes(ai);
          return (
            <button
              key={ai}
              disabled={used || checked}
              onClick={() => setOrder([...order, ai])}
              className={`rounded-2xl border-2 px-4 py-3 text-right ${used ? "border-[var(--border)] bg-[var(--sand)] opacity-40" : "border-[var(--border)] bg-white"}`}
            >
              <span dir="rtl" lang="ar" className="block text-xl leading-relaxed">
                {surah.ayat[ai]?.arab}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 min-h-10 rounded-2xl bg-[var(--sand)] px-3 py-2 text-sm">
        {order.map((ai, i) => (
          <span key={i} className="mr-2 inline-block rounded-full bg-white px-2 py-0.5 font-semibold">
            {i + 1}. {surah.ayat[ai]?.rumi.split(" ").slice(0, 3).join(" ")}…
          </span>
        ))}
      </div>
      {checked && (
        <p className={`mt-3 rounded-2xl px-4 py-3 text-sm font-bold ${correct ? "bg-emerald-50" : "bg-amber-50"}`} role="status">
          {correct ? t.correctMsg : t.wrongMsg}
        </p>
      )}
      <div className="mt-4 grid gap-2">
        {!checked ? (
          <>
            <button onClick={() => setOrder([])} className="text-sm font-bold text-[var(--coral)]">
              {t.orderClear}
            </button>
            <button onClick={check} disabled={order.length !== surah.ayatCount} className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white disabled:opacity-40">
              {t.orderCheck}
            </button>
          </>
        ) : (
          <button
            onClick={() => {
              setOrder([]);
              setChecked(false);
            }}
            className="font-display rounded-2xl bg-[var(--gold)] px-4 py-3 text-lg font-bold text-[#4a3200]"
          >
            {t.playAgain}
          </button>
        )}
      </div>
    </div>
  );
}

function HafazanSemak({ surah, setStatus, lang, onAyatReached }: { surah: Surah; setStatus: (id: string, s: "sedang" | "hafal") => void; lang: Lang; onAyatReached?: (id: string, n: number) => void }) {
  const t = STR[lang];
  const [revealed, setRevealed] = useState(0);
  const first = surah.ayat[0];
  return (
    <div className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
      <p className="text-xs font-bold text-[var(--dim)]">{t.hafazanAyatOf(1, surah.ayatCount)}</p>
      <p dir="rtl" lang="ar" className="mt-1 text-right text-3xl leading-loose">
        {first?.arab}
      </p>
      <p className="mt-2 text-sm text-[var(--dim)]">Baca surah ini dari ingatan. Tekan tunjuk jawapan untuk semak ayat demi ayat.</p>
      {surah.ayat.slice(1, 1 + revealed).map((a, i) => (
        <p key={i} dir="rtl" lang="ar" className="mt-2 text-right text-2xl leading-loose">
          {a.arab}
        </p>
      ))}
      <div className="mt-4 grid gap-2">
        {revealed < surah.ayatCount - 1 && (
          <button onClick={() => setRevealed(revealed + 1)} className="font-display rounded-2xl bg-[var(--sand)] px-4 py-3 text-base font-bold">
            {t.hafazanReveal} ({t.hafazanAyatOf(revealed + 2, surah.ayatCount)})
          </button>
        )}
        <button onClick={() => { onAyatReached?.(surah.id, surah.ayatCount); setStatus(surah.id, "hafal"); }} className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white">
          {t.hafazanMarkHafal}
        </button>
        <button onClick={() => setStatus(surah.id, "sedang")} className="font-display rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-base font-bold">
          {t.hafazanMarkSedang}
        </button>
      </div>
    </div>
  );
}

// ── Amali Solat ─────────────────────────────────────────────────────────────
export function AmaliView({ progress, persist, lang }: { progress: Progress; persist: Persist; lang: Lang }) {
  const t = STR[lang];
  const [tab, setTab] = useState<"wudhu" | "rukun" | "bacaan" | "betul" | "sort">("wudhu");
  const [playing, setPlaying] = useState<DrillQ[] | null>(null);
  const [result, setResult] = useState<{ subject: string; topic: string; correct: boolean }[] | null>(null);
  const [openBacaan, setOpenBacaan] = useState<string | null>(null);

  const start = (qs: DrillQ[]) => setPlaying(shuffle(qs, Date.now() % 100000).slice(0, 10));
  const amaliQs = AMALI_QUESTIONS.map((q): DrillQ => ({ id: q.id, subject: "amali", topic: q.topic, prompt: q.prompt, options: q.options, answer: q.answer, items: q.items, explain: q.explain }));

  if (playing) {
    return (
      <DrillPlayer
        title={t.amaliTitle}
        questions={playing}
        mode="latihan"
        lang={lang}
        onDone={(results) => {
          persist(recordDrill(progress, results, "amali", results.filter((r) => r.correct).length * 5));
          sfxComplete();
          setPlaying(null);
          setResult(results);
        }}
        onQuit={() => setPlaying(null)}
      />
    );
  }
  if (result) return <ResultCard title={t.latihDone} results={result} lang={lang} onBack={() => setResult(null)} />;

  return (
    <div className="mt-4">
      <h2 className="font-display text-2xl font-bold">{t.amaliTitle}</h2>
      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{t.amaliIntro}</p>
      <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-5">
        {(
          [
            ["wudhu", t.amaliWudhu],
            ["rukun", t.amaliRukun],
            ["bacaan", t.amaliBacaan],
            ["betul", t.amaliBetul],
            ["sort", t.amaliSort],
          ] as const
        ).map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} aria-pressed={tab === k} className={`font-display rounded-xl px-2 py-2 text-xs font-bold ${tab === k ? "bg-[var(--accent)] text-white" : "border border-[var(--border)] bg-white text-[var(--dim)]"}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === "wudhu" && (
        <div className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <ol className="grid gap-2">
            {WUDHU_STEPS.map((s, i) => (
              <li key={i} className="flex items-center gap-3 rounded-2xl bg-[var(--sand)] px-3 py-2 text-sm font-semibold">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-bold text-white">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
          <button onClick={() => start(amaliQs.filter((q) => q.topic === "wudhu"))} className="font-display mt-4 w-full rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white">
            {t.latihStart}
          </button>
        </div>
      )}

      {tab === "rukun" && (
        <div className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <ol className="grid gap-2">
            {RUKUN_SOLAT.map((r, i) => (
              <li key={i} className="rounded-2xl bg-[var(--sand)] px-3 py-2">
                <p className="text-sm font-bold">
                  {i + 1}. {r.name}
                </p>
                <p className="text-xs text-[var(--dim)]">{r.note}</p>
              </li>
            ))}
          </ol>
          <button onClick={() => start(amaliQs.filter((q) => q.topic === "rukun-solat"))} className="font-display mt-4 w-full rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white">
            {t.latihStart}
          </button>
        </div>
      )}

      {tab === "bacaan" && (
        <div className="mt-3 grid gap-2">
          {BACAAN_SOLAT.map((b) => (
            <div key={b.id} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
              <button onClick={() => setOpenBacaan(openBacaan === b.id ? null : b.id)} aria-expanded={openBacaan === b.id} className="font-display w-full text-left text-lg font-bold">
                {b.title}
              </button>
              {openBacaan === b.id && (
                <div>
                  <p dir="rtl" lang="ar" className="mt-2 text-right text-2xl leading-loose">
                    {b.arab}
                  </p>
                  <p className="mt-1 text-sm italic">{b.rumi}</p>
                  <p className="mt-1 text-sm text-[var(--dim)]">{b.meaning}</p>
                  <button onClick={() => speakArabic(b.arab)} className="mt-2 rounded-full bg-[var(--accent)] px-3 py-1.5 text-sm font-bold text-white">
                    🔊 {t.hafazanListen}
                  </button>
                </div>
              )}
            </div>
          ))}
          <button onClick={() => start(amaliQs.filter((q) => q.topic === "bacaan"))} className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white">
            {t.latihStart}
          </button>
        </div>
      )}

      {tab === "betul" && (
        <div className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <p className="text-sm leading-relaxed text-[var(--dim)]">Baca situasi, kenal kesilapan, dan pilih tindakan yang betul.</p>
          <button onClick={() => start(amaliQs.filter((q) => q.id.startsWith("am-s")))} className="font-display mt-3 w-full rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white">
            {t.latihStart}
          </button>
        </div>
      )}

      {tab === "sort" && (
        <div className="mt-3 grid gap-3">
          {[
            [t.amaliRukunWudhu, WUDHU_RUKUN],
            [t.amaliSunatWudhu, WUDHU_SUNAT],
            [t.amaliBatalWudhu, BATAL_WUDHU],
            [t.amaliSyaratSah, SYARAT_SAH_SOLAT],
            [t.amaliBatalSolat, BATAL_SOLAT],
          ].map(([title, list]) => (
            <div key={title as string} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
              <p className="font-display text-base font-bold">{title as string}</p>
              <ul className="mt-2 grid gap-1.5">
                {(list as string[]).map((x) => (
                  <li key={x} className="rounded-xl bg-[var(--sand)] px-3 py-1.5 text-sm font-semibold">
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <button onClick={() => start(amaliQs.filter((q) => q.topic === "batal-solat" || q.topic === "wudhu"))} className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white">
            {t.latihStart}
          </button>
        </div>
      )}
    </div>
  );
}

// ── Tajwid ──────────────────────────────────────────────────────────────────
export function TajwidView({ progress, persist, lang }: { progress: Progress; persist: Persist; lang: Lang }) {
  const t = STR[lang];
  const [tab, setTab] = useState<"makhraj" | "nun" | "mad" | "qalqalah">("makhraj");
  const [playing, setPlaying] = useState<DrillQ[] | null>(null);
  const [result, setResult] = useState<{ subject: string; topic: string; correct: boolean }[] | null>(null);

  const qs = TAJWID_QUESTIONS.map((q): DrillQ => ({ id: q.id, subject: "quran", topic: "tajwid", prompt: q.prompt, options: q.options, answer: q.answer, explain: q.explain }));
  const start = (topic: string) => setPlaying(shuffle(qs.filter((q) => TAJWID_QUESTIONS.find((x) => x.id === q.id)?.topic === topic), Date.now() % 100000));

  if (playing) {
    return (
      <DrillPlayer
        title={t.tajwidTitle}
        questions={playing}
        mode="latihan"
        lang={lang}
        onDone={(results) => {
          persist(recordDrill(progress, results, "tajwid", results.filter((r) => r.correct).length * 5));
          sfxComplete();
          setPlaying(null);
          setResult(results);
        }}
        onQuit={() => setPlaying(null)}
      />
    );
  }
  if (result) return <ResultCard title={t.latihDone} results={result} lang={lang} onBack={() => setResult(null)} />;

  return (
    <div className="mt-4">
      <h2 className="font-display text-2xl font-bold">{t.tajwidTitle}</h2>
      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{t.tajwidIntro}</p>
      <div className="mt-3 grid grid-cols-4 gap-1.5">
        {(
          [
            ["makhraj", t.tajwidMakhraj],
            ["nun", t.tajwidNun],
            ["mad", t.tajwidMad],
            ["qalqalah", t.tajwidQalqalah],
          ] as const
        ).map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} aria-pressed={tab === k} className={`font-display rounded-xl px-2 py-2 text-xs font-bold ${tab === k ? "bg-[var(--accent)] text-white" : "border border-[var(--border)] bg-white text-[var(--dim)]"}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === "makhraj" && (
        <div className="mt-3 grid gap-3">
          {MAKHRAJ.map((m) => (
            <div key={m.id} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
              <p className="font-display text-lg font-bold">{lang === "en" ? m.nameEn : m.name}</p>
              <p className="text-sm text-[var(--dim)]">{m.place}</p>
              <p dir="rtl" lang="ar" className="mt-2 text-right text-3xl leading-relaxed">
                {m.letters.join(" ")}
              </p>
              <p className="mt-1 text-sm">{m.note}</p>
            </div>
          ))}
          <button onClick={() => start("makhraj")} className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white">
            {t.latihStart}
          </button>
        </div>
      )}

      {tab === "nun" && (
        <div className="mt-3 grid gap-3">
          {NUN_RULES.map((r) => (
            <RuleCard key={r.id} name={r.name} when={r.when} letters={r.letters} how={r.how} example={r.example} from={r.exampleFrom} lang={lang} />
          ))}
          <button onClick={() => start("nun-sakinah")} className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white">
            {t.latihStart}
          </button>
        </div>
      )}

      {tab === "mad" && (
        <div className="mt-3 grid gap-3">
          {MAD_RULES.map((r) => (
            <RuleCard key={r.id} name={r.name} when={r.when} letters={r.letters} how={r.how} example={r.example} from={r.exampleFrom} lang={lang} />
          ))}
          <button onClick={() => start("mad")} className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white">
            {t.latihStart}
          </button>
        </div>
      )}

      {tab === "qalqalah" && (
        <div className="mt-3 grid gap-3">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
            <p className="font-display text-lg font-bold">Qalqalah</p>
            <p dir="rtl" lang="ar" className="mt-1 text-right text-3xl">
              {QALQALAH.letters}
            </p>
            <p className="mt-1 text-sm">{QALQALAH.how}</p>
            {QALQALAH.examples.map((e) => (
              <p key={e.word} className="mt-2 rounded-xl bg-[var(--sand)] px-3 py-2 text-sm">
                <span dir="rtl" lang="ar" className="text-xl">
                  {e.word}
                </span>{" "}
                — {e.from}
              </p>
            ))}
          </div>
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
            <p className="font-display text-lg font-bold">Tanda Waqaf</p>
            {WAQAF_SIGNS.map((w) => (
              <p key={w.name} className="mt-2 rounded-xl bg-[var(--sand)] px-3 py-2 text-sm">
                <span dir="rtl" lang="ar" className="text-xl font-bold">
                  {w.sign}
                </span>{" "}
                <strong>{w.name}</strong> — {w.meaning}
              </p>
            ))}
          </div>
          <button onClick={() => start("qalqalah-waqaf")} className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white">
            {t.latihStart}
          </button>
        </div>
      )}
    </div>
  );
}

function RuleCard({ name, when, letters, how, example, from, lang }: { name: string; when: string; letters: string; how: string; example: string; from: string; lang: Lang }) {
  const t = STR[lang];
  return (
    <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <p className="font-display text-lg font-bold">{name}</p>
      <p className="text-sm text-[var(--dim)]">{when}</p>
      <p className="mt-2 text-sm">
        <strong>{t.tajwidLetters}:</strong>{" "}
        <span dir="rtl" lang="ar" className="text-lg">
          {letters}
        </span>
      </p>
      <p className="mt-1 text-sm">
        <strong>{t.tajwidHow}:</strong> {how}
      </p>
      <p className="mt-2 rounded-xl bg-[var(--sand)] px-3 py-2 text-sm">
        <span dir="rtl" lang="ar" className="text-xl">
          {example}
        </span>{" "}
        — {from}
      </p>
    </div>
  );
}

// ── Laporan Ibu Bapa ────────────────────────────────────────────────────────
export function LaporanView({
  progress,
  persist,
  lang,
  playerName,
  starsTotal,
  onJumpTopic,
  onResumeCuti,
  onResumeSim,
  onJumpHafazan,
  onJumpSeni,
  onJumpMini,
}: {
  progress: Progress;
  persist?: (p: Progress) => void;
  lang: Lang;
  playerName: string;
  starsTotal: number;
  onJumpTopic: (subject: string, topic: string) => void;
  onResumeCuti?: () => void;
  onResumeSim?: () => void;
  onJumpHafazan?: (surahId: string) => void;
  onJumpSeni?: (tab: "mewarna" | "lukis", pageId?: string) => void;
  onJumpMini?: (game: MiniGameId) => void;
}) {
  const t = STR[lang];
  const [copied, setCopied] = useState(false);
  const now = new Date();
  const nextExam =
    now.getTime() > new Date(now.getFullYear(), 10, 5, 23, 59).getTime()
      ? new Date(now.getFullYear() + 1, 10, 2)
      : new Date(now.getFullYear(), 10, 2);
  const daysLeft = Math.max(0, Math.ceil((nextExam.getTime() - now.getTime()) / 86400000));

  const subjectPct = (id: string) => {
    const s = progress.upkk.subjects[id];
    if (id === "adab") {
      const cats = Object.values(progress.akhlak.categories);
      const c = cats.reduce((a, x) => a + x.correct, 0);
      const tot = cats.reduce((a, x) => a + x.total, 0);
      if (tot > 0) return Math.round(((s?.correct ?? 0) + c) / ((s?.total ?? 0) + tot) * 100);
    }
    if (id === "quran") {
      const hafal = SURAHS.filter((x) => progress.hafazan.surah[x.id]?.status === "hafal").length;
      const hPct = Math.round((hafal / SURAHS.length) * 100);
      if (s && s.total) return Math.round((Math.round((s.correct / s.total) * 100) + hPct) / 2);
      return hPct;
    }
    return s && s.total ? Math.round((s.correct / s.total) * 100) : null;
  };

  const weak = Object.entries(progress.upkk.topics)
    .map(([key, st]) => {
      const [subject, topic] = key.split("/");
      return { subject: subject ?? "", topic: topic ?? "", pct: st.total ? Math.round((st.correct / st.total) * 100) : 100, total: st.total };
    })
    .filter((w) => w.total >= 3 && w.pct < 60)
    .sort((a, b) => a.pct - b.pct);

  const weekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  const weekSessions = progress.sessions.filter((s) => s.date >= weekAgo).length;
  const hafal = SURAHS.filter((x) => progress.hafazan.surah[x.id]?.status === "hafal").length;
  const hasData = progress.sessions.length > 0 || Object.keys(progress.upkk.subjects).length > 0;

  const topicLabel = (subject: string, topic: string) => {
    const s = UPKK_SUBJECTS.find((x) => x.id === subject);
    return s?.topics.find((x) => x.id === topic)?.label ?? topic;
  };
  const subjectLabel = (id: string) => {
    const s = UPKK_SUBJECTS.find((x) => x.id === id);
    return s ? subjLabel(s, lang) : id;
  };

  const belumSiap = buildBelumSiap(progress);
  const belumSiapLabel = (it: BelumSiapItem): string => {
    if (it.kind === "misi") return `${t.belumSiapMission(it.week ?? 0, it.day ?? 0)}: ${it.label}`;
    if (it.kind === "hafazan") return `Hafazan ${it.label} (${t.belumSiapAyat(it.ayat ?? 0, it.ayatTotal ?? 0)})`;
    if (it.kind === "simulasi") return t.belumSiapSimulasi(it.label);
    if (it.kind === "lukisan") return t.belumSiapLukisan;
    if (it.kind === "mewarna") return t.belumSiapMewarna(it.label);
    if (it.kind === "mini") return t.belumSiapMini(it.miniGame === "teka" ? t.miniTekaName : t.miniSusunName);
    return it.label;
  };
  const belumSiapAction = (it: BelumSiapItem) => {
    if (it.kind === "misi") onResumeCuti?.();
    else if (it.kind === "simulasi") onResumeSim?.();
    else if (it.kind === "hafazan" && it.surahId) onJumpHafazan?.(it.surahId);
    else if (it.kind === "mewarna") onJumpSeni?.("mewarna", it.pageId);
    else if (it.kind === "lukisan") onJumpSeni?.("lukis");
    else if (it.kind === "mini" && it.miniGame) onJumpMini?.(it.miniGame);
    else if (it.subject && it.topic) onJumpTopic(it.subject, it.topic);
  };

  // Permainan Mini (v1.4.0): rekod dalam gj-mini-v1.
  const mini = loadMiniProgress();
  const miniPlays = totalMiniPlays(mini);
  const miniDone = totalMiniCompletions(mini);
  const miniStars = mini.bestStars.padan + mini.bestStars.susun + mini.bestStars.teka + mini.bestStars.kira;

  const summaryText = [
    `Laporan Game Jawi — ${playerName}`,
    ...UPKK_SUBJECTS.map((s) => {
      const p = subjectPct(s.id);
      return `${subjLabel(s, "ms")}: ${p === null ? "belum mula" : `${p}%`}`;
    }),
    `Hafazan: ${hafal}/${SURAHS.length} surah hafal`,
    progress.upkk.simBest !== null ? `Simulasi UPKK terbaik: ${progress.upkk.simBest}%` : "",
    weak.length ? `Topik perlu ulangkaji: ${weak.map((w) => `${subjectLabel(w.subject)} — ${topicLabel(w.subject, w.topic)} (${w.pct}%)`).join("; ")}` : "Tiada topik lemah setakat ini.",
    `Sesi minggu ini: ${weekSessions} · Bintang: ${starsTotal} · Dinar: ${progress.coins}`,
    `Program Cuti Sekolah: ${CUTI_WEEKS.map((w) => `Minggu ${w.week} ${weekProgress(progress.cuti, w.week).done}/5`).join(" · ")} (${totalMissionsDone(progress.cuti)}/20 misi)`,
    `Rentetan misi harian: ${currentStreak(progress.cuti.activeDates, todayISO())} hari`,
    `Hasil seni: ${progress.seni.artworks.length} karya (${progress.seni.artworks.filter((a) => a.kind === "mewarna").length} mewarna, ${progress.seni.artworks.filter((a) => a.kind === "lukis").length} lukisan bebas)`,
    progress.chatTopics.length
      ? `Topik e-UPKK AI terkini: ${[...new Set(progress.chatTopics.slice(-5).map((c) => c.topic))].join("; ")}`
      : "",
    miniPlays > 0
      ? `Permainan Mini: dimain ${miniPlays} kali, siap ${miniDone} kali, markah terbaik Kira Cepat ${mini.kiraBest}, bintang permainan ${miniStars}`
      : "",
    belumSiapSummaryLine(belumSiap) ?? "",
  ]
    .filter(Boolean)
    .join("\n");

  // Topik sembang: cuba akaun backend dahulu, jika tidak senarai tempatan.
  const [backendTopics, setBackendTopics] = useState<string[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4000);
        const res = await fetch(`${BACKEND_BASE}/api/ai-chat/topics`, { credentials: "include", signal: controller.signal });
        clearTimeout(timer);
        if (!res.ok) return;
        const data = (await res.json()) as { topics?: { topic: string }[] | string[] };
        const topics = (data.topics ?? []).map((x) => (typeof x === "string" ? x : x.topic)).filter(Boolean);
        if (!cancelled && topics.length) setBackendTopics(topics);
      } catch {
        // Luar talian — senarai tempatan digunakan.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  const chatTopicsShown = backendTopics ?? [...new Set(progress.chatTopics.slice(-8).map((c) => c.topic))].reverse();
  const seniMewarna = progress.seni.artworks.filter((a) => a.kind === "mewarna").length;
  const seniLukis = progress.seni.artworks.filter((a) => a.kind === "lukis").length;

  return (
    <div className="mt-4 print-area">
      <h2 className="font-display text-2xl font-bold">{t.laporanTitle}</h2>
      <div className="mt-4 rounded-3xl bg-[var(--accent-dark)] p-5 text-white shadow">
        <p className="font-display text-lg font-bold">⏳ {t.laporanCountdown}</p>
        <p className="mt-1 text-3xl font-extrabold">{t.laporanCountdownDays(daysLeft)}</p>
        <p className="mt-1 text-sm text-emerald-100">
          {nextExam.toLocaleDateString("ms-MY", { day: "numeric", month: "long", year: "numeric" })} –{" "}
          {new Date(nextExam.getFullYear(), 10, 5).toLocaleDateString("ms-MY", { day: "numeric", month: "long", year: "numeric" })}
        </p>
        <p className="font-display mt-4 text-base font-bold">{t.laporanCalendar}</p>
        <ul className="mt-2 space-y-1.5 text-sm text-emerald-50">
          <li>📅 {t.calPchi}</li>
          <li>📅 {t.calQuran}</li>
          <li>📅 {t.calWritten}</li>
        </ul>
        <p className="mt-2 text-xs text-emerald-200">{t.calNote}</p>
      </div>
      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{t.laporanIntro}</p>
      <p className="mt-1 text-sm font-bold">{playerName}</p>

      <SolatLogSection progress={progress} persist={persist} lang={lang} />

      <RamadanLaporanSection progress={progress} persist={persist} lang={lang} />

      <div className="mt-4 rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm">
        <h3 className="font-display text-lg font-bold">{t.laporanCuti}</h3>
        <p className="mt-1 text-sm font-semibold">{t.laporanCutiLine(totalMissionsDone(progress.cuti), CUTI_MISSIONS.length)} · {t.laporanCutiStreak(currentStreak(progress.cuti.activeDates, todayISO()))}</p>
        <div className="mt-3 grid gap-2.5">
          {CUTI_WEEKS.map((w) => {
            const wp = weekProgress(progress.cuti, w.week);
            return (
              <div key={w.week}>
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span>{tri(w.title, lang)} — {tri(w.theme, lang)}</span>
                  <span>{wp.done}/{wp.total}</span>
                </div>
                <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-emerald-900/10">
                  <div className="h-full rounded-full" style={{ width: `${wp.pct}%`, background: w.color }} />
                </div>
              </div>
            );
          })}
        </div>
        {allMissionsDone(progress.cuti) && <p className="mt-3 text-sm font-bold text-emerald-800">{t.laporanCutiCert}</p>}
        <h3 className="font-display mt-5 text-lg font-bold">{t.laporanSeni}</h3>
        <p className="mt-1 text-sm font-semibold">{t.laporanSeniLine(progress.seni.artworks.length, seniMewarna, seniLukis)}</p>
        <h3 className="font-display mt-5 text-lg font-bold">{t.laporanChat}</h3>
        {chatTopicsShown.length ? (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {chatTopicsShown.map((topic, i) => (
              <span key={`${topic}-${i}`} className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-900">{topic}</span>
            ))}
          </div>
        ) : (
          <p className="mt-1 text-sm text-[var(--dim)]">{t.laporanChatEmpty}</p>
        )}
        <p className="mt-2 text-xs text-[var(--dim)]">{t.laporanChatNote}</p>
        <h3 className="font-display mt-5 text-lg font-bold">{t.laporanMini}</h3>
        <p className="mt-1 text-sm font-semibold">
          {t.laporanMiniLine(miniPlays, miniDone)} · {t.laporanMiniBest(mini.kiraBest, miniStars)}
        </p>
      </div>

      {!hasData && <p className="mt-4 rounded-2xl bg-[var(--sand)] px-4 py-3 text-sm font-semibold">{t.laporanNoData}</p>}

      <h3 className="font-display mt-5 text-lg font-bold">{t.laporanMastery}</h3>
      <div className="mt-2 grid gap-2">
        {UPKK_SUBJECTS.map((s) => {
          const p = subjectPct(s.id);
          return (
            <div key={s.id} className="rounded-2xl border border-[var(--border)] bg-white px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="font-bold" style={{ color: s.color }}>
                  {subjLabel(s, lang)}
                </span>
                <span className="text-sm font-bold">{p === null ? "—" : `${p}%`}</span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[var(--sand)]">
                <div className="h-full transition-all" style={{ width: `${p ?? 0}%`, backgroundColor: s.color }} />
              </div>
            </div>
          );
        })}
      </div>

      <h3 className="font-display mt-5 text-lg font-bold">{t.laporanBelumSiap}</h3>
      <p className="mt-1 text-sm text-[var(--dim)]">{t.belumSiapIntro}</p>
      {belumSiap.length === 0 ? (
        <p className="mt-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold">{t.belumSiapEmpty}</p>
      ) : (
        <div className="mt-2 grid gap-2">
          {belumSiap.map((it) => (
            <div key={it.key} className="rounded-2xl border border-[var(--border)] bg-white px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">{belumSiapLabel(it)}</span>
                <button onClick={() => belumSiapAction(it)} className="shrink-0 rounded-full bg-[var(--accent)] px-3 py-1.5 text-sm font-bold text-white">
                  {t.sambungBtn}
                </button>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[var(--sand)]">
                <div className="h-full bg-[var(--gold)] transition-all" style={{ width: `${it.pct}%` }} />
              </div>
              <p className="mt-1 text-xs font-semibold text-[var(--dim)]">
                {t.belumSiapPct(it.pct)}
                {it.date ? ` · ${t.belumSiapLastActive(it.date)}` : ""}
              </p>
            </div>
          ))}
        </div>
      )}

      <h3 className="font-display mt-5 text-lg font-bold">{t.laporanWeak}</h3>
      {weak.length === 0 ? (
        <p className="mt-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold">{t.laporanNoWeak}</p>
      ) : (
        <div className="mt-2 grid gap-2">
          {weak.map((w) => (
            <div key={`${w.subject}/${w.topic}`} className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-white px-4 py-3">
              <span className="text-sm font-semibold">
                {subjectLabel(w.subject)} — {topicLabel(w.subject, w.topic)} ({w.pct}%)
              </span>
              <button onClick={() => onJumpTopic(w.subject, w.topic)} className="shrink-0 rounded-full bg-[var(--accent)] px-3 py-1.5 text-sm font-bold text-white">
                {t.laporanRepeatTopic}
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="mt-5 grid grid-cols-2 gap-2">
        <div className="rounded-2xl border border-[var(--border)] bg-white px-4 py-3">
          <p className="text-xs font-bold text-[var(--dim)]">{t.laporanHafazan}</p>
          <p className="font-display text-xl font-bold">
            {hafal}/{SURAHS.length}
          </p>
          <p className="text-xs text-[var(--dim)]">{t.hafazanDoneLine(hafal, SURAHS.length)}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-white px-4 py-3">
          <p className="text-xs font-bold text-[var(--dim)]">{t.laporanSim}</p>
          <p className="font-display text-xl font-bold">{progress.upkk.simBest === null ? "—" : `${progress.upkk.simBest}%`}</p>
          <p className="text-xs text-[var(--dim)]">
            {progress.upkk.simPlays}× · {progress.upkk.simPass} lulus
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-white px-4 py-3">
          <p className="text-xs font-bold text-[var(--dim)]">{t.laporanSessions}</p>
          <p className="font-display text-xl font-bold">{progress.sessions.length}</p>
          <p className="text-xs text-[var(--dim)]">{t.laporanWeek(weekSessions)}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-white px-4 py-3">
          <p className="text-xs font-bold text-[var(--dim)]">{t.laporanStars}</p>
          <p className="font-display text-xl font-bold">
            ★ {starsTotal} · ◉ {progress.coins}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-2 print:hidden">
        <button onClick={() => window.print()} className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white">
          {t.laporanPrint}
        </button>
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(summaryText);
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}
          className="font-display rounded-2xl bg-[var(--gold)] px-4 py-3 text-lg font-bold text-[#4a3200]"
        >
          {copied ? t.laporanCopied : t.laporanCopy}
        </button>
      </div>

      <p className="mt-5 text-center print:hidden">
        <a
          href="https://wa.me/60139870000?text=Assalamualaikum%2C%20saya%20ingin%20bertanya%20tentang%20upkk.cloud"
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t.laporanContact}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1faa55] px-4 py-2 text-sm font-bold text-white"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-5 w-5">
            <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3Z" />
          </svg>
          {t.laporanContact}
        </a>
      </p>
    </div>
  );
}
