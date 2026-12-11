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

/** Botón negro; al pasar, se eleva apenas con una sombra suave. */
const BOX =
  "mono flex h-8 items-center bg-ink px-3 text-paper transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_18px_-10px_rgb(0_0_0/0.6)] active:translate-y-0 active:shadow-none";

/**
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
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<NavId | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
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
        className={cn(
          "fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] transition-[background-color,border-color] duration-300",
          scrolled || menuOpen ? "border-b border-line bg-paper/90 backdrop-blur-md" : "border-b border-transparent bg-paper/0",
        )}
      >
        <div className="mx-auto grid h-14 max-w-[1400px] grid-cols-[1fr_auto] items-center gap-3 pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] md:gap-4 md:px-8 lg:grid-cols-[1fr_auto_1fr]">
          <div>
            <LogoButton
              onActivate={() => {
                if (isHome) scrollTo("top");
                else router.push("/");
              }}
            />
          </div>

          <nav aria-label={t("main")} className="hidden lg:block">
            <ul className="flex items-center gap-1">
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
                        "mono relative flex h-8 items-center whitespace-nowrap px-3 font-medium text-ink transition-colors",
                        on ? "bg-accent text-ink" : "hover:bg-paper-2",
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
              className="relative grid h-10 w-11 place-items-center bg-paper-2 md:h-8 md:w-10 lg:hidden"
              aria-label={menuOpen ? t("close") : t("menu")}
            >
              <span className="relative block h-2.5 w-4" aria-hidden="true">
                <span
                  className={cn(
                    "absolute left-0 h-[1.5px] w-full bg-ink transition-transform duration-300",
                    menuOpen ? "top-1 rotate-45" : "top-0",
                  )}
                />
                <span
                  className={cn(
                    "absolute left-0 h-[1.5px] w-full bg-ink transition-transform duration-300",
                    menuOpen ? "top-1 -rotate-45" : "top-2",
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
