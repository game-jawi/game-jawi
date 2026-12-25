// Dunia Jawi 3D (v1.6.0) — kampung blok ceria ala permainan blok popular:
// tanah berstud, langit biru + awan, pulau terapung, obby warna primer,
// avatar kepala besar bermuka senyum — tetapi berarah Islamik: plaza masjid
// di tengah, stesen subjek UPKK, huruf Jawi yang mengajar bila dikumpul,
// gate checkpoint bersoalan, kedai pakaian sopan, ayat hari ini, misi
// harian anti-leka dan had masa ibu bapa. Logik tulen dalam dunia-data.ts.

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { STR, type Lang } from "./i18n";
import type { Progress } from "./api";
import { HURUF, SKIN_COLORS } from "./game-data";
import { UPKK_SUBJECTS, type UpkkQuestion, type UpkkSubjectId } from "./upkk-data";
import { loadGuest, loadPlayToken, mpApi } from "./multiplayer-data";
import {
  DAILY_GOAL,
  DUNIA_SHOP,
  LETTERS,
  LETTER_EXAMPLES,
  NPCS,
  OBBY,
  OBBY_CHECKPOINTS,
  QUESTS,
  STATIONS,
  WORLD_COINS,
  activeQuest,
  buildStationRound,
  buyItem,
  dailyLimitReached,
  dist2D,
  gateBlocker,
  goalProgress,
  itemOwned,
  letterReward,
  lookColors,
  nearPickup,
  platformPos,
  questComplete,
  questProgress,
  roundCoins,
  spawnPlayer,
  stepPlayer,
  verseOfDay,
  type Blocker,
  type DuniaProgress,
  type Npc,
  type PlayerState,
} from "./dunia-data";
import { dateKey } from "./solat-data";
import { PrayerAskCard } from "./solat-ui";
import { primeAudio, sfxCoin, sfxComplete, sfxCorrect, sfxGateOpen, sfxJump, sfxLand, sfxPop, sfxTap, sfxWrongSoft } from "./sound";
import { fireZikir, onZikirSpoken, readZikirSettings, writeZikirSettings, type ZikirPhrase } from "./zikir";
import { playLetterClip, preloadPhraseClips } from "./voice-clips";
import { BismillahCard, ZikirChip } from "./zikir-ui";
import { KampungOverlay } from "./kampung-views";
import { KAMPUNG_SPOTS, kampungReward, type KampungGameId } from "./kampung-data";
import { confettiBurst, haptic } from "./fx";
import { emitMascot } from "./mascot";

interface DuniaViewProps {
  progress: Progress;
  persist: (p: Progress) => void;
  lang: Lang;
  playerName: string;
  soundMuted: boolean;
  onExit: () => void;
  onGoLatih: () => void;
}

type Overlay =
  | { kind: "none" }
  | { kind: "quiz"; subject: UpkkSubjectId }
  | { kind: "gate"; checkpoint: number }
  | { kind: "npc"; npcId: string }
  | { kind: "letter"; letterIdx: number; coins: number }
  | { kind: "album" }
  | { kind: "shop" }
  | { kind: "break" }
  | { kind: "kampung"; initial: KampungGameId | "hub" };

interface QuizState {
  questions: UpkkQuestion[];
  idx: number;
  picked: number | null;
  correct: number;
  done: boolean;
  gateCheckpoint?: number;
  gateWrongOnce?: boolean;
}

function todayStr(): string {
  return dateKey(new Date());
}

// Sebutan huruf: klip prajana (voice-clips.ts) — speechSynthesis dibuang
// kerana bunyinya pelik dalam Chrome macOS dan tidak berfungsi dalam Safari.

// ── Muzik latar lembut (instrumental hijaz, dijana WebAudio) ────────────────
class DuniaMusic {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private step = 0;
  private nextTime = 0;

  start(): void {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.nextTime = this.ctx.currentTime + 0.1;
      this.timer = window.setInterval(() => this.schedule(), 200);
    } catch {
      this.ctx = null;
    }
  }

  stop(): void {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    if (this.ctx) void this.ctx.suspend();
  }

  private pluck(freq: number, at: number, gainPeak: number, type: OscillatorType = "triangle"): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(gainPeak, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.9);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(at);
    osc.stop(at + 1);
  }

  private schedule(): void {
    if (!this.ctx) return;
    const scale = [293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 523.25, 587.33];
    const melody = [0, 2, 3, 4, 3, 2, 1, 2, 0, -1, 2, 3, 4, 3, 2, 1, 0, 2, 3, 4, 5, 4, 3, 2, 1, 2, 0, -1, 2, 1, 0, -1];
    const stepDur = 0.42;
    while (this.nextTime < this.ctx.currentTime + 0.6) {
      const idx = melody[this.step % melody.length] ?? -1;
      if (idx >= 0) this.pluck(scale[idx] as number, this.nextTime, 0.045);
      if (this.step % 8 === 0) this.pluck(146.83, this.nextTime, 0.03, "sine");
      if (this.step % 8 === 4) this.pluck(110.0, this.nextTime, 0.025, "sine");
      this.step += 1;
      this.nextTime += stepDur;
    }
  }
}

// ── Tekstur kanvas ──────────────────────────────────────────────────────────
function studTexture(base: string, stud: string, line: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = line;
    g.lineWidth = 3;
    for (let i = 0; i <= 4; i++) {
      g.beginPath();
      g.moveTo(i * 64, 0);
      g.lineTo(i * 64, 256);
      g.stroke();
      g.beginPath();
      g.moveTo(0, i * 64);
      g.lineTo(256, i * 64);
      g.stroke();
    }
    g.fillStyle = stud;
    for (let x = 0; x < 4; x++) {
      for (let y = 0; y < 4; y++) {
        g.beginPath();
        g.arc(x * 64 + 32, y * 64 + 32, 13, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.arc(x * 64 + 27, y * 64 + 27, 5, 0, Math.PI * 2);
        g.fillStyle = "#ffffff55";
        g.fill();
        g.fillStyle = stud;
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function textTexture(text: string, opts: { bg: string; fg: string; font?: string; w?: number; h?: number }): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = opts.w ?? 512;
  c.height = opts.h ?? 160;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = opts.bg;
    g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = "#ffffff";
    g.lineWidth = 8;
    g.strokeRect(6, 6, c.width - 12, c.height - 12);
    g.fillStyle = opts.fg;
    g.font = opts.font ?? "bold 52px system-ui, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, c.width / 2, c.height / 2 + 2, c.width - 30);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function letterTexture(glyph: string, traced: boolean): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 192;
  c.height = 192;
  const g = c.getContext("2d");
  if (g) {
    g.beginPath();
    g.arc(96, 96, 88, 0, Math.PI * 2);
    g.fillStyle = "#fff8e6";
    g.fill();
    g.lineWidth = 10;
    g.strokeStyle = traced ? "#e8a91c" : "#0e7a4f";
    g.stroke();
    g.fillStyle = "#0b4f3a";
    g.font = "bold 96px 'Noto Naskh Arabic', serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(glyph, 96, 102);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function faceTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 192;
  c.height = 192;
  const g = c.getContext("2d");
  if (g) {
    g.clearRect(0, 0, 192, 192);
    g.fillStyle = "#20302a";
    g.beginPath();
    g.arc(64, 82, 11, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(128, 82, 11, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.arc(68, 78, 4, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(132, 78, 4, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#20302a";
    g.lineWidth = 8;
    g.lineCap = "round";
    g.beginPath();
    g.arc(96, 104, 34, 0.25 * Math.PI, 0.75 * Math.PI);
    g.stroke();
    g.fillStyle = "#f4a7b9aa";
    g.beginPath();
    g.arc(38, 118, 13, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(154, 118, 13, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ── Pembina figura blok ─────────────────────────────────────────────────────
interface Figure {
  group: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  mats: { baju: THREE.MeshStandardMaterial; kopiah: THREE.MeshStandardMaterial; skin: THREE.MeshStandardMaterial };
  kopiahMesh: THREE.Mesh;
  tudungGroup: THREE.Group;
  dressMesh: THREE.Mesh;
  accessories: Record<string, THREE.Group>;
}

const unitBox = () => new THREE.BoxGeometry(1, 1, 1);

function boxMesh(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(unitBox(), mat);
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  return m;
}

function stdMat(color: string): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.75, metalness: 0.02 });
}

function buildFigure(skin: string, baju: string, kopiah: string, face: THREE.Texture): Figure {
  const group = new THREE.Group();
  const skinMat = stdMat(skin);
  const bajuMat = stdMat(baju);
  const kopiahMat = stdMat(kopiah);
  const darkMat = stdMat("#374151");

  // Kaki (pangsi di pinggul supaya boleh berayun)
  const legL = new THREE.Group();
  legL.position.set(-0.16, 0.62, 0);
  legL.add(boxMesh(0.24, 0.62, 0.26, darkMat, 0, -0.31, 0));
  const legR = new THREE.Group();
  legR.position.set(0.16, 0.62, 0);
  legR.add(boxMesh(0.24, 0.62, 0.26, darkMat, 0, -0.31, 0));
  group.add(legL, legR);

  // Badan
  group.add(boxMesh(0.66, 0.62, 0.36, bajuMat, 0, 0.93, 0));

  // Tangan (pangsi di bahu)
  const armL = new THREE.Group();
  armL.position.set(-0.44, 1.2, 0);
  armL.add(boxMesh(0.2, 0.56, 0.22, bajuMat, 0, -0.24, 0));
  armL.add(boxMesh(0.19, 0.14, 0.21, skinMat, 0, -0.58, 0));
  const armR = new THREE.Group();
  armR.position.set(0.44, 1.2, 0);
  armR.add(boxMesh(0.2, 0.56, 0.22, bajuMat, 0, -0.24, 0));
  armR.add(boxMesh(0.19, 0.14, 0.21, skinMat, 0, -0.58, 0));
  group.add(armL, armR);

  // Kepala besar + muka senyum di hadapan (+z)
  const faceMat = new THREE.MeshStandardMaterial({ map: face, transparent: true, roughness: 0.7 });
  const headMats = [skinMat, skinMat, skinMat, skinMat, faceMat, skinMat];
  const head = new THREE.Mesh(unitBox(), headMats);
  head.scale.set(0.64, 0.6, 0.58);
  head.position.set(0, 1.56, 0);
  group.add(head);

  // Kopiah (silinder leper)
  const kopiahMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.2, 20), kopiahMat);
  kopiahMesh.position.set(0, 1.94, 0);
  group.add(kopiahMesh);

  // Tudung: atas + belakang + sisi (muka kekal nampak)
  const tudungGroup = new THREE.Group();
  tudungGroup.add(boxMesh(0.72, 0.16, 0.66, kopiahMat, 0, 1.9, 0));
  tudungGroup.add(boxMesh(0.72, 0.62, 0.1, kopiahMat, 0, 1.56, -0.3));
  tudungGroup.add(boxMesh(0.1, 0.62, 0.66, kopiahMat, -0.34, 1.56, 0));
  tudungGroup.add(boxMesh(0.1, 0.62, 0.66, kopiahMat, 0.34, 1.56, 0));
  tudungGroup.visible = false;
  // Tudung labuh menutup dada + kain labuh sampai buku lali.
  tudungGroup.add(boxMesh(0.74, 0.55, 0.1, kopiahMat, 0, 1.12, 0.24));
  group.add(tudungGroup);
  const dressMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.52, 1.05, 16), bajuMat);
  dressMesh.position.set(0, 0.62, 0);
  dressMesh.visible = false;
  group.add(dressMesh);

  // Aksesori
  const accessories: Record<string, THREE.Group> = {};
  const tasbih = new THREE.Group();
  const beadMat = stdMat("#a0612c");
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), beadMat);
    bead.position.set(Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0);
    tasbih.add(bead);
  }
  tasbih.position.set(0.44, 0.62, 0.16);
  accessories["aksesori-tasbih"] = tasbih;
  const sejadah = new THREE.Group();
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.55, 12), stdMat("#0e7a4f"));
  roll.rotation.z = Math.PI / 2.6;
  sejadah.add(roll);
  sejadah.position.set(0, 1.02, -0.28);
  accessories["aksesori-sejadah"] = sejadah;
  const beg = new THREE.Group();
  beg.add(boxMesh(0.46, 0.52, 0.2, stdMat("#d9480f"), 0, 0, 0));
  beg.add(boxMesh(0.34, 0.2, 0.06, stdMat("#ffd43b"), 0, 0.05, -0.12));
  beg.position.set(0, 0.98, -0.3);
  accessories["aksesori-beg"] = beg;
  const lencana = new THREE.Group();
  const star = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.04, 5),
    new THREE.MeshStandardMaterial({ color: new THREE.Color("#ffd43b"), emissive: new THREE.Color("#8a6d00"), roughness: 0.4 }),
  );
  star.rotation.x = Math.PI / 2;
  lencana.add(star);
  lencana.position.set(0.16, 1.05, 0.2);
  accessories["aksesori-lencana"] = lencana;
  for (const g of Object.values(accessories)) {
    g.visible = false;
    group.add(g);
  }

  // Bayang blob
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 20),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  group.add(shadow);

  return { group, armL, armR, legL, legR, mats: { baju: bajuMat, kopiah: kopiahMat, skin: skinMat }, kopiahMesh, tudungGroup, dressMesh, accessories };
}

