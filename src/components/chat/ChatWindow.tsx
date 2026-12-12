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
  "grid size-10 place-items-center rounded-full text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink focus-visible:bg-paper-2 active:bg-paper-2 disabled:opacity-30 disabled:hover:bg-transparent sm:size-8";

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

  // Con mouse y teclado físico el campo queda listo para escribir. En pantallas
  // táctiles no: el chat se abre entero y el teclado aparece recién al tocar el campo.
  useEffect(() => {
    if (p.minimized || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    inputRef.current?.focus({ preventScroll: true });
  }, [p.minimized]);

  // Cuando el teclado achica el chat, el último mensaje sigue a la vista.
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      if (stickRef.current) el.scrollTop = el.scrollHeight;
    });
    ro.observe(el);
    return () => ro.disconnect();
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
      <div data-chat-bar className="flex items-center gap-3 border-b border-line/70 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:pt-3">
        <span className="relative shrink-0">
          <LucaAvatar mood={mood} className="size-11 rounded-full ring-1 ring-line" />
          <span className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-card bg-emerald-400" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-[15px] font-semibold leading-none tracking-[-0.01em] text-ink">
            {t("title")}
            <span className="mono rounded-full bg-ink px-2 py-[3px] text-[10px] leading-none text-paper">{t("badge")}</span>
          </p>
          <p className="mt-1 truncate text-[12.5px] leading-none text-muted">{t("subtitle")}</p>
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
            className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-5"
          >
            {p.messages.length === 0 ? (
              // Bienvenida: Luca saluda junto al mensaje inicial.
              <div className="flex items-end gap-3">
                <LucaPose pose="greeting" className="h-32 shrink-0 sm:h-28" />
                <p className="mb-4 rounded-[1.25rem] rounded-bl-md bg-paper-2 px-4 py-3 text-[14.5px] leading-relaxed text-ink">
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
              <p className="rounded-2xl bg-highlight px-4 py-2.5 text-[13.5px] text-accent-ink" role="alert">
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
          <form onSubmit={submit} className="px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1 sm:pb-3">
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
            <div className="flex items-end gap-2 rounded-[1.6rem] border border-line bg-paper-2/70 p-1.5 pl-2 transition-[border-color,box-shadow,background-color] focus-within:border-line-strong focus-within:bg-card focus-within:shadow-[0_6px_20px_-12px_rgb(0_0_0/0.35)]">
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
                className="max-h-28 min-h-9 flex-1 resize-none bg-transparent px-2 py-[0.45rem] text-base leading-snug text-ink outline-none placeholder:text-muted sm:text-[14.5px]"
              />
              {busy ? (
                <button type="button" onClick={p.onStop} className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-paper sm:size-9" aria-label={t("stop")} title={t("stop")}>
                  <Square className="size-3.5" fill="currentColor" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-paper transition-[background-color,scale] hover:scale-105 hover:bg-accent disabled:scale-100 disabled:bg-line-strong disabled:text-paper sm:size-9"
                  aria-label={t("send")}
                  title={t("send")}
                >
                  <ArrowUp className="size-4" strokeWidth={2} />
                </button>
              )}
            </div>
            <div className="mt-1.5 flex items-start justify-between gap-3 px-3">
              {/* Aviso discreto: las consultas se guardan de forma anónima. */}
              <p className="text-[0.72rem] leading-snug text-muted">{t("logNotice")}</p>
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
