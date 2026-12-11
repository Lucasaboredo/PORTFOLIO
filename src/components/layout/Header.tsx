"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { socialLinks } from "@/data/social-links";
import { useScrollTo } from "@/components/animations/SmoothScroll";
import { useSound } from "@/components/audio/AudioProvider";
import { Scramble } from "@/components/animations/Scramble";
import { cn } from "@/lib/utils";
import { SoundToggle } from "@/components/audio/SoundToggle";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { LogoButton } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { SectionLink } from "./NavLink";
import { NAV_ITEMS, SECTION_IDS, type NavId } from "./nav-items";
import { useNameMorph } from "./useNameMorph";

/** Enlace externo del header: píldora con borde que se llena de tinta al pasar. */
const BOX =
  "flex h-9 items-center rounded-full border border-line-strong px-4 text-[0.875rem] font-medium tracking-[-0.01em] text-ink transition-[background-color,color,border-color] duration-200 hover:border-ink hover:bg-ink hover:text-paper";

/**
 * Header: una barra oscura, como el footer, en todas las páginas.
 * Header simple: monograma a la izquierda, navegación centrada en mono,
 * y a la derecha GitHub, LinkedIn, contacto e idioma.
 */
export function Header() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const isHome = pathname === "/";
  const scrollTo = useScrollTo();
  const router = useRouter();
  const { play } = useSound();
  const [active, setActive] = useState<NavId | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  // En el inicio, el nombre del póster viaja hasta acá al bajar.
  const morph = useNameMorph(isHome);

  useEffect(() => {
    const onScroll = () => {
      if (!isHome) return;
      const mark = window.innerHeight * 0.4;
      let current: NavId | null = null;
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= mark) current = item.id;
      }
      const contact = document.getElementById(SECTION_IDS.contact);
      if (contact && contact.getBoundingClientRect().top <= mark) current = null;
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  return (
    <>
      <header
        className="theme-night fixed inset-x-0 top-0 z-50 border-b border-line pt-[env(safe-area-inset-top)]"
      >
        {/* Copia del nombre del póster mientras entra en la barra (el header tapa el original). */}
        {isHome && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {["Luca", "Saboredo"].map((word, i) => (
              <span
                key={word}
                ref={(el) => {
                  morph.clones.current[i] = el;
                }}
                className="display-wide invisible absolute left-0 top-0 origin-top-left whitespace-nowrap uppercase leading-[0.8] text-ink will-change-transform"
              >
                {word}
              </span>
            ))}
          </div>
        )}
        <div className="wrap relative grid h-16 grid-cols-[1fr_auto] items-center gap-3 md:gap-4 lg:grid-cols-[1fr_auto_1fr]">
          <div>
            <LogoButton
              wordmarkHidden={isHome && !morph.landed}
              onActivate={() => {
                if (isHome) scrollTo("top");
                else router.push("/");
              }}
            />
          </div>

          <nav aria-label={t("main")} className="hidden lg:block">
            <ul className="flex items-center gap-0.5 rounded-full border border-line bg-card p-1">
              {NAV_ITEMS.map((item) => {
                const on = active === item.id;
                return (
                  <li key={item.id}>
                    <SectionLink
                      id={item.id}
                      aria-current={on ? "true" : undefined}
                      onPointerEnter={() => play("hover", { pitch: 0.9 + NAV_ITEMS.indexOf(item) * 0.08 })}
                      onNavigate={() => play("click")}
                      className={cn(
                        "relative flex h-8 items-center whitespace-nowrap rounded-full px-3.5 text-[0.875rem] font-medium tracking-[-0.01em] transition-colors duration-200",
                        on ? "bg-ink text-paper" : "text-ink-2 hover:bg-paper-2 hover:text-ink",
                      )}
                    >
                      <Scramble text={t(item.key)} />
                    </SectionLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center justify-end gap-1.5 md:gap-2">
            {[socialLinks.github, socialLinks.linkedin, ...(socialLinks.email ? [socialLinks.email] : [])].map((link) => (
              <a
                key={link.label}
                href={link.href}
                {...(link.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                onPointerEnter={() => play("hover")}
                onClick={() => play("open")}
                className={cn(BOX, "hidden md:flex")}
              >
                {link.label}
              </a>
            ))}
            {/* Idioma y sonido quedan siempre a mano, en cualquier ancho. */}
            <LanguageSwitcher />
            <SoundToggle />
            <button
              type="button"
              onClick={() => {
                play("click");
                setMenuOpen((v) => !v);
              }}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="relative grid size-11 place-items-center rounded-full bg-ink text-paper md:size-9 lg:hidden"
              aria-label={menuOpen ? t("close") : t("menu")}
            >
              <span className="relative block h-2.5 w-4" aria-hidden="true">
                <span
                  className={cn(
                    "absolute left-0 top-0 h-[1.5px] w-full bg-paper transition-transform duration-300 ease-[var(--ease-out-expo)]",
                    menuOpen && "translate-y-1 rotate-45",
                  )}
                />
                <span
                  className={cn(
                    "absolute left-0 top-2 h-[1.5px] w-full bg-paper transition-transform duration-300 ease-[var(--ease-out-expo)]",
                    menuOpen && "-translate-y-1 -rotate-45",
                  )}
                />
              </span>
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>{menuOpen && <MobileMenu onClose={() => setMenuOpen(false)} active={active} />}</AnimatePresence>
    </>
  );
}
