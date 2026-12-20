// Islamic-style sound effects for the quiz and mosque activities,
// synthesised live with the Web Audio API — no audio files, nothing
// fetched, so the sounds work offline and add nothing to the bundle.
//
// The melodies are built on the hijaz maqam scale (D – E♭ – F♯ – G – A –
// B♭ – C), the scale of the adhan and most nasheed, which is what makes
// them read as "Islamic" rather than generic game beeps. Instruments are
// layered oscillators shaped like the real thing:
//   • oud-like plucks — triangle wave, fast attack, quick decay
//   • soft nay-like breath tones — sine with a slow swell (correct motif)
//   • daf (frame drum) — a low thump plus a bright rim "tak"
//   • gold Dinar clinks — short high sine pings with a fast shimmer
// A mute preference is kept on this device only (localStorage).
//
// Why this file also primes on every tap: iOS (the user plays in the Muse
// app's WKWebView on an iPhone) keeps a Web Audio context SUSPENDED until
// it is created/resumed inside a real user-gesture handler, and quiz
// feedback sounds fire from React effects — after the tap is over — so a
// context created there never starts and every note is scheduled against
// a frozen clock: total silence. The context is therefore created and
// unlocked by capture-phase gesture listeners below (plus a one-sample
// silent buffer, the classic iOS unlock), the page opts into the
// "playback" audio session so the ring/silent switch does not mute the
// game (the user's screenshots show the muted-bell icon), and all
// instruments run through one master gain turned up well past the
// per-note levels so the effects are plainly audible on a phone speaker.

const MUTE_KEY = "game-jawi-sound-muted";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let mutedCache: boolean | null = null;

export function isSoundMuted(): boolean {
  if (mutedCache !== null) return mutedCache;
  try {
    mutedCache = window.localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    mutedCache = false;
  }
  return mutedCache;
}

export function setSoundMuted(m: boolean): void {
  mutedCache = m;
  try {
    if (m) window.localStorage.setItem(MUTE_KEY, "1");
    else window.localStorage.removeItem(MUTE_KEY);
  } catch {
    // storage unavailable — the in-memory flag still applies this session
  }
}

/** The single node every instrument connects to — one place for game volume. */
function output(ac: AudioContext): GainNode {
  if (!master) {
    master = ac.createGain();
    master.gain.value = 1.6;
    master.connect(ac.destination);
  }
  return master;
}

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      // iOS: Web Audio follows the ring/silent switch unless the page asks
      // for the "playback" audio session (Safari 16.4+). Game sounds are
      // playback, so opt in wherever the browser supports it.
      try {
        const session = (window.navigator as unknown as {
          audioSession?: { type: string };
        }).audioSession;
        if (session) session.type = "playback";
      } catch {
        // older browsers have no audio-session API — nothing to opt into
      }
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/**
 * Create + unlock the AudioContext from inside a real user gesture.
 * Playing a one-sample silent buffer inside the gesture is the classic
 * iOS unlock: it flips the context to "running" and keeps it there, so
 * sounds scheduled later (from effects, timers, async handlers) are
 * actually heard. Safe to call on every tap — it is a no-op once running.
 */
export function primeAudio(): void {
  const ac = audio();
  if (!ac) return;
  try {
    const buf = ac.createBuffer(1, 1, ac.sampleRate);
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.connect(output(ac));
    src.start(0);
  } catch {
    // best-effort unlock — the resume in audio() may already have done it
  }
}

let unlockArmed = false;
function armUnlock(): void {
  if (unlockArmed || typeof window === "undefined") return;
  unlockArmed = true;
  const opts: AddEventListenerOptions = { capture: true, passive: true };
  window.addEventListener("pointerdown", primeAudio, opts);
  window.addEventListener("touchstart", primeAudio, opts);
  window.addEventListener("click", primeAudio, opts);
  window.addEventListener("keydown", primeAudio, opts);
}
armUnlock();

interface ToneOpts {
  type?: OscillatorType;
  vol?: number;
  attack?: number;
  decay?: number;
  slideTo?: number;
}

