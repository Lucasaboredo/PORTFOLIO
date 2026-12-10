"use client";

import { useLocale, useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { useEffect, useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { useSound } from "@/components/audio/AudioProvider";
import { cn } from "@/lib/utils";

/**
 * Selector ES / EN. Mantiene la ruta (traducida) y el ancla actual.
 * Durante el cambio, el contenido se atenúa brevemente (html[data-switching]).
 */
export function LanguageSwitcher({ className, large = false }: { className?: string; large?: boolean }) {
  const locale = useLocale();
  const t = useTranslations("nav");
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const { play } = useSound();
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    document.documentElement.removeAttribute("data-switching");
  }, [locale]);

  const change = (next: string) => {
    if (next === locale) return;
    play("lang");
    document.documentElement.setAttribute("data-switching", "");
    startTransition(() => {
      const hash = window.location.hash;
      // @ts-expect-error -- pathname y params siempre corresponden a la ruta actual
      router.replace({ pathname, params }, { locale: next, scroll: false });
      if (hash) setTimeout(() => history.replaceState(null, "", hash), 0);
    });
  };

  return (
    <div
      role="group"
      aria-label={t("language")}
      aria-busy={pending}
      className={cn(
        "relative flex items-center rounded-full border border-line bg-card p-0.5 font-mono",
        large ? "text-sm" : "text-[10.5px]",
        className,
      )}
    >
      {routing.locales.map((loc) => (
        <button
          key={loc}
          type="button"
          lang={loc}
          onClick={() => change(loc)}
          aria-pressed={loc === locale}
          className={cn(
            "relative rounded-full uppercase tracking-[0.06em] transition-colors duration-300",
            large ? "px-4 py-1.5" : "px-2 py-[3px]",
            loc === locale ? "bg-ink text-paper" : "text-muted hover:text-ink",
          )}
        >
          <span aria-hidden="true">{loc}</span>
          <span className="sr-only">{loc === locale ? (loc === "es" ? "Español" : "English") : t("switchTo")}</span>
        </button>
      ))}
    </div>
  );
}
