// Kad Bismillah + cip zikir terapung (v1.7.1). Kad Bismillah muncul masa
// mula main (skrin mula permainan + masuk Dunia Jawi), disuarakan dengan
// suara kanak-kanak pilihan ibu bapa; sentuh untuk teruskan atau hilang
// sendiri ~2.5 saat. Jika suara senyap, kad tetap muncul tanpa suara.

import { useEffect, useRef, useState } from "react";
import { STR, type Lang } from "./i18n";
import { BISMILLAH, speakBismillah, type ZikirPhrase } from "./zikir";

export function BismillahCard({ lang, onDone }: { lang: Lang; onDone: () => void }) {
  const t = STR[lang];
  const doneRef = useRef(false);

  const done = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone();
  };

  useEffect(() => {
    const speakTimer = window.setTimeout(() => speakBismillah(), 250);
    const doneTimer = window.setTimeout(done, 2500);
    return () => {
      window.clearTimeout(speakTimer);
      window.clearTimeout(doneTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-label={BISMILLAH.rumi}
      onClick={done}
    >
      <div className="pop-in w-full max-w-sm rounded-[28px] border-4 border-[var(--gold)] bg-[var(--surface)] p-5 text-center shadow-2xl">
        <p className="text-3xl leading-relaxed" dir="rtl" lang="ar">
          {BISMILLAH.arab}
        </p>
        <p className="font-display mt-2 text-lg font-black text-[var(--accent-dark)]">{BISMILLAH.rumi}</p>
        <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{t.bismillahMeaning}</p>
        <button
          type="button"
          onClick={done}
          className="font-display mt-4 min-h-[52px] w-full rounded-full bg-[var(--accent)] px-4 py-2 text-lg font-bold text-white shadow"
        >
          {t.bismillahContinue}
        </button>
        <p className="mt-2 text-xs font-semibold text-[var(--dim)]">{t.bismillahTapHint}</p>
      </div>
    </div>
  );
}

/** Cip zikir terapung: Arab + Rumi + makna, muncul apabila frasa bersuara. */
export function ZikirChip({
  phrase,
  lang,
}: {
  phrase: { phrase: ZikirPhrase; key: number } | null;
  lang: Lang;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!phrase) return;
    setVisible(true);
    const id = window.setTimeout(() => setVisible(false), 1700);
    return () => window.clearTimeout(id);
  }, [phrase]);

  if (!phrase || !visible) return null;
  return (
    <div
      key={phrase.key}
      className="zikir-chip pointer-events-none fixed inset-x-0 top-[18%] z-[65] flex justify-center px-4"
      role="status"
      aria-label={phrase.phrase.rumi}
    >
      <div className="rounded-full border-2 border-[var(--gold)] bg-[var(--accent-dark)]/90 px-5 py-2 text-center shadow-xl">
        <span className="text-xl leading-none text-white" dir="rtl" lang="ar">
          {phrase.phrase.arab}
        </span>
        <span className="font-display ml-2 text-base font-black text-[var(--gold)]">{phrase.phrase.rumi}</span>
        <span className="block text-xs font-semibold text-white/85">{phrase.phrase.meaning[lang]}</span>
      </div>
    </div>
  );
}
