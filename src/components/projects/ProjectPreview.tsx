"use client";

import Image from "next/image";
import { useCallback, useEffect, useState, type PointerEvent } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, type MotionValue } from "motion/react";
import type { ImageAsset } from "@/types";

/** Lo que muestra la vista previa: una captura real o, si no hay, una ficha generada. */
export interface PreviewData {
  key: string;
  name: string;
  number: string;
  tech: string[];
  image?: ImageAsset;
}

/** Estado compartido de la vista previa que sigue al cursor (solo punteros finos). */
export function useCursorPreview() {
  const [active, setActiveRaw] = useState<PreviewData | null>(null);
  const [enabled, setEnabled] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener("change", update);
    // Al hacer scroll la fila bajo el cursor cambia sin eventos de puntero:
    // se oculta la vista previa hasta el próximo movimiento.
    const hide = () => setActiveRaw(null);
    window.addEventListener("scroll", hide, { passive: true });
    return () => {
      mq.removeEventListener("change", update);
      window.removeEventListener("scroll", hide);
    };
  }, []);

  const onMove = useCallback(
    (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    },
    [x, y],
  );
  /** Activa la vista previa; con un evento, toma la posición actual del cursor (evita que aparezca en 0,0). */
  const setActive = useCallback(
    (d: PreviewData | null, e?: { clientX: number; clientY: number }) => {
      if (e) {
        x.jump(e.clientX);
        y.jump(e.clientY);
      }
      setActiveRaw(d);
    },
    [x, y],
  );

  return { active: enabled ? active : null, setActive, onMove, x, y };
}

/**
 * Vista previa flotante: una ventana con barra de título que acompaña al cursor.
 * Si el proyecto no tiene captura propia ni foto real, se dibuja una ficha
 * tipográfica (no una imagen inventada): nombre, número y stack.
 */
export function ProjectPreview({
  active,
  x,
  y,
}: {
  active: PreviewData | null;
  x: MotionValue<number>;
  y: MotionValue<number>;
}) {
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });
  const visible = active !== null;
  useEffect(() => {
    // Al aparecer, sin recorrido desde la última posición.
    if (visible) {
      sx.jump(x.get());
      sy.jump(y.get());
    }
  }, [visible, sx, sy, x, y]);

  return (
    <motion.div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-40 hidden md:block" style={{ x: sx, y: sy }}>
      <AnimatePresence>
        {active && (
          <motion.div
            key={active.key}
            className="window absolute left-6 top-6 w-[280px]"
            initial={{ opacity: 0, scale: 0.92, rotate: -5, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, scale: 1, rotate: -2, clipPath: "inset(0 -12px -12px 0)" }}
            exit={{ opacity: 0, scale: 0.96, rotate: 1 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="mono flex items-center justify-between border-b border-line px-2 py-1 text-[9.5px] text-ink">
              <span className="truncate">{active.name.toLowerCase().replace(/\s+/g, "-")}/</span>
              <span className="text-accent">{active.number}</span>
            </div>
            {active.image ? (
              <div className="relative aspect-[4/3] overflow-hidden bg-paper-2">
                <Image
                  src={active.image.src}
                  alt=""
                  fill
                  sizes="280px"
                  quality={70}
                  className="object-cover"
                  style={{ objectPosition: active.image.position }}
                />
              </div>
            ) : (
              <div className="dot-grid relative flex aspect-[4/3] flex-col justify-between bg-card p-3">
                <span className="display text-[2.4rem] text-ink">{active.name}</span>
                <span className="flex flex-wrap gap-1">
                  {active.tech.slice(0, 4).map((x) => (
                    <span key={x} className="mono bg-paper-2 px-1.5 py-0.5 text-[9px] text-ink">
                      {x}
                    </span>
                  ))}
                </span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
