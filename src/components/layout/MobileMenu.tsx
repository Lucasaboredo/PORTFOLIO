"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { socialLinks } from "@/data/social-links";
import { profile } from "@/data/profile";
import { useLenis } from "@/components/animations/SmoothScroll";
import { useSound } from "@/components/audio/AudioProvider";
import { cn } from "@/lib/utils";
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

  useEffect(() => {
    lenis?.stop();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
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
      lenis?.start();
      document.body.style.overflow = prev;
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
      className="fixed inset-x-0 bottom-0 top-14 z-[45] flex flex-col border-t border-line bg-paper lg:hidden"
      initial={{ clipPath: "inset(0 0 100% 0)" }}
      animate={{ clipPath: "inset(0 0 0% 0)" }}
      exit={{ clipPath: "inset(0 0 100% 0)" }}
      transition={{ duration: 0.6, ease }}
    >
      <nav className="wrap flex flex-1 flex-col justify-center">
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
                  onNavigate={() => {
                    play("click");
                    onClose();
                  }}
                  className="flex items-baseline justify-between py-4"
                >
                  <span className="flex items-baseline gap-3">
                    <span className="mono text-accent" aria-hidden="true">
                      {"n" in item ? item.n : "→"}
                    </span>
                    <span className={cn("display text-[2.6rem]", active === item.id ? "text-accent" : "text-ink")}>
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
        className="wrap flex items-end justify-between pb-8 pt-6"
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
          </div>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
        </div>
      </motion.div>
    </motion.div>
  );
}
