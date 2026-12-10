"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useLenis } from "@/components/animations/SmoothScroll";

const SWATCHES = [
  ["paper", "#FAFAF8"],
  ["paper-2", "#F1F1EE"],
  ["ink", "#171717"],
  ["muted", "#6F6F6C"],
  ["line", "#DEDEDA"],
  ["accent", "#3455FF"],
] as const;

/** Panel oculto con notas de diseño y desarrollo. Se abre con "?". */
export function DevNotes({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations("devnotes");
  const lenis = useLenis();
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    lenis?.stop();
    requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>("button")?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && ref.current) {
        const els = ref.current.querySelectorAll<HTMLElement>("button, a");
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
      lenis?.start();
      prevFocus?.focus?.();
    };
  }, [open, onClose, lenis]);

  if (!mounted) return null;

  const rows: [string, string][] = [
    [t("stackLabel"), "Next.js · React · TypeScript · Tailwind CSS · Motion · GSAP · Lenis"],
    [t("typeLabel"), "Geist · Instrument Serif · IBM Plex Mono"],
    [t("soundLabel"), t("soundValue")],
    [t("photosLabel"), t("photosValue")],
    [t("dataLabel"), "src/data/*.ts"],
  ];

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[95] flex justify-end bg-ink/20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.aside
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby="devnotes-title"
            className="dot-grid relative flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-line bg-paper"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center justify-between border-b border-line bg-paper px-6 py-4">
              <p id="devnotes-title" className="mono text-ink">
                Developer Notes <span className="text-accent">●</span>
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label={t("close")}
                className="grid size-8 place-items-center rounded-full border border-line bg-card transition-colors hover:border-ink/40"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <div className="space-y-8 bg-paper/90 px-6 py-6">
              <p className="serif text-2xl leading-tight text-ink">{t("intro")}</p>
              <dl className="divide-y divide-line border-y border-line">
                {rows.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[7rem_1fr] gap-3 py-3 text-sm">
                    <dt className="mono pt-0.5 text-muted">{k}</dt>
                    <dd className="text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
              <div>
                <p className="mono mb-3 text-muted">{t("paletteLabel")}</p>
                <ul className="grid grid-cols-3 gap-2">
                  {SWATCHES.map(([name, hex]) => (
                    <li key={name} className="border border-line bg-card p-1.5">
                      <span className="block h-10 border border-black/5" style={{ background: hex }} />
                      <span className="mono mt-1.5 block text-[10px] text-muted">
                        {name}
                        <br />
                        {hex}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mono mb-3 text-muted">{t("keysLabel")}</p>
                <ul className="space-y-2 text-sm text-ink">
                  {(["kNotes", "kGallery", "kClose", "kLogo"] as const).map((k) => (
                    <li key={k}>{t(k)}</li>
                  ))}
                </ul>
              </div>
              <p className="border-l-2 border-accent pl-3 text-sm text-muted">{t("outro")}</p>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
