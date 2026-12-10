"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { socialLinks } from "@/data/social-links";
import { useScrollTo } from "@/components/animations/SmoothScroll";
import { useSound } from "@/components/audio/AudioProvider";
import { GithubIcon } from "@/components/ui/BrandIcons";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { LogoButton } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { SectionLink } from "./NavLink";
import { NAV_ITEMS, SECTION_IDS, type NavId } from "./nav-items";

/**
 * Header compacto: monograma, navegación con indicador de sección activa,
 * idioma, sonido, GitHub y contacto. Una línea fina muestra el progreso del recorrido.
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
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      if (!isHome) return;
      // Sección activa: la última cuyo borde superior pasó el 40% del viewport.
      const mark = window.innerHeight * 0.4;
      let current: NavId | null = null;
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= mark) current = item.id;
      }
      const tech = document.getElementById(SECTION_IDS.tech);
      if (tech && tech.getBoundingClientRect().top <= mark) current = null;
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
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300",
          scrolled || menuOpen ? "border-b border-line bg-paper/85 backdrop-blur-md" : "border-b border-transparent",
        )}
      >
        <div className="wrap flex h-14 items-center justify-between gap-4">
          <LogoButton
            onActivate={() => {
              if (isHome) scrollTo("top");
              else router.push("/");
            }}
          />

          <nav aria-label={t("main")} className="hidden md:block">
            <ul className="flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const on = active === item.id;
                return (
                  <li key={item.id}>
                    <SectionLink
                      id={item.id}
                      aria-current={on ? "true" : undefined}
                      onPointerEnter={() => play("hover")}
                      onNavigate={() => play("click")}
                      className={cn(
                        "relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] transition-colors",
                        on ? "text-ink" : "text-muted hover:text-ink",
                      )}
                    >
                      <span
                        className={cn(
                          "size-1 rounded-full bg-accent transition-all duration-300",
                          on ? "scale-100 opacity-100" : "scale-0 opacity-0",
                        )}
                        aria-hidden="true"
                      />
                      {t(item.key)}
                      {on && (
                        <motion.span
                          layoutId="nav-active"
                          className="absolute inset-0 -z-10 rounded-full bg-paper-2"
                          transition={{ type: "spring", stiffness: 420, damping: 36 }}
                        />
                      )}
                    </SectionLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitcher className="hidden sm:flex" />
            <a
              href={socialLinks.github.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              onPointerEnter={() => play("hover")}
              className="hidden size-8 place-items-center rounded-full border border-line bg-card text-ink transition-colors hover:border-ink/40 md:grid"
            >
              <GithubIcon className="size-3.5" />
            </a>
            <SectionLink
              id={SECTION_IDS.contact}
              onPointerEnter={() => play("hover")}
              onNavigate={() => play("click")}
              className="hidden h-8 items-center rounded-full bg-ink px-3.5 text-[12.5px] text-paper transition-colors hover:bg-accent md:flex"
            >
              {t("contact")}
            </SectionLink>
            <button
              type="button"
              onClick={() => {
                play("click");
                setMenuOpen((v) => !v);
              }}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="relative grid h-8 w-10 place-items-center rounded-full border border-line bg-card md:hidden"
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
        <motion.div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-[-1px] h-px origin-left bg-accent"
          style={{ scaleX: progress }}
        />
      </header>
      <AnimatePresence>{menuOpen && <MobileMenu onClose={() => setMenuOpen(false)} active={active} />}</AnimatePresence>
    </>
  );
}
