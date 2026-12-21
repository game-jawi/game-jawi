// e-UPKK AI (Game Jawi v1.3.0) — UI sembang tutor mesra kanak-kanak.
// Akaun disambung: POST /api/ai-chat di my.upkk.cloud.
// Luar talian: jawapan bank tempatan + nota akaun percuma.
// Semasa simulasi berjalan, AI berehat (kunci simulasi).
// Semua input melalui penapis perkataan sebelum dihantar.

import { useEffect, useRef, useState } from "react";
import type { Progress } from "./api";
import { STR, type Lang } from "./i18n";
import { todayISO, tri } from "./cuti-data";
import {
  BACKEND_BASE,
  CHAT_API_PATH,
  OFFLINE_NOTE,
  SIM_LOCK_TEXT,
  STARTER_CHIPS,
  offlineAnswer,
  type ChatPractice,
} from "./chat-data";
import { checkText } from "./filter-data";
import { solatChatAnswer } from "./solat-data";
import avatarImg from "./assets/upkk-ai-avatar.webp";
import thinkingImg from "./assets/upkk-ai-thinking.webp";
import celebratingImg from "./assets/upkk-ai-celebrating.webp";
import logoImg from "./assets/upkk-ai-logo.webp";

type Persist = (p: Progress) => void;

interface ChatMessage {
  id: number;
  role: "ai" | "user" | "system";
  text: string;
  practice?: ChatPractice;
}

export function MascotSvg({ size = 56 }: { size?: number }) {
  return <img src={avatarImg} alt="e-UPKK AI" width={size} height={size} className="rounded-2xl object-cover" />;
}

