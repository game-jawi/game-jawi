// Permainan Mini (v1.4.0): hab + empat permainan santai — Padan
// Pasangan, Susun Ayat Jawi, Teka Perkataan, Kira Cepat. Tiada nyawa,
// tiada kalah: setiap permainan yang siap memberi bintang (≥1) dan
// dinar ikut formula modul lain (unit betul × 5 + bintang × 10).
// Bintang terbaik disimpan dalam progress.stars["mini-<permainan>"]
// supaya jumlah bintang HUD turut mengira; rekod terperinci dan
// permainan separuh jalan (Susun/Teka) dalam localStorage gj-mini-v1.

import { useEffect, useRef, useState } from "react";
import type { Progress } from "./api";
import { STR, type Lang } from "./i18n";
import { sfxCoin, sfxComplete, sfxCorrect, sfxFlip, sfxSnap, sfxTap, sfxWinArpeggio, sfxWrongSoft } from "./sound";
import { confettiBurst, flyReward, haptic } from "./fx";
import { emitMascot, mascotForAnswer } from "./mascot";

function celebrate() {
  sfxWinArpeggio();
  emitMascot("celebrating");
  confettiBurst();
  flyReward(null, "star");
  haptic("win");
}
function answerFx(correct: boolean) {
  mascotForAnswer(correct);
  haptic(correct ? "correct" : "wrong");
}
import {
  GUESS_WORDS,
  JAWI_ALPHABET,
  MATCH_PAIRS,
  KIRA_SECONDS,
  PADAN_DIFFICULTIES,
  SENTENCES,
  SUSUN_ROUND,
  TEKA_ROUND,
  checkSentence,
  genQuestion,
  guessState,
  hintLetter,
  isMatchWin,
  kiraStars,
  loadMiniProgress,
  matchStars,
  miniTodayISO,
  pickPairs,
  rewardFor,
  sample,
  saveMiniProgress,
  sentenceTiles,
  shuffleDeck,
  susunStars,
  tekaStars,
  type KiraQuestion,
  type MatchCard,
  type MiniGameId,
  type MiniProgress,
  type WordTile,
} from "./mini-data";

interface MiniViewProps {
  progress: Progress;
  persist: (next: Progress) => void;
  lang: Lang;
  /** Permainan untuk dibuka terus (pautan dalam #mini-<permainan> / Sambung). */
  initialGame?: MiniGameId | null;
}

type Screen = "hub" | MiniGameId;

function gameName(t: (typeof STR)["ms"], id: MiniGameId): string {
  if (id === "padan") return t.miniPadanName;
  if (id === "susun") return t.miniSusunName;
  if (id === "teka") return t.miniTekaName;
  return t.miniKiraName;
}

function gameDesc(t: (typeof STR)["ms"], id: MiniGameId): string {
  if (id === "padan") return t.miniPadanDesc;
  if (id === "susun") return t.miniSusunDesc;
  if (id === "teka") return t.miniTekaDesc;
  return t.miniKiraDesc;
}

function MiniIcon({ id }: { id: MiniGameId }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    viewBox: "0 0 24 24",
    "aria-hidden": true,
    width: 30,
    height: 30,
  };
  if (id === "padan") {
    return (
      <svg {...common}>
        <rect x="3" y="6" width="11" height="14" rx="2" />
        <rect x="10" y="3" width="11" height="14" rx="2" fill="#fff" />
        <path d="M13.5 8.5l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (id === "susun") {
    return (
      <svg {...common}>
        <rect x="3" y="5" width="8" height="6" rx="1.5" />
        <rect x="13" y="5" width="8" height="6" rx="1.5" />
        <rect x="8" y="13" width="8" height="6" rx="1.5" />
      </svg>
    );
  }
  if (id === "teka") {
    return (
      <svg {...common}>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="M15.5 15.5L21 21" />
        <path d="M8.2 8.2a2.3 2.3 0 1 1 3.1 2.1c-.7.3-1 .8-1 1.6" />
        <circle cx="10.3" cy="14.6" r="0.7" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l3 2M9.5 2.5h5M12 2.5V5" />
    </svg>
  );
}

function StarsRow({ n }: { n: number }) {
  return (
    <span aria-label={`${n}/3`} style={{ fontSize: 30, letterSpacing: 3 }}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{ color: i < n ? "#e8a91c" : "#d8d2bd" }}>★</span>
      ))}
    </span>
  );
}

function GameHeader({ title, onBack, lang }: { title: string; onBack: () => void; lang: Lang }) {
  const t = STR[lang];
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => { sfxTap(); onBack(); }}
        className="gj-mini-tile rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-sm font-bold text-[var(--accent)]"
      >
        ← {t.miniBack}
      </button>
      <h3 className="font-display text-xl font-bold">{title}</h3>
    </div>
  );
}

