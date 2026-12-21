// Paparan Modul Ramadan (v1.8.0): kad rumah Ramadan (kira detik berbuka +
// doa hari ini + tanda puasa pantas), Diari Puasa 30 hari, kad Doa Harian
// Ramadan, sijil Ramadan boleh cetak, mod persediaan (puasa sunat
// Isnin/Khamis), dan seksyen Laporan Ibu Bapa dengan kawalan ibu bapa.
// Semua lembut: tiada hukuman, tiada rasa bersalah.

import { useEffect, useRef, useState } from "react";
import { STR, type Lang } from "./i18n";
import type { Progress } from "./api";
import {
  DOA_RAMADAN,
  HIJRI_MONTHS,
  PUASA_ENCOURAGE,
  certEligible,
  daysToRamadan,
  displayHijri,
  displayWindow,
  isRamadan,
  isSunatDay,
  lastRamadanWindow,
  markDoaRead,
  markPuasa,
  minutesToIftar,
  ramadanCounts,
  ramadanDayOf,
  ramadanStreak,
  ramadanTimesFor,
  ramadanWeekSummary,
  ramadanWindow,
  todayDoa,
  toggleSunat,
  unmarkPuasa,
  type DoaCard,
  type PuasaMark,
} from "./ramadan-data";
import { dateKey, formatTimeShort } from "./solat-data";
import { sfxComplete, sfxTap } from "./sound";
import { confettiBurst, haptic } from "./fx";
import { MascotBubble } from "./mascot";
import avatarIdle from "./assets/upkk-ai-avatar.webp";

const MARKS: PuasaMark[] = ["penuh", "separuh", "tidak"];

function markLabel(t: (typeof STR)["ms"], mark: PuasaMark): string {
  return mark === "penuh" ? t.ramadanMarkPenuh : mark === "separuh" ? t.ramadanMarkSeparuh : t.ramadanMarkTidak;
}

function markCellClass(mark: PuasaMark | undefined, isToday: boolean): string {
  const base = "flex min-h-[52px] flex-col items-center justify-center rounded-2xl px-1 py-1.5 text-center";
  const ring = isToday ? " ring-2 ring-[var(--gold)]" : "";
  if (mark === "penuh") return `${base} bg-emerald-600 text-white${ring}`;
  if (mark === "separuh") return `${base} bg-emerald-200 text-emerald-950${ring}`;
  if (mark === "tidak") return `${base} bg-[var(--sand)] text-[var(--dim)]${ring}`;
  return `${base} border border-[var(--border)] bg-white text-[var(--dim)]${ring}`;
}

function markGlyph(mark: PuasaMark | undefined): string {
  return mark === "penuh" ? "🌙" : mark === "separuh" ? "◐" : mark === "tidak" ? "·" : "";
}

function MarkButtons({
  lang,
  current,
  onPick,
  onClear,
}: {
  lang: Lang;
  current: PuasaMark | undefined;
  onPick: (m: PuasaMark) => void;
  onClear?: () => void;
}) {
  const t = STR[lang];
  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        {MARKS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => onPick(m)}
            aria-pressed={current === m}
            className={`font-display min-h-[52px] rounded-full px-2 py-2 text-base font-bold shadow ${
              current === m
                ? "bg-[var(--accent)] text-white"
                : m === "penuh"
                  ? "bg-emerald-100 text-emerald-950"
                  : m === "separuh"
                    ? "bg-[var(--sand)] text-[#4a3200]"
                    : "border-2 border-[var(--border)] bg-white text-[var(--dim)]"
            }`}
          >
            {markLabel(t, m)}
          </button>
        ))}
      </div>
      {onClear && current && (
        <button type="button" onClick={onClear} className="mt-2 min-h-[44px] w-full rounded-full border border-[var(--border)] bg-white px-3 py-1.5 text-sm font-bold text-[var(--dim)]">
          {t.ramadanMarkClear}
        </button>
      )}
    </div>
  );
}

