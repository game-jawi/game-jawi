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
    // v1.4.0: gj-settings ({sound:false}) also mutes — one settings home.
    if (!mutedCache) {
      const raw = window.localStorage.getItem("gj-settings");
      if (raw && (JSON.parse(raw) as { sound?: unknown }).sound === false) mutedCache = true;
    }
  } catch {
    mutedCache = false;
  }
  return mutedCache;
}

export function setSoundMuted(m: boolean): void {
  mutedCache = m;
  if (m) stopAmbient();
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

// ── v1.4.0 additions ────────────────────────────────────────────────────────
// Extra UI/game sounds for the interactivity layer + mini-games. Same
// hijaz palette and master chain as the originals; existing API untouched.

/** Card/tile flip: a soft whoosh sweeping up. */
export function sfxFlip(): void {
  const ac = ready();
  if (!ac) return;
  tone(ac, 420, 0, 0.16, { type: "sine", vol: 0.07, attack: 0.02, slideTo: 840 });
  const t0 = ac.currentTime;
  const len = Math.floor(ac.sampleRate * 0.14);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (i / len) * (1 - i / len) * 4 * 0.25;
  const src = ac.createBufferSource();
  src.buffer = buf;
  const bp = ac.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 1.1;
  bp.frequency.setValueAtTime(500, t0);
  bp.frequency.exponentialRampToValueAtTime(2400, t0 + 0.13);
  const g = ac.createGain();
  g.gain.value = 0.16;
  src.connect(bp).connect(g).connect(output(ac));
  src.start(t0);
}

/** Tile snap into place: short daf rim + bright click. */
export function sfxSnap(): void {
  const ac = ready();
  if (!ac) return;
  drum(ac, 0, true);
  tone(ac, 1568, 0, 0.07, { type: "sine", vol: 0.07 });
  tone(ac, 1046, 0.015, 0.09, { vol: 0.06 });
}

/** Bubble / chip pop. */
export function sfxPop(): void {
  const ac = ready();
  if (!ac) return;
  tone(ac, 520, 0, 0.13, { type: "sine", vol: 0.11, attack: 0.008, slideTo: 1040 });
}

/** Win chime arpeggio: hijaz climb landing home, with Dinar shimmer. */
export function sfxWinArpeggio(): void {
  const ac = ready();
  if (!ac) return;
  const notes = [587, 740, 880, 932, 1175, 1479];
  notes.forEach((f, i) => {
    tone(ac, f, i * 0.09, 0.5, { type: "sine", vol: 0.11, attack: 0.01 });
    tone(ac, f * 2, i * 0.09, 0.24, { type: "sine", vol: 0.035, attack: 0.01 });
  });
  drum(ac, 0, false);
  clink(ac, 0.5, 2637);
  clink(ac, 0.62, 3135);
}

/** Softer wrong: a kind two-note sigh, quieter than sfxWrong. */
export function sfxWrongSoft(): void {
  const ac = ready();
  if (!ac) return;
  tone(ac, 440, 0, 0.26, { type: "sine", vol: 0.055, attack: 0.03 });
  tone(ac, 349, 0.15, 0.4, { type: "sine", vol: 0.055, attack: 0.03 });
}

// ── v1.7.1 additions (Dunia Jawi movement + gate) ───────────────────────────

/** Jump: a soft upward sweep, like a little spring. */
export function sfxJump(): void {
  const ac = ready();
  if (!ac) return;
  tone(ac, 330, 0, 0.18, { type: "sine", vol: 0.07, attack: 0.01, slideTo: 660 });
}

/** Landing safely: a gentle low thud with a soft rim tap. */
export function sfxLand(): void {
  const ac = ready();
  if (!ac) return;
  drum(ac, 0, false);
  tone(ac, 262, 0.02, 0.14, { type: "sine", vol: 0.05, attack: 0.01 });
}

/** Checkpoint gate opens: daf beat + rising hijaz chime + Dinar shimmer. */
export function sfxGateOpen(): void {
  const ac = ready();
  if (!ac) return;
  drum(ac, 0, false);
  drum(ac, 0.16, true);
  tone(ac, 587, 0.02, 0.3, { vol: 0.13 }); // D5
  tone(ac, 784, 0.14, 0.34, { vol: 0.13 }); // G5
  tone(ac, 1175, 0.26, 0.6, { type: "sine", vol: 0.1, attack: 0.03 }); // D6
  clink(ac, 0.34, 2637);
}

// ── Ambient nasheed-style pad (OFF by default) ──────────────────────────────
// A very quiet, slow-moving pad on a D-major pentatonic colour (the gentle
// side of the hijaz family): three detuned sine voices crossfading between
// soft chords every ~7 seconds through a lowpass. Nothing auto-starts —
// call startAmbient() from an explicit toggle. Muting stops it.

let ambientOn = false;
let ambientTimer: number | null = null;
let ambientNodes: { gain: GainNode; oscs: OscillatorNode[] } | null = null;

const AMBIENT_CHORDS: number[][] = [
  [293.66, 440.0, 587.33], // D4 A4 D5
  [246.94, 369.99, 493.88], // B3 F#4 B4
  [220.0, 329.63, 440.0], // A3 E4 A4
  [261.63, 392.0, 523.25], // C4 G4 C5
];

export function isAmbientOn(): boolean {
  return ambientOn;
}

export function startAmbient(): boolean {
  const ac = ready();
  if (!ac || ambientOn) return ambientOn;
  try {
    const lp = ac.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.045, ac.currentTime + 2.5);
    lp.connect(gain).connect(output(ac));
    const oscs = [0, 1, 2].map((i) => {
      const osc = ac.createOscillator();
      osc.type = "sine";
      osc.frequency.value = AMBIENT_CHORDS[0]?.[i] ?? 440;
      osc.detune.value = (i - 1) * 4;
      osc.connect(lp);
      osc.start();
      return osc;
    });
    ambientNodes = { gain, oscs };
    ambientOn = true;
    let step = 0;
    ambientTimer = window.setInterval(() => {
      if (!ambientNodes || !ctx) return;
      step = (step + 1) % AMBIENT_CHORDS.length;
      const chord = AMBIENT_CHORDS[step] ?? AMBIENT_CHORDS[0]!;
      ambientNodes.oscs.forEach((osc, i) => {
        osc.frequency.setTargetAtTime(chord[i] ?? 440, ctx!.currentTime, 1.8);
      });
    }, 7000);
    return true;
  } catch {
    return false;
  }
}

export function stopAmbient(): void {
  ambientOn = false;
  if (ambientTimer !== null) {
    try { window.clearInterval(ambientTimer); } catch { /* noop */ }
    ambientTimer = null;
  }
  if (ambientNodes && ctx) {
    const { gain, oscs } = ambientNodes;
    try {
      gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4);
      window.setTimeout(() => oscs.forEach((o) => { try { o.stop(); } catch { /* already stopped */ } }), 1600);
    } catch {
      oscs.forEach((o) => { try { o.stop(); } catch { /* noop */ } });
    }
  }
  ambientNodes = null;
}

/** Persist + apply the ambient toggle (gj-settings.ambient). */
export function setAmbientEnabled(on: boolean): boolean {
  try {
    const raw = window.localStorage.getItem("gj-settings");
    const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    parsed.ambient = on;
    window.localStorage.setItem("gj-settings", JSON.stringify(parsed));
  } catch {
    // storage unavailable — session-only toggle
  }
  return on ? startAmbient() : (stopAmbient(), false);
}
