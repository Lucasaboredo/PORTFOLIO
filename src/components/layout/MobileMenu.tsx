"use client";

import { useEffect, useRef } from "react";
import { motion, useIsPresent, type Variants } from "motion/react";
import { useTranslations } from "next-intl";
import { socialLinks } from "@/data/social-links";
import { profile } from "@/data/profile";
import { useLenis } from "@/components/animations/SmoothScroll";
import { useSound } from "@/components/audio/AudioProvider";
import { cn } from "@/lib/utils";
import { SoundToggle } from "@/components/audio/SoundToggle";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { SectionLink } from "./NavLink";
import { NAV_ITEMS, SECTION_IDS, type NavId } from "./nav-items";

const easeOut = [0.22, 1, 0.36, 1] as const;
const easeIn = [0.64, 0, 0.78, 0] as const;

/*
 * Coreografía (todo cuelga de dos estados, "open" y "closed", así que abrir
 * y cerrar seguidos siempre retoma desde donde está cada pieza):
 *  - Abrir: la hoja baja con una curva rápida al principio; las opciones
 *    entran escalonadas detrás de su borde, subiendo apenas y apareciendo.
 *    Sin máscaras: nada recorta las letras.
 *  - Cerrar: al revés. Primero se van las opciones (de abajo hacia arriba)
 *    y recién después se repliega la hoja.
 */
const sheet: Variants = {
  open: {
    clipPath: "inset(0% 0% 0% 0%)",
    transition: { duration: 0.5, ease: easeOut, delayChildren: 0.1, staggerChildren: 0.045 },
  },
  closed: {
    clipPath: "inset(0% 0% 100% 0%)",
    transition: { duration: 0.36, ease: easeIn, delay: 0.14, staggerChildren: 0.025, staggerDirection: -1 },
  },
};

const row: Variants = {
  open: { opacity: 1, y: 0, transition: { duration: 0.5, ease: easeOut } },
  closed: { opacity: 0, y: 18, transition: { duration: 0.16, ease: "easeIn" } },
};

/** Menú mobile: una hoja de papel que se despliega desde debajo del header. */
export function MobileMenu({ onClose, active }: { onClose: () => void; active: NavId | null }) {
  const t = useTranslations("nav");
  const lenis = useLenis();
  const { play } = useSound();
  const ref = useRef<HTMLDivElement>(null);
  // false mientras el menú se está yendo; vuelve a true si se reabre a mitad de camino.
  const present = useIsPresent();
  /** Libera la página (idempotente). La navegación lo llama antes de saltar. */
  const unlockRef = useRef<() => void>(() => {});

  // Bloqueo de la página mientras el menú está abierto. No se toca el overflow del
  // body (en Safari de iOS, liberarlo antes de saltar a una sección devolvía la
  // página atrás): se frenan el arrastre y la rueda que no caen en el menú, o que
  // caen en él cuando no tiene nada que desplazar.
  useEffect(() => {
    if (!present) return;
    const menu = ref.current;
    lenis?.stop();
    const scrollable = () => !!menu && menu.scrollHeight > menu.clientHeight + 1;
    const block = (e: Event) => {
      if (!(menu && menu.contains(e.target as Node) && scrollable())) e.preventDefault();
    };
    const opts = { passive: false } as const;
    document.addEventListener("touchmove", block, opts);
    document.addEventListener("wheel", block, opts);

    let locked = true;
    const unlock = () => {
      if (!locked) return;
      locked = false;
      document.removeEventListener("touchmove", block);
      document.removeEventListener("wheel", block);
      lenis?.start();
    };
    unlockRef.current = unlock;
    return unlock;
  }, [present, lenis]);

  // Los flotantes (Ask Luca) se retiran mientras el menú está en pantalla, también
  // mientras se cierra: vuelven cuando la hoja ya se fue, no por encima de ella.
  useEffect(() => {
    document.documentElement.dataset.overlay = "menu";
    return () => {
      delete document.documentElement.dataset.overlay;
    };
  }, []);

  // Foco, teclado y paso a escritorio (el menú no existe en lg).
  useEffect(() => {
    // preventScroll: sin él, el navegador desplaza el menú para mostrar el enlace
    // enfocado mientras todavía está entrando.
    ref.current?.querySelector<HTMLElement>("a,button")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && ref.current) {
        const items = ref.current.querySelectorAll<HTMLElement>("a,button");
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onDesktop = () => desktop.matches && onClose();
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);
    return () => {
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [onClose]);

  const items = [...NAV_ITEMS, { id: SECTION_IDS.contact, key: "contact" as const }];

  return (
    <motion.div
      id="mobile-menu"
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={t("menu")}
      // Empieza justo donde termina el header (h-16) y llega al borde de abajo
      // real: en iOS, `bottom: 0` sigue a la barra de Safari cuando aparece o se va.
      className="fixed inset-x-0 bottom-0 top-[calc(4rem+env(safe-area-inset-top))] z-[45] flex flex-col overflow-y-auto overscroll-contain bg-paper lg:hidden"
      variants={sheet}
      initial="closed"
      animate="open"
      exit="closed"
    >
      {/* my-auto (y no justify-center): si no entra, el principio sigue alcanzable con scroll. */}
      <nav className="wrap my-auto py-6">
        <ul className="divide-y divide-line border-y border-line">
          {items.map((item) => (
            <motion.li key={item.id} variants={row}>
              <SectionLink
                id={item.id}
                // Salta directo mientras la hoja todavía tapa la página: al retirarse
                // ya se ve la sección, sin recorrer todas las fotos con scroll suave.
                instant
                onNavigate={() => {
                  play("click");
                  // Se libera ya, así el salto a la sección no espera al cierre.
                  unlockRef.current();
                  onClose();
                }}
                className="flex items-baseline justify-between py-3.5 active:bg-paper-2"
              >
                <span className={cn("display text-[clamp(2rem,10vw,2.6rem)]", active === item.id ? "text-accent" : "text-ink")}>
                  {t(item.key)}
                </span>
                <span className="mono text-muted" aria-hidden="true">→</span>
              </SectionLink>
            </motion.li>
          ))}
        </ul>
      </nav>
      <motion.div
        variants={row}
        className="wrap flex flex-wrap items-end justify-between gap-x-4 gap-y-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-6"
      >
        <div className="space-y-2">
          <p className="mono text-muted">{profile.location.es}</p>
          <div className="flex gap-5 text-sm">
            <a href={socialLinks.github.href} target="_blank" rel="noopener noreferrer" className="link-u-on text-ink">
              GitHub
            </a>
            <a href={socialLinks.linkedin.href} target="_blank" rel="noopener noreferrer" className="link-u-on text-ink">
              LinkedIn
            </a>
            {socialLinks.email && (
              <a href={socialLinks.email.href} className="link-u-on text-ink">
                Email
              </a>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <SoundToggle withLabel />
          <LanguageSwitcher />
        </div>
      </motion.div>
    </motion.div>
  );
}