// ── Kad rumah Ramadan ───────────────────────────────────────────────────────
export function RamadanHomeCard({
  progress,
  persist,
  lang,
  onOpen,
}: {
  progress: Progress;
  persist: (p: Progress) => void;
  lang: Lang;
  onOpen: () => void;
}) {
  const t = STR[lang];
  const [now, setNow] = useState(() => new Date());
  const [justMarked, setJustMarked] = useState<PuasaMark | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const r = progress.ramadan;
  if (!r.enabled) return null;

  const offset = r.startOffset;
  const inRamadan = isRamadan(now, offset);
  const todayKey = dateKey(now);
  const doa = todayDoa(now, offset);

  const pick = (m: PuasaMark) => {
    sfxTap();
    persist({ ...progress, ramadan: markPuasa(r, todayKey, m) });
    setJustMarked(m);
    if (m === "penuh") {
      sfxComplete();
      haptic("win");
      confettiBurst(cardRef.current);
    } else {
      haptic("tap");
    }
  };

  if (!inRamadan) {
    const days = daysToRamadan(now, offset);
    const sunatToday = isSunatDay(now);
    const sunatDone = !!r.sunatLog[todayKey];
    return (
      <section ref={cardRef} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm" aria-label={t.ramadanBannerTitle}>
        <div className="flex items-start gap-3">
          <img src={avatarIdle} alt="" className="h-14 w-14 shrink-0 rounded-2xl object-cover" width={56} height={56} />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-bold">{t.ramadanBannerTitle}</h2>
            <p className="mt-0.5 text-sm text-[var(--dim)]">{t.ramadanDaysToGo(days)}</p>
            <div className="mt-2">
              <MascotBubble text={t.ramadanHomeDoaLine(doa.title[lang])} state="encouraging" />
            </div>
          </div>
        </div>
        {sunatToday && (
          <button
            type="button"
            onClick={() => {
              sfxTap();
              persist({ ...progress, ramadan: toggleSunat(r, todayKey) });
            }}
            aria-pressed={sunatDone}
            className={`font-display mt-3 min-h-[52px] w-full rounded-full px-4 py-2 text-base font-bold shadow ${sunatDone ? "bg-[var(--accent)] text-white" : "bg-emerald-100 text-emerald-950"}`}
          >
            {sunatDone ? t.ramadanSunatDone : t.ramadanSunatMark}
          </button>
        )}
        <button type="button" onClick={onOpen} className="font-display mt-2 min-h-[52px] w-full rounded-full border-2 border-[var(--accent)] bg-white px-4 py-2 text-base font-bold text-[var(--accent)]">
          {t.ramadanOpenDiary}
        </button>
      </section>
    );
  }

  const day = ramadanDayOf(now, offset) ?? 1;
  const hijri = displayHijri(now, offset);
  const times = ramadanTimesFor(now, progress.solat);
  const mins = minutesToIftar(now, progress.solat);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const countdown =
    mins > 0
      ? mins >= 60
        ? t.ramadanCountdown(Math.floor(mins / 60), mins % 60)
        : t.ramadanCountdownMin(mins)
      : t.ramadanAfterIftar;
  const current = r.log[todayKey];

  return (
    <section ref={cardRef} className="rounded-3xl border-2 border-[var(--accent)] bg-[var(--surface)] p-4 shadow-sm" aria-label={t.ramadanBannerTitle}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold">{t.ramadanDayLine(day, 30)}</h2>
        <span className="rounded-full bg-[var(--sand)] px-3 py-1 text-sm font-bold">{t.ramadanHijriDate(hijri.day, HIJRI_MONTHS[lang][hijri.month - 1] ?? "", hijri.year)}</span>
      </div>
      <p className="font-display mt-1 text-xl font-black text-[var(--accent)]">{countdown}</p>
      <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
        <div className="rounded-2xl bg-[var(--sand)] px-1 py-2">
          <p className="text-xs font-bold">{t.ramadanImsak}</p>
          <p className="text-base font-black">{formatTimeShort(times.imsak)}</p>
        </div>
        <div className="rounded-2xl bg-[var(--sand)] px-1 py-2">
          <p className="text-xs font-bold">{t.ramadanSubuh}</p>
          <p className="text-base font-black">{formatTimeShort(times.subuh)}</p>
        </div>
        <div className="rounded-2xl bg-emerald-100 px-1 py-2 text-emerald-950">
          <p className="text-xs font-bold">{t.ramadanBerbuka}</p>
          <p className="text-base font-black">{formatTimeShort(times.maghrib)}</p>
        </div>
      </div>
      {nowMin < times.imsak && <p className="mt-2 text-sm font-semibold text-[var(--dim)]">{t.ramadanBeforeSahur}</p>}
      <div className="mt-3 flex items-start gap-3">
        <img src={avatarIdle} alt="" className="h-14 w-14 shrink-0 rounded-2xl object-cover" width={56} height={56} />
        <div className="min-w-0 flex-1">
          <MascotBubble text={t.ramadanHomeDoaLine(doa.title[lang])} state="encouraging" />
        </div>
      </div>
      <p className="font-display mt-3 text-base font-bold">{t.ramadanQuickTitle}</p>
      <div className="mt-2">
        <MarkButtons lang={lang} current={current} onPick={pick} />
      </div>
      {justMarked && <p className="mt-2 text-sm leading-relaxed">{PUASA_ENCOURAGE[lang][justMarked]}</p>}
      <button type="button" onClick={onOpen} className="font-display mt-3 min-h-[52px] w-full rounded-full bg-[var(--accent)] px-4 py-2 text-base font-bold text-white shadow">
        {t.ramadanOpenDiary}
      </button>
    </section>
  );
}