function PracticeCard({ practice, lang }: { practice: ChatPractice; lang: Lang }) {
  const t = STR[lang];
  const [picked, setPicked] = useState<number | null>(null);
  const correct = picked === practice.answer;
  return (
    <div className="mt-2 rounded-2xl bg-white p-3 text-emerald-950 shadow-sm">
      <p className="font-bold">{practice.prompt}</p>
      <div className="mt-2 grid gap-2">
        {practice.options.map((opt, i) => (
          <button
            key={i}
            onClick={() => setPicked(i)}
            className={`min-h-12 rounded-xl border px-4 py-2 text-left font-semibold ${
              picked === i && correct
                ? "border-emerald-600 bg-emerald-50"
                : picked === i
                  ? "border-amber-400 bg-amber-50"
                  : "border-emerald-900/15 bg-emerald-50/40"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
      {picked !== null && (
        <p className={`mt-2 rounded-xl px-3 py-2 font-semibold ${correct ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`} role="status">
          {correct && <img src={celebratingImg} alt="" className="mb-2 h-20 w-20 rounded-2xl object-cover" />}
          {correct ? t.chatPracticeCorrect : t.chatPracticeRetry}
          <span className="mt-1 block font-normal">{practice.explain}</span>
        </p>
      )}
    </div>
  );
}

export function ChatView({
  progress,
  persist,
  lang,
  simActive,
}: {
  progress: Progress;
  persist: Persist;
  lang: Lang;
  simActive: boolean;
}) {
  const t = STR[lang];
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: 0, role: "ai", text: t.chatWelcome }]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [online, setOnline] = useState<boolean | null>(null);
  const idRef = useRef(1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(progress);
  progressRef.current = progress;

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing]);

  const recordTopic = (topic: string) => {
    const p = progressRef.current;
    persist({
      ...p,
      chatTopics: [...p.chatTopics, { topic, date: todayISO() }].slice(-30),
    });
  };

  const appendAi = (text: string, topic: string, practice?: ChatPractice) => {
    const safe = checkText(text).ok ? text : t.chatBlocked;
    setMessages((m) => [...m, { id: idRef.current++, role: "ai", text: safe, practice }]);
    recordTopic(topic);
  };

  const send = async (rawText: string, displayText?: string) => {
    const text = rawText.trim();
    if (!text || typing || simActive) return;
    if (!checkText(text).ok) {
      setMessages((m) => [...m, { id: idRef.current++, role: "system", text: t.chatBlocked }]);
      setInput("");
      return;
    }
    setMessages((m) => [...m, { id: idRef.current++, role: "user", text: displayText ?? text }]);
    setInput("");
    setTyping(true);
    // Soalan status solat dijawab tempatan supaya konsisten dengan log solat.
    const solatReply = solatChatAnswer(text, lang, progressRef.current.solat, new Date());
    if (solatReply) {
      await new Promise((r) => setTimeout(r, 400));
      appendAi(solatReply, "Solat");
      setTyping(false);
      return;
    }
    let answered = false;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(`${BACKEND_BASE}${CHAT_API_PATH}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, lang }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as { reply?: string; topic?: string };
        if (data.reply) {
          setOnline(true);
          appendAi(data.reply, data.topic ?? "e-UPKK AI");
          answered = true;
        }
      }
    } catch {
      // Luar talian / akaun belum disambung — guna bank tempatan.
    }
    if (!answered) {
      setOnline(false);
      await new Promise((r) => setTimeout(r, 500));
      const reply = offlineAnswer(text, lang);
      appendAi(reply.reply, reply.topic, reply.practice);
    }
    setTyping(false);
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-3xl bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <img src={typing ? thinkingImg : avatarImg} alt="e-UPKK AI" className="h-14 w-14 shrink-0 rounded-2xl object-cover" />
          <div className="min-w-0">
            <h2 className="text-2xl font-black text-emerald-950">{t.chatTitle}</h2>
            <p className="text-sm text-emerald-950/70">{t.chatSubtitle}</p>
          </div>
          <span className={`ml-auto shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${online ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}>
            {online ? t.chatOnlineChip : t.chatOfflineChip}
          </span>
        </div>
        {online !== true && (
          <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">{tri(OFFLINE_NOTE, lang)}</p>
        )}
        {simActive && (
          <p className="mt-2 rounded-xl bg-red-50 px-3 py-2 font-bold text-red-800" role="alert">
            {tri(SIM_LOCK_TEXT, lang)}
          </p>
        )}

        <div ref={scrollRef} className="mt-3 max-h-[52vh] overflow-y-auto rounded-2xl bg-emerald-50/50 p-3" aria-live="polite">
          {messages.length <= 1 && (
            <div className="mb-3 text-center">
              <img src={logoImg} alt="UPKK AI" className="mx-auto h-36 w-36 rounded-3xl object-cover shadow-sm" />
            </div>
          )}
          <div className="grid gap-2">
            {messages.map((m) => (
              <div key={m.id} className={`flex items-start gap-2 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                {m.role === "ai" && <img src={avatarImg} alt="" className="mt-1 h-9 w-9 shrink-0 rounded-xl object-cover" />}
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-lg leading-relaxed ${
                    m.role === "user"
                      ? "bg-emerald-700 text-white"
                      : m.role === "system"
                        ? "bg-amber-100 text-amber-950"
                        : "bg-white text-emerald-950 shadow-sm"
                  }`}
                >
                  <p className="whitespace-pre-line">{m.text}</p>
                  {m.practice && <PracticeCard practice={m.practice} lang={lang} />}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex items-start gap-2 justify-start" aria-label={t.chatTyping}>
                <img src={thinkingImg} alt="" className="mt-1 h-9 w-9 shrink-0 rounded-xl object-cover" />
                <div className="flex items-center gap-1.5 rounded-2xl bg-white px-4 py-3 shadow-sm">
                  <span className="chat-dot" />
                  <span className="chat-dot" style={{ animationDelay: "0.15s" }} />
                  <span className="chat-dot" style={{ animationDelay: "0.3s" }} />
                  <span className="ml-2 text-sm font-semibold text-emerald-950/60">{t.chatTyping}…</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <p className="mt-3 text-sm font-bold text-emerald-950/60">{t.chatStarters}</p>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {STARTER_CHIPS.map((chip, i) => (
            <button
              key={i}
              disabled={simActive || typing}
              onClick={() => void send(chip.ms, tri(chip, lang))}
              className="min-h-11 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 font-bold text-emerald-900 disabled:opacity-40"
            >
              {tri(chip, lang)}
            </button>
          ))}
        </div>

        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={simActive}
            placeholder={t.chatPlaceholder}
            aria-label={t.chatPlaceholder}
            className="min-h-12 flex-1 rounded-xl border border-emerald-900/15 px-4 py-2 text-lg text-emerald-950 disabled:opacity-50"
          />
          <button type="submit" disabled={simActive || typing || !input.trim()} className="min-h-12 shrink-0 rounded-xl bg-emerald-700 px-5 py-2 font-bold text-white disabled:opacity-40">
            {t.chatSend}
          </button>
        </form>
      </div>
    </div>
  );
}
