"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useSound } from "@/components/audio/AudioProvider";
import { useLenis } from "@/components/animations/SmoothScroll";
import { usePortfolioChat } from "@/hooks/usePortfolioChat";
import { CHAT_OPEN_EVENT, type ChatLocale } from "@/lib/chat/shared";
import { starterSuggestions } from "@/lib/chat/suggestions";
import { ChatWindow } from "./ChatWindow";
import { LucaAvatar } from "./LucaCharacter";
import { SceneBubble, SceneDeco, sceneMood, useLucaScene } from "./LucaScenes";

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
  // Escena según lo que se está leyendo (solo mientras el chat está cerrado).
  const scene = useLucaScene();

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

  // iOS no achica el viewport al abrir el teclado: el panel se ajusta al área visible
  // (visualViewport) para que el campo de texto y el botón de envío queden a la vista.
  const [vv, setVv] = useState<{ height: number; top: number } | null>(null);
  useEffect(() => {
    const view = window.visualViewport;
    if (!open || minimized || !view) return;
    const mq = window.matchMedia("(max-width: 639px)");
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!mq.matches) return setVv(null);
        // Solo hace falta cuando el teclado tapa parte de la pantalla.
        const covered = window.innerHeight - view.height > 80;
        setVv(covered ? { height: Math.round(view.height), top: Math.round(view.offsetTop) } : null);
      });
    };
    update();
    view.addEventListener("resize", update);
    view.addEventListener("scroll", update);
    return () => {
      cancelAnimationFrame(raf);
      view.removeEventListener("resize", update);
      view.removeEventListener("scroll", update);
      setVv(null);
    };
  }, [open, minimized]);

  const onInternalLink = () => {
    if (window.matchMedia("(max-width: 639px)").matches) setOpen(false);
  };

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.div
            key="launcher"
            className="ask-launcher fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-[70] flex flex-col items-end gap-2.5 sm:bottom-5 sm:right-5"
            // Entrada con un leve rebote.
            initial={reduce ? false : { opacity: 0, y: 28, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 420, damping: 14, mass: 0.8 } }}
            exit={reduce ? undefined : { opacity: 0, y: 12, transition: { duration: 0.2 } }}
          >
            {/* Reacción a la escena: al tocarla abre el chat con la pregunta.
                En mobile no se muestra, para no tapar la pantalla. */}
            <div className="max-sm:hidden">
              <SceneBubble
                key={scene ?? "none"}
                scene={scene}
                text={scene ? t(`scenes.${scene}`) : ""}
                question={scene ? t(`sceneQuestions.${scene}`) : ""}
                onAsk={(q) => {
                  show();
                  void chat.send(q);
                }}
              />
            </div>
          <motion.button
            ref={launcherRef}
            type="button"
            onClick={show}
            aria-label={t("launcherLabel")}
            aria-haspopup="dialog"
            className="group relative flex size-[3.75rem] items-center justify-center gap-3 rounded-full bg-ink text-paper shadow-[0_14px_30px_-14px_rgb(17_18_20/0.6)] ring-1 ring-paper/10 transition-[translate,box-shadow,opacity] duration-200 hover:-translate-y-0.5 hover:shadow-[0_20px_38px_-14px_rgb(17_18_20/0.65)] active:translate-y-0 active:scale-[0.97] sm:h-14 sm:w-auto sm:justify-start sm:pl-1.5 sm:pr-5"
          >
            <span className="relative shrink-0">
              <motion.span
                key={scene ?? "none"}
                className="block"
                initial={reduce || !scene ? false : { y: 0 }}
                animate={reduce || !scene ? undefined : { y: [0, -5, 0], transition: { duration: 0.4, ease: "easeOut" } }}
              >
                <LucaAvatar
                  mood={chat.pending ? "thinking" : (sceneMood(scene) ?? "neutral")}
                  hoverHappy
                  className="size-12 rounded-full ring-2 ring-accent ring-offset-2 ring-offset-ink transition-transform duration-300 ease-[var(--ease-pop)] group-hover:-rotate-6 group-hover:scale-105 sm:size-11"
                />
              </motion.span>
              {/* «En línea». */}
              <span className="absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full border-[3px] border-ink bg-ok" aria-hidden="true" />
              {/* Los drones y adornos de la escena, solo con pantalla grande. */}
              <span className="max-sm:hidden">
                <SceneDeco scene={scene} />
              </span>
            </span>
            {/* En celulares el botón es solo el ícono, para no tapar contenido. */}
            <span className="hidden text-left leading-tight sm:block">
              <span className="block text-[0.95rem] font-semibold tracking-[-0.01em]">{t("launcher")}</span>
              <span className="block text-[0.75rem] text-paper/60">{t("launcherSub")}</span>
            </span>
          </motion.button>
          </motion.div>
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
            style={{
              transformOrigin: "bottom right",
              ...(vv && !minimized ? { height: vv.height, top: vv.top, bottom: "auto" } : {}),
            }}
            className={
              minimized
                ? "window fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-[75] w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-[1.5rem] border border-line sm:bottom-5 sm:right-5"
                : "window fixed inset-0 z-[75] flex h-[100dvh] flex-col overflow-hidden sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[min(40rem,calc(100dvh-6.5rem))] sm:w-[25rem] sm:rounded-[1.75rem] sm:border sm:border-line sm:shadow-[0_30px_70px_-30px_rgb(0_0_0/0.45)]"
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
