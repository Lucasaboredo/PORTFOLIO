"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { cn } from "@/lib/utils";
import type { ImageAsset } from "@/types";

/** Copia impresa con inclinación ligera según el cursor y un epígrafe manuscrito. */
export function TiltPhoto({
  photo,
  className,
  tilt = 0,
  aspect = "aspect-[4/5]",
  caption,
  sizes = "(min-width: 768px) 280px, 70vw",
}: {
  photo: ImageAsset;
  className?: string;
  tilt?: number;
  aspect?: string;
  caption?: string;
  sizes?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useSpring(useMotionValue(0), { stiffness: 150, damping: 18 });
  const ry = useSpring(useMotionValue(0), { stiffness: 150, damping: 18 });

  return (
    <motion.figure
      ref={ref}
      className={cn("photo-frame z-0 hover:z-10", className)}
      style={{ rotate: tilt, rotateX: rx, rotateY: ry, transformPerspective: 800 }}
      whileHover={{ scale: 1.02, rotate: tilt * 0.4 }}
      transition={{ type: "spring", stiffness: 220, damping: 22 }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 8);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * 8);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
    >
      <div className={cn("relative overflow-hidden bg-paper-2", aspect)}>
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes={sizes}
          quality={75}
          className="object-cover"
          style={{ objectPosition: photo.position }}
        />
      </div>
      {caption && <figcaption className="serif px-1 pb-0.5 pt-2 text-[15px] italic leading-tight text-ink-2">{caption}</figcaption>}
    </motion.figure>
  );
}
