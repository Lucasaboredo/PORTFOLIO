"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CHAT_ASSISTANT_MEMORY_CHARS,
  CHAT_HEADER,
  CHAT_MAX_MESSAGE_CHARS,
  type ChatHttpError,
  type ChatHttpErrorCode,
  type ChatIntent,
  type ChatLink,
  type ChatLocale,
  type ChatStreamErrorCode,
  type ChatStreamEvent,
} from "@/lib/chat/shared";

/**
 * Estado y transporte del chat del lado del cliente.
 * El cliente no aplica ninguna restricción de seguridad: todo se valida
 * en /api/chat. Acá solo se arma el historial y se lee el stream NDJSON.
 */

export interface UiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  links?: ChatLink[];
  intent?: ChatIntent;
  memory?: string;
  status: "streaming" | "done" | "error";
  /** Error del stream (la respuesta parcial se conserva). */
  streamError?: ChatStreamErrorCode | "network";
}

export interface ChatFailure {
  code: ChatHttpErrorCode | "network";
  retryAfter?: number;
}

const HISTORY_SENT = 8;
const uid = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

export interface ChatCallbacks {
  onSend?: () => void;
  onFirstToken?: () => void;
  onDone?: () => void;
}

export function usePortfolioChat(locale: ChatLocale, initialSuggestions: string[], callbacks: ChatCallbacks = {}) {
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>(initialSuggestions);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<ChatFailure | null>(null);
  const [captchaSiteKey, setCaptchaSiteKey] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<UiMessage[]>([]);
  const lastQuestionRef = useRef<string>("");
  const honeypotRef = useRef<string>("");
  const cb = useRef(callbacks);
  useEffect(() => {
    cb.current = callbacks;
  });

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const patchAssistant = (id: string, patch: (m: UiMessage) => UiMessage) =>
    setMessages((list) => list.map((m) => (m.id === id ? patch(m) : m)));

  const send = useCallback(
    async (raw: string, captchaToken?: string) => {
      const text = raw.trim().slice(0, CHAT_MAX_MESSAGE_CHARS);
      if (!text || abortRef.current) return;

      setFailure(null);
      lastQuestionRef.current = text;

      const prior = messagesRef.current
        .filter((m) => m.content && (m.role === "user" || m.status === "done"))
        .slice(-HISTORY_SENT)
        .map((m) => ({
          role: m.role,
          content: m.content.slice(0, m.role === "user" ? CHAT_MAX_MESSAGE_CHARS : CHAT_ASSISTANT_MEMORY_CHARS),
          ...(m.role === "assistant" && m.memory ? { memory: m.memory } : {}),
        }));

      // Si la pregunta se reenvía tras el CAPTCHA, no se duplica en pantalla.
      const isRetry = captchaToken && messagesRef.current.at(-1)?.role === "user" && messagesRef.current.at(-1)?.content === text;
      const userMsg: UiMessage = { id: uid(), role: "user", content: text, status: "done" };
      const assistantId = uid();
      const history = isRetry ? prior.slice(0, -1) : prior;

      setMessages((list) => [...(isRetry ? list : [...list, userMsg]), { id: assistantId, role: "assistant", content: "", status: "streaming" }]);
      setPending(true);
      cb.current.onSend?.();

      const controller = new AbortController();
      abortRef.current = controller;
      let gotToken = false;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json", [CHAT_HEADER]: "1" },
          body: JSON.stringify({
            messages: [...history, { role: "user", content: text }],
            locale,
            memory: true,
            ...(honeypotRef.current ? { website: honeypotRef.current } : {}),
            ...(captchaToken ? { captchaToken } : {}),
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          let data: ChatHttpError = { error: "upstream" };
          try {
            data = (await res.json()) as ChatHttpError;
          } catch {
            /* respuesta sin JSON */
          }
          setMessages((list) => list.filter((m) => m.id !== assistantId));
          if (data.error === "captcha_required" || data.error === "captcha_failed") setCaptchaSiteKey(data.siteKey ?? null);
          setFailure({ code: data.error, retryAfter: data.retryAfter });
          return;
        }

        setCaptchaSiteKey(null);
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let finished = false;

        const handle = (event: ChatStreamEvent) => {
          if (event.type === "meta") {
            patchAssistant(assistantId, (m) => ({ ...m, links: event.links, intent: event.intent }));
            if (event.suggestions.length) setSuggestions(event.suggestions);
          } else if (event.type === "delta") {
            if (!gotToken) {
              gotToken = true;
              cb.current.onFirstToken?.();
            }
            patchAssistant(assistantId, (m) => ({ ...m, content: m.content + event.text }));
          } else if (event.type === "done") {
            finished = true;
            patchAssistant(assistantId, (m) => ({ ...m, status: "done", memory: event.memory }));
          } else if (event.type === "error") {
            finished = true;
            patchAssistant(assistantId, (m) => ({ ...m, status: "error", streamError: event.code }));
          }
        };

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let nl: number;
          while ((nl = buffer.indexOf("\n")) >= 0) {
            const line = buffer.slice(0, nl).trim();
            buffer = buffer.slice(nl + 1);
            if (!line) continue;
            try {
              handle(JSON.parse(line) as ChatStreamEvent);
            } catch {
              /* línea corrupta: se ignora */
            }
          }
        }
        if (!finished) patchAssistant(assistantId, (m) => ({ ...m, status: "error", streamError: "interrupted" }));
        else cb.current.onDone?.();
      } catch {
        const code = controller.signal.aborted ? "interrupted" : "network";
        // Con texto parcial se conserva y se marca; sin texto, se quita la burbuja vacía.
        setMessages((list) =>
          list.flatMap((m) => (m.id !== assistantId ? [m] : m.content ? [{ ...m, status: "error" as const, streamError: code }] : [])),
        );
        if (code === "network") setFailure({ code: "network" });
      } finally {
        abortRef.current = null;
        setPending(false);
      }
    },
    [locale],
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    messagesRef.current = [];
    setMessages([]);
    setFailure(null);
    setCaptchaSiteKey(null);
    setSuggestions(initialSuggestions);
  }, [initialSuggestions]);

  /** Reenvía la última pregunta con el token de Turnstile. */
  const solveCaptcha = useCallback((token: string) => send(lastQuestionRef.current, token), [send]);

  const setHoneypot = useCallback((value: string) => {
    honeypotRef.current = value;
  }, []);

  return { messages, suggestions, pending, failure, captchaSiteKey, send, stop, reset, solveCaptcha, setHoneypot };
}
