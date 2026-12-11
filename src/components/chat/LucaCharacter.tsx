"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * Personaje ilustrado de Ask Luca. Los sprites están en /public/images/ask-luca
 * (recortados con fondo transparente desde la hoja de personaje).
 */
const DIR = "/images/ask-luca";

const FACES = {
  neutral: { src: `${DIR}/neutral.webp`, w: 151, h: 231 },
  blink: { src: `${DIR}/neutral-blink.webp`, w: 151, h: 231 },
  happy: { src: `${DIR}/happy.webp`, w: 158, h: 233 },
  thinking: { src: `${DIR}/thinking-face.webp`, w: 173, h: 228 },
  excited: { src: `${DIR}/excited.webp`, w: 157, h: 233 },
} as const;

const POSES = {
  greeting: { src: `${DIR}/greeting.webp`, w: 323, h: 337 },
  thinking: { src: `${DIR}/thinking.webp`, w: 258, h: 333 },
  explaining: { src: `${DIR}/explaining.webp`, w: 414, h: 331 },
  pointing: { src: `${DIR}/pointing.webp`, w: 298, h: 336 },
} as const;

/** Estado de ánimo de la cara. «talking» es la cara entusiasmada con un leve rebote. */
export type LucaMood = "neutral" | "happy" | "thinking" | "excited" | "talking";
export type LucaPoseName = keyof typeof POSES;

/** Parpadeo cada 2,5–5,5 s mientras `active` sea true. */
function useBlink(active: boolean) {
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    if (!active) return;
    let t: number;
    const loop = () => {
      t = window.setTimeout(() => {
        setClosed(true);
        t = window.setTimeout(() => {
          setClosed(false);
          loop();
        }, 130);
      }, 2500 + Math.random() * 3000);
    };
    loop();
    return () => {
      window.clearTimeout(t);
      setClosed(false);
    };
  }, [active]);
  return closed;
}

/**
 * Avatar cuadrado con la cara de Luca. Parpadea y respira en reposo;
 * con `hoverHappy`, sonríe al pasar el cursor por el `.group` que lo contiene.
 */
export function LucaAvatar({
  mood = "neutral",
  hoverHappy = false,
  className,
}: {
  mood?: LucaMood;
  hoverHappy?: boolean;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const face = mood === "talking" ? "excited" : mood;
  const blink = useBlink(face === "neutral" && !reduce);
  const shown = face === "neutral" && blink ? "blink" : face;
  const layers = Object.keys(FACES) as (keyof typeof FACES)[];

  return (
    <span className={cn("relative block overflow-hidden bg-paper-2", className)} aria-hidden="true">
      <motion.span
        className="absolute inset-0"
        style={{ transformOrigin: "50% 100%" }}
        animate={
          reduce
            ? undefined
            : mood === "talking"
              ? { y: [0, -1.5, 0], transition: { duration: 0.32, repeat: Infinity, ease: "easeInOut" } }
              : { scaleY: [1, 1.025, 1], transition: { duration: 3.4, repeat: Infinity, ease: "easeInOut" } }
        }
      >
        {layers.map((k) => {
          const visible = k === shown;
          return (
            <Image
              key={k}
              src={FACES[k].src}
              alt=""
              width={FACES[k].w}
              height={FACES[k].h}
              unoptimized
              draggable={false}
              className={cn(
                "absolute left-1/2 top-[4%] h-[128%] w-auto max-w-none -translate-x-1/2 select-none transition-opacity duration-100",
                visible ? "opacity-100" : "opacity-0",
                hoverHappy && (k === "happy" ? "group-hover:opacity-100" : "group-hover:opacity-0"),
                hoverHappy && mood !== "neutral" && "group-hover:transition-none",
              )}
            />
          );
        })}
      </motion.span>
    </span>
  );
}

/**
 * Busto de Luca en una pose. Entra con un leve rebote, respira en reposo y
 * cada pose tiene su gesto: saludo (balanceo), pensar (inclinación lenta),
 * explicar o señalar (pequeño impulso).
 */
export function LucaPose({ pose, className }: { pose: LucaPoseName; className?: string }) {
  const reduce = useReducedMotion();
  const img = POSES[pose];

  const gesture =
    pose === "greeting"
      ? { rotate: [0, -4, 3, -3, 2, 0], transition: { duration: 1.4, delay: 0.35, repeat: Infinity, repeatDelay: 3.2, ease: "easeInOut" as const } }
      : pose === "thinking"
        ? { rotate: [0, 1.6, 0, -1, 0], transition: { duration: 3.2, repeat: Infinity, ease: "easeInOut" as const } }
        : { x: [0, 3, 0], transition: { duration: 0.9, delay: 0.3, repeat: Infinity, repeatDelay: 2.4, ease: "easeInOut" as const } };

  return (
    <motion.div
      className={cn("relative", className)}
      initial={reduce ? false : { opacity: 0, y: 22, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 15, mass: 0.8 }}
      style={{ transformOrigin: "50% 100%" }}
      aria-hidden="true"
    >
      <motion.div className="h-full" style={{ transformOrigin: "50% 100%" }} animate={reduce ? undefined : gesture}>
        <motion.div
          className="h-full"
          style={{ transformOrigin: "50% 100%" }}
          animate={reduce ? undefined : { scaleY: [1, 1.018, 1], transition: { duration: 3.6, repeat: Infinity, ease: "easeInOut" } }}
        >
          <Image src={img.src} alt="" width={img.w} height={img.h} unoptimized draggable={false} className="h-full w-auto max-w-none select-none" />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