function applyLook(fig: Figure, look: DuniaProgress["look"]): void {
  const colors = lookColors({ look } as DuniaProgress);
  fig.mats.baju.color.set(colors.baju);
  fig.mats.kopiah.color.set(colors.kopiah);
  const isTudung = look.kopiah.startsWith("tudung");
  fig.kopiahMesh.visible = !isTudung;
  fig.tudungGroup.visible = isTudung;
  fig.dressMesh.visible = isTudung;
  fig.legL.visible = !isTudung;
  fig.legR.visible = !isTudung;
  for (const [id, g] of Object.entries(fig.accessories)) g.visible = id === look.aksesori;
}

// ── Pembina dunia 3D ────────────────────────────────────────────────────────
interface WorldRefs {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  avatar: Figure;
  npcFigures: Map<string, Figure>;
  letterMeshes: Map<string, THREE.Mesh>;
  coinMeshes: Map<string, THREE.Mesh>;
  platformMeshes: THREE.Mesh[];
  gateMeshes: Map<number, THREE.Mesh>;
  clouds: THREE.Group[];
  islands: THREE.Group[];
  dispose: () => void;
}

const OBBY_COLORS = ["#e03131", "#ffd43b", "#1971c2", "#37b24d", "#fd7e14", "#9775fa"];

function subjectLabel(id: UpkkSubjectId, lang: Lang): string {
  const s = UPKK_SUBJECTS.find((x) => x.id === id);
  if (!s) return id;
  return lang === "en" ? s.labelEn : lang === "jw" ? s.labelJw : s.label;
}

