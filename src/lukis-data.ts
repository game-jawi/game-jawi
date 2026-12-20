// Lukis Bebas mini ibis Paint (Game Jawi v1.3.0) — logik tulen:
// jenis berus, lapisan, sejarah undur/buat-semula, baldi isi,
// simetri cermin dan penggabungan lapisan. Semua boleh diuji tanpa
// canvas sebenar.

export type BrushTool = "pen" | "marker" | "water" | "crayon" | "airbrush" | "eraser" | "bucket" | "eyedropper" | "pan";

export const BRUSH_TOOLS: BrushTool[] = ["pen", "marker", "water", "crayon", "airbrush"];

// Kelegapan asas setiap berus (darab dengan peluncur kelegapan).
export function brushAlpha(tool: BrushTool, opacity: number): number {
  const base = tool === "marker" ? 0.55 : tool === "water" ? 0.2 : tool === "crayon" ? 0.6 : tool === "airbrush" ? 0.35 : 1;
  return Math.min(1, Math.max(0.02, base * (opacity / 100)));
}

// Lebaran berkesan berus (penanda dan warna air lebih lebar).
export function brushWidth(tool: BrushTool, size: number): number {
  return tool === "marker" ? size * 1.5 : tool === "water" ? size * 2.2 : tool === "airbrush" ? size * 2.6 : size;
}

// Penstabil: titik dilicinkan menghampiri titik mentah.
export function smoothPoint(
  prev: { x: number; y: number },
  raw: { x: number; y: number },
  stabilizer: boolean,
): { x: number; y: number } {
  if (!stabilizer) return raw;
  const k = 0.35;
  return { x: prev.x + (raw.x - prev.x) * k, y: prev.y + (raw.y - prev.y) * k };
}

// Simetri cermin kiri-kanan.
export function mirrorX(x: number, width: number): number {
  return width - x;
}

// ── Lapisan ─────────────────────────────────────────────────────────────────
export type LayerId = "latar" | "lukisan" | "cap";

export interface LayerState {
  id: LayerId;
  visible: boolean;
}

export const DEFAULT_LAYERS: LayerState[] = [
  { id: "latar", visible: true },
  { id: "lukisan", visible: true },
  { id: "cap", visible: true },
];

// Susunan lapisan bawah -> atas. Naik/turun menukar kedudukan jiran.
export function moveLayer(layers: LayerState[], id: LayerId, dir: "up" | "down"): LayerState[] {
  const idx = layers.findIndex((l) => l.id === id);
  if (idx < 0) return layers;
  const swap = dir === "up" ? idx + 1 : idx - 1;
  if (swap < 0 || swap >= layers.length) return layers;
  const next = [...layers];
  [next[idx], next[swap]] = [next[swap]!, next[idx]!];
  return next;
}

export function toggleLayer(layers: LayerState[], id: LayerId): LayerState[] {
  return layers.map((l) => (l.id === id ? { ...l, visible: !l.visible } : l));
}

// Pelan gabungan untuk simpan/cetak: lapisan kelihatan dari bawah ke atas.
export function mergePlan(layers: LayerState[]): LayerId[] {
  return layers.filter((l) => l.visible).map((l) => l.id);
}

// ── Sejarah undur / buat semula (20 langkah) ────────────────────────────────
export interface DrawHistory<T> {
  past: T[];
  present: T;
  future: T[];
}

export const HISTORY_LIMIT = 20;

export function pushHistory<T>(h: DrawHistory<T>, next: T): DrawHistory<T> {
  return { past: [...h.past, h.present].slice(-HISTORY_LIMIT), present: next, future: [] };
}

export function undoHistory<T>(h: DrawHistory<T>): DrawHistory<T> {
  const prev = h.past[h.past.length - 1];
  if (prev === undefined) return h;
  return { past: h.past.slice(0, -1), present: prev, future: [h.present, ...h.future].slice(0, HISTORY_LIMIT) };
}

