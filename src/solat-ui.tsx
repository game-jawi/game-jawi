// Kad tanya solat e-UPKK AI + rekod solat untuk Laporan Ibu Bapa (v1.6.0).
// AI bertanya dengan lembut "Dah solat [waktu] ke belum?" — jawapan "Dah"
// dapat pujian + bintang, "Belum" dapat galakan (parafrasa maksud hadis),
// "Nanti" ditangguh 15 minit. Tiada hukuman, tiada rasa bersalah.
// Kad tidak muncul semasa simulasi (blocked) dan senyap 22:00–05:00.

import { useEffect, useRef, useState } from "react";
import { STR, type Lang } from "./i18n";
import type { Progress } from "./api";
import {
  CITIES,
  PRAYERS,
  PRAYER_NAMES,
  answerPrayer,
  dateKey,
  duePrayer,
  encourageLine,
  formatTimeShort,
  last7Days,
  nextPrayer,
  todayTimes,
  type PrayerId,
  type SolatAnswer,
} from "./solat-data";
import { sfxComplete, sfxTap } from "./sound";
import { fireZikir, readZikirSettings } from "./zikir";
import { confettiBurst, haptic } from "./fx";
import { emitMascot } from "./mascot";
import avatarCelebrating from "./assets/upkk-ai-celebrating.webp";
import avatarIdle from "./assets/upkk-ai-avatar.webp";

