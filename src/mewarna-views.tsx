// Mewarna & Lukis Islamik (Game Jawi v1.3.0) — mewarna sentuh-isi
// (12 halaman SVG asal, palet 30 warna bernama, Warna Ajaib) dan
// Lukis Bebas mini ibis Paint (berus pen/penanda/warna air/krayon/
// sembur, 3 lapisan, baldi isi, penitis, cermin simetri, zum+gerak,
// undur/buat semula 20 langkah). Santai: tiada markah, tiada tekanan,
// tiada warna yang salah.

import { useEffect, useRef, useState } from "react";
import { SENI_MAX_ARTWORKS, type Artwork, type Progress } from "./api";
import { STR, type Lang } from "./i18n";
import { todayISO, tri } from "./cuti-data";
import { isSoundMuted } from "./sound";
import {
  COLOUR_PAGES,
  FILL_PATTERNS,
  PAGE_H,
  PAGE_W,
  PALETTE_NAMED,
  STAMPS,
  colourNameFor,
  colourPageById,
  fillValue,
  fillWithHistory,
  filledCount,
  isPageComplete,
  magicFillFor,
  pageTitle,
  patternDefsNeeded,
  patternId,
  resetFill,
  serializePageSvg,
  stampPoints,
  svgFillFor,
  undoFill,
  type FillHistory,
  type FillPattern,
  type NamedColour,
  type StampKind,
} from "./mewarna-data";
import {
  BRUSH_TOOLS,
  DEFAULT_LAYERS,
  brushAlpha,
  brushWidth,
  crayonPoints,
  floodFillPixels,
  hexToRgba,
  mergePlan,
  mirrorX,
  moveLayer,
  pushHistory,
  redoHistory,
  rgbaToHex,
  smoothPoint,
  sprayPoints,
  toggleLayer,
  undoHistory,
  type BrushTool,
  type DrawHistory,
  type LayerId,
  type LayerState,
} from "./lukis-data";

type Persist = (p: Progress) => void;

