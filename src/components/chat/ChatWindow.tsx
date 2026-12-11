"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useTranslations } from "next-intl";
import { ArrowUp, Minus, RotateCcw, Square, X } from "lucide-react";
import type { ChatFailure, UiMessage } from "@/hooks/usePortfolioChat";
import { CHAT_MAX_MESSAGE_CHARS, type ChatLocale } from "@/lib/chat/shared";
import { cn } from "@/lib/utils";
import { ChatMessage, type ChatMessageLabels } from "./ChatMessage";
import { LucaAvatar, LucaPose, type LucaMood } from "./LucaCharacter";
import { SuggestedQuestions } from "./SuggestedQuestions";
import { Turnstile } from "./Turnstile";

interface Props {
  locale: ChatLocale;
  messages: UiMessage[];
  suggestions: string[];
  pending: boolean;
  failure: ChatFailure | null;
  captchaSiteKey: string | null;
  minimized: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
  onReset: () => void;
  onMinimize: () => void;
  onClose: () => void;
  onCaptcha: (token: string) => void;
  onHoneypot: (value: string) => void;
  onInternalLink: () => void;
}

const ICON_BTN =
  "grid size-10 place-items-center text-ink transition-colors hover:bg-paper-2 focus-visible:bg-paper-2 active:bg-paper-2 disabled:opacity-30 disabled:hover:bg-transparent sm:size-8";