/** One shaped note starting `delay` seconds from now. */
function tone(ac: AudioContext, freq: number, delay: number, dur: number, opts: ToneOpts = {}): void {
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  osc.type = opts.type ?? "triangle";
  osc.frequency.setValueAtTime(freq, t0);
  if (opts.slideTo) osc.frequency.exponentialRampToValueAtTime(opts.slideTo, t0 + dur);
  const gain = ac.createGain();
  const vol = opts.vol ?? 0.16;
  const attack = opts.attack ?? 0.012;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(output(ac));
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** Daf frame drum: deep skin thump ("dum") or bright rim hit ("tak"). */
function drum(ac: AudioContext, delay: number, rim: boolean): void {
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(rim ? 340 : 150, t0);
  osc.frequency.exponentialRampToValueAtTime(rim ? 210 : 62, t0 + (rim ? 0.07 : 0.16));
  const gain = ac.createGain();
  gain.gain.setValueAtTime(rim ? 0.1 : 0.22, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + (rim ? 0.09 : 0.2));
  osc.connect(gain).connect(output(ac));
  osc.start(t0);
  osc.stop(t0 + 0.25);
  if (rim) {
    // a breath of noise for the rim snap
    const len = Math.floor(ac.sampleRate * 0.05);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const hp = ac.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 2600;
    const ng = ac.createGain();
    ng.gain.value = 0.05;
    src.connect(hp).connect(ng).connect(output(ac));
    src.start(t0);
  }
}

/** Gold Dinar clink: bright metallic ping. */
function clink(ac: AudioContext, delay: number, base = 2093): void {
  tone(ac, base, delay, 0.34, { type: "sine", vol: 0.1 });
  tone(ac, base * 1.51, delay, 0.22, { type: "sine", vol: 0.05 });
  tone(ac, base * 2.76, delay + 0.015, 0.14, { type: "sine", vol: 0.03 });
}

function ready(): AudioContext | null {
  if (isSoundMuted()) return null;
  return audio();
}

// Hijaz on D5: D5 587 · E♭5 622 · F♯5 740 · G5 784 · A5 880 · B♭5 932 · D6 1175
/** Correct answer: daf beat + a rising hijaz motif, like a tiny nasheed flourish. */
export function sfxCorrect(): void {
  const ac = ready();
  if (!ac) return;
  drum(ac, 0, false);
  tone(ac, 587, 0.02, 0.3, { vol: 0.15 }); // D5
  tone(ac, 740, 0.11, 0.3, { vol: 0.15 }); // F♯5
  drum(ac, 0.2, true);
  tone(ac, 880, 0.2, 0.42, { vol: 0.16 }); // A5
  tone(ac, 1175, 0.3, 0.55, { type: "sine", vol: 0.1, attack: 0.04 }); // D6 breath shimmer
  clink(ac, 0.32, 2637);
}

/** Wrong answer: a gentle falling phrase — kind, never a harsh buzzer. */
export function sfxWrong(): void {
  const ac = ready();
  if (!ac) return;
  tone(ac, 392, 0, 0.3, { vol: 0.11, attack: 0.02 }); // G4
  tone(ac, 311, 0.16, 0.44, { vol: 0.11, attack: 0.02 }); // E♭4
}

/** Soft tap for answer options, tiles and buttons. */
export function sfxTap(): void {
  const ac = ready();
  if (!ac) return;
  tone(ac, 660, 0, 0.09, { vol: 0.06 });
  drum(ac, 0, true);
}

/** Dinar earned: coins clinking into the purse. */
export function sfxCoin(): void {
  const ac = ready();
  if (!ac) return;
  clink(ac, 0, 2093);
  clink(ac, 0.09, 2637);
  clink(ac, 0.2, 2349);
}

/** Level / activity complete: a short takbir-rhythm daf pattern under a
 *  full hijaz phrase that lands home on D. */
export function sfxComplete(): void {
  const ac = ready();
  if (!ac) return;
  drum(ac, 0, false);
  drum(ac, 0.24, true);
  drum(ac, 0.36, false);
  drum(ac, 0.6, true);
  const phrase: [number, number][] = [
    [587, 0.02], // D5
    [622, 0.14], // E♭5
    [740, 0.26], // F♯5
    [784, 0.4], // G5
    [880, 0.54], // A5
    [784, 0.7], // G5
    [740, 0.82], // F♯5
    [587, 0.96], // D5 — home
  ];
  for (const [f, d] of phrase) tone(ac, f, d, 0.34, { vol: 0.14 });
  tone(ac, 1175, 0.98, 0.7, { type: "sine", vol: 0.09, attack: 0.05 });
  clink(ac, 1.0, 2637);
  clink(ac, 1.12, 2093);
}
