import { Fragment, Suspense, lazy, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import logoJawi from "./assets/logo-jawi.webp";
// Masjid3D (three.js, ~660KB) loads lazily: the first paint and the
// login/home screens never wait for the 3D hall. Prefetched on idle below.
const Masjid3D = lazy(() => import("./Masjid3D").then((m) => ({ default: m.Masjid3D })));
// Heavier view modules load on first open (warmed on idle below) so the
// login/home first paint does not parse the mini-games or drawing studio.
const MiniHubView = lazy(() => import("./mini-views").then((m) => ({ default: m.MiniHubView })));
const SeniView = lazy(() => import("./mewarna-views").then((m) => ({ default: m.SeniView })));
// Dunia Jawi 3D (three.js) dimuat hanya apabila mod dibuka — muatan pertama
// kekal ringan; tidak dipanaskan semasa idle.
const DuniaView = lazy(() => import("./kampung-explore").then((m) => ({ default: m.KampungExplore })));
// Main Bersama (v1.7.0): bilik kawan + papan pendahulu — dimuat hanya
// apabila dibuka; panggilan rangkaian hanya dalam mod ini.
const MultiplayerHub = lazy(() => import("./multiplayer-views").then((m) => ({ default: m.MultiplayerHub })));

// Warm the lazy chunks during idle time so opening those views feels
// instant, without paying their parse cost during first paint.
if (typeof window !== "undefined") {
  const warm = () => {
    void import("./Masjid3D").catch(() => {});
    void import("./mini-views").catch(() => {});
    void import("./mewarna-views").catch(() => {});
  };
  const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void }).requestIdleCallback;
  if (ric) ric(warm, { timeout: 4000 });
  else window.setTimeout(warm, 2500);
}
import { isSoundMuted, setSoundMuted, sfxCoin, sfxComplete, sfxCorrect, sfxTap, sfxWrong } from "./sound";
import { markBismillahShown, shouldShowBismillah } from "./zikir";
import { BismillahCard } from "./zikir-ui";
import { STR, LANGS, type Lang } from "./i18n";
import {
EXAM_EXTRA,
HURUF,
LOCATIONS,
MASJID_ACTIVITIES,
QUESTIONS,
SHOP_ITEMS,
SKIN_COLORS,
bajuColor,
kepalaItem,
type MasjidActivity,
type Question,
} from "./game-data";
import {
AKHLAK_CATEGORIES,
AKHLAK_TRAITS,
akhlakCategoryLabel,
akhlakTrait,
buildAkhlakSession,
type AkhlakBand,
type AkhlakCategoryId,
type AkhlakQuestion,
type AkhlakTrait,
} from "./akhlak-data";
import { TIRU_GROUPS, TIRU_ITEMS, type TiruGroup, type TiruItem } from "./tiru-data";
import { LatihView, HafazanView, AmaliView, TajwidView, LaporanView } from "./upkk-views";
import { CutiView, DailyQuestCard } from "./cuti-views";
import { ChatView } from "./chat-views";
import type { MiniGameId } from "./mini-data";
import { MascotOverlay } from "./mascot";
import { PrayerAskCard } from "./solat-ui";
import { RamadanHomeCard, RamadanView } from "./ramadan-views";
import { checkText } from "./filter-data";

// Atribut borang pendaftaran (nama medan untuk pengisian automatik pelayar).
const FIELDS = {
  register: {
    displayName: { name: "displayName", autoComplete: "nickname" },
    username: { name: "username" },
    password: { name: "password" },
  },
};

// Jalur atas yang menghormati takuk (notch) telefon.
function SafeAreaTopScrim({ backgroundColor }: { backgroundColor: string }) {
  return (
    <div
      aria-hidden="true"
      style={{
        height: "env(safe-area-inset-top, 0px)",
        backgroundColor,
      }}
    />
  );
}

type Session = ApiResponse<typeof api, "login">;
type Progress = Session["progress"];

const TOKEN_KEY = "game-jawi-token";
const REMEMBER_KEY = "game-jawi-remember";

// Web-storage access can THROW in some phone webviews (storage blocked /
// private mode): an unguarded localStorage call during render would crash
// React before first paint and leave a blank white page. All token storage
// goes through these wrappers; on failure the game simply runs session-only.
function storageGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function storageSet(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // session-only mode: login still works, token just isn't persisted
  }
}
function storageRemove(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // nothing stored to remove
  }
}

// "Ingat saya" (remember me): when the player ticks it on the login form,
// their username + password are kept on THIS device so the form is already
// filled in next time they open the game. Stored only after a successful
// login/register, and only while the box stays ticked.
function loadRemembered(): { username: string; password: string } | null {
  const raw = storageGet(REMEMBER_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { username?: unknown; password?: unknown };
    if (typeof parsed.username === "string" && typeof parsed.password === "string") {
      return { username: parsed.username, password: parsed.password };
    }
  } catch {
    // corrupted entry — treat as nothing remembered
  }
  return null;
}

function shuffled<T>(arr: T[], seed: number): T[] {
  const out = [...arr];
  let s = seed * 9301 + 49297;
  const rnd = () => {
    s = (s * 233280 + 9301) % 233280;
    return (s % 1000) / 1000;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const tmp = out[i];
    out[i] = out[j] as T;
    out[j] = tmp as T;
  }
  return out;
}

function totalStars(p: Progress): number {
  const levelStars = Object.values(p.stars).reduce((a, b) => a + b, 0);
  const cutiStars =
    Object.values(p.cuti?.doneMissions ?? {}).reduce((a, d) => a + d.stars, 0) + (p.cuti?.bonusStars ?? 0);
  return levelStars + cutiStars;
}

// ── Avatar SVG ──────────────────────────────────────────────────────────────
export function Avatar({
  skin,
  baju,
  kepala,
  size = 96,
  lang = "ms",
}: {
  skin: number;
  baju: string;
  kepala: string;
  size?: number;
  lang?: Lang;
}) {
  const skinColor = SKIN_COLORS[skin] ?? SKIN_COLORS[1];
  const item = kepalaItem(kepala);
  const isTudung = kepala.startsWith("tudung");
  const isCap = kepala === "kopiah-putih" || kepala.startsWith("songkok");
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 100 115" role="img" aria-label={STR[lang].avatarAria}>
      {/* badan / baju */}
      <rect x="24" y="64" width="52" height="46" rx="14" fill={baju} />
      <rect x="12" y="68" width="12" height="34" rx="6" fill={baju} />
      <rect x="76" y="68" width="12" height="34" rx="6" fill={baju} />
      {/* tudung belakang */}
      {isTudung && item && (
        <path d="M50 8 C26 8 22 32 24 52 L28 78 L72 78 L76 52 C78 32 74 8 50 8 Z" fill={item.color} />
      )}
      {/* kepala */}
      <circle cx="50" cy="40" r="19" fill={skinColor} />
      {/* mata & mulut */}
      <circle cx="43" cy="40" r="2.2" fill="#20302a" />
      <circle cx="57" cy="40" r="2.2" fill="#20302a" />
      <path d="M44 48 Q50 53 56 48" stroke="#20302a" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* rambut / tudung depan / songkok / kopiah */}
      {!isTudung && !isCap && (
        <path d="M31 38 A19 19 0 0 1 69 38 L69 30 A19 15 0 0 0 31 30 Z" fill="#4a3220" />
      )}
      {isTudung && item && (
        <path d="M31 40 A19 19 0 0 1 69 40 A19 15 0 0 0 31 40 Z" fill={item.color} />
      )}
      {isCap && item && (
        <path d="M30 36 L30 24 Q50 12 70 24 L70 36 Q50 28 30 36 Z" fill={item.color} stroke="#00000022" />
      )}
    </svg>
  );
}

// ── Ikon masjid SVG ─────────────────────────────────────────────────────────
function MosqueIcon({ color, size = 54 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <rect x="6" y="34" width="7" height="54" rx="3" fill={color} />
      <rect x="87" y="34" width="7" height="54" rx="3" fill={color} />
      <circle cx="9.5" cy="30" r="5" fill={color} />
      <circle cx="90.5" cy="30" r="5" fill={color} />
      <path d="M50 14 C39 27 35 36 35 50 L65 50 C65 36 61 27 50 14 Z" fill={color} />
      <path d="M55 4 a6 6 0 1 0 4 11 a7.5 7.5 0 1 1 -4 -11 Z" fill="#e8a91c" />
      <rect x="24" y="50" width="52" height="38" rx="4" fill={color} />
      <path d="M43 88 L43 68 A7 8 0 0 1 57 68 L57 88 Z" fill="#fdf8ec" />
      <rect x="16" y="84" width="68" height="5" rx="2" fill="#00000018" />
    </svg>
  );
}

function Stars({ n, size = 16, lang = "ms" }: { n: number; size?: number; lang?: Lang }) {
  return (
    <span aria-label={STR[lang].starsOfAria(n)} style={{ fontSize: size, letterSpacing: 1 }}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{ color: i < n ? "#e8a91c" : "#d8d2bd" }}>★</span>
      ))}
    </span>
  );
}

// ── Pemilih bahasa ──────────────────────────────────────────────────────────
function LangPicker({
  lang,
  onChange,
  dark = false,
}: {
  lang: Lang;
  onChange: (l: Lang) => void;
  dark?: boolean;
}) {
  const t = STR[lang];
  return (
    <div className="flex items-center justify-center gap-2">
      <span className={`text-sm font-bold ${dark ? "text-emerald-100" : "text-[var(--dim)]"}`}>{t.language}:</span>
      <div className="flex gap-1.5" role="group" aria-label={t.language}>
        {LANGS.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => onChange(l.id)}
            aria-pressed={lang === l.id}
            lang={l.id === "jw" ? "ms-Arab" : undefined}
            className={`rounded-full px-3.5 py-1.5 text-sm font-bold ${
              lang === l.id
                ? "bg-[var(--gold)] text-[#4a3200] shadow"
                : dark
                  ? "bg-white/15 text-white"
                  : "border border-[var(--border)] bg-white text-[var(--dim)]"
            } ${l.id === "jw" ? "jawi text-base" : ""}`}
          >
            {l.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Ikon navigasi (tab bar mobile + sheet "Lagi", v1.3.4) ──────────────────
// Ikon garisan ringkas 24×24; saiz dikawal CSS (.gj-tab-icon / .gj-sheet-icon)
// supaya skrin kecil (≤360px) boleh mengecilkan ikon kepada 22px.
function NavIcon({ id }: { id: string }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    viewBox: "0 0 24 24",
    "aria-hidden": true,
  };
  switch (id) {
    case "peta":
    case "masjid":
      return (
        <svg {...common}>
          {/* bulan sabit atas kubah */}
          <path d="M13.6 1.8a2.3 2.3 0 1 0 1.5 3.1 2.9 2.9 0 0 1-1.5-3.1z" fill="currentColor" stroke="none" />
          <path d="M12 5.2v1.6" />
          {/* kubah besar */}
          <path d="M12 6.8c-2.9 2.2-4.4 4-4.4 6.2h8.8c0-2.2-1.5-4-4.4-6.2z" fill="currentColor" stroke="none" />
          {/* badan masjid + pintu gerbang */}
          <path d="M7.6 13v7.5M16.4 13v7.5M5.8 20.5h12.4" />
          <path d="M10.2 20.5v-3.4a1.8 1.8 0 0 1 3.6 0v3.4" />
          {/* dua menara dengan bumbung runcing */}
          <path d="M3.6 20.5V10M20.4 20.5V10" />
          <path d="M3.6 6.2 5.3 10H1.9l1.7-3.8zM20.4 6.2 22.1 10h-3.4l1.7-3.8z" fill="currentColor" stroke="none" />
          <circle cx="3.6" cy="5" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="20.4" cy="5" r="0.9" fill="currentColor" stroke="none" />
          <path d="M2.2 14.5h2.8M19 14.5h2.8" />
        </svg>
      );
    case "sekolah":
      return (
        <svg {...common}>
          <path d="M12 2.5v3M12 2.5h4l-1.2 1.5L16 5.5h-4" fill="currentColor" stroke="none" />
          <path d="M3 10.5 12 5.5l9 5" />
          <path d="M5.5 9.5V20M18.5 9.5V20M3.5 20.5h17" />
          <path d="M10 20.5v-4.8h4v4.8" />
          <circle cx="12" cy="12.3" r="1.7" />
          <path d="M12 11.4v.9l.7.5" />
        </svg>
      );
    case "iqra":
      return (
        <svg {...common}>
          <path d="M12 6.5C10.6 5.2 8.4 4.6 5 4.6v13.6c3.4 0 5.6.6 7 1.9 1.4-1.3 3.6-1.9 7-1.9V4.6c-3.4 0-5.6.6-7 1.9z" />
          <path d="M12 6.5v13.6" />
          <path d="M8.6 9.2c-1-.5-2-.7-3-.7M8.6 12.2c-1-.5-2-.7-3-.7M15.4 9.2c1-.5 2-.7 3-.7M15.4 12.2c1-.5 2-.7 3-.7" />
          <path d="M12 2.2l.7 1.6 1.7.2-1.3 1.2.4 1.7-1.5-.9-1.5.9.4-1.7-1.3-1.2 1.7-.2z" fill="currentColor" stroke="none" />
        </svg>
      );
    case "latih":
      return (
        <svg {...common}>
          <path d="M12 6c-1.5-1.4-3.8-2-7-2v14c3.2 0 5.5.6 7 2 1.5-1.4 3.8-2 7-2V4c-3.2 0-5.5.6-7 2z" />
          <path d="M12 6v14" />
        </svg>
      );
    case "cuti":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      );
    case "ai":
      return (
        <svg {...common}>
          <rect x="5" y="9" width="14" height="10" rx="3" />
          <path d="M12 9V5M9 5h6" />
          <circle cx="9.5" cy="14" r="0.6" fill="currentColor" />
          <circle cx="14.5" cy="14" r="0.6" fill="currentColor" />
          <path d="M9.5 17h5" />
        </svg>
      );
    case "laporan":
      return (
        <svg {...common}>
          <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />
        </svg>
      );
    case "more":
      return (
        <svg {...common}>
          <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
        </svg>
      );
    case "akhlak":
      return (
        <svg {...common}>
          <path d="M12 20.5S4 15.5 4 9.8A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8c0 5.7-8 10.7-8 10.7z" />
        </svg>
      );
    case "tiru":
      return (
        <svg {...common}>
          <path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1z" />
          <path d="M14.5 6.5l3 3" />
          <path d="M3 23h18" strokeDasharray="2.5 3" />
        </svg>
      );
    case "hafazan":
      return (
        <svg {...common}>
          <path d="M12 6c-1.5-1.4-3.8-2-7-2v14c3.2 0 5.5.6 7 2 1.5-1.4 3.8-2 7-2V4c-3.2 0-5.5.6-7 2z" />
          <path d="M15.5 8.2a2.6 2.6 0 1 0 1.7 4.4 3.2 3.2 0 0 1-1.7-4.4z" />
        </svg>
      );
    case "amali":
      return (
        <svg {...common}>
          <path d="M5 21V11a7 7 0 0 1 14 0v10" />
          <path d="M3 21h18" />
          <path d="M12 3v3M9.5 12.5a2.5 2.5 0 0 1 5 0" />
        </svg>
      );
    case "tajwid":
      return (
        <svg {...common}>
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" />
        </svg>
      );
    case "huruf":
      return (
        <svg {...common}>
          <text x="12" y="18" textAnchor="middle" fontSize="17" fontWeight="700" fill="currentColor" stroke="none" style={{ fontFamily: "'Noto Naskh Arabic', serif" }}>
            ا
          </text>
        </svg>
      );
    case "silibus":
      return (
        <svg {...common}>
          <path d="M9 6h11M9 12h11M9 18h11" />
          <path d="M4 5.5l1.2 1.2L7.5 4.5M4 11.5l1.2 1.2 2.3-2.2M4 17.5l1.2 1.2 2.3-2.2" />
        </svg>
      );
    case "seni":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="8.5" cy="9" r="1.1" fill="currentColor" stroke="none" />
          <circle cx="15" cy="8" r="1.1" fill="currentColor" stroke="none" />
          <circle cx="16.5" cy="13.5" r="1.1" fill="currentColor" stroke="none" />
          <path d="M12 21c-1 0-1.6-.8-1.6-1.6 0-1.2 1.3-1.7 2.4-2.2.8-.4 1.7-.9 2.7-.9" />
        </svg>
      );
    case "kedai":
      return (
        <svg {...common}>
          <path d="M5 8h14l-1.2 12H6.2L5 8z" />
          <path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" />
        </svg>
      );
    case "mini":
      return (
        <svg {...common}>
          <rect x="3" y="7" width="10" height="13" rx="2" />
          <rect x="11" y="3" width="10" height="13" rx="2" fill="#fff" />
          <path d="M16 6.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z" fill="currentColor" stroke="none" />
        </svg>
      );
    case "dunia":
      return (
        <svg {...common}>
          <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
          <path d="M12 12l8-4.5M12 12L4 7.5M12 12v9" />
        </svg>
      );
    case "mp":
      return (
        <svg {...common}>
          <circle cx="9" cy="8" r="3.2" />
          <path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5S13.9 16 14.5 19" />
          <circle cx="17" cy="9" r="2.4" />
          <path d="M16.2 14.7c2.2.2 3.8 1.6 4.3 4" />
        </svg>
      );
    case "ramadan":
      return (
        <svg {...common}>
          <path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5z" />
          <path d="M17.5 3.5l.6 1.6 1.7.2-1.3 1.1.4 1.7-1.4-1-1.5 1 .4-1.7-1.2-1.1 1.7-.2z" fill="currentColor" stroke="none" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
  }
}

// ── Skrin intro: pintu Masjid Nabawi terbuka, kemudian salam ───────────────
// The ornate bronze doors of Masjid Nabawi slide open (left panel left,
// right panel right, disappearing behind the wall), golden light and the
// Green Dome silhouette are revealed, then "السلام عليكم" appears word by
// word (Khat Riq'ah via the .jawi class) — per-word spans only, because
// per-letter spans break Arabic joining and make the greeting look
// misspelled. Then fades out to the main screen. Tap anywhere to skip.
const DOOR_DELAY = 0.7; // s before the doors start opening
const DOOR_TIME = 1.6; // s the doors take to slide fully open

// Silhouette of Masjid Nabawi (Green Dome + minaret) seen through the doors.
function NabawiSilhouette() {
  const ink = "#07332a";
  return (
    <svg viewBox="0 0 240 300" className="h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
      {/* minaret */}
      <rect x="196" y="70" width="10" height="200" fill={ink} />
      <rect x="188" y="118" width="26" height="8" rx="3" fill={ink} />
      <rect x="190" y="168" width="22" height="7" rx="3" fill={ink} />
      <path d="M201 26 L213 70 L189 70 Z" fill={ink} />
      <circle cx="201" cy="20" r="4" fill={ink} />
      {/* Green Dome on its drum, with crescent */}
      <path d="M120 62 C96 92 84 116 82 150 L158 150 C156 116 144 92 120 62 Z" fill={ink} />
      <rect x="80" y="150" width="80" height="16" fill={ink} />
      <path d="M124 34 a10 10 0 1 0 6 18 a12 12 0 1 1 -6 -18 Z" fill={ink} />
      {/* mosque body + small side domes */}
      <rect x="18" y="196" width="204" height="74" fill={ink} />
      <path d="M44 168 C34 182 30 190 30 196 L58 196 C58 190 54 182 44 168 Z" fill={ink} />
      <path d="M164 168 C154 182 150 190 150 196 L178 196 C178 190 174 182 164 168 Z" fill={ink} />
      {/* arched windows glowing from inside */}
      {[52, 84, 116, 148].map((x) => (
        <path key={x} d={`M${x} 262 L${x} 226 A8 10 0 0 1 ${x + 16} 226 L${x + 16} 262 Z`} fill="#f7d774" opacity="0.9" />
      ))}
    </svg>
  );
}

// One bronze door panel with a star-pattern inlay, a medallion and a ring
// handle on the edge that meets the other panel.
function NabawiDoor({ side }: { side: "left" | "right" }) {
  const patId = side === "left" ? "doorPatL" : "doorPatR";
  return (
    <div
      className={`absolute top-0 h-full w-[30%] overflow-hidden ${side === "left" ? "intro-door-left left-[20%]" : "intro-door-right right-[20%]"}`}
      style={{
        animationDelay: `${DOOR_DELAY}s`,
        animationDuration: `${DOOR_TIME}s`,
        background: "linear-gradient(180deg, #8a6a1f 0%, #c9a227 34%, #a37f22 62%, #7c5f1a 100%)",
        boxShadow: "inset 0 0 0 3px #6d5313, inset 0 0 22px #00000055",
      }}
      aria-hidden="true"
    >
      <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <pattern id={patId} width="34" height="34" patternUnits="userSpaceOnUse">
            <path
              d="M17 3 L21 13 L31 17 L21 21 L17 31 L13 21 L3 17 L13 13 Z"
              fill="none"
              stroke="#5f470e"
              strokeWidth="1.4"
              opacity="0.55"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patId})`} />
      </svg>
      {/* medallion */}
      <div className="absolute top-[30%] left-1/2 flex h-16 w-16 -translate-x-1/2 items-center justify-center rounded-full border-4 border-[#6d5313] bg-[#b8912a] shadow-[inset_0_0_10px_#00000066]">
        <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
          <path d="M20 3 L24 16 L37 20 L24 24 L20 37 L16 24 L3 20 L16 16 Z" fill="#6d5313" />
        </svg>
      </div>
      {/* ring handle on the meeting edge */}
      <div
        className={`absolute top-[58%] h-10 w-10 rounded-full border-[5px] border-[#5f470e] bg-[#e8c85a] shadow-[0_2px_6px_#00000088,inset_0_0_6px_#00000055] ${side === "left" ? "right-2" : "left-2"}`}
      />
    </div>
  );
}