export function PrayerAskCard({
  progress,
  persist,
  lang,
  blocked,
}: {
  progress: Progress;
  persist: (p: Progress) => void;
  lang: Lang;
  blocked: boolean;
}) {
  const t = STR[lang];
  const [now, setNow] = useState(() => new Date());
  const [phase, setPhase] = useState<"ask" | "praise" | "encourage" | null>(null);
  const [answeredPrayer, setAnsweredPrayer] = useState<PrayerId | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const due = blocked ? null : duePrayer(progress.solat, now);
  const showAsk = due !== null && phase === null;
  const showResult = phase === "praise" || phase === "encourage";

  useEffect(() => {
    if (showAsk) emitMascot("encouraging", t.solatAsk(PRAYER_NAMES[lang][due as PrayerId]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showAsk, due]);

  if (!showAsk && !showResult) return null;

  const prayer = (showAsk ? due : answeredPrayer) as PrayerId;
  const times = todayTimes(progress.solat, now);
  const names = PRAYER_NAMES[lang];

  const answer = (ans: SolatAnswer) => {
    if (!prayer) return;
    sfxTap();
    const nextSolat = answerPrayer(progress.solat, prayer, ans, new Date());
    persist({ ...progress, solat: nextSolat });
    setAnsweredPrayer(prayer);
    if (ans === "dah") {
      setPhase("praise");
      sfxComplete();
      fireZikir("solat");
      haptic("win");
      confettiBurst(cardRef.current);
      emitMascot("celebrating", t.solatPraise(names[prayer]));
    } else if (ans === "belum") {
      setPhase("encourage");
      haptic("tap");
      emitMascot("encouraging");
    } else {
      setPhase(null);
      setAnsweredPrayer(null);
    }
  };

  const close = () => {
    setPhase(null);
    setAnsweredPrayer(null);
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] flex justify-center px-3 pb-3" role="dialog" aria-label={t.solatAsk(names[prayer])}>
      <div
        ref={cardRef}
        className="pop-in w-full max-w-md rounded-[28px] border-4 border-[var(--accent)] bg-[var(--surface)] p-4 shadow-2xl"
      >
        <div className="flex items-start gap-3">
          <img
            src={phase === "praise" ? avatarCelebrating : avatarIdle}
            alt=""
            className="h-16 w-16 shrink-0 rounded-2xl object-cover"
            width={64}
            height={64}
          />
          <div className="min-w-0 flex-1">
            {phase === "praise" ? (
              <>
                <p className="font-display text-lg font-bold">{t.solatPraise(names[prayer])}</p>
                <p className="mt-1 text-sm font-semibold text-[var(--accent-dark)]">{t.solatStar(progress.solat.stars)}</p>
                {readZikirSettings().enabled && (
                  <p className="mt-1 text-sm font-bold text-[var(--accent-dark)]">
                    <span dir="rtl" lang="ar">الْحَمْدُ لِلَّهِ</span> · Alhamdulillah
                  </p>
                )}
              </>
            ) : phase === "encourage" ? (
              <>
                <p className="font-display text-lg font-bold">{t.solatAsk(names[prayer])}</p>
                <p className="mt-1 text-sm leading-relaxed">{encourageLine(lang, now.getDate() + now.getHours())}</p>
              </>
            ) : (
              <>
                <p className="font-display text-xl font-bold">{t.solatAsk(names[prayer])}</p>
                <p className="mt-0.5 text-sm font-semibold text-[var(--dim)]">{t.solatAskTime(formatTimeShort(times[prayer]))}</p>
              </>
            )}
          </div>
        </div>
        {phase === null ? (
          <div className="mt-3 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => answer("dah")}
              className="font-display min-h-[52px] rounded-full bg-[var(--accent)] px-2 py-2 text-base font-bold text-white shadow"
            >
              {t.solatDah}
            </button>
            <button
              type="button"
              onClick={() => answer("belum")}
              className="font-display min-h-[52px] rounded-full bg-[var(--gold)] px-2 py-2 text-base font-bold text-[#4a3200] shadow"
            >
              {t.solatBelum}
            </button>
            <button
              type="button"
              onClick={() => answer("nanti")}
              className="font-display min-h-[52px] rounded-full border-2 border-[var(--border)] bg-white px-2 py-2 text-base font-bold text-[var(--dim)]"
            >
              {t.solatNanti}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={close}
            className="font-display mt-3 min-h-[52px] w-full rounded-full bg-[var(--accent)] px-4 py-2 text-base font-bold text-white shadow"
          >
            {t.duniaQuizClose}
          </button>
        )}
      </div>
    </div>
  );
}

// ── Rekod solat untuk Laporan Ibu Bapa ──────────────────────────────────────
export function SolatLogSection({
  progress,
  persist,
  lang,
}: {
  progress: Progress;
  persist?: (p: Progress) => void;
  lang: Lang;
}) {
  const t = STR[lang];
  const now = new Date();
  const times = todayTimes(progress.solat, now);
  const next = nextPrayer(progress.solat, now);
  const names = PRAYER_NAMES[lang];
  const today = progress.solat.log[dateKey(now)] ?? {};
  const week = last7Days(progress.solat, now);

  const tick = (a: SolatAnswer | undefined) => (a === "dah" ? "✓" : a === "belum" ? "…" : a === "nanti" ? "◐" : "·");

  return (
    <section className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm" aria-label={t.solatWeekTitle}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-lg font-bold">{t.solatWeekTitle}</h3>
        <span className="rounded-full bg-[var(--sand)] px-3 py-1 text-sm font-bold">{t.solatStar(progress.solat.stars)}</span>
      </div>
      <p className="mt-1 text-sm text-[var(--dim)]">{t.solatNext(names[next.prayer], formatTimeShort(next.minutes))}</p>

      <div className="mt-3 grid grid-cols-5 gap-1.5" aria-label={t.solatTodayTitle}>
        {PRAYERS.map((p) => (
          <div
            key={p}
            className={`rounded-2xl px-1 py-2 text-center ${today[p] === "dah" ? "bg-emerald-100 text-emerald-900" : "bg-[var(--sand)]"}`}
          >
            <p className="text-xs font-bold">{names[p]}</p>
            <p className="text-base font-black">{tick(today[p])}</p>
            <p className="text-[11px] text-[var(--dim)]">{formatTimeShort(times[p])}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[320px] text-center text-sm">
          <thead>
            <tr className="text-[var(--dim)]">
              <th className="py-1 text-left font-semibold">{t.solatTodayTitle}</th>
              {PRAYERS.map((p) => (
                <th key={p} className="py-1 font-semibold">{names[p]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {week.map((d) => (
              <tr key={d.date} className="border-t border-[var(--border)]">
                <td className="py-1.5 text-left font-semibold">{d.date.slice(5)}</td>
                {PRAYERS.map((p) => (
                  <td key={p} className={d.ticks[p] === "dah" ? "font-black text-emerald-700" : "text-[var(--dim)]"}>
                    {tick(d.ticks[p])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {persist && (
        <div className="mt-3 grid gap-2 rounded-2xl bg-[var(--sand)] p-3">
          <label className="flex min-h-[44px] items-center justify-between gap-2 text-sm font-semibold">
            <span>{t.solatReminderLabel}</span>
            <input
              type="checkbox"
              checked={progress.solat.reminders}
              onChange={(e) => persist({ ...progress, solat: { ...progress.solat, reminders: e.target.checked } })}
              className="h-6 w-6 accent-[var(--accent)]"
            />
          </label>
          <label className="flex min-h-[44px] items-center justify-between gap-2 text-sm font-semibold">
            <span>{t.solatCityLabel}</span>
            <select
              value={progress.solat.city}
              onChange={(e) => persist({ ...progress, solat: { ...progress.solat, city: e.target.value } })}
              className="min-h-[44px] rounded-xl border border-[var(--border)] bg-white px-2 py-1 text-sm font-semibold"
            >
              {CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      <p className="mt-2 text-xs text-[var(--dim)]">{t.solatParentNote}</p>
    </section>
  );
}