function DonePanel({
  lang,
  stars,
  coins,
  extra,
  onAgain,
  onBack,
}: {
  lang: Lang;
  stars: number;
  coins: number;
  extra?: string;
  onAgain: () => void;
  onBack: () => void;
}) {
  const t = STR[lang];
  return (
    <div className="pop-in mt-4 rounded-3xl border border-[var(--border)] bg-white p-5 text-center shadow-sm">
      <p className="font-display text-2xl font-bold text-[var(--accent)]">{t.miniDoneTitle}</p>
      <div className="mt-2"><StarsRow n={stars} /></div>
      <p className="mt-2 text-base font-semibold">{t.miniEarned(coins, stars)}</p>
      {extra && <p className="mt-1 text-sm font-semibold text-[var(--dim)]">{extra}</p>}
      <div className="mt-4 grid gap-2">
        <button
          type="button"
          onClick={() => { sfxTap(); onAgain(); }}
          className="font-display gj-mini-choice rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white"
        >
          {t.miniPlayAgain}
        </button>
        <button
          type="button"
          onClick={() => { sfxTap(); onBack(); }}
          className="font-display gj-mini-choice rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-lg font-bold text-[var(--accent)]"
        >
          {t.miniBack}
        </button>
      </div>
    </div>
  );
}

/** Beri dinar + bintang terbaik ke dalam kemajuan utama (sekali sahaja sepusingan). */
function awardMini(
  progress: Progress,
  persist: (next: Progress) => void,
  game: MiniGameId,
  correctUnits: number,
  stars: number,
): { coins: number; stars: number } {
  const r = rewardFor(correctUnits, stars);
  const key = `mini-${game}`;
  const prev = progress.stars[key] ?? 0;
  persist({
    ...progress,
    coins: progress.coins + r.coins,
    stars: { ...progress.stars, [key]: Math.max(prev, r.stars) },
  });
  return r;
}

function bumpMini(mutator: (p: MiniProgress) => void): MiniProgress {
  const p = loadMiniProgress();
  mutator(p);
  saveMiniProgress(p);
  return p;
}

// ── Hab Permainan Mini ──────────────────────────────────────────────────────

