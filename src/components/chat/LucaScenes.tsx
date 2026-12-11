"use client";

import { useEffect, useState, type ComponentType } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BriefcaseBusiness, CodeXml, GraduationCap, Heart, Mail, Medal, Rocket, Trophy, type LucideProps } from "lucide-react";
import type { LucaMood } from "./LucaCharacter";

/**
 * Escenas del Luca del botón flotante: según la sección o la experiencia que
 * está en pantalla, cambia de cara y aparece algo a su alrededor
 * (drones en el Rally de Enjambre, un trofeo en Platanus Hack, etc.).
 *
 * Las experiencias se marcan con `data-luca-scene={id}`; las secciones de la
 * home se reconocen por su id de ancla.
 */
type Deco = "drones" | ComponentType<LucideProps>;
interface Scene {
  mood: LucaMood;
  deco: Deco;
  /** Animación del ícono: flotar, latir o despegar. */
  motion?: "float" | "pulse" | "launch";
}

const SCENES: Record<string, Scene> = {
  "rally-2026": { mood: "excited", deco: "drones" },
  "platanus-hack-2026": { mood: "excited", deco: Trophy },
  "trama-2026": { mood: "happy", deco: Rocket, motion: "launch" },
  "desafio-ciudadania": { mood: "happy", deco: Medal },
  proyectos: { mood: "neutral", deco: CodeXml },
  "sobre-mi": { mood: "happy", deco: Heart, motion: "pulse" },
  trayectoria: { mood: "thinking", deco: GraduationCap },
  trabajo: { mood: "neutral", deco: BriefcaseBusiness },
  contacto: { mood: "excited", deco: Mail },
};

/** Escena activa: el elemento más específico que cruza la línea de lectura (55 % de la pantalla). */
export function useLucaScene(): string | null {
  const [scene, setScene] = useState<string | null>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.innerHeight * 0.55;
      let best: { id: string; h: number } | null = null;
      const nodes = document.querySelectorAll<HTMLElement>("[data-luca-scene], main section[id]");
      for (const el of nodes) {
        const id = el.dataset.lucaScene ?? el.id;
        if (!SCENES[id]) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= y && r.bottom >= y && (!best || r.height < best.h)) best = { id, h: r.height };
      }
      setScene(best?.id ?? null);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return scene;
}

export const sceneMood = (scene: string | null): LucaMood | null => (scene ? (SCENES[scene]?.mood ?? null) : null);

/** Dron cuádruple visto de frente, con hélices que giran y una luz que titila. */
function Drone({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 28" className={className} aria-hidden="true">
      <g className="drone-prop" style={{ transformOrigin: "8px 5px" }}>
        <ellipse cx="8" cy="5" rx="7.5" ry="1.6" fill="var(--color-ink)" opacity="0.55" />
      </g>
      <g className="drone-prop" style={{ transformOrigin: "36px 5px", animationDelay: "-0.04s" }}>
        <ellipse cx="36" cy="5" rx="7.5" ry="1.6" fill="var(--color-ink)" opacity="0.55" />
      </g>
      <path d="M8 6v3M36 6v3M8 9h28" stroke="var(--color-ink)" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="14" y="8" width="16" height="9" rx="3" fill="var(--color-ink)" />
      <path d="M16 17l-3 6M28 17l3 6" stroke="var(--color-ink)" strokeWidth="1.8" strokeLinecap="round" />
      <circle className="drone-led" cx="22" cy="12.5" r="1.8" fill="#38bdf8" />
    </svg>
  );
}

/** Posiciones del enjambre respecto del centro del avatar (en px) y desfase de su vuelo. */
const SWARM = [
  { x: -66, y: -14, s: 1, d: 0 },
  { x: -36, y: -58, s: 0.9, d: -0.7 },
  { x: 2, y: -76, s: 0.78, d: -1.4 },
];

/** Decoración de la escena, centrada sobre el avatar. */
export function SceneDeco({ scene }: { scene: string | null }) {
  const reduce = useReducedMotion();
  const s = scene ? SCENES[scene] : undefined;
  const Icon = s && s.deco !== "drones" ? s.deco : null;

  return (
    <span className="pointer-events-none absolute left-1/2 top-1/2" aria-hidden="true">
      <AnimatePresence mode="popLayout">
        {s && s.deco === "drones" && (
          <motion.span key="drones" className="absolute">
            {SWARM.map((d, i) => (
              <motion.span
                key={i}
                className="absolute"
                style={{ left: d.x, top: d.y }}
                initial={reduce ? false : { opacity: 0, x: 30, y: 40, scale: 0.4 }}
                animate={{ opacity: 1, x: 0, y: 0, scale: d.s, transition: { type: "spring", stiffness: 160, damping: 13, delay: i * 0.12 } }}
                exit={reduce ? undefined : { opacity: 0, y: -30, transition: { duration: 0.3, delay: i * 0.05 } }}
              >
                <span className="drone-fly block -translate-x-1/2 -translate-y-1/2" style={{ animationDelay: `${d.d}s` }}>
                  <Drone className="w-11 [filter:drop-shadow(0_0_1.5px_#fff)_drop-shadow(0_0_1px_#fff)_drop-shadow(0_8px_8px_rgb(0_0_0/0.25))]" />
                </span>
              </motion.span>
            ))}
          </motion.span>
        )}
        {s && Icon && (
          <motion.span
            key={scene}
            className="absolute left-[-46px] top-[-44px]"
            initial={reduce ? false : { opacity: 0, scale: 0.3, rotate: -25, y: 14 }}
            animate={{ opacity: 1, scale: 1, rotate: 0, y: 0, transition: { type: "spring", stiffness: 380, damping: 14 } }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.5, y: -10, transition: { duration: 0.2 } }}
          >
            <span className={`deco-${s.motion ?? "float"} grid size-9 place-items-center rounded-full border border-line-strong bg-paper text-ink shadow-[0_8px_18px_-10px_rgb(0_0_0/0.45)]`}>
              <Icon className="size-4" strokeWidth={1.75} />
            </span>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
