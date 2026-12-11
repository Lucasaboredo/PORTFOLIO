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

/**
 * Cuadricóptero en vista tres cuartos: carcasa clara con contorno de tinta (se lee
 * sobre fondos claros y oscuros), cuatro rotores con el desenfoque del giro,
 * cámara en el gimbal y una luz naranja que titila.
 */
export function Drone({ className }: { className?: string }) {
  const ink = "var(--color-night)";
  const shell = "var(--color-night-ink)";
  const rotors = [
    { cx: 13, cy: 7.5, rx: 8.5, ry: 1.9, d: "-0.05s" },
    { cx: 43, cy: 7.5, rx: 8.5, ry: 1.9, d: "-0.02s" },
    { cx: 8.5, cy: 14, rx: 10, ry: 2.4, d: "0s" },
    { cx: 47.5, cy: 14, rx: 10, ry: 2.4, d: "-0.07s" },
  ];
  return (
    <svg viewBox="-1 -1 58 38" className={className} aria-hidden="true">
      {/* Brazos: los de atrás, más finos. */}
      <path d="M22 15 13 9.5M34 15l9-5.5" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M21 18 8.5 16M35 18l12.5-2" stroke={ink} strokeWidth="3" strokeLinecap="round" />
      {/* Motores. */}
      {rotors.map((r) => (
        <rect key={r.cx} x={r.cx - 2} y={r.cy} width="4" height="3.6" rx="1.2" fill={ink} />
      ))}
      {/* Rotores: disco translúcido + aspa que gira. */}
      {rotors.map((r) => (
        <g key={`r${r.cx}`}>
          <ellipse cx={r.cx} cy={r.cy} rx={r.rx} ry={r.ry} fill={shell} fillOpacity="0.55" stroke={ink} strokeOpacity="0.55" strokeWidth="0.8" />
          <g className="drone-prop" style={{ transformOrigin: `${r.cx}px ${r.cy}px`, animationDelay: r.d }}>
            <rect x={r.cx - r.rx + 1} y={r.cy - 0.7} width={(r.rx - 1) * 2} height="1.4" rx="0.7" fill={ink} />
          </g>
        </g>
      ))}
      {/* Patas. */}
      <path d="M22.5 24.5 20 31.5h3.5M33.5 24.5 36 31.5h-3.5" fill="none" stroke={ink} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      {/* Cuerpo. */}
      <path d="M19 15.5c0-3 2.4-5 5-5h8c2.6 0 5 2 5 5v4.5c0 3-2.4 5-5 5h-8c-2.6 0-5-2-5-5z" fill={shell} stroke={ink} strokeWidth="1.6" />
      <path d="M22 13.2h12" stroke="var(--color-accent)" strokeWidth="1.8" strokeLinecap="round" />
      {/* Gimbal y cámara. */}
      <rect x="25" y="24" width="6" height="2.6" rx="1" fill={ink} />
      <circle cx="28" cy="28.6" r="3" fill={ink} />
      <circle cx="28" cy="28.6" r="1.3" fill="var(--color-sky)" />
      <circle cx="27.5" cy="28.1" r="0.45" fill={shell} />
      {/* Luz de navegación. */}
      <circle className="drone-led" cx="28" cy="19" r="1.6" fill="var(--color-accent)" />
    </svg>
  );
}

/** Posiciones del enjambre respecto del centro del avatar (en px) y desfase de su vuelo. */
// Por encima del globo de la reacción, en arco, para no superponerse.
const SWARM = [
  { x: -64, y: -112, s: 1, d: 0 },
  { x: -18, y: -146, s: 0.88, d: -0.7 },
  { x: 30, y: -120, s: 0.76, d: -1.4 },
];

/**
 * Reacción de Luca a la escena: un globo de diálogo junto al botón con el
 * ícono de la sección y una frase corta. A los pocos segundos se recoge y
 * queda solo el ícono, flotando. Se remonta con cada escena (key).
 */
export function SceneBubble({
  scene,
  text,
  question,
  onAsk,
}: {
  scene: string | null;
  text: string;
  question: string;
  onAsk: (question: string) => void;
}) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(true);
  const s = scene ? SCENES[scene] : undefined;
  const Icon = s && s.deco !== "drones" ? s.deco : null;
  useEffect(() => {
    const id = window.setTimeout(() => setOpen(false), 4200);
    return () => clearTimeout(id);
  }, []);
  if (!s || !text || !question) return null;

  return (
    <motion.button
      type="button"
      onClick={() => onAsk(question)}
      onPointerEnter={() => setOpen(true)}
      aria-label={question}
      className="group/bubble flex origin-bottom-right items-center gap-2 rounded-[18px] rounded-br-[6px] bg-card py-1.5 pl-1.5 pr-1.5 text-[0.875rem] font-medium leading-tight text-ink shadow-[0_14px_30px_-16px_rgb(17_18_20/0.55)] ring-1 ring-ink/5 transition-colors hover:bg-highlight"
      initial={reduce ? false : { opacity: 0, scale: 0.6, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 420, damping: 18 } }}
      exit={reduce ? undefined : { opacity: 0, scale: 0.8, transition: { duration: 0.15 } }}
    >
      {Icon ? (
        <span className={`deco-${s.motion ?? "float"} grid size-7 shrink-0 place-items-center rounded-full bg-accent text-night`} aria-hidden="true">
          <Icon className="size-3.5" strokeWidth={2.25} />
        </span>
      ) : (
        <span className="mx-1.5 size-2 shrink-0 rounded-full bg-accent" aria-hidden="true" />
      )}
      <motion.span
        className="block overflow-hidden whitespace-nowrap"
        initial={false}
        animate={{ width: open ? "auto" : 0, opacity: open ? 1 : 0, marginRight: open ? 6 : -4 }}
        transition={{ duration: reduce ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
        aria-hidden="true"
      >
        {text}
      </motion.span>
    </motion.button>
  );
}

/** Decoración de la escena, centrada sobre el avatar. */
export function SceneDeco({ scene }: { scene: string | null }) {
  const reduce = useReducedMotion();
  const s = scene ? SCENES[scene] : undefined;

  return (
    <span className="pointer-events-none absolute left-1/2 top-1/2" aria-hidden="true">
      <AnimatePresence mode="popLayout">
        {s && s.deco === "drones" && (
          <motion.span key="drones" className="absolute">
            {/* Enlaces de la red del enjambre: se trazan después de que llegan los drones. */}
            <svg className="absolute overflow-visible" width="1" height="1">
              {SWARM.slice(1).map((d, i) => (
                <motion.line
                  key={i}
                  x1={SWARM[i].x}
                  y1={SWARM[i].y}
                  x2={d.x}
                  y2={d.y}
                  stroke="var(--color-accent)"
                  strokeWidth="1.25"
                  strokeDasharray="2 4"
                  strokeLinecap="round"
                  initial={reduce ? false : { pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.85, transition: { duration: 0.5, delay: 0.45 + i * 0.15 } }}
                  exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.2 } }}
                />
              ))}
            </svg>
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
                  <Drone className="w-12 [filter:drop-shadow(0_10px_8px_rgb(0_0_0/0.28))]" />
                </span>
              </motion.span>
            ))}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
