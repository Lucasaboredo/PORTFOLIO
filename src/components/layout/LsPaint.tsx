"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";
import { PAINT_PATH, PAINT_TRAVEL } from "./lsmark";

/**
 * - rest: sin pintura.
 * - in: el naranja entra y pinta las letras (queda pintado).
 * - out: sigue de largo hacia la derecha y deja las letras como estaban.
 * - pass: entra, cubre un instante y sale, de una.
 */
export type PaintState = "rest" | "in" | "out" | "pass";

const ANIM: Record<PaintState, string> = {
  rest: "",
  in: "animate-[ls-paint-in_0.7s_cubic-bezier(0.45,0,0.2,1)_both]",
  out: "animate-[ls-paint-out_0.6s_cubic-bezier(0.45,0,0.2,1)_both]",
  pass: "animate-[ls-paint-pass_1.15s_ease-in-out_both]",
};

/**
 * Piezas de la marca LS en tinta, con una capa naranja recortada a su forma
 * que pasa pintándolas por dentro. `runKey` reinicia la animación.
 */
export function PaintedLetters({
  paths,
  state,
  runKey = 0,
  delay = 0,
  inkClass = "fill-ink",
}: {
  paths: string[];
  state: PaintState;
  runKey?: number;
  delay?: number;
  inkClass?: string;
}) {
  const clipId = `ls-paint-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <>
      {paths.map((d) => (
        <path key={d} d={d} className={inkClass} />
      ))}
      <clipPath id={clipId}>
        {paths.map((d) => (
          <path key={d} d={d} />
        ))}
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <path
          key={runKey}
          d={PAINT_PATH}
          className={cn("ls-paint fill-accent", ANIM[state])}
          // Sin animación (movimiento reducido) queda en su estado final.
          style={{ translate: state === "in" ? "0 0" : `-${PAINT_TRAVEL}px 0`, animationDelay: `${delay}s` }}
        />
      </g>
    </>
  );
}
