"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { animate, AnimatePresence, motion, usePresence, useReducedMotion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useSound } from "@/components/audio/AudioProvider";
import { useLenis } from "@/components/animations/SmoothScroll";
import { usePortfolioChat } from "@/hooks/usePortfolioChat";
import { CHAT_OPEN_EVENT, type ChatLocale } from "@/lib/chat/shared";
import { starterSuggestions } from "@/lib/chat/suggestions";
import { ChatWindow } from "./ChatWindow";
import { LucaAvatar } from "./LucaCharacter";
import { SceneBubble, SceneDeco, sceneMood, useLucaScene } from "./LucaScenes";

type Rect = { top: number; left: number; width: number; height: number };

/** Curva de la transformación: arranca decidida y se posa suave. */
const MORPH_EASE = [0.32, 0.72, 0, 1] as const;

/** Dónde está la cápsula si no se pudo medir (oculta, por ejemplo): su lugar de siempre. */
function launcherFallback(): Rect {
  const phone = window.innerWidth < 640;
  const width = phone ? 60 : 190;
  const height = phone ? 60 : 56;
  const gap = phone ? 16 : 20;
  return { left: window.innerWidth - gap - width, top: window.innerHeight - gap - height, width, height };
}

const px = (n: number) => `${Math.round(n)}px`;

/** La ventana entera y la ventana minimizada (solo la barra de título, abajo a la derecha). */
const WINDOW_CLASS =
  "window fixed inset-0 z-[75] flex h-[100dvh] flex-col overflow-hidden sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[min(40rem,calc(100dvh-6.5rem))] sm:w-[25rem] sm:rounded-[1.75rem] sm:border sm:border-line sm:shadow-[0_30px_70px_-30px_rgb(0_0_0/0.45)]";
const BAR_CLASS =
  "window fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-[75] w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-[1.5rem] border border-line sm:bottom-5 sm:right-5";

/**
 * Dónde quedaría la barra minimizada, sin minimizar todavía: una copia invisible
 * con sus mismas clases y el alto de la barra de título.
 */
function barRect(barHeight: number) {
  const probe = document.createElement("div");
  probe.className = BAR_CLASS;
  Object.assign(probe.style, { height: px(barHeight), visibility: "hidden", pointerEvents: "none" });
  document.body.append(probe);
  const r = probe.getBoundingClientRect();
  const radius = getComputedStyle(probe).borderTopLeftRadius;
  probe.remove();
  return { r, radius };
}

/**
 * Recorte que deja ver, de la ventana `s` corrida `dy` hacia abajo, solo la franja
 * superior con la forma del rectángulo `t` (la barra de título donde va a quedar).
 */
function barClip(s: DOMRect, t: DOMRect, radius: string) {
  return `inset(0px ${px(s.right - t.right)} ${px(s.height - t.height)} ${px(t.left - s.left)} round ${radius})`;
}

/**
 * La ventana del chat como continuación de la cápsula: abre recortada con la
 * forma y el lugar exactos de la cápsula (oscura, con el avatar) y se expande
 * hasta su tamaño; mientras crece, lo oscuro se funde y aparece el contenido.
 * Al cerrar, lo mismo al revés hasta posarse sobre la cápsula. Es un recorte
 * (clip-path), no una escala: el contenido nunca se deforma.
 */