export function ChatWindow(p: Props) {
  const t = useTranslations("chat");
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);

  const last = p.messages.at(-1);
  const busy = p.pending;

  // Cara del personaje según el estado: piensa mientras espera, habla mientras
  // llega la respuesta y sonríe un momento al terminar.
  const lastDoneId = last?.role === "assistant" && last.status === "done" ? last.id : null;
  const [settledId, setSettledId] = useState<string | null>(null);
  useEffect(() => {
    if (!lastDoneId) return;
    const id = window.setTimeout(() => setSettledId(lastDoneId), 2600);
    return () => window.clearTimeout(id);
  }, [lastDoneId]);
  const justDone = lastDoneId !== null && lastDoneId !== settledId;
  const waiting = busy && last?.role === "assistant" && !last.content;
  const mood: LucaMood = p.failure || last?.status === "error" ? "thinking" : waiting ? "thinking" : busy ? "talking" : justDone ? "happy" : "neutral";

  // Auto-scroll mientras llega la respuesta, salvo que el usuario haya subido a leer.
  useEffect(() => {
    const el = listRef.current;
    if (el && stickRef.current) el.scrollTop = el.scrollHeight;
  }, [p.messages, p.failure]);

  useEffect(() => {
    if (!p.minimized) inputRef.current?.focus({ preventScroll: true });
  }, [p.minimized]);

  // Textarea que crece hasta 4 líneas.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
  }, [draft]);

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    stickRef.current = true;
    p.onSend(text);
    setDraft("");
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  const labels: ChatMessageLabels = {
    you: t("you"),
    assistant: t("assistantName"),
    thinking: t("thinking"),
    related: t("related"),
    streamError: {
      interrupted: t("stream.interrupted"),
      timeout: t("stream.timeout"),
      upstream: t("stream.upstream"),
      blocked: t("stream.blocked"),
      network: t("stream.network"),
    },
  };

  const failureText = p.failure
    ? t(`errors.${p.failure.code}`, { minutes: Math.max(1, Math.ceil((p.failure.retryAfter ?? 60) / 60)) })
    : null;
  const remaining = CHAT_MAX_MESSAGE_CHARS - draft.length;
  // Aviso para lectores de pantalla cuando termina una respuesta (no en cada fragmento).
  const announce = last?.role === "assistant" && last.status === "done" ? t("responseReady") : "";

  return (
    <div className="flex h-full flex-col bg-card">
      {/* Barra de título */}
      <div className="flex items-center gap-3 border-b border-line px-3 pb-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] sm:pt-2.5">
        <LucaAvatar mood={mood} className="size-10 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-[15px] font-semibold leading-none tracking-[-0.01em] text-ink">
            {t("title")}
            <span className="mono bg-accent px-1.5 py-0.5 text-[10px] leading-none text-ink">{t("badge")}</span>
          </p>
          <p className="mono mt-1 truncate text-muted">{t("subtitle")}</p>
        </div>
        <div className="flex shrink-0 items-center">
          <button type="button" onClick={p.onReset} disabled={p.messages.length === 0} className={ICON_BTN} title={t("reset")} aria-label={t("reset")}>
            <RotateCcw className="size-4" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={p.onMinimize}
            className={ICON_BTN}
            title={p.minimized ? t("restore") : t("minimize")}
            aria-label={p.minimized ? t("restore") : t("minimize")}
            aria-expanded={!p.minimized}
          >
            <Minus className="size-4" strokeWidth={1.75} />
          </button>
          <button type="button" onClick={p.onClose} className={ICON_BTN} title={t("close")} aria-label={t("close")}>
            <X className="size-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {!p.minimized && (
        <>
          {/* Conversación */}
          <div
            ref={listRef}
            data-lenis-prevent
            onScroll={(e) => {
              const el = e.currentTarget;
              stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
            }}
            className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-4"
          >
            {p.messages.length === 0 ? (
              // Bienvenida: Luca saluda junto al mensaje inicial.
              <div className="flex items-end gap-3">
                <LucaPose pose="greeting" className="h-32 shrink-0 sm:h-28" />
                <p className="relative mb-3 bg-paper-2 px-3 py-2.5 text-[14.5px] leading-relaxed text-ink before:absolute before:-left-1.5 before:bottom-3 before:size-3 before:rotate-45 before:bg-paper-2">
                  {t("intro")}
                </p>
              </div>
            ) : (
              <p className="text-[14.5px] leading-relaxed text-ink">{t("intro")}</p>
            )}

            {p.messages.length > 0 && (
              <ol className="space-y-5" role="log" aria-label={t("conversation")}>
                {p.messages.map((m) => (
                  <ChatMessage key={m.id} message={m} labels={labels} onInternalLink={p.onInternalLink} />
                ))}
              </ol>
            )}

            {failureText && (
              <p className="mono bg-highlight px-3 py-2 text-accent-ink" role="alert">
                {failureText}
              </p>
            )}

            {p.captchaSiteKey && (
              <div className="space-y-2">
                <p className="text-[13px] text-muted">{t("captcha")}</p>
                <Turnstile siteKey={p.captchaSiteKey} locale={p.locale} onToken={p.onCaptcha} />
              </div>
            )}

            {!busy && (
              <SuggestedQuestions
                items={p.suggestions}
                label={p.messages.length ? t("more") : t("suggestionsLabel")}
                disabled={busy}
                onPick={(q) => {
                  stickRef.current = true;
                  p.onSend(q);
                }}
              />
            )}
            <p className="sr-only" aria-live="polite">
              {announce}
            </p>
          </div>

          {/* Entrada */}
          <form onSubmit={submit} className="border-t border-line px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 sm:pb-3">
            {/* Campo trampa para bots: invisible y fuera del orden de tabulación. */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute -left-[9999px] size-px opacity-0"
              onChange={(e) => p.onHoneypot(e.target.value)}
            />
            <div className="flex items-end gap-2 bg-paper-2 p-1.5 focus-within:bg-highlight">
              <label htmlFor="ask-luca-input" className="sr-only">
                {t("placeholder")}
              </label>
              <textarea
                id="ask-luca-input"
                ref={inputRef}
                rows={1}
                value={draft}
                maxLength={CHAT_MAX_MESSAGE_CHARS}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={onKey}
                placeholder={t("placeholder")}
                className="max-h-28 min-h-9 flex-1 resize-none bg-transparent px-2 py-2 text-base leading-snug text-ink outline-none placeholder:text-muted sm:text-[14.5px]"
              />
              {busy ? (
                <button type="button" onClick={p.onStop} className="grid size-10 shrink-0 place-items-center bg-ink text-paper sm:size-9" aria-label={t("stop")} title={t("stop")}>
                  <Square className="size-3.5" fill="currentColor" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="grid size-10 shrink-0 place-items-center bg-ink text-paper transition-colors hover:bg-accent hover:text-ink disabled:bg-line-strong disabled:text-paper sm:size-9"
                  aria-label={t("send")}
                  title={t("send")}
                >
                  <ArrowUp className="size-4" strokeWidth={2} />
                </button>
              )}
            </div>
            <div className="mt-1.5 flex justify-end">
              <span className={cn("mono shrink-0", remaining < 50 ? "text-accent-ink" : "text-muted")} aria-hidden="true">
                {draft.length}/{CHAT_MAX_MESSAGE_CHARS}
              </span>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