export function redoHistory<T>(h: DrawHistory<T>): DrawHistory<T> {
  const next = h.future[0];
  if (next === undefined) return h;
  return { past: [...h.past, h.present].slice(-HISTORY_LIMIT), present: next, future: h.future.slice(1) };
}

// ── Baldi isi (flood fill) ──────────────────────────────────────────────────
export function hexToRgba(hex: string, alpha = 255): [number, number, number, number] {
  const m = hex.replace("#", "");
  const n = parseInt(m.length === 3 ? m.split("").map((c) => c + c).join("") : m, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, alpha];
}

export function rgbaToHex(r: number, g: number, b: number): string {
  const to = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`;
}

// Isi kawasan bersambung pada (x,y) dengan warna baharu. Mengembalikan
// bilangan piksel yang diisi. Toleransi membandingkan warna sasaran.
export function floodFillPixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  startX: number,
  startY: number,
  fill: [number, number, number, number],
  tolerance = 32,
): number {
  const sx = Math.floor(startX);
  const sy = Math.floor(startY);
  if (sx < 0 || sy < 0 || sx >= width || sy >= height) return 0;
  const startIdx = (sy * width + sx) * 4;
  const target: [number, number, number, number] = [
    data[startIdx]!, data[startIdx + 1]!, data[startIdx + 2]!, data[startIdx + 3]!,
  ];
  const matches = (idx: number) =>
    Math.abs(data[idx]! - target[0]) <= tolerance &&
    Math.abs(data[idx + 1]! - target[1]) <= tolerance &&
    Math.abs(data[idx + 2]! - target[2]) <= tolerance &&
    Math.abs(data[idx + 3]! - target[3]) <= tolerance;
  if (
    Math.abs(fill[0] - target[0]) <= tolerance &&
    Math.abs(fill[1] - target[1]) <= tolerance &&
    Math.abs(fill[2] - target[2]) <= tolerance &&
    Math.abs(fill[3] - target[3]) <= tolerance
  ) {
    return 0;
  }
  let filled = 0;
  const stack: [number, number][] = [[sx, sy]];
  const visited = new Uint8Array(width * height);
  while (stack.length) {
    const [x, y] = stack.pop()!;
    if (x < 0 || y < 0 || x >= width || y >= height) continue;
    const p = y * width + x;
    if (visited[p]) continue;
    visited[p] = 1;
    const idx = p * 4;
    if (!matches(idx)) continue;
    data[idx] = fill[0];
    data[idx + 1] = fill[1];
    data[idx + 2] = fill[2];
    data[idx + 3] = fill[3];
    filled += 1;
    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  return filled;
}

// Titik semburan berus udara (taburan rawak dalam jejari).
export function sprayPoints(
  x: number,
  y: number,
  radius: number,
  count: number,
  rand: () => number = Math.random,
): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < count; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = Math.sqrt(rand()) * radius;
    pts.push({ x: x + Math.cos(angle) * dist, y: y + Math.sin(angle) * dist });
  }
  return pts;
}

// Titik tekstur krayon: tompok kecil tersebar di sepanjang segmen.
export function crayonPoints(
  from: { x: number; y: number },
  to: { x: number; y: number },
  radius: number,
  rand: () => number = Math.random,
): { x: number; y: number; r: number }[] {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const steps = Math.max(1, Math.floor(dist / 3));
  const pts: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = steps === 0 ? 0 : i / steps;
    const cx = from.x + (to.x - from.x) * t;
    const cy = from.y + (to.y - from.y) * t;
    const speckles = 4;
    for (let s = 0; s < speckles; s++) {
      pts.push({
        x: cx + (rand() - 0.5) * radius * 1.6,
        y: cy + (rand() - 0.5) * radius * 1.6,
        r: 1 + rand() * radius * 0.35,
      });
    }
  }
  return pts;
}
