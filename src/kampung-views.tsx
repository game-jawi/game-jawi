import { useEffect, useMemo, useRef, useState } from "react";
import {
  ADAB_STEPS, KAMPUNG_SPOTS, NASI_ORDER, NPC_REPLIES, PASAR_ITEMS, PRESET_CHAT,
  applyDam, congkakWinner, damMoves, fishingScore, freshCongkak, freshDam, karomScore,
  sowCongkak, type KampungGameId, type KampungProgress,
} from "./kampung-data";

interface Props {
  initial: KampungGameId | "hub";
  progress: KampungProgress;
  onClose: () => void;
  onFinish: (id: KampungGameId, score: number, win: boolean) => void;
  onAdab: (step: string) => void;
}

const btn = "font-display min-h-[52px] rounded-full px-4 py-2 font-black shadow active:scale-95";
const card = "rounded-3xl border-2 border-emerald-900/10 bg-white/90 p-3 shadow-sm";

export function KampungOverlay({ initial, progress, onClose, onFinish, onAdab }: Props) {
  const [game, setGame] = useState<KampungGameId | "hub">(initial);
  const [chat, setChat] = useState("Assalamualaikum! Pilih permainan kampung. Semua kawan berpakaian sopan dan menutup aurat.");
  const spot = KAMPUNG_SPOTS.find((s) => s.id === game);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-2 sm:items-center" role="dialog" aria-label="Kampung Jawi">
      <div className="pop-in max-h-[94dvh] w-full max-w-lg overflow-y-auto rounded-[28px] border-4 border-white bg-gradient-to-b from-sky-100 via-emerald-50 to-amber-50 p-3 shadow-2xl">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-2xl font-black text-emerald-950">🏡 Kampung Jawi</h2>
            <p className="text-sm font-semibold text-emerald-900/70">
              {spot ? `${spot.icon} ${spot.title} — ${spot.desc}` : "Pondok permainan, sungai, padang, pasar dan masjid."}
            </p>
          </div>
          <button type="button" onClick={onClose} className={`${btn} bg-rose-500 text-white`}>Tutup</button>
        </div>

        {game === "hub" ? (
          <>
            <VillageScene />
            <div className="mt-3 grid gap-2" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
              {KAMPUNG_SPOTS.map((s) => (
                <button key={s.id} type="button" onClick={() => setGame(s.id)}
                  className="min-h-[86px] rounded-3xl border-4 border-white p-3 text-left text-white shadow active:scale-95" style={{ background: s.color }}>
                  <span className="text-3xl" aria-hidden>{s.icon}</span>
                  <span className="font-display block font-black leading-tight">{s.title}</span>
                  <span className="text-xs font-bold text-white/85">Main {progress.plays[s.id] ?? 0} · Terbaik {progress.best[s.id] ?? 0}</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <button type="button" onClick={() => setGame("hub")} className={`${btn} mt-2 bg-white text-emerald-900`}>← Semua permainan</button>
            <div className="mt-2">
              {game === "congkak" && <Congkak onFinish={(s, w) => onFinish(game, s, w)} />}
              {game === "dam" && <Dam onFinish={(s, w) => onFinish(game, s, w)} />}
              {game === "karom" && <Karom onFinish={(s, w) => onFinish(game, s, w)} />}
              {game === "pancing" && <Pancing onFinish={(s, w) => onFinish(game, s, w)} />}
              {game === "wau" && <Wau onFinish={(s, w) => onFinish(game, s, w)} />}
              {game === "nasi" && <Nasi onFinish={(s, w) => onFinish(game, s, w)} />}
              {game === "pasar" && <Pasar onFinish={(s, w) => onFinish(game, s, w)} />}
              {game === "adab" && <Adab done={progress.adabDone} onAdab={onAdab} onFinish={(s, w) => onFinish(game, s, w)} />}
            </div>
          </>
        )}

        <section className={`${card} mt-3`} aria-label="Chat frasa siap">
          <p className="font-display font-black">💬 Sembang kawan kampung</p>
          <p className="mt-1 rounded-2xl bg-emerald-50 p-2 text-sm font-semibold">{chat}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {PRESET_CHAT.map((p) => (
              <button key={p} type="button" onClick={() => setChat(NPC_REPLIES[p] ?? p)}
                className="min-h-[44px] rounded-full bg-emerald-600 px-3 py-1.5 text-sm font-black text-white shadow active:scale-95">{p}</button>
            ))}
          </div>
          <p className="mt-2 text-xs font-semibold text-emerald-900/60">Frasa siap sahaja — tiada mesej peribadi (DM), tiada teks bebas.</p>
        </section>
        <p className="mt-2 text-center text-xs font-bold text-emerald-900/60">
          Anti-leka: ganjaran Dinar permainan kampung maksimum 3 kali sehari. Had masa ibu bapa Dunia Jawi tetap berjalan.
        </p>
      </div>
    </div>
  );
}

function VillageScene() {
  return (
    <div className="relative mt-3 h-36 overflow-hidden rounded-3xl border-4 border-white bg-gradient-to-b from-sky-300 to-emerald-300 shadow" aria-hidden>
      <div className="absolute left-1/2 top-2 -translate-x-1/2 text-center">
        <div className="text-5xl">🕌</div><div className="rounded-full bg-white/90 px-2 text-xs font-black">Masjid</div>
      </div>
      <div className="absolute bottom-2 left-2 text-4xl">🏠🌴</div>
      <div className="absolute bottom-2 right-2 text-4xl">🧺🏪</div>
      <div className="absolute bottom-0 left-0 right-0 h-7 bg-sky-400/80 text-center text-sm">〰️ sungai 〰️ 🎣</div>
      <div className="absolute left-4 top-3 text-3xl">🪁</div>
      <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 gap-2 text-3xl"><span>🧕🏽</span><span>👳🏽</span><span>🧕🏻</span></div>
    </div>
  );
}

function Finish({ score, win, onFinish }: { score: number; win: boolean; onFinish: (s: number, w: boolean) => void }) {
  const sent = useRef(false);
  useEffect(() => { if (!sent.current) { sent.current = true; onFinish(score, win); } }, [score, win, onFinish]);
  return <p className="font-display mt-3 rounded-2xl bg-amber-100 p-3 text-center text-lg font-black">{win ? "Alhamdulillah, berjaya!" : "Cuba lagi, jangan putus asa."} Skor {score}</p>;
}

function Congkak({ onFinish }: { onFinish: (s: number, w: boolean) => void }) {
  const [board, setBoard] = useState(freshCongkak);
  const [turn, setTurn] = useState<"player" | "npc">("player");
  const [msg, setMsg] = useState("Giliran kamu. Tekan lubang bawah yang ada buah.");
  const winner = congkakWinner(board);
  const play = (pit: number) => {
    if (turn !== "player" || winner || !board[pit]) return;
    const r = sowCongkak(board, pit);
    setBoard(r.board);
    if (r.last === 7) { setMsg("Buah akhir masuk rumah — giliran kamu lagi!"); return; }
    setTurn("npc"); setMsg("Giliran kawan kampung…");
    window.setTimeout(() => {
      setBoard((b) => {
        const choices = [8,9,10,11,12,13,14].filter((i) => b[i]);
        if (!choices.length) return b;
        const pick = choices.reduce((a, c) => ((b[c] ?? 0) > (b[a] ?? 0) ? c : a), choices[0]!);
        return sowCongkak(b, pick).board;
      });
      setTurn("player"); setMsg("Giliran kamu semula.");
    }, 650);
  };
  const pitBtn = (i: number, own: boolean) => (
    <button key={i} type="button" disabled={!own || turn !== "player" || !!winner} onClick={() => play(i)}
      className={`flex h-16 w-full flex-col items-center justify-center rounded-full border-4 font-black shadow ${own ? "border-amber-200 bg-amber-700 text-white active:scale-95" : "border-stone-200 bg-stone-500 text-white"}`}>
      <span className="text-xl">{board[i]}</span><span className="text-[10px]">🫘</span>
    </button>
  );
  return <div className={card}>
    <p className="text-sm font-bold">{msg}</p>
    <div className="mt-2 grid grid-cols-[52px_1fr_52px] items-center gap-2">
      <div className="flex h-36 flex-col items-center justify-center rounded-full bg-emerald-700 font-black text-white"><span className="text-2xl">{board[15]}</span><span className="text-xs">Kawan</span></div>
      <div>
        <div className="grid grid-cols-7 gap-1">{[14,13,12,11,10,9,8].map((i) => pitBtn(i, false))}</div>
        <div className="mt-2 grid grid-cols-7 gap-1">{[0,1,2,3,4,5,6].map((i) => pitBtn(i, true))}</div>
      </div>
      <div className="flex h-36 flex-col items-center justify-center rounded-full bg-amber-500 font-black text-white"><span className="text-2xl">{board[7]}</span><span className="text-xs">Kamu</span></div>
    </div>
    {winner && <Finish score={(board[7] ?? 0) + board.slice(0,7).reduce((a,b)=>a+b,0)} win={winner === "player"} onFinish={onFinish} />}
  </div>;
}

function Dam({ onFinish }: { onFinish: (s: number, w: boolean) => void }) {
  const [board, setBoard] = useState(freshDam);
  const [sel, setSel] = useState<number | null>(null);
  const [msg, setMsg] = useState("Buah hijau kamu. Tekan buah, kemudian petak tujuan. Makan wajib jika boleh.");
  const moves = useMemo(() => damMoves(board, 1), [board]);
  const captured = 12 - board.filter((v) => v === 2 || v === 4).length;
  const lost = 12 - board.filter((v) => v === 1 || v === 3).length;
  const done = moves.length === 0 || captured >= 12 || lost >= 12;
  const tap = (i: number) => {
    if (done) return;
    if (sel !== null) {
      const m = moves.find((x) => x.from === sel && x.to === i);
      if (m) {
        let b = applyDam(board, m);
        setSel(null); setBoard(b); setMsg("Kawan kampung berfikir…");
        window.setTimeout(() => {
          const nm = damMoves(b, 2);
          if (nm.length) {
            const pick = nm.find((x) => x.capture !== undefined) ?? nm[Math.floor(Math.random() * nm.length)]!;
            b = applyDam(b, pick); setBoard(b);
          }
          setMsg("Giliran kamu.");
        }, 550);
        return;
      }
    }
    if (moves.some((m) => m.from === i)) setSel(i);
  };
  return <div className={card}>
    <p className="text-sm font-bold">{msg}</p>
    <p className="mt-1 text-xs font-black">Kamu makan {captured} · Kawan makan {lost}</p>
    <div className="mx-auto mt-2 grid aspect-square w-full max-w-[340px] overflow-hidden rounded-2xl border-4 border-amber-900" style={{ gridTemplateColumns: "repeat(8, minmax(0, 1fr))", gridTemplateRows: "repeat(8, minmax(0, 1fr))" }}>
      {board.map((v, i) => {
        const dark = (Math.floor(i / 8) + i % 8) % 2 === 1;
        const target = sel !== null && moves.some((m) => m.from === sel && m.to === i);
        return <button key={i} type="button" onClick={() => tap(i)} aria-label={`Petak ${i + 1}`}
          className={`flex items-center justify-center text-[clamp(18px,6vw,30px)] ${dark ? "bg-amber-800" : "bg-amber-100"} ${sel === i ? "ring-4 ring-inset ring-sky-400" : ""} ${target ? "bg-emerald-400" : ""}`}>
          {v ? <span className={`flex h-[82%] w-[82%] items-center justify-center rounded-full border-2 border-white shadow ${v === 1 || v === 3 ? "bg-emerald-600 text-white" : "bg-stone-900 text-white"}`}>{v >= 3 ? "♛" : "●"}</span> : target ? "•" : ""}
        </button>;
      })}
    </div>
    {done && <Finish score={captured * 5} win={captured > lost} onFinish={onFinish} />}
  </div>;
}

function Karom({ onFinish }: { onFinish: (s: number, w: boolean) => void }) {
  const [power, setPower] = useState(50); const [aim, setAim] = useState(50);
  const [shots, setShots] = useState<number[]>([]);
  const score = shots.reduce((a, b) => a + b, 0);
  return <div className={card}>
    <div className="relative mx-auto aspect-square w-full max-w-[320px] rounded-[36px] border-[14px] border-amber-800 bg-amber-100 shadow-inner">
      {["left-2 top-2","right-2 top-2","left-2 bottom-2","right-2 bottom-2"].map((p) => <span key={p} className={`absolute ${p} h-10 w-10 rounded-full bg-stone-900`} />)}
      <span className="absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-rose-500 text-3xl">🔴</span>
      <span className="absolute bottom-12 h-8 w-8 rounded-full bg-stone-900 shadow" style={{ left: `calc(${aim}% - 16px)` }} />
    </div>
    <label className="mt-3 block text-sm font-black">Arah {aim}<input type="range" min="5" max="95" value={aim} onChange={(e) => setAim(+e.target.value)} className="w-full accent-emerald-600" /></label>
    <label className="block text-sm font-black">Kekuatan jentik {power}<input type="range" min="10" max="100" value={power} onChange={(e) => setPower(+e.target.value)} className="w-full accent-rose-500" /></label>
    <button type="button" disabled={shots.length >= 5} onClick={() => setShots([...shots, karomScore(power, aim)])} className={`${btn} w-full bg-emerald-600 text-white disabled:opacity-50`}>
      Jentik ({shots.length}/5) · Skor {score}
    </button>
    {shots.length >= 5 && <Finish score={score} win={score >= 50} onFinish={onFinish} />}
  </div>;
}

function Pancing({ onFinish }: { onFinish: (s: number, w: boolean) => void }) {
  const [pos, setPos] = useState(0); const [round, setRound] = useState(0); const [score, setScore] = useState(0);
  const [msg, setMsg] = useState("Tekan Tarik bila penanda dalam zon hijau.");
  useEffect(() => {
    if (round >= 5) return;
    const id = window.setInterval(() => setPos((p) => (p + 3) % 101), 45);
    return () => window.clearInterval(id);
  }, [round]);
  const pull = () => {
    const s = fishingScore(pos); setScore(score + s); setRound(round + 1);
    setMsg(s >= 30 ? "Dapat ikan besar! Alhamdulillah." : s ? "Dapat ikan kecil." : "Ikan terlepas. Cuba lagi.");
  };
  return <div className={card}>
    <div className="rounded-3xl bg-gradient-to-b from-sky-200 to-sky-500 p-4 text-center text-5xl">🎣<div className="text-3xl">🐟 🐠 🦐</div></div>
    <p className="mt-2 text-sm font-bold">{msg} Pusingan {Math.min(round + 1, 5)}/5 · Skor {score}</p>
    <div className="relative mt-2 h-8 overflow-hidden rounded-full bg-stone-200">
      <div className="absolute inset-y-0 left-[34%] right-[34%] bg-emerald-400" /><div className="absolute inset-y-0 left-[44%] right-[44%] bg-emerald-700" />
      <div className="absolute inset-y-0 w-2 bg-rose-600" style={{ left: `${pos}%` }} />
    </div>
    <button type="button" disabled={round >= 5} onClick={pull} className={`${btn} mt-3 w-full bg-sky-600 text-white disabled:opacity-50`}>Tarik!</button>
    {round >= 5 && <Finish score={score} win={score >= 60} onFinish={onFinish} />}
  </div>;
}

function Wau({ onFinish }: { onFinish: (s: number, w: boolean) => void }) {
  const [height, setHeight] = useState(45); const [letters, setLetters] = useState(0); const [ticks, setTicks] = useState(0);
  useEffect(() => {
    if (ticks >= 80) return;
    const id = window.setInterval(() => { setTicks((t) => t + 1); setHeight((h) => Math.max(0, h - 2)); }, 180);
    return () => window.clearInterval(id);
  }, [ticks]);
  const pull = () => {
    const next = Math.min(100, height + 13); setHeight(next);
    if (next >= 55 && next <= 88) setLetters((n) => n + 1);
  };
  return <div className={card}>
    <div className="relative h-64 overflow-hidden rounded-3xl bg-gradient-to-b from-sky-300 to-emerald-200">
      <span className="absolute text-6xl transition-all" style={{ left: `${18 + (ticks % 45)}%`, bottom: `${8 + height * 0.72}%` }}>🪁</span>
      <span className="absolute bottom-2 left-3 text-4xl">🧕🏽</span><span className="absolute bottom-2 right-3 text-4xl">🌴🏠</span>
      <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 font-black">Huruf {letters}</span>
    </div>
    <p className="mt-2 text-sm font-bold">Tekan Tarik Tali supaya wau kekal di zon tengah. Jangan terlalu rendah atau terlalu tinggi.</p>
    <button type="button" disabled={ticks >= 80} onClick={pull} className={`${btn} mt-2 w-full bg-pink-600 text-white disabled:opacity-50`}>Tarik tali</button>
    {ticks >= 80 && <Finish score={letters * 3} win={letters >= 12} onFinish={onFinish} />}
  </div>;
}

function Nasi({ onFinish }: { onFinish: (s: number, w: boolean) => void }) {
  const [step, setStep] = useState(0); const [mistakes, setMistakes] = useState(0);
  const choices = useMemo(() => [...NASI_ORDER].sort((a, b) => (a.charCodeAt(0) * 7) % 11 - (b.charCodeAt(0) * 7) % 11), []);
  const pick = (x: string) => x === NASI_ORDER[step] ? setStep(step + 1) : setMistakes(mistakes + 1);
  return <div className={card}>
    <div className="rounded-3xl bg-emerald-100 p-4 text-center"><div className="text-6xl">🍌🍚</div>
      <p className="font-black">{step ? NASI_ORDER.slice(0, step).join(" → ") : "Mula dengan daun pisang."}</p></div>
    <p className="mt-2 text-sm font-bold">Pilih bahan seterusnya. Silap: {mistakes}</p>
    <div className="mt-2 grid grid-cols-2 gap-2">{choices.map((x) => (
      <button key={x} type="button" disabled={step >= NASI_ORDER.length || NASI_ORDER.indexOf(x as typeof NASI_ORDER[number]) < step} onClick={() => pick(x)}
        className={`${btn} bg-white text-emerald-950 disabled:opacity-35`}>{x}</button>))}
    </div>
    {step >= NASI_ORDER.length && <Finish score={Math.max(10, 50 - mistakes * 5)} win={mistakes <= 3} onFinish={onFinish} />}
  </div>;
}

function Pasar({ onFinish }: { onFinish: (s: number, w: boolean) => void }) {
  const [round, setRound] = useState(0); const [score, setScore] = useState(0); const [picked, setPicked] = useState<number | null>(null);
  const item = PASAR_ITEMS[round % PASAR_ITEMS.length]!;
  const pay = item.price + 5;
  const options = [3, 5, 7, 10];
  const answer = (n: number) => {
    if (picked !== null) return; setPicked(n); if (n === 5) setScore(score + 20);
    window.setTimeout(() => { setPicked(null); setRound(round + 1); }, 800);
  };
  return <div className={card}>
    <div className="rounded-3xl bg-amber-100 p-4 text-center">
      <div className="text-6xl">🧺</div><p className="font-display text-xl font-black">{item.name} · <span dir="rtl">{item.jawi}</span></p>
      <p className="font-bold">Harga RM{item.price}. Kamu bayar RM{pay}. Berapa baki?</p>
    </div>
    <div className="mt-3 grid gap-2" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>{options.map((n) => (
      <button key={n} type="button" disabled={round >= 5} onClick={() => answer(n)}
        className={`${btn} ${picked === n ? (n === 5 ? "bg-emerald-600 text-white" : "bg-rose-500 text-white") : "bg-white text-emerald-950"}`}>RM{n}</button>))}
    </div>
    <p className="mt-2 text-sm font-black">Pusingan {Math.min(round + 1, 5)}/5 · Skor {score}</p>
    {round >= 5 && <Finish score={score} win={score >= 60} onFinish={onFinish} />}
  </div>;
}

function Adab({ done, onAdab, onFinish }: { done: string[]; onAdab: (s: string) => void; onFinish: (s: number, w: boolean) => void }) {
  const [local, setLocal] = useState<string[]>([]);
  const all = [...new Set([...done, ...local])];
  return <div className={card}>
    <div className="rounded-3xl bg-emerald-700 p-4 text-center text-white"><div className="text-6xl">🕌</div>
      <p className="font-black">Solat, mengaji dan adab — buat ikut urutan.</p></div>
    <div className="mt-3 space-y-2">{ADAB_STEPS.map((s, i) => {
      const isDone = all.includes(s.title); const locked = i > 0 && !all.includes(ADAB_STEPS[i - 1]!.title);
      return <button key={s.title} type="button" disabled={isDone || locked}
        onClick={() => { setLocal([...local, s.title]); onAdab(s.title); }}
        className="flex min-h-[64px] w-full items-center gap-3 rounded-3xl border-2 border-emerald-900/10 bg-white p-3 text-left shadow-sm disabled:opacity-55">
        <span className="text-3xl">{s.icon}</span><span className="flex-1"><b className="block">{s.title}</b><small className="font-semibold">{s.desc}</small></span>
        <span className="font-black">{isDone ? "✓" : locked ? "🔒" : "Buat"}</span>
      </button>;
    })}</div>
    {all.length >= ADAB_STEPS.length && <Finish score={50} win onFinish={onFinish} />}
  </div>;
}
