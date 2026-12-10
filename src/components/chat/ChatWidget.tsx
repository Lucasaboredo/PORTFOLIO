"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useSound } from "@/components/audio/AudioProvider";
import { useLenis } from "@/components/animations/SmoothScroll";
import { usePortfolioChat } from "@/hooks/usePortfolioChat";
import { CHAT_OPEN_EVENT, type ChatLocale } from "@/lib/chat/shared";
import { starterSuggestions } from "@/lib/chat/suggestions";
import { AskLucaIcon } from "./AskLucaIcon";
import { ChatWindow } from "./ChatWindow";

/**
 * Ask Luca: botón flotante + ventana del asistente.
 * Nunca se abre solo ni muestra notificaciones: lo abre el visitante
 * (botón flotante o el acceso de la presentación).
 */
export function ChatWidget() {
  const locale = useLocale() as ChatLocale;
  const t = useTranslations("chat");
  const { play } = useSound();
  const lenis = useLenis();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [initial] = useState(() => starterSuggestions(locale));
  const launcherRef = useRef<HTMLButtonElement>(null);

  const chat = usePortfolioChat(locale, initial, {
    onSend: () => play("click"),
    onFirstToken: () => play("note", { pitch: 1.5 }),
    onDone: () => play("note", { pitch: 2 }),
  });

  const show = useCallback(() => {
    setOpen(true);
    setMinimized(false);
    play("open");
  }, [play]);

  const close = useCallback(() => {
    setOpen(false);
    play("click", { pitch: 0.8 });
    requestAnimationFrame(() => launcherRef.current?.focus({ preventScroll: true }));
  }, [play]);

  useEffect(() => {
    const onOpen = () => show();
    window.addEventListener(CHAT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(CHAT_OPEN_EVENT, onOpen);
  }, [show]);

  // Esc cierra la ventana.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  // En mobile el panel ocupa toda la pantalla: se bloquea el scroll de la página.
  useEffect(() => {
    if (!open || minimized) return;
    const mq = window.matchMedia("(max-width: 639px)");
    if (!mq.matches) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    lenis?.stop();
    return () => {
      root.style.overflow = prev;
      lenis?.start();
    };
  }, [open, minimized, lenis]);

  const onInternalLink = () => {
    if (window.matchMedia("(max-width: 639px)").matches) setOpen(false);
  };

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            key="launcher"
            ref={launcherRef}
            type="button"
            onClick={show}
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: 12 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            aria-label={t("launcherLabel")}
            aria-haspopup="dialog"
            className="group mono fixed bottom-4 right-4 z-[70] flex h-11 items-center gap-2 bg-ink pl-3 pr-4 text-paper shadow-[3px_3px_0_var(--color-accent)] transition-[transform,box-shadow] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-none sm:bottom-5 sm:right-5"
          >
            <AskLucaIcon className="size-5 text-paper" active={chat.pending} />
            <span>{t("launcher")}</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.section
            key="window"
            role="dialog"
            aria-label={t("dialogLabel")}
            initial={reduce ? false : { opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: "bottom right" }}
            className={
              minimized
                ? "window fixed bottom-5 right-5 z-[75] w-[min(24rem,calc(100vw-2.5rem))] overflow-hidden"
                : "window fixed inset-0 z-[75] flex h-[100dvh] flex-col overflow-hidden sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[min(40rem,calc(100dvh-6.5rem))] sm:w-[25rem]"
            }
          >
            <ChatWindow
              locale={locale}
              messages={chat.messages}
              suggestions={chat.suggestions}
              pending={chat.pending}
              failure={chat.failure}
              captchaSiteKey={chat.captchaSiteKey}
              minimized={minimized}
              onSend={(q) => void chat.send(q)}
              onStop={chat.stop}
              onReset={() => {
                chat.reset();
                play("click", { pitch: 0.9 });
              }}
              onMinimize={() => {
                setMinimized((m) => !m);
                play("click", { pitch: 1.2 });
              }}
              onClose={close}
              onCaptcha={(token) => void chat.solveCaptcha(token)}
              onHoneypot={chat.setHoneypot}
              onInternalLink={onInternalLink}
            />
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
