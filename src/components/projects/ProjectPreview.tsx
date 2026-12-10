"use client";

import Image from "next/image";
import { useCallback, useEffect, useState, type PointerEvent } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, type MotionValue } from "motion/react";
import type { ImageAsset } from "@/types";

/** Estado compartido de la vista previa que sigue al cursor (solo punteros finos). */
export function useCursorPreview() {
  const [active, setActiveRaw] = useState<ImageAsset | null>(null);
  const [enabled, setEnabled] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const onMove = useCallback(
    (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    },
    [x, y],
  );
  const setActive = useCallback((img: ImageAsset | null) => setActiveRaw(img), []);

  return { active: enabled ? active : null, setActive, onMove, x, y };
}

/** Vista previa flotante: una pequeña copia impresa que acompaña al cursor. */
export function ProjectPreview({
  active,
  x,
  y,
}: {
  active: ImageAsset | null;
  x: MotionValue<number>;
  y: MotionValue<number>;
}) {
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-40 hidden md:block"
      style={{ x: sx, y: sy }}
    >
      <AnimatePresence>
        {active && (
          <motion.div
            key={active.src}
            className="photo-frame absolute left-6 top-6 w-[260px]"
            initial={{ opacity: 0, scale: 0.9, rotate: -6, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, scale: 1, rotate: -2, clipPath: "inset(0 0 0% 0)" }}
            exit={{ opacity: 0, scale: 0.95, rotate: 2 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-paper-2">
              <Image
                src={active.src}
                alt=""
                fill
                sizes="260px"
                quality={70}
                className="object-cover"
                style={{ objectPosition: active.position }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
