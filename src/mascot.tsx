// v1.4.0 — e-UPKK AI mascot overlay.
//
// A friendly companion pinned above the mobile tab bar. It idles with a
// gentle CSS bob/blink, and reacts to game moments through a tiny global
// event bus so any view (including the new mini-games) can drive it without
// prop drilling:
//
//   import { emitMascot } from "./mascot";
//   emitMascot("celebrating");                 // random celebrating line
//   emitMascot("encouraging", "thinking");     // line from another pool
//   emitMascot("celebrating", "Tahniah!");     // literal custom line
//   emitMascot("thinking", undefined, { durationMs: 6000 });
//
// States: idle | thinking | celebrating | encouraging. Non-idle states show
// a speech bubble, then ease back to idle. Speech lines rotate from the
// mascot.* i18n pools (BM / EN / Jawi). The overlay listens for the
// "gj-mascot" CustomEvent; emitMascot is the typed helper for it.

import { useCallback, useEffect, useRef, useState } from "react";
import { STR, type Lang } from "./i18n";
import avatarIdle from "./assets/upkk-ai-avatar.webp";
import avatarThinking from "./assets/upkk-ai-thinking.webp";
import avatarCelebrating from "./assets/upkk-ai-celebrating.webp";

export type MascotState = "idle" | "thinking" | "celebrating" | "encouraging";

export const MASCOT_EVENT = "gj-mascot";

export interface MascotEventDetail {
  state: MascotState;
  /** A pool name ("idle"|"thinking"|"celebrating"|"encouraging") or literal text. */
  lineKey?: string;
  durationMs?: number;
}

const STATES: MascotState[] = ["idle", "thinking", "celebrating", "encouraging"];

/** Fire a mascot moment from anywhere. Safe outside the browser (no-op). */
export function emitMascot(state: MascotState, lineKey?: string, opts?: { durationMs?: number }): void {
  try {
    if (typeof window === "undefined" || typeof window.dispatchEvent !== "function") return;
    const detail: MascotEventDetail = { state, lineKey, durationMs: opts?.durationMs };
    window.dispatchEvent(new CustomEvent<MascotEventDetail>(MASCOT_EVENT, { detail }));
  } catch {
    // event bus is best-effort — never break gameplay for a mascot line
  }
}

/** Convenience for answer handlers: correct → celebrate, wrong → encourage. */
export function mascotForAnswer(correct: boolean): void {
  emitMascot(correct ? "celebrating" : "encouraging");
}

const STATE_IMG: Record<MascotState, string> = {
  idle: avatarIdle,
  thinking: avatarThinking,
  celebrating: avatarCelebrating,
  encouraging: avatarIdle,
};

function pickLine(pool: string[], avoid?: string): string {
  if (pool.length === 0) return "";
  if (pool.length === 1) return pool[0] ?? "";
  let line = pool[Math.floor(Math.random() * pool.length)] ?? pool[0] ?? "";
  if (avoid && line === avoid) line = pool[(pool.indexOf(line) + 1) % pool.length] ?? line;
  return line;
}

export function MascotBubble({ text, state }: { text: string; state: MascotState }) {
  if (!text) return null;
  return (
    <div className={`gj-mascot-bubble gj-mascot-bubble-${state}`} role="status" aria-live="polite">
      {text}
    </div>
  );
}

const DEFAULT_MS: Record<MascotState, number> = {
  idle: 4200,
  thinking: 5200,
  celebrating: 3400,
  encouraging: 4200,
};

export function MascotOverlay({ lang }: { lang: Lang }) {
  const t = STR[lang];
  const [state, setState] = useState<MascotState>("idle");
  const [line, setLine] = useState("");
  const [hidden, setHidden] = useState(false);
  const timerRef = useRef<number | null>(null);
  const lineRef = useRef("");
  lineRef.current = line;

  const pools = useCallback(
    (): Record<MascotState, string[]> => ({
      idle: t.mascotIdle,
      thinking: t.mascotThinking,
      celebrating: t.mascotCelebrating,
      encouraging: t.mascotEncouraging,
    }),
    [t],
  );

  const show = useCallback(
    (next: MascotState, lineKey?: string, durationMs?: number) => {
      const all = pools();
      let text: string;
      if (lineKey && (STATES as string[]).includes(lineKey)) {
        text = pickLine(all[lineKey as MascotState], lineRef.current);
      } else if (lineKey) {
        text = lineKey; // literal custom line from a mini-game
      } else {
        text = pickLine(all[next], lineRef.current);
      }
      setHidden(false);
      setState(next);
      setLine(text);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setState("idle");
        setLine("");
        timerRef.current = null;
      }, durationMs ?? DEFAULT_MS[next]);
    },
    [pools],
  );

  // Global event bus
  useEffect(() => {
    const onEvent = (e: Event) => {
      const detail = (e as CustomEvent<MascotEventDetail>).detail;
      if (!detail || !(STATES as string[]).includes(detail.state)) return;
      show(detail.state, detail.lineKey, detail.durationMs);
    };
    window.addEventListener(MASCOT_EVENT, onEvent);
    return () => window.removeEventListener(MASCOT_EVENT, onEvent);
  }, [show]);

  // Rotating idle encouragement: a short hello every ~25s while idle.
  useEffect(() => {
    const id = window.setInterval(() => {
      setState((cur) => {
        if (cur === "idle") {
          // defer the state writes out of the updater
          window.setTimeout(() => show("idle"), 0);
        }
        return cur;
      });
    }, 25000);
    return () => window.clearInterval(id);
  }, [show]);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  if (hidden) return null;

  return (
    <div className="gj-mascot" data-mascot-state={state} data-testid="gj-mascot">
      <MascotBubble text={line} state={state} />
      <button
        type="button"
        className={`gj-mascot-btn gj-mascot-${state}`}
        aria-label={t.mascotAria}
        onClick={() => show("idle")}
      >
        <img src={STATE_IMG[state]} alt="" aria-hidden="true" className="gj-mascot-img" draggable={false} />
      </button>
      <button
        type="button"
        className="gj-mascot-hide"
        aria-label={t.mascotHide}
        onClick={() => setHidden(true)}
      >
        ×
      </button>
    </div>
  );
}
