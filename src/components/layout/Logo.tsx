"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useSound } from "@/components/audio/AudioProvider";
import { useEggs } from "@/components/eggs/EggsProvider";
import { cn } from "@/lib/utils";
import { GAP_PATH, L_PATH, LS_VIEWBOX, S_PATH } from "./lsmark";

/**
 * Marca LS: la L de bloque y la S de trazo, con el corte diagonal entre ambas.
 * Al pasar el mouse la S se separa apenas por la diagonal y el corte se enciende
 * en naranja; con el easter egg (cinco clics) gira.
 */
export function LogoMark({ spinning = false, className }: { spinning?: boolean; className?: string }) {
  return (
    <svg viewBox={LS_VIEWBOX} className={cn("h-7 w-auto overflow-visible", className)} aria-hidden="true">
      <path d={GAP_PATH} className={cn("fill-accent transition-opacity duration-300", spinning ? "opacity-100" : "opacity-0 group-hover:opacity-100")} />
      <path d={L_PATH} className="fill-ink" />
      <path
        d={S_PATH}
        className={cn(
          "fill-ink transition-transform duration-500 ease-[var(--ease-pop)]",
          spinning ? "[transform:translate(34px,-31px)]" : "group-hover:[transform:translate(22px,-20px)]",
        )}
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
      <span className="hidden text-[0.95rem] font-extrabold tracking-[-0.03em] text-ink [font-variation-settings:'wdth'_118] sm:block">Luca Saboredo</span>
      <span className="sr-only">{t("homeHint")}</span>
    </button>
  );
}
