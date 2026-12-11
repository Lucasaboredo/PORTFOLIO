"use client";

import { useEffect, useId, useState, type ComponentType } from "react";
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
 * Cuadricóptero plegable, en vista tres cuartos desde adelante: carcasa
 * grafito con luz de borde (se lee sobre fondos claros y oscuros), brazos y
 * motores con volumen, hélices con el disco de giro difuminado, cámara en el
 * gimbal con lente de vidrio y luces de navegación (blanca adelante, roja atrás).
 */
export function Drone({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const g = (name: string) => `url(#${id}-${name})`;
  const stop = (color: string, offset: string, opacity = 1) => (
    <stop offset={offset} style={{ stopColor: color, stopOpacity: opacity }} />
  );
  // Rotores: atrás más chicos y altos (perspectiva), adelante más grandes.
  const rotors = [
    { cx: 27, cy: 16, rx: 15, ry: 3, d: "-0.05s", back: true },
    { cx: 93, cy: 16, rx: 15, ry: 3, d: "-0.02s", back: true },
    { cx: 15, cy: 30, rx: 18.5, ry: 3.8, d: "0s", back: false },
    { cx: 105, cy: 30, rx: 18.5, ry: 3.8, d: "-0.07s", back: false },
  ];
  const disc = (r: (typeof rotors)[number]) => (
    <g key={`p${r.cx}`}>
      <ellipse cx={r.cx} cy={r.cy} rx={r.rx} ry={r.ry} fill={g("disc")} />
      <ellipse cx={r.cx} cy={r.cy} rx={r.rx} ry={r.ry} fill="none" style={{ stroke: "var(--color-night-ink)" }} strokeOpacity="0.28" strokeWidth="0.5" />
      <g className="drone-prop" style={{ transformOrigin: `${r.cx}px ${r.cy}px`, animationDelay: r.d }}>
        <rect x={r.cx - r.rx + 1.5} y={r.cy - 0.55} width={(r.rx - 1.5) * 2} height="1.1" rx="0.55" style={{ fill: "var(--color-night)" }} fillOpacity="0.7" />
      </g>
      <circle cx={r.cx} cy={r.cy} r="1.3" style={{ fill: "var(--color-night-line-strong)" }} />
    </g>
  );
  const motor = (r: (typeof rotors)[number]) => (
    <g key={`m${r.cx}`}>
      <rect x={r.cx - 3.2} y={r.cy} width="6.4" height={r.back ? 4.5 : 5.5} rx="1.6" fill={g("metal")} />
      <ellipse cx={r.cx} cy={r.cy + 0.3} rx="3.2" ry="1" style={{ fill: "var(--color-night-line-strong)" }} />
    </g>
  );

  return (
    <svg viewBox="0 0 120 66" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-shell`} x1="0" y1="0" x2="0" y2="1">
          {stop("var(--color-night-faint)", "0")}
          {stop("var(--color-night-2)", "0.55")}
          {stop("var(--color-night)", "1")}
        </linearGradient>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="0">
          {stop("var(--color-night)", "0")}
          {stop("var(--color-night-faint)", "0.45")}
          {stop("var(--color-night)", "1")}
        </linearGradient>
        <linearGradient id={`${id}-arm`} x1="0" y1="0" x2="0" y2="1">
          {stop("var(--color-night-line-strong)", "0")}
          {stop("var(--color-night)", "1")}
        </linearGradient>
        <radialGradient id={`${id}-disc`}>
          {stop("var(--color-night-ink)", "0", 0.05)}
          {stop("var(--color-night-ink)", "0.7", 0.22)}
          {stop("var(--color-night-ink)", "1", 0.04)}
        </radialGradient>
        <radialGradient id={`${id}-lens`} cx="0.38" cy="0.35" r="0.7">
          {stop("var(--color-sky)", "0")}
          {stop("var(--color-night-2)", "0.55")}
          {stop("var(--color-night)", "1")}
        </radialGradient>
      </defs>

      {/* Atrás: brazos, motores y hélices traseras (quedan detrás del cuerpo). */}
      <path d="M50 27 27 18M70 27l23-9" stroke={g("arm")} strokeWidth="3.4" strokeLinecap="round" />
      {rotors.filter((r) => r.back).map(motor)}
      {rotors.filter((r) => r.back).map(disc)}
      {/* Luz trasera roja, en el brazo. */}
      <circle className="drone-led" cx="93" cy="21.6" r="1.1" style={{ fill: "var(--color-beacon)" }} />

      {/* Cuerpo: carcasa aerodinámica con brillo arriba y luz de borde. */}
      <path
        d="M41 25c1.5-5.5 7-9 13-9h12c6 0 11.5 3.5 13 9l2.2 8.5c.9 3.4-1.7 6.5-5.2 6.5H44c-3.5 0-6.1-3.1-5.2-6.5z"
        fill={g("shell")}
        style={{ stroke: "var(--color-night-ink)" }}
        strokeOpacity="0.35"
        strokeWidth="0.7"
      />
      <path d="M48 20.5c3-2.2 7-3 12-3s9 .8 12 3" fill="none" style={{ stroke: "var(--color-night-ink)" }} strokeOpacity="0.55" strokeWidth="0.9" strokeLinecap="round" />
      {/* Franja naranja de la marca. */}
      <path d="M45.5 31.5h29" style={{ stroke: "var(--color-accent)" }} strokeWidth="1.6" strokeLinecap="round" />
      {/* Sensores de obstáculos del frente. */}
      <circle cx="54.5" cy="26.5" r="1.7" style={{ fill: "var(--color-night)" }} />
      <circle cx="65.5" cy="26.5" r="1.7" style={{ fill: "var(--color-night)" }} />
      <circle cx="54" cy="26" r="0.5" style={{ fill: "var(--color-night-ink)" }} fillOpacity="0.8" />
      <circle cx="65" cy="26" r="0.5" style={{ fill: "var(--color-night-ink)" }} fillOpacity="0.8" />

      {/* Adelante: brazos, motores y hélices delanteras (por delante del cuerpo). */}
      <path d="M44 33 15 31.5M76 33l29-1.5" stroke={g("arm")} strokeWidth="4.2" strokeLinecap="round" />
      {rotors.filter((r) => !r.back).map(motor)}
      {/* Luces delanteras blancas, bajo los motores. */}
      <circle cx="15" cy="37.4" r="1" style={{ fill: "var(--color-night-ink)" }} />
      <circle cx="105" cy="37.4" r="1" style={{ fill: "var(--color-night-ink)" }} />
      {rotors.filter((r) => !r.back).map(disc)}

      {/* Gimbal y cámara, colgando del frente. */}
      <rect x="55.5" y="39" width="9" height="3.4" rx="1.4" fill={g("metal")} />
      <rect x="53" y="41.6" width="14" height="10.5" rx="3.2" fill={g("shell")} style={{ stroke: "var(--color-night-ink)" }} strokeOpacity="0.3" strokeWidth="0.6" />
      <circle cx="60" cy="46.8" r="3.9" fill={g("lens")} style={{ stroke: "var(--color-night)" }} strokeWidth="0.8" />
      <circle cx="58.6" cy="45.4" r="0.9" style={{ fill: "var(--color-night-ink)" }} fillOpacity="0.9" />
      {/* Estado: luz que titila en la carcasa. */}
      <circle className="drone-led" cx="60" cy="36.2" r="0.9" style={{ fill: "var(--color-ok)" }} />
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
    <span className="pointer-events-none absolute left-1/2 top-1/2 max-sm:-translate-x-14" aria-hidden="true">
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
                  <Drone className="w-[3.4rem] [filter:drop-shadow(0_12px_10px_rgb(0_0_0/0.32))] sm:w-16" />
                </span>
              </motion.span>
            ))}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