function buildWorld(
  container: HTMLDivElement,
  lang: Lang,
  skin: string,
  look: DuniaProgress["look"],
  tracedLetters: Set<string>,
): WorldRefs {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.display = "block";
  renderer.domElement.style.touchAction = "none";

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#79c7f2");
  scene.fog = new THREE.Fog("#a8dcf7", 55, 130);
  const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 220);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x7ec850, 1.15));
  const sun = new THREE.DirectionalLight(0xfff3c4, 1.6);
  sun.position.set(30, 45, 20);
  scene.add(sun);
  const sunBall = new THREE.Mesh(
    new THREE.SphereGeometry(3.2, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffdf6b }),
  );
  sunBall.position.set(55, 42, -70);
  scene.add(sunBall);

  // Tanah berstud + plaza pasir berstud
  const grassTex = studTexture("#5cb85c", "#6fce6f", "#4aa84a");
  grassTex.repeat.set(30, 30);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(64, 64), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  const plazaTex = studTexture("#f2d492", "#f7e2a8", "#dcbc74");
  plazaTex.repeat.set(10, 10);
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(13, 40), new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.95 }));
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.y = 0.02;
  scene.add(plaza);
  // Laluan ke masjid
  const path = boxMesh(4, 0.06, 12, stdMat("#f7e2a8"), 0, 0.03, -17);
  scene.add(path);

  // Masjid (utara): badan krim, kubah zamrud, menara, bulan sabit emas
  const mosque = new THREE.Group();
  mosque.add(boxMesh(15, 5, 8, stdMat("#fdf6e3"), 0, 2.5, 0));
  mosque.add(boxMesh(16, 0.6, 9, stdMat("#0e7a4f"), 0, 5.2, 0));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3.4, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), stdMat("#0e7a4f"));
  dome.position.y = 5.4;
  mosque.add(dome);
  const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.16, 8, 20, Math.PI * 1.45), stdMat("#e8a91c"));
  crescent.position.y = 9.4;
  crescent.rotation.z = Math.PI * 0.78;
  mosque.add(crescent);
  for (const sx of [-8.6, 8.6]) {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1, 11, 12), stdMat("#fdf6e3"));
    tower.position.set(sx, 5.5, 0);
    mosque.add(tower);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.2, 12), stdMat("#0e7a4f"));
    cap.position.set(sx, 12, 0);
    mosque.add(cap);
  }
  mosque.add(boxMesh(2.4, 3.4, 0.3, stdMat("#7c4a21"), 0, 1.7, 4.05));
  mosque.position.set(0, 0, -23.5);
  scene.add(mosque);

  // Papan ayat hari ini di tepi laluan masjid
  const verse = verseOfDay(new Date());
  const boardTex = textTexture(verse.arab, {
    bg: "#0b4f3a",
    fg: "#fff8e6",
    font: "bold 44px 'Noto Naskh Arabic', serif",
    w: 640,
    h: 220,
  });
  const board = new THREE.Group();
  board.add(boxMesh(0.25, 2.2, 0.25, stdMat("#7c4a21"), -1.4, 1.1, 0));
  board.add(boxMesh(0.25, 2.2, 0.25, stdMat("#7c4a21"), 1.4, 1.1, 0));
  const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.25), new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.8 }));
  boardFace.position.y = 2.1;
  board.add(boardFace);
  board.position.set(3.4, 0, -14.5);
  board.rotation.y = -0.25;
  scene.add(board);

  // Gerbang spawn + papan nama + bunting
  const arch = new THREE.Group();
  arch.add(boxMesh(0.5, 5.4, 0.5, stdMat("#e03131"), -2.6, 2.7, 0));
  arch.add(boxMesh(0.5, 5.4, 0.5, stdMat("#1971c2"), 2.6, 2.7, 0));
  const archTex = textTexture("Dunia Jawi", { bg: "#0b4f3a", fg: "#ffd43b", font: "bold 64px system-ui, sans-serif", w: 640, h: 150 });
  const archSign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.3), new THREE.MeshStandardMaterial({ map: archTex, roughness: 0.8, side: THREE.DoubleSide }));
  archSign.position.y = 5.1;
  arch.add(archSign);
  arch.position.set(0, 0, 22.5);
  scene.add(arch);
  const buntingColors = ["#e03131", "#ffd43b", "#1971c2", "#37b24d", "#fd7e14", "#9775fa"];
  for (const [x1, z1, x2, z2] of [
    [-2.6, 22.5, -9, 12],
    [2.6, 22.5, 9, 12],
    [-9, 12, -12, 4],
    [9, 12, 12, 4],
  ] as const) {
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      const x = x1 + (x2 - x1) * t;
      const z = z1 + (z2 - z1) * t;
      const y = 4.4 - Math.sin(t * Math.PI) * 0.7;
      const flag = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.55, 3), stdMat(buntingColors[i % buntingColors.length] as string));
      flag.rotation.x = Math.PI;
      flag.position.set(x, y, z);
      scene.add(flag);
    }
  }

  // Gerai stesen subjek
  for (const st of STATIONS) {
    const subj = UPKK_SUBJECTS.find((s) => s.id === st.subject);
    const color = subj?.color ?? "#0e7a4f";
    const stall = new THREE.Group();
    stall.add(boxMesh(4.2, 1.1, 2.2, stdMat(color), 0, 0.55, 0));
    stall.add(boxMesh(0.3, 2.6, 0.3, stdMat("#7c4a21"), -1.9, 1.3, -0.9));
    stall.add(boxMesh(0.3, 2.6, 0.3, stdMat("#7c4a21"), 1.9, 1.3, -0.9));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.1, 1.3, 4), stdMat("#ffffff"));
    roof.position.y = 3.2;
    roof.rotation.y = Math.PI / 4;
    stall.add(roof);
    const signTex = textTexture(subjectLabel(st.subject, lang), {
      bg: color,
      fg: "#ffffff",
      font: lang === "jw" ? "bold 54px 'Noto Naskh Arabic', serif" : "bold 46px system-ui, sans-serif",
      w: 640,
      h: 150,
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.9), new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.8, side: THREE.DoubleSide }));
    sign.position.set(0, 2.35, 1.15);
    stall.add(sign);
    const beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.9, 7, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }),
    );
    beacon.position.y = 3.5;
    stall.add(beacon);
    stall.position.set(st.x, 0, st.z);
    stall.rotation.y = st.yaw;
    scene.add(stall);
  }

  // Rumah pastel + pokok + lampu
  const houseColors = ["#ffd8a8", "#a5d8ff", "#ffc9c9", "#d3f9d8"];
  const houseSpots: [number, number][] = [[-24, -12], [24, -12], [-24, 6], [24, 16]];
  houseSpots.forEach(([hx, hz], i) => {
    const house = new THREE.Group();
    house.add(boxMesh(5, 3, 4.2, stdMat(houseColors[i % houseColors.length] as string), 0, 1.5, 0));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.8, 4), stdMat("#e03131"));
    roof.position.y = 3.9;
    roof.rotation.y = Math.PI / 4;
    house.add(roof);
    house.add(boxMesh(1, 1.7, 0.2, stdMat("#7c4a21"), 0, 0.85, 2.15));
    house.position.set(hx, 0, hz);
    scene.add(house);
  });
  const treeSpots: [number, number][] = [[-10, -16], [11, -15], [-16, -4], [16, -6], [-13, 12], [13, 13], [-6, 22], [7, 23], [-20, 18], [21, 4]];
  for (const [tx, tz] of treeSpots) {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.4, 8), stdMat("#8a5a2b"));
    trunk.position.y = 0.7;
    tree.add(trunk);
    const top = new THREE.Mesh(new THREE.SphereGeometry(1.15, 12, 10), stdMat("#37b24d"));
    top.position.y = 2.2;
    tree.add(top);
    const top2 = new THREE.Mesh(new THREE.SphereGeometry(0.8, 10, 8), stdMat("#51cf66"));
    top2.position.set(0.5, 2.9, 0.2);
    tree.add(top2);
    tree.position.set(tx, 0, tz);
    scene.add(tree);
  }
  for (const [lx, lz] of [[-5, -10], [5, -10], [-5, 8], [5, 8]] as const) {
    const lamp = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3, 8), stdMat("#374151"));
    pole.position.y = 1.5;
    lamp.add(pole);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 10, 8),
      new THREE.MeshStandardMaterial({ color: new THREE.Color("#ffe066"), emissive: new THREE.Color("#c9a227") }),
    );
    bulb.position.y = 3.1;
    lamp.add(bulb);
    lamp.position.set(lx, 0, lz);
    scene.add(lamp);
  }

  // Obby warna primer + gate checkpoint
  const platformMeshes: THREE.Mesh[] = [];
  const gateMeshes = new Map<number, THREE.Mesh>();
  OBBY.forEach((p, i) => {
    const color = p.finish ? "#e8a91c" : p.checkpoint !== undefined ? "#ffd43b" : (OBBY_COLORS[i % OBBY_COLORS.length] as string);
    const mesh = boxMesh(p.w, 0.5, p.d, stdMat(color), p.x, p.y - 0.25, p.z);
    scene.add(mesh);
    platformMeshes.push(mesh);
    // Kolam air di bawah laluan obby (jatuh = respawn di checkpoint)
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(p.w + 4.4, p.d + 4.4),
      new THREE.MeshStandardMaterial({ color: new THREE.Color("#38bdf8"), transparent: true, opacity: 0.75, roughness: 0.3 }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(p.x, 0.04, p.z);
    scene.add(water);
    if (p.checkpoint !== undefined) {
      const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 8), stdMat("#ffffff"));
      flagPole.position.set(p.x - p.w / 2 + 0.3, p.y + 0.9, p.z - p.d / 2 + 0.3);
      scene.add(flagPole);
      const flag = boxMesh(0.7, 0.45, 0.06, stdMat("#0e7a4f"), p.x - p.w / 2 + 0.68, p.y + 1.55, p.z - p.d / 2 + 0.3);
      scene.add(flag);
      const gate = boxMesh(6.8, 2.2, 0.3, new THREE.MeshStandardMaterial({ color: new THREE.Color("#9775fa"), transparent: true, opacity: 0.75, roughness: 0.5 }), p.x, p.y + 1.1, p.z + p.d / 2 + 0.35);
      scene.add(gate);
      gateMeshes.set(p.checkpoint, gate);
    }
    if (p.finish) {
      const starTex = textTexture("★", { bg: "#e8a91c", fg: "#ffffff", font: "bold 120px system-ui, sans-serif", w: 256, h: 256 });
      const star = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshBasicMaterial({ map: starTex, transparent: true, side: THREE.DoubleSide }));
      star.position.set(p.x, p.y + 1.6, p.z);
      scene.add(star);
      platformMeshes.push(star as unknown as THREE.Mesh);
    }
  });
  // Tiang mula obby
  const obbySignTex = textTexture("Obby", { bg: "#e03131", fg: "#ffffff", font: "bold 64px system-ui, sans-serif", w: 420, h: 150 });
  const obbySign = new THREE.Mesh(new THREE.PlaneGeometry(3, 1), new THREE.MeshStandardMaterial({ map: obbySignTex, roughness: 0.8, side: THREE.DoubleSide }));
  obbySign.position.set(12.5, 2.4, -18);
  scene.add(obbySign);

  // Huruf terapung
  const letterMeshes = new Map<string, THREE.Mesh>();
  for (const l of LETTERS) {
    const idx = Number(l.id.replace("huruf-", ""));
    const glyph = HURUF[idx]?.jawi ?? "?";
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 1.15),
      new THREE.MeshBasicMaterial({ map: letterTexture(glyph, tracedLetters.has(l.id)), transparent: true, side: THREE.DoubleSide }),
    );
    mesh.position.set(l.x, l.y, l.z);
    scene.add(mesh);
    letterMeshes.set(l.id, mesh);
  }

  // Syiling emas berkelip
  const coinMeshes = new Map<string, THREE.Mesh>();
  const coinMat = new THREE.MeshStandardMaterial({ color: new THREE.Color("#ffd43b"), emissive: new THREE.Color("#8a6d00"), roughness: 0.35, metalness: 0.35 });
  for (const c of WORLD_COINS) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 20), coinMat);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(c.x, c.y, c.z);
    scene.add(mesh);
    coinMeshes.set(c.id, mesh);
  }

  // Pulau terapung + awan
  const islands: THREE.Group[] = [];
  for (const [ix, iy, iz, s] of [[-26, 15, -34, 1], [28, 18, -28, 1.3], [4, 21, -48, 1.6]] as const) {
    const island = new THREE.Group();
    const top = new THREE.Mesh(new THREE.CylinderGeometry(4 * s, 3.4 * s, 1 * s, 10), stdMat("#5cb85c"));
    island.add(top);
    const rock = new THREE.Mesh(new THREE.ConeGeometry(3.2 * s, 4.5 * s, 8), stdMat("#a9744f"));
    rock.rotation.x = Math.PI;
    rock.position.y = -2.6 * s;
    island.add(rock);
    const tTop = new THREE.Mesh(new THREE.SphereGeometry(1.1 * s, 10, 8), stdMat("#37b24d"));
    tTop.position.y = 1.6 * s;
    island.add(tTop);
    island.position.set(ix, iy, iz);
    scene.add(island);
    islands.push(island);
  }
  const clouds: THREE.Group[] = [];
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.92 });
  for (let i = 0; i < 7; i++) {
    const cloud = new THREE.Group();
    for (let k = 0; k < 4; k++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(1.4 - k * 0.22, 10, 8), cloudMat);
      puff.position.set(k * 1.5 - 2, (k % 2) * 0.4, 0);
      puff.scale.y = 0.55;
      cloud.add(puff);
    }
    cloud.position.set(-40 + i * 13, 17 + (i % 3) * 2.5, -30 + (i % 4) * 9);
    scene.add(cloud);
    clouds.push(cloud);
  }


  // Kampung Jawi: pondok permainan, sungai, padang wau, pasar pagi.
  const signAt = (text: string, x: number, y: number, z: number, bg: string) => {
    const tex = textTexture(text, { bg, fg: "#ffffff", font: "bold 44px system-ui, sans-serif", w: 640, h: 130 });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.9), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide }));
    sign.position.set(x, y, z); scene.add(sign);
  };
  // Pondok permainan barat
  const pondok = new THREE.Group();
  pondok.add(boxMesh(7, 0.25, 6, stdMat("#d6a35c"), 0, 0.12, 0));
  for (const [px, pz] of [[-3.2,-2.7],[3.2,-2.7],[-3.2,2.7],[3.2,2.7]] as const)
    pondok.add(boxMesh(0.28, 3, 0.28, stdMat("#7c4a21"), px, 1.5, pz));
  const pondokRoof = new THREE.Mesh(new THREE.ConeGeometry(5.4, 1.8, 4), stdMat("#0e7a4f"));
  pondokRoof.position.y = 3.8; pondokRoof.rotation.y = Math.PI / 4; pondok.add(pondokRoof);
  pondok.add(boxMesh(3.4, 0.5, 1.2, stdMat("#92400e"), -1.2, 0.55, 0)); // congkak/dam table
  pondok.add(boxMesh(2.2, 0.35, 2.2, stdMat("#f5deb3"), 2.1, 0.45, -0.8)); // karom board
  pondok.position.set(-18, 0, -7); scene.add(pondok);
  signAt("Pondok Permainan", -18, 3.1, -3.8, "#92400e");
  // Sungai barat daya + jambatan kecil
  const sungai = new THREE.Mesh(new THREE.PlaneGeometry(11, 5), new THREE.MeshStandardMaterial({ color: new THREE.Color("#38bdf8"), transparent: true, opacity: 0.82, roughness: 0.25 }));
  sungai.rotation.x = -Math.PI / 2; sungai.position.set(-24, 0.05, 20); scene.add(sungai);
  scene.add(boxMesh(5, 0.22, 1.4, stdMat("#a9744f"), -22, 0.28, 18));
  signAt("Sungai · Pancing", -24, 2.2, 16.8, "#0284c7");
  // Padang wau barat laut
  signAt("Padang Wau", -13, 2.2, -19, "#db2777");
  const wau = new THREE.Group();
  const wauBody = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 4), stdMat("#e03131"));
  wauBody.rotation.z = Math.PI; wau.add(wauBody);
  wau.add(boxMesh(2.6, 0.12, 0.08, stdMat("#ffd43b"), 0, 0.4, 0));
  wau.position.set(-13, 6.5, -21); wau.rotation.z = 0.35; scene.add(wau);
  // Pasar pagi timur
  for (const [mx, mz, mc] of [[24, 1, "#16a34a"], [20.5, 4.5, "#ea580c"]] as const) {
    const stall = new THREE.Group();
    stall.add(boxMesh(4, 1.1, 2.2, stdMat(mc), 0, 0.55, 0));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.1, 1.3, 4), stdMat("#ffffff"));
    roof.position.y = 3.1; roof.rotation.y = Math.PI / 4; stall.add(roof);
    stall.position.set(mx, 0, mz); scene.add(stall);
  }
  signAt("Pasar Pagi", 22.5, 3.4, 2.2, "#ea580c");
  signAt("Depan Masjid", 0, 2.4, -15.6, "#047857");

  // Avatar + NPC
  const face = faceTexture();
  const avatar = buildFigure(skin, "#2f9e44", "#ffffff", face);
  applyLook(avatar, look);
  scene.add(avatar.group);
  const npcFigures = new Map<string, Figure>();
  for (const npc of NPCS) {
    const fig = buildFigure("#f1c27d", npc.baju, npc.kopiah, face);
    fig.group.position.set(npc.x, 0, npc.z);
    fig.group.rotation.y = Math.atan2(-npc.x, -npc.z);
    if (npc.id === "ustazah" || npc.id === "siti" || npc.id === "makcik") {
      fig.kopiahMesh.visible = false;
      fig.tudungGroup.visible = true;
      fig.dressMesh.visible = true;
      fig.legL.visible = false;
      fig.legR.visible = false;
    }
    const nameTex = textTexture(npc.name, { bg: "#0b4f3a", fg: "#ffffff", font: "bold 40px system-ui, sans-serif", w: 420, h: 110 });
    const nameSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: nameTex, transparent: true }));
    nameSprite.scale.set(2.2, 0.58, 1);
    nameSprite.position.y = 2.6;
    fig.group.add(nameSprite);
    scene.add(fig.group);
    npcFigures.set(npc.id, fig);
  }

  const resize = () => {
    const w = container.clientWidth || 360;
    const h = container.clientHeight || 480;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  const dispose = () => {
    ro.disconnect();
    renderer.dispose();
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });
    renderer.domElement.remove();
  };

  return { scene, camera, renderer, avatar, npcFigures, letterMeshes, coinMeshes, platformMeshes, gateMeshes, clouds, islands, dispose };
}

