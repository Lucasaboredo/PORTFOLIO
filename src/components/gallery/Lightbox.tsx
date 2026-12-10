"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, X } from "lucide-react";
import { useMounted } from "@/hooks/useMounted";
import { useTranslations } from "next-intl";
import { useLenis } from "@/components/animations/SmoothScroll";
import { useSound } from "@/components/audio/AudioProvider";
import { cn, pad } from "@/lib/utils";
import type { ImageAsset } from "@/types";

export type LightboxImage = ImageAsset & { meta?: string; title?: string };

/**
 * Visor de fotografías: "una pequeña colección de recuerdos".
 * ← → navegan, Esc cierra, F alterna pantalla completa; deslizar en táctil.
 * El foco queda atrapado en el diálogo y vuelve al disparador al cerrar.
 */
export function Lightbox({
  images,
  index,
  onClose,
  onIndexChange,
  title,
}: {
  images: LightboxImage[];
  index: number | null;
  onClose: () => void;
  onIndexChange: (i: number) => void;
  title?: string;
}) {
  const t = useTranslations("lightbox");
  const lenis = useLenis();
  const { play } = useSound();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [direction, setDirection] = useState(0);
  const [fs, setFs] = useState(false);
  const open = index !== null;

  const mounted = useMounted();

  const go = useCallback(
    (delta: number) => {
      if (index === null || images.length < 2) return;
      setDirection(delta);
      play("photo");
      onIndexChange((index + delta + images.length) % images.length);
    },
    [index, images.length, onIndexChange, play],
  );

  const toggleFs = useCallback(() => {
    if (!document.fullscreenElement) void dialogRef.current?.requestFullscreen?.().catch(() => {});
    else void document.exitFullscreen?.();
  }, []);

  useEffect(() => {
    const onFs = () => setFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  // Handlers en refs: el efecto solo corre al abrir/cerrar, así el foco
  // de retorno se captura una vez (el botón que abrió el visor).
  const handlers = useRef({ go, onClose, toggleFs });
  useEffect(() => {
    handlers.current = { go, onClose, toggleFs };
  });

  useEffect(() => {
    if (!open) return;
    const { go, onClose, toggleFs } = {
      go: (d: number) => handlers.current.go(d),
      onClose: () => handlers.current.onClose(),
      toggleFs: () => handlers.current.toggleFs(),
    };
    const returnFocus = document.activeElement as HTMLElement | null;
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.dataset.overlay = "lightbox";
    requestAnimationFrame(() => dialogRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (!document.fullscreenElement) onClose();
      } else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key.toLowerCase() === "f" && !e.metaKey && !e.ctrlKey) toggleFs();
      else if (e.key === "Tab" && dialogRef.current) {
        const els = dialogRef.current.querySelectorAll<HTMLElement>("button");
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      delete document.documentElement.dataset.overlay;
      if (document.fullscreenElement) void document.exitFullscreen?.();
      lenis?.start();
      returnFocus?.focus?.({ preventScroll: true });
    };
  }, [open, lenis]);

  if (!mounted) return null;
  const img = index !== null ? images[index] : null;

  return createPortal(
    <AnimatePresence>
      {open && img && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={title ? `${t("label")} — ${title}` : t("label")}
          className="fixed inset-0 z-[90] flex flex-col bg-paper"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Barra superior */}
          <div className="flex items-center justify-between gap-4 border-b border-line px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:px-6">
            <div className="flex min-w-0 items-baseline gap-4">
              <p className="mono shrink-0 text-ink" aria-live="polite">
                {pad(index! + 1)} <span className="text-muted">/ {pad(images.length)}</span>
              </p>
              {title && <p className="mono truncate text-muted">{title}</p>}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleFs}
                aria-label={fs ? t("exitFullscreen") : t("fullscreen")}
                className="hidden size-9 place-items-center bg-paper-2 hover:bg-accent text-ink transition-colors  sm:grid"
              >
                {fs ? <Minimize2 className="size-3.5" aria-hidden="true" /> : <Maximize2 className="size-3.5" aria-hidden="true" />}
              </button>
              <button
                type="button"
                data-autofocus
                onClick={onClose}
                className="group flex h-10 items-center gap-2 bg-paper-2 px-4 text-[13px] text-ink transition-colors hover:bg-accent active:bg-accent md:h-9"
              >
                {t("close")}
                <X className="size-3.5 transition-transform duration-300 group-hover:rotate-90" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Imagen */}
          <div
            className="relative flex-1 overflow-hidden"
            onClick={(e) => e.target === e.currentTarget && onClose()}
          >
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={img.src}
                custom={direction}
                className="absolute inset-0 px-4 py-4 md:px-20 md:py-6"
                initial={{ opacity: 0, x: direction * 60, rotate: direction * 1.5, clipPath: "inset(6% 6% 6% 6%)" }}
                animate={{ opacity: 1, x: 0, rotate: 0, clipPath: "inset(0% 0% 0% 0%)" }}
                exit={{ opacity: 0, x: direction * -60, rotate: direction * -1.5 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                drag={images.length > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.35}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60 || info.velocity.x < -400) go(1);
                  else if (info.offset.x > 60 || info.velocity.x > 400) go(-1);
                }}
              >
                <div className="relative h-full w-full">
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    sizes="100vw"
                    quality={90}
                    className="pointer-events-none select-none object-contain drop-shadow-[0_18px_30px_rgba(23,23,23,0.16)]"
                    draggable={false}
                    priority
                  />
                </div>
              </motion.div>
            </AnimatePresence>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label={t("prev")}
                  className="absolute left-4 top-1/2 hidden size-11 -translate-y-1/2 place-items-center bg-paper-2 hover:bg-accent text-ink transition-colors hover:border-accent hover:text-accent md:grid"
                >
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label={t("next")}
                  className="absolute right-4 top-1/2 hidden size-11 -translate-y-1/2 place-items-center bg-paper-2 hover:bg-accent text-ink transition-colors hover:border-accent hover:text-accent md:grid"
                >
                  <ChevronRight className="size-5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          {/* Pie de foto y miniaturas */}
          <div className="space-y-3 border-t border-line px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 md:px-6">
            <div className="flex min-h-5 flex-col items-center gap-1 text-center sm:flex-row sm:justify-center sm:gap-3">
              {img.caption && <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">{img.caption}</p>}
              {img.meta && <p className="mono text-muted">{img.meta}</p>}
            </div>
            {images.length > 1 && (
              <div className="no-scrollbar mx-auto flex max-w-full justify-start gap-1.5 overflow-x-auto sm:justify-center">
                {images.map((im, i) => (
                  <button
                    key={im.src}
                    type="button"
                    onClick={() => {
                      setDirection(i > index! ? 1 : -1);
                      play("photo");
                      onIndexChange(i);
                    }}
                    aria-label={t("goTo", { n: i + 1, total: images.length })}
                    aria-current={i === index}
                    className={cn(
                      "relative h-11 w-14 shrink-0 overflow-hidden border bg-paper-2 transition-all duration-300",
                      i === index ? "border-accent opacity-100" : "border-transparent opacity-50 hover:opacity-90",
                    )}
                  >
                    <Image src={im.src} alt="" fill sizes="56px" className="object-cover" style={{ objectPosition: im.position }} />
                  </button>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
