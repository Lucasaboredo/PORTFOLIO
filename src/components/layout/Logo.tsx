"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useSound } from "@/components/audio/AudioProvider";
import { useEggs } from "@/components/eggs/EggsProvider";
import { cn } from "@/lib/utils";
import { L_PATH, LS_VIEWBOX, S_PATH } from "./lsmark";
import { PaintedLetters, type PaintState } from "./LsPaint";

/**
 * Marca LS. Al pasar el mouse el naranja entra pintando las letras por dentro;
 * al salir sigue de largo. Con un toque (pantallas táctiles) pasa de una. Con el
 * easter egg (cinco clics) gira, pintada.
 */
export function LogoMark({
  spinning = false,
  paint = "rest",
  paintKey = 0,
  className,
}: {
  spinning?: boolean;
  paint?: PaintState;
  paintKey?: number;
  className?: string;
}) {
  return (
    <svg viewBox={LS_VIEWBOX} className={cn("h-7 w-auto overflow-visible", className)} aria-hidden="true">
      <PaintedLetters paths={[L_PATH, S_PATH]} state={spinning ? "in" : paint} runKey={paintKey} />
    </svg>
  );
}

export function LogoButton({ onActivate, wordmarkHidden = false }: { onActivate?: () => void; wordmarkHidden?: boolean }) {
  const t = useTranslations("eggs");
  const { play } = useSound();
  const { toast } = useEggs();
  const clicks = useRef<number[]>([]);
  const [spinning, setSpinning] = useState(false);
  const [paint, setPaint] = useState<PaintState>("rest");
  const [paintKey, setPaintKey] = useState(0);
  const leave = () => setPaint((p) => (p === "in" ? "out" : p));

  return (
    <button
      type="button"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaint("in")}
      onPointerLeave={(e) => e.pointerType === "mouse" && leave()}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && setPaint("in")}
      onBlur={leave}
      onClick={() => {
        // Sin mouse encima (un toque): el naranja pasa de una.
        if (paint !== "in") {
          setPaint("pass");
          setPaintKey((k) => k + 1);
        }
        const now = Date.now();
        clicks.current = [...clicks.current.filter((c) => now - c < 1400), now];
        if (clicks.current.length >= 5) {
          clicks.current = [];
          setSpinning(true);
          play("discover");
          toast(t("logo"));
          setTimeout(() => setSpinning(false), 1600);
        } else {
          play("click");
          onActivate?.();
        }
      }}
      className="group flex items-center gap-2.5"
    >
      <span className={cn("block transition-transform duration-500", spinning && "animate-[spin_1.2s_var(--ease-snap)]")}>
        <LogoMark spinning={spinning} paint={paint} paintKey={paintKey} />
      </span>
      {/* La misma letra del nombre en el póster del inicio (en el inicio, aparece cuando el nombre del póster llega acá).
          En el celular va en dos líneas, apilado como en el póster, para que entre junto a los botones. */}
      <span
        data-wordmark
        className={cn(
          "display-wide block whitespace-nowrap text-[0.8rem] uppercase leading-[0.86] text-ink max-[359px]:hidden sm:text-[1.05rem] sm:leading-[0.8]",
          wordmarkHidden && "opacity-0",
        )}
      >
        <span data-word className="block sm:inline">
          Luca
        </span>{" "}
        <span data-word className="block sm:inline">
          Saboredo
        </span>
      </span>
      <span className="sr-only">{t("homeHint")}</span>
    </button>
  );
}
