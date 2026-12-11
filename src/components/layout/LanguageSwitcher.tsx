"use client";

import { useLocale, useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { useEffect, useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { useSound } from "@/components/audio/AudioProvider";
import { cn } from "@/lib/utils";

/** Ancla (#seccion) pendiente de restaurar cuando termina el cambio de idioma. */
const HASH_KEY = "ls:lang-hash";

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
    const hash = sessionStorage.getItem(HASH_KEY);
    if (hash) {
      sessionStorage.removeItem(HASH_KEY);
      history.replaceState(history.state, "", window.location.pathname + window.location.search + hash);
    }
  }, [locale]);

  const change = (next: string) => {
    if (next === locale) return;
    play("lang");
    document.documentElement.setAttribute("data-switching", "");
    // Con un ancla en la URL (lo habitual después de usar el menú) la navegación entre
    // idiomas no se completaba: se quita antes de navegar y se restaura al terminar.
    const hash = window.location.hash;
    if (hash) {
      sessionStorage.setItem(HASH_KEY, hash);
      history.replaceState(history.state, "", window.location.pathname + window.location.search);
    }
    startTransition(() => {
      // @ts-expect-error -- pathname y params siempre corresponden a la ruta actual
      router.replace({ pathname, params }, { locale: next, scroll: false });
    });
  };

  return (
    <div
      role="group"
      aria-label={t("language")}
      aria-busy={pending}
      className={cn(
        "relative flex h-11 items-center rounded-full bg-paper-2 p-1 font-medium md:h-9",
        large ? "text-base" : "text-[0.8125rem]",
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
            "relative h-full rounded-full transition-colors duration-300",
            large ? "min-w-14 px-4" : "min-w-9 px-2.5",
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
