// v1.4.0 interactivity FX: confetti, reward fly-to-counter, haptics.
// All effects are transform/opacity only and respect prefers-reduced-motion.
// Settings live in localStorage "gj-settings" ({sound, haptics, ambient});
// sound stays in sync with the existing mute toggle in sound.ts
// (legacy key "game-jawi-sound-muted") so old devices keep their choice.

import { isSoundMuted, setSoundMuted } from "./sound";

export const GJ_SETTINGS_KEY = "gj-settings";

export interface FxSettings {
  sound: boolean;
  haptics: boolean;
  ambient: boolean;
}

function readRaw(): Partial<FxSettings> {
  try {
    const raw = window.localStorage.getItem(GJ_SETTINGS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<FxSettings>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function getFxSettings(): FxSettings {
  const raw = typeof window === "undefined" ? {} : readRaw();
  return {
    // sound defaults to the existing mute toggle's state
    sound: typeof raw.sound === "boolean" ? raw.sound : !isSoundMuted(),
    haptics: raw.haptics !== false,
    ambient: raw.ambient === true, // OFF by default
  };
}

export function setFxSettings(patch: Partial<FxSettings>): FxSettings {
  const next = { ...getFxSettings(), ...patch };
  try {
    window.localStorage.setItem(GJ_SETTINGS_KEY, JSON.stringify(next));
  } catch {
    // storage unavailable — in-session only
  }
  if (typeof patch.sound === "boolean") setSoundMuted(!patch.sound);
  return next;
}

export function prefersReducedMotion(): boolean {
  try {
    return (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  } catch {
    return false;
  }
}

// ── Haptics ────────────────────────────────────────────────────────────────
export type HapticKind = "correct" | "win" | "tap" | "wrong";

const HAPTIC_PATTERNS: Record<HapticKind, number | number[]> = {
  correct: 30,
  win: [40, 60, 40],
  tap: 10,
  wrong: [20, 40, 20],
};

/** Vibrate if supported + enabled. Returns true when a vibration fired. */
export function haptic(kind: HapticKind = "tap"): boolean {
  try {
    if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return false;
    if (!getFxSettings().haptics) return false;
    return navigator.vibrate(HAPTIC_PATTERNS[kind] ?? 10);
  } catch {
    return false;
  }
}

// ── Confetti ───────────────────────────────────────────────────────────────
export interface ConfettiOptions {
  count?: number;
  colors?: string[];
}

const CONFETTI_COLORS = ["#0b4f3a", "#e8a91c", "#37b24d", "#ffd43b", "#74c69d", "#fff3bf"];

/**
 * Lightweight canvas confetti burst from an element (or viewport centre).
 * No-op (returns false) under prefers-reduced-motion or without a canvas 2d
 * context. Particles move with transform-style physics on a fixed canvas;
 * the canvas is removed when the burst ends.
 */
export function confettiBurst(el?: Element | null, opts: ConfettiOptions = {}): boolean {
  if (typeof document === "undefined" || prefersReducedMotion()) return false;
  let canvas: HTMLCanvasElement;
  try {
    canvas = document.createElement("canvas");
  } catch {
    return false;
  }
  const g = canvas.getContext?.("2d");
  if (!g) return false;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = window.innerWidth || 360;
  const H = window.innerHeight || 640;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.className = "gj-confetti-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  g.scale(dpr, dpr);

  let ox = W / 2;
  let oy = H * 0.35;
  if (el && typeof el.getBoundingClientRect === "function") {
    const r = el.getBoundingClientRect();
    if (r.width > 0 || r.height > 0) {
      ox = r.left + r.width / 2;
      oy = r.top + r.height / 2;
    }
  }

  const colors = opts.colors?.length ? opts.colors : CONFETTI_COLORS;
  const count = Math.max(10, Math.min(160, opts.count ?? 70));
  interface P { x: number; y: number; vx: number; vy: number; w: number; h: number; rot: number; vr: number; color: string; round: boolean }
  const parts: P[] = Array.from({ length: count }, () => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
    const sp = 5 + Math.random() * 8;
    return {
      x: ox, y: oy,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      w: 5 + Math.random() * 6, h: 3 + Math.random() * 5,
      rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
      color: colors[Math.floor(Math.random() * colors.length)] ?? "#e8a91c",
      round: Math.random() < 0.3,
    };
  });

  const start = performance.now();
  const DURATION = 1400;
  let last = start;
  const frame = (now: number) => {
    const dt = Math.min(32, now - last) / 16.7;
    last = now;
    const t = (now - start) / DURATION;
    g.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.vy += 0.22 * dt;
      p.vx *= 0.99;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      g.save();
      g.globalAlpha = Math.max(0, 1 - t * t);
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.fillStyle = p.color;
      if (p.round) {
        g.beginPath();
        g.arc(0, 0, p.w / 2, 0, Math.PI * 2);
        g.fill();
      } else {
        g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      g.restore();
    }
    if (t < 1) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
  return true;
}

// ── Fly reward to the top-bar counter ──────────────────────────────────────
export type RewardKind = "star" | "dinar";

export interface FlyRewardOptions {
  target?: Element | null;
  durationMs?: number;
}

function findCounter(kind: RewardKind): Element | null {
  const tagged = document.querySelector(`[data-gj-counter="${kind}"]`);
  if (tagged) return tagged;
  const chips = document.querySelectorAll(".gj-chip");
  // Top bar order in App.tsx: dinar chip first, star chip second.
  return (kind === "dinar" ? chips[0] : chips[1]) ?? chips[0] ?? null;
}

/**
 * Animate a star/dinar chip from `fromEl` to the matching top-bar counter,
 * then pulse the counter. No-op (returns false) under reduced motion.
 */
export function flyReward(fromEl: Element | null, kind: RewardKind, opts: FlyRewardOptions = {}): boolean {
  if (typeof document === "undefined" || prefersReducedMotion()) return false;
  const target = opts.target ?? findCounter(kind);
  if (!target || typeof target.getBoundingClientRect !== "function") return false;
  const tr = target.getBoundingClientRect();
  const fr = fromEl && typeof fromEl.getBoundingClientRect === "function" ? fromEl.getBoundingClientRect() : null;
  const sx = fr && (fr.width > 0 || fr.height > 0) ? fr.left + fr.width / 2 : window.innerWidth / 2;
  const sy = fr && (fr.width > 0 || fr.height > 0) ? fr.top + fr.height / 2 : window.innerHeight * 0.4;
  const tx = tr.left + tr.width / 2;
  const ty = tr.top + tr.height / 2;

  const chip = document.createElement("span");
  chip.className = `gj-fly-reward gj-fly-reward-${kind}`;
  chip.textContent = kind === "star" ? "★" : "د";
  chip.setAttribute("aria-hidden", "true");
  chip.style.left = `${sx}px`;
  chip.style.top = `${sy}px`;
  document.body.appendChild(chip);

  const dx = tx - sx;
  const dy = ty - sy;
  const dur = opts.durationMs ?? 750;
  const done = () => {
    chip.remove();
    target.classList.add("gj-counter-pop");
    window.setTimeout(() => target.classList.remove("gj-counter-pop"), 450);
  };
  if (typeof chip.animate === "function") {
    const anim = chip.animate(
      [
        { transform: "translate(-50%,-50%) scale(0.6)", opacity: 0 },
        { transform: `translate(calc(-50% + ${dx * 0.55}px), calc(-50% + ${dy * 0.55 - 46}px)) scale(1.25)`, opacity: 1, offset: 0.55 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.85)`, opacity: 1 },
      ],
      { duration: dur, easing: "cubic-bezier(.3,.7,.3,1)" },
    );
    anim.onfinish = done;
    anim.oncancel = () => chip.remove();
  } else {
    chip.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    window.setTimeout(done, dur);
  }
  return true;
}
