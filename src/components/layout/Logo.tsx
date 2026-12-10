"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useSound } from "@/components/audio/AudioProvider";
import { useEggs } from "@/components/eggs/EggsProvider";
import { cn } from "@/lib/utils";
import { MONO_ACCENT, MONO_PIXELS } from "./monogram";

/**
 * Monograma LS pixelado: bloques negros sobre fondo blanco y un píxel de acento.
 * Al pasar el mouse, el píxel de acento titila; con el easter egg (cinco clics)
 * los bloques hacen una ola en secuencia.
 */
export function LogoMark({ spinning = false, className }: { spinning?: boolean; className?: string }) {
  const S = 0.8; // tamaño de cada bloque dentro de la celda
  const o = (1 - S) / 2;
  return (
    <svg viewBox="-1.5 -2.5 12 12" className={cn("size-8", className)} aria-hidden="true">
      <rect x="-1.3" y="-2.3" width="11.6" height="11.6" rx="0.7" className="fill-card stroke-line" strokeWidth="0.35" />
      {MONO_PIXELS.map(([x, y], i) => (
        <rect
          key={`${x}-${y}`}
          x={x + o}
          y={y + o}
          width={S}
          height={S}
          rx="0.08"
          className="fill-ink transition-transform duration-300 ease-[var(--ease-snap)]"
          style={{
            transform: spinning ? "translateY(-0.9px)" : undefined,
            transitionDelay: spinning ? `${i * 28}ms` : `${(MONO_PIXELS.length - i) * 12}ms`,
          }}
        />
      ))}
      <rect
        x={MONO_ACCENT[0] + o}
        y={MONO_ACCENT[1] + o}
        width={S}
        height={S}
        rx="0.08"
        className={cn("fill-accent", spinning ? "animate-pulse" : "group-hover:animate-pulse")}
      />
    </svg>
  );
}

export function LogoButton({ onActivate }: { onActivate?: () => void }) {
  const t = useTranslations("eggs");
  const { play } = useSound();
  const { toast } = useEggs();
  const clicks = useRef<number[]>([]);
  const [spinning, setSpinning] = useState(false);

  return (
    <button
      type="button"
      onClick={() => {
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
        <LogoMark spinning={spinning} />
      </span>
      <span className="sr-only text-[13px] font-medium tracking-tight text-ink lg:not-sr-only">Luca Saboredo</span>
      <span className="sr-only">{t("homeHint")}</span>
    </button>
  );
}