function IntroSplash({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const doneRef = useRef(false);
  const t = STR.ms;

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hold = reduced ? 600 : 5400;
    const fadeTimer = setTimeout(() => setLeaving(true), hold);
    const doneTimer = setTimeout(() => {
      if (!doneRef.current) {
        doneRef.current = true;
        onDone();
      }
    }, hold + 380);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onDone]);

  const skip = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone();
  };

  const greeting = "السلام عليكم";
  const doorsDone = DOOR_DELAY + DOOR_TIME; // greeting starts as doors finish
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${t.introGreeting} — ${t.introTap}`}
      onClick={skip}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          skip();
        }
      }}
      className={`fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-[var(--accent-dark)] px-6 ${leaving ? "intro-leaving" : ""}`}
    >
      {/* Gate scene: golden interior + Nabawi silhouette behind, bronze
          doors in the middle, wall with an arched opening on top. The
          wrapper clips the doors as they slide out behind the wall. */}
      <div className="intro-fade-up relative h-[300px] w-[min(88vw,400px)] overflow-hidden rounded-b-xl sm:h-[320px]" style={{ animationDelay: "0.1s" }}>
        <div
          className="intro-glow absolute top-0 left-[20%] h-full w-[60%]"
          style={{
            animationDelay: `${DOOR_DELAY}s`,
            animationDuration: `${DOOR_TIME}s`,
            background: "radial-gradient(ellipse 90% 70% at 50% 38%, #ffe9a8 0%, #f3cd6b 52%, #d9a83e 100%)",
          }}
        >
          <NabawiSilhouette />
        </div>
        <NabawiDoor side="left" />
        <NabawiDoor side="right" />
        <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M0 0 H400 V320 H0 Z M80 320 L80 140 A120 120 0 0 1 320 140 L320 320 Z"
            fillRule="evenodd"
            fill="#07332a"
          />
          <path
            d="M80 320 L80 140 A120 120 0 0 1 320 140 L320 320"
            fill="none"
            stroke="#e8a91c"
            strokeWidth="5"
          />
          <rect x="0" y="312" width="400" height="8" fill="#052219" />
        </svg>
      </div>

      <p className="jawi mt-6 text-center text-6xl leading-snug font-bold text-white sm:text-7xl" lang="ms-Arab" aria-hidden="true">
        {/* Animate per WORD, never per letter: Arabic/Jawi letters join
            contextually, so splitting a word into per-letter spans renders
            every letter in its isolated form and the word looks misspelled.
            Letters never join across the space between words, so one span
            per word keeps the shaping (and the lam-alif ligatures) intact. */}
        {greeting.split(" ").map((word, i) => (
          <span key={i}>
            {i > 0 ? " " : null}
            <span className="intro-letter" style={{ animationDelay: `${doorsDone + 0.15 + i * 0.45}s` }}>
              {word}
            </span>
          </span>
        ))}
      </p>
      <p className="sr-only">{greeting}</p>
      <p className="font-display intro-fade-up mt-3 text-2xl font-bold text-[var(--gold)]" style={{ animationDelay: `${doorsDone + 1.2}s` }}>
        {t.introGreeting}
      </p>
      <p className="intro-fade-up mt-10 animate-pulse text-sm font-semibold text-emerald-100/80" style={{ animationDelay: `${doorsDone + 1.6}s` }}>
        {t.introTap}
      </p>
    </div>
  );
}

// ── Skrin log masuk / daftar ────────────────────────────────────────────────
function AuthScreen({ onDone }: { onDone: (s: Session, chosenLang: Lang | null) => void }) {
  const [lang, setLang] = useState<Lang>("ms");
  const [langTouched, setLangTouched] = useState(false);
  const t = STR[lang];
  const [tab, setTab] = useState<"login" | "daftar">("login");
  const [remembered] = useState(loadRemembered);
  const [username, setUsername] = useState(remembered?.username ?? "");
  const [password, setPassword] = useState(remembered?.password ?? "");
  const [remember, setRemember] = useState(remembered !== null);
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showPw, setShowPw] = useState(false);

  const persistRemember = () => {
    if (remember) {
      storageSet(REMEMBER_KEY, JSON.stringify({ username: username.trim(), password }));
    } else {
      storageRemove(REMEMBER_KEY);
    }
  };

  const login = useMutation({
    mutationFn: async () => await api.login({ username: username.trim(), password }),
    onSuccess: (s) => {
      storageSet(TOKEN_KEY, s.token);
      persistRemember();
      onDone(s, langTouched ? lang : null);
    },
    onError: (e) => setError(e instanceof Error ? e.message : t.loginFailed),
  });
  const register = useMutation({
    mutationFn: async () =>
      await api.register({ username: username.trim(), password, displayName: displayName.trim() }),
    onSuccess: (s) => {
      storageSet(TOKEN_KEY, s.token);
      persistRemember();
      onDone(s, langTouched ? lang : null);
    },
    onError: (e) => setError(e instanceof Error ? e.message : t.registerFailed),
  });

  const submit = () => {
    setError(null);
    if (!username.trim()) return setError(t.errNoUsername);
    if (!password) return setError(t.errNoPassword);
    if (tab === "daftar" && !displayName.trim()) return setError(t.errNoDisplay);
    if (tab === "daftar" && !checkText(displayName.trim()).ok) return setError(t.nameBlocked);
    if (tab === "login") login.mutate();
    else register.mutate();
  };

  const busy = login.isPending || register.isPending;

  return (
    <div
      className={`mx-auto w-full max-w-md px-4 pb-10 lg:grid lg:max-w-5xl lg:grid-cols-[1.05fr_1fr] lg:items-start lg:gap-6 lg:pt-8 ${lang === "jw" ? "ui-jawi" : ""}`}
      dir={lang === "jw" ? "rtl" : "ltr"}
      lang={lang === "jw" ? "ms-Arab" : lang}
    >
      <div className="mt-4 rounded-3xl bg-[var(--accent-dark)] px-5 py-6 text-center text-white shadow-lg">
        <img
          src={logoJawi}
          alt="Logo Jawi gaya blok 3D"
          className="pop-in mx-auto w-full max-w-[340px] rounded-2xl shadow-md lg:max-w-[460px]"
          width={1920}
          height={1280}
        />
        <h1 className="sr-only">Game Jawi</h1>
        <p className="mt-1 text-sm text-emerald-100">
          {t.tagline}
        </p>
        <p className="jawi mt-3 text-3xl" lang="ms-Arab">بسم الله الرحمن الرحيم</p>
        <div className="mt-4">
          <LangPicker
            dark
            lang={lang}
            onChange={(l) => { setLang(l); setLangTouched(true); }}
          />
        </div>
      </div>

      <div className="mt-5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm lg:mt-4">
        <h2 className="font-display text-center text-2xl font-bold">{tab === "login" ? t.authWelcome : t.authRegisterTitle}</h2>
        <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-[var(--sand)] p-1.5" role="tablist" aria-label="Pilih log masuk atau daftar">
          <button
            role="tab"
            aria-selected={tab === "login"}
            onClick={() => { setTab("login"); setError(null); }}
            className={`font-display rounded-xl px-3 py-2 text-base font-bold ${tab === "login" ? "bg-[var(--accent)] text-white" : "text-[var(--dim)]"}`}
          >
            {t.loginTab}
          </button>
          <button
            role="tab"
            aria-selected={tab === "daftar"}
            onClick={() => { setTab("daftar"); setError(null); }}
            className={`font-display rounded-xl px-3 py-2 text-base font-bold ${tab === "daftar" ? "bg-[var(--accent)] text-white" : "text-[var(--dim)]"}`}
          >
            {t.registerTab}
          </button>
        </div>

        <form
          className="mt-5 space-y-4"
          onSubmit={(e) => { e.preventDefault(); submit(); }}
        >
          {tab === "daftar" && (
            <div>
              <label htmlFor="displayName" className="text-sm font-semibold">{t.displayName}</label>
              <input
                id="displayName"
                {...FIELDS.register.displayName}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={t.displayNamePh}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--border)] bg-white px-3.5 py-3 text-base"
              />
            </div>
          )}
          <div>
            <label htmlFor="username" className="text-sm font-semibold">{t.username}</label>
            <input
              id="username"
              {...FIELDS.register.username}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t.usernamePh}
              autoCapitalize="none"
              autoComplete="username"
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--border)] bg-white px-3.5 py-3 text-base"
            />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-semibold">{t.password}</label>
            <div className="relative mt-1.5">
              <input
                id="password"
                type={showPw ? "text" : "password"}
                {...FIELDS.register.password}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.passwordPh}
                autoComplete={tab === "login" ? "current-password" : "new-password"}
                className="min-h-[48px] w-full rounded-xl border border-[var(--border)] bg-white px-3.5 py-3 pe-14 text-base"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                aria-pressed={showPw}
                aria-label={showPw ? t.hidePassword : t.showPassword}
                title={showPw ? t.hidePassword : t.showPassword}
                className="absolute end-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--dim)] hover:text-[var(--accent)]"
              >
                {showPw ? (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.9A9.8 9.8 0 0 1 12 5.5c6.5 0 10 6.5 10 6.5a17.6 17.6 0 0 1-3.3 3.9M6.6 7.2A16.9 16.9 0 0 0 2 12s3.5 6.5 10 6.5c1.5 0 2.9-.4 4.1-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>
                ) : (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>
                )}
              </button>
            </div>
          </div>
          <label htmlFor="rememberMe" className="flex cursor-pointer items-center gap-2.5 px-0.5 py-1 text-sm font-semibold">
            <input
              id="rememberMe"
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-5 w-5 shrink-0 accent-[var(--accent)]"
            />
            {t.rememberMe}
          </label>
          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="font-display w-full rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white shadow disabled:opacity-60"
          >
            {busy ? t.wait : tab === "login" ? t.loginBtn : t.registerBtn}
          </button>
        </form>
        <p className="mt-3 text-center text-xs text-[var(--dim)]">
          {t.authNote}
        </p>
      </div>
    </div>
  );
}

// ── Sambutan Dinar ala "Royale Kingdoms" bila jawapan betul ───────────────
// The big-reward moment from casual match-3 games, played over the question
// card the instant a practice answer is marked correct — but the prize on
// show is the game's own currency, not stars: rotating golden rays and a
// halo flare up, then three chunky gold Dinar coins (stamped د) slam in ONE
// BY ONE (left, centre, right — centre biggest), flipping as they land with
// an elastic squash bounce, a shockwave ring, a burst of sparkles and a few
// mini Dinar coins popping away; the card gives one quick shake on the
// first thud. The coins then stay on show, bobbing and twinkling, until the
// next question. Sparkle/coin directions are pseudo-random from the
// question index.

// One big gold Dinar coin: radial gold face, raised rim, inner ring and the
// د stamp in the middle, with a glossy highlight. SVG so it stays crisp at
// celebration size; the bob animation rides on the shared rk-star-inner
// class so it moves exactly like the piece it belongs to.
function DinarCoinSvg({ size, uid, bobDelay }: { size: number; uid: number; bobDelay: string }) {
  return (
    <svg className="rk-star-inner" width={size} height={size} viewBox="0 0 120 120" style={{ animationDelay: bobDelay }}>
      <defs>
        <radialGradient id={`rkCoin${uid}`} cx="0.36" cy="0.3" r="0.95">
          <stop offset="0%" stopColor="#ffec99" />
          <stop offset="38%" stopColor="#ffd43b" />
          <stop offset="74%" stopColor="#e8a91c" />
          <stop offset="100%" stopColor="#c07f10" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="55" fill={`url(#rkCoin${uid})`} stroke="#9a6206" strokeWidth="4" />
      <circle cx="60" cy="60" r="45" fill="none" stroke="#a86e0a" strokeWidth="2.5" opacity="0.75" />
      <circle cx="60" cy="60" r="45" fill="none" stroke="#ffec99" strokeWidth="1.2" opacity="0.6" transform="translate(0 1.5)" />
      <text
        x="60"
        y="82"
        textAnchor="middle"
        fontSize="52"
        fontWeight="700"
        fill="#7c5f1a"
        style={{ fontFamily: "'Noto Naskh Arabic', 'Scheherazade New', serif" }}
      >
        د
      </text>
      <ellipse cx="42" cy="34" rx="17" ry="9" fill="#ffffff" opacity="0.45" transform="rotate(-24 42 34)" />
    </svg>
  );
}

