"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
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

const ease = [0.76, 0, 0.24, 1] as const;

/** Menú mobile: una hoja de papel que se despliega desde arriba. */
export function MobileMenu({ onClose, active }: { onClose: () => void; active: NavId | null }) {
  const t = useTranslations("nav");
  const lenis = useLenis();
  const { play } = useSound();
  const ref = useRef<HTMLDivElement>(null);
  /** Vuelve a mostrar los flotantes y reactiva Lenis (también al desmontarse; es idempotente). */
  const unlockRef = useRef<() => void>(() => {});

  useEffect(() => {
    // La hoja cubre toda la pantalla y contiene su propio scroll (overscroll-contain),
    // así que no se bloquea el body con overflow: hidden: en Safari de iOS, liberar
    // ese bloqueo justo antes de saltar a una sección hacía que la página volviera atrás.
    lenis?.stop();
    // Retira los elementos flotantes (Ask Luca) mientras el menú está abierto.
    document.documentElement.dataset.overlay = "menu";
    let locked = true;
    const unlock = () => {
      if (!locked) return;
      locked = false;
      lenis?.start();
      delete document.documentElement.dataset.overlay;
    };
    unlockRef.current = unlock;
    ref.current?.querySelector<HTMLElement>("a,button")?.focus();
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
    window.addEventListener("keydown", onKey);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKey);
    };
  }, [lenis, onClose]);

  const items = [...NAV_ITEMS, { id: SECTION_IDS.contact, key: "contact" as const }];

  return (
    <motion.div
      id="mobile-menu"
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={t("menu")}
      className="fixed inset-x-0 bottom-0 top-[calc(3.5rem+env(safe-area-inset-top))] z-[45] flex flex-col overflow-y-auto overscroll-contain border-t border-line bg-paper lg:hidden"
      initial={{ clipPath: "inset(0 0 100% 0)" }}
      animate={{ clipPath: "inset(0 0 0% 0)" }}
      exit={{ clipPath: "inset(0 0 100% 0)" }}
      transition={{ duration: 0.6, ease }}
    >
      <nav className="wrap flex flex-1 flex-col justify-center py-6">
        <ul className="divide-y divide-line border-y border-line">
          {items.map((item, i) => (
            <li key={item.id} className="overflow-hidden">
              <motion.div
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: "60%", opacity: 0 }}
                transition={{ duration: 0.6, ease, delay: 0.12 + i * 0.05 }}
              >
                <SectionLink
                  id={item.id}
                  // Salta directo mientras la hoja todavía tapa la página: al retirarse
                  // ya se ve la sección, sin recorrer todas las fotos con scroll suave.
                  instant
                  onNavigate={() => {
                    play("click");
                    // El menú tarda 0,6 s en cerrarse: se libera ya, así el salto
                    // a la sección no espera a la animación.
                    unlockRef.current();
                    onClose();
                  }}
                  className="flex items-baseline justify-between py-3.5 active:bg-paper-2"
                >
                  <span className="flex items-baseline gap-3">
                    <span className={cn("display text-[clamp(2rem,10vw,2.6rem)]", active === item.id ? "text-accent" : "text-ink")}>
                      {t(item.key)}
                    </span>
                  </span>
                  <span className="mono text-muted" aria-hidden="true">→</span>
                </SectionLink>
              </motion.div>
            </li>
          ))}
        </ul>
      </nav>
      <motion.div
        className="wrap flex flex-wrap items-end justify-between gap-x-4 gap-y-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { delay: 0.4 } }}
        exit={{ opacity: 0, transition: { duration: 0.15 } }}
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
