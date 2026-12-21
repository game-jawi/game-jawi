// Klip suara prajana (v1.7.1) — menggantikan speechSynthesis yang bunyinya
// pelik/tidak faham pada Chrome macOS (tiada suara ms-MY) dan tidak
// berfungsi dalam Safari (maklum balas pemilik 21 Dis 2026). Klip MP3
// dijana sekali dengan suara Melayu lelaki muda (Muse TTS, suara
// "Obliging Umbrella" ms-MY): Bismillah + 3 zikir disebut ikut
// transliterasi Rumi dengan sebutan Melayu yang jelas (enjin TTS menolak
// skrip Arab; teks Arab tepat kekal pada paparan), 37 huruf disebut
// "Huruf X. Contoh perkataan: Y."
//
// Klip duduk dalam public/audio/ (disalin ke dist/audio/), dimuat malas:
// Bismillah + zikir dipra-muat bila Dunia dibuka, klip huruf hanya bila
// butang dengar ditekan. Main balik HTMLAudio dengan unlock pada gestur
// pertama — berfungsi Safari macOS, iOS Safari dan Chrome.

import { isSoundMuted } from "./sound";

/** Tetapan ibu bapa "Suara zikir" (gj-settings.zikir, lalai hidup). */
function zikirEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem("gj-settings");
    if (!raw) return true;
    return (JSON.parse(raw) as { zikir?: unknown }).zikir !== false;
  } catch {
    return true;
  }
}

export type PhraseClipId = "bismillah" | "subhanallah" | "alhamdulillah" | "allahuakbar";

export function phraseClipPath(id: PhraseClipId): string {
  return `./audio/${id}.mp3`;
}

export function letterClipPath(letterIdx: number): string {
  return `./audio/huruf-${letterIdx}.mp3`;
}

export const LETTER_CLIP_COUNT = 37;

let player: HTMLAudioElement | null = null;
let unlocked = false;

function getPlayer(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  if (!player) {
    player = new Audio();
    player.preload = "auto";
  }
  return player;
}

/**
 * Unlock main balik audio pada gestur pengguna pertama (keperluan Safari/
 * iOS): main klip senyap sekejap supaya play() seterusnya dibenarkan.
 */
export function unlockVoiceClips(): void {
  if (unlocked) return;
  const p = getPlayer();
  if (!p) return;
  unlocked = true;
  try {
    p.src = phraseClipPath("bismillah");
    p.muted = true;
    const pr = p.play();
    if (pr) {
      pr.then(() => {
        p.pause();
        p.currentTime = 0;
        p.muted = false;
      }).catch(() => {
        p.muted = false;
      });
    }
  } catch {
    // unlock gagal — play() dalam gestur butang masih mencuba lagi
  }
}

let unlockArmed = false;
function armUnlock(): void {
  if (unlockArmed || typeof window === "undefined") return;
  unlockArmed = true;
  const opts: AddEventListenerOptions = { capture: true, passive: true };
  window.addEventListener("pointerdown", unlockVoiceClips, opts);
  window.addEventListener("touchstart", unlockVoiceClips, opts);
  window.addEventListener("click", unlockVoiceClips, opts);
  window.addEventListener("keydown", unlockVoiceClips, opts);
}
armUnlock();

function play(path: string): void {
  const p = getPlayer();
  if (!p) return;
  try {
    p.pause();
    p.src = path;
    p.currentTime = 0;
    void p.play().catch(() => {
      // main balik disekat (belum unlock) — senyap, cip teks masih ada
    });
  } catch {
    // abaikan — permainan tidak terganggu
  }
}

/** Pra-muat klip frasa (Bismillah + zikir) supaya sebutan serta-merta. */
export function preloadPhraseClips(): void {
  if (typeof window === "undefined") return;
  for (const id of ["bismillah", "subhanallah", "alhamdulillah", "allahuakbar"] as PhraseClipId[]) {
    try {
      const a = new Audio();
      a.preload = "auto";
      a.src = phraseClipPath(id);
    } catch {
      // abaikan
    }
  }
}

export function playPhraseClip(id: PhraseClipId): void {
  if (!zikirEnabled() || isSoundMuted()) return;
  play(phraseClipPath(id));
}

export function playBismillahClip(): void {
  playPhraseClip("bismillah");
}

/** Sebutan huruf dari klip prajana; menghormati senyap global. */
export function playLetterClip(letterIdx: number): void {
  if (isSoundMuted()) return;
  if (letterIdx < 0 || letterIdx >= LETTER_CLIP_COUNT) return;
  play(letterClipPath(letterIdx));
}