function CelebrationBurst({ seed }: { seed: number }) {
  const fx = useMemo(() => {
    let s = seed * 9301 + 49297;
    const rnd = () => {
      s = (s * 233280 + 9301) % 233280;
      return (s % 1000) / 1000;
    };
    const sparkColors = ["#ffc300", "#ffd60a", "#fff3b0", "#ffb703", "#ffe169"];
    return [0, 1, 2].map((star) => ({
      sparks: Array.from({ length: 9 }, (_, i) => {
        const ang = (i / 9) * Math.PI * 2 + rnd() * 0.6;
        const dist = 58 + rnd() * 55;
        return {
          id: `sp${star}-${i}`,
          dx: Math.round(Math.cos(ang) * dist),
          dy: Math.round(Math.sin(ang) * dist * 0.82),
          rot: Math.round(rnd() * 160 - 80),
          size: 13 + Math.round(rnd() * 13),
          color: sparkColors[Math.floor(rnd() * sparkColors.length)] ?? "#ffd60a",
        };
      }),
      coins: Array.from({ length: 3 }, (_, i) => {
        const ang = Math.PI * (0.2 + rnd() * 0.6) + (i - 1) * 0.5;
        const dist = 62 + rnd() * 42;
        return {
          id: `cn${star}-${i}`,
          dx: Math.round(Math.cos(ang) * dist * (i === 1 ? 0.3 : 1)),
          dy: Math.round(-Math.abs(Math.sin(ang)) * dist - 14),
          size: 20 + Math.round(rnd() * 8),
        };
      }),
      twinkles: Array.from({ length: 3 }, (_, i) => ({
        id: `tw${star}-${i}`,
        left: 6 + rnd() * 82,
        top: -8 + rnd() * 62,
        size: 13 + Math.round(rnd() * 10),
        delay: rnd() * 1.4,
      })),
    }));
  }, [seed]);

  // Left, centre (biggest, lands in the middle beat), right.
  const heroCoins = [
    { size: 88, delay: 0.18, ring: 104 },
    { size: 118, delay: 0.56, ring: 138 },
    { size: 88, delay: 0.94, ring: 104 },
  ];
  return (
    <div className="rk-stage pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
      <div className="rk-rays" />
      <div className="rk-halo" />
      <div className="rk-row absolute inset-x-0 top-[34px] flex items-start justify-center gap-1.5">
        {heroCoins.map((st, i) => {
          const f = fx[i] ?? { sparks: [], coins: [], twinkles: [] };
          return (
            <span key={i} className="rk-star" style={{ animationDelay: `${st.delay}s`, width: st.size, height: st.size }}>
              <DinarCoinSvg size={st.size} uid={i} bobDelay={`${i * 0.35}s`} />
              <span
                className="rk-ring"
                style={{ width: st.ring, height: st.ring, animationDelay: `${st.delay + 0.22}s` }}
              />
              {f.sparks.map((sp) => (
                <span
                  key={sp.id}
                  className="rk-spark"
                  style={
                    {
                      fontSize: sp.size,
                      color: sp.color,
                      animationDelay: `${st.delay + 0.24}s`,
                      "--dx": `${sp.dx}px`,
                      "--dy": `${sp.dy}px`,
                      "--rot": `${sp.rot}deg`,
                    } as CSSProperties
                  }
                >
                  ✦
                </span>
              ))}
              {f.coins.map((cn) => (
                <span
                  key={cn.id}
                  className="rk-coin"
                  style={
                    {
                      width: cn.size,
                      height: cn.size,
                      fontSize: Math.round(cn.size * 0.52),
                      animationDelay: `${st.delay + 0.26}s`,
                      "--dx": `${cn.dx}px`,
                      "--dy": `${cn.dy}px`,
                    } as CSSProperties
                  }
                >
                  د
                </span>
              ))}
              {f.twinkles.map((tw) => (
                <span
                  key={tw.id}
                  className="rk-twinkle"
                  style={{ left: `${tw.left}%`, top: tw.top, fontSize: tw.size, animationDelay: `${1.5 + tw.delay}s` }}
                >
                  ✦
                </span>
              ))}
            </span>
          );
        })}
      </div>
    </div>
  );
}

// ── Enjin kuiz ──────────────────────────────────────────────────────────────
interface QuizItem {
  q: Question;
  section?: string;
  marks: number;
}

interface AnswerState {
  mcq?: number;
  susun?: number[];
  type?: string;
}

export interface QuizResult {
  correctMarks: number;
  totalMarks: number;
  correctCount: number;
  totalCount: number;
}

function isCorrect(q: Question, a: AnswerState | undefined, shuffledTiles: string[]): boolean {
  if (!a) return false;
  if (q.kind === "mcq") return a.mcq === q.answer;
  if (q.kind === "susun") {
    if (!a.susun || a.susun.length !== q.tiles.length) return false;
    return a.susun.every((tileIdx, i) => shuffledTiles[tileIdx] === q.tiles[i]);
  }
  return (a.type ?? "").trim().toLowerCase() === q.answerText.trim().toLowerCase();
}

