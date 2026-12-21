// Main Bersama (v1.7.0): bilik kawan + papan pendahulu.
// Perlumbaan pembelajaran sahaja; matlamat sesi dipaparkan, peringatan
// rehat 20 minit, had masa harian ibu bapa dihormati (backend).
// Chat: frasa siap Islamik secara lalai; teks bebas hanya jika ibu bapa
// benarkan (backend tapis). Tiada DM peribadi — chat bilik sahaja.

import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "./i18n";
import { UPKK_SUBJECTS, type UpkkSubjectId } from "./upkk-data";
import { sfxCorrect, sfxTap, sfxWinArpeggio, sfxWrongSoft } from "./sound";
import { confettiBurst, haptic } from "./fx";
import { emitMascot, mascotForAnswer } from "./mascot";
import {
  MP_STR, MpError, buildLetterRace, buildQuizRace, errorText, formatMs, goalLabel,
  loadGuest, loadPlayToken, mpApi, raceQuestionsFor, saveGuest, savePlayToken,
  whatsappInviteUrl, type MpBoard, type MpBoardRow, type MpGoal, type MpMode,
  type MpObbyRow, type MpState, type RaceQuestion,
} from "./multiplayer-data";

type T = (typeof MP_STR)["ms"];

function subjectLabel(id: UpkkSubjectId, lang: Lang): string {
  const s = UPKK_SUBJECTS.find((x) => x.id === id);
  if (!s) return id;
  return lang === "en" ? s.labelEn : lang === "jw" ? s.labelJw : s.label;
}

export function MultiplayerHub({ lang }: { lang: Lang }) {
  const t = MP_STR[lang] as T;
  const [tab, setTab] = useState<"room" | "board">("room");
  const [code, setCode] = useState<string | null>(null);
  return (
    <div className="mx-auto w-full max-w-xl px-3 pb-24">
      <header className="py-3 text-center">
        <h1 className="font-display text-2xl font-black text-emerald-950">{t.title}</h1>
        <p className="mt-1 text-sm font-semibold text-emerald-900/60">{t.subtitle}</p>
      </header>
      <div className="mb-3 grid grid-cols-2 gap-2" role="tablist">
        {(["room", "board"] as const).map((x) => (
          <button key={x} role="tab" aria-selected={tab === x} onClick={() => { setTab(x); sfxTap(); }}
            className={`min-h-12 rounded-xl px-4 py-2 font-bold ${tab === x ? "bg-emerald-700 text-white" : "border border-emerald-900/15 bg-white text-emerald-950"}`}>
            {x === "room" ? t.createRoom : t.leaderboard}
          </button>
        ))}
      </div>
      {tab === "room" ? (
        code ? <RoomView lang={lang} code={code} onLeave={() => setCode(null)} /> : <LobbySetup lang={lang} onEnter={setCode} />
      ) : (
        <LeaderboardView lang={lang} />
      )}
    </div>
  );
}