// ── Komponen utama ──────────────────────────────────────────────────────────
export function DuniaView({ progress, persist, lang, playerName, soundMuted, onExit, onGoLatih }: DuniaViewProps) {
  const t = STR[lang];
  const [entered, setEntered] = useState(false);
  const [webglOk, setWebglOk] = useState(true);
  const [overlay, setOverlay] = useState<Overlay>({ kind: "none" });
  const [quiz, setQuiz] = useState<QuizState | null>(null);
  const [showBismillah, setShowBismillah] = useState(true);
  const [zikirChip, setZikirChip] = useState<{ phrase: ZikirPhrase; key: number } | null>(null);
  const [zikirSettings, setZikirSettings] = useState(() => readZikirSettings());
  const [toast, setToast] = useState<{ text: string; key: number } | null>(null);
  const [prompt, setPrompt] = useState<{ kind: "station"; subject: UpkkSubjectId } | { kind: "npc"; npc: Npc } | { kind: "kampung"; id: KampungGameId; title: string; icon: string } | null>(null);
  const [npcLine, setNpcLine] = useState(0);
  const [limitHit, setLimitHit] = useState(false);

  const progressRef = useRef(progress);
  progressRef.current = progress;
  const overlayRef = useRef(overlay);
  overlayRef.current = overlay;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<WorldRefs | null>(null);
  const playerRef = useRef<PlayerState>(spawnPlayer(progress.dunia.obbyCheckpoint));
  const keysRef = useRef<Set<string>>(new Set());
  const joyRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const jumpRef = useRef(false);
  const camRef = useRef<{ yaw: number; pitch: number }>({ yaw: 0, pitch: 0.32 });
  const dragRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const promptRef = useRef<string>("");
  const gateOpenedForRef = useRef<number>(-1);
  // Main Bersama (v1.7.0): larian obby untuk papan pendahulu — masa mula
  // di checkpoint 0, kira jawapan gate yang betul; hantar senyap ke
  // backend bila sampai finish (hanya jika ada Kod Pemain/tamu).
  const obbyRunStartRef = useRef<number | null>(null);
  const gateCorrectRef = useRef(0);
  const musicRef = useRef<DuniaMusic | null>(null);
  const sessionStartRef = useRef<number>(0);
  const minutesAccRef = useRef(0);
  const speedRef = useRef(0);
  const airTimeRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);

  const dunia = progress.dunia;
  const goal = goalProgress(dunia);
  const quest = activeQuest(dunia);
  const verse = verseOfDay(new Date());

  const showToast = (text: string) => {
    setToast({ text, key: Date.now() });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3600);
  };

  // Cip zikir terapung: muncul apabila frasa zikir bersuara (v1.7.1).
  useEffect(() => onZikirSpoken((phrase) => setZikirChip({ phrase, key: Date.now() })), []);

  const updateZikirSettings = (next: { enabled: boolean }) => {
    setZikirSettings(next);
    writeZikirSettings(next);
  };

  // Pra-muat klip Bismillah/zikir supaya sebutan serta-merta.
  useEffect(() => {
    preloadPhraseClips();
  }, []);

  // Komit perubahan Dunia + semak ganjaran misi automatik.
  const commitDunia = (mutate: (d: DuniaProgress) => DuniaProgress, coinsDelta = 0, extra?: Partial<Progress>) => {
    const p = progressRef.current;
    let d = mutate(p.dunia);
    let coins = p.coins + coinsDelta;
    let missionDone = false;
    // Misi berantai: beri ganjaran sebaik sahaja syarat dipenuhi.
    for (;;) {
      const q = activeQuest(d);
      if (!q || !questComplete(d, q)) break;
      coins += q.reward;
      missionDone = true;
      d = { ...d, questsDone: [...d.questsDone, q.id], questIndex: d.questIndex + 1 };
      showToast(t.duniaQuestComplete(q.title[lang], q.reward));
      sfxComplete();
      haptic("win");
      emitMascot("celebrating");
    }
    // Zikir ikut konteks: misi selesai → Alhamdulillah; point/Dinar →
    // pusingan Subhanallah/Alhamdulillah/Allahuakbar (v1.7.1).
    if (missionDone) fireZikir("mission");
    else if (coinsDelta > 0) fireZikir("point");
    const next: Progress = { ...p, ...extra, coins, dunia: d };
    progressRef.current = next;
    persist(next);
    return next;
  };

  // Gulungan hari baharu + kedudukan permulaan.
  useEffect(() => {
    const p = progressRef.current;
    if (p.dunia.today.date !== todayStr()) {
      commitDunia((d) => ({ ...d, today: { date: todayStr(), letters: 0, questions: 0, minutes: 0 } }));
    }
    const d0 = progressRef.current.dunia;
    const start = spawnPlayer(d0.obbyCheckpoint);
    if (d0.pos && d0.obbyCheckpoint === 0) {
      start.x = d0.pos.x;
      start.z = d0.pos.z;
    }
    playerRef.current = start;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Muzik latar: ikut tetapan ibu bapa + senyap global.
  useEffect(() => {
    if (!musicRef.current) musicRef.current = new DuniaMusic();
    if (entered && dunia.settings.music && !soundMuted) musicRef.current.start();
    else musicRef.current.stop();
  }, [entered, dunia.settings.music, soundMuted]);

  useEffect(() => () => musicRef.current?.stop(), []);

  // Masa bermain: kumpul minit, peringatan rehat 20 minit, had harian.
  useEffect(() => {
    if (!entered) return;
    sessionStartRef.current = Date.now();
    const id = window.setInterval(() => {
      minutesAccRef.current += 0.5;
      if (minutesAccRef.current >= 1) {
        const add = minutesAccRef.current;
        minutesAccRef.current = 0;
        const next = commitDunia((d) => ({
          ...d,
          today: { ...d.today, date: todayStr(), minutes: d.today.minutes + add },
        }));
        if (dailyLimitReached(next.dunia)) {
          setLimitHit(true);
          setEntered(false);
          setOverlay({ kind: "none" });
          return;
        }
      }
      const continuous = (Date.now() - sessionStartRef.current) / 60000;
      if (continuous >= 20 && overlayRef.current.kind === "none") {
        setOverlay({ kind: "break" });
      }
    }, 30000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entered]);

  // Simpan kedudukan berkala.
  useEffect(() => {
    if (!entered) return;
    const id = window.setInterval(() => {
      const pl = playerRef.current;
      if (pl.y < 0.5) {
        commitDunia((d) => ({ ...d, pos: { x: Math.round(pl.x * 10) / 10, z: Math.round(pl.z * 10) / 10 } }));
      }
    }, 6000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entered]);

  // ── Kuiz ──
  const startQuiz = (subject: UpkkSubjectId) => {
    primeAudio();
    const rounds = progressRef.current.dunia.stations[subject]?.rounds ?? 0;
    const seed = rounds * 131 + new Date().getDate() * 17 + subject.length;
    const questions = buildStationRound(subject, seed);
    setQuiz({ questions, idx: 0, picked: null, correct: 0, done: false });
    setOverlay({ kind: "quiz", subject });
    sfxTap();
  };

  const startGateQuiz = (checkpoint: number) => {
    const seed = checkpoint * 977 + new Date().getDate();
    const questions = buildStationRound("jawi", seed, 1);
    setQuiz({ questions, idx: 0, picked: null, correct: 0, done: false, gateCheckpoint: checkpoint });
    setOverlay({ kind: "gate", checkpoint });
  };

  const unlockGate = (checkpoint: number) => {
    gateOpenedForRef.current = checkpoint;
    playerRef.current.checkpoint = checkpoint;
    commitDunia((d) => ({
      ...d,
      gates: d.gates.includes(checkpoint) ? d.gates : [...d.gates, checkpoint],
      obbyCheckpoint: Math.max(d.obbyCheckpoint, checkpoint),
      today: { ...d.today, questions: d.today.questions + 1 },
    }));
    const gate = worldRef.current?.gateMeshes.get(checkpoint);
    if (gate) gate.visible = false;
    showToast(t.duniaGateOpen);
    sfxGateOpen();
    fireZikir("gate");
    haptic("win");
    setQuiz(null);
    setOverlay({ kind: "none" });
  };

  const finishQuiz = (subject: UpkkSubjectId, q: QuizState) => {
    const coins = roundCoins(q.correct);
    const results = q.questions.map((qq, i) => ({
      subject,
      topic: qq.topic,
      correct: (q as QuizState & { answers?: number[] }).answers?.[i] === qq.answer,
    }));
    const p = progressRef.current;
    const subjects = { ...p.upkk.subjects };
    const topics = { ...p.upkk.topics };
    for (const r of results) {
      const s = subjects[r.subject] ?? { correct: 0, total: 0 };
      subjects[r.subject] = { correct: s.correct + (r.correct ? 1 : 0), total: s.total + 1 };
      const key = `${r.subject}/${r.topic}`;
      const tp = topics[key] ?? { correct: 0, total: 0 };
      topics[key] = { correct: tp.correct + (r.correct ? 1 : 0), total: tp.total + 1, last: todayStr() };
    }
    const sessions = [...p.sessions, { date: todayStr(), mode: "dunia", subject, correct: q.correct, total: q.questions.length }].slice(-200);
    commitDunia(
      (d) => {
        const st = d.stations[subject] ?? { rounds: 0, best: 0 };
        return {
          ...d,
          stations: { ...d.stations, [subject]: { rounds: st.rounds + 1, best: Math.max(st.best, q.correct) } },
          today: { ...d.today, questions: d.today.questions + q.questions.length },
        };
      },
      coins,
      { upkk: { ...p.upkk, subjects, topics }, sessions },
    );
    if (q.correct >= 4) {
      sfxComplete();
      haptic("win");
      emitMascot("celebrating");
    } else {
      emitMascot("encouraging");
    }
  };

  const answerQuiz = (pickedIdx: number) => {
    if (!quiz || quiz.picked !== null || quiz.done) return;
    const q = quiz.questions[quiz.idx];
    if (!q) return;
    const correct = pickedIdx === q.answer;
    if (correct) {
      sfxCorrect();
      haptic("correct");
      if (quiz.gateCheckpoint === undefined) fireZikir("point");
    } else {
      sfxWrongSoft();
      haptic("wrong");
    }
    const answers = [...((quiz as QuizState & { answers?: number[] }).answers ?? []), pickedIdx];
    const next: QuizState & { answers?: number[] } = {
      ...quiz,
      picked: pickedIdx,
      correct: quiz.correct + (correct ? 1 : 0),
      answers,
      gateWrongOnce: quiz.gateWrongOnce || (quiz.gateCheckpoint !== undefined && !correct),
    };
    setQuiz(next);
    if (quiz.gateCheckpoint !== undefined && correct) {
      gateCorrectRef.current += 1;
      window.setTimeout(() => unlockGate(quiz.gateCheckpoint as number), 800);
    }
  };

  const nextQuiz = () => {
    if (!quiz) return;
    if (quiz.idx + 1 >= quiz.questions.length) {
      const subject = (overlay.kind === "quiz" ? overlay.subject : "jawi") as UpkkSubjectId;
      finishQuiz(subject, quiz);
      setQuiz({ ...quiz, done: true, picked: null });
    } else {
      setQuiz({ ...quiz, idx: quiz.idx + 1, picked: null });
    }
  };

  const closeQuiz = () => {
    setQuiz(null);
    setOverlay({ kind: "none" });
  };

  // ── Dunia 3D ──
  useEffect(() => {
    if (!entered || !containerRef.current) return;
    let world: WorldRefs;
    try {
      const traced = new Set(Object.keys(progressRef.current.tiru).filter((k) => (progressRef.current.tiru[k]?.stars ?? 0) >= 1));
      world = buildWorld(containerRef.current, lang, SKIN_COLORS[progressRef.current.avatar.skin] ?? "#f1c27d", progressRef.current.dunia.look, traced);
    } catch {
      setWebglOk(false);
      return;
    }
    setWebglOk(true);
    worldRef.current = world;
    // Sembunyikan kutipan yang sudah diambil + gate yang sudah dibuka.
    for (const id of progressRef.current.dunia.letters) {
      const m = world.letterMeshes.get(id);
      if (m) m.visible = false;
    }
    for (const id of progressRef.current.dunia.worldCoins) {
      const m = world.coinMeshes.get(id);
      if (m) m.visible = false;
    }
    for (const cp of progressRef.current.dunia.gates) {
      const g = world.gateMeshes.get(cp);
      if (g) g.visible = false;
    }

    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
    const loop = (nowMs: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (nowMs - last) / 1000);
      last = nowMs;
      elapsed += dt;
      const pl = playerRef.current;
      const paused = overlayRef.current.kind !== "none";
      if (paused) speedRef.current = 0;
      const dNow = progressRef.current.dunia;

      if (!paused) {
        const keys = keysRef.current;
        let ix = 0;
        let iz = 0;
        if (keys.has("KeyW") || keys.has("ArrowUp")) iz += 1;
        if (keys.has("KeyS") || keys.has("ArrowDown")) iz -= 1;
        if (keys.has("KeyA") || keys.has("ArrowLeft")) ix -= 1;
        if (keys.has("KeyD") || keys.has("ArrowRight")) ix += 1;
        if (joyRef.current.active) {
          ix += joyRef.current.x;
          iz += -joyRef.current.y;
        }
        const len = Math.hypot(ix, iz);
        if (len > 1) {
          ix /= len;
          iz /= len;
        }
        const camYaw = camRef.current.yaw;
        const sin = Math.sin(camYaw);
        const cos = Math.cos(camYaw);
        const wx = ix * cos - iz * sin;
        const wz = -ix * sin - iz * cos;
        const run = keys.has("ShiftLeft") || keys.has("ShiftRight") || len > 0.92;
        speedRef.current = len > 0.08 ? (run ? 8.6 : 5.4) * Math.min(1, len) : 0;
        const jump = jumpRef.current || keys.has("Space");
        jumpRef.current = false;
        const extra: Blocker[] = [];
        for (const cp of [1, 2]) {
          if (!dNow.gates.includes(cp)) {
            const b = gateBlocker(cp);
            if (b) extra.push(b);
          }
        }
        const prevCheckpoint = pl.checkpoint;
        const wasGrounded = pl.grounded;
        const next = stepPlayer(pl, { mx: wx, mz: wz, jump, run }, dt, elapsed, extra);
        // Bunyi + zikir ikut gerakan: lompat → Allahuakbar, mendarat
        // selamat (terapung ≥0.4s) → Alhamdulillah (v1.7.1).
        if (wasGrounded && !next.grounded && next.vy > 0) {
          sfxJump();
          fireZikir("jump");
          airTimeRef.current = 0;
        }
        if (!next.grounded) {
          airTimeRef.current += dt;
        } else {
          if (!wasGrounded && airTimeRef.current >= 0.4) {
            sfxLand();
            fireZikir("land");
          }
          airTimeRef.current = 0;
        }
        // Checkpoint hanya disimpan selepas gate soalannya dibuka.
        if (next.checkpoint > prevCheckpoint && !dNow.gates.includes(next.checkpoint)) {
          next.checkpoint = prevCheckpoint;
        }
        playerRef.current = next;

        // Gate checkpoint: mendarat di platform checkpoint berkunci.
        if (next.grounded && next.groundPlat >= 0) {
          const plat = OBBY[next.groundPlat];
          if (plat?.checkpoint === 0 && obbyRunStartRef.current === null) {
            obbyRunStartRef.current = performance.now();
            gateCorrectRef.current = 0;
          }
          if (plat?.checkpoint !== undefined && plat.checkpoint > 0 && !dNow.gates.includes(plat.checkpoint) && gateOpenedForRef.current !== plat.checkpoint) {
            gateOpenedForRef.current = plat.checkpoint;
            startGateQuiz(plat.checkpoint);
          }
          if (plat?.finish) {
            // Hantar masa larian ke papan pendahulu Main Bersama (senyap;
            // gagal rangkaian tidak mengganggu permainan).
            if (obbyRunStartRef.current !== null) {
              const timeMs = Math.round(performance.now() - obbyRunStartRef.current);
              const correct = gateCorrectRef.current;
              obbyRunStartRef.current = null;
              if (timeMs >= 5000 && timeMs <= 3600000 && (loadPlayToken() || loadGuest().token)) {
                const g = loadGuest();
                void mpApi.obbyTime(timeMs, correct, loadPlayToken() ? "" : g.name, !!g.token).catch(() => {});
              }
            }
            if (!dNow.obbyDone) {
              commitDunia((d) => ({ ...d, obbyDone: true }));
              showToast(t.duniaObbyDone);
              sfxComplete();
              fireZikir("mission");
              haptic("win");
              emitMascot("celebrating");
              confettiBurst(containerRef.current);
            }
          }
        }

        // Kutipan huruf & syiling
        for (const l of LETTERS) {
          if (dNow.letters.includes(l.id)) continue;
          if (nearPickup(next, l)) {
            const idx = Number(l.id.replace("huruf-", ""));
            const reward = letterReward(progressRef.current.tiru[l.id]?.stars ?? 0);
            const mesh = world.letterMeshes.get(l.id);
            if (mesh) mesh.visible = false;
            sfxPop();
            haptic("correct");
            commitDunia(
              (d) => ({
                ...d,
                letters: d.letters.includes(l.id) ? d.letters : [...d.letters, l.id],
                today: { ...d.today, letters: d.today.letters + 1 },
              }),
              reward,
            );
            setOverlay({ kind: "letter", letterIdx: idx, coins: reward });
            break;
          }
        }
        if (overlayRef.current.kind === "none") {
          for (const c of WORLD_COINS) {
            if (dNow.worldCoins.includes(c.id)) continue;
            if (nearPickup(next, c, 1.0)) {
              const mesh = world.coinMeshes.get(c.id);
              if (mesh) mesh.visible = false;
              sfxCoin();
              haptic("tap");
              commitDunia((d) => ({ ...d, worldCoins: d.worldCoins.includes(c.id) ? d.worldCoins : [...d.worldCoins, c.id] }), 1);
              break;
            }
          }
        }

        // Prompt interaksi
        let promptKey = "";
        let nextPrompt: typeof prompt = null;
        for (const st of STATIONS) {
          if (dist2D(next, st.x, st.z) < 3.4) {
            promptKey = `st:${st.subject}`;
            nextPrompt = { kind: "station", subject: st.subject };
            break;
          }
        }
        if (!nextPrompt) {
          for (const spot of KAMPUNG_SPOTS) {
            if (dist2D(next, spot.x, spot.z) < 3.2) {
              promptKey = `kampung:${spot.id}`;
              nextPrompt = { kind: "kampung", id: spot.id, title: spot.title, icon: spot.icon };
              break;
            }
          }
        }
        if (!nextPrompt) {
          for (const npc of NPCS) {
            if (dist2D(next, npc.x, npc.z) < 2.7) {
              promptKey = `npc:${npc.id}`;
              nextPrompt = { kind: "npc", npc };
              break;
            }
          }
        }
        if (promptKey !== promptRef.current) {
          promptRef.current = promptKey;
          setPrompt(nextPrompt);
        }
      }

      // Animasi avatar
      const pl2 = playerRef.current;
      const av = world.avatar;
      av.group.position.set(pl2.x, pl2.y, pl2.z);
      av.group.rotation.y = pl2.yaw;
      const speed = speedRef.current;
      const swing = pl2.grounded ? Math.sin(elapsed * (speed > 6 ? 13 : 10)) * Math.min(0.7, speed * 0.12) : 0;
      av.armL.rotation.x = pl2.grounded ? swing : -2.4;
      av.armR.rotation.x = pl2.grounded ? -swing : -2.4;
      av.legL.rotation.x = pl2.grounded ? -swing : 0.5;
      av.legR.rotation.x = pl2.grounded ? swing : -0.4;
      av.group.position.y += pl2.grounded && speed > 0.5 ? Math.abs(Math.sin(elapsed * 10)) * 0.05 : 0;

      // NPC berayun lembut
      for (const fig of world.npcFigures.values()) {
        fig.armL.rotation.x = Math.sin(elapsed * 1.6) * 0.12;
        fig.armR.rotation.x = -Math.sin(elapsed * 1.6) * 0.12;
      }

      // Platform bergerak + huruf/syiling berputar + awan/pulau
      OBBY.forEach((p, i) => {
        const mesh = world.platformMeshes[i];
        if (!mesh) return;
        const pos = platformPos(p, elapsed);
        mesh.position.x = pos.x;
        mesh.position.z = pos.z;
      });
      for (const [id, mesh] of world.letterMeshes) {
        if (!mesh.visible) continue;
        mesh.rotation.y += dt * 1.8;
        const base = LETTERS.find((l) => l.id === id);
        if (base) mesh.position.y = base.y + Math.sin(elapsed * 2 + base.x) * 0.12;
      }
      for (const mesh of world.coinMeshes.values()) {
        if (!mesh.visible) continue;
        mesh.rotation.z += dt * 3;
        const s = 1 + Math.sin(elapsed * 4 + mesh.position.x) * 0.12;
        mesh.scale.set(s, s, 1);
      }
      world.clouds.forEach((cloud, i) => {
        cloud.position.x += dt * (0.5 + i * 0.06);
        if (cloud.position.x > 55) cloud.position.x = -55;
      });
      world.islands.forEach((island, i) => {
        island.position.y += Math.sin(elapsed * 0.7 + i * 2) * dt * 0.25;
      });

      // Kamera orang ketiga
      const cam = camRef.current;
      const dist = 7.6;
      const cx = pl2.x + Math.sin(cam.yaw) * Math.cos(cam.pitch) * dist;
      const cz = pl2.z + Math.cos(cam.yaw) * Math.cos(cam.pitch) * dist;
      const cy = pl2.y + 1.6 + Math.sin(cam.pitch) * dist;
      world.camera.position.set(cx, Math.max(0.7, cy), cz);
      world.camera.lookAt(pl2.x, pl2.y + 1.5, pl2.z);

      world.renderer.render(world.scene, world.camera);
    };
    raf = requestAnimationFrame(loop);

    const onKeyDown = (e: KeyboardEvent) => {
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
      keysRef.current.add(e.code);
      if (e.code === "KeyE") {
        const p = promptRef.current;
        if (p.startsWith("st:")) startQuiz(p.slice(3) as UpkkSubjectId);
        else if (p.startsWith("kampung:")) setOverlay({ kind: "kampung", initial: p.slice(8) as KampungGameId });
        else if (p.startsWith("npc:")) {
          setNpcLine(0);
          setOverlay({ kind: "npc", npcId: p.slice(4) });
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => keysRef.current.delete(e.code);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      world.dispose();
      worldRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entered, lang]);

  // Kemas kini rupa avatar bila look berubah.
  useEffect(() => {
    if (worldRef.current) applyLook(worldRef.current.avatar, dunia.look);
  }, [dunia.look, entered]);

  const finishKampung = (id: KampungGameId, score: number, win: boolean) => {
    const current = progressRef.current.dunia.kampung;
    const reward = kampungReward(current, todayStr(), score);
    commitDunia((d) => ({
      ...d,
      kampung: {
        ...reward.next,
        plays: { ...d.kampung.plays, [id]: (d.kampung.plays[id] ?? 0) + 1 },
        wins: { ...d.kampung.wins, [id]: (d.kampung.wins[id] ?? 0) + (win ? 1 : 0) },
        best: { ...d.kampung.best, [id]: Math.max(d.kampung.best[id] ?? 0, score) },
      },
    }), reward.coins);
    showToast(reward.coins > 0 ? `Alhamdulillah! +${reward.coins} Dinar` : "Skor disimpan. Ganjaran kampung hari ini sudah cukup — rehat dan belajar pula.");
    if (win) { sfxComplete(); haptic("win"); }
  };

  const exitWorld = () => {
    const pl = playerRef.current;
    commitDunia((d) => ({ ...d, pos: { x: Math.round(pl.x * 10) / 10, z: Math.round(pl.z * 10) / 10 } }));
    onExit();
  };

  const enterWorld = () => {
    primeAudio();
    sfxTap();
    if (dailyLimitReached(progressRef.current.dunia)) {
      setLimitHit(true);
      return;
    }
    setLimitHit(false);
    gateOpenedForRef.current = -1;
    setEntered(true);
  };

  const tracedCount = LETTERS.filter((l) => (progress.tiru[l.id]?.stars ?? 0) >= 1).length;

  // ── Kad mula (sebelum masuk dunia) ──
  if (!entered) {
    return (
      <div className="fixed inset-0 z-40 overflow-y-auto bg-gradient-to-b from-sky-300 via-sky-200 to-emerald-100 p-3">
        <div className="mx-auto max-w-md">
          <div className="rounded-[28px] border-4 border-white bg-white/95 p-4 shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-black text-[var(--accent-dark)]">{t.duniaTitle}</h2>
              <button type="button" onClick={onExit} className="font-display min-h-[44px] rounded-full bg-[var(--sand)] px-4 py-2 font-bold">
                {t.duniaExit}
              </button>
            </div>
            <p className="mt-1 text-sm font-semibold text-[var(--dim)]">{t.duniaIntro}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-sm font-bold">
              <span className="rounded-full bg-amber-100 px-3 py-1.5">🪙 {t.duniaPrice(progress.coins)}</span>
              <span className="rounded-full bg-emerald-100 px-3 py-1.5">{t.duniaLettersHud(dunia.letters.length, 37)}</span>
              <span className="rounded-full bg-sky-100 px-3 py-1.5">⭐ {progress.solat.stars}</span>
            </div>

            <div className="mt-3 rounded-3xl bg-[var(--accent)] p-3 text-white">
              <p className="font-display text-base font-bold">🎯 {t.duniaGoalTitle}</p>
              <p className="text-sm">{t.duniaGoalDesc(DAILY_GOAL.letters, DAILY_GOAL.questions)}</p>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/30">
                <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: `${goal.pct}%` }} />
              </div>
              <p className="mt-1 text-xs font-semibold">
                {goal.done ? t.duniaGoalDone : `${goal.letters}/${DAILY_GOAL.letters} · ${goal.questions}/${DAILY_GOAL.questions} · ${goal.pct}%`}
              </p>
            </div>

            <div className="mt-3 rounded-3xl bg-emerald-50 p-3">
              <p className="font-display text-sm font-bold text-[var(--accent-dark)]">{t.duniaVerseTitle} · {t.duniaVerseFrom(verse.surahName)}</p>
              <p className="mt-1 text-center text-xl leading-relaxed" dir="rtl" lang="ar">{verse.arab}</p>
              <p className="mt-1 text-center text-sm italic">{verse.rumi}</p>
              <p className="mt-1 text-center text-sm">{verse.meaning}</p>
            </div>

            {quest && (
              <div className="mt-3 rounded-3xl bg-amber-50 p-3">
                <p className="font-display text-sm font-bold">{t.duniaQuestFrom(NPCS.find((n) => n.id === quest.npcId)?.name ?? "")}: {quest.title[lang]}</p>
                <p className="text-sm">{quest.desc[lang]}</p>
                <p className="mt-1 text-xs font-bold text-[var(--dim)]">
                  {questProgress(dunia, quest)}/{quest.target} · {t.duniaQuestReward(quest.reward)}
                </p>
              </div>
            )}

            {limitHit || dailyLimitReached(dunia) ? (
              <div className="mt-3 rounded-3xl bg-rose-50 p-3 text-center">
                <p className="font-display font-bold">{t.duniaLimitReached}</p>
                <button type="button" onClick={onGoLatih} className="font-display mt-2 min-h-[52px] w-full rounded-full bg-[var(--accent)] px-4 py-2 text-lg font-bold text-white shadow">
                  {t.duniaLimitGoLatih}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={enterWorld}
                className="font-display mt-3 min-h-[56px] w-full rounded-full bg-[var(--accent)] px-4 py-3 text-xl font-black text-white shadow-lg"
              >
                ▶ {t.duniaPlay}
              </button>
            )}
            <p className="mt-2 text-center text-xs text-[var(--dim)]">{t.duniaMoveHint} · {t.duniaCamHint}</p>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setOverlay({ kind: "album" })} className="font-display min-h-[52px] rounded-full bg-sky-500 px-3 py-2 font-bold text-white shadow">
                {t.duniaAlbum}
              </button>
              <button type="button" onClick={() => setOverlay({ kind: "shop" })} className="font-display min-h-[52px] rounded-full bg-amber-500 px-3 py-2 font-bold text-white shadow">
                {t.duniaShop}
              </button>
            </div>

            <button type="button" onClick={() => setOverlay({ kind: "kampung", initial: "hub" })}
              className="font-display mt-2 min-h-[56px] w-full rounded-full bg-emerald-600 px-4 py-3 text-lg font-black text-white shadow-lg">
              🏡 Kampung Jawi — congkak · dam · karom · pancing · wau · pasar
            </button>
            <details className="mt-3 rounded-3xl bg-[var(--sand)] p-3">
              <summary className="font-display min-h-[44px] cursor-pointer font-bold">{t.duniaParentSettings}</summary>
              <label className="mt-2 flex min-h-[44px] items-center justify-between gap-2 text-sm font-semibold">
                <span>{t.duniaLimitLabel}</span>
                <select
                  value={dunia.settings.dailyLimitMin}
                  onChange={(e) => commitDunia((d) => ({ ...d, settings: { ...d.settings, dailyLimitMin: Number(e.target.value) } }))}
                  className="min-h-[44px] rounded-xl border border-[var(--border)] bg-white px-2 py-1 font-semibold"
                >
                  <option value={0}>{t.duniaLimitNone}</option>
                  {[15, 30, 45, 60].map((n) => (
                    <option key={n} value={n}>{t.duniaLimitMin(n)}</option>
                  ))}
                </select>
              </label>
              <label className="flex min-h-[44px] items-center justify-between gap-2 text-sm font-semibold">
                <span>{t.duniaMusicLabel}</span>
                <input
                  type="checkbox"
                  checked={dunia.settings.music}
                  onChange={(e) => commitDunia((d) => ({ ...d, settings: { ...d.settings, music: e.target.checked } }))}
                  className="h-6 w-6 accent-[var(--accent)]"
                />
              </label>
              <label className="flex min-h-[44px] items-center justify-between gap-2 text-sm font-semibold">
                <span>{t.zikirSettingLabel}</span>
                <input
                  type="checkbox"
                  checked={zikirSettings.enabled}
                  onChange={(e) => updateZikirSettings({ ...zikirSettings, enabled: e.target.checked })}
                  className="h-6 w-6 accent-[var(--accent)]"
                />
              </label>
              <label className="flex min-h-[44px] items-center justify-between gap-2 text-sm font-semibold">
                <span>{t.solatReminderLabel}</span>
                <input
                  type="checkbox"
                  checked={progress.solat.reminders}
                  onChange={(e) => persist({ ...progress, solat: { ...progress.solat, reminders: e.target.checked } })}
                  className="h-6 w-6 accent-[var(--accent)]"
                />
              </label>
              <p className="mt-1 text-xs text-[var(--dim)]">{t.solatParentNote}</p>
            </details>
            <p className="mt-2 text-center text-xs font-semibold text-[var(--dim)]">{playerName} · {t.duniaAlbumTraced} {tracedCount}/37</p>
          </div>
        </div>
        {renderOverlays()}
        <PrayerAskCard progress={progress} persist={persist} lang={lang} blocked={overlay.kind !== "none"} />
        {showBismillah && <BismillahCard lang={lang} onDone={() => setShowBismillah(false)} />}
      </div>
    );
  }

  // ── Overlay (kuiz, gate, NPC, huruf, album, kedai, rehat) ──
  function renderOverlays() {
    if (overlay.kind === "kampung") {
      return (
        <KampungOverlay
          initial={overlay.initial}
          progress={dunia.kampung}
          onClose={() => setOverlay({ kind: "none" })}
          onFinish={finishKampung}
          onAdab={(step) => commitDunia((d) => ({ ...d, kampung: { ...d.kampung, adabDone: d.kampung.adabDone.includes(step) ? d.kampung.adabDone : [...d.kampung.adabDone, step] } }))}
        />
      );
    }
    if (overlay.kind === "quiz" || overlay.kind === "gate") {
      if (!quiz) return null;
      const isGate = overlay.kind === "gate";
      const q = quiz.questions[quiz.idx];
      const subject = overlay.kind === "quiz" ? overlay.subject : ("jawi" as UpkkSubjectId);
      return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 sm:items-center" role="dialog" aria-label={isGate ? t.duniaGateTitle : subjectLabel(subject, lang)}>
          <div className="pop-in max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[28px] border-4 border-white bg-[var(--surface)] p-4 shadow-2xl">
            {quiz.done ? (
              <div className="text-center">
                <p className="font-display text-2xl font-black">{t.duniaQuizResult(quiz.correct, quiz.questions.length, roundCoins(quiz.correct))}</p>
                
                <button type="button" onClick={closeQuiz} className="font-display mt-4 min-h-[52px] w-full rounded-full bg-[var(--accent)] px-4 py-2 text-lg font-bold text-white shadow">
                  {t.duniaQuizClose}
                </button>
              </div>
            ) : q ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-base font-bold">{isGate ? t.duniaGateTitle : subjectLabel(subject, lang)}</p>
                  {!isGate && (
                    <span className="rounded-full bg-[var(--sand)] px-3 py-1 text-sm font-bold">
                      {quiz.idx + 1}/{quiz.questions.length}
                    </span>
                  )}
                </div>
                {isGate && <p className="mt-1 text-sm font-semibold text-[var(--dim)]">{t.duniaGateDesc}</p>}
                <p className="mt-3 text-lg font-bold leading-relaxed">{q.prompt}</p>
                <div className="mt-3 grid gap-2">
                  {(q.options ?? []).map((opt, i) => {
                    const picked = quiz.picked === i;
                    const isAnswer = i === q.answer;
                    const revealed = quiz.picked !== null;
                    return (
                      <button
                        key={i}
                        type="button"
                        disabled={revealed}
                        onClick={() => answerQuiz(i)}
                        className={`font-display min-h-[52px] rounded-full border-4 px-4 py-2 text-left text-base font-bold shadow-sm ${
                          revealed && isAnswer
                            ? "border-emerald-500 bg-emerald-100 text-emerald-900"
                            : revealed && picked
                              ? "border-rose-400 bg-rose-100 text-rose-900"
                              : "border-[var(--border)] bg-white"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quiz.picked !== null && (
                  <div className="mt-3 rounded-2xl bg-[var(--sand)] p-3">
                    <p className="font-display font-bold">{quiz.picked === q.answer ? t.duniaQuizCorrect : isGate ? t.duniaGateWrong : t.duniaQuizWrong}</p>
                    <p className="mt-1 text-sm leading-relaxed">{q.explain}</p>
                    {isGate ? (
                      quiz.picked !== q.answer && (
                        <button
                          type="button"
                          onClick={() => unlockGate(quiz.gateCheckpoint as number)}
                          className="font-display mt-2 min-h-[52px] w-full rounded-full bg-[var(--accent)] px-4 py-2 font-bold text-white shadow"
                        >
                          {t.duniaGateShow}
                        </button>
                      )
                    ) : (
                      <button type="button" onClick={nextQuiz} className="font-display mt-2 min-h-[52px] w-full rounded-full bg-[var(--accent)] px-4 py-2 font-bold text-white shadow">
                        {quiz.idx + 1 >= quiz.questions.length ? t.duniaQuizClose : t.duniaQuizNext}
                      </button>
                    )}
                  </div>
                )}
                {!isGate && (
                  <button type="button" onClick={closeQuiz} className="mt-2 min-h-[44px] w-full rounded-full px-4 py-2 font-semibold text-[var(--dim)]">
                    {t.duniaQuizClose}
                  </button>
                )}
              </>
            ) : null}
          </div>
        </div>
      );
    }

    if (overlay.kind === "letter") {
      const idx = overlay.letterIdx;
      const huruf = HURUF[idx];
      const example = LETTER_EXAMPLES[idx];
      if (!huruf) return null;
      return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 sm:items-center" role="dialog" aria-label={t.duniaLetterCard(huruf.nama)}>
          <div className="pop-in w-full max-w-sm rounded-[28px] border-4 border-[var(--gold)] bg-[var(--surface)] p-4 text-center shadow-2xl">
            <p className="font-display text-lg font-bold">{t.duniaLetterCard(huruf.nama)}</p>
            <p className="my-2 text-7xl leading-none" dir="rtl" lang="ar">{huruf.jawi}</p>
            <p className="text-lg font-bold">{huruf.nama}</p>
            {example && (
              <p className="mt-1 text-base">
                {t.duniaLetterExample(example.word)} · <span dir="rtl" lang="ar" className="text-xl">{example.jawi}</span>
              </p>
            )}
            {overlay.coins > 0 && <p className="mt-1 font-bold text-[var(--accent-dark)]">+{t.duniaPrice(overlay.coins)}</p>}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => playLetterClip(idx)}
                className="font-display min-h-[52px] rounded-full bg-sky-500 px-3 py-2 font-bold text-white shadow"
              >
                🔊 {t.duniaLetterListen}
              </button>
              <button type="button" onClick={() => setOverlay({ kind: "none" })} className="font-display min-h-[52px] rounded-full bg-[var(--accent)] px-3 py-2 font-bold text-white shadow">
                {t.duniaQuizClose}
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (overlay.kind === "npc") {
      const npc = NPCS.find((n) => n.id === overlay.npcId);
      if (!npc) return null;
      const npcQuest = quest && quest.npcId === npc.id ? quest : null;
      const line = npc.lines[lang][npcLine % npc.lines[lang].length] ?? "";
      return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 sm:items-center" role="dialog" aria-label={npc.name}>
          <div className="pop-in w-full max-w-md rounded-[28px] border-4 border-white bg-[var(--surface)] p-4 shadow-2xl">
            <p className="font-display text-xl font-black">{npc.name}</p>
            <p className="mt-2 text-base leading-relaxed">{line}</p>
            {npcQuest && (
              <div className="mt-3 rounded-2xl bg-amber-50 p-3">
                <p className="font-display font-bold">{npcQuest.title[lang]}</p>
                <p className="text-sm">{npcQuest.desc[lang]}</p>
                <p className="mt-1 text-xs font-bold text-[var(--dim)]">
                  {questProgress(dunia, npcQuest)}/{npcQuest.target} · {t.duniaQuestReward(npcQuest.reward)}
                </p>
              </div>
            )}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setNpcLine((v) => v + 1)} className="font-display min-h-[52px] rounded-full bg-sky-500 px-3 py-2 font-bold text-white shadow">
                {t.duniaTalk}
              </button>
              <button type="button" onClick={() => setOverlay({ kind: "none" })} className="font-display min-h-[52px] rounded-full bg-[var(--accent)] px-3 py-2 font-bold text-white shadow">
                {t.duniaQuizClose}
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (overlay.kind === "album") {
      return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 sm:items-center" role="dialog" aria-label={t.duniaAlbum}>
          <div className="pop-in max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[28px] border-4 border-white bg-[var(--surface)] p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <p className="font-display text-xl font-black">{t.duniaAlbum}</p>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-bold">{t.duniaLettersHud(dunia.letters.length, 37)}</span>
            </div>
            <p className="mt-1 text-sm text-[var(--dim)]">{t.duniaLettersHud(dunia.letters.length, 37)}</p>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {HURUF.map((h, i) => {
                const got = dunia.letters.includes(`huruf-${i}`);
                return (
                  <button
                    key={h.nama}
                    type="button"
                    disabled={!got}
                    onClick={() => setOverlay({ kind: "letter", letterIdx: i, coins: 0 })}
                    className={`flex min-h-[64px] flex-col items-center justify-center rounded-2xl border-2 px-1 py-1 ${got ? "border-[var(--gold)] bg-amber-50" : "border-[var(--border)] bg-[var(--sand)] opacity-50"}`}
                  >
                    <span className="text-2xl leading-none" dir="rtl" lang="ar">{got ? h.jawi : "؟"}</span>
                    <span className="mt-0.5 text-[10px] font-bold">{got ? h.nama : "—"}</span>
                  </button>
                );
              })}
            </div>
            <button type="button" onClick={() => setOverlay({ kind: "none" })} className="font-display mt-3 min-h-[52px] w-full rounded-full bg-[var(--accent)] px-4 py-2 font-bold text-white shadow">
              {t.duniaQuizClose}
            </button>
          </div>
        </div>
      );
    }

    if (overlay.kind === "shop") {
      const slots: { slot: "kopiah" | "baju" | "aksesori"; label: string }[] = [
        { slot: "kopiah", label: t.duniaSlotKepala },
        { slot: "baju", label: t.duniaSlotBaju },
        { slot: "aksesori", label: t.duniaSlotAksesori },
      ];
      return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 sm:items-center" role="dialog" aria-label={t.duniaShop}>
          <div className="pop-in max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[28px] border-4 border-white bg-[var(--surface)] p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <p className="font-display text-xl font-black">{t.duniaShop}</p>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold">🪙 {t.duniaPrice(progress.coins)}</span>
            </div>
            {slots.map(({ slot, label }) => (
              <div key={slot} className="mt-3">
                <p className="font-display text-sm font-bold text-[var(--dim)]">{label}</p>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {DUNIA_SHOP.filter((i) => i.slot === slot).map((item) => {
                    const owned = itemOwned(dunia, item);
                    const wearing = dunia.look[slot] === item.id;
                    const afford = progress.coins >= item.price;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={!owned && !afford}
                        onClick={() => {
                          if (owned) {
                            commitDunia((d) => ({ ...d, look: { ...d.look, [slot]: item.id } }));
                            sfxPop();
                          } else {
                            const res = buyItem(progressRef.current.dunia, progressRef.current.coins, item.id);
                            if (res.ok) {
                              commitDunia(() => res.dunia, res.coins - progressRef.current.coins);
                              sfxCoin();
                              haptic("correct");
                              showToast(t.duniaBought(item.name[lang]));
                            }
                          }
                        }}
                        className={`flex min-h-[64px] items-center gap-2 rounded-2xl border-4 px-3 py-2 text-left ${wearing ? "border-[var(--accent)] bg-emerald-50" : "border-[var(--border)] bg-white"} ${!owned && !afford ? "opacity-50" : ""}`}
                      >
                        <span className="h-8 w-8 shrink-0 rounded-full border-2 border-white shadow" style={{ background: item.color }} aria-hidden />
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-bold">{item.name[lang]}</span>
                          <span className="block text-xs font-semibold text-[var(--dim)]">
                            {wearing ? t.duniaEquipped : owned ? t.duniaEquip : item.price === 0 ? t.duniaFree : `${t.duniaBuy} · ${t.duniaPrice(item.price)}`}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            <button type="button" onClick={() => setOverlay({ kind: "none" })} className="font-display mt-3 min-h-[52px] w-full rounded-full bg-[var(--accent)] px-4 py-2 font-bold text-white shadow">
              {t.duniaQuizClose}
            </button>
          </div>
        </div>
      );
    }

    if (overlay.kind === "break") {
      return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 sm:items-center" role="dialog" aria-label={t.duniaBreakTitle}>
          <div className="pop-in w-full max-w-sm rounded-[28px] border-4 border-white bg-[var(--surface)] p-4 text-center shadow-2xl">
            <p className="font-display text-2xl font-black">🥤 {t.duniaBreakTitle}</p>
            <p className="mt-2 text-base">{t.duniaBreakDesc}</p>
            <div className="mt-3 grid gap-2">
              <button type="button" onClick={exitWorld} className="font-display min-h-[52px] rounded-full bg-[var(--accent)] px-4 py-2 font-bold text-white shadow">
                {t.duniaBreakRest}
              </button>
              <button
                type="button"
                onClick={() => {
                  sessionStartRef.current = Date.now() - 15 * 60000;
                  setOverlay({ kind: "none" });
                }}
                className="font-display min-h-[52px] rounded-full bg-[var(--sand)] px-4 py-2 font-bold"
              >
                {t.duniaBreakMore}
              </button>
            </div>
          </div>
        </div>
      );
    }

    return null;
  }

  // ── Dalam dunia ──
  const ringR = 15;
  const ringC = 2 * Math.PI * ringR;
  return (
    <div className="fixed inset-0 z-40 bg-sky-300">
      {webglOk ? (
        <div
          ref={containerRef}
          className="absolute inset-0"
          onPointerDown={(e) => {
            dragRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
          }}
          onPointerMove={(e) => {
            const d = dragRef.current;
            if (!d || d.id !== e.pointerId) return;
            camRef.current.yaw -= (e.clientX - d.x) * 0.006;
            camRef.current.pitch = Math.max(0.05, Math.min(1.1, camRef.current.pitch + (e.clientY - d.y) * 0.004));
            d.x = e.clientX;
            d.y = e.clientY;
          }}
          onPointerUp={() => {
            dragRef.current = null;
          }}
          onPointerCancel={() => {
            dragRef.current = null;
          }}
        />
      ) : (
        <div className="absolute inset-0 overflow-y-auto bg-gradient-to-b from-sky-200 to-emerald-100 p-3">
          <div className="mx-auto max-w-md rounded-[28px] border-4 border-white bg-white/95 p-4 shadow-xl">
            <p className="font-display text-xl font-black">{t.duniaTitle}</p>
            <p className="mt-1 text-sm font-semibold text-[var(--dim)]">{t.duniaLoadError}</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {STATIONS.map((st) => (
                <button
                  key={st.subject}
                  type="button"
                  onClick={() => startQuiz(st.subject)}
                  className="font-display min-h-[64px] rounded-2xl px-2 py-2 text-sm font-bold text-white shadow"
                  style={{ background: UPKK_SUBJECTS.find((s) => s.id === st.subject)?.color ?? "#0e7a4f" }}
                >
                  {subjectLabel(st.subject, lang)}
                </button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setOverlay({ kind: "album" })} className="font-display min-h-[52px] rounded-full bg-sky-500 px-3 py-2 font-bold text-white shadow">{t.duniaAlbum}</button>
              <button type="button" onClick={() => setOverlay({ kind: "shop" })} className="font-display min-h-[52px] rounded-full bg-amber-500 px-3 py-2 font-bold text-white shadow">{t.duniaShop}</button>
            </div>
          </div>
        </div>
      )}

      {/* HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start gap-1.5 p-2">
        <span className="rounded-full border-2 border-white bg-amber-400 px-3 py-1.5 text-sm font-black text-amber-950 shadow">🪙 {t.duniaPrice(progress.coins)}</span>
        <span className="rounded-full border-2 border-white bg-emerald-500 px-3 py-1.5 text-sm font-black text-white shadow">{t.duniaLettersHud(dunia.letters.length, 37)}</span>
        <span className="flex items-center gap-1.5 rounded-full border-2 border-white bg-white/90 px-2 py-1 text-xs font-black shadow" aria-label={t.duniaGoalTitle}>
          <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden>
            <circle cx="18" cy="18" r={ringR} fill="none" stroke="#e7dfc8" strokeWidth="5" />
            <circle
              cx="18"
              cy="18"
              r={ringR}
              fill="none"
              stroke="#0e7a4f"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={ringC}
              strokeDashoffset={ringC - (ringC * goal.pct) / 100}
              transform="rotate(-90 18 18)"
            />
          </svg>
          {goal.pct}%
        </span>
        {quest && (
          <span className="rounded-full border-2 border-white bg-white/90 px-3 py-1.5 text-xs font-black shadow">
            🎯 {quest.title[lang]} · {questProgress(dunia, quest)}/{quest.target}
          </span>
        )}
        <span className="ml-auto flex gap-1.5">
          <button type="button" onClick={() => setOverlay({ kind: "album" })} className="font-display pointer-events-auto min-h-[44px] rounded-full border-2 border-white bg-sky-500 px-3 py-1.5 text-sm font-black text-white shadow">
            {t.duniaAlbum}
          </button>
          <button type="button" onClick={() => setOverlay({ kind: "shop" })} className="font-display pointer-events-auto min-h-[44px] rounded-full border-2 border-white bg-amber-500 px-3 py-1.5 text-sm font-black text-white shadow">
            {t.duniaShop}
          </button>
          <button type="button" onClick={() => setOverlay({ kind: "kampung", initial: "hub" })} className="font-display pointer-events-auto min-h-[44px] rounded-full border-2 border-white bg-emerald-600 px-3 py-1.5 text-sm font-black text-white shadow">
            🏡 Kampung
          </button>
          <button type="button" onClick={exitWorld} className="font-display pointer-events-auto min-h-[44px] rounded-full border-2 border-white bg-rose-500 px-3 py-1.5 text-sm font-black text-white shadow">
            {t.duniaExit}
          </button>
        </span>
      </div>

      {toast && (
        <div key={toast.key} className="pop-in pointer-events-none absolute inset-x-0 top-16 flex justify-center px-3">
          <p className="font-display rounded-full border-2 border-white bg-[var(--accent)] px-4 py-2 text-center text-sm font-black text-white shadow-lg">{toast.text}</p>
        </div>
      )}

      {prompt && overlay.kind === "none" && webglOk && (
        <div className="absolute inset-x-0 bottom-36 flex justify-center px-3">
          <button
            type="button"
            onClick={() => {
              if (prompt.kind === "station") startQuiz(prompt.subject);
              else if (prompt.kind === "kampung") setOverlay({ kind: "kampung", initial: prompt.id });
              else {
                setNpcLine(0);
                setOverlay({ kind: "npc", npcId: prompt.npc.id });
              }
            }}
            className="font-display pop-in min-h-[56px] rounded-full border-4 border-white bg-[var(--gold)] px-5 py-2 text-base font-black text-[#4a3200] shadow-xl"
          >
            {prompt.kind === "station" ? t.duniaInteractStation(subjectLabel(prompt.subject, lang)) : prompt.kind === "kampung" ? `${prompt.icon} Main ${prompt.title}` : t.duniaInteractNpc(prompt.npc.name)}
          </button>
        </div>
      )}

      {webglOk && overlay.kind === "none" && (
        <>
          <Joystick
            onMove={(x, y, active) => {
              joyRef.current = { x, y, active };
            }}
          />
          <div className="absolute bottom-5 right-4 flex flex-col items-end gap-2">
            <button
              type="button"
              aria-label={t.duniaJump}
              onPointerDown={(e) => {
                e.preventDefault();
                jumpRef.current = true;
              }}
              className="font-display flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-emerald-500 text-base font-black text-white shadow-xl active:scale-95"
            >
              {t.duniaJump}
            </button>
          </div>
        </>
      )}

      {renderOverlays()}
      <PrayerAskCard progress={progress} persist={persist} lang={lang} blocked={overlay.kind !== "none"} />
      <ZikirChip phrase={zikirChip} lang={lang} />
      {showBismillah && <BismillahCard lang={lang} onDone={() => setShowBismillah(false)} />}
    </div>
  );
}

// ── Joystick maya ───────────────────────────────────────────────────────────
function Joystick({ onMove }: { onMove: (x: number, y: number, active: boolean) => void }) {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const pointerIdRef = useRef<number | null>(null);

  const update = (clientX: number, clientY: number) => {
    const base = baseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const max = rect.width / 2 - 8;
    const len = Math.hypot(dx, dy);
    if (len > max) {
      dx = (dx / len) * max;
      dy = (dy / len) * max;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / max, dy / max, true);
  };

  const end = () => {
    pointerIdRef.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0, false);
  };

  return (
    <div
      ref={baseRef}
      role="application"
      aria-label="Joystick"
      className="absolute bottom-5 left-4 h-32 w-32 touch-none rounded-full border-4 border-white/80 bg-black/20 shadow-xl"
      onPointerDown={(e) => {
        pointerIdRef.current = e.pointerId;
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        update(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (pointerIdRef.current === e.pointerId) update(e.clientX, e.clientY);
      }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div
        className="absolute left-1/2 top-1/2 h-14 w-14 rounded-full border-4 border-white bg-white/85 shadow"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  );
}