export function MiniHubView({ progress, persist, lang, initialGame }: MiniViewProps) {
  const t = STR[lang];
  const [screen, setScreen] = useState<Screen>(initialGame ?? "hub");
  const [mini, setMini] = useState<MiniProgress>(() => loadMiniProgress());

  useEffect(() => {
    if (initialGame) setScreen(initialGame);
  }, [initialGame]);

  const open = (id: MiniGameId) => {
    sfxTap();
    setScreen(id);
  };
  const backToHub = () => {
    setMini(loadMiniProgress());
    setScreen("hub");
  };

  if (screen === "padan") return <PadanView progress={progress} persist={persist} lang={lang} onBack={backToHub} />;
  if (screen === "susun") return <SusunView progress={progress} persist={persist} lang={lang} onBack={backToHub} />;
  if (screen === "teka") return <TekaView progress={progress} persist={persist} lang={lang} onBack={backToHub} />;
  if (screen === "kira") return <KiraView progress={progress} persist={persist} lang={lang} onBack={backToHub} />;

  const games: MiniGameId[] = ["padan", "susun", "teka", "kira"];
  return (
    <div className="mt-4">
      <h2 className="font-display text-2xl font-bold">{t.miniTitle}</h2>
      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{t.miniIntro}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {games.map((id) => {
          const best = mini.bestStars[id];
          const padanMoves = Object.values(mini.padanBestMoves);
          return (
            <div key={id} className="rounded-3xl border border-[var(--border)] bg-white p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e2f2e7] text-[var(--accent)]">
                  <MiniIcon id={id} />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-lg font-bold leading-tight">{gameName(t, id)}</p>
                  <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">{gameDesc(t, id)}</p>
                </div>
              </div>
              <p className="mt-3 text-sm font-semibold text-[var(--dim)]">
                {best > 0 ? t.miniBestStars(best) : t.miniNotPlayed}
                {id === "kira" && mini.kiraBest > 0 ? ` · ${t.miniKiraBest(mini.kiraBest)}` : ""}
                {id === "padan" && padanMoves.length > 0 ? ` · ${t.miniPadanBestMoves(Math.min(...padanMoves))}` : ""}
              </p>
              <button
                type="button"
                onClick={() => open(id)}
                className="font-display gj-mini-choice mt-3 w-full rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white"
              >
                {t.miniPlay}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface GameProps {
  progress: Progress;
  persist: (next: Progress) => void;
  lang: Lang;
  onBack: () => void;
}

// ── 1) Padan Pasangan ───────────────────────────────────────────────────────

function PadanView({ progress, persist, lang, onBack }: GameProps) {
  const t = STR[lang];
  const [pairsCount, setPairsCount] = useState<number>(6);
  const [deck, setDeck] = useState<MatchCard[]>([]);
  const [openKeys, setOpenKeys] = useState<string[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [lock, setLock] = useState(false);
  const [result, setResult] = useState<{ stars: number; coins: number } | null>(null);
  const awardedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const start = (count: number) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    const pairs = pickPairs(count, Math.random);
    setPairsCount(count);
    setDeck(shuffleDeck(pairs, Math.random));
    setOpenKeys([]);
    setMatched(new Set());
    setMoves(0);
    setLock(false);
    setResult(null);
    awardedRef.current = false;
    bumpMini((p) => {
      p.plays.padan += 1;
      p.lastPlayed.padan = miniTodayISO();
    });
  };

  useEffect(() => {
    start(6);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finish = (finalMoves: number) => {
    if (awardedRef.current) return;
    awardedRef.current = true;
    const stars = matchStars(finalMoves, pairsCount);
    const r = awardMini(progress, persist, "padan", pairsCount, stars);
    bumpMini((p) => {
      p.completions.padan += 1;
      p.bestStars.padan = Math.max(p.bestStars.padan, stars);
      const k = String(pairsCount);
      const prev = p.padanBestMoves[k];
      if (prev === undefined || finalMoves < prev) p.padanBestMoves[k] = finalMoves;
      p.lastPlayed.padan = miniTodayISO();
    });
    sfxComplete();
    sfxCoin();
    celebrate();
    setResult({ stars: r.stars, coins: r.coins });
  };

  const onCard = (card: MatchCard) => {
    if (lock || result) return;
    if (matched.has(card.pairId) || openKeys.includes(card.key)) return;
    sfxTap();
    const nextOpen = [...openKeys, card.key];
    setOpenKeys(nextOpen);
    if (nextOpen.length < 2) return;
    const finalMoves = moves + 1;
    setMoves(finalMoves);
    const first = deck.find((c) => c.key === nextOpen[0]);
    if (first && first.pairId === card.pairId) {
      const nextMatched = new Set(matched);
      nextMatched.add(card.pairId);
      setMatched(nextMatched);
      setOpenKeys([]);
      sfxCorrect();
      answerFx(true);
      if (isMatchWin(nextMatched.size, pairsCount)) finish(finalMoves);
    } else {
      setLock(true);
      sfxWrongSoft();
      answerFx(false);
      timerRef.current = window.setTimeout(() => {
        setOpenKeys([]);
        setLock(false);
      }, 850);
    }
  };

  const cols = pairsCount === 6 ? 3 : 4;
  return (
    <div className="mt-4">
      <GameHeader title={t.miniPadanName} onBack={onBack} lang={lang} />
      <p className="mt-2 rounded-2xl bg-[var(--sand)] px-4 py-3 text-sm font-medium leading-relaxed">{t.miniPadanHow}</p>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={t.miniPadanName}>
        {PADAN_DIFFICULTIES.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => { sfxTap(); start(n); }}
            aria-pressed={pairsCount === n}
            className={`gj-mini-tile rounded-full px-4 py-2 text-sm font-bold ${pairsCount === n ? "bg-[var(--accent)] text-white" : "border border-[var(--border)] bg-white text-[var(--dim)]"}`}
          >
            {t.miniPairs(n)}
          </button>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-sm font-bold">
        <span>{t.miniMoves(moves)}</span>
        <span>{t.miniMatched(matched.size, pairsCount)}</span>
      </div>
      <div className="mt-2 grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {deck.map((card) => {
          const isOpen = openKeys.includes(card.key) || matched.has(card.pairId);
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => onCard(card)}
              aria-label={isOpen ? card.text : t.miniPadanName}
              aria-pressed={isOpen}
              className={`gj-mini-card ${isOpen ? "flipped" : ""} ${matched.has(card.pairId) ? "matched" : ""}`}
            >
              <span className="gj-mini-card-inner">
                <span className="gj-mini-face gj-mini-face-back">
                  <span className="jawi-baca" style={{ fontSize: 26 }}>ج</span>
                </span>
                <span className="gj-mini-face gj-mini-face-front">
                  {card.kind === "ar" ? (
                    <span className="jawi-baca" style={{ fontSize: 22, lineHeight: 1.5 }}>{card.text}</span>
                  ) : (
                    <span className="text-sm font-bold leading-tight">{lang === "en" ? (deckEnText(card) ?? card.text) : card.text}</span>
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      {result && (
        <DonePanel
          lang={lang}
          stars={result.stars}
          coins={result.coins}
          extra={`${t.miniMoves(moves)} · ${t.miniPairs(pairsCount)}`}
          onAgain={() => start(pairsCount)}
          onBack={onBack}
        />
      )}
    </div>
  );
}

// Makna Inggeris untuk kad makna apabila UI dalam English.
function deckEnText(card: MatchCard): string | null {
  return MATCH_PAIRS.find((p) => p.id === card.pairId)?.en ?? null;
}

// ── 2) Susun Ayat Jawi ──────────────────────────────────────────────────────

function SusunView({ progress, persist, lang, onBack }: GameProps) {
  const t = STR[lang];
  const [sentenceIds, setSentenceIds] = useState<string[]>([]);
  const [idx, setIdx] = useState(0);
  const [tiles, setTiles] = useState<WordTile[]>([]);
  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const [wrongChecks, setWrongChecks] = useState(0);
  const [feedback, setFeedback] = useState<"none" | "wrong" | "correct">("none");
  const [result, setResult] = useState<{ stars: number; coins: number } | null>(null);
  const awardedRef = useRef(false);

  const sentence = SENTENCES.find((s) => s.id === sentenceIds[idx]);

  const saveProgress = (ids: string[], i: number, placedWords: string[], wrong: number) => {
    bumpMini((p) => {
      p.susun = { sentenceIds: ids, idx: i, placedWords, wrongChecks: wrong, date: miniTodayISO() };
      p.lastPlayed.susun = miniTodayISO();
    });
  };

  const setupSentence = (ids: string[], i: number, placedWords: string[]) => {
    const s = SENTENCES.find((x) => x.id === ids[i]);
    if (!s) return;
    const nextTiles = sentenceTiles(s, Math.random);
    setTiles(nextTiles);
    const used = new Set<string>();
    const restored: string[] = [];
    for (const w of placedWords) {
      const tile = nextTiles.find((x) => x.word === w && !used.has(x.id));
      if (tile) {
        used.add(tile.id);
        restored.push(tile.id);
      }
    }
    setPlacedIds(restored);
    setFeedback("none");
  };

  const startRound = () => {
    const ids = sample(SENTENCES, SUSUN_ROUND, Math.random).map((s) => s.id);
    setSentenceIds(ids);
    setIdx(0);
    setWrongChecks(0);
    setResult(null);
    awardedRef.current = false;
    bumpMini((p) => {
      p.plays.susun += 1;
      p.lastPlayed.susun = miniTodayISO();
    });
    setupSentence(ids, 0, []);
    saveProgress(ids, 0, [], 0);
  };

  useEffect(() => {
    const saved = loadMiniProgress().susun;
    if (saved && saved.sentenceIds.length > 0 && saved.idx < saved.sentenceIds.length) {
      setSentenceIds(saved.sentenceIds);
      setIdx(saved.idx);
      setWrongChecks(saved.wrongChecks);
      setupSentence(saved.sentenceIds, saved.idx, saved.placedWords);
    } else {
      startRound();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const placedWords = placedIds
    .map((id) => tiles.find((x) => x.id === id)?.word)
    .filter((w): w is string => typeof w === "string");

  const place = (tile: WordTile) => {
    if (feedback === "correct" || result) return;
    if (placedIds.includes(tile.id)) return;
    sfxTap();
    const next = [...placedIds, tile.id];
    setPlacedIds(next);
    setFeedback("none");
    const words = next.map((id) => tiles.find((x) => x.id === id)?.word).filter((w): w is string => typeof w === "string");
    saveProgress(sentenceIds, idx, words, wrongChecks);
  };

  const remove = (tileId: string) => {
    if (feedback === "correct" || result) return;
    sfxTap();
    const next = placedIds.filter((id) => id !== tileId);
    setPlacedIds(next);
    setFeedback("none");
    const words = next.map((id) => tiles.find((x) => x.id === id)?.word).filter((w): w is string => typeof w === "string");
    saveProgress(sentenceIds, idx, words, wrongChecks);
  };

  const clear = () => {
    if (feedback === "correct" || result) return;
    sfxTap();
    setPlacedIds([]);
    setFeedback("none");
    saveProgress(sentenceIds, idx, [], wrongChecks);
  };

  const check = () => {
    if (!sentence || feedback === "correct") return;
    if (checkSentence(placedWords, sentence)) {
      setFeedback("correct");
      sfxCorrect();
      answerFx(true);
    } else {
      const wrong = wrongChecks + 1;
      setWrongChecks(wrong);
      setFeedback("wrong");
      sfxWrongSoft();
      answerFx(false);
      saveProgress(sentenceIds, idx, placedWords, wrong);
    }
  };

  const next = () => {
    const ni = idx + 1;
    if (ni >= sentenceIds.length) {
      if (awardedRef.current) return;
      awardedRef.current = true;
      const stars = susunStars(wrongChecks);
      const r = awardMini(progress, persist, "susun", sentenceIds.length, stars);
      bumpMini((p) => {
        p.completions.susun += 1;
        p.bestStars.susun = Math.max(p.bestStars.susun, stars);
        p.susun = null;
        p.lastPlayed.susun = miniTodayISO();
      });
      sfxComplete();
      sfxCoin();
      setResult({ stars: r.stars, coins: r.coins });
      return;
    }
    sfxTap();
    setIdx(ni);
    setupSentence(sentenceIds, ni, []);
    saveProgress(sentenceIds, ni, [], wrongChecks);
  };

  if (!sentence && !result) {
    return (
      <div className="mt-4">
        <GameHeader title={t.miniSusunName} onBack={onBack} lang={lang} />
        <p className="mt-3 text-sm font-semibold text-[var(--dim)]">{t.miniKeepGoing}</p>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <GameHeader title={t.miniSusunName} onBack={onBack} lang={lang} />
      <p className="mt-2 rounded-2xl bg-[var(--sand)] px-4 py-3 text-sm font-medium leading-relaxed">{t.miniSusunHow}</p>
      {sentence && !result && (
        <>
          <div className="mt-3 flex items-center justify-between text-sm font-bold">
            <span>{t.miniSusunRound(idx + 1, sentenceIds.length)}</span>
            <span className="rounded-full bg-[#e2f2e7] px-3 py-1 text-xs font-bold text-[var(--accent)]">{sentence.topic}</span>
          </div>

          <div
            dir="rtl"
            className="mt-2 flex min-h-[64px] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-[var(--border)] bg-white px-3 py-2"
            aria-label={t.miniSusunName}
          >
            {placedIds.length === 0 && (
              <span className="text-sm font-semibold text-[var(--dim)]">{t.miniSusunPlacedHint}</span>
            )}
            {placedIds.map((id) => {
              const tile = tiles.find((x) => x.id === id);
              if (!tile) return null;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => remove(id)}
                  className="gj-mini-tile jawi-baca rounded-xl bg-[var(--accent)] px-3 py-1 text-xl font-bold text-white"
                >
                  {tile.word}
                </button>
              );
            })}
          </div>

          <div dir="rtl" className="mt-3 flex flex-wrap gap-2">
            {tiles
              .filter((tile) => !placedIds.includes(tile.id))
              .map((tile) => (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => place(tile)}
                  className="gj-mini-tile jawi-baca rounded-xl border-2 border-[var(--border)] bg-white px-3 py-1 text-xl font-bold text-[var(--text)]"
                >
                  {tile.word}
                </button>
              ))}
          </div>

          {feedback === "correct" ? (
            <div className="pop-in mt-4 rounded-2xl bg-[#e2f2e7] px-4 py-3">
              <p className="font-display text-lg font-bold text-[var(--accent)]">{t.miniSusunCorrect}</p>
              <p className="mt-1 text-base font-semibold">{lang === "en" ? sentence.en : sentence.ms}</p>
              <button
                type="button"
                onClick={next}
                className="font-display gj-mini-choice mt-3 w-full rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white"
              >
                {t.miniSusunNext}
              </button>
            </div>
          ) : (
            <>
              {feedback === "wrong" && (
                <p className="mt-3 rounded-2xl bg-[#fdf3d7] px-4 py-3 text-sm font-semibold" role="status">
                  {t.miniSusunTryAgain} {t.miniKeepGoing}
                </p>
              )}
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={clear}
                  className="font-display gj-mini-choice rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-base font-bold text-[var(--dim)]"
                >
                  {t.miniSusunClear}
                </button>
                <button
                  type="button"
                  onClick={check}
                  disabled={placedIds.length !== sentence.words.length}
                  className="font-display gj-mini-choice rounded-2xl bg-[var(--accent)] px-4 py-3 text-base font-bold text-white disabled:opacity-40"
                >
                  {t.miniSusunCheck}
                </button>
              </div>
            </>
          )}
        </>
      )}
      {result && (
        <DonePanel lang={lang} stars={result.stars} coins={result.coins} onAgain={startRound} onBack={onBack} />
      )}
    </div>
  );
}

// ── 3) Teka Perkataan ───────────────────────────────────────────────────────

function TekaView({ progress, persist, lang, onBack }: GameProps) {
  const t = STR[lang];
  const [wordIds, setWordIds] = useState<string[]>([]);
  const [idx, setIdx] = useState(0);
  const [guessed, setGuessed] = useState<string[]>([]);
  const [hinted, setHinted] = useState<string[]>([]);
  const [wrongTotal, setWrongTotal] = useState(0);
  const [hintsTotal, setHintsTotal] = useState(0);
  const [shakeLetter, setShakeLetter] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<"none" | "wrong" | "won">("none");
  const [result, setResult] = useState<{ stars: number; coins: number } | null>(null);
  const awardedRef = useRef(false);
  const shakeTimer = useRef<number | null>(null);

  const word = GUESS_WORDS.find((w) => w.id === wordIds[idx]);
  const state = word ? guessState(word, guessed, hinted) : null;

  const saveProgress = (ids: string[], i: number, g: string[], h: string[], wrong: number, hints: number) => {
    bumpMini((p) => {
      p.teka = { wordIds: ids, idx: i, guessed: g, hinted: h, wrongTotal: wrong, hintsTotal: hints, date: miniTodayISO() };
      p.lastPlayed.teka = miniTodayISO();
    });
  };

  const startRound = () => {
    const ids = sample(GUESS_WORDS, TEKA_ROUND, Math.random).map((w) => w.id);
    setWordIds(ids);
    setIdx(0);
    setGuessed([]);
    setHinted([]);
    setWrongTotal(0);
    setHintsTotal(0);
    setFeedback("none");
    setResult(null);
    awardedRef.current = false;
    bumpMini((p) => {
      p.plays.teka += 1;
      p.lastPlayed.teka = miniTodayISO();
    });
    saveProgress(ids, 0, [], [], 0, 0);
  };

  useEffect(() => {
    const saved = loadMiniProgress().teka;
    if (saved && saved.wordIds.length > 0 && saved.idx < saved.wordIds.length) {
      setWordIds(saved.wordIds);
      setIdx(saved.idx);
      setGuessed(saved.guessed);
      setHinted(saved.hinted);
      setWrongTotal(saved.wrongTotal);
      setHintsTotal(saved.hintsTotal);
      const w = GUESS_WORDS.find((x) => x.id === saved.wordIds[saved.idx]);
      if (w && guessState(w, saved.guessed, saved.hinted).won) setFeedback("won");
    } else {
      startRound();
    }
    return () => {
      if (shakeTimer.current) window.clearTimeout(shakeTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const guess = (letter: string) => {
    if (!word || feedback === "won" || result) return;
    if (guessed.includes(letter) || hinted.includes(letter)) return;
    const nextGuessed = [...guessed, letter];
    const nextState = guessState(word, nextGuessed, hinted);
    const isWrong = nextState.wrong.includes(letter);
    const wrong = isWrong ? wrongTotal + 1 : wrongTotal;
    setGuessed(nextGuessed);
    if (isWrong) {
      setWrongTotal(wrong);
      setFeedback("wrong");
      setShakeLetter(letter);
      sfxWrongSoft();
      answerFx(false);
      if (shakeTimer.current) window.clearTimeout(shakeTimer.current);
      shakeTimer.current = window.setTimeout(() => setShakeLetter(null), 450);
    } else {
      setFeedback(nextState.won ? "won" : "none");
      sfxCorrect();
      answerFx(true);
    }
    saveProgress(wordIds, idx, nextGuessed, hinted, wrong, hintsTotal);
  };

  const hint = () => {
    if (!word || feedback === "won" || result) return;
    const letter = hintLetter(word, guessed, hinted);
    if (!letter) return;
    const nextHinted = [...hinted, letter];
    const hints = hintsTotal + 1;
    setHinted(nextHinted);
    setHintsTotal(hints);
    const nextState = guessState(word, guessed, nextHinted);
    setFeedback(nextState.won ? "won" : "none");
    sfxTap();
    if (nextState.won) sfxCorrect();
      answerFx(true);
    saveProgress(wordIds, idx, guessed, nextHinted, wrongTotal, hints);
  };

  const next = () => {
    const ni = idx + 1;
    if (ni >= wordIds.length) {
      if (awardedRef.current) return;
      awardedRef.current = true;
      const stars = tekaStars(wrongTotal, hintsTotal);
      const r = awardMini(progress, persist, "teka", wordIds.length, stars);
      bumpMini((p) => {
        p.completions.teka += 1;
        p.bestStars.teka = Math.max(p.bestStars.teka, stars);
        p.teka = null;
        p.lastPlayed.teka = miniTodayISO();
      });
      sfxComplete();
      sfxCoin();
      setResult({ stars: r.stars, coins: r.coins });
      return;
    }
    sfxTap();
    setIdx(ni);
    setGuessed([]);
    setHinted([]);
    setFeedback("none");
    saveProgress(wordIds, ni, [], [], wrongTotal, hintsTotal);
  };

  if (!word && !result) {
    return (
      <div className="mt-4">
        <GameHeader title={t.miniTekaName} onBack={onBack} lang={lang} />
        <p className="mt-3 text-sm font-semibold text-[var(--dim)]">{t.miniKeepGoing}</p>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <GameHeader title={t.miniTekaName} onBack={onBack} lang={lang} />
      <p className="mt-2 rounded-2xl bg-[var(--sand)] px-4 py-3 text-sm font-medium leading-relaxed">{t.miniTekaHow}</p>
      {word && state && !result && (
        <>
          <div className="mt-3 flex items-center justify-between text-sm font-bold">
            <span>{t.miniTekaRound(idx + 1, wordIds.length)}</span>
            <span className="rounded-full bg-[#e2f2e7] px-3 py-1 text-xs font-bold text-[var(--accent)]">{word.cat}</span>
          </div>
          <div className="mt-2 rounded-2xl border border-[var(--border)] bg-white px-4 py-3">
            <p className="text-xs font-bold text-[var(--dim)]">{t.miniTekaClue}</p>
            <p className="mt-0.5 text-base font-semibold">{lang === "en" ? word.clueEn : word.clueMs}</p>
          </div>

          <div dir="rtl" className="mt-3 flex flex-wrap justify-center gap-1.5" aria-label={t.miniTekaName}>
            {state.display.map((letter, i) => (
              <span
                key={i}
                className={`jawi-baca flex h-12 w-11 items-center justify-center rounded-xl border-b-4 text-2xl font-bold ${
                  letter ? "border-[var(--accent)] bg-[#e2f2e7] text-[var(--text)]" : "border-[var(--border)] bg-white text-transparent"
                }`}
              >
                {letter ?? "ا"}
              </span>
            ))}
          </div>

          {feedback === "won" ? (
            <div className="pop-in mt-4 rounded-2xl bg-[#e2f2e7] px-4 py-3">
              <p className="font-display text-lg font-bold text-[var(--accent)]">{t.miniTekaWin}</p>
              <p className="jawi-baca mt-1 text-2xl font-bold" dir="rtl">{word.jawi}</p>
              <button
                type="button"
                onClick={next}
                className="font-display gj-mini-choice mt-3 w-full rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white"
              >
                {t.miniTekaNext}
              </button>
            </div>
          ) : (
            <>
              {feedback === "wrong" && (
                <p className="mt-3 rounded-2xl bg-[#fdf3d7] px-4 py-3 text-sm font-semibold" role="status">
                  {t.miniTekaWrongLetter}
                </p>
              )}
              <div dir="rtl" className="mt-3 grid grid-cols-6 gap-1.5">
                {JAWI_ALPHABET.map((letter) => {
                  const used = guessed.includes(letter) || hinted.includes(letter);
                  const isWrong = state.wrong.includes(letter);
                  const isHint = hinted.includes(letter);
                  return (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => guess(letter)}
                      disabled={used}
                      aria-label={letter}
                      aria-pressed={used}
                      className={`gj-mini-key jawi-baca rounded-xl border-2 text-xl font-bold ${
                        shakeLetter === letter ? "gj-soft-shake" : ""
                      } ${
                        isWrong
                          ? "border-[var(--border)] bg-[var(--sand)] text-[var(--dim)] opacity-60"
                          : isHint
                            ? "border-[var(--gold)] bg-[#fdf3d7] text-[var(--text)]"
                            : used
                              ? "border-[var(--accent)] bg-[#e2f2e7] text-[var(--accent)]"
                              : "border-[var(--border)] bg-white text-[var(--text)]"
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={hint}
                className="font-display gj-mini-choice mt-3 w-full rounded-2xl bg-[var(--gold)] px-4 py-3 text-base font-bold text-[#4a3200]"
              >
                {t.miniTekaHint}
              </button>
            </>
          )}
        </>
      )}
      {result && (
        <DonePanel lang={lang} stars={result.stars} coins={result.coins} onAgain={startRound} onBack={onBack} />
      )}
    </div>
  );
}

// ── 4) Kira Cepat ───────────────────────────────────────────────────────────

function KiraView({ progress, persist, lang, onBack }: GameProps) {
  const t = STR[lang];
  const [phase, setPhase] = useState<"ready" | "playing" | "done">("ready");
  const [timeLeft, setTimeLeft] = useState(KIRA_SECONDS);
  const [question, setQuestion] = useState<KiraQuestion | null>(null);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [best, setBest] = useState(() => loadMiniProgress().kiraBest);
  const [newBest, setNewBest] = useState(false);
  const [result, setResult] = useState<{ stars: number; coins: number } | null>(null);
  const endAtRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const nextTimerRef = useRef<number | null>(null);
  const scoreRef = useRef({ correct: 0, answered: 0 });
  const awardedRef = useRef(false);

  const stopTimers = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (nextTimerRef.current) window.clearTimeout(nextTimerRef.current);
    timerRef.current = null;
    nextTimerRef.current = null;
  };

  useEffect(() => stopTimers, []);

  const finish = () => {
    stopTimers();
    setPhase("done");
    setTimeLeft(0);
    if (awardedRef.current) return;
    awardedRef.current = true;
    const finalCorrect = scoreRef.current.correct;
    const stars = kiraStars(finalCorrect);
    const r = awardMini(progress, persist, "kira", finalCorrect, stars);
    const prevBest = loadMiniProgress().kiraBest;
    bumpMini((p) => {
      p.completions.kira += 1;
      p.bestStars.kira = Math.max(p.bestStars.kira, stars);
      if (finalCorrect > p.kiraBest) p.kiraBest = finalCorrect;
      p.lastPlayed.kira = miniTodayISO();
    });
    setBest(Math.max(prevBest, finalCorrect));
    setNewBest(finalCorrect > prevBest && prevBest > 0);
    sfxComplete();
    sfxCoin();
    celebrate();
    setResult({ stars: r.stars, coins: r.coins });
  };

  const start = () => {
    stopTimers();
    scoreRef.current = { correct: 0, answered: 0 };
    awardedRef.current = false;
    setCorrect(0);
    setAnswered(0);
    setPicked(null);
    setResult(null);
    setNewBest(false);
    setTimeLeft(KIRA_SECONDS);
    setQuestion(genQuestion(Math.random));
    setPhase("playing");
    endAtRef.current = Date.now() + KIRA_SECONDS * 1000;
    bumpMini((p) => {
      p.plays.kira += 1;
      p.lastPlayed.kira = miniTodayISO();
    });
    timerRef.current = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setTimeLeft(left);
      if (left <= 0) finish();
    }, 200);
  };

  const answer = (choice: number) => {
    if (phase !== "playing" || !question || picked !== null) return;
    if (Date.now() >= endAtRef.current) return;
    setPicked(choice);
    scoreRef.current.answered += 1;
    setAnswered(scoreRef.current.answered);
    if (choice === question.answer) {
      scoreRef.current.correct += 1;
      setCorrect(scoreRef.current.correct);
      sfxCorrect();
      answerFx(true);
    } else {
      sfxWrongSoft();
      answerFx(false);
    }
    nextTimerRef.current = window.setTimeout(() => {
      if (Date.now() >= endAtRef.current) {
        finish();
        return;
      }
      setPicked(null);
      setQuestion(genQuestion(Math.random));
    }, 1100);
  };

  return (
    <div className="mt-4">
      <GameHeader title={t.miniKiraName} onBack={onBack} lang={lang} />
      <p className="mt-2 rounded-2xl bg-[var(--sand)] px-4 py-3 text-sm font-medium leading-relaxed">{t.miniKiraHow}</p>

      {phase === "ready" && (
        <div className="mt-4 rounded-3xl border border-[var(--border)] bg-white p-5 text-center shadow-sm">
          {best > 0 && <p className="font-display text-lg font-bold text-[var(--accent)]">{t.miniKiraBest(best)}</p>}
          <button
            type="button"
            onClick={() => { sfxTap(); start(); }}
            className="font-display gj-mini-choice mt-3 w-full rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white"
          >
            {t.miniKiraStart}
          </button>
        </div>
      )}

      {phase === "playing" && question && (
        <>
          <div className="mt-3 flex items-center justify-between text-sm font-bold">
            <span>{t.miniKiraTimeLeft(timeLeft)}</span>
            <span>{t.miniKiraScore(correct)}</span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[var(--sand)]" aria-hidden="true">
            <div
              className="h-full bg-[var(--gold)] transition-all"
              style={{ width: `${Math.max(0, Math.min(100, (timeLeft / KIRA_SECONDS) * 100))}%` }}
            />
          </div>
          <div className="mt-3 rounded-3xl border border-[var(--border)] bg-white p-5 text-center shadow-sm">
            <p className="font-display text-2xl font-bold leading-snug">{lang === "en" ? question.qEn : question.qMs}</p>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {question.choices.map((choice) => {
              const isPicked = picked === choice;
              const isAnswer = choice === question.answer;
              return (
                <button
                  key={choice}
                  type="button"
                  onClick={() => answer(choice)}
                  aria-pressed={isPicked}
                  className={`font-display gj-mini-choice rounded-2xl border-2 px-4 py-3 text-xl font-bold ${
                    picked === null
                      ? "border-[var(--border)] bg-white text-[var(--text)]"
                      : isAnswer
                        ? "border-[var(--accent)] bg-[#e2f2e7] text-[var(--accent)]"
                        : isPicked
                          ? "border-[var(--gold)] bg-[#fdf3d7] text-[var(--text)]"
                          : "border-[var(--border)] bg-white text-[var(--dim)] opacity-60"
                  }`}
                >
                  {choice}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <p className="pop-in mt-3 rounded-2xl bg-[#e2f2e7] px-4 py-3 text-sm font-semibold" role="status">
              {picked === question.answer ? t.miniKiraCorrect : t.miniKiraWrong(question.answer)}{" "}
              {lang === "en" ? question.explainEn : question.explainMs}
            </p>
          )}
        </>
      )}

      {phase === "done" && result && (
        <>
          <p className="mt-3 text-center font-display text-lg font-bold">{t.miniKiraDone}</p>
          <DonePanel
            lang={lang}
            stars={result.stars}
            coins={result.coins}
            extra={`${t.miniKiraAnswered(correct, answered)}${newBest ? ` · ${t.miniKiraNewBest}` : ` · ${t.miniKiraBest(best)}`}`}
            onAgain={start}
            onBack={onBack}
          />
        </>
      )}
    </div>
  );
}
