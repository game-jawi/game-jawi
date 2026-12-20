// Mewarna & Lukis Islamik (Game Jawi v1.3.0) — mewarna sentuh-isi
// (12 halaman SVG asal), lukis bebas dengan cap, dan galeri
// "Hasil Saya". Santai: tiada markah, tiada tekanan.

import { useEffect, useRef, useState } from "react";
import { SENI_MAX_ARTWORKS, type Artwork, type Progress } from "./api";
import { STR, type Lang } from "./i18n";
import { todayISO } from "./cuti-data";
import {
  COLOUR_PAGES,
  FILL_PATTERNS,
  PAGE_H,
  PAGE_W,
  PALETTE,
  STAMPS,
  colourPageById,
  fillValue,
  fillWithHistory,
  filledCount,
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
  type StampKind,
} from "./mewarna-data";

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

const BRUSH_SIZES = [5, 12, 24, 40];
const CANVAS_W = 900;
const CANVAS_H = 675;

type BgKind = "blank" | "lines" | "dots";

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

export function SeniView({
  progress,
  persist,
  lang,
}: {
  progress: Progress;
  persist: Persist;
  lang: Lang;
}) {
  const t = STR[lang];
  const [tab, setTab] = useState<"mewarna" | "lukis" | "galeri">("mewarna");
  const [pageId, setPageId] = useState<string | null>(null);
  const [history, setHistory] = useState<FillHistory>({ past: [], present: {} });
  const [colour, setColour] = useState(PALETTE[6]!);
  const [pattern, setPattern] = useState<FillPattern>("none");
  const [resetArmed, setResetArmed] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [printArt, setPrintArt] = useState<Artwork | null>(null);
  const [deleteArmed, setDeleteArmed] = useState<string | null>(null);

  // Lukis bebas
  const bgRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const undoStack = useRef<string[]>([]);
  const [tool, setTool] = useState<"brush" | "eraser" | StampKind>("brush");
  const [brush, setBrush] = useState(BRUSH_SIZES[1]!);
  const [bg, setBg] = useState<BgKind>("blank");
  const [clearArmed, setClearArmed] = useState(false);
  const [, setUndoTick] = useState(0);

  useEffect(() => {
    if (tab === "lukis") drawBackground(bgRef.current, bg);
  }, [tab, bg]);

  useEffect(() => {
    if (printArt) {
      const timer = setTimeout(() => window.print(), 150);
      return () => clearTimeout(timer);
    }
  }, [printArt]);

  const artworks = progress.seni.artworks;
  const galleryFull = artworks.length >= SENI_MAX_ARTWORKS;

  const saveArtwork = (art: Omit<Artwork, "id" | "date">) => {
    if (galleryFull) {
      setSavedMsg(t.seniGalleryFull);
      return;
    }
    const artwork: Artwork = {
      ...art,
      id: `art-${Date.now()}`,
      date: todayISO(),
    };
    persist({ ...progress, seni: { artworks: [artwork, ...artworks].slice(0, SENI_MAX_ARTWORKS) } });
    setSavedMsg(t.seniSaved);
  };

  const openPage = (id: string, fills: Record<string, string> = {}) => {
    setPageId(id);
    setHistory({ past: [], present: fills });
    setResetArmed(false);
    setSavedMsg("");
  };

  const currentPage = pageId ? colourPageById(pageId) : undefined;

  const exportMewarna = async (): Promise<string> => {
    if (!currentPage) return "";
    return svgToPngDataUrl(serializePageSvg(currentPage, history.present, 1000));
  };

  const canvasPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const pushUndo = () => {
    const canvas = drawRef.current;
    if (!canvas) return;
    try {
      undoStack.current = [...undoStack.current, canvas.toDataURL()].slice(-12);
      setUndoTick((n) => n + 1);
    } catch {
      // canvas tidak tersedia (ujian) — abaikan
    }
  };

  const undoDraw = () => {
    const canvas = drawRef.current;
    const ctx = canvas?.getContext("2d");
    const prev = undoStack.current[undoStack.current.length - 1];
    if (!canvas || !ctx || !prev) return;
    undoStack.current = undoStack.current.slice(0, -1);
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.drawImage(img, 0, 0);
    };
    img.src = prev;
    setUndoTick((n) => n + 1);
  };

  const compositeDataUrl = (type: "image/png" | "image/jpeg" = "image/jpeg"): string => {
    const out = document.createElement("canvas");
    out.width = CANVAS_W;
    out.height = CANVAS_H;
    const ctx = out.getContext("2d");
    if (!ctx) return "";
    if (bgRef.current) ctx.drawImage(bgRef.current, 0, 0);
    if (drawRef.current) ctx.drawImage(drawRef.current, 0, 0);
    return out.toDataURL(type, 0.85);
  };

  const stampLabel = (s: StampKind): string =>
    s === "star" ? t.seniStampStar : s === "moon" ? t.seniStampMoon : s === "dome" ? t.seniStampDome : s === "heart" ? t.seniStampHeart : t.seniStampFlower;

  const patternLabel = (p: FillPattern): string =>
    p === "none" ? t.seniPatternNone : p === "dots" ? t.seniPatternDots : p === "stars" ? t.seniPatternStars : t.seniPatternGeo;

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
              {filledCount(history.present) >= Math.ceil(currentPage.regions.length / 2) && (
                <p className="mt-2 rounded-xl bg-amber-50 px-4 py-2 font-semibold text-amber-900">{t.seniEncourage}</p>
              )}
              <div className="mt-3 flex flex-wrap gap-2" aria-label={t.seniPickColour}>
                {PALETTE.map((c) => (
                  <button
                    key={c}
                    aria-label={c}
                    onClick={() => setColour(c)}
                    className={`h-11 w-11 rounded-full border-2 ${colour === c ? "border-emerald-950 scale-110" : "border-white shadow"}`}
                    style={{ background: c }}
                  />
                ))}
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
          <div className="relative overflow-hidden rounded-2xl border border-emerald-900/10" style={{ aspectRatio: "4/3" }}>
            <canvas ref={bgRef} width={CANVAS_W} height={CANVAS_H} className="absolute inset-0 h-full w-full" />
            <canvas
              ref={drawRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="absolute inset-0 h-full w-full touch-none"
              onPointerDown={(e) => {
                const ctx = drawRef.current?.getContext("2d");
                if (!ctx) return;
                pushUndo();
                const pos = canvasPos(e);
                if (tool !== "brush" && tool !== "eraser") {
                  drawStamp(ctx, tool, pos.x, pos.y, brush * 2.2, colour);
                  return;
                }
                drawing.current = true;
                lastPos.current = pos;
                ctx.save();
                ctx.globalCompositeOperation = tool === "eraser" ? "destination-out" : "source-over";
                ctx.strokeStyle = colour;
                ctx.lineWidth = brush;
                ctx.lineCap = "round";
                ctx.lineJoin = "round";
                ctx.beginPath();
                ctx.moveTo(pos.x, pos.y);
                ctx.lineTo(pos.x + 0.1, pos.y + 0.1);
                ctx.stroke();
                ctx.restore();
              }}
              onPointerMove={(e) => {
                if (!drawing.current) return;
                const ctx = drawRef.current?.getContext("2d");
                if (!ctx || !lastPos.current) return;
                const pos = canvasPos(e);
                ctx.save();
                ctx.globalCompositeOperation = tool === "eraser" ? "destination-out" : "source-over";
                ctx.strokeStyle = colour;
                ctx.lineWidth = brush;
                ctx.lineCap = "round";
                ctx.lineJoin = "round";
                ctx.beginPath();
                ctx.moveTo(lastPos.current.x, lastPos.current.y);
                ctx.lineTo(pos.x, pos.y);
                ctx.stroke();
                ctx.restore();
                lastPos.current = pos;
              }}
              onPointerUp={() => {
                drawing.current = false;
                lastPos.current = null;
              }}
              onPointerLeave={() => {
                drawing.current = false;
                lastPos.current = null;
              }}
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2" aria-label={t.seniPickColour}>
            {PALETTE.map((c) => (
              <button
                key={c}
                aria-label={c}
                onClick={() => setColour(c)}
                className={`h-11 w-11 rounded-full border-2 ${colour === c ? "border-emerald-950 scale-110" : "border-white shadow"}`}
                style={{ background: c }}
              />
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-emerald-950/70">{t.seniBrush}:</span>
            {BRUSH_SIZES.map((s) => (
              <button
                key={s}
                onClick={() => setBrush(s)}
                className={`flex min-h-11 min-w-11 items-center justify-center rounded-xl px-3 py-2 ${brush === s ? "bg-emerald-700" : "bg-emerald-50"}`}
                aria-label={`${s}`}
              >
                <span className="rounded-full" style={{ width: Math.min(28, s), height: Math.min(28, s), background: brush === s ? "#fff" : "#0e7a4f" }} />
              </button>
            ))}
            <button onClick={() => setTool("brush")} className={`min-h-11 rounded-xl px-3 py-2 text-sm font-bold ${tool === "brush" ? "bg-emerald-700 text-white" : "bg-emerald-50 text-emerald-900"}`}>
              {t.seniTabLukis}
            </button>
            <button onClick={() => setTool("eraser")} className={`min-h-11 rounded-xl px-3 py-2 text-sm font-bold ${tool === "eraser" ? "bg-emerald-700 text-white" : "bg-emerald-50 text-emerald-900"}`}>
              {t.seniEraser}
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-emerald-950/70">{t.seniStamp}:</span>
            {STAMPS.map((s) => (
              <button
                key={s}
                onClick={() => setTool(s)}
                className={`min-h-11 rounded-xl px-3 py-2 text-sm font-bold ${tool === s ? "bg-amber-500 text-white" : "bg-amber-50 text-amber-900"}`}
              >
                {stampLabel(s)}
              </button>
            ))}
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
            <button onClick={undoDraw} disabled={undoStack.current.length === 0} className="min-h-11 rounded-xl border border-emerald-900/15 px-4 py-2 font-bold text-emerald-900 disabled:opacity-40">
              {t.seniUndo}
            </button>
            <button
              onClick={() => {
                if (!clearArmed) {
                  setClearArmed(true);
                  return;
                }
                pushUndo();
                const ctx = drawRef.current?.getContext("2d");
                ctx?.clearRect(0, 0, CANVAS_W, CANVAS_H);
                setClearArmed(false);
              }}
              className={`min-h-11 rounded-xl px-4 py-2 font-bold ${clearArmed ? "bg-red-600 text-white" : "border border-emerald-900/15 text-emerald-900"}`}
            >
              {clearArmed ? t.seniResetConfirm : t.seniClear}
            </button>
            <button
              onClick={() => saveArtwork({ kind: "lukis", title: t.seniKindLukis, dataUrl: compositeDataUrl() })}
              className="min-h-11 rounded-xl bg-emerald-700 px-4 py-2 font-bold text-white"
            >
              {t.seniSave}
            </button>
            <button onClick={() => downloadDataUrl(compositeDataUrl("image/png"), "lukisan-saya.png")} className="min-h-11 rounded-xl border border-emerald-900/15 px-4 py-2 font-bold text-emerald-900">
              {t.seniDownload}
            </button>
            <button
              onClick={() => setPrintArt({ id: "tmp", kind: "lukis", title: t.seniKindLukis, date: todayISO(), dataUrl: compositeDataUrl("image/png") })}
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
                        persist({ ...progress, seni: { artworks: artworks.filter((a) => a.id !== art.id) } });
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
