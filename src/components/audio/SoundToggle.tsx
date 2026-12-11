"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { useSound } from "./AudioProvider";

/**
 * Interruptor de sonido. Cuatro barras que se mueven mientras el sonido está
 * activo y quedan planas al silenciarlo. La preferencia se guarda en el navegador.
 */
export function SoundToggle({ className, withLabel = false }: { className?: string; withLabel?: boolean }) {
  const t = useTranslations("nav");
  const { enabled, toggle, play } = useSound();

  return (
    <button
      type="button"
      onClick={() => {
        // Al activar se reproduce la confirmación; al silenciar, nada.
        if (!enabled) {
          toggle();
          play("enable");
        } else toggle();
      }}
      aria-pressed={enabled}
      aria-label={enabled ? t("soundOff") : t("soundOn")}
      title={enabled ? t("soundOff") : t("soundOn")}
      className={cn(
        "mono flex h-11 min-w-11 items-center justify-center gap-2 rounded-full bg-paper-2 px-3 text-ink transition-colors hover:bg-accent md:h-9 md:min-w-9",
        className,
      )}
    >
      <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={cn("w-[2px] origin-bottom bg-current", enabled ? "eq-bar" : "h-[2px]")}
            style={enabled ? { animationDelay: `${i * -0.22}s`, height: "100%" } : undefined}
          />
        ))}
      </span>
      {withLabel && <span>{enabled ? t("soundOnLabel") : t("soundOffLabel")}</span>}
    </button>
  );
}
