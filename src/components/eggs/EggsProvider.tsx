"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useSound } from "@/components/audio/AudioProvider";
import { DevNotes } from "./DevNotes";

/**
 * Pequeños detalles ocultos:
 * - Toasts breves (mensajes al hacer clic en detalles gráficos).
 * - Panel "Developer Notes": tecla "?" (o el botón discreto del footer).
 */
type Ctx = {
  toast: (message: string) => void;
  openNotes: () => void;
};

const EggsCtx = createContext<Ctx>({ toast: () => {}, openNotes: () => {} });
export const useEggs = () => useContext(EggsCtx);

export function EggsProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<{ id: number; text: string } | null>(null);
  const [notes, setNotes] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { play } = useSound();

  const toast = useCallback((text: string) => {
    clearTimeout(timer.current);
    setMessage({ id: Date.now(), text });
    timer.current = setTimeout(() => setMessage(null), 3600);
  }, []);

  const openNotes = useCallback(() => {
    play("discover");
    setNotes(true);
  }, [play]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("input, textarea, [contenteditable]")) return;
      if (e.key === "?" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setNotes((v) => {
          if (!v) play("discover");
          return !v;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    // Una pista para quien abra la consola.
    console.log(
      "%cLS%c  Hola, curioso/a. Presioná  ?  en cualquier parte del sitio.",
      "background:#ff5a1f;color:#0e0e0d;font:600 12px monospace;padding:4px 6px",
      "font:12px monospace;color:#6f6f6c",
    );
    return () => window.removeEventListener("keydown", onKey);
  }, [play]);

  return (
    <EggsCtx.Provider value={{ toast, openNotes }}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed bottom-5 left-5 z-[80] max-w-[min(22rem,calc(100vw-2.5rem))]">
        <AnimatePresence>
          {message && (
            <motion.p
              key={message.id}
              initial={{ opacity: 0, y: 12, rotate: -1.5 }}
              animate={{ opacity: 1, y: 0, rotate: -0.5 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-start gap-2.5 border border-line bg-card px-3.5 py-2.5 text-[13px] leading-snug text-ink shadow-[var(--shadow-lift)]"
            >
              <span className="mt-[5px] size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
              {message.text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <DevNotes open={notes} onClose={() => setNotes(false)} />
    </EggsCtx.Provider>
  );
}