function QuizPlayer({
  title,
  subtitle,
  items,
  exam = false,
  timeLimitSec,
  onFinish,
  onQuit,
  lang,
}: {
  title: string;
  subtitle?: string;
  items: QuizItem[];
  exam?: boolean;
  timeLimitSec?: number;
  onFinish: (r: QuizResult) => void;
  onQuit: () => void;
  lang: Lang;
}) {
  const t = STR[lang];
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<(AnswerState | null)[]>(() => items.map(() => null));
  const [checked, setChecked] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(timeLimitSec ?? null);
  const finishedRef = useRef(false);
  const gradedRef = useRef(-1);

  const item = items[idx];
  const q = item?.q;

  const shuffledTiles = useMemo(() => {
    if (!q || q.kind !== "susun") return [];
    return shuffled(q.tiles, idx + 7);
  }, [q, idx]);

  const finish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    let correctMarks = 0;
    let totalMarks = 0;
    let correctCount = 0;
    items.forEach((it, i) => {
      totalMarks += it.marks;
      const tiles = it.q.kind === "susun" ? shuffled(it.q.tiles, i + 7) : [];
      if (isCorrect(it.q, answers[i] ?? undefined, tiles)) {
        correctMarks += it.marks;
        correctCount += 1;
      }
    });
    onFinish({ correctMarks, totalMarks, correctCount, totalCount: items.length });
  };

  useEffect(() => {
    if (secondsLeft === null) return;
    if (secondsLeft <= 0) {
      finish();
      return;
    }
    const t = setTimeout(() => setSecondsLeft((s) => (s === null ? s : s - 1)), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft]);

  if (!item || !q) return null;
  const ans: AnswerState = answers[idx] ?? {};
  const setAns = (patch: AnswerState) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[idx] = { ...(prev[idx] ?? {}), ...patch };
      return next;
    });
  };

  const answered =
    q.kind === "mcq"
      ? ans.mcq !== undefined
      : q.kind === "susun"
        ? (ans.susun?.length ?? 0) === q.tiles.length
        : (ans.type ?? "").trim().length > 0;

  const correctNow = isCorrect(q, ans, shuffledTiles);
  const isLast = idx === items.length - 1;

  // Islamic sound effects: the moment a practice answer is graded, play
  // the hijaz correct motif or the gentle wrong phrase (once per question).
  // The UPKK exam simulation stays silent, like the real paper.
  useEffect(() => {
    if (exam || !checked || gradedRef.current === idx) return;
    gradedRef.current = idx;
    if (correctNow) sfxCorrect();
    else sfxWrong();
  }, [checked, correctNow, exam, idx]);

  const next = () => {
    if (isLast) finish();
    else {
      setIdx(idx + 1);
      setChecked(false);
    }
  };

  const mm = secondsLeft !== null ? Math.floor(secondsLeft / 60) : 0;
  const ss = secondsLeft !== null ? secondsLeft % 60 : 0;

  return (
    <div
      className={`mx-auto w-full max-w-2xl px-4 pb-10 lg:max-w-4xl lg:px-6 ${lang === "jw" ? "ui-jawi" : ""}`}
      dir={lang === "jw" ? "rtl" : "ltr"}
      lang={lang === "jw" ? "ms-Arab" : lang}
    >
      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          onClick={onQuit}
          aria-label={t.quitAria}
          className="rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-sm font-bold text-[var(--dim)]"
        >
          {t.quit}
        </button>
        <div className="text-center">
          <p className="font-display text-lg leading-tight font-bold">{title}</p>
          {subtitle && <p className="text-xs text-[var(--dim)]">{subtitle}</p>}
        </div>
        {secondsLeft !== null ? (
          <span
            aria-label={t.timeLeftAria}
            className={`rounded-xl px-3 py-2 font-mono text-sm font-bold ${secondsLeft < 300 ? "bg-red-100 text-red-700" : "bg-[var(--sand)] text-[var(--text)]"}`}
          >
            {mm}:{String(ss).padStart(2, "0")}
          </span>
        ) : (
          <span className="rounded-xl bg-[var(--sand)] px-3 py-2 text-sm font-bold">
            {idx + 1}/{items.length}
          </span>
        )}
      </div>

      <div className="mt-3 h-3 overflow-hidden rounded-full bg-[var(--sand)]" role="progressbar" aria-valuenow={idx + 1} aria-valuemin={1} aria-valuemax={items.length} aria-label={t.progressAria}>
        <div
          className="h-full rounded-full bg-[var(--grass)] transition-all"
          style={{ width: `${((idx + 1) / items.length) * 100}%` }}
        />
      </div>

      {item.section && (
        <p className="font-display mt-4 inline-block rounded-full bg-[var(--accent-dark)] px-3 py-1 text-sm font-bold text-white">
          {item.section} · {item.marks} {t.marksWord}
        </p>
      )}

      <div key={idx} className="pop-in relative mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
        <p className="text-lg font-semibold">{q.prompt}</p>
        {q.kind !== "susun" && "passage" in q && q.passage && (
          <p
            className={`mt-3 rounded-2xl bg-[var(--sand)] px-4 py-3 leading-relaxed ${/[\u0600-\u06FF]/.test(q.passage) ? "jawi-baca text-2xl" : "text-base"}`}
            dir={/[\u0600-\u06FF]/.test(q.passage) ? "rtl" : "ltr"}
            lang={/[\u0600-\u06FF]/.test(q.passage) ? "ms-Arab" : undefined}
          >
            {q.passage}
          </p>
        )}
        {q.kind !== "susun" && "jawi" in q && q.jawi && (
          <p className="jawi-baca mt-3 text-center text-6xl" lang="ms-Arab">{q.jawi}</p>
        )}

        {q.kind === "mcq" && (
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {q.options.map((opt, i) => {
              const selected = ans.mcq === i;
              let cls = "border-[var(--border)] bg-white";
              if (checked) {
                if (i === q.answer) cls = "border-green-500 bg-green-50";
                else if (selected) cls = "border-red-400 bg-red-50";
              } else if (selected) cls = "border-[var(--accent)] bg-emerald-50";
              return (
                <button
                  key={i}
                  disabled={checked}
                  onClick={() => {
                    // Tap sound synchronously inside the gesture: this is
                    // what creates/unlocks the AudioContext on iOS, so the
                    // grading effect's correct/wrong motif can be heard.
                    if (!exam) sfxTap();
                    setAns({ mcq: i });
                    if (!exam) setChecked(true);
                  }}
                  aria-pressed={selected}
                  className={`rounded-2xl border-2 px-4 py-3 text-left font-semibold transition ${cls} ${q.jawiOptions ? "jawi-baca text-center text-3xl" : "text-base"}`}
                  lang={q.jawiOptions ? "ms-Arab" : undefined}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {q.kind === "susun" && (
          <div>
            <div
              dir={q.jawiTiles ? "rtl" : "ltr"}
              className="mt-4 flex min-h-16 flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-[var(--border)] bg-[var(--sand)] px-3 py-3"
              aria-label={t.yourAnswerAria}
            >
              {(ans.susun ?? []).length === 0 && (
                <span className="text-sm text-[var(--dim)]">{t.susunPlaceholder}</span>
              )}
              {(ans.susun ?? []).map((tileIdx, pos) => (
                <button
                  key={pos}
                  disabled={checked}
                  onClick={() =>
                    setAns({ susun: (ans.susun ?? []).filter((_, p) => p !== pos) })
                  }
                  aria-label={t.removeTileAria(shuffledTiles[tileIdx] ?? "")}
                  className={`rounded-xl bg-[var(--accent)] px-3 py-2 font-bold text-white ${q.jawiTiles ? "jawi-baca text-3xl" : "text-base"}`}
                  lang={q.jawiTiles ? "ms-Arab" : undefined}
                >
                  {shuffledTiles[tileIdx]}
                </button>
              ))}
            </div>
            <div dir={q.jawiTiles ? "rtl" : "ltr"} className="mt-3 flex flex-wrap gap-2" aria-label={t.tileChoicesAria}>
              {shuffledTiles.map((tile, tileIdx) => {
                const used = (ans.susun ?? []).includes(tileIdx);
                return (
                  <button
                    key={tileIdx}
                    disabled={used || checked}
                    onClick={() => {
                      if (!exam) sfxTap();
                      const nextTiles = [...(ans.susun ?? []), tileIdx];
                      setAns({ susun: nextTiles });
                      if (!exam && nextTiles.length === q.tiles.length) setChecked(true);
                    }}
                    aria-label={t.pickTileAria(tile)}
                    className={`rounded-xl border-2 border-[var(--border)] bg-white px-3 py-2 font-bold shadow-sm ${used ? "opacity-30" : ""} ${q.jawiTiles ? "jawi-baca text-3xl" : "text-base"}`}
                    lang={q.jawiTiles ? "ms-Arab" : undefined}
                  >
                    {tile}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {q.kind === "type" && (
          <div className="mt-4">
            <label htmlFor="type-answer" className="text-sm font-semibold">{t.typeLabel}</label>
            <input
              id="type-answer"
              value={ans.type ?? ""}
              disabled={checked}
              onChange={(e) => setAns({ type: e.target.value })}
              onBlur={() => {
                if (!exam && (ans.type ?? "").trim().length > 0) setChecked(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (!exam && (ans.type ?? "").trim().length > 0) setChecked(true);
                }
              }}
              placeholder={t.typePlaceholder}
              autoCapitalize="none"
              className="mt-1 w-full rounded-xl border-2 border-[var(--border)] bg-white px-3 py-3 text-lg"
            />
          </div>
        )}

        {checked && !exam && (
          <div className={`mt-4 rounded-2xl px-4 py-3 ${correctNow ? "bg-green-50 text-green-900" : "bg-red-50 text-red-900"}`} role="status">
            <p className="font-display text-lg font-bold">{correctNow ? t.correctMsg : t.wrongMsg}</p>
            {!correctNow && (
              <p className="mt-1 text-sm font-semibold">
                {t.correctAnswerLabel}{" "}
                {q.kind === "mcq" ? (
                  <span className={q.jawiOptions ? "jawi-baca text-2xl" : undefined} lang={q.jawiOptions ? "ms-Arab" : undefined}>
                    {q.options[q.answer] ?? ""}
                  </span>
                ) : q.kind === "susun" ? (
                  <span
                    className={q.jawiTiles ? "jawi-baca text-2xl" : undefined}
                    dir={q.jawiTiles ? "rtl" : undefined}
                    lang={q.jawiTiles ? "ms-Arab" : undefined}
                  >
                    {q.tiles.join(" ")}
                  </span>
                ) : (
                  <span>{q.answerText}</span>
                )}
              </p>
            )}
            <p className="mt-0.5 text-sm">{q.explain}</p>
          </div>
        )}
        {checked && !exam && correctNow && <CelebrationBurst key={idx} seed={idx + 5} />}
      </div>

      <div className="mt-4">
        {(exam || checked) && (
          <button
            onClick={next}
            disabled={exam && !answered}
            className="font-display w-full rounded-2xl bg-[var(--accent)] px-4 py-3.5 text-lg font-bold text-white shadow disabled:opacity-50"
          >
            {isLast ? t.finishBtn : t.nextBtn}
          </button>
        )}
      </div>
    </div>
  );
}

// ── Bina set soalan ─────────────────────────────────────────────────────────
function levelItems(locIdx: number): QuizItem[] {
  const loc = LOCATIONS[locIdx];
  if (!loc) return [];
  const inYear = locIdx % 4;
  const pool = QUESTIONS[loc.year] ?? [];
  return pool.slice(inYear * 6, inYear * 6 + 6).map((q) => ({ q, marks: 1 }));
}

function buildExamItems(lang: Lang): QuizItem[] {
  const t = STR[lang];
  const items: QuizItem[] = [];
  const sec = (q: Question, section: string, marks: number) => items.push({ q, section, marks });
  (QUESTIONS[1] ?? []).slice(0, 5).forEach((q) => sec(q, t.secA, 2));
  [...(QUESTIONS[3] ?? []).slice(0, 4), ...(QUESTIONS[4] ?? []).slice(0, 3), ...(QUESTIONS[5] ?? []).slice(0, 3)]
    .forEach((q) => sec(q, t.secB, 1));
  [...(QUESTIONS[3] ?? []).slice(4, 6), ...(QUESTIONS[4] ?? []).slice(3, 5), ...(QUESTIONS[5] ?? []).slice(3, 4)]
    .forEach((q) => sec(q, t.secC, 3));
  const d0 = EXAM_EXTRA[0]; const d1 = EXAM_EXTRA[1]; const d2 = EXAM_EXTRA[2];
  const d3 = (QUESTIONS[5] ?? [])[20]; const d4 = EXAM_EXTRA[3];
  if (d0) sec(d0, t.secD, 5);
  if (d1) sec(d1, t.secD, 5);
  if (d2) sec(d2, t.secD, 5);
  if (d3) sec(d3, t.secD, 5);
  if (d4) sec(d4, t.secD, 5);
  const e0 = EXAM_EXTRA[4]; const e1 = EXAM_EXTRA[5]; const e2 = EXAM_EXTRA[6];
  if (e0) sec(e0, t.secE, 4);
  if (e1) sec(e1, t.secE, 3);
  if (e2) sec(e2, t.secE, 3);
  return items;
}

function LockBadge({ lang = "ms" }: { lang?: Lang }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#495057] px-2.5 py-1 text-xs font-bold text-white">
      <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 1 1 6 0v3H9z" />
      </svg>
      {STR[lang].lockedBadge}
    </span>
  );
}

// ── Aplikasi utama ──────────────────────────────────────────────────────────
type View = "peta" | "cuti" | "masjid" | "akhlak" | "tiru" | "latih" | "hafazan" | "amali" | "tajwid" | "seni" | "ai" | "laporan" | "kedai" | "huruf" | "silibus" | "mini" | "dunia" | "mp" | "ramadan";
type Playing = { type: "level"; locIdx: number } | { type: "exam" } | null;
type ResultState =
  | { type: "level"; locIdx: number; result: QuizResult; starsEarned: number; coinsEarned: number }
  | { type: "exam"; result: QuizResult }
  | null;

export function App() {
  const queryClient = useQueryClient();
  const [showIntro, setShowIntro] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [booted, setBooted] = useState(false);
  const [view, setView] = useState<View>("peta");
  const [moreOpen, setMoreOpen] = useState(false);
  const [simActive, setSimActive] = useState(false);
  const [latihJump, setLatihJump] = useState<{ subject: string; topic: string } | null>(null);
  const [simResume, setSimResume] = useState(false);
  const [hafazanJump, setHafazanJump] = useState<string | undefined>(undefined);
  const [seniJump, setSeniJump] = useState<{ tab: "mewarna" | "lukis"; pageId?: string } | null>(null);
  const [miniJump, setMiniJump] = useState<MiniGameId | null>(null);
  const [playing, setPlaying] = useState<Playing>(null);
  const [result, setResult] = useState<ResultState>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [soundMuted, setSoundMutedState] = useState<boolean>(() => isSoundMuted());

  const toggleSound = () => {
    const nextMuted = !soundMuted;
    setSoundMuted(nextMuted);
    setSoundMutedState(nextMuted);
    if (!nextMuted) sfxTap();
  };

  const savedToken = storageGet(TOKEN_KEY);
  const stateQuery = useQuery({
    queryKey: ["session-state", savedToken],
    queryFn: () => api.getState({ token: savedToken ?? "" }),
    enabled: !!savedToken && !session,
    retry: false,
  });

  useEffect(() => {
    if (stateQuery.data && !session) setSession(stateQuery.data);
    if (stateQuery.isError) storageRemove(TOKEN_KEY);
    if (!savedToken || stateQuery.isSuccess || stateQuery.isError) setBooted(true);
  }, [stateQuery.data, stateQuery.isError, stateQuery.isSuccess, savedToken, session]);

  // Pautan dalam dari laman utama: game.html#cuti / #seni / #ai dan
  // Permainan Mini: #mini, #mini-padan, #mini-susun, #mini-teka, #mini-kira.
  // Hash yang sama tidak digunakan semula supaya navigasi manual pemain
  // tidak dilompatkan kembali apabila sesi disimpan.
  const appliedHashRef = useRef<string | null>(null);
  useEffect(() => {
    if (!session) return;
    const applyHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (hash === appliedHashRef.current) return;
      appliedHashRef.current = hash;
      if (hash === "cuti" || hash === "seni" || hash === "ai" || hash === "dunia" || hash === "mp" || hash === "ramadan") setView(hash);
      else if (hash === "mini") {
        setMiniJump(null);
        setView("mini");
      } else if (hash.startsWith("mini-")) {
        const game = hash.slice("mini-".length);
        if (game === "padan" || game === "susun" || game === "teka" || game === "kira") {
          setMiniJump(game);
          setView("mini");
        }
      }
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, [session]);

  // Sheet "Lagi" (mobile): Escape menutup, latar tidak boleh diskrol.
  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [moreOpen]);

  const goView = (v: View) => {
    if (v === "mini") setMiniJump(null);
    setView(v);
    setMoreOpen(false);
  };

  const saveMutation = useMutation({
    mutationFn: async (p: Progress) => {
      const token = storageGet(TOKEN_KEY);
      if (!token) throw new Error("Sesi tamat.");
      return await api.saveProgress({ token, progress: p });
    },
    onError: () => setSaveError(STR[session?.progress.lang ?? "ms"].saveError),
    onSuccess: () => setSaveError(null),
  });

  const persist = (next: Progress) => {
    setSession((s) => (s ? { ...s, progress: next } : s));
    saveMutation.mutate(next);
  };

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const token = storageGet(TOKEN_KEY);
      if (token) return await api.logout({ token });
      return { ok: true as const };
    },
    onSettled: () => {
      storageRemove(TOKEN_KEY);
      setSession(null);
      setPlaying(null);
      setResult(null);
      setView("peta");
      queryClient.clear();
    },
  });

  const handleAuthDone = (s: Session, chosenLang: Lang | null) => {
    setSession(s);
    if (chosenLang && chosenLang !== s.progress.lang) {
      const next: Progress = { ...s.progress, lang: chosenLang };
      setSession({ ...s, progress: next });
      saveMutation.mutate(next);
    }
  };

  const intro = showIntro ? <IntroSplash onDone={() => setShowIntro(false)} /> : null;

  // Bismillah masa baru main (v1.7.1): sekali setiap sesi, selepas intro.
  const [showBismillah, setShowBismillah] = useState<boolean>(() => shouldShowBismillah());
  const bismillahCard =
    showBismillah && !showIntro ? (
      <BismillahCard
        lang={session?.progress.lang ?? "ms"}
        onDone={() => {
          markBismillahShown();
          setShowBismillah(false);
        }}
      />
    ) : null;

  if (!booted || (savedToken && !session && stateQuery.isPending)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)]">
        {intro}
        <p className="font-display text-lg font-bold text-[var(--dim)]">{STR.ms.loading}</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        {intro}
        <SafeAreaTopScrim backgroundColor="var(--bg)" />
        <AuthScreen onDone={handleAuthDone} />
      </div>
    );
  }

  const progress = session.progress;
  const lang = progress.lang;
  const t = STR[lang];
  const starsTotal = totalStars(progress);
  const examUnlocked = starsTotal >= 12;

  const finishLevel = (locIdx: number, r: QuizResult) => {
    const loc = LOCATIONS[locIdx];
    if (!loc) return;
    const pct = r.totalCount > 0 ? r.correctCount / r.totalCount : 0;
    const starsEarned = pct >= 0.8 ? 3 : pct >= 0.6 ? 2 : pct >= 0.4 ? 1 : 0;
    const oldStars = progress.stars[loc.id] ?? 0;
    const newStars = Math.max(oldStars, starsEarned);
    const coinsEarned = r.correctCount * 10 + Math.max(0, newStars - oldStars) * 15;
    const next: Progress = {
      ...progress,
      coins: progress.coins + coinsEarned,
      stars: { ...progress.stars, [loc.id]: newStars },
    };
    persist(next);
    setPlaying(null);
    setResult({ type: "level", locIdx, result: r, starsEarned: newStars, coinsEarned });
    sfxComplete();
  };

  const finishExam = (r: QuizResult) => {
    const coinsEarned = r.correctMarks;
    const next: Progress = {
      ...progress,
      coins: progress.coins + coinsEarned,
      bestExam: Math.max(progress.bestExam ?? 0, r.correctMarks),
    };
    persist(next);
    setPlaying(null);
    setResult({ type: "exam", result: r });
    sfxComplete();
  };

  // ── Skrin bermain ──
  if (playing?.type === "level") {
    const loc = LOCATIONS[playing.locIdx];
    if (loc) {
      return (
        <div className="min-h-screen bg-[var(--bg)]">
          <SafeAreaTopScrim backgroundColor="var(--bg)" />
          <QuizPlayer
            title={`${loc.name}`}
            subtitle={t.levelSubtitle(loc.year, t.yearTitles[loc.year] ?? "")}
            items={levelItems(playing.locIdx)}
            onFinish={(r) => finishLevel(playing.locIdx, r)}
            onQuit={() => setPlaying(null)}
            lang={lang}
          />
        </div>
      );
    }
  }
  if (playing?.type === "exam") {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        <SafeAreaTopScrim backgroundColor="var(--bg)" />
        <QuizPlayer
          title={t.examTitle}
          subtitle={t.examSubtitle}
          items={buildExamItems(lang)}
          exam
          timeLimitSec={75 * 60}
          onFinish={finishExam}
          onQuit={() => setPlaying(null)}
          lang={lang}
        />
      </div>
    );
  }

  // ── Skrin keputusan ──
  if (result?.type === "level") {
    const loc = LOCATIONS[result.locIdx];
    return (
      <div
        className={`min-h-screen bg-[var(--bg)] ${lang === "jw" ? "ui-jawi" : ""}`}
        dir={lang === "jw" ? "rtl" : "ltr"}
        lang={lang === "jw" ? "ms-Arab" : lang}
      >
        <SafeAreaTopScrim backgroundColor="var(--bg)" />
        <div className="mx-auto w-full max-w-md px-4 pb-10 sm:max-w-lg lg:max-w-xl">
          <div className="pop-in mt-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-sm">
            <MosqueIcon color={loc?.color ?? "#0e7a4f"} size={84} />
            <h2 className="font-display mt-2 text-2xl font-bold">{loc?.name}</h2>
            <p className="text-sm text-[var(--dim)]">{loc?.place}</p>
            <div className="mt-3">
              <Stars n={result.starsEarned} size={34} lang={lang} />
            </div>
            <p className="mt-2 text-base font-semibold">
              {t.correctOf(result.result.correctCount, result.result.totalCount)}
            </p>
            <p className="font-display mt-1 text-lg font-bold text-[var(--gold)]">
              {t.coinsPlus(result.coinsEarned)}
            </p>
            <p className="mt-3 rounded-2xl bg-[var(--sand)] px-4 py-3 text-sm leading-relaxed">
              {loc?.fact}
            </p>
            {result.starsEarned === 0 && (
              <p className="mt-3 text-sm font-medium text-[var(--coral)]">
                {t.needStar}
              </p>
            )}
            <div className="mt-5 grid gap-2">
              <button
                onClick={() => { setResult(null); setPlaying({ type: "level", locIdx: result.locIdx }); }}
                className="font-display rounded-2xl bg-[var(--gold)] px-4 py-3 text-lg font-bold text-[#4a3200]"
              >
                {t.playAgain}
              </button>
              <button
                onClick={() => setResult(null)}
                className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white"
              >
                {t.backToMap}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (result?.type === "exam") {
    const m = result.result.correctMarks;
    const grade = m >= 60 ? t.grade1 : m >= 50 ? t.grade2 : m >= 40 ? t.grade3 : t.grade4;
    return (
      <div
        className={`min-h-screen bg-[var(--bg)] ${lang === "jw" ? "ui-jawi" : ""}`}
        dir={lang === "jw" ? "rtl" : "ltr"}
        lang={lang === "jw" ? "ms-Arab" : lang}
      >
        <SafeAreaTopScrim backgroundColor="var(--bg)" />
        <div className="mx-auto w-full max-w-md px-4 pb-10 sm:max-w-lg lg:max-w-xl">
          <div className="pop-in mt-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-sm">
            <p className="font-display text-lg font-bold text-[var(--dim)]">{t.examResultTitle}</p>
            <p className="font-display mt-2 text-6xl font-bold text-[var(--accent)]">{m}<span className="text-2xl text-[var(--dim)]">/70</span></p>
            <p className="font-display mt-1 text-xl font-bold">{grade}</p>
            <p className="mt-2 text-sm text-[var(--dim)]">
              {t.examCorrectLine(result.result.correctCount, result.result.totalCount, m)}
            </p>
            {progress.bestExam !== null && (
              <p className="mt-1 text-sm font-semibold">{t.bestScore(progress.bestExam)}</p>
            )}
            <p className="mt-3 rounded-2xl bg-[var(--sand)] px-4 py-3 text-sm leading-relaxed">
              {t.examNote}
            </p>
            <div className="mt-5 grid gap-2">
              <button
                onClick={() => { setResult(null); setPlaying({ type: "exam" }); }}
                className="font-display rounded-2xl bg-[var(--gold)] px-4 py-3 text-lg font-bold text-[#4a3200]"
              >
                {t.tryAgain}
              </button>
              <button
                onClick={() => setResult(null)}
                className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white"
              >
                {t.backToMap}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentIdx = LOCATIONS.findIndex((loc, i) => {
    const unlocked = i === 0 || (progress.stars[LOCATIONS[i - 1]?.id ?? ""] ?? 0) >= 1;
    return unlocked && (progress.stars[loc.id] ?? 0) < 3;
  });

  return (
    <div
      className={`min-h-screen bg-[var(--bg)] ${lang === "jw" ? "ui-jawi" : ""}`}
      dir={lang === "jw" ? "rtl" : "ltr"}
      lang={lang === "jw" ? "ms-Arab" : lang}
    >
      {intro}
      {/* HUD */}
      <header className="gj-topbar sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--bg)]/95 pt-safe backdrop-blur">
        <div className="gj-topbar-row mx-auto flex w-full max-w-3xl items-center gap-2 px-3 py-2 lg:max-w-6xl lg:px-6">
          <div className="gj-topbar-avatar avatar-bob shrink-0">
            <Avatar skin={progress.avatar.skin} baju={bajuColor(progress.avatar.baju, progress.owned)} kepala={progress.avatar.kepala} size={34} lang={lang} />
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="gj-topbar-name truncate text-sm font-bold">{session.displayName}</p>
            <p className="gj-topbar-username text-xs text-[var(--dim)]">@{session.username}</p>
          </div>
          <span className="gj-chip rounded-full bg-[var(--sand)] px-3 py-1.5 text-sm font-bold" aria-label={t.coinsAria(progress.coins)}>
            <span className="gj-chip-glyph" aria-hidden="true">◉ </span>{progress.coins}
          </span>
          <span className="gj-chip rounded-full bg-[var(--sand)] px-3 py-1.5 text-sm font-bold" aria-label={t.starsAria(starsTotal)}>
            <span className="gj-chip-glyph" aria-hidden="true">★ </span>{starsTotal}
          </span>
          <button
            onClick={toggleSound}
            aria-label={soundMuted ? t.soundUnmuteAria : t.soundMuteAria}
            aria-pressed={!soundMuted}
            className="gj-topbar-btn flex items-center justify-center rounded-full border border-[var(--border)] bg-white px-2.5 py-1.5 text-[var(--dim)]"
          >
            {soundMuted ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none" />
                <line x1="16" y1="9" x2="22" y2="15" />
                <line x1="22" y1="9" x2="16" y2="15" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none" />
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                <path d="M18.4 5.6a9.2 9.2 0 0 1 0 12.8" />
              </svg>
            )}
          </button>
          <button
            onClick={() => logoutMutation.mutate()}
            aria-label={t.logoutAria}
            className="gj-logout rounded-full border border-[var(--border)] bg-white px-3 py-1.5 text-sm font-bold text-[var(--dim)]"
          >
            {t.logout}
          </button>
        </div>
        {/* Navigasi desktop/tablet (>640px): grid penuh kekal seperti asal.
            Pada mobile (≤640px) blok ini disembunyikan oleh CSS dan
            diganti tab bar bawah + sheet "Lagi" (v1.3.4). */}
        <div className="gj-desktop-nav">
        <nav className="mx-auto grid w-full max-w-3xl grid-cols-4 gap-1.5 px-3 pb-2 lg:max-w-6xl lg:px-6" aria-label={t.navAria}>
          {([
            ["peta", t.navPeta],
            ["cuti", t.navCuti],
            ["masjid", t.navMasjid],
            ["akhlak", t.navAkhlak],
            ["tiru", t.navTiru],
            ["latih", t.navLatih],
            ["hafazan", t.navHafazan],
            ["amali", t.navAmali],
            ["tajwid", t.navTajwid],
            ["seni", t.navSeni],
            ["ai", t.navAi],
            ["laporan", t.navLaporan],
            ["kedai", t.navKedai],
            ["huruf", t.navHuruf],
            ["silibus", t.navSilibus],
            ["mini", t.navMini],
            ["dunia", t.navDunia],
            ["mp", t.navMp],
            ["ramadan", t.navRamadan],
          ] as [View, string][]).map(([v, label]) => (
            <button
              key={v}
              onClick={() => { if (v === "mini") setMiniJump(null); setView(v); }}
              aria-pressed={view === v}
              className={`font-display rounded-xl px-2 py-2 text-sm font-bold ${view === v ? "bg-[var(--accent)] text-white" : "bg-white text-[var(--dim)] border border-[var(--border)]"}`}
            >
              {label}
            </button>
          ))}
        </nav>
        <div className="mx-auto w-full max-w-3xl px-3 pb-2.5 lg:max-w-6xl lg:px-6">
          <LangPicker lang={lang} onChange={(l) => persist({ ...progress, lang: l })} />
        </div>
        </div>
      </header>

      {saveError && (
        <p role="alert" className="mx-auto mt-2 w-full max-w-3xl px-3 text-sm font-medium text-red-700 lg:max-w-6xl lg:px-6">{saveError}</p>
      )}

      <main className="gj-main mx-auto w-full max-w-3xl px-3 pb-12 lg:max-w-6xl lg:px-6">
        {view === "peta" && (
          <div className="grid gap-4">
            <DailyQuestCard progress={progress} persist={persist} lang={lang} onOpenCuti={() => setView("cuti")} />
            <RamadanHomeCard progress={progress} persist={persist} lang={lang} onOpen={() => setView("ramadan")} />
            <button
              onClick={() => setView("cuti")}
              className="rounded-3xl bg-emerald-800 p-4 text-left text-white shadow-sm"
            >
              <span className="block text-lg font-black">{t.cutiBannerTitle}</span>
              <span className="mt-1 block text-sm text-emerald-50/90">{t.cutiBannerDesc}</span>
            </button>
            <button
              onClick={() => setView("dunia")}
              className="rounded-3xl bg-gradient-to-r from-sky-500 via-emerald-500 to-amber-400 p-4 text-left text-white shadow-sm"
            >
              <span className="block text-lg font-black">{t.duniaBannerTitle}</span>
              <span className="mt-1 block text-sm text-white/90">{t.duniaBannerDesc}</span>
              <span className="mt-1 block text-xs font-bold text-white/80">{t.duniaLettersHud(progress.dunia.letters.length, 37)} · 🪙 {progress.coins}</span>
            </button>
            <button
              onClick={() => setView("mp")}
              className="rounded-3xl bg-gradient-to-r from-violet-600 via-emerald-600 to-teal-500 p-4 text-left text-white shadow-sm"
            >
              <span className="block text-lg font-black">{t.mpBannerTitle}</span>
              <span className="mt-1 block text-sm text-white/90">{t.mpBannerDesc}</span>
            </button>
            <WorldMap
              progress={progress}
              currentIdx={currentIdx}
              examUnlocked={examUnlocked}
              starsTotal={starsTotal}
              onPlay={(i) => setPlaying({ type: "level", locIdx: i })}
              onExam={() => setPlaying({ type: "exam" })}
              lang={lang}
            />
          </div>
        )}
        {view === "cuti" && (
          <CutiView
            progress={progress}
            persist={persist}
            lang={lang}
            accountName={session.displayName}
            onNavigate={(v) => setView(v as View)}
          />
        )}
        {view === "seni" && (
          <Suspense fallback={<div className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center text-sm text-[var(--dim)]" aria-busy="true">{t.loading}</div>}>
            <SeniView progress={progress} persist={persist} lang={lang} initialTab={seniJump?.tab} initialPage={seniJump?.pageId} />
          </Suspense>
        )}
        {view === "ai" && <ChatView progress={progress} persist={persist} lang={lang} simActive={simActive} />}
        {view === "masjid" && <MasjidView progress={progress} persist={persist} lang={lang} playerName={session.displayName} />}
        {view === "akhlak" && <AkhlakView progress={progress} persist={persist} lang={lang} />}
        {view === "tiru" && <TiruView progress={progress} persist={persist} lang={lang} />}
        {view === "latih" && (
          <LatihView progress={progress} persist={persist} lang={lang} initialSubject={latihJump?.subject} initialTopic={latihJump?.topic} onSimStateChange={setSimActive} resumeSim={simResume} />
        )}
        {view === "hafazan" && <HafazanView progress={progress} persist={persist} lang={lang} initialSurah={hafazanJump} />}
        {view === "amali" && <AmaliView progress={progress} persist={persist} lang={lang} />}
        {view === "tajwid" && <TajwidView progress={progress} persist={persist} lang={lang} />}
        {view === "laporan" && (
          <LaporanView
            progress={progress}
            persist={persist}
            lang={lang}
            playerName={session.displayName}
            starsTotal={starsTotal}
            onJumpTopic={(subject, topic) => {
              setSimResume(false);
              setLatihJump({ subject, topic });
              setView("latih");
            }}
            onResumeCuti={() => setView("cuti")}
            onResumeSim={() => {
              setSimResume(true);
              setView("latih");
            }}
            onJumpHafazan={(surahId) => {
              setHafazanJump(surahId);
              setView("hafazan");
            }}
            onJumpSeni={(tab, pageId) => {
              setSeniJump({ tab, pageId });
              setView("seni");
            }}
            onJumpMini={(game) => {
              setMiniJump(game);
              setView("mini");
            }}
          />
        )}
        {view === "kedai" && <ShopView progress={progress} persist={persist} lang={lang} />}
        {view === "huruf" && <HurufView lang={lang} />}
        {view === "silibus" && <SilibusView lang={lang} />}
        {view === "mini" && (
          <Suspense fallback={<div className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center text-sm text-[var(--dim)]" aria-busy="true">{t.loading}</div>}>
            <MiniHubView progress={progress} persist={persist} lang={lang} initialGame={miniJump} />
          </Suspense>
        )}
        {view === "dunia" && (
          <Suspense
            fallback={
              <div className="fixed inset-0 z-40 flex items-center justify-center bg-gradient-to-b from-sky-300 to-emerald-100 p-4" aria-busy="true">
                <p className="font-display rounded-full border-4 border-white bg-white/90 px-5 py-3 text-lg font-black shadow">{t.duniaLoading}</p>
              </div>
            }
          >
            <DuniaView
              progress={progress}
              persist={persist}
              lang={lang}
              playerName={session.displayName}
              soundMuted={soundMuted}
              onExit={() => setView("peta")}
              onGoLatih={() => setView("latih")}
            />
          </Suspense>
        )}
        {view === "mp" && (
          <Suspense
            fallback={
              <div className="flex items-center justify-center p-8" aria-busy="true">
                <p className="font-display rounded-full border-4 border-emerald-100 bg-white px-5 py-3 text-lg font-black shadow">{t.mpBannerTitle}</p>
              </div>
            }
          >
            <MultiplayerHub lang={lang} />
          </Suspense>
        )}
        {view === "ramadan" && (
          <RamadanView progress={progress} persist={persist} lang={lang} accountName={session.displayName} />
        )}
      </main>
      {view !== "dunia" && <MascotOverlay lang={lang} />}
      {view !== "dunia" && (
        <PrayerAskCard progress={progress} persist={persist} lang={lang} blocked={simActive || playing !== null || result !== null} />
      )}
      {view !== "dunia" && bismillahCard}

      {/* ── Navigasi mobile (≤640px): tab bar bawah + sheet "Lagi" ──
          Disembunyikan sepenuhnya pada desktop/tablet oleh CSS. */}
      {view !== "dunia" && (<nav className="gj-tabbar" aria-label={t.navAria}>
        {([
          ["peta", t.navPeta, t.tabShortPeta],
          ["latih", t.navLatih, t.tabShortLatih],
          ["cuti", t.navCuti, t.tabShortCuti],
          ["ai", t.navAi, t.tabShortAi],
          ["laporan", t.navLaporan, t.tabShortLaporan],
        ] as [View, string, string][]).map(([v, label, shortLabel]) => (
          <button
            key={v}
            type="button"
            onClick={() => goView(v)}
            aria-pressed={view === v}
            aria-current={view === v ? "page" : undefined}
            className={`gj-tab ${view === v ? "gj-tab-active" : ""}`}
          >
            <span className="gj-tab-icon"><NavIcon id={v} /></span>
            <span className="gj-tab-label-full">{label}</span>
            <span className="gj-tab-label-short">{shortLabel}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={moreOpen}
          aria-pressed={moreOpen || (["masjid", "akhlak", "tiru", "hafazan", "amali", "tajwid", "huruf", "silibus", "seni", "kedai", "mini", "dunia", "mp", "ramadan"] as View[]).includes(view)}
          className={`gj-tab ${moreOpen || (["masjid", "akhlak", "tiru", "hafazan", "amali", "tajwid", "huruf", "silibus", "seni", "kedai", "mini", "dunia", "mp", "ramadan"] as View[]).includes(view) ? "gj-tab-active" : ""}`}
        >
          <span className="gj-tab-icon"><NavIcon id="more" /></span>
          <span className="gj-tab-label-full">{t.navMore}</span>
          <span className="gj-tab-label-short">{t.navMore}</span>
        </button>
      </nav>)}

      {moreOpen && (
        <>
          <div className="gj-sheet-backdrop" onClick={() => setMoreOpen(false)} aria-hidden="true" />
          <div className="gj-sheet" role="dialog" aria-modal="true" aria-label={t.navMore}>
            <div className="gj-sheet-head">
              <p className="gj-sheet-title">{t.navMore}</p>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label={t.navSheetClose}
                className="gj-sheet-close"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <h3 className="gj-sheet-group-title">{t.navGroupBelajar}</h3>
            <div className="gj-sheet-grid">
              {([
                ["masjid", t.navMasjid],
                ["akhlak", t.navAkhlak],
                ["tiru", t.navTiru],
                ["hafazan", t.navHafazan],
                ["amali", t.navAmali],
                ["tajwid", t.navTajwid],
                ["huruf", t.navHuruf],
                ["silibus", t.navSilibus],
                ["mini", t.navMini],
                ["dunia", t.navDunia],
                ["mp", t.navMp],
                ["ramadan", t.navRamadan],
              ] as [View, string][]).map(([v, label]) => (
                <Fragment key={v}>
                <button
                  type="button"
                  onClick={() => goView(v)}
                  aria-pressed={view === v}
                  aria-current={view === v ? "page" : undefined}
                  data-icon={v}
                  className={`gj-sheet-item ${view === v ? "gj-sheet-item-active" : ""}`}
                >
                  <span className="gj-sheet-icon"><NavIcon id={v} /></span>
                  <span className="gj-sheet-label">{label}</span>
                </button>
                {v === "ramadan" && (
                  <a key="sekolah" href="sekolah/" data-icon="sekolah" className="gj-sheet-item">
                    <span className="gj-sheet-icon"><NavIcon id="sekolah" /></span>
                    <span className="gj-sheet-label">Misi Pergi Sekolah</span>
                  </a>
                )}
                {v === "hafazan" && (
                  <a key="iqra" href="iqra.html" data-icon="iqra" className="gj-sheet-item">
                    <span className="gj-sheet-icon"><NavIcon id="iqra" /></span>
                    <span className="gj-sheet-label">Iqra 1–6</span>
                  </a>
                )}
                </Fragment>
              ))}
            </div>

            <h3 className="gj-sheet-group-title">{t.navGroupKreatif}</h3>
            <div className="gj-sheet-grid">
              {([
                ["seni", t.navSeni],
                ["kedai", t.navKedai],
              ] as [View, string][]).map(([v, label]) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => goView(v)}
                  aria-pressed={view === v}
                  aria-current={view === v ? "page" : undefined}
                  data-icon={v}
                  className={`gj-sheet-item ${view === v ? "gj-sheet-item-active" : ""}`}
                >
                  <span className="gj-sheet-icon"><NavIcon id={v} /></span>
                  <span className="gj-sheet-label">{label}</span>
                </button>
              ))}
            </div>

            <div className="gj-sheet-lang" style={{ marginTop: 16 }}>
              <LangPicker lang={lang} onChange={(l) => persist({ ...progress, lang: l })} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ── Peta dunia masjid ───────────────────────────────────────────────────────
function WorldMap({
  progress,
  currentIdx,
  examUnlocked,
  starsTotal,
  onPlay,
  onExam,
  lang,
}: {
  progress: Progress;
  currentIdx: number;
  examUnlocked: boolean;
  starsTotal: number;
  onPlay: (i: number) => void;
  onExam: () => void;
  lang: Lang;
}) {
  const t = STR[lang];
  return (
    <div>
      <div className="mt-4 rounded-3xl bg-gradient-to-b from-[#b7e4c7] to-[#95d5b2] px-4 pt-4 pb-2 shadow-inner">
        <p className="font-display text-center text-lg font-bold text-[#07332a]">
          {t.mapTagline}
        </p>
        {[1, 2, 3, 4, 5].map((year) => (
          <section key={year} aria-label={t.yearLabel(year)} className="mt-2">
            <h2 className="font-display mt-4 mb-1 text-center text-base font-bold text-[#14532d]">
              {t.yearLabel(year)} — {t.yearTitles[year]}
            </h2>
            <div className="relative grid gap-x-3 gap-y-10 pt-2 sm:grid-cols-2 xl:grid-cols-4">
              {LOCATIONS.map((loc, i) => {
                if (loc.year !== year) return null;
                const unlocked = i === 0 || (progress.stars[LOCATIONS[i - 1]?.id ?? ""] ?? 0) >= 1;
                const stars = progress.stars[loc.id] ?? 0;
                return (
                  <div key={loc.id} className="relative">
                    {i === currentIdx && (
                      <div className="avatar-bob absolute -top-9 right-2 z-10">
                        <Avatar
                          skin={progress.avatar.skin}
                          baju={bajuColor(progress.avatar.baju, progress.owned)}
                          kepala={progress.avatar.kepala}
                          size={36}
                          lang={lang}
                        />
                      </div>
                    )}
                    <button
                      disabled={!unlocked}
                      onClick={() => onPlay(i)}
                      aria-label={unlocked ? t.playAtAria(loc.name, year) : t.lockedAria(loc.name)}
                      className={`flex w-full items-center gap-3 rounded-3xl border-2 p-3 text-left shadow transition ${
                        unlocked
                          ? "border-white bg-white/95"
                          : "border-transparent bg-white/50 opacity-70 saturate-50"
                      }`}
                    >
                      <span className="shrink-0 rounded-2xl bg-[var(--sand)] p-1.5">
                        <MosqueIcon color={loc.color} size={46} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="font-display block text-base leading-tight font-bold">{loc.name}</span>
                        <span className="block text-xs text-[var(--dim)]">{loc.place}</span>
                        {unlocked ? <Stars n={stars} size={15} lang={lang} /> : <LockBadge lang={lang} />}
                      </span>
                      {unlocked && (
                        <span className="font-display shrink-0 rounded-full bg-[var(--accent)] px-3 py-1.5 text-sm font-bold text-white">
                          {t.playBtn}
                        </span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Mod UPKK */}
      <div className="mt-4 rounded-3xl bg-[var(--accent-dark)] p-5 text-white shadow">
        <p className="font-display text-xl font-bold">{t.upkkCardTitle}</p>
        <p className="mt-1 text-sm text-emerald-100">
          {t.upkkDesc(progress.bestExam)}
        </p>
        {examUnlocked ? (
          <button
            onClick={onExam}
            className="font-display mt-3 w-full rounded-2xl bg-[var(--gold)] px-4 py-3 text-lg font-bold text-[#4a3200]"
          >
            {t.startExam}
          </button>
        ) : (
          <p className="mt-3 rounded-2xl bg-white/10 px-4 py-3 text-sm font-medium">
            {t.upkkLocked(starsTotal)}
          </p>
        )}
      </div>
    </div>
  );
}

// ── Kedai & avatar ──────────────────────────────────────────────────────────
function ShopView({ progress, persist, lang }: { progress: Progress; persist: (p: Progress) => void; lang: Lang }) {
  const t = STR[lang];
  const [msg, setMsg] = useState<string | null>(null);
  const avatar = progress.avatar;

  const buy = (itemId: string, price: number) => {
    if (progress.owned.includes(itemId)) return;
    if (progress.coins < price) {
      setMsg(t.notEnough);
      return;
    }
    persist({ ...progress, coins: progress.coins - price, owned: [...progress.owned, itemId] });
    setMsg(t.boughtMsg);
    sfxCoin();
  };

  const kepalaOptions = [
    { id: "tiada", name: t.noneOpt, color: "" },
    ...SHOP_ITEMS.filter((i) => i.slot === "kepala" && progress.owned.includes(i.id)).map((i) => ({ id: i.id, name: i.name, color: i.color })),
  ];
  const bajuOptions = [
    { id: "hijau", name: t.defaultBaju, color: "#2f9e44" },
    ...SHOP_ITEMS.filter((i) => i.slot === "baju" && progress.owned.includes(i.id)).map((i) => ({ id: i.id, name: i.name, color: i.color })),
  ];

  return (
    <div className="mt-4">
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="avatar-bob rounded-3xl bg-[var(--sand)] px-3 pt-2">
            <Avatar skin={avatar.skin} baju={bajuColor(avatar.baju, progress.owned)} kepala={avatar.kepala} size={92} lang={lang} />
          </div>
          <div className="flex-1">
            <p className="font-display text-lg font-bold">{t.yourAvatar}</p>
            <p className="text-sm text-[var(--dim)]">{t.coinsWord}: <strong className="text-[var(--text)]">{progress.coins}</strong></p>
            <p className="mt-2 text-xs font-bold text-[var(--dim)]">{t.skinLabel}</p>
            <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-label={t.skinGroupAria}>
              {SKIN_COLORS.map((c, i) => (
                <button
                  key={c}
                  onClick={() => persist({ ...progress, avatar: { ...avatar, skin: i } })}
                  aria-label={t.skinAria(i + 1)}
                  aria-pressed={avatar.skin === i}
                  className={`h-9 w-9 rounded-full border-2 ${avatar.skin === i ? "border-[var(--accent)]" : "border-white shadow"}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs font-bold text-[var(--dim)]">{t.headLabel}</p>
        <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-label={t.headGroupAria}>
          {kepalaOptions.map((o) => (
            <button
              key={o.id}
              onClick={() => persist({ ...progress, avatar: { ...avatar, kepala: o.id } })}
              aria-pressed={avatar.kepala === o.id}
              className={`rounded-full px-3 py-2 text-sm font-bold ${avatar.kepala === o.id ? "bg-[var(--accent)] text-white" : "bg-[var(--sand)]"}`}
            >
              {o.color && <span className="mr-1.5 inline-block h-3 w-3 rounded-full align-middle" style={{ backgroundColor: o.color }} />}
              {o.name}
            </button>
          ))}
        </div>

        <p className="mt-3 text-xs font-bold text-[var(--dim)]">{t.bajuLabel}</p>
        <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-label={t.bajuGroupAria}>
          {bajuOptions.map((o) => (
            <button
              key={o.id}
              onClick={() => persist({ ...progress, avatar: { ...avatar, baju: o.id } })}
              aria-pressed={avatar.baju === o.id}
              className={`rounded-full px-3 py-2 text-sm font-bold ${avatar.baju === o.id ? "bg-[var(--accent)] text-white" : "bg-[var(--sand)]"}`}
            >
              <span className="mr-1.5 inline-block h-3 w-3 rounded-full align-middle" style={{ backgroundColor: o.color }} />
              {o.name}
            </button>
          ))}
        </div>
      </div>

      {msg && <p role="status" className="mt-3 rounded-2xl bg-[var(--sand)] px-4 py-2.5 text-sm font-semibold">{msg}</p>}

      <h2 className="font-display mt-5 text-lg font-bold">{t.shopTitle}</h2>
      <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {SHOP_ITEMS.map((item) => {
          const owned = progress.owned.includes(item.id);
          return (
            <div key={item.id} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3.5 shadow-sm">
              <span className="block h-10 w-10 rounded-2xl border border-black/10" style={{ backgroundColor: item.color }} aria-hidden="true" />
              <p className="font-display mt-2 leading-tight font-bold">{item.name}</p>
              <p className="text-xs text-[var(--dim)]">{item.desc}</p>
              <button
                disabled={owned}
                onClick={() => buy(item.id, item.price)}
                aria-label={owned ? t.ownedAria(item.name) : t.buyAria(item.name, item.price)}
                className={`font-display mt-2 w-full rounded-xl px-3 py-2 text-sm font-bold ${owned ? "bg-[var(--sand)] text-[var(--dim)]" : "bg-[var(--gold)] text-[#4a3200]"}`}
              >
                {owned ? t.ownedBtn : `◉ ${item.price}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Jalan-Jalan Masjid: dewan masjid 3D (three.js), avatar berjalan ───────
// The 3D hall lives in Masjid3D.tsx; arriving at a station opens its
// step-by-step activity here. Completing an activity pays coins (full
// reward first time, 5 on repeats) and bumps the per-account completion
// count in progress.masjid.
function MasjidView({
  progress,
  persist,
  lang,
  playerName,
}: {
  progress: Progress;
  persist: (p: Progress) => void;
  lang: Lang;
  playerName: string;
}) {
  const t = STR[lang];
  const [active, setActive] = useState<MasjidActivity | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [finished, setFinished] = useState(false);
  const [reward, setReward] = useState(0);

  const counts = progress.masjid ?? {};
  const doneCount = MASJID_ACTIVITIES.filter((a) => (counts[a.id] ?? 0) > 0).length;

  const startActivity = (act: MasjidActivity) => {
    setActive(act);
    setStepIdx(0);
    setPicked(null);
    setFeedback(null);
    setFinished(false);
    setReward(0);
  };

  const step = active?.steps[stepIdx];

  const advance = () => {
    if (!active) return;
    if (stepIdx >= active.steps.length - 1) {
      setReward((counts[active.id] ?? 0) === 0 ? active.coins : 5);
      setFinished(true);
      sfxComplete();
    } else {
      setStepIdx(stepIdx + 1);
      setPicked(null);
      setFeedback(null);
    }
  };

  const choose = (i: number) => {
    if (!step || step.kind !== "pick" || feedback === "correct") return;
    setPicked(i);
    if (i === step.answer) {
      setFeedback("correct");
      sfxCorrect();
    } else {
      setFeedback("wrong");
      sfxWrong();
    }
  };

  const collect = () => {
    if (!active) return;
    sfxCoin();
    persist({
      ...progress,
      coins: progress.coins + reward,
      masjid: { ...counts, [active.id]: (counts[active.id] ?? 0) + 1 },
    });
    setActive(null);
  };

  return (
    <div className="mt-4">
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold">{t.masjidTitle}</h2>
          <span className="rounded-full bg-[var(--sand)] px-3 py-1 text-sm font-bold">
            {t.masjidDoneCount(doneCount, MASJID_ACTIVITIES.length)}
          </span>
        </div>
        <p className="mt-1 text-sm text-[var(--dim)]">{t.masjidIntro}</p>
      </div>

      {/* Dewan masjid 3D: avatar berjalan dalam ruang three.js (chunk lazy) */}
      <Suspense fallback={<div className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center text-sm text-[var(--dim)]" aria-busy="true">{t.loading}</div>}>
      <Masjid3D
        playerName={playerName}
        skinColor={SKIN_COLORS[progress.avatar.skin] ?? SKIN_COLORS[1] ?? "#f1c27d"}
        bajuHex={bajuColor(progress.avatar.baju, progress.owned)}
        kepalaId={progress.avatar.kepala}
        kepalaColor={kepalaItem(progress.avatar.kepala)?.color ?? ""}
        stations={MASJID_ACTIVITIES.map((act) => ({ act, done: (counts[act.id] ?? 0) > 0 }))}
        disabled={!!active}
        labels={{
          walkHint: t.masjidWalkHint,
          camHint: t.masjidCamHint,
          loadError: t.masjidLoadError,
          goAria: t.masjidGoAria,
          doneBadge: t.masjidDoneBadge,
        }}
        onArrive={startActivity}
      />
      </Suspense>

      {/* panel aktiviti */}
      {active && step && (
        <div className="pop-in mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm" role="dialog" aria-label={active.name}>
          {!finished ? (
            <>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display text-lg leading-tight font-bold">{active.name}</p>
                  <p className="text-xs text-[var(--dim)]">{t.masjidStepOf(stepIdx + 1, active.steps.length)}</p>
                </div>
                <button
                  onClick={() => setActive(null)}
                  aria-label={t.quitAria}
                  className="rounded-xl border border-[var(--border)] bg-white px-3 py-1.5 text-sm font-bold text-[var(--dim)]"
                >
                  {t.quit}
                </button>
              </div>
              <div className="mt-2 flex gap-1.5" aria-hidden="true">
                {active.steps.map((_, i) => (
                  <span key={i} className={`h-2 flex-1 rounded-full ${i <= stepIdx ? "bg-[var(--grass)]" : "bg-[var(--sand)]"}`} />
                ))}
              </div>

              {step.kind === "read" && (
                <div className="mt-3">
                  <p className="font-display text-base font-bold">{step.title}</p>
                  {step.arab && (
                    <p className="jawi-baca mt-2 rounded-2xl bg-[var(--sand)] px-4 py-2 text-center text-3xl" lang="ms-Arab">
                      {step.arab}
                    </p>
                  )}
                  <p className="mt-2 text-base leading-relaxed">{step.body}</p>
                  <button
                    onClick={advance}
                    className="font-display mt-4 w-full rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white shadow"
                  >
                    {t.masjidNext}
                  </button>
                </div>
              )}

              {step.kind === "pick" && (
                <div className="mt-3">
                  <p className="text-base font-semibold">{step.q}</p>
                  <div className="mt-3 grid gap-2">
                    {step.options.map((opt, i) => {
                      let cls = "border-[var(--border)] bg-white";
                      if (feedback === "correct" && i === step.answer) cls = "border-green-500 bg-green-50";
                      else if (feedback === "wrong" && picked === i) cls = "border-red-400 bg-red-50";
                      return (
                        <button
                          key={i}
                          onClick={() => choose(i)}
                          disabled={feedback === "correct"}
                          aria-pressed={picked === i}
                          className={`rounded-2xl border-2 px-4 py-3 text-left text-base font-semibold transition ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {feedback === "wrong" && (
                    <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                      {t.masjidTryAgain}
                    </p>
                  )}
                  {feedback === "correct" && (
                    <div className="mt-3 rounded-2xl bg-green-50 px-4 py-3 text-green-900" role="status">
                      <p className="text-sm">{step.explain}</p>
                      <button
                        onClick={advance}
                        className="font-display mt-3 w-full rounded-2xl bg-[var(--accent)] px-4 py-3 text-lg font-bold text-white shadow"
                      >
                        {t.masjidNext}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="text-center">
              <p className="font-display text-2xl font-bold">{t.masjidDoneTitle}</p>
              <p className="font-display mt-1 text-3xl font-bold text-[var(--gold)]">{t.coinsPlus(reward)}</p>
              <p className="mt-1 text-sm text-[var(--dim)]">{t.masjidDoneBody(reward)}</p>
              <button
                onClick={collect}
                className="font-display mt-4 w-full rounded-2xl bg-[var(--gold)] px-4 py-3 text-lg font-bold text-[#4a3200] shadow"
              >
                {t.masjidCollect}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Mod santai: belon maskot ────────────────────────────────────────────────
function MascotBubble({ progress, lang, text }: { progress: Progress; lang: Lang; text: string }) {
  return (
    <div className="mt-3 flex items-start gap-2.5" role="status">
      <div className="avatar-bob shrink-0 rounded-full bg-[var(--sand)] p-1">
        <Avatar skin={progress.avatar.skin} baju={bajuColor(progress.avatar.baju, progress.owned)} kepala={progress.avatar.kepala} size={44} lang={lang} />
      </div>
      <p className="relative flex-1 rounded-2xl rounded-ss-sm border border-[var(--border)] bg-white px-4 py-3 text-base font-semibold leading-relaxed shadow-sm">
        {text}
      </p>
    </div>
  );
}

// ── Akhlak Terpuji ──────────────────────────────────────────────────────────
interface AkhlakFinishStats {
  firstTry: number;
  total: number;
  catStats: Record<string, { correct: number; total: number; firstTry: number }>;
  traitStats: Record<string, { correct: number; total: number; firstTry: number }>;
  correctTraits: string[];
}

interface AkhlakSummary {
  band: AkhlakBand;
  firstTry: number;
  total: number;
  stars: number;
  coins: number;
  catStats: AkhlakFinishStats["catStats"];
  newCards: AkhlakTrait[];
}

function AkhlakView({ progress, persist, lang }: { progress: Progress; persist: (p: Progress) => void; lang: Lang }) {
  const t = STR[lang];
  const ak = progress.akhlak;
  const [tab, setTab] = useState<"main" | "belajar" | "koleksi">("main");
  const [band, setBand] = useState<AkhlakBand | null>(null);
  const [session, setSession] = useState<AkhlakQuestion[]>([]);
  const [summary, setSummary] = useState<AkhlakSummary | null>(null);
  const [pickedTrait, setPickedTrait] = useState<string | null>(null);

  const cardsCollected = AKHLAK_TRAITS.filter((tr) => ak.cards[tr.id]?.unlocked).length;

  const start = (b: AkhlakBand) => {
    const seed = (Date.now() % 100000) + ak.plays * 131 + 7;
    setSession(buildAkhlakSession(b, seed));
    setBand(b);
    setSummary(null);
    sfxTap();
  };

  const finish = (stats: AkhlakFinishStats) => {
    if (!band) return;
    const pct = stats.total > 0 ? stats.firstTry / stats.total : 0;
    const stars = pct >= 0.8 ? 3 : pct >= 0.6 ? 2 : pct >= 0.4 ? 1 : 0;
    const oldStars = ak.bestStars[band] ?? 0;
    const coins = stats.firstTry * 10 + (stats.total - stats.firstTry) * 5 + Math.max(0, stars - oldStars) * 15;
    const mergeStats = (
      old: Record<string, { correct: number; total: number; firstTry: number }>,
      add: Record<string, { correct: number; total: number; firstTry: number }>,
    ) => {
      const out = { ...old };
      Object.entries(add).forEach(([k, v]) => {
        const prev = out[k] ?? { correct: 0, total: 0, firstTry: 0 };
        out[k] = { correct: prev.correct + v.correct, total: prev.total + v.total, firstTry: prev.firstTry + v.firstTry };
      });
      return out;
    };
    const newCards: AkhlakTrait[] = [];
    const cards = { ...ak.cards };
    stats.correctTraits.forEach((traitId) => {
      if (!cards[traitId]?.unlocked) {
        cards[traitId] = { unlocked: true, traced: cards[traitId]?.traced };
        const tr = akhlakTrait(traitId);
        if (tr) newCards.push(tr);
      }
    });
    persist({
      ...progress,
      coins: progress.coins + coins,
      akhlak: {
        bestStars: { ...ak.bestStars, [band]: Math.max(oldStars, stars) },
        bestScore: { ...ak.bestScore, [band]: Math.max(ak.bestScore[band] ?? 0, stats.firstTry) },
        plays: ak.plays + 1,
        categories: mergeStats(ak.categories, stats.catStats),
        traits: mergeStats(ak.traits, stats.traitStats),
        cards,
      },
    });
    setSummary({ band, firstTry: stats.firstTry, total: stats.total, stars, coins, catStats: stats.catStats, newCards });
    setBand(null);
    sfxComplete();
  };

  const bands: { id: AkhlakBand; title: string; desc: string }[] = [
    { id: "mudah", title: t.akhlakBandMudah, desc: t.akhlakBandMudahDesc },
    { id: "cabaran", title: t.akhlakBandCabaran, desc: t.akhlakBandCabaranDesc },
    { id: "campuran", title: t.akhlakBandCampuran, desc: t.akhlakBandCampuranDesc },
  ];

  return (
    <div className="mt-4">
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold">{t.akhlakTitle}</h2>
          <span className="rounded-full bg-[var(--sand)] px-3 py-1 text-sm font-bold">{t.akhlakCardsCount(cardsCollected, AKHLAK_TRAITS.length)}</span>
        </div>
        <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{t.akhlakIntro}</p>
        <MascotBubble progress={progress} lang={lang} text={summary ? t.akhlakMascotSummary : t.akhlakMascotIntro} />
        <div className="mt-3 grid grid-cols-3 gap-1.5" role="tablist" aria-label={t.akhlakTitle}>
          {([
            ["main", t.akhlakTabMain],
            ["belajar", t.akhlakTabBelajar],
            ["koleksi", t.akhlakTabKoleksi],
          ] as ["main" | "belajar" | "koleksi", string][]).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              onClick={() => { setTab(id); setBand(null); setSummary(null); sfxTap(); }}
              className={`font-display rounded-xl px-2 py-2.5 text-sm font-bold ${tab === id ? "bg-[var(--accent)] text-white" : "border border-[var(--border)] bg-white text-[var(--dim)]"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === "main" && band && (
        <AkhlakPlayer questions={session} lang={lang} progress={progress} onFinish={finish} onQuit={() => setBand(null)} />
      )}

      {tab === "main" && !band && summary && (
        <div className="pop-in mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 text-center shadow-sm">
          <p className="font-display text-2xl font-bold">{t.akhlakSummaryTitle}</p>
          <div className="mt-2"><Stars n={summary.stars} size={36} lang={lang} /></div>
          <p className="mt-1 text-base font-semibold">{t.correctOf(summary.firstTry, summary.total)}</p>
          <p className="font-display mt-1 text-lg font-bold text-[var(--gold)]">{t.coinsPlus(summary.coins)}</p>
          <div className="mt-4 grid gap-3 text-left sm:grid-cols-2">
            <div className="rounded-2xl bg-green-50 px-4 py-3">
              <p className="font-display text-base font-bold text-green-900">{t.akhlakGoodThemes}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {Object.entries(summary.catStats).filter(([, s]) => s.firstTry === s.total).map(([cat, s]) => (
                  <span key={cat} className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-green-800">
                    {akhlakCategoryLabel(cat as AkhlakCategoryId, lang)} · {s.firstTry}/{s.total}
                  </span>
                ))}
                {Object.values(summary.catStats).every((s) => s.firstTry === s.total) && <span className="text-sm text-green-900">{t.akhlakAllGood}</span>}
              </div>
            </div>
            <div className="rounded-2xl bg-[var(--sand)] px-4 py-3">
              <p className="font-display text-base font-bold">{t.akhlakPracticeThemes}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {Object.entries(summary.catStats).filter(([, s]) => s.firstTry < s.total).map(([cat, s]) => (
                  <span key={cat} className="rounded-full bg-white px-2.5 py-1 text-xs font-bold">
                    {akhlakCategoryLabel(cat as AkhlakCategoryId, lang)} · {s.firstTry}/{s.total}
                  </span>
                ))}
                {Object.values(summary.catStats).some((s) => s.firstTry < s.total) && <span className="w-full text-sm">{t.akhlakKeepGoing}</span>}
              </div>
            </div>
          </div>
          {summary.newCards.length > 0 && (
            <div className="mt-3 rounded-2xl border border-[var(--gold)] bg-amber-50 px-4 py-3">
              <p className="font-display text-base font-bold">{t.akhlakNewCards}</p>
              <div className="mt-1.5 flex flex-wrap justify-center gap-2">
                {summary.newCards.map((tr) => (
                  <span key={tr.id} className="rounded-xl bg-white px-3 py-1.5 text-sm font-bold shadow-sm">
                    <span className="jawi-baca text-xl" lang="ms-Arab">{tr.jawi}</span> · {tr.name}
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="mt-4 grid gap-2">
            <button onClick={() => start(summary.band)} className="font-display rounded-2xl bg-[var(--gold)] px-4 py-3.5 text-lg font-bold text-[#4a3200] shadow">
              {t.playAgain}
            </button>
            <button onClick={() => setSummary(null)} className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3.5 text-lg font-bold text-white shadow">
              {t.akhlakBack}
            </button>
          </div>
        </div>
      )}

      {tab === "main" && !band && !summary && (
        <div className="mt-3 grid gap-2.5">
          {bands.map((b) => (
            <div key={b.id} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-display text-lg font-bold">{b.title}</p>
                {(ak.bestStars[b.id] ?? 0) > 0 && <Stars n={ak.bestStars[b.id] ?? 0} size={20} lang={lang} />}
              </div>
              <p className="mt-0.5 text-sm text-[var(--dim)]">{b.desc}</p>
              {(ak.bestScore[b.id] ?? 0) > 0 && (
                <p className="mt-1 text-xs font-semibold text-[var(--dim)]">{t.akhlakBestLine(ak.bestStars[b.id] ?? 0, ak.bestScore[b.id] ?? 0)}</p>
              )}
              <button onClick={() => start(b.id)} className="font-display mt-2.5 w-full rounded-2xl bg-[var(--accent)] px-4 py-3.5 text-lg font-bold text-white shadow">
                {t.akhlakStart}
              </button>
            </div>
          ))}
          {ak.plays > 0 && <p className="text-center text-sm text-[var(--dim)]">{t.akhlakPlaysLine(ak.plays)}</p>}
        </div>
      )}

      {tab === "belajar" && (
        <div className="mt-3">
          <p className="rounded-2xl bg-[var(--sand)] px-4 py-3 text-sm font-medium leading-relaxed">{t.akhlakBelajarIntro}</p>
          {AKHLAK_CATEGORIES.map((cat) => (
            <div key={cat.id} className="mt-4">
              <h3 className="font-display text-lg font-bold" style={{ color: cat.color }}>{akhlakCategoryLabel(cat.id, lang)}</h3>
              <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                {AKHLAK_TRAITS.filter((tr) => tr.category === cat.id).map((tr) => (
                  <button
                    key={tr.id}
                    onClick={() => { setPickedTrait(pickedTrait === tr.id ? null : tr.id); sfxTap(); }}
                    aria-pressed={pickedTrait === tr.id}
                    className={`rounded-3xl border-2 bg-[var(--surface)] p-4 text-left shadow-sm transition ${pickedTrait === tr.id ? "border-[var(--accent)]" : "border-[var(--border)]"}`}
                  >
                    <p className="jawi-baca text-center text-5xl leading-snug" lang="ms-Arab">{tr.jawi}</p>
                    <p className="font-display mt-1 text-center text-lg font-bold">{tr.name}</p>
                    <p className="mt-1 text-sm leading-relaxed">{tr.meaning}</p>
                    <p className="mt-2 rounded-xl bg-[var(--sand)] px-3 py-2 text-xs leading-relaxed">
                      <span className="font-bold">{t.akhlakDalil}</span> {tr.dalil}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "koleksi" && (
        <div className="mt-3">
          <p className="rounded-2xl bg-[var(--sand)] px-4 py-3 text-sm font-medium leading-relaxed">{t.akhlakKoleksiIntro}</p>
          {AKHLAK_CATEGORIES.map((cat) => (
            <div key={cat.id} className="mt-4">
              <h3 className="font-display text-lg font-bold" style={{ color: cat.color }}>{akhlakCategoryLabel(cat.id, lang)}</h3>
              <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {AKHLAK_TRAITS.filter((tr) => tr.category === cat.id).map((tr) => {
                  const card = ak.cards[tr.id];
                  const unlocked = !!card?.unlocked;
                  return (
                    <div key={tr.id} className={`rounded-3xl border-2 bg-[var(--surface)] p-3 text-center shadow-sm ${unlocked ? "border-[var(--gold)]" : "border-[var(--border)] opacity-80"}`}>
                      <p className={`jawi-baca text-4xl leading-snug ${unlocked ? "" : "text-[var(--dim)] opacity-40"}`} lang="ms-Arab">{tr.jawi}</p>
                      <p className="font-display mt-0.5 text-base font-bold">{unlocked ? tr.name : t.akhlakCardLocked}</p>
                      {unlocked ? (
                        <>
                          <p className="mt-0.5 text-xs leading-relaxed text-[var(--dim)]">{tr.meaning}</p>
                          {card?.traced && <span className="mt-1.5 inline-block rounded-full bg-green-100 px-2 py-0.5 text-xs font-bold text-green-800">{t.akhlakCardTraced}</span>}
                        </>
                      ) : (
                        <p className="mt-0.5 text-xs leading-relaxed text-[var(--dim)]">{t.akhlakCardHint}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AkhlakPlayer({
  questions,
  lang,
  progress,
  onFinish,
  onQuit,
}: {
  questions: AkhlakQuestion[];
  lang: Lang;
  progress: Progress;
  onFinish: (s: AkhlakFinishStats) => void;
  onQuit: () => void;
}) {
  const t = STR[lang];
  const [idx, setIdx] = useState(0);
  const [wrongPicks, setWrongPicks] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [attempts, setAttempts] = useState<number[]>(() => questions.map(() => 0));
  const finishedRef = useRef(false);

  const q = questions[idx];
  if (!q) return null;
  const trait = akhlakTrait(q.traitId);
  const cat = AKHLAK_CATEGORIES.find((c) => c.id === q.category);
  const isLast = idx === questions.length - 1;
  const praise = t.akhlakPraise[idx % t.akhlakPraise.length] ?? t.correctMsg;

  const pick = (i: number) => {
    if (solved) return;
    sfxTap();
    if (i === q.answer) {
      setSolved(true);
      sfxCorrect();
    } else {
      setWrongPicks((prev) => (prev.includes(i) ? prev : [...prev, i]));
      setAttempts((prev) => {
        const next = [...prev];
        next[idx] = (next[idx] ?? 0) + 1;
        return next;
      });
    }
  };

  const next = () => {
    if (!isLast) {
      setIdx(idx + 1);
      setWrongPicks([]);
      setSolved(false);
      return;
    }
    if (finishedRef.current) return;
    finishedRef.current = true;
    const catStats: AkhlakFinishStats["catStats"] = {};
    const traitStats: AkhlakFinishStats["traitStats"] = {};
    let firstTry = 0;
    questions.forEach((qq, i) => {
      const ft = (attempts[i] ?? 0) === 0 ? 1 : 0;
      firstTry += ft;
      const c = catStats[qq.category] ?? { correct: 0, total: 0, firstTry: 0 };
      c.correct += 1; c.total += 1; c.firstTry += ft;
      catStats[qq.category] = c;
      const tr = traitStats[qq.traitId] ?? { correct: 0, total: 0, firstTry: 0 };
      tr.correct += 1; tr.total += 1; tr.firstTry += ft;
      traitStats[qq.traitId] = tr;
    });
    onFinish({
      firstTry,
      total: questions.length,
      catStats,
      traitStats,
      correctTraits: [...new Set(questions.map((qq) => qq.traitId))],
    });
  };

  return (
    <div className="mt-3">
      <div className="flex items-center justify-between gap-2">
        <button onClick={onQuit} aria-label={t.quitAria} className="rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-sm font-bold text-[var(--dim)]">
          {t.quit}
        </button>
        <span className="rounded-xl bg-[var(--sand)] px-3 py-2 text-sm font-bold">{t.akhlakQuestionOf(idx + 1, questions.length)}</span>
      </div>
      <div className="mt-2.5 flex gap-1.5" role="progressbar" aria-valuenow={idx + 1} aria-valuemin={1} aria-valuemax={questions.length} aria-label={t.progressAria}>
        {questions.map((_, i) => (
          <span key={i} className={`h-2.5 flex-1 rounded-full ${i <= idx ? "bg-[var(--grass)]" : "bg-[var(--sand)]"}`} />
        ))}
      </div>

      <div key={idx} className="pop-in relative mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full px-2.5 py-1 text-xs font-bold text-white" style={{ backgroundColor: cat?.color ?? "#0e7a4f" }}>
            {akhlakCategoryLabel(q.category, lang)}
          </span>
          <span className="rounded-full bg-[var(--sand)] px-2.5 py-1 text-xs font-bold">
            {q.level === "mudah" ? t.akhlakLevelMudah : t.akhlakLevelCabaran}
          </span>
          {q.kind === "scenario" && trait && (
            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold shadow-sm">
              <span className="jawi-baca text-base" lang="ms-Arab">{trait.jawi}</span> · {trait.name}
            </span>
          )}
        </div>

        {q.scenario && (
          <p className="mt-3 rounded-2xl bg-[var(--sand)] px-4 py-3 text-base leading-relaxed">{q.scenario}</p>
        )}
        <p className="mt-3 text-lg font-semibold">{q.prompt}</p>
        {q.jawi && <p className="jawi-baca mt-2 text-center text-6xl leading-snug" lang="ms-Arab">{q.jawi}</p>}

        <div className="mt-4 grid gap-2.5">
          {q.options.map((opt, i) => {
            const isWrong = wrongPicks.includes(i);
            let cls = "border-[var(--border)] bg-white";
            if (solved && i === q.answer) cls = "border-green-500 bg-green-50";
            else if (isWrong) cls = "border-amber-400 bg-amber-50 opacity-70";
            return (
              <button
                key={i}
                disabled={solved || isWrong}
                onClick={() => pick(i)}
                aria-pressed={solved && i === q.answer}
                className={`min-h-14 rounded-2xl border-2 px-4 py-3.5 font-semibold transition ${cls} ${q.jawiOptions ? "jawi-baca text-center text-3xl" : "text-left text-base"}`}
                lang={q.jawiOptions ? "ms-Arab" : undefined}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {!solved && wrongPicks.length > 0 && (
          <div role="status">
            <MascotBubble progress={progress} lang={lang} text={t.akhlakTryAgain} />
          </div>
        )}

        {solved && (
          <div className="mt-4 rounded-2xl bg-green-50 px-4 py-3 text-green-900" role="status">
            <p className="font-display text-lg font-bold">{praise}</p>
            <p className="mt-0.5 text-sm leading-relaxed">{q.explain}</p>
            {trait && (
              <p className="mt-2 rounded-xl bg-white/70 px-3 py-2 text-xs leading-relaxed">
                <span className="font-bold">{t.akhlakDalil}</span> {trait.dalil}
              </p>
            )}
          </div>
        )}
        {solved && <CelebrationBurst key={idx} seed={idx + 11} />}
      </div>

      {solved && (
        <button onClick={next} className="font-display mt-4 w-full rounded-2xl bg-[var(--accent)] px-4 py-4 text-lg font-bold text-white shadow">
          {isLast ? t.finishBtn : t.nextBtn}
        </button>
      )}
    </div>
  );
}

// ── Tiru Tulisan Jawi (sambung titik-titik & ikut garisan) ──────────────────
const TIRU_W = 680;
const TIRU_H = 460;
const TIRU_FONT_STACK = '"Noto Naskh Arabic", "Scheherazade New", "Traditional Arabic", serif';

interface GuideDot { x: number; y: number }
interface GuideData { dots: GuideDot[]; mask: GuideDot[]; font: string }

function glyphFont(glyph: string, ctx: CanvasRenderingContext2D): string {
  let size = glyph.length <= 2 ? 340 : 220;
  ctx.font = `${size}px ${TIRU_FONT_STACK}`;
  const w = ctx.measureText(glyph).width;
  if (w > TIRU_W - 110) size = Math.floor(size * ((TIRU_W - 110) / w));
  return `${size}px ${TIRU_FONT_STACK}`;
}

function fallbackGuide(): GuideData {
  const dots: GuideDot[] = [];
  for (let i = 0; i < 12; i++) {
    dots.push({ x: TIRU_W - 90 - i * ((TIRU_W - 180) / 11), y: TIRU_H / 2 + Math.sin(i * 0.9) * 60 });
  }
  const mask: GuideDot[] = [];
  for (let i = 0; i < dots.length - 1; i++) {
    const a = dots[i] as GuideDot; const b = dots[i + 1] as GuideDot;
    for (let s = 0; s <= 8; s++) mask.push({ x: a.x + ((b.x - a.x) * s) / 8, y: a.y + ((b.y - a.y) * s) / 8 });
  }
  return { dots, mask, font: `220px ${TIRU_FONT_STACK}` };
}

// Bina titik panduan daripada topeng piksel glif: komponen terbesar
// (badan huruf) dahulu dari kanan ke kiri, komponen kecil (titik/diakritik)
// terakhir — anggaran tertib strok Jawi yang mesra kanak-kanak.
function buildGuide(glyph: string): GuideData {
  try {
    const off = document.createElement("canvas");
    off.width = TIRU_W; off.height = TIRU_H;
    const ctx = off.getContext("2d");
    if (!ctx) return fallbackGuide();
    const font = glyphFont(glyph, ctx);
    ctx.font = font;
    ctx.direction = "rtl";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#000";
    ctx.fillText(glyph, TIRU_W / 2, TIRU_H / 2 + 10);
    const img = ctx.getImageData(0, 0, TIRU_W, TIRU_H);
    const pts: GuideDot[] = [];
    for (let y = 0; y < TIRU_H; y += 3) {
      for (let x = 0; x < TIRU_W; x += 3) {
        if ((img.data[(y * TIRU_W + x) * 4 + 3] ?? 0) > 50) pts.push({ x, y });
      }
    }
    if (pts.length < 10) return fallbackGuide();

    // Komponen bersambung atas grid kasar 9px
    const cell = 9;
    const key = (x: number, y: number) => `${Math.floor(x / cell)},${Math.floor(y / cell)}`;
    const cellMap = new Map<string, GuideDot[]>();
    pts.forEach((p) => {
      const k = key(p.x, p.y);
      const list = cellMap.get(k) ?? [];
      list.push(p);
      cellMap.set(k, list);
    });
    const seen = new Set<string>();
    const components: GuideDot[][] = [];
    cellMap.forEach((_, k) => {
      if (seen.has(k)) return;
      const queue = [k];
      seen.add(k);
      const comp: GuideDot[] = [];
      while (queue.length) {
        const cur = queue.pop() as string;
        comp.push(...(cellMap.get(cur) ?? []));
        const [cx, cy] = cur.split(",").map(Number) as [number, number];
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
          const nk = `${cx + dx},${cy + dy}`;
          if (cellMap.has(nk) && !seen.has(nk)) { seen.add(nk); queue.push(nk); }
        }
      }
      components.push(comp);
    });
    components.sort((a, b) => b.length - a.length);

    const dots: GuideDot[] = [];
    components.forEach((comp) => {
      if (dots.length >= 26) return;
      const cx = comp.reduce((s, p) => s + p.x, 0) / comp.length;
      const cy = comp.reduce((s, p) => s + p.y, 0) / comp.length;
      const minX = Math.min(...comp.map((p) => p.x)); const maxX = Math.max(...comp.map((p) => p.x));
      const minY = Math.min(...comp.map((p) => p.y)); const maxY = Math.max(...comp.map((p) => p.y));
      if (comp.length < 14 || (maxX - minX < 26 && maxY - minY < 26)) {
        dots.push({ x: cx, y: cy });
        return;
      }
      const visited = new Set<number>();
      let current = comp.reduce((best, p) => (p.x > best.x || (p.x === best.x && p.y < best.y) ? p : best), comp[0] as GuideDot);
      let guard = 0;
      while (dots.length < 26 && guard++ < 60) {
        dots.push({ x: current.x, y: current.y });
        comp.forEach((p, i) => { if (Math.hypot(p.x - current.x, p.y - current.y) < 30) visited.add(i); });
        let nextPt: GuideDot | null = null;
        let bestScore = Infinity;
        comp.forEach((p, i) => {
          if (visited.has(i)) return;
          const d = Math.hypot(p.x - current.x, p.y - current.y);
          const score = d < 16 ? d + 200 : d;
          if (score < bestScore) { bestScore = score; nextPt = p; }
        });
        if (!nextPt) break;
        current = nextPt;
      }
    });
    if (dots.length < 3) return fallbackGuide();
    const mask = pts.filter((_, i) => i % 2 === 0).slice(0, 900);
    return { dots, mask, font };
  } catch {
    return fallbackGuide();
  }
}

function TiruView({ progress, persist, lang }: { progress: Progress; persist: (p: Progress) => void; lang: Lang }) {
  const t = STR[lang];
  const [group, setGroup] = useState<TiruGroup>("huruf");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mode, setMode] = useState<"dots" | "garisan">("dots");

  const items = TIRU_ITEMS.filter((i) => i.group === group);
  const doneCount = items.filter((i) => (progress.tiru[i.id]?.stars ?? 0) >= 1).length;
  const isUnlocked = (idx: number) => idx === 0 || (progress.tiru[items[idx - 1]?.id ?? ""]?.stars ?? 0) >= 1;
  const active = items.find((i) => i.id === activeId) ?? null;
  const activeIdx = active ? items.indexOf(active) : -1;

  const handleScore = (item: TiruItem, stars: number, m: "dots" | "garisan") => {
    const prev = progress.tiru[item.id] ?? { stars: 0, dots: 0, garisan: 0 };
    const newStars = Math.max(prev.stars, stars);
    const coinsGain = Math.max(0, newStars - prev.stars) * 10 + (prev.stars === 0 && stars >= 1 ? 5 : 0);
    const cards = { ...progress.akhlak.cards };
    if (item.traitId && stars >= 1) {
      cards[item.traitId] = { unlocked: true, traced: true };
    }
    persist({
      ...progress,
      coins: progress.coins + coinsGain,
      tiru: {
        ...progress.tiru,
        [item.id]: { stars: newStars, dots: m === "dots" ? Math.max(prev.dots, stars) : prev.dots, garisan: m === "garisan" ? Math.max(prev.garisan, stars) : prev.garisan },
      },
      akhlak: { ...progress.akhlak, cards },
    });
  };

  return (
    <div className="mt-4">
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold">{t.tiruTitle}</h2>
          <span className="rounded-full bg-[var(--sand)] px-3 py-1 text-sm font-bold">{t.tiruProgressLine(doneCount, items.length)}</span>
        </div>
        <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{t.tiruIntro}</p>
        <MascotBubble progress={progress} lang={lang} text={t.tiruMascotIntro} />
        <div className="mt-3 grid grid-cols-3 gap-1.5" role="tablist" aria-label={t.tiruTitle}>
          {TIRU_GROUPS.map((g) => (
            <button
              key={g.id}
              role="tab"
              aria-selected={group === g.id}
              onClick={() => { setGroup(g.id); setActiveId(null); sfxTap(); }}
              className={`font-display rounded-xl px-2 py-2.5 text-sm font-bold ${group === g.id ? "bg-[var(--accent)] text-white" : "border border-[var(--border)] bg-white text-[var(--dim)]"}`}
            >
              {lang === "en" ? g.labelEn : lang === "jw" ? g.labelJw : g.label}
            </button>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {([
            ["dots", t.tiruModeDots],
            ["garisan", t.tiruModeGarisan],
          ] as ["dots" | "garisan", string][]).map(([m, label]) => (
            <button
              key={m}
              aria-pressed={mode === m}
              onClick={() => { setMode(m); sfxTap(); }}
              className={`font-display rounded-xl px-2 py-2.5 text-sm font-bold ${mode === m ? "bg-[var(--gold)] text-[#4a3200]" : "border border-[var(--border)] bg-white text-[var(--dim)]"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {!active && (
        <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
          {items.map((item, idx) => {
            const unlocked = isUnlocked(idx);
            const stars = progress.tiru[item.id]?.stars ?? 0;
            return (
              <button
                key={item.id}
                disabled={!unlocked}
                onClick={() => { setActiveId(item.id); sfxTap(); }}
                className={`rounded-3xl border-2 bg-[var(--surface)] p-3 text-center shadow-sm ${unlocked ? "border-[var(--border)]" : "border-[var(--border)] opacity-60"}`}
              >
                <span className="jawi-baca block text-4xl leading-snug" lang="ms-Arab">{item.glyph}</span>
                <span className="font-display mt-0.5 block text-sm font-bold">{item.label}</span>
                {unlocked ? <Stars n={stars} size={14} lang={lang} /> : <span className="text-xs font-bold text-[var(--dim)]">{t.tiruLocked}</span>}
              </button>
            );
          })}
        </div>
      )}

      {active && (
        <TracingCanvas
          key={`${active.id}-${mode}`}
          item={active}
          mode={mode}
          lang={lang}
          progress={progress}
          hasNext={activeIdx >= 0 && activeIdx < items.length - 1}
          onScore={(stars) => handleScore(active, stars, mode)}
          onNext={() => {
            const nxt = items[activeIdx + 1];
            if (nxt) setActiveId(nxt.id);
          }}
          onBack={() => setActiveId(null)}
        />
      )}
    </div>
  );
}

function TracingCanvas({
  item,
  mode,
  lang,
  progress,
  hasNext,
  onScore,
  onNext,
  onBack,
}: {
  item: TiruItem;
  mode: "dots" | "garisan";
  lang: Lang;
  progress: Progress;
  hasNext: boolean;
  onScore: (stars: number) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const t = STR[lang];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [guide, setGuide] = useState<GuideData | null>(null);
  const [nextDot, setNextDot] = useState(0);
  const [points, setPoints] = useState<GuideDot[]>([]);
  const [result, setResult] = useState<{ stars: number; pct: number } | null>(null);
  const [pulse, setPulse] = useState(false);
  const drawingRef = useRef(false);
  const scoredRef = useRef(false);
  const pointsRef = useRef<GuideDot[]>([]);

  useEffect(() => {
    let alive = true;
    const build = () => { if (alive) setGuide(buildGuide(item.glyph)); };
    build();
    if (document.fonts?.load) {
      document.fonts.load(`100px "Noto Naskh Arabic"`).then(build).catch(() => { /* panduan awal kekal */ });
    }
    return () => { alive = false; };
  }, [item.glyph]);

  useEffect(() => {
    const id = setInterval(() => setPulse((p) => !p), 650);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !guide) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, TIRU_W, TIRU_H);
    ctx.fillStyle = "#fffdf5";
    ctx.fillRect(0, 0, TIRU_W, TIRU_H);
    // glif panduan pudar
    ctx.font = guide.font;
    ctx.direction = "rtl";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(14,122,79,0.13)";
    ctx.fillText(item.glyph, TIRU_W / 2, TIRU_H / 2 + 10);
    // garisan putus-putus melalui titik
    ctx.beginPath();
    guide.dots.forEach((d, i) => { if (i === 0) ctx.moveTo(d.x, d.y); else ctx.lineTo(d.x, d.y); });
    ctx.setLineDash([9, 9]);
    ctx.strokeStyle = "rgba(14,122,79,0.45)";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.setLineDash([]);
    // segmen yang sudah disambung menjadi pejal
    if (mode === "dots" && nextDot > 1) {
      ctx.beginPath();
      guide.dots.slice(0, nextDot).forEach((d, i) => { if (i === 0) ctx.moveTo(d.x, d.y); else ctx.lineTo(d.x, d.y); });
      ctx.strokeStyle = "#0e7a4f";
      ctx.lineWidth = 9;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.stroke();
    }
    // laluan jari anak
    if (points.length > 1) {
      ctx.beginPath();
      points.forEach((p, i) => { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
      ctx.strokeStyle = "rgba(232,169,28,0.85)";
      ctx.lineWidth = 11;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.stroke();
    }
    // titik bernombor
    if (mode === "dots") {
      guide.dots.forEach((d, i) => {
        const reached = i < nextDot;
        const isNext = i === nextDot;
        ctx.beginPath();
        ctx.arc(d.x, d.y, isNext && pulse ? 21 : 17, 0, Math.PI * 2);
        ctx.fillStyle = reached ? "#37b24d" : isNext ? "#e8a91c" : "#ffffff";
        ctx.fill();
        ctx.strokeStyle = reached ? "#2b8a3e" : "#0e7a4f";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = reached || isNext ? "#ffffff" : "#07332a";
        ctx.font = 'bold 17px "Baloo 2", sans-serif';
        ctx.direction = "ltr";
        ctx.fillText(String(i + 1), d.x, d.y + 1);
      });
    }
  }, [guide, points, nextDot, pulse, mode, item.glyph]);

  const toCanvas = (e: React.PointerEvent): GuideDot => {
    const canvas = canvasRef.current;
    const rect = canvas?.getBoundingClientRect();
    const w = rect?.width || TIRU_W;
    const h = rect?.height || TIRU_H;
    return {
      x: ((e.clientX - (rect?.left ?? 0)) / w) * TIRU_W,
      y: ((e.clientY - (rect?.top ?? 0)) / h) * TIRU_H,
    };
  };

  const closenessPct = (pts: GuideDot[]): number => {
    if (!guide || pts.length === 0 || guide.mask.length === 0) return 0;
    let sum = 0;
    const sample = pts.filter((_, i) => i % 2 === 0);
    sample.forEach((p) => {
      let best = Infinity;
      guide.mask.forEach((m) => { const d = Math.hypot(m.x - p.x, m.y - p.y); if (d < best) best = d; });
      sum += best;
    });
    const avg = sum / Math.max(1, sample.length);
    return Math.max(0, Math.min(100, Math.round(100 - avg * 1.1)));
  };

  const coveragePct = (pts: GuideDot[]): number => {
    if (!guide || pts.length === 0 || guide.mask.length === 0) return 0;
    const sample = guide.mask.filter((_, i) => i % 2 === 0);
    let covered = 0;
    sample.forEach((m) => {
      if (pts.some((p) => Math.hypot(p.x - m.x, p.y - m.y) <= 34)) covered++;
    });
    return Math.round((covered / Math.max(1, sample.length)) * 100);
  };

  const finishDots = (pts: GuideDot[]) => {
    if (scoredRef.current) return;
    scoredRef.current = true;
    const pct = closenessPct(pts);
    const stars = pct >= 65 ? 3 : pct >= 40 ? 2 : 1;
    setResult({ stars, pct });
    onScore(stars);
    sfxComplete();
  };

  const checkGarisan = () => {
    if (scoredRef.current) return;
    const pct = coveragePct(pointsRef.current);
    const stars = pct >= 65 ? 3 : pct >= 45 ? 2 : pct >= 25 ? 1 : 0;
    scoredRef.current = true;
    setResult({ stars, pct });
    if (stars >= 1) { onScore(stars); sfxComplete(); }
    else sfxTap();
  };

  const handlePoint = (p: GuideDot) => {
    pointsRef.current = [...pointsRef.current, p];
    setPoints(pointsRef.current);
    if (mode === "dots" && guide && !result) {
      const target = guide.dots[nextDot];
      if (target && Math.hypot(p.x - target.x, p.y - target.y) <= 52) {
        const nd = nextDot + 1;
        setNextDot(nd);
        sfxTap();
        if (nd >= guide.dots.length) finishDots(pointsRef.current);
      }
    }
  };

  const reset = () => {
    pointsRef.current = [];
    setPoints([]);
    setNextDot(0);
    setResult(null);
    scoredRef.current = false;
    sfxTap();
  };

  const praise = result ? (result.stars >= 3 ? t.tiruPraise3 : result.stars === 2 ? t.tiruPraise2 : result.stars === 1 ? t.tiruPraise1 : t.tiruPraise0) : "";

  return (
    <div className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="jawi-baca text-4xl leading-snug" lang="ms-Arab">{item.glyph}</p>
          <p className="font-display text-lg font-bold">{item.label}</p>
          <p className="text-sm text-[var(--dim)]">{mode === "dots" ? t.tiruDotsHint : t.tiruGarisanHint}</p>
        </div>
        <button onClick={onBack} aria-label={t.quitAria} className="rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-sm font-bold text-[var(--dim)]">
          {t.tiruBack}
        </button>
      </div>

      <canvas
        ref={canvasRef}
        width={TIRU_W}
        height={TIRU_H}
        role="img"
        aria-label={t.tiruCanvasAria(item.label)}
        className="mt-3 w-full touch-none rounded-3xl border-2 border-[var(--border)] bg-[#fffdf5]"
        style={{ aspectRatio: `${TIRU_W} / ${TIRU_H}` }}
        onPointerDown={(e) => {
          if (result) return;
          drawingRef.current = true;
          try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* abaikan */ }
          handlePoint(toCanvas(e));
        }}
        onPointerMove={(e) => { if (drawingRef.current && !result) handlePoint(toCanvas(e)); }}
        onPointerUp={() => { drawingRef.current = false; }}
        onPointerCancel={() => { drawingRef.current = false; }}
      />

      {mode === "dots" && guide && !result && (
        <div className="mt-2.5 flex gap-1.5" role="progressbar" aria-valuenow={nextDot} aria-valuemin={0} aria-valuemax={guide.dots.length} aria-label={t.progressAria}>
          {guide.dots.map((_, i) => (
            <span key={i} className={`h-2.5 flex-1 rounded-full ${i < nextDot ? "bg-[var(--grass)]" : "bg-[var(--sand)]"}`} />
          ))}
        </div>
      )}

      {result ? (
        <div className="pop-in mt-3 rounded-2xl bg-green-50 px-4 py-3 text-center" role="status">
          <Stars n={result.stars} size={34} lang={lang} />
          <p className="font-display mt-1 text-lg font-bold text-green-900">{praise}</p>
          <p className="text-sm text-green-900">{t.tiruScoreLine(result.pct)}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button onClick={reset} className="font-display rounded-2xl bg-[var(--gold)] px-4 py-3.5 text-lg font-bold text-[#4a3200] shadow">
              {t.tiruRetry}
            </button>
            {hasNext ? (
              <button onClick={onNext} className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3.5 text-lg font-bold text-white shadow">
                {t.tiruNext}
              </button>
            ) : (
              <button onClick={onBack} className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3.5 text-lg font-bold text-white shadow">
                {t.tiruBack}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button onClick={reset} className="font-display rounded-2xl border border-[var(--border)] bg-white px-4 py-3.5 text-lg font-bold text-[var(--dim)]">
            {t.tiruClear}
          </button>
          {mode === "garisan" ? (
            <button onClick={checkGarisan} className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3.5 text-lg font-bold text-white shadow">
              {t.tiruCheck}
            </button>
          ) : (
            <button onClick={onBack} className="font-display rounded-2xl bg-[var(--accent)] px-4 py-3.5 text-lg font-bold text-white shadow">
              {t.tiruBack}
            </button>
          )}
        </div>
      )}
      <MascotBubble progress={progress} lang={lang} text={result ? praise : mode === "dots" ? t.tiruDotsHint : t.tiruGarisanHint} />
    </div>
  );
}

// ── Carta huruf Jawi ────────────────────────────────────────────────────────
function HurufView({ lang }: { lang: Lang }) {
  const t = STR[lang];
  const [selected, setSelected] = useState<number | null>(null);
  const sel = selected !== null ? HURUF[selected] : null;
  return (
    <div className="mt-4">
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
        <h2 className="font-display text-lg font-bold">{t.hurufTitle}</h2>
        {sel && (
          <div className="pop-in mt-3 flex items-center gap-4 rounded-2xl bg-[var(--sand)] px-4 py-3" role="status">
            <span className="jawi-baca text-6xl" lang="ms-Arab">{sel.jawi}</span>
            <div>
              <p className="font-display text-xl font-bold">{sel.nama}</p>
              <p className="text-sm text-[var(--dim)]">{t.sayIt}</p>
            </div>
          </div>
        )}
        <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-7 lg:grid-cols-9 xl:grid-cols-12">
          {HURUF.map((h, i) => (
            <button
              key={h.nama + i}
              onClick={() => setSelected(i)}
              aria-label={t.letterAria(h.nama)}
              aria-pressed={selected === i}
              className={`rounded-2xl border-2 px-1 py-2 text-center ${selected === i ? "border-[var(--accent)] bg-emerald-50" : "border-[var(--border)] bg-white"}`}
            >
              <span className="jawi-baca block text-3xl" lang="ms-Arab">{h.jawi}</span>
              <span className="block truncate text-[11px] font-semibold text-[var(--dim)]">{h.nama}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="font-display font-bold">{t.saksiTitle}</p>
          <p className="jawi-baca mt-1 text-3xl" lang="ms-Arab">ا و ي</p>
          <p className="text-sm text-[var(--dim)]">{t.saksiDesc}</p>
        </div>
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="font-display font-bold">{t.ajnabiTitle}</p>
          <p className="jawi-baca mt-1 text-3xl" lang="ms-Arab">ا ة د ذ ر ز و ؤ ى</p>
          <p className="text-sm text-[var(--dim)]">{t.ajnabiDesc}</p>
        </div>
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="font-display font-bold">{t.tambahanTitle}</p>
          <p className="jawi-baca mt-1 text-3xl" lang="ms-Arab">چ ڠ ڤ ݢ ۏ ڽ</p>
          <p className="text-sm text-[var(--dim)]">{t.tambahanDesc}</p>
        </div>
      </div>
    </div>
  );
}

// ── Silibus & format UPKK ───────────────────────────────────────────────────
function SilibusView({ lang }: { lang: Lang }) {
  const t = STR[lang];
  const marks = ["10", "10", "15", "25", "10"];
  return (
    <div className="mt-4 space-y-3">
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
        <h2 className="font-display text-lg font-bold">{t.silibusTitle}</h2>
        <div className="mt-2 grid gap-2.5 lg:grid-cols-2">
          {[1, 2, 3, 4, 5].map((year) => (
            <div key={year} className="rounded-2xl bg-[var(--sand)] px-4 py-3">
              <p className="font-display font-bold">{t.yearLabel(year)} — {t.yearTitles[year]}</p>
              <p className="text-sm leading-relaxed">{t.silibusTopics[year]}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">
          {t.khatNote}
        </p>
      </div>

      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
        <h2 className="font-display text-lg font-bold">{t.upkkFormatTitle}</h2>
        <p className="mt-1 text-sm text-[var(--dim)]">{t.upkkFormatSub}</p>
        <div className="mt-3 overflow-hidden rounded-2xl border border-[var(--border)]">
          {t.upkkRows.map(([a, b], i) => (
            <div key={a} className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-2.5 last:border-b-0">
              <div className="flex-1">
                <p className="font-display text-sm font-bold">{a}</p>
                <p className="text-xs text-[var(--dim)]">{b}</p>
              </div>
              <span className="font-display rounded-full bg-[var(--sand)] px-2.5 py-1 text-sm font-bold">{marks[i]} m</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">
          {t.sourceNote}
        </p>
        <ul className="mt-2 space-y-1 text-sm">
          <li><a className="font-semibold text-[var(--accent)] underline" href="https://fariz.my/upkk-2024/" target="_blank" rel="noreferrer">Format Instrumen UPKK Mulai 2024</a></li>
          <li><a className="font-semibold text-[var(--accent)] underline" href="https://www.slideshare.net/slideshow/5-slide-format-upkk-05-jawi-dan-khat-mulai-2024-pdf/284360715" target="_blank" rel="noreferrer">Slaid Format UPKK 05 Jawi dan Khat (JAKIM)</a></li>
          <li><a className="font-semibold text-[var(--accent)] underline" href="https://id.scribd.com/document/493173310/Cerakin-tajuk-JAWI" target="_blank" rel="noreferrer">Cerakin Tajuk Jawi (DSKP)</a></li>
        </ul>
      </div>
    </div>
  );
}