export function pageSvgDataUrl(pageId: string, fills: Record<string, string>): string {
  const page = colourPageById(pageId);
  if (!page) return "";
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serializePageSvg(page, fills, 1000))}`;
}

async function svgToPngDataUrl(svg: string, width = 1000): Promise<string> {
  const fallback = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  try {
    const img = new Image();
    await Promise.race([
      new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("img"));
        img.src = fallback;
      }),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 2000)),
    ]);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = Math.round((width * PAGE_H) / PAGE_W);
    const ctx = canvas.getContext("2d");
    if (!ctx) return fallback;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png");
  } catch {
    return fallback;
  }
}

function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

// Sebut nama warna / pujian (jika bunyi tidak disenyapkan).
function speak(text: string, lang: Lang) {
  try {
    if (isSoundMuted()) return;
    const synth = window.speechSynthesis;
    if (!synth || typeof SpeechSynthesisUtterance === "undefined") return;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === "en" ? "en-US" : "ms-MY";
    utter.rate = 0.95;
    synth.speak(utter);
  } catch {
    // Suara tidak tersedia — nama warna tetap ditunjuk pada skrin.
  }
}

function PatternDefs({ fills }: { fills: Record<string, string> }) {
  return (
    <defs>
      {patternDefsNeeded(fills).map((p) => {
        const id = patternId(p.pattern, p.colour);
        if (p.pattern === "dots")
          return (
            <pattern key={id} id={id} width="16" height="16" patternUnits="userSpaceOnUse">
              <rect width="16" height="16" fill="#ffffff" />
              <circle cx="4" cy="4" r="3" fill={p.colour} />
              <circle cx="12" cy="12" r="3" fill={p.colour} />
            </pattern>
          );
        if (p.pattern === "stars")
          return (
            <pattern key={id} id={id} width="22" height="22" patternUnits="userSpaceOnUse">
              <rect width="22" height="22" fill="#ffffff" />
              <path d="M11 3 L13.2 8.6 L19 9 L14.6 12.4 L16 18 L11 15 L6 18 L7.4 12.4 L3 9 L8.8 8.6 Z" fill={p.colour} />
            </pattern>
          );
        if (p.pattern === "sparkle")
          return (
            <pattern key={id} id={id} width="24" height="24" patternUnits="userSpaceOnUse">
              <rect width="24" height="24" fill={p.colour} />
              <path d="M6 2 L7.2 5.8 L11 7 L7.2 8.2 L6 12 L4.8 8.2 L1 7 L4.8 5.8 Z" fill="#ffffff" opacity="0.9" />
              <path d="M18 13 L18.9 15.9 L22 16.8 L18.9 17.7 L18 20.6 L17.1 17.7 L14 16.8 L17.1 15.9 Z" fill="#fff8d6" opacity="0.95" />
              <circle cx="17" cy="5" r="1.6" fill="#ffffff" opacity="0.85" />
              <circle cx="5" cy="19" r="1.3" fill="#ffffff" opacity="0.8" />
            </pattern>
          );
        return (
          <pattern key={id} id={id} width="20" height="20" patternUnits="userSpaceOnUse">
            <rect width="20" height="20" fill="#ffffff" />
            <path d="M10 1 L19 10 L10 19 L1 10 Z" fill="none" stroke={p.colour} strokeWidth="2.4" />
          </pattern>
        );
      })}
    </defs>
  );
}

function ColourSvg({
  pageId,
  fills,
  onRegion,
  interactive,
}: {
  pageId: string;
  fills: Record<string, string>;
  onRegion?: (regionId: string) => void;
  interactive?: boolean;
}) {
  const page = colourPageById(pageId);
  if (!page) return null;
  return (
    <svg viewBox={`0 0 ${PAGE_W} ${PAGE_H}`} className="h-auto w-full select-none" role="img" aria-label={pageTitle(page, "ms")}>
      <PatternDefs fills={fills} />
      <rect width={PAGE_W} height={PAGE_H} fill="#ffffff" />
      {page.regions.map((r) =>
        r.text ? (
          <text
            key={r.id}
            x={r.text.x}
            y={r.text.y}
            fontSize={r.text.size}
            textAnchor="middle"
            fill={svgFillFor(fills[r.id])}
            stroke="#14342a"
            strokeWidth="1.2"
            style={{ fontFamily: "'Scheherazade New','Noto Naskh Arabic',serif", cursor: interactive ? "pointer" : "default" }}
            onClick={() => onRegion?.(r.id)}
          >
            {r.text.content}
          </text>
        ) : (
          <path
            key={r.id}
            d={r.d}
            fill={svgFillFor(fills[r.id])}
            stroke="#14342a"
            strokeWidth="2.4"
            strokeLinejoin="round"
            fillRule="evenodd"
            style={{ cursor: interactive ? "pointer" : "default" }}
            onClick={() => onRegion?.(r.id)}
          />
        ),
      )}
    </svg>
  );
}

// Palet besar: butang 48px, nama warna ditunjuk + disebut semasa dipilih.
function PalettePicker({
  colour,
  lang,
  onPick,
}: {
  colour: string;
  lang: Lang;
  onPick: (c: NamedColour) => void;
}) {
  const t = STR[lang];
  return (
    <div>
      <div className="gj-palette flex flex-wrap gap-2" aria-label={t.seniPickColour}>
        {PALETTE_NAMED.map((c) => (
          <button
            key={c.hex + (c.pattern ?? "")}
            aria-label={tri(c.name, lang)}
            aria-pressed={colour === c.hex}
            onClick={() => onPick(c)}
            className={`relative h-12 w-12 rounded-full border-2 ${colour === c.hex ? "scale-110 border-emerald-950" : "border-white shadow"}`}
            style={{ background: c.hex }}
          >
            {c.pattern === "sparkle" && (
              <span className="absolute inset-0 flex items-center justify-center text-lg text-white" aria-hidden="true">✦</span>
            )}
          </button>
        ))}
      </div>
      <p className="mt-2 text-base font-bold text-emerald-950" role="status">
        {t.seniColourPicked(colourNameFor(colour, lang))}
      </p>
    </div>
  );
}

const CANVAS_W = 900;
const CANVAS_H = 675;

type BgKind = "blank" | "lines" | "dots";
type Tool = BrushTool | "stamp";

function drawBackground(canvas: HTMLCanvasElement | null, bg: BgKind) {
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  if (bg === "lines") {
    ctx.strokeStyle = "#bcd8cc";
    ctx.lineWidth = 2;
    for (let y = 84; y < CANVAS_H; y += 56) {
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(CANVAS_W - 24, y);
      ctx.stroke();
    }
    ctx.strokeStyle = "#f3b8c6";
    ctx.beginPath();
    ctx.moveTo(56, 0);
    ctx.lineTo(56, CANVAS_H);
    ctx.stroke();
  } else if (bg === "dots") {
    ctx.fillStyle = "#bcd8cc";
    for (let x = 36; x < CANVAS_W; x += 36) {
      for (let y = 36; y < CANVAS_H; y += 36) {
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function drawStamp(ctx: CanvasRenderingContext2D, kind: StampKind, x: number, y: number, size: number, colour: string) {
  ctx.save();
  ctx.fillStyle = colour;
  ctx.strokeStyle = colour;
  if (kind === "moon") {
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x + size * 0.45, y - size * 0.25, size * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
  } else if (kind === "dome") {
    ctx.beginPath();
    ctx.moveTo(x - size, y + size * 0.7);
    ctx.bezierCurveTo(x - size * 0.55, y - size * 0.5, x - size * 0.2, y - size * 0.9, x, y - size * 1.05);
    ctx.bezierCurveTo(x + size * 0.2, y - size * 0.9, x + size * 0.55, y - size * 0.5, x + size, y + size * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x - size * 1.05, y + size * 0.7, size * 2.1, size * 0.18);
  } else {
    const pts = stampPoints(kind);
    if (pts.length) {
      ctx.beginPath();
      pts.forEach(([px, py], i) => {
        const cx = x + px * size;
        const cy = y + py * size;
        if (i === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      });
      ctx.closePath();
      ctx.fill();
      if (kind === "flower") {
        ctx.fillStyle = "#ffd60a";
        ctx.beginPath();
        ctx.arc(x, y, size * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

type LayerSnapshots = Record<LayerId, string>;

export function SeniView({
  progress,
  persist,
  lang,
  initialTab,
  initialPage,
}: {
  progress: Progress;
  persist: Persist;
  lang: Lang;
  initialTab?: "mewarna" | "lukis" | "galeri";
  initialPage?: string;
}) {
  const t = STR[lang];
  const [tab, setTab] = useState<"mewarna" | "lukis" | "galeri">(initialTab ?? "mewarna");
  const [pageId, setPageId] = useState<string | null>(null);
  const [history, setHistory] = useState<FillHistory>({ past: [], present: {} });
  const [colour, setColour] = useState("#0e7a4f");
  const [pattern, setPattern] = useState<FillPattern>("none");
  const [resetArmed, setResetArmed] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [printArt, setPrintArt] = useState<Artwork | null>(null);
  const [deleteArmed, setDeleteArmed] = useState<string | null>(null);
  const praisedRef = useRef<string>("");

  // Lukis Bebas (mini ibis Paint)
  const layerRefs = useRef<Record<LayerId, HTMLCanvasElement | null>>({ latar: null, lukisan: null, cap: null });
  const wrapRef = useRef<HTMLDivElement>(null);
  const drawing = useRef(false);
  const panning = useRef<{ startX: number; startY: number; tx: number; ty: number } | null>(null);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const smoothPos = useRef<{ x: number; y: number } | null>(null);
  const strokeChanged = useRef(false);
  const [layers, setLayers] = useState<LayerState[]>(DEFAULT_LAYERS);
  const [activeLayer, setActiveLayer] = useState<LayerId>("lukisan");
  const [tool, setTool] = useState<Tool>("pen");
  const [stampKind, setStampKind] = useState<StampKind>("star");
  const [brush, setBrush] = useState(14);
  const [opacity, setOpacity] = useState(100);
  const [stabilizer, setStabilizer] = useState(true);
  const [symmetry, setSymmetry] = useState(false);
  const [bg, setBg] = useState<BgKind>("blank");
  const [view, setView] = useState({ scale: 1, tx: 0, ty: 0 });
  const [clearArmed, setClearArmed] = useState(false);
  const [drawHistory, setDrawHistory] = useState<DrawHistory<LayerSnapshots>>({
    past: [],
    present: { latar: "", lukisan: "", cap: "" },
    future: [],
  });

  useEffect(() => {
    if (tab === "lukis") drawBackground(layerRefs.current.latar, bg);
  }, [tab, bg]);

  useEffect(() => {
    if (printArt) {
      const timer = setTimeout(() => window.print(), 150);
      return () => clearTimeout(timer);
    }
  }, [printArt]);

  const artworks = progress.seni.artworks;
  const galleryFull = artworks.length >= SENI_MAX_ARTWORKS;
  const currentPage = pageId ? colourPageById(pageId) : undefined;
  const pageComplete = currentPage ? isPageComplete(currentPage.id, history.present) : false;

  useEffect(() => {
    if (pageComplete && currentPage && praisedRef.current !== currentPage.id) {
      praisedRef.current = currentPage.id;
      speak(lang === "en" ? "Beautiful!" : "Cantiknya!", lang);
    }
    if (!pageComplete) praisedRef.current = "";
  }, [pageComplete, currentPage, lang]);

  const saveArtwork = (art: Omit<Artwork, "id" | "date">) => {
    if (galleryFull) {
      setSavedMsg(t.seniGalleryFull);
      return;
    }
    const artwork: Artwork = { ...art, id: `art-${Date.now()}`, date: todayISO() };
    // Karya siap disimpan: draf berkaitan keluar daripada "belum siap".
    const colourDrafts = { ...progress.seni.colourDrafts };
    if (art.kind === "mewarna" && art.pageId) delete colourDrafts[art.pageId];
    persist({
      ...progress,
      seni: {
        artworks: [artwork, ...artworks].slice(0, SENI_MAX_ARTWORKS),
        colourDrafts,
        drawDraft: art.kind === "lukis" ? null : progress.seni.drawDraft,
      },
    });
    setSavedMsg(t.seniSaved);
  };

  const pickColour = (c: NamedColour) => {
    setColour(c.hex);
    if (c.pattern) setPattern(c.pattern);
    else if (pattern === "sparkle") setPattern("none");
    speak(tri(c.name, lang), lang);
  };

  const persistColourDraft = (id: string, fills: Record<string, string>) => {
    persist({
      ...progress,
      seni: { ...progress.seni, colourDrafts: { ...progress.seni.colourDrafts, [id]: { fills, date: todayISO() } } },
    });
  };

  const openPage = (id: string, fills?: Record<string, string>) => {
    const start = fills ?? progress.seni.colourDrafts[id]?.fills ?? {};
    setPageId(id);
    setHistory({ past: [], present: start });
    setResetArmed(false);
    setSavedMsg("");
    praisedRef.current = "";
  };

  useEffect(() => {
    if (initialPage) openPage(initialPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPage]);

  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (pageId && Object.keys(history.present).length > 0) persistColourDraft(pageId, history.present);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history.present, pageId]);

  const applyMagic = () => {
    if (!currentPage) return;
    const magic = magicFillFor(currentPage.id);
    setHistory((h) => ({ past: [...h.past, h.present].slice(-30), present: magic }));
    setSavedMsg("");
  };

  const exportMewarna = async (): Promise<string> => {
    if (!currentPage) return "";
    return svgToPngDataUrl(serializePageSvg(currentPage, history.present, 1000));
  };

  // ── Lukis: pembantu lapisan & sejarah ──
  const snapshotLayers = (): LayerSnapshots => {
    const snap = (id: LayerId) => {
      try {
        return layerRefs.current[id]?.toDataURL() ?? "";
      } catch {
        return "";
      }
    };
    return { latar: snap("latar"), lukisan: snap("lukisan"), cap: snap("cap") };
  };

  const restoreLayers = (snap: LayerSnapshots) => {
    (Object.keys(snap) as LayerId[]).forEach((id) => {
      const canvas = layerRefs.current[id];
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      if (!snap[id]) return;
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0);
      img.src = snap[id];
    });
  };

  const commitStroke = () => {
    if (!strokeChanged.current) return;
    strokeChanged.current = false;
    const snap = snapshotLayers();
    setDrawHistory((h) => pushHistory(h, snap));
    persist({
      ...progress,
      seni: { ...progress.seni, drawDraft: { layers: snap, strokes: (progress.seni.drawDraft?.strokes ?? 0) + 1, date: todayISO() } },
    });
  };

  const drawRestoredRef = useRef(false);
  useEffect(() => {
    if (tab === "lukis" && !drawRestoredRef.current && progress.seni.drawDraft) {
      drawRestoredRef.current = true;
      const snap = progress.seni.drawDraft.layers as LayerSnapshots;
      restoreLayers(snap);
      setDrawHistory({ past: [], present: snap, future: [] });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const safeDataUrl = (canvas: HTMLCanvasElement, type = "image/png", quality?: number): string => {
    try {
      return canvas.toDataURL(type, quality);
    } catch {
      return "";
    }
  };

  const compositeCanvas = (): HTMLCanvasElement => {
    const out = document.createElement("canvas");
    out.width = CANVAS_W;
    out.height = CANVAS_H;
    const ctx = out.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      for (const id of mergePlan(layers)) {
        const c = layerRefs.current[id];
        if (c) ctx.drawImage(c, 0, 0);
      }
    }
    return out;
  };

  const canvasPos = (e: React.PointerEvent) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const activeCtx = () => layerRefs.current[activeLayer]?.getContext("2d") ?? null;

  const drawSegment = (ctx: CanvasRenderingContext2D, from: { x: number; y: number }, to: { x: number; y: number }) => {
    const toolNow = tool as BrushTool;
    ctx.save();
    ctx.globalAlpha = brushAlpha(toolNow, opacity);
    ctx.strokeStyle = colour;
    ctx.fillStyle = colour;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = 1;
      ctx.lineWidth = brushWidth("pen", brush);
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    } else if (tool === "crayon") {
      for (const p of crayonPoints(from, to, brush / 2)) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (tool === "airbrush") {
      for (const p of sprayPoints(to.x, to.y, brushWidth("airbrush", brush) / 2, 14)) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (tool === "water") {
      const w = brushWidth("water", brush);
      const grad = ctx.createRadialGradient(to.x, to.y, 0, to.x, to.y, w / 2);
      grad.addColorStop(0, colour);
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(to.x, to.y, w / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = w * 0.55;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    } else {
      ctx.lineWidth = brushWidth(toolNow, brush);
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawWithSymmetry = (fn: (ctx: CanvasRenderingContext2D, mirror: boolean) => void) => {
    const ctx = activeCtx();
    if (!ctx) return;
    fn(ctx, false);
    if (symmetry) fn(ctx, true);
    strokeChanged.current = true;
  };

  const bucketFill = (pos: { x: number; y: number }) => {
    const canvas = layerRefs.current[activeLayer];
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    try {
      const image = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
      const fill = hexToRgba(colour, Math.round(255 * (opacity / 100)));
      floodFillPixels(image.data, CANVAS_W, CANVAS_H, pos.x, pos.y, fill);
      if (symmetry) floodFillPixels(image.data, CANVAS_W, CANVAS_H, mirrorX(pos.x, CANVAS_W), pos.y, fill);
      ctx.putImageData(image, 0, 0);
      strokeChanged.current = true;
      commitStroke();
    } catch {
      // Canvas tidak tersedia — abaikan dengan senyap.
    }
  };

  const pickColourAt = (pos: { x: number; y: number }) => {
    try {
      const merged = compositeCanvas();
      const ctx = merged.getContext("2d");
      if (!ctx) return;
      const px = ctx.getImageData(Math.floor(pos.x), Math.floor(pos.y), 1, 1).data;
      const hex = rgbaToHex(px[0]!, px[1]!, px[2]!);
      setColour(hex);
      speak(colourNameFor(hex, lang), lang);
    } catch {
      // Abaikan.
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    const pos = canvasPos(e);
    if (tool === "pan") {
      panning.current = { startX: e.clientX, startY: e.clientY, tx: view.tx, ty: view.ty };
      return;
    }
    if (tool === "eyedropper") {
      pickColourAt(pos);
      return;
    }
    if (tool === "bucket") {
      bucketFill(pos);
      return;
    }
    if (tool === "stamp") {
      drawWithSymmetry((ctx, mirror) => {
        drawStamp(ctx, stampKind, mirror ? mirrorX(pos.x, CANVAS_W) : pos.x, pos.y, brush * 2.2, colour);
      });
      commitStroke();
      return;
    }
    drawing.current = true;
    lastPos.current = pos;
    smoothPos.current = pos;
    drawWithSymmetry((ctx, mirror) => {
      const p = mirror ? { x: mirrorX(pos.x, CANVAS_W), y: pos.y } : pos;
      drawSegment(ctx, p, { x: p.x + 0.1, y: p.y + 0.1 });
    });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (panning.current) {
      setView((v) => ({
        ...v,
        tx: panning.current!.tx + (e.clientX - panning.current!.startX),
        ty: panning.current!.ty + (e.clientY - panning.current!.startY),
      }));
      return;
    }
    if (!drawing.current || !smoothPos.current) return;
    const raw = canvasPos(e);
    const next = smoothPoint(smoothPos.current, raw, stabilizer);
    const from = smoothPos.current;
    drawWithSymmetry((ctx, mirror) => {
      const f = mirror ? { x: mirrorX(from.x, CANVAS_W), y: from.y } : from;
      const tt = mirror ? { x: mirrorX(next.x, CANVAS_W), y: next.y } : next;
      drawSegment(ctx, f, tt);
    });
    smoothPos.current = next;
    lastPos.current = raw;
  };

  const endStroke = () => {
    if (drawing.current) {
      drawing.current = false;
      commitStroke();
    }
    panning.current = null;
    lastPos.current = null;
    smoothPos.current = null;
  };

  const stampLabel = (s: StampKind): string =>
    s === "star" ? t.seniStampStar : s === "moon" ? t.seniStampMoon : s === "dome" ? t.seniStampDome : s === "heart" ? t.seniStampHeart : t.seniStampFlower;

  const patternLabel = (p: FillPattern): string =>
    p === "none" ? t.seniPatternNone : p === "dots" ? t.seniPatternDots : p === "stars" ? t.seniPatternStars : p === "sparkle" ? t.seniPatternSparkle : t.seniPatternGeo;

  const toolLabel = (toolId: Tool): string =>
    toolId === "pen" ? t.seniToolPen
    : toolId === "marker" ? t.seniToolMarker
    : toolId === "water" ? t.seniToolWater
    : toolId === "crayon" ? t.seniToolCrayon
    : toolId === "airbrush" ? t.seniToolAirbrush
    : toolId === "eraser" ? t.seniEraser
    : toolId === "bucket" ? t.seniToolBucket
    : toolId === "eyedropper" ? t.seniToolEyedropper
    : toolId === "pan" ? t.seniToolPan
    : t.seniStamp;

  const layerLabel = (id: LayerId): string =>
    id === "latar" ? t.seniLayerLatar : id === "lukisan" ? t.seniLayerLukisan : t.seniLayerCap;

  if (printArt) {
    return (
      <div className="mx-auto max-w-3xl">
        <button onClick={() => setPrintArt(null)} className="mb-3 min-h-11 rounded-xl border border-emerald-900/15 bg-white px-4 py-2 font-bold text-emerald-900 print:hidden">
          {t.backToMap}
        </button>
        <div className="print-area rounded-3xl bg-white p-4 text-center shadow-sm">
          <img src={printArt.dataUrl} alt={printArt.title} className="mx-auto max-h-[70vh] w-auto" />
          <p className="mt-3 font-black text-emerald-950">{printArt.title}</p>
          <p className="text-sm text-emerald-950/60">{printArt.date} · Game Jawi · upkk.cloud</p>
        </div>
        <div className="mt-4 text-center print:hidden">
          <button onClick={() => window.print()} className="min-h-12 rounded-xl bg-emerald-700 px-6 py-2 font-bold text-white">
            {t.seniPrint}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-3xl bg-white p-4 shadow-sm">
        <h2 className="text-2xl font-black text-emerald-950">{t.seniTitle}</h2>
        <p className="mt-1 text-emerald-950/70">{t.seniIntro}</p>
        <div className="mt-3 grid grid-cols-3 gap-2" role="tablist">
          {(
            [
              ["mewarna", t.seniTabMewarna],
              ["lukis", t.seniTabLukis],
              ["galeri", `${t.seniTabGaleri} (${artworks.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`min-h-12 rounded-xl px-3 py-2 font-bold ${tab === id ? "bg-emerald-700 text-white" : "bg-emerald-50 text-emerald-900"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === "mewarna" && (
        <div className="mt-4 rounded-3xl bg-white p-4 shadow-sm">
          {!currentPage ? (
            <>
              <h3 className="text-lg font-black text-emerald-950">{t.seniPickPage}</h3>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {COLOUR_PAGES.map((page) => (
                  <button key={page.id} onClick={() => openPage(page.id)} className="rounded-2xl border border-emerald-900/10 bg-emerald-50/40 p-2 text-left">
                    <ColourSvg pageId={page.id} fills={{}} />
                    <span className="mt-1 block text-center text-sm font-bold text-emerald-950">{pageTitle(page, lang)}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-black text-emerald-950">{pageTitle(currentPage, lang)}</h3>
                <button onClick={() => setPageId(null)} className="min-h-11 rounded-xl border border-emerald-900/15 px-4 py-2 font-bold text-emerald-900">
                  {t.backToMap}
                </button>
              </div>
              <p className="mt-1 text-sm font-semibold text-emerald-950/60">{t.seniPickColour}</p>
              <div className="mt-2 overflow-hidden rounded-2xl border border-emerald-900/10">
                <ColourSvg
                  pageId={currentPage.id}
                  fills={history.present}
                  interactive
                  onRegion={(regionId) => {
                    setHistory((h) => fillWithHistory(h, regionId, fillValue(pattern, colour)));
                    setSavedMsg("");
                  }}
                />
              </div>
              {pageComplete ? (
                <p className="mt-2 rounded-xl bg-amber-100 px-4 py-3 text-lg font-black text-amber-950" role="status">{t.seniPraise}</p>
              ) : filledCount(history.present) >= Math.ceil(currentPage.regions.length / 2) ? (
                <p className="mt-2 rounded-xl bg-amber-50 px-4 py-2 font-semibold text-amber-900">{t.seniEncourage}</p>
              ) : null}
              <div className="mt-3">
                <PalettePicker colour={colour} lang={lang} onPick={pickColour} />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-emerald-950/70">{t.seniPattern}:</span>
                {FILL_PATTERNS.map((p) => (
                  <button
                    key={p}
                    onClick={() => setPattern(p)}
                    className={`min-h-11 rounded-xl px-3 py-2 text-sm font-bold ${pattern === p ? "bg-emerald-700 text-white" : "bg-emerald-50 text-emerald-900"}`}
                  >
                    {patternLabel(p)}
                  </button>
                ))}
              </div>
              <div className="mt-3 rounded-2xl bg-amber-50 p-3">
                <button onClick={applyMagic} className="min-h-12 rounded-xl bg-amber-500 px-5 py-2 font-black text-white">
                  ✦ {t.seniMagic}
                </button>
                <p className="mt-1.5 text-sm font-semibold text-amber-900">{t.seniMagicHint}</p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => setHistory((h) => undoFill(h))} disabled={history.past.length === 0} className="min-h-11 rounded-xl border border-emerald-900/15 px-4 py-2 font-bold text-emerald-900 disabled:opacity-40">
                  {t.seniUndo}
                </button>
                <button
                  onClick={() => {
                    if (!resetArmed) {
                      setResetArmed(true);
                      return;
                    }
                    setHistory((h) => resetFill(h));
                    setResetArmed(false);
                  }}
                  className={`min-h-11 rounded-xl px-4 py-2 font-bold ${resetArmed ? "bg-red-600 text-white" : "border border-emerald-900/15 text-emerald-900"}`}
                >
                  {resetArmed ? t.seniResetConfirm : t.seniReset}
                </button>
                <button
                  onClick={async () => {
                    const dataUrl = await exportMewarna();
                    saveArtwork({ kind: "mewarna", pageId: currentPage.id, title: pageTitle(currentPage, lang), dataUrl, fills: { ...history.present } });
                  }}
                  className="min-h-11 rounded-xl bg-emerald-700 px-4 py-2 font-bold text-white"
                >
                  {t.seniSave}
                </button>
                <button
                  onClick={async () => downloadDataUrl(await exportMewarna(), `mewarna-${currentPage.id}.png`)}
                  className="min-h-11 rounded-xl border border-emerald-900/15 px-4 py-2 font-bold text-emerald-900"
                >
                  {t.seniDownload}
                </button>
                <button
                  onClick={async () => {
                    const dataUrl = await exportMewarna();
                    setPrintArt({ id: "tmp", kind: "mewarna", pageId: currentPage.id, title: pageTitle(currentPage, lang), date: todayISO(), dataUrl });
                  }}
                  className="min-h-11 rounded-xl border border-emerald-900/15 px-4 py-2 font-bold text-emerald-900"
                >
                  {t.seniPrint}
                </button>
              </div>
              {savedMsg && <p className="mt-2 font-semibold text-emerald-800" role="status">{savedMsg}</p>}
            </>
          )}
        </div>
      )}

      {tab === "lukis" && (
        <div className="mt-4 rounded-3xl bg-white p-4 shadow-sm">
          <div className="gj-draw-canvas relative overflow-hidden rounded-2xl border border-emerald-900/10 bg-white" style={{ aspectRatio: "4/3" }}>
            <div
              ref={wrapRef}
              className="absolute inset-0 touch-none"
              style={{ transform: `translate(${view.tx}px, ${view.ty}px) scale(${view.scale})`, transformOrigin: "center" }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endStroke}
              onPointerLeave={endStroke}
            >
              {layers.map((layer, i) => (
                <canvas
                  key={layer.id}
                  ref={(el) => {
                    layerRefs.current[layer.id] = el;
                  }}
                  width={CANVAS_W}
                  height={CANVAS_H}
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  style={{ zIndex: i, visibility: layer.visible ? "visible" : "hidden" }}
                />
              ))}
              {symmetry && <div className="pointer-events-none absolute inset-y-0 left-1/2 w-0.5 bg-amber-400/70" style={{ zIndex: 9 }} aria-hidden="true" />}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2" role="toolbar" aria-label={t.seniTabLukis}>
            {([...BRUSH_TOOLS, "eraser", "bucket", "eyedropper", "stamp", "pan"] as Tool[]).map((toolId) => (
              <button
                key={toolId}
                aria-pressed={tool === toolId}
                onClick={() => {
                  setTool(toolId);
                  if (toolId === "stamp") setActiveLayer("cap");
                }}
                className={`min-h-12 rounded-xl px-4 py-2 font-bold ${tool === toolId ? "bg-emerald-700 text-white" : "bg-emerald-50 text-emerald-900"}`}
              >
                {toolLabel(toolId)}
              </button>
            ))}
          </div>
          {tool === "stamp" && (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-emerald-950/70">{t.seniStamp}:</span>
              {STAMPS.map((s) => (
                <button
                  key={s}
                  aria-pressed={stampKind === s}
                  onClick={() => setStampKind(s)}
                  className={`min-h-12 rounded-xl px-4 py-2 font-bold ${stampKind === s ? "bg-amber-500 text-white" : "bg-amber-50 text-amber-900"}`}
                >
                  {stampLabel(s)}
                </button>
              ))}
            </div>
          )}

          <div className="mt-3">
            <PalettePicker colour={colour} lang={lang} onPick={pickColour} />
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-bold text-emerald-950/70">{t.seniBrush}: {brush}</span>
              <input
                type="range"
                min={2}
                max={60}
                value={brush}
                onChange={(e) => setBrush(Number(e.target.value))}
                aria-label={t.seniBrush}
                className="h-11 w-full accent-emerald-700"
              />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-emerald-950/70">{t.seniOpacity}: {opacity}%</span>
              <input
                type="range"
                min={10}
                max={100}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                aria-label={t.seniOpacity}
                className="h-11 w-full accent-emerald-700"
              />
            </label>
          </div>

          <div className="mt-2 flex flex-wrap gap-2">
            <button
              aria-pressed={stabilizer}
              onClick={() => setStabilizer((v) => !v)}
              className={`min-h-12 rounded-xl px-4 py-2 font-bold ${stabilizer ? "bg-emerald-700 text-white" : "bg-emerald-50 text-emerald-900"}`}
            >
              {t.seniStabilizer}
            </button>
            <button
              aria-pressed={symmetry}
              onClick={() => setSymmetry((v) => !v)}
              className={`min-h-12 rounded-xl px-4 py-2 font-bold ${symmetry ? "bg-amber-500 text-white" : "bg-amber-50 text-amber-900"}`}
            >
              {t.seniSymmetry}
            </button>
            <button onClick={() => setView((v) => ({ ...v, scale: Math.min(3, v.scale * 1.25) }))} className="min-h-12 rounded-xl bg-emerald-50 px-4 py-2 font-bold text-emerald-900">
              {t.seniZoomIn} +
            </button>
            <button onClick={() => setView((v) => ({ ...v, scale: Math.max(1, v.scale / 1.25) }))} className="min-h-12 rounded-xl bg-emerald-50 px-4 py-2 font-bold text-emerald-900">
              {t.seniZoomOut} −
            </button>
            <button onClick={() => setView({ scale: 1, tx: 0, ty: 0 })} className="min-h-12 rounded-xl bg-emerald-50 px-4 py-2 font-bold text-emerald-900">
              {t.seniZoomReset}
            </button>
          </div>

          <div className="mt-3 rounded-2xl bg-emerald-50/60 p-3">
            <p className="text-sm font-black text-emerald-950">{t.seniLayers}</p>
            <div className="mt-2 grid gap-1.5">
              {[...layers].reverse().map((layer) => (
                <div
                  key={layer.id}
                  className={`flex items-center gap-2 rounded-xl px-3 py-1.5 ${activeLayer === layer.id ? "bg-white shadow-sm" : ""}`}
                >
                  <button
                    onClick={() => setActiveLayer(layer.id)}
                    aria-pressed={activeLayer === layer.id}
                    className="min-h-11 flex-1 text-left font-bold text-emerald-950"
                  >
                    {layerLabel(layer.id)}
                    {activeLayer === layer.id ? " ●" : ""}
                  </button>
                  <button
                    onClick={() => setLayers((ls) => toggleLayer(ls, layer.id))}
                    aria-pressed={layer.visible}
                    className="min-h-11 rounded-lg bg-white px-3 py-1.5 text-sm font-bold text-emerald-900"
                  >
                    {layer.visible ? t.seniHide : t.seniShow}
                  </button>
                  <button onClick={() => setLayers((ls) => moveLayer(ls, layer.id, "up"))} aria-label="↑" className="min-h-11 min-w-11 rounded-lg bg-white px-3 py-1.5 font-black text-emerald-900">↑</button>
                  <button onClick={() => setLayers((ls) => moveLayer(ls, layer.id, "down"))} aria-label="↓" className="min-h-11 min-w-11 rounded-lg bg-white px-3 py-1.5 font-black text-emerald-900">↓</button>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-emerald-950/70">{t.seniBg}:</span>
            {(
              [
                ["blank", t.seniBgBlank],
                ["lines", t.seniBgLines],
                ["dots", t.seniBgDots],
              ] as [BgKind, string][]
            ).map(([id, label]) => (
              <button key={id} onClick={() => setBg(id)} className={`min-h-11 rounded-xl px-3 py-2 text-sm font-bold ${bg === id ? "bg-emerald-700 text-white" : "bg-emerald-50 text-emerald-900"}`}>
                {label}
              </button>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={() => {
                const next = undoHistory(drawHistory);
                setDrawHistory(next);
                restoreLayers(next.present);
              }}
              disabled={drawHistory.past.length === 0}
              className="min-h-11 rounded-xl border border-emerald-900/15 px-4 py-2 font-bold text-emerald-900 disabled:opacity-40"
            >
              {t.seniUndo}
            </button>
            <button
              onClick={() => {
                const next = redoHistory(drawHistory);
                setDrawHistory(next);
                restoreLayers(next.present);
              }}
              disabled={drawHistory.future.length === 0}
              className="min-h-11 rounded-xl border border-emerald-900/15 px-4 py-2 font-bold text-emerald-900 disabled:opacity-40"
            >
              {t.seniRedo}
            </button>
            <button
              onClick={() => {
                if (!clearArmed) {
                  setClearArmed(true);
                  return;
                }
                const ctx = activeCtx();
                ctx?.clearRect(0, 0, CANVAS_W, CANVAS_H);
                strokeChanged.current = true;
                commitStroke();
                setClearArmed(false);
              }}
              className={`min-h-11 rounded-xl px-4 py-2 font-bold ${clearArmed ? "bg-red-600 text-white" : "border border-emerald-900/15 text-emerald-900"}`}
            >
              {clearArmed ? t.seniResetConfirm : t.seniClear}
            </button>
            <button
              onClick={() => saveArtwork({ kind: "lukis", title: t.seniKindLukis, dataUrl: safeDataUrl(compositeCanvas(), "image/jpeg", 0.85) })}
              className="min-h-11 rounded-xl bg-emerald-700 px-4 py-2 font-bold text-white"
            >
              {t.seniSave}
            </button>
            <button onClick={() => downloadDataUrl(safeDataUrl(compositeCanvas()), "lukisan-saya.png")} className="min-h-11 rounded-xl border border-emerald-900/15 px-4 py-2 font-bold text-emerald-900">
              {t.seniDownload}
            </button>
            <button
              onClick={() => setPrintArt({ id: "tmp", kind: "lukis", title: t.seniKindLukis, date: todayISO(), dataUrl: safeDataUrl(compositeCanvas()) })}
              className="min-h-11 rounded-xl border border-emerald-900/15 px-4 py-2 font-bold text-emerald-900"
            >
              {t.seniPrint}
            </button>
          </div>
          {savedMsg && <p className="mt-2 font-semibold text-emerald-800" role="status">{savedMsg}</p>}
        </div>
      )}

      {tab === "galeri" && (
        <div className="mt-4 rounded-3xl bg-white p-4 shadow-sm">
          <h3 className="text-lg font-black text-emerald-950">{t.seniGalleryCount(artworks.length)}</h3>
          {artworks.length === 0 ? (
            <p className="mt-2 text-emerald-950/70">{t.seniGalleryEmpty}</p>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {artworks.map((art) => (
                <div key={art.id} className="rounded-2xl border border-emerald-900/10 bg-emerald-50/40 p-2">
                  <img src={art.dataUrl} alt={art.title} className="w-full rounded-xl bg-white" />
                  <p className="mt-1 truncate text-sm font-bold text-emerald-950">{art.title}</p>
                  <p className="text-xs font-semibold text-emerald-950/60">
                    {art.kind === "mewarna" ? t.seniKindMewarna : t.seniKindLukis} · {art.date}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <button onClick={() => downloadDataUrl(art.dataUrl, `hasil-${art.id}.png`)} className="min-h-10 rounded-lg bg-emerald-700 px-3 py-1.5 text-sm font-bold text-white">
                      {t.seniDownload}
                    </button>
                    <button onClick={() => setPrintArt(art)} className="min-h-10 rounded-lg border border-emerald-900/15 px-3 py-1.5 text-sm font-bold text-emerald-900">
                      {t.seniPrint}
                    </button>
                    {art.kind === "mewarna" && art.pageId && (
                      <button
                        onClick={() => {
                          setTab("mewarna");
                          openPage(art.pageId!, art.fills ?? {});
                        }}
                        className="min-h-10 rounded-lg border border-emerald-900/15 px-3 py-1.5 text-sm font-bold text-emerald-900"
                      >
                        {t.seniEditAgain}
                      </button>
                    )}
                    <button
                      onClick={() => {
                        if (deleteArmed !== art.id) {
                          setDeleteArmed(art.id);
                          return;
                        }
                        persist({ ...progress, seni: { ...progress.seni, artworks: artworks.filter((a) => a.id !== art.id) } });
                        setDeleteArmed(null);
                      }}
                      className={`min-h-10 rounded-lg px-3 py-1.5 text-sm font-bold ${deleteArmed === art.id ? "bg-red-600 text-white" : "border border-red-200 text-red-700"}`}
                    >
                      {deleteArmed === art.id ? t.seniDeleteConfirm : t.seniDelete}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