function LobbySetup({ lang, onEnter }: { lang: Lang; onEnter: (code: string) => void }) {
  const t = MP_STR[lang] as T;
  const [token, setToken] = useState(loadPlayToken());
  const [subject, setSubject] = useState<UpkkSubjectId>("aqidah");
  const [mode, setMode] = useState<MpMode>("quiz");
  const [goal, setGoal] = useState<MpGoal>("finish_round");
  const [joinCode, setJoinCode] = useState("");
  const [guestName, setGuestName] = useState(loadGuest().name);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setErr("");
    try { await fn(); } catch (e) {
      setErr(errorText(e instanceof MpError ? e.code : "network", lang));
    } finally { setBusy(false); }
  };

  return (
    <div className="grid gap-3">
      <section className="min-w-0 rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm">
        <label className="text-sm font-bold text-emerald-950">{t.playCode}</label>
        <p className="mt-1 text-xs font-semibold text-emerald-900/60">{t.playCodeHint}</p>
        <div className="mt-2 flex gap-2">
          <input value={token} onChange={(e) => setToken(e.target.value.toUpperCase())} placeholder="MP-XXXX"
            className="min-h-12 min-w-0 flex-1 rounded-xl border border-emerald-900/20 px-3 font-bold uppercase" autoComplete="off" />
          <button className="min-h-12 shrink-0 rounded-xl bg-emerald-700 px-4 font-bold text-white" onClick={() => { savePlayToken(token.trim()); sfxTap(); }}>{t.saveCode}</button>
        </div>
      </section>

      <section className="min-w-0 rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-black text-emerald-950">{t.createRoom}</h2>
        <div className="mt-3 grid gap-3">
          <div>
            <p className="text-sm font-bold text-emerald-950">{t.mode}</p>
            <div className="mt-1 grid grid-cols-3 gap-2">
              {([["quiz", t.modeQuiz], ["letter", t.modeLetter], ["obby", t.modeObby]] as [MpMode, string][]).map(([m, label]) => (
                <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m}
                  className={`min-h-12 min-w-0 break-words rounded-xl px-1 py-2 text-[13px] font-bold leading-snug ${mode === m ? "bg-emerald-700 text-white" : "border border-emerald-900/15 bg-white text-emerald-950"}`}>{label}</button>
              ))}
            </div>
          </div>
          {mode === "quiz" && (
            <div>
              <p className="text-sm font-bold text-emerald-950">{t.subject}</p>
              <div className="mt-1 flex flex-wrap gap-2">
                {UPKK_SUBJECTS.map((s) => (
                  <button key={s.id} onClick={() => setSubject(s.id)} aria-pressed={subject === s.id}
                    className={`min-h-11 rounded-full px-3 py-1 text-sm font-bold ${subject === s.id ? "bg-emerald-700 text-white" : "border border-emerald-900/15 bg-white text-emerald-950"}`}>
                    {subjectLabel(s.id, lang)}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div>
            <p className="text-sm font-bold text-emerald-950">{t.goal}</p>
            <div className="mt-1 grid gap-2">
              {(["finish_round", "correct_8", "correct_10"] as MpGoal[]).map((g) => (
                <button key={g} onClick={() => setGoal(g)} aria-pressed={goal === g}
                  className={`min-h-11 rounded-xl px-3 py-2 text-left font-bold ${goal === g ? "bg-amber-500 text-white" : "border border-amber-300 bg-amber-50 text-amber-950"}`}>
                  {goalLabel(g, lang)}
                </button>
              ))}
            </div>
          </div>
          <button disabled={busy} className="min-h-12 rounded-xl bg-emerald-700 px-5 py-2 font-bold text-white disabled:opacity-40"
            onClick={() => run(async () => { const r = await mpApi.createRoom(subject, mode, goal); onEnter(r.code); })}>
            {t.createRoom}
          </button>
        </div>
      </section>

      <section className="min-w-0 rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-black text-emerald-950">{t.joinRoom}</h2>
        <input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder={t.enterCode} maxLength={6}
          className="mt-2 min-h-12 w-full min-w-0 rounded-xl border border-emerald-900/20 px-3 text-center text-xl font-black uppercase tracking-widest" autoComplete="off" />
        {!loadPlayToken() && (
          <>
            <input value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder={t.guestName} maxLength={30}
              className="mt-2 min-h-12 w-full min-w-0 rounded-xl border border-emerald-900/20 px-3 font-bold" autoComplete="off" />
            <label className="mt-2 flex min-h-11 items-center gap-2 text-sm font-semibold text-emerald-950">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="h-5 w-5" />
              {t.consent}
            </label>
          </>
        )}
        <button disabled={busy || joinCode.trim().length !== 6} className="mt-2 min-h-12 w-full rounded-xl bg-emerald-700 px-5 py-2 font-bold text-white disabled:opacity-40"
          onClick={() => run(async () => {
            const r = await mpApi.joinRoom(joinCode.trim(), guestName.trim(), consent);
            if (r.guest_token) saveGuest(guestName.trim(), r.guest_token);
            onEnter(r.code);
          })}>
          {t.joinRoom}
        </button>
      </section>
      {err && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 font-bold text-rose-800">{err}</p>}
      <p className="text-center text-xs font-semibold text-emerald-900/50">{t.offlineNote}</p>
    </div>
  );
}

function RoomView({ lang, code, onLeave }: { lang: Lang; code: string; onLeave: () => void }) {
  const t = MP_STR[lang] as T;
  const [state, setState] = useState<MpState | null>(null);
  const [err, setErr] = useState("");
  const [phrases, setPhrases] = useState<{ id: number; ms: string; en: string }[]>([]);
  const [freeText, setFreeText] = useState("");
  const [feedback, setFeedback] = useState<{ q: number; correct: boolean } | null>(null);
  const [reported, setReported] = useState(false);
  const leftRef = useRef(false);

  const refresh = useCallback(async () => {
    try {
      const r = await mpApi.state(code);
      setState(r.state); setErr("");
    } catch (e) {
      setErr(errorText(e instanceof MpError ? e.code : "network", lang));
    }
  }, [code, lang]);

  useEffect(() => {
    void refresh();
    void mpApi.phrases().then((r) => setPhrases(r.phrases)).catch(() => undefined);
    const id = setInterval(() => { void refresh(); }, 2000);
    return () => {
      clearInterval(id);
      if (!leftRef.current) { leftRef.current = true; void mpApi.leave(code).catch(() => undefined); }
    };
  }, [refresh, code]);

  const act = async (fn: () => Promise<{ state: MpState }>) => {
    try { const r = await fn(); setState(r.state); setErr(""); }
    catch (e) { setErr(errorText(e instanceof MpError ? e.code : "network", lang)); }
  };

  if (!state) return <p className="py-8 text-center font-bold text-emerald-950">{t.waiting}{err ? ` — ${err}` : ""}</p>;
  const me = state.me;
  const questions = raceQuestionsFor(state);
  const myAnswered = new Set((me?.answers ?? []).map((a) => a.q_index));
  const currentQ = questions.findIndex((_, i) => !myAnswered.has(i));
  const isHost = !!me?.is_host;

  const startRace = () => {
    const subject = (Object.entries({ quran: "al_quran", aqidah: "akidah", ibadah: "ibadah", sirah: "sirah", adab: "adab", jawi: "jawi_khat", arab: "bahasa_arab", amali: "amali_solat", pchi: "pchi" })
      .find(([, v]) => v === state.room.subject)?.[0] ?? "aqidah") as UpkkSubjectId;
    const race = state.room.mode === "letter" ? buildLetterRace(code) : buildQuizRace(subject, code);
    void act(() => mpApi.start(code, race.map((q) => q.ref), race.map((q) => q.answer)));
  };

  return (
    <div className="grid gap-3">
      <section className="min-w-0 rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold text-emerald-900/60">{t.roomCode}</p>
          <p className="text-2xl font-black tracking-widest text-emerald-950">{code}</p>
        </div>
        <p className="mt-1 font-bold text-amber-800">{t.lobbyGoal}: {goalLabel(state.room.goal.type, lang)}</p>
        {me && me.daily_limit_min > 0 && (
          <p className="mt-1 text-sm font-semibold text-emerald-900/60">{t.limitText}: {me.minutes_today}/{me.daily_limit_min} {t.minutes}</p>
        )}
        <a href={whatsappInviteUrl(code, lang)} target="_blank" rel="noreferrer"
          className="mt-2 inline-block min-h-11 rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white">{t.invite}</a>
      </section>

      {me?.break_due && (
        <section role="alertdialog" aria-label={t.breakTitle} className="rounded-2xl border border-amber-300 bg-amber-50 p-4 shadow-sm">
          <h2 className="text-lg font-black text-amber-950">{t.breakTitle}</h2>
          <p className="mt-1 font-semibold text-amber-900">{t.breakText}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button className="min-h-11 rounded-xl bg-amber-500 px-4 py-2 font-bold text-white" onClick={() => void act(() => mpApi.breakAck(code))}>{t.breakContinue}</button>
            <button className="min-h-11 rounded-xl border border-amber-400 bg-white px-4 py-2 font-bold text-amber-950" onClick={() => { leftRef.current = true; void mpApi.leave(code).catch(() => undefined); onLeave(); }}>{t.leaveRoom}</button>
          </div>
        </section>
      )}

      <section className="min-w-0 rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm" aria-label={t.players}>
        <h2 className="text-lg font-black text-emerald-950">{t.players}</h2>
        <div className="mt-2 grid gap-2">
          {state.players.map((p) => (
            <div key={p.player_id} className="rounded-xl border border-emerald-900/10 px-3 py-2">
              <div className="flex items-center justify-between gap-2">
                <p className="min-w-0 font-bold text-emerald-950">
                  {p.name}{p.is_me ? ` (${t.you})` : ""}{p.is_host ? ` · ${t.host}` : ""}{p.is_guest ? ` · ${t.guest}` : ""}
                </p>
                <p className="shrink-0 whitespace-nowrap text-sm font-bold text-emerald-800">{p.score} {t.points}</p>
              </div>
              <div className="gj-progress mt-1 h-3 rounded-full bg-emerald-100" aria-label={`${p.answered}/10 ${t.answeredOf}`}>
                <div className="gj-progress-fill h-3 rounded-full bg-emerald-600" style={{ width: `${p.answered * 10}%` }} />
              </div>
              <div className="mt-1 flex items-center justify-between">
                <p className="text-xs font-semibold text-emerald-900/60">{p.answered}/10 {t.answeredOf} · {p.correct} ✓{p.goal_achieved ? ` · ${t.goalDone}` : ""}</p>
                {!p.is_me && (
                  <span className="flex gap-1">
                    <button className="min-h-9 rounded-lg border border-rose-200 px-2 text-xs font-bold text-rose-700"
                      onClick={() => void act(async () => { const r = await mpApi.report(code, p.player_id, false); setReported(true); return r; })}>{t.report}</button>
                    <button className="min-h-9 rounded-lg border border-rose-200 px-2 text-xs font-bold text-rose-700"
                      onClick={() => void act(async () => { const r = await mpApi.report(code, p.player_id, true); setReported(true); return r; })}>{t.block}</button>
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
        {reported && <p className="mt-2 font-bold text-emerald-800">{t.reported}</p>}
      </section>

      {state.room.status === "lobby" && (
        <section className="min-w-0 rounded-2xl border border-emerald-900/10 bg-white p-4 text-center shadow-sm">
          {isHost ? (
            <button className="min-h-12 rounded-xl bg-emerald-700 px-6 py-2 font-bold text-white" onClick={startRace}>{t.start}</button>
          ) : (
            <p className="font-bold text-emerald-950">{t.waitingHost}</p>
          )}
        </section>
      )}

      {state.room.status === "playing" && (feedback ? questions[feedback.q] : currentQ >= 0 && questions[currentQ]) && (
        <RaceQuestionCard key={feedback ? feedback.q : currentQ} t={t} q={questions[feedback ? feedback.q : currentQ]} index={feedback ? feedback.q : currentQ} feedback={feedback}
          onNext={() => setFeedback(null)}
          onAnswer={(choice) => {
            const qi = feedback ? feedback.q : currentQ;
            void (async () => {
              try {
                const r = await mpApi.answer(code, qi, choice);
                setState(r.state);
                setFeedback({ q: qi, correct: r.result.correct });
                mascotForAnswer(r.result.correct);
                haptic(r.result.correct ? "correct" : "wrong");
                if (r.result.correct) sfxCorrect(); else sfxWrongSoft();
              } catch (e) { setErr(errorText(e instanceof MpError ? e.code : "network", lang)); }
            })();
          }} />
      )}
      {state.room.status === "playing" && currentQ < 0 && (
        <section className="min-w-0 rounded-2xl border border-emerald-900/10 bg-white p-4 text-center shadow-sm">
          <p className="font-bold text-emerald-950">{t.waiting}</p>
          {isHost && <button className="mt-2 min-h-11 rounded-xl bg-amber-500 px-4 py-2 font-bold text-white" onClick={() => void act(() => mpApi.finish(code))}>{t.finishEarly}</button>}
        </section>
      )}

      {state.room.status === "finished" && state.podium && (
        <Podium t={t} state={state} />
      )}

      <ChatPanel t={t} lang={lang} state={state} phrases={phrases} freeText={freeText} setFreeText={setFreeText}
        onQuick={(id) => void act(() => mpApi.chat(code, "quick", id, ""))}
        onFree={() => void act(async () => { const r = await mpApi.chat(code, "free", 0, freeText); setFreeText(""); return r; })} />

      {err && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 font-bold text-rose-800">{err}</p>}
      <button className="min-h-11 rounded-xl border border-emerald-900/20 bg-white px-4 py-2 font-bold text-emerald-950"
        onClick={() => { leftRef.current = true; void mpApi.leave(code).catch(() => undefined); onLeave(); }}>{t.leaveRoom}</button>
    </div>
  );
}

function RaceQuestionCard({ t, q, index, feedback, onAnswer, onNext }: {
  t: T; q: RaceQuestion; index: number;
  feedback: { q: number; correct: boolean } | null;
  onAnswer: (choice: number) => void;
  onNext: () => void;
}) {
  const answered = feedback?.q === index;
  return (
    <section className="min-w-0 rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm">
      <p className="text-sm font-semibold text-emerald-900/60">{t.question} {index + 1}/10</p>
      <p className="mt-1 text-lg font-bold text-emerald-950">{q.prompt}</p>
      <div className="mt-3 grid gap-2">
        {q.options.map((opt, i) => (
          <button key={i} disabled={answered} onClick={() => onAnswer(i)}
            className={`min-h-12 rounded-xl border px-4 py-3 text-left text-base font-semibold transition ${
              answered && i === q.answer ? "border-emerald-600 bg-emerald-50 text-emerald-950" : "border-emerald-900/15 bg-white text-emerald-950"
            }`}>
            {opt}
          </button>
        ))}
      </div>
      {answered && (
        <div className={`mt-3 rounded-xl px-4 py-3 text-base font-semibold ${feedback.correct ? "bg-emerald-50 text-emerald-950" : "bg-amber-50 text-amber-950"}`}>
          {feedback.correct ? t.correct : t.wrong}
          <p className="mt-1 font-normal">{q.explain}</p>
          <button className="mt-3 min-h-11 rounded-xl bg-emerald-700 px-5 py-2 font-bold text-white" onClick={onNext}>{t.nextQuestion}</button>
        </div>
      )}
    </section>
  );
}

function Podium({ t, state }: { t: T; state: MpState }) {
  useEffect(() => { sfxWinArpeggio(); confettiBurst(); emitMascot("celebrating"); }, []);
  const topHelper = [...(state.podium ?? [])].sort((a, b) => b.helper_count - a.helper_count)[0];
  return (
    <section className="min-w-0 rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-sm" aria-label={t.podium}>
      <h2 className="text-center text-xl font-black text-amber-950">{t.podium}</h2>
      <p className="mt-1 text-center font-bold text-amber-800">{t.lobbyGoal}: {goalLabel(state.room.goal.type, "ms")}</p>
      <div className="mt-3 grid gap-2">
        {(state.podium ?? []).map((p, i) => (
          <div key={p.player_id} className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2">
            <p className="shrink-0 font-bold text-emerald-950">{i + 1}. {p.name}{p.is_guest ? ` · ${t.guest}` : ""}</p>
            <p className="min-w-0 text-right text-sm font-bold text-emerald-800">
              {p.score} {t.points} · {p.correct} ✓{p.goal_achieved ? ` · ${t.goalDone}` : ""}
              {topHelper && p.player_id === topHelper.player_id && p.helper_count > 0 ? ` · ${t.helper}` : ""}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function ChatPanel({ t, lang, state, phrases, freeText, setFreeText, onQuick, onFree }: {
  t: T; lang: Lang; state: MpState;
  phrases: { id: number; ms: string; en: string }[];
  freeText: string; setFreeText: (s: string) => void;
  onQuick: (id: number) => void; onFree: () => void;
}) {
  return (
    <section className="min-w-0 rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm" aria-label={t.chat}>
      <h2 className="text-lg font-black text-emerald-950">{t.chat}</h2>
      <div className="mt-2 grid max-h-56 gap-1 overflow-y-auto">
        {state.chat.map((m) => (
          <p key={m.id} className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-950">
            <b>{m.name}:</b> {m.body}
          </p>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {phrases.map((p) => (
          <button key={p.id} disabled={state.me?.muted} onClick={() => onQuick(p.id)}
            className="min-h-11 rounded-full border border-emerald-700/30 bg-white px-3 py-1 text-sm font-bold text-emerald-900 disabled:opacity-40">
            {lang === "en" ? p.en : p.ms}
          </button>
        ))}
      </div>
      {state.me?.can_free_chat && (
        <div className="mt-2 flex gap-2">
          <input value={freeText} onChange={(e) => setFreeText(e.target.value)} placeholder={t.freeChatPh} maxLength={200}
            className="min-h-12 flex-1 rounded-xl border border-emerald-900/20 px-3 font-semibold" />
          <button disabled={!freeText.trim() || state.me?.muted} onClick={onFree}
            className="min-h-12 rounded-xl bg-emerald-700 px-4 font-bold text-white disabled:opacity-40">{t.send}</button>
        </div>
      )}
    </section>
  );
}

function LeaderboardView({ lang }: { lang: Lang }) {
  const t = MP_STR[lang] as T;
  const [board, setBoard] = useState<MpBoard>("score");
  const [period, setPeriod] = useState<"week" | "all">("week");
  const [subject, setSubject] = useState<string>("");
  const [rows, setRows] = useState<MpBoardRow[]>([]);
  const [obby, setObby] = useState<MpObbyRow[]>([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    let live = true;
    mpApi.leaderboard(subject, period, board)
      .then((r) => { if (live) { setRows(r.board); setErr(""); } })
      .catch((e) => { if (live) setErr(errorText(e instanceof MpError ? e.code : "network", lang)); });
    mpApi.obbyBoard(period).then((r) => { if (live) setObby(r.board); }).catch(() => undefined);
    return () => { live = false; };
  }, [subject, period, board, lang]);

  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-3 gap-2" role="tablist">
        {([["score", t.boardScore], ["streak", t.boardStreak], ["helper", t.boardHelper]] as [MpBoard, string][]).map(([b, label]) => (
          <button key={b} role="tab" aria-selected={board === b} onClick={() => setBoard(b)}
            className={`min-h-11 min-w-0 break-words rounded-xl px-1 py-2 text-[13px] font-bold leading-snug ${board === b ? "bg-emerald-700 text-white" : "border border-emerald-900/15 bg-white text-emerald-950"}`}>{label}</button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {([["week", t.week], ["all", t.allTime]] as ["week" | "all", string][]).map(([p, label]) => (
          <button key={p} onClick={() => setPeriod(p)} aria-pressed={period === p}
            className={`min-h-11 rounded-full px-3 py-1 text-sm font-bold ${period === p ? "bg-amber-500 text-white" : "border border-amber-300 bg-amber-50 text-amber-950"}`}>{label}</button>
        ))}
        {board === "score" && (
          <>
            <button onClick={() => setSubject("")} aria-pressed={subject === ""}
              className={`min-h-11 rounded-full px-3 py-1 text-sm font-bold ${subject === "" ? "bg-emerald-700 text-white" : "border border-emerald-900/15 bg-white text-emerald-950"}`}>{t.subject}: —</button>
            {UPKK_SUBJECTS.map((s) => (
              <button key={s.id} onClick={() => setSubject({ quran: "al_quran", aqidah: "akidah", ibadah: "ibadah", sirah: "sirah", adab: "adab", jawi: "jawi_khat", arab: "bahasa_arab", amali: "amali_solat", pchi: "pchi" }[s.id])}
                className="min-h-11 rounded-full border border-emerald-900/15 bg-white px-3 py-1 text-sm font-bold text-emerald-950">{subjectLabel(s.id, lang)}</button>
            ))}
          </>
        )}
      </div>
      {err && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 font-bold text-rose-800">{err}</p>}
      <section className="min-w-0 rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm">
        {rows.length === 0 ? <p className="text-center font-bold text-emerald-950">{t.noBoard}</p> : (
          <ol className="grid gap-1">
            {rows.map((r) => (
              <li key={r.rank} className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 font-bold text-emerald-950">
                <span>{r.rank}. {r.name}</span>
                <span className="text-sm text-emerald-800">
                  {board === "score" && `${r.score ?? 0} ${t.points} · ${r.correct ?? 0} ✓`}
                  {board === "streak" && `${r.streak_days ?? 0} ${t.streakDays}`}
                  {board === "helper" && `${r.helps ?? 0} ${t.helps}`}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="min-w-0 rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-black text-emerald-950">{t.obbyBoard}</h2>
        {obby.length === 0 ? <p className="mt-2 text-center font-bold text-emerald-950">{t.noBoard}</p> : (
          <ol className="mt-2 grid gap-1">
            {obby.map((r) => (
              <li key={r.rank} className="flex items-center justify-between rounded-lg bg-amber-50 px-3 py-2 font-bold text-amber-950">
                <span>{r.rank}. {r.name}{r.is_guest ? ` · ${t.guest}` : ""}</span>
                <span className="text-sm">{r.questions_correct} ✓ · {formatMs(r.time_ms)}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