// ── Kad doa ─────────────────────────────────────────────────────────────────
export function DoaCardView({
  doa,
  lang,
  isToday,
  read,
  onRead,
}: {
  doa: DoaCard;
  lang: Lang;
  isToday: boolean;
  read: boolean;
  onRead: () => void;
}) {
  const t = STR[lang];
  return (
    <article className={`rounded-3xl border bg-[var(--surface)] p-4 shadow-sm ${isToday ? "border-2 border-[var(--gold)]" : "border-[var(--border)]"}`} aria-label={doa.title[lang]}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-[var(--accent)] px-3 py-1 text-sm font-bold text-white">{t.ramadanDoaDay(doa.day)}</span>
        {isToday && <span className="rounded-full bg-[var(--gold)] px-3 py-1 text-sm font-bold text-[#4a3200]">{t.ramadanDoaTodayBadge}</span>}
        {read && <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-900">{t.ramadanDoaDone}</span>}
      </div>
      <h3 className="font-display mt-2 text-xl font-bold">{doa.title[lang]}</h3>
      <p dir="rtl" lang="ar" className="mt-2 text-right text-3xl leading-loose">
        {doa.arabic}
      </p>
      <p className="mt-2 text-sm italic leading-relaxed text-[var(--dim)]">{doa.transliteration}</p>
      <p className="mt-3 text-sm font-bold">{t.ramadanDoaMeaning}</p>
      <p className="mt-0.5 text-base leading-relaxed">{lang === "en" ? doa.meaningEn : doa.meaningMs}</p>
      <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{lang === "en" ? doa.explainEn : doa.explainMs}</p>
      <p className="mt-2 text-xs font-semibold text-[var(--dim)]">
        {t.ramadanDoaSource}: {doa.source}
      </p>
      {!read && (
        <button type="button" onClick={onRead} className="font-display mt-3 min-h-[52px] w-full rounded-full bg-[var(--accent)] px-4 py-2 text-base font-bold text-white shadow">
          {t.ramadanDoaRead}
        </button>
      )}
    </article>
  );
}

// ── Sijil Ramadan ───────────────────────────────────────────────────────────
export function RamadanCertView({
  progress,
  lang,
  accountName,
  onClose,
}: {
  progress: Progress;
  lang: Lang;
  accountName: string;
  onClose: () => void;
}) {
  const t = STR[lang];
  const now = new Date();
  const w = lastRamadanWindow(now, progress.ramadan.startOffset);
  const counts = ramadanCounts(progress.ramadan, w);
  const name = progress.ramadan.certName.trim() || accountName;
  const dateText = now.toLocaleDateString(lang === "en" ? "en-GB" : "ms-MY", { day: "numeric", month: "long", year: "numeric" });
  return (
    <div>
      <div className="print-area cert-sheet mx-auto max-w-2xl rounded-3xl bg-white p-6 text-center shadow-md sm:p-10">
        <div className="cert-border rounded-2xl px-4 py-8 sm:px-10">
          <p className="text-4xl" aria-hidden="true">🌙</p>
          <h2 className="mt-2 text-3xl font-black text-emerald-900">{t.ramadanCertTitle}</h2>
          <p className="mt-1 text-sm font-semibold tracking-wide text-emerald-900/70">{t.ramadanHijriDate(9, HIJRI_MONTHS[lang][8] ?? "", w.hijriYear).replace(/^9 /, "")}</p>
          <p className="mt-6 text-base text-emerald-950/70">{t.ramadanCertIntro}</p>
          <p className="mt-1 text-3xl font-black text-emerald-950">{name}</p>
          <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-emerald-950/80">{t.ramadanCertLine(counts.penuh, counts.separuh)}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm font-bold text-emerald-900">
            <span className="rounded-full bg-amber-100 px-4 py-2">{t.ramadanStars(counts.stars)}</span>
            <span className="rounded-full bg-emerald-100 px-4 py-2">{t.ramadanCertDoa(progress.ramadan.doaRead.length)}</span>
          </div>
          <p className="mt-6 text-sm font-semibold text-emerald-950/60">{dateText}</p>
          <p className="mt-1 text-xs text-emerald-950/50">upkk.cloud · Game Jawi</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2 print:hidden">
        <button type="button" onClick={() => window.print()} className="font-display min-h-[52px] rounded-full bg-[var(--accent)] px-6 py-2 text-base font-bold text-white shadow">
          {t.ramadanPrint}
        </button>
        <button type="button" onClick={onClose} className="font-display min-h-[52px] rounded-full border border-[var(--border)] bg-white px-6 py-2 text-base font-bold text-[var(--dim)]">
          {t.ramadanClose}
        </button>
      </div>
    </div>
  );
}

// ── Paparan penuh Ramadan ───────────────────────────────────────────────────
export function RamadanView({
  progress,
  persist,
  lang,
  accountName,
}: {
  progress: Progress;
  persist: (p: Progress) => void;
  lang: Lang;
  accountName: string;
}) {
  const t = STR[lang];
  const [now, setNow] = useState(() => new Date());
  const [editDay, setEditDay] = useState<number | null>(null);
  const [openDoa, setOpenDoa] = useState<string | null>(null);
  const [showCert, setShowCert] = useState(false);
  const [lastMark, setLastMark] = useState<PuasaMark | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const r = progress.ramadan;
  const offset = r.startOffset;
  const w = displayWindow(now, offset);
  const inRamadan = isRamadan(now, offset);
  const todayDay = ramadanDayOf(now, offset);
  const counts = ramadanCounts(r, w);
  const streak = ramadanStreak(r, now, offset);
  const hijri = displayHijri(now, offset);
  const times = ramadanTimesFor(now, progress.solat);
  const mins = minutesToIftar(now, progress.solat);
  const doaToday = todayDoa(now, offset);
  const eligible = certEligible(r, now, offset);

  if (!r.enabled) {
    return (
      <div className="grid gap-4">
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
          <h2 className="font-display text-xl font-bold">{t.ramadanTitle}</h2>
          <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">{t.ramadanDisabled}</p>
        </section>
      </div>
    );
  }

  if (showCert) {
    return <RamadanCertView progress={progress} lang={lang} accountName={accountName} onClose={() => setShowCert(false)} />;
  }

  const dayKey = (d: number) => dateKey(new Date(w.start.getFullYear(), w.start.getMonth(), w.start.getDate() + (d - 1), 12));
  const isFuture = (d: number) => {
    const cell = new Date(w.start.getFullYear(), w.start.getMonth(), w.start.getDate() + (d - 1), 12);
    return cell.getTime() > new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12).getTime();
  };

  const pickFor = (d: number, m: PuasaMark) => {
    sfxTap();
    persist({ ...progress, ramadan: markPuasa(r, dayKey(d), m) });
    setLastMark(m);
    if (m === "penuh") {
      sfxComplete();
      haptic("win");
    } else {
      haptic("tap");
    }
  };

  // Minggu semasa untuk log sunat (Isnin–Ahad minggu ini).
  const monday = (() => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
    const dow = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - dow);
    return d;
  })();
  const weekDays = Array.from({ length: 7 }, (_, i) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i, 12));

  return (
    <div className="grid gap-4">
      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
        <h2 className="font-display text-2xl font-black">{t.ramadanTitle}</h2>
        <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{t.ramadanIntro}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-[var(--sand)] px-3 py-1 text-sm font-bold">{t.ramadanHijriDate(hijri.day, HIJRI_MONTHS[lang][hijri.month - 1] ?? "", hijri.year)}</span>
          {inRamadan && todayDay !== null && <span className="rounded-full bg-[var(--accent)] px-3 py-1 text-sm font-bold text-white">{t.ramadanDayLine(todayDay, 30)}</span>}
          <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-900">{t.ramadanStars(counts.stars)}</span>
          {streak > 0 && <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-900">{t.ramadanStreak(streak)}</span>}
        </div>
        {inRamadan ? (
          <>
            <p className="font-display mt-3 text-xl font-black text-[var(--accent)]">
              {mins > 0 ? (mins >= 60 ? t.ramadanCountdown(Math.floor(mins / 60), mins % 60) : t.ramadanCountdownMin(mins)) : t.ramadanAfterIftar}
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
              <div className="rounded-2xl bg-[var(--sand)] px-1 py-2">
                <p className="text-xs font-bold">{t.ramadanImsak}</p>
                <p className="text-base font-black">{formatTimeShort(times.imsak)}</p>
              </div>
              <div className="rounded-2xl bg-[var(--sand)] px-1 py-2">
                <p className="text-xs font-bold">{t.ramadanSubuh}</p>
                <p className="text-base font-black">{formatTimeShort(times.subuh)}</p>
              </div>
              <div className="rounded-2xl bg-emerald-100 px-1 py-2 text-emerald-950">
                <p className="text-xs font-bold">{t.ramadanBerbuka}</p>
                <p className="text-base font-black">{formatTimeShort(times.maghrib)}</p>
              </div>
            </div>
          </>
        ) : (
          <p className="mt-3 text-base font-semibold">{t.ramadanDaysToGo(daysToRamadan(now, offset))}</p>
        )}
      </section>

      {/* Diari puasa */}
      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm" aria-label={t.ramadanDiaryTitle}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-bold">{t.ramadanDiaryTitle}</h3>
          <span className="text-sm font-bold text-[var(--dim)]">{t.ramadanCountsLine(counts.penuh, counts.separuh)}</span>
        </div>
        <p className="mt-1 text-sm font-semibold text-[var(--dim)]">{t.ramadanCalendarTitle}</p>
        <div className="mt-2 grid grid-cols-5 gap-1.5 sm:grid-cols-6">
          {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => {
            const mark = r.log[dayKey(d)];
            const future = isFuture(d);
            return (
              <button
                key={d}
                type="button"
                disabled={future}
                onClick={() => {
                  sfxTap();
                  setEditDay(editDay === d ? null : d);
                  setLastMark(null);
                }}
                aria-label={`${t.ramadanDayLabel(d)}${mark ? ` — ${markLabel(t, mark)}` : ""}`}
                aria-pressed={editDay === d}
                className={`${markCellClass(mark, inRamadan && todayDay === d)} ${future ? "opacity-40" : ""} ${editDay === d ? "ring-2 ring-[var(--accent)]" : ""}`}
              >
                <span className="text-base font-black">{d}</span>
                <span className="text-sm leading-none" aria-hidden="true">{markGlyph(mark)}</span>
              </button>
            );
          })}
        </div>
        {editDay !== null && (
          <div className="mt-3 rounded-2xl bg-[var(--sand)] p-3">
            <p className="font-display text-base font-bold">{t.ramadanEditDay(editDay)}</p>
            <div className="mt-2">
              <MarkButtons
                lang={lang}
                current={r.log[dayKey(editDay)]}
                onPick={(m) => pickFor(editDay, m)}
                onClear={() => {
                  sfxTap();
                  persist({ ...progress, ramadan: unmarkPuasa(r, dayKey(editDay)) });
                  setLastMark(null);
                }}
              />
            </div>
            {lastMark && <p className="mt-2 text-sm leading-relaxed">{PUASA_ENCOURAGE[lang][lastMark]}</p>}
          </div>
        )}
        {eligible && (
          <button type="button" onClick={() => setShowCert(true)} className="font-display mt-3 min-h-[52px] w-full rounded-full bg-[var(--gold)] px-4 py-2 text-base font-bold text-[#4a3200] shadow">
            {t.ramadanCertButton}
          </button>
        )}
      </section>

      {/* Mod persediaan: puasa sunat Isnin/Khamis */}
      {!inRamadan && (
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm" aria-label={t.ramadanSunatTitle}>
          <h3 className="font-display text-lg font-bold">{t.ramadanPersediaanTitle}</h3>
          <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{t.ramadanPersediaanDesc}</p>
          <p className="font-display mt-3 text-base font-bold">{t.ramadanSunatTitle}</p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">{t.ramadanSunatDesc}</p>
          <div className="mt-2 grid grid-cols-7 gap-1.5">
            {weekDays.map((d) => {
              const key = dateKey(d);
              const sunat = isSunatDay(d);
              const done = !!r.sunatLog[key];
              const isToday = key === dateKey(now);
              return (
                <button
                  key={key}
                  type="button"
                  disabled={!sunat}
                  onClick={() => {
                    sfxTap();
                    persist({ ...progress, ramadan: toggleSunat(r, key) });
                  }}
                  aria-pressed={done}
                  className={`flex min-h-[52px] flex-col items-center justify-center rounded-2xl px-1 py-1.5 text-center ${
                    done ? "bg-emerald-600 text-white" : sunat ? "bg-emerald-100 text-emerald-950" : "border border-[var(--border)] bg-white text-[var(--dim)] opacity-50"
                  } ${isToday ? "ring-2 ring-[var(--gold)]" : ""}`}
                >
                  <span className="text-xs font-bold">{d.toLocaleDateString(lang === "en" ? "en-GB" : "ms-MY", { weekday: "short" })}</span>
                  <span className="text-base font-black">{d.getDate()}</span>
                  <span className="text-sm leading-none" aria-hidden="true">{done ? "🌙" : ""}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Doa hari ini + arkib */}
      <section className="grid gap-3" aria-label={t.ramadanDoaTitle}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-bold">{t.ramadanTodayDoa}</h3>
          <span className="rounded-full bg-[var(--sand)] px-3 py-1 text-sm font-bold">{t.ramadanDoaProgress(r.doaRead.length, 30)}</span>
        </div>
        <DoaCardView
          doa={doaToday}
          lang={lang}
          isToday
          read={r.doaRead.includes(doaToday.id)}
          onRead={() => {
            sfxComplete();
            haptic("win");
            persist({ ...progress, ramadan: markDoaRead(r, doaToday.id) });
          }}
        />
        <h3 className="font-display mt-2 text-lg font-bold">{t.ramadanDoaArchive}</h3>
        <div className="grid gap-2">
          {DOA_RAMADAN.map((c) => {
            const open = openDoa === c.id;
            const read = r.doaRead.includes(c.id);
            return (
              <div key={c.id}>
                <button
                  type="button"
                  onClick={() => {
                    sfxTap();
                    setOpenDoa(open ? null : c.id);
                  }}
                  aria-expanded={open}
                  className={`flex min-h-[52px] w-full items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-left ${open ? "border-[var(--accent)] bg-emerald-50" : "border-[var(--border)] bg-[var(--surface)]"}`}
                >
                  <span className="font-display text-base font-bold">
                    {t.ramadanDoaDay(c.day)} — {c.title[lang]}
                  </span>
                  <span className="shrink-0 text-sm font-bold text-[var(--dim)]">{read ? "✓" : ""} {open ? "▴" : "▾"}</span>
                </button>
                {open && (
                  <div className="mt-2">
                    <DoaCardView
                      doa={c}
                      lang={lang}
                      isToday={c.id === doaToday.id}
                      read={read}
                      onRead={() => {
                        sfxComplete();
                        haptic("win");
                        persist({ ...progress, ramadan: markDoaRead(r, c.id) });
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

// ── Seksyen Laporan Ibu Bapa ────────────────────────────────────────────────
export function RamadanLaporanSection({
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
  const r = progress.ramadan;
  const w = displayWindow(now, r.startOffset);
  const counts = ramadanCounts(r, w);
  const week = ramadanWeekSummary(r, now);
  const firstDay = ramadanWindow(w.hijriYear, r.startOffset).start;
  const firstDayText = firstDay.toLocaleDateString(lang === "en" ? "en-GB" : "ms-MY", { day: "numeric", month: "long", year: "numeric" });
  const dayKey = (d: number) => dateKey(new Date(w.start.getFullYear(), w.start.getMonth(), w.start.getDate() + (d - 1), 12));

  return (
    <section className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm" aria-label={t.ramadanParentTitle}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-lg font-bold">{t.ramadanParentTitle}</h3>
        <span className="rounded-full bg-[var(--sand)] px-3 py-1 text-sm font-bold">{t.ramadanStars(counts.stars)}</span>
      </div>
      <p className="mt-1 text-sm text-[var(--dim)]">{t.ramadanCountsLine(counts.penuh, counts.separuh)}</p>

      <p className="mt-3 text-sm font-bold">{t.ramadanWeekTitle}</p>
      <p className="mt-0.5 text-base font-semibold">{t.ramadanWeekLine(week.penuh, week.separuh, week.tidak)}</p>

      <div className="mt-3 grid grid-cols-10 gap-1" aria-label={t.ramadanCalendarTitle}>
        {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => {
          const mark = r.log[dayKey(d)];
          return (
            <div key={d} className={`flex min-h-[36px] flex-col items-center justify-center rounded-lg text-center ${mark === "penuh" ? "bg-emerald-600 text-white" : mark === "separuh" ? "bg-emerald-200 text-emerald-950" : mark === "tidak" ? "bg-[var(--sand)] text-[var(--dim)]" : "border border-[var(--border)] bg-white text-[var(--dim)]"}`}>
              <span className="text-xs font-black">{d}</span>
              <span className="text-[10px] leading-none" aria-hidden="true">{markGlyph(mark)}</span>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-sm font-semibold text-[var(--dim)]">{t.ramadanDoaProgress(r.doaRead.length, 30)}</p>

      {persist && (
        <div className="mt-3 grid gap-2 rounded-2xl bg-[var(--sand)] p-3">
          <label className="flex min-h-[44px] items-center justify-between gap-2 text-sm font-semibold">
            <span>{t.ramadanEnableLabel}</span>
            <input
              type="checkbox"
              checked={r.enabled}
              onChange={(e) => persist({ ...progress, ramadan: { ...r, enabled: e.target.checked } })}
              className="h-6 w-6 accent-[var(--accent)]"
            />
          </label>
          <label className="flex min-h-[44px] items-center justify-between gap-2 text-sm font-semibold">
            <span>{t.ramadanOffsetLabel}</span>
            <select
              value={r.startOffset}
              onChange={(e) => persist({ ...progress, ramadan: { ...r, startOffset: Number(e.target.value) } })}
              className="min-h-[44px] rounded-xl border border-[var(--border)] bg-white px-2 py-1 text-sm font-semibold"
            >
              <option value={-1}>{t.ramadanOffsetMinus}</option>
              <option value={0}>{t.ramadanOffsetZero}</option>
              <option value={1}>{t.ramadanOffsetPlus}</option>
            </select>
          </label>
          <p className="text-xs leading-relaxed text-[var(--dim)]">{t.ramadanOffsetHelp}</p>
          <p className="text-sm font-bold">{t.ramadanFirstDay(firstDayText)}</p>
          <label className="grid gap-1 text-sm font-semibold">
            <span>{t.ramadanCertNameLabel}</span>
            <input
              type="text"
              value={r.certName}
              maxLength={60}
              onChange={(e) => persist({ ...progress, ramadan: { ...r, certName: e.target.value } })}
              className="min-h-[44px] rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-base font-semibold"
            />
          </label>
        </div>
      )}
      <p className="mt-2 text-xs text-[var(--dim)]">{t.ramadanParentNote}</p>
    </section>
  );
}