function ChatSurface({
  surface: ref,
  origin,
  reduce,
  className,
  style,
  label,
  name,
  sub,
  children,
}: {
  surface: RefObject<HTMLElement | null>;
  origin: Rect | null;
  reduce: boolean;
  className: string;
  style?: CSSProperties;
  label: string;
  name: string;
  sub: string;
  children: ReactNode;
}) {
  const [isPresent, safeToRemove] = usePresence();
  const veil = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);

  /** El recorte que deja ver solo la cápsula (y ubica su réplica), en coordenadas de la ventana. */
  const pillClip = () => {
    const s = ref.current!.getBoundingClientRect();
    const o = origin && origin.width > 0 ? origin : launcherFallback();
    if (pill.current) {
      Object.assign(pill.current.style, { left: px(o.left - s.left), top: px(o.top - s.top), width: px(o.width), height: px(o.height) });
    }
    const top = o.top - s.top;
    const right = s.right - (o.left + o.width);
    const bottom = s.bottom - (o.top + o.height);
    const left = o.left - s.left;
    return `inset(${px(top)} ${px(right)} ${px(bottom)} ${px(left)} round ${px(o.height / 2)})`;
  };
  const fullClip = () => `inset(0px 0px 0px 0px round ${getComputedStyle(ref.current!).borderTopLeftRadius})`;

  // Abrir (antes del primer cuadro, así nunca se ve la ventana entera de golpe).
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !veil.current || !pill.current || !body.current) return;
    if (reduce) {
      veil.current.style.opacity = "0";
      animate(el, { opacity: [0, 1] }, { duration: 0.2 });
      return;
    }
    const from = pillClip();
    el.style.clipPath = from;
    const grow = animate(el, { clipPath: [from, fullClip()] }, { duration: 0.55, ease: MORPH_EASE });
    // Sin recorte al terminar: vuelve la sombra de la ventana. Un cuadro después,
    // porque al terminar la animación se vuelve a escribir su valor final.
    grow.then(() =>
      requestAnimationFrame(() => {
        if (ref.current) ref.current.style.clipPath = "";
      }),
    );
    animate(pill.current, { opacity: [1, 0] }, { duration: 0.14, delay: 0.06, ease: "easeOut" });
    animate(veil.current, { opacity: [1, 0] }, { duration: 0.26, delay: 0.12, ease: "easeOut" });
    animate(body.current, { opacity: [0, 1], y: [10, 0] }, { duration: 0.32, delay: 0.18, ease: [0.16, 1, 0.3, 1] });
    return () => grow.stop();
    // Solo al montarse.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cerrar: el camino inverso, y recién al final se retira.
  useEffect(() => {
    if (isPresent) return;
    const el = ref.current;
    if (!el || !veil.current || !pill.current || !body.current || reduce) {
      safeToRemove?.();
      return;
    }
    const shrink = animate(el, { clipPath: [fullClip(), pillClip()] }, { duration: 0.42, ease: [0.5, 0, 0.2, 1] });
    animate(body.current, { opacity: 0 }, { duration: 0.12 });
    animate(veil.current, { opacity: 1 }, { duration: 0.2, delay: 0.06 });
    animate(pill.current, { opacity: 1 }, { duration: 0.14, delay: 0.24 });
    shrink.then(() => safeToRemove?.());
    return () => shrink.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPresent]);

  return (
    <section ref={ref} role="dialog" aria-label={label} style={style} className={className}>
      {/* Ocupa todo el alto de la ventana (la ventana de chat es una columna flexible). */}
      <div ref={body} className="flex min-h-0 flex-1 flex-col">
        {children}
      </div>
      {/* La cápsula mientras se transforma: fondo oscuro y su avatar en su lugar. */}
      <div ref={veil} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 bg-night opacity-0">
        <div ref={pill} className="absolute flex items-center justify-center gap-3 text-night-ink sm:justify-start sm:pl-1.5 sm:pr-5">
          <LucaAvatar className="size-12 shrink-0 rounded-full ring-2 ring-signal ring-offset-2 ring-offset-night sm:size-11" />
          <span className="hidden text-left leading-tight sm:block">
            <span className="block whitespace-nowrap text-[0.95rem] font-semibold tracking-[-0.01em]">{name}</span>
            <span className="block whitespace-nowrap text-[0.75rem] text-night-ink/60">{sub}</span>
          </span>
        </div>
      </div>
    </section>
  );
}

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
  const surfaceRef = useRef<HTMLElement>(null);
  /** Minimizar y restaurar se animan; mientras dura, otro toque se ignora. */
  const morphing = useRef(false);
  /** Al restaurar: dónde estaba la barra, para que la ventana se despliegue desde ahí. */
  const unfoldFrom = useRef<DOMRect | null>(null);
  /** Dónde estaba la cápsula al abrir: de ahí crece la ventana y ahí vuelve. */
  const [origin, setOrigin] = useState<Rect | null>(null);
  /** Tras el primer cierre la cápsula ya no rebota al volver: la ventana se posa sobre ella. */
  const [closedOnce, setClosedOnce] = useState(false);
  // Escena según lo que se está leyendo (solo mientras el chat está cerrado).
  const scene = useLucaScene();

  const chat = usePortfolioChat(locale, initial, {
    onSend: () => play("click"),
    onFirstToken: () => play("note", { pitch: 1.5 }),
    onDone: () => play("note", { pitch: 2 }),
  });

  const show = useCallback(() => {
    const r = launcherRef.current?.getBoundingClientRect();
    setOrigin(r && r.width > 0 ? { top: r.top, left: r.left, width: r.width, height: r.height } : null);
    morphing.current = false;
    unfoldFrom.current = null;
    setOpen(true);
    setMinimized(false);
    play("open");
  }, [play]);

  const close = useCallback(() => {
    setClosedOnce(true);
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

  /**
   * Minimizar: la ventana baja y se enrolla detrás de su barra de título hasta
   * quedar como la barra, abajo a la derecha. Restaurar: lo inverso, la barra
   * sube y la conversación se despliega debajo.
   */
  const toggleMinimized = () => {
    play("click", { pitch: 1.2 });
    const el = surfaceRef.current;
    const bar = el?.querySelector<HTMLElement>("[data-chat-bar]");
    if (morphing.current) return;
    if (!el || !bar || reduce) {
      setMinimized((m) => !m);
      return;
    }
    if (minimized) {
      unfoldFrom.current = el.getBoundingClientRect();
      setMinimized(false);
      return;
    }
    const s = el.getBoundingClientRect();
    const { r: t, radius } = barRect(bar.offsetHeight + (el.offsetHeight - el.clientHeight));
    const from = `inset(0px 0px 0px 0px round ${getComputedStyle(el).borderTopLeftRadius})`;
    morphing.current = true;
    animate(el, { clipPath: [from, barClip(s, t, radius)], y: [0, t.top - s.top] }, { duration: 0.42, ease: [0.5, 0, 0.2, 1] }).then(() => {
      setMinimized(true);
    });
  };

  // Tras el cambio, antes de pintar: limpiar lo de minimizar o arrancar el despliegue.
  useLayoutEffect(() => {
    const el = surfaceRef.current;
    if (!el) return;
    if (minimized) {
      // Ya, y un cuadro después por si la animación vuelve a escribir su valor final.
      const clear = () => {
        el.style.clipPath = "";
        el.style.transform = "";
      };
      clear();
      const raf = requestAnimationFrame(clear);
      morphing.current = false;
      return () => cancelAnimationFrame(raf);
    }
    const b = unfoldFrom.current;
    unfoldFrom.current = null;
    if (!b) return;
    const s = el.getBoundingClientRect();
    const from = barClip(s, b, getComputedStyle(el).borderTopLeftRadius === "0px" ? "24px" : getComputedStyle(el).borderTopLeftRadius);
    el.style.clipPath = from;
    morphing.current = true;
    const unfold = animate(
      el,
      { clipPath: [from, `inset(0px 0px 0px 0px round ${getComputedStyle(el).borderTopLeftRadius})`], y: [b.top - s.top, 0] },
      { duration: 0.5, ease: MORPH_EASE },
    );
    unfold.then(() =>
      requestAnimationFrame(() => {
        el.style.clipPath = "";
        el.style.transform = "";
        morphing.current = false;
      }),
    );
  }, [minimized]);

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
            // Entrada con un leve rebote (la primera vez; después la ventana se posa sobre ella).
            initial={reduce || closedOnce ? false : { opacity: 0, y: 28, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 420, damping: 14, mass: 0.8 } }}
            // Al abrir se retira en el acto: la ventana arranca justo encima, con su forma.
            exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.06 } }}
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
              {/* Los drones y adornos de la escena (en el celular, sin el globo de texto). */}
              <SceneDeco scene={scene} />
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
          <ChatSurface
            key="window"
            surface={surfaceRef}
            origin={origin}
            reduce={!!reduce}
            label={t("dialogLabel")}
            name={t("launcher")}
            sub={t("launcherSub")}
            style={vv && !minimized ? { height: vv.height, top: vv.top, bottom: "auto" } : undefined}
            className={minimized ? BAR_CLASS : WINDOW_CLASS}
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
              onMinimize={toggleMinimized}
              onClose={close}
              onCaptcha={(token) => void chat.solveCaptcha(token)}
              onHoneypot={chat.setHoneypot}
              onInternalLink={onInternalLink}
            />
          </ChatSurface>
        )}
      </AnimatePresence>
    </>
  );
}
